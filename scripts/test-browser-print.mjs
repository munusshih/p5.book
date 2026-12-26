import assert from "node:assert/strict";
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
const browser = await chromium.launch();
const dir = mkdtempSync(tmpdir() + "/p5print-");
try {
  for (const size of [
    [130, 180],
    [127, 203.2],
    [140, 200],
    [50.8, 228.6],
  ]) {
    const p = await browser.newPage();
    for (const path of [
      "test/lib/p5.min.js",
      "test/lib/jspdf.umd.min.js",
      "p5.book.js",
    ])
      await p.addScriptTag({ path });
    await p.evaluate(([w, h]) => {
      window.print = () => (window.printRequested = true);
      new p5((p) => {
        p.setup = () => {
          window.book = p.createBook(w, h, 32, "mm");
          book.setDPI(85);
          book.setBleed(3, "mm");
          book.setSpread(true, false);
        };
        p.draw = () => {
          p.background(250);
          p.noStroke();
          p.fill(30);
          p.textSize(22);
          p.text("P" + book.pageNumber, 4, 55);
          p.fill("red");
          p.circle(10, 100, 14);
          const ctx = p.drawingContext;
          ctx.beginPath();
          ctx.moveTo(5, 68);
          ctx.lineTo(45, 68);
          ctx.stroke();
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, 35, 110);
          ctx.clip();
          ctx.fillRect(5, 90, 44, 8);
          ctx.restore();
          book.addPage();
        };
      });
    }, size);
    await p.locator("#p5book-next").click();
    assert.equal(await p.locator("#p5book-page-select").inputValue(), "1");
    assert.equal(await p.locator(".p5book-toolbar button").filter({ hasText: /print/i }).count(), 1);
    await p.locator("#p5book-btn-print").click();
    await p.waitForFunction(() => window.printRequested);
    const path = dir + "/print.pdf";
    await p.pdf({ path, preferCSSPageSize: true, printBackground: true });
    const pages = execFileSync("pdftotext", ["-raw", path, "-"], {
      encoding: "utf8",
    })
      .split("\f")
      .slice(0, -1)
      .map((s) => s.trim());
    console.log(size, pages.length, pages.slice(0, 3));
    assert.deepEqual(
      pages,
      Array.from({ length: 32 }, (_, i) => "P" + (i + 1)),
    );
    await p.close();
  }
} finally {
  await browser.close();
  rmSync(dir, { recursive: true });
}
