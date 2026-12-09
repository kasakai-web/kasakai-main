import "./seo.css";
import { SeoNav } from "./SeoNav";
import { SeoFooter } from "./SeoFooter";
import { jsonLd } from "@/utils/seoData";

/**
 * Page frame for the home page and the SEO pages: the mock's navbar, dark
 * theme and footer, plus the page's structured data. `bare` hands the page
 * full-width sections (the home page) instead of one padded column.
 */
export function SeoShell({ children, ld, bare = false }: { children: React.ReactNode; ld: unknown[]; bare?: boolean }) {
  return (
    <div className={`seo font-sans`}>
      {ld.map((item, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(item) }} />
      ))}
      <SeoNav />
      {bare ? <main>{children}</main> : <main className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 space-y-12">{children}</main>}
      <SeoFooter />
    </div>
  );
}
