import { contours } from "d3-contour";
import simplify from "simplify-js";
import TTFWriter from "fonteditor-core/lib/ttf/ttfwriter";
import emptyFont from "fonteditor-core/lib/ttf/getEmptyttfObject";

// Browsers can render a face without exposing its file. Build a Unicode
// print subset from the rendered glyphs, never an invisible text overlay.
// Only independent, monochrome characters are safe to draw in isolation.
const em = 256;
const glyphScale = 1024 / em;
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

function outline(ctx, ch) {
  const m = ctx.measureText(ch);
  const x = Math.ceil(m.actualBoundingBoxLeft) + 3;
  const y = Math.ceil(m.actualBoundingBoxAscent) + 3;
  const w = x + Math.ceil(m.actualBoundingBoxRight) + 3;
  const h = y + Math.ceil(m.actualBoundingBoxDescent) + 3;
  if (w > ctx.canvas.width || h > ctx.canvas.height)
    throw Error("Oversize glyph");
  ctx.clearRect(0, 0, w, h);
  ctx.fillText(ch, x, y);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const alpha = new Uint8Array(w * h);
  for (let i = 0; i < alpha.length; i++) alpha[i] = pixels[4 * i + 3];
  const rings = contours()
    .size([w, h])
    .contour(alpha, 127.5)
    .coordinates.flat();
  const paths = rings
    .map((r) =>
      simplify(
        r.map(([u, v]) => ({ x: u, y: v })),
        0.28,
        true,
      )
        .slice(0, -1)
        .map((p) => ({
          x: Math.round((p.x - x) * glyphScale),
          y: Math.round((y - p.y) * glyphScale),
          onCurve: true,
        })),
    )
    .filter((p) => p.length > 2);
  if (!paths.length && ch.trim()) throw Error("Missing outline");
  const points = paths.flat();
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const xMin = points.length ? Math.min(...xs) : 0;
  return {
    unicode: [ch.charCodeAt(0)],
    contours: paths,
    advanceWidth: Math.round(m.width * glyphScale),
    leftSideBearing: xMin,
    xMin,
    xMax: points.length ? Math.max(...xs) : 0,
    yMin: points.length ? Math.min(...ys) : 0,
    yMax: points.length ? Math.max(...ys) : 0,
  };
}

function subset(pdf, ctx, font, chars, name) {
  const ttf = emptyFont.default();
  Object.assign(ttf.name, {
    fontFamily: name,
    fontSubFamily: "Regular",
    postScriptName: name,
    fullName: name,
    uniqueSubFamily: name,
  });
  ctx.font = font;
  for (const ch of [...chars].sort()) ttf.glyf.push(outline(ctx, ch));
  const data = new Uint8Array(new TTFWriter.default().write(ttf));
  let binary = "";
  for (let i = 0; i < data.length; i += 8192)
    binary += String.fromCharCode(...data.subarray(i, i + 8192));
  pdf.addFileToVFS(name + ".ttf", btoa(binary));
  pdf.addFont(name + ".ttf", name, "normal");
  const meta = pdf.getFont(name, "normal").metadata;
  for (const ch of chars)
    if (!meta.characterToGlyph(ch.charCodeAt(0))) throw Error("Missing glyph");
}

