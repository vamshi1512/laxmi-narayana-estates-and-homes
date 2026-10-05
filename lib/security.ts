import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { configured, serviceClient } from "./supabase";
import { createHash } from "node:crypto";
const hits = new Map<string, { count: number; until: number }>();
export async function guard(req: NextRequest, limit = 8) {
  const origin = req.headers.get("origin");
  if (origin) {
    let sameHost = false;
    try {
      const parsed = new URL(origin);
      sameHost =
        ["http:", "https:"].includes(parsed.protocol) &&
        parsed.host === req.headers.get("host");
    } catch {
      /* Opaque or malformed origins are rejected. */
    }
    if (
      origin !== req.nextUrl.origin &&
      origin !== process.env.NEXT_PUBLIC_SITE_URL &&
      !sameHost
    )
      return NextResponse.json(
        { error: "Request origin rejected" },
        { status: 403 },
      );
  }
  const key = createHash("sha256")
    .update(
      (req.headers.get("x-forwarded-for")?.split(",")[0] || "local") +
        ":" +
        req.nextUrl.pathname,
    )
    .digest("hex");
  if (configured()) {
    const { data, error } = await serviceClient().rpc("consume_rate_limit", {
      bucket_key: key,
      max_attempts: limit,
      window_seconds: 600,
    });
    if (error)
      return NextResponse.json(
        {
          error:
            "Enquiry service is temporarily unavailable. Please contact us directly.",
        },
        { status: 503 },
      );
    if (!data)
      return NextResponse.json(
        { error: "Too many requests. Please try again in a few minutes." },
        { status: 429 },
      );
  } else {
    const now = Date.now();
    for (const [k, v] of hits) if (v.until < now) hits.delete(k);
    const v = hits.get(key);
    if (v && v.until > now && v.count >= limit)
      return NextResponse.json(
        { error: "Too many requests. Please try again in a few minutes." },
        { status: 429 },
      );
    hits.set(key, {
      count: v && v.until > now ? v.count + 1 : 1,
      until: v && v.until > now ? v.until : now + 600000,
    });
  }
  return null;
}
export async function jsonBody(req: NextRequest) {
  if (Number(req.headers.get("content-length") || 0) > 100000)
    throw new Error("Request too large");
  const text = await req.text();
  if (text.length > 100000) throw new Error("Request too large");
  return JSON.parse(text);
}
