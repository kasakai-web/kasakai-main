import type { FAQItem } from "@/types";

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: "wallet",
    question: "How does the wallet work?",
    answer:
      "Your Kasa Kai wallet holds your balance. When you sign up for a game, the fee is locked — not charged until the game is confirmed. You can top up via Razorpay (UPI, card, netbanking). Refunds go back to your wallet instantly if a game is cancelled.",
  },
  {
    id: "backout",
    question: "What happens if I cancel my registration?",
    answer:
      "Cancel before the cut-off set by the game's organiser and you get a full refund to your wallet. Cancel after it and a cancellation fee may be kept; the app shows you the exact amount before you confirm. If the game is later cancelled, that fee comes back to your wallet.",
  },
  {
    id: "teams",
    question: "How is team distribution done?",
    answer:
      "Our algorithm considers each player's skill rating, preferred position (goalkeeper, defender, midfielder, forward), and team preference (same or opposite side as a friend). The organiser gets a review window to adjust before teams are published.",
  },
  {
    id: "plus-one",
    question: "Can I bring a +1?",
    answer:
      "Yes! When signing up you can add a +1. If your guest is already on Kasa Kai you can tag them — their rating gets included in team balancing. If they're new, they join as an unrated player.",
  },
  {
    id: "organiser",
    question: "How do I become an organiser?",
    answer:
      "Sign up and select Organiser as your role. Your profile goes through a quick approval — usually within 24 hours. Once approved, you can create your first community and list games immediately.",
  },
];
