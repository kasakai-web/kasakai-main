// Browse-filter state: the one definition of what a player can narrow the game
// list by, and how that selection travels.
//
// The same object goes three places, which is why it lives here rather than in
// the dashboard component:
//   • into the URL   — so a filtered view is shareable, survives a refresh, and
//                      the back button undoes a filter instead of leaving the page
//   • into the API   — filtering is server-side (see backend gameFilters.js); the
//                      client draws controls, it does not sift results
//   • into a chip row— the labels a player reads back to check what is applied
//
// Defaults are omitted from both the URL and the API query, so an untouched
// dashboard has a clean address bar and sends a bare request.

import { buildApiUrl, getSession } from "@/utils/api";

export type DatePreset = "all" | "today" | "tomorrow" | "weekend" | "week";
export type Availability = "any" | "available" | "almost_full";
export type SortKey = "soonest" | "cheapest" | "price_desc" | "spots" | "spots_asc";

export type BrowseFilters = {
  /** Travel region — the primary scope. Set from the city picker, never blank in practice. */
  metro: string | null;
  /** Municipal city inside the metro (e.g. only Gurugram within Delhi NCR). */
  city: string | null;
  /** Neighbourhood inside the city. */
  area: string | null;
  /** Venues by Turf.slug — any of them. */
  venues: string[];
  date: DatePreset;
  dayparts: string[];
  formats: string[];
  /** Rupees, not paise — this is what the player sees on the slider. */
  minFee: number | null;
  maxFee: number | null;
  availability: Availability;
  /** Only games selling below list right now (the backend's `earlyBird=1`). */
  earlyBird: boolean;
  sort: SortKey;
  /**
   * "For you": put the games at the player's usual venues/times first, then
   * every other game. ORDER only — nothing is hidden. Not a filter, so it is
   * never in the URL or the filter count; switching it off is remembered on
   * this device instead.
   */
  recommend: boolean;
};

export const EMPTY_FILTERS: BrowseFilters = {
  metro: null,
  city: null,
  area: null,
  venues: [],
  date: "all",
  dayparts: [],
  formats: [],
  minFee: null,
  maxFee: null,
  availability: "any",
  earlyBird: false,
  sort: "soonest",
  recommend: true,
};

export const DATE_OPTIONS: { key: DatePreset; label: string }[] = [
  { key: "all",      label: "All dates" },
  { key: "today",    label: "Today" },
  { key: "tomorrow", label: "Tomorrow" },
  { key: "weekend",  label: "Weekend" },
  { key: "week",     label: "7 days" },
];

// Shorter titles for the segmented date strip, where "This weekend" and
// "Any date" would crowd the columns.
export const DATE_STRIP_LABELS: Record<DatePreset, string> = {
  all: "All dates",
  today: "Today",
  tomorrow: "Tomorrow",
  weekend: "Weekend",
  week: "7 days",
};

/**
 * The concrete dates behind each preset ("14 Oct", "17–18 Oct"), in IST so
 * they match the server's day boundaries rather than the viewer's clock.
 */
export function dateOptionHints(now: Date = new Date()): Record<DatePreset, string> {
  const tz = "Asia/Kolkata";
  // IST calendar date as a UTC-midnight Date, so day arithmetic is DST-free.
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" })
    .format(now).split("-").map(Number);
  const today = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

  const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(d);
  // Non-breaking spaces keep "30 Oct" whole and the dash on the first line, so
  // a range that wraps on a narrow screen reads "30 Oct –" / "5 Nov".
  const NBSP = String.fromCharCode(160);
  const dayMonth = (d: Date) => fmt(d, { day: "numeric", month: "short" }).replace(/ /g, NBSP);
  const range = (a: Date, b: Date) => {
    const sameMonth = a.getUTCMonth() === b.getUTCMonth();
    return sameMonth
      ? `${a.getUTCDate()}–${dayMonth(b)}`
      : `${dayMonth(a)}${NBSP}– ${dayMonth(b)}`;
  };

  // Saturday–Sunday; on a Sunday the weekend is just what is left of today.
  const dow = today.getUTCDay();
  const saturday = dow === 0 ? today : addDays(today, 6 - dow);
  const sunday = dow === 0 ? today : addDays(saturday, 1);

  return {
    all: "Upcoming",
    today: dayMonth(today),
    tomorrow: dayMonth(addDays(today, 1)),
    weekend: dow === 0 ? dayMonth(sunday) : range(saturday, sunday),
    week: range(today, addDays(today, 6)),
  };
}

