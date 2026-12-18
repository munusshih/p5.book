// Isolated browser-only alternate converter. No server rendering or print dialog.
// Raster regions retain their original place among native text and shapes.
window.buildPDFKitHybrid = async function (book) {
  const mm = { in: 25.4, mm: 1, cm: 10, pt: 25.4 / 72 }[book._unit];
  const width = book.bleedWidth * mm * 72 / 25.4;
  const height = book.bleedHeight * mm * 72 / 25.4;
  const doc = new PDFDocument({ size: [width, height], margin: 0, compress: true, autoFirstPage: false });
  const fonts = new Set();
  for (const { family, bytes } of experimentalExportFonts()) {
    if (!bytes) continue;
    doc.registerFont(family, bytes); fonts.add(family);
  }
  const standard = { helvetica: 'Helvetica', times: 'Times-Roman', courier: 'Courier' };
  const chunks = [];
  const finished = new Promise((resolve, reject) => {
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => {
      const bytes = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
      let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
      resolve(bytes);
    });
    doc.on('error', reject);
  });
  const warnings = [];
  for (const item of book._vectorPages) {
    if (item.requested === 'vector' && item.regions.some(region => region.reason !== 'image-operation')) throw new Error(`Page ${item.page}: vector output requires raster effects.`);
    if (item.requested === 'raster') {
      doc.addPage({ size: [width, height], margin: 0 });
      doc.image(book._rawCanvases[book._vectorPages.indexOf(item)].toDataURL('image/png'), 0, 0, { width, height });
      continue;
    }
    if (item.regions.some(region => region.reason === 'unsupported-font')) throw new Error(`Page ${item.page}: original font bytes are required to keep its text separate.`);
    if (!item.svg || item.flags.length) throw new Error(`Page ${item.page}: cannot preserve this scene (${item.flags.join(', ')}). No flattened success is produced.`);
    doc.addPage({ size: [width, height], margin: 0 });
    SVGtoPDF(doc, item.svg, 0, 0, {
      width, height, preserveAspectRatio: 'none', assumePt: true,
      fontCallback(family, bold, italic) {
        const name = family.replace(/["']/g, '').split(',')[0].trim();
        if (fonts.has(name)) return name;
        if (standard[name.toLowerCase()] && !bold && !italic) return standard[name.toLowerCase()];
        throw new Error(`Original font bytes required: ${family}`);
      },
      warningCallback(message) { warnings.push({ page: item.page, message }); },
    });
  }
  doc.end();
  const bytes = await finished;
  // Chunk the encoding to avoid function-argument limits for larger books.
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 8192) binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  window.pdfkitEncodedPDF = btoa(binary);
  const actual = await openExportPDF(bytes);
  const checks = [];
  try {
    for (let i = 0; i < book._vectorPages.length; i++) {
      const item = book._vectorPages[i];
      const svg = new DOMParser().parseFromString(item.requested === 'raster' ? '<svg xmlns="http://www.w3.org/2000/svg"/>' : item.svg, 'image/svg+xml').documentElement;
      const check = await verifyExportedPDF(null, book._rawCanvases[i], svg, { document: actual, pageNumber: i + 1 });
      checks.push({ page: item.page, textPaintCharacters: item.textPaintCharacters,
        retainedTextCharacters: [...svg.querySelectorAll('text')].reduce((sum, node) => sum + [...node.textContent].length, 0),
        rasterRegions: item.regions, ...check });
    }
  } finally { await actual.destroy(); }
  return { pdf: window.pdfkitEncodedPDF, checks, warnings, readerSpreads: false };
};

// jsPDF-compatible download surface for the existing experimental viewer.
window.buildPDFKitBook = async function (book) {
  if (book._exportSpread) throw new Error('This alternate-backend experiment currently exports single pages. Reader spreads are not implemented.');
  const result = await buildPDFKitHybrid(book);
  const failed = result.checks.find(check => !check.passed);
  if (failed || result.warnings.length) throw new Error(failed ? `Page ${failed.page}: ${failed.reason}. Text-preserving export did not pass.` : result.warnings[0].message);
  const bytes = Uint8Array.from(atob(result.pdf), ch => ch.charCodeAt(0));
  const pdf = {
    output(type) {
      if (type === 'datauristring') return 'data:application/pdf;base64,' + result.pdf;
      if (type === 'arraybuffer') return bytes.buffer;
      if (type === 'blob') return new Blob([bytes], { type: 'application/pdf' });
      throw new Error(`Unsupported experimental output type: ${type}`);
    },
    save(filename = 'hybrid-text.pdf') {
      const url = URL.createObjectURL(this.output('blob'));
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename;
      anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    },
  };
  book._vectorReport = result.checks.map((check, i) => {
    const item = book._vectorPages[i], raster = item.requested === 'raster';
    const svg = new DOMParser().parseFromString(item.svg, 'image/svg+xml').documentElement;
    const artworkElements = raster ? 0 : [...svg.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon')].filter(node => !node.closest('defs') && node.getAttribute('data-export-background') !== 'true').length;
    return { page: item.page, requested: item.requested,
      mode: raster ? 'raster' : item.regions.length ? 'hybrid' : 'vector',
      reason: raster ? 'author-choice' : item.regions.length ? 'mixed-content' : 'supported',
      explanation: raster ? 'The author chose an image for this page.' : 'The original embedded font stays text. Image regions preserve artwork in drawing order.',
      regions: item.regions, verification: check,
      content: { textPaintCharacters: item.textPaintCharacters, editableCharacters: check.retainedTextCharacters,
        artworkElements, onlyBackgroundVector: !raster && item.regions.length > 0 && !check.retainedTextCharacters && !artworkElements },
    };
  });
  book._mixedPDF = pdf;
  return pdf;
};
