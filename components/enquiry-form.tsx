"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { usePathname } from "next/navigation";
import { CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import { enquirySchema } from "@/lib/validation";
import { useBusiness } from "./business-provider";
type Values = z.input<typeof enquirySchema>;
export function EnquiryForm({
  project = "",
  propertyId,
  type = "General",
}: {
  project?: string;
  propertyId?: string;
  type?: Values["type"];
}) {
  const { business, whatsapp } = useBusiness();
  const source = usePathname(),
    [state, setState] = useState(""),
    [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      property: project,
      propertyId,
      type,
      source,
      website: "",
      email: "",
    },
  });
  async function submit(v: Values) {
    setState("");
    try {
      const r = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      const data = await r.json();
      if (!r.ok)
        throw new Error(
          data.error || "We couldn’t save your request. Please try again.",
        );
      setDone(true);
    } catch (e) {
      setState((e as Error).message);
    }
  }
  if (done)
    return (
      <div className="form-success" role="status">
        <CheckCircle2 size={38} />
        <h3>Your request is with us.</h3>
        <p>Thank you. Rajeev will follow up using the details you shared.</p>
        <a
          className="button navy"
          href={whatsapp(project)}
          target="_blank"
          rel="noreferrer"
        >
          Continue on WhatsApp
        </a>
      </div>
    );
  return (
    <form className="enquiry-form" onSubmit={handleSubmit(submit)} noValidate>
      <div className="form-row">
        <label>
          Full name
          <input
            autoComplete="name"
            {...register("name")}
            aria-invalid={!!errors.name}
            aria-describedby="name-error"
          />
          {errors.name && (
            <small className="error" id="name-error">
              {errors.name.message}
            </small>
          )}
        </label>
        <label>
          Phone
          <input
            type="tel"
            autoComplete="tel"
            {...register("phone")}
            aria-invalid={!!errors.phone}
            aria-describedby="phone-error"
          />
          {errors.phone && (
            <small className="error" id="phone-error">
              {errors.phone.message}
            </small>
          )}
        </label>
      </div>
      <label>
        Email <span className="muted">(optional)</span>
        <input type="email" autoComplete="email" {...register("email")} />
        {errors.email && (
          <small className="error">{errors.email.message}</small>
        )}
      </label>
      <div className="form-row">
        <label>
          Interested project
          <input
            {...register("property")}
            placeholder="Project name or your preferred area"
          />
        </label>
        <label>
          How can we help?
          <select {...register("type")}>
            {[
              "General",
              "Property Enquiry",
              "Buy",
              "Sell",
              "Rent",
              "Investment",
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Your requirements
        <textarea
          rows={4}
          {...register("message")}
          placeholder="Tell us about your preferred location, home or visit."
        />
        {errors.message && (
          <small className="error">{errors.message.message}</small>
        )}
      </label>
      <label className="honeypot" aria-hidden="true">
        Website
        <input tabIndex={-1} autoComplete="off" {...register("website")} />
      </label>
      <label className="consent">
        <input type="checkbox" {...register("consent")} />{" "}
        <span>
          I agree to be contacted by {business.name} about my request.{" "}
          <Link href="/privacy">Privacy policy</Link>
        </span>
      </label>
      {errors.consent && (
        <small className="error">{errors.consent.message}</small>
      )}
      {state && (
        <p role="alert" className="error">
          {state} You can also call <a href={business.tel}>{business.phone}</a>.
        </p>
      )}
      <button className="button gold" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <LoaderCircle className="spin" size={18} />
            Sending…
          </>
        ) : (
          "Send enquiry"
        )}
      </button>
      <small className="secure-note">
        <ShieldCheck size={14} />
        Your details are private and used to respond to your request.
      </small>
    </form>
  );
}
