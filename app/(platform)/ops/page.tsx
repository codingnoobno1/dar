import { PageHead, Pill, statusTone } from "@/components/ui";
import { getDb } from "@/lib/db";
import { one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function OpsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireSession();
  const stage = one((await searchParams).stage);
  const db = await getDb();
  const tasks = await db.tasks();
  const visible = stage ? tasks.filter((task) => task.stage === stage) : tasks;
  const count = (value: string) => tasks.filter((task) => task.stage === value).length;
  return (
    <>
      <PageHead kicker="Operator" title="Operations Dashboard" lede="Manage the auction lifecycle with compliance, publication and settlement oversight." />
      <div className="grid-3 mb-4">
        <a className="panel" href="/ops?stage=Compliance"><div className="text-sm text-muted">Review queue</div><div className="serif text-4xl">{count("Compliance")}</div><div className="text-sm">Items awaiting operator review</div></a>
        <a className="panel" href="/ops?stage=Publication"><div className="text-sm text-muted">Publication holds</div><div className="serif text-4xl">{count("Publication")}</div><div className="text-sm">Auctions on hold for publication</div></a>
        <a className="panel" href="/ops?stage=Settlement"><div className="text-sm text-muted">Settlement cases</div><div className="serif text-4xl">{count("Settlement")}</div><div className="text-sm">Awaiting settlement action</div></a>
      </div>
      <div className="tabs">
        <a className={!stage ? "on" : ""} href="/ops">All tasks ({tasks.length})</a>
        <a className={stage === "Compliance" ? "on" : ""} href="/ops?stage=Compliance">Compliance ({count("Compliance")})</a>
        <a className={stage === "Publication" ? "on" : ""} href="/ops?stage=Publication">Publication ({count("Publication")})</a>
        <a className={stage === "Settlement" ? "on" : ""} href="/ops?stage=Settlement">Settlement ({count("Settlement")})</a>
      </div>
      <div className="panel table-wrap">
        <table className="data">
          <thead><tr><th>ID</th><th>Task</th><th>Reference</th><th>Counterparty</th><th>Stage</th><th>Priority</th><th>Status</th><th>Due</th></tr></thead>
          <tbody>
            {visible.map((task) => (
              <tr key={task.id}>
                <td>{task.id}</td>
                <td><a className="font-semibold text-teal" href={task.href}>{task.title}</a><div className="text-xs text-muted">{task.detail}</div><div className="text-xs">{task.propertyTitle}</div></td>
                <td className="text-xs">{task.reference}</td>
                <td>{task.counterparty}</td>
                <td><Pill tone="muted">{task.stage}</Pill></td>
                <td><Pill tone={task.priority === "High" ? "bad" : task.priority === "Medium" ? "warn" : "ok"}>{task.priority}</Pill></td>
                <td><Pill tone={statusTone(task.status)}>{task.status}</Pill></td>
                <td>{task.due}<div className="text-xs text-muted">{task.dueHint}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
