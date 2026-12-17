import { SeoNav } from "@/components/seo/SeoNav";
import { SeoFooter } from "@/components/seo/SeoFooter";

// The login page is a client component, so the (async, server) footer is added here.
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SeoNav />
      <div className="kk-auth">{children}</div>
      <SeoFooter />
    </>
  );
}
