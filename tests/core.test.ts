import { test } from "node:test";
import assert from "node:assert/strict";
import { filterProperties, bySlug } from "../lib/filter";
import { contactFromSettings, whatsapp } from "../lib/contact";
import {
  enquirySchema,
  submissionSchema,
  propertySchema,
} from "../lib/validation";
import { seedProperties } from "../lib/seed";
const lead = {
  name: "Test Customer",
  phone: "+919999999999",
  email: "",
  type: "General",
  message: "Please share current project details.",
  source: "/contact",
  consent: true,
  website: "",
};
test("filters match category, configuration, location and purpose", () => {
  assert.equal(
    filterProperties(seedProperties, { category: "Villas" }).length,
    2,
  );
  assert.equal(
    filterProperties(seedProperties, {
      location: "Hydernagar",
      configuration: "2 BHK",
    }).length,
    2,
  );
  assert.equal(
    filterProperties(seedProperties, { transaction: "Rent" }).length,
    0,
  );
  assert.equal(filterProperties(seedProperties, { q: "Nebula" }).length, 1);
});
test("public search and slug lookup exclude unpublished records", () => {
  const p = { ...seedProperties[0], status: "draft" as const };
  assert.equal(bySlug([p], p.slug), undefined);
  assert.equal(filterProperties([p], {}).length, 0);
  assert.equal(bySlug(seedProperties, "jaitra")?.id, "jaitra");
  assert.equal(bySlug(seedProperties, "missing"), undefined);
});
test("WhatsApp project message is encoded with the business number", () => {
  const url = new URL(whatsapp("Grove Park & Villas"));
  assert.equal(url.pathname, "/919669889777");
  assert.equal(
    url.searchParams.get("text"),
    "Hi, I'm interested in Grove Park & Villas. Please share the latest price and availability.",
  );
  assert.match(whatsapp(), /wa.me/);
});
test("enquiries require contact, meaningful message, consent and honeypot", () => {
  assert.ok(enquirySchema.safeParse(lead).success);
  for (const patch of [
    { phone: "123" },
    { name: "" },
    { consent: false },
    { message: "Hi" },
    { email: "broken" },
    { website: "spam" },
  ])
    assert.equal(enquirySchema.safeParse({ ...lead, ...patch }).success, false);
});
test("submission validation requires purpose, location and size", () => {
  const s = {
    ...lead,
    purpose: "Sell",
    category: "Villas",
    location: "Mallampet",
    size: "200 sq yd",
    bedrooms: "3",
    expectedPrice: "",
  };
  assert.ok(submissionSchema.safeParse(s).success);
  assert.equal(
    submissionSchema.safeParse({ ...s, location: "" }).success,
    false,
  );
});
test("property validation rejects malformed slugs and unsafe asset URLs", () => {
  assert.ok(propertySchema.safeParse(seedProperties[0]).success);
  assert.equal(
    propertySchema.safeParse({ ...seedProperties[0], slug: "Bad URL!" })
      .success,
    false,
  );
  assert.equal(
    propertySchema.safeParse({
      ...seedProperties[0],
      images: ["javascript:alert(1)"],
    }).success,
    false,
  );
});
test("all ten projects retain matched brochures and honest price wording", () => {
  assert.equal(seedProperties.length, 10);
  assert.equal(new Set(seedProperties.map((p) => p.slug)).size, 10);
  for (const p of seedProperties) {
    assert.equal(p.brochureUrl, "/brochures/" + p.slug + ".pdf");
    assert.equal(p.priceText, "Contact for Latest Price");
    assert.ok(p.sourceNote);
  }
});

test("local sessions reject tampering and missing configuration", async () => {
  const { signLocal, verifyLocal } = await import("../lib/local-session");
  process.env.LOCAL_ADMIN_EMAIL = "test@lne.local";
  process.env.LOCAL_ADMIN_PASSWORD = "private-test-password";
  process.env.LOCAL_SESSION_SECRET =
    "a-test-secret-that-is-at-least-32-characters-long";
  const token = signLocal("test@lne.local");
  assert.equal(verifyLocal(token), true);
  assert.equal(verifyLocal(token + "x"), false);
  assert.equal(verifyLocal(signLocal("other@lne.local")), false);
  delete process.env.LOCAL_SESSION_SECRET;
  assert.equal(verifyLocal(token), false);
});

test("Royal Heights retains its exact brochure permit and all existing projects", () => {
  const p = seedProperties.find((p) => p.slug === "royal-heights")!;
  assert.equal(p.developer, "Yugandhar Real Stone");
  assert.match(p.approval, /0002\/LO\/3054\/2024/);
  assert.equal(p.rera, "");
  assert.equal(p.locationAdvantages.length, 13);
  assert.equal(p.availabilityStatus, "Availability on Request");
  for (const slug of [
    "jaitra",
    "aavaas",
    "aranya-retreat",
    "sterling-orchids",
    "riverside",
    "ixora",
    "grove-park",
    "solitaire",
    "knightwoods",
  ])
    assert.ok(seedProperties.find((p) => p.slug === slug));
});
test("site visits validate future date, time, property and consent", async () => {
  const { siteVisitSchema } = await import("../lib/validation");
  const v = {
    ...lead,
    type: "Site Visit",
    property: "Royal Heights",
    visitDate: "2099-01-01",
    visitTime: "10:30",
    message: "",
  };
  assert.ok(siteVisitSchema.safeParse(v).success);
  for (const patch of [
    { visitDate: "2020-01-01" },
    { visitTime: "25:00" },
    { visitDate: "2099-02-31" },
    { property: "" },
    { consent: false },
  ])
    assert.equal(siteVisitSchema.safeParse({ ...v, ...patch }).success, false);
});
test("future published locations work without code changes", () => {
  const p = {
    ...seedProperties[0],
    id: "future",
    slug: "future",
    location: "Kompally",
    status: "published" as const,
  };
  assert.equal(
    filterProperties([...seedProperties, p], { location: "Kompally" }).length,
    1,
  );
  assert.equal(
    filterProperties([{ ...p, status: "draft" }], { location: "Kompally" })
      .length,
    0,
  );
});
test("settings validate contact fields and map URLs reject unsafe hosts", async () => {
  const { settingsSchema } = await import("../lib/validation");
  const s = {
    tagline: "Trust",
    notice: "",
    businessName: "LNE Homes",
    contactPerson: "Rajeev",
    primaryPhone: "+919669889777",
    whatsappNumber: "+919669889777",
    email: "owner@example.com",
    officeAddress: "Mallampet Hyderabad",
    tgrera: "",
  };
  assert.ok(settingsSchema.safeParse(s).success);
  assert.equal(
    settingsSchema.safeParse({ ...s, email: "invalid" }).success,
    false,
  );
  assert.equal(
    propertySchema.safeParse({
      ...seedProperties[0],
      googleMapsUrl: "https://evil.example/google.com",
    }).success,
    false,
  );
  assert.ok(
    propertySchema.safeParse({
      ...seedProperties[0],
      googleMapsUrl: "https://maps.app.goo.gl/valid",
    }).success,
  );
});

test("secondary contact is optional and never changes primary WhatsApp", () => {
  const s = { tagline: "Trust", notice: "", secondaryPhone: "+91 98859 97666" };
  const contact = contactFromSettings(s);
  assert.equal(contact.secondaryTel, "tel:+919885997666");
  assert.equal(contact.tel, "tel:+919669889777");
  assert.equal(new URL(whatsapp()).pathname, "/919669889777");
  assert.equal(
    contactFromSettings({ ...s, secondaryPhone: "" }).secondaryPhone,
    "",
  );
});
