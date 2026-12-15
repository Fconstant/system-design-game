// Install project dependencies, activate repository Git hooks and install the pinned secret scanner.
// Does not edit shell startup files or install global tools.

import { ensureGitleaks } from "../lib/gitleaks.ts";
import { repoRoot } from "../lib/repo.ts";

const root = repoRoot();
function run(args: string[]): number {
  const result = Bun.spawnSync(args, { cwd: root, stdout: "inherit", stderr: "inherit" });
  return result.exitCode ?? 1;
}
if (run(["bun", "scripts/dev/doctor.ts", "required"]) !== 0) process.exit(1);
if (run(["bun", "install", "--frozen-lockfile"]) !== 0) process.exit(1);
if (run(["git", "config", "core.hooksPath", ".githooks"]) !== 0) process.exit(1);
try {
  console.log(`gitleaks: ${await ensureGitleaks()}`);
} catch (error) {
  console.warn(`WARN recommended gitleaks: ${String(error)}; setup can continue offline`);
}
process.exit(run(["bun", "scripts/dev/doctor.ts", "report"]));
