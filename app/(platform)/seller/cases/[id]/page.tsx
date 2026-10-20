import { notFound } from "next/navigation";
import { respondToCaseNeed } from "@/lib/actions";
import { Flash, Pill, savedCopy, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import type { SellerCase } from "@/lib/domain";
import { gstDay, one } from "@/lib/format";
import { requireSession } from "@/lib/session";

const STAGES = [
  ["details", "Property Details"],
  ["documents", "Documents"],
  ["review", "Review"],
  ["publish", "Publish"],
  ["live", "Live"],
] as const;

const ASKS: Record<string, string> = {
  "Property Valuation": "A current valuation from a recognised valuer is what the operator asked for. Sending a note records your response in this demonstration. It does not lift the hold or publish the property.",
  "Lender Review": "The lender review, or a statement that no finance is registered on the title, is still outstanding. A response stays on the case until an operator marks the item complete.",
};

export default async function CaseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const session = await requireSession();
  const db = await getDb();
  const item = await db.sellerCase(id);
  if (!item) notFound();
  const blocked = item.status === "document_hold";
  const owner = session.role === "seller" && item.sellerId === session.userId;
  const respond = one(query.respond);
  const focus = one(query.need);
  const stageIndex = Math.max(0, STAGES.findIndex(([key]) => key === item.stage));
  const kind = item.type.split("·")[0]?.trim() || "Property";

  return (
    <>
      <a className="text-sm text-teal" href="/seller/cases">← Back to cases</a>
      <div className="mb-4 mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="kicker">Seller case</div>
          <h1 className="h1">Case {item.reference}</h1>
          <p className="lede">{item.location} · {kind} · {item.beds} Beds · {sqm(item.sqft)}</p>
        </div>
        <ol className="steps">
          {STAGES.map(([key, label], index) => {
            const done = index < stageIndex;
            const current = index === stageIndex;
            return (
              <li key={key} className={`step ${done ? "done" : ""} ${current ? "current" : ""}`}>
                <span className="dot">{done ? "✓" : index + 1}</span>
                {label}
              </li>
            );
          })}
        </ol>
      </div>

      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />

      {blocked ? (
        <div className="banner warn">
          <div className="text-xs font-semibold tracking-[0.14em]">DOCUMENT HOLD</div>
          <strong>{item.holdReason || "Outstanding items must be resolved."}</strong>
          <div>{item.notes || "Publication is blocked until all legal prerequisites are completed."}</div>
        </div>
      ) : null}

      <div className="grid-2">
        <div className="grid gap-4">
          <section className="panel">
            <h2 className="font-semibold">Required Actions</h2>
            <p className="mb-3 text-sm text-muted">The following items must be resolved before this property can be published.</p>
            {item.required.length === 0 ? <p className="text-sm text-muted">No outstanding requests.</p> : null}
            {item.required.map((need) => (
              <article key={need.title} className="mb-3 rounded-2xl border border-line p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <span className="step-badge" aria-hidden="true">{need.title.toLowerCase().includes("lender") ? "Lr" : "Pv"}</span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <strong>{need.title}</strong>
                        <Pill tone={need.status === "missing" ? "bad" : "warn"}>{need.status}</Pill>
                      </div>
                      <p className="mt-1 text-sm text-muted">{need.detail}</p>
                      {need.response ? <p className="mt-2 text-sm">Your response: {need.response}</p> : null}
                    </div>
                  </div>
                  {owner && need.status !== "completed" ? (
                    <a className="btn btn-teal" href={`/seller/cases/${item.id}?respond=${encodeURIComponent(need.title)}`}>Respond to Request</a>
                  ) : null}
                </div>
                <a className="mt-2 inline-block text-sm text-teal" href={`/seller/cases/${item.id}?need=${encodeURIComponent(need.title)}`}>View details</a>
                {focus === need.title ? <p className="mt-2 text-sm leading-6">{ASKS[need.title] ?? need.detail}</p> : null}
                {owner && respond === need.title ? (
                  <form className="mt-3 grid gap-2" action={respondToCaseNeed}>
                    <input type="hidden" name="caseId" value={item.id} />
                    <input type="hidden" name="title" value={need.title} />
                    <label className="field">Response
                      <textarea name="note" rows={3} maxLength={500} required defaultValue={need.response ?? ""} placeholder="Describe what you are sending. This is a demonstration note." />
                    </label>
                    <div className="btn-row">
                      <button className="btn btn-teal" type="submit">Send response</button>
                      <a className="btn btn-line" href={`/seller/cases/${item.id}`}>Cancel</a>
                    </div>
                  </form>
                ) : null}
              </article>
            ))}
          </section>

          <section className="panel">
            <h2 className="font-semibold">Completed Items</h2>
            <p className="mb-3 text-sm text-muted">The following items have been verified.</p>
            {item.completedItems.length === 0 ? <p className="text-sm text-muted">Nothing has been verified on this case yet.</p> : null}
            {item.completedItems.map((done) => (
              <div key={done.title} className="flex items-start justify-between gap-3 border-t border-line py-3 text-sm first:border-t-0">
                <div>
                  <strong className="text-[var(--color-ok)]">✓ {done.title}</strong>
                  <div className="text-muted">{done.detail}</div>
                </div>
                <div className="text-right text-muted">
                  <div>Completed</div>
                  <div>{done.date}</div>
                </div>
              </div>
            ))}
          </section>
        </div>

        <aside className="grid content-start gap-3">
          <Publication item={item} blocked={blocked} />
          <section className="panel text-sm">
            <h2 className="mb-3 font-semibold">Case Details</h2>
            <div className="kv">
              <span>Case Reference</span><strong>{item.reference}</strong>
              <span>Property Type</span><strong>{kind}</strong>
              <span>Location</span><strong>{item.location}</strong>
              <span>Bedrooms</span><strong>{item.beds}</strong>
              <span>Built-up Area</span><strong>{sqm(item.sqft)}</strong>
              <span>Owner Type</span><strong>{item.ownerType || "—"}</strong>
              <span>Created On</span><strong>{item.createdOn}</strong>
              <span>Last Updated</span><strong>{gstDay(item.updatedAt)}</strong>
            </div>
          </section>
          <section className="panel">
            <h2 className="font-semibold">Need Help?</h2>
            <p className="mt-1 text-sm text-muted">If you have submitted the documents, contact our team to follow up.</p>
            <a className="btn btn-line mt-3 w-full" href="/messages">Contact Support</a>
          </section>
        </aside>
      </div>
    </>
  );
}

function Publication({ item, blocked }: { item: SellerCase; blocked: boolean }) {
  const label = blocked ? "Blocked" : item.status.replaceAll("_", " ");
  return (
    <section className="panel">
      <h2 className="font-semibold">Publication Status</h2>
      <div className="mt-2">
        <Pill tone={blocked ? "warn" : statusTone(item.status)}>{label}</Pill>
      </div>
      <p className="mt-2 text-sm text-muted">
        {blocked ? "Resolve outstanding items to enable publication." : "An operator publishes after review. A seller cannot publish this case."}
      </p>
      <button className="btn btn-line mt-3 w-full" type="button" disabled>Publish Property</button>
    </section>
  );
}

function sqm(value: number) {
  return `${Math.round(value / 10.7639).toLocaleString("en-AE")} m²`;
}
