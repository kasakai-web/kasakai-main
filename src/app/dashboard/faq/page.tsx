"use client";

import { useState } from "react";
import { PLAYER_FAQS as FAQS } from "@/config/playerFaq";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

  return (
    <div className="player-dashboard-container">
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-title">Frequently Asked Questions (FAQs)</div>
        </div>
      </div>
        <>
          {FAQS.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                style={{
                  borderBottom: "1px solid var(--border)",
                  background: isOpen ? "rgba(196,213,108,0.04)" : "transparent",
                  transition: "background 0.2s ease",
                }}
              >
                <button
                  onClick={() => toggle(i)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "20px",
                    padding: "24px 20px",
                    textAlign: "left",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "16px", minWidth: 0 }}>
                    <span style={{
                      fontFamily: "var(--mono)",
                      fontSize: "clamp(15px, 3vw, 18px)",
                      color: isOpen ? "var(--lime)" : "#3a3a3a",
                      letterSpacing: ".05em",
                      flexShrink: 0,
                      transition: "color 0.2s ease",
                    }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span style={{
                      fontFamily: "var(--cond)",
                      fontWeight: 700,
                      fontSize: "clamp(18px, 3.5vw, 22px)",
                      letterSpacing: ".02em",
                      lineHeight: 1.2,
                      color: isOpen ? "var(--white)" : "#c0bdb8",
                      transition: "color 0.2s ease",
                    }}>
                      {item.question}
                    </span>
                  </div>

                  <span style={{
                    width: "32px",
                    height: "32px",
                    minWidth: "32px",
                    border: `1px solid ${isOpen ? "var(--lime)" : "var(--border)"}`,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: isOpen ? "var(--lime)" : "var(--muted)",
                    fontSize: "20px",
                    lineHeight: 1,
                    transform: isOpen ? "rotate(45deg)" : "none",
                    transition: "transform 0.25s ease, border-color 0.2s ease, color 0.2s ease",
                    flexShrink: 0,
                  }}>
                    +
                  </span>
                </button>

                <div style={{
                  maxHeight: isOpen ? "500px" : "0",
                  overflow: "hidden",
                  transition: "max-height 0.35s ease",
                }}>
                  <p style={{
                    fontFamily: "var(--body)",
                    fontSize: "16px",
                    fontWeight: 400,
                    lineHeight: 1.85,
                    color: "var(--muted)",
                    padding: "0 20px 26px 62px",
                    margin: 0,
                  }}>
                    {item.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </>
      </div>
  );
}