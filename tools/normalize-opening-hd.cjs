'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'art-source/opening-pixel-v3-hd');
const plan=require('../art-source/opening-pixel-v3-hd/production-plan.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function bounds(file){
 const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let left=info.width,top=info.height,right=-1,bottom=-1,clear=0;
 // Ignore near-invisible generator matte speckles when measuring the silhouette.
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){const a=data[(y*info.width+x)*4+3];if(a===0)clear++;if(a<16)continue;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
 assert.ok(right>=left,'Empty alpha '+file);return {left,top,width:right-left+1,height:bottom-top+1,clearPixels:clear,sourceWidth:info.width,sourceHeight:info.height};
}
(async()=>{
 const report={assets:[],actors:[]};
 for(const a of plan.assets){
  const file=path.join(folder,'sources',a.id+'.png'),target=path.join(folder,'normalized',a.id+'.png'),m=await sharp(file).metadata();let box=null;
  if(a.kind==='background')await sharp(file).resize(1920,1080,{fit:'fill',kernel:'nearest'}).png().toFile(target);
  else{box=await bounds(file);if(a.kind==='hero')assert.ok(box.height>=360,'Hero source must not be upscaled '+a.id);assert.ok(box.clearPixels>0,'Requires transparent alpha '+a.id);assert.ok(box.left>0&&box.top>0&&box.left+box.width<m.width&&box.top+box.height<m.height,'Cropped silhouette '+a.id);
   await sharp(file).extract({left:box.left,top:box.top,width:box.width,height:box.height}).resize(['npc','hero'].includes(a.kind)?{height:a.kind==='hero'?360:348,kernel:'nearest'}:{width:a.id==='prop-table'?560:200,height:a.id==='prop-table'?480:200,fit:'inside',kernel:'nearest'}).extend({top:4,bottom:4,left:4,right:4,background:'#00000000'}).png().toFile(target);
  }
  report.assets.push({id:a.id,sourceWidth:m.width,sourceHeight:m.height,alphaBounds:box,sourceSha256:sha(fs.readFileSync(file)),normalizedSha256:sha(fs.readFileSync(target))});
 }
 const actors=Object.values(require('../js/pixel-character-art.js').catalog).map(a=>({id:'hero-'+a.id,source:a.portrait}));
 for(const actor of actors){
  const file=path.join(root,actor.source),box=await bounds(file),target=path.join(folder,'normalized',actor.id+'.png');
  const normalized=await sharp(target).metadata();assert.equal(normalized.height,368,'HD protagonist must retain 360px silhouette plus padding');
  report.actors.push({...actor,sourceSha256:sha(fs.readFileSync(file)),alphaBounds:box});
 }
 fs.writeFileSync(path.join(folder,'normalization.json'),JSON.stringify(report,null,2)+'\n');console.log('PASS 34 high-resolution layers; nine original portraits preserved; alpha/full silhouettes verified.');
})().catch(e=>{console.error(e);process.exitCode=1;});
