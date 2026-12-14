import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Star } from "lucide-react";
import { SeoShell } from "@/components/seo/SeoShell";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { GuideBox, ReadMore } from "@/components/seo/GuideBox";
import { GameGrid } from "@/components/seo/GameCard";
import { GameList } from "@/components/seo/GameList";
import { LocalityTabs } from "@/components/seo/LocalityTabs";
import {
  SITE, breadcrumbLd, gameEventsLd, getVenuePage, imageUrl, priceText, toCard,
} from "@/utils/seoData";

/**
 * /venue/<slug> — one venue: a short intro, its upcoming games, then games at
 * the nearest other venues. Venue and locality links live in the footer. <slug> is the venue's permanent Turf.slug, so the
 * URL never changes. Discontinued venues 404 (the backend leaves them out).
 */
export const revalidate = 600;
export async function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ slug: string }> };

const SURFACE: Record<string, string> = {
  artificial_turf: "Artificial turf",
  natural_grass: "Natural grass",
  concrete: "Concrete",
  indoor: "Indoor",
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const data = await getVenuePage(slug);
  if (!data) return {};
  const { venue: v, city: c, locality } = data;
  const where = [locality?.name || v.area, c.label].filter(Boolean).join(", ");
  // "turf" is the word Indian players search with ("football turf in Andheri").
  const title = `${v.name}, ${where} — Football Turf & Games`;
  const description =
    v.description ||
    `Play football at ${v.name} in ${where}. ${data.games.length > 1 ? `${data.games.length} upcoming games` : "Games"}` +
      `${v.formats.length ? ` (${v.formats.join(", ")})` : ""}${priceText(v.priceRange) ? `, typically ${priceText(v.priceRange)} a spot` : ""}. Book a single spot.`;
  const url = `${SITE}/venue/${v.slug}`;
  const photo = imageUrl(v.photos[0]);
  return {
    title: { absolute: `${title} | Kasa Kai` },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "Kasa Kai", ...(photo ? { images: [{ url: photo }] } : {}) },
  };
}

export default async function VenuePage({ params }: Params) {
  const { slug } = await params;
  const data = await getVenuePage(slug);
  if (!data) notFound();

  const { venue: v, city: c, locality } = data;
  const price = priceText(v.priceRange);
  const photo = imageUrl(v.photos[0]);
  const crumbs = [
    { name: "Home", href: "/" },
    ...(c.slug ? [{ name: `Football in ${c.label}`, href: `/football/${c.slug}` }] : []),
    ...(c.slug && locality ? [{ name: locality.name, href: `/football/${c.slug}/${locality.slug}` }] : []),
    { name: v.name, href: `/venue/${v.slug}` },
  ];
  // One short line of facts under the address: surface, pitches, formats, price, amenities.
  const facts = [
    SURFACE[v.surfaceType] || v.surfaceType,
    v.numberOfPitches ? `${v.numberOfPitches} ${v.numberOfPitches === 1 ? "pitch" : "pitches"}` : null,
    v.formats.length ? v.formats.join(" / ") : null,
    price ? `typically ${price} a spot` : null,
  ].filter(Boolean) as string[];
  const amenities = [
    v.amenities.floodlights && "Floodlights",
    v.amenities.changingRooms && "Changing rooms",
    v.amenities.parking && "Parking",
    v.amenities.refreshments && "Refreshments",
  ].filter(Boolean) as string[];
  facts.push(...amenities);

  const ld = [
    breadcrumbLd(crumbs),
    {
      "@context": "https://schema.org",
      "@type": "SportsActivityLocation",
      name: v.name,
      url: `${SITE}/venue/${v.slug}`,
      ...(v.description ? { description: v.description } : {}),
      ...(photo ? { image: v.photos.map((p) => imageUrl(p)) } : {}),
      address: { "@type": "PostalAddress", streetAddress: v.address, addressLocality: c.label, addressCountry: "IN" },
      ...(v.coordinates ? { geo: { "@type": "GeoCoordinates", latitude: v.coordinates[1], longitude: v.coordinates[0] } } : {}),
      ...(v.googleMapsUrl ? { hasMap: v.googleMapsUrl } : {}),
      // Only real ratings from 5+ players ever reach here (PRD §4.6).
      ...(v.rating
        ? { aggregateRating: { "@type": "AggregateRating", ratingValue: v.rating.average, ratingCount: v.rating.count, bestRating: 5, worstRating: 1 } }
        : {}),
    },
    ...gameEventsLd(data.games, () => ({ name: v.name, address: v.address, city: c.label })),
  ];

  return (
    <SeoShell ld={ld}>
      <div>
        <GuideBox>
          <div className="text-xs font-semibold text-[#f4efe8]">
            {c.slug && locality ? (
              <Link href={`/football/${c.slug}/${locality.slug}`} className="kk-link hover:underline">
                {locality.name}, {c.label}
              </Link>
            ) : (
              c.label
            )}{" "}
            · Turf guide
          </div>
          {/* Rating beside the heading, not in it, so the h1 stays just the turf name. Inline, so it
              follows the name's last word even when the name wraps. */}
          <div className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight text-balance">
            <h1 className="inline">{v.name}</h1>
            {v.rating && (
              <span className="ml-2 inline-flex items-center gap-1 whitespace-nowrap align-middle text-xs font-medium tracking-normal text-zinc-300" title={`Rated by ${v.rating.count} players`}>
                <Star className="h-3.5 w-3.5 fill-current text-[#f4efe8]" aria-hidden="true" />
                {v.rating.average} <span className="text-zinc-500">({v.rating.count})</span>
              </span>
            )}
          </div>
          <ReadMore text={v.description || `Football turf in ${locality ? `${locality.name}, ` : ""}${c.label}.`}>
            <div className="flex items-start gap-2">
              <MapPin className="h-3.5 w-3.5 mt-0.5 text-[#f4efe8] shrink-0" aria-hidden="true" />
              <span>
                {v.address}
                {v.googleMapsUrl && (
                  <>
                    {" · "}
                    <a href={v.googleMapsUrl} target="_blank" rel="noopener noreferrer nofollow" className="kk-link text-[#f4efe8] hover:underline">
                      Open in Maps
                    </a>
                  </>
                )}
              </span>
            </div>
            {facts.length > 0 && <div className="text-zinc-500">{facts.join(" · ")}</div>}
          </ReadMore>
          {/* Same box as the city page: tabs scroll inside it, clipping their sideways bleed. */}
          {c.slug && (
            <div className="overflow-hidden">
              <LocalityTabs city={c.slug} active={locality?.slug} />
            </div>
          )}
        </GuideBox>
      </div>

      <section className="space-y-3 sm:space-y-4">
        <h2 className="sr-only">Upcoming Games at {v.name}</h2>
        {data.games.length ? (
          <GameList games={data.games.map(toCard)} areaName={v.name} />
        ) : (
          <p className="rounded-xl border border-white/10 bg-[#141414] p-4 sm:p-5 text-xs sm:text-sm text-zinc-400">No open games at {v.name} right now — new games are added every week.</p>
        )}
      </section>

      {data.nearbyGames.length > 0 && (
        <section className="border-t border-white/10 pt-3 sm:pt-4 space-y-3 sm:space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-white">Games in Nearby Localities</h2>
          <GameGrid games={data.nearbyGames.map(toCard)} />
        </section>
      )}
      {/* At the bottom, so the page opens on its title; Google reads the trail from breadcrumbLd either way. */}
      <div className="border-t border-white/10 pt-3 sm:pt-4">
        <Breadcrumbs items={crumbs} />
      </div>
    </SeoShell>
  );
}
