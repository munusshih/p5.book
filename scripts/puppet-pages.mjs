import fs from "node:fs";
import assert from "node:assert/strict";

// Capture the edition's own painter at print resolution. Keep images drawn
// after text in a separate transparent layer so silhouettes occlude type.
function render(index, reference) {
  const { paintPage, pages, PAGE_W, PAGE_H } = window.printReady;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil((136 * 300) / 25.4);
  canvas.height = Math.ceil((186 * 300) / 25.4);
  const ctx = canvas.getContext("2d");
  const bx = (PAGE_W * 3) / 130,
    by = (PAGE_H * 3) / 180;
  ctx.scale(
    canvas.width / (PAGE_W + 2 * bx),
    canvas.height / (PAGE_H + 2 * by),
  );
  ctx.translate(bx, by);
  const ops = [];
  let overlay;
  const png = (c) => c.toDataURL().split(",")[1];
  const flush = () => {
    if (!overlay) return;
    ops.push({ png: png(overlay.canvas) });
    overlay.canvas.width = 0;
    overlay = null;
  };
  if (!reference) {
    const draw = ctx.drawImage.bind(ctx);
    ctx.drawImage = (...args) => {
      if (!ops.length) return draw(...args);
      if (!overlay) {
        const layer = document.createElement("canvas");
        layer.width = canvas.width;
        layer.height = canvas.height;
        overlay = layer.getContext("2d");
      }
      overlay.setTransform(ctx.getTransform());
      overlay.globalAlpha = ctx.globalAlpha;
      overlay.drawImage(...args);
    };
    ctx.fillText = (value, x, y, maxWidth) => {
      if (!value) return;
      flush();
      if (maxWidth !== undefined || ctx.textBaseline !== "alphabetic")
        throw Error("Unexpected text state");
      const width = ctx.measureText(value).width;
      if (ctx.textAlign === "right") x -= width;
      if (ctx.textAlign === "center") x -= width / 2;
      const { a, b, c, d, e, f } = ctx.getTransform();
      ops.push({
        text: String(value),
        font: ctx.font,
        color: ctx.fillStyle,
        m: [a, b, c, d, e, f],
        x,
        y,
        width,
      });
    };
  }
  paintPage(ctx, index, pages[index - 2], bx, by);
  flush();
  const result = {
    background: png(canvas),
    ops,
    section: pages[index - 2]?.section,
  };
  canvas.width = 0;
  return result;
}

export async function capture(page, out, audit) {
  assert.ok(audit.sourceOrderVerified);
  const dir = out + "/pages" + audit.physicalPages;
  fs.mkdirSync(dir, { recursive: true });
  await page.evaluate("window.renderPrint=" + render.toString());
  for (let i = 0; i < audit.physicalPages; i++) {
    const result = await page.evaluate((n) => window.renderPrint(n, false), i);
    fs.writeFileSync(dir + "/" + (i + 1) + ".json", JSON.stringify(result));
    if (i < 30 || i % 50 === 0 || i >= audit.physicalPages - 3) {
      const ref = await page.evaluate(
        (n) => window.renderPrint(n, true).background,
        i,
      );
      fs.writeFileSync(
        dir + "/" + (i + 1) + ".png",
        Buffer.from(ref, "base64"),
      );
    }
    if (i % 50 === 0) console.log("Captured", i + 1);
  }
}
