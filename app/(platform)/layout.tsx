import { DatabaseError, Shell } from "@/components/shell";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  let session;
  let sessionError = "";
  try {
    session = await getSession();
  } catch (error) {
    sessionError = error instanceof Error ? error.message : "Session configuration failed.";
  }
  if (sessionError) return <DatabaseError message={sessionError} />;
  if (!session) redirect("/login");

  let notices;
  let provider: "mssql" | "mongodb" | null = null;
  let databaseError = "";
  try {
    const db = await getDb();
    notices = await db.notices(session.userId);
    provider = db.provider;
  } catch (error) {
    databaseError = error instanceof Error ? error.message : "Database connection failed.";
  }
  if (databaseError || !provider || !notices) return <DatabaseError message={databaseError || "Database connection failed."} />;
  return (
    <Shell session={session} notices={notices} provider={provider}>
      {children}
    </Shell>
  );
}
