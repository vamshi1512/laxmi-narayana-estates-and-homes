# Gmail SMTP owner notifications

The temporary sending account is `vamshikrish1503@gmail.com`. Production Gmail SMTP delivery was verified on 9 October 2026 with one live enquiry and actual receipt in the QA Gmail Inbox. The production recipient has been restored to `krvlaxminarayanaestatesandhome@gmail.com`.

The existing notification service renders the enquiry once, after Supabase persistence, and selects one transport. Setting `SMTP_USER` selects Gmail SMTP exclusively. A failed SMTP send does not fall back to Resend or roll back the saved enquiry. Without `SMTP_USER`, the existing Resend path remains available. Keep the Resend account, `RESEND_API_KEY`, and `EMAIL_FROM` until the owner approves removal.

Configure the existing Netlify site's Production environment with server-only variables:

| Variable | Value |
| --- | --- |
| SMTP_HOST | smtp.gmail.com |
| SMTP_PORT | 465 |
| SMTP_SECURE | true |
| SMTP_USER | vamshikrish1503@gmail.com |
| SMTP_APP_PASSWORD | Google App Password, marked secret; Functions/Runtime scope |
| OWNER_NOTIFICATION_EMAIL | krvlaxminarayanaestatesandhome@gmail.com |

Create the App Password in the exact sending Google account after completing Google's security requirements. Enter the generated credential directly into Netlify's secret environment-variable field. Never use the ordinary Google password, paste credentials into chat, commit them, prefix them with `NEXT_PUBLIC_`, or enable SMTP debug logging. TLS certificate validation stays enabled. File and URL access for message content are disabled.

For the single controlled live QA enquiry, temporarily set only the owner recipient to `vamshikrish1503@gmail.com`, then redeploy the existing site with the SMTP source changes. Verify successful public submission, the exact Supabase record, Admin visibility, SMTP acceptance, and actual receipt in the exact QA account (including Spam, Promotions, and All Mail). Verify the subject, all enquiry fields, customer Reply-To, and one notification. SMTP acceptance alone is not inbox verification.

Restore the business owner recipient immediately after testing, including if the test fails or must pause. Redeploy the existing site so the restored value is used by production functions. Delete only the controlled QA record and its notes. Preserve all properties, authentication, database persistence, and the primary/secondary phone settings.

SMTP sends once per notification invocation and does not automatically retry an ambiguous result. A stable Message-ID correlates an enquiry with its email; it is not a guarantee of provider deduplication across independent invocations. Public submission still creates one record and schedules one notification.

Future recommended production sender: an owned, verified business sending domain with Resend. No domain purchase or verification is required for this temporary Gmail SMTP setup. Gmail sender changes and limits depend on the sending Google account; investigate actual sanitized SMTP error codes and account security prompts when delivery fails.

References: [Nodemailer SMTP transport](https://nodemailer.com/smtp), [Google App Passwords](https://support.google.com/accounts/answer/185833).

## Verified production QA

One public enquiry, `LNE Gmail SMTP QA`, for Royal Heights was submitted on 9 October 2026 at 14:25 UTC. Supabase saved the correct customer name, phone, email, property, type, message and source; the authenticated Admin Enquiries page displayed the same record. Gmail Inbox contained exactly one notification with subject `New Property Enquiry — Royal Heights`, correct content, customer Reply-To and timestamp. Gmail headers confirm authenticated TLS SMTP submission from Netlify. Message-ID: `<enquiry.c19c9c3f-6811-4a35-b8c6-c45ca1d734e2@gmail.com>`. The disposable enquiry and notes were removed. Actual receipt in Rajeev’s inbox was not inspected; verified inbox receipt used the authorized QA account.
