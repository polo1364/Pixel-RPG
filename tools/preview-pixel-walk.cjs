'use strict';
// Capture the real sprite renderer side by side with the previous delivered walk sheets.
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {catalog}=require('../js/pixel-character-art.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/walk-qa');
(async()=>{
    fs.mkdirSync(out,{recursive:true});
    const old=Object.values(catalog).map(art=>{
        const directory=path.join(root,'assets/pixel-characters');
        const file=fs.readdirSync(directory).filter(name=>name.startsWith(`${art.id}-walk.png.bak.`)).sort()[0];
        if(!file)throw new Error(`Missing before image ${art.id}`);
        return {...art,before:`../../assets/pixel-characters/${file}`};
    });
    fs.writeFileSync(path.join(out,'preview.html'),`<!doctype html><meta charset="utf-8"><base href="/"><title>行走修正比較</title>
<style>body{margin:0;padding:16px;background:#152a23;color:#f3dfaa;font:16px sans-serif}h1{font-size:22px;margin:0 0 10px}p{margin:8px 0}main{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}article{background:#203b2c;padding:8px;text-align:center}h2{font-size:16px;margin:0 0 4px}canvas{display:block;width:100%;image-rendering:pixelated}@media(max-width:650px){main{grid-template-columns:1fr}}</style>
<h1>九職業行走比較</h1><p>每格上排：修正前；下排：目前版本。方向依序為前、左、右、後。</p><main></main>
<script src="../../js/pixel-character-art.js"></script><script>
(async()=>{const arts=${JSON.stringify(old)};const cards=[];
for(const art of arts){const box=document.createElement('article');const title=document.createElement('h2');title.textContent=art.name;const canvas=document.createElement('canvas');canvas.width=288;canvas.height=144;box.append(title,canvas);document.querySelector('main').append(box);
const before=new Image();before.src=art.before;await before.decode();await PixelCharacterArt.sprite(art.name).decode();cards.push({art,before,canvas});}
window.renderWalkPreview=(time)=>{for(const{art,before,canvas}of cards){const ctx=canvas.getContext('2d');ctx.clearRect(0,0,288,144);ctx.imageSmoothingEnabled=false;
PixelCharacterArt.directions.forEach((dir,row)=>{const column=[1,2,3,2][Math.floor(time*8)%4];ctx.drawImage(before,column*64,row*64,64,64,4+row*72,0,64,64);PixelCharacterArt.draw(ctx,art.name,36+row*72,136,dir,time,true);});}};
window.previewReady=true;function tick(time){if(!window.manualPreview)window.renderWalkPreview(time/1000);requestAnimationFrame(tick);}requestAnimationFrame(tick);})();</script>`);
    const browser=await chromium.launch({headless:true});
    try{
        const page=await browser.newPage({viewport:{width:960,height:670},deviceScaleFactor:1});
        await page.goto('http://127.0.0.1:8322/tmp/walk-qa/preview.html');await page.waitForFunction(()=>window.previewReady);
        await page.evaluate(()=>window.manualPreview=true);
        for(let n=0;n<20;n++){
            await page.evaluate(time=>window.renderWalkPreview(time),n/20);
            await page.screenshot({path:path.join(out,`frame-${String(n).padStart(2,'0')}.png`)});
        }
        console.log('Captured 20 walk comparison frames and interactive preview');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
