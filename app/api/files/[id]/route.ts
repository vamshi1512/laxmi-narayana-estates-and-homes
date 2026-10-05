import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { configured, serviceClient } from "@/lib/supabase";
import { properties } from "@/lib/store";
import { readFile } from "node:fs/promises";
import path from "node:path";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[a-f0-9-]+\.(jpg|png|webp|pdf)$/.test(id))
    return new NextResponse(null, { status: 404 });
  try {
    let meta: { private: boolean; mime: string; bucket?: string };
    let bytes: Uint8Array;
    const admin = await isAdmin();
    if (configured()) {
      const c = serviceClient();
      const { data, error } = await c
        .from("files")
        .select("private,mime,bucket")
        .eq("id", id)
        .single();
      if (error) throw error;
      meta = data;
    } else
      meta = JSON.parse(
        await readFile(
          path.join(process.cwd(), ".local-data/files", id + ".json"),
          "utf8",
        ),
      );
    if (!admin) {
      const url = "/api/files/" + id;
      const publicUse =
        !meta.private &&
        (await properties()).some((p) =>
          [...p.images, ...p.floorPlans, p.brochureUrl].includes(url),
        );
      if (!publicUse) return new NextResponse(null, { status: 404 });
    }
    if (configured()) {
      const { data, error } = await serviceClient()
        .storage.from(meta.bucket || "property-files")
        .download(id);
      if (error || !data) throw error;
      bytes = new Uint8Array(await data.arrayBuffer());
    } else
      bytes = new Uint8Array(
        await readFile(path.join(process.cwd(), ".local-data/files", id)),
      );
    return new NextResponse(new Blob([new Uint8Array(bytes)]), {
      headers: {
        "Content-Type": meta.mime,
        "Cache-Control": admin ? "private, no-store" : "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}

export async function DELETE(
  req: import("next/server").NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin()))
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  const { guard } = await import("@/lib/security");
  const rejected = await guard(req, 100);
  if (rejected) return rejected;
  const { id } = await params;
  if (!/^[a-f0-9-]+\.(jpg|png|webp|pdf)$/.test(id))
    return NextResponse.json({ error: "Invalid asset" }, { status: 400 });
  const url = "/api/files/" + id;
  if (
    (await properties(true)).some((p) =>
      [...p.images, ...p.floorPlans, p.brochureUrl].includes(url),
    )
  )
    return NextResponse.json(
      { error: "Detach this asset from all properties before deleting" },
      { status: 409 },
    );
  try {
    if (configured()) {
      const c = serviceClient(),
        { data, error } = await c
          .from("files")
          .select("bucket")
          .eq("id", id)
          .maybeSingle();
      if (error) throw error;
      if (data) {
        const { error: storageError } = await c.storage
          .from(data.bucket || "property-files")
          .remove([id]);
        if (storageError) throw storageError;
        const { error: dbError } = await c.from("files").delete().eq("id", id);
        if (dbError) throw dbError;
      }
    } else {
      const { unlink } = await import("node:fs/promises");
      for (const suffix of ["", ".json"]) {
        try {
          await unlink(
            path.join(process.cwd(), ".local-data/files", id + suffix),
          );
        } catch (e) {
          if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
        }
      }
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Asset could not be removed" },
      { status: 503 },
    );
  }
}
