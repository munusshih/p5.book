import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const path of ["test/lib/p5.min.js", "test/lib/jspdf.umd.min.js", "p5.book.js"])
    await page.addScriptTag({ path });
  await page.evaluate(() => {
    new p5(p => {
      p.setup = () => {
        window.book = p.createBook(1, 1.5, 800, {compactPages: true});
        book.setDPI(300);
        book.setViewerMode("grid");
      };
      p.draw = () => {
        p.background(book.page % 256, 50, 150);
        p.text(book.pageNumber, 50, 50);
        book.addPage();
      };
    });
  });
  await page.waitForFunction(() => document.querySelectorAll(".p5book-grid-item img").length === 800 &&
    book._rawCanvases.every(source => source instanceof HTMLImageElement), null, {timeout: 90000});
  const result = await page.evaluate(async () => {
    const img = document.querySelector(".p5book-grid-item img");
    await img.decode();
    return [img.naturalHeight, book._rawCanvases[799].naturalHeight, book._pdf.getNumberOfPages()];
  });
  assert.deepEqual(result, [360, 450, 800]);
  await page.locator(".p5book-grid-item").last().click();
  await page.waitForFunction(() => document.querySelector("#p5book-stage img")?.src === book._pageImages[799]);
  assert.deepEqual(errors, []);
  console.log("800 grid thumbnails, full-size last page, no retained page canvases, 800 PDF pages");
} finally { await browser.close(); }
