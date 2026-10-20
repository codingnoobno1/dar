import { PageHead, Pill, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function TransactionsPage() {
  await requireSession();
  const db = await getDb();
  const rows = await db.settlements();
  return (
    <>
      <PageHead title="Transactions" lede="Settlement, financing disclosure and ownership evidence for the sample files." />
      <div className="panel table-wrap">
        <table className="data">
          <thead><tr><th>Reference</th><th>Property</th><th>Stage</th><th>Amount</th><th>Next step</th><th></th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.reference}</td>
                <td>{row.title}<div className="text-xs text-muted">{row.location}</div></td>
                <td><Pill tone={statusTone(row.stage)}>{row.stage}</Pill></td>
                <td>{row.salePrice ? aed(row.salePrice) : "—"}</td>
                <td>{row.nextStep}</td>
                <td className="text-right text-sm">
                  <a className="text-teal" href={`/transactions/${row.id}`}>Settlement</a>
                  {row.financing ? <> · <a className="text-teal" href={`/transactions/${row.id}/financing`}>Financing</a></> : null}
                  {row.ownershipFiles.length ? <> · <a className="text-teal" href={`/transactions/${row.id}/evidence`}>Evidence</a></> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
