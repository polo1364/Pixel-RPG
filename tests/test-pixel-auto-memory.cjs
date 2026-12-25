'use strict';
// 自動戰鬥的開關會沿用到下一場與下次開啟；雙方的傷害數字夠大、留在畫面內。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{field}=require('./pixel-encounter-helpers.cjs');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
(async()=>{const browser=await chromium.launch();try{await Promise.all([[932,430],[667,375],[1440,900]].map(async([width,height])=>{
 const phone=width<1000,at=width+'px ',p=await(await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone})).newPage();p.setDefaultTimeout(10000);p.on('dialog',d=>d.accept());const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const pressed=()=>p.locator('.atb-auto').getAttribute('aria-pressed');
 const start=async()=>{await field(p);await p.evaluate(()=>{const make=generateEnemy;generateEnemy=(...a)=>{generateEnemy=make;return Object.assign(make(...a),{hp:4000,maxHp:4000,atk:18,speed:100});};Object.assign(gameState.player,{maxHp:5000,hp:5000,ap:100,speed:100});if(!PixelBattle.encounter())throw Error('no battle');});};
 const finish=async()=>{await p.getByRole('button',{name:'認輸回村',exact:true}).click();await p.getByRole('button',{name:'確認認輸',exact:true}).click();await p.waitForFunction(()=>PixelBattle.phase==='result');await p.getByRole('button',{name:'返回青禾村',exact:true}).click();await p.waitForFunction(()=>!PixelBattle.active);};
 await fresh(p);await start();check(await pressed()==='false',at+'auto starts off');await p.click('.atb-auto');check(await pressed()==='true',at+'auto turns on');
 await p.evaluate(()=>{window.qaDamage=[];new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(!n.matches?.('.pb-damage'))return;const s=getComputedStyle(n),r=n.getBoundingClientRect();qaDamage.push({target:n.dataset.target,size:parseFloat(s.fontSize),inside:r.left>=-20&&r.right<=innerWidth+20&&r.top>=0&&r.bottom<=innerHeight});}))).observe(document.querySelector('.pb-arena'),{childList:true});});
 for(let i=0;i<150&&!(await p.evaluate(()=>['0','1'].every(t=>qaDamage.some(d=>d.target===t))));i++)await p.clock.runFor(200);
 const seen=await p.evaluate(()=>qaDamage);
 check(seen.some(d=>d.target==='0')&&seen.some(d=>d.target==='1'),at+'both sides show damage while auto plays '+JSON.stringify(seen.slice(0,3)));
 check(seen.every(d=>d.size>=(phone?28:38)&&d.inside),at+'damage numbers are large and on screen '+JSON.stringify(seen));
 await finish();await start();check(await pressed()==='true',at+'next battle keeps auto on');await finish();
 await p.reload();await p.click('#load-game-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await start();check(await pressed()==='true',at+'auto is remembered after reopening the game');
 await p.click('.atb-auto');check(await pressed()==='false',at+'auto turns off');await finish();await start();check(await pressed()==='false',at+'manual play is remembered too');
 check(!errors.length,at+'no page errors '+errors.join());
}));console.log('PASS auto memory '+checks);}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
