import { Countdown } from "@/components/interactive";
import { Pill } from "@/components/ui";
import { pairCatalog, sortCards, type Card } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { aed, gstDay, sqft } from "@/lib/format";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

function rank(card: Card) {
  const generic = card.property.description.includes("prepared so the dar demonstration");
  const namedView = Boolean(card.property.view) && card.property.view !== "Community";
  return (card.property.marketplace ? 8 : 0) + (card.auction.status === "live" ? 4 : 0) + (generic ? 0 : 3) + (namedView ? 2 : 0) + (card.property.featured ? 1 : 0);
}

function brief(text: string, limit = 220) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, limit).trim()}…`;
}

function openHref(card: Card, signedIn: boolean) {
  if (!signedIn) return "/login";
  return card.auction.status === "live" ? `/auctions/${card.auction.id}` : `/properties/${card.property.id}`;
}

export default async function PortfolioPage() {
  const session = await getSession();
  let cards: Card[] = [];
  let databaseError = "";
  try {
    const db = await getDb();
    cards = pairCatalog(await db.properties(), await db.auctions());
  } catch (error) {
    databaseError = error instanceof Error ? error.message : "Database connection failed.";
  }
  const offered = sortCards(
    cards.filter((card) => (card.property.marketplace || card.auction.status === "live" || card.auction.status === "upcoming") && !card.property.title.startsWith("Property #")),
    "featured",
  ).sort((a, b) => rank(b) - rank(a));
  const lead = offered.find((card) => card.property.id === "prop-marina") ?? offered[0];
  const portfolio = offered.filter((card) => card !== lead).slice(0, 8);
  const live = cards.filter((card) => card.auction.status === "live").length;
  const upcoming = cards.filter((card) => card.auction.status === "upcoming").length;
  const communities = [...new Set(offered.map((card) => card.property.community))].slice(0, 8);
  const signedIn = Boolean(session);
  const enter = signedIn ? "/dashboard" : "/login";

  return (
    <main className="min-h-screen bg-paper">
      <header className="topbar">
        <a className="flex items-center gap-2" href="/">
          <strong className="serif text-3xl leading-none text-gold">dar</strong>
          <span className="text-xs leading-tight text-navy">Dubai<br />Property Auctions</span>
        </a>
        <nav className="hidden items-center gap-4 text-sm md:flex">
          <a className="font-semibold text-teal" href="#who">Who we are</a>
          <a href="#what">What we are</a>
          <a href="#path">How an auction moves</a>
          <a href="#portfolio">Portfolio</a>
        </nav>
        <span className="demo-badge">DEMO ONLY</span>
        <a className="btn btn-teal" href={enter}>{signedIn ? "Open workspace" : "Sign in"}</a>
      </header>

      <section id="who" className="mx-auto grid max-w-6xl scroll-mt-20 gap-10 px-6 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div>
          <p className="kicker">Who we are</p>
          <h1 className="h1 mt-2">We are dar, Dubai Property Auctions.</h1>
          <p className="mt-4 max-w-xl text-lg leading-8">
            We are a property auction house for Dubai. A home is photographed, described, and offered under written rules. Bids are taken under an alias, in the published increment, and kept in the auction record.
          </p>
          <p className="lede mt-3 max-w-xl">
            The house has three seats. A buyer comes to bid. A seller brings the property. An operator decides when a case is clear enough to publish, and stays with the file through settlement. Trusted. Transparent. Built for a brighter Dubai.
          </p>
          <div className="btn-row mt-6">
            <a className="btn btn-teal" href="#portfolio">See the portfolio</a>
            <a className="btn btn-line" href="/login">Sign in</a>
          </div>
        </div>
        <div className="grid gap-3">
          <div className="hero-photo relative min-h-56 overflow-hidden rounded-2xl">
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1e25] to-transparent p-6 text-white">
              <p className="tracking-[0.18em] text-xs text-gold">DUBAI PROPERTY AUCTIONS</p>
              <p className="serif mt-2 text-3xl">Iconic properties. Lasting opportunities.</p>
            </div>
          </div>
          <div className="panel">
            <h2 className="font-semibold">What you can see before you sign in</h2>
            <ul className="mt-3 space-y-2 text-sm leading-6">
              <li>The community, size, view, and guide price of each home.</li>
              <li>Whether the auction is live or still scheduled, and the current bid.</li>
              <li>The deposit, the bid increment, and how many bids are already on the record.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="what" className="band scroll-mt-20 bg-navy text-white">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <p className="kicker">What we are</p>
          <h2 className="h2 mt-2 max-w-3xl" style={{ color: "#ffffff" }}>We run the auction and keep the record.</h2>
          <p className="mt-3 max-w-3xl leading-7 text-[#d5e2e6]">
            dar publishes the listing, opens and closes the room, and stores the bid history. An appointed bank holds the participation deposit in a segregated account. A licensed institution, when the buyer chooses financing, assesses that buyer under its own rules. The Dubai Land Department registers the transfer of title after the award.
          </p>
          <div className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {[
              ["01", "A public catalogue", "The portfolio is open. Account, identity, and deposit come later, when someone wants to bid or list."],
              ["02", "A gated auction", "A bid is accepted only after identity is approved, the deposit is held, and the auction terms are accepted."],
              ["03", "A seller case file", "Ownership, valuation, permits, and disclosures are collected on a case. A draft is not a published auction."],
              ["04", "An operator desk", "Publication, compliance holds, the provisional award, and settlement stay with the operator until the file is clear."],
            ].map(([n, title, copy]) => (
              <article key={n} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs tracking-[0.16em] text-gold">{n}</div>
                <h3 className="mt-2 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#d5e2e6]">{copy}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-sm text-[#9fb1b7]">This build is a demonstration. The homes, bids, deposits, and approvals on these pages are fictional. No funds move.</p>
        </div>
      </section>

      <section id="path" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-14">
        <p className="kicker">How an auction moves</p>
        <h2 className="h2 mt-2">From a seller’s case to a registered transfer.</h2>
        <ol className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[
            ["1", "Case", "The seller records the address, title reference, size, and the person authorised to represent the owner."],
            ["2", "Evidence", "Title, valuation, NOC, and permit items are checked. A missing item keeps the case off the market."],
            ["3", "Publication", "The operator sets the opening price, increment, deposit, reserve treatment, and the auction window, then publishes."],
            ["4", "Eligibility", "The buyer completes identity, lodges the illustrative deposit with the appointed provider, and accepts the terms."],
            ["5", "Live room", "Bids move in the published increment. A bid inside the closing window can extend the auction."],
            ["6", "Result", "The room closes on a provisional award. The result names the alias, the amount, and the next settlement step."],
            ["7", "Settlement", "Payment evidence, any financing file, and the transfer documents are assembled for review."],
            ["8", "Registration", "The Dubai Land Department step tracks the transfer. Title issues only when that office completes it."],
          ].map(([n, title, copy]) => (
            <li key={n} className="panel">
              <div className="text-xs tracking-[0.16em] text-gold">Step {n}</div>
              <h3 className="mt-1 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{copy}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-4 md:grid-cols-3">
        <div className="panel"><div className="text-sm text-muted">Live auctions now</div><div className="serif text-4xl">{live}</div><p className="mt-1 text-sm text-muted">Rooms currently accepting simulated bids.</p></div>
        <div className="panel"><div className="text-sm text-muted">Upcoming</div><div className="serif text-4xl">{upcoming}</div><p className="mt-1 text-sm text-muted">Properties scheduled and not yet open.</p></div>
        <div className="panel"><div className="text-sm text-muted">Communities in view</div><div className="serif text-4xl">{communities.length}</div><p className="mt-1 text-sm text-muted">{communities.join(" · ")}</p></div>
      </section>

      <section id="portfolio" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-10">
        <div className="mb-4">
          <p className="kicker">Portfolio</p>
          <h2 className="h2 mt-2">The homes we are offering</h2>
          <p className="lede max-w-3xl">Each home below is a sample prepared so the case, the live room, and the settlement can be walked through. Figures are illustrative.</p>
        </div>
        {databaseError ? <div className="banner bad">{databaseError}</div> : null}
        {lead ? <Lead card={lead} signedIn={signedIn} /> : null}
        <div className="cards mt-4">
          {portfolio.map((card) => <Lot key={card.property.id} card={card} signedIn={signedIn} />)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <p className="kicker">Who uses dar</p>
        <h2 className="h2 mt-2">Three seats, one auction.</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            ["Buyer", "You study the home, then sign in. Identity, a participation deposit, and the auction terms are completed before a bid is recorded under your alias.", "alex.chen@demo.com"],
            ["Seller", "You open a case with the address, title reference, and representative. Documents are requested. An operator publishes only after the hold items are clear.", "seller@demo.com"],
            ["Operator", "You keep the queue: compliance, publication holds, the provisional award, refunds, and the registration tracker.", "operator@demo.com"],
          ].map(([title, copy, email]) => (
            <article key={title} className="panel">
              <h3 className="font-semibold">{title}</h3>
              <p className="lede mt-2">{copy}</p>
              <p className="mt-3 text-sm text-muted">Demo account {email}</p>
              <a className="mt-3 inline-block text-sm text-teal" href="/login">Sign in as {title.toLowerCase()}</a>
            </article>
          ))}
        </div>
      </section>
      <footer className="page-foot">
        <span>Fictional data · Simulated integrations · Not a genuine offer or government service</span>
        <a className="text-teal" href="/login">Sign in</a>
      </footer>
    </main>
  );
}

function Lead({ card, signedIn }: { card: Card; signedIn: boolean }) {
  const { property, auction } = card;
  const liveAuction = auction.status === "live";
  return (
    <article className="panel grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <img src={property.images[0]} alt="" className="h-80 w-full rounded-2xl object-cover" />
      <div>
        <Pill tone={liveAuction ? "live" : "soon"}>{liveAuction ? "Featured live auction" : "Featured upcoming auction"}</Pill>
        <h3 className="mt-3 text-3xl font-semibold">{property.title}</h3>
        <p className="mt-1 text-sm text-muted">{property.unitLabel ? `${property.unitLabel} · ` : ""}{property.community}, {property.city}</p>
        <p className="mt-3 text-sm leading-6">{brief(property.description)}</p>
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
          <Fact label="Bedrooms" value={String(property.beds)} />
          <Fact label="Bathrooms" value={String(property.baths)} />
          <Fact label="Area" value={sqft(property.sqft)} />
          <Fact label="View" value={property.view || "—"} />
        </div>
        <div className="kv mt-4">
          <span>{liveAuction ? "Current bid" : "Opening bid"}</span><strong>{aed(auction.currentBid || auction.startingPrice)}</strong>
          <span>Guide price</span><strong>{property.guidePrice ? aed(property.guidePrice) : "To follow"}</strong>
          <span>Participation deposit</span><strong>{aed(auction.depositAmount)}</strong>
          <span>Bid increment</span><strong>{aed(auction.bidIncrement)}</strong>
          <span>Bids on record</span><strong>{auction.bidCount}</strong>
          <span>Reference</span><strong>{auction.reference}</strong>
        </div>
        <div className="mt-3 text-sm">
          {liveAuction ? <span className="text-muted">Closes in </span> : <span className="text-muted">Starts </span>}
          {liveAuction ? <Countdown end={auction.endAt} compact /> : <strong>{gstDay(auction.startAt)}</strong>}
        </div>
        <a className="btn btn-teal mt-4" href={openHref(card, signedIn)}>{signedIn ? "Open this auction" : "Sign in to open this home"}</a>
      </div>
    </article>
  );
}

function Lot({ card, signedIn }: { card: Card; signedIn: boolean }) {
  const { property, auction } = card;
  const liveAuction = auction.status === "live";
  return (
    <article className="card">
      <div className="relative">
        <img src={property.images[0]} alt="" />
        <div className="absolute top-3 left-3">
          <Pill tone={liveAuction ? "live" : auction.status === "completed" ? "ok" : "soon"}>{liveAuction ? "Live auction" : auction.status === "upcoming" ? "Upcoming" : auction.status}</Pill>
        </div>
      </div>
      <div className="card-body">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold">{property.title}</h3>
          <span className="text-right text-xs text-muted">{property.type}</span>
        </div>
        <p className="text-sm text-muted">{property.community} · {property.view}</p>
        <div className="meta">
          <span>{property.beds} bed</span>
          <span>{property.baths} bath</span>
          <span>{sqft(property.sqft)}</span>
        </div>
        <p className="text-sm leading-6">{brief(property.description, 110)}</p>
        <div className="price-row">
          <div>
            <div className="text-xs text-muted">{liveAuction ? "Current bid" : "Opening bid"}</div>
            <div className="price">{aed(auction.currentBid || auction.startingPrice)}</div>
            <div className="text-xs text-muted">Deposit {aed(auction.depositAmount)} · {auction.bidCount} bids</div>
          </div>
          <div className="text-right text-sm">
            {liveAuction ? (
              <>
                <div className="text-xs text-muted">Closes in</div>
                <Countdown end={auction.endAt} compact />
              </>
            ) : (
              <>
                <div className="text-xs text-muted">Starts</div>
                <strong>{gstDay(auction.startAt)}</strong>
              </>
            )}
          </div>
        </div>
        <a className={`btn ${liveAuction ? "btn-teal" : "btn-line"}`} href={openHref(card, signedIn)}>
          {signedIn ? "View details" : "Sign in to open"}
        </a>
      </div>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-muted">{label}</div>
      <strong>{value}</strong>
    </div>
  );
}
