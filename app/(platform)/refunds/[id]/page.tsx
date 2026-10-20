import { notFound } from "next/navigation";
import { recordRefund } from "@/lib/actions";
import { PrintButton } from "@/components/interactive";
import { Flash, PageHead, Pill, savedCopy, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function RefundPage({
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
  const refund = await db.refund(id);
  if (!refund) notFound();
  return (
    <>
      <a className="text-sm text-teal" href="/refunds">Back to refunds</a>
      <PageHead title="Deposit refund status" lede={`${refund.reference} · Unsuccessful bidder refund · ${refund.auctionReference}`} actions={<><PrintButton /><form action={recordRefund}><input type="hidden" name="id" value={refund.id} /><button className="btn btn-teal" type="submit">Record update</button></form></>} />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      <div className="panel mb-4 grid gap-3 md:grid-cols-4">
        <div><div className="text-sm text-muted">Bidder type</div><strong>{refund.bidderType}</strong></div>
        <div><div className="text-sm text-muted">Refund amount</div><strong className="text-gold">{aed(refund.amount)}</strong></div>
        <div><div className="text-sm text-muted">Property</div><strong>{refund.propertyTitle}</strong><div className="text-xs text-muted">{refund.location}</div></div>
        <div><div className="text-sm text-muted">Current status</div><Pill tone={statusTone(refund.status)}>{refund.status}</Pill></div>
      </div>
      <div className="steps mb-4">
        {refund.timeline.map((step, index) => (
          <div key={step.title} className={`step ${step.state === "done" ? "done" : ""} ${step.state === "current" ? "current" : ""}`}>
            <span className="dot">{index + 1}</span>
            <span><strong>{step.title}</strong><span className="block text-xs">{step.detail} {step.at}</span></span>
          </div>
        ))}
      </div>
      <div className="grid-2">
        <section className="panel">
          <h2 className="mb-2 font-semibold">Refund details</h2>
          <div className="kv">
            <span>Amount</span><strong>{aed(refund.amount)}</strong>
            <span>Method</span><strong>{refund.method}</strong>
            <span>Instruction</span><strong>{refund.instructionAt}</strong>
          </div>
          <div className="banner warn mt-3">{refund.note}</div>
        </section>
        <section className="panel">
          <h2 className="mb-2 font-semibold">Activity timeline</h2>
          <ul className="space-y-2 text-sm">
            {refund.timeline.map((step) => <li key={step.title}><strong>{step.title}</strong> — {step.detail || step.state} {step.at}</li>)}
          </ul>
        </section>
      </div>
    </>
  );
}
