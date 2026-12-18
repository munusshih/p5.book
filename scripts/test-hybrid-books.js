// Full-resolution existing-book test. Node supplies the exact host font files
// Chromium reports; raster references are spooled to disk between pages.
import { chromium } from 'playwright';
import PDFDocument from 'pdfkit';
import SVGtoPDF from 'svg-to-pdfkit';
import { createServer } from 'node:http';
import { createWriteStream } from 'node:fs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { testFiles } from './test-files.js';
import { extendedCases } from './automatic-export-cases.js';
import { createFontResolver } from './system-font-resolver.js';
const output = resolve(process.argv[2] || '/tmp/p5-book-full-hybrid');
const auditOnly = process.argv.includes("--audit-only");
const reuse = process.argv.includes("--reuse") || auditOnly;
const slugs = process.argv.slice(3).filter(value => !value.startsWith("--"));
const cases = [
  { slug: 'a-to-z', source: 'test/a-to-z/sketch.js', base: '/test/a-to-z/' },
  { slug: 'type-rhythm', source: 'src/examples/14-type-rhythm.js' },
  { slug: 'pattern-layers', source: 'src/examples/15-pattern-layers.js' },
  { slug: 'bleed', source: 'src/examples/05-bleed.js' },
  { slug: 'ttf-layout', source: 'scripts/fixtures/svg-pdf-layout.js' },
  ...extendedCases.filter(item => item.existing && !item.slug.includes('open-assembly')),
].filter(item => !slugs.length || slugs.includes(item.slug));
await mkdir(output, { recursive: true });
const p5source = await (await fetch('https://unpkg.com/p5@2.4.0/lib/p5.min.js')).text();
const files = testFiles();
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/hybrid/p5.js') { res.setHeader('Content-Type', 'application/javascript'); res.end(p5source); return; }
    const example = cases.find(item => url.pathname === `/hybrid/${item.slug}/`);
    if (example) {
      res.setHeader('Content-Type', 'text/html');
      res.end(`<!doctype html><meta charset="utf-8"><base href="${example.base || '/'}"><link rel="icon" href="data:,"><script>window.EXPORT_TEXT_BACKEND='pdfkit'</script><script src="/hybrid/p5.js"></script><script src="/test/lib/jspdf.umd.min.js"></script><script src="/p5.book.js"></script><script src="/test/optional-vector/pdf-verification.js"></script><script src="/test/optional-vector/experimental-vector.js"></script><script src="/hybrid/${example.slug}.js"></script>`); return;
    }
    const sketch = cases.find(item => url.pathname === `/hybrid/${item.slug}.js`);
    if (sketch) {
      res.setHeader('Content-Type', 'application/javascript');
      res.end(`${await readFile(resolve(sketch.source), 'utf8')}\n(${installCapture.toString()})();`); return;
    }
    if (url.pathname.startsWith('/hybrid-artifact/')) {
      const path = resolve(output, decodeURIComponent(url.pathname.slice('/hybrid-artifact/'.length)));
      if (!path.startsWith(output + '/')) throw new Error('Invalid artifact path');
      const data = await readFile(path);
      res.setHeader('Content-Type', path.endsWith('.png') ? 'image/png' : path.endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream'); res.end(data); return;
    }
    await files(req, res, error => { res.statusCode = error ? 500 : 404; res.end(error?.message || 'Not found'); });
  } catch (error) { res.statusCode = 500; res.end(error.stack); }
});
function installCapture() {
  p5.registerAddon((P5, fn) => {
    const create = fn.createBook;
    fn.createBook = function (...args) {
      const last = args[args.length - 1];
      if (last && typeof last === 'object') last.exportMode = 'auto'; else args.push({ exportMode: 'auto' });
      const book = create.apply(this, args), dpi = book.setDPI.bind(book);
      book.setDPI = () => dpi(300); book.setDPI();
      book._showViewer = () => {};
      // The native raster PDF is not the output under test. Keep its capture
      // queue and actual canvas pixels, without retaining a duplicate PDF.
      book._pdf.addImage = () => book._pdf; book._pdf.addPage = () => book._pdf;
      const finish = book.finish.bind(book);
      book.finish = (...args) => { window.captureFinished = true; return finish(...args); };
      window.capturedBook = book; return book;
    };
  });
  const setupOriginal = window.setup, drawOriginal = window.draw;
  window.draw = () => { if (window.captureDrawing) drawOriginal(); };
  window.setup = async () => {
    try { await setupOriginal(); capturedBook._p.noLoop(); window.captureReady = true; }
    catch (error) { window.captureError = error.stack; }
  };
  window.captureFrame = async () => {
    window.captureDrawing = true;
    await capturedBook._p.redraw(); await capturedBook._pageQueue;
    window.captureDrawing = false;
    const pages = [];
    for (let i = window.spooledPages || 0; i < capturedBook._rawCanvases.length; i++) {
      const canvas = capturedBook._rawCanvases[i], item = capturedBook._vectorPages[i];
      pages.push({ ...item, tiles: undefined, png: canvas.toDataURL('image/png'), width: canvas.width, height: canvas.height });
      canvas.width = canvas.height = 0; capturedBook._rawCanvases[i] = null;
      item.svg = null; delete item.tiles;
    }
    window.spooledPages = capturedBook._rawCanvases.length; capturedBook._pageImages = [];
    return { pages, finished: !!window.captureFinished || capturedBook.totalPages && capturedBook.page >= capturedBook.totalPages };
  };
}
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const results = [];
try {
 for (const example of cases) {
  console.log(`Capturing 300 DPI: ${example.slug}`);
  const dir = resolve(output, example.slug); await mkdir(dir, { recursive: true });
  const page = await browser.newPage(); const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  if (example.offlineTextFixture) await page.route('https://en.wikipedia.org/w/api.php*', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ query: { pages: { 1: { extract: Array.from({length:70}, (_, i) => `Test paragraph ${i+1}. Books carry words across columns and pages. This deliberately authored fixture makes text flow reproducible without a live encyclopedia response.`).join('\n\n') } } } }) }));
  try {
   await page.goto(`${origin}/hybrid/${example.slug}/`);
   await page.waitForFunction(() => window.captureReady || window.captureError, null, { timeout: 60000 });
   const error = await page.evaluate(() => window.captureError); if (error) throw new Error(error);
   const dimensions = await page.evaluate(() => {
     const b = capturedBook, mm = { in:25.4, mm:1, cm:10, pt:25.4/72 }[b._unit];
     return { width: b.bleedWidth*mm*72/25.4, height: b.bleedHeight*mm*72/25.4, trimWidthPoints: b._trimW*mm*72/25.4, bleedPoints: b._bleed*mm*72/25.4, rtl: !!b._rtl, expectedPages: b.totalPages, readerSpreadsRequested: b._exportSpread, dpi: b._dpi };
   });
   const captured = []; let frames = 0, done = false;
   if (reuse) { const saved = JSON.parse(await readFile(resolve(dir, "capture.json"), "utf8")); captured.push(...saved.captured); frames = saved.frames; done = true; }
   while (!done) {
     if (++frames > 5000) throw new Error('Capture did not finish');
     const result = await page.evaluate(() => captureFrame()); done = result.finished;
     for (const item of result.pages) {
       const { png, svg, ...metadata } = item; const number = String(item.page).padStart(3, '0');
       await writeFile(resolve(dir, `page-${number}.png`), Buffer.from(png.split(',')[1], 'base64'));
       if (svg) await writeFile(resolve(dir, `page-${number}.svg`), svg);
       captured.push(metadata);
     }
     if (captured.length && captured.length % 25 === 0 && result.pages.length) console.log(`${example.slug}: captured ${captured.length}/${dimensions.expectedPages || '?'} full-resolution pages`);
   }
   await writeFile(resolve(dir, 'capture.json'), JSON.stringify({ dimensions, frames, captured, errors }, null, 2));
   assert.equal(captured.length, dimensions.expectedPages || captured.length);
   const file = resolve(dir, 'hybrid.pdf');
   let fonts = [], warnings = [];
   if (auditOnly) { const prior = JSON.parse(await readFile(resolve(dir, 'report.json'), 'utf8')); fonts = prior.summary.fonts; warnings = prior.summary.warnings; }
   else {
   const webFonts = await page.evaluate(() => experimentalExportFonts().map(({ family, bytes }) => {
     let binary = ''; if (bytes) for (let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
     return { family, base64: bytes ? btoa(binary) : null };
   }));
   const resolver = await createFontResolver(page, webFonts);
   const stream = createWriteStream(file);
   const doc = new PDFDocument({ size: [dimensions.width, dimensions.height], margin:0, autoFirstPage:false, compress:true });
   const finished = new Promise((done,reject) => { stream.on('finish',done); stream.on('error',reject); doc.on('error',reject); }); doc.pipe(stream);
   const registered = new Set();
   for (const item of captured) {
     if (!item.svg && !await readFile(resolve(dir, `page-${String(item.page).padStart(3,'0')}.svg`)).catch(()=>null)) throw new Error(`Page ${item.page}: no SVG capture`);
     if (item.flags.length) throw new Error(`Page ${item.page}: unsupported scene ${item.flags.join(', ')}`);
     const source = await readFile(resolve(dir, `page-${String(item.page).padStart(3,'0')}.svg`), 'utf8');
     const svg = await resolver.resolveSVG(source);
     for (const font of resolver.selected) if (!registered.has(font.alias)) { doc.registerFont(font.alias,font.bytes || font.path,font.collection ? font.face : undefined); doc.font(font.alias); registered.add(font.alias); }
     doc.addPage({size:[dimensions.width, dimensions.height],margin:0});
     SVGtoPDF(doc,svg,0,0,{width:dimensions.width,height:dimensions.height,preserveAspectRatio:'none',assumePt:true,
       fontCallback(name) { if(!registered.has(name)) throw new Error(`Unresolved original font ${name}`); return name; },
       warningCallback(message) { warnings.push({page:item.page,message}); }});
     if(item.page%25===0) console.log(`${example.slug}: converted ${item.page}/${captured.length}`);
   }
   doc.end(); await finished;
   fonts = resolver.selected.map(({alias,face,path,source})=>({alias,face,path,source}));
   await writeFile(resolve(dir,'font-resolution.json'),JSON.stringify(fonts,null,2));
   for(const [name,command,args] of [['fonts.txt','pdffonts',[file]],['images.txt','pdfimages',['-list',file]],['text.txt','pdftotext',['-raw',file,'-']]]) await writeFile(resolve(dir,name),execFileSync(command,args));
   }
   // Load one PNG reference and one delivered PDF page at a time.
   await page.evaluate(async url => { window.finalHybridDocument = await openExportPDF(new Uint8Array(await (await fetch(url)).arrayBuffer())); },`${origin}/hybrid-artifact/${example.slug}/hybrid.pdf`);
   const checks=[];
   for(const item of captured) {
    const number=String(item.page).padStart(3,'0');
    const check=await page.evaluate(async ({url,number,pageNumber})=>{
      const [image,svgText]=await Promise.all([new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=`${url}/page-${number}.png`;}),fetch(`${url}/page-${number}.svg`).then(r=>r.text())]);
      const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;canvas.getContext('2d').drawImage(image,0,0);
      const svg=new DOMParser().parseFromString(svgText,'image/svg+xml').documentElement;
      const page=await finalHybridDocument.getPage(pageNumber), text=await page.getTextContent();
      const actual=text.items.map(item=>item.str||'').join('');page.cleanup();
      const expected=[...svg.querySelectorAll('text')].map(el=>el.textContent).join('');
      const check=await verifyExportedPDF(null,canvas,svg,{document:finalHybridDocument,pageNumber});
      return { ...check, expectedText:expected, actualText:actual, expectedNonWhitespace:expected.replace(/\s/g,'').length, actualNonWhitespace:actual.replace(/\s/g,'').length };
    },{url:`${origin}/hybrid-artifact/${example.slug}`,number,pageNumber:item.page});
    checks.push({page:item.page,textPaintCharacters:item.textPaintCharacters,rasterRegions:item.regions.length,...check});
    if(item.page%25===0) console.log(`${example.slug}: audited ${item.page}/${captured.length}`);
   }
   await page.evaluate(()=>finalHybridDocument.destroy());
   const imageRows=(await readFile(resolve(dir,'images.txt'),'utf8')).split('\n').slice(2).filter(l=>l.trim()).map(l=>l.trim().split(/\s+/));
   const imageDPIs=imageRows.flatMap(row=>[Number(row[12]),Number(row[13])]);
   const summary={slug:example.slug,pages:captured.length,frames,dpi:300,readerSpreads:false,readerSpreadsRequested:dimensions.readerSpreadsRequested,
    originalTextCharacters:checks.reduce((s,c)=>s+c.expectedNonWhitespace,0),editableTextCharacters:checks.reduce((s,c)=>s+c.actualNonWhitespace,0),
    exactTextPages:checks.filter(c=>c.expectedText.replace(/\s/g,'')===c.actualText.replace(/\s/g,'')).length,
    pagesWithEditableText:checks.filter(c=>c.actualNonWhitespace>0).length,appearancePassed:checks.filter(c=>c.appearancePassed ?? c.passed).length,
    allChecksPassed:checks.filter(c=>c.passed).length,
    minimumImagePPI:imageDPIs.length?Math.min(...imageDPIs):null,fonts,warnings,errors};
   await writeFile(resolve(dir,'report.json'),JSON.stringify({summary,checks},null,2));
   results.push(summary);console.log(JSON.stringify(summary));
  } catch(error) { const failure={slug:example.slug,failure:error.stack,errors};results.push(failure);await writeFile(resolve(dir,'failure.json'),JSON.stringify(failure,null,2));console.log(`${example.slug}: ${error.message}`); }
  finally { await page.close(); await writeFile(resolve(output,'report.json'),JSON.stringify(results,null,2)); }
 }
} finally {await browser.close();await new Promise(done=>server.close(done));}
if(results.some(r=>r.failure||r.allChecksPassed!==r.pages||r.warnings?.length)) process.exitCode=1;
