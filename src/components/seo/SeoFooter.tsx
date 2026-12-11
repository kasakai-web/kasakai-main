import Link from "next/link";
import { ChevronDown } from "lucide-react";
import "./seo.css";
import { CONTACT_EMAIL } from "@/config/landing";
import { getCityPage, getSeoSitemap } from "@/utils/seoData";

// The mock's footer, keeping what the old one is there for: the operating
// company's legal name, the policy links and the analytics disclosure.
const COLUMNS = [
  { title: "Play", links: [["Mumbai", "/football/mumbai"], ["Gurgaon", "/football/gurgaon"], ["Passes", "/passes"]] },
  { title: "Kasa Kai", links: [["About us", "/about"], ["Install the app", "/install"], ["Log in", "/login?role=player"]] },
  { title: "Policies", links: [["Privacy Policy", "/privacy"], ["Terms & Conditions", "/terms"], ["Refund Policy", "/refund-policy"]] },
];

// Per city, a "Football in <city>" column of every locality page and a
// "Turfs in <city>" column of every venue page: sitewide links, so Google finds
// and weights them. Both reads are cached (seoData), so no extra backend load.
async function localityColumns() {
  try {
    const map = await getSeoSitemap();
    const cityPages = await Promise.all(map.cities.map((c) => getCityPage(c.slug).catch(() => null)));
    return map.cities.flatMap((c, i) => [
      {
        title: `Football in ${c.name ?? c.slug}`,
        links: map.localities
          .filter((l) => l.city === c.slug)
          .map((l) => [l.name ?? l.slug, `/football/${c.slug}/${l.slug}`]),
      },
      {
        title: `Turfs in ${c.name ?? c.slug}`,
        links: (cityPages[i]?.venues ?? []).map((v) => [v.name, `/venue/${v.slug}`]),
      },
    ]).filter((c) => c.links.length);
  } catch {
    return []; // backend down: footer still renders, just without these columns
  }
}

export async function SeoFooter() {
  const columns = [...(await localityColumns()), ...COLUMNS];
  return (
    <footer className={`font-sans border-t border-white/10 bg-[#090909] text-zinc-200`}>
      <div className="px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-6 sm:space-y-8">
        <div className="grid gap-y-0 sm:gap-y-6">
          <div className="pb-4 sm:pb-0 space-y-3">
            <div className="font-display text-lg font-extrabold text-[#f4efe8]">
              KASA <span className="text-[#f4efe8]">KAI</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed">Community football in Mumbai and Gurgaon. Come solo, play every week.</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="kk-link text-sm text-zinc-200 hover:text-white">{CONTACT_EMAIL}</a>
          </div>
          {columns.map((col) => (
            // Phones: each column folds (accordion) so the footer isn't a page of links; sm+ always open (seo.css).
            // Links stay in the HTML either way, so Google still follows them.
            <details key={col.title} className="kk-foot-col border-t border-white/10 sm:border-0">
              <summary className="flex cursor-pointer list-none items-center justify-between py-3 sm:py-0 sm:pb-3 sm:cursor-default text-xs font-bold uppercase tracking-wider text-zinc-300 [&::-webkit-details-marker]:hidden">
                {col.title}
                <ChevronDown className="kk-foot-chev h-4 w-4 transition-transform sm:hidden" aria-hidden="true" />
              </summary>
              {/* One wrapping line per section, links split by thin bars. */}
              <ul className="flex flex-wrap gap-y-2 pb-4 sm:pb-0 text-sm">
                {col.links.map(([label, href]) => (
                  <li key={href} className="mr-2 border-r border-white/25 pr-2 leading-4 last:border-0">
                    <Link href={href} className="hover:text-white hover:underline underline-offset-4">{label}</Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
        <div className="border-t border-white/10 pt-6 space-y-3 text-xs">
          <p>
            © {new Date().getFullYear()} Kasa Kai. All rights reserved. Kasa Kai is operated by TDKR Technologies Private Limited.
          </p>
          <p className="max-w-3xl leading-relaxed text-zinc-400">
            We use Microsoft Clarity and Google Analytics to see how you use our website (pages visited, clicks, scrolling and
            session recordings) so we can improve it. By using this site, you agree that we, Microsoft and Google can collect and
            use this data. Our{" "}
            <Link href="/privacy#cookies" className="underline hover:text-white">Privacy Policy</Link> has more details.
          </p>
        </div>
      </div>
    </footer>
  );
}
