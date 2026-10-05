import { PropertyEditor } from "@/components/admin";
import { seedProperties } from "@/lib/seed";
export default function New() {
  const now = new Date().toISOString();
  const p = {
    ...seedProperties[0],
    id: crypto.randomUUID(),
    slug: "",
    name: "",
    developer: "",
    location: "",
    shortDescription: "",
    longDescription: "",
    configurations: [],
    sizeText: "Contact for details",
    rera: "",
    approval: "",
    highlights: [],
    amenities: [],
    locationAdvantages: [],
    images: [],
    floorPlans: [],
    brochureUrl: "",
    featured: false,
    status: "draft" as const,
    order: 99,
    sourceNote: "Confirm all project details before publication.",
    createdAt: now,
    updatedAt: now,
  };
  return (
    <>
      <div className="admin-heading">
        <h1>New property</h1>
        <p>Start with a draft. Publish only confirmed information.</p>
      </div>
      <PropertyEditor initial={p} />
    </>
  );
}
