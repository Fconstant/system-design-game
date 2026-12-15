import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { sourceRoot } from "./testing.ts";

function filesBelow(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesBelow(path) : [path];
  });
}

describe("repository script layout", () => {
  test("keeps every script in an area folder", () => {
    const loose = readdirSync(join(sourceRoot, "scripts"), { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name);
    expect(loose).toEqual([]);
  });

  test("all referenced script paths exist", () => {
    const manifest = JSON.parse(readFileSync(join(sourceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const policy = JSON.parse(readFileSync(join(sourceRoot, ".agents/policy.json"), "utf8")) as {
      sessionStart: string;
      confirm: { command: string }[];
    };
    const references = [
      ...Object.values(manifest.scripts),
      policy.sessionStart,
      ...policy.confirm.map((item) => item.command),
      ...filesBelow(join(sourceRoot, ".githooks")).map((file) => readFileSync(file, "utf8")),
      ...filesBelow(join(sourceRoot, ".github/workflows")).map((file) =>
        readFileSync(file, "utf8"),
      ),
    ];
    for (const content of references) {
      for (const match of content.matchAll(/scripts\/[\w./-]+\.ts/g)) {
        const path = resolve(sourceRoot, match[0]);
        expect(existsSync(path), `${match[0]} referenced but missing`).toBe(true);
      }
    }
  });
});
