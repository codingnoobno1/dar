import { saveComplaint } from "@/lib/actions";
import { Flash, PageHead, Pill } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const query = await searchParams;
  const db = await getDb();
  const complaints = (await db.complaints()).filter((item) => item.userId === session.userId || session.role === "operator");
  const current = complaints[0];
  return (
    <>
      <PageHead title="Dispute & Support" lede="Raise a complaint, track existing cases and get help with the auction experience." />
      <Flash error={one(query.error)} notice={one(query.saved) ? `Draft ${one(query.saved)} saved.` : ""} />
      <div className="grid-2">
        <form action={saveComplaint} className="panel grid gap-3">
          <h2 className="font-semibold">Raise a complaint</h2>
          <label className="field">Related auction
            <select name="auctionLabel" defaultValue="APT-2024-0187 — Marina Heights Apartment">
              <option>APT-2024-0187 — Marina Heights Apartment</option>
              <option>AUC-MARINA-1408 — Marina Residence</option>
              <option>LIVE-LOT-03 — Waterfront Apartment</option>
            </select>
          </label>
          <label className="field">Complaint category
            <select name="category" defaultValue="Bidding Issue">
              <option>Bidding Issue</option>
              <option>Deposit</option>
              <option>Settlement</option>
              <option>Documents</option>
            </select>
          </label>
          <label className="field">Details
            <textarea name="details" rows={5} maxLength={800} placeholder="What happened, and what did you expect?" />
          </label>
          <p className="text-xs text-muted">Evidence upload is not stored. Describe the issue in the details field.</p>
          <div className="btn-row">
            <a className="btn btn-line" href="/messages">Cancel</a>
            <button className="btn btn-teal" type="submit">Save as draft</button>
          </div>
        </form>
        <aside className="grid gap-3">
          {current ? (
            <section className="panel">
              <div className="flex justify-between"><strong>Case #{current.reference}</strong><Pill tone="warn">{current.status}</Pill></div>
              <p className="mt-2 font-semibold">{current.propertyTitle}</p>
              <p className="text-sm text-muted">{current.location}</p>
              <p className="mt-2 text-sm">{current.summary}</p>
              {current.lastBid ? <p className="mt-2 text-sm">Last bid sample {aed(current.lastBid)}</p> : null}
            </section>
          ) : <section className="panel">No cases yet.</section>}
          {current && current.events.length > 0 ? (
            <section className="panel">
              <h2 className="mb-2 font-semibold">Bid event sequence</h2>
              <ul className="space-y-2 text-sm">
                {current.events.map((event) => (
                  <li key={`${event.time}-${event.label}`}><strong>{event.time}</strong> {event.label} {event.amount ? aed(event.amount) : ""}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </>
  );
}
