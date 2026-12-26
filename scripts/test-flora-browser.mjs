import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { resolve } from "node:path";
// Serve ../p5-book-flora on 127.0.0.1:18497. Use the local library and
// configure the sketches for individual page export. Chromium prints the
// prepared document through its PDF API.
import assert from "node:assert/strict";
const out = resolve(process.argv[2]);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  for (const slug of process.argv.slice(3)) {
    const p = await browser.newPage();
    try {
      const errors = [];
      p.on("pageerror", (e) => {
        errors.push(e.message);
        console.log(e.stack.slice(0, 400));
      });
      p.on("console", (m) => {
        if (m.type() === "error") console.log(m.text().slice(0, 160));
      });
      await p.route("**/p5.book.js*", (r) =>
        r.fulfill({ path: resolve("p5.book.js") }),
      );
      await p.route("**/sketch.js*", async route => {
        const response = await route.fetch();
        const body = (await response.text()).replace(/\.setSpread\(\s*true\s*\)/g, ".setSpread(true, false)");
        await route.fulfill({ response, body });
      });
      await p.addInitScript(() => {
        window.print = () => (window.printRequested = true);
        // Count the main canvas independently, excluding spine, bleed and
        // offscreen measuring canvases. No sketch or book API changes.
        window.drawnText = [];
        const original = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (...args) {
          if (window.drawingContext === this && Object.hasOwn(this, "fillText"))
            window.drawnText.push(String(args[0]));
          return original.apply(this, args);
        };
      });
      const start = Date.now();
      await p.goto("http://127.0.0.1:18497/test/" + slug + "/", {
        waitUntil: "domcontentloaded",
      });
      const status = p.locator(".p5book-render-status");
      await p.waitForSelector(".p5book-viewer", { timeout: 180000 });
      console.log(slug, "viewer", Date.now() - start);
      if (await status.count()) {
        if ((await p.locator("#p5book-mode-sel").inputValue()) === "grid")
          await p.locator(".p5book-grid-item").first().click();
        await p.locator("#p5book-next").click({ timeout: 60000 });
        console.log(
          "flipped",
          await status.textContent(),
          await p.locator("#p5book-page-select").inputValue(),
          Date.now() - start,
        );
        assert.equal(await p.locator("#p5book-page-select").inputValue(), "1");
        assert.ok(await p.locator("#p5book-btn-download").isDisabled());
        await p.screenshot({ path: out + "/" + slug + "-early.png" });
      }
      await p.waitForSelector("#p5book-btn-download:enabled", {
        timeout: 300000,
      });
      console.log(
        "complete",
        Date.now() - start,
        await status.allTextContents(),
        errors.length,
      );
      assert.deepEqual(errors, []);
      if (!(await p.evaluate(() => window.drawnText.length))) {
        console.log("no live text");
        continue;
      }
      await p.locator("#p5book-btn-print").click();
      await p.waitForFunction(() => window.printRequested, null, {
        timeout: 180000,
      });
      const info = await p.evaluate(() => {
        const sheets = [...document.querySelectorAll("#p5book-paper>svg")];
        return sheets.map((s) => s.textContent);
      });
      fs.writeFileSync(out + "/" + slug + ".json", JSON.stringify(info));
      console.log(
        "sheets",
        info.length,
        "with text",
        info.filter(Boolean).length,
      );
      const path = out + "/" + slug + ".pdf";
      await p.pdf({
        path,
        preferCSSPageSize: true,
        printBackground: true,
        timeout: 300000,
      });
      const extracted = execFileSync("pdftotext", ["-raw", path, "-"], {
        encoding: "utf8",
        maxBuffer: 32 * 1024 * 1024,
      })
        .split("\f")
        .slice(0, -1);
      assert.equal(extracted.length, info.length);
      const normalize = (t) => t.normalize("NFKC").replace(/\s/gu, "");
      const drawn = await p.evaluate(() => window.drawnText.join(""));
      console.log(
        "main canvas",
        normalize(drawn).length,
        "matching",
        normalize(drawn) === normalize(info.join("")),
      );
      const different = info.flatMap((s, i) =>
        normalize(s) === normalize(extracted[i]) ? [] : [i + 1],
      );
      console.log(
        "text mismatches",
        different.length,
        "characters",
        normalize(extracted.join("")).length,
      );
      assert.deepEqual(different, []);
      console.log(
        execFileSync("pdfinfo", [path], { encoding: "utf8" }).match(
          /Pages:.*|Page size:.*|File size:.*/g,
        ),
      );
      console.log(
        execFileSync("pdffonts", [path], { encoding: "utf8" }).slice(0, 360),
      );
    } catch (e) {
      console.log(slug, e.message.slice(0, 360));
      process.exitCode = 1;
    } finally {
      await p.close();
    }
  }
} finally {
  await browser.close();
}
