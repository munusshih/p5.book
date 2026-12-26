// Compare the actual converted PDF against the canvas, not just its SVG source.
// Thresholds are provisional and are exercised by the experiment's fixtures.
(() => {
  let library;
  const getLibrary = () => library ||= import("https://unpkg.com/pdfjs-dist@5.4.624/build/pdf.min.mjs").then(pdfjs => {
    pdfjs.GlobalWorkerOptions.workerSrc = "https://unpkg.com/pdfjs-dist@5.4.624/build/pdf.worker.min.mjs";
    return pdfjs;
  });
  function blur(data, width, height) {
    const values = new Float32Array(width * height * 3);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      let count = 0;
      const index = (y * width + x) * 3;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
        const source = (yy * width + xx) * 4;
        for (let c = 0; c < 3; c++) values[index + c] += data[source + c];
        count++;
      }
      for (let c = 0; c < 3; c++) values[index + c] /= count;
    }
    return values;
  }
  window.openExportPDF = async function (data) {
    const pdfjs = await getLibrary();
    return pdfjs.getDocument({ data, isEvalSupported: false,
      standardFontDataUrl: "https://unpkg.com/pdfjs-dist@5.4.624/standard_fonts/" }).promise;
  };
  window.renderExportPDFPage = async function (document, pageNumber, width) {
    const page = await document.getPage(pageNumber);
    const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
    const canvas = window.document.createElement("canvas");
    canvas.width = width; canvas.height = Math.round(viewport.height);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport,
      transform: [1, 0, 0, canvas.height / viewport.height, 0, 0], background: "white" }).promise;
    page.cleanup();
    return canvas;
  };
  window.verifyExportedPDF = async function (pdf, original, svg, options = {}) {
    let document, task, page;
    const started = performance.now();
    try {
      if (options.document) document = options.document;
      else document = await window.openExportPDF(new Uint8Array(pdf.output("arraybuffer")));
      page = await document.getPage(options.pageNumber || 1);
      const width = Math.min(640, original.width);
      const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
      const height = Math.round(viewport.height);
      const actual = window.document.createElement("canvas"), expected = window.document.createElement("canvas");
      actual.width = expected.width = width; actual.height = expected.height = height;
      const a = actual.getContext("2d", { willReadFrequently: true });
      const e = expected.getContext("2d", { willReadFrequently: true });
      e.fillStyle = "white"; e.fillRect(0, 0, width, height); e.drawImage(original, 0, 0, width, height);
      // The original exporter stretches the canvas to the physical PDF page.
      // Canvas integer dimensions can have a slightly different aspect ratio.
      // Fit both references to the same integer destination, including the
      // fractional viewport height, rather than comparing a clipped PDF.
      await page.render({ canvasContext: a, viewport, transform: [1, 0, 0, height / viewport.height, 0, 0], background: "white" }).promise;
      const normalize = value => value.replace(/\s/g, "");
      const expectedText = normalize([...svg.querySelectorAll("text")].map(el => el.textContent).join(""));
      const content = await page.getTextContent();
      const actualText = normalize(content.items.map(item => item.str || "").join(""));
      const textPassed = expectedText === actualText;
      const ee = blur(e.getImageData(0, 0, width, height).data, width, height);
      const measure = context => {
        const aa = blur(context.getImageData(0, 0, width, height).data, width, height);
        const columns = Math.ceil(width / 32), rows = Math.ceil(height / 32);
        const sums = new Float64Array(columns * rows), counts = new Uint32Array(columns * rows);
        let total = 0, changed = 0;
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
          const index = (y * width + x) * 3;
          const error = (Math.abs(aa[index] - ee[index]) + Math.abs(aa[index + 1] - ee[index + 1]) + Math.abs(aa[index + 2] - ee[index + 2])) / 3;
          const tile = Math.floor(y / 32) * columns + Math.floor(x / 32);
          total += error; sums[tile] += error; counts[tile]++;
          if (error > 18) changed++;
        }
        const meanError = total / (width * height), changedFraction = changed / (width * height);
        const worstTileError = Math.max(...sums.map((sum, i) => counts[i] ? sum / counts[i] : 0));
        return { meanError, changedFraction, worstTileError,
          passed: meanError < 1.8 && worstTileError < 14 && changedFraction < 0.008 };
      };
      let metrics = measure(a), renderScale = 1;
      const attempts = [{ scale: 1, ...metrics }];
      // Compare at the source raster density before reducing text to a preview.
      // Direct preview rendering and downsampling a 300-DPI canvas have different
      // font antialiasing. Geometry also gets its existing 4x hairline check.
      // Text extraction and every numerical threshold remain unchanged.
      const strokedGeometry = [...svg.querySelectorAll('[stroke]')].some(el => !['none', 'transparent'].includes(el.getAttribute('stroke')));
      const sourceScale = original.width / width;
      if (!metrics.passed && sourceScale > 1 && sourceScale <= 4 && (strokedGeometry || svg.querySelector('text'))) {
        const native = window.document.createElement("canvas");
        native.width = original.width; native.height = original.height;
        const nativeViewport = page.getViewport({ scale: native.width / page.getViewport({ scale: 1 }).width });
        await page.render({ canvasContext: native.getContext("2d"), viewport: nativeViewport,
          transform: [1, 0, 0, native.height / nativeViewport.height, 0, 0], background: "white" }).promise;
        a.clearRect(0, 0, width, height); a.imageSmoothingQuality = "low";
        a.drawImage(native, 0, 0, width, height);
        metrics = measure(a); renderScale = sourceScale;
        attempts.push({ scale: sourceScale, sourceDimensions: [native.width, native.height], ...metrics });
      }
      if (!metrics.passed && strokedGeometry) {
        const scale = 4;
        const high = window.document.createElement("canvas");
        high.width = Math.round(width * scale);
        // The source bitmap may differ by a couple of pixels from the PDF
        // aspect ratio after trim/bleed rounding. Native-density text checks
        // must use its exact height before both references are downsampled.
        high.height = Math.round(height * scale);
        const highViewport = page.getViewport({ scale: high.width / page.getViewport({ scale: 1 }).width });
        await page.render({ canvasContext: high.getContext("2d"), viewport: highViewport,
          transform: [1, 0, 0, high.height / highViewport.height, 0, 0], background: "white" }).promise;
        a.clearRect(0, 0, width, height); a.imageSmoothingQuality = strokedGeometry ? "high" : "low";
        a.drawImage(high, 0, 0, width, height);
        metrics = measure(a); renderScale = scale;
        attempts.push({ scale, ...metrics });
      }
      const { passed, meanError, worstTileError, changedFraction } = metrics;
      if (window.EXPORT_DEBUG) {
        (window.exportVerificationDebug ||= []).push({ meanError, worstTileError, changedFraction, passed,
          actual: actual.toDataURL(), expected: expected.toDataURL() });
      }
      return { passed: passed && textPassed, appearancePassed: passed, textPassed, reason: !textPassed ? "text-mismatch" : passed ? "matched" : "visual-mismatch", expectedCharacters: expectedText.length, actualCharacters: actualText.length, meanError, worstTileError, changedFraction, width, height,
        milliseconds: Math.round(performance.now() - started), renderScale, attempts, editableCharacters: actualText.length };
    } catch (error) {
      return { passed: false, reason: "verification-failed", message: error.message };
    } finally {
      if (options.document) page?.cleanup();
      else if (document) await document.destroy();
      else if (task) await task.destroy();
    }
  };
})();
