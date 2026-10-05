import { Suspense } from "react";
import { Discovery } from "@/components/search";
import { properties } from "@/lib/store";
export const metadata = {
  title: "Explore Properties",
  description:
    "Discover brochure-backed apartments, villas and farmland projects across Hyderabad and Telangana. Filter by location, type and configuration.",
  alternates: { canonical: "/properties" },
};
export default async function Page() {
  const all = await properties();
  return (
    <main id="main" className="page-main">
      <div className="page-heading container">
        <p className="eyebrow">YOUR NEXT CHAPTER</p>
        <h1>
          A place for <em>every possibility.</em>
        </h1>
        <p>Explore our project collection. We’ll help with the details.</p>
      </div>
      <div className="container">
        <Suspense fallback={<p>Loading project search…</p>}>
          <Discovery properties={all} />
        </Suspense>
      </div>
    </main>
  );
}
