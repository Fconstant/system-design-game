// Deterministic git and PR steps of the ship-branch skill. The agent writes the commit subject,
// the PR title and body, and resolves rebase conflicts; the rest is here.
//   bun scripts/git/ship.ts preflight [--remote]   state of the branch (--remote: fetch and look up the PR)
//   bun scripts/git/ship.ts push                   push the branch; forces (with lease) only a rewrite of
//                                                  work already integrated locally, never main
//   bun scripts/git/ship.ts pr-sync --title <t> --body-file <f> [--base <branch>]
//                                                  rebase on origin/<base> (default main), push, create or
//                                                  update the PR; --base stacks the PR on a parent branch,
//                                                  kept for later runs
//   bun scripts/git/ship.ts cleanup [<branch>]     after the merge, with no PR of the branch left open:
//                                                  worktree, branches
//   bun scripts/git/ship.ts sweep                  cleanup of every local branch whose PR is merged; skips
//                                                  a dirty worktree
import { existsSync } from "node:fs";
import { join } from "node:path";
import { repoRoot, warn } from "../lib/repo.ts";
import { isUsualBranch, subjectProblem } from "./check-names.ts";

/** Relative to this file: the CONTEXT.md age the preflight prints (skipped when missing). */
export const contextAgeScript = "../docs/context-age.ts";

const [cmd = "", ...args] = process.argv.slice(2);
let cwd = repoRoot();

function fail(kind: string, problem: string, fix: string): never {
  process.stderr.write(`ship ${cmd} [${kind}]: ${problem}; ${fix}\n`);
  process.exit(1);
}

/** Captured git (or other) command; stderr dropped. */
function cap(cmdline: string[], dir = cwd): { ok: boolean; out: string } {
  const r = Bun.spawnSync(cmdline, { cwd: dir, stderr: "ignore" });
  return { ok: r.exitCode === 0, out: r.stdout.toString().trim() };
}
const git = (...a: string[]) => cap(["git", ...a]);
/** Visible command (output goes to the terminal); returns whether it succeeded. */
function show(cmdline: string[]): boolean {
  return Bun.spawnSync(cmdline, { cwd, stdout: "inherit", stderr: "inherit" }).exitCode === 0;
}
const gh = (...a: string[]) => cap(["gh", ...a]);

function need(tool: string): void {
  if (!Bun.which(tool)) fail("tools", `${tool} not found on PATH`, "install it");
}
const currentBranch = () => git("branch", "--show-current").out;
const indent = (text: string) =>
  text
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n");

function worktrees(): { path: string; branch: string }[] {
  const list: { path: string; branch: string }[] = [];
  for (const line of git("worktree", "list", "--porcelain").out.split("\n")) {
    if (line.startsWith("worktree ")) list.push({ path: line.slice(9), branch: "" });
    else if (line.startsWith("branch refs/heads/") && list.length > 0)
      (list[list.length - 1] as { branch: string }).branch = line.slice(18);
  }
  return list;
}
const mainCheckout = () => worktrees()[0]?.path ?? cwd;
const worktreeOf = (branch: string) => worktrees().find((w) => w.branch === branch)?.path ?? "";

