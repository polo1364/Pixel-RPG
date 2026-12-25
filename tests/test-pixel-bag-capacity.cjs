'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/bag-capacity');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];function check(ok,label){assert.ok(ok,label);checks.push(label);}
async function herbalist(p){await p.evaluate(()=>{
 PixelJourney.close();PixelLife.close();PixelWorld.leave();
 const b=PixelVillageDesigns.buildingFor('village','herbs'),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(b.roomId),c),n=PixelLife.npcs(b.roomId).find(n=>n.serviceGroup==='herbs');
 const pos=[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(v=>D.canStand(m,v.x,v.y));
 gameState.pixelWorld={version:1,mapId:b.roomId,position:pos,facing:'up',spawnId:'village'};PixelWorld.enter();PixelLife.talk(n.id);
 });while(await p.getByRole('button',{name:'繼續交談',exact:true}).count())await p.getByRole('button',{name:'繼續交談',exact:true}).click();}
(async()=>{const b=await chromium.launch();try{for(const [mode,width,height]of [['desktop',1440,1000],['phone',390,844],['narrow',320,568],['landscape',844,390]]){
 const c=await b.newContext({viewport:{width,height}}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
 await p.evaluate(()=>{gameState.inventory=EquipmentRaritySystem.grades.map(g=>({id:g.id,type:'head',name:'護法道冠',rarity:g.id,def:1}));gameState.inventory.push({id:'expand-scroll',type:'consumable',subType:'bag_expand',name:'背包擴充卷',quantity:2});gameState.maxInventory=50;gameState.player.gold=10000;gameState.player.shopPurchases={};PixelJourney.open('bag');});
 check(await p.locator('.pj-storage progress').evaluate(n=>n.max===50&&n.value===gameState.inventory.length),mode+' 50 real slots');
 check(await p.locator('.pj-bag-empty:visible,.pj-bag-cell:visible').count()===50,mode+' capacity includes empty slots');
 // Tiny screens keep finger-sized slots and scroll; larger ones show all fifty at once.
 check(await p.locator('.pj-bag-grid .pvp-grid').evaluate((grid,scrolls)=>{
   const frame=grid.getBoundingClientRect();
   const slots=grid.querySelectorAll('.pj-bag-cell,.pj-bag-empty');
   if(scrolls){
     const sized=[...slots].every(slot=>{const r=slot.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=frame.left&&r.right<=frame.right+1;});
     grid.scrollTop=grid.scrollHeight;const last=slots[slots.length-1].getBoundingClientRect(),reached=last.top>=frame.top&&last.bottom<=frame.bottom+1;grid.scrollTop=0;
     return sized&&reached&&/auto|scroll/.test(getComputedStyle(grid).overflowY)&&grid.scrollWidth<=grid.clientWidth+1;
   }
   return grid.scrollHeight<=grid.clientHeight+1&&grid.scrollWidth<=grid.clientWidth+1&&[...slots].every(slot=>{
     const r=slot.getBoundingClientRect(),art=slot.querySelector('.pj-art');
     return r.width>=32&&r.height>=32&&r.top>=frame.top&&r.bottom<=frame.bottom+1&&r.left>=frame.left&&r.right<=frame.right+1&&
       (!art||art.clientWidth>=22&&art.clientHeight>=22);
   });
 },mode==='narrow'),mode+' all fifty slots fit, or stay finger-sized and scroll into reach');
 check(await p.locator('.pj-bag-grade').first().evaluate(n=>n.getBoundingClientRect().height<=30),mode+' grade badge compact');
 await p.screenshot({path:path.join(out,mode+'-bag.png')});
 await p.getByRole('searchbox').fill('護法');check(await p.locator('.pj-bag-empty:visible').count()===0,mode+' filters hide free slots');await p.getByRole('searchbox').fill('');
 await p.getByRole('button',{name:'擴充背包',exact:true}).click();check(await p.locator('.pj-bag-expansion').isVisible(),mode+' expansion panel');
 await p.getByRole('button',{name:'查看購買地點',exact:true}).click();check(await p.locator('#pj-panel').getAttribute('data-screen')==='bag'&&await p.evaluate(()=>!PixelServiceAccess.can('shop')),mode+' purchase keeps NPC access rules');
 await p.screenshot({path:path.join(out,mode+'-expand.png')});
 if(!await p.getByRole('button',{name:/使用擴充卷/}).isVisible())await p.getByRole('button',{name:'擴充背包',exact:true}).click(); // phones return to the list after the notice
 await p.evaluate(()=>{saveGame();window.bagPut=storage.setItem;window.bagDisk=storage.getItem('pixel_rpg_game_save');storage.setItem=()=>{throw Error('capacity test write failure');};});
 await p.getByRole('button',{name:/使用擴充卷/}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();
 check(await p.evaluate(()=>gameState.maxInventory===50&&gameState.inventory.find(i=>i.id==='expand-scroll').quantity===2&&storage.getItem('pixel_rpg_game_save')===bagDisk),mode+' failed expansion preserves capacity scroll and save');
 await p.evaluate(()=>storage.setItem=window.bagPut);await p.getByRole('button',{name:'重試',exact:true}).dblclick();
 check(await p.evaluate(()=>gameState.maxInventory===51&&gameState.inventory.find(i=>i.id==='expand-scroll').quantity===1),mode+' retry expands exactly once');
 await p.getByRole('button',{name:'完成',exact:true}).click();check(await p.locator('.pj-storage progress').evaluate(n=>n.max===51&&n.value===gameState.inventory.length),mode+' capacity meter refreshes after expansion');
 if(!await p.getByRole('button',{name:/使用擴充卷/}).isVisible())await p.getByRole('button',{name:'擴充背包',exact:true}).click(); await p.getByRole('button',{name:/使用擴充卷/}).click();await p.getByRole('button',{name:'取消',exact:true}).click();check(await p.evaluate(()=>gameState.maxInventory===51),mode+' cancellation preserves capacity');
 await p.evaluate(()=>{gameState.maxInventory=100;PixelJourney.refresh();});check(await p.getByRole('button',{name:/使用擴充卷/,includeHidden:true}).isDisabled(),mode+' scroll limit enforced');
 await p.evaluate(()=>{gameState.maxInventory=51;gameState.inventory=[];PixelJourney.refresh();});check(await p.getByRole('button',{name:/使用擴充卷/,includeHidden:true}).isDisabled(),mode+' missing scroll disabled');
 await herbalist(p);await p.evaluate(()=>PixelJourney.open('bag'));await p.getByRole('button',{name:'擴充背包',exact:true}).click();await p.getByRole('button',{name:'購買擴充券',exact:true}).click();
 check(await p.locator('.pj-detail h3').innerText()==='背包擴充券',mode+' shortcut selects existing shop offer');
 await p.getByRole('button',{name:'確認購買',exact:true}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();
 check(await p.evaluate(()=>gameState.maxInventory===56&&gameState.player.gold===9500&&gameState.player.shopPurchases['bag_expand_背包擴充券']===1),mode+' original shop price capacity and quota preserved');
 await p.evaluate(()=>PixelJourney.open('bag'));check(await p.locator('.pj-storage progress').evaluate(n=>n.max===56&&n.value===0)&&await p.locator('.pj-bag-empty:visible').count()===56,mode+' purchased capacity has 56 slots');
 await p.evaluate(()=>{gameState.player.shopPurchases['bag_expand_背包擴充券']=10;});await p.getByRole('button',{name:'擴充背包',exact:true}).click();check(await p.getByRole('button',{name:'已達購買上限',exact:true}).isDisabled(),mode+' shop quota enforced');
 check(await p.locator('.pj-content').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' expansion no horizontal overflow');
 await c.close();console.log(mode+' passed');
 }check(!errors.length,'no browser errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS capacity '+checks.length);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
