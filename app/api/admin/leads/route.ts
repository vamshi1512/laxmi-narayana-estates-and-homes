import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { updateLead, saveProperty, privateRecords } from "@/lib/store";
import { guard, jsonBody } from "@/lib/security";
import { seedProperties } from "@/lib/seed";
export async function POST(req: NextRequest) {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  const rejected = await guard(req, 100);
  if (rejected) return rejected;
  try {
    const { id, kind, status, notes, convert } = await jsonBody(req);
    if (
      !["enquiries", "submissions", "site_visits"].includes(kind) ||
      typeof id !== "string" ||
      typeof notes !== "string" ||
      notes.length > 10000 ||
      ![
        "New",
        "Contacted",
        "Follow-up",
        "Qualified",
        "Closed",
        "Not Interested",
        "Confirmed",
        "Completed",
        "Cancelled",
        "Reviewed",
        "Pending",
        "Approved",
        "Rejected",
      ].includes(status)
    )
      return NextResponse.json({ error: "Invalid update" }, { status: 400 });
    if (convert && (kind !== "submissions" || status !== "Approved"))
      return NextResponse.json(
        { error: "Approve the submission before creating a draft" },
        { status: 400 },
      );
    const allowed =
      kind === "submissions"
        ? ["Pending", "Reviewed", "Approved", "Rejected"]
        : kind === "site_visits"
          ? ["Pending", "Confirmed", "Completed", "Cancelled"]
          : [
              "New",
              "Contacted",
              "Follow-up",
              "Qualified",
              "Closed",
              "Not Interested",
            ];
    if (!allowed.includes(status))
      return NextResponse.json(
        { error: "Invalid status for this record" },
        { status: 400 },
      );
    const record = await updateLead(kind, id, { status, notes });
    if (convert && kind === "submissions") {
      const s = (await privateRecords("submissions")).find((v) => v.id === id)!;
      const now = new Date().toISOString();
      await saveProperty({
        ...seedProperties[0],
        id: "submission-" + id,
        slug: "owner-property-" + id,
        name: `${s.category} in ${s.location}`,
        developer: "Owner submission — verify details",
        category: String(s.category),
        location: String(s.location),
        city: "",
        state: "Telangana",
        transactionType: s.purpose === "Rent" ? "Rent" : "Buy",
        shortDescription: s.message,
        longDescription: s.message,
        configurations: [],
        sizeText: String(s.size),
        priceText: "Contact for Latest Price",
        availabilityStatus: "Pending verification",
        rera: "",
        approval: "",
        highlights: [],
        amenities: [],
        locationAdvantages: [],
        images: [],
        floorPlans: [],
        brochureUrl: "",
        featured: false,
        status: "draft",
        order: 99,
        sourceNote:
          "Owner submission. Verify ownership, specifications, media rights and pricing before publication.",
        createdAt: now,
        updatedAt: now,
      });
      return NextResponse.json({ ok: true, draftId: "submission-" + id });
    }
    return NextResponse.json({ ok: true, record });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 400 });
  }
}
