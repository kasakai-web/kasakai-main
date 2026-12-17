import Link from "next/link";
import { VenueCard } from "./VenueCard";
import { getCityPage, getSeoSitemap } from "@/utils/seoData";

const PER_CITY = 3;

/**
 * Home page "Popular turfs": per city, the venues with the most upcoming games,
 * linking to their /venue pages (people search turfs by name). Same cached
 * city data as the footer, so no extra backend load; renders nothing if the
 * backend is down.
 */
export async function HomePopularTurfs() {
  const map = await getSeoSitemap().catch(() => null);
  if (!map?.cities.length) return null;
  const pages = await Promise.all(map.cities.map((c) => getCityPage(c.slug).catch(() => null)));
  const cities = pages
    .filter((p) => p && p.venues.length)
    .map((p) => ({
      ...p!.city,
      // Most upcoming games first; a venue with a photo wins a tie.
      venues: [...p!.venues].sort((a, b) => b.upcomingCount - a.upcomingCount || Number(!!b.photo) - Number(!!a.photo)).slice(0, PER_CITY),
    }));
  if (!cities.length) return null;

  return (
    <section id="turfs" className="lp-section">
      <div className="lp-wrap">
        <div className="lp-eyebrow">Popular turfs</div>
        <h2 className="lp-h2">Popular football turfs in <span className="lp-accent">{cities.map((c) => c.label).join(" & ")}</span>.</h2>
        {/* grid-cols-1: without it the column grows to the venue cards' one-line text and pushes past a phone's width. */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2">
          {cities.map((c) => (
            <div key={c.slug} className="flex flex-col gap-4">
              <h3 className="lp-h3">
                <Link href={`/football/${c.slug}`} className="kk-link hover:text-[#f4efe8]">
                  Turfs in {c.label} <span className="text-[#f4efe8]">→</span>
                </Link>
              </h3>
              {c.venues.map((v) => (
                <VenueCard key={v.slug} venue={v} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
