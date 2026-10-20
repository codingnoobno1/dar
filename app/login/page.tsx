import { redirect } from "next/navigation";
import { SignInForm } from "@/components/sign-in-form";
import { one } from "@/lib/format";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (session) redirect("/dashboard");
  const query = await searchParams;
  return (
    <main className="grid min-h-screen lg:grid-cols-[248px_1fr_280px]">
      <aside className="sidebar hidden lg:flex">
        <a className="brand" href="/">
          <strong>dar</strong>
          <span>Dubai<br />Property Auctions</span>
        </a>
        <nav className="side-nav">
          <a className="side-link" href="/">Portfolio</a>
          <a className="side-link active" href="/login">Sign in</a>
          <a className="side-link" href="/marketplace">Properties</a>
          <a className="side-link" href="/auctions">Auctions</a>
        </nav>
        <div className="side-foot">
          <p className="tracking-wide text-gold">Transparent auctions<br />A brighter Dubai</p>
        </div>
      </aside>
      <section className="px-6 py-8 lg:px-10">
        <p className="kicker">Welcome to dar</p>
        <h1 className="h1 mt-2">Sign in</h1>
        <p className="mt-2 tracking-[0.18em] text-sm text-muted">DUBAI PROPERTY AUCTIONS</p>
        <p className="lede mb-6">Trusted. Transparent. Built for a brighter Dubai.</p>
        <SignInForm error={one(query.error)} />
        <p className="mt-6 text-xs text-muted">© {new Date().getFullYear()} dar — Dubai Property Auctions. Demonstration only.</p>
      </section>
      <aside className="hero-photo relative hidden min-h-screen lg:block">
        <div className="absolute top-6 right-6"><span className="demo-badge">DEMO ONLY</span></div>
        <div className="absolute right-8 bottom-16 text-right text-white">
          <p className="tracking-[0.2em]">ICONIC PROPERTIES</p>
          <p className="tracking-[0.2em]">LASTING OPPORTUNITIES</p>
        </div>
      </aside>
    </main>
  );
}
