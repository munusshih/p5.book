import { build, context } from "esbuild";
import { readFileSync } from "fs";

const watch = process.argv.includes("--watch");
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const banner = readFileSync("src-lib/BANNER", "utf8").trim().replace("{{version}}", version);

const notices = ["d3-array", "d3-contour", "internmap", "simplify-js", "fonteditor-core"]
  .map(name => `/*! ${name}\n${readFileSync(`node_modules/${name}/LICENSE`, "utf8").trim()}\n*/`)
  .join("\n");

export const config = {
  entryPoints: ["src-lib/index.js"],
  bundle: true,
  platform: "browser",
  format: "iife",
  outfile: "p5.book.js",
  banner: { js: banner },
  footer: { js: notices },
  // Keep lib:watch readable. Minify whitespace, syntax and identifiers for distribution.
  minify: !watch,
  // import './viewer.css' in viewer.js is bundled as an inlined text string
  loader: { ".css": "text" },
};

// Importing this config from Astro must not start a second build.
if (process.argv[1] && new URL(process.argv[1], "file:").href === import.meta.url) {
  if (watch) {
    const ctx = await context({ ...config, logLevel: "info" });
    await ctx.watch();
    console.log("watching src-lib/ for changes…");
    for (const signal of ["SIGINT", "SIGTERM"]) {
      process.once(signal, async () => { await ctx.dispose(); process.exit(); });
    }
  } else {
    await build(config);
  }
}
