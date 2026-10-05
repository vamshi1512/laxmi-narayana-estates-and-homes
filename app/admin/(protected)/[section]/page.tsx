import { SiteVisitForm } from "@/components/site-visit-form";
import { notFound } from "next/navigation";
import { properties, privateRecords, settings } from "@/lib/store";
import {
  PropertyTable,
  LeadsManager,
  SettingsEditor,
} from "@/components/admin";
export default async function Page({
  params,
  searchParams,
}: {
  searchParams: Promise<{ customer?: string; record?: string }>;
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const titles: Record<string, string> = {
    properties: "Properties",
    enquiries: "Enquiries",
    "site-visits": "Site visits",
    "property-submissions": "Property submissions",
    settings: "Business settings",
  };
  if (!titles[section]) notFound();
  const query = await searchParams;
  const customer =
    section === "site-visits" && query.customer
      ? (await privateRecords("enquiries")).find((v) => v.id === query.customer)
      : undefined;
  return (
    <>
      <div className="admin-heading">
        <p className="eyebrow">BUSINESS DESK</p>
        <h1>{titles[section]}</h1>
        <p>
          {section === "property-submissions"
            ? "Review owner submissions privately. Approval does not publish a property."
            : section === "site-visits"
              ? "Requested and scheduled visits. Confirm arrangements with the customer."
              : "Manage your records and keep information current."}
        </p>
      </div>
      {customer && (
        <section className="admin-panel">
          <h2>Schedule visit for {customer.name}</h2>
          <SiteVisitForm
            project={customer.property || ""}
            initial={customer}
            options={(await properties()).map((p) => p.name)}
          />
        </section>
      )}
      {section === "properties" ? (
        <PropertyTable properties={await properties(true)} />
      ) : section === "settings" ? (
        <SettingsEditor initial={await settings()} />
      ) : (
        <LeadsManager
          initialRecord={query.record}
          records={
            section === "property-submissions"
              ? await privateRecords("submissions")
              : section === "site-visits"
                ? await privateRecords("site_visits")
                : await privateRecords("enquiries")
          }
          kind={
            section === "property-submissions"
              ? "submissions"
              : section === "site-visits"
                ? "site_visits"
                : "enquiries"
          }
        />
      )}
    </>
  );
}
