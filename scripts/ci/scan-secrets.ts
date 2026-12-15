// Scan the complete Git history with the checksum-verified gitleaks version pinned by the repo.

import { ensureGitleaks } from "../lib/gitleaks.ts";
import { fail, repoRoot } from "../lib/repo.ts";

const root = repoRoot();
let binary: string;
try {
  binary = await ensureGitleaks();
} catch (error) {
  fail("scan-secrets", "gitleaks", String(error), "check network access and rerun bun run secrets");
}
const result = Bun.spawnSync([binary, "git", "--redact", "--verbose", "--no-banner", "."], {
  cwd: root,
  stdout: "inherit",
  stderr: "inherit",
});
if (result.exitCode !== 0) process.exit(result.exitCode ?? 1);
