#!/usr/bin/env node
/**
 * Render ONLY the static public informational SSR routes (/, /methodology,
 * /privacy, /terms) into dist-aeo/ so scripts/compile_md_mirrors.py and
 * scripts/aeo_build_linter.py can compile Markdown mirrors, llms.txt, and
 * kv_upload.json without touching public/ or including intake/saved-plan pages.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const distAeo = join(repoRoot, "dist-aeo");
const bundle = join(tmpdir(), `aeo-public-site-${process.pid}.mjs`);

await build({
  absWorkingDir: repoRoot,
  entryPoints: ["./src/ui/static-site.ts"],
  bundle: true,
  format: "esm",
  platform: "neutral",
  outfile: bundle,
  logLevel: "info",
});

const site = await import(pathToFileURL(bundle).href);

rmSync(distAeo, { recursive: true, force: true });
mkdirSync(distAeo, { recursive: true });

const pages = site.aeoPublicPages();
for (const page of pages) {
  const target = join(distAeo, page.path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, page.html, "utf8");
}

rmSync(bundle, { force: true });
console.log(`render-aeo-public: wrote ${pages.length} public informational page(s) to dist-aeo/`);
