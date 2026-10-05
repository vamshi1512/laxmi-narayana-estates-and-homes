import { notFound } from "next/navigation";
import { properties } from "@/lib/store";
import { PropertyDetail } from "@/components/property-detail";
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    all = await properties(true),
    p = all.find((v) => v.id === id);
  if (!p) notFound();
  return <PropertyDetail p={p} all={[]} preview />;
}
