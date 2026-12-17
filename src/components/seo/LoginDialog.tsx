"use client";

import { Suspense, type RefObject } from "react";
import { X } from "lucide-react";
import { AuthFlow } from "@/components/auth/AuthFlow";

/**
 * The /login flow in a popup over the current page (Book buttons and the nav's Log in).
 * The opener calls dialogRef.current.showModal() and sets `open`, so AuthFlow mounts
 * only while the popup is up; onClosed runs after the fade-out (seo.css .kk-pop).
 */
export function LoginDialog({
  dialogRef,
  open,
  onClosed,
  onDone,
  targetGame,
  label = "Log in",
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  open: boolean;
  onClosed: () => void;
  onDone: () => void;
  targetGame?: string;
  label?: string;
}) {
  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onClose={() => {
        // After the fade-out, unless it was reopened meanwhile.
        setTimeout(() => !dialogRef.current?.open && onClosed(), 250);
        // AuthFlow saved the game for after login; a closed popup must not send a later login there.
        localStorage.removeItem("targetGameId");
      }}
      // No backdrop-click close: a stray tap would throw away a half-filled signup.
      // No frame of its own: the login form's card is the popup, with the close button in its corner.
      className="kk-pop m-auto max-h-[92dvh] w-[min(94vw,460px)] overflow-y-auto border-0 bg-transparent p-0 text-[#f4efe8] backdrop:bg-black/70"
    >
      <div className="relative">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-[#f4efe8]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        {open && (
          <Suspense fallback={<div className="text-center text-sm text-zinc-400">Loading...</div>}>
            <AuthFlow
              targetGame={targetGame}
              onDone={() => {
                dialogRef.current?.close();
                onDone();
              }}
            />
          </Suspense>
        )}
      </div>
    </dialog>
  );
}
