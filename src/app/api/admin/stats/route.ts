import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { getDb, isMongoConfigured } from "@/lib/mongodb";

function buildLast14Days(): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(now.getUTCDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export async function GET() {
  const isAdmin = await isAuthenticatedAdmin();
  if (!isAdmin) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({
      ok: true,
      mongoConfigured: false,
      overview: {
        totalViews: 0,
        views7d: 0,
        views30d: 0,
        uniqueVisitors30d: 0,
        quotesTotal: 0,
        newQuotesCount: 0,
        conversionRate: 0,
      },
      dailyViews: buildLast14Days().map((date) => ({ date, views: 0, visitors: 0 })),
      topArtworks: [],
      referrers: [],
      devices: [],
      languages: [],
      quotes: [],
      storage: { usedBytes: 0, limitBytes: 512 * 1024 * 1024 },
    });
  }

  try {
    const db = await getDb();
    if (!db) {
      return NextResponse.json({ ok: false, error: "db_unavailable" }, { status: 503 });
    }

    const now = new Date();
    const d7 = new Date(now);
    d7.setUTCDate(now.getUTCDate() - 7);
    const d14 = new Date(now);
    d14.setUTCDate(now.getUTCDate() - 13);
    d14.setUTCHours(0, 0, 0, 0);
    const d30 = new Date(now);
    d30.setUTCDate(now.getUTCDate() - 30);

    const viewsCol = db.collection("page_views");
    const quotesCol = db.collection("quotes");

    const [
      totalViews,
      views7d,
      views30d,
      uniqueVisitorsArr,
      dailyAgg,
      topArtworksAgg,
      referrersAgg,
      devicesAgg,
      languagesAgg,
      quotesTotal,
      newQuotesCount,
      quotes,
    ] = await Promise.all([
      viewsCol.countDocuments({ eventType: "page_view" }),
      viewsCol.countDocuments({ eventType: "page_view", createdAt: { $gte: d7 } }),
      viewsCol.countDocuments({ eventType: "page_view", createdAt: { $gte: d30 } }),
      viewsCol
        .aggregate([
          { $match: { eventType: "page_view", createdAt: { $gte: d30 } } },
          { $group: { _id: "$visitorHash" } },
          { $count: "count" },
        ])
        .toArray(),
      viewsCol
        .aggregate([
          { $match: { eventType: "page_view", createdAt: { $gte: d14 } } },
          {
            $group: {
              _id: "$dayKey",
              views: { $sum: 1 },
              visitorsSet: { $addToSet: "$visitorHash" },
            },
          },
          {
            $project: {
              _id: 0,
              date: "$_id",
              views: 1,
              visitors: { $size: "$visitorsSet" },
            },
          },
        ])
        .toArray(),
      viewsCol
        .aggregate([
          { $match: { eventType: "artwork_view", artworkId: { $ne: null } } },
          { $group: { _id: "$artworkId", views: { $sum: 1 } } },
          { $sort: { views: -1 } },
          { $limit: 6 },
          { $project: { _id: 0, artworkId: "$_id", views: 1 } },
        ])
        .toArray(),
      viewsCol
        .aggregate([
          { $match: { eventType: "page_view" } },
          { $group: { _id: "$referrer", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $project: { _id: 0, source: "$_id", count: 1 } },
        ])
        .toArray(),
      viewsCol
        .aggregate([
          { $match: { eventType: "page_view" } },
          { $group: { _id: "$device", count: { $sum: 1 } } },
          { $project: { _id: 0, device: "$_id", count: 1 } },
        ])
        .toArray(),
      viewsCol
        .aggregate([
          { $match: { eventType: "page_view" } },
          { $group: { _id: "$lang", count: { $sum: 1 } } },
          { $project: { _id: 0, lang: "$_id", count: 1 } },
        ])
        .toArray(),
      quotesCol.countDocuments({}),
      quotesCol.countDocuments({ status: "new" }),
      quotesCol.find({}).sort({ createdAt: -1 }).limit(100).toArray(),
    ]);

    let usedBytes = 0;
    try {
      const stats = await db.stats();
      usedBytes = Number(stats.dataSize || 0) + Number(stats.indexSize || 0);
    } catch {
      usedBytes = (totalViews * 260) + (quotesTotal * 800);
    }

    const dailyMap = new Map(
      dailyAgg.map((d) => [d.date as string, { views: d.views as number, visitors: d.visitors as number }])
    );
    const dailyViews = buildLast14Days().map((date) => ({
      date,
      views: dailyMap.get(date)?.views || 0,
      visitors: dailyMap.get(date)?.visitors || 0,
    }));

    const uniqueVisitors30d = Number(uniqueVisitorsArr[0]?.count || 0);
    const conversionRate =
      totalViews > 0 ? Number(((quotesTotal / totalViews) * 100).toFixed(1)) : 0;

    return NextResponse.json({
      ok: true,
      mongoConfigured: true,
      overview: {
        totalViews,
        views7d,
        views30d,
        uniqueVisitors30d,
        quotesTotal,
        newQuotesCount,
        conversionRate,
      },
      dailyViews,
      topArtworks: topArtworksAgg,
      referrers: referrersAgg,
      devices: devicesAgg,
      languages: languagesAgg,
      quotes: quotes.map((q) => ({
        ...q,
        _id: q._id.toString(),
      })),
      storage: {
        usedBytes,
        limitBytes: 512 * 1024 * 1024,
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "db_connection_failed" }, { status: 500 });
  }
}
