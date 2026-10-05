import Link from "next/link";
import { properties, privateRecords } from "@/lib/store";
import { LeadsManager } from "@/components/admin";
export default async function Dashboard() {
  const [p, e, s, v] = await Promise.all([
    properties(true),
    privateRecords("enquiries"),
    privateRecords("submissions"),
    privateRecords("site_visits"),
  ]);
  return (
    <>
      <div className="admin-heading">
        <p className="eyebrow">YOUR BUSINESS AT A GLANCE</p>
        <h1>Overview</h1>
        <p>Keep track of projects, conversations and the next steps.</p>
      </div>
      <div className="metric-grid">
        {[
          [
            "Published properties",
            p.filter((x) => x.status === "published").length,
            "/admin/properties",
          ],
          [
            "Draft properties",
            p.filter((x) => x.status === "draft").length,
            "/admin/properties",
          ],
          [
            "New enquiries",
            e.filter((x) => x.status === "New").length,
            "/admin/enquiries",
          ],
          [
            "Pending submissions",
            s.filter((x) => x.status === "Pending").length,
            "/admin/property-submissions",
          ],
          [
            "Upcoming site visits",
            v.filter(
              (x) =>
                ["Pending", "Confirmed"].includes(x.status) &&
                (!x.visitDate ||
                  x.visitDate >=
                    new Date().toLocaleDateString("en-CA", {
                      timeZone: "Asia/Kolkata",
                    })),
            ).length,
            "/admin/site-visits",
          ],
        ].map(([label, value, url]) => (
          <Link key={label as string} href={url as string}>
            <span>{label}</span>
            <strong>{value}</strong>
          </Link>
        ))}
      </div>
      <section className="admin-panel">
        <div className="section-heading">
          <h2>Recent enquiries</h2>
          <Link className="text-link" href="/admin/enquiries">
            View all
          </Link>
        </div>
        <LeadsManager
          records={[...e]
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .slice(0, 6)}
          kind="enquiries"
        />
      </section>
      <section className="admin-panel">
        <h2>Recent property updates</h2>
        <div className="recent-updates">
          {[...p]
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
            .slice(0, 5)
            .map((x) => (
              <Link key={x.id} href={`/admin/properties/${x.id}/edit`}>
                <strong>{x.name}</strong>
                <span>
                  {x.status} ·{" "}
                  {new Date(x.updatedAt).toLocaleDateString("en-GB")}
                </span>
              </Link>
            ))}
        </div>
      </section>
    </>
  );
}
