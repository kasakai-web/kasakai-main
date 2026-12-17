"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import "leaflet/dist/leaflet.css";

export type MapPin = { name: string; href: string; lat: number; lng: number };

// shortcut: OpenStreetMap's free tile server (no key, light use only). Move to a keyed
// provider (CARTO / MapTiler free tier) if home page traffic grows a lot.
const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const PIN_SVG =
  '<svg width="30" height="42" viewBox="0 0 24 34" style="filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))">' +
  '<path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 22 12 22s12-13 12-22C24 5.4 18.6 0 12 0z" fill="#e53528"/>' +
  '<circle cx="12" cy="12" r="4.5" fill="#8f1b12"/></svg>';

/**
 * Street map with one red pin per locality; a pin opens that locality page.
 * Leaflet and the map tiles load only when the map scrolls near the screen,
 * so the page's first load does not pay for them.
 */
export function CityMap({ pins, label }: { pins: MapPin[]; label: string }) {
  const el = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const node = el.current;
    if (!node || !pins.length) return;
    let map: import("leaflet").Map | undefined;
    let cancelled = false;

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const L = (await import("leaflet")).default;
        if (cancelled) return;
        // No wheel zoom / one-finger drag, so scrolling the page past the map still scrolls the page.
        map = L.map(node, { scrollWheelZoom: false, dragging: !L.Browser.mobile, zoomSnap: 0.25 });
        L.tileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 18 }).addTo(map);
        const icon = L.divIcon({ html: PIN_SVG, className: "", iconSize: [30, 42], iconAnchor: [15, 42], tooltipAnchor: [0, -38] });
        for (const p of pins) {
          L.marker([p.lat, p.lng], { icon, title: p.name, alt: p.name })
            .bindTooltip(p.name, { direction: "top" })
            .on("click", () => router.push(p.href))
            .addTo(map);
        }
        // Extra room on top: a pin is drawn upward from its point.
        map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng])), { paddingTopLeft: [28, 56], paddingBottomRight: [28, 16], maxZoom: 14 });
      },
      { rootMargin: "300px" },
    );
    io.observe(node);
    return () => {
      cancelled = true;
      io.disconnect();
      map?.remove();
    };
  }, [pins, router]);

  if (!pins.length) return null;
  // `isolate` keeps Leaflet's z-indexed panes under the sticky navbar.
  return (
    <div
      ref={el}
      role="region"
      aria-label={`Map of football localities in ${label}`}
      className="isolate h-64 sm:h-80 w-full overflow-hidden rounded-xl border border-white/10 bg-[#f2efe9]"
    />
  );
}
