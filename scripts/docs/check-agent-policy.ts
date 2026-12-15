// Validate the harness-agnostic confirmation policy and referenced repository scripts.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { repoRoot } from "../lib/repo.ts";

const root = repoRoot();
const policyPath = resolve(root, ".agents/policy.json");
const errors: string[] = [];
let policy: { confirm?: unknown; sessionStart?: unknown };
try {
  policy = JSON.parse(readFileSync(policyPath, "utf8"));
} catch (error) {
  console.error(`check-agent-policy: cannot read .agents/policy.json: ${String(error)}`);
  process.exit(1);
}
if (!Array.isArray(policy.confirm)) errors.push("confirm must be an array");
else
  for (const [index, entry] of policy.confirm.entries()) {
    if (
      !entry ||
      typeof entry !== "object" ||
      typeof entry.command !== "string" ||
      !entry.command.trim() ||
      typeof entry.reason !== "string" ||
      !entry.reason.trim()
    )
      errors.push(`confirm[${index}] must contain non-empty command and reason strings`);
  }
if (typeof policy.sessionStart !== "string" || !policy.sessionStart.trim())
  errors.push("sessionStart must be a non-empty string");
const commands = [
  typeof policy.sessionStart === "string" ? policy.sessionStart : "",
  ...(Array.isArray(policy.confirm)
    ? policy.confirm.map((x) => (typeof x?.command === "string" ? x.command : ""))
    : []),
];
for (const command of commands) {
  for (const match of command.matchAll(/scripts\/[^\s"']+/g)) {
    const path = match[0].replace(/[),;]+$/, "");
    if (!existsSync(resolve(root, path))) errors.push(`policy names ${path}, which does not exist`);
  }
}
for (const error of errors) console.error(`check-agent-policy: ${error}`);
if (errors.length) process.exit(1);
