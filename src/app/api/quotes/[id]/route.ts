import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

const VALID_STATUSES = new Set(["new", "contacted", "quoted", "archived"]);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isAuthenticatedAdmin();
  if (!isAdmin) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ ok: false, error: "invalid_id" }, { status: 400 });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ ok: false, error: "db_not_configured" }, { status: 503 });
  }

  const body = await req.json().catch(() => ({}));
  const updates: Record<string, unknown> = {};

  if (typeof body?.status === "string" && VALID_STATUSES.has(body.status)) {
    updates.status = body.status;
  }
  if (typeof body?.notes === "string") {
    updates.notes = body.notes.slice(0, 1000);
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ ok: false, error: "nothing_to_update" }, { status: 400 });
  }

  await db.collection("quotes").updateOne({ _id: new ObjectId(id) }, { $set: updates });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isAuthenticatedAdmin();
  if (!isAdmin) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ ok: false, error: "invalid_id" }, { status: 400 });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ ok: false, error: "db_not_configured" }, { status: 503 });
  }

  await db.collection("quotes").deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ ok: true });
}
