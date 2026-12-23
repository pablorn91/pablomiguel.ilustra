import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { isBlobConfigured } from "@/lib/content";

export const dynamic = "force-dynamic";

const MAX_BYTES = 900_000;

function detectImage(bytes: Buffer): { mime: string; ext: string } | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  if (
    bytes.length > 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
  ) {
    return { mime: "image/png", ext: "png" };
  }
  if (
    bytes.length > 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
}

export async function POST(request: NextRequest) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as
    | { dataUrl?: string; name?: string }
    | null;
  const dataUrl = body?.dataUrl || "";
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    return NextResponse.json({ ok: false, error: "invalid_image" }, { status: 400 });
  }
  const bytes = Buffer.from(match[2], "base64");
  if (!bytes.length || bytes.length > MAX_BYTES) {
    return NextResponse.json({ ok: false, error: "image_too_large" }, { status: 400 });
  }
  const detected = detectImage(bytes);
  if (!detected) {
    return NextResponse.json({ ok: false, error: "invalid_image" }, { status: 400 });
  }

  if (!isBlobConfigured()) {
    // Explicit fallback: the compressed image travels with the item until
    // Pablo connects a public Blob store to this project and redeploys.
    return NextResponse.json({
      ok: true,
      url: dataUrl,
      storedExternally: false,
      blobConfigured: false,
    });
  }

  const safeName =
    String(body?.name || "illustration")
      .toLowerCase()
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "illustration";
  const pathname = `ilustra/${safeName}-${Date.now().toString(36)}.${detected.ext}`;
  const res = await fetch(
    `https://blob.vercel-storage.com/?pathname=${encodeURIComponent(pathname)}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN!.trim()}`,
        "x-api-version": "10",
        "x-vercel-blob-access": "public",
        "x-content-type": detected.mime,
        "x-add-random-suffix": "1",
      },
      body: new Uint8Array(bytes),
    }
  ).catch(() => null);
  if (!res || !res.ok) {
    return NextResponse.json({ ok: false, error: "blob_upload_failed" }, { status: 502 });
  }
  const data = (await res.json().catch(() => null)) as { url?: string } | null;
  if (!data?.url || !data.url.startsWith("https://")) {
    return NextResponse.json({ ok: false, error: "blob_upload_failed" }, { status: 502 });
  }
  return NextResponse.json({
    ok: true,
    url: data.url,
    storedExternally: true,
    blobConfigured: true,
  });
}
