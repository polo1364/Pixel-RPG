'use strict';
// 打贏天劫但突破失敗：下次突破率 +15%，可累加；打輸不累加；突破成功歸零；累加值隨存檔保存。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await chromium.launch();try{const c=await browser.newContext({viewport:{width:1440,height:900}}),p=await c.newPage(),errors=[];p.on('dialog',d=>d.dismiss());p.on('pageerror',e=>errors.push(e.message));await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','劫保底');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
const r=await p.evaluate(()=>{
    const cult=gameState.player.cultivation,ctx={currentRealm:'qi_refining',nextRealm:'foundation',successRate:30,attributeBonus:1},random=Math.random,out={};
    out.start=tribulationPityBonus();
    cult.cultivationExp=1000;Math.random=()=>.99;
    out.fail1=[settleTribulation('victory',ctx),cult.breakthroughPity,tribulationPityBonus(),cult.cultivationExp,cult.realm];
    out.fail2=[settleTribulation('victory',ctx),cult.breakthroughPity,tribulationPityBonus()];
    settleTribulation('defeat',ctx);out.defeat=[cult.breakthroughPity,tribulationPityBonus()];
    out.rates=[0,1,2,3,4,5].map(n=>calculateTribulationSuccessRate(30,n*15,0));
    out.saved=persistGameSnapshot({recordOfflineTime:false,silent:true});Math.random=random;return out;});
assert.equal(r.start,0,'no bonus before any failure');
assert.deepEqual(r.fail1,[false,1,15,500,'qi_refining'],'won fight but failed roll adds 15% and still halves cultivation');
assert.deepEqual(r.fail2,[false,2,30],'bonus stacks');
assert.deepEqual(r.defeat,[2,30],'losing the fight does not add to the bonus');
assert.deepEqual(r.rates,[30,45,60,75,90,100],'30% base is guaranteed on the sixth won fight');
assert.equal(r.saved,true);await p.reload();await p.click('#po-film-skip').catch(()=>{});await p.waitForTimeout(500);const b=p.locator('#continue-game-btn, #load-game-btn').first();if(await b.count())await b.click().catch(()=>{});await p.waitForFunction(()=>window.PixelWorld?.active&&gameState.player?.name==='劫保底',null,{timeout:20000});
assert.equal(await p.evaluate(()=>tribulationPityBonus()),30,'bonus survives save and reload');
const ok=await p.evaluate(()=>{const random=Math.random;Math.random=()=>.01;const done=settleTribulation('victory',{currentRealm:'qi_refining',nextRealm:'foundation',successRate:30,attributeBonus:1});Math.random=random;return [done,gameState.player.cultivation.realm,gameState.player.cultivation.breakthroughPity,tribulationPityBonus()];});
assert.deepEqual(ok,[true,'foundation',0,0],'success clears the bonus');
assert.deepEqual(errors,[],'no runtime errors');console.log('PASS tribulation pity 8');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
