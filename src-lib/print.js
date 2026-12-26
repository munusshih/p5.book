// Record visible text on the book canvas only. A later unsupported paint
// flattens the prefix into the next snapshot. Never add invisible OCR text.
export function capturePrint(book) {
  const ctx = book._p.drawingContext;
  if (!(ctx instanceof CanvasRenderingContext2D)) return;
  const canvas = ctx.canvas;
  const originals = new Map();
  let page,
    foreground,
    clipped = false;
  const stack = [];
  function wrap(name, before) {
    const fn = ctx[name];
    if (!fn) return;
    const wrapper = function (...args) {
      try {
        before(...args);
      } catch {
        reset();
      }
      return fn.apply(this, args);
    };
    originals.set(name, {
      fn,
      wrapper,
      own: Object.prototype.hasOwnProperty.call(ctx, name),
    });
    ctx[name] = wrapper;
  }
  function reset() {
    if (foreground) foreground.canvas.width = 0;
    foreground = page = null;
  }
  function flush() {
    if (!foreground) return;
    page.layers.push({ image: foreground.canvas.toDataURL() });
    foreground.canvas.width = 0;
    foreground = null;
  }
  function plain(overlay = false) {
    return (
      (!clipped || (overlay && clipped !== true)) &&
      ctx.globalCompositeOperation === "source-over" &&
      (!ctx.filter || ctx.filter === "none") &&
      ctx.shadowColor === "rgba(0, 0, 0, 0)"
    );
  }
  wrap("save", () => stack.push(clipped));
  wrap("restore", () => {
    if (stack.length) clipped = stack.pop();
  });
  // Canvas cannot return the current path. Mirror paths built after
  // text when the transform is constant, otherwise keep raster pixels.
  let path;
  wrap("beginPath", () => {
    path = page ? { shape: new Path2D(), matrix: ctx.getTransform() } : null;
  });
  for (const name of [
    "rect",
    "arc",
    "arcTo",
    "ellipse",
    "roundRect",
    "lineTo",
    "moveTo",
    "bezierCurveTo",
    "quadraticCurveTo",
    "closePath",
  ])
    wrap(name, (...args) => {
      if (!path) return;
      if (String(ctx.getTransform()) !== String(path.matrix)) path = null;
      else path.shape[name](...args);
    });
  wrap("clip", (shape, rule) => {
    const explicit = shape instanceof Path2D;
    const source = explicit ? { shape, matrix: ctx.getTransform() } : path;
    clipped =
      source && !clipped
        ? {
            shape: new Path2D(source.shape),
            matrix: source.matrix,
            rule: explicit ? rule : shape,
          }
        : true;
  });
  for (const name of ["clearRect", "putImageData", "strokeText", "reset"]) {
    wrap(name, reset);
  }
  for (const name of ["drawImage", "stroke", "fill", "fillRect", "strokeRect"])
    wrap(name, (...args) => {
      if (!page) return;
      if (!plain(true) || args[0] === canvas) return reset();
      if (
        (name === "stroke" || name === "fill") &&
        !(args[0] instanceof Path2D)
      ) {
        if (!path || String(ctx.getTransform()) !== String(path.matrix))
          return reset();
        args.unshift(path.shape);
      }
      if (
        name === "fillRect" &&
        !clipped &&
        ctx.getTransform().is2D &&
        typeof ctx.fillStyle === "string"
      ) {
        const { a, b, c, d, e, f } = ctx.getTransform();
        const [x, y, w, h] = args;
        if (
          !b &&
          !c &&
          x * a + e <= 0 &&
          y * d + f <= 0 &&
          (x + w) * a + e >= canvas.width &&
          (y + h) * d + f >= canvas.height
        )
          return reset();
        flush();
        page.layers.push({
          rect: [x, y, w, h],
          matrix: [a, b, c, d, e, f],
          color: ctx.fillStyle,
          alpha: ctx.globalAlpha,
        });
        return;
      }
      if (!foreground) {
        const image = document.createElement("canvas");
        image.width = canvas.width;
        image.height = canvas.height;
        foreground = image.getContext("2d");
      }
      if (clipped) {
        foreground.save();
        foreground.setTransform(clipped.matrix);
        foreground.clip(clipped.shape, clipped.rule || "nonzero");
      }
      foreground.setTransform(ctx.getTransform());
      foreground.globalAlpha = ctx.globalAlpha;
      foreground.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
      foreground.imageSmoothingQuality = ctx.imageSmoothingQuality;
      if (name !== "drawImage") {
        for (const key of [
          "strokeStyle",
          "fillStyle",
          "lineCap",
          "lineJoin",
          "lineWidth",
          "miterLimit",
          "lineDashOffset",
        ])
          foreground[key] = ctx[key];
        foreground.setLineDash(ctx.getLineDash());
      }
      foreground[name](...args);
      if (clipped) foreground.restore();
    });
  wrap("fillText", (text, x, y, maxWidth) => {
    if (
      !plain() ||
      typeof ctx.fillStyle !== "string" ||
      maxWidth !== undefined ||
      ctx.direction === "rtl" ||
      typeof text !== "string" ||
      !Number.isFinite(x + y)
    )
      return reset();
    if (!text || !ctx.globalAlpha) return;
    if (!page) {
      const bg = document.createElement("canvas");
      bg.width = canvas.width;
      bg.height = canvas.height;
      const g = bg.getContext("2d");
      if (book._bleedGfx)
        g.drawImage(book._bleedGfx.canvas, 0, 0, bg.width, bg.height);
      g.drawImage(canvas, 0, 0);
      page = {
        width: bg.width,
        height: bg.height,
        layers: [{ image: bg.toDataURL() }],
      };
      bg.width = 0;
    }
    flush();
    const baseline = ctx.textBaseline;
    if (baseline !== "alphabetic") {
      const before = ctx.measureText(text).actualBoundingBoxAscent;
      ctx.textBaseline = "alphabetic";
      try {
        y += ctx.measureText(text).actualBoundingBoxAscent - before;
      } finally {
        ctx.textBaseline = baseline;
      }
    }
    const { a, b, c, d, e, f } = ctx.getTransform();
    const matrix = [a, b, c, d, e, f];
    const prev = page.layers.at(-1);
    // Coalesce words only at the exact measured position of a normal space.
    if (
      prev.text &&
      prev.y === y &&
      prev.anchor === "start" &&
      ["left", "start"].includes(ctx.textAlign) &&
      prev.font === ctx.font &&
      prev.color === ctx.fillStyle &&
      prev.alpha === ctx.globalAlpha &&
      prev.spacing === ctx.letterSpacing &&
      matrix.every((v, i) => v === prev.matrix[i]) &&
      prev.text.length < 256 &&
      Math.abs(prev.x + ctx.measureText(prev.text + " ").width - x) < 0.02
    ) {
      prev.text += " " + text;
      return;
    }
    page.layers.push({
      text,
      x,
      y,
      matrix,
      font: ctx.font,
      color: ctx.fillStyle,
      alpha: ctx.globalAlpha,
      anchor:
        ctx.textAlign === "center"
          ? "middle"
          : ["right", "end"].includes(ctx.textAlign)
            ? "end"
            : "start",
      spacing: ctx.letterSpacing,
    });
  });
  return (last) => {
    try {
      flush();
      if (page && page.width === canvas.width && page.height === canvas.height)
        return page;
    } catch {
      /* use the normal rendered page */
    } finally {
      reset();
      if (last)
        for (const [name, { fn, wrapper, own }] of originals) {
          if (ctx[name] !== wrapper) continue;
          if (own) ctx[name] = fn;
          else delete ctx[name];
        }
    }
  };
}

