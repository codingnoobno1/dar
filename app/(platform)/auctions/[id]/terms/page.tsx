import { notFound } from "next/navigation";
import { saveOperatorTerms } from "@/lib/actions";
import { Flash, PageHead, Pill, savedCopy } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, gstDate, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function TermsPage({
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
  return (
    <>
      <p className="text-sm text-muted">Auctions / {property.title} / Auction terms and consent</p>
      <PageHead title="Auction terms and consent" lede="Define the terms, review fees and obtain operator approval before bidders see them." actions={<Pill tone={auction.operatorTermsApproved ? "ok" : "warn"}>{auction.operatorTermsApproved ? "Approved" : "Setup in progress"}</Pill>} />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      <div className="panel mb-4 flex gap-4">
        <img src={property.images[0]} alt="" className="h-24 w-36 rounded-xl object-cover" />
        <div>
          <h2 className="text-xl font-semibold">{property.title}</h2>
          <p className="text-sm text-muted">{property.beds} bedrooms · {property.type} · {property.community} · Ref {auction.reference}</p>
        </div>
        <div className="ml-auto grid grid-cols-3 gap-4 text-sm">
          <div><div className="text-muted">Auction type</div><strong>{auction.auctionType}</strong></div>
          <div><div className="text-muted">Scheduled start</div><strong>{gstDate(auction.startAt)}</strong></div>
          <div><div className="text-muted">Status</div><strong>{auction.status}</strong></div>
        </div>
      </div>
      <form action={saveOperatorTerms} className="grid gap-4">
        <input type="hidden" name="auctionId" value={auction.id} />
        <div className="grid-3">
          <label className="field">Terms version
            <select name="termsVersion" defaultValue={auction.termsVersion}><option>DAR Auction Terms v2.1</option><option>DAR Auction Terms v2.0</option></select>
          </label>
          <label className="field">Minimum increment
            <input name="increment" type="number" min="1000" step="1000" defaultValue={auction.bidIncrement} />
          </label>
          <label className="field">Extension rule
            <input readOnly value={`Extend by ${auction.extensionMinutes} minutes inside the last ${auction.extensionWindowMinutes} minutes`} />
          </label>
          <label className="field">Reserve disclosure
            <input readOnly value={auction.reserveMode === "none" ? "No reserve" : "Reserve price not disclosed"} />
          </label>
          <div className="panel">
            <h3>Fee schedule</h3>
            <p className="text-sm">Buyer&apos;s premium: {auction.buyerPremiumPct}% of hammer price</p>
            <p className="text-sm">Platform fee: {aed(auction.platformFee)} fixed</p>
          </div>
          <div className="panel">
            <h3>Default treatment</h3>
            <p className="text-sm">{auction.defaultTreatment}</p>
          </div>
        </div>
        <div className="banner warn">These terms must be reviewed by an authorised operator before the auction can be published. This screen records that review inside the demo only.</div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="consent" />
          <span>I confirm I have reviewed and agree the auction terms, fee schedule and default treatment stated above.</span>
        </label>
        <div className="btn-row">
          <a className="btn btn-line" href={`/auctions/${auction.id}`}>Back</a>
          <button className="btn btn-teal" type="submit">Submit for operator approval</button>
        </div>
      </form>
    </>
  );
}
