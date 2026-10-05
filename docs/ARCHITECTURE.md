# Architecture

One Next.js App Router application serves public pages, owner screens and API handlers. The existing navy/gold component system remains intact.

```mermaid
flowchart TD
  Customer[Customer browser] --> Next[Next.js on Vercel]
  Owner[Rajeev / owner browser] --> Admin[Next.js private admin]
  Admin --> Auth[Supabase Auth verified user]
  Auth --> Role[profiles role = owner]
  Role --> API[Authorised server API / data access]
  Next --> Public[Published property reads]
  Public --> DB[(Supabase PostgreSQL + RLS)]
  API --> DB
  API --> Storage[Private Supabase Storage]
  Customer --> Forms[Validated rate-limited enquiry / visit / submission API]
  Forms --> DB
  Forms --> Optional[Optional server-side Resend after save]
```

## Boundaries

`app/(public)` renders settings and published property data. `components/search.tsx` derives options from the current published collection; draft locations never enter filters. `components/property-detail.tsx` is shared by published pages and protected owner preview. Private preview disables customer submission controls.

`app/admin/(protected)` guards dashboard/editor/lead/settings routes. `proxy.ts` refreshes Supabase sessions and redirects anonymous users; layout, data access and API handlers independently verify owner access. No public signup route exists. Manager/sales roles are reserved without permissions.

`lib/store.ts` is server-only. Supabase's service role performs validated application persistence after explicit owner checks, or validated public-form checks. RLS protects direct browser SDK access; it does not replace server checks where service-role bypass is used. Typed JSON records are the editable property truth; generated SQL columns and image triggers expose relational views.

`/api/uploads` verifies owner access for property media, validates size/content and uses generated names. Public submission photos enter a private bucket. `/api/files/[id]` permits owner access or published property references, never private submission photos. Static bundled marketing brochures in `public/` are intentionally public.

Notifications run server-side after successful persistence. Missing keys or delivery failures do not roll back leads. No WhatsApp Business API integration exists.

## Local and PWA

Without Supabase, signed local HTTP-only sessions and atomic ignored filesystem records support development. Local mode is disabled on Vercel. Seed files supply initial projects, not a second owner-editable database.

Manifest, icons, theme and service worker prepare supported-device installation. The worker caches only a generic offline screen; admin/API/customer records are excluded. Normal public navigation remains network-first; this is not an offline property database or native app.

See DATABASE.md for schema, SECURITY.md for trust boundaries and DEVELOPER_GUIDE.md for route/component details.
