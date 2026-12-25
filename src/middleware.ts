import { NextRequest, NextResponse } from "next/server";
import { getAnalyticsOptOutCookieConfig } from "@/lib/analytics-optout";

// Visiting the homepage with ?aurora-check=1 marks this browser as excluded
// from analytics for 365 days, reusing the same opt-out cookie the
// dashboard sign-in sets. The parameter is removed with a redirect before
// the page renders, so the activation visit itself is never counted and
// the canonical URL stays clean. Normal visits are untouched.
export function middleware(req: NextRequest) {
  if (req.method !== "GET" || req.nextUrl.searchParams.get("aurora-check") !== "1") {
    return NextResponse.next();
  }

  const url = req.nextUrl.clone();
  url.searchParams.delete("aurora-check");

  const proto = req.headers.get("x-forwarded-proto");
  const isHttps = proto
    ? proto.split(",")[0].trim() === "https"
    : req.nextUrl.protocol === "https:";

  const res = NextResponse.redirect(url);
  res.cookies.set(getAnalyticsOptOutCookieConfig(isHttps));
  return res;
}

export const config = {
  matcher: "/",
};
