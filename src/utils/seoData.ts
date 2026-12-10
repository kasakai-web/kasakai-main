// Data for the public SEO pages: /football/<city>, /football/<city>/<locality>
// and /venue/<slug> (SEO_Locality_Venue_Pages_PRD.md). Read from the backend's
// public /seo/* endpoints.
//
// Every fetch is cached for 10 minutes, so a page costs one backend call per
// 10 minutes however many people (or crawlers) read it. A slug is checked
// against the cached sitemap BEFORE its page data is fetched, so a made-up URL
// costs no backend call at all (PRD §6a S5).
//
// A failed fetch THROWS rather than returning "not found": a backend blip must
// show an error and be retried, never be cached as a 404 for a real page.

import { buildApiUrl, resolveImageUrl } from "@/utils/api";
import { expiryLine, isEarlyPrice, type PricingInfo } from "@/utils/earlyBird";

export const SITE = "https://www.kasakai.in";
const REVALIDATE_SECONDS = 600;

export type PriceRange = { min: number; max: number } | null;
export type Rating = { average: number; count: number } | null;
type LocalityRef = { slug: string; name: string; city: string } | null;

type SeoGameVenue = { slug: string; name: string; address: string; mapsUrl: string | null; description: string };

export type SeoGame = {
  id: string;
  title: string;
  scheduledAt: string;
  durationMins: number;
  format: string;
  fee: number;
  totalSlots: number;
  spotsLeft: number;
  reportingMins: number;
  venue: SeoGameVenue | null;
  locality: LocalityRef;
  distanceKm?: number;
  isDaily?: boolean; // optional: a cached or older backend response lacks it
  /** Set only while the next seat sells below list (backend earlyPricing); absent on older responses. */
  pricingInfo?: Omit<PricingInfo, "ladder"> | null;
};

export type VenueCardData = {
  slug: string;
  name: string;
  area: string;
  address: string;
  photo: string | null;
  surfaceType: string;
  locality: LocalityRef;
  formats: string[];
  rating: Rating;
  upcomingCount: number;
  distanceKm?: number | null;
};

export type CityPage = {
  city: { slug: string; label: string };
  localities: { slug: string; name: string; venueCount: number; upcomingCount: number }[];
  venues: VenueCardData[];
  games: SeoGame[];
  upcomingCount: number;
  formats: string[];
  priceRange: PriceRange;
};

export type LocalityPage = {
  city: { slug: string; label: string };
  locality: { slug: string; name: string; intro: string; transitNote: string | null };
  venues: VenueCardData[];
  games: SeoGame[];
  nearbyGames: SeoGame[];
  otherLocalities: { slug: string; name: string; upcomingCount: number }[];
  formats: string[];
  priceRange: PriceRange;
};

export type VenuePage = {
  // slug is null for a venue in a city with no /football hub page yet.
  city: { slug: string | null; label: string };
  locality: { slug: string; name: string } | null;
  venue: {
    slug: string;
    name: string;
    address: string;
    area: string;
    photos: string[];
    googleMapsUrl: string | null;
    coordinates: [number, number] | null;
    description: string;
    openingHours: string;
    nearestTransit: string;
    pitchDimensions: string;
    hostNote: string;
    parkingNotes: string;
    surfaceType: string;
    numberOfPitches: number;
    amenities: { floodlights: boolean; changingRooms: boolean; parking: boolean; refreshments: boolean };
    rating: Rating;
    formats: string[];
    priceRange: PriceRange;
  };
  games: SeoGame[];
  pastGames: { count: number; recent: { scheduledAt: string; format: string }[] };
  nearbyGames: SeoGame[];
  nearbyVenues: VenueCardData[];
};

export type SeoSitemap = {
  cities: { slug: string; name?: string; lastModified: string | null }[];
  cityAliases: Record<string, string>;
  localities: { city: string; slug: string; name?: string; centre?: [number, number] | null; lastModified: string | null }[];
  venues: { slug: string; city: string | null; lastModified: string }[];
};

async function getJson<T>(path: string): Promise<T | null> {
  const res = await fetch(buildApiUrl(path), {
    cache: "force-cache",
    next: { revalidate: REVALIDATE_SECONDS, tags: ["seo"] },
    signal: AbortSignal.timeout(15_000),
  });
  if (res.status === 404) return null;
  const body = await res.json();
  if (!res.ok || !body?.success) throw new Error(`SEO fetch failed: ${path} (${res.status})`);
  return body.data as T;
}

export async function getSeoSitemap(): Promise<SeoSitemap> {
  const data = await getJson<SeoSitemap>("/seo/sitemap");
  if (!data) throw new Error("SEO sitemap missing");
  return data;
}

const SLUG_RE = /^[a-z0-9-]{1,80}$/;

