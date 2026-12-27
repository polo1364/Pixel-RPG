'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');const {visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/native-journey-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(v,t){assert.ok(v,t);results.push(t);}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height] of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  await fresh(p);
  await p.click('#pw-menu');await p.screenshot({path:path.join(out,mode+'-menu.png')});
  await p.getByRole('button',{name:/背包與道具/}).click();
  check(await p.locator('#pj-panel').isVisible(),mode+' grouped travel menu opens native inventory');
  // Fill the real 50-slot minimum: the original stat timer restores artificially lowered capacity.
  // All filler items belong only to this isolated test character.
  await p.evaluate(()=>{gameState.maxInventory=50;while(gameState.inventory.length<50)gameState.inventory.push({id:'qa-capacity-'+gameState.inventory.length,type:'consumable',subtype:'qa_capacity',name:'驗收佔位物品',quantity:1});});
  await p.locator('.pj-item').filter({hasText:'出生禮包'}).click();await p.getByRole('button',{name:'使用物品',exact:true}).click();
  check(await p.evaluate(()=>gameState.inventory.some(i=>i.subtype==='starter_pack')),mode+' full bag retains unopened starter pack');
  await p.evaluate(()=>{gameState.inventory=gameState.inventory.filter(i=>i.subtype!=='qa_capacity');});await p.getByRole('button',{name:'使用物品',exact:true}).click();await p.getByRole('button',{name:'整理行囊',exact:true}).click();
  await visitService(p,'skills');
  const before=await p.evaluate(()=>gameState.inventory.filter(i=>i.subtype?.startsWith('skill_reset_')).reduce((a,i)=>a+(i.quantity||1),0));
  if(!await p.locator('.pj-skill').isVisible())await p.locator('.pj-skill-choice').first().click(); // phones open the chosen skill first
  await (await require('./pixel-pager-helpers.cjs').reveal(p,'.pj-skill button:enabled:has-text("重置")')).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).dblclick();
  check(await p.evaluate(n=>gameState.inventory.filter(i=>i.subtype?.startsWith('skill_reset_')).reduce((a,i)=>a+(i.quantity||1),0)===n-1,before),mode+' double click reset consumes exactly one scroll');
  check(await p.evaluate(()=>gameState.player.skills.length===3&&new Set(gameState.player.skills).size===3&&!document.getElementById('skill-reset-modal').classList.contains('active')),mode+' reset retains three unique skills and closes legacy side effect');
  await p.keyboard.press('Escape');
  await context.close();console.log(mode+' safety passed');
 }
 check(errors.length===0,'no runtime errors');fs.writeFileSync(path.join(out,'safety-results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS native safety '+results.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'safety-failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
