import { NextRequest, NextResponse } from "next/server";
import { enquirySchema } from "@/lib/validation";
import { guard, jsonBody } from "@/lib/security";
import { after } from "next/server";
import { notifyOwner } from "@/lib/notifications";
import { addRecord, properties } from "@/lib/store";
export async function POST(req: NextRequest) {
  const rejected = await guard(req);
  if (rejected) return rejected;
  try {
    const parsed = enquirySchema.safeParse(await jsonBody(req));
    if (!parsed.success)
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 },
      );
    const { website, consent, ...data } = parsed.data;
    void website;
    void consent;
    const project = (await properties()).find((p) =>
      data.propertyId ? p.id === data.propertyId : p.name === data.property,
    );
    if (data.propertyId && !project)
      return NextResponse.json(
        { error: "This property is no longer available for enquiries" },
        { status: 400 },
      );
    const record = {
      ...data,
      propertyId: project?.id,
      property: project?.name || data.property,
      id: crypto.randomUUID(),
      status: "New",
      notes: "",
      createdAt: new Date().toISOString(),
    };
    await addRecord("enquiries", record);
    try {
      after(() => notifyOwner(record));
    } catch {
      // Persistence succeeded: scheduling failures must not invite a duplicate submission.
      console.error("Owner notification scheduling failed", {
        enquiryId: record.id,
      });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        error:
          "Your request could not be saved. Please try again or contact Rajeev directly.",
      },
      { status: 503 },
    );
  }
}
