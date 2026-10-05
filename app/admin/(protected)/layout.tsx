import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Building2,
  LayoutDashboard,
  Inbox,
  CalendarDays,
  ClipboardList,
  Settings,
} from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { Logout } from "@/components/admin";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Business Dashboard",
  robots: { index: false, follow: false },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin">
          LNE<span>BUSINESS DESK</span>
        </Link>
        <nav aria-label="Admin navigation">
          {[
            [LayoutDashboard, "Overview", "/admin"],
            [Building2, "Properties", "/admin/properties"],
            [Inbox, "Enquiries", "/admin/enquiries"],
            [CalendarDays, "Site visits", "/admin/site-visits"],
            [ClipboardList, "Submissions", "/admin/property-submissions"],
            [Settings, "Settings", "/admin/settings"],
          ].map(([Icon, label, url]) => {
            const I = Icon as typeof Building2;
            return (
              <Link key={url as string} href={url as string}>
                <I size={18} />
                {label as string}
              </Link>
            );
          })}
        </nav>
        <Link className="admin-public" href="/">
          View public website
        </Link>
        <Logout />
      </aside>
      <main id="main" className="admin-main">
        <div className="admin-topbar">
          <span>PROPERTY CONSULTATION & MANAGEMENT</span>
          <strong>Laxmi Narayana Estates and Homes</strong>
        </div>
        {children}
      </main>
    </div>
  );
}