// Print in the sketch document so dynamically registered FontFaces and
// local fonts are available without reading private font files.
export async function printBook(book, mm, progress) {
  const host = document.createElement("div");
  host.id = "p5book-paper";
  const style = document.createElement("style");
  const width = book.bleedWidth * mm,
    height = book.bleedHeight * mm;
  style.textContent = `
    #p5book-paper{display:none}
    @media print{
      @page{size:${width}mm ${height}mm;margin:0}
      html,body{display:block!important;margin:0!important;padding:0!important;width:auto!important;height:auto!important;overflow:visible!important;transform:none!important}
      body>*:not(#p5book-paper){display:none!important}
      #p5book-paper{display:block!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}
      #p5book-paper>svg{display:block!important;width:100%!important;height:100vh!important;break-before:page;overflow:hidden!important}
      #p5book-paper>svg:first-child{break-before:auto}
    }`;
  const svg = (tag, attrs) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs))
      node.setAttribute(key, value);
    return node;
  };
  const cleanup = () => {
    host.remove();
    style.remove();
    window.removeEventListener("afterprint", cleanup);
  };
  document.head.append(style);
  document.body.append(host);
  try {
    for (let i = 0; i < book._pageImages.length; i++) {
      const page = book._printPages[i];
      const w = page?.width || width,
        h = page?.height || height;
      const sheet = svg("svg", {
        viewBox: `0 0 ${w} ${h}`,
        width: w,
        height: h,
        preserveAspectRatio: "none",
      });
      sheet.style.aspectRatio = width + "/" + height;
      for (const layer of page?.layers || [{ image: book._pageImages[i] }]) {
        if (layer.image) {
          sheet.append(
            svg("image", {
              href: layer.image,
              width: w,
              height: h,
              preserveAspectRatio: "none",
            }),
          );
        } else if (layer.rect) {
          const [x, y, rw, rh] = layer.rect;
          sheet.append(
            svg("rect", {
              x: Math.min(x, x + rw),
              y: Math.min(y, y + rh),
              width: Math.abs(rw),
              height: Math.abs(rh),
              transform: "matrix(" + layer.matrix.join(" ") + ")",
              fill: layer.color,
              opacity: layer.alpha,
            }),
          );
        } else {
          const t = svg("text", {
            x: layer.x,
            y: layer.y,
            transform: "matrix(" + layer.matrix.join(" ") + ")",
            fill: layer.color,
            opacity: layer.alpha,
            "text-anchor": layer.anchor,
          });
          t.style.font = layer.font;
          t.style.whiteSpace = "pre";
          t.style.letterSpacing = layer.spacing || "normal";
          t.textContent = layer.text;
          sheet.append(t);
        }
      }
      if (book._printMarks && book._bleed) {
        const b = book._bleed * mm;
        for (const x of [b, width - b])
          for (const y of [b, height - b]) {
            const sx = x === b ? 1 : -1,
              sy = y === b ? 1 : -1;
            sheet.append(
              svg("path", {
                transform: `scale(${w / width} ${h / height})`,
                d: `M${x - sx * b} ${y}H${x - sx}M${x} ${y - sy * b}V${y - sy}`,
                stroke: "#555",
                "stroke-width": 0.3,
              }),
            );
          }
      }
      host.append(sheet);
      if (i % 25 === 24) {
        progress(i + 1, book._pageImages.length);
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    await document.fonts.ready;
    window.addEventListener("afterprint", cleanup);
    window.print();
  } catch (error) {
    cleanup();
    throw error;
  }
}
