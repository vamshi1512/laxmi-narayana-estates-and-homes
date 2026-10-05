# Security and recovery

## Authentication and authorisation

Supabase Auth verifies users server-side with getUser; profiles.role must be owner. There is no public signup page; disable project-wide Auth signup too. Proxy, protected layout, server data access and mutation handlers enforce access independently. Authenticated non-owners are denied. Logout clears sessions. Local HMAC signed HTTP-only sessions are developer-only, disabled when Supabase is configured or Vercel is detected.

RLS guards direct database/Storage access. Service-role operations bypass RLS, so server checks are required before every private read/mutation. Public visitors only read published property fields; created_by is excluded. Enquiries, visits, submissions, submission photos and notes stay private. Internal notes never belong in public property JSON.

## Forms and uploads

Forms validate schemas, consent, honeypot and rate limits; cross-origin/malformed-origin requests are rejected. Hosted rate limiting is an atomic service-only database RPC. Local in-memory limits are for development, not shared multi-instance protection.

Property image/brochure uploads require owner authorisation. Public submission photos are intentionally accepted only into private submission storage. Image headers/full decode/pixel limits and re-encoding strip metadata; PDFs require header/EOF markers. PDF checks are not malware scanning or a full PDF parser. Each new upload is limited to 4 MB and receives a generated filename. Published-reference checks control file delivery with no-store caching. Shared media cannot be deleted while referenced. Bundled public marketing brochures remain directly public.

## Secrets and operational controls

Never commit .env files, generated local credentials, database passwords, service-role/Resend/GitHub/Vercel tokens or customer exports. Only empty .env.example names are committed. Never prefix service/email secrets NEXT_PUBLIC_. Configure secrets through provider dashboards/ignored files; rotate a compromised key immediately and investigate access. Do not paste credentials into support tickets, screenshots or logs.

CI has read-only repository permission, pinned actions and no deployment credentials. The PostgreSQL CI password is disposable fixture authentication, not a production credential. Dependency/secret checks are part of maintenance; audit results must be reviewed rather than using forceful major-version downgrades.

Use MFA on GitHub/Vercel/Supabase, authorised collaborators only, and a private password manager. Browser-only UI hiding is not security. Resend failure cannot erase saved enquiries; logs should exclude customer payloads. No automatic WhatsApp CRM capture exists.

## Backup and recovery

GitHub stores source/version history and static brochures. Supabase stores owner edits, leads and uploaded media. These need **separate** backups; do not rely on GitHub for runtime records or assume free plans guarantee recovery.

1. Before schema/content upgrades use the provider's supported database backup/export tooling (Supabase CLI database dump where available). Include schema and separately exported data; verify auth/managed schema coverage with the provider. Exported property JSON must retain all fields/IDs, not only a few display columns.
2. Download Storage objects from all relevant buckets, preserving names and matching files metadata. A PostgreSQL dump does not contain object binaries. Store encrypted backups privately outside Git and record dates/retention.
3. Test a restore into a separate project, apply compatible migrations, restore data/media, configure a manually authorised owner and check IDs/file references/privacy. Do not blindly restore managed Auth schemas into production.
4. Restore source with `git clone https://github.com/vamshi1512/laxmi-narayana-estates-and-homes.git`, `npm ci`, private env configuration and a production build. Access requires an authorised GitHub account; never embed a token in the clone URL.
5. For credential incidents rotate keys/passwords, revoke sessions as appropriate, redeploy and verify RLS. For deleted content restore from verified database/Storage backup; seed cannot recover owner edits.

Agree customer retention/deletion and orphan-media cleanup with Rajeev. Unreferenced retained uploads stay private until deliberately cleaned. The app has no bulk backup/export UI or self-service password recovery screen; those are operational/support procedures.
