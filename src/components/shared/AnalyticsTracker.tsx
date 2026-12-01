"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function AnalyticsTracker({
  eventType = "page_view",
  entitySlug,
}: {
  eventType?:
    | "page_view"
    | "project_view"
    | "service_view"
    | "achievement_view"
    | "pricing_view"
    | "builder_start";
  entitySlug?: string;
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    let sessionId = "";
    try {
      sessionId = sessionStorage.getItem("ct_sid") || "";
      if (!sessionId) {
        sessionId = Math.random().toString(36).slice(2) + Date.now().toString(36);
        sessionStorage.setItem("ct_sid", sessionId);
      }
    } catch {
      sessionId = "anon";
    }

    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType, path: pathname, entitySlug, sessionId }),
    }).catch(() => {});
  }, [pathname, eventType, entitySlug]);

  return null;
}
