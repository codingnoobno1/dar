import { notFound } from "next/navigation";
import { amlAction } from "@/lib/actions";
import { Flash, PageHead, Pill, savedCopy } from "@/components/ui";
import { getDb } from "@/lib/db";
import { one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function AmlPage({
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
  const review = await db.aml(id);
  if (!review) notFound();
  return (
    <>
      <p className="text-sm text-muted">Bids / {review.id} / AML review</p>
      <PageHead title={review.id} lede={`${review.propertyTitle} · ${review.auctionReference} · ${review.auctionDate}`} actions={<Pill tone="bad">{review.status}</Pill>} />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved)) || (one(query.saved) ? `AML action recorded: ${one(query.saved)}.` : "")} />
      <div className="mb-3 text-sm text-muted">Restricted operator panel. Bidder identity is withheld on this screen.</div>
      <div className="grid-3 mb-4">
        <div className="panel"><h3>Sanctions screening</h3><Pill tone="bad">{review.sanctions}</Pill><p className="mt-2 text-sm">Source {review.matchSource}. Confidence {review.confidence}. Reviewed {review.reviewedOn}.</p></div>
        <div className="panel"><h3>Source of funds</h3><Pill tone="warn">{review.sourceOfFunds}</Pill><p className="mt-2 text-sm">Documents {review.docsReceived}.</p></div>
        <div className="panel"><h3>Participant risk</h3><Pill tone="bad">{review.risk}</Pill><p className="mt-2 text-sm">{review.customerType} · {review.country}. PEP {review.pep}. Adverse media: {review.adverseMedia}.</p></div>
      </div>
      <div className="grid-2">
        <form action={amlAction} className="panel">
          <input type="hidden" name="id" value={review.id} />
          <h2 className="mb-2 font-semibold">Reviewer rationale</h2>
          <textarea name="note" rows={5} maxLength={1000} defaultValue={review.rationale} />
          {review.notes ? <pre className="mt-3 whitespace-pre-wrap text-sm text-muted">{review.notes}</pre> : null}
          <div className="btn-row mt-3">
            <button className="btn btn-teal" name="intent" value="hold" type="submit">Maintain hold</button>
            <button className="btn btn-line" name="intent" value="escalate" type="submit">Escalate to compliance</button>
            <button className="btn btn-line" name="intent" value="note" type="submit">Add note</button>
          </div>
        </form>
        <aside className="panel text-sm">
          <h2 className="font-semibold">What this hold does</h2>
          <p className="mt-2">The sample bid stays on hold until screening is clarified. dar does not connect to a live sanctions list. The match source is labelled simulated.</p>
          <p className="mt-2">Actions are written back to the AML record in the selected database.</p>
        </aside>
      </div>
    </>
  );
}
