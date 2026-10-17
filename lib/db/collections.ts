export const COLLECTIONS = {
  users: { table: "Users", k1: "email", k2: "role" },
  properties: { table: "Properties", k1: "community", k2: "type" },
  auctions: { table: "Auctions", k1: "propertyId", k2: "status" },
  bids: { table: "Bids", k1: "auctionId", k2: "userId" },
  cases: { table: "SellerCases", k1: "sellerId", k2: "status" },
  participations: { table: "Participations", k1: "userId", k2: "auctionId" },
  settlements: { table: "Settlements", k1: "buyerId", k2: "stage" },
  refunds: { table: "Refunds", k1: "auctionId", k2: "status" },
  complaints: { table: "Complaints", k1: "userId", k2: "status" },
  tasks: { table: "OpsTasks", k1: "stage", k2: "status" },
  kyc: { table: "KycApplications", k1: "userId", k2: "status" },
  aml: { table: "AmlReviews", k1: "bidId", k2: "status" },
  audit: { table: "AuditEvents", k1: "auctionId", k2: "eventType" },
  registrations: { table: "Registrations", k1: "reference", k2: "status" },
  watches: { table: "Watchlist", k1: "userId", k2: "propertyId" },
  integrations: { table: "Integrations", k1: "status", k2: "name" },
  notices: { table: "Notifications", k1: "userId", k2: "read" },
  messages: { table: "Messages", k1: "userId", k2: "threadId" },
  roleGrants: { table: "RoleGrants", k1: "role", k2: "area" },
  roleSummaries: { table: "RoleSummaries", k1: "role", k2: "permitted" },
} as const;

export type Collection = keyof typeof COLLECTIONS;

export function indexKeys(collection: Collection, doc: { id: string } & Record<string, unknown>) {
  const spec = COLLECTIONS[collection];
  const first = doc[spec.k1];
  const second = doc[spec.k2];
  return {
    k1: first == null || first === "" ? null : String(first),
    k2: second == null || second === "" ? null : String(second),
  };
}

export const COLLECTION_NAMES = Object.keys(COLLECTIONS) as Collection[];
