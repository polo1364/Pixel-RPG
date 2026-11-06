'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{step}=require('./pixel-encounter-helpers.cjs'),{walkTo,fixture}=require('./test-pixel-roads-browser.cjs');
const out=path.resolve(__dirname,'../tmp/audit-20261008');fs.mkdirSync(out,{recursive:true});const results=[],errors=[];
function check(ok,label){assert.ok(ok,label);results.push(label);}
(async()=>{const b=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await b.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
  await p.evaluate(()=>{gameState.player.ap=0;gameState.apRegenTime=Date.now()+86400000;});
  const portal=await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources());return D.makeMap(c.get('village'),c).portals.find(p=>p.target==='azure_foothills').id;});
  await walkTo(p,portal,mode!=='desktop');check(await p.evaluate(()=>PixelWorld.getSnapshot().mapId==='azure_foothills'),mode+' walk from birth village to wilderness');
  await fixture(p,'town','dungeon:exp');await step(p,'up',mode!=='desktop',900);
  const guard=await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('town'),c),p=m.portals.find(p=>p.id==='dungeon:exp'),n=PixelLife.npcs('town').find(n=>n.id===p.guardId);return {id:n.id,name:n.name,hint:p.guardName};});
  check(guard.name===guard.hint&&(await p.locator('#pw-message').innerText()).includes(guard.name),mode+' locked portal names actual registered keeper');
  check(await p.evaluate(()=>PixelWorld.getSnapshot().mapId==='town'),mode+' gate still blocks before local activation');
  await fixture(p,'town','dungeon:exp');await p.evaluate(id=>gameState.pixelStory.dialogue[id]=true,guard.id);await step(p,'up',mode!=='desktop',900);
  check(await p.locator('#pw-dialog[open] .pw-hub-option').count()===5,mode+' activated gate lists five scene destinations');await p.screenshot({path:path.join(out,mode+'-gate-fixed.png')});await c.close();
 }
 check(!errors.length,'no travel runtime errors');
}finally{await b.close();fs.writeFileSync(path.join(out,'travel-results.json'),JSON.stringify({checks:results.length,results,errors},null,2));}console.log('PASS travel audit '+results.length);})().catch(e=>{console.error(e);process.exitCode=1;});
