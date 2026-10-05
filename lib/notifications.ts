import "server-only";
import type { Lead } from "./types";
import { settings } from "./store";
const escape = (v: unknown) =>
  String(v || "—").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
/** Notification failure must never undo a saved customer request. */
export async function notifyOwner(record: Lead, visit = false) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return;
  try {
    const business = await settings();
    const subject = `${visit ? "New Site Visit Request" : "New Property Enquiry"} — ${record.property || "General"}`;
    const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const rows = [
      ["Customer", record.name],
      ["Phone", record.phone],
      ["Email", record.email],
      ["Property", record.property],
      ["Message", record.message],
      ...(visit
        ? [
            ["Requested date", record.visitDate],
            ["Requested time", record.visitTime],
          ]
        : []),
    ];
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: process.env.OWNER_NOTIFICATION_EMAIL || business.email,
        subject,
        html: `<h2>${escape(subject)}</h2>${rows.map(([k, v]) => `<p><strong>${escape(k)}:</strong> ${escape(v)}</p>`).join("")}<p><a href="${escape(origin)}/admin/${visit ? "site-visits" : "enquiries"}?record=${record.id}">Open private dashboard</a></p>`,
      }),
    });
    if (!response.ok)
      console.error("Owner email delivery failed", response.status);
  } catch {
    console.error(
      "Owner email notification unavailable; request remains saved.",
    );
  }
}
