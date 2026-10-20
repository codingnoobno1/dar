import { PageHead } from "@/components/ui";
import { getDb } from "@/lib/db";
import { gstDate } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function MessagesPage() {
  const session = await requireSession();
  const db = await getDb();
  const messages = (await db.messages(session.userId)).sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  return (
    <>
      <PageHead title="Messages" lede="Sample threads for this demo account." />
      <div className="grid gap-3">
        {messages.map((message) => (
          <article key={message.id} className="panel">
            <div className="flex justify-between gap-3 text-sm text-muted"><span>{message.from} · {message.subject}</span><span>{gstDate(message.at)}</span></div>
            <p className="mt-2">{message.body}</p>
          </article>
        ))}
        {messages.length === 0 ? <div className="panel">No messages for this role.</div> : null}
      </div>
    </>
  );
}
