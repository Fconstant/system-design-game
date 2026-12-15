// The pre-commit hook (.githooks/pre-commit runs it). Every commit scans its staged changes for
// secrets when the pinned gitleaks is available (bun run setup installs it; CI scans the whole
// history either way). A commit that touches OpenSpec or the Markdown docs then runs the fast docs
// checks: strict OpenSpec validation, and the context guard (budgets, dates, broken relative links).
// They read the working tree.
//   bun scripts/git/pre-commit.ts
import { findGitleaks } from "../lib/gitleaks.ts";
import { repoRoot } from "../lib/repo.ts";

const root = repoRoot();

const gitleaks = findGitleaks();
if (gitleaks) {
  const scan = Bun.spawnSync(
    [
      gitleaks,
      "git",
      "--pre-commit",
      "--staged",
      "--redact",
      "--verbose",
      "--no-banner",
      "--log-level",
      "warn",
      root,
    ],
    { stdout: "inherit", stderr: "inherit" },
  );
  if (scan.exitCode !== 0) process.exit(1);
}

const staged = Bun.spawnSync(["git", "diff", "--cached", "--name-only"], { cwd: root })
  .stdout.toString()
  .split("\n");
if (!staged.some((path) => /^(openspec\/|docs\/|AGENTS\.md$|CONTEXT\.md$)/.test(path)))
  process.exit(0);

const validate = Bun.spawnSync(["bun", `${root}/scripts/docs/validate-openspec.ts`], {
  cwd: root,
});
if (validate.exitCode !== 0) {
  const out = validate.stdout.toString() + validate.stderr.toString();
  const kept = out.split("\n").filter((line) => !line.startsWith("✓"));
  process.stderr.write(`${kept.join("\n").trimEnd()}\n`);
  process.exit(1);
}

const context = Bun.spawnSync(["bun", `${root}/scripts/docs/check-context.ts`], {
  cwd: root,
  stdout: "inherit",
  stderr: "inherit",
});
process.exit(context.exitCode ?? 1);
