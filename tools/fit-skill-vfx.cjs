'use strict';
const fs=require('node:fs'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const {build,ROOT}=require('./build-skill-vfx-catalog.cjs'),Renderer=require('../js/skill-vfx-renderer.js');
(async()=>{
 const catalog=build(),sources={},canvas=createCanvas(512,512),ctx=canvas.getContext('2d'),fits={},entries=[];
 for(const f of catalog.families)sources[f]=await loadImage(path.join(ROOT,'assets/battles/skill-preview/sources/'+f+'.webp'));
 for(const effect of catalog.effects){
  delete effect.design.fitScale;let maximum=0,corner=0,attempt=0;
  do{
   maximum=0;corner=0;
   for(let frame=0;frame<16;frame++){
    Renderer.draw(ctx,effect,(frame+.5)/16,sources);
    for(const rect of [[0,0,512,1],[0,511,512,1],[0,0,1,512],[511,0,1,512]]){const data=ctx.getImageData(...rect).data;for(let p=3;p<data.length;p+=4)maximum=Math.max(maximum,data[p]);}
    for(const rect of [[0,0,16,16],[496,0,16,16],[0,496,16,16],[496,496,16,16]]){const data=ctx.getImageData(...rect).data;for(let p=3;p<data.length;p+=4)corner=Math.max(corner,data[p]);}
   }
   if(maximum>8||corner>0)effect.design.fitScale=Number(((effect.design.fitScale||1)*.85).toFixed(4));
  }while((maximum>8||corner>0)&&++attempt<6);
  if(maximum>8||corner>0)throw new Error('Cannot frame '+effect.key+' edge alpha '+maximum+' corner alpha '+corner);
  if(effect.design.fitScale)fits[effect.key]=effect.design.fitScale;
  entries.push({key:effect.key,edgeAlpha:maximum,cornerAlpha:corner,fitScale:effect.design.fitScale||1});
  if(entries.length%200===0)console.log('Checked framing '+entries.length+'/'+catalog.effects.length);
 }
 fs.writeFileSync(path.join(ROOT,'tools/skill-vfx-framing.json'),JSON.stringify(fits,null,2)+'\n');
 fs.writeFileSync(path.join(ROOT,'tmp/skill-vfx-qa/distinct-framing.json'),JSON.stringify({count:entries.length,frames:entries.length*16,adjusted:Object.keys(fits).length,maximumEdgeAlpha:Math.max(...entries.map(e=>e.edgeAlpha)),entries},null,2)+'\n');
 console.log('PASS framed '+entries.length+' animations; adjusted '+Object.keys(fits).length);
})().catch(error=>{console.error(error);process.exitCode=1;});
