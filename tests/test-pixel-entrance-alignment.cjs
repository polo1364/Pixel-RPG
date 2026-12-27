'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),{fresh}=require('./test-pixel-story.cjs'),{fixture,walkTo}=require('./test-pixel-roads-browser.cjs'),{step}=require('./pixel-encounter-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/door-alignment');fs.mkdirSync(out,{recursive:true});
const errors=[],results=[];
async function main(){
 const browser=await chromium.launch();
 try{
  for(const mode of process.argv.includes('--audit-only')?['desktop']:['desktop','mobile']){
   const context=await browser.newContext(mode==='desktop'?{viewport:{width:1440,height:900}}:{viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await fresh(page);
   await page.waitForFunction(()=>[PixelWorldRenderer.atlas,PixelWorldRenderer.interiorProps,PixelPortalArt.image,...Array.from(PixelWorldRenderer.buildingAtlases.values(),v=>v.image)].every(i=>i.complete&&i.naturalWidth));
   await page.evaluate(()=>{gameState.player.level=999;gameState.player.ap=0;gameState.apRegenTime=Date.now()+86400000;});
   if(mode==='desktop'){
    const audit=await page.evaluate(()=>{
     const D=PixelWorldData,R=PixelWorldRenderer,c=D.createCatalog(PixelWorldBridge.sources()),failures=[],counts={maps:0,buildings:0,arrays:0,interiorDoors:0,storyRooms:0,storyDoors:0},captures=[],storyLayouts=new Set();
     const assert=(ok,message)=>{if(!ok)failures.push(message);};
     const canvas=document.createElement('canvas');canvas.width=420;canvas.height=340;const ctx=canvas.getContext('2d');
     const native=CanvasRenderingContext2D.prototype.drawImage;
     CanvasRenderingContext2D.prototype.drawImage=function(...args){if(args.length===9)captures.push(args);return native.apply(this,args);};
     const anchors={6:{x:153,y:277},11:{x:153,y:263},9:{x:157,y:287},10:{x:164,y:267},12:{x:156,y:300},13:{x:158,y:224}};
     const checkDraw=(frame,anchor,target,offset,label)=>{
      const calls=captures.filter(a=>a[1]===frame.x&&a[2]===frame.y&&a[3]===frame.width&&a[4]===frame.height);
      assert(calls.length>0,label+' has actual image draw');
      assert(calls.some(call=>{
       const x=call[5]+anchor.x/frame.width*call[7]+offset.x,y=call[6]+anchor.y/frame.height*call[8]+offset.y;
       return Math.hypot(x-(target.x+.5)*32,y-(target.y+.5)*32)<.01;
      }),label+' drawn threshold matches trigger');
     };
     try{
      const scenes=PixelLongformData.campaigns.flatMap(campaign=>campaign.quests.flatMap(q=>q.rooms.map((_,i)=>c.get(`longform/${q.id}/${i}`))));
      for(const entry of [...c.entries,...scenes,c.get('endless/2'),c.get('endless/100')]){
       const m=D.makeMap(entry,c);counts.maps++;
       for(const portal of m.portals.filter(p=>!p.road)){
        const center={x:(portal.x+.5)*32,y:(portal.y+.5)*32};
        assert(D.canStand(m,center.x,center.y),m.id+'/'+portal.id+' threshold walkable');
        assert(D.portalAt(m,center)?.id===portal.id,m.id+'/'+portal.id+' correct centre hit');
       }
       if(entry.kind==='interior'){
        if(entry.chronicle){
         counts.storyRooms++;counts.storyDoors+=m.portals.length;
         const signature=entry.roomType+':'+m.portals.map(p=>p.x+','+p.y).join(';');
         if(storyLayouts.has(signature))continue;storyLayouts.add(signature);
        }
        // Capture real ground rendering, including extra story-room exits.
        captures.length=0;R.createGround(m);
        const frame=PixelPropFrames.interior.frames[15],calls=captures.filter(a=>a[1]===frame.x&&a[2]===frame.y&&a[3]===frame.width&&a[4]===frame.height);
        assert(calls.length===0,m.id+' no free-standing doorway art indoors');
        for(const portal of m.portals){
         if(!entry.chronicle)counts.interiorDoors++;
        }
        continue;
       }
       for(const portal of m.portals.filter(p=>!p.road&&p.group!=='travel')){
        const item=m.props.find(p=>p.entrance?.x===portal.x&&p.entrance?.y===portal.y);
        assert(!!item,m.id+'/'+portal.id+' has anchored scenery');if(!item)continue;
        const position={x:(portal.x+.5)*32,y:(portal.y+2.5)*32},offset=D.camera(m,position,420,340);
        captures.length=0;R.draw(ctx,m,canvas,position,{width:420,height:340},{});
        if(item.portalArray){
         const A=PixelPortalArt,f=A.cell(A.keyFor(entry)),before=captures.length;A.draw(ctx,m,portal,offset);
         checkDraw({x:f.x,y:f.y,width:f.w,height:f.h},{x:f.at.x*f.w,y:f.at.y*f.h},portal,offset,m.id+'/'+portal.id);assert(before>0,m.id+' map painted');counts.arrays++;continue;
        }
        const frame=item.buildingArt?R.buildingAtlases.get(item.buildingArt).frames[item.buildingFrame]:PixelPropFrames.outdoor.frames[item.sprite],anchor=frame.door||anchors[item.sprite];
        assert(anchor&&anchor.x>0&&anchor.x<frame.width&&anchor.y>0&&anchor.y<frame.height,m.id+'/'+portal.id+' authored anchor inside source');
        checkDraw(frame,anchor,portal,offset,m.id+'/'+portal.id);
        counts[portal.door?'buildings':'arrays']++;
       }
      }
     }finally{CanvasRenderingContext2D.prototype.drawImage=native;}
     return {counts,failures};
    });
    fs.writeFileSync(path.join(out,'alignment-audit.json'),JSON.stringify(audit,null,2));assert.deepEqual(audit.failures,[]);console.log('Actual renderer alignment',audit.counts);results.push({mode,audit:audit.counts});
   }
   if(process.argv.includes('--audit-only')){await context.close();continue;}
   const doors=await page.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources());return c.entries.filter(e=>['town','village'].includes(e.kind)).flatMap(e=>D.makeMap(e,c).portals.filter(p=>p.door).map(p=>({mapId:e.id,...p})));});
   for(const [index,door] of doors.entries()){
    await page.evaluate(()=>{PixelJourney.close();PixelLife.close();PixelWorld.closeDialog();});await fixture(page,door.mapId,door.id);await page.clock.runFor(50);
    if(door.mapId==='village'&&door.serviceGroup==='forge')await page.screenshot({path:path.join(out,mode+'-forge-door.png')});
    await step(page,'up',mode==='mobile',600);assert.equal(await page.evaluate(()=>PixelWorld.getSnapshot().mapId),door.target,mode+' enters '+door.mapId+'/'+door.id);
    await page.clock.runFor(120);assert.equal(await page.evaluate(()=>PixelWorld.getSnapshot().mapId),door.target,'no entrance bounce');
    if(index===0)await page.screenshot({path:path.join(out,mode+'-indoor-door.png')});
    // Room layouts have different spawn columns; use their walkable route to the exit.
    await walkTo(page,'exit',mode==='mobile');assert.equal(await page.evaluate(()=>PixelWorld.getSnapshot().mapId),door.mapId,mode+' exits '+door.target);
    await page.clock.runFor(120);assert.equal(await page.evaluate(()=>PixelWorld.getSnapshot().mapId),door.mapId,'no exit bounce');
    results.push({mode,room:door.target,entered:true,exited:true});
    if(index%18===0)console.log(mode+' entrances '+(index+1)+'/'+doors.length);
   }
   await fixture(page,'village','longform');await page.evaluate(()=>gameState.pixelStory.dialogue[PixelGatekeepers.key('village','longform')]=true);await page.clock.runFor(50);
   await page.screenshot({path:path.join(out,mode+'-array.png')});await step(page,'up',mode==='mobile',650);assert.ok(await page.locator('#pw-dialog.pw-teleport-dialog[open]').isVisible(),mode+' array opens destination map');
   await context.close();
  }
  assert.deepEqual(errors,[]);if(!process.argv.includes('--audit-only'))fs.writeFileSync(path.join(out,'gameplay-verification.json'),JSON.stringify({results,errors},null,2));console.log('PASS entrance verification: '+results.length);
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({error:String(e),results,errors},null,2));process.exitCode=1;});
