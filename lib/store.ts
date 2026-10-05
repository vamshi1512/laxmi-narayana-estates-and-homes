import "server-only";
import { isAdmin } from "./auth";
import { redirect } from "next/navigation";
async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { business } from "./contact";
import { seedProperties } from "./seed";
import { authClient, configured, serviceClient } from "./supabase";
import type { Property, Lead, Submission, Settings } from "./types";
export type Database = {
  properties: Property[];
  enquiries: Lead[];
  submissions: Submission[];
  site_visits: Lead[];
  settings: Settings;
};
const initial: Database = {
  properties: seedProperties,
  enquiries: [],
  submissions: [],
  site_visits: [],
  settings: {
    businessName: business.name,
    contactPerson: "Rajeev",
    primaryPhone: business.phone,
    secondaryPhone: business.secondaryPhone,
    whatsappNumber: business.phone,
    email: business.email,
    officeAddress: business.address,
    tgrera: "",
    tagline: "Trust Builds Better Tomorrows",
    notice:
      "Property information, availability and pricing are subject to change. Please contact Laxmi Narayana Estates and Homes for the latest details.",
  },
};
const dir = path.join(process.cwd(), ".local-data"),
  file = path.join(dir, "database.json");
let queue: Promise<unknown> = Promise.resolve();
export async function localRead(): Promise<Database> {
  try {
    const db = JSON.parse(await readFile(file, "utf8")) as Database;
    db.settings = { ...initial.settings, ...db.settings };
    db.site_visits ??= db.enquiries
      .filter(
        (v) =>
          v.type === "Site Visit" ||
          v.status === "Site Visit Scheduled" ||
          v.visitDate,
      )
      .map((v) => ({
        ...v,
        status: v.status === "Site Visit Scheduled" ? "Confirmed" : "Pending",
      }));
    return db;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT")
      return structuredClone(initial);
    throw e;
  }
}
export function localMutate(fn: (db: Database) => void) {
  const task = queue.then(async () => {
    if (process.env.VERCEL)
      throw new Error("Connect Supabase before collecting enquiries on Vercel");
    const db = await localRead();
    fn(db);
    await mkdir(dir, { recursive: true, mode: 0o700 });
    await writeFile(file + ".tmp", JSON.stringify(db, null, 2), {
      mode: 0o600,
    });
    await rename(file + ".tmp", file);
    return db;
  });
  queue = task.catch(() => {});
  return task;
}
export async function properties(admin = false): Promise<Property[]> {
  if (admin) await requireAdmin();
  if (configured()) {
    const client = serviceClient();
    let q = client.from("properties").select("record").order("sort_order");
    if (!admin) q = q.eq("status", "published");
    const { data, error } = await q;
    if (error) throw error;
    return (data || []).map((v) => v.record as Property);
  }
  const db = await localRead();
  return admin
    ? db.properties
    : db.properties.filter((p) => p.status === "published");
}
export async function privateRecords(
  kind: "enquiries" | "submissions" | "site_visits",
) {
  await requireAdmin();
  if (configured()) {
    const { data, error } = await serviceClient()
      .from(kind === "submissions" ? "property_submissions" : kind)
      .select("record")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || [])
      .map((v) => v.record)
      .filter((v) => kind !== "enquiries" || v.type !== "Site Visit") as Lead[];
  }
  return (await localRead())[kind].filter(
    (v) => kind !== "enquiries" || v.type !== "Site Visit",
  );
}
export async function addRecord(
  kind: "enquiries" | "submissions" | "site_visits",
  record: Lead | Submission,
) {
  if (configured()) {
    const { error } = await serviceClient()
      .from(kind === "submissions" ? "property_submissions" : kind)
      .insert({
        id: record.id,
        record,
        status: record.status,
        created_at: record.createdAt,
      });
    if (error) throw error;
    return;
  }
  await localMutate((db) => {
    if (kind === "submissions") db.submissions.push(record as Submission);
    else db[kind].push(record);
  });
}
export async function saveProperty(record: Property) {
  await requireAdmin();
  if (configured()) {
    const { error } = await serviceClient().from("properties").upsert({
      id: record.id,
      slug: record.slug,
      status: record.status,
      sort_order: record.order,
      record,
    });
    if (error) throw error;
    const {
      data: { user },
    } = await (await authClient()).auth.getUser();
    if (user)
      await serviceClient()
        .from("properties")
        .update({ created_by: user.id })
        .eq("id", record.id)
        .is("created_by", null);
    return;
  }
  await localMutate((db) => {
    if (db.properties.some((p) => p.slug === record.slug && p.id !== record.id))
      throw new Error("This slug is already used");
    const i = db.properties.findIndex((p) => p.id === record.id);
    if (i < 0) db.properties.push(record);
    else db.properties[i] = record;
  });
}
export async function updateLead(
  kind: "enquiries" | "submissions" | "site_visits",
  id: string,
  change: Partial<Lead>,
) {
  const records = await privateRecords(kind);
  const record = records.find((v) => v.id === id);
  if (!record) throw new Error("Record not found");
  const updated = {
    ...record,
    ...change,
    id,
    updatedAt: new Date().toISOString(),
  };
  if (configured()) {
    const { error } = await serviceClient()
      .from(kind === "submissions" ? "property_submissions" : kind)
      .update({ record: updated, status: updated.status })
      .eq("id", id);
    if (error) throw error;
    if (typeof change.notes === "string") {
      const { error: noteError } = await serviceClient()
        .from("admin_notes")
        .upsert(
          {
            record_kind: kind,
            record_id: id,
            note: change.notes,
            updated_at: updated.updatedAt,
          },
          { onConflict: "record_kind,record_id" },
        );
      if (noteError) throw noteError;
    }
  } else
    await localMutate((db) => {
      const list = db[kind];
      const i = list.findIndex((v) => v.id === id);
      if (kind === "submissions")
        db.submissions[i] = { ...db.submissions[i], ...updated };
      else db[kind][i] = updated;
    });
  return updated;
}
export async function settings(): Promise<Settings> {
  if (configured()) {
    const { data, error } = await serviceClient()
      .from("settings")
      .select("record")
      .eq("id", "business")
      .maybeSingle();
    if (error) throw error;
    return { ...initial.settings, ...data?.record };
  }
  return (await localRead()).settings;
}
export async function saveSettings(record: Settings) {
  await requireAdmin();
  if (configured()) {
    const { error } = await serviceClient()
      .from("settings")
      .upsert({ id: "business", record });
    if (error) throw error;
  } else
    await localMutate((db) => {
      db.settings = record;
    });
}

export async function deleteProperty(id: string) {
  await requireAdmin();
  if (configured()) {
    const { error } = await serviceClient()
      .from("properties")
      .delete()
      .eq("id", id);
    if (error) throw error;
  } else
    await localMutate((db) => {
      db.properties = db.properties.filter((p) => p.id !== id);
    });
}
