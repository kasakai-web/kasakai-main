"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

// Shows once the visitor has scrolled past this many pixels, not straight away.
const SHOW_AFTER = 400;

/** Bottom-right "back to top" button for the SEO pages: fades in after a short scroll, glides up on click. */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > SHOW_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const toTop = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  };
  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      // inert while hidden: no clicks, no tab stop, hidden from screen readers.
      inert={!show}
      className={`fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-4 sm:bottom-6 sm:right-6 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#141414]/70 text-[#f4efe8] backdrop-blur-md transition-all duration-200 ease-out hover:bg-[#141414]/90 hover:shadow-[0_6px_14px_rgba(0,0,0,0.5),0_0_12px_rgba(255,255,255,0.1)] motion-safe:hover:-translate-y-1 active:scale-95 ${
        show ? "opacity-100" : "opacity-0 motion-safe:translate-y-3"
      }`}
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
