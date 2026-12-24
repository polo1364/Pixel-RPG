'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/audit-20261008');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];
async function provider(p,group){await p.evaluate(group=>{
 PixelJourney.close();PixelLife.close();PixelWorld.leave();
 const b=PixelVillageDesigns.buildingFor('village',group),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(b.roomId),c),n=PixelLife.npcs(b.roomId).find(n=>n.serviceGroup===group);
 const pos=[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(v=>D.canStand(m,v.x,v.y));
 gameState.pixelWorld={version:1,mapId:b.roomId,position:pos,facing:'up',spawnId:'village'};PixelWorld.enter();PixelLife.talk(n.id);
},group);while(await p.getByRole('button',{name:'繼續交談',exact:true}).count())await p.getByRole('button',{name:'繼續交談',exact:true}).click();}
async function runCase(p,name,action){try{await action();results.push({mode:p.auditMode,name,ok:true});}catch(e){results.push({mode:p.auditMode,name,ok:false,error:e.message});}console.log(JSON.stringify(results.at(-1)));}
async function failWrites(p){await p.evaluate(()=>{window.auditPut=storage.setItem;window.auditDisk=storage.getItem('pixel_rpg_game_save');storage.setItem=()=>{throw Error('audit storage full');};});}
async function restoreWrites(p){await p.evaluate(()=>storage.setItem=window.auditPut);}
(async()=>{const b=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
 const c=await b.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
 p.auditMode=mode;
 await p.evaluate(()=>{gameState.player.gold=10000;});
 for(const subtype of ['forge_guard_charm','affix_lock_talisman','audit_unknown'])await runCase(p,'manual use preserves '+subtype,async()=>{
  await p.evaluate(subtype=>{PixelJourney.close();gameState.inventory=[{id:'audit-item',name:'驗收材料',type:'consumable',subtype,quantity:2}];PixelJourney.open('bag');},subtype);
  await p.locator('[data-item-id="audit-item"]').click();await p.getByRole('button',{name:'使用物品',exact:true}).click();
  assert.equal(await p.evaluate(()=>gameState.inventory.find(i=>i.id==='audit-item')?.quantity),2);
  assert.match(await p.locator('#pj-notice').textContent(),subtype==='audit_unknown'?/無法直接使用/:/裝備工坊/);
 });
 await runCase(p,'failed sale preserves items, currency and saved roster',async()=>{
  await p.evaluate(()=>{PixelJourney.close();gameState.inventory=[{id:'audit-sale',name:'驗收靈丹',type:'consumable',subtype:'hp_fixed',recovery:20,quantity:2}];saveGame();window.auditGold=gameState.player.gold;PixelJourney.open('bag');});
  await failWrites(p);await p.locator('[data-item-id="audit-sale"]').click();await p.getByRole('button',{name:/出售 1 個/}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();
  const actual=await p.evaluate(()=>({quantity:gameState.inventory.find(i=>i.id==='audit-sale')?.quantity,goldSame:gameState.player.gold===auditGold,diskSame:storage.getItem('pixel_rpg_game_save')===auditDisk,notice:document.getElementById('pj-notice').textContent}));
  await restoreWrites(p);assert.equal(actual.quantity,2,JSON.stringify(actual));assert.ok(actual.goldSame&&actual.diskSame);assert.match(actual.notice,/失敗|還原/);
  await p.getByRole('button',{name:'重試',exact:true}).dblclick();assert.ok(await p.evaluate(()=>gameState.inventory.find(i=>i.id==='audit-sale').quantity===1&&gameState.player.gold===auditGold+5));
 });
 await restoreWrites(p);
 await runCase(p,'failed potion use preserves HP, quantity and cooldown',async()=>{
  await p.evaluate(()=>{PixelJourney.close();gameState.inventory=[{id:'audit-potion',name:'驗收靈丹',type:'consumable',subtype:'hp_fixed',recovery:20,quantity:2}];gameState.player.hp=1;gameState.potionCooldown=0;saveGame();PixelJourney.open('bag');});
  await failWrites(p);await p.locator('[data-item-id="audit-potion"]').click();await p.getByRole('button',{name:'使用物品',exact:true}).click();
  const actual=await p.evaluate(()=>({hp:gameState.player.hp,quantity:gameState.inventory.find(i=>i.id==='audit-potion')?.quantity,cooldown:gameState.potionCooldown}));await restoreWrites(p);assert.deepEqual(actual,{hp:1,quantity:2,cooldown:0});
  await p.getByRole('button',{name:'使用物品',exact:true}).click();assert.ok(await p.evaluate(()=>gameState.player.hp===21&&gameState.inventory.find(i=>i.id==='audit-potion').quantity===1));
 });
 await restoreWrites(p);
 await runCase(p,'failed shop purchase preserves currency and inventory',async()=>{
  await provider(p,'herbs');await p.locator('[data-service="shop"]').click();
  await p.evaluate(()=>{gameState.inventory=[];gameState.player.gold=10000;saveGame();});await p.locator('[data-shop-index="0"]').click();await p.getByRole('spinbutton',{name:'購買數量'}).fill('2');
  await failWrites(p);await p.getByRole('button',{name:'確認購買',exact:true}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();
  const actual=await p.evaluate(()=>({gold:gameState.player.gold,count:gameState.inventory.length}));await restoreWrites(p);assert.deepEqual(actual,{gold:10000,count:0});
  await p.getByRole('button',{name:'重試',exact:true}).dblclick();assert.ok(await p.evaluate(()=>gameState.player.gold===9850&&gameState.inventory[0].quantity===2));
 });
 await restoreWrites(p);
 await runCase(p,'limited purchase rolls back capacity and quota, retry counts once',async()=>{
  await provider(p,'herbs');await p.locator('[data-service="shop"]').click();
  await p.evaluate(()=>{gameState.player.gold=10000;gameState.player.shopPurchases={};gameState.maxInventory=50;saveGame();});
  await p.getByRole('button',{name:'其他',exact:true}).click();await p.locator('.pj-product').filter({hasText:'背包擴充券'}).click();await failWrites(p);
  await p.getByRole('button',{name:'確認購買',exact:true}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();
  const ok=await p.evaluate(()=>gameState.player.gold===10000&&gameState.maxInventory===50&&!gameState.player.shopPurchases['bag_expand_背包擴充券']);await restoreWrites(p);assert.ok(ok);
  await p.getByRole('button',{name:'重試',exact:true}).dblclick();const bought=await p.evaluate(()=>({gold:gameState.player.gold,capacity:gameState.maxInventory,purchases:gameState.player.shopPurchases}));assert.ok(bought.gold===9500&&bought.capacity===55&&bought.purchases['bag_expand_背包擴充券']===1,JSON.stringify(bought));
 });
 await restoreWrites(p);
 await runCase(p,'daily reset purchase counts once',async()=>{
  await provider(p,'herbs');await p.locator('[data-service="shop"]').click();await p.getByRole('button',{name:'其他',exact:true}).click();
  await p.evaluate(()=>{gameState.player.gold=10000;gameState.player.shopPurchases={};generateDailyQuests();});
  await p.locator('.pj-product').filter({hasText:'重置石'}).click();await p.getByRole('button',{name:'確認購買',exact:true}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).dblclick();
  assert.equal(await p.evaluate(()=>gameState.player.shopPurchases['reset_daily_重置石'].count),1);
 });
 await runCase(p,'HP crystal survives stat recalculation',async()=>{
  await provider(p,'herbs');await p.locator('[data-service="shop"]').click();await p.getByRole('button',{name:'其他',exact:true}).click();
  await p.evaluate(()=>{gameState.player.gold=10000;recalculateStats();window.auditMaxHp=gameState.player.maxHp;window.auditPermanentHp=gameState.player.shopHpBonus||0;window.auditCrystalPrice=getHpCrystalPrice();});
  await p.locator('.pj-product').filter({hasText:'生命結晶'}).click();await failWrites(p);await p.getByRole('button',{name:'確認購買',exact:true}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();
  const preserved=await p.evaluate(()=>gameState.player.gold===10000&&gameState.player.maxHp===auditMaxHp&&(gameState.player.shopHpBonus||0)===auditPermanentHp);await restoreWrites(p);assert.ok(preserved);
  await p.getByRole('button',{name:'重試',exact:true}).click();const hp=await p.evaluate(()=>{recalculateStats();recalculateStats();return {before:auditMaxHp,after:gameState.player.maxHp,bonus:gameState.player.shopHpBonus,gold:gameState.player.gold,price:auditCrystalPrice,next:getHpCrystalPrice()};});assert.ok(hp.after===hp.before+50&&hp.price>=500&&hp.gold===10000-hp.price&&hp.next>hp.price,JSON.stringify(hp));
  await p.reload();await p.locator('#load-game-btn').click();await p.waitForFunction(()=>window.PixelWorld?.active);assert.ok(await p.evaluate(hp=>gameState.player.maxHp===hp.after&&gameState.player.shopHpBonus===hp.bonus,hp));
 });
 await runCase(p,'failed equipment change preserves original loadout',async()=>{
  await p.evaluate(()=>{PixelJourney.close();gameState.inventory=[{id:'audit-weapon',name:'驗收長劍',type:'weapon',subtype:'sword',rarity:'common',atk:100,hp:100,level:1}];window.auditEquipment=JSON.stringify(gameState.player.equipment);saveGame();PixelJourney.open('bag');});
  await failWrites(p);await p.locator('[data-item-id="audit-weapon"]').click();await p.getByRole('button',{name:'裝備到主手',exact:true}).click();
  const ok=await p.evaluate(()=>JSON.stringify(gameState.player.equipment)===auditEquipment&&gameState.inventory.some(i=>i.id==='audit-weapon'));await restoreWrites(p);assert.ok(ok);
  await p.getByRole('button',{name:'裝備到主手',exact:true}).click();assert.equal(await p.evaluate(()=>gameState.player.equipment.weapon.id),'audit-weapon');
  assert.match(await p.locator('#pj-notice').textContent(),/驗收長劍/);assert.doesNotMatch(await p.locator('#pj-notice').textContent(),/<span|<\/span>/);
  await p.getByRole('button',{name:'已穿戴裝備',exact:true}).click();await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot="weapon"]')).click();await failWrites(p);await p.getByRole('button',{name:'卸下裝備',exact:true}).click();
  const equipped=await p.evaluate(()=>gameState.player.equipment.weapon?.id==='audit-weapon'&&!gameState.inventory.some(i=>i.id==='audit-weapon'));await restoreWrites(p);assert.ok(equipped);
  await p.getByRole('button',{name:'卸下裝備',exact:true}).click();assert.ok(await p.evaluate(()=>!gameState.player.equipment.weapon&&gameState.inventory.filter(i=>i.id==='audit-weapon').length===1));
 });
 await restoreWrites(p);
 await runCase(p,'failed skill reset preserves scroll and selected skills',async()=>{
  await provider(p,'cultivation');await p.evaluate(()=>{gameState.inventory=[{id:'audit-scroll',name:'驗收靈籙',type:'consumable',subtype:'skill_reset_easy',quantity:2}];window.auditSkills=JSON.stringify(gameState.player.skills);saveGame();});await p.locator('[data-service="skills"]').click();
  // Phones show the skill list first; choosing a skill reveals its reset scrolls.
  if(!await p.locator('.pj-skill').isVisible())await p.locator('.pj-skill-choice').first().click();
  const reset=await require('./pixel-pager-helpers.cjs').reveal(p,'.pj-skill button:enabled:has-text("重置")');await failWrites(p);await reset.click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();
  const ok=await p.evaluate(()=>gameState.inventory.find(i=>i.id==='audit-scroll')?.quantity===2&&JSON.stringify(gameState.player.skills)===auditSkills);await restoreWrites(p);assert.ok(ok);
  await p.getByRole('button',{name:'重試',exact:true}).dblclick();assert.equal(await p.evaluate(()=>gameState.inventory.find(i=>i.id==='audit-scroll')?.quantity),1);
  assert.match(await p.locator('#pj-notice').textContent(),/技能重置成功|技能重置失敗/);
 });
 await restoreWrites(p);await p.screenshot({path:path.join(out,mode+'-inventory-fixed.png')});await c.close();assert.deepEqual(errors,[]);console.log(mode+' inventory audit complete');
 }
}finally{await b.close();fs.writeFileSync(path.join(out,'inventory-results.json'),JSON.stringify({results,errors},null,2));}assert.ok(results.every(r=>r.ok),'inventory audit failures');})().catch(e=>{console.error(e);process.exitCode=1;});
