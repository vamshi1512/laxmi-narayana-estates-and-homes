import { test, mock } from "node:test";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import { deliverOwnerEmail, safeMailError } from "../lib/mail-delivery";

const message = {
  to: "owner@example.com",
  replyTo: "customer@example.com",
  subject: "New Property Enquiry — Royal Heights",
  html: "<p>Production Gmail SMTP verification.</p>",
  text: "Production Gmail SMTP verification.",
  kind: "enquiry",
  recordId: "controlled-fixture",
};
const env = {
  SMTP_USER: "sender@gmail.com",
  SMTP_APP_PASSWORD: "abcdefghijklmnop", // Disposable non-credential fixture.
  RESEND_API_KEY: "unused-fixture",
  EMAIL_FROM: "onboarding@resend.dev",
};

test("SMTP uses authenticated From, customer Reply-To, TLS, and exactly one transport", async () => {
  const sendMail = mock.fn(async () => ({
    accepted: [message.to],
    rejected: [],
    messageId: "fixture-message-id",
  }));
  const close = mock.fn();
  const factory = mock.method(nodemailer, "createTransport", () => ({
    sendMail,
    close,
  }));
  const api = mock.method(globalThis, "fetch", async () => {
    throw new Error("Unexpected Resend call");
  });
  try {
    const result = await deliverOwnerEmail(message, env);
    assert.equal(result.provider, "gmail_smtp");
    assert.equal(result.messageId, "fixture-message-id");
    const options = factory.mock.calls[0].arguments[0] as Record<
      string,
      unknown
    >;
    assert.equal(options.host, "smtp.gmail.com");
    assert.equal(options.port, 465);
    assert.equal(options.secure, true);
    assert.equal(options.debug, false);
    assert.equal(options.disableFileAccess, true);
    assert.equal(options.disableUrlAccess, true);
    const sent = sendMail.mock.calls[0].arguments as unknown as [
      Record<string, unknown>,
    ];
    assert.deepEqual(sent[0].from, {
      name: "Laxmi Narayana Estates Website",
      address: env.SMTP_USER,
    });
    assert.equal(sent[0].replyTo, message.replyTo);
    assert.equal(sent[0].to, message.to);
    assert.equal(sent[0].subject, message.subject);
    assert.equal(sendMail.mock.callCount(), 1);
    assert.equal(close.mock.callCount(), 1);
    assert.equal(api.mock.callCount(), 0);
  } finally {
    mock.restoreAll();
  }
});

test("SMTP failure closes transport and never retries or falls back to Resend", async () => {
  const sendMail = mock.fn(async () => {
    throw Object.assign(new Error("Private provider response"), {
      code: "EAUTH",
      responseCode: 535,
    });
  });
  const close = mock.fn();
  mock.method(nodemailer, "createTransport", () => ({ sendMail, close }));
  const api = mock.method(globalThis, "fetch", async () => {
    throw new Error("Unexpected Resend call");
  });
  try {
    await assert.rejects(deliverOwnerEmail(message, env), { code: "EAUTH" });
    assert.equal(sendMail.mock.callCount(), 1);
    assert.equal(close.mock.callCount(), 1);
    assert.equal(api.mock.callCount(), 0);
  } finally {
    mock.restoreAll();
  }
});

test("SMTP rejects missing credentials and insecure configuration before sending", async () => {
  const factory = mock.method(nodemailer, "createTransport", () => {
    throw new Error("Unexpected transport");
  });
  try {
    for (const invalid of [
      { SMTP_APP_PASSWORD: "" },
      { SMTP_SECURE: "false" },
      { SMTP_HOST: "other.example" },
      { SMTP_PORT: "25" },
      { SMTP_USER: "invalid\r\nFrom: attacker" },
    ]) {
      await assert.rejects(deliverOwnerEmail(message, { ...env, ...invalid }), {
        code: "SMTP_CONFIG_ERROR",
      });
    }
    assert.equal(factory.mock.callCount(), 0);
  } finally {
    mock.restoreAll();
  }
});

test("mail diagnostics omit passwords, provider messages, and unknown error codes", () => {
  assert.deepEqual(
    safeMailError({
      code: "EAUTH",
      responseCode: 535,
      message: "private credentials",
      response: "private payload",
    }),
    { code: "EAUTH", status: 535 },
  );
  assert.deepEqual(safeMailError({ code: "private secret" }), {
    code: "EMAIL_ERROR",
  });
  assert.deepEqual(safeMailError(null), { code: "EMAIL_ERROR" });
});
