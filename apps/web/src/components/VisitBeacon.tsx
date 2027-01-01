"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Tells the server about each page view (see /api/visit). */
export function VisitBeacon() {
  const pathname = usePathname();
  useEffect(() => {
    // The first page seen in this tab is a new visit.
    let entry = false;
    try { entry = !sessionStorage.getItem("hq_visit"); sessionStorage.setItem("hq_visit", "1"); } catch {}
    fetch("/api/visit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: pathname, entry }), keepalive: true }).catch(() => {});
  }, [pathname]);
  return null;
}
