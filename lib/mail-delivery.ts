// Used exclusively by the server-only notification service. Never import from a client component.
import nodemailer from "nodemailer";
import { z } from "zod";

type OwnerEmail = {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  recordId: string;
  kind: string;
};

export async function deliverOwnerEmail(
  message: OwnerEmail,
  env: Record<string, string | undefined> = process.env,
) {
  if (env.SMTP_USER) {
    // Select exactly one transport. Never fall back after an ambiguous SMTP result.
    const user = env.SMTP_USER.trim();
    const password = env.SMTP_APP_PASSWORD?.replace(/\s/g, "");
    if (
      !z.email().safeParse(user).success ||
      !password ||
      !/^[a-z]{16}$/.test(password) ||
      (env.SMTP_HOST || "smtp.gmail.com") !== "smtp.gmail.com" ||
      (env.SMTP_PORT || "465") !== "465" ||
      (env.SMTP_SECURE || "true") !== "true"
    ) {
      throw Object.assign(new Error("Invalid Gmail SMTP configuration"), {
        code: "SMTP_CONFIG_ERROR",
      });
    }
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass: password },
      tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      dnsTimeout: 10000,
      logger: false,
      debug: false,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    try {
      const result = await transport.sendMail({
        from: { name: "Laxmi Narayana Estates Website", address: user },
        to: message.to,
        replyTo: message.replyTo,
        subject: message.subject,
        html: message.html,
        text: message.text,
        messageId: `<${message.kind}.${message.recordId}@gmail.com>`,
      });
      if (!result.accepted?.length || result.rejected?.length) {
        throw Object.assign(new Error("SMTP recipient rejected"), {
          code: "EENVELOPE",
        });
      }
      return { provider: "gmail_smtp", messageId: result.messageId };
    } finally {
      transport.close();
    }
  }
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    throw Object.assign(new Error("Email transport is not configured"), {
      code: "EMAIL_CONFIG_ERROR",
    });
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `${message.kind}/${message.recordId}`,
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: message.to,
      ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      subject: message.subject,
      html: message.html,
      text: message.text,
    }),
  });
  if (!response.ok) {
    throw Object.assign(new Error("Resend rejected the request"), {
      code: "RESEND_ERROR",
      responseCode: response.status,
    });
  }
  const result = (await response.json()) as { id?: string };
  return { provider: "resend", messageId: result.id };
}

/** Never include provider response/message: it can contain credentials or customer data. */
export function safeMailError(error: unknown) {
  const value = error as { code?: unknown; responseCode?: unknown } | null;
  const allowed = [
    "SMTP_CONFIG_ERROR",
    "EMAIL_CONFIG_ERROR",
    "RESEND_ERROR",
    "EAUTH",
    "EENVELOPE",
    "ECONNECTION",
    "ETIMEDOUT",
    "ESOCKET",
    "EDNS",
    "EMESSAGE",
  ];
  return {
    code: allowed.includes(String(value?.code))
      ? String(value?.code)
      : "EMAIL_ERROR",
    ...(typeof value?.responseCode === "number"
      ? { status: value.responseCode }
      : {}),
  };
}
