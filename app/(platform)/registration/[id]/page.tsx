import { notFound } from "next/navigation";
import { advanceRegistration } from "@/lib/actions";
import { Flash, PageHead, Pill, savedCopy, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { aed, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function RegistrationPage({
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
  const file = await db.registration(id);
  if (!file) notFound();
  return (
    <>
      <p className="text-sm text-muted">DLD registration / Registration tracker</p>
      <PageHead title="Registration Tracker" lede="Track progress from award to new title deed. This tracker does not file with a government body." />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      <div className="panel mb-4 flex gap-4">
        <img src={file.image} alt="" className="h-20 w-28 rounded-lg object-cover" />
        <div>
          <strong>{file.propertyTitle}</strong>
          <div className="text-sm text-muted">{file.location}</div>
          <div className="text-sm">Auction {file.auctionReference} · Sale date {file.saleDate}</div>
        </div>
      </div>
      <div className="steps mb-4">
        {file.steps.map((step) => (
          <div key={step.n} className={`step ${step.status === "Completed" ? "done" : ""} ${step.status === "In Progress" ? "current" : ""}`}>
            <span className="dot">{step.n}</span>{step.stage}
          </div>
        ))}
      </div>
      <div className="grid-2">
        <section className="panel table-wrap">
          <h2 className="mb-2 font-semibold">Step breakdown</h2>
          <table className="data">
            <thead><tr><th>#</th><th>Stage</th><th>Status</th><th>Date</th><th>Comments</th></tr></thead>
            <tbody>
              {file.steps.map((step) => (
                <tr key={step.n}>
                  <td>{step.n}</td><td>{step.stage}</td>
                  <td><Pill tone={statusTone(step.status)}>{step.status}</Pill></td>
                  <td>{step.date}</td><td>{step.comments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <aside className="grid gap-3">
          <section className="panel">
            <h2 className="font-semibold">Current status</h2>
            <p className="mt-2">{file.currentStage}</p>
            <p className="text-sm text-muted">{file.currentDetail}</p>
            <div className="kv mt-3">
              <span>Registration</span><strong>{file.reference}</strong>
              <span>Sale price</span><strong>{aed(file.salePrice)}</strong>
              <span>Buyer</span><strong>{file.buyerLabel}</strong>
            </div>
            <form action={advanceRegistration} className="mt-3">
              <input type="hidden" name="id" value={file.id} />
              <button className="btn btn-teal" type="submit">Advance sample step</button>
            </form>
          </section>
          <section className="panel">
            <h2 className="mb-2 font-semibold">Required documents</h2>
            <ul className="space-y-2 text-sm">
              {file.documents.map((doc) => <li key={doc.name} className="flex justify-between"><span>{doc.name}</span><span className="text-muted">{doc.date}</span></li>)}
            </ul>
            <p className="mt-3 text-xs text-muted">{file.notes} Last updated {file.updatedAt}.</p>
          </section>
        </aside>
      </div>
    </>
  );
}
