import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch();
// node scripts/test-direct-download.mjs [output directory] [test folder] [server URL]
const [out = "/tmp/p5-book-download", slug = "parametric-flipbook", server] =
  process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const p = await browser.newPage();
if (!server)
  await p.route("http://book.test/**", (r) => {
    let path = new URL(r.request().url()).pathname.slice(1);
    if (path.endsWith("/")) path += "index.html";
    if (!path.startsWith("test/") || !fs.existsSync(path))
      return r.fulfill({ status: 404 });
    return r.fulfill({ path });
  });
await p.route("**/p5.book.js*", (r) => r.fulfill({ path: "p5.book.js" }));
p.on("pageerror", (err) => console.log(err.stack.slice(0, 400)));
p.on("console", (m) => {
  if (["error", "warning"].includes(m.type()))
    console.log(m.text().slice(0, 200));
});
p.on("dialog", async (d) => {
  console.log(d.message());
  await d.dismiss();
});
const start = Date.now();
try {
  await p.addInitScript(() => {
    window.print = () => {
      throw Error("unexpected print");
    };
    window.runs = [];
    const fn = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      if (this === window.drawingContext && Object.hasOwn(this, "fillText"))
        window.runs.push(String(args[0]));
      return fn.apply(this, args);
    };
  });
  await p.goto((server || "http://book.test") + "/test/" + slug + "/");
  await p.waitForSelector("#p5book-btn-download:enabled", { timeout: 300000 });
  console.log(
    "ready",
    Date.now() - start,
    await p.locator(".p5book-render-status").allTextContents(),
  );
  for (const solo of slug === "parametric-flipbook" ? [false, true] : [false]) {
    if (solo)
      await p.evaluate(() => {
        book._exportSpread = false;
      });
    const file = out + "/" + slug + (solo ? "-single" : "") + ".pdf";
    const source = await p.evaluate(() => window.runs.join(""));
    fs.writeFileSync(file + ".txt", source);
    const dl = p.waitForEvent("download", { timeout: 300000 });
    await p.locator("#p5book-btn-download").click();
    await (await dl).saveAs(file);
    console.log("saved", Date.now() - start);
    const pdftxt = execFileSync("pdftotext", ["-raw", file, "-"], {
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
    });
    const clean = (s) => s.normalize("NFKC").replace(/\s/gu, "");
    const actual = clean(pdftxt),
      expected = clean(source);
    console.log(
      "characters",
      actual.length,
      expected.length,
      "match",
      actual === expected,
    );
    console.log(
      execFileSync("pdfinfo", [file], { encoding: "utf8" }).match(
        /Pages:.*|Page size:.*|File size:.*/g,
      ),
    );
    console.log(
      execFileSync("pdffonts", [file], { encoding: "utf8" }).slice(0, 410),
    );
    assert.ok(expected.length > 0);
    assert.equal(actual === expected, true);
    if (slug === "parametric-flipbook") {
      const info = execFileSync("pdfinfo", ["-box", file], {
        encoding: "utf8",
      });
      assert.match(info, solo ? /Pages:\s+300\b/ : /Pages:\s+151\b/);
      assert.match(info, /TrimBox:\s+8.50\s+8.50/);
      checkFlipbookBleed(file, solo ? 300 : 151);
      const layers = execFileSync("pdfimages", ["-list", file], {
        encoding: "utf8",
      })
        .trim()
        .split("\n")
        .slice(2);
      assert.ok(layers.length >= 300);
      for (const row of layers) {
        const fields = row.trim().split(/\s+/);
        assert.ok(+fields[12] >= 300 && +fields[13] >= 300, row);
      }
    }
  }
} finally {
  await browser.close();
}

// Render the actual PDF, including the bleed. Crop marks occupy a few pixels.
// A valid TrimBox alone cannot catch white bands or a clipped, blank spread.
function checkFlipbookBleed(file, count) {
  const data = execFileSync("pdftoppm", ["-gray", "-r", "36", file], {
    maxBuffer: 16 * 1024 * 1024,
  });
  let offset = 0;
  for (let page = 1; page <= count; page++) {
    const header = /^P5\s+(\d+)\s+(\d+)\s+255\s/.exec(
      data.toString("ascii", offset, offset + 40),
    );
    assert.ok(header);
    const width = Number(header[1]), height = Number(header[2]);
    offset += header[0].length;
    const pixels = data.subarray(offset, offset + width * height);
    assert.ok(pixels.filter(v => v > 80).length > 20, "Blank page " + page);
    for (const [start, step, length] of [
      [width, 1, width],
      [(height - 2) * width, 1, width],
      [1, width, height],
      [width - 2, width, height],
    ]) {
      let bright = 0;
      for (let i = 0; i < length; i++)
        if (pixels[start + step * i] > 180) bright++;
      assert.ok(bright < length * 0.4, "White bleed on page " + page);
    }
    offset += pixels.length;
  }
  assert.equal(offset, data.length);
}
