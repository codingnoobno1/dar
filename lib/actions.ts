"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import type { Property, Role, SellerCase } from "@/lib/domain";
import { DEMO_OTP, passwordMatches } from "@/lib/password";
import { clearSession, requireSession, setSession } from "@/lib/session";

function safePath(value: FormDataEntryValue | null, fallback: string) {
  const path = String(value ?? "");
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("?")) return fallback;
  return path;
}

function fail(path: string, message: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}error=${encodeURIComponent(message)}`);
}

async function session() {
  return requireSession();
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const otp = String(formData.get("otp") ?? "").replace(/\s+/g, "");
  const remember = formData.get("remember") === "on";
  if (otp && otp !== DEMO_OTP) {
    fail("/login", "That verification code is not valid. The demo code is 248103.");
  }
  try {
    const db = await getDb();
    const user = await db.userByEmail(email);
    if (!user || !passwordMatches(password, user.passwordHash)) {
      fail("/login", "Email or password does not match a demo account.");
    }
    await setSession({ userId: user.id, email: user.email, name: user.name, role: user.role }, remember);
  } catch (error) {
    if (isNextRedirect(error)) throw error;
    const message = error instanceof Error ? error.message : "Sign in failed.";
    fail("/login", message);
  }
  redirect("/dashboard");
}

export async function signInUaePass() {
  const db = await getDb();
  const user = await db.userByEmail("alex.chen@demo.com");
  if (!user) fail("/login", "The UAE Pass demo profile is not seeded yet.");
  await setSession({ userId: user.id, email: user.email, name: user.name, role: user.role }, false);
  redirect("/dashboard");
}

export async function signOut() {
  await clearSession();
  redirect("/");
}

const demoEmails: Record<Role, string> = {
  buyer: "alex.chen@demo.com",
  seller: "seller@demo.com",
  operator: "operator@demo.com",
};

export async function switchRole(formData: FormData) {
  await session();
  const role = String(formData.get("role") ?? "") as Role;
  if (!demoEmails[role]) fail("/dashboard", "Unknown demo role.");
  const db = await getDb();
  const user = await db.userByEmail(demoEmails[role]);
  if (!user) fail("/dashboard", "That demo account is missing. Reseed the database.");
  await setSession({ userId: user.id, email: user.email, name: user.name, role: user.role }, true);
  redirect(role === "seller" ? "/seller/cases" : role === "operator" ? "/ops" : "/dashboard");
}

export async function placeBid(formData: FormData) {
  const current = await session();
  const auctionId = String(formData.get("auctionId") ?? "");
  const returnTo = safePath(formData.get("returnTo"), `/auctions/${auctionId}`);
  const amount = Number(String(formData.get("amount") ?? "").replace(/,/g, ""));
  const db = await getDb();
  const result = await db.placeBid({
    auctionId,
    userId: current.userId,
    amount,
    acceptRules: formData.get("acceptRules") === "on",
  });
  if (!result.ok) fail(returnTo, result.error);
  redirect(`${returnTo}?placed=${result.bid.amount}`);
}

export async function toggleWatch(formData: FormData) {
  const current = await session();
  const propertyId = String(formData.get("propertyId") ?? "");
  const returnTo = safePath(formData.get("returnTo"), "/watchlist");
  const db = await getDb();
  await db.toggleWatch(current.userId, propertyId);
  redirect(returnTo);
}

export async function acceptTerms(formData: FormData) {
  const current = await session();
  if (current.role !== "buyer") fail("/marketplace", "Switch to the buyer demo role to accept auction terms.");
  const auctionId = String(formData.get("auctionId") ?? "");
  const db = await getDb();
  const existing = await db.participation(current.userId, auctionId);
  const auction = await db.auction(auctionId);
  if (!auction) fail("/marketplace", "Auction not found.");
  await db.saveParticipation({
    id: `${current.userId}:${auctionId}`,
    userId: current.userId,
    auctionId,
    alias: existing?.alias || "B500",
    kyc: existing?.kyc || "completed",
    kycApprovedOn: existing?.kycApprovedOn || "12 Mar 2025",
    depositStatus: existing?.depositStatus || "pending",
    depositAmount: existing?.depositAmount || auction.depositAmount,
    depositHolder: existing?.depositHolder || "Demo Bank (Appointed Provider)",
    depositReference: existing?.depositReference || "",
    depositConfirmedAt: existing?.depositConfirmedAt || "",
    depositNotes: existing?.depositNotes || "Deposit not yet received",
    terms: "accepted",
    termsAcceptedAt: new Date().toISOString(),
    purchaseMethod: existing?.purchaseMethod || "",
  });
  redirect(`/auctions/${auctionId}/eligibility?saved=terms`);
}

export async function payDeposit(formData: FormData) {
  const current = await session();
  if (current.role !== "buyer") fail("/marketplace", "Switch to the buyer demo role to lodge a deposit.");
  const auctionId = String(formData.get("auctionId") ?? "");
  const db = await getDb();
  const auction = await db.auction(auctionId);
  if (!auction) fail("/marketplace", "Auction not found.");
  const existing = await db.participation(current.userId, auctionId);
  const reference = `DB-PA-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 899999)}`;
  await db.saveParticipation({
    id: `${current.userId}:${auctionId}`,
    userId: current.userId,
    auctionId,
    alias: existing?.alias || "B500",
    kyc: existing?.kyc || "completed",
    kycApprovedOn: existing?.kycApprovedOn || "12 Mar 2025",
    depositStatus: "held",
    depositAmount: auction.depositAmount,
    depositHolder: "Demo Bank (Appointed Provider)",
    depositReference: reference,
    depositConfirmedAt: new Date().toISOString(),
    depositNotes: "Held securely in a segregated client account until auction completion. Simulated provider confirmation.",
    terms: existing?.terms || "pending",
    termsAcceptedAt: existing?.termsAcceptedAt || "",
    purchaseMethod: existing?.purchaseMethod || "",
  });
  redirect(`/auctions/${auctionId}/deposit?saved=deposit`);
}

export async function savePurchaseMethod(formData: FormData) {
  const current = await session();
  if (current.role !== "buyer") fail("/marketplace", "Switch to the buyer demo role to choose a purchase method.");
  const auctionId = String(formData.get("auctionId") ?? "");
  const method = String(formData.get("method") ?? "own_funds");
  const purchaseMethod = method === "bank" || method === "islamic" || method === "own_funds" ? method : "own_funds";
  const db = await getDb();
  const existing = await db.participation(current.userId, auctionId);
  const auction = await db.auction(auctionId);
  if (!auction) fail("/marketplace", "Auction not found.");
  await db.saveParticipation({
    id: `${current.userId}:${auctionId}`,
    userId: current.userId,
    auctionId,
    alias: existing?.alias || "B500",
    kyc: existing?.kyc || "pending",
    kycApprovedOn: existing?.kycApprovedOn || "",
    depositStatus: existing?.depositStatus || "pending",
    depositAmount: existing?.depositAmount || auction.depositAmount,
    depositHolder: existing?.depositHolder || "",
    depositReference: existing?.depositReference || "",
    depositConfirmedAt: existing?.depositConfirmedAt || "",
    depositNotes: existing?.depositNotes || "",
    terms: existing?.terms || "pending",
    termsAcceptedAt: existing?.termsAcceptedAt || "",
    purchaseMethod,
  });
  redirect(`/auctions/${auctionId}?saved=method`);
}

export async function createCase(formData: FormData) {
  const current = await session();
  if (current.role !== "seller") fail("/seller/cases", "Switch to the seller demo role to create a case.");
  const title = String(formData.get("address") ?? "").trim();
  const type = String(formData.get("type") ?? "Apartment");
  const area = Number(formData.get("area") ?? 0);
  const beds = Number(formData.get("beds") ?? 0);
  const titleRef = String(formData.get("titleRef") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const ownerType = String(formData.get("ownerType") ?? "Individual");
  const ownerName = String(formData.get("ownerName") ?? "").trim();
  const relationship = String(formData.get("relationship") ?? "Owner");
  const phone = String(formData.get("phone") ?? "").trim();
  if (!title || !type || !area) fail("/seller/cases/new", "Address, property type and area are required.");
  const db = await getDb();
  const stamp = Date.now().toString(36);
  const propertyId = `prop-${stamp}`;
  const caseId = `SC-${stamp.toUpperCase()}`;
  const property: Property = {
    id: propertyId,
    title: title.split(",")[0] || title,
    unitLabel: type,
    type,
    community: "Dubai",
    area: title,
    city: "Dubai",
    address: title,
    beds,
    baths: 0,
    sqft: area,
    floor: "",
    unit: "",
    view: "",
    guidePrice: 0,
    description: notes || "Seller draft created in the demonstration environment.",
    features: [],
    images: ["https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=70"],
    featured: false,
    marketplace: false,
    reference: titleRef || caseId,
    yearBuilt: 0,
    furnishing: "",
    parking: "",
    lease: null,
    files: [],
    evidence: [],
    compliance: {
      publicationBlocked: true,
      summary: "Draft case. Submission does not create a published auction.",
      rationale: "",
      hold: false,
    },
  };
  const item: SellerCase = {
    id: caseId,
    sellerId: current.userId,
    reference: caseId,
    propertyId,
    title: property.title,
    type,
    location: "Dubai",
    community: "Dubai",
    beds,
    sqft: area,
    status: "draft",
    updatedAt: new Date().toISOString(),
    ownerName,
    ownerType,
    relationship,
    phone,
    createdOn: new Date().toISOString(),
    holdReason: "",
    required: [],
    completedItems: [],
    stage: "details",
    address: title,
    titleRef,
    notes,
  };
  await db.saveProperty(property);
  await db.saveCase(item);
  redirect(`/seller/cases/${caseId}?saved=case`);
}

export async function respondToCaseNeed(formData: FormData) {
  const current = await session();
  const caseId = String(formData.get("caseId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const back = `/seller/cases/${caseId}`;
  if (current.role !== "seller") fail(back, "Switch to the seller demo role to respond.");
  if (!note) fail(`${back}?respond=${encodeURIComponent(title)}`, "Add a short note before sending the response.");
  if (note.length > 500) fail(`${back}?respond=${encodeURIComponent(title)}`, "Keep the response to 500 characters.");
  const db = await getDb();
  const item = await db.sellerCase(caseId);
  if (!item) fail("/seller/cases", "That case was not found.");
  if (item.sellerId !== current.userId) fail(back, "Only the seller on this case can respond.");
  const need = item.required.find((entry) => entry.title === title);
  if (!need || need.status === "completed") fail(back, "That request is not open on this case.");
  need.response = note;
  if (need.status === "missing") need.status = "pending";
  item.updatedAt = new Date().toISOString();
  await db.saveCase(item);
  redirect(`${back}?saved=response&need=${encodeURIComponent(title)}`);
}

export async function saveComplaint(formData: FormData) {
  const current = await session();
  const details = String(formData.get("details") ?? "").trim();
  const category = String(formData.get("category") ?? "Bidding Issue");
  const auctionLabel = String(formData.get("auctionLabel") ?? "");
  if (!details) fail("/support", "Describe the complaint before saving a draft.");
  const db = await getDb();
  const id = `SUP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  await db.saveComplaint({
    id,
    userId: current.userId,
    reference: id,
    auctionLabel: auctionLabel || "Not linked",
    propertyTitle: auctionLabel || "General",
    location: "Dubai",
    category,
    summary: details.slice(0, 140),
    status: "Draft",
    raisedAt: new Date().toISOString(),
    lastBid: 0,
    events: [],
  });
  redirect(`/support?saved=${id}`);
}

