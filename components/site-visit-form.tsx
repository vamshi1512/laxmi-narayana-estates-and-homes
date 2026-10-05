"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { siteVisitSchema } from "@/lib/validation";
export function SiteVisitForm({
  project,
  initial,
  options,
}: {
  project: string;
  initial?: { name: string; phone: string; email?: string };
  options?: string[];
}) {
  const [done, setDone] = useState(false),
    [error, setError] = useState("");
  const source = usePathname();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof siteVisitSchema>>({
    resolver: zodResolver(siteVisitSchema),
    defaultValues: {
      ...initial,
      property: project,
      type: "Site Visit",
      source,
      email: "",
      website: "",
      message: "",
    },
  });
  if (done)
    return (
      <div className="form-success" role="status">
        <CheckCircle2 size={38} />
        <h3>Your visit request is with us.</h3>
        <p>
          Thank you. Your site visit request has been sent. Our team will
          contact you to confirm the date and time.
        </p>
      </div>
    );
  return (
    <form
      className="enquiry-form"
      noValidate
      onSubmit={handleSubmit(async (values) => {
        setError("");
        try {
          const r = await fetch("/api/site-visits", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          });
          const v = await r.json();
          if (!r.ok) throw new Error(v.error);
          setDone(true);
        } catch (e) {
          setError((e as Error).message);
        }
      })}
    >
      <div className="form-row">
        <label>
          Full name
          <input autoComplete="name" {...register("name")} />
        </label>
        <label>
          Phone
          <input type="tel" autoComplete="tel" {...register("phone")} />
        </label>
      </div>
      <label>
        Email (optional)
        <input type="email" autoComplete="email" {...register("email")} />
      </label>
      <label>
        Property
        {options ? (
          <select {...register("property")}>
            <option value="">Choose property</option>
            {options.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        ) : (
          <input readOnly {...register("property")} />
        )}
      </label>
      <div className="form-row">
        <label>
          Preferred date
          <input
            type="date"
            min={new Date().toLocaleDateString("en-CA", {
              timeZone: "Asia/Kolkata",
            })}
            {...register("visitDate")}
          />
        </label>
        <label>
          Preferred time
          <input type="time" {...register("visitTime")} />
        </label>
      </div>
      <label>
        Message (optional)
        <textarea rows={3} {...register("message")} />
      </label>
      <label className="honeypot" aria-hidden="true">
        Website
        <input tabIndex={-1} {...register("website")} />
      </label>
      <label className="consent">
        <input type="checkbox" {...register("consent")} />
        <span>
          I agree to be contacted about this visit request.{" "}
          <Link href="/privacy">Privacy policy</Link>
        </span>
      </label>
      {Object.values(errors).map((v, i) => (
        <p className="error" role="alert" key={i}>
          {v.message}
        </p>
      ))}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="button gold" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Request site visit"}
      </button>
      <small>Requested times are subject to confirmation by Rajeev.</small>
    </form>
  );
}
