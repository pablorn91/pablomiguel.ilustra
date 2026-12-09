import { NextRequest, NextResponse } from "next/server";
import {
  calculateBookEstimate,
  ComplexityType,
  Currency,
  ExtraKey,
  ProjectType,
  TimelineType,
} from "@/data/pricing";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

const PROJECT_TYPES = new Set<ProjectType>([
  "picture_book",
  "short_story",
  "cover_only",
  "character_sheet",
]);
const COMPLEXITIES = new Set<ComplexityType>(["spot", "full_page", "spread"]);
const TIMELINES = new Set<TimelineType>(["standard", "rush"]);
const EXTRAS = new Set<ExtraKey>([
  "character_design",
  "wrap_cover",
  "book_layout",
  "commercial_rights",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 100) : "";
    const email = typeof body?.email === "string" ? body.email.trim().slice(0, 150) : "";
    const clientType =
      body?.clientType === "publisher" || body?.clientType === "personal"
        ? body.clientType
        : "author";
    const ageGroup = typeof body?.ageGroup === "string" ? body.ageGroup.slice(0, 20) : "3-6";
    const bookTitle =
      typeof body?.bookTitle === "string" ? body.bookTitle.trim().slice(0, 140) : "";
    const message = typeof body?.message === "string" ? body.message.trim().slice(0, 2000) : "";
    const lang = body?.lang === "en" ? "en" : "es";
    const currency: Currency = body?.currency === "EUR" ? "EUR" : "USD";

    if (!name || !email || !email.includes("@") || !message) {
      return NextResponse.json(
        { ok: false, error: "invalid_fields" },
        { status: 400 }
      );
    }

    const rawConfig = body?.config || {};
    const projectType: ProjectType = PROJECT_TYPES.has(rawConfig.projectType)
      ? rawConfig.projectType
      : "picture_book";
    const complexity: ComplexityType = COMPLEXITIES.has(rawConfig.complexity)
      ? rawConfig.complexity
      : "spread";
    const timeline: TimelineType = TIMELINES.has(rawConfig.timeline)
      ? rawConfig.timeline
      : "standard";
    const illustrationsCount = Number.isFinite(Number(rawConfig.illustrationsCount))
      ? Math.max(1, Math.min(40, Math.round(Number(rawConfig.illustrationsCount))))
      : 12;
    const extras: ExtraKey[] = Array.isArray(rawConfig.extras)
      ? rawConfig.extras.filter((item: ExtraKey) => EXTRAS.has(item))
      : [];

    const config = {
      projectType,
      illustrationsCount,
      complexity,
      extras,
      timeline,
    };

    const estimate = calculateBookEstimate(config, currency);

    const db = await getDb();
    if (!db) {
      return NextResponse.json(
        { ok: false, error: "db_not_configured" },
        { status: 503 }
      );
    }

    const doc = {
      name,
      email,
      clientType,
      ageGroup,
      bookTitle,
      message,
      lang,
      currency,
      config,
      estimateMin: estimate.min,
      estimateMax: estimate.max,
      estimatedWeeks: estimate.estimatedWeeks,
      status: "new" as const,
      notes: "",
      createdAt: new Date(),
    };

    const result = await db.collection("quotes").insertOne(doc);

    return NextResponse.json({
      ok: true,
      id: result.insertedId.toString(),
      estimate,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}

export async function GET() {
  const isAdmin = await isAuthenticatedAdmin();
  if (!isAdmin) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ ok: true, quotes: [] });
  }

  const quotes = await db
    .collection("quotes")
    .find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  return NextResponse.json({
    ok: true,
    quotes: quotes.map((q) => ({
      ...q,
      _id: q._id.toString(),
    })),
  });
}
