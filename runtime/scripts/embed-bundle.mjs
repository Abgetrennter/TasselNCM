import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const runtimeRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(runtimeRoot, "..");
const entryFile = path.join(runtimeRoot, "src", "index.ts");
const distDir = path.join(runtimeRoot, "dist");
const bundleFile = path.join(distDir, "runtime.bundle.js");
const generatedHeader = path.join(repoRoot, "native", "generated", "runtime_bundle.h");

await esbuild.build({
  entryPoints: [entryFile],
  outfile: bundleFile,
  bundle: true,
  format: "iife",
  target: ["chrome91"],
  minify: false,
  sourcemap: false,
});

const bytes = fs.readFileSync(bundleFile);
const lines = [];
const perLine = 16;
for (let i = 0; i < bytes.length; i += perLine) {
  const slice = Array.from(bytes.subarray(i, i + perLine))
    .map((b) => `0x${b.toString(16).padStart(2, "0")}`)
    .join(", ");
  lines.push(`    ${slice},`);
}

const header = `#pragma once

#include <cstddef>
#include <string_view>

namespace tassel::generated {

inline constexpr unsigned char kRuntimeBundleBytes[] = {
${lines.join("\n")}
};

inline std::string_view runtimeBundleJs() noexcept {
    return std::string_view(
        reinterpret_cast<const char*>(kRuntimeBundleBytes),
        sizeof(kRuntimeBundleBytes));
}

} // namespace tassel::generated
`;

fs.mkdirSync(path.dirname(generatedHeader), { recursive: true });
fs.writeFileSync(generatedHeader, header, "utf8");
console.log(
  `[embed-bundle] Built ${bundleFile} (${bytes.length} bytes) -> ${generatedHeader}`,
);
