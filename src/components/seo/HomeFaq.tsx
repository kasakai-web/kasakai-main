"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { LANDING_FAQS } from "@/config/landing";

/** The site's own player FAQ (config/landing.ts), in the mock's accordion. */
export function HomeFaq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-white/10 border-y border-white/10">
      {LANDING_FAQS.map((faq, i) => (
        <div key={faq.id}>
          <button
            type="button"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-white hover:text-[#c8f135]"
          >
            <span>{faq.question}</span>
            <ChevronDown className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${open === i ? "rotate-180 text-[#c8f135]" : ""}`} aria-hidden="true" />
          </button>
          {/* Always in the HTML (crawlers read it); only hidden when closed. */}
          <p hidden={open !== i} className="pb-4 text-sm leading-relaxed text-zinc-400">{faq.answer}</p>
        </div>
      ))}
    </div>
  );
}
