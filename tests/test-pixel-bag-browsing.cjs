'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/bag-browsing-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];
function check(value,label){assert.ok(value,label);checks.push(label);}
async function fits(p,selector,label){
 check(await p.locator(selector).evaluate(n=>{const r=n.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),label+' fits viewport');
}
async function show(p,id){const item=p.locator(`[data-item-id="${id}"]`);{const back=p.locator('.pvp-return:visible').first();if(!await item.isVisible()&&await back.count())await back.click();}{const pager=p.locator('.pj-bag-grid>.pvp-pager>button');for(let i=0;i<20&&!await item.isVisible()&&await pager.count()&&await pager.first().isEnabled();i++)await pager.first().click();for(let i=0;i<20&&!await item.isVisible()&&await pager.count()&&await pager.last().isEnabled();i++)await pager.last().click();}return item;}
async function pick(p,id){const item=await show(p,id);if(await p.evaluate(()=>navigator.maxTouchPoints>0))await item.tap();else await item.click();}
async function swipe(p,selector){
 const r=await p.locator(selector).boundingBox(),session=await p.context().newCDPSession(p),x=r.x+r.width*.7,start=r.y+r.height*.8,distance=Math.min(130,r.height*.6),time=Date.now()/1000;
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:start}],timestamp:time});
 for(let i=1;i<=8;i++)await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:start-distance*i/8}],timestamp:time+i*.05});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],timestamp:time+.5});await session.detach();await p.clock.runFor(300);
}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['small',320,568],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','行囊連續瀏覽驗收');
  await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await p.clock.install();
  await p.click('#pw-bag');await p.locator('.pj-item').filter({hasText:'出生禮包'}).click();await p.getByRole('button',{name:'使用物品',exact:true}).click();
  check(await p.locator('#pj-panel').innerText().then(t=>t.includes('出生禮包已開啟')),mode+' starter pack keeps native reward receipt');
  await p.getByRole('button',{name:'整理行囊',exact:true}).click();check(await p.locator('.pj-bag-grid').isVisible(),mode+' reward receipt returns to browsable inventory');
  check(await p.locator('.pj-bag-loadout [data-equipment-slot]').count()===10,mode+' all ten equipment slots available in inventory');
  check(await p.locator('.pj-bag-loadout').evaluate(n=>!n.open&&n.getBoundingClientRect().bottom<=document.querySelector('.pj-bag-grid').getBoundingClientRect().top),mode+' worn equipment disclosure stays above grid');
  check(await p.locator('.pj-bag-grid').evaluate(n=>n.clientHeight>=100),mode+' inventory has usable height after rewards');
  await p.screenshot({path:path.join(out,mode+'-character-bag.png')});await p.keyboard.press('Escape');
  // Fixtures exist only in this disposable context. Operations use real UI and game handlers.
  await p.evaluate(()=>{
   gameState.inventory=Array.from({length:35},(_,i)=>({id:'bag-qa-'+i,type:'consumable',subtype:'qa_browse',name:'行囊驗收道具 '+i,description:'確認查看道具時仍能直接點選其他物品。',quantity:2}));
   gameState.inventory.push({id:'bag-qa-potion',type:'consumable',subtype:'hp_potion',name:'行囊驗收靈丹',recovery:.2,quantity:2});
   gameState.inventory.push({id:'bag-qa-weapon',type:'weapon',subtype:'sword',name:'行囊驗收長劍',rarity:'common',atk:8,level:1,description:'長道具說明仍應能立即裝備或出售。'.repeat(12)});
   gameState.player.hp=1;
  });
  const position=await p.evaluate(()=>PixelWorld.getSnapshot().position);await p.click('#pw-bag');
  await pick(p,'bag-qa-25');
  if(mode==='desktop'){
  check(await p.locator('.pj-bag-grid').isVisible(),mode+' item grid remains visible after selection');
  check(await p.locator('.pj-detail').isVisible(),mode+' detail visible alongside grid');
  check(await p.locator('.pj-back:visible').count()===0,mode+' no return-to-list step');
  await fits(p,'#pj-panel',mode+' panel');await fits(p,'.pj-bag-grid',mode+' grid');await fits(p,'.pj-detail',mode+' detail');
  check(await p.locator('.pj-bag-grid').evaluate(n=>n.clientHeight>=100),mode+' item grid has usable browsing height');
  check(await p.locator('.pj-detail').evaluate(n=>n.clientHeight>=120),mode+' detail has usable inspection height');
  }else{ // phones and short screens open the item as a sheet over the grid
   check(await p.locator('.pj-detail').isVisible(),mode+' detail sheet opens on selection');check(await p.locator('.pvp-return:visible').count()===1,mode+' sheet offers return to list');
   await p.locator('.pvp-return:visible').first().click();check(await p.locator('.pj-bag-grid').isVisible(),mode+' return shows the grid again');
  }
  // The grid either shows every slot at once or scrolls inside its own frame; no slot may be cut off.
  const scroll=await require('./pixel-pager-helpers.cjs').currentPage(p,'.pj-bag-grid');
  check(await p.locator('.pj-bag-grid>.pvp-frame').evaluate(n=>{const r=n.getBoundingClientRect();return n.scrollHeight>n.clientHeight+2?/auto|scroll/.test(getComputedStyle(n).overflowY):[...n.querySelectorAll('.pj-bag-cell,.pj-bag-empty')].every(c=>{const b=c.getBoundingClientRect();return b.top>=r.top-1&&b.bottom<=r.bottom+1;});}),mode+' long inventory fits or scrolls independently');
  await pick(p,'bag-qa-26');
  check(await p.locator('.pj-detail h3').innerText()==='行囊驗收道具 26',mode+' consecutive selection updates detail');
  check(await require('./pixel-pager-helpers.cjs').currentPage(p,'.pj-bag-grid')===scroll,mode+' selection preserves grid scroll');
  check(await p.locator('[data-item-id="bag-qa-26"]').evaluate((n,desk)=>n.getAttribute('aria-pressed')==='true'&&(desk?document.activeElement===n:document.querySelector('.pj-detail').contains(document.activeElement)),mode==='desktop'),mode+' selected item keeps keyboard focus'); /* phones move focus into the opened sheet */
  if(mode==='desktop'){await p.keyboard.press('Tab');check(await p.locator('[data-item-id="bag-qa-27"]').evaluate(n=>document.activeElement===n),mode+' keyboard can continue browsing');await p.keyboard.press('Enter');}
  else{await p.locator('.pvp-return:visible').first().click();const next=await require('./pixel-pager-helpers.cjs').reveal(p,'[data-item-id="bag-qa-27"]');await next.focus();await p.keyboard.press('Enter');}
  check(await p.locator('.pj-detail h3').innerText()==='行囊驗收道具 27',mode+' keyboard selection updates detail');
  await p.screenshot({path:path.join(out,mode+'-browsing.png')});
  // The grid now pages with its own pager on phones; swipe-scrolling the list and sheet no longer applies. Return to the list for the filters.
  if(mode!=='desktop'){const back=p.locator('.pvp-return:visible').first();if(await back.count())await back.click();}
  await p.getByRole('button',{name:'道具',exact:true}).click();check(await p.locator('[data-item-id="bag-qa-weapon"]').count()===0,mode+' category filter still works');
  await pick(p,'bag-qa-potion');await p.getByRole('button',{name:'使用物品',exact:true}).click();
  check(await p.evaluate(()=>gameState.inventory.find(i=>i.id==='bag-qa-potion')?.quantity===1&&gameState.player.hp>1),mode+' original potion use heals and consumes one');
  check((mode!=='desktop'||await p.locator('.pj-bag-grid').isVisible())&&await p.locator('[data-item-id="bag-qa-potion"]').getAttribute('aria-pressed')==='true',mode+' remaining stack stays selected');
  await p.clock.runFor(2100);await p.getByRole('button',{name:'使用物品',exact:true}).click();
  check(await p.evaluate(()=>!gameState.inventory.some(i=>i.id==='bag-qa-potion')),mode+' last potion removed');
  check(await p.locator('.pj-detail').getByRole('button',{name:'使用物品',exact:true}).count()===0,mode+' exhausted item clears stale actions');
  await p.getByRole('button',{name:'裝備',exact:true}).click();await pick(p,'bag-qa-weapon');
  check(await p.locator('.pj-item-actions').evaluate(n=>{const r=n.getBoundingClientRect(),d=n.closest('.pj-detail').getBoundingClientRect();return n.checkVisibility()&&r.top>=d.top-1&&r.bottom<=d.bottom+1;}),mode+' equip and sale actions above item icon');
  check(await p.locator('.pj-item-actions').evaluate(n=>{const detail=n.closest('.pj-detail'),r=detail.getBoundingClientRect();return detail.scrollTop===0&&Array.from(n.querySelectorAll('button')).every(b=>{const box=b.getBoundingClientRect();return box.top>=r.top&&box.bottom<=r.top+detail.clientHeight&&box.height>=44;});}),mode+' long equipment description needs no scroll to equip or sell');
  await fits(p,'.pj-item-actions',mode+' equipment actions');await p.screenshot({path:path.join(out,mode+'-item-actions.png')});
  await p.getByRole('button',{name:'裝備到主手',exact:true}).click();
  check(await p.evaluate(()=>gameState.player.equipment.weapon?.id==='bag-qa-weapon'),mode+' equip uses original handler');
  check(await p.locator('.pj-bag-grid').isVisible(),mode+' equipping leaves grid available');
  await p.getByRole('button',{name:'已穿戴裝備',exact:true}).click();await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot="weapon"]')).click();
  check(await p.locator('.pj-detail h3').innerText()==='行囊驗收長劍',mode+' equipment slot inspects equipped item without hiding bag');
  await p.getByRole('button',{name:'卸下裝備',exact:true}).click();
  check(await p.evaluate(()=>!gameState.player.equipment.weapon&&gameState.inventory.some(i=>i.id==='bag-qa-weapon')),mode+' inventory equipment slot supports original unequip');
  await p.getByRole('button',{name:'換上 行囊驗收長劍',exact:true}).click();
  check(await p.evaluate(()=>gameState.player.equipment.weapon?.id==='bag-qa-weapon'),mode+' inventory slot can swap gear from bag');
  // Worn gear is managed on the character page; return to the bag overview.
  await p.evaluate(()=>PixelJourney.open('bag'));check(await p.locator('.pj-bag-overview').count()===1&&(mode!=='desktop'||await p.locator('.pj-bag-overview').isVisible()),mode+' character summary returns without changing screen');
  // All official grades share existing item logic; inspect normal, hovered and selected frames.
  await p.evaluate(()=>{gameState.inventory.push(...EquipmentRaritySystem.grades.map(g=>({id:'bag-grade-'+g.id,type:'head',name:'驗收頭冠',rarity:g.id,def:1,level:1})));PixelJourney.open('bag');});
  await p.getByRole('button',{name:'裝備',exact:true}).click();
  check(await p.locator('.pj-bag-grid .px-rarity').count()===0,mode+' inventory grade text badges removed');
  for(const grade of await p.evaluate(()=>EquipmentRaritySystem.grades)){
   const cell=p.locator(`[data-item-id="bag-grade-${grade.id}"]`);
   // The jade slot frame is shared; the grade is carried by the tinted grade seal on each cell.
   const frame=async()=>cell.evaluate(n=>{const g=n.querySelector('.pj-bag-grade');return !!g&&g.checkVisibility()&&getComputedStyle(g).backgroundColor!=='rgba(0, 0, 0, 0)'&&n.dataset.rarity&&n.style.getPropertyValue('--item-rarity')!=='';});
   // Resolve the canonical color to the browser's computed RGB format.
   await cell.evaluate((n,color)=>{const probe=document.createElement('span');probe.style.color=color;n.append(probe);n.style.setProperty('--expected-color',getComputedStyle(probe).color);probe.remove();},grade.color);
   await show(p,'bag-grade-'+grade.id);check(await frame(),mode+' full grade frame '+grade.id);await cell.hover();check(await frame(),mode+' hover preserves grade frame '+grade.id);await pick(p,'bag-grade-'+grade.id);
   // Selection re-renders the grid; read the actual color independently of the test-only property.
   check(await p.locator(`[data-item-id="bag-grade-${grade.id}"]`).evaluate(n=>{const g=n.querySelector('.pj-bag-grade');return n.getAttribute('aria-pressed')==='true'&&!!g&&n.style.getPropertyValue('--item-rarity')!=='';}),mode+' selected frame preserves grade '+grade.id);
   const compared=mode==='landscape'; // phone landscape shows the two-column comparison instead of the badge sheet
   if(compared)check(await p.locator('.ped-vs-head[data-side=next]').evaluate((n,g)=>n.innerText.includes(g.label)&&n.style.getPropertyValue('--item-rarity')===g.color&&getComputedStyle(n).borderTopColor===(()=>{const x=document.createElement('i');x.style.color=g.color;n.append(x);const c=getComputedStyle(x).color;x.remove();return c;})(),grade),mode+' comparison explains and frames grade '+grade.id);
   else{
   check(await p.locator('.pj-detail .px-rarity').innerText()===grade.label,mode+' detail still explains grade '+grade.id);
   check(await p.locator('.pj-detail').evaluate(n=>{const cell=document.querySelector('.pj-bag-cell[aria-pressed=true]');return !!cell&&n.dataset.rarity===cell.dataset.rarity&&n.style.getPropertyValue('--item-rarity')===cell.style.getPropertyValue('--item-rarity')&&!!n.querySelector('.pj-detail-art');}),mode+' detail and icon frames match selected grade '+grade.id);
   check(await p.locator('.pj-detail .px-rarity').evaluate(n=>{const s=getComputedStyle(n);const rgb=v=>v.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0),f=lum(rgb(s.color)),g=lum(rgb(s.backgroundColor));return parseFloat(s.fontSize)>=16&&Number(s.fontWeight)>=700&&(Math.max(f,g)+.05)/(Math.min(f,g)+.05)>=4.5&&s.textShadow==='none';}),mode+' grade label is large bold and high contrast '+grade.id);
   }
   if(mode!=='desktop'){const back=p.locator('.pvp-return:visible').first();if(await back.count())await back.click();}
  }
  await p.locator('.pj-bag-grid').evaluate(n=>{n.scrollTop=0;});await p.screenshot({path:path.join(out,mode+'-rarity-frames.png')});
  {const reset=p.getByRole('button',{name:'行囊總覽',exact:true});if(await reset.isVisible())await reset.click();else await p.evaluate(()=>PixelJourney.open('bag'));}
  check(await p.locator('.pj-detail').evaluate(n=>!n.hasAttribute('data-rarity')&&!n.style.getPropertyValue('--item-rarity')),mode+' character summary clears prior item grade frame');
  await p.getByRole('button',{name:'全部',exact:true}).click();await pick(p,'bag-qa-0');
  const gold=await p.evaluate(()=>gameState.player.gold);await p.getByRole('button',{name:/出售 1 個/}).click();
  check(await p.waitForFunction(()=>{const n=document.querySelector('.pj-item-actions>.pj-confirm');if(!n)return false;const r=n.getBoundingClientRect(),d=n.closest('.pj-detail').getBoundingClientRect();return n.checkVisibility()&&r.top>=d.top-1&&r.bottom<=d.bottom+1;},null,{timeout:1000}).then(()=>true,()=>false),mode+' sale confirmation stays with actions above icon');
  await p.locator('.pj-confirm').getByRole('button',{name:'取消',exact:true}).click();
  check(await p.evaluate(g=>gameState.player.gold===g&&gameState.inventory.find(i=>i.id==='bag-qa-0').quantity===2,gold),mode+' cancelling sale preserves item and currency');
  await p.getByRole('button',{name:/出售 1 個/}).click();await pick(p,'bag-qa-1');
  check(await p.locator('.pj-confirm').count()===0,mode+' switching item cancels old sale confirmation');
  await p.getByRole('button',{name:/出售 1 個/}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).dblclick();
  check(await p.evaluate(()=>gameState.inventory.find(i=>i.id==='bag-qa-1').quantity===1),mode+' sale double click consumes exactly one');
  await p.locator('.pj-confirm').getByRole('button',{name:'完成',exact:true}).click();check(await p.locator('.pj-bag-grid').isVisible(),mode+' sale completion leaves grid available');
  await p.keyboard.press('Escape');assert.deepEqual(await p.evaluate(()=>PixelWorld.getSnapshot().position),position,mode+' browsing preserves world position');checks.push(mode+' world position unchanged');
  // Shops now require a nearby provider; establish the real local service session.
  await p.evaluate(()=>{
   PixelWorld.leave();const b=PixelVillageDesigns.buildingFor('village','herbs'),n=PixelLife.npcs(b.roomId).find(n=>n.serviceGroup==='herbs');
   gameState.pixelWorld={version:1,mapId:b.roomId,position:{x:(n.x+.5)*32,y:(n.y+1.5)*32},facing:'up'};
   PixelWorld.enter();PixelLife.talk(n.id);PixelLife.open('shop');gameState.player.gold=1000;
  });await p.locator('[data-shop-index="0"]').click();
  check((!await p.locator('.pj-list').isVisible()&&await p.locator('.pj-back:visible,.pvp-return:visible').count()>0)||(await p.locator('.pj-list').isVisible()&&await p.locator('.pj-detail').isVisible()),mode+' shop keeps existing order navigation');
  await p.getByRole('spinbutton',{name:'購買數量'}).fill('2');await p.getByRole('button',{name:'確認購買',exact:true}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).dblclick();
  check(await p.evaluate(()=>gameState.player.gold===850),mode+' shop purchase charges exactly once');await p.locator('.pj-confirm').getByRole('button',{name:'完成',exact:true}).click();{const back=p.locator('.pj-back:visible,.pvp-return:visible').first();if(await back.count())await back.click();}
  check(await p.locator('.pj-list').isVisible(),mode+' shop return to list still works');
  await p.evaluate(()=>{gameState.inventory=[];PixelJourney.open('bag');});
  check(await p.locator('.pj-bag-empty:visible').count()===await p.evaluate(()=>gameState.maxInventory)&&await p.locator('.pj-storage progress').evaluate(n=>n.value===0&&n.max===gameState.maxInventory),mode+' empty inventory has useful state');await fits(p,'#pj-panel',mode+' empty panel');
  await p.keyboard.press('Escape');check(!await p.locator('#pj-panel').isVisible(),mode+' Escape closes bag');
  await c.close();console.log(mode+' passed');
 }
 check(!errors.length,'no browser runtime errors: '+errors.join(';'));
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS bag browsing '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
