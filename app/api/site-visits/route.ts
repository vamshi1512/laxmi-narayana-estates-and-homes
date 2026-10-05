import { NextRequest, NextResponse } from "next/server";
import { siteVisitSchema } from "@/lib/validation";
import { guard, jsonBody } from "@/lib/security";
import { addRecord, properties } from "@/lib/store";
import { notifyOwner } from "@/lib/notifications";
import { after } from "next/server";
export async function POST(req: NextRequest) {
  const rejected = await guard(req);
  if (rejected) return rejected;
  try {
    const parsed = siteVisitSchema.safeParse(await jsonBody(req));
    if (!parsed.success)
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 },
      );
    const { website, consent, ...data } = parsed.data;
    void website;
    void consent;
    const property = (await properties()).find((p) => p.name === data.property);
    if (!property)
      return NextResponse.json(
        { error: "Choose a currently published property" },
        { status: 400 },
      );
    const record = {
      ...data,
      propertyId: property.id,
      property: property.name,
      id: crypto.randomUUID(),
      status: "Pending",
      notes: "",
      createdAt: new Date().toISOString(),
    };
    await addRecord("site_visits", record);
    after(() => notifyOwner(record, true));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        error:
          "Your request could not be saved. Please try again or call Rajeev.",
      },
      { status: 503 },
    );
  }
}
