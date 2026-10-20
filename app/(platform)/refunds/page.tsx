import { PageHead, Pill, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function RefundsPage() {
  await requireSession();
  const db = await getDb();
  const refunds = await db.refunds();
  return (
    <>
      <PageHead title="Refunds" lede="Unsuccessful bidder deposits stay pending until a provider reference is recorded." />
      <div className="panel table-wrap">
        <table className="data">
          <thead><tr><th>Reference</th><th>Auction</th><th>Bidder type</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {refunds.map((refund) => (
              <tr key={refund.id}>
                <td><a className="text-teal" href={`/refunds/${refund.id}`}>{refund.reference}</a></td>
                <td>{refund.auctionReference}<div className="text-xs text-muted">{refund.propertyTitle}</div></td>
                <td>{refund.bidderType}</td>
                <td>{aed(refund.amount)}</td>
                <td><Pill tone={statusTone(refund.status)}>{refund.status}</Pill></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
