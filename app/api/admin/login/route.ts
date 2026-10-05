import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { timingSafeEqual } from "node:crypto";
import { guard, jsonBody } from "@/lib/security";
import { authClient, configured } from "@/lib/supabase";
import { localEnabled, signLocal } from "@/lib/auth";
export async function POST(req: NextRequest) {
  const rejected = await guard(req, 5);
  if (rejected) return rejected;
  try {
    const { email, password } = await jsonBody(req);
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      password.length > 500
    )
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 400 },
      );
    if (configured()) {
      const client = await authClient();
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (error || !data.user)
        return NextResponse.json(
          { error: "Email or password is incorrect" },
          { status: 401 },
        );
      const { data: admin } = await client
        .from("profiles")
        .select("id")
        .eq("role", "owner")
        .eq("id", data.user.id)
        .maybeSingle();
      if (!admin) {
        await client.auth.signOut();
        return NextResponse.json(
          { error: "This account is not an administrator" },
          { status: 403 },
        );
      }
    } else {
      if (!localEnabled())
        return NextResponse.json(
          {
            error:
              "Set up an administrator using the README instructions first.",
          },
          { status: 503 },
        );
      const expected = process.env.LOCAL_ADMIN_PASSWORD!;
      if (
        email !== process.env.LOCAL_ADMIN_EMAIL ||
        password.length !== expected.length ||
        !timingSafeEqual(Buffer.from(password), Buffer.from(expected))
      )
        return NextResponse.json(
          { error: "Email or password is incorrect" },
          { status: 401 },
        );
      (await cookies()).set("lne_admin", signLocal(email), {
        httpOnly: true,
        sameSite: "strict",
        secure: req.nextUrl.protocol === "https:",
        path: "/",
        maxAge: 28800,
      });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Sign in is unavailable. Please try again." },
      { status: 503 },
    );
  }
}
