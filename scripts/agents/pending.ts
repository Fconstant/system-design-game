// pending.ts: the local queue of what a conversation still needs from its reader.
// Not tracked by Git: one folder per session under .tmp/pending/ of the worktree, one file per
// item. Rules for agents: docs/agents/reporting.md ("The queue of what waits on the reader").
//   bun scripts/agents/pending.ts <command>   (bun run pending <command>; help lists the commands)
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const USAGE = `Usage: pending.ts <command>
  add --topic <topic> --title <one line> [--body <text> | --body -]   (- reads the body from stdin)
  next             prints the queue line and the first open item
  count            prints only the queue line (nothing if the session never had an item)
  list             lists the open items
  done [<n>]       resolves the first open item, or item <n>
  sessions         lists the other sessions of this worktree that still have open items
  adopt <session>  moves the open items of another session here (a resumed conversation)

Session: $PENDING_SESSION, else $CLAUDE_CODE_SESSION_ID, else $ORCA_AGENT_SESSION_ID, else the branch.
Folder: $PENDING_DIR, else .tmp/pending/ at the top of the worktree.`;

function die(message: string): never {
  process.stderr.write(`pending.ts: ${message}\n`);
  process.exit(1);
}

function slug(text: string): string {
  return Buffer.from(text, "utf8")
    .toString("latin1")
    .replace(/[^A-Za-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-/, "")
    .replace(/-$/, "")
    .slice(0, 80);
}

function git(...args: string[]): string | null {
  const result = Bun.spawnSync(["git", ...args], { stderr: "ignore" });
  return result.exitCode === 0 ? result.stdout.toString().trim() : null;
}

const branch = (): string => git("branch", "--show-current") ?? "";

/** Local time as `date +%FT%T%z` prints it. */
function stamp(): string {
  const d = new Date();
  const p = (n: number) => String(Math.abs(n)).padStart(2, "0");
  const off = -d.getTimezoneOffset();
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}${off < 0 ? "-" : "+"}${p(Math.trunc(off / 60))}${p(off % 60)}`;
}

const ROOT =
  process.env.PENDING_DIR ||
  join(git("rev-parse", "--show-toplevel") ?? process.cwd(), ".tmp/pending");

function sessionKey(): string {
  const env = process.env;
  const key = env.PENDING_SESSION || env.CLAUDE_CODE_SESSION_ID || env.ORCA_AGENT_SESSION_ID;
  return slug(key || `branch-${branch()}`);
}

const sessionDir = (): string => join(ROOT, sessionKey());

const ITEM = /^[0-9]+-.*\.md$/;

function items(dir: string): string[] {
  try {
    return readdirSync(dir)
      .filter((f) => ITEM.test(f))
      .sort();
  } catch {
    return [];
  }
}

const num = (file: string): number => Number.parseInt(file.slice(0, file.indexOf("-")), 10);
const pad = (n: number): string => String(n).padStart(2, "0");

function nextNum(dir: string): number {
  let max = 0;
  for (const f of [...items(dir), ...items(join(dir, "done"))]) max = Math.max(max, num(f));
  return max + 1;
}

function writeMeta(dir: string): void {
  mkdirSync(join(dir, "done"), { recursive: true });
  writeFileSync(join(dir, "_meta"), `branch=${branch()}\nupdated=${stamp()}\n`);
}

// Item layout: line 1 topic, 2 branch, 3 added, 4 title, 5 ---, then the body.
function header(file: string): { topic: string; title: string; body: string } {
  const lines = readFileSync(file, "utf8").split("\n");
  return {
    topic: (lines[0] ?? "").replace(/^topic: /, ""),
    title: (lines[3] ?? "").replace(/^title: /, ""),
    body: lines.slice(5).join("\n"),
  };
}

function count(): void {
  const dir = sessionDir();
  const open = items(dir).length;
  const done = items(join(dir, "done")).length;
  const total = open + done;
  if (total === 0) return;
  console.log(
    open === 0
      ? `Queue: all resolved (${total}/${total})`
      : `Queue: ${done}/${total} resolved, ${open} left`,
  );
}

async function add(args: string[]): Promise<void> {
  let topic = "general";
  let title = "";
  let body = "";
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i] as string;
    const value = args[i + 1];
    if (!["--topic", "--title", "--body"].includes(flag)) die(`unknown argument: ${flag}`);
    if (!value) die(`${flag} needs a value`);
    if (flag === "--topic") topic = value;
    else if (flag === "--title") title = value;
    else body = value;
  }
  if (!title) die("--title is required");
  if (body === "-") body = (await Bun.stdin.text()).replace(/\n+$/, "");
  const dir = sessionDir();
  writeMeta(dir);
  const n = nextNum(dir);
  const file = join(dir, `${pad(n)}-${slug(title).slice(0, 40)}.md`);
  writeFileSync(
    file,
    `topic: ${topic}\nbranch: ${branch()}\nadded: ${stamp()}\ntitle: ${title}\n---\n${body}\n`,
  );
  console.log(`ok: item ${n} (${topic})`);
}

function next(): void {
  const dir = sessionDir();
  const file = items(dir)[0];
  count();
  if (!file) {
    console.log("Nothing pending.");
    return;
  }
  const item = header(join(dir, file));
  console.log(`\nItem ${num(file)} | ${item.topic} | ${item.title}\n`);
  process.stdout.write(item.body);
}

function list(): void {
  const dir = sessionDir();
  for (const file of items(dir)) {
    const item = header(join(dir, file));
    console.log(`${num(file)} | ${item.topic} | ${item.title}`);
  }
}

function done(id: string | undefined): void {
  const dir = sessionDir();
  const open = items(dir);
  const file = id ? open.find((f) => f.startsWith(`${pad(Number.parseInt(id, 10))}-`)) : open[0];
  if (!file) die(`no open item${id ? ` numbered ${id}` : ""}`);
  appendFileSync(join(dir, file), `resolved: ${stamp()}\n`);
  renameSync(join(dir, file), join(dir, "done", file));
  console.log(`ok: item ${num(file)} resolved`);
  count();
}

function sessions(): void {
  const current = sessionKey();
  let entries: string[] = [];
  try {
    entries = readdirSync(ROOT, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
  } catch {}
  for (const key of entries) {
    if (key === current) continue;
    const open = items(join(ROOT, key)).length;
    if (open === 0) continue;
    let meta = "";
    try {
      meta = readFileSync(join(ROOT, key, "_meta"), "utf8").match(/^branch=(.*)$/m)?.[1] ?? "";
    } catch {}
    console.log(`${key} | ${open} open | ${meta}`);
  }
}

function adopt(session: string | undefined): void {
  if (!session) die("adopt needs a session");
  const src = join(ROOT, slug(session));
  if (!existsSync(src)) die(`session not found: ${session}`);
  const dir = sessionDir();
  if (src === dir) die("that is this session");
  writeMeta(dir);
  for (const file of items(src)) {
    renameSync(
      join(src, file),
      join(dir, `${pad(nextNum(dir))}-${file.slice(file.indexOf("-") + 1)}`),
    );
  }
  console.log(`ok: open items of ${session} moved to this session`);
  count();
}

const [command = "help", ...rest] = process.argv.slice(2);
switch (command) {
  case "add":
    await add(rest);
    break;
  case "next":
    next();
    break;
  case "count":
    count();
    break;
  case "list":
    list();
    break;
  case "done":
    done(rest[0]);
    break;
  case "sessions":
    sessions();
    break;
  case "adopt":
    adopt(rest[0]);
    break;
  case "help":
  case "-h":
  case "--help":
    console.log(USAGE);
    break;
  default:
    process.stderr.write(`${USAGE}\n`);
    process.exit(2);
}
