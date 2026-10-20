import { notFound } from "next/navigation";
import { payDeposit } from "@/lib/actions";
import { CopyText, Countdown } from "@/components/interactive";
import { Flash, Pill, savedCopy } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, gstDate, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function DepositPage({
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
  const held = part?.depositStatus === "held";
  const amount = part?.depositAmount || auction.depositAmount;
  const reference = held ? part?.depositReference || "" : "";
  return (
    <>
      <a className="text-sm text-teal" href={`/auctions/${auction.id}`}>← Back to auction</a>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={property.images[0]} alt="" className="h-16 w-28 rounded-xl object-cover" />
          <div>
            <h1 className="text-2xl font-semibold">{property.title}</h1>
            <p className="text-sm text-muted">{property.type} · {property.community} · Ref {auction.reference}</p>
            <div className="mt-1">
              <Pill tone={auction.status === "live" ? "gold" : auction.status === "completed" ? "muted" : "soon"}>{auction.status === "live" ? "Live auction" : auction.status}</Pill>
            </div>
          </div>
        </div>
        {auction.status === "live" ? (
          <div className="text-right">
            <div className="mb-1 text-xs tracking-wide text-muted uppercase">Auction ends in</div>
            <Countdown end={auction.endAt} seconds={false} />
          </div>
        ) : (
          <div className="text-sm text-muted">{auction.status === "completed" ? `Closed ${gstDate(auction.endAt)}` : `Starts ${gstDate(auction.startAt)}`}</div>
        )}
      </div>
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      <div className="mt-5 flex items-start gap-3">
        <span className="step-badge">8</span>
        <div>
          <h2 className="h2">Participation deposit</h2>
          <p className="lede">The amount is an illustrative hold by the appointed provider until the auction completes. No real funds move.</p>
        </div>
      </div>
      <div className="mt-4 grid-2">
        <section className="panel" id="deposit-record">
          <div className="text-sm text-muted">Illustrative amount</div>
          <div className="serif text-4xl text-gold">{aed(amount)}</div>
          <p className="mt-1 text-sm text-muted">This is an illustrative deposit amount for this auction.</p>
          <div className="kv mt-4">
            <span>Funds holder</span><strong>{held ? part?.depositHolder : "Awaiting appointed provider"}</strong>
            <span>Provider reference</span>
            <strong className="inline-flex items-center gap-2">
              {reference || "—"}
              {reference ? <CopyText value={reference} /> : null}
            </strong>
            <span>Status</span>
            <strong>{held ? <Pill tone="ok">Funds held by appointed provider</Pill> : <Pill tone="warn">Not received</Pill>}</strong>
            <span>Confirmation time</span><strong>{held ? gstDate(part?.depositConfirmedAt || "") : "—"}</strong>
            <span>Notes</span><strong>{part?.depositNotes || "Deposit has not been recorded."}</strong>
          </div>
        </section>
        <aside className={`panel ${held ? "deposit-ok" : ""}`}>
          <div className={`mx-auto grid h-12 w-12 place-items-center rounded-full text-xl ${held ? "bg-teal text-white" : "bg-[#fff4e5] text-warn"}`}>
            {held ? "✓" : "!"}
          </div>
          <h3 className="mt-3 text-center text-xl">{held ? "Deposit confirmed" : "Deposit not received"}</h3>
          <p className="mt-1 text-center text-sm text-muted">
            {held
              ? "Your participation deposit has been received and recorded."
              : "Record a simulated provider confirmation to unlock this gate."}
          </p>
          <div className="mt-4 space-y-3 text-sm">
            <div>
              <div className="font-semibold">Funds held by appointed provider</div>
              <p className="text-muted">{held ? "Your funds are recorded as held by the appointed provider until the auction is complete." : "Nothing is held until the simulated confirmation is recorded."}</p>
            </div>
            <div>
              <div className="font-semibold">Provider reference</div>
              <p className="text-muted">{reference || "Issued when the deposit is confirmed."}</p>
            </div>
            <div>
              <div className="font-semibold">Status</div>
              <p className="text-muted">{held ? "Confirmed (simulated)" : "Pending"}</p>
            </div>
          </div>
          {held ? (
            <a className="btn btn-teal mt-4 w-full" href="#deposit-record">View deposit details</a>
          ) : (
            <form action={payDeposit} className="mt-4">
              <input type="hidden" name="auctionId" value={auction.id} />
              <button className="btn btn-teal w-full" type="submit">Confirm simulated deposit</button>
            </form>
          )}
          <a className="btn btn-line mt-2 w-full" href={`/auctions/${auction.id}/eligibility`}>Return to eligibility</a>
        </aside>
      </div>
    </>
  );
}
