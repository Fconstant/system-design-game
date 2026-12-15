import { expect, test } from "bun:test";
import { run, sourceRoot } from "../lib/testing.ts";

const script = `${sourceRoot}/scripts/git/check-names.ts`;

test("accepts conventional commit subjects and merge-generated subjects", () => {
  for (const subject of [
    "feat(web): add profile",
    "fix(api)!: remove legacy route",
    "Merge pull request #4",
    'Revert "bad change"',
  ]) {
    expect(run(["bun", script, "commit-subject", subject], { cwd: sourceRoot }).code).toBe(0);
  }
});

test("rejects malformed commit subjects", () => {
  const result = run(["bun", script, "commit-subject", "add a feature"], { cwd: sourceRoot });
  expect(result.code).toBe(1);
  expect(result.stderr).toContain("type(scope): subject");
});

test("warns, without failing, for branch names outside the convention", () => {
  const result = run(["bun", script, "branch", "feature/no-ticket"], { cwd: sourceRoot });
  expect(result.code).toBe(0);
  expect(result.stderr).toContain("not a usual branch name");
});
