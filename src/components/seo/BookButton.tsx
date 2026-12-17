"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronRight } from "lucide-react";
import { useIsLoggedIn } from "@/hooks/useIsLoggedIn";
import { LoginDialog } from "./LoginDialog";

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
  card = false,
}: {
  gameId: string;
  full: boolean;
  signedOutLabel?: string;
  /** The outlined "Book spot ›" button (details popup) instead of the full-width button. */
  pill?: boolean;
  /** The game card's "⚽ Book" button (old dashboard card's .card-btn, seo.css). */
  card?: boolean;
}) {
  const isLoggedIn = useIsLoggedIn();
  const ref = useRef<HTMLDialogElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  // The login flow mounts only while the popup is open, so a page of cards doesn't run one per card.
  const [open, setOpen] = useState(false);
  // The sheet stays mounted once used, so its result toast outlives the sheet.
  const [sheetUsed, setSheetUsed] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const openSheet = () => {
    // Book inside the details popup: an open <dialog> sits above the sheet and blocks it, so close it first.
    linkRef.current?.closest("dialog")?.close();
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
        ref={linkRef}
        href={href}
        rel="nofollow"
        onClick={(e) => {
          e.preventDefault();
          if (isLoggedIn) return openSheet();
          setOpen(true);
          ref.current?.showModal();
        }}
        className={
          card
            ? `card-btn ${full ? "waitlist-btn" : "signup-btn"} relative z-10`
            : pill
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
          : card
            ? full ? "📋 Join Waitlist" : "⚽ Book"
            : pill
            ? <>{full ? "Join waitlist" : "Book spot"}<ChevronRight className="h-4 w-4" aria-hidden="true" /></>
            : full ? "Join Waitlist" : "Book Spot"}
      </a>

      {!isLoggedIn && (
        <LoginDialog
          dialogRef={ref}
          open={open}
          onClosed={() => setOpen(false)}
          onDone={openSheet}
          targetGame={gameId}
          label="Log in to book"
        />
      )}

      {sheetUsed && <SeoBookingSheet gameId={gameId} open={sheetOpen} onClose={() => setSheetOpen(false)} />}
    </>
  );
}
