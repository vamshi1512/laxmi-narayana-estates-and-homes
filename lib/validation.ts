import { z } from "zod";
const text = z
  .string()
  .trim()
  .max(5000)
  .transform((v) => v.replace(/[<>\u0000-\u0008]/g, ""));
export const enquirySchema = z.object({
  name: text.pipe(z.string().min(2, "Enter your full name").max(100)),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{10,18}$/, "Enter a valid phone number"),
  email: z.union([z.email(), z.literal("")]).optional(),
  property: text.optional(),
  propertyId: z.string().max(150).optional(),
  type: z.enum([
    "General",
    "Property Enquiry",
    "Buy",
    "Sell",
    "Rent",
    "Investment",
  ]),
  message: text.pipe(z.string().min(5, "Please share a little more detail")),
  source: z.string().max(300),
  consent: z.literal(true, { error: "Please consent to being contacted" }),
  website: z.string().max(0).optional(),
  visitDate: z.string().optional(),
});
export const submissionSchema = enquirySchema.extend({
  purpose: z.enum(["Sell", "Rent"]),
  category: z.enum([
    "Apartments",
    "Villas",
    "Houses",
    "Plots",
    "Farm Lands",
    "Commercial",
  ]),
  location: text.pipe(z.string().min(2)),
  size: text.pipe(z.string().min(1)),
  bedrooms: z.string().max(10),
  expectedPrice: z.string().max(100),
  whatsapp: z.string().max(20).optional(),
  photos: z.array(z.string().max(300)).max(8).default([]),
});
export const propertySchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2).max(180),
  developer: z.string().max(180),
  category: z.enum([
    "Apartments",
    "Villas",
    "Houses",
    "Plots",
    "Farm Lands",
    "Commercial",
  ]),
  transactionType: z.enum(["Buy", "Rent"]),
  location: z.string().min(2).max(200),
  postalCode: z.string().max(20).optional(),
  googleMapsUrl: z
    .union([
      z.literal(""),
      z
        .url()
        .refine(
          (v) =>
            /^https:\/\/(www\.)?(google\.[a-z.]+|maps\.google\.[a-z.]+|maps\.app\.goo\.gl)\//.test(
              v,
            ),
          "Use an HTTPS Google Maps URL",
        ),
    ])
    .optional(),
  plotSize: z.string().max(200).optional(),
  builtUpArea: z.string().max(200).optional(),
  areaUnit: z.string().max(50).optional(),
  city: z.string().max(100),
  state: z.string().max(100),
  shortDescription: z.string().max(500),
  longDescription: z.string().max(8000),
  configurations: z.array(z.string().max(100)),
  sizeText: z.string().max(200),
  priceText: z.string().max(200),
  availabilityStatus: z.string().max(200),
  rera: z.string().max(100),
  approval: z.string().max(300),
  highlights: z.array(z.string().max(300)),
  amenities: z.array(z.string().max(300)),
  locationAdvantages: z.array(z.string().max(300)),
  images: z.array(z.string().regex(/^\/(?:images|api\/files)\//)),
  floorPlans: z.array(z.string().regex(/^\/(?:images|api\/files)\//)),
  brochureUrl: z.union([
    z.literal(""),
    z.string().regex(/^\/(?:brochures|api\/files)\//),
  ]),
  featured: z.boolean(),
  status: z.enum(["draft", "published", "sold_out", "archived"]),
  order: z.number().int().min(0),
  sourceNote: z.string().max(2000),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const siteVisitSchema = enquirySchema.extend({
  type: z.literal("Site Visit"),
  message: text.default(""),
  property: text.pipe(z.string().min(2, "Choose a property")),
  visitDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(
      (v) =>
        !Number.isNaN(Date.parse(v)) &&
        new Date(v).toISOString().slice(0, 10) === v &&
        v >=
          new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
      "Choose today or a future date",
    ),
  visitTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a preferred time"),
});
export const settingsSchema = z.object({
  tagline: z.string().trim().max(150),
  notice: z.string().max(2000),
  businessName: z.string().trim().min(2).max(180),
  contactPerson: z.string().trim().min(2).max(100),
  primaryPhone: z.string().regex(/^\+?[\d\s()-]{10,18}$/),
  secondaryPhone: z
    .union([z.literal(""), z.string().regex(/^\+?[\d\s()-]{10,18}$/)])
    .optional(),
  whatsappNumber: z.string().regex(/^\+?[\d\s()-]{10,18}$/),
  email: z.email(),
  officeAddress: z.string().trim().min(5).max(1000),
  tgrera: z.string().max(100),
});
