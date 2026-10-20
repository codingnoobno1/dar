import { notFound } from "next/navigation";
import { publishAuction, saveAuctionConfig, validatePermit } from "@/lib/actions";
import { Flash, PageHead, savedCopy } from "@/components/ui";
import { getDb } from "@/lib/db";
import { one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function PublishPage({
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
  const readyCount = Object.values(auction.readiness).filter(Boolean).length;
  const ready = readyCount === 5;
  return (
    <>
      <p className="text-sm text-muted">Auctions / Create auction</p>
      <PageHead title="Auction configuration and publishing" lede="Set the terms, schedule and publishing details. Publishing here only changes the demo record." />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      <div className="grid-2">
        <form action={saveAuctionConfig} className="grid gap-4">
          <input type="hidden" name="auctionId" value={auction.id} />
          <section className="panel grid gap-3">
            <h2 className="font-semibold">1 · Pricing and reserve</h2>
            <div className="grid-form">
              <label className="field">Starting price (AED)<input name="startingPrice" type="number" min="0" step="1000" defaultValue={auction.startingPrice} /></label>
              <label className="field">Bid increment (AED)<input name="bidIncrement" type="number" min="1000" step="1000" defaultValue={auction.bidIncrement} /></label>
            </div>
            <label className="flex gap-2 text-sm"><input type="radio" name="reserveMode" value="none" defaultChecked={auction.reserveMode === "none"} /> No reserve</label>
            <label className="flex gap-2 text-sm"><input type="radio" name="reserveMode" value="restricted" defaultChecked={auction.reserveMode !== "none"} /> Reserve restricted</label>
          </section>
          <section className="panel">
            <h2 className="font-semibold">2 · Auction schedule</h2>
            <p className="text-sm text-muted">Start {auction.startAt} · End {auction.endAt}. Extension window {auction.extensionWindowMinutes} minutes, maximum extension {auction.extensionMinutes} minutes per trigger.</p>
          </section>
          <section className="panel">
            <h2 className="mb-2 font-semibold">3 · Terms and conditions</h2>
            <textarea name="termsBody" rows={5} className="w-full rounded-xl border border-line p-3" defaultValue={auction.termsBody} />
            <button className="btn btn-line mt-3" type="submit">Save configuration</button>
          </section>
        </form>
        <aside className="grid content-start gap-3">
          <section className="panel">
            <img src={property.images[0]} alt="" className="h-32 w-full rounded-xl object-cover" />
            <h2 className="mt-2 font-semibold">{property.title}</h2>
            <p className="text-sm text-muted">{property.community} · {property.beds} beds · {property.sqft.toLocaleString("en-AE")} sq ft</p>
          </section>
          <section className="panel">
            <div className="serif text-4xl">{readyCount}/5</div>
            <p>{ready ? "Ready to publish in the demo" : "Almost ready"}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {Object.entries(auction.readiness).map(([key, value]) => (
                <li key={key}>{value ? "✓" : "•"} {key}</li>
              ))}
            </ul>
            {!auction.readiness.permit ? (
              <form action={validatePermit} className="mt-3">
                <input type="hidden" name="auctionId" value={auction.id} />
                <div className="banner bad">Permit validation required before publishing.</div>
                <button className="btn btn-line mt-2" type="submit">Validate now</button>
              </form>
            ) : null}
            <form action={publishAuction} className="mt-3">
              <input type="hidden" name="auctionId" value={auction.id} />
              <button className="btn btn-teal w-full" type="submit" disabled={!ready}>Publish auction</button>
            </form>
            <p className="mt-2 text-xs text-muted">The button publishes the sample auction inside dar. It does not list a property with a government body.</p>
          </section>
        </aside>
      </div>
    </>
  );
}
