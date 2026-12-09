import type { Metadata } from "next";
import { SeoNav } from "@/components/seo/SeoNav";
import { SeoFooter } from "@/components/seo/SeoFooter";
import { HomeCityLinks } from "@/components/seo/HomeCityLinks";
import { HomePopularTurfs } from "@/components/seo/HomePopularTurfs";
import { buildApiUrl } from "@/utils/api";
import { SITE, jsonLd } from "@/utils/seoData";
import { CONTACT_EMAIL, LANDING_FAQS } from "@/config/landing";
import type { PublicGame } from "@/hooks/usePublicGames";
import HomeClient from "./HomeClient";

// The home page as on main (HomeClient), inside the site-wide navbar and footer.
// HomeClient is a client component, so the (async, server) footer is added here.
// The games are fetched here for the hero's "N games coming up" count; cached 10 minutes like the SEO pages.
export const revalidate = 600;

// Title, description and share image come from layout.tsx / opengraph-image.tsx.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Structured data for Google: who we are, the site, and the FAQ shown on the page.
const LD = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Kasa Kai",
    alternateName: "KasaKai",
    legalName: "TDKR Technologies Private Limited",
    url: `${SITE}/`,
    logo: `${SITE}/kasa-kai-logo.jpg`,
    email: CONTACT_EMAIL,
    areaServed: [
      { "@type": "City", name: "Mumbai" },
      { "@type": "City", name: "Gurgaon" },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Kasa Kai",
    alternateName: "KasaKai",
    url: `${SITE}/`,
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: LANDING_FAQS.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  },
];

async function upcomingGames(): Promise<PublicGame[] | undefined> {
  try {
    const res = await fetch(buildApiUrl("/games/public"), {
      cache: "force-cache",
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(10_000),
    });
    const body = await res.json();
    if (!body?.success) return undefined;
    // Same order as usePublicGames.
    return [...(body.data || [])].sort(
      (a: PublicGame, b: PublicGame) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    );
  } catch {
    return undefined; // backend down: the browser fetches them, as before
  }
}

export default async function Home() {
  return (
    <>
      {LD.map((item, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(item) }} />
      ))}
      <SeoNav />
      <HomeClient initialGames={await upcomingGames()} cityLinks={<><HomeCityLinks /><HomePopularTurfs /></>} />
      <SeoFooter />
    </>
  );
}
