import { notFound } from "next/navigation";
import { BidDialog, Countdown, LiveRefresh } from "@/components/interactive";
import { Flash, Pill } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, gstDate, one, sqft } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function LiveRoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const session = await requireSession();
  const db = await getDb();
  const auction = await db.auction(id);
  if (!auction) notFound();
  const property = await db.property(auction.propertyId);
  if (!property) notFound();
  const bids = await db.bidsForAuction(auction.id);
  const part = await db.participation(session.userId, auction.id);
  const eligible = session.role === "buyer" && part?.kyc === "completed" && part.depositStatus === "held" && part.terms === "accepted";
  const latest = bids[bids.length - 1];
  const placed = one(query.placed);
  return (
    <>
      <LiveRefresh />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="h1">Live Auction Room</h1>
          <p className="lede">Premium properties. Live bidding. Real opportunities — simulated here.</p>
        </div>
        <Pill tone={auction.status === "live" ? "live" : "muted"}>{auction.status === "live" ? "Connected · simulated session" : auction.status}</Pill>
      </div>
      <Flash error={one(query.error)} notice={placed ? `Bid of ${aed(Number(placed))} recorded.` : ""} />
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr_0.8fr]">
        <section className="panel">
          <img src={property.images[0]} alt="" className="h-64 w-full rounded-xl object-cover" />
          <div className="mt-3 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">{property.title}</h2>
            {auction.lot ? <Pill tone="gold">Lot {auction.lot}</Pill> : null}
          </div>
          <p className="text-sm text-muted">{property.community}, {property.city}</p>
          <div className="meta mt-2">
            <span>{property.beds} bedrooms</span><span>{property.baths} bathrooms</span><span>{sqft(property.sqft)}</span><span>{property.view}</span>
          </div>
        </section>
        <section className="grid gap-3">
          <div className="panel">
            <div className="text-sm text-muted">Time remaining</div>
            {auction.status === "live" ? <Countdown end={auction.endAt} /> : <strong>Closed</strong>}
          </div>
          <div className="panel" style={{ background: "#102830", color: "white" }}>
            <div className="text-sm text-white/70">Highest bid</div>
            <div className="serif text-4xl text-gold">{aed(auction.currentBid)}</div>
            <div className="mt-2 text-sm">Anonymous bidder {latest?.alias ?? "—"} · {auction.bidCount} bids</div>
          </div>
          <div className="panel">
            <div className="text-sm text-muted">Next bid (minimum increment)</div>
            <div className="text-2xl font-semibold">{aed(auction.currentBid + auction.bidIncrement)}</div>
            <div className="mt-3">
              <BidDialog
                auctionId={auction.id}
                title={property.title}
                location={property.community}
                type={property.type}
                image={property.images[0]}
                current={auction.currentBid}
                minimum={auction.currentBid + auction.bidIncrement}
                increment={auction.bidIncrement}
                eligible={Boolean(eligible && auction.status === "live")}
                eligibilityHref={`/auctions/${auction.id}/eligibility`}
                returnTo={`/auctions/${auction.id}/live`}
              />
            </div>
          </div>
        </section>
        <section className="panel">
          <h2 className="mb-2 font-semibold">Bid history</h2>
          <table className="data">
            <thead><tr><th>#</th><th>Bidder</th><th>Amount</th><th>Time</th></tr></thead>
            <tbody>
              {[...bids].reverse().map((bid) => (
                <tr key={bid.id}>
                  <td>{bid.seq}</td>
                  <td>{bid.alias}{bid.userId === session.userId ? " · you" : ""}</td>
                  <td>{aed(bid.amount)}</td>
                  <td>{gstDate(bid.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="banner info mt-3">Last record {latest ? `${aed(latest.amount)} from ${latest.alias}` : "none yet"}.</div>
        </section>
      </div>
    </>
  );
}
