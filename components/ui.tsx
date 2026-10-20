import type { ReactNode } from "react";

export function Pill({
  tone = "muted",
  children,
}: {
  tone?: "live" | "soon" | "ok" | "warn" | "bad" | "muted" | "gold" | "draft";
  children: ReactNode;
}) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}

export function PageHead({
  kicker,
  title,
  lede,
  actions,
}: {
  kicker?: string;
  title: string;
  lede?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        {kicker ? <div className="kicker">{kicker}</div> : null}
        <h1 className="h1">{title}</h1>
        {lede ? <p className="lede">{lede}</p> : null}
      </div>
      {actions ? <div className="btn-row">{actions}</div> : null}
    </div>
  );
}

export function Flash({
  error,
  notice,
}: {
  error?: string;
  notice?: string;
}) {
  if (error) return <div className="banner bad">{error}</div>;
  if (notice) return <div className="banner ok">{notice}</div>;
  return null;
}

export function savedCopy(saved: string) {
  const copy: Record<string, string> = {
    terms: "Auction terms recorded for this demo account.",
    deposit: "Simulated deposit confirmation recorded.",
    method: "Purchase method saved.",
    case: "Draft case saved. It is not a published auction.",
    response: "Response recorded. The document hold stays until an operator clears the item.",
    award: "Provisional award confirmation recorded.",
    review: "Review rationale saved.",
    hold: "Case placed on hold. Publication stays blocked.",
    permit: "Permit marked validated in this demonstration.",
    config: "Auction configuration saved.",
    published: "Auction moved to upcoming. It is still simulated.",
    kyc: "KYC file updated.",
    refund: "Refund timeline advanced with a sample update.",
    integration: "Integration status updated. The connection remains simulated.",
    registration: "Registration step advanced in the sample tracker.",
    profile: "Profile details saved.",
  };
  if (saved.startsWith("SUP-")) return `Complaint draft ${saved} saved.`;
  return copy[saved] ?? "";
}

export function statusTone(status: string): "live" | "soon" | "ok" | "warn" | "bad" | "muted" | "draft" {
  const value = status.toLowerCase();
  if (value.includes("live")) return "live";
  if (value.includes("upcoming") || value.includes("pending") || value.includes("progress") || value.includes("processing")) return "soon";
  if (value.includes("hold") || value.includes("missing") || value.includes("block") || value.includes("not eligible")) return "bad";
  if (value.includes("complete") || value.includes("published") || value.includes("reviewed") || value.includes("held") || value.includes("verified") || value.includes("compliant")) return "ok";
  if (value.includes("draft")) return "draft";
  return "muted";
}
