// Warn when the project context has not been updated recently; never blocks validation.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { repoRoot } from "../lib/repo.ts";

const root = repoRoot();
const file = process.env.CONTEXT_FILE ?? join(root, "CONTEXT.md");
if (!existsSync(file)) process.exit(0);
const text = readFileSync(file, "utf8");
const stamp = text
  .match(/^Updated: (\d{4})-(\d{2})-(\d{2})$/m)
  ?.slice(1)
  .map(Number);
if (!stamp) {
  console.error(`${file}: missing "Updated: YYYY-MM-DD" date`);
  process.exit(1);
}
const [year = 0, month = 1, day = 1] = stamp;
const age = Math.floor((Date.now() - Date.UTC(year, month - 1, day)) / 86_400_000);
if (age >= 28) console.warn(`${file} has not been updated for ${age} days`);
