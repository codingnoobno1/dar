import { toggleIntegration } from "@/lib/actions";
import { Flash, PageHead, Pill, savedCopy } from "@/components/ui";
import { getDb } from "@/lib/db";
import { one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function AccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireSession();
  const query = await searchParams;
  const db = await getDb();
  const grants = await db.roleGrants();
  const summaries = await db.roleSummaries();
  const integrations = await db.integrations();
  const roles = [...new Set(grants.map((grant) => grant.role))];
  const areas = [...new Set(grants.map((grant) => grant.area))];
  return (
    <>
      <p className="text-sm text-muted">Settings / Access and integrations</p>
      <PageHead title="Access roles and integrations" lede="Apply least privilege and keep regulated approvals separate. Integrations on this page stay simulated." />
      <Flash error={one(query.error)} notice={savedCopy(one(query.saved))} />
      <section className="panel table-wrap">
        <h2 className="mb-2 font-semibold">Role matrix</h2>
        <table className="data">
          <thead>
            <tr><th>Permission area</th>{roles.map((role) => <th key={role}>{role}</th>)}</tr>
          </thead>
          <tbody>
            {areas.map((area) => (
              <tr key={area}>
                <td>{area}</td>
                {roles.map((role) => {
                  const grant = grants.find((item) => item.area === area && item.role === role);
                  return <td key={role}>{grant?.allowed ? "Yes" : "—"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section id="boundaries" className="panel mt-4">
        <h2 className="mb-2 font-semibold">Role boundaries</h2>
        <table className="data">
          <thead><tr><th>Role</th><th>Permitted</th><th>Restricted</th></tr></thead>
          <tbody>
            {summaries.map((row) => (
              <tr key={row.id}><td>{row.role}</td><td>{row.permitted}</td><td>{row.restricted}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="mt-4">
        <h2 className="mb-2 font-semibold">External integrations</h2>
        <div className="grid gap-3 md:grid-cols-4">
          {integrations.map((item) => (
            <article key={item.id} className="panel">
              <h3>{item.name}</h3>
              <p className="text-sm text-muted">{item.detail}</p>
              <div className="mt-2"><Pill tone={item.status === "connected" ? "ok" : "bad"}>{item.status === "connected" ? "Connected · simulated" : "Not connected · demo"}</Pill></div>
              <form action={toggleIntegration} className="mt-3">
                <input type="hidden" name="id" value={item.id} />
                <button className="btn btn-line w-full" type="submit">{item.status === "connected" ? "Disconnect" : "Configure"}</button>
              </form>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
