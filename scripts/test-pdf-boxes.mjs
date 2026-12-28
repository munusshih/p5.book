// Run after npm run lib:build. Inspect explicit page entries, not the defaults PDF readers infer.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PDFDocument, PDFName } from "pdf-lib";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const [spread, marks, bleed] of [
    [false, false, 0.125],
    [false, true, 0.125],
    [true, false, 0.125],
    [true, true, 0.125],
    [true, false, 0],
  ]) {
    const page = await browser.newPage();
    for (const path of ["test/lib/p5.min.js", "test/lib/jspdf.umd.min.js", "p5.book.js"])
      await page.addScriptTag({ path });
    await page.evaluate(({ spread, marks, bleed }) => {
      new p5((p) => {
        p.setup = () => {
          const book = p.createBook(4, 6, 4, { printDPI: 96 });
          window.book = book;
          book._showViewer = () => {};
          book.setBleed(bleed, "in");
          book.setCropMarks(marks);
          book.setExportSpread(spread);
        };
        p.draw = () => {
          p.background(255);
          p.fill(0);
          p.noStroke();
          p.circle(140, 260, 100);
          window.book.addPage();
        };
      });
    }, { spread, marks, bleed });
    await page.waitForFunction(() => window.book?._pagesProcessed === 4);
    assert.equal(await page.evaluate(() => window.book._printPages.some(Boolean)), false);

    for (const method of ["saveAllPages", "saveNoCover"]) {
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.evaluate((method) => window.book[method]("book.pdf"), method),
      ]);
      const pdf = await PDFDocument.load(await readFile(await download.path()));
      const trimWidths = spread ? [288, 576, 288] : [288, 288, 288, 288];
      const widths = method === "saveNoCover" ? trimWidths.slice(1, -1) : trimWidths;
      assert.equal(pdf.getPageCount(), widths.length);
      const b = bleed * 72;
      for (const [i, sheet] of pdf.getPages().entries()) {
        const box = (name) => sheet.node.get(PDFName.of(name))?.asArray().map((n) => n.asNumber());
        const media = [0, 0, widths[i] + 2 * b, 432 + 2 * b];
        assert.deepEqual(box("MediaBox"), media);
        assert.deepEqual(box("TrimBox"), b ? [b, b, widths[i] + b, 432 + b] : undefined);
        assert.deepEqual(box("BleedBox"), b ? media : undefined);
      }
    }
    await page.close();
  }
  console.log("Passed: raster PDF page boxes with and without covers, spreads, crop marks and bleed");
} finally {
  await browser.close();
}
