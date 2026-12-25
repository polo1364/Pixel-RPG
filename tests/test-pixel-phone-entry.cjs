'use strict';
// 建立角色、出生技能、離線收益、自動整備、寶箱物品詳情：手機橫式放得下、看得清楚。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs'),{setup}=require('./test-pixel-treasure-browser.cjs'),{pickClass,showDifficulty}=require('./pixel-pager-helpers.cjs');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
const GOLD='rgb(255, 226, 172)';
(async()=>{const browser=await chromium.launch();try{
 await Promise.all([[932,430],[667,375],[1440,900]].map(async([width,height])=>{
  const phone=width<1000,at=width+'px ',page=await(await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone})).newPage();page.setDefaultTimeout(8000);page.on('dialog',d=>d.accept());
  await page.goto('http://127.0.0.1:8322');await page.click('#po-film-skip');await page.click('#new-game-btn');await page.fill('#character-name','雲遊四海的修行者');
  const box=s=>page.locator(s).evaluateAll(ns=>ns.filter(n=>n.checkVisibility()).map(n=>{const r=n.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right};}));
  if(phone){const area=(await box('#class-selection'))[0],cards=await box('#class-selection .class-choice-card');check(cards.filter(c=>c.top>=area.top-1&&c.bottom<=area.bottom+1).length>=6,at+'at least two rows of classes are visible');}
  await pickClass(page,'靈智真君');await showDifficulty(page);await page.mouse.move(1,1);await page.waitForTimeout(400);
  const shown=await page.evaluate(()=>{const n=document.querySelector('#px-creation-difficulty'),b=n.getBoundingClientRect();return {title:getComputedStyle(n.querySelector('h3')).color,picked:getComputedStyle(n.querySelector('button[aria-pressed=true]')).backgroundColor,fit:[...n.querySelectorAll('button,dd,.pxd-rules')].every(e=>{const r=e.getBoundingClientRect();return r.bottom<=b.bottom+1&&r.right<=b.right+1;})};});
  check(shown.title==='rgb(255, 226, 171)',at+'difficulty title is readable '+shown.title);check(shown.picked===GOLD,at+'chosen difficulty stands out '+shown.picked);check(shown.fit,at+'difficulty page needs no scrolling');
  await page.click('#confirm-character-btn');await page.locator('#skill-selection .pvp-skill-info').first().click();
  const info=await page.locator('#pvp-info').evaluate(n=>{const b=n.querySelector('#pvp-info-body');return {scroll:b.scrollHeight-b.clientHeight,bottom:n.getBoundingClientRect().bottom};});
  check(info.scroll<=2&&info.bottom<=height,at+'three birth skills fit one window '+JSON.stringify(info));
  await fresh(page);
  await page.evaluate(()=>{const r={modelVersion:2,offlineTime:27e6,offlineHours:7.5,goldReward:1284560,expReward:986540,timeCoefficient:.85,efficiencyCoefficient:1.12,bonusCoefficient:1.35,baseGoldPerHour:120000,baseExpPerHour:98000,efficiencyPercent:85,offlineGoldPercent:100};gameState.offline.pendingRewards=r;gameState.offline.rewardsClaimed=false;window.pendingOfflineRewards=r;});
  await visitService(page,'offline');const text=await page.locator('#pj-panel .pj-rewards').innerText();
  check(/靈石\s*\+1,284,560/.test(text)&&/離線\s*7\s*小時\s*30\s*分鐘/.test(text)&&!/NaN|undefined/.test(text),at+'offline totals read clearly '+text.slice(0,60));
  check((await page.locator('#pj-panel .pj-content').evaluate(n=>n.scrollHeight-n.clientHeight))<=2,at+'offline page fits without scrolling');
  await visitService(page,'autoGearSettings');const rules=await page.locator('#pj-panel .pa-rule').evaluateAll(ns=>ns.map(n=>({row:Math.round(n.getBoundingClientRect().height),copy:Math.round(n.querySelector('.pa-rule-copy').getBoundingClientRect().width),toggle:Math.round(n.querySelector('.pa-toggle').getBoundingClientRect().width)})));
  check(rules.length===4&&rules.every(r=>r.copy>r.toggle&&r.toggle<=140&&r.row<=130),at+'auto gear rules keep text wide and switches small '+JSON.stringify(rules));
  await page.evaluate(()=>PixelJourney.close());await setup(page,'reward',null,'village',true);await page.keyboard.press('e');await page.getByRole('button',{name:'開啟寶箱',exact:true}).click();await page.clock.runFor(4000);
  await page.locator('.pcs-stage:not(.is-playing) .pcs-card').first().click();
  check(await page.locator('.pcs-sheet .ptr-inspection').evaluate(n=>n.scrollHeight-n.clientHeight<=2),at+'chest item details fit without scrolling');
 }));
 console.log('PASS phone entry '+checks);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
