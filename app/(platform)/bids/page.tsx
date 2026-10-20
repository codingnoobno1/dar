import { PageHead } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, gstDate } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function BidsPage() {
  const session = await requireSession();
  const db = await getDb();
  const bids = await db.bidsForUser(session.userId);
  const auctions = await db.auctions();
  const properties = await db.properties();
  const auctionById = new Map(auctions.map((auction) => [auction.id, auction]));
  const propertyById = new Map(properties.map((property) => [property.id, property]));
  return (
    <>
      <PageHead title="My bids" lede="Bids recorded for this demo account. Accepted bids are not withdrawn." />
      <div className="panel table-wrap">
        <table className="data">
          <thead><tr><th>When</th><th>Auction</th><th>Property</th><th>Alias</th><th>Amount</th><th></th></tr></thead>
          <tbody>
            {bids.map((bid) => {
              const auction = auctionById.get(bid.auctionId);
              const property = auction ? propertyById.get(auction.propertyId) : undefined;
              return (
                <tr key={bid.id}>
                  <td>{gstDate(bid.createdAt)}</td>
                  <td>{auction?.reference}</td>
                  <td>{property?.title}</td>
                  <td>{bid.alias}</td>
                  <td>{aed(bid.amount)}</td>
                  <td>{auction ? <a className="text-teal" href={auction.status === "live" ? `/auctions/${auction.id}/live` : `/auctions/${auction.id}`}>Open</a> : null}</td>
                </tr>
              );
            })}
            {bids.length === 0 ? <tr><td colSpan={6}>No bids yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
