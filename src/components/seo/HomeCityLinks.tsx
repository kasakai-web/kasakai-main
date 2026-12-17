import Link from "next/link";
import { MapPin } from "lucide-react";
import { getSeoSitemap } from "@/utils/seoData";
import { CityMap } from "./CityMap";

/**
 * Home page "Where we play" block: each city page plus its locality pages, as
 * real links so Google reaches the SEO pages from the home page. Reads the
 * cached /seo/sitemap (same data as the footer and LocalityTabs); renders
 * nothing if the backend is down.
 */
export async function HomeCityLinks() {
  const map = await getSeoSitemap().catch(() => null);
  if (!map?.cities.length) return null;

  return (
    <section id="cities" className="lp-section">
      <div className="lp-wrap">
        <div className="lp-eyebrow">Where we play</div>
        <h2 className="lp-h2">Football games in <span className="lp-accent">{map.cities.map((c) => c.name ?? c.slug).join(" & ")}</span>.</h2>
        <div className="mt-10 grid gap-6">
          {map.cities.map((c) => {
            const name = c.name ?? c.slug;
            const localities = map.localities.filter((l) => l.city === c.slug);
            return (
              <div key={c.slug} className="grid gap-6 rounded-2xl border border-white/15 bg-[#141414] p-6 sm:p-8 md:grid-cols-2 md:items-center">
                <div className="flex flex-col gap-5">
                  <h3 className="lp-h3">
                    <Link href={`/football/${c.slug}`} className="kk-link hover:text-[#f4efe8]">
                      Football in {name} <span className="text-[#f4efe8]">→</span>
                    </Link>
                  </h3>
                  {localities.length > 0 && (
                    <ul className="flex flex-wrap gap-2.5">
                      {localities.map((l) => (
                        <li key={l.slug}>
                          <Link
                            href={`/football/${c.slug}/${l.slug}`}
                            className="group flex items-center gap-1.5 rounded-full border-2 border-white/20 bg-[#0e0e0e] px-4 py-2 text-[15px] font-bold text-[#f4efe8] transition-colors hover:border-[#f4efe8] hover:bg-[#f4efe8] hover:text-black"
                          >
                            <MapPin size={15} strokeWidth={2.5} className="shrink-0 text-[#f4efe8] group-hover:text-black" aria-hidden="true" />
                            {l.name ?? l.slug}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <CityMap
                  label={name}
                  pins={localities.flatMap((l) =>
                    l.centre ? [{ name: l.name ?? l.slug, href: `/football/${c.slug}/${l.slug}`, lng: l.centre[0], lat: l.centre[1] }] : [],
                  )}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
