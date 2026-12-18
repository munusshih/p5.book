// Browser-only, experimental adapter used by test-svg-pdf-examples.js.
// Private p5 recorder hooks are deliberate here; this is not a production API.
function installSvgPdfExperiment(config) {
  const state = window.svgPdfExperiment = { pages: [], fonts: [], warnings: [], ready: false };
  let book;
  p5.registerAddon((P5, fn) => {
    const create = fn.createBook;
    fn.createBook = function (...args) {
      book = create.apply(this, args);
      const dpi = book.setDPI.bind(book);
      book.setDPI = value => dpi(Math.min(value, 96));
      book._showViewer = () => {};
      return book;
    };
    const load = fn.loadFont;
    fn.loadFont = async function (...args) {
      const font = await load.apply(this, args);
      state.fonts.push({ family: font.face.family.replace(/["']/g, ''), url: new URL(args[0], document.baseURI).href });
      return font;
    };
  });
  const setup = window.setup;
  const draw = window.draw;
  window.setup = async function () {
    try {
      await setup();
      book._p.noLoop();
      state.ready = true;
    } catch (error) { state.error = error.stack; }
  };
  window.draw = () => {};

  function recordLayer(p) {
    // Native SVG methods are not installed on p5.Graphics in 2.4.0.
    // Borrow the internal adapters explicitly for this experiment.
    for (const name of ['_svgCaptureAdapters', '_svgCaptureState']) {
      if (!p[name]) p[name] = book._p[name];
    }
    const record = new p5.ShapeCollection(p);
    record.begin({ draw: true });
    // ShapeCollection.begin/end normally push/pop drawing state. Cancel that
    // outer push so capture does not reset styles that a sketch carries to its
    // next page. Manage only the recorder's lifetime below.
    record.recorder.stop();
    p.pop();
    record.recorder.start();
    const ctx = p.drawingContext;
    const restores = [];
    const texts = [];
    const requestedTexts = [];
    const rendererText = p._renderer.text;
    p._renderer.text = function (...args) {
      requestedTexts.push(String(args[0]));
      return rendererText.apply(this, args);
    };
    restores.push(() => { p._renderer.text = rendererText; });
    if (ctx instanceof CanvasRenderingContext2D) {
      for (const method of ['fillText', 'strokeText']) {
        const original = ctx[method];
        ctx[method] = function (value, x, y, maxWidth) {
          const style = document.createElement('span').style;
          style.font = this.font;
          const matrix = this.getTransform();
          const density = p.pixelDensity();
          const baseline = this.textBaseline;
          const currentMetrics = this.measureText(String(value));
          this.textBaseline = 'alphabetic';
          const alphaMetrics = this.measureText(String(value));
          this.textBaseline = baseline;
          // svg2pdf does not reliably implement Canvas-equivalent baselines.
          // Normalize to an alphabetic baseline using the browser's font metrics.
          const alphaY = y - currentMetrics.actualBoundingBoxAscent + alphaMetrics.actualBoundingBoxAscent;
          const attrs = {
            x, y: alphaY, transform: `matrix(${[matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f].map(v => v / density).join(' ')})`,
            'font-family': style.fontFamily,
            'font-size': style.fontSize,
            'font-weight': style.fontWeight || 'normal',
            'font-style': style.fontStyle || 'normal',
            'text-anchor': ({ center: 'middle', right: 'end', end: 'end' })[this.textAlign] || 'start',
            'dominant-baseline': 'alphabetic',
            direction: this.direction,
            'letter-spacing': this.letterSpacing || '0px',
            opacity: this.globalAlpha,
            fill: method === 'fillText' ? this.fillStyle : 'none',
            stroke: method === 'strokeText' ? this.strokeStyle : 'none',
            'stroke-width': this.lineWidth,
          };
          if (typeof attrs.fill !== 'string' || typeof attrs.stroke !== 'string') {
            state.warnings.push('Canvas gradient or pattern text needs a dedicated paint adapter.');
          }
          const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
          el.textContent = String(value);
          // A node in the recording preserves interleaved text/shape ordering.
          record.recorder.addNode({ toSVGElement(visitor) { visitor.svgElement.appendChild(el.cloneNode(true)); } });
          texts.push({ text: String(value), font: this.font, baseline: this.textBaseline });
          if (maxWidth !== undefined) state.warnings.push('Canvas maxWidth text compression is not implemented.');
          return original.apply(this, arguments);
        };
        restores.push(() => { ctx[method] = original; });
      }
    }
    return () => {
      for (const restore of restores) restore();
      record.recorder.stop();
      record.data = record.recorder.getRecord();
      delete record.recorder;
      return { svg: book._p.getSVG.call(p, record), texts, requestedTexts };
    };
  }

  state.run = async () => {
    const p = book._p;
    const indices = config.indices || Array.from({ length: book.totalPages }, (_, i) => i);
    const addPage = book.addPage.bind(book);
    const renderer = p.drawingContext instanceof CanvasRenderingContext2D ? 'P2D' : 'WEBGL';
    if (renderer === 'WEBGL') state.warnings.push('WebGL glyphs, depth, perspective, and accumulated pixels are not preserved by this 2D adapter.');
    let finishMain, finishBleed;
    book.addPage = function () {
      const main = finishMain();
      const bleed = finishBleed?.();
      const pageNumber = book.pageNumber;
      const width = p.width * book.bleedWidth / book._trimW;
      const height = p.height * book.bleedHeight / book._trimH;
      const root = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      root.setAttribute('width', width);
      root.setAttribute('height', height);
      root.setAttribute('viewBox', `0 0 ${width} ${height}`);
      function layer(markup, x, y, w, h) {
        const svg = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
        for (const [name, value] of Object.entries({ x, y, width: w, height: h, overflow: 'hidden', preserveAspectRatio: 'none' })) svg.setAttribute(name, value);
        root.appendChild(svg);
      }
      if (bleed) layer(bleed.svg, 0, 0, width, height);
      layer(main.svg, p.width * book._bleed / book._trimW, p.height * book._bleed / book._trimH, p.width, p.height);
      state.pages.push({ pageNumber, svg: new XMLSerializer().serializeToString(root),
        texts: [...(bleed?.texts || []), ...main.texts], requestedTexts: [...(bleed?.requestedTexts || []), ...main.requestedTexts], width, height });
      // Original raster capture remains the reference for this same frame.
      addPage();
    };
    for (const index of indices) {
      book._page = index;
      window.draw = () => {
        finishMain = recordLayer(p);
        finishBleed = book._bleedGfx ? recordLayer(book._bleedGfx) : undefined;
        draw();
      };
      await p.redraw();
      await book._pageQueue;
    }
    window.draw = () => {};
    const mmPerUnit = ({ in: 25.4, mm: 1, cm: 10, pt: 25.4 / 72 })[book._unit];
    const widthPt = book.bleedWidth * mmPerUnit * 72 / 25.4;
    const heightPt = book.bleedHeight * mmPerUnit * 72 / 25.4;
    const fonts = [];
    for (const font of state.fonts) {
      const response = await fetch(font.url);
      if (!response.ok) throw new Error(`Font fetch ${response.status}: ${font.url}`);
      const bytes = new Uint8Array(await response.arrayBuffer());
      const signature = String.fromCharCode(...bytes.slice(0, 4));
      fonts.push({ ...font, base64: btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')), signature });
    }
    const pdf = new jspdf.jsPDF({ unit: 'pt', format: [widthPt, heightPt], orientation: widthPt > heightPt ? 'l' : 'p', compress: true });
    const fontWarnings = [];
    for (const font of fonts) {
      if (!state.pages.some(item => item.texts.length)) continue;
      if (font.signature === 'OTTO') {
        fontWarnings.push(`${font.family}: CFF-based OTF requires conversion or an outline fallback; not embedded in this experiment.`);
        continue;
      }
      const name = `font-${font.family}.ttf`;
      pdf.addFileToVFS(name, font.base64);
      pdf.addFont(name, font.family, 'normal');
    }
    const defaultFonts = new Set(['serif', 'sans-serif', 'monospace', 'helvetica', 'times', 'courier']);
    const missingFonts = new Set();
    for (let i = 0; i < state.pages.length; i++) {
      const item = state.pages[i];
      if (i) pdf.addPage([widthPt, heightPt], widthPt > heightPt ? 'l' : 'p');
      const svg = new DOMParser().parseFromString(item.svg, 'image/svg+xml').documentElement;
      for (const el of svg.querySelectorAll('text')) {
        const family = el.getAttribute('font-family').replace(/["']/g, '').split(',')[0].trim();
        const embedded = fonts.find(f => f.family === family && f.signature !== 'OTTO');
        if (embedded) el.setAttribute('font-family', family);
        if (!embedded && !defaultFonts.has(family.toLowerCase())) {
          missingFonts.add(family);
          el.setAttribute('font-family', /georgia|times/i.test(family) ? 'serif' : 'sans-serif');
        }
      }
      document.body.appendChild(svg);
      try { await pdf.svg(svg, { x: 0, y: 0, width: widthPt, height: heightPt }); }
      finally { svg.remove(); }
      // Keep the book's existing PDF print marks around the vector page too.
      if (book._printMarks) {
        // The existing helper uses book units, while this PDF uses points.
        const scale = mmPerUnit * 72 / 25.4;
        book._drawPrintMarksOn.call({ _unit: 'pt' }, pdf, book._trimW * scale, book._trimH * scale, book._bleed * scale);
      }
    }
    return {
      renderer, originalPageCount: book.totalPages, selectedPages: indices.map(i => i + 1),
      unsupportedTextPages: state.pages.filter(item => item.requestedTexts.length && !item.texts.length).map(item => item.pageNumber),
      widthPt, heightPt, fonts: fonts.map(({ base64, ...font }) => font),
      warnings: [...new Set([...state.warnings, ...fontWarnings, ...Array.from(missingFonts, f => `PDF substitutes ${f}.`)])],
      pages: state.pages,
      raster: book._pdf.output('datauristring').split(',')[1],
      vector: pdf.output('datauristring').split(',')[1],
    };
  };
}
