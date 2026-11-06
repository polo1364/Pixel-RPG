'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs');
const {names}=require('../js/pixel-save-slots.js');
const out=path.resolve(__dirname,'../tmp/year-simulation/offline-boundaries');fs.mkdirSync(out,{recursive:true});
const report={checks:[],roles:[],errors:[]},write=()=>fs.writeFileSync(path.join(out,process.env.YEAR_REPORT||'results.json'),JSON.stringify(report,null,2));
const check=(ok,label,evidence)=>report.checks.push({ok,label,...(evidence?{evidence}:{})});
(async()=>{const browser=await chromium.launch();try{
 for(const [i,name]of names.entries()){
  const context=await browser.newContext({viewport:i%2?{width:390,height:844}:{width:1440,height:900},isMobile:!!(i%2),hasTouch:!!(i%2),timezoneId:'Asia/Taipei'}),p=await context.newPage();p.on('dialog',d=>d.accept());p.on('pageerror',e=>report.errors.push(e.message));
  try{
   await fresh(p,name);const start=Date.parse('2027-02-01T08:00:00+08:00'),end=start+400*86400000;
   await p.clock.setSystemTime(new Date(start));await p.evaluate(()=>{recordOfflineTime();persistGameSnapshot({recordOfflineTime:false,silent:true});});
   await p.clock.setSystemTime(new Date(end));await p.evaluate(()=>checkOfflineRewards());await visitService(p,'offline');
   const receipt=await p.evaluate(()=>gameState.offline.pendingRewards);
   check(receipt.offlineHours===8&&receipt.offlineTime===400*86400000,name+' 400-day absence capped at eight hours', {hours:receipt.offlineHours,elapsed:receipt.offlineTime});
   await p.getByRole('button',{name:'領取全部離線收益',exact:true}).click();
   const claimed=await p.evaluate(()=>({count:gameState.offline.stats.claimCount,gold:gameState.offline.stats.totalGoldEarned,anchor:gameState.offline.lastOnlineTime}));
   check(claimed.count===1&&claimed.gold===receipt.goldReward,name+' real long-absence claim once');
   await p.clock.setSystemTime(new Date(start));await p.evaluate(()=>checkOfflineRewards());
   const rollback=await p.evaluate(()=>({anchor:gameState.offline.lastOnlineTime,pending:!!gameState.offline.pendingRewards}));
   check(rollback.anchor===claimed.anchor&&!rollback.pending,name+' clock rollback preserves offline anchor',{claimed,rollback});
   await p.clock.setSystemTime(new Date(end));await p.evaluate(()=>checkOfflineRewards());
   const replay=await p.evaluate(()=>({pending:!!gameState.offline.pendingRewards,count:gameState.offline.stats.claimCount,anchor:gameState.offline.lastOnlineTime}));
   check(!replay.pending&&replay.count===1,name+' returning to original date cannot mint duplicate offline receipt',replay);
   // The following real day must still generate normal rewards.
   if(!replay.pending){await p.clock.setSystemTime(new Date(end+86400000));await p.evaluate(()=>checkOfflineRewards());check(await p.evaluate(()=>gameState.offline.pendingRewards?.offlineHours===8),name+' real next day still earns capped rewards');}
   report.roles.push(name);write();
  }finally{await context.close();}
 }
 check(!report.errors.length,'no browser errors');report.status=report.checks.every(c=>c.ok)?'PASS':'FAIL';write();assert.equal(report.status,'PASS');console.log('PASS offline time boundaries '+report.checks.length);
}finally{await browser.close();}})().catch(e=>{report.failure=String(e.stack||e);write();console.error(e);process.exitCode=1;});
