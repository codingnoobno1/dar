export type Role = "buyer" | "seller" | "operator";

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  passwordHash: string;
  phone: string;
  organisation: string;
};

export type EvidenceStatus = "reviewed" | "pending" | "missing" | "not_required" | "provided";

export type EvidenceItem = {
  name: string;
  detail: string;
  source: string;
  status: EvidenceStatus;
  note: string;
  issuer?: string;
  reference?: string;
  issued?: string;
  expires?: string;
};

export type DocFile = {
  name: string;
  kind: string;
  size: string;
  status: string;
};

export type Property = {
  id: string;
  title: string;
  unitLabel: string;
  type: string;
  community: string;
  area: string;
  city: string;
  address: string;
  beds: number;
  baths: number;
  sqft: number;
  floor: string;
  unit: string;
  view: string;
  guidePrice: number;
  description: string;
  features: string[];
  images: string[];
  featured: boolean;
  marketplace: boolean;
  reference: string;
  yearBuilt: number;
  furnishing: string;
  parking: string;
  lease: {
    status: string;
    start: string;
    end: string;
    rent: number;
    frequency: string;
    deposit: number;
    notes: string;
  } | null;
  files: DocFile[];
  evidence: EvidenceItem[];
  compliance: {
    publicationBlocked: boolean;
    summary: string;
    rationale: string;
    hold: boolean;
  } | null;
};

export type AuctionStatus = "live" | "upcoming" | "completed" | "draft";

export type Auction = {
  id: string;
  propertyId: string;
  reference: string;
  status: AuctionStatus;
  auctionType: string;
  lot: string;
  startAt: string;
  endAt: string;
  demoDurationMs: number;
  demoStartInMs: number;
  startingPrice: number;
  currentBid: number;
  bidIncrement: number;
  bidCount: number;
  reserveMode: "none" | "restricted";
  reservePrice: number | null;
  extensionWindowMinutes: number;
  extensionMinutes: number;
  buyerPremiumPct: number;
  platformFee: number;
  depositAmount: number;
  termsVersion: string;
  termsBody: string;
  operatorTermsApproved: boolean;
  defaultTreatment: string;
  publishedBy: string;
  bidderCount: number;
  readiness: {
    property: boolean;
    pricing: boolean;
    schedule: boolean;
    permit: boolean;
    terms: boolean;
  };
  awardStatus: string;
};

export type Bid = {
  id: string;
  auctionId: string;
  userId: string;
  alias: string;
  amount: number;
  createdAt: string;
  seq: number;
};

export type Participation = {
  id: string;
  userId: string;
  auctionId: string;
  alias: string;
  kyc: "completed" | "pending";
  kycApprovedOn: string;
  depositStatus: "pending" | "held" | "refunded";
  depositAmount: number;
  depositHolder: string;
  depositReference: string;
  depositConfirmedAt: string;
  depositNotes: string;
  terms: "pending" | "accepted";
  termsAcceptedAt: string;
  purchaseMethod: "" | "own_funds" | "bank" | "islamic";
};

export type CaseNeed = {
  title: string;
  detail: string;
  status: "missing" | "pending" | "completed";
  response?: string;
};

export type SellerCase = {
  id: string;
  sellerId: string;
  reference: string;
  propertyId: string;
  title: string;
  type: string;
  location: string;
  community: string;
  beds: number;
  sqft: number;
  status: "draft" | "in_review" | "published" | "document_hold" | "archived";
  updatedAt: string;
  ownerName: string;
  ownerType: string;
  relationship: string;
  phone: string;
  createdOn: string;
  holdReason: string;
  required: CaseNeed[];
  completedItems: { title: string; detail: string; date: string }[];
  stage: "details" | "documents" | "review" | "publish" | "live";
  address: string;
  titleRef: string;
  notes: string;
};

export type SettlementStep = {
  n: number;
  title: string;
  detail: string;
  date: string;
  state: "done" | "current" | "todo";
};

export type OwnershipFile = {
  type: string;
  description: string;
  file: string;
  size: string;
  uploadedAt: string;
  access: string;
  status: string;
};

