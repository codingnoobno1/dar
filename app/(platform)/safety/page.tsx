import { PageHead } from "@/components/ui";

const parties = [
  { n: "1", title: "Licensed auction operator", copy: "Operates the auction platform and manages the end-to-end auction process.", points: ["Verifies property information", "Manages due diligence and auction rules", "Ensures a transparent bidding process", "Coordinates with the bank and financing institution"] },
  { n: "2", title: "Appointed bank or PSP", copy: "Provides secure collection and holding of auction deposits and purchase funds.", points: ["Receives and verifies bidder funds", "Holds funds in segregated accounts", "Releases funds against agreed conditions", "Provides transaction reporting"] },
  { n: "3", title: "Financing institution", copy: "Conducts buyer credit assessment and provides financing subject to its own criteria.", points: ["Reviews the buyer application and KYC", "Assesses credit and affordability", "Issues financing approval subject to conditions", "Coordinates disbursement"] },
  { n: "4", title: "DLD registration process", copy: "Handles the official transfer and registration of ownership under its own procedures.", points: ["Receives required transaction documents", "Validates information", "Registers transfer of ownership", "Issues the title deed to the buyer"] },
];

export default function SafetyPage() {
  return (
    <>
      <PageHead kicker="Safety and responsibility" title="Controlled property auction workflow" lede="A multi-party process with a clear job at each stage. This page explains the design. It is not a legal certification." />
      <div className="banner warn mb-4">Not a legal certification. Responsibilities are shared. Nothing on this screen is a government authorisation.</div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {parties.map((party) => (
          <article key={party.n} className="panel">
            <div className="kicker">0{party.n}</div>
            <h2 className="mt-2 text-lg font-semibold">{party.title}</h2>
            <p className="mt-2 text-sm text-muted">{party.copy}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {party.points.map((point) => <li key={point}>✓ {point}</li>)}
            </ul>
          </article>
        ))}
      </div>
      <div className="panel mt-4">
        <h2 className="font-semibold">Publication gates</h2>
        <p className="text-sm text-muted">Properties are only published for auction once property details, ownership documents, regulatory screening and auction terms are recorded.</p>
      </div>
      <div className="grid-3 mt-4">
        <div className="panel text-sm"><strong>No custody.</strong> dar does not take custody of buyer funds in this design. Funds would be held by the appointed bank or PSP.</div>
        <div className="panel text-sm"><strong>No self-certification.</strong> Information is checked by the responsible party. Users do not self-certify compliance.</div>
        <div className="panel text-sm"><strong>Sample statuses only.</strong> Approvals in this prototype are examples for demonstration.</div>
      </div>
    </>
  );
}
