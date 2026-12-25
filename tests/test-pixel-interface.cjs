'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const assert=require('node:assert/strict');
const out='tmp/interface';
require('fs').mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch();
 try{
 for(const [mode,width,height] of [['desk',1440,900],['phone',390,844],['wide',844,390]]){
 const p=await b.newPage({viewport:{width,height},isMobile:mode!=='desk',hasTouch:mode!=='desk'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(7000);
 const shot=async name=>{
   await p.waitForTimeout(230);
   await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});
 };
 await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());
 await p.goto('http://127.0.0.1:8322');
 await p.locator('#po-film-skip').evaluate(button=>button.click());
 await shot('home');
 assert(await p.locator('#start-screen button').evaluateAll(buttons=>buttons.length===6&&buttons.every(button=>{
    const r=button.getBoundingClientRect();
    return r.width>0&&r.height>=44&&r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1;
 })),mode+' all home actions fit');
 await p.click('#new-game-btn');
 await p.fill('#character-name','白霜');
 await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
 await shot('create');
 assert.match(await p.innerText('#po-pick'),/護法真君/);
 await p.click('#po-compare');
 assert.match(await p.innerText('.is-selected .po-values'),/生命\s*160/);
 await shot('compare');
 assert(await p.locator('.class-choice-card').evaluateAll(cards=>cards.every(card=>{
   const box=card.getBoundingClientRect();
   return [...card.querySelectorAll('h3,.po-values span')].every(node=>{
     const r=node.getBoundingClientRect();
     return r.height>0&&r.top>=box.top-1&&r.bottom<=box.bottom+1&&r.left>=box.left-1&&r.right<=box.right+1;
   });
 })),mode+' comparison stays inside each class card');
 await p.click('#po-compare');
 if(await p.getByRole('button',{name:'職業詳情',exact:true}).isVisible())await p.getByRole('button',{name:'職業詳情',exact:true}).click();
 await shot('detail');
 await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await shot('skills');
 await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
 await shot('map');await p.click('#pw-compact');assert(await p.isHidden('#pw-status'));await shot('folded');
 await p.click('#pw-compact');assert(await p.isVisible('#pw-status'));await p.click('#pw-menu');await shot('menu');
 await p.fill('#pw-menu-search','背包');
 await p.keyboard.press('ArrowDown');
 assert(await p.locator('#pw-menu-results button').first().evaluate(n=>document.activeElement===n));
 await p.keyboard.press('Escape');
 for(const feature of ['bag','character','techniques','enlightenment','shop']){
   await visitService(p,feature);await shot(feature);
   // iPhone opens a focused dropdown by itself, so phone pages must never focus one on entry.
   if(mode!=='desk')assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'SELECT',feature+' opens without a dropdown');
   assert.equal(await p.locator('#pj-panel .pj-reading').isVisible(),false,feature+' text size lives in Settings');
   if(feature==='bag'){
     assert.equal(await p.locator('.pj-bag-empty:visible,.pj-bag-cell:visible').count(),await p.evaluate(()=>gameState.maxInventory||50));
     assert(await p.locator('.pj-storage progress').evaluate(n=>n.value===gameState.inventory.length&&n.max===(gameState.maxInventory||50)));

     const resize=size=>p.evaluate(v=>PixelSettings.update({textSize:v}),size);
     // The chosen filter must look different from its neighbours on phones.
     if(mode!=='desk')assert.deepEqual(await p.locator('.pj-filters button').evaluateAll(ns=>{for(const x of document.getAnimations())if(x instanceof CSSTransition)x.finish();return ns.filter(b=>getComputedStyle(b).backgroundColor==='rgb(255, 226, 172)').map(b=>b.getAttribute('aria-pressed'));}),['true']);
     // No browser menu over the game; text fields keep theirs for pasting.
     const blocked=await p.evaluate(()=>['.pj-bag-cell','.pj-bag-search'].map(q=>!document.querySelector(q).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))));
     assert.deepEqual(blocked,[true,false]);
     await resize('largest');
     assert.equal(await p.evaluate(()=>PixelSettings.getSnapshot().textSize),'largest');
     await p.click('.pj-view-mode');
     await shot('large');
     assert(await p.isVisible('.pj-reading-list .pj-bag-type'));
     assert.equal(await p.locator('.pj-reading-list .pj-bag-empty:visible').count(),0);
     await p.click('.pj-view-mode');
     await resize('standard');
   }
 }
 await p.keyboard.press('Escape');
 await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+60000));
 await require('./pixel-encounter-helpers.cjs').field(p);
 await p.evaluate(()=>{gameState.player.maxHp=gameState.player.hp=1000000;gameState.player.ap=50;PixelBattle.encounter();});
 for(let i=0;i<80&&!await p.isVisible('.atb-actions button[data-command=attack]:enabled');i++)await p.clock.runFor(150);
 await shot('battle');
 const available=await p.isEnabled('.atb-actions [data-command=skill]');
 await p.keyboard.press('2');
 assert.equal(await p.isVisible('.atb-menu[open]'),available,'shortcut respects skill availability');
 if(available)await p.keyboard.press('Escape');
 await p.keyboard.press('1');
 assert(await p.isDisabled('.atb-actions button[data-command=attack]'),'attack shortcut');
 assert.deepEqual(errors,[]);await p.close();console.log('PASS '+mode);
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
