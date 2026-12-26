import { chromium } from "playwright";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
const out = resolve(process.argv[2]),
  slug = "vanity-fair-version-final-puppet";
const src = fs.readFileSync(out + "/source.js", "utf8");
fs.mkdirSync(out + "/cache", { recursive: true });

let hits = 0,
  misses = 0;
const browser = await chromium.launch();
try {
  const p = await browser.newPage();
  p.on("console", (m) => {
    if (m.type() === "error" || m.text().startsWith("PRINT"))
      console.log(m.text().slice(0, 300));
  });
  p.on("pageerror", console.error);
  await p.exposeFunction("poseCache", (key, value) => {
    const file =
      out +
      "/cache/" +
      createHash("sha256")
        .update(src + key)
        .digest("hex");
    if (value) {
      misses++;
      fs.writeFileSync(file, JSON.stringify(value));
    } else if (fs.existsSync(file)) {
      hits++;
      return JSON.parse(fs.readFileSync(file));
    }
  });
  // The frozen print edition matches the original 1,116-page layout.
  const edition = fs.readFileSync(out + "/print-source.js", "utf8");
  await p.route("**/sketch.js", (r) =>
    r.fulfill({ body: edition, contentType: "application/javascript" }),
  );
  await p.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (document.querySelector("output")) {
        window.readerAt = performance.now();
        observer.disconnect();
      }
    });
    observer.observe(document, { subtree: true, childList: true });
  });
  await p.goto("http://127.0.0.1:18497/test/" + slug + "/");
  await p.waitForFunction(() => window.printReady, null, { timeout: 1200000 });
  const audit = await p.evaluate(() => window.VanityFairBook.audit);
  const timing = await p.evaluate(() => ({
    readyMs: performance.now(),
    readerMs: window.readerAt,
  }));
  console.log(audit, timing, hits, misses);
  if (!audit.sourceOrderVerified || audit.physicalPages !== 1116)
    throw Error("Edition changed");
  fs.writeFileSync(
    out + "/timing.json",
    JSON.stringify({ ...timing, hits, misses }),
  );
  if (!process.argv.includes("--layout-only")) {
    fs.writeFileSync(
      out + "/audit-" + audit.physicalPages + ".json",
      JSON.stringify(audit, null, 2),
    );

    await import("./puppet-pages.mjs").then((m) => m.capture(p, out, audit));
  }
} finally {
  await browser.close();
}
