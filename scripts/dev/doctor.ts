// Check required and recommended local development tools without modifying the machine.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { findGitleaks } from "../lib/gitleaks.ts";
import { repoRoot } from "../lib/repo.ts";

const root = repoRoot();
const mode = process.argv[2] ?? "all";
const only = process.argv[3];
if (!new Set(["required", "report", "all"]).has(mode)) {
  console.error("Usage: doctor.ts <required|report|all> [item]");
  process.exit(2);
}
type Check = {
  level: "required" | "recommended";
  item: string;
  status: "OK" | "FAIL" | "WARN";
  detail: string;
  fix?: string;
};
const results: Check[] = [];
function record(
  level: Check["level"],
  item: string,
  status: Check["status"],
  detail: string,
  fix?: string,
) {
  results.push({ level, item, status, detail, fix });
}
const rootPath = process.env.DEV_REPO_ROOT ?? root;
if (/^(MINGW|MSYS|CYGWIN)/i.test(process.platform))
  record("required", "system", "FAIL", "native Windows is not supported", "use WSL or macOS");
else if (
  process.platform === "linux" &&
  /microsoft/i.test(readFileSync("/proc/sys/kernel/osrelease", "utf8")) &&
  rootPath.startsWith("/mnt/")
)
  record(
    "required",
    "system",
    "FAIL",
    `checkout ${rootPath} is on the Windows filesystem`,
    "clone it inside the Linux filesystem",
  );
else record("required", "system", "OK", process.platform);
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const wanted = String(pkg.packageManager ?? "").replace(/^bun@/, "");
const bun = Bun.spawnSync(["bun", "--version"]);
const found = bun.exitCode === 0 ? bun.stdout.toString().trim() : "";
if (found === wanted) record("required", "bun", "OK", `bun ${found}`);
else
  record(
    "required",
    "bun",
    "FAIL",
    `bun ${found || "not found"}, expected ${wanted}`,
    "install or upgrade Bun to the packageManager version in package.json",
  );
const gh = Bun.which("gh");
if (!gh)
  record("required", "gh", "FAIL", "gh not found", "install GitHub CLI and run gh auth login");
else {
  const auth = Bun.spawnSync([gh, "auth", "status"]);
  record(
    "required",
    "gh",
    auth.exitCode === 0 ? "OK" : "FAIL",
    auth.exitCode === 0 ? `logged in (${gh})` : "not logged in",
    "run gh auth login",
  );
}
if (mode !== "required") {
  const openspecPackage = join(root, "node_modules/@fission-ai/openspec/package.json");
  const version = existsSync(openspecPackage)
    ? (JSON.parse(readFileSync(openspecPackage, "utf8")).version as string)
    : "";
  const spec = version
    ? Bun.spawnSync(["bunx", "--bun", "openspec", "--version"], { cwd: root })
    : null;
  const specVersion = spec?.stdout.toString().trim() ?? "";
  record(
    "required",
    "deps",
    version && version === wantedOpenSpec(pkg) && specVersion === version ? "OK" : "FAIL",
    `openspec ${specVersion || "not installed"}`,
    "run bun install --frozen-lockfile",
  );
}
const hooks = Bun.spawnSync(["git", "config", "--get", "core.hooksPath"], { cwd: root });
record(
  "recommended",
  "hooks",
  hooks.stdout.toString().trim() === ".githooks" ? "OK" : "WARN",
  hooks.stdout.toString().trim() || "not configured",
  "run bun run setup",
);
record(
  "recommended",
  "gitleaks",
  findGitleaks() ? "OK" : "WARN",
  findGitleaks() ? "pinned version available" : "not installed",
  "run bun run setup",
);
const global = Bun.which("openspec");
record(
  "recommended",
  "openspec-global",
  global ? "OK" : "OK",
  global ? `${global} (project uses pinned local version)` : "none on PATH",
);
for (const check of results.filter(
  (item) => (!only || item.item === only) && (mode !== "required" || item.level === "required"),
)) {
  if (check.status !== "OK")
    console.error(
      `${check.status} ${check.level} ${check.item}: ${check.detail}${check.fix ? `; ${check.fix}` : ""}`,
    );
  else console.log(`${check.status} ${check.level} ${check.item}: ${check.detail}`);
}
if (
  mode !== "report" &&
  results.some(
    (item) => item.level === "required" && item.status === "FAIL" && (!only || item.item === only),
  )
)
  process.exit(1);
function wantedOpenSpec(manifest: { devDependencies?: Record<string, string> }): string {
  return manifest.devDependencies?.["@fission-ai/openspec"] ?? "";
}
