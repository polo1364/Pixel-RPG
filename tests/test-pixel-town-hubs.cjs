'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),{fresh}=require('./test-pixel-story.cjs'),{fixture}=require('./test-pixel-roads-browser.cjs'),{step}=require('./pixel-encounter-helpers.cjs');
const D=require('../js/pixel-world-data'),G=require('../js/pixel-gatekeepers'),T=require('../js/pixel-travel'),{sources}=require('./pixel-world-fixtures');
const c=D.createCatalog(sources),town=D.makeMap(c.get('town'),c),hubs=town.portals.filter(p=>p.landmark),out=path.resolve(__dirname,'../tmp/town-portals');
fs.mkdirSync(out,{recursive:true});const results=[],errors=[];
const check=(ok,label)=>{assert.ok(ok,label);results.push(label);};
check(hubs.length===5,'city has exactly five distinct category entrances');
check(new Set(hubs.map(p=>p.landmark.sprite)).size===5,'five different silhouettes');
check(new Set(hubs.map(p=>p.group)).size===5,'one entrance per category');
for(const [group,members] of [['dungeon',['exp','gold','equipment','material','boss']],['element',['metal','wood','water','fire','earth']]]){
 const hub=hubs.find(p=>p.group===group);
 check(!G.unlocked({pixelStory:{dialogue:{}}},hub.guardId),'new character keeps '+group+' locked');
 for(const member of members){
  const s={pixelStory:{dialogue:{[G.key('town',group+':'+member)]:true}}},before=JSON.stringify(s);
  check(G.unlocked(s,hub.guardId),'legacy '+member+' unlock retained');check(JSON.stringify(s)===before,'legacy state is not rewritten');
  check(!G.unlocked(s,G.key('village','longform')),'legacy unlock stays local');G.reset(s);check(!G.unlocked(s,hub.guardId),'iteration resets '+member);
 }
 const entries=c.entries.filter(e=>e.kind===group);check(entries.length===(group==='dungeon'?25:75),'all '+group+' destinations retained');
 for(const e of entries)check(T.destinationRoute(c,'town',e.id)?.length===2,'same route and fare '+e.id);
}
async function main(){const browser=await chromium.launch();try{
 for(const mode of ['desktop','mobile']){
  const context=await browser.newContext(mode==='desktop'?{viewport:{width:1440,height:900}}:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
  await p.evaluate(()=>{gameState.player.level=999;gameState.player.gold=100000;gameState.player.ap=100;gameState.pixelStory.dialogue['gatekeeper:town:dungeon:gold']=true;gameState.pixelStory.dialogue['gatekeeper:town:element:water']=true;});
  for(const [id,kind,sources] of [['dungeon:exp','dungeon',['exp','gold','equipment','material','boss']],['element:metal','element',['metal','wood','water','fire','earth']]]){
   await fixture(p,'town',id);await p.clock.runFor(100);await p.screenshot({path:path.join(out,mode+'-'+kind+'-entrance.png')});await step(p,'up',mode==='mobile',600);
   await p.locator('#pw-dialog.pw-hub-dialog[open]').waitFor();check(await p.locator('[data-portal-group]').count()===5,mode+' '+kind+' shows five categories');
   check(await p.locator('#pw-dialog').evaluate(n=>{const b=n.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&n.scrollWidth<=n.clientWidth+1;}),mode+' '+kind+' fits viewport');
   await p.screenshot({path:path.join(out,mode+'-'+kind+'-choices.png')});
   for(const source of sources){
    await p.locator(`[data-portal-group="${kind}:${source}"]`).click();check(await p.locator('.pw-entry-list .pw-entry').count()===(kind==='dungeon'?5:15),mode+' '+source+' keeps all tiers');await p.locator('.pw-hub-back').click();
   }
   await p.locator(`[data-portal-group="${kind}:${sources[0]}"]`).click();
   await p.evaluate(()=>gameState.player.level=1);await p.locator('.pw-entry-list button').last().click();
   check((await p.evaluate(()=>PixelWorld.getSnapshot().mapId))==='town',mode+' '+kind+' rechecks level on final click');
   await p.evaluate(()=>gameState.player.level=999);
   const before=await p.evaluate(()=>[gameState.player.gold,gameState.player.ap]);await p.locator('.pw-entry-list button:not(:disabled)').first().click();
   check((await p.evaluate(()=>PixelWorld.getSnapshot().mapId)).startsWith(kind+'/'+sources[0]+'/'),mode+' actual '+kind+' scene entered');check(JSON.stringify(await p.evaluate(()=>[gameState.player.gold,gameState.player.ap]))===JSON.stringify(before),mode+' choosing scene does not consume challenge rewards or fare');
   check(await p.evaluate(()=>!PixelBattle.active),mode+' no automatic battle');
  }
  // Fresh/low-level state remains gated and final selection rechecks live access.
  await p.evaluate(()=>{gameState.player.level=1;});await fixture(p,'town','dungeon:exp');await step(p,'up',mode==='mobile',600);
  check(await p.locator('[data-portal-group]:disabled').count()>0,mode+' locked categories clearly disabled');await p.evaluate(()=>PixelWorld.closeDialog());
  for(const id of ['time','endless','longform']){
   await p.evaluate(id=>{gameState.player.level=999;gameState.pixelStory.dialogue['gatekeeper:town:'+id]=true;},id);await fixture(p,'town',id);await p.clock.runFor(50);await p.screenshot({path:path.join(out,mode+'-'+id+'-entrance.png')});await step(p,'up',mode==='mobile',600);
   check(await p.locator('#pw-dialog[open]').isVisible(),mode+' '+id+' still opens');
   if(id==='longform')check(await p.locator('.pw-teleport-map>img').isVisible(),mode+' world teleport remains map style');
   else check(await p.locator('.pw-entry-list button').count()>0,mode+' '+id+' destinations retained');
   await p.evaluate(()=>PixelWorld.closeDialog());
  }
  if(mode==='desktop'){
   // Actual renderer overview; the same art, portal metadata and labels as gameplay.
   const shots=await p.evaluate(async()=>{
    const D=PixelWorldData,R=PixelWorldRenderer,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('town'),c);
    await Promise.all([R.atlas,...Array.from(R.buildingAtlases.values(),v=>v.image)].map(i=>i.decode()));
    const ground=R.createGround(m),images=[];
    for(const q of m.portals.filter(q=>q.landmark)){
     const canvas=document.createElement('canvas');canvas.width=340;canvas.height=420;const position={x:(q.x+.5)*32,y:(q.y+1)*32};
     R.draw(canvas.getContext('2d'),m,ground,position,{width:340,height:420},{openedGates:gameState.pixelStory.dialogue});images.push({label:q.label,data:canvas.toDataURL('image/png')});
    }
    return images;
   });
   for(const [i,shot] of shots.entries())fs.writeFileSync(path.join(out,'hub-'+i+'.png'),Buffer.from(shot.data.split(',')[1],'base64'));
   const preview=await context.newPage();await preview.setContent('<body style="margin:0;background:#242b26;color:#f2e5cb;font-family:Microsoft JhengHei,sans-serif;padding:24px"><h2>青雲城 · 五類入口</h2><p>一般副本與五行秘境各整合成一個入口</p><main style="display:flex;gap:12px"></main></body>');
   await preview.evaluate(shots=>{for(const s of shots){const card=document.createElement('section'),title=document.createElement('h3'),img=new Image();card.style='flex:1;min-width:0';title.textContent=s.label;img.src=s.data;img.style='width:100%;border:1px solid #8b8970';card.append(title,img);document.querySelector('main').append(card);}},shots);
   await preview.setViewportSize({width:1440,height:570});await preview.screenshot({path:path.join(out,'five-hubs-overview.png'),fullPage:true});await preview.close();
  }
  await context.close();
 }
 check(!errors.length,'no browser errors');fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS town hubs '+results.length);
}finally{await browser.close();}}
main().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({error:String(e),results,errors},null,2));process.exitCode=1;});
