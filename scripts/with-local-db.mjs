#!/usr/bin/env node
// Runs a command with the app pointed at the LOCAL Supabase database (Docker),
// so development and tests never touch your real data.
// Usage: node scripts/with-local-db.mjs next dev
import { execFileSync, spawn } from "node:child_process";

let status;
try {
  status = execFileSync("npx", ["supabase", "status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
} catch {
  console.error("The local database isn't running. Start it with: npm run db:start");
  process.exit(1);
}
const { API_URL, PUBLISHABLE_KEY } = JSON.parse(status.slice(status.indexOf("{")));

const [cmd, ...args] = process.argv.slice(2);
const child = spawn(cmd, args, {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, NEXT_PUBLIC_SUPABASE_URL: API_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: PUBLISHABLE_KEY },
});
child.on("exit", (code) => process.exit(code ?? 1));
