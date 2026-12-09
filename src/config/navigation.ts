import type { LoginOption } from "@/types";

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
