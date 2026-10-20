import { notFound } from "next/navigation";
import { MethodPicker } from "@/components/interactive";
import { PageHead } from "@/components/ui";
import { getDb } from "@/lib/db";
import { requireSession } from "@/lib/session";

export default async function PurchasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  const db = await getDb();
  const auction = await db.auction(id);
  if (!auction) notFound();
  const part = await db.participation(session.userId, auction.id);
  return (
    <>
      <a className="text-sm text-teal" href={`/auctions/${auction.id}`}>Back to auction</a>
      <div className="steps my-4">
        {["Property details", "Identity verification", "Eligibility check", "Auction terms", "Purchase method", "Review", "Confirm"].map((label, index) => (
          <div key={label} className={`step ${index < 4 ? "done" : ""} ${index === 4 ? "current" : ""}`}>
            <span className="dot">{index + 1}</span>{label}
          </div>
        ))}
      </div>
      <PageHead title="Purchase method" lede="Choose how you plan to fund the purchase. Approval is not guaranteed, and dar does not certify financing." />
      <MethodPicker auctionId={auction.id} initial={part?.purchaseMethod || "own_funds"} />
      <div className="banner info mt-4">Where auction terms require it, you must be ready with funds or financing approval before placing a bid.</div>
    </>
  );
}
