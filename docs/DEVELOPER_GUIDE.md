# Laxmi Narayana Estates and Homes — By KRV

Existing Next.js 16 App Router / React / strict TypeScript site, extended without changing the navy/gold design or removing any original project. Tailwind v4 plus custom CSS, Lucide, React Hook Form, Zod, Supabase Auth/Postgres/Storage. Preferred testing deployment: Vercel + Supabase. No deployment has been made.

## Local run

Requires Node.js 22+ and npm.

```sh
npm ci
node scripts/setup-local-admin.mjs
npm run dev
```

Open http://127.0.0.1:3000. For local admin, open `/admin/login`. Existing local email: `admin@lne.local`. Read the generated password privately from ignored `.env.local`; it is not a committed default. New developers can run `LOCAL_SETUP_EMAIL=krvlaxminarayanaestatesandhome@gmail.com node scripts/setup-local-admin.mjs` before an account exists. The setup script preserves an existing account. Passwords and signing secrets are randomly generated, never committed or printed.

Local records/files persist privately under `.local-data/`, with atomic writes. This fallback is for local testing only and is disabled on Vercel. When Supabase is configured, local credentials are ignored and all application reads/writes use Supabase. The seed JSON is not a second editable database. Changing seed files does not overwrite records edited by the owner.

## What changed

- Added a secondary gold “By KRV” to the existing text wordmark, desktop/mobile/footer/login.
- Preserved all nine projects; added Royal Heights with brochure-derived entrance artwork and exact LP number.
- Added profiles/owner-role authorization, dedicated site visits, private notes, relational property/image fields and separate private upload buckets through an additive migration.
- Extended property editor with postal code/Google Maps URL, plot/built-up area and units, dynamic configuration/highlight/amenity/location rows, cover/order controls, preview, explicit publish/unpublish/archive/delete actions.
- Added a focus-trapped in-page destructive confirmation; removed browser pop-up dependency. Removed uploaded media requires explicit confirmation before saving/deleting; shared references remain protected.
- Expanded business settings; public phone, WhatsApp, email, address, registration notice and tagline reflect saved settings.
- Added optional asynchronous Resend notifications. A delivery error never rolls back saved enquiries.
- Improved phone-sized admin tables/cards, controls and navigation. Manifest, PNG/maskable/Apple icons, theme colour and minimal service worker prepare installation on supported browsers. Only the generic offline screen is cached.

The neutral vector-derived icon remains a placeholder. A company logo asset was not available in the repository or this PDF attachment; the clean existing wordmark is preserved.

## Routes and implementation map

