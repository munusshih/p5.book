import { UNITS, MM_PER_UNIT } from "./constants.js";
import { showViewer } from "./viewer.js";
import { downloadPDF } from "./download.js";
import { capturePrint } from "./print.js";
import progressStyles from "./progress.css";

export class Book {
  constructor(
    p,
    widthOrSize,
    heightOrPages,
    totalPagesOrFilename,
    unitOrFilename,
    filenameArg,
  ) {
    if (!window.jspdf) {
      throw new Error(
        "[p5.book] jsPDF not found. Add this before p5.book.js:\n" +
          '<script src="https://unpkg.com/jspdf@latest/dist/jspdf.umd.min.js"></script>',
      );
    }

    const { jsPDF } = window.jspdf;
    this._p = p;

    // ── Extract options object (can appear in any trailing positional arg) ─
    const _isOpts = (v) =>
      v !== null &&
      v !== undefined &&
      typeof v === "object" &&
      !Array.isArray(v);
    let opts = {};
    if (_isOpts(filenameArg)) {
      opts = filenameArg;
      filenameArg = undefined;
    } else if (_isOpts(unitOrFilename)) {
      opts = unitOrFilename;
      unitOrFilename = undefined;
    } else if (_isOpts(totalPagesOrFilename)) {
      opts = totalPagesOrFilename;
      totalPagesOrFilename = undefined;
    }
    // Image encoding options (suggestion #2)
    this._imageType = (opts.imageType || "jpeg").toLowerCase();
    this._jpegQuality = opts.jpegQuality ?? 0.92;
    this._thumbnails = [];
    const autoCanvas = opts.autoCanvas !== false; // suggestion #1
    this._progressBarOverlay = opts.progressBar === true; // full overlay opt-in; default = transparent corner counter

    let format, unit, totalPages, filename;

    if (typeof widthOrSize === "string") {
      format = widthOrSize.toLowerCase();
      totalPages = heightOrPages;
      unit = "mm";
      filename =
        typeof totalPagesOrFilename === "string"
          ? totalPagesOrFilename
          : "book.pdf";
    } else {
      format = [widthOrSize, heightOrPages];
      totalPages = totalPagesOrFilename;
      if (UNITS.includes(unitOrFilename)) {
        unit = unitOrFilename;
        filename = filenameArg || "book.pdf";
      } else {
        unit = "in";
        filename = unitOrFilename || "book.pdf";
      }
    }

    // Guard: warn if totalPages looks wrong (suggestion #13)
    if (
      totalPages !== undefined &&
      totalPages !== null &&
      typeof totalPages !== "number"
    ) {
      console.warn(
        "[p5.book] totalPages should be a number or omitted; got:",
        totalPages,
      );
      totalPages = null;
    }

    this._progressive = opts.progressive ?? (totalPages >= 32 && !this._progressBarOverlay);
    this._compactPages = opts.compactPages ?? this._progressive;
    this._unit = unit;
    this._pdf = new jsPDF({
      unit,
      format,
      orientation: Array.isArray(format) && format[0] > format[1] ? "l" : "p",
    });
    // Store trim dimensions directly from the user-supplied values for custom formats,
    // rather than reading back from jsPDF which may normalise or reorder them.
    if (Array.isArray(format)) {
      this._trimW = format[0];
      this._trimH = format[1];
    } else {
      this._trimW = this._pdf.internal.pageSize.getWidth();
      this._trimH = this._pdf.internal.pageSize.getHeight();
    }

    // Create canvas with the correct aspect ratio automatically (suggestion #1: opt-out).
    if (autoCanvas) {
      const defaultCanvasW = 500;
      const defaultCanvasH = Math.round(
        (defaultCanvasW * this._trimH) / this._trimW,
      );
      this._p.createCanvas(defaultCanvasW, defaultCanvasH);
    }
    this._filename = filename;
    this._bleed = 0;
    this._printMarks = false;
    this._viewSpread = false;
    this._exportSpread = false;
    this._skipCoversInMainPDF = false;
    this._coverInnerPagesInCoverPDF = false;
    this._innerSpineColor = "#ffffff"; // inside spine panel for separate-cover-stock export
    this._saddleStitch = false;
    this._rtl = false;
    this._dpi = null;
    this._pageThickMM = 0.1; // mm per leaf (one sheet = two pages)
    this._3dColors = { bg: null, edge: ["#f0ece4", "#f0ece4", "#f0ece4"] };
    this._3dHideColors = false;
    this._viewerMode = opts.progressive === true ? "grid" : "flipbook";
    this._flipAnimation = false;
    this._flipDuration = 600;
    this._bleedWarnedOnce = false; // suggestion #17
    this.bleed = new Proxy(
      {},
      {
        get: (_, prop) => {
          // suggestion #17: warn once if bleed is accessed before setBleed()
          if (!this._bleedWarnedOnce) {
            this._bleedWarnedOnce = true;
            console.warn(
              "[p5.book] book.bleed accessed before setBleed() — calls are no-ops. " +
                "Add book.setBleed(amount) in setup() to enable bleed.",
            );
          }
          return prop === "draw" ? () => {} : () => {};
        },
      },
    );
    // ── spine — lazy-init getter (suggestion #3) ─────────────────────────
    this._spineGfx = null;
    this._spineThicknessMM = null; // null = auto-calculate from page count
    this._pageImages = [];
    this._rawCanvases = [];
    this._columns = 1;
    this._columnGutter = 20;
    this._page = 0; // backing field — use book.page getter to read (suggestion #14)
    this.totalPages = totalPages != null ? totalPages : null;
    this._progressEl = null;
    this._viewerShown = false;
    this._pagesProcessed = 0; // increments inside rAF so browser can paint each step
    this._pageQueue = Promise.resolve();
    this._addPageOverflowWarned = false;
    // Render at print density from the outset. Enlarging a finished page
    // during export would not recover detail lost at preview resolution.
    this._printDPI = autoCanvas && this._p.drawingContext instanceof CanvasRenderingContext2D ? (opts.printDPI ?? 300) : 0;
    if (this._printDPI) this.setDPI(this._printDPI);
    this._printPages = [];
    if (opts.editableText !== false) this._capturePrint = capturePrint(this);
    if (this._progressive && this.totalPages > 0) {
      this._startBackgroundRendering();
      // Let synchronous setup finish configuring bleed, spreads and direction.
      queueMicrotask(() => {
        if (!this._viewerShown) showViewer(this, true);
      });
    } else if (this.totalPages != null) this._createProgressUI();
  }

