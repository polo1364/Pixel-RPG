'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');const {visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/native-journey-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(v,t){assert.ok(v,t);results.push(t);}
async function setup(p){await fresh(p);}
async function tab(p,id){await p.locator(`#pj-panel [data-page="${id}"]`).click();}
async function reveal(p,selector){const item=p.locator(selector);for(let i=0;i<9&&!await item.isVisible();i++)await p.getByRole('button',{name:/下一頁/}).first().click();return item;}
async function layout(p,label){check(await p.locator('#pj-panel').evaluate(n=>{const r=n.getBoundingClientRect();return r.x>=-1&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),label+' panel fits viewport');}
(async()=>{const b=await chromium.launch();try{
for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
 const c=await b.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 await setup(p);const start=await p.evaluate(()=>PixelWorld.getSnapshot());await p.click('#pw-bag');
 check(await p.locator('#pj-panel').isVisible(),mode+' bag opens directly over map');
 check(await p.evaluate(()=>PixelWorld.active&&!document.querySelector('#pj-panel .modal')&&!document.querySelector('#pl-legacy .modal')),mode+' native panel contains no hosted legacy modal');
 await layout(p,mode);await p.screenshot({path:path.join(out,mode+'-bag.png')});
 await p.locator('.pj-item').filter({hasText:'出生禮包'}).click();await p.getByRole('button',{name:'使用物品',exact:true}).click();
 check(await p.locator('#pj-panel').innerText().then(t=>t.includes('出生禮包已開啟')),mode+' starter rewards use native receipt');
 check(await p.locator('.starter-pack-reward-modal').count()===0,mode+' no legacy reward popup');
 await p.screenshot({path:path.join(out,mode+'-rewards.png')});await p.getByRole('button',{name:'整理行囊',exact:true}).click();
 const weapon=await p.evaluate(()=>gameState.inventory.find(i=>getPlayerEquipmentSlot(i)==='weapon'));
 await p.locator(`[data-item-id="${weapon.id}"]`).click();await p.getByRole('button',{name:'裝備到主手',exact:true}).click();
 check(await p.evaluate(id=>String(gameState.player.equipment.weapon.id)===String(id),weapon.id),mode+' equip uses original hand rules');
 await tab(p,'character');await (await reveal(p,'[data-equipment-slot="weapon"]')).click();
 await p.screenshot({path:path.join(out,mode+'-equipment.png')});await p.getByRole('button',{name:'卸下裝備',exact:true}).click();
 check(await p.evaluate(()=>!gameState.player.equipment.weapon),mode+' unequip returns item to bag');
 check(await p.evaluate(pos=>JSON.stringify(PixelWorld.getSnapshot().position)===JSON.stringify(pos),start.position),mode+' bag operations preserve map position');await visitService(p,'shop');await p.evaluate(()=>{gameState.player.gold=1000;});await p.locator('[data-shop-index="0"]').click();
 await p.getByRole('spinbutton',{name:'購買數量'}).fill('2');await p.getByRole('button',{name:'確認購買',exact:true}).click();
 await p.screenshot({path:path.join(out,mode+'-shop.png')});await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).dblclick();
 await p.locator('.pj-confirm').getByRole('button',{name:'完成',exact:true}).click();
 check(await p.evaluate(()=>gameState.player.gold===850),mode+' one confirmed purchase even on double click');
 // Unaffordable orders are refused up front with the exact shortfall, before any confirmation step.
 await p.evaluate(()=>{gameState.player.gold=0;});await p.getByRole('button',{name:'確認購買',exact:true}).click();
 check(await p.locator('.pj-confirm').count()===0&&await p.evaluate(()=>document.getElementById('pj-panel').innerText.includes('靈石不足')),mode+' insufficient funds explained before confirmation');
 check(await p.evaluate(()=>gameState.player.gold===0),mode+' insufficient funds never go negative');
 await visitService(p,'stats');await layout(p,mode+' stats');await p.screenshot({path:path.join(out,mode+'-stats.png')});
 await visitService(p,'skills');const servicePosition=await p.evaluate(()=>PixelWorld.getSnapshot().position);check(await p.locator('.pj-skill-choice').count()===3,mode+' all three birth skills visible');
 await p.keyboard.press('Escape');check(!await p.locator('#pj-panel').isVisible(),mode+' Escape returns to map');
 const finish=await p.evaluate(()=>PixelWorld.getSnapshot());check(JSON.stringify(servicePosition)===JSON.stringify(finish.position)&&!finish.moving,mode+' operations preserve location and stop movement');
 await p.keyboard.down('ArrowLeft');await p.clock.runFor(180);await p.keyboard.up('ArrowLeft');
 check(await p.evaluate(x=>PixelWorld.getSnapshot().position.x<x,servicePosition.x),mode+' walking resumes after closing');
 check(await p.evaluate(()=>!document.body.innerText.includes('返回原介面')),mode+' no old interface navigation');
 await c.close();console.log(mode+' passed');
}
check(!errors.length,'no runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS native journey '+results.length);
}finally{await b.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
