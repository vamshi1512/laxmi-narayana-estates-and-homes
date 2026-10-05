# Changelog

## 2026-10-05 — live owner notification configuration

- Configured the approved sending-only Resend credential securely in the existing Netlify production environment; no credentials committed or exposed to the public bundle.
- Verified one Royal Heights public enquiry, private persistence/dashboard details, correct notification fields and customer links, delivered provider status and no duplicate after admin updates.
- Removed the exact QA enquiry and private note while preserving legitimate data.
- Owner will verify personal Gmail receipt himself; provider delivery and inbox confirmation are documented separately.


## 2026-10-05 — enquiry alerts and secondary contact

- Completed the existing Resend notification content, safe failure handling, bounded delivery timeout and per-record provider idempotency. Resend is configured; one real QA email has provider-confirmed delivery to Gmail. Rajeev’s personal inbox confirmation remains pending.
- Added optional centrally managed secondary call number, editable in Settings and visible in Contact/footer/organization contact points. Primary Call and WhatsApp remain unchanged.
- Verified Netlify’s official badge setting is off and live contact controls are unobstructed at all nine requested widths; no CSS hiding workaround was added.
- Deployed to the existing Netlify project; verified editable settings, both phone links, JSON-LD, all ten records and 15 passing automated tests. GitHub application/database CI passed.


## 2026-10-05 — production handover preparation

- Preserved the existing responsive navy/gold portal, By KRV branding and all ten brochure-backed projects.
- Added professional owner/deployment/architecture/database/security/troubleshooting/content/handover guides with real screenshots.
- Added pinned, secret-free GitHub CI with production HTTP checks and PostgreSQL migration/RLS smoke coverage.
- Hardened ignored-file rules; environment template has empty values only; guarded historical seed regeneration against accidental loss of Royal Heights.
- Prepared the first source commit on main in a new private personal GitHub repository.
- No Supabase/Vercel deployment or real email delivery performed; live service verification remains required.

Detailed implemented routes, owner workflows and mobile verification are recorded in DEVELOPER_GUIDE.md.
