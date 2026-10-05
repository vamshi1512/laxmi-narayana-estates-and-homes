import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import {
  Building2,
  House,
  Trees,
  LandPlot,
  Store,
  Compass,
  Handshake,
  MessagesSquare,
  MapPinned,
  Phone,
  MessageCircle,
  Check,
} from "lucide-react";
import { HeroSearch } from "@/components/search";
import { PropertyCard } from "@/components/property-card";
import { properties, settings } from "@/lib/store";
import { contactFromSettings, whatsapp as makeWhatsApp } from "@/lib/contact";
export const metadata = { alternates: { canonical: "/" } };
export default async function Home() {
  const all = await properties(),
    featured = all
      .filter((p) => p.featured)
      .sort((a, b) => a.order - b.order)
      .slice(0, 6),
    s = await settings();
  const business = contactFromSettings(s),
    whatsapp = (project?: string) => makeWhatsApp(project, s.whatsappNumber);
  const story = all.find((p) => p.slug === "grove-park");
  return (
    <main id="main">
      <section className="hero">
        <Image
          src="/images/projects/knightwoods/1.webp"
          alt="Praneeth Knightwoods villas, architectural impression from the supplied brochure"
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="hero-background"
        />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <p className="eyebrow light">
            <span />
            HYDERABAD & TELANGANA
          </p>
          <h1>
            Find a place you’ll
            <br />
            be proud to call <em>home.</em>
          </h1>
          <p className="hero-copy">
            A considered selection of homes and land.
            <br />
            Personal guidance for every step that follows.
          </p>
          <div className="hero-buttons">
            <Link className="button gold" href="/properties">
              Explore properties
            </Link>
            <Link className="button translucent" href="/list-property">
              List your property
            </Link>
          </div>
          <div className="hero-bottom">
            <span>{s.tagline}</span>
            <span>PROPERTY CONSULTATION · RAJEEV</span>
          </div>
        </div>
        <div className="container search-container">
          <Suspense>
            <HeroSearch properties={all} />
          </Suspense>
        </div>
      </section>
      <section className="container categories">
        <div>
          <p className="eyebrow">SPACE FOR YOUR NEXT CHAPTER</p>
          <h2>
            What feels like <em>you?</em>
          </h2>
        </div>
        <div className="category-links">
          {[
            [Building2, "Apartments"],
            [House, "Villas"],
            [LandPlot, "Plots"],
            [Trees, "Farm Lands"],
            [Store, "Commercial"],
          ].map(([Icon, label]) => {
            const I = Icon as typeof Building2;
            return (
              <Link
                href={
                  "/properties?category=" + encodeURIComponent(label as string)
                }
                key={label as string}
              >
                <I size={29} />
                <span>{label as string}</span>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="featured-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE CONSIDERED COLLECTION</p>
              <h2>
                Places worth <em>exploring.</em>
              </h2>
              <p>
                Distinct communities. Different possibilities. One trusted point
                of contact.
              </p>
            </div>
            <Link className="button outline" href="/properties">
              View all projects
            </Link>
          </div>
          <div className="property-grid">
            {featured.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
          <p className="collection-note">
            Project visuals are brochure impressions. Current prices,
            specifications and availability are confirmed on enquiry.
          </p>
        </div>
      </section>
      <section className="container guidance">
        <div className="guidance-intro">
          <p className="eyebrow">PEOPLE BEFORE PROPERTY</p>
          <h2>
            A big decision.
            <br />
            <em>A steady hand.</em>
          </h2>
          <p>
            Finding a property starts with understanding what matters to you. We
            make room for your questions, explain the details and help you take
            the next step with clarity.
          </p>
          <Link className="text-link" href="/about">
            Get to know us
          </Link>
        </div>
        <div className="value-grid">
          {[
            [
              Compass,
              "Thoughtful guidance",
              "A shortlist shaped around your needs, location and plans.",
            ],
            [
              MessagesSquare,
              "Clear conversations",
              "Straight answers, with current details confirmed before you decide.",
            ],
            [
              MapPinned,
              "Local perspective",
              "Personal support across Hyderabad and Telangana.",
            ],
            [
              Handshake,
              "Support at every step",
              "From the first enquiry to a considered site visit.",
            ],
          ].map(([Icon, title, copy]) => {
            const I = Icon as typeof Compass;
            return (
              <div key={title as string}>
                <I size={27} />
                <h3>{title as string}</h3>
                <p>{copy as string}</p>
              </div>
            );
          })}
        </div>
      </section>
      {story && (
        <section className="project-story">
          <div className="story-photo">
            <Image
              src="/images/projects/grove-park/1.webp"
              alt="Spanish-inspired Grove Park villa elevations, architectural impression"
              fill
              sizes="(max-width: 768px) 100vw, 55vw"
            />
            <span>IN FOCUS · GROVE PARK</span>
          </div>
          <div className="story-content">
            <p className="eyebrow light">A DIFFERENT PACE OF LIVING</p>
            <h2>
              Room to live.
              <br />
              Space to <em>belong.</em>
            </h2>
            <p>
              Spanish-inspired triplex villas, generous layouts and a landscaped
              community setting. Discover Praneeth Pranav Grove Park.
            </p>
            <ul>
              <li>
                <Check size={17} />
                Triplex villas
              </li>
              <li>
                <Check size={17} />
                2,176–4,566 sq ft brochure saleable area
              </li>
              <li>
                <Check size={17} />
                Developer: Praneeth Group
              </li>
            </ul>
            <Link className="button gold" href="/properties/grove-park">
              Discover Grove Park
            </Link>
          </div>
        </section>
      )}
      <section className="container services-preview">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MORE THAN A PROPERTY SEARCH</p>
            <h2>
              Your plans. <em>Our support.</em>
            </h2>
          </div>
          <Link className="text-link" href="/services">
            Explore our services
          </Link>
        </div>
        <div className="service-grid">
          {[
            [
              "01",
              "Buy",
              "Find a home or land that fits the way you want to live.",
              "/properties",
            ],
            [
              "02",
              "Sell",
              "Share your property and discuss a considered marketing approach.",
              "/sell",
            ],
            [
              "03",
              "Rent",
              "Tell us your requirements and explore current rental options.",
              "/rent",
            ],
            [
              "04",
              "Invest",
              "Understand residential, land and commercial opportunities.",
              "/services#investment",
            ],
          ].map(([n, t, c, u]) => (
            <Link href={u} key={n}>
              <span>{n}</span>
              <h3>{t}</h3>
              <p>{c}</p>
              <strong>Let’s talk</strong>
            </Link>
          ))}
        </div>
      </section>
      <section className="cta-section">
        <div className="container">
          <div>
            <p className="eyebrow">LET’S FIND YOUR NEXT CHAPTER</p>
            <h2>
              Looking for the <em>right property?</em>
            </h2>
            <p>A conversation is a good place to start.</p>
          </div>
          <div>
            <a className="button navy" href={business.tel}>
              <Phone size={17} />
              Talk to Rajeev
            </a>
            <a
              className="button outline"
              href={whatsapp()}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={18} />
              WhatsApp now
            </a>
          </div>
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "RealEstateAgent",
            name: business.name,
            telephone: business.phone,
            contactPoint: [business.phone, business.secondaryPhone]
              .filter(Boolean)
              .map((telephone) => ({
                "@type": "ContactPoint",
                telephone,
                contactType: "customer service",
                areaServed: "IN",
              })),
            email: business.email,
            address: {
              "@type": "PostalAddress",
              streetAddress:
                "Villa No. 169, 1st Floor, Hirise Meadows, Mallampet",
              addressLocality: "K.V. Rangareddy",
              addressRegion: "Telangana",
              postalCode: "500090",
              addressCountry: "IN",
            },
            areaServed: ["Hyderabad", "Telangana"],
          }).replace(/</g, "\\u003c"),
        }}
      />
    </main>
  );
}
