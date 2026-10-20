import { notFound } from "next/navigation";
import { toggleWatch } from "@/lib/actions";
import { PropertyGallery } from "@/components/property-gallery";
import { Pill } from "@/components/ui";
import { getDb } from "@/lib/db";
import type { Auction } from "@/lib/domain";
import { aed, gstDate, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

const TABS = [
  ["overview", "Overview"],
  ["location", "Location"],
  ["floor", "Floor plan"],
  ["lease", "Lease & tenancy"],
  ["documents", "Documents"],
  ["auction", "Auction details"],
] as const;

function shortType(type: string) {
  if (type.includes("Penthouse")) return "Penthouse";
  if (type.includes("Villa")) return "Villa";
  if (type.includes("Apartment")) return "Apartment";
  return type;
}

function bidHref(auction: Auction) {
  if (auction.status === "live") return `/auctions/${auction.id}`;
  if (auction.status === "completed") return `/auctions/${auction.id}/result`;
  return `/auctions/${auction.id}/eligibility`;
}

export default async function PropertyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const tab = one((await searchParams).tab) || "overview";
  const active = TABS.some(([key]) => key === tab) ? tab : "overview";
  const session = await requireSession();
  const db = await getDb();
  const property = await db.property(id);
  if (!property) notFound();
  const auction = await db.auctionForProperty(property.id);
  const watches = await db.watchIds(session.userId);
  const watched = watches.includes(property.id);
  const href = (next: string) => `/properties/${property.id}?tab=${next}`;
  const rooms = [
    "Living",
    "Kitchen",
    ...Array.from({ length: Math.max(property.beds, 1) }, (_, index) => `Bedroom ${index + 1}`),
    ...Array.from({ length: Math.max(property.baths, 1) }, (_, index) => `Bath ${index + 1}`),
  ];

  return (
    <>
      <p className="text-sm text-muted">
        <a className="text-teal" href="/marketplace">Properties</a>
        <span> / {property.title}</span>
        {property.unitLabel ? <span> / {property.unitLabel}</span> : null}
      </p>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="h1">{property.title}</h1>
          <p className="lede">
            {property.unitLabel ? `${property.unitLabel} · ` : ""}
            {property.community}, {property.city}
          </p>
        </div>
        <div className="btn-row">
          {auction && auction.status !== "completed" ? <Pill tone="ok">Available for auction</Pill> : null}
          {auction?.status === "completed" ? <Pill tone="muted">Auction closed</Pill> : null}
          <form action={toggleWatch}>
            <input type="hidden" name="propertyId" value={property.id} />
            <input type="hidden" name="returnTo" value={href(active)} />
            <button className="icon-btn" type="submit" aria-label={watched ? "Remove from watchlist" : "Add to watchlist"}>{watched ? "♥" : "♡"}</button>
          </form>
          {auction ? <a className="btn btn-teal" href={bidHref(auction)}>{auction.status === "completed" ? "View result" : "Place bid"}</a> : null}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_0.75fr]">
        <PropertyGallery images={property.images} />
        <aside className="panel">
          <div className="text-sm font-semibold">Property overview</div>
          <div className="serif mt-2 text-4xl">{property.guidePrice ? aed(property.guidePrice) : "Guide to follow"}</div>
          <div className="text-xs text-muted">Guide price (AED)</div>
          <div className="mt-4 grid grid-cols-4 gap-2 text-center text-sm">
            <div><strong className="block text-lg">{property.beds}</strong><span className="text-muted">Bedrooms</span></div>
            <div><strong className="block text-lg">{property.baths}</strong><span className="text-muted">Bathrooms</span></div>
            <div><strong className="block text-lg">{property.sqft.toLocaleString("en-AE")}</strong><span className="text-muted">Sq ft</span></div>
            <div><strong className="block text-lg">{shortType(property.type)}</strong><span className="text-muted">Property type</span></div>
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div>{property.community}, {property.city}</div>
                <div className="text-muted">{property.address}</div>
              </div>
              <a className="text-sm text-teal" href={href("location")}>View on map</a>
            </div>
            <div className="flex justify-between gap-3 border-t border-line pt-2">
              <div>
                <div>{property.floor || "Floor on request"}</div>
                <div className="text-muted">{property.unit || property.unitLabel || "Unit"}</div>
              </div>
              <div className="text-right">
                <div>{property.view}</div>
                <div className="text-muted">View</div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="tabs mt-4">
        {TABS.map(([key, label]) => (
          <a key={key} className={active === key ? "on" : ""} href={href(key)}>{label}</a>
        ))}
      </div>

      {active === "overview" ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <section className="panel">
            <h2 className="mb-2 font-semibold">Property description</h2>
            <p className="text-sm leading-6">{property.description}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {property.features.map((feature) => (
                <div key={feature} className="rounded-xl border border-line px-3 py-2">{feature}</div>
              ))}
            </div>
          </section>
          <LeasePanel propertyLease={property.lease} />
          <DocumentsPanel propertyId={property.id} files={property.files} />
        </div>
      ) : null}

      {active === "location" ? (
        <section className="panel">
          <h2 className="mb-2 font-semibold">Location</h2>
          <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
            <div className="kv">
              <span>Community</span><strong>{property.community}</strong>
              <span>Area</span><strong>{property.area}</strong>
              <span>City</span><strong>{property.city}</strong>
              <span>Address</span><strong>{property.address}</strong>
              <span>View</span><strong>{property.view}</strong>
              <span>Year built</span><strong>{property.yearBuilt}</strong>
              <span>Furnishing</span><strong>{property.furnishing}</strong>
              <span>Parking</span><strong>{property.parking}</strong>
            </div>
            <div className="flex min-h-48 items-end rounded-2xl bg-[#d7e4e2] p-4">
              <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
                <div className="text-xs tracking-wide text-muted uppercase">Sample pin</div>
                <strong>{property.community}</strong>
                <div className="text-sm text-muted">{property.city}</div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {active === "floor" ? (
        <section className="panel">
          <h2 className="mb-1 font-semibold">Floor plan</h2>
          <p className="mb-3 text-sm text-muted">Sample layout for {property.floor || "this unit"} {property.unit || property.unitLabel}. It is not a surveyed plan.</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {rooms.map((room) => (
              <div key={room} className="rounded-xl border border-dashed border-line bg-[#f7f6f2] px-3 py-6 text-center text-sm">{room}</div>
            ))}
          </div>
          <a className="btn btn-line mt-4" href={`/documents?property=${property.id}`}>Open floor plan file</a>
        </section>
      ) : null}

      {active === "lease" ? <LeasePanel propertyLease={property.lease} /> : null}

      {active === "documents" ? <DocumentsPanel propertyId={property.id} files={property.files} /> : null}

      {active === "auction" ? (
        <section className="panel">
          <h2 className="mb-2 font-semibold">Auction details</h2>
          {auction ? (
            <>
              <div className="kv">
                <span>Reference</span><strong>{auction.reference}</strong>
                <span>Status</span><strong className="capitalize">{auction.status}</strong>
                <span>Type</span><strong>{auction.auctionType}</strong>
                <span>Current bid</span><strong>{aed(auction.currentBid)}</strong>
                <span>Opening price</span><strong>{aed(auction.startingPrice)}</strong>
                <span>Increment</span><strong>{aed(auction.bidIncrement)}</strong>
                <span>Deposit</span><strong>{aed(auction.depositAmount)}</strong>
                <span>Starts</span><strong>{gstDate(auction.startAt)}</strong>
                <span>Ends</span><strong>{gstDate(auction.endAt)}</strong>
                <span>Published by</span><strong>{auction.publishedBy}</strong>
              </div>
              <a className="btn btn-teal mt-4" href={bidHref(auction)}>{auction.status === "live" ? "Open auction" : auction.status === "completed" ? "View result" : "Check eligibility"}</a>
            </>
          ) : <p className="text-sm text-muted">This property has no auction record.</p>}
        </section>
      ) : null}
    </>
  );
}