function preflight(): void {
  const remote = args[0] === "--remote";
  if (remote) git("fetch", "--quiet", "origin");

  const branch = currentBranch();
  console.log(`branch=${branch || "detached"}`);
  console.log(
    isUsualBranch(branch) ? "branch_name=ok" : "branch_name=unusual (see AGENTS.md, Git)",
  );
  const counts = git("rev-list", "--left-right", "--count", "origin/main...HEAD");
  if (counts.ok) {
    const [behind, ahead] = counts.out.split(/\s+/);
    console.log(`behind_main=${behind}`);
    console.log(`ahead_main=${ahead}`);
  } else {
    console.log("behind_main=unknown");
  }
  const upstream = git("rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}");
  console.log(`upstream=${upstream.ok ? upstream.out : "none"}`);
  const gone = git("for-each-ref", "--format=%(refname:short) %(upstream:track)", "refs/heads")
    .out.split("\n")
    .filter((line) => line.endsWith(" [gone]"))
    .map((line) => line.slice(0, -" [gone]".length));
  if (gone.length > 0)
    console.log(
      `upstream_gone=${gone.join(" ")} (likely merged; ship.ts sweep cleans those whose PR is merged)`,
    );
  if (remote) {
    const pr = Bun.which("gh")
      ? gh("pr", "view", "--json", "number,state,url", "-q", '"#\\(.number) \\(.state) \\(.url)"')
      : { ok: false, out: "" };
    console.log(`pr=${pr.ok ? pr.out : "none"}`);
  }
  const ageScript = join(import.meta.dir, contextAgeScript);
  if (existsSync(ageScript)) {
    const r = Bun.spawnSync(["bun", ageScript], { cwd });
    const age = (r.stdout.toString() + r.stderr.toString()).trimEnd();
    if (age) console.log(`context_age:\n${indent(age)}`);
  }
  console.log("changes:");
  const status = Bun.spawnSync(["git", "status", "--short"], { cwd }).stdout.toString().trimEnd();
  if (status) console.log(indent(status));
}

function push(): void {
  const upstream = git("rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}");
  let ok: boolean;
  if (upstream.ok && !git("merge-base", "--is-ancestor", upstream.out, "HEAD").ok) {
    if (currentBranch() === "main")
      fail(
        "main",
        "main would be rewritten",
        "never force-push main; reset the local main to origin/main",
      );
    console.log(
      "ship push: history was rewritten, pushing with --force-with-lease --force-if-includes",
    );
    ok = show(["git", "push", "--force-with-lease", "--force-if-includes", "-u", "origin", "HEAD"]);
  } else {
    ok = show(["git", "push", "-u", "origin", "HEAD"]);
  }
  if (!ok) process.exit(1);
}

const savedBase = (branch: string) => git("config", `branch.${branch}.shipBase`);

// The base of a stacked branch: --base, else the one saved by an earlier run, else main.
// When the parent's PR is already merged, the branch moves to the parent's own base.
function prBase(branch: string, given: string): string {
  let base = given || (savedBase(branch).ok ? savedBase(branch).out : "main");
  while (base !== "main") {
    const parent = gh(
      "pr",
      "view",
      base,
      "--json",
      "state,baseRefName",
      "-q",
      '.state + " " + .baseRefName',
    );
    const [state, parentBase = ""] = parent.ok ? parent.out.split(" ") : [""];
    if (state !== "MERGED") break;
    process.stderr.write(
      `ship pr-sync: the PR of ${base} is merged; restacking on ${parentBase}\n`,
    );
    base = parentBase;
  }
  return base;
}

// Rebases on origin/<base>. Commits of a squash-merged parent are dropped with --onto, from the
// parent's last tip this branch contains, so they are not replayed on top of main.
function rebaseOn(branch: string, base: string): void {
  const saved = savedBase(branch).out;
  const oldTip =
    saved && saved !== base
      ? gh("pr", "view", saved, "--json", "headRefOid", "-q", ".headRefOid")
      : null;
  if (oldTip?.ok && oldTip.out && git("cat-file", "-e", `${oldTip.out}^{commit}`).ok) {
    const from = git("merge-base", "HEAD", oldTip.out).out;
    if (!show(["git", "rebase", "--onto", `origin/${base}`, from]))
      fail(
        "rebase",
        `conflicts while moving from ${saved} to origin/${base}`,
        "resolve them, run git rebase --continue, then run pr-sync again",
      );
  } else if (Number(git("rev-list", "--count", `HEAD..origin/${base}`).out) > 0) {
    if (!show(["git", "rebase", `origin/${base}`]))
      fail(
        "rebase",
        `conflicts with origin/${base}`,
        "resolve them, run git rebase --continue, then run pr-sync again",
      );
  }
}

