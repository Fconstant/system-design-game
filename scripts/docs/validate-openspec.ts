// Strictly validate all active OpenSpec changes and capabilities.
import { fail, repoRoot } from "../lib/repo.ts";

const root = repoRoot();
const result = Bun.spawnSync(
  ["bunx", "--bun", "openspec", "validate", "--all", "--strict", "--no-interactive"],
  { cwd: root, stdout: "inherit", stderr: "inherit" },
);
if (result.exitCode !== 0)
  fail(
    "validate-openspec",
    "validation",
    "OpenSpec validation failed",
    "fix the reported artifacts and rerun bun run validate:docs",
  );
