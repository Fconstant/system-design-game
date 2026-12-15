// Read-only snapshot of dependencies and repository maintenance signals; never changes the checkout.
import { repoRoot } from "../lib/repo.ts";

const root = repoRoot();
function section(title: string, args: string[]) {
  console.log(`== ${title}`);
  const result = Bun.spawnSync(args, { cwd: root, stdout: "pipe", stderr: "pipe" });
  if (result.exitCode === 0) console.log(result.stdout.toString().trim() || "none");
  else
    console.log(
      `not run: ${result.stderr.toString().trim() || `${args[0]} exited ${result.exitCode}`}`,
    );
}
section("outdated dependencies", ["bun", "outdated"]);
section("dependency advisories", ["bun", "audit"]);
section("stale local branches", [
  "git",
  "for-each-ref",
  "--sort=committerdate",
  "--format=%(committerdate:short) %(refname:short)",
  "refs/heads",
]);
section("stashes", ["git", "stash", "list"]);
section("prunable worktrees", ["git", "worktree", "list", "--porcelain"]);
section("context age", ["bun", "scripts/docs/context-age.ts"]);
