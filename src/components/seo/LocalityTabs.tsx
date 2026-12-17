import Link from "next/link";
import { getSeoSitemap } from "@/utils/seoData";

/**
 * Small tabs to switch between "All" (the city page) and each locality page.
 * Reads the cached /seo/sitemap, so every page shows the same tabs in the same order.
 * Real links, so Google follows them too. One row; scrolls sideways on small screens.
 */
export async function LocalityTabs({ city, active }: { city: string; active?: string }) {
  const localities = (await getSeoSitemap().catch(() => null))?.localities.filter((l) => l.city === city) ?? [];
  if (!localities.length) return null;

  const tabs = [
    { slug: undefined as string | undefined, name: "All", href: `/football/${city}` },
    ...localities.map((l) => ({ slug: l.slug, name: l.name ?? l.slug, href: `/football/${city}/${l.slug}` })),
  ];

  return (
    <nav aria-label="Localities" className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto [scrollbar-width:none]">
      {/* py-2.5: the nav scrolls sideways, which also clips vertically, so leave room for the lift and glow. */}
      <ul className="flex w-max gap-2 py-1.5 sm:py-2.5">
        {tabs.map((t) => {
          const on = t.slug === active;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`block whitespace-nowrap rounded-full border px-3.5 py-1.5 sm:px-3 sm:py-1 text-xs font-medium transition-all duration-200 ease-out hover:shadow-[0_6px_14px_rgba(0,0,0,0.5),0_0_12px_rgba(255,255,255,0.1)] motion-safe:hover:-translate-y-1 active:translate-y-0 active:scale-95 ${
                  on
                    ? "border-[#f4efe8] bg-[#f4efe8] text-black"
                    : "border-white/10 bg-[#141414] text-zinc-300 hover:border-[#f4efe8]/60 hover:text-[#f4efe8]"
                }`}
              >
                {t.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
