import { notFound } from "next/navigation";
import { PageHead, Pill, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { requireSession } from "@/lib/session";

export default async function EvidencePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireSession();
  const db = await getDb();
  const deal = await db.settlement(id);
  if (!deal || deal.ownershipFiles.length === 0) notFound();
  const property = await db.property(deal.propertyId);
  return (
    <>
      <p className="text-sm text-muted">Transactions / {deal.reference} / Ownership and authority evidence</p>
      <PageHead title="Ownership and authority evidence" lede="Documents below are sample metadata. Access is described as restricted to a due diligence team. File bytes are not stored." actions={<Pill tone={statusTone(deal.paymentStatus)}>{deal.paymentStatus}</Pill>} />
      {property ? (
        <div className="panel mb-4 flex gap-3">
          <img src={property.images[0]} alt="" className="h-16 w-24 rounded-lg object-cover" />
          <div><strong>{deal.title}</strong><div className="text-sm text-muted">Reference {deal.reference}</div></div>
        </div>
      ) : null}
      <div className="panel table-wrap">
        <table className="data">
          <thead><tr><th>Document type</th><th>Description</th><th>Attachment</th><th>Access</th><th>Status</th></tr></thead>
          <tbody>
            {deal.ownershipFiles.map((file) => (
              <tr key={file.type}>
                <td>{file.type}</td>
                <td>{file.description}</td>
                <td>{file.file}<div className="text-xs text-muted">{file.size} · {file.uploadedAt}</div></td>
                <td>{file.access}</td>
                <td><Pill tone={statusTone(file.status)}>{file.status}</Pill></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="banner info mt-4">Restricted access. These rows contain sample status only and are visible in the demo so the workflow can be reviewed.</div>
    </>
  );
}
