import { getDb } from "@/lib/db";
import { getSession } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await context.params;
  const db = await getDb();
  const auction = await db.auction(id);
  if (!auction) return Response.json({ error: "Auction not found." }, { status: 404 });
  const property = await db.property(auction.propertyId);
  const events = await db.audit(auction.id);
  const body = {
    notice: "Sample evidence package. A hash is not computed in this prototype and this file is not a regulated seal.",
    provider: db.provider,
    auction,
    property: property ? { id: property.id, title: property.title, reference: property.reference, community: property.community } : null,
    events,
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${auction.reference}-evidence.json"`,
    },
  });
}
