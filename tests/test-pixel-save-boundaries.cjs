'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const slots=require('../js/pixel-save-slots.js');
const out=path.resolve(__dirname,'../tmp/full-simulation/continuation-saves');
fs.mkdirSync(out,{recursive:true});
const report={checks:[],errors:[],modes:[],limitations:['Disposable Chromium contexts; mobile is touch emulation. Invalid file contents are test fixtures.']};
const check=(value,label)=>{assert.ok(value,label);report.checks.push(label);};
const write=()=>fs.writeFileSync(path.join(out,process.env.SIM_REPORT||'results.json'),JSON.stringify(report,null,2));
async function roster(p){await p.evaluate(()=>{PixelJourney.close();PixelSlotsUI.open();});await p.locator('#ps-slots').waitFor({state:'visible'});}
(async()=>{const browser=await chromium.launch();try{
 const legacy={player:{class:'護法真君',name:'相容性'},inventory:[]};
 for(const payload of [legacy,{...legacy,pets:{owned:[]}},{...legacy,pets:{collection:[],eggs:[{family:'unknown-future-family'}]}}]){
  assert.deepEqual(slots.parse(JSON.stringify(payload)).slots.guardian,payload);report.checks.push('legacy missing optional fields and future egg identities remain intact');
 }
 for(const mode of ['desktop','mobile']){
  const context=await browser.newContext({viewport:mode==='desktop'?{width:1440,height:900}:{width:390,height:844},isMobile:mode==='mobile',hasTouch:mode==='mobile'}),p=await context.newPage();
  p.on('pageerror',e=>report.errors.push(mode+': '+e.message));p.on('dialog',d=>d.accept());
  try{
   await fresh(p);
   // Make an actual valid pet, so rejected imports must preserve more than an empty collection.
   await p.evaluate(()=>{initPetSystem();gameState.pets.eggs.push({family:'dragon'});hatchPetEgg(gameState.pets.eggs.length-1);if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('Fixture save failed');});
   await roster(p);
   for(const field of ['collection','eggs'])for(const bad of [[null],{},['invalid']]){
    const before=await p.evaluate(()=>({disk:localStorage.getItem(PixelSaveSlots.KEY),state:JSON.stringify(gameState)}));
    const incoming=JSON.parse(before.disk);incoming.slots[incoming.activeId].pets[field]=bad;
    await p.evaluate(()=>{document.getElementById('ps-status').textContent='';});
    await p.locator('#ps-import').setInputFiles({name:'invalid-pets.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(incoming))});
    // A bad import must be rejected before any reload/write, not repaired after overwriting the save.
    await p.waitForFunction(before=>document.getElementById('ps-status')?.textContent.includes('匯入失敗')||localStorage.getItem('pixel_rpg_game_save')!==before,before.disk);
    const result=await p.evaluate(before=>({unchanged:localStorage.getItem(PixelSaveSlots.KEY)===before.disk,stateSame:JSON.stringify(gameState).replace(/"(apRegenTime|hpRegenTime)":\d+/g,'')===before.state.replace(/"(apRegenTime|hpRegenTime)":\d+/g,''),message:document.getElementById('ps-status')?.textContent||'',current:localStorage.getItem(PixelSaveSlots.KEY)}),before);
    if(!result.unchanged)report.failureEvidence={mode,field,bad,...result};
    check(result.unchanged&&result.stateSame,mode+' rejects malformed pets.'+field+' '+JSON.stringify(bad)+' before any save mutation');
    check(result.message.includes('匯入失敗'),mode+' explains rejected '+field);
   }
   await p.evaluate(()=>PixelSlotsUI.close());await visitService(p,'pets');
   check(await p.locator('.pp-pet-chip').count()===1,mode+' original pet still renders after all rejected imports');
   await p.screenshot({path:path.join(out,mode+'-pet.png')});
   await roster(p);
   const valid=await p.evaluate(()=>localStorage.getItem(PixelSaveSlots.KEY));
   const navigation=p.waitForEvent('load');
   await p.locator('#ps-import').setInputFiles({name:'valid-pets.json',mimeType:'application/json',buffer:Buffer.from(valid)});await navigation;await p.waitForFunction(()=>window.PixelWorld?.active);
   check(await p.evaluate(()=>gameState.pets.collection.length===1&&gameState.pets.collection[0].family==='dragon'&&gameState.pets.collection[0].stage===1),mode+' valid pet import still reloads');
   // A second tab uses the same browser storage, but its cached save baseline must not overwrite this tab.
   const second=await context.newPage();second.on('dialog',d=>d.accept());second.on('pageerror',e=>report.errors.push(mode+': '+e.message));
   await second.addLocatorHandler(second.locator('#pixel-opening[open]'),()=>second.locator('#po-film-skip').click());
   await second.goto('http://127.0.0.1:8322');await second.click('#load-game-btn');await second.waitForFunction(()=>window.PixelWorld?.active);
   // Loading can persist migrations/offline timestamps. Refresh the intended writer
   // after both tabs have loaded, leaving the second tab with the stale baseline.
   await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
   const updated=await p.evaluate(()=>{gameState.player.gold+=37;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('First tab save');return localStorage.getItem(PixelSaveSlots.KEY);});
   const stale=await second.evaluate(()=>{gameState.player.gold+=91;return persistGameSnapshot({recordOfflineTime:false,silent:true});});
   check(stale===false&&await p.evaluate(raw=>localStorage.getItem(PixelSaveSlots.KEY)===raw,updated),mode+' stale second tab cannot overwrite first tab progress');
   await second.close();report.modes.push(mode);write();
  }finally{await context.close();}
 }
 check(report.errors.length===0,'no browser script errors');report.status='PASS';write();console.log('PASS save boundaries '+report.checks.length);
}finally{await browser.close();}})().catch(e=>{report.status='FAIL';report.failure=String(e.stack||e);write();console.error(e);process.exitCode=1;});
