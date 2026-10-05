"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Save,
  Upload,
  X,
  LogOut,
  Search,
  Phone,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";
import type { Property, Lead, Settings } from "@/lib/types";
import { propertySchema } from "@/lib/validation";
export function LoginForm({
  sessionExpired = false,
}: {
  sessionExpired?: boolean;
}) {
  const router = useRouter(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(f)),
        }),
        v = await r.json();
      if (!r.ok) throw new Error(v.error);
      router.push("/admin");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="enquiry-form">
      {sessionExpired && (
        <p className="form-notice" role="status">
          Your session has expired or sign-in is required. Please log in again.
        </p>
      )}
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="button gold" disabled={busy}>
        {busy ? "Signing in…" : "Login"}
      </button>
    </form>
  );
}
export function Logout() {
  const router = useRouter();
  return (
    <button
      className="admin-logout"
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.push("/admin/login");
        router.refresh();
      }}
    >
      <LogOut size={17} />
      Sign out
    </button>
  );
}
export function PropertyTable({ properties }: { properties: Property[] }) {
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState("");
  return (
    <>
      <div className="admin-toolbar">
        <label className="search-inline">
          <Search size={17} />
          <input
            aria-label="Search properties"
            placeholder="Search properties…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {["draft", "published", "sold_out", "archived"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <Link className="button navy small" href="/admin/properties/new">
          <Plus size={17} />+ Add property
        </Link>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Location</th>
              <th>Status</th>
              <th>Featured</th>
              <th>Order</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {properties
              .filter(
                (p) =>
                  (!status || p.status === status) &&
                  `${p.name} ${p.location}`
                    .toLowerCase()
                    .includes(query.toLowerCase()),
              )
              .map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name}</strong>
                    <small>{p.developer}</small>
                  </td>
                  <td>{p.location}</td>
                  <td>
                    <span className={"status " + p.status}>{p.status}</span>
                  </td>
                  <td>{p.featured ? "Yes" : "—"}</td>
                  <td>{p.order}</td>
                  <td>
                    <Link
                      className="text-link"
                      href={"/admin/properties/" + p.id + "/edit"}
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export function PropertyEditor({ initial }: { initial: Property }) {
  const [p, setP] = useState(initial),
    [mediaDeleteConfirmed, setMediaDeleteConfirmed] = useState(false),
    [storedMedia, setStoredMedia] = useState([
      ...initial.images,
      ...initial.floorPlans,
      initial.brochureUrl,
    ]),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [uploading, setUploading] = useState(false);
  const router = useRouter();
  const deleteRef = useRef<HTMLDialogElement>(null);
  function field(key: keyof Property, label: string, multiline = false) {
    const value = p[key] ?? "";
    return (
      <label>
        {label}
        {multiline ? (
          <textarea
            rows={4}
            value={String(value)}
            onChange={(e) => setP({ ...p, [key]: e.target.value })}
          />
        ) : (
          <input
            value={String(value)}
            onChange={(e) => setP({ ...p, [key]: e.target.value })}
          />
        )}
      </label>
    );
  }
  function arrayField(
    key: "configurations" | "highlights" | "amenities" | "locationAdvantages",
    label: string,
  ) {
    return (
      <div className="repeatable">
        <span className="field-label">{label}</span>
        {p[key].map((value, i) => (
          <div className="repeatable-row" key={i}>
            <input
              aria-label={`${label} ${i + 1}`}
              value={value}
              onChange={(e) =>
                setP({
                  ...p,
                  [key]: p[key].map((v, j) => (j === i ? e.target.value : v)),
                })
              }
            />
            <button
              type="button"
              className="icon-button"
              aria-label={`Remove ${label} ${i + 1}`}
              onClick={() =>
                setP({ ...p, [key]: p[key].filter((_, j) => j !== i) })
              }
            >
              <X size={18} />
            </button>
          </div>
        ))}
        <button
          className="text-link"
          type="button"
          onClick={() => setP({ ...p, [key]: [...p[key], ""] })}
        >
          <Plus size={16} /> Add {label.toLowerCase()}
        </button>
      </div>
    );
  }
  async function save(e?: React.FormEvent, status = p.status, preview = false) {
    e?.preventDefault();
    setMessage("");
    const cleaned = {
      ...p,
      status,
      slug:
        p.slug ||
        p.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      configurations: p.configurations.filter(Boolean),
      highlights: p.highlights.filter(Boolean),
      amenities: p.amenities.filter(Boolean),
      locationAdvantages: p.locationAdvantages.filter(Boolean),
    };
    const pendingRemoved = storedMedia.filter(
      (url) =>
        url.startsWith("/api/files/") &&
        ![
          ...cleaned.images,
          ...cleaned.floorPlans,
          cleaned.brochureUrl,
        ].includes(url),
    );
    if (pendingRemoved.length && !mediaDeleteConfirmed) {
      setMessage(
        "Confirm deletion of the removed uploads below before saving.",
      );
      return;
    }
    const valid = propertySchema.safeParse(cleaned);
    if (!valid.success) {
      setMessage(
        valid.error.issues
          .map((i) => i.path.join(".") + ": " + i.message)
          .join("; "),
      );
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/admin/properties", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cleaned),
        }),
        v = await r.json();
      if (!r.ok) throw new Error(v.error);
      const nextMedia = [
        ...cleaned.images,
        ...cleaned.floorPlans,
        cleaned.brochureUrl,
      ];
      for (const url of storedMedia.filter(
        (u) => u.startsWith("/api/files/") && !nextMedia.includes(u),
      ))
        await fetch(url, { method: "DELETE" });
      setStoredMedia(nextMedia);
      setMediaDeleteConfirmed(false);
      setP({ ...cleaned, updatedAt: new Date().toISOString() });
      setMessage("Property saved.");
      if (preview) router.push(`/admin/properties/${p.id}/preview`);
      else if (initial.slug === "")
        router.replace(`/admin/properties/${p.id}/edit`);
      router.refresh();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "image" | "brochure" | "plan",
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage("");
    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("kind", kind);
      const r = await fetch("/api/uploads", { method: "POST", body: fd }),
        v = await r.json();
      if (!r.ok) throw new Error(v.error);
      setP((prev) =>
        kind === "brochure"
          ? { ...prev, brochureUrl: v.url }
          : kind === "plan"
            ? { ...prev, floorPlans: [...prev.floorPlans, v.url] }
            : { ...prev, images: [...prev.images, v.url] },
      );
      setMessage("Upload ready. Save the property to apply it.");
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }
  return (
    <form className="property-editor" onSubmit={(e) => save(e)}>
      <div className="admin-editor-toolbar">
        <Link href="/admin/properties" className="text-link">
          Back to properties
        </Link>
        <div>
          <label>
            Status
            <select
              value={p.status}
              onChange={(e) =>
                setP({ ...p, status: e.target.value as Property["status"] })
              }
            >
              {["draft", "published", "sold_out", "archived"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <button className="button navy small" disabled={busy || uploading}>
            <Save size={16} />
            {busy ? "Saving…" : "Save property"}
          </button>
        </div>
      </div>
      {message && (
        <p
          role="status"
          className={
            message === "Property saved." ? "success-banner" : "form-notice"
          }
        >
          {message}
        </p>
      )}
      <section className="admin-panel">
        <h2>Project identity</h2>
        <div className="form-row">
          {field("name", "Project / Property name")}
          {field("slug", "URL slug")}
        </div>
        <div className="form-row">
          {field("developer", "Developer name")}
          {field("location", "Locality / Area")}
        </div>
        <div className="form-row">
          <label>
            Property type
            <select
              value={p.category}
              onChange={(e) => setP({ ...p, category: e.target.value })}
            >
              {[
                "Apartments",
                "Villas",
                "Houses",
                "Plots",
                "Farm Lands",
                "Commercial",
              ].map((s) => (
                <option key={s} value={s}>
                  {
                    (
                      {
                        Apartments: "Apartment",
                        Villas: "Villa",
                        Houses: "House",
                        Plots: "Residential Plot",
                        "Farm Lands": "Farm Land",
                        Commercial: "Commercial",
                      } as Record<string, string>
                    )[s]
                  }
                </option>
              ))}
            </select>
          </label>
          <label>
            Transaction type
            <select
              value={p.transactionType}
              onChange={(e) =>
                setP({
                  ...p,
                  transactionType: e.target.value as "Buy" | "Rent",
                })
              }
            >
              <option>Buy</option>
              <option>Rent</option>
            </select>
          </label>
        </div>
        <div className="form-row">
          {field("city", "City")}
          {field("state", "State")}
        </div>
        <div className="form-row">
          {field("postalCode", "Postal code (optional)")}
          {field("googleMapsUrl", "Google Maps URL (optional)")}
        </div>
        {field("shortDescription", "Short description", true)}
        {field("longDescription", "Full description", true)}
      </section>
      <section className="admin-panel">
        <h2>Details & regulatory information</h2>
        <div className="form-row">
          {arrayField("configurations", "BHK options / Configuration labels")}
          {field("sizeText", "Size information")}
        </div>
        <div className="form-row">
          {field("plotSize", "Plot size")}
          {field("builtUpArea", "Built-up / saleable area")}
        </div>
        {field("areaUnit", "Area unit (sq.ft., sq.yd., acres or guntas)")}
        <div className="form-row">
          {field("priceText", "Current price text")}
          <label>
            Availability
            <select
              value={p.availabilityStatus}
              onChange={(e) =>
                setP({ ...p, availabilityStatus: e.target.value })
              }
            >
              {[
                "Available",
                "Limited Availability",
                "Availability on Request",
                "Sold Out",
                ...(![
                  "Available",
                  "Limited Availability",
                  "Availability on Request",
                  "Sold Out",
                ].includes(p.availabilityStatus)
                  ? [p.availabilityStatus]
                  : []),
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-row">
          {field("rera", "Project RERA number")}
          {field("approval", "Approvals")}
        </div>
        <div className="form-row">
          {arrayField("highlights", "Highlights")}
          {arrayField("amenities", "Amenities")}
        </div>
        {arrayField("locationAdvantages", "Location advantages")}
        {field("sourceNote", "Source / verification note", true)}
        <div className="form-row">
          <label className="consent">
            <input
              type="checkbox"
              checked={p.featured}
              onChange={(e) => setP({ ...p, featured: e.target.checked })}
            />
            Featured on homepage
          </label>
          <label>
            Display order
            <input
              type="number"
              min="0"
              value={p.order}
              onChange={(e) => setP({ ...p, order: Number(e.target.value) })}
            />
          </label>
        </div>
      </section>
      <section className="admin-panel">
        <h2>Images & documents</h2>
        <p>
          The first image is the cover. Remove media from the record or choose a
          different cover below. Removed owner uploads are deleted after saving
          if no other property uses them. Original brochure assets stay in the
          source collection.
        </p>
        <div className="admin-media-grid">
          {p.images.map((im, i) => (
            <div key={im}>
              <div
                className="admin-image-preview"
                style={{ backgroundImage: `url(${im})` }}
              />
              <span>{i === 0 ? "Cover image" : `Image ${i + 1}`}</span>
              <div>
                <button
                  type="button"
                  className="text-link"
                  onClick={() =>
                    setP({
                      ...p,
                      images: [im, ...p.images.filter((x) => x !== im)],
                    })
                  }
                >
                  Use as cover
                </button>
                <button
                  type="button"
                  className="icon-button"
                  disabled={i === 0}
                  aria-label={`Move image ${i + 1} earlier`}
                  onClick={() => {
                    const images = [...p.images];
                    [images[i - 1], images[i]] = [images[i], images[i - 1]];
                    setP({ ...p, images });
                  }}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="icon-button"
                  disabled={i === p.images.length - 1}
                  aria-label={`Move image ${i + 1} later`}
                  onClick={() => {
                    const images = [...p.images];
                    [images[i + 1], images[i]] = [images[i], images[i + 1]];
                    setP({ ...p, images });
                  }}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Remove image ${i + 1}`}
                  onClick={() =>
                    setP({ ...p, images: p.images.filter((x) => x !== im) })
                  }
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="form-row">
          <label>
            <Upload size={17} />
            Add project image
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={(e) => upload(e, "image")}
            />
          </label>
          <label>
            Add floor plan
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={(e) => upload(e, "plan")}
            />
          </label>
        </div>
        {p.floorPlans.map((plan, i) => (
          <div className="media-row" key={plan}>
            <a href={plan} target="_blank" rel="noreferrer">
              Floor plan {i + 1}
            </a>
            <button
              type="button"
              className="text-link"
              onClick={() =>
                setP({
                  ...p,
                  floorPlans: p.floorPlans.filter((x) => x !== plan),
                })
              }
            >
              Remove
            </button>
          </div>
        ))}
        <label>
          Upload brochure (PDF, up to 4 MB)
          <input
            type="file"
            accept="application/pdf"
            disabled={uploading}
            onChange={(e) => upload(e, "brochure")}
          />
        </label>
        {p.brochureUrl && (
          <div className="media-row">
            <a href={p.brochureUrl} target="_blank" rel="noreferrer">
              Current brochure
            </a>
            <button
              type="button"
              className="text-link"
              onClick={() => setP({ ...p, brochureUrl: "" })}
            >
              Remove
            </button>
          </div>
        )}
      </section>
      {storedMedia.some(
        (url) =>
          url.startsWith("/api/files/") &&
          ![...p.images, ...p.floorPlans, p.brochureUrl].includes(url),
      ) && (
        <label className="consent">
          <input
            type="checkbox"
            checked={mediaDeleteConfirmed}
            onChange={(e) => setMediaDeleteConfirmed(e.target.checked)}
          />
          <span>
            I confirm permanent deletion of the removed uploaded assets when I
            save. Assets still used by another property will be kept.
          </span>
        </label>
      )}
      <div className="property-actions">
        <button
          type="button"
          className="button outline"
          disabled={busy || uploading}
          onClick={() => save(undefined, "draft")}
        >
          Save Draft / Unpublish
        </button>
        <button
          type="button"
          className="button outline"
          disabled={busy || uploading}
          onClick={() => save(undefined, p.status, true)}
        >
          Save & Preview
        </button>
        <button
          type="button"
          className="button gold"
          disabled={busy || uploading}
          onClick={() => save(undefined, "published")}
        >
          {p.status === "published" ? "Update published property" : "Publish"}
        </button>
        <button
          type="button"
          className="button outline"
          disabled={busy || uploading}
          onClick={() => save(undefined, "archived")}
        >
          Archive
        </button>
        <button
          type="button"
          className="button danger"
          disabled={busy || uploading}
          onClick={() => deleteRef.current?.showModal()}
        >
          Delete property
        </button>
      </div>
      <dialog
        ref={deleteRef}
        className="delete-dialog"
        aria-labelledby="delete-title"
      >
        <h2 id="delete-title">Delete this property?</h2>
        <p>
          “{p.name || "This property"}” will be permanently removed. This cannot
          be undone. Archive instead if you may need it later.
        </p>
        <div className="property-actions">
          <button
            type="button"
            className="button outline"
            onClick={() => deleteRef.current?.close()}
          >
            Cancel
          </button>
          <button
            type="button"
            className="button danger"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const r = await fetch("/api/admin/properties", {
                  method: "DELETE",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id: p.id, confirmation: "DELETE" }),
                });
                if (!r.ok) throw new Error("Deletion failed");
                deleteRef.current?.close();
                router.push("/admin/properties");
                router.refresh();
              } catch (e) {
                setMessage((e as Error).message);
                deleteRef.current?.close();
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Deleting…" : "Confirm permanent deletion"}
          </button>
        </div>
      </dialog>
    </form>
  );
}
export function LeadsManager({
  records,
  kind,
  initialRecord,
}: {
  initialRecord?: string;
  records: Lead[];
  kind: "enquiries" | "submissions" | "site_visits";
}) {
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState(""),
    [projectFilter, setProjectFilter] = useState(""),
    [selected, setSelected] = useState<Lead | null>(
      records.find((r) => r.id === initialRecord) || null,
    ),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const router = useRouter();
  const statuses =
    kind === "enquiries"
      ? [
          "New",
          "Contacted",
          "Follow-up",
          "Qualified",
          "Closed",
          "Not Interested",
        ]
      : kind === "site_visits"
        ? ["Pending", "Confirmed", "Completed", "Cancelled"]
        : ["Pending", "Reviewed", "Approved", "Rejected"];
  async function save(convert = false) {
    if (!selected) return;
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/admin/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: selected.id,
            kind,
            status: selected.status,
            notes: selected.notes,
            convert,
          }),
        }),
        v = await r.json();
      if (!r.ok) throw new Error(v.error);
      if (v.draftId) router.push("/admin/properties/" + v.draftId + "/edit");
      else {
        setMessage("Record saved.");
        router.refresh();
      }
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="admin-toolbar">
        <label className="search-inline">
          <Search size={17} />
          <input
            placeholder="Search name, phone or project"
            aria-label="Search records"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {kind !== "submissions" && (
        <label className="project-filter">
          Filter by property
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
          >
            <option value="">All properties</option>
            {[...new Set(records.map((r) => r.property).filter(Boolean))].map(
              (p) => (
                <option key={p}>{p}</option>
              ),
            )}
          </select>
        </label>
      )}
      <div className="lead-layout">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Interest</th>
                <th>Status</th>
                <th>
                  {kind === "site_visits" ? "Requested visit" : "Received"}
                </th>
              </tr>
            </thead>
            <tbody>
              {records
                .filter(
                  (r) =>
                    (!status || r.status === status) &&
                    (!projectFilter || r.property === projectFilter) &&
                    `${r.name} ${r.phone} ${r.property || ""}`
                      .toLowerCase()
                      .includes(query.toLowerCase()),
                )
                .map((r) => (
                  <tr key={r.id}>
                    <td>
                      <button
                        className="text-link"
                        onClick={() => {
                          setSelected(r);
                          setMessage("");
                        }}
                      >
                        {r.name}
                      </button>
                      <small>{r.phone}</small>
                      <small>{r.email || "—"}</small>
                    </td>
                    <td>{r.property || (r.location as string) || r.type}</td>
                    <td>
                      <span className="status">{r.status}</span>
                    </td>
                    <td>
                      {kind === "site_visits"
                        ? `${r.visitDate || "Date to confirm"} ${r.visitTime || ""}`
                        : new Date(r.createdAt).toLocaleDateString("en-GB", {
                            timeZone: "Asia/Kolkata",
                          })}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {!records.length && (
            <div className="empty-state">
              <CheckCircle2 size={32} />
              <h3>No records yet</h3>
              <p>New requests will appear here privately.</p>
            </div>
          )}
        </div>
        {selected && (
          <aside className="admin-panel lead-detail">
            <div className="filter-title">
              <h2>{selected.name}</h2>
              <button
                aria-label="Close details"
                className="icon-button"
                onClick={() => setSelected(null)}
              >
                <X />
              </button>
            </div>
            <p>
              {selected.phone}
              <br />
              {selected.email}
              <br />
              {selected.property}
            </p>
            <p>{selected.message}</p>
            {kind === "site_visits" && (
              <p>
                Requested: {selected.visitDate || "To confirm"} at{" "}
                {selected.visitTime || "To confirm"}
              </p>
            )}
            {kind === "enquiries" && (
              <a
                className="text-link"
                href={`/admin/site-visits?customer=${encodeURIComponent(selected.id)}`}
              >
                Schedule site visit
              </a>
            )}
            {kind === "submissions" && (
              <dl>
                {[
                  "purpose",
                  "category",
                  "location",
                  "size",
                  "bedrooms",
                  "expectedPrice",
                ].map((k) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{String(selected[k] || "—")}</dd>
                  </div>
                ))}
              </dl>
            )}
            {Array.isArray(selected.photos) &&
              (selected.photos as string[]).map((u, i) => (
                <a
                  className="text-link"
                  href={u}
                  target="_blank"
                  key={u}
                  rel="noreferrer"
                >
                  Private photograph {i + 1}
                </a>
              ))}
            {selected.visitDate && <p>Requested visit: {selected.visitDate}</p>}
            <p className="muted">Source: {selected.source}</p>
            <div className="button-row">
              <a
                className="button outline small"
                href={"tel:" + selected.phone.replace(/[^\d+]/g, "")}
              >
                <Phone size={15} />
                Call
              </a>
              <a
                className="button outline small"
                href={
                  "https://wa.me/" +
                  selected.phone
                    .replace(/\D/g, "")
                    .replace(/^(\d{10})$/, "91$1")
                }
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={15} />
                WhatsApp
              </a>
            </div>
            <label>
              Status
              <select
                value={selected.status}
                onChange={(e) =>
                  setSelected({ ...selected, status: e.target.value })
                }
              >
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Internal notes
              <textarea
                rows={5}
                value={selected.notes}
                onChange={(e) =>
                  setSelected({ ...selected, notes: e.target.value })
                }
              />
            </label>
            <button
              className="button navy small"
              disabled={busy}
              onClick={() => save()}
            >
              {busy ? "Saving…" : "Save update"}
            </button>
            {kind === "submissions" && (
              <button
                className="button outline small"
                disabled={busy || selected.status !== "Approved"}
                onClick={() => save(true)}
              >
                Convert approved submission to draft
              </button>
            )}
            {message && <p role="status">{message}</p>}
          </aside>
        )}
      </div>
    </>
  );
}
export function SettingsEditor({ initial }: { initial: Settings }) {
  const [v, setV] = useState(initial),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  return (
    <form
      className="admin-panel"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const r = await fetch("/api/admin/settings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(v),
          });
          if (!r.ok) {
            const data = await r.json();
            throw new Error(data.error || "Settings could not be saved.");
          }
          setMessage("Settings saved.");
        } catch (e) {
          setMessage((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Tagline
        <input
          value={v.tagline}
          onChange={(e) => setV({ ...v, tagline: e.target.value })}
          maxLength={150}
        />
      </label>
      <label>
        Public information notice
        <textarea
          rows={4}
          value={v.notice}
          onChange={(e) => setV({ ...v, notice: e.target.value })}
          maxLength={2000}
        />
      </label>
      {(
        [
          ["businessName", "Business name"],
          ["contactPerson", "Contact person"],
          ["primaryPhone", "Primary contact number"],
          ["secondaryPhone", "Secondary contact number (optional, calls only)"],
          ["whatsappNumber", "WhatsApp number"],
          ["email", "Email"],
          ["officeAddress", "Office address"],
          ["tgrera", "TGRERA registration (leave blank until confirmed)"],
        ] as const
      ).map(([key, label]) => (
        <label key={key}>
          {label}
          <input
            value={v[key] || ""}
            onChange={(e) => setV({ ...v, [key]: e.target.value })}
            type={
              key === "email"
                ? "email"
                : key.includes("Phone") || key === "whatsappNumber"
                  ? "tel"
                  : "text"
            }
          />
        </label>
      ))}
      <button className="button navy" disabled={busy}>
        {busy ? "Saving…" : "Save settings"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
