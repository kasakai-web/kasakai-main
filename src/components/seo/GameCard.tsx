import Link from "next/link";
import { AlarmClock, Calendar, Clock, MapPin, Repeat } from "lucide-react";
import type { GameCardData } from "@/utils/seoData";
import { BookButton } from "./BookButton";
import { GameDetails } from "./GameDetails";

/**
 * One upcoming game, as a ticket (the "new ui" design): date block + kick-off + format,
 * venue, chips, how full, then a torn edge with the price and Book. A tap anywhere opens details.
 * No booked strip or "played with you before" row: the public pages never carry player identities.
 */
export function GameCard({ game }: { game: GameCardData }) {
  const full = game.spotsLeft <= 0;
  const almostFull = game.spotsLeft <= 3;
  const joined = Math.max(0, game.totalSlots - game.spotsLeft);
  const filledPct = game.totalSlots > 0 ? Math.min(100, (joined / game.totalSlots) * 100) : 0;
  // "N spots left" only once the game is half full: before that it reads as "empty", not "hurry".
  const showSpotsLeft = full || filledPct >= 50;
  // dayKey is the IST "YYYY-MM-DD", so reading it as UTC gives the IST weekday on server and browser alike.
  const day = new Date(`${game.dayKey}T00:00:00Z`);
  const weekday = day.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }).toUpperCase();
  const [clock, ampm] = game.timeLabel.split(" ");

  return (
    <article className="group relative flex min-w-0 flex-col rounded-2xl sm:rounded-3xl border border-[#c8f135]/30 bg-[#141414] shadow-lg transition-all duration-300 ease-out hover:z-20 hover:border-[#c8f135] hover:shadow-[0_20px_48px_rgba(0,0,0,0.7),0_0_40px_rgba(200,241,53,0.35)] motion-safe:hover:-translate-y-1.5 motion-safe:hover:scale-[1.02] active:border-[#c8f135] active:duration-100 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.97]">
      <GameDetails game={game} />

      <div className="flex-1 p-4 sm:p-5">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-1.5 border border-white/10 bg-[#0e0e0e] font-mono leading-none">
            <span className="text-xs leading-none font-black tracking-wider text-[#c8f135]">{weekday}</span>
            <span className="mt-1 text-2xl leading-none font-black text-[#f4efe8] tabular-nums">{day.getUTCDate()}</span>
          </div>
          <div className="min-w-0 flex-1 font-mono text-2xl font-black tracking-tight text-[#f4efe8] tabular-nums">
            {clock}
            {ampm && <span className="ml-1 text-sm font-black text-[#c8f135]">{ampm}</span>}
          </div>
          {/* Same width as the date box, and stretched to its height. */}
          <div className="flex w-14 shrink-0 flex-col items-center justify-center self-stretch rounded-xl border border-white/10 bg-[#0e0e0e] text-center">
            <div className="font-mono text-base leading-none font-black text-[#c8f135]">{game.format}</div>
            <div className="mt-1.5 text-[9px] leading-none font-bold tracking-wider text-zinc-500">FORMAT</div>
          </div>
        </div>

        <h3 className="mt-3 sm:mt-4 flex items-center gap-2 text-lg font-extrabold leading-tight tracking-tight text-white">
          <MapPin className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          {game.venue ? (
            <Link href={`/venue/${game.venue.slug}`} className="kk-link relative z-10 -mb-1 truncate pb-1 transition-colors hover:text-[#c8f135]">
              {game.venue.name}
            </Link>
          ) : (
            <span className="truncate">{game.title}</span>
          )}
        </h3>
        {game.locality && (
          <Link
            href={game.locality.href}
            className="kk-link relative z-10 ml-6 mt-0.5 inline-block text-xs text-zinc-400 underline-offset-4 hover:text-[#c8f135] hover:underline"
          >
            {game.locality.name}
          </Link>
        )}

        <div className="mt-2.5 sm:mt-3 flex flex-wrap items-center gap-1.5">
          {game.listFee !== null && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#c8f135]/50 bg-[#c8f135]/10 px-2 py-0.5 text-[11px] font-bold text-[#c8f135]">
              <span aria-hidden="true">🐦</span> Early bird
            </span>
          )}
          {game.dayTag && (
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                game.dayTag === "Today"
                  ? "border-[#ff7849]/50 text-[#ff7849]"
                  : "border-[#a3e635]/40 text-[#a3e635]"
              }`}
            >
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {game.dayTag}
            </span>
          )}
          {game.isDaily && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#38bdf8]/40 px-2 py-0.5 text-[11px] font-medium text-[#38bdf8]">
              <Repeat className="h-3 w-3" aria-hidden="true" />
              Daily
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {game.durationMins} min
          </span>
          {typeof game.distanceKm === "number" && (
            <span className="rounded-md border border-[#c8f135]/30 px-2 py-0.5 font-mono text-[11px] font-bold text-[#c8f135] tabular-nums">
              {game.distanceKm} km
            </span>
          )}
        </div>

        {/* Hidden until someone joins: an empty bar only says nobody's coming. */}
        {joined > 0 && (
        <div className="mt-3 sm:mt-4 rounded-xl sm:rounded-2xl border border-white/10 bg-[#0e0e0e] p-2.5 sm:p-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full ${almostFull ? "bg-[#ff5a36]" : "bg-[#c8f135]"}`}
              style={{ width: `${filledPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-zinc-400 tabular-nums">
            <span>{joined} of {game.totalSlots} joined</span>
            {showSpotsLeft && (
              <>
                <span className="text-zinc-600" aria-hidden="true">·</span>
                <span className={`font-bold ${almostFull ? "text-[#ff7849]" : "text-zinc-200"}`}>
                  {full ? "Full · waitlist open" : `${game.spotsLeft} ${game.spotsLeft === 1 ? "spot" : "spots"} left`}
                </span>
              </>
            )}
          </div>
        </div>
        )}
      </div>

      {/* Ticket tear: two notches in the page colour (seo.css body #090909) joined by a dashed line. */}
      <div className="relative" aria-hidden="true">
        <span className="absolute -left-[9px] top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-r border-[#c8f135]/30 bg-[#090909]" />
        <span className="absolute -right-[9px] top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-l border-[#c8f135]/30 bg-[#090909]" />
        <div className="mx-4 sm:mx-5 border-t border-dashed border-white/15" />
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:p-5">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-2xl font-black tracking-tight text-[#f4efe8]">
              {game.fee > 0 && <><span className="mr-0.5 text-lg">₹</span>{game.fee}</>}
            </span>
            {game.listFee !== null && (
              <s className="text-base font-bold text-zinc-300 decoration-[#ff5a36] decoration-2">
                <span className="sr-only">was </span>₹{game.listFee}
              </s>
            )}
          </div>
          {game.earlyUntil && (
            // One line always: a long date scrolls sideways (no scrollbar) instead of wrapping or widening the card.
            <p className="mt-1 flex items-center gap-1 overflow-x-auto whitespace-nowrap text-[11px] font-semibold text-[#ff5a36] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <AlarmClock className="h-3 w-3 shrink-0" aria-hidden="true" />
              Early bird till {game.earlyUntil}
            </p>
          )}
        </div>
        <BookButton gameId={game.id} full={full} pill />
      </div>
    </article>
  );
}

export function GameGrid({ games }: { games: GameCardData[] }) {
  // items-start: each card keeps its own height, so one with no joined bar is shorter.
  return (
    <div className="grid items-start gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {games.map((g) => <GameCard key={g.id} game={g} />)}
    </div>
  );
}
