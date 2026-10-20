import { PageHead, Pill, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireSession();
  const propertyId = one((await searchParams).property) || "prop-sunrise";
  const db = await getDb();
  const property = (await db.property(propertyId)) ?? (await db.property("prop-sunrise"));
  if (!property) return <p>No property record.</p>;
  const blocked = property.evidence.some((item) => /permit/i.test(item.name) && (item.status === "pending" || item.status === "missing"));
  const choices = ["prop-sunrise", "prop-26", "prop-noc", "prop-marina", "prop-screen26"];
  return (
    <>
      <PageHead kicker="Property transaction workspace" title="Documents and verification" lede="Review key property documents. Status is operator review metadata, not a title guarantee." />
      <div className="btn-row mb-3">
        {choices.map((id) => <a key={id} className={`btn ${id === property.id ? "btn-teal" : "btn-line"}`} href={`/documents?property=${id}`}>{id.replace("prop-", "")}</a>)}
      </div>
      <div className="panel mb-3 flex flex-wrap justify-between gap-3">
        <div>
          <strong>{property.title}</strong>
          <div className="text-sm text-muted">{property.community} · {property.type} · {property.beds} beds · Ref {property.reference}</div>
        </div>
        <a className="btn btn-line" href="/messages">Request from seller</a>
      </div>
      {blocked ? <div className="banner bad">Publication blocked until applicable permits are validated.</div> : null}
      <div className="panel table-wrap">
        <table className="data">
          <thead><tr><th>Document</th><th>Source</th><th>Status</th><th>Details</th></tr></thead>
          <tbody>
            {property.evidence.map((item) => (
              <tr key={`${item.name}-${item.reference ?? item.note}`}>
                <td><strong>{item.name}</strong><div className="text-xs text-muted">{item.detail}</div></td>
                <td>{item.source}{item.issuer ? <div className="text-xs text-muted">{item.reference}</div> : null}</td>
                <td><Pill tone={statusTone(item.status)}>{item.status.replaceAll("_", " ")}</Pill></td>
                <td>{item.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="banner warn mt-4">Document review is limited to cross-checking information provided and does not constitute a legal, financial or title guarantee.</div>
    </>
  );
}
