'use strict';
// 輪迴碎片只有一種：舊存檔裡無盡塔獨立庫的輪迴碎片，載入時要併進迭代的輪迴碎片；之後入帳也進同一處。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
async function resume(p){await p.reload();await p.click('#po-film-skip').catch(()=>{});await p.waitForTimeout(500);const b=p.locator('#continue-game-btn, #load-game-btn').first();if(await b.count())await b.click().catch(()=>{});await p.waitForFunction(()=>window.PixelWorld?.active&&gameState.player?.name==='碎片合併',null,{timeout:20000});}
(async()=>{const browser=await chromium.launch();try{const c=await browser.newContext({viewport:{width:1440,height:900}}),p=await c.newPage(),errors=[];p.on('dialog',d=>d.dismiss());p.on('pageerror',e=>errors.push(e.message));await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','碎片合併');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
assert.equal(await p.evaluate(()=>{gameState.iteration.reincarnationShards=5;gameState.player.shardsByType={reincarnation:12,dragon:3};return persistGameSnapshot({recordOfflineTime:false,silent:true});}),true,'old-style save written');
await resume(p);
assert.deepEqual(await p.evaluate(()=>[gameState.iteration.reincarnationShards,gameState.player.shardsByType.reincarnation,gameState.player.shardsByType.dragon]),[17,0,3],'load merges stray reincarnation shards once');
await p.evaluate(()=>{addAnyMaterial('reincarnation',4);addShardToInventory('reincarnation',2);});
assert.deepEqual(await p.evaluate(()=>[gameState.iteration.reincarnationShards,gameState.player.shardsByType.reincarnation]),[23,0],'new grants go to the exchangeable pool');
assert.equal(await p.evaluate(()=>persistGameSnapshot({recordOfflineTime:false,silent:true})),true);await resume(p);
assert.equal(await p.evaluate(()=>gameState.iteration.reincarnationShards),23,'second load does not add again');
assert.deepEqual(errors,[],'no runtime errors');console.log('PASS reincarnation shard merge 5');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
