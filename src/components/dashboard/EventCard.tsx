"use client";
import { Fragment, useState, type ReactNode } from "react";

import { avatarColorFor, avatarInitials } from "@/utils/avatar";
import {resolveImageUrl} from "@/utils/api";
import Image from "next/image";
import type { OfferInfo } from "@/utils/offers";
import { confirmLabel, type ConfirmInfo } from "@/utils/confirmInfo";
import { expiryLine, type PricingInfo } from "@/utils/earlyBird";
import EarlyBirdTag from "./EarlyBirdTag";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { AlarmClock, Calendar, ChevronRight, MapPin } from "lucide-react";
import { untilLabel } from "@/utils/seoData";

// The Discover (SEO pages) ticket card's fonts: Plus Jakarta Sans for text, JetBrains Mono (--kt-mono) for numbers.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--kt-mono" });
const tickFonts = `${jakarta.className} ${jetbrains.variable}`;

export type EventStatus = "confirmed" | "tentative" | "full" | "cancelled" | "open" | "draft" | "completed";

export type GameRepeat = "daily" | "weekly" | "monthly";

export const REPEAT_LABEL: Record<GameRepeat, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
};

/** At most this many tags on a game card, COUNTING the date/status pill — so
 *  one more beside it, picked in priority order with early bird first. */
export const MAX_CARD_TAGS = 2;


/** The early-bird price in rupees while it is below list and the game can be
 *  booked, else null. */
export function earlyBirdPrice(
  pricingInfo: EventCardProps["pricingInfo"],
  bookable: boolean,
): number | null {
  if (!bookable || !pricingInfo || pricingInfo.currentPricePaise >= pricingInfo.listPricePaise) return null;
  return Math.round(pricingInfo.currentPricePaise / 100);
}

export interface EventCardProps {
  id: string;
  title?: string;
  venue: string;
  city: string;
  area?: string;
  status: EventStatus;
  awaitingResult?: boolean;
  formatChangedOptOut?: boolean;
  onRejoin?: () => void;
  date: string;
  /** Full kickoff datetime — drives the "Kick-off in …" line on a booked card. */
  startsAt?: string;
  time: string;
  format: string;
  repeat?: GameRepeat | null;
  /** Why the feed put this game in "Recommended for you": 'venue', 'time'. */
  recommendedFor?: string[];
  fee: number;
  passEligible?: boolean;
  /** What a pass does to THIS game for this viewer, computed server-side
   *  (`passService.passInfoFrom`). The boolean above is the old binary answer
   *  and stays for callers that have not been given this yet; only this one can
   *  say "₹150 off" or name the pass doing it. */
  passInfo?: {
    covered: boolean;
    passName: string | null;
    benefitPaise: number;
    payablePaise: number;
  } | null;
  /** The offer this viewer's own seat would get right now — the server's
   *  `offerInfo`, never re-derived here. Absent for a signed-out viewer, on a
   *  game they are already in, and wherever a pass covers the seat. */
  offerInfo?: OfferInfo | null;
  /** The SHARED codes this viewer could type on this game, best first — the
   *  server's `codeOffers`. Counted on the card's coupon tag, never applied to
   *  the card's price: a code only counts once it is entered at booking. */
  codeOffers?: OfferInfo[];
  /** The early-bird ladder as the server prices it right now (`pricingInfo`),
   *  null on a flat game. The card shows the early price beside the list price
   *  struck through. */
  pricingInfo?: PricingInfo | null;
  spotsTotal: number;
  spotsLeft: number;
  isRegistered: boolean;
  // Gave up their own seat but still has a row on the game (guests may play on, and
  // they can rejoin). Still "registered" as far as the game is concerned, so the
  // badge must say so rather than claiming they are playing.
  optedOut?: boolean;
  isWaitlisted?: boolean;
  isWaitlistApproved?: boolean;
  requiresApproval?: boolean;
  // The roster was full when the game's cutoff passed, so joining is shut —
  // including the waitlist. Server-computed (`registrationLocked`); it lifts by
  // itself as soon as anyone drops out, so the card must never cache it.
  registrationLocked?: boolean;
  /** "Minimum reached · confirms 6:00 PM" / "3 more needed" — the server's
   *  `confirmInfo`, set only on a game that auto-confirms at its minimum. */
  confirmInfo?: ConfirmInfo | null;
  /** This viewer is one of the organiser's approved hosts and may book a host
   *  spot here right now — the server's `hostInfo.viewerCanBook`, the same gate
   *  the booking runs. Booked from the game's Players tab. */
  hostSpotOpen?: boolean;
  requestStatus?: "pending" | "approved_unpaid" | null;
  onCancelRequest?: () => void;
  /**
   * The organiser approved this request while the player's wallet was short.
   * Settling it is its own endpoint (/confirm-approved) — NOT a fresh booking,
   * which the server refuses outright while a live request exists.
   */
  onPayApproved?: () => void;
  cancelReason?: string;
  players: { name: string; initials: string; pos: string; profileImage?: string }[];
  organiserName?: string;
  onBook: (game: any) => void;
  onViewDetails: () => void;
  onRateGame?: () => void;
}

