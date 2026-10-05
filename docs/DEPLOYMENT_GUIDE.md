# Deployment guide

Target: private personal GitHub repository → Vercel Next.js → Supabase Auth/Postgres/Storage. Optional Resend. Public/admin share one application. No live deployment is currently configured.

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

## 4. Import in Vercel

1. Sign in to the intended Vercel account, choose Add New Project → Import Git Repository.
2. Authorise Vercel GitHub integration for the private `vamshi1512/laxmi-narayana-estates-and-homes` repository. Keep repository private.
3. Select Next.js, root directory repository root, Node 22 or a supported newer version, install `npm ci`, build `npm run build`, default Next.js output.
4. Add the four variables above to the intended Preview/Production environments. **Do not add LOCAL_ADMIN_EMAIL/PASSWORD/SESSION_SECRET.** Add optional RESEND_API_KEY, EMAIL_FROM and OWNER_NOTIFICATION_EMAIL only if email is ready.
5. Deploy to the assigned temporary URL. Set NEXT_PUBLIC_SITE_URL and Supabase Auth Site URL to that exact HTTPS origin, then redeploy so build-time public values match.
6. Review build/runtime logs without sharing secrets or customer payloads. Supabase is mandatory for persistence on Vercel; a build passing without keys does not mean the runtime is ready.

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

Replace `ASSIGNED-PROJECT` with Vercel’s actual assigned hostname; these are examples, not claimed deployed links:

```text
https://ASSIGNED-PROJECT.vercel.app/
https://ASSIGNED-PROJECT.vercel.app/properties
https://ASSIGNED-PROJECT.vercel.app/properties/royal-heights
https://ASSIGNED-PROJECT.vercel.app/list-property
https://ASSIGNED-PROJECT.vercel.app/contact
https://ASSIGNED-PROJECT.vercel.app/admin/login
https://ASSIGNED-PROJECT.vercel.app/admin
https://ASSIGNED-PROJECT.vercel.app/admin/properties/new
https://ASSIGNED-PROJECT.vercel.app/admin/enquiries
https://ASSIGNED-PROJECT.vercel.app/admin/site-visits
https://ASSIGNED-PROJECT.vercel.app/admin/property-submissions
https://ASSIGNED-PROJECT.vercel.app/admin/settings
```

For every existing project also test `/properties/jaitra`, `/aavaas`, `/aranya-retreat`, `/sterling-orchids`, `/riverside`, `/ixora`, `/grove-park`, `/solitaire`, `/knightwoods` with the **/properties/** prefix on each slug. Create/edit a sample property and remove it after testing. Send the temporary URL to Rajeev manually after verification; collect feedback before final domain setup.

## 8. Domain, plans and recovery

Connect the final domain later via Vercel Domains and the domain registrar’s DNS. Update canonical origin and Auth URLs; reverify email sender and redeploy. Record domain ownership in CLIENT_HANDOVER.md. Review provider plan eligibility, commercial-use terms, limits and backup facilities at setup; free tiers are not permanent capacity or recovery guarantees.

GitHub restores source, not live data/media. Back up PostgreSQL through provider-supported exports/CLI and separately download private Storage objects. Keep exports encrypted outside Git. See [Security and recovery](SECURITY.md).