function LeasePanel({ propertyLease }: { propertyLease: { status: string; start: string; end: string; rent: number; frequency: string; deposit: number; notes: string } | null }) {
  return (
    <section className="panel">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-semibold">Lease and tenancy</h2>
        {propertyLease ? <Pill tone="ok">{propertyLease.status}</Pill> : null}
      </div>
      {propertyLease ? (
        <>
          <div className="kv">
            <span>Tenancy status</span><strong>{propertyLease.status}</strong>
            <span>Lease start</span><strong>{propertyLease.start}</strong>
            <span>Lease end</span><strong>{propertyLease.end}</strong>
            <span>Annual rent</span><strong>{aed(propertyLease.rent)}</strong>
            <span>Payment frequency</span><strong>{propertyLease.frequency}</strong>
            <span>Security deposit</span><strong>{aed(propertyLease.deposit)}</strong>
          </div>
          <p className="mt-3 text-xs text-muted">{propertyLease.notes}</p>
        </>
      ) : <p className="text-sm text-muted">No lease sample is attached to this listing.</p>}
    </section>
  );
}

function DocumentsPanel({ propertyId, files }: { propertyId: string; files: { name: string; kind: string; size: string; status: string }[] }) {
  return (
    <section className="panel">
      <h2 className="mb-2 font-semibold">Documents</h2>
      <ul className="space-y-3 text-sm">
        {files.map((file) => (
          <li key={file.name} className="flex items-center justify-between gap-3 border-b border-[#f0ebe3] pb-2">
            <span>
              {file.name}
              <span className="block text-xs text-muted">{file.kind} · {file.size}</span>
            </span>
            <a className="text-teal" href={`/documents?property=${propertyId}`}>View</a>
          </li>
        ))}
        {files.length === 0 ? <li className="text-muted">No sample files on this record.</li> : null}
      </ul>
    </section>
  );
}
