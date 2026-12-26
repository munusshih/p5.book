// Test-only independent audit of the complete delivered PDF, including image
// fallbacks. The reference PDF contains lossless copies of the actual canvases.
window.inspectAutomaticFinal = async function () {
  const book = window.automaticBook, reports = book.exportReport();
  const orientation = width => width > book.bleedHeight ? 'l' : 'p';
  const pairs = book._exportSpread ? [[0, null]] : reports.map((_, i) => [i, null]);
  if (book._exportSpread) {
    for (let i = 1; i < reports.length - 1; i += 2) pairs.push(book._rtl ? [i + 1, i] : [i, i + 1]);
    pairs.push([reports.length - 1, null]);
  }
  const reference = new jspdf.jsPDF({ unit: book._unit, format: [book.bleedWidth, book.bleedHeight], orientation: orientation(book.bleedWidth), compress: true });
  for (let i = 0; i < pairs.length; i++) {
    const [left, right] = pairs[i];
    const width = right === null ? book.bleedWidth : book._trimW * 2 + book._bleed * 2;
    if (i) reference.addPage([width, book.bleedHeight], orientation(width));
    const canvas = right === null ? book._rawCanvases[left] : book._makeSpreadCanvas(book._rawCanvases[left], book._rawCanvases[right]);
    reference.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, width, book.bleedHeight);
    if (book._printMarks) book._drawPrintMarksOn(reference, right === null ? book._trimW : book._trimW * 2, book._trimH, book._bleed);
  }
  const actualBytes = Uint8Array.from(atob(window.automaticEncodedPDF), character => character.charCodeAt(0));
  const actual = await openExportPDF(actualBytes), baseline = await openExportPDF(new Uint8Array(reference.output('arraybuffer')));
  const checks = [];
  try {
    if (actual.numPages !== baseline.numPages) throw new Error('Final page count differs from the reference');
    for (let i = 0; i < pairs.length; i++) {
      const [left, right] = pairs[i];
      const sourceWidth = right === null ? book._rawCanvases[left].width : book._makeSpreadCanvas(book._rawCanvases[left], book._rawCanvases[right]).width;
      const canvas = await renderExportPDFPage(baseline, i + 1, Math.min(640, sourceWidth));
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      for (const index of right === null ? [left] : [left, right]) {
        if (reports[index].mode !== 'raster') svg.appendChild(new DOMParser().parseFromString(book._vectorPages[index].svg, 'image/svg+xml').documentElement);
      }
      const check = await verifyExportedPDF(null, canvas, svg, { document: actual, pageNumber: i + 1 });
      checks.push({ page: i + 1, sourcePages: right === null ? [reports[left].page] : [reports[left].page, reports[right].page], ...check });
      if ((i + 1) % 25 === 0) console.log(`[audit] ${i + 1}/${pairs.length}`);
    }
  } finally { await actual.destroy(); await baseline.destroy(); }
  return { pages: pairs.length, passed: checks.filter(check => check.passed).length, failures: checks.filter(check => !check.passed), checks };
};
