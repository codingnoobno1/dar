import { notFound } from "next/navigation";
import { BidChart } from "@/components/cards";
import { Countdown, LiveRefresh } from "@/components/interactive";
import { PageHead, Pill } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, gstDate, sqft } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function MonitorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireSession();
  const db = await getDb();
  const auction = await db.auction(id);
  if (!auction) notFound();
  const property = await db.property(auction.propertyId);
  if (!property) notFound();
  const bids = await db.bidsForAuction(auction.id);
  return (
    <>
      <LiveRefresh seconds={10} />
      <PageHead kicker="Seller auction monitor" title={property.title} lede="Live auction performance. Bidder identities stay anonymous." actions={<Pill tone={auction.status === "live" ? "live" : "muted"}>{auction.status}</Pill>} />
      <div className="panel mb-4 flex flex-wrap items-center gap-4">
        <img src={property.images[0]} alt="" className="h-24 w-40 rounded-xl object-cover" />
        <div>
          <div className="text-sm text-muted">{property.community} · {property.beds} beds · {property.baths} baths · {sqft(property.sqft)}</div>
          <div className="mt-2"><Countdown end={auction.endAt} /></div>
        </div>
        <p className="max-w-sm text-sm text-muted">If a bid is placed in the final {auction.extensionWindowMinutes} minutes, the auction extends by {auction.extensionMinutes} minutes.</p>
      </div>
      <div className="grid-3 mb-4">
        <div className="panel"><div className="text-sm text-muted">Highest bid</div><div className="serif text-3xl">{aed(auction.currentBid)}</div></div>
        <div className="panel"><div className="text-sm text-muted">Bidders</div><div className="serif text-3xl">{auction.bidderCount}</div></div>
        <div className="panel"><div className="text-sm text-muted">Total bids</div><div className="serif text-3xl">{auction.bidCount}</div><div className="text-xs text-muted">Ends {gstDate(auction.endAt)}</div></div>
      </div>
      <div className="grid-2">
        <section className="panel">
          <h2 className="mb-2 font-semibold">Bid activity</h2>
          <BidChart points={bids.map((bid) => ({ amount: bid.amount, label: bid.alias }))} />
        </section>
        <section className="panel table-wrap">
          <h2 className="mb-2 font-semibold">Recent bids</h2>
          <table className="data">
            <thead><tr><th>#</th><th>Time</th><th>Amount</th><th>Bidder</th></tr></thead>
            <tbody>
              {[...bids].reverse().slice(0, 12).map((bid) => (
                <tr key={bid.id}><td>{bid.seq}</td><td>{gstDate(bid.createdAt)}</td><td>{aed(bid.amount)}</td><td>{bid.alias}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
      <div className="grid-3 mt-4">
        <div className="panel text-sm">Accepted bids cannot be altered or withdrawn once accepted.</div>
        <div className="panel text-sm">Participants are anonymous so sellers see aliases, not account names.</div>
        <div className="panel text-sm">Simulated environment. Activity shown is stored in the selected database.</div>
      </div>
    </>
  );
}
