'use strict';
// Import generated art, crop transparent padding and pack fixed gameplay cells.
// This does not draw, recolor or synthesize character artwork.
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {catalog} = require('../js/pixel-character-art.js');
const output = path.resolve(__dirname, '../assets/pixel-characters');
(async () => {
    const browser = await chromium.launch({headless:true});
    try {
        const page = await browser.newPage();
        await page.goto('http://127.0.0.1:8322', {waitUntil:'load'});
        const report = [];
        for (const art of Object.values(catalog)) {
            const source = `${art.id}${art.id === 'cloud' ? '-v2' : ''}.png`;
            const walkSource = fs.existsSync(path.join(output, 'source/walk-v2', `${art.id}.png`)) ? `walk-v2/${art.id}.png` : null;
            const packed = await page.evaluate(async ({source, walkSource}) => {
                let img = new Image(); img.src = `assets/pixel-characters/source/${source}`; await img.decode();
                const input = document.createElement('canvas'); input.width=img.width; input.height=img.height;
                const ictx=input.getContext('2d'); ictx.drawImage(img,0,0);
                let data=ictx.getImageData(0,0,img.width,img.height).data;
                const opaque=(x,y)=>data[(y*img.width+x)*4+3]>=128;
                let bands=[];let start=-1;
                for(let y=0;y<img.height;y++) {
                    let count=0;for(let x=0;x<img.width;x++)if(opaque(x,y))count++;
                    if(count>10 && start<0)start=y;
                    if((count<=10 || y===img.height-1) && start>=0) {
                        if(y-start>10)bands.push([start,y]);start=-1;
                    }
                }
                if(bands.length!==5)throw new Error(`${source}: expected portrait and four rows, got ${JSON.stringify(bands)}`);
                function bounds(x0,x1,y0,y1) {
                    let left=x1,right=x0,top=y1,bottom=y0;
                    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(opaque(x,y)) {
                        left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
                    }
                    if(right<=left || bottom<=top)throw new Error('Empty art cell');
                    return {x:left,y:top,w:right-left+1,h:bottom-top+1};
                }
                const portrait=document.createElement('canvas');portrait.width=160;portrait.height=192;
                const pctx=portrait.getContext('2d');pctx.imageSmoothingEnabled=false;
                const p=bounds(0,img.width,...bands[0]),ps=Math.min(144/p.w,176/p.h);
                pctx.drawImage(img,p.x,p.y,p.w,p.h,Math.round((160-p.w*ps)/2),Math.round(184-p.h*ps),Math.round(p.w*ps),Math.round(p.h*ps));
                if (walkSource) {
                    img = new Image(); img.src = `assets/pixel-characters/source/${walkSource}`; await img.decode();
                    input.width=img.width; input.height=img.height; ictx.drawImage(img,0,0);
                    data=ictx.getImageData(0,0,img.width,img.height).data;
                    bands=[null,...Array.from({length:4},(_,row)=>[Math.round(row*img.height/4),Math.round((row+1)*img.height/4)])];
                }
                const cells=[];
                const cellWidth=img.width/4;
                for(let row=0;row<4;row++)for(let col=0;col<4;col++)cells.push({...bounds(Math.round(col*cellWidth),Math.round((col+1)*cellWidth),...bands[row+1]),row,col});
                for(const c of cells) {
                    let sumX=0,count=0;
                    for(let yy=c.y;yy<c.y+Math.round(c.h*.35);yy++)for(let xx=c.x;xx<c.x+c.w;xx++)if(opaque(xx,yy)){sumX+=xx;count++;}
                    c.anchorX=walkSource ? sumX/count : c.col*cellWidth+cellWidth/2;
                }
                const scale=Math.min(52/Math.max(...cells.map(c=>c.h)),28/Math.max(...cells.flatMap(c=>[c.anchorX-c.x,c.x+c.w-c.anchorX])));
                const sheet=document.createElement('canvas');sheet.width=256;sheet.height=256;
                const ctx=sheet.getContext('2d');ctx.imageSmoothingEnabled=false;
                for(const c of cells) {
                    const w=Math.round(c.w*scale),h=Math.round(c.h*scale);
                    // Use the head as horizontal anchor instead of the generation cell's centre.
                    // Weapons, hair and capes must not push the body sideways between steps.
                    const anchor=c.anchorX;
                    const x=c.col*64+32+Math.round((c.x-anchor)*scale),y=c.row*64+56-h;
                    if(x<c.col*64 || x+w>(c.col+1)*64 || y<c.row*64)throw new Error(`${source}: clipped frame ${c.row}/${c.col}`);
                    ctx.drawImage(img,c.x,c.y,c.w,c.h,x,y,w,h);
                }
                return {portrait:portrait.toDataURL(),sheet:sheet.toDataURL(),bands,cells,scale};
            },{source,walkSource});
            fs.writeFileSync(path.join(output,`${art.id}-portrait.png`),Buffer.from(packed.portrait.split(',')[1],'base64'));
            if (art.columns === 4) fs.writeFileSync(path.join(output,`${art.id}-walk.png`),Buffer.from(packed.sheet.split(',')[1],'base64'));
            report.push(art.columns === 5
                ? {id:art.id,source,walkPacking:'walk-cycle-packing.json',columns:5,frameSize:64,foot:[32,56]}
                : {id:art.id,source,walkSource,bands:packed.bands,cells:packed.cells,scale:packed.scale,frameSize:64,foot:[32,56]});
        }
        fs.writeFileSync(path.join(output,'packing.json'),JSON.stringify(report,null,2));
        await require('./pack-pixel-walk-cycles.cjs').pack(true);
        console.log(`Packed ${report.length} portraits and ${Object.values(catalog).reduce((n,art)=>n+art.columns*4,0)} animation cells`);
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
