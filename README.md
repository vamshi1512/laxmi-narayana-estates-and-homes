# Laxmi Narayana Estates and Homes

**By KRV · Trust Builds Better Tomorrows**

Premium navy/gold real-estate website and private owner property-management platform. The existing application and all ten brochure-backed projects are preserved. Public visitors browse listings and request help; Rajeev maintains properties and private leads without editing code.

## Features

- Responsive property portal, galleries, dynamic location/type/configuration/Buy–Rent filters and SEO metadata.
- Ten projects, including Royal Heights with brochure permit **0002/LO/3054/2024**; current prices remain “Contact for Latest Price”.
- Owner-only login, draft/preview/publish/edit/unpublish/archive/delete-confirmation workflow, image ordering/cover and PDF uploads.
- Private enquiries, notes, site visits and property submissions; approved submissions become drafts, never automatic public listings.
- Dynamic WhatsApp messages and mobile Call/WhatsApp controls; direct chats are not automatically saved to CRM.
- Supabase Auth, Postgres, private Storage and RLS; optional server-side Resend notifications.
- Manifest/icons/theme and minimal offline screen for PWA preparation.

## Screenshots

Actual local application captures, not mockups. The neutral icon is a placeholder pending an original company logo.

![Desktop homepage](docs/images/homepage.png)

[Royal Heights mobile screenshot](docs/images/royal-heights-mobile.png)

## Technology and structure

Next.js 16 App Router, React 19, strict TypeScript, Tailwind 4/custom CSS, Lucide, React Hook Form, Zod, Supabase JS/SSR and Sharp. npm lockfile pins installed dependencies.

```text
app/                 Public/admin routes, API handlers, metadata and styles
components/          Shared public UI, owner editor and lead workflows
lib/                 Server auth/store/security, validation and notifications
data/                Ten-project seed and brochure provenance
public/              Website images, customer brochures and PWA assets
supabase/migrations/ Versioned schema, policies and storage configuration
scripts/             Seed, setup and integration verification
tests/               Unit and HTTP tests
docs/                Owner, deployment, security and maintenance guides
.github/workflows/   Automated quality/security/schema checks
```

## Local development

Prerequisites: Node.js 22 or newer, npm, Git. Supabase credentials are optional for local-only development.

```sh
npm ci
node scripts/setup-local-admin.mjs
npm run dev
```

Open **http://127.0.0.1:3000**, admin **http://127.0.0.1:3000/admin/login**. Read the generated email/password privately in ignored `.env.local`; there is no committed default password. Setup preserves an existing account. Local data lives in ignored `.local-data/`. Local auth/storage are disabled on Vercel; production needs Supabase. Do not use real customer records in a developer database.

## Environment

`.env.example` contains names with empty values. Configure `.env.local` privately; never commit it.

| Variable | Required use |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin: local `http://127.0.0.1:3000`, then assigned HTTPS hosting URL |
| `NEXT_PUBLIC_SUPABASE_URL` | Production Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production browser-safe anon key; RLS still required |
| `SUPABASE_SERVICE_ROLE_KEY` | Production secret, server only |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optional server notification key and verified sender |
| `OWNER_NOTIFICATION_EMAIL` | Optional destination override; business email is default |
| `LOCAL_ADMIN_EMAIL`, `LOCAL_ADMIN_PASSWORD`, `LOCAL_SESSION_SECRET` | Generated local fallback only; never deploy these |

## Database and owner setup

Run `001_platform.sql` then `002_owner_workflows.sql` in a clean Supabase SQL Editor. Existing 001 installations require a backup and only 002. Do not replay migrations blindly. Disable public Auth signup, manually create Rajeev’s Auth user, and insert its actual UUID into `profiles` with role `owner`. Seed without overwriting owner edits:

```sh
node --env-file=.env.local scripts/seed-supabase.mjs
```

Exact account and deployment steps: [Deployment guide](docs/DEPLOYMENT_GUIDE.md). No reset callback or public registration page is implemented.

## Checks and production build

```sh
npm run lint
npm run type-check
TEST_BASE_URL=http://127.0.0.1:3000 npm test
node scripts/verify-api.mjs
npm run build
```

Fourteen tests include two HTTP checks; HTTP checks skip without a running `TEST_BASE_URL`. `verify-api.mjs` is local-only and restores its test data: do not run during concurrent customer entry. CI installs with `npm ci`, runs quality checks, starts the production server for HTTP tests and applies both migrations to an isolated PostgreSQL fixture for RLS tests. That fixture is not a replacement for live Supabase Auth/Storage checks.

A production build works without secrets. Production persistence requires Supabase. The client-testing deployment is live on Netlify Free: https://laxmi-narayana-estates.netlify.app/ (owner login: /admin/login).

## Deployment and security

The private GitHub main branch is imported into Netlify as Next.js, with Supabase Free for Auth/database/Storage. Production environment and canonical/Auth URLs are configured. Follow the [deployment checklist](docs/DEPLOYMENT_GUIDE.md) before client testing. Free-tier eligibility/limits must be checked with each provider.

