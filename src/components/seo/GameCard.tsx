import Link from "next/link";
import type { GameCardData } from "@/utils/seoData";
import EarlyBirdTag from "@/components/dashboard/EarlyBirdTag";
import ProgressBar from "@/components/ui/ProgressBar";
import { BookButton } from "./BookButton";
import { GameDetails } from "./GameDetails";

/** "15 Dec" from the IST dayKey (read as UTC so server and browser agree). */
const dayMonth = (dayKey: string) =>
  new Date(`${dayKey}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });

/**
 * One upcoming game in the old dashboard card (the dashboard EventCard markup, `.event-card` rules copied into seo.css).
 * Differences: venue and locality are links, the players row is only "N joined" (no names or photos on public
 * pages), and it and the joined bar show only once someone has joined. A tap anywhere else opens details.
 */
export function GameCard({ game }: { game: GameCardData }) {
  const total = game.totalSlots || 0;
  const left = Math.max(0, game.spotsLeft);
  const filled = Math.max(0, total - left);
  const full = left <= 0;
  const openId = `gd-open-${game.id}`;

  return (
    <article className={`event-card ${full ? "full" : "open"}`}>
      <GameDetails game={game} openId={openId} />

      <div className="card-header">
        <div className="header-top">
          <span className="status-badge">{full ? "🔴 Full" : `📅 ${game.dayTag ?? dayMonth(game.dayKey)}`}</span>
          {/* One tag beside the date, as on the old card: early bird first, else Daily. */}
          {game.listFee !== null ? (
            <EarlyBirdTag className="registered-badge early-bird-badge relative z-10" price={`₹${game.fee}`} original={`₹${game.listFee}`} detail={game.earlyNote}>
              🐦 Early bird
            </EarlyBirdTag>
          ) : game.isDaily ? (
            <span className="registered-badge repeat-badge">🔁 Daily</span>
          ) : null}
        </div>
        <div className="card-price">
          {game.listFee !== null ? (
            <div className="card-price-early" aria-label={`${game.fee} rupees, was ${game.listFee}`}>
              <div className="price-original is-early">₹{game.listFee}</div>
              <div className="price-rupee">₹</div>
              <div className="price-amount is-early">{game.fee}</div>
            </div>
          ) : (
            <>
              <div className="price-rupee">₹</div>
              <div className="price-amount">{game.fee}</div>
            </>
          )}
        </div>
      </div>

      <div className="card-venue-section">
        <h3 className="card-title">{game.title}</h3>
        <p className="card-location">
          {game.venue && (
            <Link href={`/venue/${game.venue.slug}`} className="card-venue kk-link relative z-10">🏟️ {game.venue.name}</Link>
          )}
          {game.venue && game.locality && <span className="card-loc-sep">·</span>}
          {game.locality && (
            <Link href={game.locality.href} className="card-city kk-link relative z-10">📍 {game.locality.name}</Link>
          )}
        </p>
      </div>

      {/* Labels for the details button: a tap opens details, and they sit above it so their hover shows. */}
      <div className="card-details-grid">
        <label htmlFor={openId} className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{dayMonth(game.dayKey)}</span>
        </label>
        <label htmlFor={openId} className="detail-item">
          <span className="detail-label">Time</span>
          <span className="detail-value">{game.timeLabel}</span>
        </label>
        <label htmlFor={openId} className="detail-item">
          <span className="detail-label">Format</span>
          <span className="detail-value">{game.format}</span>
        </label>
      </div>

      {/* Old card's players row and joined bar, only once someone has joined; a count, never who. */}
      {filled > 0 && (
        <>
          <div className="card-avatars-row">
            <span className="players-names-label">{filled} joined</span>
          </div>
          <ProgressBar spotsTotal={total} spotsLeft={left} />
        </>
      )}

      <div className="card-actions">
        <BookButton gameId={game.id} full={full} card />
        <label htmlFor={openId} className="card-btn details-btn" aria-hidden="true">
          <span>View More Details</span>
          <span className="details-btn-arrow">→</span>
        </label>
      </div>
    </article>
  );
}

export function GameGrid({ games }: { games: GameCardData[] }) {
  // The old dashboard's grid (.events-grid), under its own name so dashboard.css never restyles it.
  return (
    <div className="kk-game-grid">
      {games.map((g) => <GameCard key={g.id} game={g} />)}
    </div>
  );
}
