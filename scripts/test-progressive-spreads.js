import { chromium } from "playwright";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const path of ["test/lib/p5.min.js", "test/lib/jspdf.umd.min.js", "p5.book.js"])
    await page.addScriptTag({path});
  const spread = await page.evaluate(() => new Promise((resolve, reject) => {
    new p5(p => {
      p.setup = () => {
        p.noLoop();
        const b = p.createBook(5, 8, 6, { progressive: true });
        b.setBleed(0.125);
        b.setDirection("rtl");
        b.setSpread(true);
        window.spreadBook = b;
        queueMicrotask(async () => {
          try {
            const counts = [];
            for (let i = 0; i < 6; i++) {
              p.background(i === 2 ? "red" : "blue");
              await b.addPage();
              counts.push(document.querySelectorAll(".p5book-grid-item img").length);
            }
            const image = document.querySelectorAll(".p5book-grid-item img")[1];
            await image.decode();
            const canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(image, 0, 0);
            const left = ctx.getImageData(60, 60, 1, 1).data;
            const right = ctx.getImageData(image.naturalWidth-60, 60, 1, 1).data;
            document.querySelector("#p5book-chk-bleed").click();
            resolve({counts, rtl: left[0]>240 && right[2]>240,
              trimmed: !document.querySelector("#p5book-chk-bleed").checked,
              pages: b._buildSpreadPDF().getNumberOfPages()});
          } catch (e) { reject(e); }
        });
      };
    });
  }));
  assert.deepEqual(spread, {counts:[1,1,2,2,3,4], rtl:true, trimmed:true, pages:4});
  const gutter = page.locator("#p5book-chk-gutter");
  const folds = () => page.locator(".p5book-spread").evaluateAll(items =>
    items.filter(item => getComputedStyle(item, "::after").content !== "none").length
  );
  const pdf = () => page.evaluate(() => {
    // jsPDF generates fresh metadata on each export.
    const doc = window.spreadBook._buildSpreadPDF();
    doc.setFileId("0".repeat(32));
    doc.setCreationDate(new Date(2020, 0, 1));
    return doc.output();
  });
  assert.equal(await page.locator(".p5book-toolbar button").filter({ hasText: /print/i }).count(), 1);
  assert.equal(await folds(), 2);
  await gutter.uncheck();
  assert.equal(await folds(), 0);
  const original = await pdf();
  await gutter.check();
  assert.equal(await folds(), 2);
  assert.ok((await pdf()) === original, "Gutter must leave PDF bytes unchanged");
  await page.locator(".p5book-grid-item").nth(1).click();
  assert.equal(await folds(), 1);
  const fold = await page.locator(".p5book-spread").evaluate(el => {
    const style = getComputedStyle(el, "::after");
    return {
      background: style.backgroundImage,
      center: parseFloat(style.left),
      width: parseFloat(style.width),
      spreadWidth: el.getBoundingClientRect().width,
    };
  });
  assert.match(fold.background, /linear-gradient/);
  assert.ok(fold.width > 1 && Math.abs(fold.center - fold.spreadWidth / 2) < 1);
  await page.locator("#p5book-chk-bleed").check();
  assert.equal(await folds(), 1);
  await page.emulateMedia({media: "print"});
  assert.equal(await folds(), 0);
  await page.emulateMedia({media: "screen"});
  await page.selectOption("#p5book-page-select", "0");
  assert.equal(await folds(), 0);
  await page.selectOption("#p5book-page-select", "3");
  assert.equal(await folds(), 0);
  await page.selectOption("#p5book-mode-sel", "3d");
  assert.ok(await gutter.isHidden());
  await page.selectOption("#p5book-mode-sel", "grid");
  assert.equal(await folds(), 2);
  await gutter.uncheck();
  assert.equal(await folds(), 0);
  // Read the actual PDF sent to the print frame before the browser dialog opens.
  await gutter.check();
  const printBytes = await page.evaluate(async () => {
    document.querySelector("#p5book-btn-print").click();
    const frame = document.querySelector('iframe[src^="blob:"]');
    const response = await fetch(frame.src);
    return Array.from(new Uint8Array(await response.arrayBuffer()));
  });
  const printed = await PDFDocument.load(Uint8Array.from(printBytes));
  assert.equal(printed.getPageCount(), 4);
  assert.ok(printed.getPage(1).getWidth() > printed.getPage(0).getWidth());
  console.log("RTL spread pairing, bleed, gutter, print and spread export passed");
} finally { await browser.close(); }
