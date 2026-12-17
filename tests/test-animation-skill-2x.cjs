'use strict';
const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');

(async()=>{
    const browser=await chromium.launch({channel:'chrome'});
    const dir='tmp/frame-audit';
    fs.mkdirSync(dir,{recursive:true});
    try {
        const results=await Promise.all([0,1,2,3].map(async shard=>{
            const p=await browser.newPage();
            await p.goto('http://127.0.0.1:8322/assets/battles/skill-preview/catalog.json');
            await p.addScriptTag({url:'/js/skill-vfx-distinct-renderer.js'});
            return p.evaluate(async shard=>{
                const {effects,families}=await (await fetch(location.href)).json(),sources={};
                await Promise.all(families.map(async name=>{
                    sources[name]=await createImageBitmap(await (await fetch('/assets/battles/skill-preview/sources/'+name+'.webp')).blob());
                }));
                const ctx=new OffscreenCanvas(1024,1024).getContext('2d',{willReadFrequently:true});
                const rows=[];
                for(let k=shard;k<effects.length;k+=4){
                    const effect=effects[k],frames=[];
                    for(let i=0;i<16;i++){
                        SkillVfxDistinctRenderer.draw(ctx,effect,(i+.5)/16,sources);
                        const pixels=ctx.getImageData(0,0,1024,1024).data;
                        let peak=0,edge=0,total=0;
                        for(let j=3;j<pixels.length;j+=4){
                            const a=pixels[j];
                            if(!a)continue;
                            total+=a;peak=Math.max(a,peak);
                            if(j<4096||j>=pixels.length-4096||j%4096===3||j%4096===4095)edge=Math.max(edge,a);
                        }
                        frames.push({total,peak,edge});
                    }
                    rows.push({key:effect.key,frames});
                }
                return rows;
            },shard);
        }));
        const rows=results.flat(),frames=rows.flatMap(r=>r.frames);
        fs.writeFileSync(dir+'/skills-2x.json',JSON.stringify(rows));
        console.log(rows.length,frames.length,'empty',frames.filter(f=>!f.total).length,'edge>8',frames.filter(f=>f.edge>8).length);
        assert.equal(rows.length,require('../assets/battles/skill-preview/catalog.json').effects.length);
        assert(frames.every(f=>f.total>0&&f.edge<=8));
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