function buildAvatarStackLabel(players: { name: string }[]): string|null {
  const total = players.length;
  if (total === 0) return null;
  if (total === 1) return players[0].name;
  if (total === 2) return `${players[0].name} and ${players[1].name}`;
  const othersCount = total - 2;
  return `${players[0].name}, ${players[1].name} and ${othersCount} other${othersCount === 1 ? "" : "s"}`;
}


export function EventCard({
  id,
  title,
  venue,
  city,
  area,
  status,
  awaitingResult = false,
  formatChangedOptOut = false,
  onRejoin,
  date,
  startsAt,
  time,
  format,
  repeat = null,
  recommendedFor = [],
  fee,
  passEligible = false,
  passInfo = null,
  offerInfo = null,
  codeOffers = [],
  pricingInfo = null,
  spotsTotal,
  spotsLeft,
  isRegistered,
  optedOut = false,
  isWaitlisted = false,
  isWaitlistApproved = false,
  requiresApproval = false,
  registrationLocked = false,
  confirmInfo = null,
  hostSpotOpen = false,
  requestStatus = null,
  onCancelRequest,
  onPayApproved,
  cancelReason,
  players,
  onBook,
  onViewDetails,
  onRateGame,
}: EventCardProps) {
  const isCancelled = status === "cancelled";
  // A past game still open/tentative/confirmed is "awaiting result" — it happened
  // but the organiser hasn't recorded the outcome. Show that instead of a stale
  // "Confirmed"/"Open" badge, and don't let it read as "Completed".
  const isAwaiting = awaitingResult && !isCancelled && status !== "completed";
  const isFull = !isCancelled && !isAwaiting && spotsLeft <= 0;
  const effectiveStatus = isCancelled ? "cancelled" : isFull ? "full" : status;
  // "Included with your pass" wins over any entry-price offer (PRD §3A), and a
  // game the player can no longer book shows no price promise at all.
  const passCovers = Boolean((passInfo?.covered || passEligible) && fee > 0);
  const offer = !passCovers && !isRegistered && !isCancelled && !isAwaiting && fee > 0 && offerInfo && offerInfo.savingPaise > 0
    ? offerInfo
    : null;
  const offerable = !passCovers && !isRegistered && !isCancelled && !isAwaiting && fee > 0;
  const earlyPrice = earlyBirdPrice(pricingInfo, offerable);
  // The struck price is the list price the ladder is measured against.
  const listPrice = earlyPrice !== null && pricingInfo ? Math.round(pricingInfo.listPricePaise / 100) : fee;
  const earlyNote = earlyPrice !== null ? expiryLine(pricingInfo) : null;
  // "Early bird till tonight, 8:00 PM" under the price, worded as on the Discover card. A tier with no
  // close time sells until its seats go or kick-off, so kick-off is its end time.
  const earlyUntil = earlyPrice !== null ? untilLabel(pricingInfo?.closesAt ?? startsAt) : null;
  // "Minimum reached" — never shown beside an early-bird badge.
  const confirmTag = !isCancelled && !isAwaiting ? confirmLabel(confirmInfo) : null;
  const codes = offerable ? (codeOffers || []).filter((o) => o.code && o.savingPaise > 0) : [];
  // Read the clock once per mount: render must stay pure, and a card's "Today" has
  // never refreshed on its own anyway — only on a re-render or reload.
  const [now] = useState(() => Date.now());

  const getDateLabel = () => {
    // Compare calendar days in IST (en-CA → "YYYY-MM-DD"), independent of the viewer's timezone.
    const istYMD = (d: number | string | Date) =>
      new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const todayIST    = istYMD(now);
    const tomorrowIST = istYMD(now + 86_400_000);
    const gameIST     = istYMD(date);
    if (gameIST === todayIST)    return "Today";
    if (gameIST === tomorrowIST) return "Tomorrow";
    return new Date(date).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
  };

  const badges: { key: string; node: ReactNode }[] = [];
  if (earlyPrice !== null) {
    badges.push({
      key: "early",
      node: (
        <EarlyBirdTag className="registered-badge early-bird-badge" price={`₹${earlyPrice}`} original={`₹${listPrice}`} detail={earlyNote}>
          🐦 Early bird
        </EarlyBirdTag>
      ),
    });
  }
  if (isWaitlisted && spotsLeft > 0 && !isCancelled) badges.push({ key: "wl-spot", node: <span className="registered-badge waitlist-approved-badge">⚡ Spot Available!</span> });
  if (isWaitlisted && spotsLeft === 0 && !isCancelled) badges.push({ key: "wl", node: <span className="registered-badge waitlisted-badge">📋 Waitlisted</span> });
  if (!isRegistered && !isWaitlisted && !isCancelled && requestStatus === "pending") badges.push({ key: "req", node: <span className="registered-badge waitlisted-badge">⏳ Requested</span> });
  if (!isRegistered && !isWaitlisted && !isCancelled && requestStatus === "approved_unpaid") badges.push({ key: "approved", node: <span className="registered-badge waitlist-approved-badge">✅ Approved — pay to lock</span> });
  if (isRegistered && !isCancelled && optedOut) badges.push({ key: "optout", node: <span className="registered-badge waitlisted-badge">↩ Not attending</span> });
  if (isRegistered && isCancelled) badges.push({ key: "was", node: <span className="registered-badge was-registered">Was Registered</span> });
  if (confirmTag && earlyPrice === null) {
    badges.push({
      key: "confirm",
      node: (
        <span
          className={`registered-badge confirm-badge ${confirmInfo?.state === "min_reached" ? "waitlist-approved-badge" : "waitlisted-badge"}`}
          title="This game is confirmed automatically once it has its minimum players, between the organiser's 1st and 2nd check-in."
        >
          {confirmTag}
        </span>
      ),
    });
  }
  if (hostSpotOpen && !isRegistered && !isCancelled) badges.push({ key: "host", node: <span className="registered-badge waitlist-approved-badge">🎖 Host spot open</span> });
  // The card shows the full price either way; the booking sheet applies an
  // automatic offer and lists codes to tap.
  if (earlyPrice === null && offer) {
    badges.push({
      key: "offer",
      node: (
        <span className="registered-badge coupon-badge" title={[offer.title, offer.savingText, offer.endsLabel].filter(Boolean).join(" · ")}>
          🏷<span className="coupon-label"> Offer applied</span>
        </span>
      ),
    });
  } else if (earlyPrice === null && codes.length > 0) {
    badges.push({
      key: "codes",
      node: (
        <span className="registered-badge coupon-badge" title="Pick a code when you book">
          🎟 {codes.length}<span className="coupon-label"> coupon{codes.length === 1 ? "" : "s"}</span>
        </span>
      ),
    });
  }
  if (earlyPrice === null && !isRegistered && !isCancelled && !hostSpotOpen && !isAwaiting && status !== "completed" && !isWaitlisted && !requestStatus && repeat && REPEAT_LABEL[repeat]) {
    badges.push({ key: "repeat", node: <span className="registered-badge repeat-badge">🔁 {REPEAT_LABEL[repeat]}</span> });
  }

  if (recommendedFor.length && !isRegistered && !isCancelled) {
    const why = recommendedFor.includes("venue") && recommendedFor.includes("time")
      ? "Your venue & time"
      : recommendedFor.includes("venue") ? "Your venue" : "Your time";
    badges.push({ key: "rec", node: <span className="registered-badge recommended-badge" title="Matches where and when you usually play">✦ {why}</span> });
  }
  // Booked strip replaces the old "✓ Registered" pill. Countdown uses the mount-time
  // clock like "Today" above, so it updates on re-render, not live.
  const showBooked = isRegistered && !optedOut && !isCancelled && !isAwaiting && status !== "completed";
  const kickoffLabel = (() => {
    // Kept short so it never crowds the label on a ~340px card.
    if (!startsAt) return `${getDateLabel()} · ${time}`;
    const mins = Math.round((new Date(startsAt).getTime() - now) / 60_000);
    if (mins <= 0) return "Kicked off";
    const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
    if (d) return `Kick-off in ${d}d${h ? ` ${h}h` : ""}`;
    return `Kick-off in ${h ? `${h}h ` : ""}${m}m`;
  })();

  // Ticket head: the IST day of the kick-off (startsAt when given; a bare "YYYY-MM-DD" reads as UTC midnight = same IST day).
  const day = new Date(startsAt ?? date);
  const weekday = day.toLocaleDateString("en-US", { timeZone: "Asia/Kolkata", weekday: "short" }).toUpperCase();
  const dayNum = day.toLocaleDateString("en-US", { timeZone: "Asia/Kolkata", day: "numeric" });
  const [clock, ampm] = time.split(" ");
  const dayLabel = getDateLabel();

  // The status chip. A plain open game on a later day has none: the date block already says the day,
  // so its tag slot goes to one more badge instead.
  const statusChip: { cls: string; text: string } | null = formatChangedOptOut
    ? { cls: "is-bad", text: "🔄 Format changed" }
    : isAwaiting
    ? { cls: "is-wait", text: "⏳ Awaiting result" }
    : effectiveStatus === "cancelled"
    ? { cls: "is-bad", text: "✕ Cancelled" }
    : effectiveStatus === "full"
    ? { cls: "is-bad", text: "Full" }
    : effectiveStatus === "confirmed"
    ? { cls: "is-ok", text: "✓ Confirmed" }
    : effectiveStatus === "completed"
    ? { cls: "is-ok", text: "✅ Completed" }
    : dayLabel === "Today"
    ? { cls: "is-today", text: "Today" }
    : dayLabel === "Tomorrow"
    ? { cls: "is-day", text: "Tomorrow" }
    : null;

  const joined = Math.max(0, spotsTotal - spotsLeft);
  const filledPct = spotsTotal > 0 ? Math.min(100, (joined / spotsTotal) * 100) : 0;
  const almostFull = spotsLeft <= 3;
  // "N spots left" only once the game is half full, as on the Discover card: before that it reads as "empty".
  const spotsNote = isCancelled || isAwaiting || status === "completed" ? null
    : isFull ? (registrationLocked ? "Full" : "Full · waitlist open")
    : filledPct >= 50 ? `${spotsLeft} ${spotsLeft === 1 ? "spot" : "spots"} left`
    : null;
  const book = (waitlist: boolean) => onBook({ id, venue, date, time, format, fee, spots: spotsLeft, waitlist });

  return (
    <article className={`kk-ticket ${tickFonts} ${effectiveStatus} ${showBooked ? "is-booked" : ""}`}>
      {/* Covers the whole card, so a tap anywhere opens the details pane; chips and the action pill sit above it. */}
      <button type="button" className="kt-hit" onClick={onViewDetails} aria-label={`View details: ${title || venue}`} />

      {showBooked && (
        <div className="booked-strip">
          <span className="booked-strip-label">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
            Booked · You&apos;re playing
          </span>
          <span className="booked-strip-kickoff">{kickoffLabel}</span>
        </div>
      )}

      <div className="kt-body">
        {/* Everything that varies in height (tags, title line) lives up here; the players + bar box below is
            pinned to the bottom, so the bar sits at the same height on every card in a row, booked or not. */}
        <div className="kt-top">
        <div className="kt-head">
          <div className="kt-date">
            <span className="kt-date-wd">{weekday}</span>
            <span className="kt-date-d">{dayNum}</span>
          </div>
          <div className="kt-time">
            {clock}
            {ampm && <span className="kt-ampm">{ampm.toUpperCase()}</span>}
          </div>
          <div className="kt-format">
            <div className="kt-format-v">{format}</div>
            <div className="kt-format-l">FORMAT</div>
          </div>
        </div>

        <h3 className="kt-venue">
          <MapPin className="kt-pin" aria-hidden="true" />
          <span>{venue}</span>
        </h3>
        <p className="kt-sub">{[title, area || city].filter(Boolean).join(" · ")}</p>

        {(statusChip || badges.length > 0) && (
          <div className="kt-chips">
            {statusChip && (
              <span className={`kt-chip ${statusChip.cls}`}>
                {statusChip.cls === "is-today" || statusChip.cls === "is-day" ? <Calendar className="kt-ico" aria-hidden="true" /> : null}
                {statusChip.text}
              </span>
            )}
            {badges.slice(0, MAX_CARD_TAGS - (statusChip ? 1 : 0)).map((b) => <Fragment key={b.key}>{b.node}</Fragment>)}
          </div>
        )}
        </div>

        {(joined > 0 || players.length > 0) && (
          <div className="kt-joined">
            {/* Signed-up players — stacked photos (signup order, capped at 3) + names */}
            {players.length > 0 && (
              <div className="card-avatars-row">
                <div className="avatar-stack">
                  {players.slice(0, 3).map((p, i) => {
                    const imageUrl = resolveImageUrl(p.profileImage);
                    return (
                      <div key={i} className="avatar-mini" style={imageUrl ? undefined : { background: avatarColorFor(p.name) }}>
                        {imageUrl && (
                          <Image
                            width={28}
                            height={28}
                            loading="lazy"
                            src={imageUrl}
                            alt={p.name}
                            className="avatar-mini-img"
                            onError={(e) => {
                              const img = e.currentTarget;
                              img.style.display = "none";
                              const fallback = img.nextElementSibling as HTMLElement | null;
                              if (fallback) fallback.style.display = "flex";
                            }}
                          />
                        )}
                        <span className="avatar-mini-fallback" style={imageUrl ? { display: "none" } : undefined}>
                          {avatarInitials(p.name)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <span className="players-names-label">{buildAvatarStackLabel(players)}</span>
              </div>
            )}
            {/* The Discover card's joined bar: bar, then "N of M joined · K spots left". */}
            <div className="kt-bar">
              <div className={`kt-bar-fill ${almostFull ? "is-hot" : ""}`} style={{ width: `${filledPct}%` }} />
            </div>
            <div className="kt-bar-text">
              <span>{joined} of {spotsTotal} joined</span>
              {spotsNote && (
                <>
                  <span className="kt-bar-dot" aria-hidden="true">·</span>
                  <span className={`kt-spots ${almostFull ? "is-hot" : ""}`}>{spotsNote}</span>
                </>
              )}
            </div>
          </div>
        )}

        {isCancelled && cancelReason && (
          <div className="cancel-reason-section">
            <div className="cancel-reason-label">Reason</div>
            <div className="cancel-reason-text">{cancelReason}</div>
          </div>
        )}
      </div>

      {/* Ticket tear: two notches in the page colour joined by a dashed line. */}
      <div className="kt-tear" aria-hidden="true"><span /><span /></div>

      <div className="kt-foot">
        <div className="kt-price-box">
        <div className="kt-price">
          {/* A covered seat shows what they actually pay, the old price struck. */}
          {passCovers ? (
            <>
              <span className="kt-amt"><span className="kt-rs">₹</span>{passInfo && passInfo.payablePaise > 0 ? Math.round(passInfo.payablePaise / 100) : 0}</span>
              <s className="kt-was"><span className="sr-only">was </span>₹{fee}</s>
            </>
          ) : earlyPrice !== null ? (
            <>
              <span className="kt-amt"><span className="kt-rs">₹</span>{earlyPrice}</span>
              <s className="kt-was"><span className="sr-only">was </span>₹{listPrice}</s>
            </>
          ) : (
            // An automatic offer does not change the card's price — the chip flags it, the booking sheet applies it.
            <span className="kt-amt"><span className="kt-rs">₹</span>{fee}</span>
          )}
        </div>
        {earlyUntil && (
          <p className="kt-early-till">
            <AlarmClock className="kt-ico" aria-hidden="true" />
            <span>Early bird till {earlyUntil}</span>
          </p>
        )}
        </div>

        {formatChangedOptOut ? (
          <button type="button" className="kt-pill is-go" onClick={() => onRejoin?.()}>🔄 Rejoin new format</button>
        ) : isCancelled ? (
          <button type="button" className="kt-pill is-off" disabled>✕ Cancelled</button>
        ) : isRegistered && onRateGame ? (
          <button type="button" className="kt-pill is-go" onClick={onRateGame}>⭐ Rate this game</button>
        ) : isRegistered && optedOut ? (
          // Not a dead end: the detail pane is where they rejoin or leave for good.
          <button type="button" className="kt-pill is-wait" onClick={onViewDetails}>↩ Not attending · Manage</button>
        ) : isRegistered ? (
          <button type="button" className="kt-pill is-done" disabled>✓ Registered</button>
        ) : isWaitlisted && spotsLeft > 0 ? (
          // Waitlisted player + spot just opened → active booking button
          <button type="button" className="kt-pill is-go" onClick={() => book(false)}>⚽ Book now — hurry!</button>
        ) : isWaitlisted ? (
          <button type="button" className="kt-pill is-wait" disabled>📋 On Waitlist</button>
        ) : requestStatus === "pending" ? (
          <button type="button" className="kt-pill is-wait" onClick={() => onCancelRequest?.()} title="Cancel your join request">⏳ Requested · Cancel</button>
        ) : requestStatus === "approved_unpaid" ? (
          <button type="button" className="kt-pill is-go" onClick={() => onPayApproved?.()}>✅ Pay to lock</button>
        ) : registrationLocked ? (
          // Not "full": full is a state the waitlist answers. This is the roster being closed.
          <button type="button" className="kt-pill is-off" disabled title="Registration closed at the cutoff. If someone drops out, the slot reopens.">🔒 Closed</button>
        ) : isFull ? (
          <button type="button" className="kt-pill is-wait" onClick={() => book(true)}>Join waitlist<ChevronRight className="kt-ico" aria-hidden="true" /></button>
        ) : (
          <button type="button" className="kt-pill is-go" onClick={() => book(false)}>
            {requiresApproval ? "Request to join" : "Book spot"}<ChevronRight className="kt-ico" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
