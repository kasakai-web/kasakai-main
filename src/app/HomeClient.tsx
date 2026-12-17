"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/utils/api";
import "./landing.css";
import { LandingHero } from "@/components/landing/LandingHero";
import { ExperiencesSection } from "@/components/landing/ExperiencesSection";
import { StepsSection } from "@/components/landing/StepsSection";
import { MonthlyPassSection } from "@/components/landing/MonthlyPassSection";
import { CommunitySection } from "@/components/landing/CommunitySection";
import { LandingFaq } from "@/components/landing/LandingFaq";
import { HostCtaSection } from "@/components/landing/HostCtaSection";
import { RazorpayTrustSection } from "@/components/sections/RazorpayTrustSection";
import { usePageRestoreKey } from "@/hooks/usePageRestoreKey";
import { usePublicGames, type PublicGame } from "@/hooks/usePublicGames";
import { useRevealAnimation } from "@/hooks/useRevealAnimation";

/**
 * The page itself holds no state — it exists to remount everything below it
 * when the browser gives this page back out of its back/forward cache. See
 * usePageRestoreKey: a thawed page runs no effects on its own, so arriving
 * back here would otherwise show a snapshot of whatever was true when the
 * visitor left. Keep this component free of hooks that belong to the page.
 */
type Props = { initialGames?: PublicGame[]; cityLinks?: React.ReactNode };

export default function HomeClient({ initialGames, cityLinks }: Props) {
  const restoreKey = usePageRestoreKey();

  return <LandingPage key={restoreKey} isRestore={restoreKey > 0} initialGames={initialGames} cityLinks={cityLinks} />;
}

function LandingPage({ isRestore, initialGames, cityLinks }: Props & { isRestore: boolean }) {
  // Drives the .reveal classes used by RazorpayTrustSection — without it that
  // section's card stays at opacity 0.
  useRevealAnimation();

  // The games feed is fetched once here and handed down, so the hero's count and
  // the grid below it are always describing the same set of games.
  const { games, loading, error } = usePublicGames(initialGames);

  // Only on a genuine arrival. A remount triggered by coming BACK here is not
  // one — the visitor was reading somewhere down the page when they left, so
  // throwing them to the top would trade one annoyance for another.
  useEffect(() => {
    if (!isRestore) window.scrollTo(0, 0);
  }, [isRestore]);

  // A signed-in player has no use for the pitch — send them straight to browse.
  const router = useRouter();
  useEffect(() => {
    const { token, role, userId } = getSession();
    if (token && role === "player" && userId) router.replace("/dashboard");
  }, [router]);

  return (
    <>
      <main className="lp lp-home">
        <LandingHero liveCount={loading || error ? null : games.length} />
        <ExperiencesSection />
        <StepsSection />
        {cityLinks}
        <MonthlyPassSection />
        <CommunitySection />
        <RazorpayTrustSection />
        <LandingFaq />
        <HostCtaSection />
      </main>
    </>
  );
}
