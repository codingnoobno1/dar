import { PropertyCard } from "@/components/cards";
import { PageHead } from "@/components/ui";
import { pairCatalog, sortCards } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const session = await requireSession();
  const status = one(query.status) || "all";
  const sort = one(query.sort) || "featured";
  const db = await getDb();
  const watches = await db.watchIds(session.userId);
  const all = pairCatalog(await db.properties(), await db.auctions()).filter((card) => card.property.marketplace);
  const counts = {
    all: all.length,
    live: all.filter((card) => card.auction.status === "live").length,
    upcoming: all.filter((card) => card.auction.status === "upcoming").length,
  };
  const visible = sortCards(all.filter((card) => status === "all" || card.auction.status === status), sort);
  return (
    <>
      <PageHead title="Auction Marketplace" lede="Premium properties. Transparent auctions. A more accessible Dubai." />
      <div className="tabs">
        <a className={status === "all" ? "on" : ""} href="/marketplace?status=all">All properties ({counts.all})</a>
        <a className={status === "live" ? "on" : ""} href="/marketplace?status=live">Live auctions ({counts.live})</a>
        <a className={status === "upcoming" ? "on" : ""} href="/marketplace?status=upcoming">Upcoming auctions ({counts.upcoming})</a>
        <span className="ml-auto flex items-center gap-2 text-sm">
          Sort
          <a className={sort === "featured" ? "font-semibold" : ""} href={`/marketplace?status=${status}&sort=featured`}>Featured</a>
          <a className={sort === "ending" ? "font-semibold" : ""} href={`/marketplace?status=${status}&sort=ending`}>Ending</a>
          <a className={sort === "price" ? "font-semibold" : ""} href={`/marketplace?status=${status}&sort=price`}>Price</a>
        </span>
      </div>
      <div className="cards">
        {visible.map((card) => (
          <PropertyCard key={card.property.id} card={card} watched={watches.includes(card.property.id)} returnTo={`/marketplace?status=${status}&sort=${sort}`} />
        ))}
      </div>
    </>
  );
}
