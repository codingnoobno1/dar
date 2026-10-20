import { notFound } from "next/navigation";
import { holdCompliance, recordCompliance } from "@/lib/actions";
import { Flash, PageHead, Pill, savedCopy, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function CompliancePage({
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
  const property = await db.property(id);
  if (!property) notFound();
  const auction = await db.auctionForProperty(property.id);
  const blocked = Boolean(property.compliance?.publicationBlocked);
  return (
    <>
      <p className="text-sm text-muted">Property compliance / {property.reference}</p>
      <PageHead title={`${property.title} compliance review`} lede="Review evidence, validate requirements and record the assessment. This does not certify title." actions={blocked ? <Pill tone="bad">Publication blocked</Pill> : <Pill tone="warn">Under review</Pill>} />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      {blocked ? <div className="banner bad">{property.compliance?.summary || "Publication blocked until mandatory items are validated."}</div> : null}
      <div className="panel mb-4 flex gap-3">
        <img src={property.images[0]} alt="" className="h-16 w-24 rounded-lg object-cover" />
        <div>
          <strong>{property.title}</strong>
          <div className="text-sm text-muted">{property.community} · {property.type} · {property.beds} beds · {property.sqft.toLocaleString("en-AE")} sq ft</div>
          <div className="text-sm">Auction {auction?.reference ?? "—"} · {auction?.status ?? "no auction"}</div>
        </div>
      </div>
      <div className="grid-2">
        <section className="panel table-wrap">
          <h2 className="mb-2 font-semibold">Evidence checklist</h2>
          <table className="data">
            <thead><tr><th>Item</th><th>Status</th><th>Issuer / source</th><th>Reference</th></tr></thead>
            <tbody>
              {property.evidence.map((item) => (
                <tr key={`${item.name}-${item.note}`}>
                  <td>{item.name}<div className="text-xs text-muted">{item.detail}</div></td>
                  <td><Pill tone={statusTone(item.status)}>{item.note || item.status}</Pill></td>
                  <td>{item.issuer || item.source}</td>
                  <td>{item.reference || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <form action={recordCompliance} className="panel grid content-start gap-3">
          <input type="hidden" name="propertyId" value={property.id} />
          <h2 className="font-semibold">Review rationale</h2>
          <textarea name="rationale" rows={6} maxLength={1000} defaultValue={property.compliance?.rationale ?? ""} placeholder="Summarise the assessment. This is a demo note." />
          <button className="btn btn-teal" type="submit">Record demo review</button>
          <button className="btn btn-gold" type="submit" formAction={holdCompliance}>Hold case</button>
          {auction ? <a className="btn btn-line" href={`/auctions/${auction.id}/publish`}>Open publishing</a> : null}
          <p className="text-xs text-muted">No valid or compliant legal guarantee is created by recording this review.</p>
        </form>
      </div>
    </>
  );
}
