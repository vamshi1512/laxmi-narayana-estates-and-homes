# Troubleshooting

| Problem | Checks and next action |
|---|---|
| Login fails | Check authorised email/password privately, Auth user confirmed, signup disabled, correct project keys and profiles owner UUID. Local account is ignored once Supabase is configured. Do not post passwords. |
| Access denied after login | Confirm that actual Auth UUID has profiles.role owner. Email alone is not a permission grant. Manager/sales currently have no access. |
| Session expired | Log in again. Check browser cookie support, HTTPS/canonical origin and proxy refresh logs if repeated. |
| Forgotten password | Contact authorised technical support to perform a secure Supabase admin account reset/recovery procedure. There is no in-app reset callback; do not send a recovery link expecting an unimplemented screen. |
| Property not public | Check status exactly published, save succeeded, correct project and slug. draft/sold_out/archived are hidden. Refresh public page. |
| New location missing | Publish and save a property with that locality. Draft locations are deliberately excluded. Clear active filters. |
| Photos missing | Check saved image order/URL, published parent, private bucket and files metadata. New uploads must be saved to apply. Test owner preview and public page separately. |
| Image upload fails | JPEG/PNG/WebP only; maximum 4 MB; corrupt/oversized pixel images rejected. Check owner session and Storage policies. |
| PDF fails | Use an intact PDF no larger than 4 MB; compress original, avoid screenshots renamed .pdf. Existing bundled brochures follow their original sizes. |
| File deletion blocked | Another property references the file. Remove/change the reference safely first; never bypass shared-file protection. |
| Enquiry seems missing | Check success state, admin Enquiries/filter selection, correct environment and database. Network/validation failures do not mean it saved. |
| Email not received | First check saved lead. Verify Resend key, verified sender, destination, provider logs/spam. Do not duplicate a saved enquiry just because email failed. |
| Visit not confirmed | Pending means requested. Owner must contact customer and explicitly set Confirmed. |
| Submission not listed | Submissions are private. Review/approve/convert to draft, check rights, then publish intentionally. |
| Supabase errors | Confirm 001 then 002 applied, all env variables present, project active and service key valid. Check server logs without exposing credentials. |
| Vercel build fails | Run npm ci/lint/type-check/test/build locally; compare Node and lockfile; inspect build error. Avoid changing architecture to hide errors. |
| Vercel forms fail | Local filesystem persistence is disabled. Configure real Supabase service-role key and migrations, then redeploy. |
| Env change not visible | Redeploy/restart after changes, especially NEXT_PUBLIC values captured at build. Never place secrets in public-prefixed variables. |
| WhatsApp missing in CRM | Direct WhatsApp is separate; there is no Business API integration. Check the business number saved in Settings. |
| Installation not offered | Use supported browser/device and HTTPS; check manifest/icons. Installation behaviour is device-specific; browser usage remains supported. |

Support information: **TO BE FILLED AT HANDOVER**. Provide URL, environment, approximate time and error wording. Remove credentials/customer records from screenshots. Back up before destructive recovery and follow SECURITY.md.
