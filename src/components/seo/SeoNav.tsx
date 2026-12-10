"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useIsLoggedIn } from "@/hooks/useIsLoggedIn";
import { Discover } from "./Discover";
import "./seo.css";

// The site's only navbar (home, SEO pages, about, passes, install, login).
// Carries its own fonts so it also works outside SeoShell.
const LINKS = [
  { label: "Home", href: "/" },
  { label: "Passes", href: "/passes" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
];

export function SeoNav() {
  const path = usePathname() || "/";
  const isLoggedIn = useIsLoggedIn();
  // Same localStorage keys the dashboard reads; set by AuthFlow at login (incl. the Book popup).
  // Safe in render: isLoggedIn is only ever true in the browser, after hydration.
  const me = isLoggedIn
    ? { name: localStorage.getItem("userName") || "", image: localStorage.getItem("userProfileImage") || "" }
    : { name: "", image: "" };
  // A "Log in" link on the login page itself is noise next to the form.
  const showLogin = !isLoggedIn && path !== "/login";
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  // Discover leads to the city, locality and venue pages.
  const discoverActive = path.startsWith("/football") || path.startsWith("/venue");
  const desktopLink = (on: boolean) =>
    `text-sm font-medium whitespace-nowrap py-1 ${
      on
        ? "text-[#c8f135] underline underline-offset-8 decoration-2"
        : "text-zinc-300 hover:text-white hover:underline underline-offset-8"
    }`;
  // Signed in, the games live in the dashboard; signed out, Change city opens the city picker.
  const ctaClass = "inline-flex items-center rounded-lg bg-[#c8f135] px-3 sm:px-4 py-2 text-xs font-bold text-black hover:bg-[#d6ff4a] whitespace-nowrap";
  // Same links in the desktop bar and the phone's second row (no hamburger menu).
  const links = (
    <>
      <Link href="/" className={desktopLink(active("/"))}>Home</Link>
      <Discover label="Discover" className={desktopLink(discoverActive)} />
      {LINKS.slice(1).map((l) => (
        <Link key={l.href} href={l.href} className={desktopLink(active(l.href))}>
          {l.label}
        </Link>
      ))}
    </>
  );

  return (
    <header className={`font-sans sticky top-0 z-40 border-b border-white/10 bg-[#090909]/95 backdrop-blur-md`}>
      <div className="flex items-center justify-between gap-8 px-4 sm:px-6 py-3">
        <Link href="/" aria-label="Kasa Kai home" className="shrink-0">
          <Image src="/kasa-kai-logo.jpg" alt="Kasa Kai" width={40} height={40} priority className="h-10 w-10 rounded-md" />
        </Link>
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {links}
        </nav>
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <>
              <a href="/dashboard" className={ctaClass}>My Games</a>
              <a
                href="/dashboard"
                title={me.name || "Your profile"}
                aria-label="Your profile – go to dashboard"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#c8f135]/60 bg-[#141414] text-xs font-bold text-[#c8f135]"
              >
                {me.image ? (
                  <Image src={me.image} alt="" width={36} height={36} className="h-full w-full object-cover" />
                ) : (
                  (me.name || "Me").substring(0, 2).toUpperCase()
                )}
              </a>
            </>
          ) : (
            <Discover label="Change city" alwaysAsk className={ctaClass} />
          )}
          {showLogin && (
            <a href="/login?role=player" className="text-sm font-medium text-zinc-300 hover:text-white whitespace-nowrap">
              Log in
            </a>
          )}
        </div>
      </div>
      <nav aria-label="Primary mobile" className="md:hidden flex items-center gap-6 overflow-x-auto px-4 pb-2.5">
        {links}
      </nav>
    </header>
  );
}