export async function confirmAward(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to confirm an award.");
  const auctionId = String(formData.get("auctionId") ?? "");
  const db = await getDb();
  const auction = await db.auction(auctionId);
  if (!auction) fail("/auctions", "Auction not found.");
  auction.awardStatus = "Provisional award confirmed";
  await db.saveAuction(auction);
  redirect(`/auctions/${auctionId}/result?saved=award`);
}

export async function recordCompliance(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to record a review.");
  const propertyId = String(formData.get("propertyId") ?? "");
  const rationale = String(formData.get("rationale") ?? "");
  const db = await getDb();
  const property = await db.property(propertyId);
  if (!property) fail("/properties", "Property not found.");
  property.compliance = {
    publicationBlocked: property.compliance?.publicationBlocked ?? false,
    summary: property.compliance?.summary ?? "Review recorded.",
    rationale,
    hold: false,
  };
  await db.saveProperty(property);
  redirect(`/compliance/${propertyId}?saved=review`);
}

export async function holdCompliance(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to hold a case.");
  const propertyId = String(formData.get("propertyId") ?? "");
  const db = await getDb();
  const property = await db.property(propertyId);
  if (!property) fail("/properties", "Property not found.");
  property.compliance = {
    publicationBlocked: true,
    summary: "Publication blocked while the case is on hold.",
    rationale: property.compliance?.rationale ?? "",
    hold: true,
  };
  await db.saveProperty(property);
  redirect(`/compliance/${propertyId}?saved=hold`);
}

