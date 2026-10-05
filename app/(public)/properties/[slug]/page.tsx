import { notFound } from "next/navigation";
import { properties } from "@/lib/store";
import { bySlug } from "@/lib/filter";
import { PropertyDetail } from "@/components/property-detail";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    p = bySlug(await properties(), slug);
  if (!p) return { title: "Project not found" };
  return {
    title: `${p.name} · ${p.location}`,
    description: p.shortDescription,
    alternates: { canonical: "/properties/" + slug },
    openGraph: {
      title: p.name,
      description: p.shortDescription,
      ...(p.images[0] ? { images: [p.images[0]] } : {}),
    },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    all = await properties(),
    p = bySlug(all, slug);
  if (!p) notFound();
  return <PropertyDetail p={p} all={all} />;
}
