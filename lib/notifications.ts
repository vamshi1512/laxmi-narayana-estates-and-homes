import "server-only";
import type { Lead } from "./types";
import { deliverOwnerEmail, safeMailError } from "./mail-delivery";
import { settings } from "./store";
import { contactFromSettings, internationalNumber } from "./contact";
const escape = (v: unknown) =>
  String(v || "—").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
/** Called only after persistence. Never log customer details, credentials or provider bodies. */
export async function notifyOwner(record: Lead, visit = false) {
  const context = {
    recordId: record.id,
    kind: visit ? "site_visit" : "enquiry",
  };
  try {
    const s = await settings();
    const business = contactFromSettings(s);
    const subject = visit
      ? `New Site Visit Request — ${record.property || business.name}`
      : record.property
        ? `New Property Enquiry — ${record.property}`
        : `New Website Enquiry — ${business.name}`;
    const origin = new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    ).origin;
    const dashboard = `${origin}/admin/${visit ? "site-visits" : "enquiries"}?record=${encodeURIComponent(record.id)}`;
    const phone = internationalNumber(record.phone);
    const received =
      new Intl.DateTimeFormat("en-IN", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }).format(new Date(record.createdAt)) + " IST";
    const rows = [
      ["Customer Name", record.name],
      ["Phone", record.phone],
      ["Email", record.email || "Not supplied"],
      ["Interested Property", record.property || "General website enquiry"],
      ["Enquiry Type", record.type],
      ["Message", record.message],
      ["Received", received],
      ["Source", record.source],
      ...(visit
        ? [
            ["Requested date", record.visitDate],
            ["Requested time", record.visitTime],
          ]
        : []),
    ];
    const text = `${business.name}\n${subject}\n\nA new customer request has been received through the website.\n\n${rows.map(([k, v]) => `${k}: ${v || "—"}`).join("\n\n")}\n\nCall: tel:+${phone}\nWhatsApp: https://wa.me/${phone}\nView request: ${dashboard}`;
    const html = `<div style="font-family:Arial,sans-serif;color:#16283d;max-width:600px;margin:auto;padding:24px;line-height:1.6"><p style="font-size:12px;letter-spacing:1px">${escape(business.name.toUpperCase())}</p><h2>${visit ? "New Site Visit Request" : "New Customer Enquiry"}</h2><p>A new customer request has been received through the website.</p><table style="width:100%;border-collapse:collapse">${rows.map(([k, v]) => `<tr><th style="text-align:left;vertical-align:top;padding:10px 12px 10px 0;border-bottom:1px solid #eee">${escape(k)}</th><td style="padding:10px 0;border-bottom:1px solid #eee;white-space:pre-wrap;overflow-wrap:anywhere">${escape(v)}</td></tr>`).join("")}</table><h3>Contact Customer</h3><p><a href="tel:+${phone}">Call customer</a> · <a href="https://wa.me/${phone}">WhatsApp customer</a></p><p><a href="${escape(dashboard)}">View private dashboard</a></p><hr><p style="font-size:12px">Business contact: ${escape(business.phone)}${business.secondaryPhone ? ` · ${escape(business.secondaryPhone)}` : ""}</p></div>`;
    const recipient = process.env.OWNER_NOTIFICATION_EMAIL || business.email;
    console.info("Owner notification attempted", {
      ...context,
      recipient,
      property: record.property || "General website enquiry",
      provider: process.env.SMTP_USER ? "gmail_smtp" : "resend",
    });
    const result = await deliverOwnerEmail({
      to: recipient,
      replyTo: record.email || undefined,
      subject,
      html,
      text,
      recordId: record.id,
      kind: context.kind,
    });
    console.info("Owner notification accepted by provider", {
      ...context,
      ...result,
    });
  } catch (error) {
    console.error("Owner notification unavailable; request remains saved", {
      ...context,
      ...safeMailError(error),
    });
  }
}
