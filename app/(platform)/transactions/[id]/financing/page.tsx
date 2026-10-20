import { notFound } from "next/navigation";
import { PageHead, Pill } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function FinancingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireSession();
  const db = await getDb();
  const deal = await db.settlement(id);
  if (!deal?.financing) notFound();
  const finance = deal.financing;
  return (
    <>
      <a className="text-sm text-teal" href={`/transactions/${deal.id}`}>Back</a>
      <div className="panel mt-3 flex flex-wrap justify-between gap-3">
        <div>
          <div className="text-sm text-muted">{deal.reference} · DEMO ONLY</div>
          <strong>{deal.title}</strong>
          <div className="text-sm text-muted">{deal.location}</div>
        </div>
        <div className="text-sm">Sale price <strong>{aed(deal.salePrice)}</strong><div>Stage {deal.stage} · {deal.nextStep}</div></div>
      </div>
      <PageHead title="Islamic Financing Disclosure" lede="Review the structure supplied by the institution. dar does not certify, endorse or guarantee Sharia compliance." />
      <div className="banner warn">Platform does not certify Sharia compliance. This information is provided as a sample from a demo institution. No real product or approval is implied.</div>
      <section className="panel mb-4">
        <div className="text-sm text-muted">Financial institution</div>
        <h2 className="text-xl font-semibold">{finance.institution}</h2>
        <p>{finance.product}</p>
      </section>
      <div className="grid-3 mb-4">
        <div className="panel"><h3>Structure</h3><Pill tone={finance.structureProvided ? "ok" : "warn"}>{finance.structureProvided ? "Provided by institution" : "Not supplied"}</Pill></div>
        <div className="panel"><h3>Approval evidence</h3><Pill tone={finance.approvalSupplied ? "ok" : "muted"}>{finance.approvalSupplied ? "Supplied" : "Not supplied"}</Pill></div>
        <div className="panel"><h3>Sharia status</h3><Pill tone="warn">{finance.shariaVerified ? "Verified" : "Not verified"}</Pill></div>
      </div>
      <section className="panel">
        <h2 className="mb-2 font-semibold">Institution-supplied structure</h2>
        <table className="data">
          <thead><tr><th>Document</th><th>Description</th><th>Date</th></tr></thead>
          <tbody>
            {finance.files.map((file) => (
              <tr key={file.name}><td>{file.name}</td><td>{file.description}</td><td>{file.date}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-muted">Files are named samples. They are not downloadable source documents.</p>
      </section>
    </>
  );
}
