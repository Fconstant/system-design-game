// Pins the fixed point of a review and checks there is work to review.
//   bun scripts/git/pin-ref.ts [--committed] [<fixed-point>]
//   default origin/main; --committed ignores uncommitted and untracked work
import { fail, repoRoot } from "../lib/repo.ts";

const root = repoRoot();

function git(...args: string[]): { ok: boolean; out: string } {
  const result = Bun.spawnSync(["git", ...args], { cwd: root, stderr: "ignore" });
  return { ok: result.exitCode === 0, out: result.stdout.toString().trim() };
}
const count = (out: string) => (out === "" ? 0 : out.split("\n").length);

const args = process.argv.slice(2);
const onlyCommitted = args[0] === "--committed";
if (onlyCommitted) args.shift();
const ref = args[0] ?? "origin/main";

const sha = git("rev-parse", "--verify", "--quiet", `${ref}^{commit}`);
if (!sha.ok) fail("pin-ref", "ref", `'${ref}' is not a commit`, "pass a commit, branch or tag");
const base = git("merge-base", sha.out, "HEAD");
if (!base.ok)
  fail("pin-ref", "ref", `'${ref}' shares no history with HEAD`, "pass another fixed point");

const committed = count(git("diff", "--name-only", base.out, "HEAD").out);
const working = count(git("diff", "--name-only", base.out).out);
const untracked = count(git("ls-files", "--others", "--exclude-standard").out);

console.log(`fixed_point=${sha.out}`);
console.log(`merge_base=${base.out}`);
console.log(`commits=${git("rev-list", "--count", `${sha.out}..HEAD`).out}`);
console.log(`committed_files=${committed}`);
console.log(`working_files=${working}`);
console.log(`untracked_files=${untracked}`);

const reviewable = onlyCommitted ? committed : working + untracked;
if (reviewable <= 0)
  fail(
    "pin-ref",
    "empty",
    `nothing to review since ${ref}`,
    "commit or pass an earlier fixed point",
  );
