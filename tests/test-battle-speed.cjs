'use strict';
// 戰鬥速度：設定頁與戰鬥畫面的倍速鈕連動、會記住，出手到命中的時間照倍率縮短，版面不重疊。
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/battle-speed/';fs.mkdirSync(out,{recursive:true});
let checks=0;const check=(v,t)=>{assert.ok(v,t);checks++;};
(async()=>{const b=await chromium.launch();try{
 for(const [mode,width,height,phone] of [['desktop',1440,900,false],['landscape',844,390,false],['phone',844,390,true]]){
  const p=await (await b.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'})).newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await fresh(p,'劍仙真君');if(phone)await p.evaluate(()=>document.documentElement.setAttribute('data-px-phone',''));
  await field(p);
  // 設定頁
  check(await p.evaluate(()=>PixelSettings.getSnapshot().battleSpeed==='1'&&PixelBattleClock.speed===1),mode+' default speed');
  await p.evaluate(()=>PixelSettings.open());
  const choice=p.locator('#px-settings [data-preference=battleSpeed]');
  if(mode==='desktop'){
   assert.deepEqual(await choice.allTextContents(),['標準','1.5 倍','2 倍']);checks++;
   await choice.nth(1).click();
   check(await p.evaluate(()=>PixelSettings.getSnapshot().battleSpeed==='1.5'&&PixelBattleClock.speed===1.5&&JSON.parse(localStorage.getItem('pixel_rpg_settings')).battleSpeed==='1.5'),'settings row applies and saves');
   check(await choice.nth(1).getAttribute('aria-pressed')==='true','settings row shows the choice');
   await choice.nth(0).click();
  }
  await p.evaluate(()=>PixelSettings.close());
  await p.clock.install();
  await p.evaluate(()=>{const g=generateEnemy;generateEnemy=(...a)=>Object.assign(g(...a),{atk:1,baseAtk:1,hp:5e6,maxHp:5e6,speed:20,dodge:0,affixes:[]});try{gameState.player.ap=50;if(!PixelBattle.encounter())throw Error('no battle');}finally{generateEnemy=g;}});
  const attack=p.locator('[data-command=attack]'),speed=p.locator('.atb-speed');
  const ready=async()=>{for(let i=0;i<400&&!(await attack.count()&&await attack.isEnabled());i++)await p.clock.runFor(100);check(await attack.isEnabled(),mode+' player turn');};
  await ready();
  check(await speed.count()===1&&(await speed.textContent()).includes('1倍')&&await speed.getAttribute('aria-pressed')==='false',mode+' speed button starts at standard');
  const boxes=await p.evaluate(()=>[...document.querySelectorAll('#pb-screen button')].filter(n=>n.checkVisibility()).map(n=>{const r=n.getBoundingClientRect();return {text:n.textContent.trim().slice(0,8),speed:n.classList.contains('atb-speed'),l:r.left,t:r.top,r:r.right,b:r.bottom};}));
  const me=boxes.find(x=>x.speed);
  check(me&&me.l>=0&&me.r<=width+1&&me.t>=0&&me.b<=height+1&&me.b-me.t>=44&&me.r-me.l>=44,mode+' speed button on screen and touch sized '+JSON.stringify(me));
  const hit=boxes.filter(x=>x!==me&&x.l<me.r-1&&x.r>me.l+1&&x.t<me.b-1&&x.b>me.t+1);
  check(!hit.length,mode+' speed button overlaps nothing '+JSON.stringify(hit));
  const others=boxes.filter(x=>!x.speed);
  check(others.every(x=>x.l>=-1&&x.r<=width+1&&x.b<=height+1),mode+' other buttons stay on screen');
  check(!others.some((x,i)=>others.some((y,j)=>j>i&&x.l<y.r-1&&x.r>y.l+1&&x.t<y.b-1&&x.b>y.t+1)),mode+' other buttons do not overlap each other');
  await p.screenshot({path:out+mode+'.png'});
  const cast=async()=>{await attack.click();let ms=0;for(;ms<4000&&!await p.evaluate(()=>PixelATB.current?.move?.resolved);ms+=10)await p.clock.runFor(10);return ms;};
  const normal=await cast();await ready();
  await speed.click();check((await speed.textContent()).includes('1.5倍')&&await speed.getAttribute('aria-pressed')==='true',mode+' first click is 1.5x');
  await speed.click();check((await speed.textContent()).includes('2倍')&&await p.evaluate(()=>PixelSettings.getSnapshot().battleSpeed==='2'&&PixelBattleClock.speed===2),mode+' second click is 2x and synced');
  const fast=await cast();
  check(normal>=300&&Math.abs(fast-normal/2)<=Math.max(40,normal*.12),mode+' hit lands in half the time: '+normal+' -> '+fast);
  await ready();
  const hp=await p.evaluate(()=>gameState.player.hp);
  await speed.click();check((await speed.textContent()).includes('1倍')&&await p.evaluate(()=>PixelBattleClock.speed===1),mode+' third click returns to standard');
  check(await p.evaluate(()=>JSON.parse(localStorage.getItem('pixel_rpg_settings')).battleSpeed==='1'),mode+' choice saved');
  check(hp>0,mode+' player alive');
  check(!errors.length,mode+' no runtime errors: '+errors.join(' | '));
  console.log(mode,'hit time',normal,'->',fast);
  await p.close();
 }
 console.log('PASS battle speed '+checks);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
