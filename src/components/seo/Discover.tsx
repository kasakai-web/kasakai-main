"use client";

import { useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { MapPin, X } from "lucide-react";
import { getStoredMetro, rememberMetro } from "@/utils/browse";

// shortcut: the two cities are hard-coded; derive from /seo/sitemap when a third city launches.
// `metro` is the dashboard's city setting (shared, so both open on the same city); `href` the public city page.
const CITIES = [
  { metro: "mumbai", label: "Mumbai", href: "/football/mumbai" },
  { metro: "delhi-ncr", label: "Gurgaon / Delhi NCR", href: "/football/gurgaon" },
];

/**
 * "Discover": takes a visitor to their city's games. With no city chosen yet
 * (first visit) it asks first; `alwaysAsk` makes it a "Change city" button.
 */
export function Discover({
  label,
  className,
  alwaysAsk = false,
  onNavigate,
}: {
  label: ReactNode;
  className?: string;
  alwaysAsk?: boolean;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);

  const go = (href: string) => {
    router.push(href);
    onNavigate?.();
  };

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          const known = !alwaysAsk && CITIES.find((c) => c.metro === getStoredMetro());
          if (known) go(known.href);
          else ref.current?.showModal();
        }}
      >
        {label}
      </button>

      <dialog
        ref={ref}
        aria-labelledby="discover-title"
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        className="kk-pop m-auto w-[min(92vw,400px)] rounded-xl border border-white/10 bg-[#141414] p-0 text-[#f4efe8] backdrop:bg-black/70"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="discover-title" className="text-lg font-bold text-white">Where do you want to play?</h2>
              <p className="mt-1 text-xs text-zinc-400">We&apos;ll show you the games in your city.</p>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close"
              className="rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-[#f4efe8]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-5 grid gap-2.5">
            {CITIES.map((c) => (
              <button
                key={c.metro}
                type="button"
                onClick={() => {
                  rememberMetro(c.metro);
                  ref.current?.close();
                  go(c.href);
                }}
                className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#0e0e0e] px-4 py-3 text-left text-sm font-semibold text-[#f4efe8] hover:border-[#f4efe8]/60 hover:text-[#f4efe8] transition-colors"
              >
                <MapPin className="h-4 w-4 shrink-0 text-[#f4efe8]" aria-hidden="true" />
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
