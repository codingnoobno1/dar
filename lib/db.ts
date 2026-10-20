import { COLLECTION_NAMES } from "@/lib/db/collections";
import { createMongoStore } from "@/lib/db/mongo";
import { createMssqlStore } from "@/lib/db/mssql";
import { buildSeed } from "@/lib/db/seed";
import type { DocStore } from "@/lib/db/store";
import type {
  AmlReview,
  Auction,
  AuditEvent,
  Bid,
  Complaint,
  Integration,
  KycFile,
  Message,
  Notice,
  OpsTask,
  Participation,
  Property,
  Refund,
  Registration,
  RoleGrant,
  RoleSummary,
  SellerCase,
  Settlement,
  User,
  Watch,
} from "@/lib/domain";

export type DbProvider = "mssql" | "mongodb";

const globalDb = globalThis as unknown as { __darDb?: Promise<DarDb> };

function providerFromEnv(): DbProvider {
  const provider = process.env.DB_PROVIDER?.trim();
  if (provider === "mssql" || provider === "mongodb") return provider;
  throw new Error('DB_PROVIDER must be "mssql" or "mongodb". Only one database is used for a process.');
}

async function repairDemoClocks(store: DocStore) {
  const now = Date.now();
  const auctions = await store.list<Auction>("auctions");
  for (const auction of auctions) {
    if (auction.status === "live" && new Date(auction.endAt).getTime() < now + 60_000) {
      auction.endAt = new Date(now + (auction.demoDurationMs || 2 * 60 * 60 * 1000)).toISOString();
      if (new Date(auction.startAt).getTime() > now) {
        auction.startAt = new Date(now - 30 * 60 * 1000).toISOString();
      }
      await store.upsert("auctions", auction);
    }
    if (auction.status === "upcoming" && auction.demoStartInMs > 0 && new Date(auction.startAt).getTime() < now) {
      const startIn = auction.demoStartInMs;
      const duration = auction.demoDurationMs || 2 * 60 * 60 * 1000;
      auction.startAt = new Date(now + startIn).toISOString();
      auction.endAt = new Date(now + startIn + duration).toISOString();
      await store.upsert("auctions", auction);
    }
  }
}

async function writeSeed(store: DocStore) {
  const seed = buildSeed();
  const entries = Object.entries(seed) as [keyof typeof seed, { id: string }[]][];
  for (const [collection, rows] of entries) {
    for (const row of rows) {
      await store.upsert(collection, row);
    }
  }
  await repairDemoClocks(store);
}

