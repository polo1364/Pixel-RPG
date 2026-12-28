'use strict';
// 行動日誌與結算 5 秒倒數：真的打一場、真的分解，核對日誌、倒數、停止倒數與重新載入。
// 用法：node tests/test-pixel-activity.cjs [desktop|phone|portrait]，SHOTS=資料夾 時存圖。
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,combat}=require('./test-pixel-story.cjs');
const {worldReady}=require('./pixel-service-test-helpers.cjs');
const SIZE={desktop:{width:1440,height:810},phone:{width:844,height:390},portrait:{width:390,height:844}};
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
async function step(p,ms){for(let t=0;t<ms;t+=100)await p.clock.fastForward(100);}
async function run(browser,mode){
 const touch=mode!=='desktop',c=await browser.newContext({viewport:SIZE[mode],hasTouch:touch,isMobile:touch}),p=await c.newPage(),errors=[];
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
 const shot=n=>process.env.SHOTS&&p.screenshot({path:path.join(process.env.SHOTS,mode+'-'+n+'.png')});
 const press=l=>touch?l.tap():l.click(),say=n=>mode+' '+n,log=()=>p.evaluate(()=>PixelActivity.entries);
 const count=()=>p.locator('#pb-screen .pb-countdown').textContent({timeout:1000}).catch(()=>null);
 await fresh(p);await step(p,touch?3600:300);
 check(await p.evaluate(()=>PixelActivity.open)===!touch,say('window opens by default only on desktop'));
 const size=await p.locator('#pw-activity').evaluate(n=>[...n.children].filter(x=>x.checkVisibility({visibilityProperty:true})).map(x=>x.getBoundingClientRect()).reduce((s,r)=>s+r.width*r.height,0));
 if(touch)check(size<=44*44+60,say('folded log only takes one small button'));
 // 換裝不算得失；分解記成分解並列出取得的碎片。
 await p.evaluate(()=>{for(const [id,name,type]of [['qa-a','青鋼劍','weapon'],['qa-b','布頭巾','helmet']])gameState.inventory.push({id,name,type,rarity:'rare',level:1,atk:1});PixelActivity.because('開啟寶箱');persistGameSnapshot({silent:true});});await step(p,200);
 let last=(await log()).at(-1);check(last.kind==='gain'&&last.title==='開啟寶箱'&&['青鋼劍','布頭巾'].every(n=>last.gains.some(g=>g.name===n)),say('gains list every item'));
 if(touch){await new Promise(r=>setTimeout(r,400));/* 淡入用真實時間 */check(await p.locator('.pac-ticker').evaluate(n=>getComputedStyle(n).visibility==='visible'),say('ticker shows briefly'));await step(p,3300);check(await p.locator('.pac-ticker').evaluate(n=>!n.dataset.show),say('ticker leaves by itself'));}
 let size0=(await log()).length;
 await p.evaluate(()=>{const p=gameState.player,i=gameState.inventory.findIndex(x=>x.id==='qa-a'),old=p.equipment.weapon;p.equipment.weapon=gameState.inventory[i];gameState.inventory.splice(i,1,...old?[old]:[]);persistGameSnapshot({silent:true});});await step(p,200);
 check((await log()).length===size0,say('changing gear is not a gain or loss'));
 const shards=await p.evaluate(()=>{const b=gameState.player.shards;salvageItem('qa-b',{keepBag:true});return gameState.player.shards-b;});await step(p,200);
 last=(await log()).at(-1);check(last.kind==='salvage'&&last.title.includes('布頭巾')&&last.gains.some(g=>g.name==='裝備碎片'&&g.count===shards),say('salvage names the item and its shards'));
 // 失敗的交易被還原時不留紀錄。
 size0=(await log()).length;await p.evaluate(()=>{const before=JSON.stringify(gameState);gameState.player.gold+=999;gameState=JSON.parse(before);persistGameSnapshot({silent:true});});await step(p,200);
 check((await log()).length===size0,say('rolled back change leaves no entry'));
 // 真的打一場。
 const gold=await p.evaluate(()=>gameState.player.gold);await combat(p);await step(p,300);
 const won=await p.evaluate(()=>({outcome:gameState.pixelBattle.outcome,name:gameState.pixelBattle.enemyName,gold:gameState.player.gold,kills:gameState.stats.kills}));
 check(won.outcome==='victory',say('battle won'));
 const fights=(await log()).filter(e=>e.kind==='battle');
 check(fights.length===1&&fights[0].won&&fights[0].gains.find(g=>g.name==='靈石')?.count===won.gold-gold,say('one battle entry with the exact stones gained'));
 await p.locator('#pb-screen .pb-countdown').waitFor();const first=await count();check(/^\([1-5]\)$/.test(first),say('countdown visible'));await shot('countdown');
 check(await p.getByRole('button',{name:'返回原地',exact:true}).count()===1,say('button keeps its plain name'));
 for(let i=0;i<60&&await p.evaluate(()=>PixelBattle.active);i++)await step(p,100);
 check(await p.evaluate(()=>!PixelBattle.active&&PixelWorld.active&&gameState.pixelBattle===null),say('closes by itself'));
 check(await p.evaluate(()=>gameState.player.gold)===won.gold,say('auto close pays nothing twice'));
 await step(p,200);
 // 第二場：點一下畫面就停止倒數。
 await combat(p);await p.locator('#pb-screen .pb-countdown').waitFor();const from=await count();await step(p,1000);const later=await count();check(later!==null&&Number(later[1])<=Number(from[1]),say('countdown moves down'));
 await p.locator('#pb-screen .pb-outcome').click({position:{x:12,y:12}});check(await count()===null,say('touching the result stops the countdown'));await step(p,8000);
 check(await p.evaluate(()=>PixelBattle.phase==='result'),say('stays open after stopping'));await p.getByRole('button',{name:'返回原地',exact:true}).click();await step(p,300);
 check(await p.evaluate(()=>!PixelBattle.active),say('manual return still works'));
 // 打開、分類、展開看舊的。
 if(touch){check(Number(await p.locator('.pac-badge').textContent())>0,say('badge counts unseen entries'));await press(p.locator('.pac-toggle'));}
 await p.locator('.pac-window').waitFor();await shot('open');
 await p.evaluate(()=>{for(let i=1;i<=60;i++){gameState.player.gold+=i;PixelActivity.because('巡行所得 '+i);persistGameSnapshot({silent:true});PixelActivity.flush();}});
 await press(p.locator('.pac-tabs [data-kind=battle]'));check(await p.locator('.pac-row').count()===2&&await p.locator('.pac-row:not([data-kind=battle])').count()===0,say('battle filter'));
 await press(p.locator('.pac-tabs [data-kind=all]'));const low=await p.locator('.pac-window').boundingBox();
 if(mode==='phone'){const stick=await p.locator('.pw-stick').boundingBox();check(low.y+low.height<=stick.y+1&&low.width<SIZE.phone.width*.4,say('open window leaves the stick and map clear'));}
 const spot=await p.evaluate(()=>PixelWorld.getSnapshot().position);
 await press(p.locator('.pac-grow'));await step(p,200);const tall=await p.locator('.pac-window').boundingBox();check(tall.height>low.height*1.3,say('expand makes it taller'));
 check(tall.y>=0&&tall.x>=0&&tall.x+tall.width<=SIZE[mode].width+1&&tall.y+tall.height<=SIZE[mode].height+1,say('expanded window stays on screen'));
 await p.locator('.pac-list').evaluate(n=>{n.scrollTop=n.scrollHeight;});await step(p,200);await shot('tall');
 check(await p.locator('.pac-row').evaluateAll(n=>n.some(x=>x.textContent.includes('開啟寶箱'))),say('oldest entries can be reached'));
 await p.locator('.pac-list').click({position:{x:30,y:30}});await step(p,500);
 const now=await p.evaluate(()=>PixelWorld.getSnapshot().position);check(Math.hypot(now.x-spot.x,now.y-spot.y)<2,say('tapping the log does not walk'));
 check(await p.locator('.pac-tabs button,.pac-toggle').evaluateAll(n=>n.every(x=>x.scrollWidth<=x.clientWidth+1&&x.getBoundingClientRect().height>=36)),say('buttons are not clipped'));
 // 重新載入仍看得到。
 await step(p,1200);const before=(await log()).map(e=>e.title);await p.reload();await p.click('#load-game-btn');await worldReady(p);await step(p,300);
 const after=(await log()).map(e=>e.title);check(before.every((t,i)=>after[i]===t)&&after.length===before.length,say('entries survive reload without duplicates'));
 check(errors.length===0,say('no page errors '+errors.join(' / ')));await c.close();
}
(async()=>{const browser=await chromium.launch();try{for(const mode of process.argv[2]?[process.argv[2]]:Object.keys(SIZE))await run(browser,mode);console.log('PASS activity '+checks);}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
