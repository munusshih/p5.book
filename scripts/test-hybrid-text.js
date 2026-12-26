// Browser download regression for original OTF text over 300-DPI raster artwork.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { testFiles } from './test-files.js';
const output = resolve(process.argv[2] || '/tmp/p5-book-hybrid-text');
await mkdir(output, { recursive: true });
const files = testFiles();
const server = createServer((req, res) => files(req, res, error => { res.statusCode = error ? 500 : 404; res.end(error?.message || 'Not found'); }));
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/test/hybrid-text/`);
  await page.waitForFunction(() => window.optionalVectorBook || window.optionalVectorError, null, { timeout: 60000 });
  assert.equal(await page.evaluate(() => window.optionalVectorError), undefined);
  const report = await page.evaluate(() => optionalVectorBook.exportReport());
  assert.equal(report.length, 4);
  assert.ok(report.every(p => p.mode === 'hybrid' && p.content.editableCharacters > 0 && p.verification.passed));
  assert.equal(report.reduce((sum, p) => sum + p.content.editableCharacters, 0), 204);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#p5book-btn-download').click();
  const file = resolve(output, 'downloaded-hybrid.pdf');
  await (await downloadPromise).saveAs(file);
  const fonts = execFileSync('pdffonts', [file], { encoding: 'utf8' });
  assert.match(fonts, /ApfelGrotezk-Mittel\s+CID Type 0C\s+Identity-H\s+yes\s+yes\s+yes/);
  const text = execFileSync('pdftotext', ['-raw', file, '-'], { encoding: 'utf8' });
  assert.equal((text.match(/Original OTF text/g) || []).length, 4);
  assert.match(text, /OVERLAP/); assert.match(text, /Front/);
  const images = execFileSync('pdfimages', ['-list', file], { encoding: 'utf8' });
  const rows = images.split('\n').slice(2).filter(row => row.trim()).map(row => row.trim().split(/\s+/));
  assert.deepEqual([...new Set(rows.map(row => Number(row[0])))], [1, 2, 3, 4]);
  assert.ok(rows.every(row => Number(row[12]) >= 300 && Number(row[13]) >= 300));
  const rejection = await page.evaluate(async () => {
    const book = optionalVectorBook, previous = book._mixedPDF;
    try { await book.setPageExportMode(2, 'vector'); return false; }
    catch { return book._mixedPDF === previous && book.exportReport()[1].requested === 'auto'; }
  });
  assert.equal(rejection, true);
  await page.evaluate(() => optionalVectorBook.setPageExportMode(1, 'raster'));
  assert.equal(await page.evaluate(() => optionalVectorBook.exportReport()[0].content.editableCharacters), 0);
  await page.evaluate(() => optionalVectorBook.setPageExportMode(1, 'auto'));
  const fontRejection = await page.evaluate(async () => {
    const book = optionalVectorBook, item = book._vectorPages[0], original = item.svg, previous = book._mixedPDF;
    const svg = new DOMParser().parseFromString(original, 'image/svg+xml');
    for (const node of svg.querySelectorAll('text')) node.setAttribute('font-family', 'missing-original-font');
    item.svg = new XMLSerializer().serializeToString(svg.documentElement);
    try { await book.buildExperimentalPDF(); return false; }
    catch { return book._mixedPDF === previous; }
    finally { item.svg = original; }
  });
  assert.equal(fontRejection, true, 'Missing original fonts must not silently flatten the page or substitute another font');
  assert.deepEqual(errors, []);
  for (const [name, data] of [['report.json', JSON.stringify(report, null, 2)], ['fonts.txt', fonts], ['text.txt', text], ['images.txt', images]]) await writeFile(resolve(output, name), data);
  execFileSync('pdftoppm', ['-f', '3', '-l', '3', '-singlefile', '-scale-to', '1000', '-png', file, resolve(output, 'overlap')]);
  await page.screenshot({ path: resolve(output, 'viewer.png'), fullPage: true });
  console.log('Passed: browser PDF download, original embedded OTF, 204 selectable characters, four 300-PPI raster pages, drawing order, author override, strict vector and missing-font rejection.');
} finally { await browser.close(); await new Promise(done => server.close(done)); }
