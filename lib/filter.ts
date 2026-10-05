import type { Property } from "./types";
export type Filters = {
  q?: string;
  location?: string;
  category?: string;
  configuration?: string;
  transaction?: string;
  developer?: string;
  sort?: string;
};
export function filterProperties(properties: Property[], f: Filters) {
  let result = properties.filter(
    (p) =>
      p.status === "published" &&
      (!f.q ||
        `${p.name} ${p.location} ${p.developer}`
          .toLowerCase()
          .includes(f.q.toLowerCase())) &&
      (!f.location ||
        p.location.toLowerCase().includes(f.location.toLowerCase())) &&
      (!f.category || p.category === f.category) &&
      (!f.configuration || p.configurations.includes(f.configuration)) &&
      (!f.transaction || p.transactionType === f.transaction) &&
      (!f.developer || p.developer === f.developer),
  );
  result = result.sort((a, b) =>
    f.sort === "Name"
      ? a.name.localeCompare(b.name)
      : f.sort === "Location"
        ? a.location.localeCompare(b.location)
        : f.sort === "Newest"
          ? b.createdAt.localeCompare(a.createdAt)
          : Number(b.featured) - Number(a.featured) || a.order - b.order,
  );
  return result;
}
export function bySlug(properties: Property[], slug: string) {
  return properties.find((p) => p.slug === slug && p.status === "published");
}
