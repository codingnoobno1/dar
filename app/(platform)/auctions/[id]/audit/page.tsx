import { notFound } from "next/navigation";
import { PageHead, Pill } from "@/components/ui";
import { getDb } from "@/lib/db";
import { gstDate } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function AuditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireSession();
  const db = await getDb();
  const auction = await db.auction(id);
  if (!auction) notFound();
  const property = await db.property(auction.propertyId);
  if (!property) notFound();
  const events = await db.audit(auction.id);
  return (
    <>
      <p className="text-sm text-muted">Auctions / {auction.reference} / Audit and evidence</p>
      <PageHead title="Auction audit and evidence" lede="Append-only event record for this auction in the selected database. All displayed times use Dubai (GST, UTC+4)." actions={<Pill tone={auction.status === "live" ? "live" : "ok"}>{auction.status}</Pill>} />
      <div className="panel mb-4 flex gap-3">
        <img src={property.images[0]} alt="" className="h-20 w-28 rounded-lg object-cover" />
        <div>
          <strong>{auction.reference}</strong>
          <div className="text-sm text-muted">{property.title} · {property.community} · {property.beds} beds · {property.sqft.toLocaleString("en-AE")} sq ft</div>
        </div>
      </div>
      <div className="panel table-wrap">
        <table className="data">
          <thead><tr><th>#</th><th>Timestamp (GST)</th><th>Event type</th><th>Details</th></tr></thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id}>
                <td>{event.seq}</td>
                <td>{gstDate(event.at)}</td>
                <td><Pill tone={event.eventType === "Extension" ? "warn" : event.eventType === "Provisional result" ? "ok" : "muted"}>{event.eventType}</Pill></td>
                <td>{event.details}</td>
              </tr>
            ))}
            {events.length === 0 ? <tr><td colSpan={4}>No events recorded yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
      <div className="banner info mt-4">This is an append-only record in the demo database. Events are not edited by the bid form. A hash is not computed in this prototype. Use the export for a sample package.</div>
      <a className="btn btn-teal mt-3" href={`/api/auctions/${auction.id}/evidence`}>Export evidence package (sample)</a>
      <div className="grid-3 mt-4">
        <div className="panel"><h3>Event log (JSON)</h3><p className="text-sm text-muted">The download contains the event sequence stored for this auction.</p></div>
        <div className="panel"><h3>Auction summary</h3><p className="text-sm text-muted">{auction.reference} · {auction.status} · {auction.bidCount} bids</p></div>
        <div className="panel"><h3>System metadata</h3><p className="text-sm text-muted">Provider is selected by DB_PROVIDER. This package is not a regulated evidence seal.</p></div>
      </div>
    </>
  );
}
