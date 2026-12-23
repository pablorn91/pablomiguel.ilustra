import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getAnalyticsOptOutCookieConfig,
  getClearSessionCookieConfig,
  getSessionCookieConfig,
  isAdminConfigured,
  verifyPassword,
} from "@/lib/auth";

function isHttpsRequest(req: NextRequest): boolean {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return req.nextUrl.protocol === "https:";
}

export async function POST(req: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { ok: false, error: "admin_not_configured" },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const password = typeof body?.password === "string" ? body.password : "";

  if (!verifyPassword(password)) {
    return NextResponse.json({ ok: false, error: "invalid_password" }, { status: 401 });
  }

  const token = createSessionToken();
  if (!token) {
    return NextResponse.json({ ok: false, error: "session_error" }, { status: 500 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(getSessionCookieConfig(token, isHttpsRequest(req)));
  res.cookies.set(getAnalyticsOptOutCookieConfig(isHttpsRequest(req)));
  return res;
}

export async function DELETE(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(getClearSessionCookieConfig(isHttpsRequest(req)));
  return res;
}
