// Isolated API prototype. Not loaded by p5.book or any other example.
// Captures setup pages, accumulated frames, and multiple pages per draw(),
// preserving supported text/geometry alongside isolated image regions.
// Private native p5 recorder hooks are experimental.
(() => {
  const modes = new Set(["auto", "raster", "vector"]);
  const fonts = new Map();
  let nextRegionId = 0;
  // Test backend receives original font files, never substitute font outlines.
  window.experimentalExportFonts = () => [...fonts].map(([family, font]) => ({ family, bytes: font.bytes }));
  const normalizeFamily = value => value.replace(/["']/g, "").split(",")[0].trim();
  const standardFonts = new Map([["sans-serif", "helvetica"], ["arial", "helvetica"], ["helvetica", "helvetica"], ["serif", "times"], ["times new roman", "times"], ["times", "times"], ["monospace", "courier"], ["courier new", "courier"], ["courier", "courier"]]);
  function validateMode(mode) {
    if (!modes.has(mode)) throw new Error(`Unknown exportMode: ${mode}`);
    return mode;
  }
  async function renderVector(pdf, svg, options) {
    // jsPDF carries drawing defaults across pages. SVG conversion assumes a
    // fresh default state and only emits properties that differ from it.
    // Reset both scratch and destination imports so a prior SVG cannot change
    // a later page's caps, joins, dashes, text color, font style, or opacity.
    pdf.setLineCap("butt"); pdf.setLineJoin("miter"); pdf.setLineMiterLimit(4);
    pdf.setLineDashPattern([], 0); pdf.setDrawColor(0); pdf.setFillColor(0); pdf.setTextColor(0);
    pdf.setFont("times", "normal"); pdf.setCharSpace(0);
    pdf.setGState(new pdf.GState({ opacity: 1, "stroke-opacity": 1, "blend-mode": "Normal" }));
    await pdf.svg(svg, options);
  }
  function recordPage(p, owner = p) {
    const flags = new Set();
    const regions = [];
    const tiles = [];
    let textPaintCharacters = 0, backgroundDepth = 0;
    if (!(p.drawingContext instanceof CanvasRenderingContext2D)) {
      return () => ({ svg: null, flags: ["webgl"], regions });
    }
    for (const name of ["_svgCaptureAdapters", "_svgCaptureState"]) if (!p[name]) p[name] = owner[name];
    const shape = new p5.ShapeCollection(p);
    shape.begin({ draw: true });
    shape.recorder.stop(); p.pop(); shape.recorder.start();
    const ctx = p.drawingContext;
    const renderer = p._renderer;
    const restores = [];
    const addNode = shape.recorder.addNode.bind(shape.recorder);
    let depth = 0, suppressNative = false, geometryIssue = null, imageOperation = false;
    shape.recorder.addNode = node => {
      if (suppressNative) return;
      if (node.type === "shape") {
        // Native SVG capture omits several Canvas stroke properties. Preserve
        // the actual draw-time state rather than relying on SVG/PDF defaults.
        const attributes = { "data-export-background": backgroundDepth ? "true" : "false", "stroke-linecap": ctx.lineCap, "stroke-linejoin": ctx.lineJoin,
          "stroke-miterlimit": ctx.miterLimit, "stroke-width": ctx.lineWidth,
          "stroke-dasharray": ctx.getLineDash().join(" ") || "none", "stroke-dashoffset": ctx.lineDashOffset };
        const render = node.toSVGElement.bind(node);
        node.toSVGElement = visitor => {
          const previous = new Set(visitor.svgElement.children);
          render(visitor);
          for (const child of visitor.svgElement.children) if (!previous.has(child)) {
            const elements = child.matches("path,rect,circle,ellipse,line,polyline,polygon") ? [child] : child.querySelectorAll("path,rect,circle,ellipse,line,polyline,polygon");
            for (const element of elements) for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
          }
        };
      }
      if (node.type === "background") {
        const render = node.toSVGElement.bind(node);
        node.toSVGElement = visitor => {
          const previous = new Set(visitor.svgElement.children);
          render(visitor);
          for (const child of visitor.svgElement.children) if (!previous.has(child)) child.setAttribute("data-export-background", "true");
        };
      }
      addNode(node);
    };
    function paintIssue() {
      if (ctx.shadowBlur || ctx.shadowOffsetX || ctx.shadowOffsetY) return "canvas-shadow";
      if (geometryIssue) return geometryIssue;
      if (ctx.filter && ctx.filter !== "none") return "canvas-filter";
      if (typeof ctx.fillStyle !== "string" || typeof ctx.strokeStyle !== "string") return "canvas-paint";
      if (imageOperation) return "image-operation";
      return null;
    }
    function inspectGlobal() {
      if (ctx.globalCompositeOperation !== "source-over") flags.add("blend-mode");
      if (p._renderer._clipping) flags.add("canvas-clip");
    }
    // Isolate a single drawing operation on transparent pixels. It is replayed
    // at the Canvas level, so no sketch code, randomness, or layout runs twice.
    function prepareRegion(method, original, args, reason) {
      const canvas = document.createElement("canvas");
      canvas.width = p.canvas.width; canvas.height = p.canvas.height;
      const target = canvas.getContext("2d", { willReadFrequently: true });
      for (const property of ["fillStyle", "strokeStyle", "lineWidth", "lineCap", "lineJoin", "miterLimit", "lineDashOffset", "globalAlpha", "globalCompositeOperation", "shadowColor", "shadowBlur", "shadowOffsetX", "shadowOffsetY", "filter", "font", "fontKerning", "fontStretch", "fontVariantCaps", "textAlign", "textBaseline", "direction", "letterSpacing", "wordSpacing", "imageSmoothingEnabled", "imageSmoothingQuality"]) {
        if (property in ctx) target[property] = ctx[property];
      }
      target.setLineDash(ctx.getLineDash());
      target.setTransform(ctx.getTransform());
      original.apply(target, args);
      const pixels = target.getImageData(0, 0, canvas.width, canvas.height).data;
      let left = canvas.width, top = canvas.height, right = -1, bottom = -1;
      for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
        if (pixels[(y * canvas.width + x) * 4 + 3]) {
          left = Math.min(left, x); right = Math.max(right, x);
          top = Math.min(top, y); bottom = Math.max(bottom, y);
        }
      }
      if (right < 0) return null;
      // Keep a small gutter so the browser/PDF image filter never samples the
      // first antialiased pixel as the outside edge of a tightly cropped image.
      left = Math.max(0, left - 2); top = Math.max(0, top - 2);
      right = Math.min(canvas.width - 1, right + 2); bottom = Math.min(canvas.height - 1, bottom + 2);
      return () => {
        const crop = document.createElement("canvas");
        crop.width = right - left + 1; crop.height = bottom - top + 1;
        const actual = ctx.getImageData(left, top, crop.width, crop.height).data;
        let opaque = true;
        for (let i = 3; i < actual.length; i += 4) if (actual[i] !== 255) { opaque = false; break; }
        // Browser text can rasterize differently on transparent pixels. When
        // the real backdrop is opaque, capture the actual result at this point
        // in the drawing order. Never composite a translucent backdrop twice.
        const includeBackdrop = opaque && (["fillText", "strokeText"].includes(method) || reason === "dense-subpixel-stroke");
        crop.getContext("2d").drawImage(includeBackdrop ? p.canvas : canvas, left, top, crop.width, crop.height, 0, 0, crop.width, crop.height);
        const image = document.createElementNS("http://www.w3.org/2000/svg", "image");
        const id = `region-${++nextRegionId}`;
        image.setAttribute("data-export-region", id);
        const density = p.pixelDensity();
        for (const [key, value] of Object.entries({ x: left / density, y: top / density, width: crop.width / density, height: crop.height / density, href: crop.toDataURL("image/png"), preserveAspectRatio: "none" })) image.setAttribute(key, value);
        addNode({ toSVGElement(visitor) { visitor.svgElement.appendChild(image.cloneNode(true)); } });
        tiles.push({ id, canvas: crop, left, top, width: canvas.width, height: canvas.height });
        regions.push({ reason, operation: method, backdropIncluded: includeBackdrop, bounds: [left / density, top / density, crop.width / density, crop.height / density] });
      };
    }

    for (const name of ["drawShape", "background", "clear", "image", "text"]) {
      const original = renderer[name];
      if (!original) continue;
      renderer[name] = function (...args) {
        const previous = suppressNative;
        const previousGeometry = geometryIssue;
        const previousImage = imageOperation;
        depth++;
        if (name === "background") backgroundDepth++;
        inspectGlobal();
        if (name === "image") imageOperation = true;
        if (name === "drawShape") {
          const count = (args[0]?.contours || []).reduce((total, contour) => total + contour.primitives.reduce((sum, primitive) => sum + (primitive.vertices?.length || 0), 0), 0);
          const transform = ctx.getTransform();
          const strokePixels = ctx.lineWidth * Math.min(Math.hypot(transform.a, transform.b), Math.hypot(transform.c, transform.d));
          // Thousands of overlapping subpixel segments are both expensive and
          // unstable across PDF rasterizers. Keep only that operation as an
          // image; ordinary geometry, text, and higher-resolution strokes stay
          // eligible for vector export. The final PDF must still pass checks.
          if (count > 4096 && strokePixels < 1 && p._renderer.states.strokeColor) geometryIssue = "dense-subpixel-stroke";
        }
        // The native shape/image node must not duplicate the image region.
        if (["drawShape", "image"].includes(name) && paintIssue()) suppressNative = true;
        if (name === "background" && paintIssue()) flags.add("background-effect");
        try { return original.apply(this, args); }
        finally { if (name === "background") backgroundDepth--; depth--; suppressNative = previous; geometryIssue = previousGeometry; imageOperation = previousImage; }
      };
      restores.push(() => { renderer[name] = original; });
    }
    for (const name of ["fill", "stroke", "fillRect", "strokeRect", "drawImage", "putImageData", "clearRect", "fillText", "strokeText", "clip"]) {
      const original = ctx[name];
      ctx[name] = function (...args) {
        inspectGlobal();
        if (!depth) flags.add("direct-canvas");
        if (name === "clip") flags.add("canvas-clip");
        let localIssue = paintIssue();
        let textElement, finishRegion;
        if (name === "fillText" || name === "strokeText") {
          textPaintCharacters += [...String(args[0])].length;
          const style = document.createElement("span").style;
          style.font = this.font;
          const family = normalizeFamily(style.fontFamily);
          const font = fonts.get(family);
          const standard = standardFonts.get(family.toLowerCase());
          const pdfkitText = window.EXPORT_TEXT_BACKEND === "pdfkit";
          if (!pdfkitText && ((!font?.supported && !standard) || (standard && [...String(args[0])].some(ch => ch.codePointAt(0) > 255)) || !["", "normal", "400"].includes(style.fontWeight) || !["", "normal"].includes(style.fontStyle))) localIssue ||= "unsupported-font";
          if (name === "strokeText") localIssue ||= "stroked-text";
          if (args[3] !== undefined) localIssue ||= "compressed-text";
          if (this.direction === "rtl") localIssue ||= "rtl-text";
          if (this.letterSpacing && parseFloat(this.letterSpacing)) localIssue ||= "text-spacing";
          const previousBaseline = this.textBaseline;
          const before = this.measureText(String(args[0]));
          this.textBaseline = "alphabetic";
          const after = this.measureText(String(args[0]));
          this.textBaseline = previousBaseline;
          const m = this.getTransform();
          textElement = document.createElementNS("http://www.w3.org/2000/svg", "text");
          const attrs = {
            x: args[1], y: args[2] - before.actualBoundingBoxAscent + after.actualBoundingBoxAscent,
            transform: `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(v => v / p.pixelDensity()).join(" ")})`,
            "font-family": pdfkitText || font?.supported ? family : standard || family, "font-size": style.fontSize, "font-weight": pdfkitText ? style.fontWeight || "normal" : "normal", "font-style": pdfkitText ? style.fontStyle || "normal" : "normal",
            "text-anchor": ({ center: "middle", right: "end", end: "end" })[this.textAlign] || "start",
            fill: this.fillStyle, opacity: this.globalAlpha,
          };
          for (const [key, value] of Object.entries(attrs)) textElement.setAttribute(key, value);
          // Preserve the browser's measured advances instead of trusting PDF
          // font metrics to reproduce Canvas kerning and spacing.
          const value = String(args[0]);
          const width = this.measureText(value).width;
          const startX = args[1] - (this.textAlign === "center" ? width / 2 : ["right", "end"].includes(this.textAlign) ? width : 0);
          textElement.setAttribute("text-anchor", "start");
          let prefix = "";
          const clusters = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value);
          for (const { segment } of clusters) {
            const run = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
            run.setAttribute("x", startX + this.measureText(prefix + segment).width - this.measureText(segment).width);
            run.textContent = segment;
            textElement.appendChild(run);
            prefix += segment;
          }
        }
        if (localIssue && depth && !flags.size && !["clearRect", "putImageData", "clip"].includes(name)) {
          // A current Canvas path cannot be copied; p5 normally supplies Path2D.
          if (["fill", "stroke"].includes(name) && !(args[0] instanceof Path2D)) flags.add("unrecorded-path");
          else {
            try { finishRegion = prepareRegion(name, original, args, localIssue); }
            catch { flags.add("region-capture-failed"); }
          }
        } else if (textElement) {
          addNode({ toSVGElement(visitor) { visitor.svgElement.appendChild(textElement.cloneNode(true)); } });
        }
        const result = original.apply(this, args);
        if (finishRegion) {
          try { finishRegion(); } catch { flags.add("region-capture-failed"); }
        }
        return result;
      };
      restores.push(() => { ctx[name] = original; });
    }
    const finish = () => {
      for (const restore of restores.reverse()) restore();
      shape.recorder.stop();
      if (p._renderer !== renderer || p.drawingContext !== ctx) {
        return { svg: null, flags: ["renderer-changed"], regions: [], tiles: [] };
      }
      shape.data = shape.recorder.getRecord();
      delete shape.recorder;
      const svg = new DOMParser().parseFromString(owner.getSVG.call(p, shape), "image/svg+xml").documentElement;
      // Drawing commands use logical coordinates, but the actual bitmap is
      // rounded to whole device pixels. Keep that exact drawable extent so
      // image regions land on their original pixel boundaries at any density.
      const density = p.pixelDensity();
      const width = p.canvas.width / density, height = p.canvas.height / density;
      svg.setAttribute("width", width); svg.setAttribute("height", height);
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      // Match the existing raster export's fit to the physical page. SVG's
      // default `meet` would introduce letterboxing when pixel rounding changes
      // the canvas aspect ratio slightly.
      svg.setAttribute("preserveAspectRatio", "none");
      const book = p._optionalVectorBook;
      if (book?._extendedCanvas && p === book._p) {
        // Canvas text and raster regions already include the device offset.
        // Native p5 paths only record explicit sketch transforms.
        for (const child of svg.children) {
          if (child.hasAttribute("data-export-background") && child.getAttribute("data-export-background") === "true") {
            child.setAttribute("width", width);
            child.setAttribute("height", height);
          } else if (child.matches("g,path,rect,circle,ellipse,line,polyline,polygon")) {
            child.setAttribute("transform", `translate(${book.bleedX} ${book.bleedY}) ${child.getAttribute("transform") || ""}`);
          }
        }
      }
      return { svg: new XMLSerializer().serializeToString(svg), flags: [...flags], regions, tiles, textPaintCharacters };
    };
    finish.beginFrame = () => {
      // p5 resets its drawing matrix before each frame even while a page is
      // accumulating. Keep recorded history, but reset the new frame's origin.
      shape.recorder.tStack.stack = [new DOMMatrix()];
      shape.recorder.scopeStack = [shape.recorder.root];
    };
    return finish;
  }

  const explanations = {
    supported: "The exported text and artwork passed the PDF check.",
    "author-choice": "The author chose an image for this page.",
    "unsupported-font": "The page uses a font this PDF converter cannot embed faithfully.",
    "missing-glyph": "The embedded font does not contain every character on this page.",
    "canvas-shadow": "Canvas shadows are not preserved by this recorder.",
    "canvas-filter": "This page uses a Canvas filter.",
    "canvas-clip": "Clipping is outside this prototype's supported drawing operations.",
    "direct-canvas": "This page draws directly to Canvas outside the recorded p5 operations.",
    "blend-mode": "This page uses an unsupported blend mode.",
    "canvas-paint": "The page uses a Canvas gradient or pattern.",
    "stroked-text": "Stroked text is not supported by this prototype.",
    "compressed-text": "Compressed Canvas text is not supported.",
    "text-spacing": "Nonzero text tracking is not supported by this prototype.",
    "rtl-text": "RTL text is not supported by this prototype.",
    webgl: "WebGL needs a separate exporter.",
    "conversion-failed": "The SVG-to-PDF converter could not export this page.",
    "unrecorded-page": "This page was not captured by the vector recorder.",
    "mixed-content": "Supported text and shapes stay editable. Small image regions preserve the effects or letterforms that need them.",
    "background-effect": "A background effect needs the original page image.",
    "unrecorded-path": "A Canvas path could not be isolated safely.",
    "region-capture-failed": "An image region could not be captured safely.",
    "visual-mismatch": "The exported PDF did not match the original page closely enough.",
    "verification-failed": "The exported page could not be checked; the original image was preserved.",
    "text-mismatch": "Some editable text did not survive PDF conversion.",
    "dense-subpixel-stroke": "A dense subpixel curve is preserved as an image region; the rest of the page stays separate.",
    "image-operation": "The drawn image keeps its crop, tint, and export resolution; surrounding text and shapes stay separate.",
    "renderer-changed": "The drawing renderer changed during capture; the original canvas image is preserved.",
  };

  p5.registerAddon((P5, fn, lifecycles) => {
    const load = fn.loadFont;
    fn.loadFont = async function (...args) {
      const font = await load.apply(this, args);
      const family = normalizeFamily(font.face.family);
      try {
        const response = await fetch(new URL(args[0], document.baseURI));
        if (!response.ok) throw new Error(`Font bytes unavailable: ${args[0]}`);
        const bytes = new Uint8Array(await response.arrayBuffer());
        const signature = String.fromCharCode(...bytes.slice(0, 4));
        fonts.set(family, { bytes, supported: signature === "\x00\x01\x00\x00" || signature === "true" });
      } catch {
        // Optional export metadata must not prevent a successfully loaded font
        // from drawing. Its text can still be preserved as a local image.
        fonts.set(family, { bytes: null, supported: false });
      }
      return font;
    };
    const create = fn.createBook;
    fn.createBook = function (...args) {
      const options = args.findLast(value => value && typeof value === "object" && !Array.isArray(value));
      if (!options?.exportMode) return create.apply(this, args);
      const defaultMode = validateMode(options.exportMode);
      const book = create.apply(this, args);
      this._optionalVectorBook = book;
      book._vectorPages = [];
      book._vectorReport = [];
      book._startVectorPage = () => {
        if (book.totalPages != null && book.page >= book.totalPages) return;
        book._finishVectorPage ||= recordPage(book._p);
        if (book._bleedGfx) book._finishBleedPage ||= recordPage(book._bleedGfx, book._p);
      };
      // Install the canvas extension before p5 snapshots renderer methods.
      const setBleed = book.setBleed.bind(book);
      book.setBleed = (...args) => {
        book._finishVectorPage?.();
        book._finishVectorPage = null;
        try { return setBleed(...args); }
        finally { book._startVectorPage(); }
      };
      book.exportReport = () => structuredClone(book._vectorReport);
      const capture = book.addPage.bind(book);
      book.addPage = function ({ exportMode = defaultMode } = {}) {
        validateMode(exportMode);
        if (book.totalPages != null && book.page >= book.totalPages) return;
        const recorded = book._finishVectorPage?.() || { svg: null, flags: ["unrecorded-page"], regions: [] };
        const bleed = book._finishBleedPage?.();
        book._finishVectorPage = null;
        book._finishBleedPage = null;
        // Keep region pixels on the full page's sampling grid. Cropping an
        // image changes PDF renderers' resampling phase at fractional scales,
        // even when its SVG bounds are mathematically identical. Transparent
        // padding changes no content and avoids those per-region shifts.
        const p = book._p, density = p.pixelDensity();
        const fullWidth = book._extendedCanvas ? p.canvas.width : Math.round(p.canvas.width * book.bleedWidth / book._trimW);
        const fullHeight = book._extendedCanvas ? p.canvas.height : Math.round(p.canvas.height * book.bleedHeight / book._trimH);
        const offsetX = book._extendedCanvas ? 0 : Math.round(p.canvas.width * book._bleed / book._trimW);
        const offsetY = book._extendedCanvas ? 0 : Math.round(p.canvas.height * book._bleed / book._trimH);
        const alignRegions = (layer, isBleed) => {
          if (!layer?.svg || !layer.tiles?.length) return;
          const svg = new DOMParser().parseFromString(layer.svg, "image/svg+xml").documentElement;
          for (const tile of layer.tiles) {
            const source = document.createElement("canvas"); source.width = tile.width; source.height = tile.height;
            source.getContext("2d").drawImage(tile.canvas, tile.left, tile.top);
            const page = document.createElement("canvas"); page.width = fullWidth; page.height = fullHeight;
            if (isBleed) page.getContext("2d").drawImage(source, 0, 0, fullWidth, fullHeight);
            else page.getContext("2d").drawImage(source, offsetX, offsetY);
            const image = svg.querySelector(`[data-export-region="${tile.id}"]`);
            // A bleed SVG is stretched to the page; the main SVG is offset.
            const width = isBleed ? tile.width / density : fullWidth / density;
            const height = isBleed ? tile.height / density : fullHeight / density;
            for (const [name, value] of Object.entries({ x: isBleed ? 0 : -offsetX / density, y: isBleed ? 0 : -offsetY / density, width, height, href: page.toDataURL("image/png") })) image.setAttribute(name, value);
          }
          layer.svg = new XMLSerializer().serializeToString(svg);
          delete layer.tiles;
        };
        alignRegions(recorded, false); alignRegions(bleed, true);
        if (bleed && recorded.svg) {
          const p = book._p, density = p.pixelDensity();
          const root = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          const width = fullWidth / density;
          const height = fullHeight / density;
          for (const [name, value] of Object.entries({ width, height, viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: "none" })) root.setAttribute(name, value);
          const layer = (markup, x, y, w, h) => {
            const svg = new DOMParser().parseFromString(markup, "image/svg+xml").documentElement;
            for (const [key, value] of Object.entries({ x, y, width: w, height: h, preserveAspectRatio: "none", overflow: "hidden" })) svg.setAttribute(key, value);
            root.appendChild(svg);
          };
          layer(bleed.svg, 0, 0, width, height);
          layer(recorded.svg, offsetX / density, offsetY / density, p.canvas.width / density, p.canvas.height / density);
          recorded.svg = new XMLSerializer().serializeToString(root);
          recorded.flags.push(...bleed.flags);
          recorded.regions.push(...bleed.regions);
          recorded.textPaintCharacters = (recorded.textPaintCharacters || 0) + (bleed.textPaintCharacters || 0);
        }
        book._vectorPages.push({ ...recorded, requested: exportMode, page: book.pageNumber });
        const result = capture();
        book._startVectorPage();
        return result;
      };

      function registerFonts(pdf) {
        for (const [family, font] of fonts) {
          if (!font.supported) continue;
          const name = `${family}.ttf`;
          const base64 = btoa(Array.from(font.bytes, byte => String.fromCharCode(byte)).join(""));
          pdf.addFileToVFS(name, base64);
          pdf.addFont(name, family, "normal");
        }
      }
      function unsupported(item, svg, pdf) {
        if (item.flags.length) return item.flags[0];
        for (const text of svg.querySelectorAll("text")) {
          const family = normalizeFamily(text.getAttribute("font-family"));
          const font = fonts.get(family);
          if (["helvetica", "times", "courier"].includes(family)) continue;
          if (!font?.supported || text.getAttribute("font-style") !== "normal" || !["normal", "400"].includes(text.getAttribute("font-weight"))) return "unsupported-font";
          const metadata = pdf.getFont(family, "normal").metadata;
          for (const character of text.textContent) {
            if (!/\s/.test(character) && !metadata.characterToGlyph(character.codePointAt(0))) return "missing-glyph";
          }
        }
        return null;
      }
      book.buildExperimentalPDF = async function () {
        if (window.EXPORT_TEXT_BACKEND === "pdfkit") return window.buildPDFKitBook(book);
        await book._pageQueue;
        const pdf = new jspdf.jsPDF({ unit: book._unit, format: [book.bleedWidth, book.bleedHeight], orientation: book.bleedWidth > book.bleedHeight ? "l" : "p", compress: true });
        registerFonts(pdf);
        const reports = [];
        const compiled = [];
        for (let i = 0; i < book._vectorPages.length; i++) {
          const item = book._vectorPages[i];
          const svg = item.svg ? new DOMParser().parseFromString(item.svg, "image/svg+xml").documentElement : null;
          const issue = svg ? unsupported(item, svg, pdf) : item.flags[0];
          let mode = item.requested === "raster" || issue ? "raster" : "vector";
          let reason = item.requested === "raster" ? "author-choice" : issue || "supported";
          if (!issue && item.regions.length && item.requested !== "raster") {
            mode = "hybrid"; reason = "mixed-content";
          }
          if (item.requested === "vector" && item.regions.some(region => region.reason !== "image-operation")) throw new Error(`Page ${item.page}: vector export unavailable. This page contains image regions needed to preserve its appearance.`);
          if (item.requested === "vector" && issue) throw new Error(`Page ${item.page}: vector export unavailable. ${explanations[issue]}`);
          if (i) pdf.addPage([book.bleedWidth, book.bleedHeight], book.bleedWidth > book.bleedHeight ? "l" : "p");
          let verification = null;
          if (mode !== "raster") {
            document.body.appendChild(svg);
            // Each SVG converts in isolation before its page is committed.
            // Failure can fall back without leaving partially drawn vectors.
            const scratch = new jspdf.jsPDF({ unit: book._unit, format: [book.bleedWidth, book.bleedHeight], orientation: book.bleedWidth > book.bleedHeight ? "l" : "p", compress: true });
            registerFonts(scratch);
            try {
              await renderVector(scratch, svg, { x: 0, y: 0, width: book.bleedWidth, height: book.bleedHeight });
              verification = item.verification ||= await window.verifyExportedPDF(scratch, book._rawCanvases[i], svg);
              if (!verification.passed) {
                if (item.requested === "vector") throw new Error(`Export check failed: ${verification.reason}`);
                mode = "raster"; reason = verification.reason;
              }
              if (mode !== "raster") {
              await renderVector(pdf, svg, { x: 0, y: 0, width: book.bleedWidth, height: book.bleedHeight });
              }
            } catch (error) {
              // Do not continue on a partially written destination page.
              // Restart with an explicit image decision for this page.
              if (item.requested === "vector") throw new Error(`Page ${item.page}: ${error.message}`);
              if (item.flags.includes("conversion-failed")) throw error;
              item.flags.push("conversion-failed");
              return book.buildExperimentalPDF();
            } finally { svg.remove(); }
          }
          if (mode === "raster") pdf.addImage(book._rawCanvases[i].toDataURL("image/png"), "PNG", 0, 0, book.bleedWidth, book.bleedHeight);
          if (book._printMarks) book._drawPrintMarksOn(pdf, book._trimW, book._trimH, book._bleed);
          compiled.push({ svg: item.svg, mode });
          reports.push({ page: item.page, requested: item.requested, mode, reason, explanation: explanations[reason], regions: item.regions.map(region => ({ ...region })), verification });
        }
        const finished = book._exportSpread ? await composeSpreads(book, compiled, reports, registerFonts) : pdf;
        for (let i = 0; i < reports.length; i++) {
          const item = book._vectorPages[i], report = reports[i];
          const svg = item.svg ? new DOMParser().parseFromString(item.svg, "image/svg+xml").documentElement : null;
          const retained = report.mode !== "raster";
          const editableCharacters = retained && svg ? [...svg.querySelectorAll("text")].reduce((sum, node) => sum + [...node.textContent].length, 0) : 0;
          const artworkElements = retained && svg ? [...svg.querySelectorAll("path,rect,circle,ellipse,line,polyline,polygon")].filter(node => !node.closest("defs") && node.getAttribute("data-export-background") !== "true").length : 0;
          report.content = { textPaintCharacters: item.textPaintCharacters || 0, editableCharacters, artworkElements,
            onlyBackgroundVector: report.mode === "hybrid" && !editableCharacters && !artworkElements };
          if (report.content.onlyBackgroundVector) report.explanation = "The lettering and artwork are images. Only background paint remains vector.";
        }
        book._vectorReport = reports;
        book._mixedPDF = finished;
        return finished;
      };
      book.setPageExportMode = async function (pageNumber, mode) {
        validateMode(mode);
        const item = book._vectorPages.find(item => item.page === pageNumber);
        if (!item) throw new Error(`Unknown page ${pageNumber}`);
        const previous = item.requested;
        item.requested = mode;
        try { await book.buildExperimentalPDF(); }
        catch (error) { item.requested = previous; throw error; }
      };
      const finishBook = book.finish.bind(book);
      book.finish = (...args) => {
        if (book._finishVectorPage) { book._finishVectorPage(); book._finishVectorPage = null; }
        if (book._finishBleedPage) { book._finishBleedPage(); book._finishBleedPage = null; }
        return finishBook(...args);
      };
      const show = book._showViewer.bind(book);
      book._showViewer = async () => {
        if (book._preparingMixedViewer) return;
        book._preparingMixedViewer = true;
        try {
          await book.buildExperimentalPDF();
          const rasterPDF = book._exportSpread ? book._buildSpreadPDF() : book._pdf;
          const selectedPDF = () => document.querySelector("#p5book-dl-sel")?.value === "pdf-raster" ? rasterPDF : book._mixedPDF;
          book._buildAllPagesPDF = selectedPDF;
          book.saveAllPages = filename => selectedPDF().save(filename || "optional-vector.pdf");
          book.save = book.saveAllPages;
          show();
          installInspector(book);
          window.optionalVectorBook = book;
        } catch (error) {
          book._removeProgressUI();
          const message = document.createElement("p");
          message.setAttribute("role", "alert"); message.textContent = error.message;
          document.body.appendChild(message);
          window.optionalVectorError = error.message;
        }
      };
      book._startVectorPage();
      return book;
    };
    lifecycles.predraw = function () {
      const book = this._optionalVectorBook;
      if (book && (book.totalPages == null || book.page < book.totalPages)) {
        book._startVectorPage();
        book._finishVectorPage?.beginFrame?.();
        book._finishBleedPage?.beginFrame?.();
      }
    };
  });

  async function composeSpreads(book, compiled, reports, registerFonts) {
    const n = compiled.length;
    if (n < 2 || n % 2) throw new Error("Spread export requires an even page count.");
    const pairs = [[0, null]];
    for (let i = 1; i < n - 1; i += 2) pairs.push(book._rtl ? [i + 1, i] : [i, i + 1]);
    pairs.push([n - 1, null]);
    const orientation = width => width > book.bleedHeight ? "l" : "p";
    const pdf = new jspdf.jsPDF({ unit: book._unit, format: [book.bleedWidth, book.bleedHeight], orientation: orientation(book.bleedWidth), compress: true });
    registerFonts(pdf);
    for (let output = 0; output < pairs.length; output++) {
      const [left, right] = pairs[output];
      const width = right === null ? book.bleedWidth : book._trimW * 2 + book._bleed * 2;
      if (output) pdf.addPage([width, book.bleedHeight], orientation(width));
      const root = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const height = book.bleedHeight;
      root.setAttribute("width", width * 100); root.setAttribute("height", height * 100);
      root.setAttribute("viewBox", `0 0 ${width * 100} ${height * 100}`);
      const add = (index, x, cropLeft, windowWidth) => {
        const window = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        for (const [name, value] of Object.entries({ x: x * 100, y: 0, width: windowWidth * 100, height: height * 100, viewBox: `0 0 ${windowWidth * 100} ${height * 100}`, overflow: "hidden" })) window.setAttribute(name, value);
        if (compiled[index].mode === "raster") {
          const image = document.createElementNS("http://www.w3.org/2000/svg", "image");
          for (const [name, value] of Object.entries({ x: -cropLeft * 100, y: 0, width: book.bleedWidth * 100, height: height * 100, href: book._rawCanvases[index].toDataURL("image/png"), preserveAspectRatio: "none" })) image.setAttribute(name, value);
          window.appendChild(image);
        } else {
          const svg = new DOMParser().parseFromString(compiled[index].svg, "image/svg+xml").documentElement;
          for (const [name, value] of Object.entries({ x: -cropLeft * 100, y: 0, width: book.bleedWidth * 100, height: height * 100, preserveAspectRatio: "none" })) svg.setAttribute(name, value);
          window.appendChild(svg);
        }
        root.appendChild(window);
      };
      if (right === null) add(left, 0, 0, book.bleedWidth);
      else {
        const half = book._trimW + book._bleed;
        add(left, 0, 0, half); add(right, half, book._bleed, half);
      }
      const reference = right === null ? book._rawCanvases[left] : book._makeSpreadCanvas(book._rawCanvases[left], book._rawCanvases[right]);
      const scratch = new jspdf.jsPDF({ unit: book._unit, format: [width, height], orientation: orientation(width), compress: true });
      registerFonts(scratch);
      document.body.appendChild(root);
      try {
        await renderVector(scratch, root, { x: 0, y: 0, width, height });
        const check = await window.verifyExportedPDF(scratch, reference, root);
        if (check.passed) await renderVector(pdf, root, { x: 0, y: 0, width, height });
        else {
          const indices = right === null ? [left] : [left, right];
          if (indices.some(i => reports[i].requested === "vector")) throw new Error("The composed spread did not pass the export check.");
          pdf.addImage(reference.toDataURL("image/png"), "PNG", 0, 0, width, height);
          for (const index of indices) Object.assign(reports[index], { mode: "raster", reason: check.reason, explanation: explanations[check.reason], verification: check });
        }
      } finally { root.remove(); }
      if (book._printMarks) book._drawPrintMarksOn(pdf, right === null ? book._trimW : book._trimW * 2, book._trimH, book._bleed);
    }
    return pdf;
  }

  function installInspector(book) {
    const viewer = document.querySelector(".p5book-viewer");
    viewer.classList.add("optional-vector-viewer");
    const download = viewer.querySelector("#p5book-dl-sel");
    download.innerHTML = '<option value="pdf-all">PDF</option><option value="pdf-raster">PDF (all images)</option>';
    const aside = document.createElement("aside");
    aside.className = "export-inspector";
    aside.innerHTML = '<p class="experiment-label">EXPERIMENTAL</p><h1>Ready to print.<br>Ready to edit.</h1><p>Automatic export keeps text editable where possible and preserves your artwork.</p><p id="export-summary" role="status"></p><details class="export-details"><summary>How each page was saved</summary><div id="export-pages"></div></details><p class="export-note">Previews show the original canvas. Badges describe the PDF. Vector and mixed exports are checked against the original before they are used.</p><details><summary>Example API</summary><pre>createBook(5, 7, 6, "in", {\n  exportMode: "auto"\n});\n\nbook.addPage();\nbook.addPage({\n  exportMode: "raster"\n});\n\nbook.exportReport();</pre></details>';
    viewer.appendChild(aside);
    function updateBadges() {
      for (const element of viewer.querySelectorAll("#p5book-stage [data-export-badge]")) element.remove();
      for (const card of viewer.querySelectorAll(".p5book-grid-item")) {
        const report = book.exportReport()[Number(card.dataset.i)];
        if (report) card.appendChild(badge(report));
      }
      const navigation = viewer.querySelector(".p5book-flipbook-nav");
      const select = viewer.querySelector("#p5book-page-select");
      if (navigation && select) navigation.appendChild(badge(book.exportReport()[Number(select.value)]));
    }
    function badge(report) {
      const button = document.createElement("button");
      button.type = "button"; button.className = `export-badge ${report.mode}`;
      button.dataset.exportBadge = "";
      button.textContent = report.content?.onlyBackgroundVector ? "Image content" : ({ vector: "Vector", hybrid: "Mixed", raster: "Image" })[report.mode];
      button.title = report.explanation;
      button.addEventListener("click", event => {
        event.stopPropagation();
        aside.querySelector(".export-details").open = true;
        const card = aside.querySelector(`[data-page="${report.page}"]`);
        card.scrollIntoView({ block: "nearest", behavior: "smooth" });
        card.querySelector("select").focus();
      });
      return button;
    }
    function render() {
      const reports = book.exportReport();
      const count = reports.filter(item => item.mode === "vector").length;
      aside.querySelector("#export-summary").textContent = `${count} vector / ${reports.filter(item => item.mode === "hybrid" && !item.content?.onlyBackgroundVector).length} mixed / ${reports.filter(item => item.mode === "raster" || item.content?.onlyBackgroundVector).length} image content pages`;
      const list = aside.querySelector("#export-pages"); list.replaceChildren();
      for (const report of reports) {
        const card = document.createElement("section"); card.className = "export-page"; card.dataset.page = report.page;
        const heading = document.createElement("h2"); heading.textContent = `Page ${report.page}`; heading.appendChild(badge(report));
        const reason = document.createElement("p"); reason.textContent = report.explanation;
        const label = document.createElement("label"); label.textContent = `Export page ${report.page}`;
        const select = document.createElement("select"); select.setAttribute("aria-label", `Export page ${report.page}`);
        for (const [value, name] of [["auto", "Automatic"], ["raster", "Image"], ["vector", "Require vector"]]) select.add(new Option(name, value));
        select.value = report.requested;
        label.appendChild(select);
        const error = document.createElement("p"); error.className = "export-error"; error.setAttribute("role", "alert");
        select.addEventListener("change", async () => {
          aside.setAttribute("aria-busy", "true");
          for (const control of aside.querySelectorAll("select")) control.disabled = true;
          viewer.querySelector("#p5book-btn-download").disabled = true;
          viewer.querySelector("#p5book-btn-print").disabled = true;
          try { await book.setPageExportMode(report.page, select.value); render(); }
          catch (problem) {
            select.value = report.requested; error.textContent = problem.message;
          } finally {
            aside.removeAttribute("aria-busy");
            for (const control of aside.querySelectorAll("select")) control.disabled = false;
            viewer.querySelector("#p5book-btn-download").disabled = false;
            viewer.querySelector("#p5book-btn-print").disabled = false;
            updateBadges();
          }
        });
        card.append(heading, reason, label, error); list.appendChild(card);
      }
      updateBadges();
    }
    // Observe navigation replacement, not the badge mutations themselves.
    new MutationObserver(records => {
      if (records.some(record => [...record.addedNodes].some(node => node.nodeType === 1 && !node.hasAttribute("data-export-badge")))) updateBadges();
    }).observe(viewer.querySelector("#p5book-stage"), { childList: true });
    render();
  }
})();
