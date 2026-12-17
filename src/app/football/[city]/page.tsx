import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoShell } from "@/components/seo/SeoShell";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { GuideBox, ReadMore } from "@/components/seo/GuideBox";
import { GameList } from "@/components/seo/GameList";
import { LocalityTabs } from "@/components/seo/LocalityTabs";
import { SITE, breadcrumbLd, gameEventsLd, getCityPage, priceText, toCard } from "@/utils/seoData";

/**
 * /football/<city> — the city hub (nav: Discover): a short intro, then every upcoming game.
 * Locality and venue links live in the footer (SeoFooter).
 * /football/gurugram is 301'd to /football/gurgaon in next.config.
 */
export const revalidate = 600;
export async function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ city: string }> };
type CityData = NonNullable<Awaited<ReturnType<typeof getCityPage>>>;

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : xs[0] ?? "");

/** The page's intro paragraph, built from live data. */
function cityIntro(data: CityData) {
  const price = priceText(data.priceRange);
  const turfs = data.venues.length;
  const areas = data.localities.map((l) => l.name).slice(0, 3);
  return [
    `Join pickup football games in ${data.city.label} — no team needed.`,
    `Book a single spot${turfs > 0 ? ` at ${turfs} ${turfs === 1 ? "turf" : "turfs"}` : ""}` +
      `${areas.length ? ` across ${data.localities.length > areas.length ? `${areas.join(", ")} and more` : list(areas)}` : ""}` +
      `, and we balance the teams before kick-off.`,
    data.formats.length ? `${list(data.formats)} games${price ? `, typically ${price} a spot` : ""}.` : price ? `Typically ${price} a spot.` : "",
  ].filter(Boolean).join(" ");
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { city } = await params;
  const data = await getCityPage(city);
  if (!data) return {};
  const title = `Football Games in ${data.city.label} — Join a Game Near You`;
  // Kept under ~155 characters so Google shows it whole: what it is, where, and the starting price.
  const turfs = data.venues.length;
  const areas = data.localities.map((l) => l.name);
  const where = areas.length > 2 ? `${areas.slice(0, 2).join(", ")} & more` : list(areas);
  const description =
    `Join pickup football games in ${data.city.label} — no team needed. Book a single spot` +
    `${turfs > 0 ? ` at ${turfs} ${turfs === 1 ? "turf" : "turfs"}` : ""}${where ? ` in ${where}` : ""}` +
    `${data.priceRange ? `, from ₹${data.priceRange.min}` : ""}.`;
  const url = `${SITE}/football/${data.city.slug}`;
  return {
    title: { absolute: `${title} | Kasa Kai` },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "Kasa Kai" },
  };
}

export default async function CityPage({ params }: Params) {
  const { city } = await params;
  const data = await getCityPage(city);
  if (!data) notFound();

  const c = data.city;
  const crumbs = [
    { name: "Home", href: "/" },
    { name: `Football in ${c.label}`, href: `/football/${c.slug}` },
  ];
  const ld = [
    breadcrumbLd(crumbs),
    ...gameEventsLd(data.games, (g) => ({ name: g.venue?.name || c.label, address: g.locality?.name || c.label, city: c.label })),
  ];

  return (
    <SeoShell ld={ld}>
      <div>
        {/* Same box as the locality page's guide. */}
        <GuideBox>
          <div className="text-xs font-semibold text-[#f4efe8]">{c.label} · City guide</div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight text-balance">
            Football Games in {c.label}
          </h1>
          <ReadMore text={cityIntro(data)} />
          {/* Clips the tabs' sideways bleed (-mx-4) so they scroll inside the box's 5px padding. */}
          <div className="overflow-hidden">
            <LocalityTabs city={c.slug} />
          </div>
        </GuideBox>
      </div>

      <section className="space-y-3 sm:space-y-4">
        <h2 className="sr-only">Upcoming Games in {c.label}</h2>
        {data.games.length ? (
          <GameList games={data.games.map(toCard)} areaName={c.label} />
        ) : (
          <p className="rounded-xl border border-white/10 bg-[#141414] p-4 sm:p-5 text-xs sm:text-sm text-zinc-400">No open games right now — new games are added every week.</p>
        )}
      </section>
      {/* At the bottom, so the page opens on its title; Google reads the trail from breadcrumbLd either way. */}
      <div className="border-t border-white/10 pt-3 sm:pt-4">
        <Breadcrumbs items={crumbs} />
      </div>
    </SeoShell>
  );
}
