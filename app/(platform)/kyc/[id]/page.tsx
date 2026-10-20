import { notFound } from "next/navigation";
import { saveKyc } from "@/lib/actions";
import { Flash, PageHead, Pill, savedCopy } from "@/components/ui";
import { getDb } from "@/lib/db";
import { one } from "@/lib/format";
import { requireSession } from "@/lib/session";

const tabs = ["identity", "residency", "funds", "ownership", "screening", "review"] as const;

export default async function KycPage({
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
  const file = await db.kyc(id);
  if (!file) notFound();
  const tab = tabs.includes(one(query.tab) as (typeof tabs)[number]) ? (one(query.tab) as (typeof tabs)[number]) : "identity";
  const notes: Record<(typeof tabs)[number], string> = {
    identity: "Fields shown here are masked samples.",
    residency: file.residencyNote,
    funds: file.fundsNote,
    ownership: file.ownershipNote,
    screening: file.screeningNote,
    review: file.reviewNote,
  };
  return (
    <>
      <p className="text-sm text-muted">KYC & AML / Applicants / {file.reference}</p>
      <PageHead title="KYC and AML Onboarding" lede="Identity verification, due diligence and source of funds assessment." actions={<Pill tone="warn">{file.status}</Pill>} />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      <section className="panel mb-4 flex flex-wrap justify-between gap-4">
        <div>
          <strong>Individual applicant</strong>
          <div className="text-sm text-muted">Client {file.clientRef} · {file.residency}</div>
        </div>
        <div className="text-sm">Ref {file.reference}<div>Submitted {file.submittedAt}</div></div>
        <div className="text-sm">{file.progress}</div>
      </section>
      <div className="tabs">
        {tabs.map((item) => <a key={item} className={tab === item ? "on" : ""} href={`/kyc/${file.id}?tab=${item}`}>{item}</a>)}
      </div>
      {tab === "identity" ? (
        <div className="grid-2">
          <section className="panel grid-form">
            <label className="field">Full name<input readOnly value={file.fullNameMasked} /></label>
            <label className="field">Date of birth<input readOnly value={file.dobMasked} /></label>
            <label className="field">Nationality<input readOnly value={file.nationality} /></label>
            <label className="field">Gender<input readOnly value={file.gender} /></label>
            <label className="field">ID type<input readOnly value={file.idType} /></label>
            <label className="field">ID number<input readOnly value={file.idMasked} /></label>
            <label className="field">Expiry<input readOnly value={file.expiryMasked} /></label>
            <label className="field">Place of issue<input readOnly value={file.placeOfIssue} /></label>
          </section>
          <aside className="panel">
            <h2 className="mb-2 font-semibold">Identity verification</h2>
            <ul className="space-y-2 text-sm">
              {file.checks.map((check) => (
                <li key={check.name} className="flex items-center justify-between gap-2">
                  <span>{check.name}<span className="block text-xs text-muted">{check.detail}</span></span>
                  <Pill tone={check.status === "completed" ? "ok" : check.status === "pending" ? "muted" : "warn"}>{check.status.replace("_", " ")}</Pill>
                </li>
              ))}
            </ul>
            <h3 className="mt-4 font-semibold">Documents</h3>
            {file.documents.map((doc) => <p key={doc.name} className="text-sm">{doc.name}<span className="block text-xs text-muted">{doc.meta}</span></p>)}
            <p className="mt-2 text-xs text-muted">Document access stays with the compliance sample. Bytes are not stored.</p>
          </aside>
        </div>
      ) : (
        <section className="panel"><p>{notes[tab]}</p></section>
      )}
      <form action={saveKyc} className="panel mt-4 grid gap-3">
        <input type="hidden" name="id" value={file.id} />
        <label className="field">Status
          <select name="status" defaultValue={file.status}>
            <option>Under Review</option>
            <option>In Progress</option>
            <option>Cleared for demo bidding</option>
          </select>
        </label>
        <label className="field">Review note
          <textarea name="reviewNote" rows={3} defaultValue={file.reviewNote} />
        </label>
        <button className="btn btn-teal w-fit" type="submit">Submit for review</button>
      </form>
    </>
  );
}
