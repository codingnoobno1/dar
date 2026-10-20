import type { Auction, Property } from "@/lib/domain";

export type Card = { property: Property; auction: Auction };

export function pairCatalog(properties: Property[], auctions: Auction[]) {
  const auctionsByProperty = new Map(auctions.map((auction) => [auction.propertyId, auction]));
  return properties.flatMap((property) => {
    const auction = auctionsByProperty.get(property.id);
    return auction ? [{ property, auction }] : [];
  });
}

export function cardText(card: Card) {
  return [
    card.property.title,
    card.property.unitLabel,
    card.property.community,
    card.property.area,
    card.property.type,
    card.property.reference,
    card.auction.reference,
    card.auction.lot,
  ]
    .join(" ")
    .toLowerCase();
}

export function sortCards(cards: Card[], sort: string) {
  const next = [...cards];
  if (sort === "price") next.sort((a, b) => b.auction.currentBid - a.auction.currentBid);
  else if (sort === "ending") next.sort((a, b) => new Date(a.auction.endAt).getTime() - new Date(b.auction.endAt).getTime());
  else {
    next.sort((a, b) => Number(b.property.featured) - Number(a.property.featured) || Number(b.auction.status === "live") - Number(a.auction.status === "live"));
  }
  return next;
}
