import { notFound } from "next/navigation";
import { confirmAward } from "@/lib/actions";
import { Flash, PageHead, Pill, savedCopy } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, gstDate, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function ResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  await requireSession();
  const db = await getDb();
  const auction = await db.auction(id);
  if (!auction) notFound();
  const property = await db.property(auction.propertyId);
  if (!property) notFound();
  const bids = await db.bidsForAuction(auction.id);
  const leader = [...bids].reverse()[0];
  return (
    <>
      <p className="text-sm text-muted">Auctions / {property.title} / Provisional result</p>
      <PageHead title="Provisional auction result" lede={`${property.title} · ${property.unitLabel || property.community}`} />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      <div className="grid-2">
        <div className="grid gap-4">
          <section className="panel">
            <div className="text-gold">Highest bidder recorded</div>
            <div className="serif text-4xl">{aed(auction.currentBid)}</div>
            <p className="mt-2 text-sm text-muted">This is the highest valid bid recorded at the close and is subject to operator review. {auction.awardStatus || "Pending operator confirmation."}</p>
          </section>
          <div className="grid gap-4 md:grid-cols-2">
            <section className="panel">
              <h2 className="mb-2 font-semibold">Bidding summary</h2>
              <div className="kv">
                <span>Highest bid</span><strong>{aed(auction.currentBid)}</strong>
                <span>Total bids</span><strong>{auction.bidCount}</strong>
                <span>Opening price</span><strong>{aed(auction.startingPrice)}</strong>
                <span>Bid increment</span><strong>{aed(auction.bidIncrement)}</strong>
                <span>Start</span><strong>{gstDate(auction.startAt)}</strong>
                <span>End</span><strong>{gstDate(auction.endAt)}</strong>
              </div>
            </section>
            <section className="panel">
              <h2 className="mb-2 font-semibold">Highest bidder</h2>
              <p className="text-lg">{leader?.alias ?? "Bidder withheld"}</p>
              <p className="text-sm text-muted">Identity stays withheld at this stage. This is not a completed transfer.</p>
            </section>
          </div>
        </div>
        <aside className="grid gap-3">
          <section className="panel">
            <h2 className="mb-3 font-semibold">Transaction status</h2>
            <ol className="space-y-3 text-sm">
              <li><Pill tone="ok">Auction completed</Pill></li>
              <li><Pill tone={auction.awardStatus ? "ok" : "warn"}>{auction.awardStatus || "Provisional award"}</Pill></li>
              <li><Pill tone="muted">Ownership registration not completed</Pill></li>
            </ol>
          </section>
          <section className="panel">
            <h2 className="mb-2 font-semibold">Next steps</h2>
            <ol className="list-decimal space-y-1 pl-4 text-sm">
              <li>Review highest bid and bidder compliance</li>
              <li>Confirm provisional award</li>
              <li>Issue sale documentation</li>
              <li>Proceed with ownership registration</li>
            </ol>
            <form action={confirmAward} className="mt-4">
              <input type="hidden" name="auctionId" value={auction.id} />
              <button className="btn btn-teal w-full" type="submit">Confirm provisional award</button>
            </form>
            <a className="btn btn-line mt-2 w-full" href={`/auctions/${auction.id}/audit`}>View bid history</a>
          </section>
        </aside>
      </div>
    </>
  );
}
