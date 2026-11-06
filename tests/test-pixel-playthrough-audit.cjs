'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,approach,lines,accept,combat}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/audit-20261008');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(ok,label){assert.ok(ok,label);results.push(label);}
// Loading normalizes catalog metadata; compare actual reward identities and quantities.
const ledger=p=>p.evaluate(()=>JSON.stringify([gameState.player.gold,gameState.inventory.map(i=>[i.id,i.quantity||1]),gameState.pixelStory.claimed,gameState.pixelStory.rewardClaims]));
(async()=>{const b=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['portrait',390,844]]){
  const c=await b.newContext({viewport:{width,height},isMobile:mode==='portrait',hasTouch:mode==='portrait'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
  await p.locator('#pw-bag').click();await p.locator('.pj-item').filter({hasText:'出生禮包'}).click();await p.getByRole('button',{name:'使用物品',exact:true}).click();
  check(await p.locator('#pj-panel').innerText().then(t=>t.includes('出生禮包已開啟')),mode+' starter pack still commits its own rewards');await p.getByRole('button',{name:'整理行囊',exact:true}).click();await p.keyboard.press('Escape');
  // NPC placement fixtures avoid hours of walking; dialogue, combat input and settlement use real handlers.
  await approach(p,'elder');await accept(p,0);
  check(await p.evaluate(()=>PixelStorySystem.view(gameState).started),mode+' main quest accepted through dialogue');
  for(const id of ['innkeeper','treekeeper']){await approach(p,id);await lines(p);await p.getByRole('button',{name:'記下線索並保存',exact:true}).click();}
  check(await p.evaluate(()=>PixelStorySystem.view(gameState).step===2),mode+' two NPC clues recorded');await p.keyboard.press('Escape');
  await combat(p,'azure_foothills',mode==='portrait');check(await p.evaluate(()=>PixelStorySystem.view(gameState).step===3),mode+' actual battle advances quest once');
  await p.getByRole('button',{name:'返回原地',exact:true}).click();await approach(p,'elder');await lines(p);await p.getByRole('button',{name:'回報並領取紀念物',exact:true}).dblclick();
  check(await p.evaluate(()=>PixelStorySystem.view(gameState,'guardian.ch00').complete&&gameState.pixelStory.claimed.filter(id=>id==='guardian.ch00').length===1),mode+' chapter completed and claimed once');
  const saved=await ledger(p);await p.screenshot({path:path.join(out,mode+'-prologue-complete.png')});
  await p.reload();await p.locator('#load-game-btn').click();await p.waitForFunction(()=>window.PixelWorld?.active);
  check(await ledger(p)===saved,mode+' reload preserves inventory and chapter rewards without duplicate grants');
  check(await p.evaluate(()=>PixelStorySystem.view(gameState).route.chapterId==='guardian.ch01'&&!PixelStorySystem.view(gameState).locked),mode+' next chapter unlocked');await c.close();
 }
 check(!errors.length,'no runtime errors');
}finally{await b.close();fs.writeFileSync(path.join(out,'playthrough-results.json'),JSON.stringify({checks:results.length,results,errors},null,2));}console.log('PASS playthrough '+results.length);})().catch(e=>{console.error(e);process.exitCode=1;});
