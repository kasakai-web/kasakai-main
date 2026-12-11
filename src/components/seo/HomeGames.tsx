"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { GameCardData } from "@/utils/seoData";
import { GameGrid } from "./GameCard";

type CityGames = { slug: string; label: string; upcomingCount: number; games: GameCardData[] };

/** "Upcoming in <city>" with the mock's city toggle. Every city's cards are in
 *  the server HTML; the toggle only picks which one shows. */
export function HomeGames({ cities }: { cities: CityGames[] }) {
  // Open on the city with the most games ahead.
  const [slug, setSlug] = useState(() => [...cities].sort((a, b) => b.upcomingCount - a.upcomingCount)[0]?.slug);
  const city = cities.find((c) => c.slug === slug) || cities[0];
  if (!city) return null;

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Upcoming in {city.label}</h2>
          <p className="mt-1.5 text-sm text-zinc-400">No team needed. Choose a game and show up.</p>
        </div>
        <div role="tablist" className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#141414] p-1 self-start sm:self-auto">
          {cities.map((c) => (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={c.slug === city.slug}
              onClick={() => setSlug(c.slug)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                c.slug === city.slug ? "bg-[#f4efe8] text-black font-bold" : "text-zinc-400 hover:text-[#f4efe8]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
      {city.games.length ? (
        <GameGrid games={city.games} />
      ) : (
        <p className="rounded-xl border border-white/10 bg-[#141414] p-6 text-sm text-zinc-400">
          No open games in {city.label} right now — new games are added every week.
        </p>
      )}
      <div className="mt-8 flex justify-center">
        <Link
          href={`/football/${city.slug}`}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-[#f4efe8] hover:bg-white/10"
        >
          View all {city.label} games & localities <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}