export const AVAILABILITY_OPTIONS: { key: Availability; label: string; hint: string }[] = [
  { key: "any",         label: "Show all",     hint: "Including full games you can waitlist for" },
  { key: "available",   label: "Has spots",    hint: "Only games you can join right now" },
  { key: "almost_full", label: "Almost full",  hint: "3 spots or fewer — going fast" },
];

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "soonest",    label: "Starting soonest" },
  { key: "cheapest",   label: "Price: low to high" },
  { key: "price_desc", label: "Price: high to low" },
  { key: "spots",      label: "Most spots left" },
  { key: "spots_asc",  label: "Least spots left" },
];

// Mirrors the backend format enum. 'Screening' is deliberately absent — it is not
// a football format a player browses for.
export const FORMAT_OPTIONS = ["5v5", "6v6", "7v7", "8v8", "9v9", "10v10", "11v11"];

// Labels only; the hour ranges that back them live server-side in istDate.js and
// arrive with the browse context, so the two can never disagree.
export const DAYPART_FALLBACK = [
  { key: "morning",   label: "Morning",   hint: "Before 12 PM" },
  { key: "afternoon", label: "Afternoon", hint: "12 – 4 PM" },
  { key: "evening",   label: "Evening",   hint: "4 – 8 PM" },
  { key: "night",     label: "Night",     hint: "After 8 PM" },
];

// ── URL ⇄ state ──────────────────────────────────────────────────────────────

const asList = (raw: string | null): string[] =>
  raw ? raw.split(",").map((s) => s.trim()).filter(Boolean) : [];

