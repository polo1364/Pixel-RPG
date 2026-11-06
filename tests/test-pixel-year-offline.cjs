'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs');
const roles=require('../js/pixel-save-slots.js').names;
const out=path.resolve(__dirname,'../tmp/year-simulation/offline');fs.mkdirSync(out,{recursive:true});
const DAY=86400000,base=Date.parse('2027-02-01T08:00:00+08:00'),days=400;
const report={start:new Date(base).toISOString(),days,seed:41729,roles:[],checks:0,errors:[],limits:['400 daily offline/claim cycles per class, actual production rewards; no natural combat balance inference.','Date advances without running idle timers for 24 hours. Sold excess items using production sellInventoryItem.','Disposable Chromium with Asia/Taipei; selected reloads and mobile viewport coverage.']};
const file=path.join(out,process.env.YEAR_REPORT||'results.json'),write=()=>fs.writeFileSync(file,JSON.stringify(report,null,2));
function check(ok,label){assert.ok(ok,label);report.checks++;}
async function installRandom(p,seed){await p.evaluate(seed=>{window.yearSeed=seed;Math.random=()=>{yearSeed=(Math.imul(yearSeed,1664525)+1013904223)>>>0;return yearSeed/4294967296;};},seed);}
(async()=>{const browser=await chromium.launch();try{
 for(const [index,role]of roles.entries()){
  const mobile=index%2===1,context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,timezoneId:'Asia/Taipei'}),p=await context.newPage();
  const row={role,completedDays:0,reloads:0,failedSaveRetries:0,sold:0};report.roles.push(row);p.on('dialog',d=>d.accept());p.on('pageerror',e=>report.errors.push(role+': '+e.message));
  try{
   await fresh(p,role);await p.clock.setSystemTime(new Date(base));await installRandom(p,report.seed+index);
   await p.evaluate(()=>{gameState.autoEquipment.enabled=false;gameState.autoEquipment.autoSalvage=false;gameState.autoPotionConfig.enabled=false;recordOfflineTime();if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('Initial save');});
   for(let day=1;day<=days;day++){
    await p.clock.setSystemTime(new Date(base+day*DAY));
    await p.evaluate(()=>checkOfflineRewards());
    if(day===1||day%50===1)await visitService(p,'offline');
    const result=await p.evaluate(({day,index})=>{
     const s=gameState,r=s.offline.pendingRewards;if(!r)throw Error('Missing daily receipt '+day);
     const check=(v,name)=>{if(!v)throw Error('day '+day+' '+name);};
     check(r.offlineHours===8,'eight-hour cap');check(r.expReward<=r.twoLevelExpCap,'two-level XP cap');
     const ledger=()=>JSON.stringify([gameState.player.gold,gameState.player.exp,gameState.player.level,gameState.player.shards,gameState.inventory,gameState.offline.stats,gameState.offline.pendingRewards]);
     if(day%40===0){const before=ledger(),disk=localStorage.getItem(PixelSaveSlots.KEY),put=storage.setItem;storage.setItem=()=>{throw Error('Year simulation write failure');};try{check(claimOfflineRewards({keepModal:true})===false,'failed save rejected');check(ledger()===before,'failed save restores receipt and resources');check(localStorage.getItem(PixelSaveSlots.KEY)===disk,'failed save preserves disk');}finally{storage.setItem=put;}}
     const gold=gameState.player.gold,stats={...gameState.offline.stats},offlineTime=gameState.offline.totalOfflineTime;
     check(claimOfflineRewards({keepModal:true})===true,'actual claim succeeds');
     check(gameState.player.gold===gold+r.goldReward,'gold exactly once');check(gameState.offline.stats.claimCount===stats.claimCount+1,'claim count exactly once');
     check(gameState.offline.stats.totalGoldEarned===stats.totalGoldEarned+r.goldReward,'lifetime gold matches ledger');
     check(gameState.offline.stats.totalExpEarned===stats.totalExpEarned+r.expReward,'lifetime experience matches ledger');
     check(gameState.offline.totalOfflineTime===offlineTime+r.offlineTime,'lifetime offline time matches ledger');
     check(claimOfflineRewards({keepModal:true})===false,'duplicate claim refused');
     check(!gameState.offline.pendingRewards&&gameState.offline.rewardsClaimed,'receipt cleared');
     let sold=0;while(gameState.inventory.length>12){const item=gameState.inventory.find(i=>getInventorySellPrice(i)>0);check(!!item,'saleable inventory available');check(!!sellInventoryItem(item.id,item.quantity||1),'production inventory sale');sold++;}
     const finite=(v,path)=>{if(typeof v==='number')check(Number.isFinite(v),'finite '+path);else if(v&&typeof v==='object')for(const[k,x]of Object.entries(v))finite(x,path+'.'+k);};finite(gameState,'state');
     check(gameState.player.gold>=0&&gameState.player.hp>0&&gameState.player.hp<=gameState.player.maxHp,'resource bounds');
     recordOfflineTime();check(persistGameSnapshot({recordOfflineTime:false,silent:true}),'end-of-day save');
     return {sold,level:gameState.player.level,gold:gameState.player.gold,claimCount:gameState.offline.stats.claimCount,seed:yearSeed,saveBytes:localStorage.getItem(PixelSaveSlots.KEY).length};
    },{day,index});
    report.checks+=13+(day%40===0?3:0);row.completedDays=day;row.sold+=result.sold;row.final=result;if(day%40===0)row.failedSaveRetries++;
    if(day%50===0){
     const before=await p.evaluate(()=>JSON.stringify([gameState.player.class,gameState.player.gold,gameState.player.level,gameState.offline.stats,gameState.offline.totalOfflineTime]));
     await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);await installRandom(p,result.seed);row.reloads++;
     check(await p.evaluate(expected=>JSON.stringify([gameState.player.class,gameState.player.gold,gameState.player.level,gameState.offline.stats,gameState.offline.totalOfflineTime])===expected,before),role+' reload preserves annual ledger '+day);
     write();console.log(role+' offline day '+day);
    }
   }
   const cap=await p.evaluate(()=>{const snapshot=createOfflineCombatSnapshot();return [OfflineRewardModel.calculateBudget(snapshot,8*3600000),OfflineRewardModel.calculateBudget(snapshot,400*86400000)];});
   assert.deepEqual(cap[0],cap[1],role+' one 400-day absence still grants only eight hours');report.checks++;
   check(row.final.claimCount===400,role+' exactly 400 settled days');row.status='PASS';write();
  }finally{await context.close();}
 }
 check(report.errors.length===0,'no browser errors');report.status='PASS';write();console.log('PASS year offline '+report.roles.length+' roles / '+days+' days');
}finally{await browser.close();}})().catch(e=>{report.status='FAIL';report.failure=String(e.stack||e);write();console.error(e);process.exitCode=1;});
