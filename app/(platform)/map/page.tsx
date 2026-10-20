import { PageHead } from "@/components/ui";
import { SCREEN_INDEX } from "@/lib/nav";

export default function MapPage() {
  return (
    <>
      <PageHead title="Screen index" lede="Each mockup screen has a route in this demonstration." />
      <div className="panel table-wrap">
        <table className="data">
          <thead><tr><th>Screen</th><th>Title</th><th>Role</th><th></th></tr></thead>
          <tbody>
            {SCREEN_INDEX.map((screen) => (
              <tr key={screen.n}>
                <td>{screen.n}</td>
                <td>{screen.title}</td>
                <td>{screen.role}</td>
                <td><a className="text-teal" href={screen.href}>Open</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
