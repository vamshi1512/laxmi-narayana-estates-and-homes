import { NextRequest, NextResponse } from "next/server";
import { submissionSchema } from "@/lib/validation";
import { guard, jsonBody } from "@/lib/security";
import { addRecord } from "@/lib/store";
export async function POST(req: NextRequest) {
  const rejected = await guard(req);
  if (rejected) return rejected;
  try {
    const parsed = submissionSchema.safeParse(await jsonBody(req));
    if (!parsed.success)
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 },
      );
    if (
      parsed.data.photos.some(
        (p) => !/^\/api\/files\/[a-f0-9-]+\.(jpg|png|webp)$/.test(p),
      )
    )
      return NextResponse.json(
        { error: "Invalid photo reference" },
        { status: 400 },
      );
    const { website, consent, ...data } = parsed.data;
    void website;
    void consent;
    await addRecord("submissions", {
      ...data,
      id: crypto.randomUUID(),
      status: "Pending",
      notes: "",
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        error: "Submission could not be saved. Please contact Rajeev directly.",
      },
      { status: 503 },
    );
  }
}
