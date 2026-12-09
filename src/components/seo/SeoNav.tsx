"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
import { Menu, X } from "lucide-react";
import { useIsLoggedIn } from "@/hooks/useIsLoggedIn";
import { Discover } from "./Discover";
import "./seo.css";

// The site's only navbar (home, SEO pages, about, passes, install, login).
// Carries its own fonts so it also works outside SeoShell.
const LINKS = [
  { label: "Home", href: "/" },
  { label: "Passes", href: "/passes" },
  { label: "About", href: "/about" },
];

export function SeoNav() {
  const path = usePathname() || "/";
  const isLoggedIn = useIsLoggedIn();
  const [open, setOpen] = useState(false);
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
  // Signed in, the games live in the dashboard; signed out, on the city pages (Discover).
  const ctaClass = "hidden sm:inline-flex items-center rounded-lg bg-[#c8f135] px-4 py-2 text-xs font-bold text-black hover:bg-[#d6ff4a] whitespace-nowrap";
  const mobileCtaClass = "mt-2 block w-full rounded-lg bg-[#c8f135] px-4 py-2.5 text-center text-sm font-bold text-black";

  return (
    <header className={`font-sans sticky top-0 z-40 border-b border-white/10 bg-[#090909]/95 backdrop-blur-md`}>
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        <Link href="/" className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap">
          KASA <span className="text-[#c8f135]">KAI</span>
        </Link>
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          <Link href="/" className={desktopLink(active("/"))}>Home</Link>
          <Discover label="Discover" className={desktopLink(discoverActive)} />
          {LINKS.slice(1).map((l) => (
            <Link key={l.href} href={l.href} className={desktopLink(active(l.href))}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {showLogin && (
            <a href="/login?role=player" className="hidden sm:inline text-sm font-medium text-zinc-300 hover:text-white">
              Log in
            </a>
          )}
          {isLoggedIn ? (
            <a href="/dashboard" className={ctaClass}>My Games</a>
          ) : (
            <Discover label="Find a Game" className={ctaClass} />
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-200"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#0e0e0e] px-4 py-4 space-y-1">
          {LINKS.map((l, i) => (
            <Fragment key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                className={`block py-2 text-sm font-medium ${active(l.href) ? "text-[#c8f135]" : "text-zinc-300"}`}
              >
                {l.label}
              </Link>
              {i === 0 && (
                <Discover
                  label="Discover"
                  onNavigate={() => setOpen(false)}
                  className={`block w-full py-2 text-left text-sm font-medium ${discoverActive ? "text-[#c8f135]" : "text-zinc-300"}`}
                />
              )}
            </Fragment>
          ))}
          {showLogin && <a href="/login?role=player" className="block py-2 text-sm font-medium text-zinc-300">Log in</a>}
          {isLoggedIn ? (
            <a href="/dashboard" onClick={() => setOpen(false)} className={mobileCtaClass}>My Games</a>
          ) : (
            <Discover label="Find a Game" onNavigate={() => setOpen(false)} className={mobileCtaClass} />
          )}
        </div>
      )}
    </header>
  );
}
