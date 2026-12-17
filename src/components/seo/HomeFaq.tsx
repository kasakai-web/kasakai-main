"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { LANDING_FAQS } from "@/config/landing";

/** A player FAQ (default: config/landing.ts), in the mock's accordion. */
export function HomeFaq({ items = LANDING_FAQS }: { items?: { question: string; answer: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-white/10 border-y border-white/10">
      {items.map((faq, i) => (
        <div key={faq.question}>
          <button
            type="button"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-[#f4efe8] hover:text-[#f4efe8]"
          >
            <span>{faq.question}</span>
            <ChevronDown className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${open === i ? "rotate-180 text-[#f4efe8]" : ""}`} aria-hidden="true" />
          </button>
          {/* Always in the HTML (crawlers read it); only hidden when closed. */}
          <p hidden={open !== i} className="pb-4 text-sm leading-relaxed text-zinc-400">{faq.answer}</p>
        </div>
      ))}
    </div>
  );
}