export async function getCityPage(city: string): Promise<CityPage | null> {
  if (!SLUG_RE.test(city)) return null;
  const map = await getSeoSitemap();
  if (!map.cities.some((c) => c.slug === city)) return null;
  return getJson<CityPage>(`/seo/city/${city}`);
}

export async function getLocalityPage(city: string, locality: string): Promise<LocalityPage | null> {
  if (!SLUG_RE.test(city) || !SLUG_RE.test(locality)) return null;
  const map = await getSeoSitemap();
  if (!map.localities.some((l) => l.city === city && l.slug === locality)) return null;
  return getJson<LocalityPage>(`/seo/locality/${city}/${locality}`);
}

export async function getVenuePage(slug: string): Promise<VenuePage | null> {
  if (!SLUG_RE.test(slug)) return null;
  const map = await getSeoSitemap();
  if (!map.venues.some((v) => v.slug === slug)) return null;
  return getJson<VenuePage>(`/seo/venue/${slug}`);
}

// ── Display helpers ──────────────────────────────────────────────────────────
// Formatted on the server only and handed to client components as strings, so
// the browser never re-formats them (no hydration mismatch, always IST).

const IST = "Asia/Kolkata";
const dayFmt = new Intl.DateTimeFormat("en-IN", { timeZone: IST, weekday: "short", day: "numeric", month: "short" });
const timeFmt = new Intl.DateTimeFormat("en-IN", { timeZone: IST, hour: "numeric", minute: "2-digit", hour12: true });
const hourFmt = new Intl.DateTimeFormat("en-GB", { timeZone: IST, hour: "2-digit", hourCycle: "h23" });
const yearFmt = new Intl.DateTimeFormat("en-IN", { timeZone: IST, day: "numeric", month: "short", year: "numeric" });

export const dateLabel = (iso: string) => dayFmt.format(new Date(iso));
export const timeLabel = (iso: string) => timeFmt.format(new Date(iso)).toUpperCase();
export const fullDateLabel = (iso: string) => yearFmt.format(new Date(iso));

export type Daypart = "morning" | "afternoon" | "evening" | "night";
export function daypartOf(iso: string): Daypart {
  const h = Number(hourFmt.format(new Date(iso)));
  // Same buckets as the backend's istDate.js IST_DAYPARTS (and the filter's hints).
  if (h < 12) return "morning";
  if (h < 16) return "afternoon";
  if (h < 20) return "evening";
  return "night";
}

export const priceText = (p: PriceRange) => (!p ? null : p.min === p.max ? `₹${p.min}` : `₹${p.min}–₹${p.max}`);
export const imageUrl = (src: string | null | undefined) => (src ? resolveImageUrl(src) : null);

/** A game as the card renders it — every label already formatted. */
export type GameCardData = {
  id: string;
  title: string;
  format: string;
  /** What a player pays now: the early-bird price while one sells, else the base fee. */
  fee: number;
  /** The base fee, set only when `fee` is an early-bird price below it. */
  listFee: number | null;
  /** "Ends after 3 more seats or tonight 8 pm — then ₹250" (utils/earlyBird#expiryLine). */
  earlyNote: string | null;
  /** "tonight, 8:00 PM" — when the early price's tier closes, else kick-off (the latest it can last). */
  earlyUntil: string | null;
  totalSlots: number;
  spotsLeft: number;
  dateLabel: string;
  timeLabel: string;
  daypart: Daypart;
  endTimeLabel: string;
  arriveLabel: string;
  durationMins: number;
  venue: SeoGameVenue | null;
  locality: { href: string; name: string } | null;
  distanceKm?: number;
  dayTag: "Today" | "Tomorrow" | null;
  isDaily: boolean;
  dayKey: string; // IST "YYYY-MM-DD", for the date filter
};

const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone: IST }); // "YYYY-MM-DD" in IST
// shortcut: pages are cached 10 min, so just after midnight a card can say "Today" for a game that is now tomorrow; fine unless it gets reported.
function dayTag(iso: string): GameCardData["dayTag"] {
  const day = isoDay.format(new Date(iso));
  if (day === isoDay.format(new Date())) return "Today";
  if (day === isoDay.format(new Date(Date.now() + 86_400_000))) return "Tomorrow"; // IST has no DST
  return null;
}

