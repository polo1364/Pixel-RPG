'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/no-crop-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];const check=(v,m)=>{assert.ok(v,m);checks.push(m);};
async function main(){const browser=await chromium.launch();try{
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8322');
 await page.evaluate(async()=>Promise.all([PixelWorldRenderer.atlas,PixelWorldRenderer.interiorProps,PixelWorldRenderer.lifeProps].map(i=>i.decode())));
 const counter=await page.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768;const ctx=canvas.getContext('2d'),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=(...a)=>{calls.push(a);draw(...a);};const ground=document.createElement('canvas');ground.width=1024;ground.height=768;
  const map={width:32,height:24,entry:{kind:'interior'},props:[{x:23,y:14,furniture:'counter',w:5,h:2}],portals:[],landmarks:[],stations:[]};
  PixelWorldRenderer.draw(ctx,map,ground,{x:500,y:700},{width:1024,height:768});
  const a=calls[1],image=a[0],sx=Math.round(a[1]),sy=Math.round(a[2]),sw=Math.round(a[3]),sh=Math.round(a[4]);
  const sample=document.createElement('canvas');sample.width=image.width;sample.height=image.height;const c=sample.getContext('2d');c.drawImage(image,0,0);
  const data=c.getImageData(sx,sy,sw,sh).data;let opaqueBorder=0;
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if((x===0||y===0||x===sw-1||y===sh-1)&&data[(y*sw+x)*4+3]>0)opaqueBorder++;
  const preview=document.createElement('canvas');preview.width=Math.ceil(a[7])+16;preview.height=Math.ceil(a[8])+16;
  preview.getContext('2d').drawImage(image,a[1],a[2],a[3],a[4],8,8,a[7],a[8]);
  return {opaqueBorder,source:[sx,sy,sw,sh],png:canvas.toDataURL('image/png').split(',')[1],preview:preview.toDataURL('image/png').split(',')[1]};
 });fs.writeFileSync(path.join(out,'counter-render.png'),Buffer.from(counter.png,'base64'));fs.writeFileSync(path.join(out,'counter-complete.png'),Buffer.from(counter.preview,'base64'));
 check(counter.opaqueBorder===0,'counter draw includes transparent margins instead of cutting through the cabinet/jug');
 const edgeObject=await page.evaluate(()=>{
  const D=PixelWorldData,catalog=D.createCatalog(PixelWorldBridge.sources()),props=catalog.entries.flatMap(e=>D.makeMap(e,catalog).props).filter(p=>p.sprite!==undefined&&!p.buildingArt);
  const prop=props.reduce((a,b)=>a.size>b.size?a:b),themed=PixelWorldArt.dressed({width:30,height:30,props:[],portals:[],stations:[],landmarks:[]},prop),frame=PixelPropFrames.outdoor.frames[themed.sprite],ratio=prop.size*32/Math.max(frame.originalCell,frame.bodyWidth+frame.padding*2);
  const view={width:400,height:200},y=(view.height+171)/32-.85,foot=(y+.85)*32,top=foot-frame.pivotY*ratio;
  const canvas=document.createElement('canvas');canvas.width=400;canvas.height=200;const ctx=canvas.getContext('2d');let calls=0;
  ctx.drawImage=(...a)=>{if(a.length===9&&Math.abs(a[1]/a[3]-frame.x/frame.width)<1e-6&&Math.abs(a[2]/a[4]-frame.y/frame.height)<1e-6)calls++;};
  PixelWorldRenderer.draw(ctx,{width:30,height:30,props:[{...prop,x:6,y}],portals:[],stations:[],landmarks:[]},canvas,{x:200,y:100},view);
  return {size:prop.size,top,foot,calls};
 });
 check(edgeObject.top<200&&edgeObject.calls>0,'large scenery remains drawn when its roof is visible and its feet are beyond the old 170px culling margin '+JSON.stringify(edgeObject));
 const manifest=require('../assets/pixel-world/frames/manifest.json');
 const reports=await page.evaluate(async manifest=>{
  const reports=[];
  for(const [family,data]of Object.entries(manifest.families)){
   const image=new Image();image.src=data.file;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
   const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
   const original=new Image();original.src=data.source;await original.decode();const source=document.createElement('canvas');source.width=original.naturalWidth;source.height=original.naturalHeight;const s=source.getContext('2d');s.drawImage(original,0,0);
   const histogram=rgba=>{const colors=new Map();for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]){const value=((rgba[i]<<24)|(rgba[i+1]<<16)|(rgba[i+2]<<8)|rgba[i+3])>>>0;colors.set(value,(colors.get(value)||0)+1);}return JSON.stringify([...colors].sort((a,b)=>a[0]-b[0]));};
   const sourcePixels=s.getImageData(0,0,source.width,source.height).data,pixelsMatch=histogram(pixels)===histogram(sourcePixels);let sourceEdge=0;
   for(let y=0;y<source.height;y++)for(let x=0;x<source.width;x++)if((x===0||y===0||x===source.width-1||y===source.height-1)&&sourcePixels[(y*source.width+x)*4+3]>=128)sourceEdge++;
   const frames=data.frames.map(f=>{let count=0,border=0;for(let y=f.y;y<f.y+f.height;y++)for(let x=f.x;x<f.x+f.width;x++)if(pixels[(y*canvas.width+x)*4+3]>0){count++;if(x===f.x||y===f.y||x===f.x+f.width-1||y===f.y+f.height-1)border++;}return {index:f.index,count,border,expected:f.pixelCount};});
   reports.push({family,frames,total:frames.reduce((n,f)=>n+f.count,0),expected:data.sourcePixels,pixelsMatch,sourceEdge});
  }
  return reports;
 },manifest);
 for(const report of reports){check(report.total===report.expected,report.family+' retains every nontransparent source pixel');check(report.pixelsMatch,report.family+' all RGBA pixel colors and alpha values preserved exactly');check(report.sourceEdge===0,report.family+' opaque bodies are not already cut at original PNG outer edge');for(const f of report.frames){check(f.count===f.expected,report.family+'/'+f.index+' pixel ownership preserved');check(f.border===0,report.family+'/'+f.index+' complete frame has transparent edge');}}
 const npcFiles=fs.readdirSync(path.resolve(__dirname,'../assets/pixel-npcs')).filter(f=>f.endsWith('.png'));
 const npcReports=await page.evaluate(async files=>{
  const results=[];
  for(const file of files){
   const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;const ctx=canvas.getContext('2d'),draw=ctx.drawImage.bind(ctx);let call=null;
   ctx.drawImage=(...a)=>{if(a[0].src?.endsWith('/pixel-npcs/'+file))call={args:a.slice(1),width:a[0].naturalWidth,height:a[0].naturalHeight};draw(...a);};
   const ground=document.createElement('canvas');ground.width=640;ground.height=480;
   const map={width:20,height:15,props:[],portals:[],landmarks:[],stations:[]},options={npcs:[{id:file,art:'assets/pixel-npcs/'+file,x:10,y:10}],className:'護法真君'};
   for(let i=0;i<100&&!call;i++){PixelWorldRenderer.draw(ctx,map,ground,{x:150,y:150},{width:640,height:480},options);if(!call)await new Promise(requestAnimationFrame);}
   results.push({file,...call});
  }return results;
 },npcFiles);
 fs.writeFileSync(path.join(out,'npc-crop-report.json'),JSON.stringify(npcReports,null,2));
 // NPC bodies are now drawn from a cached 48px-normalised figure (docs/ACTOR_SIZE_ACCEPTANCE.md, test-pixel-actor-size); a direct source draw, when it happens, must still start at the sheet origin.
 for(const n of npcReports)check(!n.args||(n.args[0]===0&&n.args[1]===0&&n.args[2]===n.width&&n.args[3]===n.height),n.file+' whole NPC source drawn with body scale preserved');
 const extraReports=await page.evaluate(async()=>{
  const specs=[{file:'assets/pixel-world/life/props.png',cols:4,rows:4},
   ...PixelWorldLife.species.map(n=>({file:n.art,cols:1,rows:1})),...PixelTreasureSystem.STYLES.map(s=>({file:`assets/pixel-world/treasure-chest-${s.key}.webp`,cols:2,rows:1}))],results=[];
  for(const spec of specs){const image=new Image();image.src=spec.file;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
   const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data,w=canvas.width/spec.cols,h=canvas.height/spec.rows;
   for(let row=0;row<spec.rows;row++)for(let col=0;col<spec.cols;col++){let border=0,count=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[((row*h+y)*canvas.width+col*w+x)*4+3]>=128){count++;if(x===0||y===0||x===w-1||y===h-1)border++;}
    results.push({file:spec.file,index:row*spec.cols+col,border,count});}
  }return results;
 });
 for(const r of extraReports){check(r.count>0,r.file+'/'+r.index+' visible silhouette present');check(r.border===0,r.file+'/'+r.index+' opaque silhouette clear of crop boundary');}
 const actorReports=await page.evaluate(async()=>{
  // On the map the player is drawn through PixelActorStyle (an outlined copy cut from the same pose bounds);
  // measure the direct sheet crop so drawImage exposes the source rectangle.
  const style=window.PixelActorStyle;window.PixelActorStyle=null;
  const results=[];
  for(const art of Object.values(PixelCharacterArt.catalog)){
   const image=PixelCharacterArt.sprite(art.name);await image.decode();const source=document.createElement('canvas');source.width=image.naturalWidth;source.height=image.naturalHeight;const c=source.getContext('2d');c.drawImage(image,0,0);const data=c.getImageData(0,0,source.width,source.height).data;
   for(let row=0;row<4;row++)for(let column=0;column<art.columns;column++){
    const canvas=document.createElement('canvas');canvas.width=160;canvas.height=120;const ctx=canvas.getContext('2d');let args;ctx.drawImage=(...a)=>{args=a.slice(1);};
    PixelCharacterArt.draw(ctx,art.name,80,90,PixelCharacterArt.directions[row],column?(column-1)*.1+.001:0,column>0);
    const [sx,sy,sw,sh]=args;let outside=0,sourceEdge=0;
    for(let y=row*64;y<(row+1)*64;y++)for(let x=column*64;x<(column+1)*64;x++)if(data[(y*source.width+x)*4+3]>0){
     if(x<sx||x>=sx+sw||y<sy||y>=sy+sh)outside++;
     if(data[(y*source.width+x)*4+3]>=128&&(x===column*64||x===(column+1)*64-1||y===row*64||y===(row+1)*64-1))sourceEdge++;
    }
    results.push({id:art.id,row,column,outside,sourceEdge});
   }
  }window.PixelActorStyle=style;return results;
 });
 fs.writeFileSync(path.join(out,'actor-crop-report.json'),JSON.stringify(actorReports,null,2));
 for(const r of actorReports){check(r.outside===0,r.id+'/'+r.row+'/'+r.column+' full pose including faint edges is drawn');check(r.sourceEdge===0,r.id+'/'+r.row+'/'+r.column+' opaque silhouette clear of source cell boundary');}
 for(const [family,a]of Object.entries(manifest.families)){const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');check(hash(fs.readFileSync(path.resolve(__dirname,'..',a.source)))===a.sourceHash,family+' original source unchanged');}
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'asset-results.json'),JSON.stringify({checks:checks.length,frames:48,actors:actorReports.length,npcs:npcReports.length+16,chests:8,reports,extraReports,errors},null,2));console.log('PASS asset crops '+checks.length+' checks');
}finally{await browser.close();}}
main().catch(error=>{fs.writeFileSync(path.join(out,'asset-failure.json'),JSON.stringify({error:String(error),checks,errors},null,2));console.error(error);process.exitCode=1;});
