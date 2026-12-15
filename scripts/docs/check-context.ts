// Keep the agent entry points concise and ensure their relative Markdown links resolve.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { repoRoot } from "../lib/repo.ts";

const root = repoRoot();
const errors: string[] = [];
const wordLimit: Record<string, number> = { "AGENTS.md": 3000, "CONTEXT.md": 800 };
for (const [file, limit] of Object.entries(wordLimit)) {
  const path = join(root, file);
  if (!statSync(path, { throwIfNoEntry: false })?.isFile()) {
    errors.push(`${file} is missing`);
    continue;
  }
  const text = readFileSync(path, "utf8");
  const count = text.trim().split(/\s+/).filter(Boolean).length;
  if (count > limit) errors.push(`${file} has ${count} words; limit is ${limit}`);
}
function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : markdownFiles(path);
    return extname(entry.name) === ".md" ? [path] : [];
  });
}
const dirs = ["docs", ".agents", "openspec"];
const files = [
  join(root, "AGENTS.md"),
  join(root, "CONTEXT.md"),
  ...dirs.flatMap((dir) => {
    const path = join(root, dir);
    return statSync(path, { throwIfNoEntry: false })?.isDirectory() ? markdownFiles(path) : [];
  }),
];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const link = (match[1] ?? "").split(/[ #]/, 1)[0] ?? "";
    if (!link || /^(https?:|mailto:|#)/.test(link)) continue;
    const target = resolve(dirname(file), decodeURIComponent(link));
    if (!statSync(target, { throwIfNoEntry: false }))
      errors.push(`${file.slice(root.length + 1)}: broken link ${link}`);
  }
}
for (const error of errors) console.error(`check-context: ${error}`);
if (errors.length) process.exit(1);
