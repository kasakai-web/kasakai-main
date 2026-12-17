import type { ReactNode } from "react";

// The player FAQ: shown in the dashboard (/dashboard/faq) and on the public /faq page.
// A JSX answer must also carry `text`: the plain answer Google reads in /faq's FAQPage data.
export const PLAYER_FAQS: ({ question: string; answer: string } | { question: string; answer: ReactNode; text: string })[] = [
  {
    question: "How do I sign up for a game?",
    answer: "Find a game on the listing page and click ‘Book Now’. Make sure your wallet has enough balance.",
  },
  {
    question: "How do I recharge my wallet?",
    answer: "Go to your wallet page and click Recharge. Pay via Razorpay to top up your wallet.",
  },
  {
    question: "What if I back out of a game?",
    answer:
      "Cancel before the cut-off set by the game's organiser and you get a full refund to your wallet. Cancel after it and a cancellation fee may be kept; the app shows you the exact amount before you confirm. If the game is later cancelled, that fee comes back to your wallet.",
  },
  {
    question: "What if I don't show up?",
    answer: "No show refunds are not automatic. The organiser will decide on a case-by-case basis.",
  },
  {
    question: "Can I bring a friend?",
    answer: "Yes. Add them as a guest during game signup. Their fee comes from your wallet and their behaviour is your responsibility.",
  },
  {
    question: "What if the game is cancelled?",
    answer: "You get a fully automatic refund to your wallet. No action needed from your end.",
  },
  {
    question: "What if the game format changes?",
    answer: "If you said no to format changes at signup, you are automatically opted out and refunded. If you said yes, you stay in and get notified.",
  },
  {
    question: "How do I raise a concern?",
    text: "Contact the organiser after the game. For platform issues, reach out to the Kasa Kai team at contact@kasakai.in.",
    answer: (
      <>
        Contact the organiser after the game. For platform issues, reach out to the Kasa Kai team at{" "}
        <a href="mailto:contact@kasakai.in" style={{ color: "var(--lime)", textDecoration: "underline", cursor: "pointer" }}>
          contact@kasakai.in
        </a>
        .
      </>
    ),
  },
];