Admin authorization is enforced at server boundaries and RLS. Customer records/notes and submission photos are private. Future owner uploads use Supabase Storage, without Git commits. GitHub holds source/history and bundled marketing assets; database and uploaded media need separate backups. Service/email keys never receive a `NEXT_PUBLIC_` prefix.

## Documentation

- [Admin user guide](docs/ADMIN_GUIDE.md)
- [Deployment and owner creation](docs/DEPLOYMENT_GUIDE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database](docs/DATABASE.md)
- [Security and recovery](docs/SECURITY.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)
- [Property content checklist](docs/PROPERTY_CONTENT_GUIDE.md)
- [Client handover](docs/CLIENT_HANDOVER.md)
- [Detailed developer implementation guide](docs/DEVELOPER_GUIDE.md)
- [Changelog](docs/CHANGELOG.md)
- [Brochure source review](data/SOURCE_REVIEW.md)

Confirm business TGRERA, current prices/availability, missing approvals/location details, official logo, final domain and legal/retention wording before public launch. Live Supabase and owner authentication are verified. Resend provider delivery is verified; Rajeev’s personal inbox confirmation, browser upload permission and device installation checks remain pending.

## Contact numbers and enquiry notifications

Gmail SMTP production delivery was verified with one live enquiry and actual receipt in the QA Gmail Inbox on 9 October 2026. The owner recipient was restored and the QA data removed. See [Gmail SMTP setup and verification](docs/GMAIL_SMTP.md). `SMTP_USER` selects SMTP exclusively, preserving the existing Resend credentials without sending duplicate provider notifications. Historical Resend delivery evidence below does not verify Gmail SMTP delivery.

- Primary contact / Rajeev: **+91 96698 89777**
- Secondary contact (calls only): **+91 98859 97666**
- WhatsApp: **+91 96698 89777**

Admin → Settings edits Primary contact number, Secondary contact number (optional, calls only), and WhatsApp number. Clear the secondary field to remove it. Header and mobile sticky actions continue using the primary number. Both call numbers appear in the footer and Contact page. Settings use the existing Supabase JSON business record; no table/schema replacement is needed.

The existing server-only Resend service sends notifications after enquiries are saved. Messages include enquiry details, India-local timestamp, source, customer Call/WhatsApp links and the private dashboard link. A stable enquiry-ID idempotency key prevents repeated provider attempts for one record from sending duplicate emails. Provider/scheduling failures are logged without credentials or customer data and never turn a stored enquiry into a failed public submission.

**Resend is configured in production and one live Royal Heights QA notification was marked delivered to Rajeev’s Gmail. Personal inbox receipt remains unconfirmed; Rajeev will verify it himself. Do not label inbox receipt PASS before his confirmation.** Netlify must hold server-only `RESEND_API_KEY`, `EMAIL_FROM`, and `OWNER_NOTIFICATION_EMAIL` (Rajeev’s business Gmail); never commit their values. The default resend.dev sender can only deliver to the Resend account email. Sending to a different recipient requires an owned, verified sender domain.

Live verification for the secondary contact update: production homepage, Contact page, Royal Heights and Admin Settings were checked at 320, 360, 375, 390, 430, 768, 1024, 1280 and 1440 pixels. No horizontal overflow or long-email overflow was found. Both phone links and primary WhatsApp are correct, settings save preserves all three values, and organization JSON-LD includes both call contacts. Netlify’s official badge setting is off and no badge appeared on these live pages. All 15 automated tests, build, type-check, lint and secret scan passed; production RLS remains intact. All ten published properties were preserved.

### Live notification verification — 5 October 2026

One public Royal Heights enquiry succeeded and was stored privately with status New. It appeared in Admin → Enquiries; the owner status update and private note worked. Resend recorded exactly one delivered notification to **krvlaxminarayanaestatesandhome@gmail.com**, including the name, controlled QA phone, customer email, property, enquiry type, message, India-local timestamp and source. Customer Call/WhatsApp links and the production private dashboard link were verified. Viewing, updating and deleting the QA record produced no additional notification. The QA enquiry and its note were removed selectively; real enquiries and all ten properties were preserved.

The sending-only API key is stored as a production secret in the existing Netlify site. No secret is in GitHub or public JavaScript. The initial client test uses the Resend account belonging to Rajeev’s email and its supported test sender; no paid domain was purchased. That sender is restricted to the Resend account’s own email. A future change of notification recipient requires a supported verified sender/domain or corresponding account setup.

**Verification distinction:** provider delivery = PASS; actual personal Gmail inbox receipt = awaiting Rajeev. At the user’s request, the agent did not sign into Rajeev’s personal Gmail. Rajeev should look for “New Property Enquiry — Royal Heights” (including Spam) and confirm there is one copy with “LNE Email QA”. Notification readiness is not a guarantee that Gmail places every future email in Inbox.
