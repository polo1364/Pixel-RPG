'use strict';
// 命格在建立角色時就定案，領悟只是揭曉：領悟前的存檔不論還原幾次，抽到的都是同一個。
// 沒有 fateMingge 欄位的舊存檔，改用角色名、職業、靈根算出固定結果。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pickClass}=require('./pixel-pager-helpers.cjs');
(async()=>{
 const browser=await chromium.launch();let checks=0;const ok=(c,l)=>{assert.ok(c,l);checks++;};
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());
  await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','命數測試');
  await pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  const born=await p.evaluate(()=>({fate:gameState.player.fateMingge,valid:!!MINGGE_DATA[gameState.player.fateMingge],mingge:gameState.player.mingge??null}));
  ok(born.valid&&born.mingge===null,'new character has a hidden fate and no revealed mingge: '+born.fate);
  const snapshot=async()=>p.evaluate(()=>{saveGame();const keys={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);keys[k]=localStorage.getItem(k);}sessionStorage.setItem('__backup',JSON.stringify(keys));});
  const restore=async()=>{await p.evaluate(()=>{const keys=JSON.parse(sessionStorage.getItem('__backup'));localStorage.clear();for(const[k,v]of Object.entries(keys))localStorage.setItem(k,v);window.saveGame=()=>{};window.onbeforeunload=null;});
   await p.reload();await p.click('#po-film-skip').catch(()=>{});await p.waitForTimeout(500);const b=p.locator('#continue-game-btn, #load-game-btn').first();if(await b.count())await b.click().catch(()=>{});await p.waitForFunction(()=>window.PixelWorld?.active&&gameState.player?.name==='命數測試',null,{timeout:20000});};
  const draw=()=>p.evaluate(()=>{const before=gameState.player.mingge??null;obtainMingge();return [before,gameState.player.mingge,gameState.player.minggeLevel];});
  await snapshot();
  const rounds=[];for(let i=0;i<4;i++){rounds.push(await draw());await restore();}
  ok(rounds.every(r=>r[0]===null),'each restore really went back to before the reveal');
  ok(rounds.every(r=>r[1]===born.fate&&r[2]===1),'restoring the save always reveals the same mingge: '+rounds.map(r=>r[1]));
  ok(await p.evaluate(f=>gameState.player.fateMingge===f,born.fate),'fate survives save and reload');
  // 舊存檔：沒有 fateMingge。
  await p.evaluate(()=>{window.saveGame=window.saveGame;delete gameState.player.fateMingge;});
  const legacy=await p.evaluate(()=>{const out=[];for(let i=0;i<4;i++){gameState.player.mingge=null;gameState.player.minggeLevel=0;obtainMingge();out.push(gameState.player.mingge);}gameState.player.mingge=null;const name=gameState.player.name;gameState.player.name='另一個名字';const other=resolveFateMingge();gameState.player.name=name;return {out,other,valid:out.every(x=>MINGGE_DATA[x])};});
  ok(legacy.valid&&new Set(legacy.out).size===1,'legacy save without the field still gets one fixed mingge: '+legacy.out);
  const spread=await p.evaluate(()=>{const name=gameState.player.name,seen=new Set();for(let i=0;i<200;i++){gameState.player.name='測試'+i;seen.add(resolveFateMingge());}gameState.player.name=name;return seen.size;});
  ok(spread===await p.evaluate(()=>Object.keys(MINGGE_DATA).length),'legacy fallback can reach every mingge: '+spread);
  const born2=await p.evaluate(()=>{const seen=new Set(),pl=gameState.player,root=pl.spiritRoot,q=pl.spiritRootQuality;for(let i=0;i<300;i++){pl.spiritRoot=null;delete pl.fateMingge;pl.mingge=null;detectSpiritRoot({deferStats:true});seen.add(pl.fateMingge);}pl.spiritRoot=root;pl.spiritRootQuality=q;recalculateStats();return seen.size;});
  ok(born2===10,'new characters can be born with any of the ten: '+born2);
  await p.evaluate(()=>{gameState.player.mingge=null;gameState.player.minggeLevel=0;PixelServiceAccess.withContinuation('destiny',()=>PixelJourney.open('destiny'));});await p.clock.runFor(500);
  const text=await p.locator('.pj-content').innerText();
  ok(text.includes('揭曉與生俱來的命格')&&!text.includes('隨機獲得'),'destiny page no longer promises a random draw');
  assert.deepEqual(errors,[]);checks++;
 }finally{await browser.close();}
 console.log('PASS fate mingge '+checks);
})();
