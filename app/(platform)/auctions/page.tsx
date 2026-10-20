import { PageHead, Pill, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, gstDate } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function AuctionsPage() {
  await requireSession();
  const db = await getDb();
  const auctions = await db.auctions();
  const properties = await db.properties();
  const byId = new Map(properties.map((property) => [property.id, property]));
  const ordered = [...auctions].sort((a, b) => Number(b.status === "live") - Number(a.status === "live"));
  return (
    <>
      <PageHead title="Auctions" lede="Live rooms, upcoming sales, drafts and closed results." />
      <div className="panel table-wrap">
        <table className="data">
          <thead>
            <tr><th>Auction</th><th>Property</th><th>Status</th><th>Bid</th><th>Schedule</th><th></th></tr>
          </thead>
          <tbody>
            {ordered.map((auction) => {
              const property = byId.get(auction.propertyId);
              return (
                <tr key={auction.id}>
                  <td><strong>{auction.reference}</strong>{auction.lot ? <div className="text-xs text-muted">Lot {auction.lot}</div> : null}</td>
                  <td>{property?.title}<div className="text-xs text-muted">{property?.community}</div></td>
                  <td><Pill tone={statusTone(auction.status)}>{auction.status}</Pill></td>
                  <td>{aed(auction.currentBid)}</td>
                  <td className="text-sm">{auction.status === "completed" ? gstDate(auction.endAt) : gstDate(auction.status === "live" ? auction.endAt : auction.startAt)}</td>
                  <td className="text-right text-sm">
                    <a className="text-teal" href={`/auctions/${auction.id}`}>Open</a>
                    {auction.status === "live" ? <> · <a className="text-teal" href={`/auctions/${auction.id}/live`}>Live</a></> : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
