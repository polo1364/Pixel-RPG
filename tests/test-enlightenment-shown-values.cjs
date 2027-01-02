'use strict';
// 道途效果表顯示實際生效的數字（已乘修行成長倍率），與套用到屬性的加成相同；
// 像素版沒有讀取的丹道數值與各道效率要標尚未生效；頁首寫出悟道點來源。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pickClass}=require('./pixel-pager-helpers.cjs');
(async()=>{
 const browser=await chromium.launch();let checks=0;const ok=(c,l)=>{assert.ok(c,l);checks++;};
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());
  await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','悟道數值');
  await pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  const applied=await p.evaluate(()=>{const pl=gameState.player;pl.enlightenment=pl.enlightenment||{points:0,paths:{}};pl.enlightenment.paths=pl.enlightenment.paths||{};const zero=calculateCultivationProgressBonuses(pl);pl.enlightenment.paths.sword=1;const one=calculateCultivationProgressBonuses(pl);const raw=ENLIGHTENMENT_PATHS.sword.effects.filter(e=>e.level<=1).slice(-1)[0].bonus;return {scale:PLAYER_PROGRESSION_BALANCE.cultivationCombatScale,raw,got:Object.fromEntries(Object.keys(raw).map(k=>[k,Math.round(((one[k]||0)-(zero[k]||0))*100)/100]))};});
  await p.evaluate(()=>PixelServiceAccess.withContinuation('enlightenment',()=>PixelJourney.open('enlightenment')));await p.clock.runFor(400);
  ok((await p.locator('.pe-header').innerText()).includes('戰鬥勝利可得：該場歷練的一成'),'header says where enlightenment points come from');
  ok(await p.evaluate(async()=>(await (await fetch('js/game.js')).text()).includes('addEnlightenmentPoints(Math.floor(expReward * 0.1))')),'the stated source matches the victory settlement');
  await p.getByRole('button',{name:'五條道途'}).click();await p.clock.runFor(300);
  const table=async path=>{await p.locator(`[data-path=${path}]`).click();await p.clock.runFor(300);return {rows:await p.locator('.pe-effects tr').evaluateAll(rs=>rs.map(r=>[...r.children].map(c=>c.textContent))),text:await p.locator('.pe-path-body').innerText()};};
  const sword=await table('sword');
  ok(applied.scale>1&&Object.keys(applied.raw).length>0,'sword path has scaled stats: '+JSON.stringify(applied.raw));
  for(const [k,v] of Object.entries(applied.raw)){const want=Math.round(v*applied.scale*100)/100;
   ok(applied.got[k]===want,`${k} applied ${applied.got[k]} equals ${want}`);
   ok(sword.rows.some(r=>r[1]&&r[1].startsWith('+'+want)),`${k} table shows the applied value +${want}`);}
  ok(sword.text.includes('數值已含修行成長倍率')&&!sword.text.includes('以表列數值加成為準')&&!sword.text.includes('另計成長倍率'),'the two contradicting notes are gone');
  const alchemy=await table('alchemy');
  ok(alchemy.rows.filter(r=>r[0].includes('（尚未生效）')).length===alchemy.rows.length-1,'every alchemy row is marked inactive: '+alchemy.rows.map(r=>r[0]));
  ok(alchemy.text.includes('煉丹效率與煉丹成功率目前都不生效'),'alchemy warning says the whole path does nothing');
  await p.evaluate(()=>{gameState.player.enlightenment.paths.forging=19;gameState.player.enlightenment.paths.alchemy=19;gameState.player.enlightenment.paths.magic=4;PixelJourney.refresh();});await p.clock.runFor(300);
  const forging=await table('forging');
  ok(forging.rows.some(r=>r[0]==='鍛造效率（尚未生效）')&&forging.rows.some(r=>r[0]==='鍛造成功率'),'forging marks efficiency only: '+forging.rows.map(r=>r[0]));
  ok(forging.text.includes('鍛造成功率只用在法寶煉製'),'forging warning says where the success rate applies');
  ok(await p.evaluate(async()=>{const a=await (await fetch('js/pixel-artifacts.js')).text(),c=await (await fetch('js/pixel-crafting.js')).text();return a.includes('forgingSuccessRate')&&!c.includes('alchemySuccessRate');}),'artifacts read forging success; the pixel alchemy room does not read alchemy success');
  const magic=await table('magic');
  ok(magic.rows.some(r=>r[0]==='技能傷害（尚未生效）'),'magic skill damage still marked inactive');
  assert.deepEqual(errors,[]);checks++;
 }finally{await browser.close();}
 console.log('PASS enlightenment shown values '+checks);
})();
