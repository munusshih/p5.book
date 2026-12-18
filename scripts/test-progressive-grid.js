import { chromium } from "playwright";
import assert from "node:assert/strict";

import { execFileSync } from "node:child_process";
const file = process.argv[2] || "/tmp/grid-800.pdf";
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const path of ["test/lib/p5.min.js", "test/lib/jspdf.umd.min.js", "p5.book.js"])
    await page.addScriptTag({ path });
  const start = Date.now();
  await page.evaluate(() => {
    new p5(p => {
      p.setup = () => {
        window.book = p.createBook(5, 8, 800, {progressive: true});
        book.setDPI(300);
        book.setViewerMode("grid");
      };
      p.draw = () => {
        p.background(book.page % 256, 50, 150);
        p.noStroke();
        p.fill(255);
        p.textSize(54);
        p.text("Page " + book.pageNumber, 40, 95);
        for (let i=0; i<12; i++) {
          p.fill(245, 174, 72, 135);
          p.circle(250 + 140*Math.sin(book.page/25+i), 200+42*i, 100);
        }
        book.addPage();
      };
    });
  });
  await page.waitForSelector(".p5book-grid-item:disabled");
  console.log("Grid visible after", Date.now()-start, "ms at page", await page.evaluate(()=>book._pagesProcessed));
  const download = page.locator("#p5book-btn-download");
  assert.ok(await download.isDisabled());
  await page.locator(".p5book-grid-item").first().click();
  await page.waitForFunction(()=>book._pagesProcessed >= 8);
  await page.locator("#p5book-next").click();
  assert.equal(await page.locator("#p5book-page-select").inputValue(),"1");
  await page.selectOption("#p5book-mode-sel","grid");
  await page.waitForFunction(()=>book._pagesProcessed >= 14);
  await page.screenshot({path:file+".progress.png"});
  await page.locator(".p5book-grid-item").last().scrollIntoViewIfNeeded();
  assert.ok(await page.locator(".p5book-grid-item").last().isDisabled());
  for (let n=100;n<=800;n+=100) {
    await page.waitForFunction(n=>book._pagesProcessed>=n,n,{timeout:120000});
    console.log(n,Date.now()-start,await page.evaluate(()=>[document.querySelectorAll(".p5book-grid-item img").length,book._rawCanvases.filter(c=>c instanceof HTMLCanvasElement).length]));
  }
  await page.waitForFunction(()=>book._rawCanvases.every(source=>source instanceof HTMLImageElement));
  assert.ok(await download.isEnabled());
  assert.ok(await page.evaluate(()=>document.querySelector("#p5book-stage").scrollTop > 0));
  assert.equal(await page.locator(".p5book-grid-item img").count(),800);
  await page.screenshot({path:file+".png"});
  const result = await page.evaluate(async () => {
    const img = document.querySelector(".p5book-grid-item img");
    await img.decode();
    return [img.naturalHeight, book._rawCanvases[799].naturalHeight, book._pdf.getNumberOfPages()];
  });
  assert.deepEqual(result, [360, 2400, 800]);
  await page.locator(".p5book-grid-item").last().click();
  await page.waitForFunction(() => document.querySelector("#p5book-stage img")?.src === book._pageImages[799]);
  const pending = page.waitForEvent("download",{timeout:300000});
  await download.click();
  await (await pending).saveAs(file);
  assert.match(execFileSync("pdfinfo",[file],{encoding:"utf8"}),/Pages:\s+800/);
  const rows=execFileSync("pdfimages",["-list",file],{encoding:"utf8"}).trim().split("\n").slice(2);
  assert.equal(new Set(rows.map(row => row.trim().split(/\s+/)[0])).size, 800);
  const text = execFileSync("pdftotext", ["-raw", file, "-"], { encoding: "utf8" });
  assert.equal(text.match(/Page\s+\d+/g)?.length, 800);
  assert.ok(rows.every(row=>/1500\s+2400/.test(row) && /300\s+300/.test(row)));
  assert.deepEqual(errors, []);
  console.log("800 grid thumbnails, full-size last page, no retained page canvases, 800 PDF pages");
} finally { await browser.close(); }
