import { PropertyCard } from "@/components/cards";
import { PageHead, Pill } from "@/components/ui";
import { pairCatalog } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import type { Auction, Bid, Participation } from "@/lib/domain";
import { aed, gstDate } from "@/lib/format";
import { requireSession } from "@/lib/session";
import { redirect } from "next/navigation";

function ready(participation: Participation) {
  return participation.kyc === "completed" && participation.depositStatus === "held" && participation.terms === "accepted";
}

function continueHref(participation: Participation) {
  if (participation.kyc !== "completed") return `/auctions/${participation.auctionId}/eligibility`;
  if (participation.depositStatus !== "held") return `/auctions/${participation.auctionId}/deposit`;
  if (participation.terms !== "accepted") return `/auctions/${participation.auctionId}/terms`;
  return `/auctions/${participation.auctionId}`;
}

function standing(bid: Bid, auction: Auction | undefined) {
  if (!auction) return { label: "Recorded", tone: "muted" as const };
  if (auction.status === "completed") return { label: bid.amount >= auction.currentBid ? "Highest" : "Closed", tone: "muted" as const };
  if (auction.status !== "live") return { label: "Registered", tone: "soon" as const };
  return bid.amount >= auction.currentBid
    ? { label: "Leading", tone: "ok" as const }
    : { label: "Outbid", tone: "bad" as const };
}

