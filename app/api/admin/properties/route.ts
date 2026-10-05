import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { propertySchema } from "@/lib/validation";
import { saveProperty, deleteProperty } from "@/lib/store";
import { guard, jsonBody } from "@/lib/security";
export async function POST(req: NextRequest) {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  const rejected = await guard(req, 100);
  if (rejected) return rejected;
  try {
    const parsed = propertySchema.safeParse(await jsonBody(req));
    if (!parsed.success)
      return NextResponse.json(
        {
          error: parsed.error.issues
            .map((i) => i.path.join(".") + ": " + i.message)
            .join("; "),
        },
        { status: 400 },
      );
    await saveProperty({ ...parsed.data, updatedAt: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Property could not be saved. Check the slug is unique." },
      { status: 400 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  const rejected = await guard(req, 100);
  if (rejected) return rejected;
  try {
    const { id, confirmation } = await jsonBody(req);
    if (typeof id !== "string" || confirmation !== "DELETE")
      return NextResponse.json(
        { error: "Explicit delete confirmation required" },
        { status: 400 },
      );
    await deleteProperty(id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Deletion failed" }, { status: 400 });
  }
}
