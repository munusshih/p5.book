// Experimental SVG -> PDF proof of concept. Does not change the book exporter.
// Run: node scripts/test-svg-pdf.js [output-directory]
// Requires Playwright Chromium, Poppler tools (pdftotext/pdfimages/pdftoppm),
// and network access to fetch the pinned p5 and svg2pdf browser builds.
// Uses a standard Latin font; custom fonts, CJK/RTL, clipping, and drawing
// interleaved with text need separate coverage before production integration.
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const output = resolve(process.argv[2] || `${tmpdir()}/p5-book-svg-pdf`);
await mkdir(output, { recursive: true });
const versions = { p5: '2.4.0', svg2pdf: '2.9.0' };
async function download(url, filename) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  const source = await response.text();
  await writeFile(resolve(output, filename), source);
  return source;
}
const [p5Source, converterSource, pdfSource, bookSource] = await Promise.all([
  download(`https://cdn.jsdelivr.net/npm/p5@${versions.p5}/lib/p5.min.js`, 'p5.min.js'),
  download(`https://cdn.jsdelivr.net/npm/svg2pdf.js@${versions.svg2pdf}/dist/svg2pdf.umd.min.js`, 'svg2pdf.min.js'),
  readFile(new URL('../test/lib/jspdf.umd.min.js', import.meta.url), 'utf8'),
  readFile(new URL('../p5.book.js', import.meta.url), 'utf8'),
]);
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 700, height: 700 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setContent('<!doctype html><html><body style="margin:0"></body></html>');
  for (const content of [p5Source, pdfSource, converterSource, bookSource]) {
    await page.addScriptTag({ content });
  }
  const result = await page.evaluate(async () => {
    let p;
    await new Promise(done => {
      new p5(instance => {
        p = instance;
        instance.setup = () => { instance.createCanvas(600, 400); instance.noLoop(); done(); };
      });
    });
    if (typeof p.createShape !== 'function' || typeof p.getSVG !== 'function') {
      throw new Error(`Native SVG APIs missing in p5 ${p5.VERSION}`);
    }
    const book = p.createBook(6, 4, undefined, 'in', { autoCanvas: false });
    const captured = [];
    // Narrow experiment: capture the actual Canvas text calls made by text()
    // and textBox(). Production support must also handle strokes, clipping,
    // interleaved drawing, complex typography, and all font/paint states.
    const ctx = p.drawingContext;
    const originalFillText = ctx.fillText;
    ctx.fillText = function (text, x, y, maxWidth) {
      const m = this.getTransform();
      captured.push({ text: String(text), x, y, font: this.font, fill: this.fillStyle,
        matrix: [m.a, m.b, m.c, m.d, m.e, m.f].map(v => v / p.pixelDensity()),
        baseline: this.textBaseline, align: this.textAlign });
      return originalFillText.apply(this, arguments);
    };
    const record = p.createShape();
    record.begin({ draw: true });
    p.background(250);
    p.noStroke();
    p.fill('#2166d1');
    p.rect(30, 30, 540, 64, 10);
    p.fill('#111111');
    p.textFont('Helvetica');
    p.textSize(24);
    p.textAlign(p.LEFT, p.BASELINE);
    p.text('Editable SVG to PDF', 40, 140);
    p.textSize(18);
    p.textLeading(26);
    book.textBox('Book textBox preserves these words across multiple lines.', 40, 170, 300, 100);
    p.push();
    p.translate(390, 310);
    p.rotate(-0.2);
    p.text('Rotated text', 0, 0);
    p.pop();
    record.end();
    ctx.fillText = originalFillText;
    const native = p.getSVG(record);
    book.addPage();
    await book._pageQueue;

    const svg = new DOMParser().parseFromString(native, 'image/svg+xml').documentElement;
    const nativeTextCount = svg.querySelectorAll('text').length;
    // Supply the missing semantic text to the same native SVG as a control.
    for (const item of captured) {
      const element = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      element.textContent = item.text;
      element.setAttribute('x', item.x);
      element.setAttribute('y', item.y);
      element.setAttribute('transform', `matrix(${item.matrix.join(' ')})`);
      element.setAttribute('font-family', 'sans-serif');
      element.setAttribute('font-size', /([\d.]+)px/.exec(item.font)[1]);
      element.setAttribute('fill', item.fill);
      assertSimpleState(item);
      svg.appendChild(element);
    }
    function assertSimpleState(item) {
      if (item.baseline !== 'alphabetic' || !['left', 'start'].includes(item.align)) {
        throw new Error(`Unexpected text state: ${JSON.stringify(item)}`);
      }
    }
    const supplemented = new XMLSerializer().serializeToString(svg);
    async function convert(markup) {
      const element = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
      document.body.appendChild(element);
      try {
        const pdf = new jspdf.jsPDF({ unit: 'pt', format: [600, 400], orientation: 'l', compress: false });
        await pdf.svg(element, { x: 0, y: 0, width: 600, height: 400 });
        return pdf.output('datauristring').split(',')[1];
      } finally { element.remove(); }
    }
    return {
      p5Version: p5.VERSION, nativeTextCount, captured,
      native, supplemented,
      pdfs: {
        'current-book': book._pdf.output('datauristring').split(',')[1],
        'native-svg': await convert(native),
        'svg-with-text': await convert(supplemented),
      },
    };
  });
  await page.locator('canvas').screenshot({ path: resolve(output, 'canvas-reference.png') });
  assert.deepEqual(errors, [], 'Browser runtime errors');
  for (const [name, markup] of [['native', result.native], ['svg-with-text', result.supplemented]]) {
    await writeFile(resolve(output, `${name}.svg`), markup);
  }
  const checks = {};
  for (const [name, base64] of Object.entries(result.pdfs)) {
    const file = resolve(output, `${name}.pdf`);
    const data = Buffer.from(base64, 'base64');
    await writeFile(file, data);
    const text = execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8' }).trim();
    const rawText = execFileSync('pdftotext', ['-raw', file, '-'], { encoding: 'utf8' }).trim();
    const images = execFileSync('pdfimages', ['-list', file], { encoding: 'utf8' });
    checks[name] = { bytes: data.length, text, rawText, imageCount: images.trim().split('\n').length - 2,
      hasTextOperators: /\bBT\b/.test(data.toString('latin1')) };
    execFileSync('pdftoppm', ['-scale-to', '1200', '-png', '-singlefile', file, resolve(output, name)]);
  }
  assert.equal(checks['current-book'].text, '');
  assert.match(checks['svg-with-text'].text, /Editable SVG to PDF/);
  assert.match(checks['svg-with-text'].text, /Book textBox/);
  assert.match(checks['svg-with-text'].rawText, /Rotated text/);
  assert.equal(checks['svg-with-text'].imageCount, 0, 'SVG conversion must preserve vectors');
  const report = { versions: { ...versions, p5Runtime: result.p5Version }, nativeTextCount: result.nativeTextCount,
    capturedTextCalls: result.captured.length, checks };
  await writeFile(resolve(output, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ output, ...report }, null, 2));
} finally {
  await browser.close();
}
