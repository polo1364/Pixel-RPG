'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {field,walk,settle}=require('./pixel-encounter-helpers.cjs');
const {place}=require('./test-pixel-longform-browser.cjs');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/full-simulation/mounts/quests');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];const check=(v,label)=>{assert.ok(v,label);results.push(label);};
async function setup(p){
 await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());
 /* 時鐘須先於頁面載入安裝，否則遊戲的 1 秒與 10 秒計時器仍照真實時間跑，會在存底與比對之間改動狀態。 */await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','坐騎委託驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
 await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)));
}
async function close(p){await p.locator('#pj-panel .pj-close').click();await p.clock.runFor(32);}
async function failStorage(p){await p.evaluate(()=>{window.questBefore=JSON.stringify(gameState.pixelMounts);window.questDisk=localStorage.getItem('pixel_rpg_game_save');window.questStorageSet=storage.setItem;storage.setItem=()=>{throw Error('QA storage failure');};});}
async function restoreStorage(p){await p.evaluate(()=>{storage.setItem=questStorageSet;});}
async function encounter(p,regionId,failResult=false){
 await field(p,regionId);
 await p.evaluate(()=>{gameState.player.hp=gameState.player.maxHp;gameState.player.ap=gameState.player.maxAp;const original=Math.random;try{Math.random=()=>0;PixelWorld.resetEncounters();}finally{Math.random=original;}});
 await walk(p);
 // Every round is saved now, so only the settlement write may fail here.
 if(failResult)await p.evaluate(()=>{window.questStorageSet=storage.setItem;const write=storage.setItem.bind(storage);storage.setItem=(...args)=>{if(PixelBattle.phase!=='result')return write(...args);throw Error('QA storage failure');};});
 await settle(p);
 check(await p.evaluate(()=>gameState.pixelBattle.outcome==='victory'),'actual battle victory '+regionId);
 if(failResult){
  const progress=await p.evaluate(()=>gameState.pixelMounts.quests.horse.progress);
  check(await p.getByRole('button',{name:'重試保存',exact:true}).isVisible(),'settlement save failure blocks return');
  check(await p.evaluate(()=>PixelSlotsUI.slots().slots.guardian.pixelMounts.quests.horse.progress===0),'failed settlement leaves disk progress unchanged');
  await restoreStorage(p);await p.getByRole('button',{name:'重試保存',exact:true}).click();
  check(await p.evaluate(n=>gameState.pixelMounts.quests.horse.progress===n&&PixelSlotsUI.slots().slots.guardian.pixelMounts.quests.horse.progress===n,progress),'settlement retry records one victory only');
 }
 await p.getByRole('button',{name:'返回原地',exact:true}).click();await p.clock.runFor(32);
}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)http.push(r.url()+' '+r.status());});await setup(p);
  await visitService(p,'mounts');check(await p.evaluate(()=>PixelServiceAccess.hasService('mounts')),mode+' stable opens through actual sanctuary NPC');await p.screenshot({path:path.join(out,mode+'-service.png')});
  for(const[id,level]of[['horse',10],['beast',50],['sword',100]]){
   check(await p.locator('[data-mount='+id+'] [data-mount-action=accept]').isDisabled(),mode+' level '+level+' initially locked');
   check((await p.locator('[data-mount='+id+']').textContent()).includes('Lv.'+level),mode+' level '+level+' visible');
  }
  await p.evaluate(()=>{gameState.player.level=10;PixelJourney.refresh();});
  await failStorage(p);await p.locator('[data-mount=horse] [data-mount-action=accept]').click();check(await p.evaluate(()=>JSON.stringify(gameState.pixelMounts)===questBefore&&localStorage.getItem('pixel_rpg_game_save')===questDisk),mode+' failed acceptance rolls back state and disk');check((await p.locator('#pj-notice').textContent()).includes('存檔失敗'),mode+' failed acceptance feedback');await restoreStorage(p);
  await p.locator('[data-mount=horse] [data-mount-action=accept]').click();check(await p.locator('[data-mount=horse] [data-mount-action=claim]').isDisabled(),mode+' cannot skip story');
  check(await p.evaluate(()=>PixelQuestLog.collect(gameState).some(t=>t.id==='mount/horse'&&t.progress===0)),mode+' story in task log');
  await visitService(p,'quests');await p.locator('[data-quest-id="mount/horse"] button').click();check(await p.locator('#pj-panel[data-screen=quests]').isVisible()&&(await p.locator('#pj-notice').textContent()).includes('靈獸苑'),mode+' commission task provides stable contact without remote service');await p.screenshot({path:path.join(out,mode+'-quests.png')});await close(p);
  await p.evaluate(()=>{gameState.player.equipment.weapon={id:'mount-quest-qa',name:'驗收武器',type:'weapon',rarity:'common',level:1,atk:1000000,hp:1000000,speed:200};recalculateStats();gameState.player.hp=gameState.player.maxHp;});
  // Validate every NPC and branch against the current real map catalogue.
  check(await p.evaluate(()=>Object.entries(PixelMountQuestData.quests).every(([id,q])=>q.stages.every(stage=>[stage,...(stage.branches||[])].filter(n=>n.npcId).every(n=>PixelLife.npcs(n.mapId).some(p=>p.id===n.npcId))))),mode+' all authored contacts exist');
  for(const id of ['horse','beast','sword']){
   if(id!=='horse'){await p.evaluate(()=>{gameState.player.level=100;});await visitService(p,'mounts');await p.locator('[data-mount='+id+'] [data-mount-action=accept]').click();await close(p);}
   let attempts=0;
   while(true){
    const v=await p.evaluate(id=>PixelMounts.getSnapshot(gameState,null).available.find(m=>m.id===id),id);if(v.ready)break;check(++attempts<20,mode+' finite '+id+' path');
    const node=v.node;
    if(node.type==='talk'){
     check(await p.evaluate(({id,step,n})=>!PixelMounts.perform('talk',id,{step,npcId:n.npcId,mapId:n.mapId,choice:0}).ok,{id,step:v.quest.step,n:node}),mode+' remote talk rejected '+id+'/'+node.id);
     await place(p,node.mapId,node.npcId);await p.click('#pw-interact');
     while(await p.locator('#pl-service').getByRole('button',{name:'繼續交談',exact:true}).count())await p.locator('#pl-service').getByRole('button',{name:'繼續交談',exact:true}).click();
     await p.getByRole('button',{name:'坐騎任務 · '+v.questTitle,exact:true}).click();
     while(await p.locator('#pl-service').getByRole('button',{name:'繼續',exact:true}).count())await p.locator('#pl-service').getByRole('button',{name:'繼續',exact:true}).click();
     if(node.choices){
      const branch=mode==='desktop'?0:1;
      check(await p.locator('#pl-service').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' choice dialogue fits '+id+'/'+node.id);
      await p.screenshot({path:path.join(out,mode+'-'+id+'-'+node.id+'-choice.png')});
      await p.getByRole('button',{name:node.choices[branch].label,exact:true}).click();
     }
     if(id==='horse'&&node.id==='trace'){
      await failStorage(p);await p.getByRole('button',{name:'確認並保存任務進度',exact:true}).click();check(await p.evaluate(()=>JSON.stringify(gameState.pixelMounts)===questBefore&&localStorage.getItem('pixel_rpg_game_save')===questDisk),mode+' failed choice rolls back state and disk');await restoreStorage(p);
     }
     await p.getByRole('button',{name:'確認並保存任務進度',exact:true}).click();
     check(await p.evaluate(({id,step})=>PixelMounts.getSnapshot(gameState,null).quests[id].step===step+1,{id,step:v.quest.step}),mode+' actual NPC stage '+id+'/'+node.id);
     if(node.choices)check(await p.evaluate(({id,key,choice})=>gameState.pixelMounts.quests[id].choices[key]===choice,{id,key:node.id,choice:mode==='desktop'?0:1}),mode+' choice stored '+id+'/'+node.id);
     await p.evaluate(()=>PixelLife.close());await p.clock.runFor(32);
     if(id==='horse'&&node.id==='trace'){
      const expected=await p.evaluate(()=>JSON.stringify(gameState.pixelMounts.quests.horse));await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);await p.clock.runFor(32);check(await p.evaluate(expected=>JSON.stringify(gameState.pixelMounts.quests.horse)===expected,expected),mode+' reload preserves branch and stage');
     }
    }else{
     for(let i=v.quest.progress;i<node.target;i++){await encounter(p,node.regionId,mode==='desktop'&&id==='horse'&&i===0);check(await p.evaluate(({id,step,count,target})=>{const q=gameState.pixelMounts.quests[id];return count===target?q.step===step+1&&q.progress===0:q.step===step&&q.progress===count;},{id,step:v.quest.step,count:i+1,target:node.target}),mode+' actual staged victory '+id+'/'+node.id+'/'+(i+1));}
    }
   }
   await visitService(p,'mounts');check(await p.locator('[data-mount='+id+'] [data-mount-action=claim]').isEnabled(),mode+' full story ready '+id);
   await p.locator('[data-mount='+id+'] .pmount-journal summary').click();check((await p.locator('[data-mount='+id+'] .pmount-journal').textContent()).includes('選擇：'),mode+' choice recorded in journal '+id);await p.screenshot({path:path.join(out,mode+'-'+id+'-journal.png')});
   await failStorage(p);await p.locator('[data-mount='+id+'] [data-mount-action=claim]').click();check(await p.evaluate(()=>JSON.stringify(gameState.pixelMounts)===questBefore&&localStorage.getItem('pixel_rpg_game_save')===questDisk),mode+' reward failure preserves full story '+id);await restoreStorage(p);
   await p.locator('[data-mount='+id+'] [data-mount-action=claim]').click();check(await p.evaluate(id=>gameState.pixelMounts.owned.includes(id)&&!gameState.pixelMounts.riding&&!gameState.pixelMounts.selectedId,id),mode+' full story reward '+id);
   await p.locator('[data-mount='+id+'] .pmount-journal summary').click();check((await p.locator('[data-mount='+id+'] .pmount-journal').textContent()).includes('選擇：'),mode+' completed archive still readable '+id);await close(p);
  }
  await field(p,'village');await p.evaluate(()=>{PixelMounts.perform('select','horse');PixelMounts.perform('ride');});
  const interior=await p.evaluate(()=>PixelWorldData.createCatalog(PixelWorldBridge.sources()).entries.find(e=>e.kind==='interior'&&e.parentId==='village').id);await field(p,interior);check(await p.locator('#pw-mount').isHidden(),mode+' indoor control hidden');check(await p.evaluate(()=>!gameState.pixelMounts.riding&&gameState.pixelMounts.selectedId==='horse'),mode+' indoor dismount preserved');
  await p.screenshot({path:path.join(out,mode+'-interior.png')});await field(p,'village');check(await p.evaluate(()=>PixelWorld.getSnapshot().mountId===null),mode+' outdoor remains walking');
  await context.close();console.log(mode+' mount quests passed');
 }
 check(!errors.length,'no runtime errors');check(!http.length,'no failed requests');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,http},null,2));console.log('PASS mount quests browser '+results.length);
 }finally{await browser.close();}
})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,http,error:String(e)},null,2));console.error(e);process.exitCode=1;});
