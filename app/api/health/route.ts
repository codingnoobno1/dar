import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const counts = await db.counts();
    return Response.json({ ok: true, provider: db.provider, counts });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database connection failed.";
    return Response.json({ ok: false, error: message }, { status: 503 });
  }
}
