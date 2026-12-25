'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),{fresh}=require('./test-pixel-story.cjs'),{setup}=require('./test-pixel-treasure-browser.cjs');
const out=path.resolve(__dirname,'../tmp/treasure-ledger');const checks=[];
const check=(value,label)=>{assert.ok(value,label);checks.push(label);console.log(label);};
async function ready(p){await p.locator('.ptr-book img').evaluateAll(images=>Promise.all(images.map(img=>img.decode().catch(()=>{}))));await p.clock.runFor(80);}
async function main(){const browser=await chromium.launch();const errors=[];try{
 for(const [mode,width,height] of [['desktop',1440,1000],['phone',390,844],['narrow',320,568],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p);await setup(p,'reward',null,'village',true);await p.keyboard.press('e');
  check(await p.locator('.pcs-head h3').innerText()==='發現寶箱',mode+' unopened ledger');
  check(await p.locator('#pj-panel').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}),mode+' dialog inside viewport');
  check(await p.locator('.ptr-reward').count()===0,mode+' rewards hidden before opening');await p.screenshot({path:path.join(out,mode+'-closed.png')});
  await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();await p.locator('.pcs-stage:not(.is-playing)').waitFor();await ready(p);
  const record=await p.evaluate(()=>gameState.pixelTreasure.history[0]);
  check(await p.locator('.ptr-reward').count()===record.rewards.length,mode+' real reward count');
  for(let i=0;i<record.rewards.length;i++){
   const r=record.rewards[i],row=p.locator('.ptr-reward').nth(i);if(r.item)check((await row.innerText()).includes(r.item.name),mode+' real item name '+i);
   await row.click();check(await p.locator('.ptr-inspection').isVisible(),mode+' inspect '+i);
   if(r.item&&r.item.type!=='consumable')check(await p.locator('.ptr-inspection .ped-details').count()===1,mode+' actual equipment effects');
   check(await p.locator('.ptr-page').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' inspection fits '+i);
   await ready(p);if(i===0)await p.screenshot({path:path.join(out,mode+'-inspection.png')});if(r.item&&r.item.type!=='consumable')await p.screenshot({path:path.join(out,mode+'-equipment.png')});await p.getByRole('button',{name:'收起',exact:true}).click();
  }
  check(await p.evaluate(()=>[...document.querySelectorAll('.ptr-book img')].every(i=>i.complete&&i.naturalWidth>0)),mode+' item art loaded');
  check(await p.locator('.ptr-ledger').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' ledger fits');
  check(await p.evaluate(r=>JSON.stringify(gameState.pixelTreasure.history[0])===JSON.stringify(r),record),mode+' inspection preserves receipt');
  await p.locator('.ptr-ledger').evaluate(n=>n.scrollTop=0);await ready(p);await p.screenshot({path:path.join(out,mode+'-reward.png')});
  if(mode==='desktop'){
   for(const type of ['empty','penalty']){await setup(p,type,type==='penalty'?'hp':null);if(type==='penalty')await p.evaluate(()=>gameState.player.hp=1);await p.keyboard.press('e');await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();check(await p.locator('.ptr-outcome').getAttribute('data-result')===type,type+' correct outcome');if(type==='penalty')check(await p.locator('.ptr-outcome>b').innerText()==='−0','actual zero loss displayed');await p.screenshot({path:path.join(out,type+'.png')});}
   await setup(p,'reward',null,'village',true);await p.evaluate(()=>{gameState.autoEquipment.enabled=false;gameState.autoEquipment.autoSalvage=false;gameState.inventory=Array.from({length:gameState.maxInventory},(_,i)=>({id:9000+i,type:'consumable',subtype:'starter_pack',name:'容量測試'}));});await p.keyboard.press('e');await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();check((await p.locator('.ptr-reward-list').innerText()).includes('待領取'),'full bag status correct');
   await setup(p,'reward');await p.keyboard.press('e');await p.evaluate(()=>{window.put=storage.setItem;storage.setItem=()=>{throw Error('ledger QA');};});await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();check(await p.locator('.pcs-stage').getAttribute('data-state')==='pending','failure not marked saved');check(await p.locator('.ptr-reward').count()===0,'failure does not show delivered rewards');await p.evaluate(()=>storage.setItem=put);await p.getByRole('button',{name:'重試保存與結算',exact:true}).click();check(await p.locator('.pcs-stage').getAttribute('data-state')==='opened','retry saved status');
  }
  await p.locator('.pcs-stage:not(.is-playing)').waitFor();await p.locator('.pcs-hint').click();check(!(await p.locator('#pj-panel').isVisible()),mode+' return to map');await context.close();
 }
 check(!errors.length,'no browser errors '+errors.join(';'));fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));
 }finally{await browser.close();}}
main().catch(e=>{console.error(e);process.exitCode=1;});
