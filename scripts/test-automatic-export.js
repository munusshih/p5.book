// Exercise automatic per-operation export on existing, unmodified sketches.
// Run: node scripts/test-automatic-export.js [output-directory]
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { testFiles } from './test-files.js';
import { extendedCases } from './automatic-export-cases.js';

const pdfkitBackend = process.argv.includes('--pdfkit');
const output = resolve(process.argv[2] || `${tmpdir()}/p5-book-automatic-export`);
await mkdir(output, { recursive: true });
const argumentsAfterOutput = process.argv.slice(3);
const dpiArgument = argumentsAfterOutput.find(value => value.startsWith('--dpi='));
const targetDPI = Number(dpiArgument?.split('=')[1] || 300);
assert.ok(Number.isFinite(targetDPI) && targetDPI > 0, 'DPI must be positive');
const slugs = argumentsAfterOutput.filter(value => !value.startsWith('--'));
const cases = [
  { slug: 'a-to-z', source: 'test/a-to-z/sketch.js', base: '/test/a-to-z/' },
  { slug: 'pattern-layers', source: 'src/examples/15-pattern-layers.js' },
  { slug: 'type-rhythm', source: 'src/examples/14-type-rhythm.js' },
  { slug: 'bleed', source: 'src/examples/05-bleed.js' },
  { slug: 'parametric-flipbook', source: 'test/parametric-flipbook/sketch.js', base: '/test/parametric-flipbook/', indices: [0, 1, 2, 149, 150, 297, 298, 299] },
  { slug: 'open-assembly', source: 'test/open-assembly/sketch.js', base: '/test/open-assembly/' },
  ...(pdfkitBackend ? [{ slug: 'hybrid-otf', source: 'scripts/fixtures/svg-pdf-hybrid-otf.js', existing: true }] : []),
  { slug: 'ttf-layout', source: 'scripts/fixtures/svg-pdf-layout.js' },
  ...(process.argv.includes('--extended') ? extendedCases : []),
].filter(item => !slugs.length || slugs.includes(item.slug));
const libraries = new Map(await Promise.all([
  ['p5', 'https://unpkg.com/p5@2.4.0/lib/p5.min.js'],
  ...(pdfkitBackend ? [['pdfkit', 'https://unpkg.com/pdfkit@0.17.2/js/pdfkit.standalone.js'], ['svg-to-pdfkit', 'https://unpkg.com/svg-to-pdfkit@0.1.8/source.js']] : []),
  ['svg2pdf', 'https://unpkg.com/svg2pdf.js@2.9.0/dist/svg2pdf.umd.min.js'],
].map(async ([name, url]) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  return [name, await response.text()];
})));
const files = testFiles();
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    const example = cases.find(item => path === `/automatic/${item.slug}/`);
    if (example) {
      res.setHeader('Content-Type', 'text/html');
      res.end(`<!doctype html><meta charset="utf-8"><base href="${example.base || '/'}"><link rel="icon" href="data:,"><script src="/automatic/lib/p5"></script><script src="/test/lib/jspdf.umd.min.js"></script><script src="/automatic/lib/svg2pdf"></script><script src="/p5.book.js"></script><script src="/test/optional-vector/pdf-verification.js"></script><script src="/test/optional-vector/experimental-vector.js"></script><script src="/test/optional-vector/final-pdf-inspection.js"></script>${pdfkitBackend ? '<script src="/automatic/lib/pdfkit"></script><script src="/automatic/lib/svg-to-pdfkit"></script><script src="/test/optional-vector/pdfkit-hybrid.js"></script>' : ''}<script src="/automatic/${example.slug}.js"></script>`);
      return;
    }
    if (path.startsWith('/automatic/lib/')) {
      res.setHeader('Content-Type', 'application/javascript'); res.end(libraries.get(path.split('/').pop())); return;
    }
    const sketch = cases.find(item => path === `/automatic/${item.slug}.js`);
    if (sketch) {
      const source = await readFile(resolve(sketch.source), 'utf8');
      res.setHeader('Content-Type', 'application/javascript');
      res.end(`${source}\n
        p5.registerAddon((P5, fn) => {
          const create = fn.createBook;
          fn.createBook = function (...args) {
            const last = args[args.length - 1];
            if (last && typeof last === 'object') last.exportMode = 'auto';
            else args.push({ exportMode: 'auto' });
            const value = create.apply(this, args);
            const dpi = value.setDPI.bind(value);
            value.setDPI = () => dpi(${targetDPI});
            value.setDPI();
            value._showViewer = () => {};
            const finish = value.finish.bind(value);
            value.finish = (...args) => { window.automaticFinished = true; return finish(...args); };
            window.automaticBook = value;
            return value;
          };
        });
        const drawSource = window.draw, setupSource = window.setup;
        window.draw = () => { if (window.drawingAutomatic) drawSource(); };
        window.setup = async () => {
          try { await setupSource(); automaticBook._p.noLoop(); window.automaticReady = true; }
          catch (error) { window.automaticError = error.stack; }
        };
        window.runAutomatic = async () => {
          const indices = ${JSON.stringify(sketch.indices || null)};
          window.drawingAutomatic = true;
          let frames = 0;
          if (indices) for (const index of indices) {
            automaticBook._page = index;
            await automaticBook._p.redraw();
            await automaticBook._pageQueue;
            frames++;
          }
          else while (!window.automaticFinished && (!automaticBook.totalPages || automaticBook.page < automaticBook.totalPages)) {
            if (++frames > 5000 || automaticBook.page > 64 && !automaticBook.totalPages) throw new Error('Unbounded book or stalled page capture');
            await automaticBook._p.redraw();
            await automaticBook._pageQueue;
          }
          window.drawingAutomatic = false;
          const verify = window.verifyExportedPDF;
          let checks = 0;
          window.verifyExportedPDF = async (...args) => {
            const check = await verify(...args);
            if (++checks % 25 === 0) console.log('[audit] checked ' + checks + ' candidate/final pages');
            return check;
          };
          if (${pdfkitBackend}) return { frames };
          const pdf = await automaticBook.buildExperimentalPDF();
          window.automaticEncodedPDF = pdf.output('datauristring').split(',')[1];
          return { report: automaticBook.exportReport(), spread: automaticBook._exportSpread, frames, pdf: window.automaticEncodedPDF };
        };
      `); return;
    }
    await files(req, res, error => { res.statusCode = error ? 500 : 404; res.end(error?.message || 'Not found'); });
  } catch (error) { res.statusCode = 500; res.end(error.stack); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await chromium.launch();
const results = [];
try {
  for (const example of cases) {
    console.log(`Automatic: ${example.slug}`);
    const page = await browser.newPage();
    await page.addInitScript(({ spec, backend }) => { window.EXPORT_SPEC = spec; if (backend) window.EXPORT_TEXT_BACKEND = "pdfkit"; }, { spec: example.spec || {}, backend: pdfkitBackend });
    if (example.offlineTextFixture) {
      await page.route('https://en.wikipedia.org/w/api.php*', route => route.fulfill({ contentType: 'application/json',
        body: JSON.stringify({ query: { pages: { 1: { extract: Array.from({ length: 70 }, (_, i) => `Test paragraph ${i + 1}. Books carry words across columns and pages. This deliberately authored fixture makes text flow reproducible without a live encyclopedia response.`).join('\n\n') } } } }) }));
    }
    if (process.env.EXPORT_DEBUG) await page.addInitScript(() => { window.EXPORT_DEBUG = true; });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.text().startsWith('[audit]')) console.log(message.text()); });
    try {
      await page.goto(`http://127.0.0.1:${server.address().port}/automatic/${example.slug}/`);
      await page.waitForFunction(() => window.automaticReady || window.automaticError, null, { timeout: 60000 });
      const setupError = await page.evaluate(() => window.automaticError);
      if (setupError) throw new Error(setupError);
      const result = await page.evaluate(() => runAutomatic());
      if (pdfkitBackend) {
        const dir = resolve(output, example.slug); await mkdir(dir, { recursive: true });
        const exported = await page.evaluate(() => buildPDFKitHybrid(automaticBook));
        exported.frames = result.frames;
        const resultPDF = exported;
        const file = resolve(dir, 'hybrid.pdf'); await writeFile(file, Buffer.from(resultPDF.pdf, 'base64'));
        const { pdf, ...report } = resultPDF;
        for (const [name, command] of [['text.txt', 'pdftotext'], ['fonts.txt', 'pdffonts'], ['images.txt', 'pdfimages']]) {
          const args = command === 'pdftotext' ? ['-raw', file, '-'] : command === 'pdfimages' ? ['-list', file] : [file];
          await writeFile(resolve(dir, name), execFileSync(command, args));
        }
        await writeFile(resolve(dir, 'report.json'), JSON.stringify(report, null, 2));
        const summary = { slug: example.slug, backend: 'pdfkit', pages: report.checks.length, frames: report.frames,
          retainedTextCharacters: report.checks.reduce((sum, p) => sum + p.retainedTextCharacters, 0),
          textPaintCharacters: report.checks.reduce((sum, p) => sum + p.textPaintCharacters, 0),
          appearancePassed: report.checks.filter(p => p.passed).length, warnings: report.warnings };
        results.push(summary); console.log(JSON.stringify(summary));
        continue;
      }
      if (example.spec && ['setupOnly', 'twoPages', 'resize', 'recreate'].some(key => example.spec[key])) {
        const colors = await page.evaluate(() => automaticBook._rawCanvases.map(canvas => Array.from(canvas.getContext('2d').getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data)));
        assert.deepEqual(colors, colors.map((_, i) => i % 2 ? [243, 239, 230, 255] : [23, 63, 55, 255]), 'Renderer instrumentation must preserve intended drawing colors');
      }
      const dir = resolve(output, example.slug); await mkdir(dir, { recursive: true });
      if (process.env.EXPORT_DEBUG) {
        const debug = await page.evaluate(() => window.exportVerificationDebug || []);
        for (let i = 0; i < debug.length; i++) {
          const { actual, expected, ...metrics } = debug[i];
          await writeFile(resolve(dir, `check-${i + 1}.json`), JSON.stringify(metrics, null, 2));
          await writeFile(resolve(dir, `check-${i + 1}-actual.png`), Buffer.from(actual.split(',')[1], 'base64'));
          await writeFile(resolve(dir, `check-${i + 1}-expected.png`), Buffer.from(expected.split(',')[1], 'base64'));
        }
        const svgs = await page.evaluate(() => automaticBook._vectorPages.map(item => item.svg));
        for (let i = 0; i < svgs.length; i++) if (svgs[i]) await writeFile(resolve(dir, `source-${i + 1}.svg`), svgs[i]);
      }
      const pdf = resolve(dir, 'automatic.pdf');
      await writeFile(pdf, Buffer.from(result.pdf, 'base64'));
      assert.deepEqual(errors, []);
      const counts = { vector: 0, hybrid: 0, raster: 0 };
      const fallbackReasons = {};
      for (const item of result.report) {
        counts[item.mode]++;
        if (item.mode !== 'raster') assert.equal(item.verification.passed, true);
        else fallbackReasons[item.reason] = (fallbackReasons[item.reason] || 0) + 1;
      }
      if (example.slug === 'open-assembly') assert.equal(counts.raster, result.report.length);
      // Appearance fallback is recorded, never counted as vector success.
      const info = execFileSync('pdfinfo', [pdf], { encoding: 'utf8' });
      const outputPages = Number(info.match(/^Pages:\s+(\d+)/m)[1]);
      assert.equal(outputPages, result.spread ? result.report.length / 2 + 1 : result.report.length);
      await writeFile(resolve(dir, 'text.txt'), execFileSync('pdftotext', ['-raw', pdf, '-']));
      await writeFile(resolve(dir, 'report.json'), JSON.stringify(result.report, null, 2));
      const finalAudit = await page.evaluate(() => inspectAutomaticFinal());
      const content = await page.evaluate(() => {
        const reports = automaticBook.exportReport();
        const mmPerUnit = { in: 25.4, mm: 1, cm: 10, pt: 25.4 / 72 }[automaticBook._unit];
        return automaticBook._vectorPages.map((item, i) => {
          const svg = item.svg ? new DOMParser().parseFromString(item.svg, 'image/svg+xml').documentElement : null;
          const retained = reports[i].mode !== 'raster';
          const canvas = automaticBook._rawCanvases[i];
          const geometry = svg ? [...svg.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon')].filter(node => !node.closest('defs') && node.getAttribute('data-export-background') !== 'true').length : 0;
          return { page: item.page, mode: reports[i].mode,
            textPaintCharacters: item.textPaintCharacters || 0,
            retainedTextCharacters: retained && svg ? [...svg.querySelectorAll('text')].reduce((sum, node) => sum + [...node.textContent].length, 0) : 0,
            retainedArtworkElements: retained ? geometry : 0,
            rasterRegions: retained ? item.regions.length : 1,
            rasterDPI: [canvas.width / (automaticBook.bleedWidth * mmPerUnit / 25.4), canvas.height / (automaticBook.bleedHeight * mmPerUnit / 25.4)],
          };
        });
      });
      await writeFile(resolve(dir, 'content-audit.json'), JSON.stringify(content, null, 2));
      const imageListing = execFileSync('pdfimages', ['-list', pdf], { encoding: 'utf8' });
      await writeFile(resolve(dir, 'pdf-images.txt'), imageListing);
      const embeddedDPI = imageListing.split('\n').slice(2).filter(line => line.trim()).flatMap(line => {
        const columns = line.trim().split(/\s+/); return [Number(columns[12]), Number(columns[13])];
      });
      assert.ok(embeddedDPI.every(value => value >= Math.floor(targetDPI)), 'Embedded PDF images must meet the target print resolution, allowing integer PPI reporting');
      await writeFile(resolve(dir, 'final-audit.json'), JSON.stringify(finalAudit, null, 2));
      const summary = { slug: example.slug, targetDPI, minimumEmbeddedImageDPI: embeddedDPI.length ? Math.min(...embeddedDPI) : null, textPaintCharacters: content.reduce((s, p) => s + p.textPaintCharacters, 0), retainedTextCharacters: content.reduce((s, p) => s + p.retainedTextCharacters, 0), pagesWithVectorArtwork: content.filter(p => p.retainedArtworkElements > 0).length, minimumRasterDPI: Math.min(...content.flatMap(p => p.rasterDPI)), imageContentPages: content.filter(p => p.rasterRegions > 0 && !p.retainedTextCharacters && !p.retainedArtworkElements).length, finalAudit: { pages: finalAudit.pages, passed: finalAudit.passed, failures: finalAudit.failures.length }, pages: result.report.length, outputPages, frames: result.frames, counts, editableOutputPages: finalAudit.checks.filter(check => check.editableCharacters > 0).length, fallbackReasons, offlineTextFixture: !!example.offlineTextFixture, errors };
      results.push(summary); console.log(JSON.stringify(summary));
    } catch (error) {
      results.push({ slug: example.slug, failure: error.stack, errors });
      console.log(`${example.slug}: ${error.message}`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); await new Promise(done => server.close(done)); }
await writeFile(resolve(output, 'report.json'), JSON.stringify(results, null, 2));
if (results.some(item => item.failure || item.finalAudit?.failures || item.appearancePassed !== undefined && item.appearancePassed !== item.pages)) process.exitCode = 1;