export default async function DashboardPage() {
  const session = await requireSession();
  if (session.role === "seller") redirect("/seller/cases");
  if (session.role === "operator") redirect("/ops");
  const db = await getDb();
  const [properties, auctions, bids, watches, settlements, participations] = await Promise.all([
    db.properties(),
    db.auctions(),
    db.bidsForUser(session.userId),
    db.watchIds(session.userId),
    db.settlements(),
    db.participationsForUser(session.userId),
  ]);
  const auctionById = new Map(auctions.map((auction) => [auction.id, auction]));
  const propertyById = new Map(properties.map((property) => [property.id, property]));
  const spotlight = pairCatalog(properties, auctions)
    .filter((card) => card.property.marketplace || card.auction.status === "live")
    .sort((a, b) => Number(b.auction.status === "live") - Number(a.auction.status === "live"))
    .slice(0, 3);
  const latestByAuction = new Map<string, Bid>();
  for (const bid of bids) {
    if (!latestByAuction.has(bid.auctionId)) latestByAuction.set(bid.auctionId, bid);
  }
  const recent = [...latestByAuction.values()].slice(0, 5);
  const buyerSettlements = settlements.filter((item) => item.buyerId === session.userId);
  const openSettlement = buyerSettlements.find((item) => item.stage === "review") ?? buyerSettlements[0];
  const readyLive = auctions
    .filter((auction) => auction.status === "live" && participations.some((item) => item.auctionId === auction.id && ready(item)))
    .sort((a, b) => new Date(a.endAt).getTime() - new Date(b.endAt).getTime());
  const liveFocus = readyLive.find((auction) => auction.id === "auc-waterfront") ?? readyLive[0];
  const blocked = participations.filter((item) => !ready(item));
  const eligibilityFocus = blocked.find((item) => item.auctionId === "auc-emirates") ?? blocked[0];
  const depositFocus = participations.find((item) => item.auctionId === "auc-hills" && item.depositStatus === "held")
    ?? participations.find((item) => item.depositStatus === "held");
  const gates = [...participations].sort((a, b) => Number(ready(a)) - Number(ready(b)));

  return (
    <>
      <PageHead
        kicker="Buyer"
        title={`Welcome, ${session.name.split(" ")[0]}`}
        lede="Live rooms you can enter, gates still open, and settlement files for this demo account."
        actions={<a className="btn btn-teal" href="/marketplace">Auction marketplace</a>}
      />
      <div className="grid-3 mb-4">
        <a className="panel" href="/bids">
          <div className="text-sm text-muted">Bids recorded</div>
          <div className="serif text-4xl">{bids.length}</div>
          <div className="text-sm">On {latestByAuction.size} auctions</div>
        </a>
        <a className="panel" href="/watchlist">
          <div className="text-sm text-muted">Watchlist</div>
          <div className="serif text-4xl">{watches.length}</div>
          <div className="text-sm">Saved properties</div>
        </a>
        <a className="panel" href={openSettlement ? `/transactions/${openSettlement.id}` : "/transactions"}>
          <div className="text-sm text-muted">Open settlement</div>
          <div className="serif text-3xl">{openSettlement ? aed(openSettlement.finalBid || openSettlement.salePrice) : "—"}</div>
          <div className="text-sm">{openSettlement ? openSettlement.nextStep : "No file yet"}</div>
        </a>
      </div>
      <div className="btn-row mb-4">
        {liveFocus ? <a className="btn btn-teal" href={`/auctions/${liveFocus.id}/live`}>Enter live room</a> : null}
        {eligibilityFocus ? <a className="btn btn-line" href={continueHref(eligibilityFocus)}>Finish eligibility</a> : null}
        {depositFocus ? <a className="btn btn-line" href={`/auctions/${depositFocus.auctionId}/deposit`}>View deposit</a> : null}
        {openSettlement ? <a className="btn btn-line" href={`/transactions/${openSettlement.id}`}>Settlement</a> : null}
      </div>
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 className="text-lg font-semibold">Auctions to follow</h2>
        <a className="text-sm text-teal" href="/marketplace">View marketplace</a>
      </div>
      <div className="cards mb-4">
        {spotlight.map((card) => (
          <PropertyCard key={card.property.id} card={card} watched={watches.includes(card.property.id)} returnTo="/dashboard" />
        ))}
      </div>
      <div className="grid-2">
        <section className="panel">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3>Your latest bids</h3>
            <a className="text-sm text-teal" href="/bids">All bids</a>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Property</th><th>Alias</th><th>Amount</th><th>Standing</th></tr></thead>
              <tbody>
                {recent.map((bid) => {
                  const auction = auctionById.get(bid.auctionId);
                  const property = auction ? propertyById.get(auction.propertyId) : undefined;
                  const position = standing(bid, auction);
                  const href = auction?.status === "live" ? `/auctions/${bid.auctionId}/live` : `/auctions/${bid.auctionId}`;
                  return (
                    <tr key={bid.id}>
                      <td>
                        <a className="font-semibold text-teal" href={href}>{property?.title ?? auction?.reference}</a>
                        <div className="text-xs text-muted">{gstDate(bid.createdAt)}</div>
                      </td>
                      <td>{bid.alias}</td>
                      <td>{aed(bid.amount)}</td>
                      <td><Pill tone={position.tone}>{position.label}</Pill></td>
                    </tr>
                  );
                })}
                {recent.length === 0 ? <tr><td colSpan={4}>No bids recorded for this account.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel">
          <h3>Participation</h3>
          <div className="divide-y divide-[#f0ebe3]">
            {gates.map((item) => {
              const auction = auctionById.get(item.auctionId);
              const property = auction ? propertyById.get(auction.propertyId) : undefined;
              const open = ready(item) && auction?.status === "live";
              return (
                <div key={item.id} className="py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold">{property?.title ?? auction?.reference ?? item.auctionId}</div>
                      <div className="text-xs text-muted">Alias {item.alias} · Deposit {aed(item.depositAmount)}</div>
                    </div>
                    <a className="text-sm text-teal" href={open ? `/auctions/${item.auctionId}/live` : continueHref(item)}>
                      {open ? "Live room" : ready(item) ? "Open" : "Continue"}
                    </a>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Pill tone={item.kyc === "completed" ? "ok" : "warn"}>{item.kyc === "completed" ? "Identity" : "Identity due"}</Pill>
                    <Pill tone={item.depositStatus === "held" ? "ok" : "warn"}>{item.depositStatus === "held" ? "Deposit held" : "Deposit due"}</Pill>
                    <Pill tone={item.terms === "accepted" ? "ok" : "warn"}>{item.terms === "accepted" ? "Terms" : "Terms due"}</Pill>
                  </div>
                </div>
              );
            })}
            {gates.length === 0 ? <p className="text-sm text-muted">No auction registrations yet.</p> : null}
          </div>
        </section>
      </div>
      <section className="panel mt-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3>Settlements</h3>
          <a className="text-sm text-teal" href="/transactions">All transactions</a>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>File</th><th>Property</th><th>Next step</th><th>Amount</th><th></th></tr></thead>
            <tbody>
              {buyerSettlements.map((item) => {
                const current = item.steps.find((step) => step.state === "current");
                return (
                  <tr key={item.id}>
                    <td>{item.reference}</td>
                    <td>{item.title}<div className="text-xs text-muted">{item.location}</div></td>
                    <td>{current?.title ?? item.nextStep}</td>
                    <td>{item.finalBid ? aed(item.finalBid) : item.paymentStatus}</td>
                    <td><a className="text-teal" href={`/transactions/${item.id}`}>Open</a></td>
                  </tr>
                );
              })}
              {buyerSettlements.length === 0 ? <tr><td colSpan={5}>No settlement files for this account.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
