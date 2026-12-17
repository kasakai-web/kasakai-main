import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./seo.css";
import { SeoNav } from "./SeoNav";
import { SeoFooter } from "./SeoFooter";
import { BackToTop } from "./BackToTop";
import { jsonLd } from "@/utils/seoData";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], display: "swap" });
// These pages only: Plus Jakarta Sans for all text (globals.css --cond/--body), JetBrains Mono for
// numbers (--mono). Set on <body> because the filter sheet portals there, outside .seo.
const fontVars = `body:has(.seo){--cond:${jakarta.style.fontFamily};--body:${jakarta.style.fontFamily};--mono:${jetbrains.style.fontFamily}}`;

/**
 * Page frame for the home page and the SEO pages: the mock's navbar, dark
 * theme and footer, plus the page's structured data. `bare` hands the page
 * full-width sections (the home page) instead of one padded column.
 */
export function SeoShell({ children, ld, bare = false }: { children: React.ReactNode; ld: unknown[]; bare?: boolean }) {
  return (
    <div className={`seo font-sans`}>
      <style>{fontVars}</style>
      {ld.map((item, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(item) }} />
      ))}
      <SeoNav />
      {bare ? <main>{children}</main> : <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-3 pb-6 sm:pt-5 sm:pb-10 space-y-3 sm:space-y-4">{children}</main>}
      <SeoFooter />
      <BackToTop />
    </div>
  );
}
