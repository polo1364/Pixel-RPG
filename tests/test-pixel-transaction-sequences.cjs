'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {isDeepStrictEqual}=require('node:util');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/full-simulation/continuation-transactions');
fs.mkdirSync(out,{recursive:true});
const checks=[],cases=[],errors=[];
function check(value,label,detail){checks.push({label,ok:!!value,...(detail===undefined?{}:{detail})});}
async function ledger(p){return p.evaluate(()=>JSON.stringify({gold:gameState.player.gold,shards:gameState.player.shards,inventory:gameState.inventory,purchases:gameState.player.shopPurchases,daily:gameState.dailyQuests}));}
async function save(p){assert.ok(await p.evaluate(()=>persistGameSnapshot({recordOfflineTime:false,silent:true})));}
async function fail(p){await p.evaluate(()=>{window.sequencePut=storage.setItem;window.sequenceDisk=storage.getItem('pixel_rpg_game_save');storage.setItem=()=>{throw Error('QA transaction sequence failure');};});}
async function restore(p){await p.evaluate(()=>storage.setItem=sequencePut);}
async function reload(p){await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);}
const soundCount=p=>p.evaluate(()=>PixelAudio.getSnapshot().playedTypes.reward||0);
async function runCase(mode,name,action){const start=checks.length;try{await action();const result={mode,name,checks:checks.length-start,ok:checks.slice(start).every(c=>c.ok)};cases.push(result);console.log(JSON.stringify(result));}catch(error){cases.push({mode,name,checks:checks.length-start,ok:false,error:error.stack});throw error;}}
async function main(){const browser=await chromium.launch();try{
 for(const [mode,width,height]of[['desktop',1440,900],['mobile',390,844]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:mode==='mobile',hasTouch:mode==='mobile'}),p=await context.newPage();
  p.on('pageerror',e=>errors.push(mode+': '+e.message));p.on('dialog',d=>d.accept());await fresh(p);
  // Only disposable profiles receive deterministic inventory/progress fixtures.
  // All confirmations, service permissions, mutations, saves and reloads are production code.
  await p.evaluate(()=>{gameState.player.gold=10000;gameState.inventory=[];gameState.autoEquipment.enabled=false;gameState.autoEquipment.autoSalvage=false;gameState.autoPotion=false;gameState.autoPotionConfig.enabled=false;});await save(p);
  await runCase(mode,'shop cancel, failed save, different NPC, reload and retry',async()=>{
   await visitService(p,'shop');await p.locator('[data-shop-index="0"]').click();
   const item=await p.evaluate(()=>PixelJourneyData.shop('recovery')[0]);
   await p.getByRole('spinbutton',{name:'購買數量'}).fill('3');let before=await ledger(p);await save(p);
   await p.getByRole('button',{name:'確認購買',exact:true}).click();await p.locator('.pj-confirm').getByRole('button',{name:'取消',exact:true}).click();
   check(await ledger(p)===before,mode+' cancelled purchase preserves all transaction resources');
   await p.getByRole('button',{name:'確認購買',exact:true}).click();await fail(p);await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();
   check(await ledger(p)===before,mode+' failed purchase restores ledger');check(await p.evaluate(()=>storage.getItem('pixel_rpg_game_save')===sequenceDisk),mode+' failed purchase preserves persisted bytes');
   check(await p.locator('.pj-confirm').getByRole('button',{name:'重試',exact:true}).isEnabled(),mode+' failed purchase remains retryable');await restore(p);
   await visitService(p,'daily');check(await p.evaluate(()=>!PixelServiceAccess.can('shop')&&PixelJourney.open('shop')===false),mode+' another NPC cannot resume previous shop scope');
   await reload(p);check(await p.evaluate(()=>!PixelJourney.active&&!PixelServiceAccess.can('shop')),mode+' reload clears stale purchase and service scope');
   check(await p.evaluate(()=>gameState.player.gold===10000&&gameState.inventory.length===0),mode+' reload after failed purchase has no charge or item');
   await visitService(p,'shop');await p.locator('[data-shop-index="0"]').click();await p.getByRole('spinbutton',{name:'購買數量'}).fill('3');await p.getByRole('button',{name:'確認購買',exact:true}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).dblclick();
   check(await p.evaluate(({price,name})=>gameState.player.gold===10000-price*3&&gameState.inventory.filter(i=>i.name===name).reduce((n,i)=>n+(i.quantity||1),0)===3,item),mode+' reentered purchase double click commits exactly three items');
   before=await ledger(p);await p.locator('.pj-confirm').getByRole('button',{name:'完成',exact:true}).click();await reload(p);const expected=JSON.parse(before),actual=JSON.parse(await ledger(p));
   // Loading a newly purchased potion adds these existing canonical metadata fields.
   // Preserve comparisons of every original field, exact currencies and quest ledger.
   for(const entry of expected.inventory)Object.assign(entry,{baseName:entry.name,catalogKey:entry.name,elementValue:0,element:null});
   check(isDeepStrictEqual(actual,expected),mode+' successful purchase persists without receipt replay',{actual,expected});
  });
  await runCase(mode,'stack sale cancellation and failed retry',async()=>{
   await visitService(p,'bag');const item=await p.evaluate(()=>gameState.inventory[0]);await p.locator('[data-item-id="'+item.id+'"]').click();const before=await ledger(p),gold=await p.evaluate(()=>gameState.player.gold),price=await p.evaluate(id=>getInventorySellPrice(gameState.inventory.find(i=>i.id===id)),item.id);
   await p.getByRole('button',{name:/^出售 1 個/}).click();await p.locator('.pj-confirm').getByRole('button',{name:'取消',exact:true}).click();check(await ledger(p)===before,mode+' cancelled stack sale preserves quantity and gold');
   await p.getByRole('button',{name:/^出售 1 個/}).click();await fail(p);await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();check(await ledger(p)===before,mode+' failed stack sale rolls back original quantity');check(await p.evaluate(()=>storage.getItem('pixel_rpg_game_save')===sequenceDisk),mode+' failed sale preserves save');await restore(p);
   await p.locator('.pj-confirm').getByRole('button',{name:'重試',exact:true}).dblclick();check(await p.evaluate(({id,gold,price})=>gameState.player.gold===gold+price&&gameState.inventory.find(i=>i.id===id).quantity===2,{id:item.id,gold,price}),mode+' stack sale retry pays once and consumes one');
   const after=await ledger(p);await reload(p);check(await ledger(p)===after,mode+' sold stack persists across reload');
  });
  await runCase(mode,'daily milestone failure, sound, cancel, reload and double claim',async()=>{
   await visitService(p,'daily');await p.evaluate(()=>{gameState.dailyQuests.quests=['kill_5','kill_10','collect_equipment_5'].map(id=>({...DAILY_QUEST_POOL.find(q=>q.id===id),accepted:true,progress:999}));gameState.dailyQuests.completed=['kill_5','kill_10'];gameState.dailyQuests.totalCompleted=2;gameState.dailyQuests.rewardsClaimed={three:false,five:false};gameState.dailyQuests.refreshCount=3;gameState.dailyQuests.lastReset=Date.now();gameState.player.gold=10000;gameState.player.shards=0;gameState.player.exp=0;PixelJourney.refresh();});await save(p);
   await p.evaluate(async()=>{await PixelAudio.preload();});await p.clock.runFor(1000);
   const row=p.locator('[data-quest="collect_equipment_5"]');let before=await ledger(p);const sounds=await soundCount(p);
   await row.getByRole('button',{name:'領取報酬',exact:true}).click();await p.getByRole('button',{name:'取消',exact:true}).click();check(await ledger(p)===before,mode+' cancelled milestone claim does not grant quest or bonus');
   await row.getByRole('button',{name:'領取報酬',exact:true}).click();await fail(p);await p.getByRole('button',{name:'確認領取',exact:true}).click();
   check(await ledger(p)===before,mode+' failed third daily claim restores milestone and currencies');check(await p.evaluate(()=>storage.getItem('pixel_rpg_game_save')===sequenceDisk),mode+' failed daily milestone preserves save');
   const afterFailedSound=await soundCount(p);check(afterFailedSound===sounds,mode+' failed daily milestone emits no reward success sound',{before:sounds,after:afterFailedSound});
   await restore(p);await p.screenshot({path:path.join(out,mode+'-daily-failure.png')});await reload(p);
   check(await ledger(p)===before,mode+' reload retains pending third daily reward');await visitService(p,'daily');await p.evaluate(async()=>{await PixelAudio.preload();});await p.clock.runFor(1000);
   const retrySounds=await soundCount(p),reward=await p.evaluate(()=>gameState.dailyQuests.quests.find(q=>q.id==='collect_equipment_5').rewards);
   await row.getByRole('button',{name:'領取報酬',exact:true}).click();await p.getByRole('button',{name:'確認領取',exact:true}).dblclick();
   check(await p.evaluate(reward=>gameState.player.gold===10000+reward.gold+200&&gameState.player.shards===reward.shards+3&&gameState.dailyQuests.completed.length===3&&gameState.dailyQuests.totalCompleted===3&&gameState.dailyQuests.rewardsClaimed.three,reward),mode+' retry pays quest and three-completion milestone exactly once');
   check(await soundCount(p)===retrySounds+1,mode+' successful retry emits one reward sound');before=await ledger(p);await reload(p);await visitService(p,'daily');check(await ledger(p)===before,mode+' reopening completed daily board cannot repay milestone');
   check(await row.getByRole('button',{name:'領取報酬',exact:true}).count()===0,mode+' completed milestone has no repeat claim button');
   check(await p.locator('#pj-panel').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),mode+' daily transaction panel fits viewport');
  });
  await context.close();
 }
 check(!errors.length,'no browser runtime errors',errors);
}finally{await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,caseCount:cases.length,results:checks,cases,errors},null,2));}
assert.ok(cases.every(c=>c.ok)&&checks.every(c=>c.ok),'transaction sequence failures');console.log('PASS transaction sequences '+cases.length+' cases '+checks.length+' checks');}
main().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({error:e.stack,checks,cases,errors},null,2));process.exitCode=1;});