/** "tonight, 8:00 PM" / "tomorrow, 8:00 PM" / "Sat, 8:00 PM" (this week) / "12 Dec, 8:00 PM" (IST), or null once past. */
export function untilLabel(iso: string | null | undefined): string | null {
  const at = iso ? new Date(iso) : null;
  if (!at || isNaN(at.getTime()) || at.getTime() <= Date.now()) return null;
  const day = isoDay.format(at);
  const hour = Number(at.toLocaleString("en-GB", { timeZone: IST, hour: "2-digit", hour12: false }));
  const when = day === isoDay.format(new Date()) ? (hour >= 17 ? "tonight" : "today")
    : day === isoDay.format(new Date(Date.now() + 86_400_000)) ? "tomorrow"
    : at.getTime() - Date.now() < 6 * 86_400_000 ? at.toLocaleDateString("en-IN", { timeZone: IST, weekday: "short" })
    : at.toLocaleDateString("en-IN", { timeZone: IST, day: "numeric", month: "short" });
  return `${when}, ${timeLabel(iso!)}`;
}

const shiftedTime = (iso: string, mins: number) => timeFmt.format(new Date(new Date(iso).getTime() + mins * 60_000)).toUpperCase();

/** The early-bird price in rupees while one sells, else null. The card and the JSON-LD offer both use it, so Google sees the price people see. */
function earlyFeeOf(g: SeoGame): number | null {
  const early = g.pricingInfo ? { ...g.pricingInfo, ladder: [] } : null;
  return isEarlyPrice(early) ? Math.round(early.currentPricePaise / 100) : null;
}

export function toCard(g: SeoGame): GameCardData {
  const early = g.pricingInfo ? { ...g.pricingInfo, ladder: [] } : null;
  const earlyFee = earlyFeeOf(g);
  return {
    id: g.id,
    title: g.title,
    format: g.format,
    fee: earlyFee ?? g.fee,
    listFee: earlyFee === null ? null : g.fee,
    earlyNote: earlyFee === null ? null : expiryLine(early),
    // A tier with no close time sells until its seats go or the game starts, so kick-off is its end time.
    earlyUntil: earlyFee === null ? null : untilLabel(early?.closesAt ?? g.scheduledAt),
    totalSlots: g.totalSlots,
    spotsLeft: g.spotsLeft,
    dateLabel: dateLabel(g.scheduledAt),
    timeLabel: timeLabel(g.scheduledAt),
    daypart: daypartOf(g.scheduledAt),
    // Defaults: a cached or older backend response may lack these fields, and NaN here crashes the page.
    endTimeLabel: shiftedTime(g.scheduledAt, g.durationMins || 60),
    arriveLabel: shiftedTime(g.scheduledAt, -(g.reportingMins ?? 30)),
    durationMins: g.durationMins || 60,
    venue: g.venue,
    locality: g.locality ? { href: `/football/${g.locality.city}/${g.locality.slug}`, name: g.locality.name } : null,
    distanceKm: g.distanceKm,
    dayTag: dayTag(g.scheduledAt),
    isDaily: g.isDaily === true,
    dayKey: isoDay.format(new Date(g.scheduledAt)),
  };
}

// ── Structured data (JSON-LD) ────────────────────────────────────────────────

/** JSON for a <script type="application/ld+json">, with "<" escaped so no
 *  stored text can close the script tag (PRD §6a S3). */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export function breadcrumbLd(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE}${it.href}` })),
  };
}

export function gameEventsLd(games: SeoGame[], place: (g: SeoGame) => { name: string; address: string; city: string }) {
  return games.map((g) => {
    const p = place(g);
    const start = new Date(g.scheduledAt);
    return {
      "@context": "https://schema.org",
      "@type": "SportsEvent",
      name: g.title,
      sport: "Football",
      startDate: start.toISOString(),
      endDate: new Date(start.getTime() + (g.durationMins || 60) * 60_000).toISOString(),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: p.name,
        address: { "@type": "PostalAddress", streetAddress: p.address, addressLocality: p.city, addressCountry: "IN" },
      },
      organizer: { "@type": "Organization", name: "Kasa Kai", url: SITE },
      offers: {
        "@type": "Offer",
        price: earlyFeeOf(g) ?? g.fee,
        priceCurrency: "INR",
        availability: g.spotsLeft > 0 ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
        url: g.venue ? `${SITE}/venue/${g.venue.slug}` : SITE,
      },
    };
  });
}

// ── Home page ────────────────────────────────────────────────────────────────

export type HomePage = {
  stats: { players: number; gamesPerWeek: number; venues: number; hubCities: number };
  cities: {
    slug: string;
    label: string;
    upcomingCount: number;
    games: SeoGame[];
    localities: { slug: string; name: string; upcomingCount: number }[];
  }[];
  featuredVenues: (VenueCardData & { city: string })[];
};

/**
 * The home page's data, or null when the backend cannot be reached. Unlike the
 * SEO pages this never throws: the home page must still render (hero, steps,
 * FAQ) without its live sections rather than show an error.
 */
export async function getHomePage(): Promise<HomePage | null> {
  try {
    return await getJson<HomePage>("/seo/home");
  } catch (err) {
    console.error("[home] live data unavailable:", (err as Error).message);
    return null;
  }
}
