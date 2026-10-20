import { toggleWatch } from "@/lib/actions";
import type { Card } from "@/lib/catalog";
import { Countdown } from "@/components/interactive";
import { Pill } from "@/components/ui";
import { aed, gstDate, sqft } from "@/lib/format";

export function PropertyCard({ card, watched, returnTo }: { card: Card; watched: boolean; returnTo: string }) {
  const { property, auction } = card;
  const live = auction.status === "live";
  const href = live ? `/auctions/${auction.id}` : `/properties/${property.id}`;
  return (
    <article className="card">
      <div className="relative">
        <img src={property.images[0]} alt="" />
        <div className="absolute top-3 left-3">
          <Pill tone={live ? "live" : auction.status === "completed" ? "ok" : auction.status === "draft" ? "draft" : "soon"}>
            {live ? "Live auction" : auction.status === "upcoming" ? "Upcoming auction" : auction.status}
          </Pill>
        </div>
        <form action={toggleWatch} className="absolute top-3 right-3">
          <input type="hidden" name="propertyId" value={property.id} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <button className="icon-btn" type="submit" aria-label={watched ? "Remove from watchlist" : "Add to watchlist"}>
            {watched ? "♥" : "♡"}
          </button>
        </form>
      </div>
      <div className="card-body">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold">{property.title}</h2>
          <span className="text-right text-xs text-muted">{property.type}</span>
        </div>
        <div className="meta">
          <span>{property.area}</span>
          <span>{property.beds} bed</span>
          <span>{property.baths} bath</span>
          <span>{sqft(property.sqft)}</span>
        </div>
        <div className="price-row">
          <div>
            <div className="text-xs text-muted">{live || auction.status === "completed" ? "Current bid" : "Opening bid"}</div>
            <div className="price">{aed(auction.currentBid || auction.startingPrice)}</div>
          </div>
          <div className="text-right text-sm">
            {live ? (
              <>
                <div className="text-xs text-muted">Closes in</div>
                <Countdown end={auction.endAt} compact />
              </>
            ) : (
              <>
                <div className="text-xs text-muted">{auction.status === "completed" ? "Closed" : "Auction starts"}</div>
                <strong>{gstDate(auction.status === "completed" ? auction.endAt : auction.startAt)}</strong>
              </>
            )}
          </div>
        </div>
        <div className="mt-auto flex items-center justify-between text-xs text-muted">
          <span>Published by {auction.publishedBy}</span>
          <Pill tone={live ? "live" : "soon"}>{auction.status}</Pill>
        </div>
        <div className="btn-row">
          <a className={`btn ${live ? "btn-teal" : "btn-line"} flex-1`} href={href}>{live ? "View auction" : "View details"}</a>
        </div>
      </div>
    </article>
  );
}

export function BidChart({ points }: { points: { amount: number; label: string }[] }) {
  if (points.length < 2) return <p className="text-sm text-muted">Not enough bids to chart.</p>;
  const width = 640;
  const height = 220;
  const min = Math.min(...points.map((point) => point.amount));
  const max = Math.max(...points.map((point) => point.amount));
  const coords = points.map((point, index) => {
    const x = 28 + (index / (points.length - 1)) * (width - 48);
    const y = 16 + (1 - (point.amount - min) / Math.max(max - min, 1)) * (height - 40);
    return { x, y, ...point };
  });
  const last = coords[coords.length - 1];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full">
      <polyline fill="none" stroke="#7f97a1" strokeWidth="2" points={coords.map((point) => `${point.x},${point.y}`).join(" ")} />
      {coords.map((point) => <circle key={`${point.label}-${point.amount}`} cx={point.x} cy={point.y} r="3" fill="#0f6e62" />)}
      <text x={last.x - 70} y={Math.max(16, last.y - 10)} fontSize="12" fill="#14262e">
        AED {last.amount.toLocaleString("en-AE")}
      </text>
    </svg>
  );
}
