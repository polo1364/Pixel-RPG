'use strict';
const {visitService}=require('./pixel-service-test-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/companions-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(v,t){assert.ok(v,t);results.push(t);}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  let nativeDialogs=0;p.on('dialog',async d=>{nativeDialogs++;await d.dismiss();});
  await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());/* 時鐘須先於頁面載入安裝，否則遊戲的 1 秒與 10 秒計時器仍照真實時間跑，會在存底與比對之間改動狀態。 */await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','旅伴驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)));
  const tab=name=>p.locator('.pt-tabs').getByRole('button',{name,exact:true}).click();
  const gear=id=>p.locator('.pt-gear-row[data-gear="'+id+'"]');
  const execute=()=>p.locator('.pt-confirm').getByRole('button',{name:'確認執行',exact:true}).dblclick();
  const done=()=>p.locator('.pt-confirm').getByRole('button',{name:'完成',exact:true}).click();
  await visitService(p,'companions');
  check(await p.locator('#pj-panel[data-screen=companions]').isVisible(),mode+' travel menu opens native companions');check(await p.locator('.pt-empty').isVisible(),mode+' empty party has acquisition guidance');
  await p.keyboard.press('Escape');await p.click('#pw-bag');await p.locator('.pj-bag-grid button').filter({hasText:'出生禮包'}).click();await p.getByRole('button',{name:'使用物品',exact:true}).click();await p.getByRole('button',{name:'整理行囊',exact:true}).click();await visitService(p,'companions');await tab('旅伴名冊');
  check(await p.locator('.pt-roster-row').count()>0,mode+' original starter companions appear');
  await p.locator('.pt-filters').getByRole('button',{name:'十二生肖',exact:true}).click();check(await p.locator('.pt-roster-row').count()===12,mode+' all twelve original companions visible');
  check(await p.locator('.pt-roster-row img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));return imgs.every(i=>i.naturalWidth>0);}),mode+' all companion portraits load');
  await p.evaluate(()=>{
   gameState.companions={owned:['rat',{id:'sheep',level:5,exp:28,expToNext:152},{id:'ox',level:1,exp:0,expToNext:100}],active:'rat',equipment:{},zodiacEquipment:{},ownedEquipment:Object.values(ZODIAC_EQUIPMENT).filter(e=>['rat','sheep','ox'].includes(e.zodiac)).map(e=>({id:e.id,level:1})),shards:200,cooldowns:{},migrated:true};initCompanionSystem();recalculateStats();saveGame();PixelJourney.refresh();
  });
  check(await p.evaluate(()=>typeof gameState.companions.owned[0]==='object'&&gameState.companions.owned[0].level===1),mode+' legacy string companion normalizes without losing ownership');
  await tab('行裝庫');
  for(const id of ['rat_glasses','rat_charm','rat_crown']){await gear(id).click();await p.getByRole('button',{name:'裝配行裝',exact:true}).click();await p.getByRole('button',{name:'‹ 返回行裝庫',exact:true}).click();}
  await tab('同行整備');check(await p.locator('.pt-loadout .pt-equipped').count()===3&&await p.locator('.pt-set.is-active').count()===1,mode+' three rat pieces form original set');
  await p.screenshot({path:path.join(out,mode+'-company.png')});
  const before=await p.evaluate(()=>JSON.stringify(gameState.companions.equipment));await p.getByRole('button',{name:'讓旅伴休息',exact:true}).click();
  check(await p.evaluate(x=>gameState.companions.active===null&&JSON.stringify(gameState.companions.equipment)===x,before),mode+' resting preserves all loadouts');
  await tab('旅伴名冊');await p.locator('[data-companion=sheep]').click();await p.getByRole('button',{name:'邀請同行',exact:true}).click();
  check(await p.evaluate(()=>gameState.companions.active==='sheep'),mode+' selected companion becomes active');check(await p.getByRole('button',{name:'解除靈契 · 50 碎片',exact:true}).isDisabled(),mode+' active companion cannot be decomposed');
  await p.screenshot({path:path.join(out,mode+'-roster.png')});await tab('行裝庫');
  await gear('rat_glasses').click();check(await p.getByRole('button',{name:/^分解 ·/}).isDisabled(),mode+' inactive companion equipped gear is still protected from salvage');await p.getByRole('button',{name:'‹ 返回行裝庫',exact:true}).click();
  await p.evaluate(()=>{gameState.companions.equipment.sheep={accessory:'sheep_wool'};PixelJourney.refresh();});await gear('sheep_wool').click();await p.getByRole('button',{name:'卸下行裝',exact:true}).click();
  check(await p.evaluate(()=>gameState.companions.equipment.sheep.accessory===null),mode+' legacy sheep gear in old accessory slot can be unequipped');await p.getByRole('button',{name:'‹ 返回行裝庫',exact:true}).click();
  for(const id of ['sheep_wool','sheep_bell','sheep_jade']){await gear(id).click();await p.getByRole('button',{name:'裝配行裝',exact:true}).click();await p.getByRole('button',{name:'‹ 返回行裝庫',exact:true}).click();}
  await tab('同行整備');check(await p.locator('.pt-set.is-active').count()===1&&await p.evaluate(()=>gameState.companions.equipment.sheep.weapon==='sheep_wool'&&gameState.companions.equipment.sheep.armor==='sheep_bell'&&gameState.companions.equipment.sheep.accessory==='sheep_jade'),mode+' sheep uses distinct slots and activates its set');
  await tab('行裝庫');await gear('sheep_wool').click();const bonus=await p.evaluate(()=>getCompanionEquipmentCombo().hp);await p.getByRole('button',{name:/^升級 ·/}).click();await execute();
  check(await p.evaluate(()=>gameState.companions.shards===170&&gameState.companions.ownedEquipment.find(e=>e.id==='sheep_wool').level===2&&gameState.companions.zodiacEquipment.sheep_wool.level===2),mode+' double-click upgrade consumes original thirty shards once');
  check(await p.evaluate(b=>getCompanionEquipmentCombo().hp>b,bonus),mode+' upgraded equipment immediately affects original bonus calculation');check(await p.locator('.pt-actions button:enabled').count()===0,mode+' completed receipt blocks stale actions');await done();
  await p.evaluate(()=>{gameState.companions.shards=0;PixelJourney.refresh();});check(await p.getByRole('button',{name:/^升級 ·/}).isDisabled(),mode+' insufficient shards disable upgrade');
  await p.evaluate(()=>{gameState.companions.shards=170;saveGame();window.put=storage.setItem;window.beforeCompanion=JSON.stringify(gameState.companions);window.storedCompanion=storage.getItem('pixel_rpg_game_save');storage.setItem=()=>{throw Error('QA companion save failure');};PixelJourney.refresh();});
  await p.getByRole('button',{name:/^升級 ·/}).click();await execute();
  check(await p.locator('.pt-confirm').innerText().then(t=>t.includes('存檔失敗')),mode+' failed save is reported');check(await p.evaluate(()=>JSON.stringify(gameState.companions)===beforeCompanion&&storage.getItem('pixel_rpg_game_save')===storedCompanion),mode+' failed upgrade restores equipment levels fragments and stored bytes');
  await p.evaluate(()=>{storage.setItem=put;});await p.getByRole('button',{name:'返回重試',exact:true}).click();
  await p.getByRole('button',{name:'卸下行裝',exact:true}).click();await p.getByRole('button',{name:/^分解 ·/}).click();await p.locator('.pt-confirm').getByRole('button',{name:'取消',exact:true}).click();check(await p.evaluate(()=>gameState.companions.ownedEquipment.some(e=>e.id==='sheep_wool')),mode+' cancel gear salvage preserves item');
  await p.getByRole('button',{name:/^分解 ·/}).click();await execute();check(await p.evaluate(()=>!gameState.companions.ownedEquipment.some(e=>e.id==='sheep_wool')&&!gameState.companions.zodiacEquipment.sheep_wool&&gameState.companions.shards===175),mode+' gear salvage grants original five fragments once and clears cached equipment');await done();
  await gear('ox_shield').click();check(await p.getByRole('button',{name:'裝配行裝',exact:true}).isDisabled(),mode+' mismatched active companion cannot equip gear');
  await p.evaluate(()=>{gameState.companions.ownedEquipment.find(e=>e.id==='ox_shield').level=10;PixelJourney.refresh();});check(await p.getByRole('button',{name:'已達 10 級',exact:true}).isDisabled(),mode+' equipment level cap is preserved');
  await p.screenshot({path:path.join(out,mode+'-equipment.png')});
  await tab('旅伴名冊');await p.locator('.pt-filters').getByRole('button',{name:'已結契',exact:true}).click();await p.locator('[data-companion=ox]').click();
  await p.getByRole('button',{name:'解除靈契 · 50 碎片',exact:true}).click();await execute();check(await p.evaluate(()=>!gameState.companions.owned.some(c=>c.id==='ox')&&gameState.companions.shards===225&&gameState.companions.ownedEquipment.some(e=>e.id==='ox_shield')),mode+' companion salvage consumes one owned companion and retains owned gear');await done();
  await p.locator('[data-companion=rat]').click();await p.getByRole('button',{name:'解除靈契 · 50 碎片',exact:true}).click();await execute();await done();check(await p.evaluate(()=>gameState.companions.owned.length===1),mode+' companion salvage leaves remaining companion intact');
  await tab('同行整備');await p.getByRole('button',{name:'讓旅伴休息',exact:true}).click();await tab('旅伴名冊');check(await p.getByRole('button',{name:'解除靈契 · 50 碎片',exact:true}).isDisabled(),mode+' last companion cannot be decomposed even while resting');
  if(mode!=='desktop')await p.locator('.pt-filters').getByRole('button',{name:'十二生肖',exact:true}).tap();else await p.locator('.pt-filters').getByRole('button',{name:'十二生肖',exact:true}).click();
  await p.locator('.pt-roster-row').first().focus();await p.keyboard.press('ArrowDown');check(await p.locator('.pt-roster-row').nth(1).evaluate(b=>b===document.activeElement),mode+' arrow keys navigate companion roster');await p.keyboard.press('Enter');
  check(await p.locator('.pt-acquisition').isVisible(),mode+' unowned companion gives acquisition guidance without invented price');
  check(await p.locator('#pj-panel').evaluate(d=>{const r=d.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&d.scrollWidth<=d.clientWidth+1;}),mode+' party UI fits viewport');check(await p.locator('.pt-travel').evaluate(d=>d.scrollWidth<=d.clientWidth+1),mode+' party content has no horizontal overflow');
  check(await p.evaluate(()=>!document.querySelector('#companion-modal.active')&&!document.querySelector('#pl-legacy .modal')),mode+' legacy companion modal is never shown');check(nativeDialogs===0,mode+' salvage uses native confirmation without browser confirm');
  await p.evaluate(()=>saveGame());const saved=await p.evaluate(()=>JSON.stringify(gameState.companions));await p.keyboard.press('Escape');await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
  check(await p.evaluate(x=>JSON.stringify(gameState.companions)===x,saved),mode+' load restores party growth equipment and resources without reapplying operations');
  await c.close();console.log(mode+' companions passed');
 }
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS companions '+results.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
