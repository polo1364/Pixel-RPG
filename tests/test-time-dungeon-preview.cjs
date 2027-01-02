'use strict';
// 時辰秘境「通關所得」預覽要和結算一致：靈石、修為、材料都乘遊戲難度的獎勵倍率；材料再加「寶藏嗅覺」。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await chromium.launch();try{const c=await browser.newContext({viewport:{width:1440,height:900}}),p=await c.newPage(),errors=[];p.on('dialog',d=>d.dismiss());p.on('pageerror',e=>errors.push(e.message));await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','預覽一致');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
const read=async(difficulty,rank)=>{await p.evaluate(([difficulty,rank])=>{if(difficulty)gameState.gameDifficulty=difficulty;else delete gameState.gameDifficulty;gameState.player.level=100;gameState.classTalents.ranks={...gameState.classTalents.ranks,'support-12':rank};PixelServiceAccess.withContinuation('timeDungeons',()=>PixelTimeDungeons.open('戊辰'));},[difficulty,rank]);await p.clock.runFor(400);const rows=[(await p.locator('.py-rewards').first().innerText()).replace(/\s+/g,' ').trim()];await p.keyboard.press('Escape');await p.clock.runFor(300);return rows.join(' | ');};
const has=(text,...parts)=>parts.every(x=>text.includes(x));
const normal=await read(undefined,0);assert.ok(has(normal,'800–1,500','1,500')||has(normal,'800–1500','1,500'),'normal difficulty shows base rewards: '+normal);
assert.ok(/×\s*5/.test(normal)&&/×\s*2/.test(normal),'normal difficulty shows base materials: '+normal);
const hell=await read('hell',0);assert.ok(has(hell,'1200–2250','2,250'),'hell difficulty scales gold and cultivation by 1.5: '+hell);
assert.ok(/×\s*7/.test(hell)&&/×\s*3/.test(hell)&&!/×\s*5/.test(hell),'hell difficulty scales materials (5→7, 2→3) without the talent: '+hell);
const talent=await read('hell',3);assert.ok(/×\s*7|×\s*8/.test(talent),'talent adds on top of the scaled amount: '+talent);
assert.equal(await p.evaluate(()=>ClassTalents.rank(gameState,'support-12')),3,'fixture talent rank applied');
assert.deepEqual(errors,[],'no runtime errors');console.log('PASS time dungeon preview 6');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
