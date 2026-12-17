import type { LoginOption } from "@/types";

// The player's pages, in sidebar order: the dashboard sidebar and the Discover navbar menu both draw this list.
// Hosting shows only to hosts (see the callers).
export const PLAYER_NAV = [
  { section: "browse", path: "/dashboard", label: "Browse Games", icon: "⚽" },
  { section: "mygames", path: "/dashboard/my-games", label: "My Bookings", icon: "📋" },
  { section: "cancelled", path: "/dashboard/cancelled", label: "Cancelled Games", icon: "⛔" },
  { section: "completed", path: "/dashboard/completed", label: "Completed Games", icon: "✅" },
  { section: "ratings", path: "/dashboard/ratings", label: "My Feedback", icon: "⭐" },
  { section: "hosting", path: "/dashboard/hosting", label: "Hosting", icon: "🎖" },
  { section: "passes", path: "/dashboard/passes", label: "My Passes", icon: "🎟️" },
  { section: "wallet", path: "/dashboard/wallet", label: "Wallet", icon: "💰" },
  { section: "faq", path: "/dashboard/faq", label: "FAQ", icon: "❓" },
  { section: "notifications", path: "/dashboard/notifications", label: "Notifications", icon: "🔔" },
  { section: "profile", path: "/dashboard/profile", label: "Profile", icon: "👤" },
] as const;

export const LOGIN_OPTIONS: LoginOption[] = [
  {
    role: "player",
    label: "Login as Player",
    desc: "Access your games & profile",
    icon: "👤",
  },
  {
    href: "/screening/login",
    label: "Login for Screening",
    desc: "Book tickets & manage screenings",
    icon: "🎬",
  },
];
