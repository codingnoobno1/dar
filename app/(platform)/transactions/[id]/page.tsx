import { notFound } from "next/navigation";
import { PageHead, Pill, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function SettlementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireSession();
  const db = await getDb();
  const deal = await db.settlement(id);
  if (!deal) notFound();
  const property = await db.property(deal.propertyId);
  return (
    <>
      <p className="text-sm text-muted">Transactions / Settlement and payment</p>
      <PageHead title="Settlement and payment" lede="Finalise payment, review documents and complete the transfer process. Statuses here are samples." />
      <div className="panel mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm text-muted">{deal.reference}</div>
          <h2 className="text-xl font-semibold">{deal.title}</h2>
          <p className="text-sm text-muted">{deal.location} · {deal.type}</p>
        </div>
        {property ? <img src={property.images[0]} alt="" className="h-20 w-32 rounded-xl object-cover" /> : null}
      </div>
      <div className="panel mb-4">
        <div className="steps">
          {deal.steps.map((step) => (
            <div key={step.n} className={`step ${step.state === "done" ? "done" : ""} ${step.state === "current" ? "current" : ""}`}>
              <span className="dot">{step.n}</span>
              <span><strong>{step.title}</strong><span className="block text-xs">{step.detail} {step.date}</span></span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid-3">
        <section className="panel">
          <h2 className="mb-2 font-semibold">Funds and fees</h2>
          <div className="kv">
            <span>Purchase amount</span><strong>{aed(deal.salePrice)}</strong>
            <span>Provider-held funds</span><strong>{deal.providerHeld ? aed(deal.providerHeld) : "—"}</strong>
            <span>Service fee</span><strong>{deal.serviceFee}</strong>
            <span>DLD transfer fee</span><strong>{deal.dldFee}</strong>
            <span>Total settlement</span><strong>{deal.totalLabel}</strong>
          </div>
        </section>
        <section className="panel">
          <h2 className="mb-2 font-semibold">Payment status</h2>
          <Pill tone={statusTone(deal.paymentStatus)}>{deal.paymentStatus}</Pill>
          <p className="mt-3 text-sm text-muted">Your payment evidence is a sample record. dar does not hold the funds.</p>
        </section>
        <section className="panel">
          <h2 className="mb-2 font-semibold">Next steps</h2>
          <p className="text-sm">{deal.nextStep}</p>
          <div className="btn-row mt-3">
            {deal.financing ? <a className="btn btn-line" href={`/transactions/${deal.id}/financing`}>Financing disclosure</a> : null}
            {deal.ownershipFiles.length ? <a className="btn btn-line" href={`/transactions/${deal.id}/evidence`}>Ownership evidence</a> : null}
          </div>
        </section>
      </div>
      <div className="banner info mt-4">Funds in a live transaction would be held by the appointed bank or PSP and released on the approved settlement schedule. This screen does not move money.</div>
    </>
  );
}
