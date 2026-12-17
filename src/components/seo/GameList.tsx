"use client";

import { useMemo, useState } from "react";
import GameFilters from "@/components/dashboard/GameFilters";
import { EMPTY_FILTERS, clearFilters, type BrowseFilters } from "@/utils/browse";
import type { GameCardData } from "@/utils/seoData";
import { facetsOf, filterGames, istToday } from "@/utils/seoFilters";
import { GameGrid } from "./GameCard";

/**
 * Upcoming games with the dashboard's filter bar (date strip, time, format,
 * price, spots, sort). The full list is in the server-rendered HTML; the
 * filters only hide and reorder cards in the browser.
 */
export function GameList({ games, areaName }: { games: GameCardData[]; areaName: string }) {
  const [filters, setFilters] = useState<BrowseFilters>(EMPTY_FILTERS);
  // Read in the browser on each change, so a page cached overnight still means today by "Today".
  const today = istToday();
  const shown = useMemo(() => filterGames(games, filters, today), [games, filters, today]);
  const facets = useMemo(() => facetsOf(games, filters, today), [games, filters, today]);

  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <GameFilters filters={filters} facets={facets} onChange={setFilters} resultCount={shown.length} />
      </div>
      <p className="text-xs text-zinc-400 tabular-nums">
        {shown.length} upcoming {shown.length === 1 ? "game" : "games"} in {areaName}
      </p>
      {shown.length ? (
        <GameGrid games={shown} />
      ) : (
        <div className="rounded-xl border border-white/10 bg-[#141414] p-4 sm:p-5 text-xs sm:text-sm text-zinc-400">
          No games match these filters.{" "}
          <button type="button" className="font-semibold text-[#f4efe8] hover:underline" onClick={() => setFilters(clearFilters(filters))}>
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