  // Hidden tabs usually receive no animation frames. Give both the encoder
  // and p5 a task source that does not depend on the display refresh cycle.
  _startBackgroundRendering() {
    const channel = new MessageChannel();
    let pending = false, drawing = false, stopped = false;
    let encode = null, frame;
    const wake = () => {
      if (stopped || pending || !document.hidden) return;
      pending = true;
      channel.port2.postMessage(null);
    };
    const flush = () => {
      const work = encode;
      encode = null;
      work?.();
    };
    this._schedulePage = work => {
      encode = work;
      if (document.hidden) wake();
      else frame = requestAnimationFrame(flush);
    };
    const visibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        wake();
      } else if (encode) {
        frame = requestAnimationFrame(flush);
      }
    };
    const stop = () => {
      stopped = true;
      document.removeEventListener("visibilitychange", visibility);
      channel.port1.close();
      channel.port2.close();
      this._schedulePage = null;
      this._stopBackgroundRendering = null;
    };
    this._stopBackgroundRendering = stop;
    channel.port1.onmessage = async () => {
      pending = false;
      if (stopped || !document.hidden) return;
      if (encode) {
        flush();
        wake();
        return;
      }
      // Leave p5's own loop intact for tab reactivation. Respect noLoop()
      // and wait for the previous capture before drawing another page.
      const p = this._p;
      if (drawing || !p.isLooping() || this.page >= this.totalPages ||
          this._pagesProcessed < this.page) return;
      if (!p._setupDone || p._inUserDraw) {
        setTimeout(wake, 100);
        return;
      }
      drawing = true;
      try {
        await p.redraw();
        wake();
      } catch (error) {
        stop();
        throw error;
      } finally {
        drawing = false;
      }
    };
    document.addEventListener("visibilitychange", visibility);
    wake();
  }

  _createProgressUI() {
    if (!document.getElementById("p5book-progress-styles")) {
      const s = document.createElement("style");
      s.id = "p5book-progress-styles";
      s.textContent = progressStyles;
      document.head.appendChild(s);
    }
    const v = this._progressBarOverlay ? "overlay" : "corner";
    const label = this._progressBarOverlay
      ? `rendering page 0 / ${this.totalPages}`
      : `0 / ${this.totalPages}`;
    const el = document.createElement("div");
    el.id = "p5book-progress";
    el.className = `is-${v}`;
    el.innerHTML = `
      <div id="p5book-prog-label" class="is-${v}">${label}</div>
      <div class="p5book-prog-track is-${v}">
        <div id="p5book-prog-bar" class="is-${v}"></div>
      </div>
    `;
    document.body.appendChild(el);
    this._progressEl = el;
  }

  _updateProgressUI() {
    if (!this._progressEl) return;
    const pct = Math.round((this._pagesProcessed / this.totalPages) * 100);
    const bar = this._progressEl.querySelector("#p5book-prog-bar");
    const lbl = this._progressEl.querySelector("#p5book-prog-label");
    if (bar) bar.style.width = pct + "%";
    if (lbl)
      lbl.textContent = this._progressBarOverlay
        ? `rendering page ${this._pagesProcessed} / ${this.totalPages}`
        : `${this._pagesProcessed} / ${this.totalPages}`;
  }

  _removeProgressUI() {
    if (this._progressEl) {
      this._progressEl.remove();
      this._progressEl = null;
    }
  }

  /** Current page index (0-based). Read-only. */
  get page() {
    return this._page;
  }

  _spineWidthPx() {
    const trimHmm = this._trimH * (MM_PER_UNIT[this._unit] || 25.4);
    const spineMM =
      this._spineThicknessMM ??
      Math.max(
        3,
        Math.ceil((this.totalPages || 1) / 2) * this._pageThickMM + 2,
      );
    return Math.max(8, Math.round((this._p.height * spineMM) / trimHmm));
  }

  _createSpineGraphics(copyFrom = null) {
    const gfx = this._p.createGraphics(this._spineWidthPx(), this._p.height);
    gfx.pixelDensity(this._p.pixelDensity());
    gfx.draw = (fn) => fn(gfx);

    if (copyFrom?.canvas) {
      const ctx = gfx.canvas.getContext("2d");
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(
        copyFrom.canvas,
        0,
        0,
        copyFrom.canvas.width,
        copyFrom.canvas.height,
        0,
        0,
        gfx.canvas.width,
        gfx.canvas.height,
      );
      ctx.restore();
    }

    return gfx;
  }

  _rebuildSpineGraphics() {
    if (!this._spineGfx) return;
    const old = this._spineGfx;
    this._spineGfx = this._createSpineGraphics(old);
    old.remove?.();
  }

  /** A p5.Graphics buffer for the spine face. Created lazily on first access.
   *  Width is proportional to the computed spine thickness; height matches the canvas.
   *  Call draw(fn) for a scoped helper, or use p5 methods directly. */
  get spine() {
    if (!this._spineGfx) {
      this._spineGfx = this._createSpineGraphics();
    }
    return this._spineGfx;
  }

  /** Set canvas DPI for print quality. pixelDensity is derived from trim width;
   *  canvas height is resized to match the trim aspect ratio so both axes hit the
   *  exact target DPI. Call in setup() before addPage(). */
  setDPI(dpi) {
    if (this.page > 0)
      throw new Error("[p5.book] setDPI() must be called before addPage()");
    dpi = Math.max(this._printDPI || 0, dpi);
    this._dpi = dpi;
    const mmPU = MM_PER_UNIT[this._unit] || 25.4;
    const trimW_in = (this._trimW * mmPU) / 25.4;
    const trimH_in = (this._trimH * mmPU) / 25.4;
    let density = (dpi * trimW_in) / this._p.width;
    // Resize canvas height so physical pixels = dpi × trimH_in (correct DPI on both axes)
    const physH = Math.round(dpi * trimH_in);
    const logH = Math.round(physH / density);
    if (this._printDPI) density = Math.max(
      Math.ceil(dpi * trimW_in - 1e-7) / this._p.width,
      Math.ceil(dpi * trimH_in - 1e-7) / logH,
    );
    this._p.pixelDensity(density);
    if (logH !== this._p.height) this._p.resizeCanvas(this._p.width, logH);
    this._rebuildSpineGraphics();
    if (this._bleed) this._configureBleed();
  }

  /** Set the 3D viewer background color.
   *  @param {string} color  CSS color string (or null for transparent). */
  set3DBackground(color) {
    this._3dColors.bg = color;
  }

  /** Set the cover edges and page-stack texture color in the 3D viewer.
   *  @param {string|string[]} color  CSS color string, or array of up to 3:
   *                                  [fore-edge (right), top, bottom]. */
  set3DEdgeColor(color) {
    const arr = Array.isArray(color) ? color : [color];
    // Pad missing entries with the last supplied value
    this._3dColors.edge = [0, 1, 2].map((i) => arr[i] ?? arr[arr.length - 1]);
  }

  /** Show or hide the color pickers in the 3D viewer GUI.
   *  @param {boolean} visible  Pass false to hide, true to show (default true). */
  showColorPickers(visible = true) {
    this._3dHideColors = !visible;
  }

  /** Enable saddle-stitch imposition button in the viewer. Page count must be divisible by 4. */
  setSaddleStitch(enabled) {
    this._saddleStitch = !!enabled;
  }

  /** Set the default viewer mode when the viewer opens.
   *  @param {string} mode  "flipbook" (default), "grid", or "3d" */
  setViewerMode(mode) {
    if (["flipbook", "grid", "3d"].includes(mode)) {
      this._viewerMode = mode;
    } else {
      console.warn(
        `[p5.book] Invalid viewer mode "${mode}". Use "flipbook", "grid", or "3d".`,
      );
    }
  }

  /** Set the initial flipbook animation preference in setup(). */
  setFlipAnimation(enabled = true) {
    this._flipAnimation = !!enabled;
  }

  /** Set the duration of an automatic page turn in milliseconds. */
  setFlipDuration(ms) {
    if (Number.isFinite(ms) && ms > 0) this._flipDuration = ms;
  }

  /** Override the computed spine width with an explicit value.
   *  By default the spine width is derived from `totalPages × pageThickness`.
   *  Use this when you know the exact finished spine thickness (e.g. from a
   *  printer spec sheet) and want to skip the auto-calculation entirely.
   *  Pass `null` to revert to the automatic calculation.
   *
   * @param {number|null} thickness  Spine thickness (or null to auto-calculate).
   * @param {string}      [unit]     'mm' (default), 'in', or 'pt'.
   *
   * @example
   * // fix spine to exactly 12 mm
   * book.setSpineThickness(12);
   *
   * // same value in inches
   * book.setSpineThickness(0.47, 'in');
   *
   * // revert to automatic calculation
   * book.setSpineThickness(null);
   */
  setSpineThickness(thickness, unit = "mm") {
    if (thickness === null || thickness === undefined) {
      this._spineThicknessMM = null;
    } else {
      this._spineThicknessMM = thickness * (MM_PER_UNIT[unit] || 1);
    }
    this._rebuildSpineGraphics();
  }

  setPageThickness(thickness, unit = "mm") {
    this._pageThickMM = thickness * (MM_PER_UNIT[unit] || 1);
    this._rebuildSpineGraphics();
  }

  /** Enable spread layout for viewer and export in one call.
   *  setSpread(true)          => view=true, export=true (backward compatible)
   *  setSpread(true, false)   => view=true, export=false
   *  setSpread(false, true)   => view=false, export=true
   *  Total page count must be even when export spread is enabled.
   *  Call in setup() before addPage(). */
  setSpread(viewEnabled, exportEnabled = viewEnabled) {
    if (this.page > 0)
      throw new Error("[p5.book] setSpread() must be called before addPage()");
    this._viewSpread = !!viewEnabled;
    this._exportSpread = !!exportEnabled;
  }

  /** Control spread pairing in viewer/preview only.
   *  @param {boolean} enabled  true = cover/back solo + interior spreads in viewer. */
  setViewSpread(enabled = true) {
    if (this.page > 0)
      throw new Error(
        "[p5.book] setViewSpread() must be called before addPage()",
      );
    this._viewSpread = !!enabled;
  }

  /** Control spread pairing in main PDF export/print only.
   *  @param {boolean} enabled  true = export spread PDF, false = export single pages. */
  setExportSpread(enabled = true) {
    if (this.page > 0)
      throw new Error(
        "[p5.book] setExportSpread() must be called before addPage()",
      );
    this._exportSpread = !!enabled;
  }

  /** Skip the first and last page in the main PDF export.
   *  Useful when you want covers to export only via saveCover().
   *  Applies to both download and print when export type is "PDF".
   *  @param {boolean} skip  true = omit cover/back cover (default false). */
  setSkipCoversInMainPDF(skip = true) {
    this._skipCoversInMainPDF = !!skip;
  }

  /** Perfect-binding cover mode (separate cover stock).
   *  When enabled:
   *  - saveCover() exports 2 sides:
   *    side 1 = back cover | spine | front cover
   *    side 2 = first interior | inner spine | last interior
   *  - main PDF download/print excludes cover/back and first/last interior pages.
   *  @param {boolean} enabled  true to enable (default), false to disable. */
  setSeparateCoverStock(enabled = true) {
    const on = !!enabled;
    this._coverInnerPagesInCoverPDF = on;
    this._skipCoversInMainPDF = on;
  }

  /** Inside spine panel color for separate-cover-stock cover export.
   *  Used on cover PDF page 2 (inside side) between first and last interior pages.
   *  Set to a CSS color string (for example "#fff", "black", "orange").
   *  Defaults to white.
   */
  get innerSpine() {
    return this._innerSpineColor;
  }
  set innerSpine(color) {
    this._innerSpineColor = color || "#ffffff";
  }

  /** Set reading direction. "ltr" (default) = left-to-right; "rtl" = right-to-left
   *  (Arabic, Hebrew, manga, etc.). Affects spread pairing, isLeftPage/isRightPage,
   *  and viewer arrow-key navigation. Call in setup() before addPage(). */
  setDirection(dir) {
    if (this.page > 0)
      throw new Error(
        "[p5.book] setDirection() must be called before addPage()",
      );
    this._rtl = dir === "rtl";
  }

  /** Add bleed. Page size = trim + bleed on all sides (no extra mark-margin whitespace).
   *  Crop marks are drawn inward from the bleed edges. Call in setup() before addPage().
   *  @param {number} amount   bleed size
   *  @param {string} [unit]   "in", "cm", "mm", "px", "pt" — defaults to book unit */
  setBleed(amount, unit) {
    if (this.page > 0)
      throw new Error("[p5.book] setBleed() must be called before addPage()");
    if (!Number.isFinite(amount) || amount < 0)
      throw new Error("[p5.book] Bleed must be a non-negative number.");
    const srcUnit = unit || this._unit;
    const amountMM = amount * (MM_PER_UNIT[srcUnit] || 25.4);
    this._bleed = amountMM / (MM_PER_UNIT[this._unit] || 25.4);
    this._printMarks = true;
    this._rebuildPDF();

    this._configureBleed();
  }

  get bleedX() { return this._p.width * this._bleed / this._trimW; }
  get bleedY() { return this._p.height * this._bleed / this._trimH; }

  _configureBleed() {
    const p = this._p, renderer = p._renderer, ctx = p.drawingContext;
    this._bleedGfx?.remove();
    this._bleedGfx = null;
    // Older sketches can still request a separate underlay. WebGL keeps
    // the old compositor because its origin and projection differ from 2D.
    Object.defineProperty(this, "bleed", {
      configurable: true,
      get: () => {
        if (!this._bleedGfx) {
          const gfx = p.createGraphics(p.width, p.height);
          gfx.pixelDensity(p.pixelDensity());
          gfx.draw = fn => fn(gfx);
          this._bleedGfx = gfx;
        }
        return this._bleedGfx;
      },
    });
    if (!ctx.setTransform) {
      if (this._bleed) void this.bleed;
      return;
    }

    // Keep p5's logical dimensions at trim size. Only the backing bitmap
    // grows. p5 resets the matrix before every frame and inside clear().
    this._extendedCanvas = true;
    const density = p.pixelDensity();
    this._trimPixelsW = Math.floor(p.width * density);
    this._trimPixelsH = Math.floor(p.height * density);
    const canvas = p.canvas;
    const state = {};
    for (const key in ctx) {
      if (typeof ctx[key] === "string" || typeof ctx[key] === "number" ||
          typeof ctx[key] === "boolean") state[key] = ctx[key];
    }
    const dash = ctx.getLineDash();
    canvas.width = Math.round((p.width + 2 * this.bleedX) * density);
    canvas.height = Math.round((p.height + 2 * this.bleedY) * density);
    canvas.style.width = canvas.width / density + "px";
    canvas.style.height = canvas.height / density + "px";
    for (const key in state) {
      try { ctx[key] = state[key]; } catch { /* read-only context property */ }
    }
    ctx.setLineDash(dash);
    if (!this._bleedReset) {
      const reset = renderer.resetMatrix.bind(renderer);
      let fullPage = false;
      this._bleedReset = renderer.resetMatrix = () => {
        const result = reset();
        if (fullPage) {
          ctx.setTransform(canvas.width / p.width, 0, 0, canvas.height / p.height, 0, 0);
        } else {
          ctx.translate(this.bleedX, this.bleedY);
        }
        return result;
      };
      for (const method of ["background", "clear"]) {
        const original = renderer[method].bind(renderer);
        renderer[method] = (...args) => {
          fullPage = true;
          try { return original(...args); }
          finally { fullPage = false; }
        };
      }
    }
    renderer.resetMatrix();
  }

  /** Show or hide crop marks. setBleed() enables them automatically. */
  setCropMarks(enabled) {
    this._printMarks = !!enabled;
  }

  /** Singular alias for setCropMarks(). */
  setCropMark(enabled) {
    this.setCropMarks(enabled);
  }

  /** Alternate singular alias for setCropMarks(). */
  setTrimMark(enabled) {
    this.setCropMarks(enabled);
  }

  /** Backward-compatible alias for setCropMarks(). */
  setPrintMarks(enabled) {
    this.setCropMarks(enabled);
  }

  /**
   * Set CSS letter-spacing. Persists like textSize(). Call letterSpacing(0) to reset.
   * Also applied to the bleed graphics if setBleed() has been called.
   * @param {number} px  spacing in pixels (negative tightens, positive loosens)
   */
  letterSpacing(px) {
    this._p.drawingContext.letterSpacing = `${px}px`;
    if (this._bleedGfx) {
      this._bleedGfx.drawingContext.letterSpacing = `${px}px`;
    }
    return this;
  }

  get bleedWidth() {
    return this._trimW + 2 * this._bleed;
  }
  get bleedHeight() {
    return this._trimH + 2 * this._bleed;
  }

  _rebuildPDF() {
    const { jsPDF } = window.jspdf;
    // Page size = trim + bleed only — crop marks live within the bleed area
    this._pdf = new jsPDF({
      unit: this._unit,
      format: [this.bleedWidth, this.bleedHeight],
      orientation: this.bleedWidth > this.bleedHeight ? "l" : "p",
    });
  }

  get pageNumber() {
    return this._page + 1;
  }

  get progress() {
    return this.totalPages > 1 ? this._page / (this.totalPages - 1) : 1;
  }

  isFirstPage() {
    return this._page === 0;
  }
  isLastPage() {
    return this._page === this.totalPages - 1;
  }

  isLeftPage() {
    if (!this._viewSpread) {
      console.warn(
        "isLeftPage() is only meaningful when view spread is enabled (setViewSpread(true) or setSpread(true))",
      );
      return false;
    }
    // Cover (page 0) and back cover (last page) are neither left nor right
    if (this._page === 0 || this._page === this.totalPages - 1) {
      return false;
    }
    // LTR: pairs are [1,2],[3,4]... — odd indices are on the left
    // RTL: pairs are [2,1],[4,3]... — even indices are on the left
    return this._rtl ? this._page % 2 === 0 : this._page % 2 === 1;
  }

  isRightPage() {
    if (!this._viewSpread) {
      console.warn(
        "isRightPage() is only meaningful when view spread is enabled (setViewSpread(true) or setSpread(true))",
      );
      return false;
    }
    // Cover (page 0) and back cover (last page) are neither left nor right
    if (this._page === 0 || this._page === this.totalPages - 1) {
      return false;
    }
    // LTR: even indices are on the right; RTL: odd indices are on the right
    return this._rtl ? this._page % 2 === 1 : this._page % 2 === 0;
  }

  addPage() {
    // Guard against one extra draw tick before noLoop() applies.
    // Without this, an unintended page can be captured as the last page.
    if (this.totalPages != null && this._page >= this.totalPages) {
      if (!this._addPageOverflowWarned) {
        this._addPageOverflowWarned = true;
        console.info(
          `[p5.book] Successfully generated ${this.totalPages} pages. Additional addPage() calls are ignored.`,
        );
      }
      return this._pageQueue;
    }

    // ── Capture canvas pixels SYNCHRONOUSLY before the user draws the next page ──
    const b = this._bleed;
    const mainCvs = this._p.canvas;
    this._printPages.push(this._capturePrint?.(this.page + 1 === this.totalPages));
    const rawCanvas = document.createElement("canvas");
    const legacyGL = b > 0 && !this._extendedCanvas;
    rawCanvas.width = legacyGL ? Math.round(mainCvs.width * this.bleedWidth / this._trimW) : mainCvs.width;
    rawCanvas.height = legacyGL ? Math.round(mainCvs.height * this.bleedHeight / this._trimH) : mainCvs.height;
    const context = rawCanvas.getContext("2d");
    if (this._bleedGfx) {
      context.drawImage(this._bleedGfx.canvas, 0, 0, rawCanvas.width, rawCanvas.height);
      this._bleedGfx.clear();
    }
    context.drawImage(mainCvs, Math.round((rawCanvas.width - mainCvs.width) / 2),
      Math.round((rawCanvas.height - mainCvs.height) / 2));

    const pageIndex = this._page;
    this._page++;
    // NOTE: do NOT call _updateProgressUI() here — _page increments synchronously
    // for all pages before the browser paints even once. Progress is updated inside rAF.

    // ── Queue the heavy work (encode + PDF embed) asynchronously ──
    // O(1) queue: chain off the current tail, then replace the tail reference.
    // This avoids the O(n²) promise chain that builds up with many pages.
    const prevTail = this._pageQueue;
    let _resolveThisPage;
    this._pageQueue = new Promise((r) => {
      _resolveThisPage = r;
    });
    prevTail.then(() => {
      const schedule = this._schedulePage || requestAnimationFrame;
      schedule(() => {
        if (pageIndex > 0)
          this._pdf.addPage(
            [this.bleedWidth, this.bleedHeight],
            this.bleedWidth > this.bleedHeight ? "l" : "p",
          );
        this._rawCanvases.push(rawCanvas);
        const fmt = this._imageType === "png" ? "image/png" : "image/jpeg";
        const pdfFmt = this._imageType === "png" ? "PNG" : "JPEG";
        const pageImg = rawCanvas.toDataURL(fmt, this._jpegQuality);
        this._pageImages.push(pageImg);
        if (this._compactPages) {
          const thumb = document.createElement("canvas");
          const scale = Math.min(1, 360 / Math.max(rawCanvas.width, rawCanvas.height));
          thumb.width = Math.max(1, Math.round(rawCanvas.width * scale));
          thumb.height = Math.max(1, Math.round(rawCanvas.height * scale));
          thumb.getContext("2d").drawImage(rawCanvas, 0, 0, thumb.width, thumb.height);
          this._thumbnails[pageIndex] = thumb.toDataURL("image/png");
          // Keep a lossless source for later composition. An image can be
          // evicted from the browser's decoded cache and decoded on demand.
          const image = new Image();
          image.onload = () => {
            image.onload = null;
            if (this._rawCanvases[pageIndex] === rawCanvas) {
              this._rawCanvases[pageIndex] = image;
              rawCanvas.width = rawCanvas.height = 0;
            }
          };
          image.src = fmt === "image/png" ? pageImg : rawCanvas.toDataURL("image/png");
        }
        this._pdf.addImage(
          pageImg,
          pdfFmt,
          0,
          0,
          b > 0 ? this.bleedWidth : this._trimW,
          b > 0 ? this.bleedHeight : this._trimH,
        );
        if (this._printMarks)
          this._drawPrintMarksOn(this._pdf, this._trimW, this._trimH, b);
        this._pagesProcessed++;
        this._updateProgressUI();
        this._refreshGrid?.();
        if (this.totalPages != null && pageIndex === this.totalPages - 1) {
          this._p.noLoop();
          this._stopBackgroundRendering?.();
          this._showViewer();
        }
        _resolveThisPage();
      });
    });
    return this._pageQueue;
  }

  // Draw crop marks inward from the bleed edges.
  // Page size = trim + bleed; mark arms go from the page edge to just before the trim line.
  _drawPrintMarksOn(pdf, trimW, trimH, b) {
    if (b <= 0) return;
    const u = MM_PER_UNIT[this._unit] || 25.4;
    const gap = 1 / u;
    const hair = 0.3 / u;

    const x0 = b,
      y0 = b;
    const x1 = b + trimW,
      y1 = b + trimH;
    const pw = 2 * b + trimW; // page width
    const ph = 2 * b + trimH; // page height

    const lines = [
      [0, y0, x0 - gap, y0],
      [x0, 0, x0, y0 - gap], // TL
      [pw, y0, x1 + gap, y0],
      [x1, 0, x1, y0 - gap], // TR
      [0, y1, x0 - gap, y1],
      [x0, ph, x0, y1 + gap], // BL
      [pw, y1, x1 + gap, y1],
      [x1, ph, x1, y1 + gap], // BR
    ];

    // Draw hairlines in Difference blend mode (white inverts any background)
    pdf.setGState(new pdf.GState({ "blend-mode": "Difference" }));
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(hair);
    lines.forEach(([ax, ay, bx, by]) => pdf.line(ax, ay, bx, by));
    pdf.setGState(new pdf.GState({ "blend-mode": "Normal" }));
  }

  // Composite two raw page canvases side-by-side; removes the inner bleed gutter.
  _makeSpreadCanvas(leftCvs, rightCvs) {
    const b = this._bleed;
    const mainW = this._trimPixelsW ?? this._p.canvas.width;
    const mainH = this._trimPixelsH ?? this._p.canvas.height;
    const spread = document.createElement("canvas");

    if (b > 0) {
      // rawCanvas size: mainW + 2*bleedPx  (bleedPx = mainW * b / trimW)
      // Spread removes inner bleed: [bleedPx | leftTrim | rightTrim | bleedPx]
      const rawW = leftCvs.width;
      const bleedPx = (rawW - mainW) / 2;
      spread.width = 2 * mainW + 2 * bleedPx; // = mainW + rawW
      spread.height = leftCvs.height;
      const ctx = spread.getContext("2d");
      const trimPlusBleed = rawW - bleedPx; // [bleed + trim] width
      // Left page: [bleedPx | trim], i.e. rawW minus its right bleed strip
      ctx.drawImage(
        leftCvs,
        0,
        0,
        trimPlusBleed,
        spread.height,
        0,
        0,
        trimPlusBleed,
        spread.height,
      );
      // Right page: skip its left bleed strip, draw [trim | bleedPx]
      ctx.drawImage(
        rightCvs,
        bleedPx,
        0,
        trimPlusBleed,
        spread.height,
        trimPlusBleed,
        0,
        trimPlusBleed,
        spread.height,
      );
    } else {
      spread.width = mainW * 2;
      spread.height = mainH;
      const ctx = spread.getContext("2d");
      ctx.drawImage(leftCvs, 0, 0, mainW, mainH, 0, 0, mainW, mainH);
      ctx.drawImage(rightCvs, 0, 0, mainW, mainH, mainW, 0, mainW, mainH);
    }
    return spread;
  }

  // Build a PDF from [leftIdx, rightIdx] pairs. null rightIdx = solo page.
  // Solo pages: trimW + 2b wide. Spread pages: 2*trimW + 2b wide (no inner bleed).
  _buildSpreadsFromPairs(pairs) {
    const { jsPDF } = window.jspdf;
    const b = this._bleed;
    const soloW = this.bleedWidth; // trimW + 2b
    const soloH = this.bleedHeight; // trimH + 2b
    const spreadW = 2 * this._trimW + 2 * b; // no inner bleed at gutter
    const orientationFor = (w, h) => (w > h ? "l" : "p");

    const firstIsSolo = pairs[0][1] === null;
    const firstW = firstIsSolo ? soloW : spreadW;
    const pdf = new jsPDF({
      unit: this._unit,
      format: [firstW, soloH],
      orientation: orientationFor(firstW, soloH),
    });

    pairs.forEach(([li, ri], i) => {
      const isSolo = ri === null;
      const pageW = isSolo ? soloW : spreadW;
      if (i > 0) pdf.addPage([pageW, soloH], orientationFor(pageW, soloH));

      const _fmt = this._imageType === "png" ? "image/png" : "image/jpeg";
      const _pdfFmt = this._imageType === "png" ? "PNG" : "JPEG";
      if (isSolo) {
        pdf.addImage(
          this._pageImages[li],
          _pdfFmt,
          0,
          0,
          soloW,
          soloH,
        );
        if (this._printMarks)
          this._drawPrintMarksOn(pdf, this._trimW, this._trimH, b);
      } else {
        const spreadCvs = this._makeSpreadCanvas(
          this._rawCanvases[li],
          this._rawCanvases[ri],
        );
        pdf.addImage(
          spreadCvs.toDataURL(_fmt, this._jpegQuality),
          _pdfFmt,
          0,
          0,
          spreadW,
          soloH,
        );
        if (this._printMarks)
          this._drawPrintMarksOn(pdf, 2 * this._trimW, this._trimH, b);
      }
    });

    return pdf;
  }

  // Reader spread: cover solo, inner pages paired, back cover solo.
  _buildSpreadPDF() {
    const n = this._rawCanvases.length;
    if (n < 2) throw new Error("[p5.book] spread requires at least 2 pages");
    if ((n - 2) % 2 !== 0)
      throw new Error("[p5.book] spread requires an even total page count");

    const pairs = [[0, null]];
    for (let i = 1; i < n - 1; i += 2)
      pairs.push(this._rtl ? [i + 1, i] : [i, i + 1]);
    pairs.push([n - 1, null]);
    return this._buildSpreadsFromPairs(pairs);
  }

  _buildSimplePDFFromIndices(indices) {
    const { jsPDF } = window.jspdf;
    if (!indices || indices.length === 0) {
      throw new Error("[p5.book] no interior pages to export.");
    }

    const pageW = this.bleedWidth;
    const pageH = this.bleedHeight;
    const orientation = pageW > pageH ? "l" : "p";
    const pdf = new jsPDF({
      unit: this._unit,
      format: [pageW, pageH],
      orientation,
    });

    const _fmt = this._imageType === "png" ? "image/png" : "image/jpeg";
    const _pdfFmt = this._imageType === "png" ? "PNG" : "JPEG";
    const b = this._bleed;

    indices.forEach((idx, i) => {
      if (i > 0) pdf.addPage([pageW, pageH], orientation);
      pdf.addImage(
        this._pageImages[idx],
        _pdfFmt,
        0,
        0,
        pageW,
        pageH,
      );
      if (this._printMarks) {
        this._drawPrintMarksOn(pdf, this._trimW, this._trimH, b);
      }
    });

    return pdf;
  }

  _buildMainPDF() {
    const n = this._rawCanvases.length;
    if (n === 0) throw new Error("[p5.book] no pages to export.");

    if (!this._skipCoversInMainPDF) {
      return this._exportSpread ? this._buildSpreadPDF() : this._pdf;
    }

    const skipInnerEnds = this._coverInnerPagesInCoverPDF;
    const start = 1 + (skipInnerEnds ? 1 : 0); // skip cover (+ first interior in separate-cover mode)
    const end = n - 1 - (skipInnerEnds ? 1 : 0); // skip back cover (+ last interior in separate-cover mode)
    const interiorCount = end - start;

    if (interiorCount <= 0) {
      throw new Error(
        skipInnerEnds
          ? "[p5.book] no pages left for main PDF after excluding first/last interior pages in separate-cover-stock mode."
          : "[p5.book] cover-only book: no interior pages left after skipping cover/back cover.",
      );
    }

    if (this._exportSpread) {
      if (interiorCount % 2 !== 0) {
        throw new Error("[p5.book] spread requires an even total page count");
      }
      const pairs = [];
      for (let i = start; i < end; i += 2) {
        pairs.push(this._rtl ? [i + 1, i] : [i, i + 1]);
      }
      return this._buildSpreadsFromPairs(pairs);
    }

    const indices = [];
    for (let i = start; i < end; i++) indices.push(i);
    return this._buildSimplePDFFromIndices(indices);
  }

  // Main PDF with every page (cover through back cover).
  _buildAllPagesPDF() {
    return this._exportSpread ? this._buildSpreadPDF() : this._pdf;
  }

  // Main PDF without cover/back cover; keeps all interior pages.
  _buildNoCoverPDF() {
    const n = this._rawCanvases.length;
    const skipInnerEnds = this._coverInnerPagesInCoverPDF;
    const start = 1 + (skipInnerEnds ? 1 : 0);
    const end = n - 1 - (skipInnerEnds ? 1 : 0);
    const interiorCount = end - start;

    if (interiorCount <= 0) {
      throw new Error(
        skipInnerEnds
          ? "[p5.book] no pages left after excluding first/last interior pages in separate-cover-stock mode."
          : "[p5.book] no interior pages to export.",
      );
    }

    if (this._exportSpread) {
      if (interiorCount % 2 !== 0) {
        throw new Error("[p5.book] spread requires an even total page count");
      }
      const pairs = [];
      for (let i = start; i < end; i += 2) {
        pairs.push(this._rtl ? [i + 1, i] : [i, i + 1]);
      }
      return this._buildSpreadsFromPairs(pairs);
    }

    const indices = [];
    for (let i = start; i < end; i++) indices.push(i);
    return this._buildSimplePDFFromIndices(indices);
  }

  // PDF with only front + back cover pages as separate pages.
  _buildCoversOnlyPDF() {
    const n = this._rawCanvases.length;
    if (n === 0) throw new Error("[p5.book] no pages to export.");
    if (n === 1) return this._buildSimplePDFFromIndices([0]);
    return this._buildSimplePDFFromIndices([0, n - 1]);
  }

  // Saddle-stitch imposition: reorder pages into printer spread pairs.
  _buildSaddleStitchPDF() {
    const n = this._rawCanvases.length;
    if (n % 4 !== 0)
      throw new Error(
        "[p5.book] saveSaddleStitch() requires a page count divisible by 4, got " +
          n,
      );

    const pairs = [];
    for (let k = 0; k < n / 2; k++) {
      const pair = k % 2 === 0 ? [n - 1 - k, k] : [k, n - 1 - k];
      pairs.push(this._rtl ? [pair[1], pair[0]] : pair);
    }
    return this._buildSpreadsFromPairs(pairs);
  }

  // Crop bleed strips off a canvas, returning a trim-area-only canvas.
  // trimPxW/trimPxH default to single-page trim dimensions.
  _makeTrimCanvas(rawCvs, trimPxW, trimPxH) {
    if (this._bleed <= 0) return rawCvs;
    const mainW = this._trimPixelsW ?? this._p.canvas.width;
    const mainH = this._trimPixelsH ?? this._p.canvas.height;
    const bpx = Math.round((mainW * this._bleed) / this._trimW);
    const bpy = Math.round((mainH * this._bleed) / this._trimH);
    const w = trimPxW || mainW;
    const h = trimPxH || mainH;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    c.getContext("2d").drawImage(rawCvs, bpx, bpy, w, h, 0, 0, w, h);
    return c;
  }

  // Build view items for the flipbook/grid viewer.
  // With view spread enabled: cover solo, inner page pairs composited, back cover solo.
  // Without: every raw page individually.
  // showBleed: if true use full bleed canvas; if false crop to trim area.
  _buildViewItems(showBleed = true) {
    const n = this._rawCanvases.length;
    const mainW = this._trimPixelsW ?? this._p.canvas.width;
    const mainH = this._trimPixelsH ?? this._p.canvas.height;
    const isValidSpread = this._viewSpread && n >= 2 && (n - 2) % 2 === 0;
    const _fmt = this._imageType === "png" ? "image/png" : "image/jpeg";
    const toSrc = (cvs) => cvs.toDataURL(_fmt, this._jpegQuality);
    const mayTrim = (cvs, tw, th) =>
      showBleed ? cvs : this._makeTrimCanvas(cvs, tw, th);

    if (!isValidSpread) {
      return this._rawCanvases.map((rc, i) => ({
        src: showBleed || !this._bleed ? this._pageImages[i] : toSrc(mayTrim(rc)),
        thumbnail: showBleed || !this._bleed ? this._thumbnails[i] : undefined,
        label: String(i + 1),
      }));
    }

    const items = [];
    items.push({
      src: showBleed || !this._bleed
        ? this._pageImages[0]
        : toSrc(mayTrim(this._rawCanvases[0])),
      label: "cover",
    });
    for (let i = 1; i < n - 1; i += 2) {
      const [li, ri] = this._rtl ? [i + 1, i] : [i, i + 1];
      const cvs = this._makeSpreadCanvas(
        this._rawCanvases[li],
        this._rawCanvases[ri],
      );
      items.push({
        src: toSrc(mayTrim(cvs, 2 * mainW, mainH)),
        label: `pp.\u00a0${i + 1}–${i + 2}`,
      });
    }
    items.push({
      src: showBleed || !this._bleed
        ? this._pageImages[n - 1]
        : toSrc(mayTrim(this._rawCanvases[n - 1])),
      label: "back cover",
    });
    return items;
  }

  // ── viewer ─────────────────────────────────────────────────
  _showViewer() {
    showViewer(this);
  }

  /** Show the viewer and stop the loop. Use when page count is unknown upfront. */
  finish(filename) {
    if (filename) this._filename = filename;
    this._p.noLoop();
    if (this.totalPages == null) this._capturePrint?.(true);
    return this._pageQueue.then(() => {
      this._stopBackgroundRendering?.();
      this._showViewer();
    });
  }

  async _download(name, noCover) {
    if (this._exporting) return;
    this._exporting = true;
    try {
      await this._pageQueue;
      const n = this._pageImages.length;
      const skip = noCover ? (this._coverInnerPagesInCoverPDF ? 2 : 1) : 0;
      if (n <= skip * 2) throw Error("No pages to export.");
      if (this._exportSpread && n % 2) throw Error("Spreads need an even page count.");
      if (!this._printPages.some(Boolean)) {
        (noCover ? this._buildNoCoverPDF() : this._buildAllPagesPDF()).save(name);
        return;
      }
      const pairs = [];
      for (let i = skip; i < n - skip; i++) {
        if (!this._exportSpread || i === 0 || i === n-1) pairs.push([i,null]);
        else {
          pairs.push(this._rtl ? [i+1,i] : [i,i+1]);
          i++;
        }
      }
      await downloadPDF(this,name,pairs);
    } catch (error) {
      console.error("[p5.book]", error);
      alert("[p5.book] Download failed: " + error.message);
    } finally {
      this._exporting = false;
    }
  }

  /** Download the main PDF using current export settings. */
  save(filename) {
    return this._download(filename || this._filename, this._skipCoversInMainPDF);
  }

  saveAllPages(filename) {
    return this._download(filename || this._filename, false);
  }

  saveNoCover(filename) {
    return this._download(filename || this._filename.replace(/\.pdf$/i, "-no-cover.pdf"), true);
  }

  /** Download PDF with only front and back covers. */
  saveCoversOnly(filename) {
    const name =
      filename || this._filename.replace(/\.pdf$/i, "-covers-only.pdf");
    try {
      this._buildCoversOnlyPDF().save(name);
    } catch (e) {
      console.error("[p5.book]", e.message);
      alert("[p5.book] saveCoversOnly(): " + e.message);
    }
  }

  /** Build a cover-spread PDF: [back cover] [spine] [front cover] on one landscape page. */
  _buildCoverPDF() {
    const { jsPDF } = window.jspdf;
    const mmPerUnit = MM_PER_UNIT[this._unit] || 25.4;
    const n = this._rawCanvases.length;
    if (n === 0) throw new Error("[p5.book] no pages to export.");

    // Spine thickness (same formula as render3D)
    const spineMM =
      this._spineThicknessMM ??
      Math.max(
        3,
        Math.ceil((this.totalPages || 1) / 2) * this._pageThickMM + 2,
      );
    const spineU = spineMM / mmPerUnit;

    const frontCvs = this._rawCanvases[0];
    const backCvs = this._rawCanvases[n - 1];
    const pageW = frontCvs.width;
    const pageH = frontCvs.height;
    // Spine pixel width proportional to book units
    const spineWpx = Math.max(
      4,
      Math.round((spineU / this.bleedWidth) * pageW),
    );

    const makeTriptychCanvas = (leftCvs, rightCvs, side = "outer") => {
      const panel = pageW - Math.round(pageW * this._bleed / this.bleedWidth);
      const compound = document.createElement("canvas");
      compound.width = panel * 2 + spineWpx;
      compound.height = pageH;
      const ctx = compound.getContext("2d");

      // Left panel
      ctx.drawImage(leftCvs, 0, 0, panel, pageH, 0, 0, panel, pageH);

      // Spine panel: outer side uses custom spine art; inner side uses configurable fill color.
      if (side === "outer" && this._spineGfx) {
        ctx.drawImage(
          this._spineGfx.canvas,
          0,
          0,
          this._spineGfx.canvas.width,
          this._spineGfx.canvas.height,
          panel,
          0,
          spineWpx,
          pageH,
        );
      } else {
        ctx.fillStyle = side === "inner" ? this._innerSpineColor : "#1a1a1a";
        ctx.fillRect(panel, 0, spineWpx, pageH);
      }

      // Right panel
      ctx.drawImage(rightCvs, pageW - panel, 0, panel, pageH, panel + spineWpx, 0, panel, pageH);
      return compound;
    };

    const b = this._bleed;
    const totalW = 2 * (this._trimW + b) + spineU;
    const totalH = this.bleedHeight;
    const pdf = new jsPDF({
      unit: this._unit,
      format: [totalW, totalH],
      orientation: "l",
    });
    const _fmt = this._imageType === "png" ? "image/png" : "image/jpeg";
    const _pdfFmt = this._imageType === "png" ? "PNG" : "JPEG";
    // Side 1: outer cover (back | spine | front)
    pdf.addImage(
      makeTriptychCanvas(backCvs, frontCvs).toDataURL(_fmt, this._jpegQuality),
      _pdfFmt,
      0,
      0,
      totalW,
      totalH,
    );

    // Print marks: crop corners + fold lines
    if (this._printMarks && b > 0) {
      const gap = 1 / mmPerUnit; // 1 mm gap before trim line
      const hair = 0.3 / mmPerUnit; // 0.3 mm hairline
      const y0 = b,
        y1 = b + this._trimH,
        ph = totalH;
      // Back-cover trim edges
      const bx0 = b;
      // Front-cover trim edges
      const fx1 = totalW - b;
      // Spine fold positions
      const sf0 = b + this._trimW;
      const sf1 = sf0 + spineU;

      const lines = [
        // Back cover outer-left corners (TL + BL)
        [0, y0, bx0 - gap, y0],
        [bx0, 0, bx0, y0 - gap],
        [0, y1, bx0 - gap, y1],
        [bx0, ph, bx0, y1 + gap],
        // Front cover outer-right corners (TR + BR)
        [totalW, y0, fx1 + gap, y0],
        [fx1, 0, fx1, y0 - gap],
        [totalW, y1, fx1 + gap, y1],
        [fx1, ph, fx1, y1 + gap],
        // Spine fold marks — top & bottom only (fold, not crop)
        [sf0, 0, sf0, y0 - gap],
        [sf0, ph, sf0, y1 + gap],
        [sf1, 0, sf1, y0 - gap],
        [sf1, ph, sf1, y1 + gap],
      ];
      pdf.setGState(new pdf.GState({ "blend-mode": "Difference" }));
      pdf.setDrawColor(255, 255, 255);
      pdf.setLineWidth(hair);
      lines.forEach(([ax, ay, bx, by]) => pdf.line(ax, ay, bx, by));
      pdf.setGState(new pdf.GState({ "blend-mode": "Normal" }));
    }

    // Side 2: inside cover (first interior | inner spine | last interior)
    if (this._coverInnerPagesInCoverPDF) {
      if (n < 3) {
        throw new Error(
          "[p5.book] separate cover stock mode needs at least 1 interior page.",
        );
      }
      const firstInterior = this._rawCanvases[1];
      const lastInterior = this._rawCanvases[n - 2];
      pdf.addPage([totalW, totalH], "l");
      pdf.addImage(
        makeTriptychCanvas(firstInterior, lastInterior, "inner").toDataURL(
          _fmt,
          this._jpegQuality,
        ),
        _pdfFmt,
        0,
        0,
        totalW,
        totalH,
      );
      if (this._printMarks && b > 0) {
        const gap = 1 / mmPerUnit;
        const hair = 0.3 / mmPerUnit;
        const y0 = b,
          y1 = b + this._trimH,
          ph = totalH;
        const bx0 = b;
        const fx1 = totalW - b;
        const sf0 = b + this._trimW;
        const sf1 = sf0 + spineU;
        const lines = [
          [0, y0, bx0 - gap, y0],
          [bx0, 0, bx0, y0 - gap],
          [0, y1, bx0 - gap, y1],
          [bx0, ph, bx0, y1 + gap],
          [totalW, y0, fx1 + gap, y0],
          [fx1, 0, fx1, y0 - gap],
          [totalW, y1, fx1 + gap, y1],
          [fx1, ph, fx1, y1 + gap],
          [sf0, 0, sf0, y0 - gap],
          [sf0, ph, sf0, y1 + gap],
          [sf1, 0, sf1, y0 - gap],
          [sf1, ph, sf1, y1 + gap],
        ];
        pdf.setGState(new pdf.GState({ "blend-mode": "Difference" }));
        pdf.setDrawColor(255, 255, 255);
        pdf.setLineWidth(hair);
        lines.forEach(([ax, ay, bx, by]) => pdf.line(ax, ay, bx, by));
        pdf.setGState(new pdf.GState({ "blend-mode": "Normal" }));
      }
    }

    return pdf;
  }

  /** Download a cover-spread PDF (back cover + spine + front cover). */
  saveCover(filename) {
    const n = this._rawCanvases.length;
    if (n === 0) {
      alert("[p5.book] saveCover(): no pages to export.");
      return;
    }
    try {
      this._buildCoverPDF().save(
        filename || this._filename.replace(/\.pdf$/i, "-cover.pdf"),
      );
    } catch (e) {
      alert("[p5.book] saveCover(): " + e.message);
    }
  }

  /** Download a saddle-stitch imposition PDF. Page count must be divisible by 4. */
  saveSaddleStitch(filename) {
    const n = this._rawCanvases.length;
    if (n === 0) {
      alert("[p5.book] saveSaddleStitch(): no pages to export.");
      return;
    }
    if (n % 4 !== 0) {
      alert(
        `[p5.book] saveSaddleStitch(): page count must be divisible by 4, but you have ${n} pages. Try ${Math.ceil(n / 4) * 4} pages.`,
      );
      return;
    }
    try {
      this._buildSaddleStitchPDF().save(
        filename || this._filename.replace(/\.pdf$/i, "-saddle.pdf"),
      );
    } catch (e) {
      alert("[p5.book] saveSaddleStitch(): " + e.message);
    }
  }

  _copyPageImage(source) {
    const canvas = document.createElement("canvas");
    canvas.width = source.width;
    canvas.height = source.height;
    canvas.getContext("2d").drawImage(source, 0, 0);
    return canvas;
  }

  /** Download every captured page as an individual image file.
   *  @param {"png"|"jpeg"} format  Image format (default: "png")
   *  Files are named  <basename>-0001.png, -0002.png, …
   *  A small async stagger (80 ms) prevents browser download throttling. */
  async exportFrames(format = "png") {
    if (this._rawCanvases.length === 0) {
      console.warn("[p5.book] exportFrames(): no pages captured yet.");
      return;
    }
    const isJpeg = format === "jpeg" || format === "jpg";
    const mime = isJpeg ? "image/jpeg" : "image/png";
    const ext = isJpeg ? "jpg" : "png";
    const q = isJpeg ? this._jpegQuality : undefined;
    const base = this._filename.replace(/\.pdf$/i, "");
    for (let i = 0; i < this._rawCanvases.length; i++) {
      const a = document.createElement("a");
      const source = this._rawCanvases[i];
      if (source instanceof HTMLImageElement) {
        a.href = isJpeg ? this._copyPageImage(source).toDataURL(mime, q) : source.src;
      } else a.href = source.toDataURL(mime, q);
      a.download = `${base}-${String(i + 1).padStart(4, "0")}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      await new Promise((r) => setTimeout(r, 80));
    }
  }

  /** Set column count for textBox(). Persists like textSize(). Returns count if called with no args. */
  columnNum(n, gutter) {
    if (n === undefined) return this._columns;
    this._columns = Math.max(1, Math.floor(n));
    if (gutter !== undefined) this._columnGutter = gutter;
    return this;
  }

  /** Draw wrapped text into a box. Returns overflow text that didn't fit. */
  static _isCJK(ch) {
    const c = ch.charCodeAt(0);
    return (
      (c >= 0x4e00 && c <= 0x9fff) ||
      (c >= 0x3000 && c <= 0x303f) ||
      (c >= 0x3040 && c <= 0x309f) ||
      (c >= 0x30a0 && c <= 0x30ff) ||
      (c >= 0xac00 && c <= 0xd7af) ||
      (c >= 0xff00 && c <= 0xffef)
    );
  }

  /**
   * _wrapStarts[i] is the index in the input string where display line i begins.
   * textBox() uses it to return the unplaced remainder as a slice of the
   * original string, so soft wraps are not turned into paragraph breaks when
   * the overflow flows into another box.
   */
  static _wrapStarts = [];

  static _wrapText(p, str, maxW) {
    const out = [];
    const starts = [];
    Book._wrapStarts = starts;
    let paraStart = 0;
    for (const para of str.split("\n")) {
      if (para === "") {
        out.push("");
        starts.push(paraStart);
        paraStart += para.length + 1;
        continue;
      }
      // If the paragraph contains any CJK, wrap character-by-character
      const hasCJK = Array.from(para).some(Book._isCJK);
      if (hasCJK) {
        let line = "";
        let lineStart = -1;
        let i = paraStart;
        for (const char of para) {
          if (char === " ") {
            // spaces: add to line but don't start a new line with a space
            if (line) line += char;
            i += char.length;
            continue;
          }
          const candidate = line + char;
          if (line && p.textWidth(candidate) > maxW) {
            out.push(line.trimEnd());
            starts.push(lineStart);
            line = char;
            lineStart = i;
          } else {
            if (!line) lineStart = i;
            line = candidate;
          }
          i += char.length;
        }
        if (line.trimEnd()) {
          out.push(line.trimEnd());
          starts.push(lineStart);
        }
      } else {
        // Latin / word-level wrapping
        let line = "";
        let lineStart = -1;
        const paraEnd = paraStart + para.length;
        let i = paraStart;
        while (i < paraEnd) {
          while (i < paraEnd && str[i] === " ") i++;
          if (i >= paraEnd) break;
          let j = i;
          while (j < paraEnd && str[j] !== " ") j++;
          const word = str.slice(i, j);
          const candidate = line ? line + " " + word : word;
          if (line && p.textWidth(candidate) > maxW) {
            out.push(line);
            starts.push(lineStart);
            line = word;
            lineStart = i;
          } else {
            if (!line) lineStart = i;
            line = candidate;
          }
          i = j;
        }
        if (line) {
          out.push(line);
          starts.push(lineStart);
        }
      }
      paraStart += para.length + 1;
    }
    return out;
  }

  // p5 2.x returns the instance instead of a number when leading hasn't been set
  static _getLeading(p) {
    const raw = p.textLeading();
    return typeof raw === "number" && raw > 0 ? raw : p.textSize() * 1.25;
  }

  textBox(str, x, y, w, h) {
    if (!str) return "";
    const p = this._p;
    const cols = this._columns;
    const gutter = this._columnGutter;
    const colW = (w - gutter * (cols - 1)) / cols;
    const leading = Book._getLeading(p);
    const ascent = p.textAscent();
    const maxLines = Math.max(1, Math.floor((h - ascent) / leading) + 1);
    const lines = Book._wrapText(p, str, colW);
    let lineIdx = 0;

    // RTL: reverse column order so first column is on the right
    const colIndices = this._rtl
      ? Array.from({ length: cols }, (_, i) => cols - 1 - i)
      : Array.from({ length: cols }, (_, i) => i);

    const prevDir = p.drawingContext.direction;
    if (this._rtl) p.drawingContext.direction = "rtl";

    for (const col of colIndices) {
      if (lineIdx >= lines.length) break;
      const cx = x + col * (colW + gutter);
      // In RTL, text() anchors at the right edge of the cell
      const tx = this._rtl ? cx + colW : cx;
      for (let i = 0; i < maxLines && lineIdx < lines.length; i++) {
        p.text(lines[lineIdx], tx, y + ascent + i * leading);
        lineIdx++;
      }
    }

    if (this._rtl) p.drawingContext.direction = prevDir;

    if (lineIdx >= lines.length) return "";
    return str.slice(Book._wrapStarts[lineIdx]);
  }
}
