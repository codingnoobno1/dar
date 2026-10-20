import { saveProfile } from "@/lib/actions";
import { Flash, PageHead, savedCopy } from "@/components/ui";
import { getDb } from "@/lib/db";
import { one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const query = await searchParams;
  const db = await getDb();
  const user = await db.userById(session.userId);
  if (!user) return null;
  return (
    <>
      <PageHead title="Settings" lede="Demo profile stored for this account. The password remains the shared demo password." />
      <Flash notice={savedCopy(one(query.saved))} />
      <form action={saveProfile} className="panel grid max-w-xl gap-3">
        <label className="field">Name<input readOnly value={user.name} /></label>
        <label className="field">Email<input readOnly value={user.email} /></label>
        <label className="field">Role<input readOnly value={user.role} /></label>
        <label className="field">Phone<input name="phone" defaultValue={user.phone} /></label>
        <label className="field">Organisation<input name="organisation" defaultValue={user.organisation} /></label>
        <button className="btn btn-teal w-fit" type="submit">Save profile</button>
      </form>
    </>
  );
}
