// Run: node scripts/test-svg-pdf-examples.js [output-directory] [case-slug ...]
// Requires Playwright Chromium and Poppler; downloads pinned browser builds.
// All instrumentation is isolated to the test server. Production export is untouched.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { testFiles } from './test-files.js';

const output = resolve(process.argv[2] || `${tmpdir()}/p5-book-svg-examples`);
const cases = [
  { slug: 'a-to-z', source: 'test/a-to-z/sketch.js', base: '/test/a-to-z/', title: 'From A to Z: 26 pages, two OTF fonts' },
  { slug: 'pattern-layers', source: 'src/examples/15-pattern-layers.js', title: 'Pattern layers: 14 pages, transparency and overlapping geometry' },
  { slug: 'type-rhythm', source: 'src/examples/14-type-rhythm.js', title: 'Type rhythm: 13 pages, alignment and letter spacing' },
  { slug: 'bleed', source: 'src/examples/05-bleed.js', title: 'Bleed: 8 pages, transparent trim and separate bleed graphics' },
  { slug: 'parametric-flipbook', source: 'test/parametric-flipbook/sketch.js', base: '/test/parametric-flipbook/', indices: [0, 1, 2, 149, 150, 297, 298, 299], title: 'Parametric flipbook: 8 sampled pages from the 300-page book' },
  { slug: 'open-assembly', source: 'test/open-assembly/sketch.js', base: '/test/open-assembly/', title: 'Open Assembly: 100 pages, WebGL and TTF typography' },
  { slug: 'ttf-layout', source: 'scripts/fixtures/svg-pdf-layout.js', title: 'Layout study: 6 pages, embedded TTF, columns, text flow, rotation, and overlapping shapes' },
].filter(item => process.argv.length < 4 || process.argv.slice(3).includes(item.slug));
await mkdir(output, { recursive: true });
async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  return response.text();
}
const [p5Source, converter, harness] = await Promise.all([
  download('https://cdn.jsdelivr.net/npm/p5@2.4.0/lib/p5.min.js'),
  download('https://cdn.jsdelivr.net/npm/svg2pdf.js@2.9.0/dist/svg2pdf.umd.min.js'),
  readFile(new URL('./svg-pdf-browser-experiment.js', import.meta.url), 'utf8'),
]);
const middleware = testFiles();
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (path === '/experiment/p5.js' || path === '/experiment/svg2pdf.js') {
      res.setHeader('Content-Type', 'application/javascript'); res.end(path.includes('svg2pdf') ? converter : p5Source); return;
    }
    const example = cases.find(item => path === `/experiment/${item.slug}/`);
    if (example) {
      res.setHeader('Content-Type', 'text/html');
      res.end(`<!doctype html><html><head><meta charset="utf-8"><base href="${example.base || '/'}"><script src="/experiment/p5.js"></script><script src="/test/lib/jspdf.umd.min.js"></script><script src="/p5.book.js"></script><script src="/experiment/svg2pdf.js"></script></head><body><main></main><script src="/experiment/${example.slug}.js"></script></body></html>`); return;
    }
    const sketch = cases.find(item => path === `/experiment/${item.slug}.js`);
    if (sketch) {
      const source = await readFile(resolve(sketch.source), 'utf8');
      res.setHeader('Content-Type', 'application/javascript');
      res.end(`${source}\n${harness}\ninstallSvgPdfExperiment(${JSON.stringify(sketch)});`); return;
    }
    await middleware(req, res, error => { res.statusCode = error ? 500 : 404; res.end(error?.message || 'Not found'); });
  } catch (error) { res.statusCode = 500; res.end(error.stack); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await chromium.launch({ headless: true });
const reports = [];
try {
  for (const example of cases) {
    console.log(`Testing ${example.slug}...`);
    const dir = resolve(output, example.slug);
    await mkdir(dir, { recursive: true });
    const page = await browser.newPage();
    const errors = [], logs = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (['error', 'warning'].includes(msg.type())) logs.push(msg.text().slice(0, 500)); });
    try {
      await page.goto(`http://127.0.0.1:${server.address().port}/experiment/${example.slug}/`);
      await page.waitForFunction(() => window.svgPdfExperiment?.ready || window.svgPdfExperiment?.error, { timeout: 60000 });
      const setupError = await page.evaluate(() => svgPdfExperiment.error);
      if (setupError) throw new Error(setupError);
      const result = await page.evaluate(() => svgPdfExperiment.run());
      for (const [name, base64] of [['raster', result.raster], ['vector', result.vector]]) {
        await writeFile(resolve(dir, `${name}.pdf`), Buffer.from(base64, 'base64'));
      }
      // Also test Chromium's SVG -> PDF path. It can embed fonts already loaded
      // in the browser, including CFF OTFs that jsPDF's TTF loader cannot embed.
      // This is a comparison, not an available client-side download API.
      await page.evaluate(({ pages, widthPt, heightPt }) => {
        const style = document.createElement('style');
        style.textContent = `@page{size:${widthPt}pt ${heightPt}pt;margin:0}@media print{html,body{margin:0!important;padding:0!important}body>*:not(#experiment-print){display:none!important}#experiment-print{display:block!important}.print-page{width:${widthPt}pt;height:${heightPt}pt;break-after:page;overflow:hidden}.print-page:last-child{break-after:auto}.print-page>svg{display:block;width:100%;height:100%}}`;
        document.head.appendChild(style);
        const container = document.createElement('div');
        container.id = 'experiment-print';
        container.innerHTML = pages.map(item => `<div class="print-page">${item.svg}</div>`).join('');
        document.body.appendChild(container);
        return document.fonts.ready.then(() => undefined);
      }, result);
      await page.pdf({ path: resolve(dir, 'browser.pdf'), preferCSSPageSize: true, printBackground: true });
      const expected = result.pages.map(item => (result.renderer === 'WEBGL' ? item.requestedTexts : item.texts.map(t => t.text)).join('\n'));
      for (let i = 0; i < result.pages.length; i++) {
        await writeFile(resolve(dir, `page-${String(i + 1).padStart(3, '0')}.svg`), result.pages[i].svg);
      }
      const checks = {};
      for (const kind of ['raster', 'vector', 'browser']) {
        const file = resolve(dir, `${kind}.pdf`);
        const info = execFileSync('pdfinfo', [file], { encoding: 'utf8' });
        const text = execFileSync('pdftotext', ['-raw', file, '-'], { encoding: 'utf8' });
        const images = execFileSync('pdfimages', ['-list', file], { encoding: 'utf8' });
        const fonts = execFileSync('pdffonts', [file], { encoding: 'utf8' });
        const pages = Number(info.match(/^Pages:\s+(\d+)/m)[1]);
        if (pages !== result.pages.length) throw new Error(`${kind}: ${pages} pages, expected ${result.pages.length}`);
        const extracted = text.split('\f').slice(0, pages).map(t => t.trim());
        const normalize = value => value.replace(/\s/g, '');
        const mismatches = kind !== 'raster' ? expected.flatMap((value, i) => normalize(value) !== normalize(extracted[i]) ? [i + 1] : []) : [];
        checks[kind] = { pages, bytes: (await readFile(file)).length, imageCount: images.trim().split('\n').length - 2,
          extractedCharacters: text.trim().length, textMismatchPages: mismatches, fonts };
        await writeFile(resolve(dir, `${kind}-text.txt`), text);
        // Render representative pages for side-by-side visual inspection.
        for (const index of [...new Set([1, 2, Math.ceil(pages / 2), pages])]) {
          execFileSync('pdftoppm', ['-f', String(index), '-l', String(index), '-scale-to', '700', '-singlefile', '-png', file, resolve(dir, `${kind}-${index}`)]);
        }
      }
      const { raster, vector, pages, ...metadata } = result;
      const report = { ...example, ...metadata, checks, errors, logs: [...new Set(logs)] };
      reports.push(report);
      await writeFile(resolve(dir, 'report.json'), JSON.stringify(report, null, 2));
      console.log(JSON.stringify({ slug: example.slug, capturedTextCalls: pages.reduce((n, p) => n + p.texts.length, 0), checks: Object.fromEntries(Object.entries(checks).map(([k, { fonts, ...v }]) => [k, v])), warnings: result.warnings, errors }));
    } catch (error) {
      const report = { ...example, failure: error.stack, errors, logs: [...new Set(logs)] };
      reports.push(report);
      await writeFile(resolve(dir, 'report.json'), JSON.stringify(report, null, 2));
      console.log(`${example.slug}: ${error.message}`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); await new Promise(done => server.close(done)); }
await writeFile(resolve(output, 'report.json'), JSON.stringify({ versions: { p5: '2.4.0', svg2pdf: '2.9.0' }, rasterDpiCap: 96, reports }, null, 2));
const escape = value => value.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const labels = { raster: 'Current raster', vector: 'SVG via jsPDF', browser: 'SVG via Chromium' };
function renderCase(r) {
  if (r.failure) return `<section><h2>${escape(r.title)}</h2><pre>${escape(r.failure)}</pre></section>`;
  const summary = Object.fromEntries(Object.entries(r.checks).map(([kind, { fonts, ...checks }]) => [labels[kind], checks]));
  const pages = [...new Set([1, 2, Math.ceil(r.checks.vector.pages / 2), r.checks.vector.pages])];
  return `<section><h2>${escape(r.title)}</h2><p>${r.renderer}, ${r.checks.vector.pages} pages. ${Object.entries(labels).map(([kind, label]) => `<a href="${r.slug}/${kind}.pdf">${label} PDF</a>`).join(' | ')}</p>
    ${r.renderer === 'WEBGL' ? '<p class="warning">Incomplete vector capture: WebGL letterforms are missing. This case needs a raster fallback or a separate projected-geometry exporter.</p>' : ''}
    <details><summary>Page, image, and text checks</summary><pre>${escape(JSON.stringify(summary, null, 2))}</pre></details>
    ${r.warnings.length ? `<p>Adapter and jsPDF warnings:</p><ul>${r.warnings.map(w => `<li>${escape(w)}</li>`).join('')}</ul>` : ''}
    <p><a href="${r.slug}/report.json">Full report including font embedding and runtime logs</a></p>
    ${pages.map(i => `<h3>Output page ${i} (source page ${r.selectedPages[i - 1]})</h3><div class="comparisons">${Object.entries(labels).map(([kind, label]) => `<figure><figcaption>${label}</figcaption><a href="${r.slug}/${kind}-${i}.png"><img loading="lazy" src="${r.slug}/${kind}-${i}.png"></a></figure>`).join('')}</div>`).join('')}</section>`;
}
await writeFile(resolve(output, 'index.html'), `<!doctype html><html><head><meta charset="utf-8"><title>p5.book SVG to PDF experiments</title><style>body{font:16px system-ui;background:#eee;color:#111;margin:32px;line-height:1.5}section{margin:40px 0;padding:24px;background:white;border-radius:12px}figure{margin:0}img{width:100%;max-height:600px;object-fit:contain;background:#ddd}.comparisons{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin:24px 0}pre{white-space:pre-wrap}a{color:#164fba}.warning{color:#a21c00;font-weight:bold}figcaption{font-weight:bold;margin-bottom:12px}summary{cursor:pointer}@media(max-width:800px){body{margin:12px}.comparisons{grid-template-columns:1fr}}</style></head><body><h1>p5.book: SVG to PDF experiments</h1><p>p5 2.4.0, svg2pdf 2.9.0. Six existing sketches and one deliberate typography fixture. Raster DPI capped at 96; original drawing coordinates and page sizes preserved. Each source page was drawn once and exported as both a raster reference and an SVG.</p><p>The experimental text adapter preserves drawing order and normalizes text baselines. jsPDF embeds supported TTF fonts; Chromium prints the same SVG using fonts loaded in the browser. Chromium automation demonstrates PDF fidelity, but a website would use the browser print dialog or a server for that path. Chromium comparison omits crop marks; jsPDF reuses the existing book crop marks. Spreads, spine composition, and saddle stitch imposition are not exercised.</p><p>Automated checks cover page count and per-page text extraction. Images below cover representative first, second, middle, and last pages. Empty SVG text is explicitly treated as a failure for WebGL, rather than a passing comparison against an empty capture.</p>${reports.map(renderCase).join('')}</body></html>`);
console.log(`Report: ${output}/index.html`);
if (reports.some(r => r.failure || r.errors.length)) process.exitCode = 1;