function prSync(): void {
  let title = "";
  let body = "";
  let base = "";
  for (let i = 0; i < args.length; i += 2) {
    const value = args[i + 1] ?? "";
    if (args[i] === "--title") title = value;
    else if (args[i] === "--body-file") body = value;
    else if (args[i] === "--base") base = value;
    else
      fail(
        "usage",
        `unknown option '${args[i]}'`,
        "use ship.ts pr-sync --title <t> --body-file <f> [--base <branch>]",
      );
  }
  if (!title || !body || !existsSync(body))
    fail(
      "usage",
      "--title and an existing --body-file are required",
      "write the body to a file first",
    );
  need("gh");

  const branch = currentBranch();
  if (!branch || branch === "main")
    fail(
      "branch",
      `a PR needs a work branch, not '${branch || "detached"}'`,
      "ask the user for a branch",
    );
  if (base === branch) fail("usage", "--base is the branch itself", "pass the parent branch");
  if (!isUsualBranch(branch))
    warn(`'${branch}' is not a usual branch name; prefer feat|fix|chore|ci|docs/<slug>`);
  const problem = subjectProblem(title);
  if (problem)
    fail(
      "commit-subject",
      problem,
      "type is one of feat, fix, chore, docs, ci, refactor, test, style, perf, build, revert; scope is the area",
    );
  if (git("status", "--porcelain", "--untracked-files=no").out !== "")
    fail("dirty", "tracked changes are not committed", "commit them, or save them in a WIP commit");

  const prState = () => gh("pr", "view", "--json", "state", "-q", ".state").out;
  if (prState() === "MERGED")
    fail(
      "merged",
      `the PR of ${branch} is already merged`,
      "start a new branch from origin/main and move the new commits there",
    );

  git("fetch", "--quiet", "origin");
  base = prBase(branch, base);
  if (!git("rev-parse", "--verify", "--quiet", `origin/${base}`).ok)
    fail(
      "base",
      `origin/${base} does not exist`,
      `open the PR of ${base} first, then run pr-sync again`,
    );
  rebaseOn(branch, base);
  if (base === "main") git("config", "--unset", `branch.${branch}.shipBase`);
  else git("config", `branch.${branch}.shipBase`, base);
  push();

  if (prState() === "OPEN") gh("pr", "edit", "--base", base, "--title", title, "--body-file", body);
  else gh("pr", "create", "--base", base, "--head", branch, "--title", title, "--body-file", body);
  console.log(gh("pr", "view", "--json", "url", "-q", ".url").out);
  show(["gh", "pr", "checks"]);
}

