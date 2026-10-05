# Deployment guide

Live client-testing deployment: private GitHub repository → Netlify Free Next.js → Supabase Free Auth/Postgres/Storage. Public/admin share one application. Resend is configured; live provider delivery to Rajeev’s Gmail is verified, with personal inbox confirmation pending. Vercel Hobby was not used because this is a commercial business website and the owner requires no-cost hosting.

Public: https://laxmi-narayana-estates.netlify.app/

Owner login: https://laxmi-narayana-estates.netlify.app/admin/login

Supabase project: `laxmi-narayana-estates`, reference `dwfovdwtdcabcyuxqvli`, Tokyo region (`ap-northeast-1`). Migrations 001 and 002 applied in order; ten projects seeded, signup disabled, one confirmed owner with owner profile, business settings saved. No secrets are documented here.

## 1. Create Supabase

1. Sign in to Supabase and create a project in the intended account/region. Store its database password privately in a password manager.
2. In project settings/API, copy the **project URL**, browser-safe **anon key**, and secret **service-role key** into ignored local environment configuration. This implementation uses those named keys; never send service-role/database passwords to the browser or commit them.
3. In SQL Editor run the complete `supabase/migrations/001_platform.sql`, then `002_owner_workflows.sql`. Start with an empty application schema. The second migration is transactional; apply versions once, in order. For an existing 001 database, back up and run only 002.
4. Confirm tables: profiles, properties, property_images, enquiries, site_visits, property_submissions, admin_notes, settings, files, rate_limits and retained admin_users. Confirm RLS enabled.
5. Confirm private buckets: property-images, property-brochures, submission-photos and retained property-files. New uploads have 4 MB limits. Do not switch buckets to public.

## 2. Create Rajeev’s one owner account

1. Authentication settings: disable **Allow new users to sign up**.
2. Authentication → Users → Add user → **Create new user**. Email: `krvlaxminarayanaestatesandhome@gmail.com`. Generate a unique strong password privately, use **Auto Confirm User**, and give it to Rajeev through a secure private channel. Do not use an invitation callback: this app has no invitation/reset callback screen.
3. Copy the actual Auth user UUID. In SQL Editor replace the placeholder below:

```sql
insert into public.profiles(id, display_name, role)
values ('REPLACE-WITH-ACTUAL-AUTH-UUID', 'Rajeev', 'owner')
on conflict (id) do update
set display_name = excluded.display_name, role = 'owner';

select p.id, p.display_name, p.role, u.email
from public.profiles p join auth.users u on u.id = p.id
where p.role = 'owner';
```

4. Verify exactly the intended owner. Roles manager/sales are reserved and do not currently grant dashboard access. Do not let users assign their own roles.
5. Set Authentication Site URL to the eventual temporary HTTPS origin. Add only exact intended redirect URLs if needed; do not use broad production wildcard redirects. Password login itself redirects inside the application to `/admin`.

## 3. Configure and seed

Copy `.env.example` to `.env.local` privately and fill the four required variables:

```text
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
```

Then:

```sh
npm ci
node --env-file=.env.local scripts/seed-supabase.mjs
npm run dev
node --env-file=.env.local scripts/verify-supabase.mjs
```

Default seed inserts missing project IDs and preserves owner edits. `--update-existing` overwrites seed-matching records: only use deliberately after backup. Check ten published records and brochures. Settings initially use known business defaults; save them in admin when reviewing.

## 4. Existing Netlify production project

1. Use the existing project `laxmi-narayana-estates` in `vamshikrish1503’s team`; do not create a duplicate. It imports the private `vamshi1512/laxmi-narayana-estates-and-homes` repository, branch `main`.
2. Next.js Runtime is automatic. Repository root, Node 22, build `npm run build`, publish `.next`. Never use static export: server authentication, forms and uploads need functions.
3. Set the four required site/Supabase variables through Netlify Environment variables. Keep `SUPABASE_SERVICE_ROLE_KEY` marked secret. Do not add LOCAL_ADMIN_EMAIL/PASSWORD/SESSION_SECRET. Optional email keys remain absent.
4. `NODE_VERSION=22` is configured. Public variables are intentionally embedded by Next.js. Netlify's scan exception `SECRETS_SCAN_OMIT_KEYS` contains only `NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,NEXT_PUBLIC_SITE_URL,NODE_VERSION`. Secret scanning stays enabled; the service-role key is never excluded.
5. Production is Public; deploy previews remain Private. The optional Powered by Netlify badge is disabled because it overlaps the mobile contact bar. This setting is available on Free.
6. Push verified changes to `main`; Netlify builds automatically. Inspect build/runtime logs and test the production URL. Supabase provides durable persistence.
7. Auth Site URL and NEXT_PUBLIC_SITE_URL are `https://laxmi-narayana-estates.netlify.app`. Allowed exact redirects are that origin's `/admin/login` and `http://localhost:3000/admin/login`. No invitation/reset callback exists.
8. Keep Netlify and Supabase on Free. Netlify has 300 monthly credits, no saved card and no overage charges; reaching the cap may pause service. Do not start a paid trial or buy a domain without separate owner approval.

