import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const errors = [];
async function preview(options = {}) {
  const page = await browser.newPage({
    viewport: options.touch ? { width: 390, height: 844 } : { width: 1000, height: 750 },
    hasTouch: !!options.touch,
    reducedMotion: options.reduced ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(5000);
  page.on("pageerror", error => errors.push(error.message));
  for (const path of ["test/lib/p5.min.js", "test/lib/jspdf.umd.min.js", "p5.book.js"])
    await page.addScriptTag({ path });
  await page.evaluate(({ rtl, single, enabled, noGL, progressive }) => {
    const original = HTMLCanvasElement.prototype.getContext;
    window.contexts = 0;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (type === "webgl" && this.matches(".p5book-turn")) {
        window.contexts++;
        if (noGL) return null;
      }
      return original.call(this, type, ...args);
    };
    new p5(p => {
      p.setup = () => {
        const b = window.book = p.createBook(2, 3, 8, { progressive });
        b.setViewerMode("flipbook");
        b.setBleed(.1);
        if (rtl) b.setDirection("rtl");
        if (!single) b.setSpread(true);
        if (enabled) b.setFlipAnimation(true);
        b.setFlipDuration(320);
      };
      p.draw = () => {
        p.background(255, 245 - book.page * 20, 170);
        p.textSize(96);
        p.text(book.pageNumber, 150, 300);
        book.addPage();
      };
    });
  }, options);
  await page.waitForSelector("#p5book-btn-download:enabled");
  return page;
}

const index = (page, value) => page.waitForFunction(i =>
  document.querySelector("#p5book-page-select")?.value === String(i) &&
  !document.querySelector(".p5book-turn"), value);
const moving = page => page.waitForSelector(".p5book-turn");
const flip = "#p5book-chk-flip";
const mode = "#p5book-mode-sel";

try {
  const page = await preview();
  assert.ok(!await page.isChecked(flip));
  await page.click("#p5book-next");
  assert.equal(await page.inputValue("#p5book-page-select"), "1");
  assert.equal(await page.evaluate(() => window.contexts), 0);

  await page.check(flip);
  const image = page.locator(".p5book-flipbook img");
  await image.evaluate(img => img.decode());
  const { x, y, width, height } = await image.boundingBox();
  const drag = async fraction => {
    await page.mouse.move(x + .95 * width, y + .9 * height);
    await page.mouse.down();
    await page.mouse.move(x + (.95 - fraction) * width, y + .8 * height);
    await moving(page);
  };
  await drag(.04);
  await page.mouse.up();
  await index(page, 1);
  await drag(.6);
  const size = await page.locator(".p5book-turn").evaluate(c => c.width * c.height);
  assert.ok(size > 0 && size <= 1502000);
  await page.mouse.up();
  await index(page, 2);
  await page.keyboard.press("ArrowLeft");
  await moving(page);
  await index(page, 1);
  await page.keyboard.press("ArrowRight");
  await moving(page);
  await page.keyboard.press("ArrowRight");
  await index(page, 3);
  await page.click("#p5book-next");
  await moving(page);
  await index(page, 4);
  await image.click();
  await moving(page);
  await page.selectOption(mode, "grid");
  assert.equal(await page.locator(".p5book-turn").count(), 0);
  assert.ok(await page.isHidden(flip));
  await page.locator(".p5book-grid-item").first().click();
  await image.click();
  await moving(page);
  await page.uncheck(flip);
  await index(page, 0);
  await page.check(flip);
  await page.keyboard.press("]");
  await index(page, 4);
  assert.equal(await page.evaluate(() => window.contexts), 1);
  await page.close();

  const phone = await preview({ touch: true, enabled: true });
  const client = await phone.context().newCDPSession(phone);
  const touch = (type, x) => client.send("Input.dispatchTouchEvent", {
    type, touchPoints: x ? [{ x, y: 420 }] : [],
  });
  await touch("touchStart", 345);
  await touch("touchMove", 260);
  await touch("touchMove", 120);
  await moving(phone);
  await touch("touchEnd");
  await index(phone, 1);
  const box = await phone.locator(".p5book-spread").boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 390);
  await phone.close();

  for (const options of [{rtl:true, progressive:true}, {single:true}]) {
    const test = await preview({ ...options, enabled:true });
    assert.ok(await test.isChecked(flip));
    await test.keyboard.press(options.rtl ? "ArrowLeft" : "ArrowRight");
    await moving(test);
    await index(test, 1);
    await test.click("#p5book-prev");
    await moving(test);
    await index(test, 0);
    await test.close();
  }

  for (const options of [{reduced:true}, {noGL:true}]) {
    const test = await preview({ ...options, enabled:true });
    assert.ok(!await test.isChecked(flip));
    await test.click("#p5book-next");
    await index(test, 1);
    await test.close();
  }
  assert.deepEqual(errors, []);
  console.log("Page turn checks passed for covers, spreads, individual pages, drag, keyboard, RTL, interruption and fallbacks.");
} finally { await browser.close(); }
