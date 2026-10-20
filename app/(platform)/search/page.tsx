import { PropertyCard } from "@/components/cards";
import { Flash, PageHead, savedCopy } from "@/components/ui";
import { cardText, pairCatalog, sortCards } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { aed, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const session = await requireSession();
  const q = one(query.q);
  const location = one(query.location);
  const type = one(query.type);
  const min = Number(one(query.min) || 0);
  const max = Number(one(query.max) || 0);
  const sort = one(query.sort) || "ending";
  const db = await getDb();
  const watches = await db.watchIds(session.userId);
  const communities = [...new Set((await db.properties()).map((property) => property.community))].sort();
  let cards = pairCatalog(await db.properties(), await db.auctions());
  if (q) cards = cards.filter((card) => cardText(card).includes(q.toLowerCase()));
  if (location) cards = cards.filter((card) => card.property.community === location);
  if (type) cards = cards.filter((card) => card.property.type === type);
  if (min) cards = cards.filter((card) => card.auction.currentBid >= min);
  if (max) cards = cards.filter((card) => card.auction.currentBid <= max);
  cards = sortCards(cards, sort);
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (location) params.set("location", location);
  if (type) params.set("type", type);
  const returnTo = `/search?${params.toString()}`;
  return (
    <>
      <PageHead title="Property Search" lede="Discover residential properties available at auction across Dubai." />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      <form className="panel mb-4 grid gap-3 md:grid-cols-5" action="/search">
        <label className="field">Location
          <select name="location" defaultValue={location}>
            <option value="">Dubai (all areas)</option>
            {communities.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="field">Property type
          <select name="type" defaultValue={type}>
            <option value="">All residential</option>
            <option>Residential Apartment</option>
            <option>Residential Villa</option>
            <option>Penthouse</option>
            <option>Apartment</option>
          </select>
        </label>
        <label className="field">Min price
          <input name="min" type="number" min="0" step="50000" defaultValue={min || ""} placeholder="AED" />
        </label>
        <label className="field">Max price
          <input name="max" type="number" min="0" step="50000" defaultValue={max || ""} placeholder="AED" />
        </label>
        <input type="hidden" name="q" value={q} />
        <button className="btn btn-teal self-end" type="submit">Search properties</button>
      </form>
      <div className="mb-3 flex items-center justify-between">
        <strong>{cards.length} properties found</strong>
        <span className="text-sm text-muted">{max ? `Up to ${aed(max)}` : "Any price"}</span>
      </div>
      <div className="cards">
        {cards.map((card) => (
          <PropertyCard key={card.property.id} card={card} watched={watches.includes(card.property.id)} returnTo={returnTo} />
        ))}
      </div>
    </>
  );
}