export async function validatePermit(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to validate a permit.");
  const auctionId = String(formData.get("auctionId") ?? "");
  const db = await getDb();
  const auction = await db.auction(auctionId);
  if (!auction) fail("/auctions", "Auction not found.");
  const property = await db.property(auction.propertyId);
  auction.readiness = { ...auction.readiness, permit: true };
  await db.saveAuction(auction);
  if (property) {
    property.evidence = property.evidence.map((item) =>
      /permit/i.test(item.name) ? { ...item, status: "reviewed", note: "Validated in the demo by the operator." } : item,
    );
    if (property.compliance) {
      property.compliance = { ...property.compliance, publicationBlocked: false, summary: "Permit validated in the demonstration." };
    }
    await db.saveProperty(property);
  }
  redirect(`/auctions/${auctionId}/publish?saved=permit`);
}

export async function publishAuction(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to publish.");
  const auctionId = String(formData.get("auctionId") ?? "");
  const db = await getDb();
  const auction = await db.auction(auctionId);
  if (!auction) fail("/auctions", "Auction not found.");
  const ready = Object.values(auction.readiness).every(Boolean);
  if (!ready) fail(`/auctions/${auctionId}/publish`, "Complete every readiness item before publishing.");
  auction.status = "upcoming";
  auction.operatorTermsApproved = true;
  await db.saveAuction(auction);
  redirect(`/auctions/${auctionId}?saved=published`);
}

