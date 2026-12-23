import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const runtimeRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(runtimeRoot, "..");
const externalRoot = path.join(repoRoot, "external-modules");

const dataDir =
  process.env.TASSEL_DATA_DIR ||
  path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "TasselNCM");
const deployModulesRoot = path.join(dataDir, "modules");

if (!fs.existsSync(externalRoot)) {
  console.log("[build-external] No external-modules directory found; skipping.");
  process.exit(0);
}

const entries = fs
  .readdirSync(externalRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

let builtCount = 0;
for (const name of entries) {
  const modDir = path.join(externalRoot, name);
  const manifestPath = path.join(modDir, "manifest.json");
  const entryTs = path.join(modDir, "src", "index.ts");
  if (!fs.existsSync(manifestPath) || !fs.existsSync(entryTs)) {
    continue;
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const distDir = path.join(modDir, "dist");
  const outfile = path.join(distDir, "index.js");
  fs.mkdirSync(distDir, { recursive: true });

  await esbuild.build({
    entryPoints: [entryTs],
    outfile,
    bundle: true,
    format: "iife",
    globalName: "__tasselModuleExport",
    footer: {
      js: "return (__tasselModuleExport && __tasselModuleExport.default) ? __tasselModuleExport.default : __tasselModuleExport;",
    },
    target: ["chrome91"],
    minify: false,
    sourcemap: false,
  });

  const targetDir = path.join(deployModulesRoot, manifest.id || name);
  fs.mkdirSync(path.join(targetDir, "dist"), { recursive: true });
  fs.copyFileSync(manifestPath, path.join(targetDir, "manifest.json"));
  fs.copyFileSync(outfile, path.join(targetDir, "dist", "index.js"));

  const styleSrc = path.join(modDir, "style.css");
  if (fs.existsSync(styleSrc)) {
    fs.copyFileSync(styleSrc, path.join(targetDir, "style.css"));
  }

  const bytes = fs.statSync(outfile).size;
  console.log(`[build-external] Built & deployed ${manifest.id || name} (${bytes} bytes) -> ${targetDir}`);
  builtCount += 1;
}

console.log(`[build-external] Done (${builtCount} module(s)).`);
