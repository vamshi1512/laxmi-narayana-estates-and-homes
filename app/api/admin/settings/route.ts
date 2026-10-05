import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { settingsSchema } from "@/lib/validation";
import { saveSettings } from "@/lib/store";
import { guard, jsonBody } from "@/lib/security";
export async function POST(req: NextRequest) {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  const rejected = await guard(req, 50);
  if (rejected) return rejected;
  try {
    const data = await jsonBody(req);
    const parsed = settingsSchema.safeParse(data);
    if (!parsed.success)
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 },
      );
    await saveSettings(parsed.data);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Settings could not be saved" },
      { status: 400 },
    );
  }
}
