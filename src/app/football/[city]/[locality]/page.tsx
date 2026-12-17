import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Train } from "lucide-react";
import { SeoShell } from "@/components/seo/SeoShell";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { GuideBox, ReadMore } from "@/components/seo/GuideBox";
import { GameList } from "@/components/seo/GameList";
import { GameGrid } from "@/components/seo/GameCard";
import { VenueCard } from "@/components/seo/VenueCard";
import { LocalityTabs } from "@/components/seo/LocalityTabs";
import {
  SITE, breadcrumbLd, gameEventsLd, getLocalityPage, priceText, toCard,
} from "@/utils/seoData";

/**
 * /football/<city>/<locality> — "Football games in Sector 62, Gurgaon".
 * One template makes every locality page; the list lives in the backend's
 * utils/localities.js. Server-rendered and cached for 10 minutes (ISR).
 */
export const revalidate = 600;
export async function generateStaticParams() {
  return []; // rendered on first visit, then cached — none at build time
}

type Params = { params: Promise<{ city: string; locality: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { city, locality } = await params;
  const data = await getLocalityPage(city, locality);
  if (!data) return {};
  const where = `${data.locality.name}, ${data.city.label}`;
  const price = priceText(data.priceRange);
  const title = `Football Games in ${where} — Book a Spot`;
  const description =
    `Join football games in ${where}. ${data.games.length > 1 ? `${data.games.length} upcoming` : "Upcoming"} ` +
    `${data.formats.length ? data.formats.join(", ") + " " : ""}games at local turfs${price ? `, typically ${price} a spot` : ""}. Come solo — we balance the teams.`;
  const url = `${SITE}/football/${data.city.slug}/${data.locality.slug}`;
  return {
    title: { absolute: `${title} | Kasa Kai` },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "Kasa Kai" },
  };
}

export default async function LocalityPage({ params }: Params) {
  const { city, locality } = await params;
  const data = await getLocalityPage(city, locality);
  if (!data) notFound();

  const { locality: loc, city: c } = data;
  const price = priceText(data.priceRange);
  const crumbs = [
    { name: "Home", href: "/" },
    { name: `Football in ${c.label}`, href: `/football/${c.slug}` },
    { name: loc.name, href: `/football/${c.slug}/${loc.slug}` },
  ];
  const ld = [
    breadcrumbLd(crumbs),
    ...gameEventsLd(data.games, (g) => ({ name: g.venue?.name || loc.name, address: loc.name, city: c.label })),
  ];

  return (
    <SeoShell ld={ld}>
      <div>
        <GuideBox>
          <div className="text-xs font-semibold text-[#f4efe8]">{c.label} · Locality guide</div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight text-balance">
            Football Games in {loc.name}, {c.label}
          </h1>
          <ReadMore text={loc.intro}>
            {loc.transitNote && (
              <div className="flex items-center gap-1.5">
                <Train className="h-3.5 w-3.5 text-[#f4efe8]" aria-hidden="true" />
                <span>{loc.transitNote}</span>
              </div>
            )}
            {data.formats.length > 0 && (
              <div>Formats: <span className="text-zinc-200 font-medium">{data.formats.join(" / ")}</span></div>
            )}
            {price && <div>Typical spot: <span className="font-mono text-zinc-200 font-medium">{price}</span></div>}
          </ReadMore>
          {/* Same box as the city page: tabs scroll inside it, clipping their sideways bleed. */}
          <div className="overflow-hidden">
            <LocalityTabs city={c.slug} active={loc.slug} />
          </div>
        </GuideBox>
      </div>

      <section aria-labelledby="games-heading" className="space-y-3 sm:space-y-4">
        <h2 id="games-heading" className="sr-only">Upcoming Games in {loc.name}</h2>
        {data.games.length > 0 ? (
          <GameList games={data.games.map(toCard)} areaName={loc.name} />
        ) : (
          <div className="rounded-xl border border-white/10 bg-[#141414] p-4 sm:p-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">No games listed right now</p>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
              There are no open games in {loc.name} at the moment. These are the closest games coming up in {c.label}.
            </p>
          </div>
        )}
        {data.nearbyGames.length > 0 && (
          <div className={data.games.length ? "border-t border-white/10 pt-3 sm:pt-4 space-y-3 sm:space-y-4" : "space-y-3 sm:space-y-4"}>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-lg sm:text-xl font-bold text-white">More Games Near {loc.name}</h3>
              <Link href={`/football/${c.slug}`} className="kk-link shrink-0 text-xs font-semibold text-[#f4efe8] hover:underline">
                All {c.label} games →
              </Link>
            </div>
            <GameGrid games={data.nearbyGames.slice(0, data.games.length ? 3 : 6).map(toCard)} />
          </div>
        )}
      </section>

      {data.venues.length > 0 && (
        <section aria-labelledby="venues-heading" className="border-t border-white/10 pt-3 sm:pt-4 space-y-3 sm:space-y-4">
          <h2 id="venues-heading" className="text-lg sm:text-xl font-bold text-white">Football Turfs in {loc.name}</h2>
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.venues.map((v) => <VenueCard key={v.slug} venue={v} />)}
          </div>
        </section>
      )}

      <section className="border-t border-white/10 pt-3 sm:pt-4 space-y-3 sm:space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-white">Other Localities in {c.label}</h2>
        <div className="flex flex-wrap gap-2">
          {data.otherLocalities.map((o) => (
            <Link
              key={o.slug}
              href={`/football/${c.slug}/${o.slug}`}
              className="rounded-full border border-white/10 bg-[#141414] px-3.5 py-1.5 sm:px-3 sm:py-1 text-xs font-medium text-zinc-300 hover:border-[#f4efe8]/60 hover:text-[#f4efe8] transition-all duration-200 ease-out hover:shadow-[0_6px_14px_rgba(0,0,0,0.5),0_0_12px_rgba(255,255,255,0.1)] motion-safe:hover:-translate-y-1 active:translate-y-0 active:scale-95"
            >
              {o.name} <span className="font-mono text-zinc-500">({o.upcomingCount})</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10 pt-3 sm:pt-4 space-y-3 sm:space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-white">Football in {loc.name}: FAQ</h2>
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          <Faq q={`Can I join a football game in ${loc.name} on my own?`}>
            Yes. Most players book a single spot and come solo. Teams are balanced before kick-off, so you do not need to bring a group.
          </Faq>
          {price && (
            <Faq q={`How much does a game cost in ${loc.name}?`}>
              A spot in {loc.name} typically costs {price} per player{data.formats.length ? `, depending on the format (${data.formats.join(", ")})` : ""} and the time of the game.
            </Faq>
          )}
          {data.formats.length > 0 && (
            <Faq q={`Which formats are played in ${loc.name}?`}>
              Games here are played as {data.formats.join(", ")}. Each game card shows its format, time and how many spots are left.
            </Faq>
          )}
          <Faq q="How do I book?">
            Press Book Spot on any game. You sign in, confirm your spot, and the game appears in your dashboard.
          </Faq>
        </div>
      </section>
      {/* At the bottom, so the page opens on its title; Google reads the trail from breadcrumbLd either way. */}
      <div className="border-t border-white/10 pt-3 sm:pt-4">
        <Breadcrumbs items={crumbs} />
      </div>
    </SeoShell>
  );
}

function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#141414] p-4 sm:p-5 space-y-2">
      <h3 className="text-sm font-bold text-white">{q}</h3>
      <p className="text-xs sm:text-sm leading-relaxed text-zinc-400">{children}</p>
    </div>
  );
}