## 5. Optional owner email

Create a Resend account, verify a sender/domain supported by the account, and set server-only RESEND_API_KEY plus EMAIL_FROM. OWNER_NOTIFICATION_EMAIL may be Rajeev’s email. Redeploy, submit a test enquiry and confirm both private database record and delivered email. Email failure must not erase the record. Without verified credentials delivery remains untested; do not claim notifications are active.

## 6. Pre-handover checklist

- Homepage, all ten project detail pages/brochures, Royal Heights permit, filters, new published locality and WhatsApp message names.
- At 320/360/375/390/430/768/1024/1280/1440 widths: menu, cards, gallery, forms, sticky contact bar and owner screens; no horizontal overflow.
- Enquiry, site visit and Sell/Rent submission save privately; notes stay private; requests never promise a confirmed visit slot.
- Anonymous `/admin` redirects; wrong login fails; owner login/session/logout work; authenticated non-owner denied.
- Add draft, private preview, image/PDF upload, cover/reorder, publish, update price/location, unpublish, sold_out, archive and delete/cancel confirmation.
- RLS smoke script passes against the real project; additionally test owner/non-owner accounts and Storage access in the live environment.
- Install PWA on supported HTTPS devices; check offline screen and that private routes/data are not cached.
- Obtain current content/approval/legal and media-rights confirmations.

## 7. Exact client URLs

Current real production URLs:

```text
https://laxmi-narayana-estates.netlify.app/
https://laxmi-narayana-estates.netlify.app/properties
https://laxmi-narayana-estates.netlify.app/properties/royal-heights
https://laxmi-narayana-estates.netlify.app/list-property
https://laxmi-narayana-estates.netlify.app/contact
https://laxmi-narayana-estates.netlify.app/admin/login
https://laxmi-narayana-estates.netlify.app/admin
https://laxmi-narayana-estates.netlify.app/admin/properties/new
https://laxmi-narayana-estates.netlify.app/admin/enquiries
https://laxmi-narayana-estates.netlify.app/admin/site-visits
https://laxmi-narayana-estates.netlify.app/admin/property-submissions
https://laxmi-narayana-estates.netlify.app/admin/settings
```

For every existing project also test `/properties/jaitra`, `/aavaas`, `/aranya-retreat`, `/sterling-orchids`, `/riverside`, `/ixora`, `/grove-park`, `/solitaire`, `/knightwoods` with the **/properties/** prefix on each slug. Create/edit a sample property and remove it after testing. Send the temporary URL to Rajeev manually after verification; collect feedback before final domain setup.

## 8. Domain, plans and recovery

Connect the final domain later via Netlify Domain management and the domain registrar’s DNS. Update canonical origin and Auth URLs; reverify email sender and redeploy. Record domain ownership in CLIENT_HANDOVER.md. Review provider plan eligibility, commercial-use terms, limits and backup facilities at setup; free tiers are not permanent capacity or recovery guarantees.

GitHub restores source, not live data/media. Back up PostgreSQL through provider-supported exports/CLI and separately download private Storage objects. Keep exports encrypted outside Git. See [Security and recovery](SECURITY.md).

## Deployment verification record

Production build on Netlify passed. Local lint, type-check, tests and production build passed before deployment; all 14 tests also passed against production. Live RLS denied anonymous and authenticated non-owner private access and mutations. All customer/public routes, ten brochures, manifest/icons and public bundle secret checks passed. Owner UI publication and private lead workflows passed; disposable QA records were removed. Image/PDF browser-upload verification remains pending Chrome file-access approval. Actual phone PWA installation and client business/content acceptance remain to be checked.

## Contact numbers and enquiry notifications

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
