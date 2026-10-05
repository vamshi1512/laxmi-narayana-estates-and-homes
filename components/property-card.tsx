"use client";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Building2, Trees, MessageCircle } from "lucide-react";
import { useBusiness } from "./business-provider";
import type { Property } from "@/lib/types";
export function ProjectImage({
  property,
  priority = false,
}: {
  property: Property;
  priority?: boolean;
}) {
  return property.images[0] ? (
    <Image
      src={property.images[0]}
      alt={`${property.name} — architectural impression from project brochure`}
      fill
      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
      loading={priority ? "eager" : "lazy"}
    />
  ) : (
    <div
      className={`project-no-image ${property.category === "Farm Lands" ? "land" : ""}`}
    >
      {property.category === "Farm Lands" ? (
        <Trees size={52} />
      ) : (
        <Building2 size={52} />
      )}
      <span>{property.name}</span>
      <small>Project imagery on request</small>
    </div>
  );
}
export function PropertyCard({ property: p }: { property: Property }) {
  const { whatsapp } = useBusiness();
  return (
    <article className="property-card">
      <Link
        href={"/properties/" + p.slug}
        className="card-image"
        aria-label={`View ${p.name}`}
      >
        <ProjectImage property={p} />
        <span className="image-tag">{p.category}</span>
        {p.featured && <span className="featured-tag">SELECTED PROJECT</span>}
      </Link>
      <div className="card-body">
        <p className="developer">{p.developer}</p>
        <h3>
          <Link href={"/properties/" + p.slug}>
            {p.name
              .replace("Praneeth KKR’s Pranav ", "")
              .replace("Praneeth Pranav ", "")}
          </Link>
        </h3>
        <p className="location">
          <MapPin size={14} />
          {p.location}
        </p>
        <div className="card-spec">
          {p.configurations.join(" · ") || "Details on request"}
          <span>{p.sizeText}</span>
        </div>
        {p.rera && <span className="approval">RERA stated in brochure</span>}
        <div className="card-bottom">
          <div>
            <small>PRICE</small>
            <strong>{p.priceText}</strong>
          </div>
          <Link className="text-link" href={"/properties/" + p.slug}>
            View details
          </Link>
        </div>
        <a
          className="card-enquire"
          href={whatsapp(p.name)}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle size={15} /> Enquire about this project
        </a>
      </div>
    </article>
  );
}
