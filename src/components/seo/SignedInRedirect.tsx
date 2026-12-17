"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/utils/api";

/** A signed-in player has no use for the pitch — send them straight to browse.
 *  Re-checked on pageshow, so coming Back to a cached home page still redirects. */
export function SignedInRedirect() {
  const router = useRouter();
  useEffect(() => {
    const check = () => {
      const { token, role, userId } = getSession();
      if (token && role === "player" && userId) router.replace("/dashboard");
    };
    check();
    window.addEventListener("pageshow", check);
    return () => window.removeEventListener("pageshow", check);
  }, [router]);
  return null;
}
