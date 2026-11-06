'use strict';
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {catalog}=require('../js/pixel-character-art.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/alternating-walk');
(async()=>{
    fs.mkdirSync(out,{recursive:true});
    const folder=process.argv.includes('--staged')?'tmp/alternating-walk':'assets/pixel-characters';
    fs.writeFileSync(path.join(out,'preview.html'),`<!doctype html><meta charset="utf-8"><base href="/"><title>左右腳交替驗收</title>
<style>body{margin:0;padding:20px;background:#14271f;color:#f5e6bd;font:16px sans-serif}h1{font-size:22px;margin:0 0 12px}select{font:inherit;padding:8px;background:#263e2d;color:inherit}main{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:16px}article{background:#203b2c;padding:10px;text-align:center}h2{font-size:16px;margin:4px}canvas{display:block;width:100%;image-rendering:pixelated}.labels{display:grid;grid-template-columns:repeat(3,1fr);font-size:14px}.labels span:first-child{color:#87d4ff}.labels span:last-child{color:#ffc576}@media(max-width:640px){main{grid-template-columns:1fr}}</style>
<h1>左腳跨步 → 收腳 → 右腳跨步 → 收腳</h1><select id="character"></select><main></main>
<script src="js/pixel-character-art.js"></script><script>
const arts=${JSON.stringify(Object.values(catalog))};const cards=[];let sprite=null;
for(const art of arts){const option=document.createElement('option');option.value=art.id;option.textContent=art.name;document.querySelector('select').append(option);}
for(const label of ['正面','左側','右側','背面']){const box=document.createElement('article');box.innerHTML='<h2>'+label+'</h2><canvas width="384" height="128"></canvas><div class="labels"><span>左腳跨步</span><span>實際循環</span><span>右腳跨步</span></div>';document.querySelector('main').append(box);cards.push(box.querySelector('canvas'));}
window.chooseCharacter=async(id)=>{const img=new Image();img.src='${folder}/'+id+'-walk.png';await img.decode();sprite=img;document.querySelector('select').value=id;};
document.querySelector('select').onchange=e=>window.chooseCharacter(e.target.value);
window.renderSteps=(time)=>{if(!sprite)return;cards.forEach((canvas,row)=>{const ctx=canvas.getContext('2d');ctx.clearRect(0,0,384,128);ctx.imageSmoothingEnabled=false;const current=PixelCharacterArt.frame(PixelCharacterArt.directions[row],time,true).column;[1,current,3].forEach((col,i)=>ctx.drawImage(sprite,col*64,row*64,64,64,i*128,0,128,128));});};
window.chooseCharacter(arts[0].id).then(()=>{window.ready=true;function tick(t){if(!window.manual)renderSteps(t/1000);requestAnimationFrame(tick);}requestAnimationFrame(tick);});</script>`);
    const browser=await chromium.launch({headless:true});
    try{
        const page=await browser.newPage({viewport:{width:920,height:580}});await page.goto('http://127.0.0.1:8322/tmp/alternating-walk/preview.html');await page.waitForFunction(()=>window.ready);
        await page.evaluate(()=>window.manual=true);
        for(const art of Object.values(catalog)){
            await page.evaluate(id=>chooseCharacter(id),art.id);await page.evaluate(()=>renderSteps(.05));
            await page.screenshot({path:path.join(out,`${art.id}-steps.png`)});
        }
        await page.evaluate(()=>chooseCharacter('guardian'));
        for(let n=0;n<8;n++){
            await page.evaluate(time=>renderSteps(time),n/20);
            await page.screenshot({path:path.join(out,`step-${String(n).padStart(2,'0')}.png`)});
        }
        console.log('Captured nine four-direction contact comparisons and eight animation frames');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
