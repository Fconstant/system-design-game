import { expect, test } from "bun:test";
import { run, sourceRoot } from "../lib/testing.ts";

const script = `${sourceRoot}/scripts/ci/changed-areas.ts`;

test("classifies documentation and scripts independently", () => {
  const result = run(["bun", script], {
    cwd: sourceRoot,
    stdin: "openspec/spec.md\nscripts/git/ship.ts\n",
  });
  expect(result.code).toBe(0);
  expect(result.stdout).toBe("docs=true\nscripts=true\n");
});

test("shared workflow configuration selects every active area", () => {
  const result = run(["bun", script], { cwd: sourceRoot, stdin: ".github/workflows/ci.yml\n" });
  expect(result.stdout).toBe("docs=true\nscripts=true\n");
});

test("--all selects every active area", () => {
  const result = run(["bun", script, "--all"], { cwd: sourceRoot });
  expect(result.stdout).toBe("docs=true\nscripts=true\n");
});
