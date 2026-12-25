import {
  ANALYTICS_OPTOUT_COOKIE_NAME,
  ANALYTICS_OPTOUT_LOCAL_STORAGE_KEY,
} from "@/lib/analytics-optout";

// True when this browser is marked as excluded from analytics (dashboard
// sign-in or ?aurora-check=1 on the homepage). The cookie is mirrored into
// localStorage so the exclusion survives even if the cookie is cleared
// first; the server independently drops events from marked browsers.
export function isAnalyticsOptedOut(): boolean {
  try {
    if (window.localStorage.getItem(ANALYTICS_OPTOUT_LOCAL_STORAGE_KEY) === "1") {
      return true;
    }
    const cookie = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${ANALYTICS_OPTOUT_COOKIE_NAME}=`));
    if (cookie?.slice(ANALYTICS_OPTOUT_COOKIE_NAME.length + 1) === "1") {
      window.localStorage.setItem(ANALYTICS_OPTOUT_LOCAL_STORAGE_KEY, "1");
      return true;
    }
  } catch {
    // Storage unavailable (private mode, blocked cookies): fall through and
    // let the server decide from the cookie it receives.
  }
  return false;
}

export function trackAnalyticsEvent(payload: Record<string, unknown>): void {
  if (isAnalyticsOptedOut()) return;
  void fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {});
}
