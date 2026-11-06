'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const sharp=require('sharp');
const {ROOT}=require('./build-skill-vfx-catalog.cjs');
const Renderer=require('../js/skill-vfx-renderer.js');
async function render(){
    const catalog=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/battles/skill-preview/catalog.json')));
    const sources={};for(const family of catalog.families)sources[family]=await loadImage(path.join(ROOT,'assets/battles/skill-preview/sources/'+family+'.webp'));
    const output=path.join(ROOT,'assets/battles/skill-preview/animations');fs.mkdirSync(output,{recursive:true});
    const cell=createCanvas(512,512),ctx=cell.getContext('2d'),atlas=createCanvas(2048,2048),actx=atlas.getContext('2d');
    const report={generatedAt:new Date().toISOString(),count:0,frameSize:512,frames:16,alphaViolations:[],duplicateAtlases:[],entries:[]},hashes=new Map();
    const categories=process.argv.find(x=>x.startsWith('--categories='))?.split('=')[1].split(',');
    const shapes=process.argv.find(x=>x.startsWith('--shapes='))?.split('=')[1].split(',');
    const classId=process.argv.find(x=>x.startsWith('--class='))?.split('=')[1];
    const keys=process.argv.find(x=>x.startsWith('--keys='))?.slice(7).split(',');
    const shard=process.argv.find(x=>x.startsWith('--shard='))?.split('=')[1].split('/').map(Number);
    const candidates=catalog.effects.filter((e,i)=>(!keys||keys.includes(e.key))&&(!shard||i%shard[1]===shard[0])&&(!categories||categories.includes(e.category)||(process.argv.includes('--class-normal')&&e.category==='normal'&&e.classId))&&(!shapes||shapes.includes(e.shape))&&(!classId||classId===e.classId));
    const limit=Number(process.argv.find(x=>x.startsWith('--limit='))?.split('=')[1])||candidates.length;
    for(const effect of candidates.slice(0,limit)){
        actx.clearRect(0,0,2048,2048);let edgeAlpha=0,visiblePixels=0;
        for(let i=0;i<16;i++){
            Renderer.draw(ctx,effect,(i+.5)/16,sources);
            const pixels=ctx.getImageData(0,0,512,512).data;
            for(let p=3;p<pixels.length;p+=4)if(pixels[p]>8)visiblePixels++;
            for(let j=0;j<512;j++)for(const p of [j*4+3,((511*512)+j)*4+3,(j*512)*4+3,(j*512+511)*4+3])edgeAlpha=Math.max(edgeAlpha,pixels[p]);
            actx.drawImage(cell,(i%4)*512,Math.floor(i/4)*512);
        }
        if(edgeAlpha>8||!visiblePixels)report.alphaViolations.push({key:effect.key,edgeAlpha,visiblePixels});
        const file=path.join(ROOT,effect.atlas),bytes=await sharp(Buffer.from(actx.getImageData(0,0,2048,2048).data),{raw:{width:2048,height:2048,channels:4}}).webp({quality:86,alphaQuality:100,effort:2}).toBuffer();
        const hash=crypto.createHash('sha256').update(bytes).digest('hex');if(hashes.has(hash))report.duplicateAtlases.push([hashes.get(hash),effect.key]);hashes.set(hash,effect.key);
        fs.writeFileSync(file,bytes);report.entries.push({key:effect.key,atlas:effect.atlas,sha256:hash,bytes:bytes.length});report.count++;
        if(report.count%50===0)console.log('Rendered '+report.count+'/'+Math.min(limit,catalog.effects.length));
    }
    const qa=path.join(ROOT,'tmp/skill-vfx-qa'),reportName=process.argv.find(x=>x.startsWith('--report='))?.split('=')[1]||'raster-report.json';fs.mkdirSync(qa,{recursive:true});fs.writeFileSync(path.join(qa,path.basename(reportName)),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify({count:report.count,alphaViolations:report.alphaViolations.length,duplicateAtlases:report.duplicateAtlases.length}));
    if(report.alphaViolations.length||report.duplicateAtlases.length)process.exitCode=1;
}
render().catch(error=>{console.error(error);process.exitCode=1;});