Public: `/`, `/properties`, `/properties/[slug]`, `/services`, `/sell`, `/rent`, `/list-property`, `/about`, `/contact`, `/privacy`, `/terms`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`.

Admin: `/admin/login`, `/admin`, `/admin/properties`, `/admin/properties/new`, `/admin/properties/[id]/edit`, **`/admin/properties/[id]/preview`**, `/admin/enquiries`, `/admin/site-visits`, `/admin/property-submissions`, `/admin/settings`. No registration route exists.

New/shared files:

| File | Purpose |
|---|---|
| `supabase/migrations/002_owner_workflows.sql` | Additive schema and RLS upgrade |
| `components/property-detail.tsx` | Existing detail UI shared with private preview |
| `components/site-visit-form.tsx`, `app/api/site-visits/route.ts` | Dedicated request workflow |
| `components/business-provider.tsx` | Editable public business information |
| `lib/notifications.ts` | Server-only Resend abstraction |
| `app/manifest.ts`, `components/pwa-registration.tsx`, `public/sw.js`, `public/offline.html`, `public/icons/` | Installability preparation |
| `scripts/verify-api.mjs`, `scripts/verify-supabase.mjs` | Local workflow and live RLS smoke tests |
| `data/properties.json`, `../data/SOURCE_REVIEW.md`, `public/brochures/royal-heights.pdf`, `public/images/projects/royal-heights/entrance-render.webp` | Preserved source collection plus Royal Heights |

Existing `components/admin.tsx`, `chrome.tsx`, `search.tsx`, `gallery.tsx`, `enquiry-form.tsx`, `lib/store.ts`, `auth.ts`, `validation.ts`, `contact.ts`, `proxy.ts`, public/admin layouts, API routes and CSS were extended.

## Database schema and safe migration

For a **new Supabase project**, run these in the SQL Editor in order:

1. `supabase/migrations/001_platform.sql`
2. `supabase/migrations/002_owner_workflows.sql`

For a project already using migration 001, back up first and run **only 002**. These are versioned migrations; do not rerun them blindly. Migration 002 preserves existing IDs/JSON and legacy admin authorization, converts the old `sold-out` spelling to `sold_out`, and copies historical visit requests to their own table. Existing enquiries are retained.

Tables: `profiles`, `properties`, `property_images`, `enquiries`, `site_visits`, `property_submissions`, `admin_notes`, `settings`, `files`, `rate_limits`, plus legacy `admin_users` retained for compatibility. Properties have the requested relational name/developer/type/location/configuration/price/approval/media fields, creation/update timestamps and private author identity. Generated columns project the existing typed JSON record so there is one editable source of truth. A database trigger synchronises ordered image rows. Enquiries include a property ID and name snapshot. Notes are private both in lead records and `admin_notes`.

Only `published` records appear publicly. `draft`, `sold_out` and `archived` are hidden. Publishing adds locations/configurations/types dynamically to search; no code change is needed for Kompally or future localities. Filter values retain established category names internally; owner inputs show Apartment/House/Villa/Residential Plot/Farm Land/Commercial.

RLS is enabled for every table. Public property/image reads require a published parent. Anonymous private-record reads and mutations are denied. Author UUIDs have column restrictions and are not publicly readable. The owner role has management policies; manager/sales roles are reserved but do not currently grant access. Profiles cannot be self-created or self-promoted. Validated public form writes and private submission photos use the server service role, never an anonymous database insert policy. Rate-limit RPC is service-role only.

## Create Rajeev’s sole owner account securely

1. In Supabase **Authentication settings**, disable **Allow new users to sign up**. Set Site URL to the temporary Vercel URL when available. No website sign-up page is provided.
2. In **Authentication → Users → Add user → Create new user**, enter `krvlaxminarayanaestatesandhome@gmail.com`, set an individually generated strong password kept in a password manager, and enable **Auto Confirm User** for this manually authorised account. Give Rajeev that password through a secure private channel. Do not put it in this repository, README, chat or public configuration. Create exactly this one owner account; no invitation callback or public password-creation flow is implemented.
3. Copy this user’s actual UUID and execute:

```sql
insert into public.profiles(id, display_name, role)
values ('REPLACE-WITH-RAJEEV-AUTH-UUID', 'Rajeev', 'owner')
on conflict (id) do update set display_name = excluded.display_name, role = 'owner';
```

4. Verify there is only the intended owner:

```sql
select p.id, p.display_name, p.role, u.email
from public.profiles p join auth.users u on u.id = p.id
where p.role = 'owner';
```

5. Restart/redeploy with Supabase env vars, then log in at `/admin/login`. Unauthenticated routes redirect to login; authenticated accounts without owner role receive access denied. Invalid login shows an error; expired sessions prompt re-login. Logout clears the session. Supabase access uses verified `getUser()` with server checks at proxy, layout, data-access and API boundaries. No hard-coded production password exists.

Optional forgot-password UI is not included. Until a dedicated reset flow is requested, use Supabase’s dashboard account-recovery procedures; a dedicated recovery callback/password-reset UI would be a separate optional enhancement.

## Environment variables

Copy `.env.example` to `.env.local` privately and populate:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin; temporary HTTPS Vercel URL for testing |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser-safe anon key, protected by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret server-only service key |
| `RESEND_API_KEY` | Optional server-only email key |
| `EMAIL_FROM` | Optional verified sender, e.g. `LNE Homes <enquiries@your-verified-domain>` |
| `OWNER_NOTIFICATION_EMAIL` | Optional override, defaults to Rajeev’s supplied email/settings |
| `LOCAL_ADMIN_EMAIL`, `LOCAL_ADMIN_PASSWORD`, `LOCAL_SESSION_SECRET` | Local fallback only; never set on Vercel |

No `NEXT_PUBLIC_` prefix may be added to the service/email keys. `.env.local` and `.local-data/` are ignored by Git.

Seed all ten verified project records after both migrations:

```sh
node --env-file=.env.local scripts/seed-supabase.mjs
```

The default seed only inserts missing IDs, preserving owner edits. `--update-existing` intentionally overwrites seed-matching records; use only after review/backup.

## Owner workflows

**Property:** Login → Properties → + Add Property → details/media → Save Draft → Save & Preview → return to editor → Publish. Published changes come from the database immediately on subsequent requests. Unpublish saves draft; Archive retains the record; Delete prompts confirmation and permanently removes it. No latitude/longitude required. Google Maps URL is optional and restricted to HTTPS Google Maps hosts. Owner uploads retain safe generated names. Images are decoded, pixel-limited, metadata-stripped, rotated and resized/re-encoded as WebP. File limit is **4 MB** per upload to fit Vercel’s request-size limit. PDFs are checked for PDF header and EOF markers. Compress larger brochures before uploading; original bundled brochures remain downloadable at their original size.

Storage buckets: `property-images`, `property-brochures`, `submission-photos`; legacy `property-files` remains for prior uploads. All are private. `/api/files/[id]` checks owner access or a published property reference. Private submission photos never become public automatically. Removed uploads can be permanently deleted after owner confirmation when no other property references them. Deleting a property does not bulk-purge shared/source assets; retained unreferenced files remain private and may be cleaned up under an agreed retention policy.

**Enquiry:** Property form preselects the project. Validation + consent + honeypot + rate limit → private saved record (`New`) with customer contact, property ID/name snapshot, source/timestamp → success → optional email after response. Email includes private dashboard link and failure is logged without customer data. Dashboard searches and filters status/property, displays details/contact links and private notes. Statuses: New, Contacted, Follow-up, Qualified, Closed, Not Interested. An enquiry can prefill an owner-created visit request.

**Site visit:** Dedicated property form → name/phone/optional email, preselected property, future date and time, optional message/consent → private `Pending` request. Customer wording explicitly requires date/time confirmation. Admin statuses: Pending, Confirmed, Completed, Cancelled. Dashboard counts upcoming pending/confirmed requests using India dates; it does not promise slots.

**List property:** Public Sell/Rent submission → private Pending → owner Reviewed/Approved/Rejected → Convert approved submission to draft. Nothing is automatically published. Media is not copied into a public draft without rights/content verification.

**WhatsApp:** URL-encoded messages use Rajeev’s number and the project name. WhatsApp clicks are **not** automatically stored as CRM enquiries; no WhatsApp Business API is configured.

**Settings:** Name, tagline, contact person, phone, WhatsApp, email, address, TGRERA and public information notice are editable. TGRERA stays empty until supplied; public wording is “To be updated.” The text wordmark remains the approved company identity.

## Vercel / Supabase deployment sequence

1. Create Supabase project; apply 001 then 002; create Rajeev’s one owner as above; configure env locally; run the non-overwriting seed.
2. Push reviewed files to a private Git repository. Never include credentials or local records.
3. Import the repository in Vercel. Framework: Next.js; Node 22+; install `npm ci`; build `npm run build`; default Next.js output settings.
4. Add the four required site/Supabase environment variables to Preview/Production as intended. Omit all local-admin values. Optionally add Resend variables after verifying its sender/domain.
5. Deploy to a temporary Vercel URL. Set `NEXT_PUBLIC_SITE_URL` and Supabase Auth Site URL to that exact origin, then redeploy if the URL was assigned after the first build. Add only specific intended Auth redirect destinations.
6. Verify anonymous property read, draft exclusion, every brochure, form saves, owner login/logout, owner-role denial, image/PDF uploads, publish/update/unpublish/archive/delete confirmation and mobile flows. Run the RLS smoke test with local env pointing to that project:

```sh
node --env-file=.env.local scripts/verify-supabase.mjs
```

7. Send the temporary URL to Rajeev manually. He tests public/mobile pages, login, adding/editing a sample draft, publishing, enquiries and visits. Collect feedback and refine once.
8. Connect the final domain later; update site URL, Auth settings, email sender/domain and redeploy. Configure backups, retention and legal copy appropriate to the business.

Free-tier limits/eligibility are controlled by Vercel, Supabase and the email provider; verify them at account creation. No account creation, paid services or deployment was performed here.

## Project collection / source accuracy

| Slug | Project | Source brochure |
|---|---|---|
| jaitra | Praneeth KKR’s Pranav Jaitra | Jaitra Brochure.pdf |
| aavaas | Aavaas Hyderabad | Aavaas Brochure HYD_C2C.pdf |
| aranya-retreat | Aranya Retreat | Aranya_Retreat_Brochure.pdf |
| sterling-orchids | Sterling Orchids Phase 2 | orchides phase 2.pdf |
| riverside | RRR Riverside | Riverside E_Brochure.pdf |
| ixora | Praneeth Pranav Ixora | PPI Brochure.pdf |
| grove-park | Praneeth Pranav Grove Park | PPGP Album.pdf |
| solitaire | Praneeth Pranav Solitaire | Solitaire Broucher.pdf |
| knightwoods | Praneeth Pranav Knightwoods | Knightwoods print brochure |
| royal-heights | Royal Heights — Yugandhar Real Stone | DOC-20241009-WA0008.pdf |

Royal Heights uses **LP No. 0002/LO/3054/2024**, approx. 17 acres, brochure-represented DTCP/TG RERA claims/provisions and 13 approximate proximity claims. No separate RERA number, current price or inventory was invented. Entrance illustration is cropped from brochure page 3; maps are not hero imagery. All enquiries stay with LNE/Rajeev. See `../data/SOURCE_REVIEW.md` for provenance.

## Remaining confirmations and external checks

- Supabase project keys and Vercel access are not available: live Supabase Auth, database execution/RLS/storage and public deployment remain **unverified**. Local workflow tests do not replace those tests.
- Resend credentials/verified sender are absent: actual email delivery remains **unverified**. The saving workflow works without them.
- High-quality official company logo; current prices/availability/approvals and authority to market each project; business TGRERA if applicable.
- Exact Grove Park/Solitaire locations; Aavaas’s current locality wording; Aranya developer details; clean current photos for Aranya, Orchids and Riverside. Orchids’ separate MEGA page is not attributed to Phase 2. Solitaire remains tentative.
- Privacy/legal wording, customer-data retention and file cleanup policy. No testimonials, invented metrics or stale offers are published.
- Actual install prompt behaviour varies by browser/HTTPS deployment. Manifest/assets/service-worker routing are prepared; device installation must be confirmed on the temporary HTTPS URL. No offline property cache, native app, background sync or WhatsApp CRM integration.

## Verification

```sh
npm run lint
npm run type-check
TEST_BASE_URL=http://127.0.0.1:3000 npm test
node scripts/verify-api.mjs
npm run build
```

`verify-api.mjs` is local-only, snapshots/restores the local database and removes its own uploads. Do not run it during concurrent real-data entry or against production. Fourteen automated tests cover filtering/privacy, forms, Royal Heights accuracy, dynamic future locations, settings/maps, signed-session tampering and anonymous HTTP/CSRF checks. HTTP checks are skipped without `TEST_BASE_URL`.

Browser checks cover the requested nine widths: **320, 360, 375, 390, 430, 768, 1024, 1280, 1440**. Local integration covers successful/failed login, logout/session persistence, property/media lifecycle, private preview, enquiry notes, visits, owner approval-to-draft and settings. Test-only records are removed after review. No Lighthouse score is claimed.

### Dependency audit

Production dependencies currently have zero reported vulnerabilities. The development lint glob toolchain has upstream transitive advisories documented from the initial build; no compatible fix was available without a major Next ESLint downgrade. Recheck before deployment. These are not production request dependencies.
