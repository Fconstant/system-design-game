// Prints area=true|false for each CI validation area, given the changed paths on stdin
// (one per line). --all marks every area as changed. A path matching SHARED changes every area.

/** Each area and the path patterns that select it (`*` matches anything, `/` included). */
const AREAS: Record<string, string[]> = {
  docs: ["openspec/**", ".agents/**", "*.md", "scripts/docs/**"],
  scripts: ["scripts/**", ".githooks/**"],
};
const SHARED = [
  ".github/workflows/*",
  ".github/actions/*",
  "package.json",
  "bun.lock",
  "tsconfig.json",
  "biome.json",
];

const matches = (path: string, patterns: string[]) =>
  patterns.some((pattern) => new Bun.Glob(pattern).match(path));

const names = Object.keys(AREAS);
const changed = new Set<string>();
if (process.argv[2] === "--all") {
  for (const area of names) changed.add(area);
} else {
  const paths = (await Bun.stdin.text()).split("\n").filter(Boolean);
  for (const path of paths) {
    if (matches(path, SHARED)) for (const area of names) changed.add(area);
    for (const area of names) if (matches(path, AREAS[area] ?? [])) changed.add(area);
  }
}
for (const area of names) console.log(`${area}=${changed.has(area)}`);
