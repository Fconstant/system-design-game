// Helpers every repository script shares: the checkout root and the one error format,
// `<script> [<kind>]: <problem>; <fix>`, so an agent reads what failed and what to do next.

/** The root of the Git checkout the process runs in (not of this file: tests run copies in sandboxes). */
export function repoRoot(cwd = process.cwd()): string {
  const result = Bun.spawnSync(["git", "rev-parse", "--show-toplevel"], { cwd });
  if (result.exitCode !== 0) {
    process.stderr.write(
      `repo [git]: ${cwd} is not inside a Git checkout; run the script from the repository\n`,
    );
    process.exit(1);
  }
  return result.stdout.toString().trim();
}

/** Prints `<script> [<kind>]: <problem>; <fix>` to stderr and exits 1. */
export function fail(script: string, kind: string, problem: string, fix: string): never {
  process.stderr.write(`${script} [${kind}]: ${problem}; ${fix}\n`);
  process.exit(1);
}

/** Prints a warning to stderr, yellow on a terminal. */
export function warn(message: string): void {
  const text = `warning: ${message}`;
  process.stderr.write(process.stderr.isTTY ? `\x1b[33m${text}\x1b[0m\n` : `${text}\n`);
}
