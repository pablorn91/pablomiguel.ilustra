// Shared analytics opt-out marker for this browser.
//
// The same cookie is set when Pablo signs in to the dashboard and when the
// homepage is visited with ?aurora-check=1 (Aurora's own checks). It only
// excludes the browser from analytics: it grants no access to anything, so
// the value is a plain "1" and the cookie is readable from client code,
// which lets the browser skip sending tracking events at all. The server
// still enforces the exclusion in /api/track as a second barrier.
export const ANALYTICS_OPTOUT_COOKIE_NAME = "pm_analytics_optout";
export const ANALYTICS_OPTOUT_LOCAL_STORAGE_KEY = "pm_analytics_optout";
export const ANALYTICS_OPTOUT_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // 365 days

export function getAnalyticsOptOutCookieConfig(isHttps: boolean) {
  return {
    name: ANALYTICS_OPTOUT_COOKIE_NAME,
    value: "1",
    httpOnly: false,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/",
    maxAge: ANALYTICS_OPTOUT_MAX_AGE_SECONDS,
  };
}
