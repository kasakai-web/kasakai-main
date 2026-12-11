"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MapPin, Menu, Wallet, X } from "lucide-react";
import { useIsLoggedIn } from "@/hooks/useIsLoggedIn";
import { buildApiUrl, getSession } from "@/utils/api";
import { Discover } from "./Discover";
import { LoginDialog } from "./LoginDialog";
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
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  // A tap anywhere outside the navbar/menu (or Escape) folds the menu away.
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  // Signed in, the nav shows the wallet balance (same endpoint and live event as the dashboard sidebar).
  const [walletPaise, setWalletPaise] = useState<number | null>(null);
  useEffect(() => {
    if (!isLoggedIn) return;
    fetch(buildApiUrl("/players/me/wallet"), { headers: { Authorization: `Bearer ${getSession().token}` } })
      .then((r) => r.json())
      .then((d) => d?.success && setWalletPaise(d.data?.wallet?.availablePaise ?? d.data?.wallet?.balancePaise ?? 0))
      .catch(() => {});
    const onUpdate = (e: Event) => setWalletPaise((e as CustomEvent<{ availablePaise: number }>).detail.availablePaise);
    window.addEventListener("kk-wallet-update", onUpdate);
    return () => window.removeEventListener("kk-wallet-update", onUpdate);
  }, [isLoggedIn]);
  // Log in opens the login flow in a popup over this page, not /login.
  const loginRef = useRef<HTMLDialogElement>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const openLogin = (e: React.MouseEvent) => {
    e.preventDefault();
    close();
    setLoginOpen(true);
    loginRef.current?.showModal();
  };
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
        ? "text-[#f4efe8] underline underline-offset-8 decoration-2"
        : "text-zinc-300 hover:text-[#f4efe8] hover:underline underline-offset-8"
    }`;
  // Signed in, the wallet pill leads to the dashboard wallet; signed out, the pin opens the city picker.
  const ctaClass = "inline-flex items-center gap-1.5 rounded-lg bg-[#c8f135] px-3 sm:px-4 py-2 text-xs font-bold text-black hover:bg-[#d6ff4a] whitespace-nowrap";
  const mobileLink = (on: boolean) =>
    `block w-full py-2 text-left text-sm font-medium ${on ? "text-[#f4efe8] font-bold" : "text-zinc-300"}`;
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
    // The menu is the header's sibling, not its child: a backdrop-filter parent would stop the menu's own blur reaching the page.
    <div ref={wrapRef} className="kk-site sticky top-0 z-40">
    <header className={`font-sans border-b border-white/10 bg-[#090909]/95 backdrop-blur-md`}>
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
              {walletPaise !== null && (
                <a href="/dashboard/wallet" title="Wallet balance" className={`${ctaClass} tabular-nums`}>
                  <Wallet size={14} aria-hidden />₹{(walletPaise / 100).toLocaleString("en-IN")}
                </a>
              )}
              <a
                href="/dashboard"
                title={me.name || "Your profile"}
                aria-label="Your profile – go to dashboard"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/60 bg-[#141414] text-xs font-bold text-[#f4efe8]"
              >
                {me.image ? (
                  <Image src={me.image} alt="" width={36} height={36} className="h-full w-full object-cover" />
                ) : (
                  (me.name || "Me").substring(0, 2).toUpperCase()
                )}
              </a>
            </>
          ) : (
            <Discover
              label={<><MapPin size={16} fill="currentColor" className="[&>circle]:fill-[#090909]" aria-hidden /><span className="sr-only">Change city</span></>}
              alwaysAsk
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/40 text-[#f4efe8] hover:bg-white/5"
            />
          )}
          {showLogin && (
            <a href="/login?role=player" onClick={openLogin} className="hidden md:inline text-sm font-medium text-zinc-300 hover:text-[#f4efe8] whitespace-nowrap">
              Log in
            </a>
          )}
          {/* Signed in, the wallet and profile take the menu's place on phones. */}
          {!isLoggedIn && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-200"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          )}
        </div>
      </div>
    </header>
      {/* Floats over the page (absolute), so opening it does not push the content down. */}
      {open && (
        <nav
          aria-label="Primary mobile"
          className="kk-slide font-sans md:hidden absolute inset-x-3 top-full mt-2 rounded-xl bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(20,20,20,0.6))] px-4 py-3 shadow-[0_20px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl backdrop-saturate-150"
        >
          <Link href="/" onClick={close} className={mobileLink(active("/"))}>Home</Link>
          <Discover label="Discover" onNavigate={close} className={mobileLink(discoverActive)} />
          {LINKS.slice(1).map((l) => (
            <Link key={l.href} href={l.href} onClick={close} className={mobileLink(active(l.href))}>
              {l.label}
            </Link>
          ))}
          {showLogin && (
            <a href="/login?role=player" onClick={openLogin} className="mt-2 block w-full rounded-lg bg-[#c8f135] px-4 py-2.5 text-center text-sm font-bold text-black">
              Log in
            </a>
          )}
        </nav>
      )}
      {showLogin && (
        <LoginDialog dialogRef={loginRef} open={loginOpen} onClosed={() => setLoginOpen(false)} onDone={() => {}} />
      )}
    </div>
  );
}
