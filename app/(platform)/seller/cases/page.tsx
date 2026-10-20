import { PageHead, Pill, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import type { SellerCase } from "@/lib/domain";
import { gstClock, gstDay, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

const STATUSES = [
  ["draft", "Draft"],
  ["in_review", "In review"],
  ["document_hold", "Document hold"],
  ["published", "Published"],
  ["archived", "Archived"],
] as const;

function caseLine(item: SellerCase) {
  if (item.type.includes("·")) return item.type;
  const kind = item.type || "Property";
  return `${kind} · ${item.beds} bed · ${item.sqft.toLocaleString("en-AE")} sqft`;
}

function kindOf(item: SellerCase) {
  return item.type.split("·")[0]?.trim() || "Property";
}

export default async function CasesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const query = await searchParams;
  const filter = one(query.status);
  const q = one(query.q).trim().toLowerCase();
  const kind = one(query.kind);
  const db = await getDb();
  const [cases, properties, auctions] = await Promise.all([db.cases(), db.properties(), db.auctions()]);
  const mine = cases.filter((item) => session.role !== "seller" || item.sellerId === session.userId);
  const propertyById = new Map(properties.map((property) => [property.id, property]));
  const auctionByProperty = new Map(auctions.map((auction) => [auction.propertyId, auction]));
  const kinds = [...new Set(mine.map(kindOf))].sort();
  const rows = mine.filter((item) => {
    if (filter && item.status !== filter) return false;
    if (kind && kindOf(item) !== kind) return false;
    if (!q) return true;
    return [item.title, item.location, item.community, item.reference, item.type].join(" ").toLowerCase().includes(q);
  });
  const count = (value: string) => mine.filter((item) => item.status === value).length;
  const href = (status = "") => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q) params.set("q", q);
    if (kind) params.set("kind", kind);
    const text = params.toString();
    return text ? `/seller/cases?${text}` : "/seller/cases";
  };

  return (
    <>
      <PageHead
        kicker="Seller dashboard"
        title="My Cases"
        lede="Track the status of properties, documents and auction readiness."
        actions={<a className="btn btn-teal" href="/seller/cases/new">+ Create case</a>}
      />
      <div className="banner info">
        <strong>Submission does not create a published auction.</strong>
        <div>A case is reviewed, documents are verified and, once approved, it can be scheduled.</div>
      </div>
      <div className="tabs">
        <a className={!filter ? "on" : ""} href={href()}>All cases ({mine.length})</a>
        {STATUSES.map(([value, label]) => (
          <a key={value} className={filter === value ? "on" : ""} href={href(value)}>{label} ({count(value)})</a>
        ))}
      </div>
      <form className="mb-4 flex flex-wrap items-end gap-2" action="/seller/cases">
        {filter ? <input type="hidden" name="status" value={filter} /> : null}
        <label className="field min-w-64 flex-1">Search
          <input name="q" defaultValue={q} placeholder="Search by property, area or reference" />
        </label>
        <label className="field">Type
          <select name="kind" defaultValue={kind}>
            <option value="">All types</option>
            {kinds.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <button className="btn btn-line" type="submit">Filter</button>
      </form>
      <div className="panel">
        <table className="data">
          <thead>
            <tr><th>Property</th><th>Location</th><th>Case reference</th><th>Status</th><th>Last updated</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const property = propertyById.get(item.propertyId);
              const auction = auctionByProperty.get(item.propertyId);
              const live = auction?.status === "live";
              return (
                <tr key={item.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {property?.images[0] ? <img src={property.images[0]} alt="" className="h-12 w-16 rounded-lg object-cover" /> : null}
                      <div>
                        <a className="font-semibold" href={`/seller/cases/${item.id}`}>{item.title}</a>
                        <div className="text-xs text-muted">{caseLine(item)}</div>
                      </div>
                    </div>
                  </td>
                  <td>{item.location}<div className="text-xs text-muted">Dubai</div></td>
                  <td>{item.reference}<div className="text-xs text-muted">{kindOf(item)}</div></td>
                  <td><Pill tone={statusTone(item.status)}>{item.status.replaceAll("_", " ")}</Pill></td>
                  <td>{gstDay(item.updatedAt)}<div className="text-xs text-muted">{gstClock(item.updatedAt)}</div></td>
                  <td>
                    <details className="user-menu">
                      <summary className="icon-btn" aria-label={`Actions for ${item.title}`}>⋯</summary>
                      <div className="menu-pop">
                        <a href={`/seller/cases/${item.id}`}>Open case</a>
                        {property ? <a href={`/properties/${property.id}`}>View listing</a> : null}
                        {live && auction ? <a href={`/seller/auctions/${auction.id}`}>Auction monitor</a> : null}
                      </div>
                    </details>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 ? <tr><td colSpan={6}>No cases match this view.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
