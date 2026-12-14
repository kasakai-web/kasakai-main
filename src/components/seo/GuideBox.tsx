import type { ReactNode } from "react";

/** The intro box at the top of every Discover page (city, locality, venue): one place for its look. */
export function GuideBox({ children }: { children: ReactNode }) {
  return <section className="rounded-xl border border-white/10 bg-[#141414] p-[5px] space-y-3 sm:space-y-4">{children}</section>;
}

/**
 * Collapsed to two lines with "Read more" (seo.css .kk-more); the full text stays in the HTML for Google.
 * children = the page's other details (address, formats, price…), shown only once opened.
 */
export function ReadMore({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <details className="kk-more max-w-2xl">
      <summary className="block">
        <span className="kk-more-text block text-xs sm:text-base leading-snug sm:leading-relaxed text-zinc-300">{text}</span>
        <span className="kk-more-toggle mt-1 inline-block text-xs font-bold text-[#f4efe8] underline underline-offset-4" aria-hidden="true" />
      </summary>
      {children && <div className="mt-2 space-y-1.5 text-xs text-zinc-400">{children}</div>}
    </details>
  );
}
