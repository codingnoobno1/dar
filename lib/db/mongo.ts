import { MongoClient, type Collection as MongoCollection } from "mongodb";
import type { Collection } from "@/lib/db/collections";
import { COLLECTIONS, COLLECTION_NAMES, indexKeys } from "@/lib/db/collections";
import type { DocStore } from "@/lib/db/store";

const globalMongo = globalThis as unknown as { __darMongo?: MongoClient };

function clean<T>(doc: (T & { _id?: unknown }) | null): T | null {
  if (!doc) return null;
  const copy = { ...doc };
  delete copy._id;
  return copy;
}

export async function createMongoStore(): Promise<DocStore> {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
  const name = process.env.MONGODB_DB || "dar";
  if (!globalMongo.__darMongo) {
    const client = new MongoClient(uri);
    await client.connect();
    globalMongo.__darMongo = client;
  }
  const client = globalMongo.__darMongo;
  const database = client.db(name);

  function bucket(collection: Collection): MongoCollection {
    return database.collection(COLLECTIONS[collection].table);
  }

  return {
    provider: "mongodb",
    async init() {
      for (const name of COLLECTION_NAMES) {
        const spec = COLLECTIONS[name];
        const collection = bucket(name);
        await collection.createIndex({ id: 1 }, { unique: true });
        await collection.createIndex({ [spec.k1]: 1 });
        await collection.createIndex({ [spec.k2]: 1 });
      }
    },
    async list<T>(collection: Collection) {
      const rows = await bucket(collection).find({}).toArray();
      return rows.map((row) => clean(row) as T);
    },
    async get<T>(collection: Collection, id: string) {
      const row = await bucket(collection).findOne({ id });
      return clean(row) as T | null;
    },
    async by<T>(collection: Collection, slot: "k1" | "k2", value: string) {
      const field = COLLECTIONS[collection][slot];
      const rows = await bucket(collection).find({ [field]: value }).toArray();
      return rows.map((row) => clean(row) as T);
    },
    async upsert(collection, doc) {
      const keys = indexKeys(collection, doc as { id: string } & Record<string, unknown>);
      const spec = COLLECTIONS[collection];
      await bucket(collection).replaceOne(
        { id: doc.id },
        { ...doc, [spec.k1]: keys.k1, [spec.k2]: keys.k2 },
        { upsert: true },
      );
    },
    async remove(collection, id) {
      await bucket(collection).deleteOne({ id });
    },
    async clear(collection) {
      await bucket(collection).deleteMany({});
    },
    async count(collection) {
      return bucket(collection).countDocuments();
    },
    async close() {
      if (globalMongo.__darMongo) {
        await globalMongo.__darMongo.close();
        globalMongo.__darMongo = undefined;
      }
    },
  };
}
