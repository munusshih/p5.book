// Assemble reader spreads by embedding PDF pages as vector form objects.
// Usage: node scripts/compose-hybrid-spreads.js BOOK_DIRECTORY [bleed-mm]
import { PDFDocument } from 'pdf-lib';
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]);
const capture=JSON.parse(await readFile(resolve(dir,'capture.json'),'utf8'));
const bleed=capture.dimensions.bleedPoints ?? Number(process.argv[3] || 0)*72/25.4;
const rtl=!!capture.dimensions.rtl;
const input=await PDFDocument.load(await readFile(resolve(dir,'hybrid.pdf')));
const pages=input.getPages(), n=pages.length;
assert.equal(n%2,0); assert.equal(n,capture.captured.length);
const W=pages[0].getWidth(),H=pages[0].getHeight(),half=W-bleed;
const pairs=[[0]];
for(let i=1;i<n-1;i+=2)pairs.push(rtl?[i+1,i]:[i,i+1]);
pairs.push([n-1]);
const positions=new Map(pairs.flatMap(pair=>pair.map((index,slot)=>[index,pair.length===1?'solo':slot===0?'left':'right'])));
const boxes=pages.map((_,i)=>({left:positions.get(i)==='right'?bleed:0,bottom:0,right:positions.get(i)==='left'?half:W,top:H}));
const output=await PDFDocument.create();
const embedded=await output.embedPages(pages,boxes);
for(const pair of pairs){const page=output.addPage([pair.length===1?W:half*2,H]);page.drawPage(embedded[pair[0]],{x:0,y:0});if(pair.length===2)page.drawPage(embedded[pair[1]],{x:half,y:0});}
const file=resolve(dir,'reader-spreads.pdf');await writeFile(file,await output.save());
for(const [name,command,args]of[['reader-fonts.txt','pdffonts',[file]],['reader-images.txt','pdfimages',['-list',file]],['reader-text.txt','pdftotext',['-raw',file,'-']]])await writeFile(resolve(dir,name),execFileSync(command,args));
const verifier=await readFile('test/optional-vector/pdf-verification.js');
const server=createServer(async(req,res)=>{try{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1));
if(!name){res.setHeader('Content-Type','text/html');res.end('<!doctype html><script src="/verify.js"></script>');return;}
if(name==='verify.js'){res.setHeader('Content-Type','application/javascript');res.end(verifier);return;}
const path=resolve(dir,name);if(!path.startsWith(dir+'/'))throw new Error('Invalid path');res.end(await readFile(path));
}catch(e){res.statusCode=500;res.end(e.message);}});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch();
const checks=[];
try{
const page=await browser.newPage();await page.goto(origin);
await page.evaluate(async()=>{window.finalPDF=await openExportPDF(new Uint8Array(await(await fetch('/reader-spreads.pdf')).arrayBuffer()));});
for(let i=0;i<pairs.length;i++){
const check=await page.evaluate(async({pair,number,bleed,W})=>{
const layers=await Promise.all(pair.map(async index=>{const name=String(index+1).padStart(3,'0');const image=new Image();image.src=`/page-${name}.png`;await image.decode();const markup=await(await fetch(`/page-${name}.svg`)).text();return{image,markup};}));
const expected=document.createElement('canvas'),ctx=expected.getContext('2d');
expected.height=layers[0].image.height;
if(layers.length===1){expected.width=layers[0].image.width;ctx.drawImage(layers[0].image,0,0);}
else{const rawWidth=layers[0].image.width,trimWidth=Math.round(rawWidth*(W-bleed*2)/W),bleedPixels=(rawWidth-trimWidth)/2,crop=rawWidth-bleedPixels;
expected.width=trimWidth+rawWidth;ctx.drawImage(layers[0].image,0,0,crop,expected.height,0,0,crop,expected.height);ctx.drawImage(layers[1].image,bleedPixels,0,crop,expected.height,crop,0,crop,expected.height);}
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const layer of layers)svg.appendChild(new DOMParser().parseFromString(layer.markup,'image/svg+xml').documentElement);
return verifyExportedPDF(null,expected,svg,{document:finalPDF,pageNumber:number});
},{pair:pairs[i],number:i+1,bleed,W});
checks.push({page:i+1,sourcePages:pairs[i].map(index=>index+1),...check});if((i+1)%25===0)console.log(`Reader spread audit: ${i+1}/${pairs.length}`);
}
await page.evaluate(()=>finalPDF.destroy());
}finally{await browser.close();await new Promise(done=>server.close(done));}
const summary={sourcePages:n,outputPages:pairs.length,bleedPoints:bleed,rtl,appearancePassed:checks.filter(c=>c.appearancePassed??c.passed).length,exactTextPages:checks.filter(c=>c.textPassed).length,allChecksPassed:checks.filter(c=>c.passed).length,editableCharacters:checks.reduce((sum,c)=>sum+c.editableCharacters,0)};
await writeFile(resolve(dir,'reader-audit.json'),JSON.stringify({summary,checks},null,2));console.log(JSON.stringify(summary));
if(summary.allChecksPassed!==pairs.length)process.exitCode=1;
