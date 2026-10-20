"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { placeBid, savePurchaseMethod } from "@/lib/actions";
import { aed } from "@/lib/format";
import type { NavItem } from "@/lib/nav";

export function SideNav({ items, className, linkClass = "" }: { items: NavItem[]; className: string; linkClass?: string }) {
  const path = usePathname();
  const activeHref = items
    .filter((item) => path === item.href || path.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const activeIndex = items.findIndex((item) => item.href === activeHref);
  return (
    <nav className={className}>
      {items.map((item, index) => {
        const active = index === activeIndex;
        return (
          <a key={`${item.label}-${item.href}`} href={item.href} className={`${linkClass} ${active ? "active" : ""}`.trim()}>
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}

export function Countdown({ end, compact = false, seconds = true }: { end: string; compact?: boolean; seconds?: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  if (now == null) return <strong>--:--:--</strong>;
  const diff = Math.max(0, new Date(end).getTime() - now);
  const total = Math.floor(diff / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  if (compact) {
    return <strong>{days > 0 ? `${days}d ` : ""}{pad(hours)}:{pad(mins)}:{pad(secs)}</strong>;
  }
  return (
    <div className="flex gap-3 text-center">
      {[
        ["Days", days],
        ["Hrs", hours],
        ["Mins", mins],
        ...(seconds ? [["Secs", secs] as const] : []),
      ].map(([label, value]) => (
        <div key={String(label)}>
          <div className="serif text-2xl text-navy">{pad(Number(value))}</div>
          <div className="text-[11px] uppercase tracking-wide text-muted">{label}</div>
        </div>
      ))}
    </div>
  );
}

export function LiveRefresh({ seconds = 8 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}

export function BidDialog({
  auctionId,
  title,
  location,
  type,
  image,
  current,
  minimum,
  increment,
  eligible,
  eligibilityHref,
  returnTo,
}: {
  auctionId: string;
  title: string;
  location: string;
  type: string;
  image: string;
  current: number;
  minimum: number;
  increment: number;
  eligible: boolean;
  eligibilityHref: string;
  returnTo: string;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(minimum);
  const [accepted, setAccepted] = useState(false);
  if (!eligible) {
    return (
      <a className="btn btn-teal" href={eligibilityHref}>
        Complete eligibility
      </a>
    );
  }
  return (
    <>
      <button className="btn btn-teal" type="button" onClick={() => setOpen(true)}>
        Place a bid
      </button>
      {open ? (
        <div className="modal-back" role="presentation" onClick={() => setOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="bid-title" onClick={(event) => event.stopPropagation()}>
            <div className="mb-2 flex items-start justify-between gap-3">
              <div>
                <div className="kicker">Simulated bid</div>
                <h2 id="bid-title" className="h2">Confirm your bid</h2>
              </div>
              <button className="icon-btn" type="button" onClick={() => setOpen(false)} aria-label="Close">
                ×
              </button>
            </div>
            <p className="lede">You are about to place a simulated bid. No funds move.</p>
            <div className="mt-3 flex gap-3 rounded-xl border border-line p-3">
              <img src={image} alt="" className="h-16 w-24 rounded-lg object-cover" />
              <div>
                <strong>{title}</strong>
                <div className="text-sm text-muted">{location} · {type}</div>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-[#f3faf8] p-4">
              <div className="text-sm text-muted">Your bid amount</div>
              <div className="serif text-3xl text-teal">{aed(amount)}</div>
              <div className="mt-2 flex gap-2">
                <button className="btn btn-line" type="button" onClick={() => setAmount((value) => Math.max(minimum, value - increment))}>−</button>
                <button className="btn btn-line" type="button" onClick={() => setAmount((value) => value + increment)}>+</button>
              </div>
              <p className="mt-2 text-sm text-muted">Current highest bid {aed(current)}. Increment {aed(increment)}.</p>
            </div>
            <div className="banner warn mt-3">
              If the bid is accepted you must complete the purchase in the auction timeframe. Failure may forfeit the deposit. This remains a demonstration.
            </div>
            <form action={placeBid} className="mt-3">
              <input type="hidden" name="auctionId" value={auctionId} />
              <input type="hidden" name="amount" value={amount} />
              <input type="hidden" name="returnTo" value={returnTo} />
              <label className="mb-3 flex items-start gap-2 text-sm">
                <input type="checkbox" name="acceptRules" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
                <span>I have read the auction rules and understand the obligations if this simulated bid is accepted.</span>
              </label>
              <div className="btn-row">
                <button className="btn btn-line" type="button" onClick={() => setOpen(false)}>Cancel</button>
                <button className="btn btn-teal" type="submit" disabled={!accepted}>Confirm simulated bid</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function CopyText({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="text-sm text-teal"
      type="button"
      aria-label="Copy reference"
      onClick={() => {
        navigator.clipboard.writeText(value).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1200);
        }).catch(() => setDone(false));
      }}
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}

export function PrintButton() {
  return (
    <button className="btn btn-line" type="button" onClick={() => window.print()}>
      Print
    </button>
  );
}

export function MethodPicker({ auctionId, initial }: { auctionId: string; initial: string }) {
  const [method, setMethod] = useState(initial || "own_funds");
  const choices = [
    { id: "own_funds", title: "Own funds", copy: "Purchase using available funds.", points: ["No financing required", "Faster transaction process", "Subject to auction terms"] },
    { id: "bank", title: "Licensed bank financing", copy: "Finance through a licensed bank in the UAE.", points: ["Subject to bank approval", "Terms and rates vary", "Readiness may be required before bidding"] },
    { id: "islamic", title: "Licensed Islamic institution financing", copy: "Finance through a licensed Islamic institution in the UAE.", points: ["Subject to institution approval", "Sharia-compliant structure", "Readiness may be required before bidding"] },
  ];
  return (
    <div>
      <div className="grid-3">
        {choices.map((choice) => (
          <button key={choice.id} type="button" className={`choice ${method === choice.id ? "on" : ""}`} onClick={() => setMethod(choice.id)}>
            <strong>{choice.title}</strong>
            <p className="lede">{choice.copy}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {choice.points.map((point) => <li key={point}>✓ {point}</li>)}
            </ul>
          </button>
        ))}
      </div>
      <form action={savePurchaseMethod} className="mt-4 flex justify-between">
        <a className="btn btn-line" href={`/auctions/${auctionId}`}>Back</a>
        <input type="hidden" name="auctionId" value={auctionId} />
        <input type="hidden" name="method" value={method} />
        <button className="btn btn-teal" type="submit">Continue</button>
      </form>
    </div>
  );
}
