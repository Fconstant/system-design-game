// Regenerate OpenSpec's shared skills in a temporary user config and detect unexpected changes.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fail, repoRoot } from "../lib/repo.ts";

const root = repoRoot();
const temp = mkdtempSync(join(tmpdir(), "openspec-check-"));
const skillsDir = join(root, ".agents/skills");
const snapshots = join(temp, "skills");
mkdirSync(snapshots, { recursive: true });
const generated = readdirSync(skillsDir).filter(
  (name) => name === "openspec" || (name.startsWith("openspec-") && name !== "openspec-patch"),
);
try {
  for (const name of generated)
    cpSync(join(skillsDir, name), join(snapshots, name), { recursive: true, dereference: false });
  const target = join(skillsDir, ".openspec-target");
  if (existsSync(target)) cpSync(target, join(temp, ".openspec-target"));
  const home = join(temp, "home");
  const result = Bun.spawnSync(
    ["bun", "--bun", "node_modules/.bin/openspec", "update", "--force"],
    {
      cwd: root,
      env: {
        ...process.env,
        HOME: home,
        XDG_CONFIG_HOME: join(home, ".config"),
        OPENSPEC_TELEMETRY: "0",
      },
      stdout: "pipe",
      stderr: "pipe",
    },
  );
  if (result.exitCode !== 0)
    fail(
      "check-openspec-generated",
      "openspec",
      result.stderr.toString(),
      "run bunx --bun openspec update --force and inspect the changes",
    );
  const after = readdirSync(skillsDir).filter(
    (name) => name === "openspec" || (name.startsWith("openspec-") && name !== "openspec-patch"),
  );
  const oldNames = [...generated].sort().join("\n");
  if ([...after].sort().join("\n") !== oldNames)
    fail(
      "check-openspec-generated",
      "drift",
      "generated skill set changed",
      "run bunx --bun openspec update --force and review the output",
    );
  for (const name of generated) {
    const compare = Bun.spawnSync(["diff", "-rq", join(snapshots, name), join(skillsDir, name)], {
      cwd: root,
    });
    if (compare.exitCode !== 0)
      fail(
        "check-openspec-generated",
        "drift",
        compare.stdout.toString().trim(),
        "run bunx --bun openspec update --force and review the output",
      );
  }
  if (
    existsSync(join(temp, ".openspec-target")) &&
    Bun.spawnSync(["cmp", "-s", join(temp, ".openspec-target"), target]).exitCode !== 0
  )
    fail(
      "check-openspec-generated",
      "target",
      ".openspec-target changed",
      "restore the generated target or update OpenSpec configuration",
    );
  const untracked = Bun.spawnSync(
    [
      "git",
      "ls-files",
      "--others",
      "--exclude-standard",
      "--",
      ".agents/skills/openspec",
      ".agents/skills/openspec-*",
    ],
    { cwd: root },
  )
    .stdout.toString()
    .trim();
  if (
    untracked &&
    Bun.spawnSync(
      ["git", "ls-files", "--", ".agents/skills/openspec", ".agents/skills/openspec-*"],
      { cwd: root },
    )
      .stdout.toString()
      .trim() === ""
  )
    console.warn(
      "check-openspec-generated: OpenSpec files are not tracked yet; drift is checked against this working tree",
    );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
