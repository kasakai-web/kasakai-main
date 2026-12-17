"use client";

import { useRef } from "react";
import Link from "next/link";
import { AlarmClock, CalendarDays, ChevronRight, Clock, Footprints, MapPin, Navigation, Repeat, Timer, Users, X } from "lucide-react";
import type { GameCardData } from "@/utils/seoData";
import { BookButton } from "./BookButton";

/**
 * "View details" on an SEO game card: a colour-coded popup with the game's timings, price and
 * spots, then links on to the venue page, the locality page and directions. No player list
 * (the public pages never carry player identities).
 */
export function GameDetails({ game, openId }: { game: GameCardData; openId?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const full = game.spotsLeft <= 0;
  const almostFull = game.spotsLeft <= 3;
  const joined = Math.max(0, game.totalSlots - game.spotsLeft);
  const filledPct = game.totalSlots > 0 ? Math.min(100, (joined / game.totalSlots) * 100) : 0;

  return (
    <>
      {/* Covers the whole card (GameCard), so a tap anywhere opens details; the card's links and Book sit above it. */}
      <button
        id={openId}
        type="button"
        onClick={(e) => {
          // A quick tap ends before CSS :active can show, so play the press here, then open.
          const card = e.currentTarget.parentElement;
          if (!card || matchMedia("(prefers-reduced-motion: reduce)").matches) return ref.current?.showModal();
          card.animate([{ transform: "scale(1)" }, { transform: "scale(0.95)" }, { transform: "scale(1)" }], { duration: 220, easing: "ease-out" });
          setTimeout(() => ref.current?.showModal(), 180);
        }}
        aria-label={`View details: ${game.title}`}
        className="absolute inset-0 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-[#f4efe8]"
      />

      <dialog
        ref={ref}
        aria-labelledby={`gd-${game.id}`}
        // A click on the backdrop lands on the <dialog> itself, so it closes.
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        className="kk-pop m-auto max-h-[90dvh] w-[min(94vw,520px)] overflow-y-auto rounded-3xl border border-white/15 bg-[#141414] p-0 text-[#f4efe8] backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        {/* Header: lime wash, tags, title, when */}
        <div className="relative bg-linear-to-br from-white/10 via-white/[0.03] to-transparent p-5 pb-4 sm:p-6 sm:pb-5">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Close"
            className="absolute right-4 top-4 rounded-full bg-black/40 p-1.5 text-zinc-300 transition motion-safe:hover:rotate-90 hover:bg-black/70 hover:text-[#f4efe8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="flex flex-wrap items-center gap-1.5 pr-10">
            <span className="rounded-md bg-[#f4efe8] px-2 py-0.5 font-mono text-[11px] font-black text-black">{game.format}</span>
            {game.dayTag && (
              <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${game.dayTag === "Today" ? "bg-[#ff7849]/20 text-[#ff7849]" : "bg-white/10 text-[#f4efe8]"}`}>
                {game.dayTag}
              </span>
            )}
            {game.isDaily && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#38bdf8]/15 px-2 py-0.5 text-[11px] font-bold text-[#38bdf8]">
                <Repeat className="h-3 w-3" aria-hidden="true" /> Daily
              </span>
            )}
            {game.listFee !== null && (
              <span className="rounded-md bg-[#f4efe8]/15 px-2 py-0.5 text-[11px] font-bold text-[#f4efe8]">🐦 Early bird</span>
            )}
          </div>
          <h3 id={`gd-${game.id}`} className="mt-3 text-xl font-extrabold leading-snug text-white">{game.title}</h3>
          <p className="mt-1 flex items-center gap-1.5 font-mono text-sm font-semibold text-[#f4efe8] tabular-nums">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            {game.dateLabel} · {game.timeLabel} – {game.endTimeLabel}
          </p>
        </div>

        <div className="space-y-4 p-5 pt-4 sm:p-6 sm:pt-4">
          {/* Timings, one colour each */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: Clock, label: "Kick-off", value: game.timeLabel, tone: "border-white/15 bg-[#f4efe8]/10 text-[#f4efe8]" },
              { icon: Footprints, label: "Arrive by", value: game.arriveLabel, tone: "border-[#38bdf8]/30 bg-[#38bdf8]/10 text-[#38bdf8]" },
              { icon: Timer, label: "Duration", value: `${game.durationMins} min`, tone: "border-[#c084fc]/30 bg-[#c084fc]/10 text-[#c084fc]" },
            ].map(({ icon: Icon, label, value, tone }) => (
              <div key={label} className={`rounded-2xl border p-3 transition motion-safe:hover:-translate-y-0.5 ${tone}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                <div className="mt-2 text-[10px] font-bold uppercase tracking-wider opacity-80">{label}</div>
                <div className="mt-0.5 font-mono text-sm font-black text-[#f4efe8] tabular-nums">{value}</div>
              </div>
            ))}
          </div>

          {/* Price + spots */}
          <div className="flex items-stretch gap-2">
            <div className={`flex-1 rounded-2xl border p-3 ${game.listFee !== null ? "border-[#ff5a36]/30 bg-[#ff5a36]/10" : "border-white/10 bg-[#0e0e0e]"}`}>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Price</div>
              <div className="mt-0.5 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-xl font-black text-[#f4efe8]">
                  {game.fee > 0 ? <><span className="mr-0.5 text-base">₹</span>{game.fee}</> : "Free"}
                </span>
                {game.listFee !== null && (
                  <s className="text-sm font-bold text-zinc-300 decoration-[#ff5a36] decoration-2">
                    <span className="sr-only">was </span>₹{game.listFee}
                  </s>
                )}
              </div>
              {game.earlyUntil && (
                <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-[#ff5a36]">
                  <AlarmClock className="h-3 w-3 shrink-0" aria-hidden="true" /> Till {game.earlyUntil}
                </div>
              )}
            </div>
            <div className={`flex-1 rounded-2xl border p-3 ${almostFull ? "border-[#ff7849]/30 bg-[#ff7849]/10" : "border-white/10 bg-[#0e0e0e]"}`}>
              <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                <Users className="h-3 w-3" aria-hidden="true" /> Spots
              </div>
              <div className={`mt-0.5 text-xl font-black ${almostFull ? "text-[#ff7849]" : "text-[#f4efe8]"}`}>
                {full ? "Full" : <><span className="font-mono tabular-nums">{game.spotsLeft}</span> <span className="text-sm font-bold">left</span></>}
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className={`h-full rounded-full ${almostFull ? "bg-[#ff5a36]" : "bg-[#f4efe8]"}`} style={{ width: `${filledPct}%` }} />
              </div>
              <div className="mt-1 text-[11px] text-zinc-400 tabular-nums">
                {joined > 0 ? `${joined} of ${game.totalSlots} joined` : "Be the first to join"}
              </div>
            </div>
          </div>

          {/* Where: venue page, locality page, directions */}
          {game.venue && (
            <Link
              href={`/venue/${game.venue.slug}`}
              className="group/venue flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0e0e0e] p-3 transition hover:border-[#f4efe8]/60 hover:bg-[#f4efe8]/5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4efe8]/15 text-[#f4efe8]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold text-[#f4efe8]">{game.venue.name}</span>
                {game.venue.address && <span className="block truncate text-xs text-zinc-400">{game.venue.address}</span>}
              </span>
              <span className="flex shrink-0 items-center text-xs font-bold text-[#f4efe8]">
                Venue <ChevronRight className="h-4 w-4 transition motion-safe:group-hover/venue:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          )}
          {(game.locality || game.venue?.mapsUrl) && (
            <div className="flex flex-wrap gap-2">
              {game.locality && (
                <Link
                  href={game.locality.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#38bdf8]/40 bg-[#38bdf8]/10 px-3 py-1.5 text-xs font-bold text-[#38bdf8] transition hover:bg-[#38bdf8] hover:text-black"
                >
                  More games in {game.locality.name} <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
              {game.venue?.mapsUrl && (
                <a
                  href={game.venue.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#c084fc]/40 bg-[#c084fc]/10 px-3 py-1.5 text-xs font-bold text-[#c084fc] transition hover:bg-[#c084fc] hover:text-black"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" /> Directions
                </a>
              )}
            </div>
          )}
          {game.venue?.description && <p className="text-xs sm:text-sm leading-relaxed text-zinc-300">{game.venue.description}</p>}
        </div>

        {/* Stays in view while the details scroll */}
        <div className="sticky bottom-0 flex items-center gap-2.5 border-t border-white/10 bg-[#141414]/95 p-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="rounded-2xl border border-white/15 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:border-white/30 hover:text-[#f4efe8]"
          >
            Close
          </button>
          <div className="flex flex-1 justify-end [&>a]:flex-1">
            <BookButton gameId={game.id} full={full} pill signedOutLabel="Log in to book" />
          </div>
        </div>
      </dialog>
    </>
  );
}
