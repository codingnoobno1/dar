import { notFound } from "next/navigation";
import { BidDialog, Countdown } from "@/components/interactive";
import { Flash, PageHead, Pill, savedCopy, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, gstDate, one, sqft } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function AuctionPage({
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
  const part = await db.participation(session.userId, auction.id);
  const eligible = session.role === "buyer" && part?.kyc === "completed" && part.depositStatus === "held" && part.terms === "accepted";
  const placed = one(query.placed);
  return (
    <>
      <a className="text-sm text-teal" href="/auctions">Back to auctions</a>
      <PageHead title={property.title} lede={`${property.community} · ${property.type} · Ref ${auction.reference}`} actions={<Pill tone={statusTone(auction.status)}>{auction.status}</Pill>} />
      <Flash error={one(query.error)} notice={placed ? `Simulated bid of ${aed(Number(placed))} recorded for alias ${part?.alias ?? "bidder"}.` : savedCopy(one(query.saved))} />
      <div className="grid-2">
        <div>
          <img src={property.images[0]} alt="" className="h-80 w-full rounded-2xl object-cover" />
          <p className="mt-4 text-sm leading-6">{property.description}</p>
          <div className="meta mt-3">
            <span>{property.beds} beds</span><span>{property.baths} baths</span><span>{sqft(property.sqft)}</span><span>{property.view}</span>
          </div>
        </div>
        <aside className="grid gap-3">
          <section className="panel">
            {auction.status === "live" ? <Countdown end={auction.endAt} /> : <div className="text-sm text-muted">{auction.status === "completed" ? `Closed ${gstDate(auction.endAt)}` : `Starts ${gstDate(auction.startAt)}`}</div>}
            <div className="mt-3 text-sm text-muted">Current highest bid</div>
            <div className="serif text-4xl">{aed(auction.currentBid)}</div>
            <div className="text-sm text-muted">{auction.bidCount} bids · increment {aed(auction.bidIncrement)}</div>
            <div className="mt-4">
              {session.role === "operator" ? (
                <div className="btn-row">
                  <a className="btn btn-line" href={`/auctions/${auction.id}/terms`}>Terms</a>
                  <a className="btn btn-line" href={`/auctions/${auction.id}/publish`}>Configure</a>
                  <a className="btn btn-line" href={`/auctions/${auction.id}/result`}>Result</a>
                  <a className="btn btn-line" href={`/auctions/${auction.id}/audit`}>Audit</a>
                </div>
              ) : (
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
                  returnTo={`/auctions/${auction.id}`}
                />
              )}
            </div>
          </section>
          <section className="panel">
            <h2 className="mb-2 font-semibold">Auction information</h2>
            <div className="kv">
              <span>Type</span><strong>{auction.auctionType}</strong>
              <span>Start</span><strong>{gstDate(auction.startAt)}</strong>
              <span>End</span><strong>{gstDate(auction.endAt)}</strong>
              <span>Deposit</span><strong>{aed(auction.depositAmount)}</strong>
              <span>Buyer premium</span><strong>{auction.buyerPremiumPct}% of hammer</strong>
              <span>Platform fee</span><strong>{aed(auction.platformFee)}</strong>
              <span>Reserve</span><strong>{auction.reserveMode === "none" ? "No reserve" : "Restricted"}</strong>
            </div>
            <div className="btn-row mt-4">
              {auction.status === "live" ? <a className="btn btn-navy" href={`/auctions/${auction.id}/live`}>Live room</a> : null}
              <a className="btn btn-line" href={`/auctions/${auction.id}/purchase`}>Purchase method</a>
              <a className="btn btn-line" href={`/auctions/${auction.id}/deposit`}>Deposit</a>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
