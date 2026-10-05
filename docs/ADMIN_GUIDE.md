# Laxmi Narayana Estates and Homes
## Admin User Guide

For Rajeev · By KRV

### 1. What is the Admin Dashboard?

Customers use the public website to browse and contact you. The admin area is private: you manage listings, enquiries and requests there. Customers cannot see your notes or customer records.

### 2. How to login

Open `https://laxmi-narayana-estates.netlify.app/admin/login`. Enter your authorised email `krvlaxminarayanaestatesandhome@gmail.com` and your privately supplied password. Select **Login**. There is no public signup. An expired session requires login again; incorrect credentials show an error.

### 3. Dashboard overview

**Properties** manages listings. **Enquiries** contains customer leads. **Site Visits** contains visit requests. **Property Submissions** contains private Sell/Rent requests. **Settings** changes contact details. Overview counts come from saved records; recent enquiries and property updates show your latest activity.

### 4. How to add a property

1. Open **Properties → Add Property**.
2. Enter name, developer, property type and Buy/Rent.
3. Enter locality, city and state; postal code and Google Maps link are optional. Coordinates are not required.
4. Add configurations/BHK, size, plot or built-up area and unit where applicable.
5. Enter verified price wording and availability.
6. Write short/full descriptions and verified RERA/approval information.
7. Add highlights, amenities and location advantages with the repeatable fields.
8. Upload photos and an optional brochure, choose a cover, set featured/order if needed.
9. Select **Save Draft**, then **Save & Preview**. Review the private preview and return to edit.
10. Select **Publish** when ready. Check the public listing.

### 5. Draft vs published

A **draft** is visible only to the owner. A **published** property appears to customers. Archived and `sold_out` status records are hidden from normal public results. Preview does not publish.

### 6. Upload photos

Use clear original exterior/interior/project images you have permission to use. JPEG, PNG and WebP are accepted; each file must be at most **4 MB**. The website optimises images. Choose the cover image and use reorder controls to arrange the gallery. Save to apply uploads. Removing an uploaded file requires confirmation before permanent deletion; a file shared by another property remains protected.

### 7. Upload a brochure PDF

Use the brochure upload field and select a PDF up to **4 MB**. Compress larger PDFs first. Save the property and test the download. Existing bundled brochures can be larger; the 4 MB rule applies to new uploads.

### 8. Change price

Open the property editor, change price text and save. Examples: “₹85 Lakhs onwards”, “₹8,500 / sq.yd.” or “Contact for Latest Price”. Verify the latest price before entering it; a numeric price is not required.

### 9. Change availability

Choose Available, Limited Availability, On Request or Sold Out, then save. Availability wording and publication status are separate: changing wording alone does not hide a published page.

### 10. Mark sold out

Select **Sold Out** availability, then set the top **Status** dropdown to `sold_out` and select **Save property**. This hides the record publicly while preserving it privately. Do not click Publish if it should remain hidden.

### 11. Edit a property

Open **Properties**, find the record and choose edit. Change the details or photos. **Update published property** saves a live listing; **Save property** preserves the selected status. Open the public page to check.

### 12. Unpublish

Choose **Save Draft / Unpublish**. The record remains available in admin but is removed from public pages. **Archive** is useful when you want to retain a record you no longer market.

### 13. Delete

Choose Delete and read the confirmation dialog. Cancel keeps the property. Confirm permanently removes the property record; archive is preferable if you might need it later. Shared assets are not bulk-deleted. Ask support about restoring from backups; do not assume recovery exists.

### 14. Locations

Locations come from published properties. Publishing a property in Kompally automatically adds that locality to filters where appropriate. Draft/hidden records do not add public filter options.

### 15. Enquiries

Customer form → private saved lead → **Enquiries**. Search/filter, open details, use Call/WhatsApp, update status and save private notes. Optional email alerts depend on configured email service; the saved dashboard record is the source of truth.

### 16. Enquiry statuses

| Status | Meaning |
|---|---|
| New | Not yet contacted |
| Contacted | First contact made |
| Follow-up | Further conversation needed |
| Qualified | Requirements and fit assessed |
| Closed | Work on this enquiry is complete |
| Not Interested | Customer no longer interested |

Notes stay private. Select the status that reflects your actual conversation.

### 17. Site visits

Open **Site Visits**. **Pending** is a request, not a confirmed slot. Contact the customer before choosing **Confirmed**; use **Completed** after the visit or **Cancelled** if it will not occur. An enquiry can prefill a visit request. Verify date/time with the customer directly.

### 18. List Your Property submissions

Customer Sell/Rent submissions stay private. Review details and photos; mark Reviewed, Approved or Rejected. An approved submission can be **converted to a property draft**. Check ownership, details and media permission, then review/preview/publish separately. Submission photos are not automatically public.

### 19. WhatsApp enquiries

Direct WhatsApp messages arrive on your WhatsApp account. They do not automatically appear in the enquiry dashboard; no WhatsApp Business API CRM integration exists. Follow up on WhatsApp separately.

### 20. Settings

Edit business contact name, tagline, phone, WhatsApp, email, address and registration information. Save and check the public contact links. Leave business TGRERA empty until confirmed; visitors see “To be updated”. The header wordmark keeps the company identity.

### 21. Password safety

Use a unique strong password in a password manager. Never share it publicly or put it in guides, GitHub or messages with screenshots. Contact technical support if you forget it; an in-app reset screen is not currently provided.

### 22. Logout

Select **Logout**, especially on a shared device. Check that reopening admin requires login. Do not leave your phone unlocked with admin open.

### 23. If something goes wrong

Read the error, check connectivity, keep a copy of unsaved text and try again once. Check file size/type for uploads. If a property is missing publicly, check published status. If an alert email is missing, check Enquiries before resubmitting. Contact support with the page, time and error wording; omit passwords and customer screenshots. See [Troubleshooting](TROUBLESHOOTING.md).

### 24. Technical support

Developer/support name and contact: **TO BE FILLED AT HANDOVER**. Testing website: **https://laxmi-narayana-estates.netlify.app/**. Final custom domain is pending.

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
