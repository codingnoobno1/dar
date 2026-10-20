import { PageHead } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function ReportsPage() {
  await requireSession();
  const db = await getDb();
  const auctions = await db.auctions();
  const properties = await db.properties();
  const bids = (await Promise.all(auctions.map((auction) => db.bidsForAuction(auction.id)))).flat();
  const live = auctions.filter((auction) => auction.status === "live").length;
  const upcoming = auctions.filter((auction) => auction.status === "upcoming").length;
  const volume = bids.reduce((sum, bid) => sum + bid.amount, 0);
  const byCommunity = new Map<string, number>();
  for (const property of properties) byCommunity.set(property.community, (byCommunity.get(property.community) ?? 0) + 1);
  return (
    <>
      <PageHead kicker="Market insights" title="Reports" lede="Counts and bid totals from the database selected by DB_PROVIDER. Figures are demonstration data." />
      <div className="grid-3 mb-4">
        <div className="panel"><div className="text-sm text-muted">Live auctions</div><div className="serif text-4xl">{live}</div></div>
        <div className="panel"><div className="text-sm text-muted">Upcoming</div><div className="serif text-4xl">{upcoming}</div></div>
        <div className="panel"><div className="text-sm text-muted">Recorded bid amounts</div><div className="serif text-3xl">{aed(volume)}</div></div>
      </div>
      <section className="panel">
        <h2 className="mb-2 font-semibold">Listings by community</h2>
        <table className="data">
          <thead><tr><th>Community</th><th>Properties</th></tr></thead>
          <tbody>
            {[...byCommunity.entries()].sort((a, b) => b[1] - a[1]).map(([community, count]) => (
              <tr key={community}><td>{community}</td><td>{count}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
