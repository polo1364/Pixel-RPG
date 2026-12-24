'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');const checks=[],errors=[],out=path.resolve(__dirname,'../tmp/longform-qa');
const check=(v,label)=>{assert.ok(v,label);checks.push(label);};
(async()=>{const browser=await chromium.launch();try{
 const context=await browser.newContext({viewport:{width:1440,height:900}}),p=await context.newPage();p.on('dialog',d=>d.accept());p.on('pageerror',e=>errors.push(e.message));
 /* 時鐘須先於頁面載入安裝，否則遊戲的 1 秒與 10 秒計時器仍照真實時間跑，會在存底與比對之間改動狀態。 */await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','續作九欄隔離');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)));
 const bundle=await p.evaluate(()=>{
  const bundle=PixelSlotsUI.slots(),base=getSaveSnapshot();bundle.slots={};
  for(const c of PixelLongformData.campaigns){const s=JSON.parse(JSON.stringify(base));s.player.class=c.className;s.player.name='續作-'+c.id;s.player.level=150;s.player.skills=[];s.player.pendingEquipmentReturns=[];s.player.equipment=Object.fromEntries(Object.keys(s.player.equipment).map(k=>[k,null]));s.inventory=[];s.iteration.count=0;s.iteration.completedBosses=RegionWorldSystem.regions.map(r=>r.id);s.pixelStory={version:2,completed:[c.id+'.ch10'],claimed:[c.id+'.ch10'],dialogue:{elder:true,'gatekeeper:town:longform':true}};
   const q=c.quests[0];PixelLongformSystem.apply(s,{type:'accept',questId:q.id,npcId:c.start,mapId:c.startMap});for(const n of q.steps.slice(0,2))PixelLongformSystem.apply(s,{type:n.type,questId:q.id,nodeId:n.id,targetId:n.targetId,mapId:n.mapId});bundle.slots[c.id]=s;
  }return bundle;
 });
 await p.click('#pw-menu');await p.getByRole('button',{name:/九職業角色名冊/}).click();let navigation=p.waitForEvent('load');await p.locator('#ps-import').setInputFiles({name:'longform-nine.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bundle))});await navigation;await p.waitForFunction(()=>window.PixelWorld?.active);
 const ids=Object.keys(bundle.slots);
 for(let i=0;i<ids.length;i++){
  if(i){await p.click('#pw-menu');await p.getByRole('button',{name:/九職業角色名冊/}).click();navigation=p.waitForEvent('load');await p.locator(`#ps-slots [data-slot="${ids[i]}"]`).click();await navigation;await p.waitForFunction(()=>window.PixelWorld?.active);}
  check(await p.evaluate(id=>gameState.pixelStory.longform.campaignId===id&&Object.keys(gameState.pixelStory.longform.quests).length===1,ids[i]),'class-specific progress loads '+ids[i]);
  const before=await p.evaluate(()=>JSON.stringify(gameState.pixelStory.longform));await p.evaluate(()=>PixelServiceAccess.withContinuation('iteration',()=>PixelJourney.open('iteration')));await p.getByRole('button',{name:'查看最終確認',exact:true}).click();await p.getByRole('button',{name:'確認迭代並保存',exact:true}).click();
  check(await p.evaluate(expected=>gameState.iteration.count===1&&gameState.player.level===1&&JSON.stringify(gameState.pixelStory.longform)===expected,before),'live iteration preserves longform '+ids[i]);
  check(await p.evaluate(()=>gameState.pixelStory.dialogue.elder===true&&gameState.pixelStory.dialogue['gatekeeper:town:longform']===undefined),'iteration clears local gates and keeps ordinary dialogue '+ids[i]);await p.keyboard.press('Escape');
 }
 check(await p.evaluate(()=>PixelLongformData.campaigns.every(c=>{const s=PixelSlotsUI.slots().slots[c.id];return s.pixelStory.longform.campaignId===c.id&&s.pixelStory.longform.quests[c.quests[0].id].step===2&&s.iteration.count===1;})),'all nine slots persist separate sequel progress');
 // A retained late-volume event can be retried immediately after level resets.
 const late=await p.evaluate(()=>{
  PixelJourney.close();PixelLife.close();PixelWorld.leave();const c=PixelLongformSystem.campaign(gameState),q=c.quests.find(q=>q.volume===12&&q.id.endsWith('m03')),n=q.steps.find(n=>n.type==='battle'),decision=q.steps.find(n=>n.type==='choice');
  gameState.pixelStory.longform.quests[q.prerequisite]={complete:true};gameState.pixelStory.longform.quests[q.id]={accepted:true,step:q.steps.indexOf(n),cursorId:n.id,evidence:{kept:true},choices:{[decision.id]:'records'}};
  const D=PixelWorldData,cat=D.createCatalog(PixelWorldBridge.sources()),map=D.makeMap(cat.get(n.mapId),cat),station=map.stations.find(s=>s.nodeId===n.id);
  gameState.pixelWorld={version:1,mapId:n.mapId,position:{x:(station.x+.5)*32,y:(station.y+1.5)*32},facing:'up',returnAnchor:null};PixelWorld.enter();PixelLongform.openNode(q.id);return q.id;
 });
 while(await p.locator('.plf-actions').getByRole('button',{name:'繼續',exact:true}).count())await p.locator('.plf-actions').getByRole('button',{name:'繼續',exact:true}).click();
 const investigation=await p.evaluate(()=>JSON.stringify(gameState.pixelStory.longform));
 await p.getByRole('button',{name:'開始劇情交鋒',exact:true}).click();check(await p.evaluate(()=>PixelBattle.phase==='combat'&&gameState.player.level===1&&gameState.pixelBattle.challenge.regionIndex===0),'late story battle uses an accessible region after iteration');
 await p.getByRole('button',{name:'放棄試煉',exact:true}).click();await p.getByRole('button',{name:'確認認輸',exact:true}).click();
 check(await p.evaluate(expected=>PixelBattle.phase==='result'&&gameState.pixelBattle.outcome==='defeat'&&JSON.stringify(gameState.pixelStory.longform)===expected,investigation),'live surrender keeps late investigation and evidence');
 await p.reload();await p.click('#po-film-skip');await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='result');await p.getByRole('button',{name:'返回續作記事',exact:true}).click();check(await p.locator('.plf-page h4').innerText().then(t=>t===DTitle(late)),'battle return selects its late-volume case');
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'slots-results.json'),JSON.stringify({checks,errors},null,2));console.log('PASS longform slots and live iteration '+checks.length+' checks');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
function DTitle(id){return require('../js/pixel-longform-data').campaigns.flatMap(c=>c.quests).find(q=>q.id===id).title;}
