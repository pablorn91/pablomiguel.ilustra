import { NextRequest, NextResponse } from "next/server";
import {
  getAnalyticsOptOutCookieConfig,
  isAuthenticatedAdmin,
} from "@/lib/auth";

function isHttpsRequest(req: NextRequest): boolean {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return req.nextUrl.protocol === "https:";
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(getAnalyticsOptOutCookieConfig(isHttpsRequest(req)));
  return res;
}
