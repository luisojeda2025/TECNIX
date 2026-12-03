"use client";

import type { AnalyticsEventType } from "@/lib/types";

function getSessionId(): string {
  try {
    let sid = sessionStorage.getItem("tecnix_sid");
    if (!sid) {
      sid = Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem("tecnix_sid", sid);
    }
    return sid;
  } catch {
    return "anon";
  }
}

export function isStandalonePwa(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function trackEvent(payload: {
  type: AnalyticsEventType;
  productId?: string;
  path?: string;
  query?: string;
  resultsCount?: number;
  orderId?: string;
  value?: number;
}) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({
    ...payload,
    isPwa: isStandalonePwa(),
    sessionId: getSessionId(),
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/track", blob);
      return;
    }
  } catch {
    // fallback to fetch
  }

  fetch("/api/analytics/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}
