import Image from "next/image";

// The KASA / KAI logo image, shared by the dashboard navbar and the Discover navbar + footer.
// The grey border keeps the black half from melting into the dark navbars.
export function KasaKaiLogo() {
  return (
    <Image
      src="/kasa-kai-logo.jpg"
      alt="Kasa Kai"
      width={36}
      height={36}
      style={{ width: 36, height: 36, border: "1.5px solid #2a2a2a", flexShrink: 0 }}
    />
  );
}
