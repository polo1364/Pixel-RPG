'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {build}=require('../tools/build-skill-vfx-catalog.cjs'),{signature,dominantSignature}=require('../tools/skill-vfx-designs.cjs');
const catalog=build(),checks=[];const check=(v,label)=>{assert.ok(v,label);checks.push(label);};
check(catalog.effects.length===1109,'all 1109 effects have individual designs');
check(new Set(catalog.effects.map(e=>signature(e.design))).size===1109,'no reused structural recipe: seed, colour and float parameters excluded');
check(new Set(catalog.definitions.map(d=>dominantSignature(catalog.effects.find(e=>e.definitionKey===d.key).design))).size===725,'all 725 definitions differ in dominant silhouettes, formations or movement groups; accents excluded');
for(const e of catalog.effects){check(e.design.definitionId===e.definitionKey,'design maps to actual skill '+e.key);check(e.design.title&&!e.design.title.includes('undefined'),'named silhouettes '+e.key);}
for(const d of catalog.definitions.filter(d=>['active','passive'].includes(d.category))){const variants=catalog.effects.filter(e=>e.definitionKey===d.key);check(new Set(variants.map(e=>e.design.classPattern)).size===9,'nine structurally different casting formations '+d.key);}
function popcount(v){v-=(v>>>1)&0x55555555;v=(v&0x33333333)+((v>>>2)&0x33333333);return (((v+(v>>>4))&0x0f0f0f0f)*0x01010101)>>>24;}
(async()=>{
 const live=process.argv.includes('--live'),sources={},Renderer=require('../js/skill-vfx-renderer.js'),{createCanvas,loadImage}=require('@napi-rs/canvas');
 const canvas=live?createCanvas(512,512):null,ctx=canvas?.getContext('2d');
 if(live)for(const family of catalog.families)sources[family]=await loadImage('assets/battles/skill-preview/sources/'+family+'.webp');
 const limit=process.argv.includes('--pilot')?catalog.effects.filter(e=>e.category==='active'&&e.classId==='sword'):catalog.effects,descriptors=[];
 for(const e of limit){const bits=new Uint32Array(216);let bit=0;for(const frame of [3,8,12]){if(live)Renderer.draw(ctx,e,(frame+.5)/16,sources);const input=live?sharp(Buffer.from(ctx.getImageData(0,0,512,512).data),{raw:{width:512,height:512,channels:4}}):sharp(e.atlas).extract({left:(frame%4)*512,top:Math.floor(frame/4)*512,width:512,height:512});const raw=await input.resize(48,48).ensureAlpha().raw().toBuffer();for(let p=3;p<raw.length;p+=4,bit++)if(raw[p]>75)bits[bit>>>5]|=1<<(bit&31);}descriptors.push({e,bits});if(descriptors.length%200===0)console.log('Compared silhouettes '+descriptors.length+'/'+limit.length);}
 const neighbours=[];
 for(let i=0;i<descriptors.length;i++)for(let j=i+1;j<descriptors.length;j++){
  const a=descriptors[i],b=descriptors[j];let intersection=0,union=0;for(let w=0;w<a.bits.length;w++){intersection+=popcount(a.bits[w]&b.bits[w]);union+=popcount(a.bits[w]|b.bits[w]);}
  const score=union?intersection/union:1;if(score>.55)neighbours.push({a:a.e.key,b:b.e.key,score:Number(score.toFixed(4))});
 }
 neighbours.sort((a,b)=>b.score-a.score);const flagged=neighbours.filter(p=>p.score>=.84);
 const report={version:2,checks:checks.length+(flagged.length===0?1:0),structuralRecipes:1109,comparedEffects:limit.length,pairs:limit.length*(limit.length-1)/2,method:'Three-frame 48px alpha silhouettes, colour excluded; occupancy alpha >75; Jaccard intersection/union',reviewThreshold:.84,flagged,nearest:neighbours.slice(0,40)};
 const out=path.resolve(__dirname,'../tmp/skill-vfx-qa');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,live?'distinct-live.json':process.argv.includes('--pilot')?'distinct-pilot.json':'distinctness.json'),JSON.stringify(report,null,2)+'\n');
 check(flagged.length===0,'no near-identical motion silhouettes above 0.84');console.log('PASS distinct skill art '+checks.length+' checks; '+report.pairs+' pairs; peak overlap '+(neighbours[0]?.score||0));
})().catch(e=>{console.error(e);process.exitCode=1;});
