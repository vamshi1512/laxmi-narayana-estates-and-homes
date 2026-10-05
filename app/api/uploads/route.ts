import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { guard } from "@/lib/security";
import { configured, serviceClient } from "@/lib/supabase";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
export async function POST(req: NextRequest) {
  const rejected = await guard(req, 25);
  if (rejected) return rejected;
  try {
    if (Number(req.headers.get("content-length") || 0) > 6 * 1024 * 1024)
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    const data = await req.formData(),
      file = data.get("file"),
      kind = data.get("kind");
    const admin = await isAdmin();
    if (!["image", "plan", "brochure", "submission"].includes(String(kind)))
      return NextResponse.json(
        { error: "Invalid upload purpose" },
        { status: 400 },
      );
    if (kind !== "submission" && !admin)
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    if (!(file instanceof File) || file.size > 4 * 1024 * 1024 || !file.size)
      return NextResponse.json(
        { error: "Choose a file up to 4 MB" },
        { status: 400 },
      );
    let bytes = Buffer.from(await file.arrayBuffer());
    let ext = "";
    if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) ext = "jpg";
    else if (
      bytes
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    )
      ext = "png";
    else if (
      bytes.subarray(0, 4).toString() === "RIFF" &&
      bytes.subarray(8, 12).toString() === "WEBP"
    )
      ext = "webp";
    else if (
      admin &&
      kind === "brochure" &&
      bytes.subarray(0, 5).toString() === "%PDF-"
    )
      ext = "pdf";
    if (!ext)
      return NextResponse.json(
        {
          error:
            "Use JPEG, PNG or WebP photos, or a PDF brochure for admin uploads.",
        },
        { status: 400 },
      );
    if (kind === "brochure" && ext !== "pdf")
      return NextResponse.json(
        { error: "A brochure must be a PDF" },
        { status: 400 },
      );
    if (
      ext === "pdf" &&
      (!/^%PDF-[12]\.\d/.test(bytes.subarray(0, 9).toString()) ||
        !bytes.subarray(-2048).toString().includes("%%EOF"))
    )
      return NextResponse.json(
        { error: "This PDF is incomplete or invalid" },
        { status: 400 },
      );
    if (ext !== "pdf") {
      try {
        bytes = await sharp(bytes, { limitInputPixels: 40_000_000 })
          .rotate()
          .resize({
            width: 2400,
            height: 2400,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 85 })
          .toBuffer();
        ext = "webp";
      } catch {
        return NextResponse.json(
          {
            error:
              "This image cannot be read. Use a valid photograph under 40 megapixels.",
          },
          { status: 400 },
        );
      }
    }
    const id = crypto.randomUUID() + "." + ext;
    const bucket =
      kind === "submission"
        ? "submission-photos"
        : ext === "pdf"
          ? "property-brochures"
          : "property-images";
    const meta = {
      bucket,
      private: kind === "submission",
      mime:
        ext === "jpg"
          ? "image/jpeg"
          : ext === "pdf"
            ? "application/pdf"
            : "image/" + ext,
    };
    if (configured()) {
      const client = serviceClient();
      const { error } = await client.storage
        .from(bucket)
        .upload(id, bytes, { contentType: meta.mime });
      if (error) throw error;
      const { error: m } = await client.from("files").insert({ id, ...meta });
      if (m) throw m;
    } else {
      if (process.env.VERCEL)
        throw new Error("Configure Supabase uploads first");
      const dir = path.join(process.cwd(), ".local-data", "files");
      await mkdir(dir, { recursive: true, mode: 0o700 });
      await writeFile(path.join(dir, id), bytes, { mode: 0o600 });
      await writeFile(path.join(dir, id + ".json"), JSON.stringify(meta), {
        mode: 0o600,
      });
    }
    return NextResponse.json({ url: "/api/files/" + id });
  } catch {
    return NextResponse.json(
      {
        error:
          "Upload failed. Please try again or share photographs directly with Rajeev.",
      },
      { status: 503 },
    );
  }
}
