"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

/**
 * A real street map (OpenStreetMap) of Makkah or Madinah with a red circle where most of the
 * zones open to non-Saudi Muslims cluster. Leaflet only runs in the browser.
 */
export function HolyCityMap({ center, radius, zoom, label }: { center: [number, number]; radius: number; zoom: number; label: string }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let gone = false;
    import("leaflet").then((L) => {
      if (gone || !el.current) return;
      map = L.map(el.current, { center, zoom, scrollWheelZoom: false, attributionControl: true });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      L.circle(center, { radius, color: "#DC2626", weight: 2, fillColor: "#DC2626", fillOpacity: 0.22 }).addTo(map).bindTooltip(label);
      L.circleMarker(center, { radius: 6, color: "#fff", weight: 2, fillColor: "#0B3566", fillOpacity: 1 }).addTo(map);
    });
    return () => { gone = true; map?.remove(); };
  }, [center, radius, zoom, label]);
  return <div ref={el} className="holy-map" role="img" aria-label={label} />;
}
