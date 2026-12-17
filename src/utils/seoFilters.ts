// The dashboard's filter bar (GameFilters) on the public SEO game lists. There
// the backend filters (gameFilters.js); here every game is already in the
// server-rendered HTML, so the same rules run in the browser over that list.

import type { BrowseFacets, BrowseFilters, DatePreset } from "@/utils/browse";
import type { GameCardData } from "@/utils/seoData";

const ALMOST_FULL = 3; // backend gameFilters.js ALMOST_FULL_THRESHOLD

const istDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }); // "YYYY-MM-DD"
export const istToday = () => istDay.format(new Date());

const addDays = (ymd: string, n: number) => new Date(Date.parse(ymd) + n * 86_400_000).toISOString().slice(0, 10);

/** Is a game on `dayKey` inside the date preset? Same days as the backend's resolveDate. */
export function inDatePreset(dayKey: string, preset: DatePreset, today: string): boolean {
  switch (preset) {
    case "today": return dayKey === today;
    case "tomorrow": return dayKey === addDays(today, 1);
    case "week": return dayKey >= today && dayKey <= addDays(today, 6);
    case "weekend": {
      // The next Saturday–Sunday; on a Saturday this weekend, on a Sunday just today.
      const dow = new Date(Date.parse(today)).getUTCDay();
      const from = dow === 0 || dow === 6 ? today : addDays(today, 6 - dow);
      const to = dow === 0 ? today : addDays(from, 1);
      return dayKey >= from && dayKey <= to;
    }
    default: return true;
  }
}

/** The games the filters keep, in the chosen order. `games` arrive soonest first. */
export function filterGames(games: GameCardData[], f: BrowseFilters, today: string): GameCardData[] {
  const kept = games
    .map((g, i) => ({ g, i }))
    .filter(({ g }) =>
      inDatePreset(g.dayKey, f.date, today) &&
      (!f.dayparts.length || f.dayparts.includes(g.daypart)) &&
      (!f.formats.length || f.formats.includes(g.format)) &&
      (!f.area || g.locality?.name === f.area) &&
      (f.minFee === null || g.fee >= f.minFee) &&
      (f.maxFee === null || g.fee <= f.maxFee) &&
      (f.availability !== "available" || g.spotsLeft > 0) &&
      (f.availability !== "almost_full" || (g.spotsLeft > 0 && g.spotsLeft <= ALMOST_FULL))
    );
  const by: Record<string, (x: GameCardData) => number> = {
    cheapest: (x) => x.fee,
    price_desc: (x) => -x.fee,
    spots: (x) => -x.spotsLeft,
    spots_asc: (x) => x.spotsLeft,
  };
  const key = by[f.sort];
  // Ties (and "soonest") keep the soonest-first order.
  if (key) kept.sort((a, b) => key(a.g) - key(b.g) || a.i - b.i);
  return kept.map(({ g }) => g);
}

/** Counts for the filter sheets, scoped to the date only — like the dashboard's, so a count never drops to 0 as you pick. */
export function facetsOf(games: GameCardData[], f: BrowseFilters, today: string): BrowseFacets {
  const inDate = games.filter((g) => inDatePreset(g.dayKey, f.date, today));
  const count = (keyOf: (g: GameCardData) => string | undefined) => {
    const out: Record<string, number> = {};
    for (const g of inDate) {
      const k = keyOf(g);
      if (k) out[k] = (out[k] || 0) + 1;
    }
    return out;
  };
  const fees = inDate.map((g) => g.fee);
  return {
    format: count((g) => g.format),
    daypart: count((g) => g.daypart),
    availability: {
      any: inDate.length,
      available: inDate.filter((g) => g.spotsLeft > 0).length,
      almost_full: inDate.filter((g) => g.spotsLeft > 0 && g.spotsLeft <= ALMOST_FULL).length,
    },
    areas: Object.entries(count((g) => g.locality?.name)).map(([label, n]) => ({ label, count: n })),
    cities: [],
    feeRange: { min: fees.length ? Math.min(...fees) : null, max: fees.length ? Math.max(...fees) : null },
  };
}
