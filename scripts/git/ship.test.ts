import { afterEach, expect, test } from "bun:test";
import { initRepo, run, sandbox, sourceRoot } from "../lib/testing.ts";

const dirs: { remove: () => void }[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) dir.remove();
});

test("preflight reports branch, missing remote and clean status without network access", () => {
  const box = sandbox();
  dirs.push(box);
  initRepo(box.dir);
  const result = run(["bun", `${sourceRoot}/scripts/git/ship.ts`, "preflight"], { cwd: box.dir });
  expect(result.code).toBe(0);
  expect(result.stdout).toContain("branch=main");
  expect(result.stdout).toContain("behind_main=unknown");
  expect(result.stdout).toContain("changes:");
});