export type Settlement = {
  id: string;
  reference: string;
  propertyId: string;
  auctionId: string;
  buyerId: string;
  title: string;
  location: string;
  type: string;
  stage: string;
  nextStep: string;
  salePrice: number;
  finalBid: number;
  providerHeld: number;
  serviceFee: string;
  dldFee: string;
  totalLabel: string;
  paymentStatus: string;
  steps: SettlementStep[];
  financing: {
    institution: string;
    product: string;
    structureProvided: boolean;
    approvalSupplied: boolean;
    shariaVerified: boolean;
    files: { name: string; description: string; date: string }[];
  } | null;
  ownershipFiles: OwnershipFile[];
};

export type Refund = {
  id: string;
  reference: string;
  auctionId: string;
  auctionReference: string;
  propertyTitle: string;
  location: string;
  bidderType: string;
  amount: number;
  method: string;
  status: "processing" | "completed" | "pending";
  instructionAt: string;
  timeline: { title: string; detail: string; at: string; state: "done" | "current" | "todo" }[];
  note: string;
};

export type Complaint = {
  id: string;
  userId: string;
  reference: string;
  auctionLabel: string;
  propertyTitle: string;
  location: string;
  category: string;
  summary: string;
  status: string;
  raisedAt: string;
  lastBid: number;
  events: { time: string; label: string; amount: number }[];
};

export type OpsTask = {
  id: string;
  title: string;
  detail: string;
  propertyTitle: string;
  reference: string;
  counterparty: string;
  stage: "Compliance" | "Publication" | "Settlement";
  priority: "High" | "Medium" | "Low";
  status: string;
  due: string;
  dueHint: string;
  href: string;
};

export type KycCheck = {
  name: string;
  detail: string;
  status: "completed" | "in_review" | "pending";
};

export type KycFile = {
  id: string;
  userId: string;
  reference: string;
  submittedAt: string;
  status: string;
  applicantType: string;
  clientRef: string;
  nationality: string;
  residency: string;
  fullNameMasked: string;
  dobMasked: string;
  idType: string;
  idMasked: string;
  expiryMasked: string;
  placeOfIssue: string;
  gender: string;
  checks: KycCheck[];
  documents: { name: string; meta: string }[];
  progress: string;
  residencyNote: string;
  fundsNote: string;
  ownershipNote: string;
  screeningNote: string;
  reviewNote: string;
};

export type AmlReview = {
  id: string;
  bidId: string;
  propertyTitle: string;
  auctionReference: string;
  auctionDate: string;
  status: string;
  risk: string;
  sanctions: string;
  confidence: string;
  matchSource: string;
  reviewedOn: string;
  sourceOfFunds: string;
  docsReceived: string;
  pep: string;
  adverseMedia: string;
  country: string;
  customerType: string;
  rationale: string;
  notes: string;
};

export type AuditEvent = {
  id: string;
  auctionId: string;
  seq: number;
  at: string;
  eventType: string;
  details: string;
};

export type Registration = {
  id: string;
  reference: string;
  propertyTitle: string;
  location: string;
  auctionReference: string;
  salePrice: number;
  saleDate: string;
  buyerLabel: string;
  currentStage: string;
  currentDetail: string;
  status: string;
  steps: { n: number; stage: string; status: string; date: string; comments: string; action: string }[];
  documents: { name: string; date: string; state: string }[];
  notes: string;
  updatedAt: string;
  image: string;
};

export type Watch = {
  id: string;
  userId: string;
  propertyId: string;
};

export type Integration = {
  id: string;
  name: string;
  detail: string;
  status: "not_connected" | "connected";
  simulated: true;
};

export type Notice = {
  id: string;
  userId: string;
  title: string;
  body: string;
  at: string;
  href: string;
  read: string;
};

export type Message = {
  id: string;
  userId: string;
  threadId: string;
  from: string;
  subject: string;
  body: string;
  at: string;
};

export type RoleGrant = {
  id: string;
  area: string;
  role: string;
  allowed: boolean;
};

export type RoleSummary = {
  id: string;
  role: string;
  permitted: string;
  restricted: string;
};

export type SeedBundle = {
  users: User[];
  properties: Property[];
  auctions: Auction[];
  bids: Bid[];
  cases: SellerCase[];
  participations: Participation[];
  settlements: Settlement[];
  refunds: Refund[];
  complaints: Complaint[];
  tasks: OpsTask[];
  kyc: KycFile[];
  aml: AmlReview[];
  audit: AuditEvent[];
  registrations: Registration[];
  watches: Watch[];
  integrations: Integration[];
  notices: Notice[];
  messages: Message[];
  roleGrants: RoleGrant[];
  roleSummaries: RoleSummary[];
};
