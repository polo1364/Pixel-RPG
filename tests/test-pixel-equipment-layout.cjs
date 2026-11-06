'use strict';
const {pageCount,currentPage,goToPage}=require('./pixel-pager-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),{fresh}=require('./test-pixel-story.cjs');
const results=[],errors=[];fs.mkdirSync('tmp/equipment-layout',{recursive:true});
(async()=>{const b=await chromium.launch();try{for(const [mode,width,height]of [['reported',1224,914],['desktop',1440,1000],['phone',390,844],['small',320,568],['landscape',844,390]]){
 const p=await b.newPage({viewport:{width,height}});p.on('pageerror',e=>errors.push(e.message));await fresh(p);
 await p.evaluate(()=>{gameState.player.name='角色名稱完整顯示';gameState.player.equipment.weapon={id:'layout-weapon',name:'寒冰寒冰青鋒短劍',type:'weapon',rarity:'rare',atk:5};PixelJourney.open('character');});await p.clock.runFor(100);
 const hero=await p.locator('.pj-loadout>.pj-hero').evaluate(n=>{const r=n.getBoundingClientRect(),frame=n.parentElement.getBoundingClientRect();return {visible:n.checkVisibility(),clipped:[...n.querySelectorAll('h3,p,.pj-experience')].some(c=>{const a=c.getBoundingClientRect();return a.top<Math.max(r.top,frame.top)-1||a.bottom>r.bottom+1;})};});
 if(hero.visible)assert.equal(hero.clipped,false,mode+' whole character name and vitals');
 const pages=await pageCount(p,'.pj-slots'),seen=new Set();
 for(let i=0;i<pages;i++){if(pages>1)await goToPage(p,'.pj-slots',i);await p.clock.runFor(60);const rows=await p.locator('.pj-slots .pj-slot:not(.pvp-page-hidden)').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect(),copy=n.querySelector('.pj-slot-copy'),c=copy.getBoundingClientRect();return {id:n.dataset.equipmentSlot,clipped:c.top<r.top-1||c.bottom>r.bottom+1||c.right>r.right+1||n.scrollHeight>n.clientHeight+2,image:!!n.querySelector('.pj-slot-art img')};}));for(const r of rows){assert.equal(r.clipped,false,mode+' '+r.id+' full name');assert.ok(r.image,mode+' '+r.id+' keeps part image');seen.add(r.id);}}
 assert.equal(seen.size,10,mode+' ten equipment parts accessible');if(pages>1)await goToPage(p,'.pj-slots',0);
 if(width>=1200){assert.ok(await p.locator('.pvp-body-slots').count(),'desktop restores center character and side slots');
  let last=-Infinity;for(const [left,right]of [['head','earring'],['chest','necklace'],['weapon','offhand'],['gloves','ring'],['legs','feet']]){const a=await p.locator('[data-equipment-slot='+left+']').boundingBox(),b=await p.locator('[data-equipment-slot='+right+']').boundingBox();assert.ok(Math.abs(a.y-b.y)<1&&a.x<b.x&&a.y>last,'anatomical row '+left+'/'+right);last=a.y;}
  await p.locator('[data-equipment-slot=weapon]').focus();await p.keyboard.press('ArrowRight');assert.ok(await p.locator('[data-equipment-slot=offhand]').evaluate(n=>n===document.activeElement),'right moves to opposite hand');await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowLeft');assert.ok(await p.locator('[data-equipment-slot=gloves]').evaluate(n=>n===document.activeElement),'down and left follow hand positions');}
 await p.screenshot({path:'tmp/equipment-layout/'+mode+'.png'});
 await p.locator('.pj-slots .pj-slot:visible').first().focus();await p.keyboard.press('PageDown');await p.keyboard.press('PageUp');
 const weaponPage=Math.floor(4/(await p.locator('.pj-slots .pj-slot:not(.pvp-page-hidden)').count()));if(pages>1)await goToPage(p,'.pj-slots',weaponPage);await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot=weapon]')).click();await p.clock.runFor(60);assert.ok((await p.locator('.pj-detail').innerText()).includes('寒冰寒冰青鋒短劍'),'original detail remains');
 results.push({mode,pages,hero});await p.close();console.log(mode+' equipment passed');
 }assert.deepEqual(errors,[]);}finally{await b.close();fs.writeFileSync('tmp/equipment-layout/results.json',JSON.stringify({results,errors},null,2));}})().catch(e=>{console.error(e);process.exitCode=1;});
