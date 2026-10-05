# Database reference

Apply `001_platform.sql` then `002_owner_workflows.sql` once, in order, on a clean Supabase project. Migration 002 is additive and transactional; preserves IDs/JSON, migrates legacy owner grants, normalises `sold-out` → `sold_out`, copies historical visit requests/notes and retains legacy tables. Back up before upgrading existing 001 installations.

| Table | Important fields and relationships | Access |
|---|---|---|
| profiles | id UUID → auth.users; display_name; role owner/manager/sales; created_at | Authenticated user reads own profile; manual role grants only |
| properties | text id, unique slug, status, sort_order, typed record JSON; created/updated timestamps; created_by → auth.users | Published public columns only; owner mutations |
| property_images | property_id → properties cascade; url; sort_order composite key | Published parent read; owner management |
| enquiries | UUID, status, record JSON, created_at; generated property_id/name snapshot | Private owner |
| site_visits | UUID, status, record JSON, created_at | Private owner |
| property_submissions | UUID, status, record JSON, created_at | Private owner |
| admin_notes | UUID, record_kind/id, note, author → auth.users, updated_at; unique kind/id | Private owner |
| settings | text id, record JSON | Server supplies public-safe business settings; direct table private |
| files | generated id, private flag, mime, bucket | Server checks owner or published reference |
| rate_limits | key, attempts, expires_at | Service-only atomic RPC |
| admin_users | legacy user_id → auth.users | Retained upgrade compatibility |

Properties generated fields: name, developer, property_type (JSON category), transaction_type, locality (JSON location), city, state, postal_code, google_maps_url, configurations, size_text, price_text, availability, short_description, full_description, rera_number, approval, highlights, amenities, location_advantages, brochure_url, cover_image_url (first image), featured. Plot/built-up sizes, area unit, floor plans and provenance are retained in record JSON. `created_by` is excluded from public column grants. A check prevents private notes/owner identity keys in the public property record. Trigger maintains timestamps and ordered property_images rows.

Lead/submission JSON contains customer contact, requested property/size/purpose/message, source, consent-related form fields and timestamps as applicable. Enquiries preserve property name at submission time. admin_notes uses a polymorphic record_kind/id rather than a foreign key to one lead table. No customer information belongs in a property record.

## Statuses

- Property: draft, published, sold_out, archived. Public reads require exactly published; sold_out is hidden.
- Enquiry: New, Contacted, Follow-up, Qualified, Closed, Not Interested.
- Visit: Pending, Confirmed, Completed, Cancelled.
- Submission: Pending, Reviewed, Approved, Rejected. Conversion creates a draft.

Visit status is constrained in SQL; other lead statuses are validated by the application. Property category names internally use the established plural categories; owner labels are human-friendly. Price stays custom text, not required numeric pricing.

## RLS and storage

`is_admin()` requires authenticated profiles role owner. RLS is enabled throughout. Anonymous users cannot mutate property tables/read leads/notes/upload owner assets. Profiles cannot self-promote. Public forms are server-validated service-role writes, not open anon insert policies. Rate RPC execute is revoked from anon/authenticated.

Private buckets property-images/property-brochures/submission-photos accept new 4 MB image/PDF files. property-files is retained for historical uploads. Bucket content never becomes public by toggling bucket visibility; `/api/files` checks published references. Storage policies permit owner operations. Files metadata and Storage objects must both be backed up.

## Seed and verification

`node --env-file=.env.local scripts/seed-supabase.mjs` inserts missing IDs only. Never run historical scripts/data.py against the current seed; it reconstructs only nine historical records and is guarded against accidental overwrite. `--update-existing` on the Supabase seed deliberately replaces matching records.

CI applies real PostgreSQL migrations with minimal Auth/Storage fixture schemas, then checks anonymous/owner RLS and image triggers. This detects clean-order SQL regressions; real Supabase service/API/Auth/Storage behaviour must still be tested with `scripts/verify-supabase.mjs` and actual accounts before launch.

For backup export properties, property_images, settings and private lead/note tables through authorised provider tools; protect exported customer data. Store migrations in Git and database/Storage backups separately. Seed is not a backup of owner edits.
