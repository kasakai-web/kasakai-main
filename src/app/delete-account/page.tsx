import Link from "next/link";

// The public page for deleting a KasaKai account. Google Play requires a web
// address where people can ask for deletion without installing the app, and it
// must be readable signed out, so it lives outside /dashboard. The deletion
// itself happens at /dashboard/delete-account (or in the app: Profile → Delete
// account); both call the same endpoint (kasakai-backend utils/accountDeletion.js).

export const metadata = {
  title: "Delete your account",
  alternates: { canonical: "/delete-account" },
  description: "How to delete your Kasa Kai account, and what happens to your data and wallet.",
};

const muted = { color: "var(--muted)" } as const;

export default function DeleteAccountInfoPage() {
  return (
    <main style={{ minHeight: "100vh", background: "var(--black)", color: "var(--white)", padding: "40px 20px 80px" }}>
      <div style={{ maxWidth: 680, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
        <Link href="/" style={{ ...muted, fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", textDecoration: "none" }}>
          ← Kasa Kai
        </Link>
        <h1 style={{ fontSize: 36, margin: 0 }}>Delete your Kasa Kai account</h1>

        <section>
          <h2 style={{ fontSize: 18 }}>How to delete it</h2>
          <ol style={{ lineHeight: 1.7, paddingLeft: 20 }}>
            <li>In the Kasa Kai app: open Profile, then tap Delete account.</li>
            <li>On this website: sign in, then confirm on the next page.</li>
            <li>Can&apos;t sign in? Email contact@kasakai.in from the address on your account, with your mobile number.</li>
          </ol>
          <Link
            href="/login?redirect=/dashboard/delete-account"
            style={{ display: "inline-block", marginTop: 8, padding: "12px 22px", borderRadius: 999, background: "#c8f135", color: "#090909", fontWeight: 700, textDecoration: "none" }}
          >
            Sign in to delete your account
          </Link>
        </section>

        <section>
          <h2 style={{ fontSize: 18 }}>Before you can delete it</h2>
          <p style={{ lineHeight: 1.7 }}>
            Cancel or play any games you have booked that are still to come, including guests you booked and requests
            waiting on an organiser.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18 }}>What is deleted</h2>
          <p style={{ lineHeight: 1.7 }}>
            Your name, mobile and WhatsApp number, email, photo, Google sign-in, preferences and notifications. Your
            account can no longer sign in, and the same number can start a new account later. Nothing carries over to it.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18 }}>What is kept, and why</h2>
          <p style={{ lineHeight: 1.7 }}>
            Games you played stay on organisers&apos; records as &quot;Deleted player&quot;, so their rosters and
            results still add up. Payment and wallet records are kept for up to 5 years for financial and tax
            compliance, without your name or contact details.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18 }}>Your wallet and passes</h2>
          <ul style={{ lineHeight: 1.7, paddingLeft: 20 }}>
            <li>
              Money left in your wallet: we refund the money you added (offer bonuses aren&apos;t refundable) to your
              original payment method within 7 working days.
            </li>
            <li>A negative balance from an unpaid cancellation fee is written off.</li>
            <li>Any pass you hold ends with the account and isn&apos;t refunded. You&apos;ll see it named before you confirm.</li>
          </ul>
        </section>

        <p style={{ ...muted, fontSize: 13 }}>
          Questions? Email <a href="mailto:contact@kasakai.in" style={{ color: "var(--violet)" }}>contact@kasakai.in</a>.
          See also our <Link href="/privacy" style={{ color: "var(--violet)" }}>privacy policy</Link>.
        </p>
      </div>
    </main>
  );
}
