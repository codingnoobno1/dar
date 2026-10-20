import { notFound } from "next/navigation";
import { acceptTerms, payDeposit } from "@/lib/actions";
import { Flash, PageHead, Pill, savedCopy } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function EligibilityPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const session = await requireSession();
  const db = await getDb();
  const auction = await db.auction(id);
  if (!auction) notFound();
  const property = await db.property(auction.propertyId);
  if (!property) notFound();
  const part = await db.participation(session.userId, auction.id);
  const kyc = part?.kyc === "completed";
  const deposit = part?.depositStatus === "held";
  const terms = part?.terms === "accepted";
  const eligible = kyc && deposit && terms;
  return (
    <>
      <a className="text-sm text-teal" href={`/auctions/${auction.id}`}>Back to auction</a>
      <PageHead title="Bidder eligibility" lede="Complete all requirements to participate. Bidding stays unavailable until the required gates are complete." />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      <div className="grid-2">
        <section className="panel">
          <h2 className="font-semibold">Auction qualification checklist</h2>
          <div className="mt-4 grid gap-3">
            <Gate n="1" title="Identity verification (KYC)" detail={kyc ? `Approved ${part?.kycApprovedOn}` : "Not approved"} done={kyc} href="/kyc/APP-00458" action="View details" />
            <div className="rounded-xl border border-line p-3">
              <div className="flex items-center justify-between gap-3">
                <div><strong>2 · Bid deposit</strong><div className="text-sm text-muted">{deposit ? "Funds held by appointed provider" : "Deposit not yet received"} · {aed(auction.depositAmount)}</div></div>
                <Pill tone={deposit ? "ok" : "warn"}>{deposit ? "Held" : "Pending"}</Pill>
              </div>
              {deposit ? <a className="btn btn-line mt-3" href={`/auctions/${auction.id}/deposit`}>View payment details</a> : (
                <form action={payDeposit} className="mt-3">
                  <input type="hidden" name="auctionId" value={auction.id} />
                  <button className="btn btn-teal" type="submit">Record simulated deposit</button>
                </form>
              )}
            </div>
            <div className="rounded-xl border border-line p-3">
              <div className="flex items-center justify-between gap-3">
                <div><strong>3 · Auction terms</strong><div className="text-sm text-muted">{terms ? "Accepted" : "Not yet accepted"}</div></div>
                <Pill tone={terms ? "ok" : "warn"}>{terms ? "Accepted" : "Pending"}</Pill>
              </div>
              {terms ? <a className="btn btn-line mt-3" href={`/auctions/${auction.id}/purchase`}>Purchase method</a> : (
                <form action={acceptTerms} className="mt-3">
                  <input type="hidden" name="auctionId" value={auction.id} />
                  <button className="btn btn-teal" type="submit">Accept terms</button>
                </form>
              )}
            </div>
          </div>
          {!eligible ? <div className="banner warn mt-4">Bidding unavailable. Complete the pending gates to participate in this auction.</div> : <div className="banner ok mt-4">You are eligible to bid in this demonstration.</div>}
        </section>
        <aside className="panel">
          <img src={property.images[0]} alt="" className="h-40 w-full rounded-xl object-cover" />
          <h2 className="mt-3 text-xl font-semibold">{property.title}</h2>
          <p className="text-sm text-muted">{property.beds} bedrooms · {property.type} · {property.community}</p>
          <div className="kv mt-3">
            <span>Auction reference</span><strong>{auction.reference}</strong>
            <span>Guide price</span><strong>{aed(property.guidePrice)}</strong>
          </div>
          <div className="banner warn mt-4">{eligible ? "Eligible to bid" : "Not eligible to bid"}</div>
        </aside>
      </div>
    </>
  );
}

function Gate({ n, title, detail, done, href, action }: { n: string; title: string; detail: string; done: boolean; href: string; action: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
      <div><strong>{n} · {title}</strong><div className="text-sm text-muted">{detail}</div></div>
      <div className="flex items-center gap-2">
        <Pill tone={done ? "ok" : "warn"}>{done ? "Completed" : "Pending"}</Pill>
        <a className="btn btn-line" href={href}>{action}</a>
      </div>
    </div>
  );
}