export async function saveAuctionConfig(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to save auction configuration.");
  const auctionId = String(formData.get("auctionId") ?? "");
  const db = await getDb();
  const auction = await db.auction(auctionId);
  if (!auction) fail("/auctions", "Auction not found.");
  const starting = Number(formData.get("startingPrice"));
  const increment = Number(formData.get("bidIncrement"));
  const reserveMode = String(formData.get("reserveMode")) === "none" ? "none" : "restricted";
  if (starting > 0) auction.startingPrice = starting;
  if (auction.bidCount === 0 && starting > 0) auction.currentBid = starting;
  if (increment > 0) auction.bidIncrement = increment;
  auction.reserveMode = reserveMode;
  const terms = String(formData.get("termsBody") ?? "");
  if (terms) auction.termsBody = terms;
  auction.readiness = { ...auction.readiness, pricing: true, terms: Boolean(terms || auction.termsBody), schedule: true };
  await db.saveAuction(auction);
  redirect(`/auctions/${auctionId}/publish?saved=config`);
}

export async function saveOperatorTerms(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to submit terms.");
  const auctionId = String(formData.get("auctionId") ?? "");
  const db = await getDb();
  const auction = await db.auction(auctionId);
  if (!auction) fail("/auctions", "Auction not found.");
  if (formData.get("consent") !== "on") fail(`/auctions/${auctionId}/terms`, "Confirm the terms before submitting them.");
  auction.operatorTermsApproved = true;
  auction.bidIncrement = Number(formData.get("increment") || auction.bidIncrement);
  auction.termsVersion = String(formData.get("termsVersion") || auction.termsVersion);
  auction.readiness = { ...auction.readiness, terms: true };
  await db.saveAuction(auction);
  redirect(`/auctions/${auctionId}/terms?saved=terms`);
}

