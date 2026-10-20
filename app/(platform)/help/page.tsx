import { PageHead } from "@/components/ui";

export default function HelpPage() {
  return (
    <>
      <PageHead title="Help and support" lede="dar is a demonstration of a controlled Dubai property auction workflow." />
      <div className="grid-3">
        <a className="panel" href="/support"><h2 className="font-semibold">Raise a complaint</h2><p className="text-sm text-muted">Bidding, deposit and settlement issues.</p></a>
        <a className="panel" href="/safety"><h2 className="font-semibold">Safety and responsibility</h2><p className="text-sm text-muted">Who does what across operator, bank, financier and registration.</p></a>
        <a className="panel" href="/map"><h2 className="font-semibold">Screen index</h2><p className="text-sm text-muted">Every mockup screen and the route that implements it.</p></a>
      </div>
      <section className="panel mt-4 text-sm">
        <p>Demo password: demo1234. Optional verification code: 248103.</p>
        <p className="mt-2">Buyer alex.chen@demo.com · Seller seller@demo.com · Operator operator@demo.com</p>
      </section>
    </>
  );
}
