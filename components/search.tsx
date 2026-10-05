"use client";
import { useState } from "react";
import {
  Search,
  MapPin,
  Building2,
  SlidersHorizontal,
  Grid2X2,
  List,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { filterProperties, type Filters } from "@/lib/filter";
import { PropertyCard } from "./property-card";
import type { Property } from "@/lib/types";
export function HeroSearch({ properties }: { properties: Property[] }) {
  const [transaction, setTransaction] = useState("Buy");
  return (
    <div className="hero-search">
      <div className="search-tabs">
        {["Buy", "Rent"].map((t) => (
          <button
            key={t}
            className={t === transaction ? "active" : ""}
            onClick={() => setTransaction(t)}
            type="button"
          >
            {t === "Buy" ? "Buy a property" : "Rent a property"}
          </button>
        ))}
        <span>YOUR NEXT CHAPTER STARTS HERE</span>
      </div>
      <form action="/properties" className="search-fields">
        <input type="hidden" name="transaction" value={transaction} />
        <label>
          <span>
            <MapPin size={15} />
            LOCATION
          </span>
          <select name="location" defaultValue="">
            <option value="">All locations</option>
            {[...new Set(properties.map((p) => p.location))].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          <span>
            <Building2 size={15} />
            PROPERTY TYPE
          </span>
          <select name="category" defaultValue="">
            <option value="">Any property</option>
            {[...new Set(properties.map((p) => p.category))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span>CONFIGURATION</span>
          <select name="configuration" defaultValue="">
            <option value="">Any configuration</option>
            {[...new Set(properties.flatMap((p) => p.configurations))].map(
              (c) => (
                <option key={c}>{c}</option>
              ),
            )}
          </select>
        </label>
        <button className="button gold" type="submit">
          <Search size={18} /> Find properties
        </button>
      </form>
    </div>
  );
}
export function Discovery({ properties }: { properties: Property[] }) {
  const params = useSearchParams(),
    router = useRouter(),
    f: Filters = {
      q: params.get("q") || "",
      location: params.get("location") || "",
      category: params.get("category") || "",
      configuration: params.get("configuration") || "",
      transaction: params.get("transaction") || "",
      developer: params.get("developer") || "",
      sort: params.get("sort") || "Featured",
    };
  const [mobile, setMobile] = useState(false),
    [list, setList] = useState(false);
  const results = filterProperties(properties, f);
  function change(key: string, value: string) {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    router.replace("/properties?" + p.toString(), { scroll: false });
  }
  return (
    <div className="discovery">
      <aside className={`filter-panel ${mobile ? "filter-open" : ""}`}>
        <div className="filter-title">
          <h2>Find your fit</h2>
          <button
            className="filter-close icon-button"
            aria-label="Close filters"
            onClick={() => setMobile(false)}
          >
            <X />
          </button>
        </div>
        <label>
          Search projects
          <input
            placeholder="Project, place or developer"
            value={f.q}
            onChange={(e) => change("q", e.target.value)}
          />
        </label>
        {[
          [
            "Location",
            "location",
            [...new Set(properties.map((p) => p.location))],
          ],
          [
            "Property type",
            "category",
            [...new Set(properties.map((p) => p.category))],
          ],
          [
            "Configuration",
            "configuration",
            [...new Set(properties.flatMap((p) => p.configurations))],
          ],
          ["Purpose", "transaction", ["Buy", "Rent"]],
          [
            "Developer",
            "developer",
            [...new Set(properties.map((p) => p.developer))],
          ],
        ].map(([label, key, options]) => (
          <label key={key as string}>
            {label}
            <select
              value={f[key as keyof Filters] || ""}
              onChange={(e) => change(key as string, e.target.value)}
            >
              <option value="">All {String(label).toLowerCase()}s</option>
              {(options as string[]).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
        <button
          className="text-link"
          onClick={() => router.replace("/properties", { scroll: false })}
        >
          Clear all filters
        </button>
        <p className="filter-note">
          Prices and availability are confirmed personally. Tell us what works
          for you.
        </p>
        <button
          className="button navy filter-close"
          onClick={() => setMobile(false)}
        >
          Show {results.length} projects
        </button>
      </aside>
      <div className="results">
        <div className="results-toolbar">
          <span>
            <strong>{results.length}</strong> projects to explore
          </span>
          <button
            className="button outline small mobile-filter"
            onClick={() => setMobile(true)}
          >
            <SlidersHorizontal size={16} />
            Filters
          </button>
          <label className="sort-label">
            Sort by
            <select
              value={f.sort}
              onChange={(e) => change("sort", e.target.value)}
            >
              {["Featured", "Newest", "Name", "Location"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <div className="view-toggle">
            <button
              aria-label="Grid view"
              aria-pressed={!list}
              onClick={() => setList(false)}
            >
              <Grid2X2 size={18} />
            </button>
            <button
              aria-label="List view"
              aria-pressed={list}
              onClick={() => setList(true)}
            >
              <List size={18} />
            </button>
          </div>
        </div>
        {results.length ? (
          <div className={`property-grid ${list ? "list-view" : ""}`}>
            {results.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Building2 size={42} />
            <h2>A different search, a new possibility.</h2>
            <p>
              No brochure-backed projects match these filters. Contact Rajeev
              for current inventory, or broaden your search.
            </p>
            <button
              className="button navy"
              onClick={() => router.replace("/properties")}
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