function cleanup(): void {
  need("gh");
  const branch = args[0] || currentBranch();
  if (!branch || branch === "main")
    fail("branch", "no branch to clean up", "pass the merged branch name");
  const hereDir = cwd;
  git("fetch", "--quiet", "origin");

  const pr = gh(
    "pr",
    "view",
    branch,
    "--json",
    "state,headRefOid",
    "-q",
    '.state + " " + .headRefOid',
  );
  const [state = "none", head = ""] = pr.ok ? pr.out.split(" ") : ["none"];
  if (state !== "MERGED")
    fail(
      "state",
      `the PR of ${branch} is ${state}, not MERGED`,
      "merge it first; nothing was changed",
    );
  const open = gh(
    "pr",
    "list",
    "--head",
    branch,
    "--state",
    "open",
    "--json",
    "number,baseRefName",
    "-q",
    '.[] | "#\\(.number) into \\(.baseRefName)"',
  );
  if (!open.ok)
    fail(
      "gh",
      `could not list the open PRs of ${branch}`,
      "check gh auth status; nothing was changed",
    );
  if (open.out)
    fail(
      "open",
      `${branch} still has an open PR (${open.out.split("\n").join(",")})`,
      "merge or close it first; nothing was changed",
    );
  const localTip = git("rev-parse", "--verify", "--quiet", `refs/heads/${branch}`);
  if (localTip.ok && !git("merge-base", "--is-ancestor", localTip.out, head).ok)
    fail(
      "commits",
      `${branch} has commits the merged PR does not (or its head ${head} is not fetched)`,
      `push them in a new branch, or delete ${branch} by hand`,
    );

  const main = mainCheckout();
  const worktree = worktreeOf(branch);
  cwd = main;
  if (worktree === main) {
    git("switch", "--quiet", "main");
    git("pull", "--quiet", "--ff-only");
  } else if (worktree) {
    if (!show(["git", "worktree", "remove", worktree]))
      fail("worktree", `could not remove ${worktree}`, "commit or discard what is left there");
    console.log(`worktree removed: ${worktree}`);
  }

  if (git("rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).ok)
    git("branch", "-D", branch);
  if (git("ls-remote", "--exit-code", "--heads", "origin", branch).ok)
    git("push", "--quiet", "origin", "--delete", branch);
  git("fetch", "--quiet", "--prune", "origin");
  console.log(`deleted: ${branch} (local and remote)`);

  const merged = git("branch", "-r", "--merged", "origin/main")
    .out.split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("origin/") && !/^origin\/(main|HEAD)( |$)/.test(line));
  for (const remoteBranch of merged) {
    const name = remoteBranch.slice("origin/".length);
    git("push", "--quiet", "origin", "--delete", name);
    console.log(`deleted merged remote branch: ${name}`);
  }
  git("fetch", "--quiet", "--prune", "origin");
  console.log("not merged into origin/main (left alone):");
  const left = git("branch", "-r", "--no-merged", "origin/main").out;
  if (left)
    console.log(
      left
        .split("\n")
        .map((line) => `  ${line.trim()}`)
        .join("\n"),
    );
  if (hereDir !== main) console.log(`cd ${main}`);
}

function sweep(): void {
  need("gh");
  const main = mainCheckout();
  cwd = main;
  git("fetch", "--quiet", "origin");
  const merged = gh(
    "pr",
    "list",
    "--state",
    "merged",
    "--limit",
    "200",
    "--json",
    "headRefName",
    "-q",
    ".[].headRefName",
  );
  if (!merged.ok)
    fail("gh", "could not list the merged PRs", "check gh auth status; nothing was changed");
  const mergedSet = new Set(merged.out.split("\n").filter(Boolean));
  const branches = git("for-each-ref", "--format=%(refname:short)", "refs/heads")
    .out.split("\n")
    .filter((b) => b && b !== "main" && mergedSet.has(b));
  if (branches.length === 0) {
    console.log("sweep: no local branch has a merged PR");
    return;
  }
  let skipped = false;
  for (const branch of branches) {
    const worktree = worktreeOf(branch);
    if (worktree && cap(["git", "status", "--porcelain"], worktree).out) {
      console.log(`skipped ${branch}: ${worktree} has uncommitted changes`);
      skipped = true;
      continue;
    }
    const r = Bun.spawnSync(["bun", join(main, "scripts/git/ship.ts"), "cleanup", branch], {
      cwd: main,
    });
    if (r.exitCode === 0) {
      console.log(`cleaned ${branch}`);
    } else {
      const lines = (r.stdout.toString() + r.stderr.toString()).trimEnd().split("\n");
      console.log(`skipped ${branch}: ${lines[lines.length - 1]}`);
      skipped = true;
    }
  }
  if (skipped)
    fail(
      "skipped",
      "some merged branches were left",
      "see the lines above; ship.ts cleanup <branch> once they are fixed",
    );
}

switch (cmd) {
  case "preflight":
    preflight();
    break;
  case "push":
    push();
    break;
  case "pr-sync":
    prSync();
    break;
  case "cleanup":
    cleanup();
    break;
  case "sweep":
    sweep();
    break;
  default:
    fail("usage", `unknown command '${cmd}'`, "use ship.ts preflight|push|pr-sync|cleanup|sweep");
}
