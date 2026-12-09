"use client";

import { useRef } from "react";
import { MapPin, X } from "lucide-react";
import type { GameCardData } from "@/utils/seoData";
import { BookButton } from "./BookButton";

/**
 * "View details" on an SEO game card: a medium popup with the game's timings,
 * a summary built from real data and the venue's description. No player list
 * (the public pages never carry player identities).
 */
export function GameDetails({ game }: { game: GameCardData }) {
  const ref = useRef<HTMLDialogElement>(null);
  const full = game.spotsLeft <= 0;
  const summary = [
    game.format,
    `${game.durationMins} min`,
    game.fee > 0 ? (game.listFee !== null ? `₹${game.fee} early bird (was ₹${game.listFee})` : `₹${game.fee}`) : null,
    full ? "Full · waitlist open" : `${game.spotsLeft} ${game.spotsLeft === 1 ? "spot" : "spots"} left`,
  ].filter(Boolean).join(" · ");

  return (
    <>
      {/* Covers the whole card (GameCard), so a tap anywhere opens details; the card's links and Book sit above it. */}
      <button
        type="button"
        onClick={(e) => {
          // A quick tap ends before CSS :active can show, so play the press here, then open.
          const card = e.currentTarget.parentElement;
          if (!card || matchMedia("(prefers-reduced-motion: reduce)").matches) return ref.current?.showModal();
          card.animate([{ transform: "scale(1)" }, { transform: "scale(0.95)" }, { transform: "scale(1)" }], { duration: 220, easing: "ease-out" });
          setTimeout(() => ref.current?.showModal(), 180);
        }}
        aria-label={`View details: ${game.title}`}
        className="absolute inset-0 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-[#c8f135]"
      />

      <dialog
        ref={ref}
        aria-labelledby={`gd-${game.id}`}
        // A click on the backdrop lands on the <dialog> itself, so it closes.
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        className="kk-pop m-auto w-[min(92vw,480px)] rounded-xl border border-white/10 bg-[#141414] p-0 text-[#f4efe8] backdrop:bg-black/70"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <h3 id={`gd-${game.id}`} className="text-xl font-bold leading-snug text-white">{game.title}</h3>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close"
              className="rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 rounded-lg border border-white/10 bg-[#0e0e0e] p-4 font-mono text-sm tabular-nums">
            <div className="font-semibold text-[#c8f135]">
              {game.dateLabel} · {game.timeLabel} – {game.endTimeLabel}
            </div>
            <div className="mt-1 text-zinc-400">Arrive by {game.arriveLabel}</div>
            <div className="mt-2 text-white">{summary}</div>
            {game.earlyNote && <div className="mt-1 text-xs text-[#c8f135]/80">🐦 {game.earlyNote}</div>}
          </div>

          {game.venue && (
            <div className="mt-4 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c8f135]" aria-hidden="true" />
                <div>
                  <a href={`/venue/${game.venue.slug}`} className="font-semibold text-white hover:text-[#c8f135]">
                    {game.venue.name}
                  </a>
                  {game.venue.address && <div className="text-zinc-400">{game.venue.address}</div>}
                  {game.venue.mapsUrl && (
                    <a
                      href={game.venue.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="text-xs text-[#c8f135] underline underline-offset-4"
                    >
                      Open in Google Maps
                    </a>
                  )}
                </div>
              </div>
              {game.venue.description && <p className="mt-3 leading-relaxed text-zinc-300">{game.venue.description}</p>}
            </div>
          )}

          <div className="mt-6 flex gap-2.5">
            <div className="flex-[1.2]">
              <BookButton gameId={game.id} full={full} signedOutLabel="Log in to book" />
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="flex-1 rounded-lg border border-white/15 px-3 py-2.5 text-xs font-semibold text-zinc-300 hover:border-white/30 hover:text-white"
            >
              Close
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
