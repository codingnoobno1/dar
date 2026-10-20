import type { Collection } from "@/lib/db/collections";

export type DbProvider = "mssql" | "mongodb";

export type DocStore = {
  provider: DbProvider;
  init(): Promise<void>;
  list<T>(collection: Collection): Promise<T[]>;
  get<T>(collection: Collection, id: string): Promise<T | null>;
  by<T>(collection: Collection, slot: "k1" | "k2", value: string): Promise<T[]>;
  upsert<T extends { id: string }>(collection: Collection, doc: T): Promise<void>;
  remove(collection: Collection, id: string): Promise<void>;
  clear(collection: Collection): Promise<void>;
  count(collection: Collection): Promise<number>;
  close(): Promise<void>;
};
