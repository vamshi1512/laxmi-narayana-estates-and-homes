import Link from "next/link";
import type { Property } from "@/lib/types";
import { SiteVisitForm } from "@/components/site-visit-form";
import { SiteVisitLink } from "@/components/site-visit-link";
import {
  MapPin,
  Phone,
  MessageCircle,
  Download,
  Check,
  FileText,
} from "lucide-react";
import { Gallery } from "@/components/gallery";
import { EnquiryForm } from "@/components/enquiry-form";
import { PropertyCard } from "@/components/property-card";
import { contactFromSettings, whatsapp as makeWhatsApp } from "@/lib/contact";
import { settings } from "@/lib/store";
export async function PropertyDetail({
  p,
  all,
  preview = false,
}: {
  p: Property;
  all: Property[];
  preview?: boolean;
}) {
  const s = await settings(),
    business = contactFromSettings(s),
    whatsapp = (project?: string) => makeWhatsApp(project, s.whatsappNumber);
  const Wrapper = preview ? "div" : "main",
    impressions = p.images.some((url) => url.startsWith("/images/projects/"));
  return (
    <Wrapper id={preview ? "property-preview" : "main"} className="page-main">
      <div className="container">
        {preview && (
          <div className="success-banner">
            Private preview — {p.status}.{" "}
            <Link href={`/admin/properties/${p.id}/edit`}>
              Return to editor
            </Link>
          </div>
        )}
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/properties">Properties</Link>
          <span>/</span>
          <span>{p.name}</span>
        </nav>
        <div className="detail-top">
          <div>
            <p className="eyebrow">
              {p.category.toUpperCase()} · {p.developer}
            </p>
            <h1>{p.name}</h1>
            <p className="location">
              <MapPin size={17} />
              {p.location}
            </p>
          </div>
          <div className="price-top">
            <strong>{p.priceText}</strong>
            <span>{p.availabilityStatus}</span>
          </div>
        </div>
        <Gallery images={p.images} name={p.name} impressions={impressions} />
        {!p.images.length && (
          <div className="detail-no-image">
            <FileText size={36} />
            <p>
              Explore the project brochure and speak with us for current
              photographs.
            </p>
          </div>
        )}
        <p className="image-disclaimer">
          {impressions
            ? "Project visuals are architectural impressions from the supplied brochure."
            : "Property images supplied by the owner. Confirm the current condition and details with Rajeev."}
        </p>
        <nav className="detail-nav" aria-label="Project sections">
          {[
            ["Overview", "overview"],
            ["Highlights", "highlights"],
            ["Amenities", "amenities"],
            ["Location", "location"],
            ["Floor plans", "plans"],
            ["Brochure", "brochure"],
            ["Enquire", "enquiry"],
          ]
            .filter(([, id]) => id !== "amenities" || p.amenities.length)
            .filter(([, id]) => id !== "plans" || p.floorPlans.length)
            .filter(([, id]) => id !== "brochure" || p.brochureUrl)
            .filter(
              ([, id]) => id !== "location" || p.locationAdvantages.length,
            )
            .map(([label, id]) => (
              <a href={"#" + id} key={id}>
                {label}
              </a>
            ))}
        </nav>
        <div className="detail-layout">
          <div className="detail-content">
            <section id="overview">
              <p className="eyebrow">A CLOSER LOOK</p>
              <h2>
                About <em>the project.</em>
              </h2>
              <p>{p.longDescription}</p>
              {p.googleMapsUrl && (
                <a
                  className="text-link"
                  href={p.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open property location in Google Maps
                </a>
              )}
              <div className="facts-grid">
                <div>
                  <small>CONFIGURATIONS</small>
                  <strong>
                    {p.configurations.join(" · ") || "Contact for details"}
                  </strong>
                </div>
                <div>
                  <small>AREA</small>
                  <strong>{p.sizeText}</strong>
                  {p.plotSize && (
                    <p>
                      Plot size: {p.plotSize} {p.areaUnit}
                    </p>
                  )}
                  {p.builtUpArea && (
                    <p>
                      Built-up / saleable: {p.builtUpArea} {p.areaUnit}
                    </p>
                  )}
                </div>
                <div>
                  <small>DEVELOPER</small>
                  <strong>{p.developer}</strong>
                </div>
                <div>
                  <small>AVAILABILITY</small>
                  <strong>{p.availabilityStatus}</strong>
                </div>
              </div>
              {(p.rera || p.approval) && (
                <div className="approval-panel">
                  <h3>Regulatory details in the brochure</h3>
                  {p.rera && (
                    <p>
                      RERA number: <strong>{p.rera}</strong>
                    </p>
                  )}
                  {p.approval && <p>{p.approval}</p>}
                  <small>
                    Brochure-sourced information. Confirm current registration
                    and approved plans before proceeding.
                  </small>
                </div>
              )}
            </section>
            <section id="highlights">
              <h2>Project highlights</h2>
              <ul className="check-list">
                {p.highlights.map((h) => (
                  <li key={h}>
                    <Check size={18} />
                    {h}
                  </li>
                ))}
              </ul>
            </section>
            {p.amenities.length > 0 && (
              <section id="amenities">
                <h2>Amenities & provisions</h2>
                <div className="amenity-grid">
                  {p.amenities.map((a) => (
                    <div key={a}>
                      <Check size={16} />
                      {a}
                    </div>
                  ))}
                </div>
                <p className="muted">
                  As described in the brochure; specifications and access
                  require current confirmation.
                </p>
              </section>
            )}
            {p.locationAdvantages.length > 0 && (
              <section id="location">
                <h2>Connected to what matters</h2>
                <p className="location">
                  <MapPin size={18} />
                  {p.location}
                </p>
                {p.googleMapsUrl && (
                  <a
                    className="text-link"
                    href={p.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open Google Maps
                  </a>
                )}
                <ul className="check-list">
                  {p.locationAdvantages.map((a) => (
                    <li key={a}>
                      <MapPin size={16} />
                      {a}
                    </li>
                  ))}
                </ul>
                <p className="muted">
                  Location references from the brochure. Confirm routes,
                  distances and site address with Rajeev.
                </p>
              </section>
            )}
            {p.floorPlans.length > 0 && (
              <section id="plans">
                <h2>Considered layouts</h2>
                <p>
                  Selected plans from the supplied brochure. Dimensions and
                  specifications require confirmation.
                </p>
                <Gallery images={p.floorPlans} name={p.name + " floor plan"} />
              </section>
            )}
            {p.brochureUrl && (
              <section id="brochure" className="brochure-panel">
                <FileText size={32} />
                <div>
                  <h2>The complete brochure</h2>
                  <p>Read the source material at your own pace.</p>
                </div>
                <a
                  className="button outline"
                  href={p.brochureUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Download size={17} />
                  Open brochure
                </a>
              </section>
            )}
            <div className="source-note">
              <h3>Before you decide</h3>
              <p>{p.sourceNote}</p>
              <p>
                Property consultation and enquiries through {business.name}. The
                development belongs to the stated developer.
              </p>
            </div>
            <section id="enquiry">
              <p className="eyebrow">
                LET’S TALK ABOUT{" "}
                {p.name.replace("Praneeth Pranav ", "").toUpperCase()}
              </p>
              <h2>
                Take the <em>next step.</em>
              </h2>
              {preview ? (
                <p>Customer forms are disabled in private preview.</p>
              ) : (
                <EnquiryForm
                  project={p.name}
                  propertyId={p.id}
                  type="Property Enquiry"
                />
              )}
            </section>
            <section id="site-visit">
              <h2>
                Schedule a <em>site visit.</em>
              </h2>
              {preview ? (
                <p>Publish to accept visit requests.</p>
              ) : (
                <SiteVisitForm project={p.name} />
              )}
            </section>
          </div>
          <aside className="enquiry-card">
            <p className="eyebrow">PERSONAL PROPERTY GUIDANCE</p>
            <h3>Interested in this project?</h3>
            <p>Get the latest details and arrange a visit with Rajeev.</p>
            <strong>{p.priceText}</strong>
            <span>{p.availabilityStatus}</span>
            <a
              className="button gold"
              href={whatsapp(p.name)}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={18} />
              WhatsApp Rajeev
            </a>
            <a className="button outline" href={business.tel}>
              <Phone size={17} />
              Call now
            </a>
            <a className="text-link" href="#enquiry">
              Enquire now
            </a>
            <SiteVisitLink />
            <small>
              Visits are subject to confirmation. Share your preferred date and
              time in the form.
            </small>
          </aside>
        </div>
        <section className="related">
          <div className="section-heading">
            <h2>
              More to <em>consider.</em>
            </h2>
            <Link className="text-link" href="/properties">
              All projects
            </Link>
          </div>
          <div className="property-grid">
            {all
              .filter((x) => x.id !== p.id)
              .slice(0, 3)
              .map((x) => (
                <PropertyCard key={x.id} property={x} />
              ))}
          </div>
        </section>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item:
                    (process.env.NEXT_PUBLIC_SITE_URL ||
                      "http://localhost:3000") + "/",
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Properties",
                  item:
                    (process.env.NEXT_PUBLIC_SITE_URL ||
                      "http://localhost:3000") + "/properties",
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: p.name,
                  item:
                    (process.env.NEXT_PUBLIC_SITE_URL ||
                      "http://localhost:3000") +
                    "/properties/" +
                    p.slug,
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
      </div>
    </Wrapper>
  );
}
