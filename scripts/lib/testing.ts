// Helpers for the script tests (`bun test scripts`): throwaway directories and Git repositories,
// and running a command with its combined output.
import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** The repository this test file belongs to (the scripts under test live here). */
export const sourceRoot = realpathSync(join(import.meta.dir, "../.."));

export interface RunResult {
  code: number;
  /** stdout and stderr, in that order. */
  out: string;
  stdout: string;
  stderr: string;
}

/** Runs a command to completion; never throws on a non-zero exit. */
export function run(
  cmd: string[],
  options: { cwd?: string; env?: Record<string, string | undefined>; stdin?: string } = {},
): RunResult {
  const result = Bun.spawnSync(cmd, {
    cwd: options.cwd,
    env: { ...process.env, ...options.env },
    stdin: options.stdin === undefined ? "ignore" : Buffer.from(options.stdin),
  });
  const stdout = result.stdout.toString();
  const stderr = result.stderr.toString();
  return { code: result.exitCode ?? 1, out: stdout + stderr, stdout, stderr };
}

/** Runs a command and throws with its output when it fails: for test setup steps. */
export function must(cmd: string[], options: Parameters<typeof run>[1] = {}): string {
  const result = run(cmd, options);
  if (result.code !== 0) throw new Error(`${cmd.join(" ")} exited ${result.code}:\n${result.out}`);
  return result.stdout;
}

/**
 * A throwaway directory in its physical form (on macOS /var is /private/var, which git reports).
 * Call `remove()` in afterEach/afterAll.
 */
export function sandbox(): { dir: string; remove: () => void } {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "sdg-test-")));
  return { dir, remove: () => rmSync(dir, { recursive: true, force: true }) };
}

/** `git init` on main with a test identity and one empty commit unless `empty`. */
export function initRepo(dir: string, { empty = false } = {}): void {
  must(["git", "init", "-q", "-b", "main", dir]);
  must(["git", "config", "user.email", "t@example.test"], { cwd: dir });
  must(["git", "config", "user.name", "t"], { cwd: dir });
  must(["git", "config", "commit.gpgsign", "false"], { cwd: dir });
  if (!empty)
    must(["git", "commit", "-q", "--allow-empty", "-m", "chore(test): initial"], { cwd: dir });
}
