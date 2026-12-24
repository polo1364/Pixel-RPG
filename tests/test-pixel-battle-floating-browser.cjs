'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {field}=require('./pixel-encounter-helpers.cjs'),out=path.resolve(__dirname,'../tmp/battle-floating-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],bad=[];const check=(v,s)=>{assert.ok(v,s);checks.push(s);};
async function setup(p){
 /* 時鐘須先於頁面載入安裝，否則遊戲的 1 秒與 10 秒計時器仍照真實時間跑，會在存底與比對之間改動狀態。 */await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','雲遊長風');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.evaluate(()=>PixelBattleVfx.ready);
 await p.clock.pauseAt(new Date(Date.now()+60000));await field(p);await p.evaluate(()=>{gameState.player.skills=['bu-qu-yi-zhi'];gameState.player.maxHp=gameState.player.hp=1000000;gameState.player.ap=50;PixelBattle.encounter();});await p.evaluate(()=>PixelBattleCharacterArt.sprite('護法真君').decode());await p.clock.runFor(80);
}
async function layout(p,label){
 const boxes=await p.evaluate(()=>{const r=document.querySelector('.pb-arena').getBoundingClientRect();return [...document.querySelectorAll('.pb-floating-card')].filter(n=>n.checkVisibility()).map(n=>{const b=n.getBoundingClientRect();return {x:b.x-r.x,y:b.y-r.y,w:b.width,h:b.height,inside:b.x>=r.x-1&&b.right<=r.right+1&&b.y>=r.y-1&&b.bottom<=r.bottom+1,clipped:n.scrollWidth>n.clientWidth+1};});});
 check(boxes.every(b=>b.inside),label+' vitals inside arena '+JSON.stringify(boxes));check(boxes.every(b=>!b.clipped),label+' long names and HP fit');
 check(!boxes.some((a,i)=>boxes.slice(i+1).some(b=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1)),label+' HUD cards do not overlap');
 check(await p.locator('#pb-screen').evaluate(n=>n.scrollWidth<=n.clientWidth+1),label+' no horizontal scroll');
 check(await p.evaluate(()=>{const a=document.querySelector('.pb-enemy-card').getBoundingClientRect(),b=document.querySelector('.pb-figure').getBoundingClientRect();return a.bottom<=b.top+1||a.right<=b.left+1||b.right<=a.left+1;}),label+' main monster body clear of its nameplate');
}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height] of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop',deviceScaleFactor:mode==='portrait'?3:1}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url());});await setup(p);
  check(await p.locator('.pb-player-card').isVisible(),mode+' real combat shows floating player');check(await p.locator('.pb-player-info h2').isHidden(),mode+' original player summary compact in combat');
  check(await p.locator('.pb-footer button').first().evaluate(n=>{const r=n.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.height>=44;}),mode+' initial action visible and touch sized');
  check(await p.evaluate(()=>{const a=document.querySelector('.pb-enemy-card').getBoundingClientRect(),b=document.querySelector('.pb-figure').getBoundingClientRect();return a.bottom<=b.top+1||a.right<=b.left+1||b.right<=a.left+1;}),mode+' monster label does not cover monster');
  check((await p.locator('.pb-player-card .pb-identity').textContent()).includes('雲遊長風Lv.1'),mode+' real name and level');
  await layout(p,mode+' single');await p.screenshot({path:path.join(out,mode+'-combat.png')});
  const before=await p.evaluate(()=>JSON.stringify(gameState));await p.evaluate(()=>{PixelBattle.updateEnemy(150,1000,false);PixelBattle.updatePlayer(50,1000);PixelBattle.gauges(62,74);});
  check(await p.evaluate(()=>document.querySelector('.pb-player-card .pb-player-hp').value===5&&document.querySelector('.pb-enemy-hp').value===15),mode+' HP values follow update events');
  check(await p.locator('.pb-floating-card[data-danger=true]').count()===2,mode+' low HP warning on both sides');check((await p.locator('.pb-player-card .pb-hp-text').textContent()).includes('危急 50 / 1,000'),mode+' exact formatted HP');
  check(await p.evaluate(()=>document.querySelector('.pb-player-card .pb-atb').value===62&&document.querySelector('.pb-enemy-card .pb-atb').value===74),mode+' real ATB values');check(await p.evaluate(x=>JSON.stringify(gameState)===x,before),mode+' display updates do not mutate progress');
  await p.locator('.pvp-battle-tools').getByRole('button',{name:'交戰紀錄',exact:true}).click();check(await p.locator('#pvp-info[open] ol').isVisible(),mode+' combat journal accessible');await p.locator('#pvp-info').getByRole('button',{name:'返回',exact:true}).click();
  await p.evaluate(()=>{document.querySelector('.pb-player-card h2').textContent='雲遊長風・青雲山問道行者';document.querySelector('.pb-enemy-card h2').textContent='黑風寨主・青雲山麓精英守衛';});await p.clock.runFor(40);await layout(p,mode+' long single');await p.screenshot({path:path.join(out,mode+'-long-low.png')});
  if(mode==='portrait'){await p.setViewportSize({width:844,height:390});await p.clock.runFor(40);await layout(p,'rotation landscape long');await p.setViewportSize({width:390,height:844});await p.clock.runFor(40);await layout(p,'rotation portrait long');}
  await p.evaluate(()=>PixelBattle.begin({...gameState.activeEncounter.enemySnapshot,catalogId:'azure-ancient-pine-spirit',baseName:'古松精怪',name:'古松精怪'}));await p.clock.runFor(40);await layout(p,mode+' large monster');await p.evaluate(()=>PixelBattle.begin(gameState.activeEncounter.enemySnapshot));await p.clock.runFor(40);
  if(mode==='desktop'){
   await p.evaluate(()=>{gameState.pixelBattle.challenge={kind:'tower',floor:5};PixelBattle.begin({...gameState.activeEncounter.enemySnapshot,icon:'⚔️'});});await p.clock.runFor(40);
   check((await p.locator('.pb-enemy-card>small').textContent()).length<40,'tower floating label keeps short kind');await p.locator('.pvp-battle-tools').getByRole('button',{name:'交戰紀錄',exact:true}).click();check((await p.locator('#pvp-info[open]').textContent()).includes('暴擊'),'tower full stats remain accessible in journal');await p.locator('#pvp-info').getByRole('button',{name:'返回',exact:true}).click();await layout(p,'tower HUD');
   await p.locator('.pb-footer button').first().click();await p.getByRole('button',{name:'繼續戰鬥',exact:true}).click();check((await p.locator('.pb-enemy-card>small').textContent()).length<40,'tower cancel surrender keeps compact nameplate');
   await p.evaluate(()=>{delete gameState.pixelBattle.challenge;PixelBattle.begin(gameState.activeEncounter.enemySnapshot);});await p.clock.runFor(40);
  }
  for(const count of [2,3]){await p.evaluate(count=>{const art=PixelMonsterArt.records.filter(r=>r.regionId==='azure_foothills').slice(0,count);window.qaFoes=Object.freeze(art.map((r,i)=>Object.freeze({catalogId:r.id,name:r.name+'・青雲山麓精英守衛',level:20+i,hp:400+i*100,maxHp:1000,image:r.file})));PixelBattleVfx.start(document.querySelector('.pb-arena'),gameState.player,qaFoes,[]);},count);await p.clock.runFor(80);check(await p.locator('.pb-extra-hud').count()===count-1,mode+' '+count+' foe labels');check(await p.evaluate(()=>qaFoes.every(f=>!('loaded' in f)&&!('art' in f))),mode+' '+count+' immutable foe inputs');await layout(p,mode+' '+count+' long foes');await p.screenshot({path:path.join(out,mode+'-'+count+'-foes.png')});}
  await p.locator('.pb-footer button').first().click();await p.getByRole('button',{name:'確認認輸',exact:true}).click();await p.waitForFunction(()=>PixelBattle.phase==='result');
  check(await p.locator('.pb-player-card').isHidden(),mode+' result hides floating player');check(await p.locator('#pb-screen .pb-outcome').isVisible(),mode+' result restores full original player');check(await p.locator('.pb-extra-hud').count()===0,mode+' settlement removes extra labels');await p.screenshot({path:path.join(out,mode+'-result.png')});await c.close();
 }
 check(errors.length===0,'no browser errors');check(bad.length===0,'no HTTP failures');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors,bad},null,2));console.log('PASS floating battle HUD '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,bad,error:String(e)},null,2));console.error(e);process.exitCode=1;});
