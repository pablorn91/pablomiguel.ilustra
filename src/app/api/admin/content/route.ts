import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import {
  CONTENT_COLLECTION,
  ContentItem,
  ensureContentSeeded,
  isBlobConfigured,
  sanitizeContentInput,
} from "@/lib/content";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  return isAuthenticatedAdmin();
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const { items, seeded, mongoAvailable } = await ensureContentSeeded();
  return NextResponse.json({
    ok: true,
    items,
    seeded,
    mongoAvailable,
    blobConfigured: isBlobConfigured(),
  });
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }
  const db = await getDb().catch(() => null);
  if (!db) {
    return NextResponse.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
  await ensureContentSeeded();
  const titleEn = String(body.titleEn || body.titleEs || "Untitled").trim();
  const slug =
    titleEn
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "piece";
  const id = `${slug}-${Date.now().toString(36)}`;
  const count = await db.collection(CONTENT_COLLECTION).countDocuments();
  const item = sanitizeContentInput({ ...body, id, order: count });
  if (!item) {
    return NextResponse.json({ ok: false, error: "invalid_item" }, { status: 400 });
  }
  await db.collection(CONTENT_COLLECTION).insertOne({
    ...item,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return NextResponse.json({ ok: true, item });
}

export async function PATCH(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as
    | { item?: Record<string, unknown>; reorder?: { id: string; field: string; value: number }[] }
    | null;
  if (!body) {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }
  const db = await getDb().catch(() => null);
  if (!db) {
    return NextResponse.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
  await ensureContentSeeded();
  const collection = db.collection(CONTENT_COLLECTION);

  if (Array.isArray(body.reorder)) {
    const fields = new Set(["order", "heroOrder", "processOrder"]);
    for (const entry of body.reorder.slice(0, 200)) {
      if (!entry?.id || !fields.has(entry.field)) continue;
      const value = Number(entry.value);
      if (!Number.isFinite(value)) continue;
      await collection.updateOne(
        { id: String(entry.id) },
        { $set: { [entry.field]: value, updatedAt: new Date() } }
      );
    }
    return NextResponse.json({ ok: true });
  }

  const raw = body.item;
  const id = typeof raw?.id === "string" ? raw.id : "";
  if (!raw || !id) {
    return NextResponse.json({ ok: false, error: "invalid_item" }, { status: 400 });
  }
  const existing = (await collection.findOne({ id })) as unknown as ContentItem | null;
  if (!existing) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  const item = sanitizeContentInput(raw, existing);
  if (!item || item.id !== id) {
    return NextResponse.json({ ok: false, error: "invalid_item" }, { status: 400 });
  }
  await collection.updateOne(
    { id },
    { $set: { ...item, updatedAt: new Date() } }
  );
  return NextResponse.json({ ok: true, item });
}
