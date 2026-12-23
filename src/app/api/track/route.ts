import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import {
  ANALYTICS_OPTOUT_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/auth";

function classifyReferrer(raw: string | undefined): string {
  if (!raw) return "direct";
  const lower = raw.toLowerCase();
  if (lower.includes("instagram.com") || lower.includes("l.instagram.com")) return "instagram";
  if (lower.includes("tiktok.com")) return "tiktok";
  if (lower.includes("google.")) return "google";
  if (lower.includes("bing.") || lower.includes("duckduckgo.")) return "search";
  if (lower.includes("localhost") || lower.includes("127.0.0.1")) return "direct";
  return "other";
}

function classifyDevice(ua: string): "mobile" | "desktop" {
  return /android|iphone|ipad|ipod|mobile/i.test(ua) ? "mobile" : "desktop";
}

function isBot(ua: string): boolean {
  return /bot|crawler|spider|slurp|bingpreview|facebookexternalhit/i.test(ua);
}

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (isBot(ua)) {
      return NextResponse.json({ ok: true, tracked: false });
    }

    const analyticsOptOut =
      req.cookies.get(ANALYTICS_OPTOUT_COOKIE_NAME)?.value === "1" ||
      verifySessionToken(req.cookies.get("pm_admin_session")?.value);
    if (analyticsOptOut) {
      return NextResponse.json({ ok: true, tracked: false });
    }

    const body = await req.json().catch(() => ({}));
    const allowed = ["page_view", "artwork_view", "route_click", "calculator_start", "quote_submit", "subscribe"];
    const eventType = allowed.includes(body?.eventType) ? body.eventType : "page_view";
    const path = typeof body?.path === "string" ? body.path.slice(0, 120) : "/";
    const lang = body?.lang === "en" ? "en" : "es";
    const artworkId =
      typeof body?.artworkId === "string" ? body.artworkId.slice(0, 120) : undefined;
    const label = typeof body?.label === "string" ? body.label.slice(0, 120) : undefined;
    const referrer = classifyReferrer(
      typeof body?.referrer === "string" ? body.referrer : undefined
    );

    if (path.startsWith("/dashboard")) {
      return NextResponse.json({ ok: true, tracked: false });
    }

    const db = await getDb();
    if (!db) {
      return NextResponse.json({ ok: true, tracked: false });
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "local";
    const dayKey = new Date().toISOString().slice(0, 10);
    const salt = process.env.ADMIN_SESSION_SECRET || "pm-ilustra-salt";
    const visitorHash = crypto
      .createHash("sha256")
      .update(`${ip}|${ua}|${dayKey}|${salt}`)
      .digest("hex")
      .slice(0, 24);

    await db.collection("page_views").insertOne({
      eventType,
      path,
      lang,
      artworkId: artworkId || null,
      label: label || null,
      referrer,
      device: classifyDevice(ua),
      visitorHash,
      dayKey,
      createdAt: new Date(),
    });

    return NextResponse.json({ ok: true, tracked: true });
  } catch {
    return NextResponse.json({ ok: true, tracked: false });
  }
}
