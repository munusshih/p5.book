import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch();
try {
  for (const file of ['test/lib/p5.min.js', ...process.argv.slice(2)]) {
    for (const first of [true, false]) {
      const page = await browser.newPage();
      page.on('pageerror', e => console.error(e));
      for (const path of [file, 'test/lib/jspdf.umd.min.js', 'p5.book.js']) await page.addScriptTag({path});
      const result = await page.evaluate(first => new Promise((resolve, reject) => {
        new p5(p => {
          let book;
          p.setup = () => {
            try {
              book = p.createBook(2, 3, 4, { compactPages: first });
              book._showViewer = () => {};
              if (first) book.setDPI(300);
              book.setBleed(0.1);
              if (!first) book.setDPI(300);
              book.setSpineThickness(0.2, 'in');
              book.spine.background('blue');
            } catch(e) { reject(e); }
          };
          p.draw = () => {
            try {
              p.background(book.page === 3 ? 'red' : 'green');
              p.noStroke();
              p.fill('yellow');
              p.rect(-10, 0, 20, 20);
              p.translate(50, 50);
              book.addPage();
              if (book.page !== 4) return;
              p.noLoop();
              book._pageQueue.then(async () => {
                if (first) {
                  for (let i=0; i<100 && book._rawCanvases.some(c=>c instanceof HTMLCanvasElement); i++)
                    await new Promise(done=>setTimeout(done,10));
                }
                const [front, back] = book._rawCanvases;
                const pixel = (c,x,y) => [...book._copyPageImage(c).getContext('2d').getImageData(x,y,1,1).data];
                const size = c => [c.width,c.height];
                const cover = book._buildCoverPDF();
                const sheet = cover.internal.pageSize;
                const data = Object.values(cover.internal.collections.addImage_images)[0].data;
                const image = new Image();
                image.src = "data:image/jpeg;base64," + btoa(data);
                await image.decode();
                const items = book._buildViewItems(true);
                resolve({compact:book._rawCanvases.every(c=>c instanceof HTMLImageElement),
                  thumbnails:items.filter(i=>i.thumbnail).length,
                  seam:[pixel(image,625,400),pixel(image,660,400),pixel(image,695,400)],
                  spineTop:pixel(image,660,4), spreadPages:book._buildSpreadPDF().getNumberOfPages(),
                  version:p5.VERSION, dims:[p.width,p.height], raw:size(front),
                  trim:size(book._makeTrimCanvas(front)), spread:size(book._makeSpreadCanvas(front,back)),
                  cover:[sheet.getWidth(),sheet.getHeight()], pixels:book._rawCanvases.map(c=>pixel(c,24,34)),
                  far:pixel(front,659,959), buffer:!!book._bleedGfx});
              }).catch(reject);
            } catch(e) {reject(e);}
          };
        });
      }),first);
      console.log(result.version, first, result.seam);
      assert.equal(result.compact, first);
      assert.equal(result.thumbnails, first ? 4 : 0);
      assert.equal(result.spreadPages,3);
      assert.ok(result.seam[0][0]>230 && result.seam[1][2]>230 && result.seam[2][1]>100);
      assert.ok(result.spineTop[2]>230 && result.spineTop[0]<20);
      assert.deepEqual(result.raw,[660,960]);
      assert.deepEqual(result.trim,[600,900]);
      assert.deepEqual(result.spread,[1260,960]);
      assert.deepEqual(result.dims,[500,750]);
      assert.ok(result.cover.every((v,i)=>Math.abs(v-[4.4,3.2][i])<0.0001));
      assert.ok(result.pixels.every(px=>px.join() === '255,255,0,255'));
      assert.equal(result.far[3],255);
      assert.equal(result.buffer,false);
      await page.close();
    }
  }
} finally { await browser.close(); }
