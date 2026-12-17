"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { BookingModal, type BookingGuest, type BookingOutcome } from "@/components/dashboard/BookingModal";
import { Toast, useToast } from "@/components/ui/Toast";
import { useWalletTopUp } from "@/hooks/useWalletTopUp";
import { useWaitlistOffer } from "@/hooks/useWaitlistOffer";
import { buildApiUrl, getSession } from "@/utils/api";
import { postWithTopUp, bookingErrorMessage, isCapacityRefusal } from "@/utils/walletTopup";
import { isOfferRefusal, type OfferChoice } from "@/utils/offers";
import { formatRupees } from "@/utils/walletFunding";
// The sheet's styles. This file is loaded only when a signed-in player presses Book.
import "@/app/dashboard/dashboard.css";

type SheetGame = NonNullable<ComponentProps<typeof BookingModal>["game"]>;

/**
 * The dashboard's booking sheet, opened over an SEO page so a player books
 * without leaving it. Same sheet, same booking endpoints and wallet top-up as
 * PlayerGamesView's handleBook/handleConfirmBooking (standard seats only, no
 * host spots). Stays mounted after closing so the result toast can show.
 */
export default function SeoBookingSheet({ gameId, open, onClose }: { gameId: string; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { toast, showToast } = useToast();
  const { requestTopUp, topUpSheet } = useWalletTopUp();
  const { offerWaitlist, waitlistPrompt } = useWaitlistOffer();
  const [game, setGame] = useState<(SheetGame & { roster: any[] }) | null>(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [positions, setPositions] = useState<string[]>([]);
  const [paymentPhase, setPaymentPhase] = useState<"idle" | "topping-up" | "booking">("idle");

  const authed = (path: string) =>
    fetch(buildApiUrl(path), { headers: { Authorization: `Bearer ${getSession().token}` } }).then((r) => r.json());

  const fetchWallet = () =>
    authed("/players/me/wallet")
      .then((d) => d.success && setWalletBalance((d.data?.wallet?.availablePaise ?? d.data?.wallet?.balancePaise ?? 0) / 100))
      .catch(() => {});

  const close = () => {
    setGame(null);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetchWallet();
    authed("/players/me").then((d) => d.success && setPositions(d.data?.preferences?.positions || [])).catch(() => {});
    authed(`/api/v1/games/${gameId}`)
      .then((d) => {
        if (cancelled) return;
        if (!d.success || !d.data) throw new Error(d.message);
        const g = d.data;
        const spotsLeft = typeof g.spotsRemaining === "number" ? g.spotsRemaining : 0;
        // Same mapping as PlayerGamesView.handleBook (standard seat).
        setGame({
          id: g._id,
          _id: g._id,
          venue: `${g.turf?.name || "TBC"},${g.turf?.address?.city || "TBC"}`,
          date: new Date(g.scheduledAt).toISOString().split("T")[0],
          time: new Date(g.scheduledAt).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }),
          format: g.format,
          fee: g.feeInPaise / 100,
          cancellationFeeApplies: Boolean(g.backoutInfo?.active),
          spots: Math.max(0, spotsLeft),
          waitlist: spotsLeft <= 0,
          passEligible: Boolean(g.passEligible),
          passInfo: g.passInfo ?? null,
          offerInfo: g.offerInfo ?? null,
          codeOffers: g.codeOffers ?? [],
          // Early bird, as PlayerGamesView.handleBook: the own seat's price, and the
          // "you already used your early-bird seat" note for a player who cancelled one.
          seatFee: g.pricingInfo ? g.pricingInfo.currentPricePaise / 100 : undefined,
          earlyBirdUsed: Boolean(g.earlyBirdUsed),
          pricingInfo: g.pricingInfo ?? null,
          requiresApproval: Boolean(g.requiresApproval),
          roster: (g.registrations || [])
            .filter((r: any) => !["refunded", "forfeited"].includes(r.paymentStatus) && !r.optedOut)
            .map((r: any) =>
              r.plusOneName
                ? { id: `guest:${r.plusOneName}`, name: r.plusOneName, isGuest: true }
                : { id: String(r.player?._id || r.player || ""), name: r.player?.name || "Player" })
            .filter((r: any, i: number, all: any[]) => r.id && r.id !== "guest:" && all.findIndex((x) => x.id === r.id) === i),
        });
      })
      .catch((err) => {
        if (cancelled) return;
        showToast("error", "Couldn't open booking", err?.message || "Please try again.");
        onClose();
      });
    return () => { cancelled = true; };
  }, [open, gameId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trimmed copy of PlayerGamesView.handleConfirmBooking: same request, same
  // outcomes, but no dashboard lists to patch — the page is refreshed instead.
  const confirm = async (
    g: SheetGame,
    guests: BookingGuest[],
    teamPreference: string,
    willingIfFormatChange: boolean,
    waitlistGuests?: BookingGuest[],
    teamRequests?: { playerId?: string; guestName?: string; relation: "with" | "against" }[],
    offer?: OfferChoice,
  ): Promise<BookingOutcome | void> => {
    const toBody = (list: BookingGuest[] = []) =>
      list.map((x, i) => ({
        name: (x.name || `Guest ${i + 1}`).trim() || `Guest ${i + 1}`,
        position: x.position || "Any",
        teamPreference: x.teamPreference || "No Preference",
      }));
    const isWaitlist = Boolean(g.waitlist);
    const endpoint = `/api/v1/games/${gameId}/${isWaitlist ? "waitlist" : "register"}`;
    const body: any = { teamPreference, positions, teamRequests: teamRequests || [], guests: toBody(guests) };
    if (!isWaitlist) {
      body.willingIfFormatChange = willingIfFormatChange;
      if (offer?.couponCode) body.couponCode = offer.couponCode;
      if (offer?.expectedDiscountPaise) body.expectedDiscountPaise = offer.expectedDiscountPaise;
      if (waitlistGuests?.length) body.waitlistGuests = toBody(waitlistGuests);
    }

    try {
      const { res, data, cancelled, toppedUpPaise } = isWaitlist
        ? await (async () => {
            const r = await fetch(buildApiUrl(endpoint), {
              method: "POST",
              headers: { Authorization: `Bearer ${getSession().token}`, "Content-Type": "application/json" },
              body: JSON.stringify(body),
            });
            return { res: r, data: await r.json(), cancelled: false, toppedUpPaise: undefined };
          })()
        : await postWithTopUp<any>(endpoint, body, {
            requestTopUp,
            onPhase: (phase) => setPaymentPhase(phase === "done" ? "idle" : phase),
          });
      setPaymentPhase("idle");
      if (toppedUpPaise) fetchWallet();

      if (cancelled) {
        showToast("error", "Recharge cancelled", "Nothing was charged. Your spot wasn't booked.");
        return;
      }

      if (data.success) {
        close();
        router.refresh(); // spot counts on this page
        if (!isWaitlist && data.data?.status === "pending") {
          const fee = typeof data.data.payableFee === "number" ? data.data.payableFee : g.fee;
          showToast("success", "Request sent", `Awaiting organiser approval.${fee > 0 ? ` You'll be charged ₹${fee} once approved.` : ""}`);
        } else if (isWaitlist) {
          showToast("success", "Joined Waitlist!", "We'll notify you when a spot opens.");
        } else {
          const paidDiscount = Number(data.payment?.discountPaise) || 0;
          showToast(
            "success",
            "✓ Event booking confirmed!",
            paidDiscount > 0
              ? `${formatRupees(Number(data.payment?.totalPaise) || 0)} paid · ${formatRupees(paidDiscount)} off. Opening Browse Games…`
              : "Opening Browse Games…",
          );
          // Let the confirmation be read, then go to the dashboard (the toast lives on this page).
          setTimeout(() => router.push("/dashboard"), 1500);
        }
        return;
      }

      // Refused over the offer: keep the sheet open on the fresh price.
      if (isOfferRefusal(data)) {
        const moneyNote = toppedUpPaise ? ` ${formatRupees(toppedUpPaise)} is in your wallet.` : "";
        showToast("error", data.code === "COUPON_REJECTED" ? "Code not applied" : "The offer changed",
          `${data.message || "Check the new total and confirm again."}${moneyNote}`);
        return { offerRefused: { code: data.code, message: data.message, offer: data.offer ?? null } };
      }

      close();
      const moneyNote = toppedUpPaise ? `${formatRupees(toppedUpPaise)} is in your wallet.` : undefined;
      if (!isWaitlist && isCapacityRefusal(data)) {
        router.refresh();
        const outcome = await offerWaitlist({
          gameId,
          reason: "Those spots have just gone.",
          moneyNote,
          body: { positions, teamPreference, willingIfFormatChange, guests: toBody(guests) },
        });
        if (outcome.joined) showToast("success", "You're on the waitlist", `We'll tell you the moment a spot frees up.${moneyNote ? ` ${moneyNote}` : ""}`);
        else if (outcome.error) showToast("error", "Couldn't join the waitlist", outcome.error);
        return;
      }
      showToast("error", bookingErrorMessage(data, { toppedUpPaise }) || (isWaitlist ? "Waitlist failed." : "Registration failed."));
      if (res?.status === 409) fetchWallet();
    } catch {
      setPaymentPhase("idle");
      showToast("error", "An error occurred. Please try again.");
      close();
    }
  };

  // Portalled to <body>: rendered inside a game card, later cards painted over the sheet and took its clicks.
  return createPortal(
    <>
      {open && game && (
        <BookingModal
          game={game}
          walletBalance={walletBalance}
          onClose={close}
          onConfirm={confirm}
          playerPositions={positions}
          playerId={getSession().userId ?? undefined}
          roster={game.roster}
          paymentPhase={paymentPhase}
        />
      )}
      {topUpSheet}
      {waitlistPrompt}
      {toast && <Toast type={toast.type} title={toast.title} subtitle={toast.subtitle} onClose={() => {}} />}
    </>,
    document.body,
  );
}
