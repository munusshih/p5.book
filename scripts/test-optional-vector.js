// Run: node scripts/test-optional-vector.js [output-directory] [--serve]
// Exercises the isolated optional-vector example and inspects its real PDFs.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { testFiles } from './test-files.js';

const serve = process.argv.includes('--serve');
const output = resolve(process.argv.slice(2).find(arg => !arg.startsWith('--')) || `${tmpdir()}/p5-book-optional-vector`);
await mkdir(output, { recursive: true });
const urls = [
  'https://unpkg.com/p5@2.4.0/lib/p5.min.js',
  'https://unpkg.com/svg2pdf.js@2.9.0/dist/svg2pdf.umd.min.js',
];
const sources = await Promise.all(urls.map(async url => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  return response.text();
}));
const files = testFiles();
const server = createServer((req, res) => files(req, res, error => {
  res.statusCode = error ? 500 : 404; res.end(error?.message || 'Not found');
}));
await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => { window.EXPORT_DEBUG = true; });
  for (let i = 0; i < urls.length; i++) {
    await page.route(urls[i], route => route.fulfill({ contentType: 'application/javascript', body: sources[i] }));
  }
  await page.goto(`${origin}/test/optional-vector/`);
  await page.waitForFunction(() => window.optionalVectorBook || window.optionalVectorError, null, { timeout: 60000 });
  const problem = await page.evaluate(() => window.optionalVectorError);
  if (problem) {
    const debug = await page.evaluate(() => window.exportVerificationDebug || []);
    for (let i = 0; i < debug.length; i++) {
      const { actual, expected, ...metrics } = debug[i];
      console.log('Verification', i + 1, metrics);
      await writeFile(resolve(output, `check-${i + 1}-actual.png`), Buffer.from(actual.split(',')[1], 'base64'));
      await writeFile(resolve(output, `check-${i + 1}-expected.png`), Buffer.from(expected.split(',')[1], 'base64'));
    }
    throw new Error(problem);
  }
  const report = await page.evaluate(() => optionalVectorBook.exportReport());
  console.log(JSON.stringify(report, null, 2));
  assert.deepEqual(report.map(item => item.mode), ['vector', 'hybrid', 'hybrid', 'raster', 'vector', 'vector']);
  assert.equal(await page.evaluate(() => optionalVectorBook._dpi), 300);
  assert.ok(report[0].content.editableCharacters > 0);
  assert.equal(report[3].content.editableCharacters, 0);
  assert.equal(report[3].content.artworkElements, 0);
  assert.deepEqual(report.map(item => item.reason), ['supported', 'mixed-content', 'mixed-content', 'author-choice', 'supported', 'supported']);
  for (const item of report.filter(item => item.mode !== 'raster')) assert.equal(item.verification.passed, true);
  await page.locator('.p5book-grid-item img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
  await page.screenshot({ path: resolve(output, 'viewer.png'), fullPage: true });
  const initial = await page.evaluate(() => optionalVectorBook._mixedPDF.output('datauristring').split(',')[1]);
  const pdfFile = resolve(output, 'optional-vector.pdf');
  await writeFile(pdfFile, Buffer.from(initial, 'base64'));
  const imageList = execFileSync('pdfimages', ['-list', pdfFile], { encoding: 'utf8' });
  const imagePages = [...new Set(imageList.split('\n').slice(2).filter(line => line.trim()).map(line => Number(line.trim().split(/\s+/)[0])))];
  for (const line of imageList.split('\n').slice(2).filter(line => line.trim())) {
    const columns = line.trim().split(/\s+/);
    assert.ok(Number(columns[12]) >= 300 && Number(columns[13]) >= 300, 'Raster PDF content must meet 300 PPI');
  }
  assert.deepEqual(imagePages, [2, 3, 4]);
  const info = execFileSync('pdfinfo', [pdfFile], { encoding: 'utf8' });
  assert.match(info, /^Pages:\s+6$/m);
  const text = execFileSync('pdftotext', ['-raw', pdfFile, '-'], { encoding: 'utf8' });
  const pageText = text.split('\f');
  for (const n of [1, 2, 3, 5, 6]) assert.ok(pageText[n - 1].trim(), `Page ${n} should have selectable text`);
  for (const n of [4]) assert.equal(pageText[n - 1].trim(), '', `Page ${n} should be an image`);
  assert.match(pageText[2], /This stays editable\./);
  assert.equal(report[1].regions[0].backdropIncluded, true);
  assert.equal(report[2].regions[0].backdropIncluded, false);
  const regionCoverage = await page.evaluate(async () => {
    const result = [];
    for (const index of [1, 2]) {
      const svg = new DOMParser().parseFromString(optionalVectorBook._vectorPages[index].svg, 'image/svg+xml');
      const source = svg.querySelector('image[data-export-region]');
      const image = new Image(); image.src = source.getAttribute('href'); await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
      const ctx = canvas.getContext('2d'); ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let painted = 0;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) painted++;
      result.push(painted / (canvas.width * canvas.height));
    }
    return result;
  });
  for (const fraction of regionCoverage) assert.ok(fraction > 0 && fraction < 0.5, 'Transparent padding must not hide a whole-page screenshot');
  // A rounded bitmap size must be fitted to the same physical PDF viewport.
  const aspectFit = await page.evaluate(async () => {
    const canvas = document.createElement('canvas'); canvas.width = 333; canvas.height = 499;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#f3efe6'; ctx.fillRect(0, 0, 333, 499);
    ctx.fillStyle = '#194635'; ctx.fillRect(40, 90, 180, 230);
    const pdf = new jspdf.jsPDF({ unit: 'in', format: [5, 7] });
    pdf.addImage(canvas.toDataURL(), 'PNG', 0, 0, 5, 7);
    const svg = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg"/>', 'image/svg+xml').documentElement;
    return verifyExportedPDF(pdf, canvas, svg);
  });
  assert.equal(aspectFit.passed, true);
  // A perfect-looking image must not pass as editable text.
  const flattenedText = await page.evaluate(async () => {
    const book = optionalVectorBook;
    const pdf = new jspdf.jsPDF({ unit: book._unit, format: [book.bleedWidth, book.bleedHeight] });
    pdf.addImage(book._rawCanvases[0].toDataURL('image/png'), 'PNG', 0, 0, book.bleedWidth, book.bleedHeight);
    const svg = new DOMParser().parseFromString(book._vectorPages[0].svg, 'image/svg+xml').documentElement;
    return verifyExportedPDF(pdf, book._rawCanvases[0], svg);
  });
  assert.equal(flattenedText.passed, false);
  assert.equal(flattenedText.reason, 'text-mismatch');
  await writeFile(resolve(output, 'text-loss-detection.json'), JSON.stringify(flattenedText, null, 2));
  // Validate the detector itself: remove real artwork, bypassing feature flags.
  const detection = await page.evaluate(async () => {
    const book = optionalVectorBook, item = book._vectorPages[5];
    const original = { svg: item.svg, verification: item.verification };
    const broken = new DOMParser().parseFromString(item.svg, 'image/svg+xml');
    for (const path of broken.querySelectorAll('path')) path.remove();
    item.svg = new XMLSerializer().serializeToString(broken.documentElement);
    delete item.verification;
    await book.buildExperimentalPDF();
    const result = book.exportReport()[5];
    item.svg = original.svg; item.verification = original.verification;
    await book.buildExperimentalPDF();
    return result;
  });
  assert.equal(detection.mode, 'raster');
  assert.equal(detection.reason, 'visual-mismatch');
  await writeFile(resolve(output, 'omission-detection.json'), JSON.stringify(detection, null, 2));
  const shifted = await page.evaluate(async () => {
    const book = optionalVectorBook, item = book._vectorPages[5];
    const saved = { svg: item.svg, verification: item.verification };
    const svg = new DOMParser().parseFromString(item.svg, 'image/svg+xml');
    for (const path of svg.querySelectorAll('path')) path.setAttribute('transform', 'translate(40 0)');
    item.svg = new XMLSerializer().serializeToString(svg.documentElement); delete item.verification;
    await book.buildExperimentalPDF();
    const result = book.exportReport()[5];
    Object.assign(item, saved); await book.buildExperimentalPDF();
    return result;
  });
  assert.equal(shifted.mode, 'raster');
  assert.equal(shifted.reason, 'visual-mismatch');
  assert.ok(shifted.verification.attempts.length >= 2);
  assert.ok(shifted.verification.attempts.every(attempt => !attempt.passed));
  await writeFile(resolve(output, 'shift-detection.json'), JSON.stringify(shifted, null, 2));
  // Supersampling must not hide a real text-position error.
  const shiftedText = await page.evaluate(async () => {
    const book = optionalVectorBook, item = book._vectorPages[0];
    const saved = { svg: item.svg, verification: item.verification };
    const svg = new DOMParser().parseFromString(item.svg, 'image/svg+xml');
    for (const text of svg.querySelectorAll('text')) text.setAttribute('transform', `translate(12 0) ${text.getAttribute('transform') || ''}`);
    item.svg = new XMLSerializer().serializeToString(svg.documentElement); delete item.verification;
    await book.buildExperimentalPDF();
    const result = book.exportReport()[0];
    Object.assign(item, saved); await book.buildExperimentalPDF();
    return result;
  });
  assert.equal(shiftedText.mode, 'raster');
  assert.equal(shiftedText.reason, 'visual-mismatch');
  assert.equal(shiftedText.verification.attempts.length, 2);
  assert.ok(shiftedText.verification.attempts.every(attempt => !attempt.passed));
  await writeFile(resolve(output, 'text-shift-detection.json'), JSON.stringify(shiftedText, null, 2));
  for (let n = 1; n <= 6; n++) {
    execFileSync('pdftoppm', ['-f', String(n), '-l', String(n), '-singlefile', '-scale-to', '900', '-png', pdfFile, resolve(output, `page-${n}`)]);
  }
  await page.locator('.export-details > summary').click();
  // A supported page can switch from the author's image override to vector.
  await page.getByRole('combobox', { name: 'Export page 4', exact: true }).selectOption('auto');
  await page.waitForFunction(() => optionalVectorBook.exportReport()[3].mode === 'vector');
  assert.equal(await page.locator('#export-summary').textContent(), '4 vector / 2 mixed / 0 image content pages');
  // Strict vector must reject the unsupported font and preserve the last PDF.
  await page.evaluate(() => { window.beforeRejectedPDF = optionalVectorBook._mixedPDF; });
  await page.getByRole('combobox', { name: 'Export page 2', exact: true }).selectOption('vector');
  await page.locator('[data-page="2"] [role="alert"]').filter({ hasText: 'vector export unavailable' }).waitFor();
  assert.equal(await page.getByRole('combobox', { name: 'Export page 2', exact: true }).inputValue(), 'auto');
  assert.equal(await page.evaluate(() => optionalVectorBook._mixedPDF === window.beforeRejectedPDF), true);
  // The viewer's badge follows navigation into an individual page.
  await page.locator('.p5book-grid-item[data-i="1"]').click();
  assert.equal(await page.locator('.p5book-flipbook-nav [data-export-badge]').textContent(), 'Mixed');
  // Change a vector page to an image and verify the rebuilt PDF, not just UI.
  await page.getByRole('combobox', { name: 'Export page 1', exact: true }).selectOption('raster');
  await page.waitForFunction(() => optionalVectorBook.exportReport()[0].mode === 'raster');
  const changed = await page.evaluate(() => optionalVectorBook._mixedPDF.output('datauristring').split(',')[1]);
  const changedFile = resolve(output, 'with-overrides.pdf');
  await writeFile(changedFile, Buffer.from(changed, 'base64'));
  const changedText = execFileSync('pdftotext', ['-raw', changedFile, '-'], { encoding: 'utf8' }).split('\f');
  assert.equal(changedText[0].trim(), '');
  assert.ok(changedText[3].trim());
  // Restore the starting example before capturing the downloadable viewer state.
  await page.getByRole('combobox', { name: 'Export page 1', exact: true }).selectOption('auto');
  await page.waitForFunction(() => optionalVectorBook.exportReport()[0].mode === 'vector');
  await page.getByRole('combobox', { name: 'Export page 4', exact: true }).selectOption('raster');
  await page.waitForFunction(() => optionalVectorBook.exportReport()[3].mode === 'raster');
  // Verify the actual download button chooses the mixed PDF.
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#p5book-btn-download').click();
  const download = await downloadPromise;
  await download.saveAs(resolve(output, 'downloaded.pdf'));
  assert.match(execFileSync('pdftotext', ['-raw', resolve(output, 'downloaded.pdf'), '-'], { encoding: 'utf8' }), /Words stay/);
  await page.locator('#p5book-dl-sel').selectOption('pdf-raster');
  const rasterDownloadPromise = page.waitForEvent('download');
  await page.locator('#p5book-btn-download').click();
  const rasterDownload = await rasterDownloadPromise;
  const rasterFile = resolve(output, 'all-images.pdf');
  await rasterDownload.saveAs(rasterFile);
  assert.equal(execFileSync('pdftotext', ['-raw', rasterFile, '-'], { encoding: 'utf8' }).trim(), '');
  await page.locator('#p5book-dl-sel').selectOption('pdf-all');
  // Mobile layout should remain scrollable and keep the inspector accessible.
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.querySelector('.p5book-viewer').scrollWidth <= 390), true);
  await page.screenshot({ path: resolve(output, 'mobile.png'), fullPage: true });
  assert.deepEqual(errors, []);
  const result = { pages: 6, report, imagePages, regionCoverage, aspectFit, checks: ['page decisions', 'editable text over transparent image', 'bounded image regions', 'physical page fit', 'PDF visual and text verification', 'missing and displaced artwork detection', 'interactive overrides', 'strict rejection preserves PDF', 'navigation badges', 'mixed and image downloads', 'mobile width'], errors };
  await writeFile(resolve(output, 'report.json'), JSON.stringify(result, null, 2));
  console.log(`Verified: ${result.checks.join(', ')}.\nArtifacts: ${output}`);
} finally {
  await browser.close();
  if (!serve) await new Promise(done => server.close(done));
}
if (serve) console.log(`Live example: ${origin}/test/optional-vector/`);
