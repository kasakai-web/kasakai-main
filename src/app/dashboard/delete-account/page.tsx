"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import "../player-dashboard.css";
import { buildApiUrl, clearSession, fetchWithRetry, getSession } from "@/utils/api";
import { useAuthGuard } from "@/hooks/useAuthGuard";

// Deleting the account on the website: the same endpoints as the app's
// Profile → Delete account (kasakai-backend utils/accountDeletion.js). Upcoming
// games block it; otherwise the page says what happens, names any pass that
// ends, and asks once more. /delete-account is the public explanation.

type Reason = "seat" | "guest" | "request" | "running";
type Blocker = { gameId: string; title: string | null; scheduledAt: string; reasons: Reason[] };
type Money = { balancePaise: number; refund: "due" | "none"; writtenOffPaise: number; refundDays: number };
type Pass = { id: string; name: string; bought: boolean; expiresAt: string | null };
type Preview = { canDelete: boolean; blockers: Blocker[]; money: Money; passes: Pass[] };

const rupees = (paise: number) =>
  `₹${(Math.abs(paise) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  });

function reasonLine(reasons: Reason[]): string {
  if (reasons.includes("running")) return "You're running this game";
  if (reasons.includes("seat")) return "You're booked in";
  if (reasons.includes("guest")) return "Your guests are booked in";
  return "You've asked to join, and the organiser hasn't finished with it";
}

function moneyLine(money: Money): string | null {
  if (money.refund === "due" && money.balancePaise > 0) {
    return `You have ${rupees(money.balancePaise)} in your wallet. We'll refund the money you added (offer bonuses aren't refundable) to your original payment method within ${money.refundDays} working days.`;
  }
  if (money.writtenOffPaise > 0) return `The ${rupees(money.writtenOffPaise)} you owe in cancellation fees is written off.`;
  return null;
}

function passLine(pass: Pass): string {
  return pass.bought
    ? `Your ${pass.name} ends today and isn't refunded.`
    : `Your ${pass.name} ends today.`;
}

export default function DeleteAccountPage() {
  const { isAuthorized } = useAuthGuard({ requiredRole: "player", redirectTo: "/login?redirect=/dashboard/delete-account" });
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Set once deleted; the money may be null if the answer carried none.
  const [done, setDone] = useState<Money | null | undefined>(undefined);

  const load = useCallback(async () => {
    const { token } = getSession();
    try {
      const res = await fetchWithRetry(buildApiUrl("/players/me/deletion"), { headers: { Authorization: `Bearer ${token}` } });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "Couldn't check your account.");
      setPreview(body.data);
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Couldn't check your account.");
    }
  }, []);

  useEffect(() => {
    if (isAuthorized) void load();
  }, [isAuthorized, load]);

  const remove = async () => {
    const { token } = getSession();
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(buildApiUrl("/players/me"), {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ confirm: true }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 409 && body.code === "DELETION_BLOCKED") {
        setPreview((p) => (p ? { ...p, canDelete: false, blockers: body.data?.blockers ?? [] } : p));
        setConfirming(false);
        return;
      }
      if (!res.ok) throw new Error(body.message || "Something went wrong. Please try again.");
      clearSession();
      setDone(body.data?.money ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const box = { maxWidth: 620, margin: "0 auto", padding: "32px 20px 80px", color: "var(--white)", display: "flex", flexDirection: "column", gap: 16 } as const;
  const card = { border: "1px solid var(--border)", padding: "14px 16px", borderRadius: 12, textDecoration: "none", color: "inherit" } as const;
  const danger = { padding: "12px 22px", borderRadius: 999, border: "1px solid #ef4444", background: "#ef4444", color: "#ffffff", fontWeight: 700, cursor: "pointer" } as const;

  if (done !== undefined) {
    const line = done ? moneyLine(done) : null;
    return (
      <div style={box}>
        <h1 style={{ margin: 0 }}>Your account is deleted</h1>
        {line && <p>{line}</p>}
        <p style={{ color: "var(--muted)" }}>Thanks for playing with Kasa Kai. You can sign up again whenever you like.</p>
        <Link href="/" style={{ color: "#c8f135" }}>Back to Kasa Kai</Link>
      </div>
    );
  }
  if (!isAuthorized) return null;
  if (loadError) {
    return (
      <div style={box}>
        <h1 style={{ margin: 0 }}>Couldn&apos;t check your account</h1>
        <p style={{ color: "var(--muted)" }}>{loadError}</p>
        <button type="button" style={{ ...danger, borderColor: "var(--border)", background: "transparent", color: "var(--white)" }} onClick={() => void load()}>Try again</button>
      </div>
    );
  }
  if (!preview) return <div style={box}><p style={{ color: "var(--muted)" }}>Checking your account…</p></div>;

  if (preview.blockers.length > 0) {
    return (
      <div style={box}>
        <h1 style={{ margin: 0 }}>Finish your games first</h1>
        <p style={{ color: "var(--muted)" }}>
          You can delete your account once nothing is coming up. Cancel these games, or play them, then come back.
        </p>
        {preview.blockers.map((b) => (
          <Link key={b.gameId} href={`/dashboard?openGame=${b.gameId}`} style={card}>
            <div style={{ fontWeight: 700 }}>{b.title || "Game"}</div>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>{when(b.scheduledAt)}</div>
            <div style={{ color: "#d2a64a", fontSize: 13 }}>{reasonLine(b.reasons)}</div>
          </Link>
        ))}
        <button type="button" style={{ ...danger, borderColor: "var(--border)", background: "transparent", color: "var(--white)" }} onClick={() => void load()}>
          Check again
        </button>
      </div>
    );
  }

  const line = moneyLine(preview.money);
  return (
    <div style={box}>
      <h1 style={{ margin: 0 }}>Delete your account</h1>
      <ul style={{ lineHeight: 1.7, paddingLeft: 20, margin: 0 }}>
        <li>Your name, mobile number, email and photo are removed from Kasa Kai.</li>
        <li>Games you&apos;ve played stay on organisers&apos; records as &quot;Deleted player&quot;.</li>
        {line && <li>{line}</li>}
        {preview.passes.map((p) => <li key={p.id}>{passLine(p)}</li>)}
        <li>You can sign up again with the same number later, as a new account. Nothing carries over.</li>
      </ul>
      {error && <p style={{ color: "#ef4444" }}>{error}</p>}
      {confirming ? (
        <div style={{ ...card, display: "flex", flexDirection: "column", gap: 12 }}>
          <strong>Delete your account? This can&apos;t be undone.</strong>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" style={danger} disabled={deleting} onClick={() => void remove()}>
              {deleting ? "Deleting…" : "Delete"}
            </button>
            <button type="button" style={{ ...danger, borderColor: "var(--border)", background: "transparent", color: "var(--white)" }} disabled={deleting} onClick={() => setConfirming(false)}>
              Keep my account
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" style={danger} onClick={() => setConfirming(true)}>Delete my account</button>
          <Link href="/dashboard/profile" style={{ alignSelf: "center", color: "#c8f135" }}>Keep my account</Link>
        </div>
      )}
    </div>
  );
}
