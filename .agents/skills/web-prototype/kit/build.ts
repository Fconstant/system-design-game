// Bundle the local React prototype into a standalone directory with Bun's built-in bundler.
import { mkdir } from "node:fs/promises";

const result = await Bun.build({
  entrypoints: ["proto.tsx"],
  outdir: "dist",
  target: "browser",
  splitting: true,
  minify: false,
  sourcemap: "external",
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}
await mkdir("dist", { recursive: true });
console.log("Built prototype in dist/");
