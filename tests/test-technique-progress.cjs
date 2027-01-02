'use strict';
// 功法能真的修上去：每層費用 50×品階×層數；擊敗區域魔尊給 30 功法點數與 1 份突破材料；
// 區域資格看到過的最遠區域；命中率有上限提示；手機橫式書架每屏整列顯示、書卷一屏看完。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pickClass}=require('./pixel-pager-helpers.cjs');
const start=async(browser,width,height,mobile)=>{const c=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());
 await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','功法進度');
 await pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);return {p,errors,c};};
const openPage=async p=>{await p.evaluate(()=>PixelServiceAccess.withContinuation('techniques',()=>PixelJourney.open('techniques')));await p.clock.runFor(400);};
(async()=>{
 const browser=await chromium.launch();let checks=0;const ok=(c,l)=>{assert.ok(c,l);checks++;};
 try{
  const {p,errors}=await start(browser,1440,900,false);
  const costs=await p.evaluate(()=>{const l=CultivationContent.techniques,sum=a=>a.reduce((x,y)=>x+y,0);return {t1:l.find(e=>e.tier===1).costs,s1:sum(l.find(e=>e.tier===1).costs),s5:sum(l.find(e=>e.tier===5).costs),all:l.every(e=>e.costs.every((c,i)=>c===50*e.tier*(i+1)))};});
  ok(costs.all&&costs.t1[0]===50&&costs.t1[9]===500,'every layer costs 50 x tier x layer: '+costs.t1);
  ok(costs.s1===2750&&costs.s5===13750,`tier 1 full ${costs.s1}, tier 5 full ${costs.s5}`);
  const boss=await p.evaluate(()=>{const pl=gameState.player,pts=()=>CultivationSystem.reconcilePlayer(pl).cultivationPoints,out=[];pl.cultivationCatalysts={};
   const before=pts();grantRegionBossTechniqueReward({isBoss:false,regionId:REGIONS[0].id});grantRegionBossTechniqueReward({isBoss:true});out.push(pts()-before,Object.keys(pl.cultivationCatalysts).length);
   for(const i of [0,2,3,5,6,REGIONS.length-1]){const b=pts();grantRegionBossTechniqueReward({isBoss:true,regionId:REGIONS[i].id});out.push(pts()-b);}
   return {out,held:pl.cultivationCatalysts,regions:REGIONS.length};});
  ok(boss.out[0]===0&&boss.out[1]===0,'non-boss or region-less enemies give nothing');
  ok(boss.out.slice(2).every(v=>v===30),'each region boss gives 30 points: '+boss.out.slice(2));
  ok(boss.held.cf_catalyst_1_minor===2&&boss.held.cf_catalyst_2_major===2&&boss.held.cf_catalyst_3_perfect===2,`regions 1-3, 4-6, 7+ drop the three catalysts (${boss.regions} regions): `+JSON.stringify(boss.held));
  ok(await p.evaluate(async()=>(await (await fetch('js/game.js')).text()).includes('recordRegionBossCompletion(enemy);grantRegionBossTechniqueReward(enemy);')),'victory settlement calls the boss reward once');
  const climb=await p.evaluate(()=>{const pl=gameState.player,e=CultivationContent.techniques.find(e=>e.tier===1),s=JSON.parse(JSON.stringify(CultivationSystem.reconcilePlayer(pl)));s.techniqueLevels[e.id]=3;s.cultivationPoints=5000;CultivationSystem.reconcilePlayer(pl,s);
   pl.cultivationCatalysts={};const blocked=CultivationExpandedUI.upgrade(e.id,{native:true});pl.cultivationCatalysts={cf_catalyst_1_minor:1,cf_catalyst_2_major:1,cf_catalyst_3_perfect:1};const levels=[];for(let i=0;i<7;i++){const r=CultivationExpandedUI.upgrade(e.id,{native:true});levels.push(r.ok?r.state.techniqueLevels[e.id]:r.reason);}
   return {blocked:blocked.reason,levels,left:pl.cultivationCatalysts,points:CultivationSystem.reconcilePlayer(pl).cultivationPoints};});
  ok(climb.blocked==='milestone','layer 4 still needs the catalyst: '+climb.blocked);
  ok(climb.levels.join()==='4,5,6,7,8,9,10','with boss drops a technique reaches layer 10: '+climb.levels);
  ok(Object.values(climb.left).every(v=>v===0)&&climb.points===5000-(2750-300),'catalysts and points are spent once: '+JSON.stringify(climb.left)+' '+climb.points);
  const region=await p.evaluate(()=>{const pl=gameState.player,e=CultivationContent.techniques.find(e=>e.tier===3),realms=CULTIVATION_REALMS;pl.cultivation.realm=realms[realms.length-1].id;const s=JSON.parse(JSON.stringify(CultivationSystem.reconcilePlayer(pl)));s.cultivationPoints=5000;CultivationSystem.reconcilePlayer(pl,s);
   gameState.region=0;gameState.stats.maxRegion=0;const locked=CultivationExpandedUI.upgrade(e.id,{native:true});gameState.stats.maxRegion=e.region;const open=CultivationExpandedUI.upgrade(e.id,{native:true});
   return {need:e.region,locked:locked.reason,open:open.ok,text:CultivationSystem.getUnlockStatus(e,{realm:pl.cultivation.realm,region:0}).reason};});
  ok(region.locked==='locked'&&region.open===true,`reaching region ${region.need+1} once keeps tier 3 open after going back to region 1`);
  ok(region.text.includes('需要到過區域')&&!region.text.includes('完成'),'lock reason says reached, not completed: '+region.text);
  const soul=await p.evaluate(()=>{const e=CultivationContent.techniques.find(e=>e.tier===1&&'accuracy' in e.effects[0].bonus);return e.name;});
  await openPage(p);await p.locator('.pj-content button',{hasText:soul}).first().click();await p.clock.runFor(400);
  let text=await p.locator('.pg-book').innerText();
  ok(text.includes('命中率戰鬥中最多只算 35%')&&!text.includes('已達上限'),'accuracy cap is explained before reaching it');
  const rules=await p.locator('.pg-rules').evaluate(n=>n.textContent);
  ok(rules.includes('擊敗區域魔尊')&&rules.includes('50 × 品階 × 層數'),'rules name the point and material sources');
  await p.evaluate(()=>{const pl=gameState.player,s=JSON.parse(JSON.stringify(CultivationSystem.reconcilePlayer(pl)));CultivationContent.techniques.filter(e=>'accuracy' in e.effects[0].bonus&&e.tier<=2).forEach(e=>s.techniqueLevels[e.id]=9);CultivationSystem.reconcilePlayer(pl,s);recalculateStats();PixelJourney.refresh();});await p.clock.runFor(400);
  text=await p.locator('.pg-book').innerText();
  ok(await p.evaluate(()=>gameState.player.accuracy>=35)&&text.includes('已達上限，再升的命中率無效'),'at the cap the book warns further accuracy is wasted');
  assert.deepEqual(errors,[]);checks++;
  const m=await start(browser,844,390,true);
  await m.p.evaluate(()=>{const pl=gameState.player,l=CultivationContent.techniques,s=JSON.parse(JSON.stringify(CultivationSystem.reconcilePlayer(pl)));s.techniqueLevels[l[0].id]=3;s.cultivationPoints=500;CultivationSystem.reconcilePlayer(pl,s);});
  await openPage(m.p);
  const shelf=await m.p.evaluate(()=>{const box=document.querySelector('.pg-books').getBoundingClientRect(),cards=[...document.querySelectorAll('.pg-books > button')].map(n=>n.getBoundingClientRect());const inside=cards.filter(r=>r.top>=box.top-1&&r.bottom<=box.bottom+1),partial=cards.filter(r=>r.bottom>box.top+1&&r.top<box.bottom-1&&!(r.top>=box.top-1&&r.bottom<=box.bottom+1));const clipped=[...document.querySelectorAll('.pg-books > button')].slice(0,9).filter(n=>[...n.children].some(c=>{const r=c.getBoundingClientRect(),b=n.getBoundingClientRect();return r.bottom>b.bottom+1||r.top<b.top-1;})).length;return {inside:inside.length,partial:partial.length,bottom:Math.round(box.bottom),clipped,top:Math.round(document.querySelector('.pg-top').getBoundingClientRect().height)};});
  ok(shelf.inside===9&&shelf.partial===0&&shelf.bottom<=390,'landscape shelf shows nine whole cards and no half card: '+JSON.stringify(shelf));
  ok(shelf.clipped===0&&shelf.top<=56,'card text stays inside its card and the header is one row');
  await m.p.locator('.pg-books > button').first().click();await m.p.clock.runFor(400);
  const book=await m.p.evaluate(()=>{const b=s=>Math.round(document.querySelector(s).getBoundingClientRect().bottom);return {study:b('.pg-study'),mark:b('.pg-mark'),effects:b('.pg-effects')};});
  ok(book.study<=390&&book.mark<=390&&book.effects<=390,'landscape book fits effects and both buttons on one screen: '+JSON.stringify(book));
  assert.deepEqual(m.errors,[]);checks++;
 }finally{await browser.close();}
 console.log('PASS technique progress '+checks);
})();
