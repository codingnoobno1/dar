import { readFileSync } from "node:fs";
import path from "node:path";
import { getDb, resetDatabase } from "../lib/db";

const envFile = path.join(process.cwd(), ".env.local");
for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
  const eq = trimmed.indexOf("=");
  const key = trimmed.slice(0, eq).trim();
  let value = trimmed.slice(eq + 1).trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1).replace(/\\n/g, "\n").replace(/\\\\/g, "\\");
  }
  if (process.env[key] === undefined) process.env[key] = value;
}

async function main() {
  const reseed = process.argv.includes("--reseed");
  if (reseed) process.env.DAR_ALLOW_RESET = "1";
  const db = reseed ? await resetDatabase() : await getDb();
  const ping = await db.ping();
  const marina = await db.property("prop-marina");
  const counts = await db.counts();
  console.log(JSON.stringify({ ping, marina: marina?.title ?? null, counts }, null, 2));
  await db.close();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
