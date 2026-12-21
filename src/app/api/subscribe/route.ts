import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase().slice(0, 160) : "";
    const source = typeof body?.source === "string" ? body.source.slice(0, 80) : "picture-book-availability";
    const lang = body?.lang === "es" ? "es" : "en";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400 });
    }
    const db = await getDb();
    if (!db) return NextResponse.json({ ok: false, error: "Database unavailable" }, { status: 503 });
    await db.collection("subscribers").updateOne(
      { email, source },
      { $setOnInsert: { email, source, lang, status: "subscribed", createdAt: new Date() } },
      { upsert: true }
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not subscribe" }, { status: 500 });
  }
}
