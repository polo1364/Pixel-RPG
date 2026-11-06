'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),{fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/no-crop-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],records=[],errors=[];function check(v,m){assert.ok(v,m);checks.push(m);}
async function main(){const browser=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await fresh(page);
  const rooms=await page.evaluate(()=>{
   const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),types=new Set();
   return c.entries.filter(e=>e.kind==='interior'&&!types.has(e.roomType)&&types.add(e.roomType)).map(e=>({id:e.id,type:e.roomType}));
  });check(rooms.length===6,mode+' all six room layouts covered');
  await page.evaluate(()=>{
   const original=PixelWorldRenderer.draw;window.roomDraws=[];
   PixelWorldRenderer.draw=function(ctx,map,ground,position,view,...rest){
    const draw=ctx.drawImage;ctx.drawImage=function(...a){
     if(a.length===9&&a[0].width===1536&&a[0].height===1536){const f=PixelPropFrames.interior.frames.find(f=>f.x===a[1]&&f.y===a[2]);
      roomDraws.push({mapId:map.id,index:f?.index,args:a.slice(1),view,frame:f});
     }return draw.apply(this,a);
    };
    try{return window.roomOffset=original.call(this,ctx,map,ground,position,view,...rest);}finally{ctx.drawImage=draw;}
   };
  });
  for(const room of rooms){
   await page.evaluate(id=>{PixelLife.close();PixelWorld.leave();gameState.player.level=999;gameState.player.ap=100;gameState.pixelWorld={version:1,mapId:id,position:{x:23.5*32,y:16.5*32},facing:'up',spawnId:'village'};roomDraws=[];PixelWorld.enter();},room.id);
   await page.evaluate(async()=>Promise.all([PixelWorldRenderer.interiorProps,PixelWorldRenderer.lifeProps,PixelCharacterArt.sprite(gameState.player.class)].map(i=>i.decode())));await page.clock.runFor(64);
   check((await page.evaluate(()=>PixelWorld.getSnapshot())).mapId===room.id,mode+' enters '+room.type);
   const draws=await page.evaluate(()=>roomDraws.splice(0));check(draws.length>0,mode+' furniture really rendered in '+room.type);
   for(const d of draws){const [sx,sy,sw,sh,,,dw,dh]=d.args;check(d.frame&&sx===d.frame.x&&sy===d.frame.y&&sw===d.frame.width&&sh===d.frame.height&&Math.abs(dw/sw-dh/sh)<1e-10,mode+' full proportional source frame '+room.type+'/'+d.index);}
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&innerWidth===visualViewport.width),mode+' usable viewport '+room.type);
   await page.screenshot({path:path.join(out,mode+'-'+room.type+'.png'),scale:'css'});records.push({mode,room,draws});
   if(room.type==='herbs'){
    const seen=draws.find(d=>d.index===7);check(!!seen,mode+' complete herbalist counter rendered');
    // Room plans differ per building, so walk up to wherever this room's counter stands.
    await page.evaluate(([dx,dy,dw,dh])=>{const D=PixelWorldData,mapId=PixelWorld.getSnapshot().mapId,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),wx=dx+dw/2+roomOffset.x,wy=dy+dh+roomOffset.y;let position=null,best=Infinity;
     for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++){const px=(x+.5)*D.TILE,py=(y+.5)*D.TILE,far=Math.hypot(px-wx,py-wy);if(far<best&&D.canStand(m,px,py)){best=far;position={x:px,y:py};}}
     PixelLife.close();PixelWorld.leave();gameState.pixelWorld={version:1,mapId,position,facing:'up',spawnId:'village'};roomDraws=[];PixelWorld.enter();},seen.args.slice(4,8));
    await page.clock.runFor(64);
    const near=await page.evaluate(()=>roomDraws.splice(0).filter(d=>d.index===7)),fits=([,,,,dx,dy,dw,dh],view)=>dx>=0&&dy>=0&&dx+dw<=view.width&&dy+dh<=view.height,d=near.find(d=>fits(d.args,d.view))||near[0];check(!!d,mode+' counter rendered from nearby');
    const [,,,,dx,dy,dw,dh]=d.args,box=await page.locator('#pw-canvas').boundingBox(),scaleX=box.width/d.view.width,scaleY=box.height/d.view.height;
    check(dx>=0&&dy>=0&&dx+dw<=d.view.width&&dy+dh<=d.view.height,mode+' whole nearby counter fits camera');
    await page.screenshot({path:path.join(out,mode+'-counter.png'),clip:{x:box.x+dx*scaleX,y:box.y+dy*scaleY,width:dw*scaleX,height:dh*scaleY},scale:'css'});
   }
  }
  for(const file of ['index.html','js/pixel-prop-frames.js','js/pixel-character-art.js','js/pixel-world-renderer.js','assets/pixel-world/frames/outdoor.png','assets/pixel-world/frames/interior.png']){
   const r=await page.request.get('http://127.0.0.1:8322/'+file),hash=b=>crypto.createHash('sha256').update(b).digest('hex');check(r.status()===200&&hash(await r.body())===hash(fs.readFileSync(path.resolve(__dirname,'..',file))),mode+' current HTTP asset '+file);
  }
  await context.close();console.log(mode+' complete furniture passed');
 }
 check(!errors.length,'no browser errors');fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify({checks:checks.length,records,errors},null,2));console.log('PASS crop browser '+checks.length+' checks / '+records.length+' room views');
}finally{await browser.close();}}
main().catch(e=>{fs.writeFileSync(path.join(out,'browser-failure.json'),JSON.stringify({error:String(e),checks,records,errors},null,2));console.error(e);process.exitCode=1;});
