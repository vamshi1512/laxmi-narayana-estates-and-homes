"use client";
import { useState } from "react";
import Link from "next/link";
import { submissionSchema } from "@/lib/validation";
import { CheckCircle2, Upload, LoaderCircle } from "lucide-react";
export function SubmissionForm() {
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [errors, setErrors] = useState<Record<string, string>>({});
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    const form = e.currentTarget,
      fd = new FormData(form);
    const values = {
      ...Object.fromEntries(fd),
      name: fd.get("name"),
      type: fd.get("purpose"),
      message: fd.get("description"),
      source: "/list-property",
      consent: fd.get("consent") === "on",
      photos: [],
    };
    const checked = submissionSchema.safeParse(values);
    if (!checked.success) {
      setErrors(
        Object.fromEntries(
          checked.error.issues.map((i) => [i.path[0], i.message]),
        ),
      );
      return;
    }
    setBusy(true);
    try {
      const photos: string[] = [];
      const files = (fd.getAll("photos") as File[]).filter((f) => f.size);
      if (files.length > 8) throw new Error("Choose up to 8 photos.");
      for (const file of files) {
        const data = new FormData();
        data.set("file", file);
        data.set("kind", "submission");
        const r = await fetch("/api/uploads", { method: "POST", body: data });
        const v = await r.json();
        if (!r.ok) throw new Error(v.error);
        photos.push(v.url);
      }
      const r = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...checked.data, photos }),
      });
      const v = await r.json();
      if (!r.ok) throw new Error(v.error);
      setDone(true);
    } catch (e) {
      setErrors({ form: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }
  if (done)
    return (
      <div className="form-success">
        <CheckCircle2 size={44} />
        <h2>Thank you for sharing your property.</h2>
        <p>
          Your submission is private. Our team will review it and contact you
          before any listing is considered for publication.
        </p>
      </div>
    );
  const field = (
    label: string,
    name: string,
    type = "text",
    required = true,
  ) => (
    <label>
      {label}
      <input
        name={name}
        type={type}
        required={required}
        aria-invalid={!!errors[name]}
      />
      {errors[name] && <small className="error">{errors[name]}</small>}
    </label>
  );
  return (
    <form onSubmit={submit} className="submission-form" noValidate>
      <h2>01 · Your details</h2>
      <div className="form-row">
        {field("Full name", "name")}
        {field("Phone", "phone", "tel")}
      </div>
      <div className="form-row">
        {field("WhatsApp number (optional)", "whatsapp", "tel", false)}
        {field("Email (optional)", "email", "email", false)}
      </div>
      <h2>02 · About the property</h2>
      <div className="form-row">
        <label>
          I would like to
          <select name="purpose">
            <option>Sell</option>
            <option>Rent</option>
          </select>
        </label>
        <label>
          Property type
          <select name="category">
            {[
              "Apartments",
              "Villas",
              "Houses",
              "Plots",
              "Farm Lands",
              "Commercial",
            ].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      {field("Property location", "location")}
      <div className="form-row">
        {field("Area / size (include units)", "size")}
        {field("Bedrooms (optional)", "bedrooms", "text", false)}
      </div>
      {field("Expected price (optional)", "expectedPrice", "text", false)}
      <label>
        Description
        <textarea
          name="description"
          rows={5}
          placeholder="Share the details a buyer or tenant should know."
        />
        {errors.message && <small className="error">{errors.message}</small>}
      </label>
      <label className="upload-field">
        <Upload size={24} />
        <strong>Property photographs</strong>
        <span>Up to 8 JPEG, PNG or WebP files. Maximum 4 MB each.</span>
        <input
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
        />
      </label>
      <label className="honeypot" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="consent">
        <input name="consent" type="checkbox" />
        <span>
          I confirm I am authorised to share this property and agree to be
          contacted about my submission.{" "}
          <Link href="/privacy">Privacy policy</Link>
        </span>
      </label>
      {errors.consent && <p className="error">{errors.consent}</p>}
      {errors.form && (
        <p className="error" role="alert">
          {errors.form}
        </p>
      )}
      <button className="button gold" disabled={busy}>
        {busy ? (
          <>
            <LoaderCircle size={18} className="spin" />
            Submitting…
          </>
        ) : (
          "Submit for review"
        )}
      </button>
      <p className="muted">
        Your property will be reviewed privately. It is never published
        automatically.
      </p>
    </form>
  );
}
