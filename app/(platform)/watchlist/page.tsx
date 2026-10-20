import { PropertyCard } from "@/components/cards";
import { PageHead } from "@/components/ui";
import { pairCatalog } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { requireSession } from "@/lib/session";

export default async function WatchlistPage() {
  const session = await requireSession();
  const db = await getDb();
  const watches = await db.watchIds(session.userId);
  const cards = pairCatalog(await db.properties(), await db.auctions()).filter((card) => watches.includes(card.property.id));
  return (
    <>
      <PageHead title="Watchlist" lede="Properties you asked dar to keep on this demo account." />
      {cards.length === 0 ? <div className="panel">Nothing saved yet. Use the heart on a listing.</div> : (
        <div className="cards">
          {cards.map((card) => <PropertyCard key={card.property.id} card={card} watched returnTo="/watchlist" />)}
        </div>
      )}
    </>
  );
}
