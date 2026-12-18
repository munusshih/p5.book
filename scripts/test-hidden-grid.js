// Use an unmodified headed Chromium window. Playwright's default focus
// emulation can keep a background page reporting itself as visible.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import assert from 'node:assert/strict';
const profile = await mkdtemp(join(tmpdir(), 'book-tab-'));
const chrome = spawn(chromium.executablePath(), ['--remote-debugging-port=0', '--no-first-run',
  '--no-default-browser-check', '--user-data-dir='+profile, 'about:blank'], {stdio:'ignore'});
try {
  let endpoint;
  for (let i=0; i<100 && !endpoint; i++) {
    await delay(100);
    endpoint = await readFile(join(profile,'DevToolsActivePort'),'utf8').catch(()=>null);
  }
  const [port,path] = endpoint.split('\n');
  const socket = new WebSocket('ws://127.0.0.1:'+port+path);
  await once(socket,'open');
  let id=0;
  const requests=new Map();
  socket.onmessage=({data})=>{
    const response=JSON.parse(data);
    requests.get(response.id)?.(response);
    requests.delete(response.id);
  };
  function send(method,params={},sessionId) {
    return new Promise((resolve,reject)=>{
      requests.set(++id, response=>response.error ? reject(Error(response.error.message)) : resolve(response.result));
      socket.send(JSON.stringify({id,method,params,sessionId}));
    });
  }
  const targetId=(await send('Target.getTargets')).targetInfos.find(t=>t.type==='page').targetId;
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
  const run=async expression=>{
    const {result,exceptionDetails}=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},sessionId);
    if(exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  };
  for (const file of [process.argv[2] || 'test/lib/p5.min.js','test/lib/jspdf.umd.min.js','p5.book.js'])
    await run((await readFile(file,'utf8'))+'\n;void 0');
  await run(`
    window.drawn = [];
    window.hiddenPages = [];
    window.committed = [];
    new p5(p => {
      p.setup = () => {
        window.book = p.createBook(5,8,800,{progressive:true});
        book.setDPI(300);
        const update = book._updateProgressUI.bind(book);
        book._updateProgressUI = () => {
          committed.push([book._pagesProcessed, document.hidden]);
          update();
        };
      };
      p.draw = () => {
        if (book.page >= 800) return;
        drawn.push(book.page);
        if (document.hidden) hiddenPages.push(book.page);
        p.background(book.page%255,50,175);
        p.fill(255); p.noStroke(); p.textSize(60);
        p.text('Page '+book.pageNumber,50,110);
        for(let i=0;i<12;i++) p.circle(250+145*Math.sin(i+book.page/30),200+i*42,60);
        book.addPage();
      };
    });
    void 0;
  `);
  const waitFor = async expression => {
    for (let i=0; i<600; i++) {
      if (await run(expression)) return;
      await delay(200);
    }
    throw Error('Timed out waiting for '+expression);
  };
  await waitFor('window.book?._pagesProcessed >= 5');
  const other=await send('Target.createTarget',{url:'about:blank',newWindow:false});
  const activate=targetId=>send('Target.activateTarget',{targetId});
  const start=Date.now();
  for (const goal of [100, 300, 800]) {
    await activate(other.targetId);
    await waitFor('document.hidden');
    const before=await run('book._pagesProcessed');
    // Leave the book untouched for the last interval. Polling a hidden
    // target could otherwise mask a dependency on external wakeups.
    if (goal === 800) await delay(15000);
    await waitFor('book._pagesProcessed >= '+goal);
    assert.equal(await run('document.hidden'),true);
    console.log('Hidden',before,'to',await run('book._pagesProcessed'),Date.now()-start,'ms');
    await activate(targetId);
    await waitFor('!document.hidden');
    if (goal<800) await waitFor('book._pagesProcessed >= '+(goal+8));
  }
  const result=await run(`({
    drawn, hidden: hiddenPages.length, encoded: committed.filter(c=>c[1]).length,
    pages: book._pdf.getNumberOfPages(), ready: document.querySelectorAll('.p5book-grid-item img').length,
    stopped: !book._stopBackgroundRendering && !book._p.isLooping(),
    enabled: !document.querySelector('#p5book-btn-download').disabled
  })`);
  assert.deepEqual(result.drawn,Array.from({length:800},(_,i)=>i));
  delete result.drawn;
  console.log(result);
  assert.ok(result.hidden>700 && result.encoded>700 && result.pages===800 && result.ready===800 && result.stopped && result.enabled);
  await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:profile});
  await run('document.querySelector("#p5book-btn-download").click()');
  const { readdir } = await import('node:fs/promises');
  const { execFileSync } = await import('node:child_process');
  let pdf;
  for (let i=0; i<1500 && !pdf; i++) {
    await delay(200);
    pdf=(await readdir(profile)).find(name=>name.endsWith('.pdf'));
  }
  assert.ok(pdf,'Missing PDF download');
  const file=join(profile,pdf);
  assert.match(execFileSync('pdfinfo',[file],{encoding:'utf8'}),/Pages:\s+800/);
  const rows=execFileSync('pdfimages',['-list',file],{encoding:'utf8'}).trim().split('\n').slice(2);
  assert.equal(new Set(rows.map(row => row.trim().split(/\s+/)[0])).size, 800);
  const text = execFileSync("pdftotext", ["-raw", file, "-"], { encoding: "utf8" });
  assert.equal(text.match(/Page\s+\d+/g)?.length, 800);
  assert.ok(rows.every(row=>/1500\s+2400/.test(row) && /300\s+300/.test(row)));
  console.log('Verified all 800 PDF pages at 300 PPI');
  socket.close();
} finally {
  chrome.kill();
  await once(chrome,'exit');
  await rm(profile,{recursive:true,force:true,maxRetries:3});
}
