import { PageHead, Pill, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, sqft } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function PropertiesPage() {
  const session = await requireSession();
  const db = await getDb();
  const properties = await db.properties();
  const auctions = await db.auctions();
  const byProperty = new Map(auctions.map((auction) => [auction.propertyId, auction]));
  return (
    <>
      <PageHead title="Properties" lede="Every fictional listing currently stored for this demonstration." actions={<a className="btn btn-line" href="/search">Open search</a>} />
      <div className="panel table-wrap">
        <table className="data">
          <thead>
            <tr><th>Property</th><th>Location</th><th>Type</th><th>Size</th><th>Guide</th><th>Auction</th><th></th></tr>
          </thead>
          <tbody>
            {properties.map((property) => {
              const auction = byProperty.get(property.id);
              return (
                <tr key={property.id}>
                  <td>
                    <strong>{property.title}</strong>
                    <div className="text-xs text-muted">{property.reference}</div>
                  </td>
                  <td>{property.community}</td>
                  <td>{property.type}</td>
                  <td>{property.beds} bed · {sqft(property.sqft)}</td>
                  <td>{property.guidePrice ? aed(property.guidePrice) : "—"}</td>
                  <td>{auction ? <Pill tone={statusTone(auction.status)}>{auction.status}</Pill> : "—"}</td>
                  <td className="text-right">
                    <a className="text-teal" href={`/properties/${property.id}`}>View</a>
                    {session.role === "operator" && property.compliance ? (
                      <> · <a className="text-teal" href={`/compliance/${property.id}`}>Compliance</a></>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
