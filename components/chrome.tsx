"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Menu,
  X,
  Phone,
  MessageCircle,
  MapPin,
  Mail,
  Building2,
} from "lucide-react";
import { useBusiness } from "./business-provider";
export function Wordmark() {
  return (
    <span className="wordmark">
      <Building2 aria-hidden="true" />
      <span>
        LAXMI NARAYANA<small>ESTATES & HOMES</small>
        <span className="brand-by">By KRV</span>
      </span>
    </span>
  );
}
export function Header() {
  const { business, whatsapp, settings } = useBusiness();
  void settings;
  const pathname = usePathname(),
    [open, setOpen] = useState(false),
    [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", f);
    f();
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    if (!open) return;
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [open]);
  const home = pathname === "/";
  return (
    <header className={`header ${home && !scrolled ? "over-hero" : ""}`}>
      <div className="header-inner">
        <Link href="/" aria-label={business.name}>
          <Wordmark />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {[
            ["Home", "/"],
            ["Properties", "/properties"],
            ["Services", "/services"],
            ["List Property", "/list-property"],
            ["About", "/about"],
            ["Contact", "/contact"],
          ].map(([label, url]) => (
            <Link
              key={url}
              href={url}
              aria-current={pathname === url ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <a className="call-link" href={business.tel}>
            <Phone size={16} /> Call {business.contactPerson}
          </a>
          <a
            className="button gold small"
            href={whatsapp()}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={16} /> Enquire
          </a>
          <button
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-menu"
          className="mobile-nav"
          aria-label="Mobile navigation"
        >
          {[
            ["Home", "/"],
            ["Properties", "/properties"],
            ["Services", "/services"],
            ["List Property", "/list-property"],
            ["About", "/about"],
            ["Contact", "/contact"],
          ].map(([label, url]) => (
            <Link href={url} key={url} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <a href={business.tel}>Call {business.phone}</a>
        </nav>
      )}
    </header>
  );
}
export function Footer({ notice }: { notice: string }) {
  const { business, settings } = useBusiness();
  void settings;
  return (
    <footer>
      <div className="container footer-grid">
        <div>
          <Link href="/">
            <Wordmark />
          </Link>
          <p>
            Thoughtful property guidance.
            <br />A better place to begin.
          </p>
          <span className="eyebrow">{settings.tagline.toUpperCase()}</span>
        </div>
        <div>
          <h3>Explore</h3>
          {["Apartments", "Villas", "Plots", "Farm Lands", "Commercial"].map(
            (c) => (
              <Link
                key={c}
                href={"/properties?category=" + encodeURIComponent(c)}
              >
                {c}
              </Link>
            ),
          )}
        </div>
        <div>
          <h3>Our business</h3>
          {[
            ["Services", "/services"],
            ["Sell your property", "/sell"],
            ["Rent a property", "/rent"],
            ["About us", "/about"],
            ["Contact", "/contact"],
          ].map(([l, u]) => (
            <Link key={u} href={u}>
              {l}
            </Link>
          ))}
        </div>
        <div>
          <h3>Let’s talk property</h3>
          <a href={business.tel}>
            <Phone size={15} />
            {business.phone}
          </a>
          {business.secondaryPhone && (
            <a href={business.secondaryTel}>
              <Phone size={15} />
              {business.secondaryPhone}
            </a>
          )}
          <a className="email" href={"mailto:" + business.email}>
            <Mail size={15} />
            {business.email}
          </a>
          <p>
            <MapPin size={16} />
            {business.address}
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>
          TGRERA Registration: {settings.tgrera || "To be updated"}
          <br />
          {notice}
        </p>
        <div>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/admin">Admin</Link>
        </div>
        <span>
          © {new Date().getFullYear()} {business.name}
        </span>
      </div>
    </footer>
  );
}
export function MobileContact() {
  const { business, whatsapp, settings } = useBusiness();
  void settings;
  return (
    <div className="mobile-contact">
      <a href={business.tel}>
        <Phone size={18} />
        Call {business.contactPerson}
      </a>
      <a href={whatsapp()} target="_blank" rel="noreferrer">
        <MessageCircle size={18} />
        WhatsApp
      </a>
    </div>
  );
}
