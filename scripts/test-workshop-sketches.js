import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { chromium } from "playwright";
import { testFiles } from "./test-files.js";

const serve = testFiles();
const server = createServer((req, res) => serve(req, res, () => res.writeHead(404).end()));
const browser = await chromium.launch();
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const root = "http://127.0.0.1:" + server.address().port + "/test/";

async function render(slug, source, inspect) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await page.route("**/sketch.js", route => route.fulfill({
      contentType: "application/javascript",
      body: source.replace(/(BOOK_PAGES|TOTAL_PAGES) = \d+/, "$1 = 8"),
    }));
    await page.goto(root + slug + "/");
    await page.waitForSelector("#p5book-btn-download:enabled");
    assert.deepEqual(errors, []);
    return await page.evaluate(inspect);
  } finally {
    await page.close();
  }
}

async function flipbook(changes) {
  let source = await readFile("test/parametric-flipbook/sketch.js", "utf8");
  for (const [name, value] of Object.entries(changes)) {
    source = source.replace(new RegExp("const " + name + " = .*;"), "const " + name + " = " + JSON.stringify(value) + ";");
  }
  // Check the actual ink bounds, including the last line of the byline.
  source += `
    const lines = [];
    const ctx = CanvasRenderingContext2D.prototype;
    const original = ctx.fillText;
    ctx.fillText = function (s, x, y, ...rest) {
      if (this === window.drawingContext && s.trim() && book.page < book.totalPages) {
        const m = this.measureText(s);
        lines.push({ page: book.page, s, left: x - m.actualBoundingBoxLeft,
          right: x + m.actualBoundingBoxRight, top: y - m.actualBoundingBoxAscent,
          bottom: y + m.actualBoundingBoxDescent });
      }
      return original.call(this, s, x, y, ...rest);
    };
  `;
  const result = await render("parametric-flipbook", source, () => ({
    lines, width, height, cover: BOOK_TITLE.toUpperCase() + BYLINE,
  }));
  const { lines, width, height, cover } = result;
  const compact = s => s.replace(/\s/g, "");
  assert.equal(compact(lines.filter(l => l.page === 0).map(l => l.s).join("")), compact(cover));
  assert.ok(lines.some(l => l.page === 7 && l.s.includes("UTC")));
  for (const [i, line] of lines.entries()) {
    const prev = lines[i - 1];
    assert.ok(line.left >= 0 && line.top >= 0 && line.right <= width && line.bottom <= height, JSON.stringify(line));
    if (prev?.page === line.page) assert.ok(prev.bottom <= line.top, JSON.stringify([prev, line]));
  }
  console.log("Text fits", width, height, changes.COVER_SIZE ?? "default");
}

async function assembly({ docs, title, photo, trails = true, sync = true }) {
  let source = await readFile(docs ? "src/examples/16-open-assembly-book.js" : "test/open-assembly/sketch.js", "utf8");
  source = source.replace("easingFunction = get", "randomSeed(42); noiseSeed(42); easingFunction = get")
    .replace("syncTitle: true", "syncTitle: " + sync)
    .replace("keepTrails: true", "keepTrails: " + trails);
  if (title) source = source.replace(/const BOOK_TITLE = .*;/, "const BOOK_TITLE = " + JSON.stringify(title) + ";");
  if (photo) source = source.replace('backgroundFile: ""', 'backgroundFile: "/assets/comp-book/parametric-flipbook.jpg"');
  return render("open-assembly", source, () => {
    const frames = book._rawCanvases.slice(1, -1).map(canvas => {
      const { width, height } = canvas;
      const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
      // Compare solid letter interiors. Antialiased edges blend with the photo.
      const purple = [], white = [];
      let colored = 0;
      for (let i = 0; i < pixels.length; i += 4 * 23) {
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        if (r === 156 && g === 75 && b === 255) purple.push(i);
        else if (r === 255 && g === 255 && b === 255) white.push(i);
        else if (r || g || b) colored++;
      }
      return { purple, white, colored };
    });
    return { groups: letterGroups.map(g => g.letters.join("")), frames };
  });
}

try {
  await flipbook({});
  await flipbook({ BOOK_WIDTH: 60, BOOK_HEIGHT: 150, BOOK_TITLE: "Computational Flipbook ", COVER_SIZE: 70 });
  await flipbook({ BOOK_HEIGHT: 85, COVER_SIZE: 500 });
  for (const options of [{}, { docs: true, trails: false, title: "THINGS\nTO DO" }]) {
    const plain = await assembly(options);
    const photo = await assembly({ ...options, photo: true });
    assert.deepEqual(plain.groups, options.title ? ["TGS", "HTO", "IDO", "N"] : ["OAS", "PSE", "EMB", "NLY"]);
    for (const [i, frame] of plain.frames.entries()) {
      const background = photo.frames[i];
      assert.ok(background.colored > frame.colored + 1000);
      for (const color of ["purple", "white"]) {
        const target = new Set(background[color]);
        const missing = frame[color].filter(pixel => !target.has(pixel));
        assert.ok(frame[color].length > 0);
        assert.equal(missing.length, 0, "Frame " + i + " lost " + missing.length + " " + color + " samples");
      }
    }
  }
  assert.deepEqual((await assembly({ title: "NEW", sync: false })).groups, ["OAS", "PSE", "EMB", "NLY"]);
  assert.deepEqual((await assembly({ title: "HI" })).groups, ["H", "I"]);
  const long = await assembly({ title: "ABCDEFGHIJKLMNOP" });
  assert.deepEqual(long.groups, ["AGH", "BIJ", "CKL", "DMN", "EOP", "F"]);
  console.log("Title synchronization and photo layering passed");
} finally {
  await browser.close();
  server.close();
}
