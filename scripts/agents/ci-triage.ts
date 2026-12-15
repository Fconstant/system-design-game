// Collect failing and cancelled GitHub Actions checks for the current pull request or a supplied PR.
import { fail, repoRoot } from "../lib/repo.ts";

const root = repoRoot();
const pr = process.argv[2];
const args = [
  "pr",
  "checks",
  ...(pr ? [pr] : []),
  "--json",
  "name,state,link,workflow,startedAt,completedAt",
];
const result = Bun.spawnSync(["gh", ...args], { cwd: root, stdout: "pipe", stderr: "pipe" });
if (result.exitCode !== 0)
  fail(
    "ci-triage",
    "gh",
    result.stderr.toString().trim() || "could not read pull-request checks",
    "check gh auth status and the pull-request number",
  );
let checks: { name: string; state: string; link?: string; workflow?: string }[];
try {
  checks = JSON.parse(result.stdout.toString());
} catch {
  fail(
    "ci-triage",
    "gh",
    "gh returned invalid check JSON",
    "rerun gh pr checks and inspect GitHub Actions",
  );
}
const failures = checks.filter((check) =>
  ["FAILURE", "CANCELLED", "TIMED_OUT", "ACTION_REQUIRED"].includes(check.state),
);
if (!failures.length) {
  console.log("ci-triage: no failing or cancelled checks");
  for (const check of checks)
    console.log(`${check.state.toLowerCase()}: ${check.name}${check.link ? ` ${check.link}` : ""}`);
  process.exit(0);
}
for (const check of failures) {
  console.log(`failed: ${check.name}${check.workflow ? ` (${check.workflow})` : ""}`);
  if (check.link) console.log(`  ${check.link}`);
}
console.log("Open the failed job logs with: gh run view --job <job-id> --log-failed");
process.exit(1);
