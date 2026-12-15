// pending.ts: the queue is per session, one item at a time, outside what Git tracks.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { initRepo, run, sandbox, sourceRoot } from "../lib/testing";

const script = join(sourceRoot, "scripts/agents/pending.ts");
const box = sandbox();
const repo = join(box.dir, "repo");

beforeAll(() => initRepo(repo, { empty: true }));
afterAll(() => box.remove());

// The tests choose the session themselves, whatever harness runs them.
function p(args: string[], env: Record<string, string> = {}, stdin?: string) {
  return run(["bun", script, ...args], {
    cwd: repo,
    stdin,
    env: {
      CLAUDE_CODE_SESSION_ID: undefined,
      ORCA_AGENT_SESSION_ID: undefined,
      PENDING_DIR: undefined,
      PENDING_SESSION: undefined,
      ...env,
    },
  });
}

test("queue per session, in order, resolved one at a time", () => {
  expect(p(["count"]).stdout).toBe("");
  expect(p(["next"]).stdout).toContain("Nothing pending.");

  p(["add", "--topic", "change-a", "--title", "First decision", "--body", "Body one"]);
  p(
    ["add", "--topic", "change-a", "--title", "Second decision", "--body", "-"],
    { PENDING_SESSION: "s1" },
    "Body two\nsecond line\n",
  );
  p(["add", "--topic", "change-b", "--title", "Third decision", "--body", "Body three"]);

  const list = p(["list"]).stdout;
  expect(list).toContain("1 | change-a | First decision");
  expect(list).toContain("2 | change-b | Third decision");
  expect(list).not.toContain("Second decision");
  const s1 = { PENDING_SESSION: "s1" };
  expect(p(["list"], s1).stdout).toContain("1 | change-a | Second decision");
  const next = p(["next"], s1).stdout;
  expect(next).toContain("Queue: 0/1 resolved, 1 left");
  expect(next).toContain("Item 1 | change-a | Second decision");
  expect(next).toContain("second line");

  expect(p(["done", "2"]).stdout).toContain("Queue: 1/2 resolved, 1 left");
  const after = p(["next"]).stdout;
  expect(after).toContain("Item 1 | change-a | First decision");
  expect(after).not.toContain("Third decision");
  expect(p(["done"]).stdout).toContain("Queue: all resolved (2/2)");
  expect(p(["next"]).stdout).toContain("Nothing pending.");
  expect(p(["done"]).code).not.toBe(0);
  expect(p(["add", "--topic", "x"]).code).not.toBe(0);

  expect(existsSync(join(repo, ".tmp/pending"))).toBe(true);
});

test("a resumed conversation adopts the open items of its old session", () => {
  const dir = join(box.dir, "queue");
  const s = (session: string) => ({ PENDING_DIR: dir, PENDING_SESSION: session });
  p(["add", "--topic", "change-a", "--title", "Left behind", "--body", "Body"], s("old"));
  expect(p(["sessions"], s("new")).stdout).toContain("old | 1 open");
  expect(p(["adopt", "old"], s("new")).stdout).toContain("Queue: 0/1 resolved, 1 left");
  expect(p(["list"], s("new")).stdout).toContain("1 | change-a | Left behind");
  expect(p(["sessions"], s("new")).stdout).toBe("");
  expect(p(["adopt", "missing"], s("new")).code).not.toBe(0);
});

test("Claude Code's session variable names the session before Orca's", () => {
  const dir = join(box.dir, "env-queue");
  p(["add", "--topic", "t", "--title", "From env"], {
    PENDING_DIR: dir,
    CLAUDE_CODE_SESSION_ID: "claude-id",
    ORCA_AGENT_SESSION_ID: "orca-id",
  });
  expect(existsSync(join(dir, "claude-id"))).toBe(true);
  expect(existsSync(join(dir, "orca-id"))).toBe(false);
});