function buildApi(store: DocStore): DarDb {
  return {
    provider: store.provider,
    async ping() {
      const users = await store.count("users");
      return { ok: true as const, provider: store.provider, users };
    },
    async counts() {
      const pairs = await Promise.all(COLLECTION_NAMES.map(async (name) => [name, await store.count(name)] as const));
      return Object.fromEntries(pairs);
    },
    async reset() {
      for (const name of COLLECTION_NAMES) await store.clear(name);
      await writeSeed(store);
    },
    async close() {
      await store.close();
    },
    userByEmail(email) {
      return store.by<User>("users", "k1", email.trim().toLowerCase()).then((rows) => rows[0] ?? null);
    },
    userById(id) {
      return store.get<User>("users", id);
    },
    saveUser(user) {
      return store.upsert("users", user);
    },
    properties() {
      return store.list<Property>("properties");
    },
    property(id) {
      return store.get<Property>("properties", id);
    },
    saveProperty(property) {
      return store.upsert("properties", property);
    },
    auctions() {
      return store.list<Auction>("auctions");
    },
    auction(id) {
      return store.get<Auction>("auctions", id);
    },
    async auctionForProperty(propertyId) {
      const rows = await store.by<Auction>("auctions", "k1", propertyId);
      return rows[0] ?? null;
    },
    saveAuction(auction) {
      return store.upsert("auctions", auction);
    },
    async bidsForAuction(auctionId) {
      const rows = await store.by<Bid>("bids", "k1", auctionId);
      return rows.sort((a, b) => a.seq - b.seq);
    },
    async bidsForUser(userId) {
      const rows = await store.by<Bid>("bids", "k2", userId);
      return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    participation(userId, auctionId) {
      return store.get<Participation>("participations", `${userId}:${auctionId}`);
    },
    participationsForUser(userId) {
      return store.by<Participation>("participations", "k1", userId);
    },
    saveParticipation(participation) {
      participation.id = `${participation.userId}:${participation.auctionId}`;
      return store.upsert("participations", participation);
    },
    async placeBid(input) {
      const user = await store.get<User>("users", input.userId);
      if (!user || user.role !== "buyer") return { ok: false as const, error: "Only a buyer can place a bid." };
      const auction = await store.get<Auction>("auctions", input.auctionId);
      if (!auction || auction.status !== "live") return { ok: false as const, error: "This auction is not accepting bids." };
      if (Date.now() > new Date(auction.endAt).getTime()) return { ok: false as const, error: "This auction has ended." };
      const gate = await store.get<Participation>("participations", `${input.userId}:${input.auctionId}`);
      if (!gate || gate.kyc !== "completed" || gate.depositStatus !== "held" || gate.terms !== "accepted") {
        return { ok: false as const, error: "Complete identity, deposit and auction terms before bidding." };
      }
      if (!input.acceptRules) return { ok: false as const, error: "Accept the auction rules before the bid is recorded." };
      const minimum = auction.currentBid + auction.bidIncrement;
      if (input.amount < minimum) return { ok: false as const, error: `The minimum bid is AED ${minimum.toLocaleString("en-AE")}.` };
      if ((input.amount - auction.currentBid) % auction.bidIncrement !== 0) {
        return { ok: false as const, error: "Bid must move in the published increment." };
      }
      const remaining = new Date(auction.endAt).getTime() - Date.now();
      let extended = false;
      if (remaining <= auction.extensionWindowMinutes * 60_000) {
        auction.endAt = new Date(Date.now() + auction.extensionMinutes * 60_000).toISOString();
        extended = true;
      }
      auction.currentBid = input.amount;
      auction.bidCount += 1;
      const bid: Bid = {
        id: `${auction.id}-b${auction.bidCount}-${Date.now().toString(36)}`,
        auctionId: auction.id,
        userId: user.id,
        alias: gate.alias,
        amount: input.amount,
        createdAt: new Date().toISOString(),
        seq: auction.bidCount,
      };
      await store.upsert("bids", bid);
      await store.upsert("auctions", auction);
      await store.upsert<AuditEvent>("audit", {
        id: `aud-${bid.id}`,
        auctionId: auction.id,
        seq: auction.bidCount,
        at: bid.createdAt,
        eventType: extended ? "Extension" : "Bid received",
        details: extended
          ? `Bid of AED ${input.amount.toLocaleString("en-AE")} from ${gate.alias} extended the auction by ${auction.extensionMinutes} minutes.`
          : `Bid of AED ${input.amount.toLocaleString("en-AE")} received from ${gate.alias}.`,
      });
      return { ok: true as const, bid };
    },
    cases() {
      return store.list<SellerCase>("cases");
    },
    sellerCase(id) {
      return store.get<SellerCase>("cases", id);
    },
    saveCase(item) {
      return store.upsert("cases", item);
    },
    settlements() {
      return store.list<Settlement>("settlements");
    },
    settlement(id) {
      return store.get<Settlement>("settlements", id);
    },
    saveSettlement(item) {
      return store.upsert("settlements", item);
    },
    refunds() {
      return store.list<Refund>("refunds");
    },
    refund(id) {
      return store.get<Refund>("refunds", id);
    },
    saveRefund(item) {
      return store.upsert("refunds", item);
    },
    complaints() {
      return store.list<Complaint>("complaints");
    },
    saveComplaint(item) {
      return store.upsert("complaints", item);
    },
    tasks() {
      return store.list<OpsTask>("tasks");
    },
    kyc(id) {
      return store.get<KycFile>("kyc", id);
    },
    saveKyc(item) {
      return store.upsert("kyc", item);
    },
    aml(id) {
      return store.get<AmlReview>("aml", id);
    },
    saveAml(item) {
      return store.upsert("aml", item);
    },
    async audit(auctionId) {
      const rows = await store.by<AuditEvent>("audit", "k1", auctionId);
      return rows.sort((a, b) => a.seq - b.seq);
    },
    registration(id) {
      return store.get<Registration>("registrations", id);
    },
    saveRegistration(item) {
      return store.upsert("registrations", item);
    },
    async watchIds(userId) {
      const rows = await store.by<Watch>("watches", "k1", userId);
      return rows.map((row) => row.propertyId);
    },
    async toggleWatch(userId, propertyId) {
      const id = `${userId}:${propertyId}`;
      const existing = await store.get<Watch>("watches", id);
      if (existing) {
        await store.remove("watches", id);
        return false;
      }
      await store.upsert("watches", { id, userId, propertyId });
      return true;
    },
    integrations() {
      return store.list<Integration>("integrations");
    },
    saveIntegration(item) {
      return store.upsert("integrations", item);
    },
    notices(userId) {
      return store.by<Notice>("notices", "k1", userId);
    },
    messages(userId) {
      return store.by<Message>("messages", "k1", userId);
    },
    roleGrants() {
      return store.list<RoleGrant>("roleGrants");
    },
    roleSummaries() {
      return store.list<RoleSummary>("roleSummaries");
    },
  };
}

export type DarDb = {
  provider: DbProvider;
  ping(): Promise<{ ok: true; provider: DbProvider; users: number }>;
  counts(): Promise<Record<string, number>>;
  reset(): Promise<void>;
  close(): Promise<void>;
  userByEmail(email: string): Promise<User | null>;
  userById(id: string): Promise<User | null>;
  saveUser(user: User): Promise<void>;
  properties(): Promise<Property[]>;
  property(id: string): Promise<Property | null>;
  saveProperty(property: Property): Promise<void>;
  auctions(): Promise<Auction[]>;
  auction(id: string): Promise<Auction | null>;
  auctionForProperty(propertyId: string): Promise<Auction | null>;
  saveAuction(auction: Auction): Promise<void>;
  bidsForAuction(auctionId: string): Promise<Bid[]>;
  bidsForUser(userId: string): Promise<Bid[]>;
  participation(userId: string, auctionId: string): Promise<Participation | null>;
  participationsForUser(userId: string): Promise<Participation[]>;
  saveParticipation(participation: Participation): Promise<void>;
  placeBid(input: { auctionId: string; userId: string; amount: number; acceptRules: boolean }): Promise<{ ok: true; bid: Bid } | { ok: false; error: string }>;
  cases(): Promise<SellerCase[]>;
  sellerCase(id: string): Promise<SellerCase | null>;
  saveCase(item: SellerCase): Promise<void>;
  settlements(): Promise<Settlement[]>;
  settlement(id: string): Promise<Settlement | null>;
  saveSettlement(item: Settlement): Promise<void>;
  refunds(): Promise<Refund[]>;
  refund(id: string): Promise<Refund | null>;
  saveRefund(item: Refund): Promise<void>;
  complaints(): Promise<Complaint[]>;
  saveComplaint(item: Complaint): Promise<void>;
  tasks(): Promise<OpsTask[]>;
  kyc(id: string): Promise<KycFile | null>;
  saveKyc(item: KycFile): Promise<void>;
  aml(id: string): Promise<AmlReview | null>;
  saveAml(item: AmlReview): Promise<void>;
  audit(auctionId: string): Promise<AuditEvent[]>;
  registration(id: string): Promise<Registration | null>;
  saveRegistration(item: Registration): Promise<void>;
  watchIds(userId: string): Promise<string[]>;
  toggleWatch(userId: string, propertyId: string): Promise<boolean>;
  integrations(): Promise<Integration[]>;
  saveIntegration(item: Integration): Promise<void>;
  notices(userId: string): Promise<Notice[]>;
  messages(userId: string): Promise<Message[]>;
  roleGrants(): Promise<RoleGrant[]>;
  roleSummaries(): Promise<RoleSummary[]>;
};

async function connect(): Promise<DarDb> {
  const provider = providerFromEnv();
  const store = provider === "mongodb" ? await createMongoStore() : await createMssqlStore();
  await store.init();
  if ((await store.count("users")) === 0) await writeSeed(store);
  else await repairDemoClocks(store);
  return buildApi(store);
}

export function getDb() {
  if (!globalDb.__darDb) {
    globalDb.__darDb = connect().catch((error) => {
      globalDb.__darDb = undefined;
      throw error;
    });
  }
  return globalDb.__darDb;
}

export async function resetDatabase() {
  if (process.env.DAR_ALLOW_RESET !== "1") {
    throw new Error("Refusing to reset. Set DAR_ALLOW_RESET=1 for the prototype reseed script.");
  }
  const db = await getDb();
  await db.reset();
  return db;
}
