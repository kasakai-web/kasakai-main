import type { CSSProperties } from "react";

// The square KASA / KAI block from the dashboard navbar (app/dashboard/layout.tsx), for the Discover navbar and footer.
const half: CSSProperties = { flex: 1, display: "flex", alignItems: "center", justifyContent: "center" };
const word: CSSProperties = { fontFamily: "var(--cond)", fontWeight: 800, fontSize: "9.5px", letterSpacing: "0.1em", lineHeight: 1 };

export function KasaKaiLogo() {
  return (
    <div
      role="img"
      aria-label="Kasa Kai"
      style={{ display: "flex", flexDirection: "column", width: 36, height: 36, overflow: "hidden", border: "1.5px solid #2a2a2a", flexShrink: 0 }}
    >
      <div style={{ ...half, background: "var(--white)" }}>
        <span style={{ ...word, color: "#000" }}>KASA</span>
      </div>
      <div style={{ ...half, background: "#000", borderTop: "1.5px solid #2a2a2a" }}>
        <span style={{ ...word, color: "var(--white)" }}>KAI</span>
      </div>
    </div>
  );
}
