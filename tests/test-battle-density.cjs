'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {draw}=require('../js/skill-vfx-distinct-renderer.js');
const catalog=require('../assets/battles/skill-preview/catalog.json');

(async()=>{
    const dir='assets/battles/atb/2x/';
    const files=fs.readdirSync(dir).filter(name=>name.endsWith('.webp'));
    assert.equal(files.length,131);
    const poses=new Set();
    for(const file of files){
        const original=file.endsWith('-battle.webp')?'assets/equipment/wardrobe/'+file:
            'assets/battles/atb/'+file.replace('.webp','.png');
        const base=await sharp(original).metadata(),hd=await sharp(dir+file).metadata();
        assert(hd.hasAlpha&&hd.width===base.width*2&&hd.height===base.height*2,file);
        if(!file.startsWith('motion-'))continue;
        const alpha=await sharp(dir+file).extractChannel('alpha').raw().toBuffer();
        for(let y=0;y<hd.height;y+=512)for(let x=0;x<hd.width;x+=512){
            const hash=require('node:crypto').createHash('sha256');
            let bottom=-1;
            for(let i=0;i<512;i++){
                const start=(y+i)*hd.width+x,line=alpha.subarray(start,start+512);
                hash.update(line);
                if(line.some(a=>a>0))bottom=i;
            }
            assert.equal(bottom,455,file+' foot '+x+','+y);
            const key=hash.digest('hex');
            assert(!poses.has(key),file+' duplicate '+x+','+y);
            poses.add(key);
        }
    }
    console.log('PASS',files.length,'2x sheets',poses.size,'grounded poses');
    const sources={};
    for(const family of catalog.families)
        sources[family]=await loadImage('assets/battles/skill-preview/sources/'+family+'.webp');
    const ctx=createCanvas(1024,1024).getContext('2d');
    for(const effect of catalog.effects){
        draw(ctx,effect,7.5/16,sources);
        const pixels=ctx.getImageData(0,0,1024,1024).data;
        let visible=false;
        for(let i=3;i<pixels.length;i+=4)if(pixels[i]>8){visible=true;break;}
        assert(visible,effect.key);
    }
    console.log('PASS',catalog.effects.length,'1024px effect samples');
})().catch(error=>{console.error(error);process.exitCode=1});
