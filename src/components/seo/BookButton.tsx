"use client";

import { Suspense, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronRight, X } from "lucide-react";
import { useIsLoggedIn } from "@/hooks/useIsLoggedIn";
import { AuthFlow } from "@/components/auth/AuthFlow";

// The dashboard's booking sheet, fetched only when someone presses Book.
const SeoBookingSheet = dynamic(() => import("./SeoBookingSheet"), { ssr: false });

/**
 * Book on an SEO page game card. A signed-in player gets the booking sheet
 * right here. A visitor logs in in a popup over this page (the same flow as
 * /login) and then gets the sheet. The href stays as the no-JS fallback.
 */
export function BookButton({
  gameId,
  full,
  signedOutLabel,
  pill = false,
}: {
  gameId: string;
  full: boolean;
  signedOutLabel?: string;
  /** The game card's outlined "Book spot ›" button instead of the full-width button. */
  pill?: boolean;
}) {
  const isLoggedIn = useIsLoggedIn();
  const ref = useRef<HTMLDialogElement>(null);
  // The login flow mounts only while the popup is open, so a page of cards doesn't run one per card.
  const [open, setOpen] = useState(false);
  // The sheet stays mounted once used, so its result toast outlives the sheet.
  const [sheetUsed, setSheetUsed] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const openSheet = () => {
    setSheetUsed(true);
    setSheetOpen(true);
  };
  const target = `/dashboard?openGame=${encodeURIComponent(gameId)}`;
  const href = isLoggedIn
    ? target
    : `/login?role=player&targetGame=${encodeURIComponent(gameId)}&redirect=${encodeURIComponent(target)}`;

  return (
    <>
      <a
        href={href}
        rel="nofollow"
        onClick={(e) => {
          e.preventDefault();
          if (isLoggedIn) return openSheet();
          setOpen(true);
          ref.current?.showModal();
        }}
        className={
          pill
            ? `relative z-10 inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border px-5 py-3 text-sm font-extrabold [word-spacing:0.2em] transition-all duration-200 ease-out motion-safe:hover:-translate-y-1 motion-safe:hover:scale-[1.04] active:scale-95 motion-safe:active:translate-y-0 ${
                full
                  ? "border-amber-500/50 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 hover:shadow-[0_8px_20px_rgba(0,0,0,0.5),0_0_16px_rgba(245,158,11,0.4)]"
                  : "border-[#c8f135] bg-[#c8f135] text-black hover:bg-[#d4f55c] hover:shadow-[0_8px_20px_rgba(0,0,0,0.5),0_0_16px_rgba(200,241,53,0.35)]"
              }`
            : full
              ? "inline-flex w-full items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-xs font-bold text-amber-400 hover:bg-amber-500/20 transition-colors"
              : "inline-flex w-full items-center justify-center rounded-lg bg-[#c8f135] px-3 py-2.5 text-xs font-bold text-black hover:bg-[#d6ff4a] transition-colors"
        }
      >
        {!isLoggedIn && signedOutLabel
          ? signedOutLabel
          : pill
            ? <>{full ? "Join waitlist" : "Book spot"}<ChevronRight className="h-4 w-4" aria-hidden="true" /></>
            : full ? "Join Waitlist" : "Book Spot"}
      </a>

      {!isLoggedIn && (
        <dialog
          ref={ref}
          aria-label="Log in to book"
          onClose={() => {
            // After the fade-out (seo.css .kk-pop), unless it was reopened meanwhile.
            setTimeout(() => !ref.current?.open && setOpen(false), 250);
            // AuthFlow saved this game for after login; a closed popup must not send a later login there.
            localStorage.removeItem("targetGameId");
          }}
          // No backdrop-click close: a stray tap would throw away a half-filled signup.
          className="kk-pop m-auto max-h-[92vh] w-[min(94vw,460px)] overflow-y-auto rounded-xl border border-white/10 bg-[var(--black)] p-0 text-[#f4efe8] backdrop:bg-black/70"
        >
          <div className="flex justify-end px-3 pt-3">
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close"
              className="rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="px-5 pb-6 sm:px-6">
            {open && (
              <Suspense fallback={<div className="text-center text-sm text-zinc-400">Loading...</div>}>
                <AuthFlow
                  targetGame={gameId}
                  onDone={() => {
                    ref.current?.close();
                    openSheet();
                  }}
                />
              </Suspense>
            )}
          </div>
        </dialog>
      )}

      {sheetUsed && <SeoBookingSheet gameId={gameId} open={sheetOpen} onClose={() => setSheetOpen(false)} />}
    </>
  );
}
