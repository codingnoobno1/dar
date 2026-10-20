import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const cwd = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextBin = path.join(cwd, "node_modules", "next", "dist", "bin", "next");
const child = spawn(process.execPath, [nextBin, "dev"], {
  cwd,
  stdio: "inherit",
  env: { ...process.env, DB_PROVIDER: "mongodb" },
});

child.on("exit", (code) => process.exit(code ?? 0));