export async function amlAction(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to update AML.");
  const id = String(formData.get("id") ?? "");
  const intent = String(formData.get("intent") ?? "note");
  const note = String(formData.get("note") ?? "").trim();
  const db = await getDb();
  const review = await db.aml(id);
  if (!review) fail("/ops", "AML review not found.");
  if (intent === "escalate") review.status = "Escalated";
  if (intent === "hold") review.status = "On Hold";
  if (note) review.notes = review.notes ? `${review.notes}\n${note}` : note;
  review.rationale = note || review.rationale;
  await db.saveAml(review);
  redirect(`/aml/${id}?saved=${intent}`);
}

export async function saveKyc(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to update KYC.");
  const id = String(formData.get("id") ?? "");
  const db = await getDb();
  const file = await db.kyc(id);
  if (!file) fail("/ops", "KYC file not found.");
  file.status = String(formData.get("status") || file.status);
  file.reviewNote = String(formData.get("reviewNote") || file.reviewNote);
  await db.saveKyc(file);
  redirect(`/kyc/${id}?saved=kyc`);
}

export async function recordRefund(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to update a refund.");
  const id = String(formData.get("id") ?? "");
  const db = await getDb();
  const refund = await db.refund(id);
  if (!refund) fail("/refunds", "Refund not found.");
  const currentIndex = refund.timeline.findIndex((step) => step.state === "current");
  if (currentIndex >= 0) {
    refund.timeline[currentIndex].state = "done";
    refund.timeline[currentIndex].at = new Date().toISOString();
    const next = refund.timeline[currentIndex + 1];
    if (next) next.state = "current";
    else refund.status = "completed";
  } else {
    refund.status = "completed";
  }
  await db.saveRefund(refund);
  redirect(`/refunds/${id}?saved=refund`);
}

export async function toggleIntegration(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/settings/access", "Switch to the operator demo role to configure an integration.");
  const id = String(formData.get("id") ?? "");
  const db = await getDb();
  const item = (await db.integrations()).find((entry) => entry.id === id);
  if (!item) fail("/settings/access", "Integration not found.");
  item.status = item.status === "connected" ? "not_connected" : "connected";
  await db.saveIntegration(item);
  redirect("/settings/access?saved=integration");
}

export async function advanceRegistration(formData: FormData) {
  const current = await session();
  if (current.role !== "operator") fail("/ops", "Switch to the operator demo role to advance registration.");
  const id = String(formData.get("id") ?? "");
  const db = await getDb();
  const file = await db.registration(id);
  if (!file) fail("/ops", "Registration not found.");
  const index = file.steps.findIndex((step) => step.status === "In Progress");
  if (index >= 0) {
    file.steps[index].status = "Completed";
    file.steps[index].date = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const next = file.steps[index + 1];
    if (next) {
      next.status = "In Progress";
      file.currentStage = next.stage;
      file.currentDetail = next.comments;
    } else {
      file.status = "completed";
      file.currentStage = "New Title Deed";
      file.currentDetail = "Sample registration complete. This is not a government filing.";
    }
  }
  await db.saveRegistration(file);
  redirect(`/registration/${id}?saved=registration`);
}

export async function saveProfile(formData: FormData) {
  const current = await session();
  const db = await getDb();
  const user = await db.userById(current.userId);
  if (!user) fail("/settings", "Account not found.");
  user.phone = String(formData.get("phone") ?? user.phone);
  user.organisation = String(formData.get("organisation") ?? user.organisation);
  await db.saveUser(user);
  await setSession({ userId: user.id, email: user.email, name: user.name, role: user.role }, true);
  redirect("/settings?saved=profile");
}

function isNextRedirect(error: unknown) {
  return typeof error === "object" && error !== null && "digest" in error && String((error as { digest: unknown }).digest).startsWith("NEXT_REDIRECT");
}
