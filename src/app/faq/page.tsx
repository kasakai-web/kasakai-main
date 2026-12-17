import { SeoShell } from "@/components/seo/SeoShell";
import { HomeFaq } from "@/components/seo/HomeFaq";
import { PLAYER_FAQS } from "@/config/playerFaq";

export const metadata = {
  title: "FAQs",
  alternates: { canonical: "/faq" },
  description: "Answers to common questions about booking games, your wallet, refunds, guests and cancellations on Kasa Kai.",
};

// Google's FAQ data: the same questions, answers as plain text.
const LD = [
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PLAYER_FAQS.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: "text" in f ? f.text : f.answer },
    })),
  },
];

// Public copy of the dashboard FAQ, so signed-out visitors can read it too.
export default function FaqPage() {
  return (
    <SeoShell ld={LD}>
      <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight text-balance">Frequently Asked Questions</h1>
      <HomeFaq items={PLAYER_FAQS} />
    </SeoShell>
  );
}