const asNumber = (raw: string | null): number | null => {
  if (raw === null || raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

const oneOf = <T extends string>(raw: string | null, allowed: readonly T[], fallback: T): T =>
  (allowed as readonly string[]).includes(raw ?? "") ? (raw as T) : fallback;

/**
 * Read filters out of the address bar. Unknown values fall back to defaults
 * rather than throwing — a hand-edited or stale link should show more games, not
 * a broken page.
 */
export function filtersFromParams(sp: URLSearchParams): BrowseFilters {
  return {
    metro: sp.get("metro") || null,
    city:  sp.get("city")  || null,
    area:  sp.get("area")  || null,
    venues: asList(sp.get("venue")),
    date:  oneOf(sp.get("date"), ["all", "today", "tomorrow", "weekend", "week"] as const, "all"),
    dayparts: asList(sp.get("daypart")),
    formats:  asList(sp.get("format")),
    minFee: asNumber(sp.get("minFee")),
    maxFee: asNumber(sp.get("maxFee")),
    availability: oneOf(sp.get("availability"), ["any", "available", "almost_full"] as const, "any"),
    earlyBird: sp.get("earlyBird") === "1",
    sort: oneOf(sp.get("sort"), ["soonest", "cheapest", "price_desc", "spots", "spots_asc"] as const, "soonest"),
    recommend: !isPersonalOptedOut(),
  };
}

// Every non-default field, as query pairs. Shared by the URL writer and the API
// caller so a link and the request it produces can never describe different views.
function toPairs(f: BrowseFilters): [string, string][] {
  const pairs: [string, string][] = [];
  if (f.metro) pairs.push(["metro", f.metro]);
  if (f.city)  pairs.push(["city", f.city]);
  if (f.area)  pairs.push(["area", f.area]);
  if (f.venues.length) pairs.push(["venue", f.venues.join(",")]);
  if (f.date !== "all") pairs.push(["date", f.date]);
  if (f.dayparts.length) pairs.push(["daypart", f.dayparts.join(",")]);
  if (f.formats.length)  pairs.push(["format", f.formats.join(",")]);
  if (f.minFee !== null) pairs.push(["minFee", String(f.minFee)]);
  if (f.maxFee !== null) pairs.push(["maxFee", String(f.maxFee)]);
  if (f.availability !== "any") pairs.push(["availability", f.availability]);
  if (f.earlyBird) pairs.push(["earlyBird", "1"]);
  if (f.sort !== "soonest") pairs.push(["sort", f.sort]);
  return pairs;
}

/** Query string for the games API. Empty when nothing is applied. */
export function filtersToQuery(f: BrowseFilters, extra?: Record<string, string | number>): string {
  const sp = new URLSearchParams(toPairs(f));
  for (const [k, v] of Object.entries(extra || {})) sp.set(k, String(v));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/**
 * Rewrite the address bar to match the filters, preserving the params the
 * dashboard owns for its own reasons (which game modal is up, which invite is
 * being resolved) so changing a filter never closes what the player was looking
 * at. `tab` is not among them any more — the four lists are separate routes, so
 * the path carries that, and carrying a stale `tab` would bounce the player
 * back out of the page they are on.
 */
export function filtersToSearchParams(f: BrowseFilters, preserve: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams();
  for (const key of ["openGame", "invite"]) {
    const v = preserve.get(key);
    if (v) next.set(key, v);
  }
  for (const [k, v] of toPairs(f)) next.set(k, v);
  return next;
}

// ── Summary helpers ──────────────────────────────────────────────────────────

/**
 * How many filters the player has actively applied.
 *
 * Metro and sort are excluded on purpose: a city is always set (it is the scope,
 * not a filter) and sort reorders rather than hides. Counting them would leave
 * the badge permanently showing "2" on an untouched dashboard, which trains
 * people to ignore it.
 */
export function activeFilterCount(f: BrowseFilters): number {
  let n = 0;
  if (f.city) n++;
  if (f.area) n++;
  if (f.venues.length) n++;
  if (f.date !== "all") n++;
  if (f.dayparts.length) n++;
  if (f.formats.length) n++;
  if (f.minFee !== null || f.maxFee !== null) n++;
  if (f.availability !== "any") n++;
  if (f.earlyBird) n++;
  return n;
}

export function hasActiveFilters(f: BrowseFilters): boolean {
  return activeFilterCount(f) > 0;
}

/** Clear everything a player can narrow by, keeping the city they are browsing. */
export function clearFilters(f: BrowseFilters): BrowseFilters {
  return { ...EMPTY_FILTERS, metro: f.metro, sort: f.sort, recommend: f.recommend };
}

/** Toggle one value in a multi-select filter. */
export function toggleInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

// ── Remembering the city ─────────────────────────────────────────────────────
//
// Stored locally as well as on the player's profile. The profile is the durable
// record (it follows them to a new device); localStorage is what makes the choice
// survive the first paint, so a returning player never sees the picker flash
// before their city loads.

const METRO_KEY = "kk-browse-metro";

export const getStoredMetro = (): string | null => {
  if (typeof window === "undefined") return null;
  try { return localStorage.getItem(METRO_KEY); } catch { return null; }
};

export const setStoredMetro = (slug: string | null) => {
  if (typeof window === "undefined") return;
  try {
    if (slug) localStorage.setItem(METRO_KEY, slug);
    else localStorage.removeItem(METRO_KEY);
  } catch {
    // Private browsing / storage disabled — the profile still holds the choice,
    // so the only cost is one extra fetch on next boot.
  }
};

/**
 * Write the city to the player's profile — the durable half of the pair above.
 * That is what lets the backend answer 'profile' on their next device instead
 * of guessing from their game history.
 *
 * Fire-and-forget, and a no-op for a signed-out visitor: the choice has already
 * taken effect locally, so a failed write costs nothing more than one inference
 * next time.
 */
export const persistMetro = async (slug: string) => {
  try {
    const { token } = getSession();
    if (!token) return;
    await fetch(buildApiUrl("/players/me"), {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ location: { city: slug } }),
    });
  } catch {
    // non-critical
  }
};

/**
 * A city the player picked FOR THEMSELVES — the dashboard's picker, or the
 * landing page's city tabs. Remembered in both places, so wherever they land
 * next opens on it. Never called for a city we merely inferred for them.
 */
export const rememberMetro = (slug: string) => {
  setStoredMetro(slug);
  // A visitor has no profile yet: keep the pick so login can save it (savePendingMetro).
  if (!getSession().token) {
    try { localStorage.setItem(PENDING_METRO_KEY, slug); } catch { /* storage off: profile city wins */ }
  }
  void persistMetro(slug);
};

const PENDING_METRO_KEY = "kk-pending-metro";

/**
 * At login: a city picked while signed out (Discover, landing tabs) beats the
 * one on their profile — the dashboard ranks profile first, so write it there.
 * Awaited before redirecting, or the dashboard could read the old city.
 */
export const savePendingMetro = async () => {
  let slug: string | null = null;
  try {
    slug = localStorage.getItem(PENDING_METRO_KEY);
    localStorage.removeItem(PENDING_METRO_KEY);
  } catch { return; }
  if (slug) await persistMetro(slug);
};

export type MetroOption = {
  slug: string;
  label: string;
  gameCount: number;
  venueCount: number;
};

/** Somewhere a player is that we have no venues in. */
export type UnservedCity = {
  label: string;
  metroSlug: string;
  /** The city registry knows this place; we just have no venues in it yet. */
  known: boolean;
  /** How we learnt where they are. */
  source: "profile" | "geo";
};

export type BrowseContext = {
  metros: MetroOption[];
  suggestedMetro: string | null;
  /** 'profile' | 'history' | 'busiest' — how confident the suggestion is. */
  suggestedFrom: string | null;
  /**
   * The player's own city, when we do not run games there. Null in the normal
   * case. Present means the list they are about to see is somewhere else, and
   * they should be told so rather than left to work it out.
   */
  unservedCity: UnservedCity | null;
  formats: string[];
  dayparts: { key: string; label: string; fromHour: number; toHour: number }[];
  sorts: string[];
  almostFullThreshold: number;
};

export type BrowseFacets = {
  /** Venues with an upcoming game in the city/date scope. Absent on an old backend. */
  venues?: { slug: string; label: string; area: string | null; count: number }[];
  format: Record<string, number>;
  daypart: Record<string, number>;
  availability: { any: number; available: number; almost_full: number };
  areas: { label: string; count: number }[];
  cities: { slug: string; label: string; count: number }[];
  feeRange: { min: number | null; max: number | null };
};

/** A readable "6 – 8 PM"-style hint from the hour range the server sent. */
export function daypartHint(fromHour: number, toHour: number): string {
  const fmt = (h: number) => {
    const hour = h % 12 === 0 ? 12 : h % 12;
    return `${hour} ${h < 12 || h === 24 ? "AM" : "PM"}`;
  };
  if (fromHour === 0)  return `Before ${fmt(toHour)}`;
  if (toHour === 24)   return `After ${fmt(fromHour)}`;
  return `${fmt(fromHour)} – ${fmt(toHour)}`;
}

// ── "For you": recommended first, then everything else ───────────────────────
//
// The backend reads the player's behaviour tags (the venues they are loyal or
// regular at, the times of day they play) and answers GET /players/me/feed-defaults.
// The portal sends them back to GET /games as `preferVenue`/`preferDaypart`,
// which only REORDER: matching games first, each tier in the chosen sort, and
// every game still listed. The browse query never sees a tag.

export type FeedDefaults = {
  /** The admin's master switch. Off = the plain list: no chip, no sections. Absent on an old backend = on. */
  enabled?: boolean;
  /** Whether cards say why they were recommended ("Your venue"). */
  showReasons?: boolean;
  /** Whether the player gets the "For you" chip to switch it off themselves. */
  allowPlayerToggle?: boolean;
  venues: { slug: string; name: string; metro: string | null; area: string | null; kind: "loyal" | "regular" }[];
  dayparts: string[];
  bands: string[];
  basis: { venue: string | null; time: string | null };
};

/** What the admin allows, read off the feed defaults; absent flags mean yes. */
export function feedFlags(d: FeedDefaults | null): { enabled: boolean; showReasons: boolean; allowPlayerToggle: boolean } {
  return {
    enabled: d?.enabled !== false,
    showReasons: d?.showReasons !== false,
    allowPlayerToggle: d?.allowPlayerToggle !== false,
  };
}

/**
 * Whether recommended-first ordering is in force for this player right now:
 * the admin has it on, and either the player has not switched it off or the
 * admin gives them no switch (in which case a stale device opt-out is ignored).
 */
export function recommendOn(f: BrowseFilters, d: FeedDefaults | null): boolean {
  const flags = feedFlags(d);
  if (!flags.enabled) return false;
  return flags.allowPlayerToggle ? f.recommend : true;
}

/** The preferences that apply in this city: its venues that are here, and the times. */
export function personalSelection(d: FeedDefaults | null, metro: string | null): { venues: string[]; dayparts: string[] } {
  if (!d || !feedFlags(d).enabled) return { venues: [], dayparts: [] };
  return {
    // A venue in another city has no games in this list to lift.
    venues: d.venues.filter((v) => !metro || !v.metro || v.metro === metro).map((v) => v.slug),
    dayparts: [...d.dayparts],
  };
}

export const hasPersonalSelection = (sel: { venues: string[]; dayparts: string[] }) =>
  sel.venues.length > 0 || sel.dayparts.length > 0;

/** Extra query params for GET /games — empty when "For you" is off or has nothing to say. */
export function preferParams(f: BrowseFilters, d: FeedDefaults | null): Record<string, string> {
  if (!recommendOn(f, d)) return {};
  const sel = personalSelection(d, f.metro);
  const out: Record<string, string> = {};
  if (sel.venues.length) out.preferVenue = sel.venues.join(",");
  if (sel.dayparts.length) out.preferDaypart = sel.dayparts.join(",");
  return out;
}

/** "Lakeside · Evening", "2 venues · Morning & Evening" — what "For you" is based on. */
export function personalLabel(sel: { venues: string[]; dayparts: string[] }, d: FeedDefaults | null): string {
  const parts: string[] = [];
  if (sel.venues.length === 1) {
    parts.push(d?.venues.find((v) => v.slug === sel.venues[0])?.name || "Your venue");
  } else if (sel.venues.length > 1) {
    parts.push(`${sel.venues.length} venues`);
  }
  if (sel.dayparts.length) {
    const labels = sel.dayparts.map((k) => DAYPART_FALLBACK.find((p) => p.key === k)?.label || k);
    parts.push(labels.length <= 2 ? labels.join(" & ") : `${labels.length} times`);
  }
  return parts.join(" · ");
}

const PERSONAL_OFF_KEY = "kk-feed-personal-off";

export function isPersonalOptedOut(): boolean {
  if (typeof window === "undefined") return false;
  try { return localStorage.getItem(PERSONAL_OFF_KEY) === "1"; } catch { return false; }
}

export const setPersonalOptedOut = (off: boolean) => {
  if (typeof window === "undefined") return;
  try {
    if (off) localStorage.setItem(PERSONAL_OFF_KEY, "1");
    else localStorage.removeItem(PERSONAL_OFF_KEY);
  } catch {
    // Storage blocked — "For you" simply comes back on the next visit.
  }
};
