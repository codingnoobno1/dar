"use client";

import { useState } from "react";
import { createCase } from "@/lib/actions";
import { Flash } from "@/components/ui";

const PHOTO = "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=70";

const STEPS = [
  ["1", "Property details", "Basic information"],
  ["2", "Ownership", "Representative details"],
  ["3", "Documents", "Supporting information"],
  ["4", "Review", "Check and submit"],
];

export function CaseDraftForm({ error }: { error?: string }) {
  const [address, setAddress] = useState("Marina Vista Tower 1, Unit 2503, Dubai Marina, Dubai, UAE");
  const [titleRef, setTitleRef] = useState("");
  const [type, setType] = useState("Apartment");
  const [area, setArea] = useState("1236");
  const [beds, setBeds] = useState("2");
  const [notes, setNotes] = useState("");
  const [dial, setDial] = useState("+971");
  const [local, setLocal] = useState("50 123 4567");

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Create case / Property details</p>
          <h1 className="h1 mt-1">Create Property Case</h1>
          <p className="lede">Submit the property details to create a seller application for auction.</p>
        </div>
        <div className="text-right">
          <span className="pill pill-draft">Draft</span>
          <p className="mt-1 text-xs text-muted">The case is saved as a draft. You can complete and submit later.</p>
        </div>
      </div>
      <div className="steps my-4">
        {STEPS.map(([n, title, detail], index) => (
          <div key={n} className={`step ${index === 0 ? "current" : ""}`}>
            <span className="dot">{n}</span>
            <span><strong className="block">{title}</strong><span className="text-xs">{detail}</span></span>
          </div>
        ))}
      </div>
      <Flash error={error} />
      <form action={createCase} className="grid-2">
        <div className="grid gap-4">
          <section className="panel grid-form">
            <h2 className="span-2 font-semibold">Property information</h2>
            <p className="span-2 -mt-2 text-sm text-muted">Provide the key details of the property for the seller application.</p>
            <label className="field span-2">Address
              <input name="address" required value={address} onChange={(event) => setAddress(event.target.value)} />
            </label>
            <label className="field">Title reference number
              <input name="titleRef" value={titleRef} placeholder="TRN-XXXX-XXXX-XXXX" onChange={(event) => setTitleRef(event.target.value)} />
            </label>
            <label className="field">Property type
              <select name="type" value={type} onChange={(event) => setType(event.target.value)}>
                <option>Apartment</option>
                <option>Villa</option>
                <option>Penthouse</option>
              </select>
            </label>
            <label className="field">Area (sq ft)
              <input name="area" type="number" min="1" required value={area} onChange={(event) => setArea(event.target.value)} />
            </label>
            <label className="field">Number of bedrooms
              <select name="beds" value={beds} onChange={(event) => setBeds(event.target.value)}>
                {["1", "2", "3", "4", "5", "6"].map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label className="field span-2">Additional details (optional)
              <textarea name="notes" rows={3} maxLength={500} value={notes} placeholder="View, special features, current status" onChange={(event) => setNotes(event.target.value)} />
              <span className="text-right text-xs text-muted">{notes.length}/500</span>
            </label>
          </section>
          <section className="panel grid-form">
            <h2 className="span-2 font-semibold">Ownership representative</h2>
            <p className="span-2 -mt-2 text-sm text-muted">Identify the authorised representative for this property application.</p>
            <label className="field">Representative type
              <select name="ownerType" defaultValue="Individual">
                <option>Individual</option>
                <option>Company</option>
              </select>
            </label>
            <label className="field">Full name
              <input name="ownerName" placeholder="Enter representative name" />
            </label>
            <label className="field">Relationship to owner
              <select name="relationship" defaultValue="Owner">
                <option>Owner</option>
                <option>Agent</option>
                <option>Attorney</option>
              </select>
            </label>
            <label className="field">Contact number
              <span className="flex gap-2">
                <select className="w-24" value={dial} onChange={(event) => setDial(event.target.value)} aria-label="Country code">
                  <option>+971</option>
                  <option>+966</option>
                  <option>+965</option>
                </select>
                <input className="flex-1" value={local} onChange={(event) => setLocal(event.target.value)} aria-label="Phone number" />
              </span>
            </label>
            <input type="hidden" name="phone" value={`${dial} ${local}`.trim()} />
          </section>
          <div className="btn-row justify-end">
            <a className="btn btn-line" href="/seller/cases">Cancel</a>
            <button className="btn btn-teal" type="submit">Save case</button>
          </div>
        </div>
        <aside className="panel h-fit">
          <h2 className="mb-3 font-semibold">Property preview</h2>
          <img src={PHOTO} alt="" className="h-44 w-full rounded-xl object-cover" />
          <div className="kv mt-4">
            <span>Address</span><strong>{address || "Address will appear here"}</strong>
            <span>Property type</span><strong>{type}</strong>
            <span>Area (sq ft)</span><strong>{area || "—"}</strong>
            <span>Bedrooms</span><strong>{beds}</strong>
            <span>Title reference</span><strong>{titleRef || "TRN-XXXX-XXXX-XXXX"}</strong>
          </div>
        </aside>
      </form>
    </>
  );
}
