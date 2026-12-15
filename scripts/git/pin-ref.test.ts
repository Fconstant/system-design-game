import { afterEach, expect, test } from "bun:test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { initRepo, must, run, sandbox, sourceRoot } from "../lib/testing.ts";

const dirs: { remove: () => void }[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) dir.remove();
});

test("reports changed work since a valid fixed point and rejects an empty review", () => {
  const box = sandbox();
  dirs.push(box);
  initRepo(box.dir);
  must(["git", "switch", "-c", "feat/test"], { cwd: box.dir });
  const empty = run(["bun", `${sourceRoot}/scripts/git/pin-ref.ts`, "main"], { cwd: box.dir });
  expect(empty.code).toBe(1);
  expect(empty.stderr).toContain("nothing to review");
  writeFileSync(join(box.dir, "change.txt"), "changed\n");
  must(["git", "add", "change.txt"], { cwd: box.dir });
  must(["git", "commit", "-q", "-m", "feat(core): add change"], { cwd: box.dir });
  const result = run(["bun", `${sourceRoot}/scripts/git/pin-ref.ts`, "main"], { cwd: box.dir });
  expect(result.code).toBe(0);
  expect(result.stdout).toContain("committed_files=1");
});
