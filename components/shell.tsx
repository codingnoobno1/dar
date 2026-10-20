import { signOut, switchRole } from "@/lib/actions";
import type { Notice } from "@/lib/domain";
import { initials } from "@/lib/format";
import { navFor } from "@/lib/nav";
import type { Session } from "@/lib/session";
import { SideNav } from "@/components/interactive";

export function Shell({
  session,
  notices,
  provider,
  children,
}: {
  session: Session;
  notices: Notice[];
  provider: "mssql" | "mongodb";
  children: React.ReactNode;
}) {
  const items = navFor(session.role);
  const database = provider === "mssql" ? "SQL Server" : "MongoDB";
  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="/dashboard">
          <strong>dar</strong>
          <span>Dubai<br />Property Auctions</span>
        </a>
        <SideNav items={items} className="side-nav" linkClass="side-link" />
        <div className="side-foot">
          <Skyline />
          <p className="mt-2">Dubai&apos;s next chapter lives here.</p>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <form className="search" action="/search">
            <span aria-hidden="true">⌕</span>
            <input name="q" placeholder="Search by location, property type or keyword" aria-label="Search" />
          </form>
          <span className="demo-badge">DEMO ONLY</span>
          <details className="user-menu">
            <summary className="icon-btn" aria-label="Notifications">
              ⌁{notices.length ? <span className="sr-only">{notices.length} notices</span> : null}
            </summary>
            <div className="menu-pop" style={{ width: 280 }}>
              {notices.length === 0 ? <p className="px-2 py-2 text-sm text-muted">No notices.</p> : null}
              {notices.map((notice) => (
                <a key={notice.id} href={notice.href}>
                  <strong className="block text-sm">{notice.title}</strong>
                  <span className="text-xs text-muted">{notice.body}</span>
                </a>
              ))}
            </div>
          </details>
          <details className="user-menu">
            <summary>
              <span className="avatar">{initials(session.name)}</span>
              <span className="hidden sm:block">
                <strong className="block text-sm">{session.name}</strong>
                <span className="text-xs capitalize text-muted">{session.role}</span>
              </span>
            </summary>
            <div className="menu-pop">
              <p className="px-2 py-1 text-xs tracking-wide text-muted uppercase">Demo role</p>
              {(["buyer", "seller", "operator"] as const).map((role) => (
                <form key={role} action={switchRole}>
                  <input type="hidden" name="role" value={role} />
                  <button type="submit">{role === session.role ? `${role} (current)` : `View as ${role}`}</button>
                </form>
              ))}
              <a href="/settings">Settings</a>
              <a href="/map">Screen index</a>
              <form action={signOut}>
                <button type="submit">Sign out</button>
              </form>
            </div>
          </details>
        </header>
        <SideNav items={items} className="top-nav" />
        <div className="page">{children}</div>
        <footer className="page-foot">
          <span>Fictional data · Simulated integrations · Not a genuine offer or government service</span>
          <span>dar · {database}</span>
        </footer>
      </div>
    </div>
  );
}

export function DatabaseError({ message }: { message: string }) {
  return (
    <main className="mx-auto grid min-h-screen max-w-xl place-items-center px-6">
      <section className="panel">
        <div className="kicker">Database</div>
        <h1 className="h2 mt-2">The selected database is not ready</h1>
        <p className="lede mt-3">{message}</p>
        <p className="mt-3 text-sm text-muted">
          Set DB_PROVIDER to mssql for local SQL Server Express, or mongodb for the prototype. Only one provider is used.
        </p>
        <a className="btn btn-teal mt-4" href="/login">Back to sign in</a>
      </section>
    </main>
  );
}

function Skyline() {
  return (
    <svg className="skyline" viewBox="0 0 220 70" fill="none" aria-hidden="true">
      <path d="M10 62h200" stroke="#c6a15a" strokeWidth="1" />
      <path d="M18 62V40h10v22M34 62V28h16v34M56 62V34h8v28M70 62V18h14l8 10v34M98 62V36h12v26M116 62V22h9v40M132 62V30h18v32M156 62V38h8v24M170 62V26h14v36M190 62V42h12v20" stroke="#d7e4e8" strokeWidth="1.2" />
      <path d="M108 22V8M108 8l4 4M108 8l-4 4" stroke="#c6a15a" strokeWidth="1.2" />
    </svg>
  );
}
