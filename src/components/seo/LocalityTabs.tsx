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
      <ul className="flex w-max gap-2 py-1">
        {tabs.map((t) => {
          const on = t.slug === active;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`block whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  on
                    ? "border-[#c8f135] bg-[#c8f135] text-black"
                    : "border-white/10 bg-[#141414] text-zinc-300 hover:border-[#c8f135]/60 hover:text-white"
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
