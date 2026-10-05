import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Compass,
  Handshake,
  Check,
} from "lucide-react";
import { EnquiryForm } from "@/components/enquiry-form";
import { SubmissionForm } from "@/components/submission-form";
import { contactFromSettings, whatsapp as makeWhatsApp } from "@/lib/contact";
import { settings } from "@/lib/store";
const pages: Record<
  string,
  { title: string; eyebrow: string; heading: string; copy: string }
> = {
  services: {
    title: "Property Services",
    eyebrow: "YOUR PLANS. OUR SUPPORT.",
    heading: "Guidance for every property decision.",
    copy: "Buy, sell, rent or explore an investment with personal support across Hyderabad and Telangana.",
  },
  about: {
    title: "About Us",
    eyebrow: "LAXMI NARAYANA ESTATES AND HOMES",
    heading: "Good property decisions begin with trust.",
    copy: "We are a property consultancy serving Hyderabad and Telangana. Our work starts with listening and continues with clear, practical guidance.",
  },
  contact: {
    title: "Contact Rajeev",
    eyebrow: "A CONVERSATION IS A GOOD START",
    heading: "Let’s talk about your next chapter.",
    copy: "Share what you’re looking for. Rajeev can help you explore the possibilities.",
  },
  "list-property": {
    title: "List Your Property",
    eyebrow: "FOR PROPERTY OWNERS",
    heading: "Your property. A considered next step.",
    copy: "Tell us about a property you would like to sell or rent. Our team will review your details privately and contact you.",
  },
  sell: {
    title: "Sell Your Property",
    eyebrow: "MOVE FORWARD WITH CLARITY",
    heading: "Give your property the attention it deserves.",
    copy: "Discuss your property, your expectations and a suitable marketing approach with our team.",
  },
  rent: {
    title: "Rental Assistance",
    eyebrow: "A PLACE FOR RIGHT NOW",
    heading: "Find a rental that fits your life.",
    copy: "Tell us your location, budget and moving plans. We’ll discuss current rental options with you.",
  },
  privacy: {
    title: "Privacy Policy",
    eyebrow: "YOUR INFORMATION",
    heading: "Privacy, clearly explained.",
    copy: "How we use information you share with Laxmi Narayana Estates and Homes.",
  },
  terms: {
    title: "Terms of Use",
    eyebrow: "USING THIS WEBSITE",
    heading: "Details that help you decide.",
    copy: "Please read these terms before using the website or relying on project information.",
  },
};
export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params,
    p = pages[page];
  return p
    ? {
        title: p.title,
        description: p.copy,
        alternates: { canonical: "/" + page },
      }
    : { title: "Page not found" };
}
export default async function Page({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params,
    p = pages[page];
  if (!p) notFound();
  const s = await settings(),
    business = contactFromSettings(s),
    whatsapp = (project?: string) => makeWhatsApp(project, s.whatsappNumber),
    directions =
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(business.address);
  return (
    <main id="main" className="page-main">
      <div className="container page-heading">
        <p className="eyebrow">{p.eyebrow}</p>
        <h1>{p.heading}</h1>
        <p>{p.copy}</p>
      </div>
      {page === "contact" && (
        <div className="container contact-layout">
          <div>
            <div className="contact-card">
              <span className="eyebrow">YOUR POINT OF CONTACT</span>
              <h2>Rajeev</h2>
              <a href={business.tel}>
                <Phone />
                Primary · {business.phone}
              </a>
              {business.secondaryPhone && (
                <a href={business.secondaryTel}>
                  <Phone />
                  Secondary · {business.secondaryPhone}
                </a>
              )}
              <a className="email" href={"mailto:" + business.email}>
                <Mail />
                {business.email}
              </a>
              <p>
                <MapPin />
                {business.address}
              </p>
              <div className="button-row">
                <a
                  className="button gold"
                  href={whatsapp()}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={18} />
                  WhatsApp
                </a>
                <a
                  className="button outline"
                  href={directions}
                  target="_blank"
                  rel="noreferrer"
                >
                  Directions
                </a>
              </div>
            </div>
            <div className="office-note">
              <MapPin size={35} />
              <h3>Visit our Mallampet office</h3>
              <p>Please call ahead to arrange a convenient time.</p>
              <a
                className="text-link"
                href={directions}
                target="_blank"
                rel="noreferrer"
              >
                Open address in Google Maps
              </a>
            </div>
          </div>
          <div className="form-panel">
            <h2>How can we help?</h2>
            <EnquiryForm />
          </div>
        </div>
      )}
      {page === "list-property" && (
        <div className="container owner-layout">
          <aside>
            <h2>Let’s start with the essentials.</h2>
            <p>
              A clear description and photographs help us understand your
              property.
            </p>
            <ul className="check-list">
              <li>
                <Check size={18} />
                Private review by our team
              </li>
              <li>
                <Check size={18} />
                Personal follow-up
              </li>
              <li>
                <Check size={18} />
                Publication only after review
              </li>
            </ul>
            <p>Prefer to talk first?</p>
            <a className="text-link" href={business.tel}>
              Call Rajeev · {business.phone}
            </a>
          </aside>
          <div className="form-panel">
            <SubmissionForm />
          </div>
        </div>
      )}
      {page === "about" && (
        <>
          <div className="container about-layout">
            <div className="about-photo">
              <Image
                src="/images/projects/jaitra/2.webp"
                alt="Aerial architectural impression of Praneeth Jaitra from its brochure"
                fill
                sizes="(max-width:768px) 100vw, 50vw"
              />
            </div>
            <div>
              <p className="eyebrow">TRUST BUILDS BETTER TOMORROWS</p>
              <h2>
                Your needs at
                <br />
                the centre of the search.
              </h2>
              <p>
                A home, a piece of land or a commercial space means something
                different to everyone. We help you clarify your priorities,
                explore relevant projects and ask the questions that matter.
              </p>
              <p>
                Laxmi Narayana Estates and Homes provides property consultation.
                Developments presented here belong to their respective
                developers; we help you explore them and connect your enquiry
                with the right information.
              </p>
              <div className="about-values">
                <div>
                  <Compass />
                  <h3>Carefully considered</h3>
                  <p>We focus on a relevant shortlist and confirmed details.</p>
                </div>
                <div>
                  <Handshake />
                  <h3>Personally supported</h3>
                  <p>Speak directly with Rajeev, from enquiry to site visit.</p>
                </div>
              </div>
              <Link className="button navy" href="/contact">
                Start a conversation
              </Link>
            </div>
          </div>
        </>
      )}
      {page === "services" && (
        <div className="container services-full">
          {[
            [
              "Buy",
              "From requirements to a shortlist",
              "Explore apartments, villas, plots, farmland and commercial spaces. We help clarify your preferences, compare brochure information and request current details.",
              "/properties",
            ],
            [
              "Sell",
              "A considered approach to your property",
              "Share your property details privately. We review the submission, discuss your expectations and agree the next steps before a listing is published.",
              "/sell",
            ],
            [
              "Rent",
              "Practical support for your next move",
              "Discuss your preferred area, property type and moving plans. Rental inventory is confirmed on request.",
              "/rent",
            ],
            [
              "Investment",
              "Understand the opportunity",
              "Explore residential, plot and commercial options in the context of your goals. Independent legal, tax and financial advice is recommended before committing.",
              "/contact",
            ],
          ].map(([t, h, c, u], i) => (
            <section id={t.toLowerCase()} key={t}>
              <span className="service-number">0{i + 1}</span>
              <div>
                <p className="eyebrow">{t.toUpperCase()}</p>
                <h2>{h}</h2>
                <p>{c}</p>
                <Link className="button outline" href={u}>
                  Explore {t.toLowerCase()} support
                </Link>
              </div>
            </section>
          ))}
        </div>
      )}
      {(page === "sell" || page === "rent") && (
        <div className="container contact-layout">
          <div>
            <h2>
              {page === "sell"
                ? "A clear path from the first conversation."
                : "Tell us what works for you."}
            </h2>
            <ol className="process-list">
              {(page === "sell"
                ? [
                    "Share the property’s location, size and condition.",
                    "Discuss pricing expectations and presentation.",
                    "Review enquiries and suitable site visits.",
                  ]
                : [
                    "Tell us your preferred location and configuration.",
                    "Discuss current rental inventory and your requirements.",
                    "Arrange a viewing, subject to availability.",
                  ]
              ).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            {page === "sell" && (
              <Link className="button navy" href="/list-property">
                Submit your property
              </Link>
            )}
            <p>
              Current pricing, inventory and terms require direct confirmation.
            </p>
          </div>
          <div className="form-panel">
            <h2>
              {page === "sell" ? "Discuss your sale" : "Enquire about rentals"}
            </h2>
            <EnquiryForm type={page === "sell" ? "Sell" : "Rent"} />
          </div>
        </div>
      )}
      {(page === "privacy" || page === "terms") && (
        <article className="container legal-content">
          {page === "privacy" ? (
            <>
              <h2>Information you share</h2>
              <p>
                Enquiry and property submission forms collect your name, contact
                details, requirements and any property information or
                photographs you choose to provide. We use this information to
                respond, discuss property options, arrange visits and review
                listings.
              </p>
              <h2>Private records</h2>
              <p>
                Enquiries, owner submissions and internal notes are not
                displayed publicly. Authorised administrators may access them
                for business follow-up. Information may be shared with a
                relevant developer or property owner where needed to fulfil your
                request; please tell us if you have preferences about sharing.
              </p>
              <p>
                When configured, enquiry and visit notifications are delivered
                privately to our team through an email provider. Hosting,
                database and email providers process these details only to
                support the service.
              </p>
              <h2>Storage and retention</h2>
              <p>
                We retain enquiry information while it is useful for responding
                and supporting your property request, and review records when
                they are no longer needed. Contact us to request a correction or
                discuss removal.
              </p>
              <h2>Cookies and external links</h2>
              <p>
                The administration area uses sign-in cookies. The website links
                to WhatsApp and Google Maps, which operate under their own
                privacy policies. Future analytics or marketing tools should be
                disclosed here before activation.
              </p>
              <h2>Contact us</h2>
              <p>
                For privacy questions, email{" "}
                <a href={"mailto:" + business.email}>{business.email}</a> or
                call <a href={business.tel}>{business.phone}</a>.
              </p>
            </>
          ) : (
            <>
              <h2>Project information</h2>
              <p>
                Project descriptions, plans and visuals are sourced from
                supplied brochures and may be historical or tentative.
                Architectural impressions may differ from completed
                construction. Current prices, availability, approvals,
                dimensions and specifications must be confirmed directly.
              </p>
              <h2>Our role</h2>
              <p>
                Laxmi Narayana Estates and Homes provides property consultation
                and enquiry assistance. Projects belong to their stated
                developers. Presentation on this website does not establish
                ownership, construction responsibility or a developer
                partnership.
              </p>
              <h2>No offer or guarantee</h2>
              <p>
                Website content is informational and does not constitute a
                binding property offer, legal opinion or investment
                recommendation. No appreciation, rental yield or investment
                return is guaranteed. Obtain independent legal and financial
                advice and verify title and approvals before a transaction.
              </p>
              <h2>Submissions</h2>
              <p>
                Submit only property information and media you are authorised to
                share. Submissions are reviewed privately and are not
                automatically published. We may request clarification or decline
                a listing.
              </p>
              <h2>Enquiries and visits</h2>
              <p>
                An enquiry or requested date does not confirm a reservation or
                site visit. Our team will contact you to discuss arrangements.
              </p>
              <h2>Questions</h2>
              <p>
                Contact Rajeev at <a href={business.tel}>{business.phone}</a>{" "}
                for clarification.
              </p>
            </>
          )}
          <p className="muted">
            Updated 5 October 2026. The business should review this policy
            before public launch.
          </p>
        </article>
      )}
    </main>
  );
}
