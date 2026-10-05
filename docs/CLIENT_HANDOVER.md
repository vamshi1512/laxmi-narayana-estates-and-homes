# Client handover

Business: **Laxmi Narayana Estates and Homes · By KRV**

Tagline: Trust Builds Better Tomorrows

Owner: **Rajeev**

Admin email: **krvlaxminarayanaestatesandhome@gmail.com**

Phone / WhatsApp: **+91 96698 89777**

**Public Website URL: https://laxmi-narayana-estates.netlify.app/**

**Admin URL: https://laxmi-narayana-estates.netlify.app/admin/login**

Password: kept in a private local handover file and supplied privately; never recorded here.

Open the public URL to browse listings. Open its `/admin/login` path for owner login. To add a listing: Properties → Add Property → details/photos → Save Draft → Save & Preview → Publish. Customer form leads appear in Enquiries; visit requests appear in Site Visits; private Sell/Rent requests appear in Property Submissions. Direct WhatsApp chats remain on WhatsApp.

## Services and responsibilities

| Service | Purpose | Account responsibility |
|---|---|---|
| GitHub | Private source/history repository: vamshi1512/laxmi-narayana-estates-and-homes | Authorised repository owner/collaborators |
| Netlify Free | Public and admin app hosting; project laxmi-narayana-estates | vamshikrish1503’s team |
| Supabase Free | Auth, database and private Storage; project laxmi-narayana-estates | vamshikrish1503@gmail.com’s Org |
| Resend (optional) | Owner enquiry notification emails | Deferred; dashboard records work without email |
| Domain registrar | Final domain/DNS renewal | TO BE FILLED; final domain pending |
| Technical support | Maintenance/recovery/credentials setup | TO BE FILLED AT HANDOVER |

Office: Villa No. 169, 1st Floor, Hirise Meadows, Mallampet, K.V. Rangareddy, Telangana 500090, India. Business TGRERA: **To be updated**.

GitHub repository is private; owner uploads use Supabase without source changes. Source and database/Storage require separate backups. Public testing URL is deployed. Rajeev’s confirmed owner account and owner role are verified. Email delivery is deferred. No in-app password reset exists currently.

Before acceptance Rajeev tests mobile browsing, login/logout, draft/preview/publish/edit, new location, photo/PDF uploads, enquiries/notes, visits and submission-to-draft. Confirm current prices/availability, missing approvals/location details, official logo, final domain and legal/customer-retention wording. Read [Admin guide](ADMIN_GUIDE.md) and [Deployment guide](DEPLOYMENT_GUIDE.md).

## Client testing deployment — 5 October 2026

Royal Heights: https://laxmi-narayana-estates.netlify.app/properties/royal-heights

Netlify Free is $0 with no saved payment card and no overage charges. Its monthly usage limit can pause the website; large brochure downloads consume bandwidth. Supabase is also on Free. No custom domain was bought or connected.

Verified: all 10 projects and brochures, owner sign-in/session/logout, rejected unauthenticated and non-owner access, draft/preview/publish/edit/unpublish/archive, dynamic localities, enquiry statuses and private notes, site visit statuses, private submissions and conversion to draft, RLS and public-bundle secret checks. Disposable QA records were removed.

Upload testing through the browser is pending Chrome extension file-access permission. PWA manifest/icons are accessible; actual phone installation needs device testing.

## Contact numbers and enquiry notifications

- Primary contact / Rajeev: **+91 96698 89777**
- Secondary contact (calls only): **+91 98859 97666**
- WhatsApp: **+91 96698 89777**

Admin → Settings edits Primary contact number, Secondary contact number (optional, calls only), and WhatsApp number. Clear the secondary field to remove it. Header and mobile sticky actions continue using the primary number. Both call numbers appear in the footer and Contact page. Settings use the existing Supabase JSON business record; no table/schema replacement is needed.

The existing server-only Resend service sends notifications after enquiries are saved. Messages include enquiry details, India-local timestamp, source, customer Call/WhatsApp links and the private dashboard link. A stable enquiry-ID idempotency key prevents repeated provider attempts for one record from sending duplicate emails. Provider/scheduling failures are logged without credentials or customer data and never turn a stored enquiry into a failed public submission.

**Live email verification remains pending provider authorization and actual receipt in Rajeev’s inbox. Do not describe email delivery as enabled until that check passes.** Netlify must hold server-only `RESEND_API_KEY`, `EMAIL_FROM`, and `OWNER_NOTIFICATION_EMAIL` (Rajeev’s business Gmail); never commit their values. The default resend.dev sender can only deliver to the Resend account email. Sending to a different recipient requires an owned, verified sender domain.

Live verification for the secondary contact update: production homepage, Contact page, Royal Heights and Admin Settings were checked at 320, 360, 375, 390, 430, 768, 1024, 1280 and 1440 pixels. No horizontal overflow or long-email overflow was found. Both phone links and primary WhatsApp are correct, settings save preserves all three values, and organization JSON-LD includes both call contacts. Netlify’s official badge setting is off and no badge appeared on these live pages. All 15 automated tests, build, type-check, lint and secret scan passed; production RLS remains intact. All ten published properties were preserved.
