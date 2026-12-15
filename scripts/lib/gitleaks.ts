// Locate or install the repository-pinned gitleaks release; the pre-commit hook stays offline.
import { chmodSync, existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { arch, homedir, platform } from "node:os";
import { join } from "node:path";

export const GITLEAKS_VERSION = "8.30.1";
const cache = join(
  process.env.XDG_CACHE_HOME || join(homedir(), ".cache"),
  "system-design-game",
  `gitleaks-${GITLEAKS_VERSION}`,
);
const cachedBinary = join(cache, "gitleaks");

function valid(path: string): boolean {
  const result = Bun.spawnSync([path, "version"]);
  return result.exitCode === 0 && result.stdout.toString().trim() === GITLEAKS_VERSION;
}

export function findGitleaks(): string | null {
  const pathBinary = Bun.which("gitleaks");
  if (pathBinary && valid(pathBinary)) return pathBinary;
  return existsSync(cachedBinary) && valid(cachedBinary) ? cachedBinary : null;
}

export async function ensureGitleaks(): Promise<string> {
  const found = findGitleaks();
  if (found) return found;
  const os = platform() === "darwin" ? "darwin" : platform() === "linux" ? "linux" : "";
  const cpu = arch() === "x64" ? "x64" : ["arm64", "aarch64"].includes(arch()) ? "arm64" : "";
  if (!os || !cpu) throw new Error(`No gitleaks release for ${platform()} ${arch()}`);
  const archive = `gitleaks_${GITLEAKS_VERSION}_${os}_${cpu}.tar.gz`;
  const base = `https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}`;
  const [tarResponse, sumsResponse] = await Promise.all([
    fetch(`${base}/${archive}`),
    fetch(`${base}/gitleaks_${GITLEAKS_VERSION}_checksums.txt`),
  ]);
  if (!tarResponse.ok || !sumsResponse.ok)
    throw new Error(`Could not download gitleaks ${GITLEAKS_VERSION}`);
  const bytes = new Uint8Array(await tarResponse.arrayBuffer());
  const sums = await sumsResponse.text();
  const expected = sums
    .split("\n")
    .find((line) => line.trim().endsWith(` ${archive}`))
    ?.trim()
    .split(/\s+/)[0];
  if (!expected) throw new Error(`No checksum for ${archive}`);
  const actual = new Bun.CryptoHasher("sha256").update(bytes).digest("hex");
  if (actual !== expected) throw new Error(`Checksum mismatch for ${archive}`);
  mkdirSync(cache, { recursive: true });
  const temp = join(cache, `.download-${process.pid}.tar.gz`);
  const unpacked = join(cache, `.gitleaks-${process.pid}`);
  try {
    writeFileSync(temp, bytes);
    mkdirSync(unpacked, { recursive: true });
    const result = Bun.spawnSync(["tar", "-xzf", temp, "-C", unpacked, "gitleaks"]);
    if (result.exitCode !== 0)
      throw new Error(`Could not unpack gitleaks: ${result.stderr.toString()}`);
    const extracted = join(unpacked, "gitleaks");
    if (!valid(extracted)) throw new Error("Downloaded gitleaks has the wrong version");
    chmodSync(extracted, 0o755);
    renameSync(extracted, cachedBinary);
  } finally {
    rmSync(temp, { force: true });
    rmSync(unpacked, { recursive: true, force: true });
  }
  return cachedBinary;
}