async function prepareFonts(pdf, pages) {
  const style = document.createElement("span").style;
  const faces = new Map(),
    fonts = new Map();
  for (const page of pages) {
    if (!page) continue;
    for (const layer of page.layers) {
      if (!layer.text) continue;
      if (!fonts.has(layer.font)) {
        style.font = layer.font;
        const size = parseFloat(style.fontSize);
        style.fontSize = em + "px";
        if (!faces.has(style.font))
          faces.set(style.font, {
            name: "BookFace" + faces.size,
            chars: new Set(),
          });
        fonts.set(layer.font, { size, face: faces.get(style.font) });
      }
      const { face } = fonts.get(layer.font);
      if (supported(layer)) for (const ch of layer.text) face.chars.add(ch);
    }
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = em * 3;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  for (const [font, face] of faces) {
    if (face.chars.size)
      try {
        subset(pdf, ctx, font, face.chars, face.name);
        face.ready = true;
      } catch (err) {
        console.warn("[p5.book] Using page pixels for", font, err);
      }
    await tick();
  }
  canvas.width = 0;
  return fonts;
}

function supported(layer) {
  if (layer.color && !/^#[0-9a-f]{6}$/i.test(layer.color)) return false;
  return (
    !layer.text ||
    (!parseFloat(layer.spacing) &&
      /^[\u0020-\u007e\u00a0-\u024f\u0370-\u052f\u2000-\u206f\u20a0-\u20cf\u2100-\u22ff\u3000-\u30ff\u4e00-\u9fff]+$/.test(
        layer.text,
      ))
  );
}

function drawPage(pdf, book, index, fonts, measure, offset, clipWidth, right) {
  const page = book._printPages[index],
    w = book.bleedWidth,
    h = book.bleedHeight;
  pdf.saveGraphicsState();
  if (clipWidth)
    pdf
      .rect(right ? clipWidth : 0, 0, clipWidth, h, null)
      .clip()
      .discardPath();
  if (
    !page ||
    page.layers.some(
      (l) => !supported(l) || (l.text && !fonts.get(l.font).face.ready),
    )
  ) {
    pdf.addImage(book._pageImages[index], offset, 0, w, h);
    pdf.restoreGraphicsState();
    return false;
  }
  for (const layer of page.layers) {
    if (layer.image) {
      pdf.addImage(layer.image, "PNG", offset, 0, w, h, undefined, "FAST");
      continue;
    }
    pdf.advancedAPI((q) => {
      const [a, b, c, d, e, f] = layer.matrix;
      q.setCurrentTransformationMatrix(
        new q.Matrix(
          (a * w) / page.width,
          (b * h) / page.height,
          (c * w) / page.width,
          (d * h) / page.height,
          offset + (e * w) / page.width,
          (f * h) / page.height,
        ),
      );
      if (layer.alpha !== 1)
        q.setGState(new q.GState({ opacity: layer.alpha }));
      if (layer.rect) {
        q.setFillColor(layer.color);
        q.rect(...layer.rect, "F");
        return;
      }
      const { size, face } = fonts.get(layer.font);
      q.setFont(face.name, "normal");
      q.setFontSize(size * q.internal.scaleFactor);
      q.setTextColor(layer.color);
      measure.font = layer.font;
      const width = measure.measureText(layer.text).width;
      const advance = q.getFont().metadata.widthOfString(layer.text, size, 0);
      const x =
        layer.x -
        width *
          (layer.anchor === "middle" ? 0.5 : layer.anchor === "end" ? 1 : 0);
      q.setCurrentTransformationMatrix(
        new q.Matrix(advance ? width / advance : 1, 0, 0, 1, x, layer.y),
      );
      q.text(layer.text, 0, 0, { baseline: "alphabetic" });
    });
  }
  pdf.restoreGraphicsState();
  return true;
}

// jsPDF stores page boxes in points. Use the actual sheet, which may be a spread.
export function setPageBoxes(pdf, bleed) {
  if (!bleed) return;
  const { pageContext } = pdf.internal.getCurrentPageInfo();
  const { mediaBox } = pageContext;
  const inset = bleed * pdf.internal.scaleFactor;
  pageContext.trimBox = {
    bottomLeftX: mediaBox.bottomLeftX + inset,
    bottomLeftY: mediaBox.bottomLeftY + inset,
    topRightX: mediaBox.topRightX - inset,
    topRightY: mediaBox.topRightY - inset,
  };
  pageContext.bleedBox = { ...mediaBox };
}

export async function downloadPDF(book, name, pairs) {
  const b = book._bleed,
    h = book.bleedHeight;
  const width = (pair) =>
    pair[1] == null ? book.bleedWidth : book._trimW * 2 + b * 2;
  const orient = (w) => (w > h ? "l" : "p");
  const first = width(pairs[0]);
  const pdf = new window.jspdf.jsPDF({
    unit: book._unit,
    format: [first, h],
    orientation: orient(first),
    compress: true,
    putOnlyUsedFonts: true,
    floatPrecision: 6,
  });
  const fonts = await prepareFonts(pdf, book._printPages);
  const measure = document.createElement("canvas").getContext("2d");
  let last = performance.now();
  for (const [i, pair] of pairs.entries()) {
    const [left, right] = pair,
      w = width(pair);
    if (i) pdf.addPage([w, h], orient(w));
    setPageBoxes(pdf, b);
    drawPage(
      pdf,
      book,
      left,
      fonts,
      measure,
      0,
      right == null ? 0 : w / 2,
      false,
    );
    if (right != null)
      drawPage(pdf, book, right, fonts, measure, book._trimW, w / 2, true);
    if (book._printMarks) book._drawPrintMarksOn(pdf, w - 2 * b, h - 2 * b, b);
    if (performance.now() - last > 70) {
      book._onExportProgress?.(i + 1, pairs.length);
      await tick();
      last = performance.now();
    }
  }
  pdf.save(name);
}
