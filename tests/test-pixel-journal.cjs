'use strict';
const {visitService}=require('./pixel-service-test-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),{fresh,combat}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/journal-qa');fs.mkdirSync(out,{recursive:true});const results=[],errors=[],http=[];
const check=(v,t)=>{assert.ok(v,t);results.push(t);console.log(t);};
const menu=async p=>{if(await p.evaluate(()=>PixelServiceAccess.can('journal')))await p.evaluate(()=>PixelJourney.open('journal'));else await visitService(p,'journal');};
const filter=(p,t)=>p.locator(`[data-log-filter="${t}"]`).click();
async function main(){const browser=await chromium.launch();try{
 for(const [mode,viewport]of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390}})){
  const c=await browser.newContext({viewport,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());await fresh(p);
  await visitService(p,'journal');
  // Creation emits a variable number of queued notices; drain them before the fixed fixture.
  for(let i=0;i<40&&await p.evaluate(()=>isProcessingLog||logQueue.length>0);i++)await p.clock.runFor(500);
  assert.ok(await p.evaluate(()=>!isProcessingLog&&logQueue.length===0),'creation queue drained');
  await p.evaluate(()=>{document.querySelectorAll('#battle-log .log-entry[data-log-type]').forEach(n=>n.remove());for(const [type,text]of [['系統','從青禾村啟程。'],['戰鬥','山麓妖獸逼近，拔劍迎敵。'],['技能','施展護身法訣。'],['掉落','獲得回血丹。'],['商店','補充行囊藥品。'],['卡牌','收錄一張卡牌。']])displayLog(type,text);filterLogs('技能');});
  await menu(p);check(await p.locator('#pj-panel[data-screen=journal]').isVisible(),mode+' menu opens native journal');
  if(await p.locator('.pjl-entries li').count()!==6)fs.writeFileSync(path.join(out,mode+'-source-diagnostic.json'),JSON.stringify(await p.evaluate(()=>({source:[...document.querySelectorAll('#battle-log .log-entry[data-log-type]')].map(n=>n.textContent),visible:document.querySelector('.pjl-entries').textContent,queue:logQueue})),null,2));
  check(await p.locator('.pjl-entries li').count()===6,mode+' ignores legacy hidden filter');
  check(await p.locator('[data-log-filter=all]').evaluate(n=>n===document.activeElement),mode+' initial focus');await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');check(await p.locator('.pjl-entries li').count()===1&&await p.locator('.pjl-type').textContent()==='戰鬥',mode+' keyboard filter');
  const pos=await p.evaluate(()=>PixelWorld.getSnapshot().position);assert.ok(Number.isFinite(pos.x));await p.keyboard.down('w');await p.clock.runFor(250);await p.keyboard.up('w');check(await p.evaluate(()=>JSON.stringify(PixelWorld.getSnapshot().position))===JSON.stringify(pos),mode+' movement stopped');
  for(const type of ['技能','掉落','系統']){await filter(p,type);check(await p.locator('.pjl-type').textContent()===type,mode+' exact filter '+type);}
  await p.selectOption('.pjl-other select','商店');check(await p.locator('.pjl-type').textContent()==='商店',mode+' other category');
  await p.evaluate(()=>displayLog('商店','藥品補給完成。'));await p.waitForFunction(()=>document.querySelectorAll('.pjl-entries li').length===2);check(await p.locator('.pjl-message').first().textContent().then(t=>t.includes('藥品補給完成')),mode+' live arrival newest first');
  await p.evaluate(()=>displayLog('修行新類型','調息片刻。'));await p.waitForFunction(()=>[...document.querySelectorAll('.pjl-other option')].some(n=>n.value==='修行新類型'));check(await p.locator('.pjl-entries li').count()===2,mode+' new types retained without breaking filter');
  await filter(p,'all');await p.clock.runFor(350);check(await p.locator('.pjl-journal').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' no horizontal overflow');check(await p.evaluate(()=>innerWidth===visualViewport.width),mode+' no legacy viewport scaling');await p.screenshot({path:path.join(out,mode+'-journal.png')});
  await filter(p,'技能');await p.getByRole('button',{name:'清除已顯示紀錄',exact:true}).click();check(await p.getByRole('button',{name:'保留紀錄',exact:true}).evaluate(n=>n===document.activeElement),mode+' clear defaults to keep');await p.screenshot({path:path.join(out,mode+'-confirm.png')});
  await p.getByRole('button',{name:'保留紀錄',exact:true}).click();check(await p.evaluate(()=>document.querySelectorAll('#battle-log .log-entry[data-log-type]').length)===8,mode+' cancel retains every category');
  await p.evaluate(()=>checkAndRecoverResources());
  const state=await p.evaluate(()=>JSON.stringify(gameState)),disk=await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save'));
  await p.getByRole('button',{name:'清除已顯示紀錄',exact:true}).click();await p.getByRole('button',{name:'確認清除',exact:true}).dblclick();
  const after=await p.evaluate(()=>JSON.stringify(gameState));if(after!==state)fs.writeFileSync(path.join(out,mode+'-clear-diagnostic.json'),JSON.stringify({before:JSON.parse(state),after:JSON.parse(after)},null,2));
  const clocks=s=>String(s).replace(/"(lastSaveTime|apRegenTime|hpRegenTime)":\d+/g,'');check(clocks(after)===clocks(state),mode+' clear leaves full game state unchanged');check(clocks(await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save')))===clocks(disk),mode+' clear never writes save');
  check(await p.locator('.pjl-message').count()===1&&await p.locator('.pjl-message').textContent().then(t=>t.includes('戰鬥日誌已清除')),mode+' clear all categories adds one original receipt');
  await p.evaluate(()=>{window.closedJournal=document.querySelector('.pjl-entries');window.closedText=closedJournal.textContent;});await p.keyboard.press('Escape');await p.evaluate(()=>displayLog('系統','離頁後新增紀錄'));await p.clock.runFor(50);check(await p.evaluate(()=>closedJournal.textContent===closedText),mode+' closed observer disconnected');await menu(p);check(await p.locator('.pjl-message').first().textContent().then(t=>t.includes('離頁後新增紀錄')),mode+' reopen catches up');
  if(mode==='desktop'){
   await p.evaluate(()=>{for(let i=0;i<205;i++)displayLog('戰鬥','序號'+i);});await p.waitForFunction(()=>document.querySelectorAll('.pjl-entries li').length===200);check(await p.locator('.pjl-message').first().textContent().then(t=>t.includes('序號204'))&&await p.locator('.pjl-message').last().textContent().then(t=>t.includes('序號5')),'original 200 entry cap preserved');
   await filter(p,'技能');check(await p.locator('.pjl-empty').isVisible(),'empty filtered state');
   await p.evaluate(()=>displayLog('系統','&lt;img src=x onerror=alert(1)&gt; <b>文字</b>'));await filter(p,'系統');check(await p.locator('.pjl-message').evaluate(n=>!n.querySelector(':not(b)')&&![...n.querySelectorAll('b')].some(b=>b.attributes.length||b.children.length||!/^[\d,.%]+$/.test(b.textContent))&&n.textContent.includes('<img')),'new journal renders message as text only');
   const legacyCount=await p.evaluate(()=>document.querySelectorAll('#battle-log .log-entry[data-log-type]').length);await p.evaluate(()=>clearBattleLog());check(await p.evaluate(()=>document.querySelectorAll('#battle-log .log-entry[data-log-type]').length)===legacyCount,'legacy clear still asks confirmation and respects cancel');
   await p.getByRole('button',{name:'清除已顯示紀錄',exact:true}).click();const before=await p.evaluate(()=>document.querySelectorAll('#battle-log .log-entry[data-log-type]').length);await p.evaluate(()=>isBattleInProgress=true);await p.getByRole('button',{name:'確認清除',exact:true}).click();check(await p.evaluate(()=>document.querySelectorAll('#battle-log .log-entry[data-log-type]').length)===before,'clear blocked during combat/settlement');await p.evaluate(()=>isBattleInProgress=false);
   await p.keyboard.press('Escape');check(await p.evaluate(()=>{isBattleInProgress=true;const r=PixelJourney.open('journal');isBattleInProgress=false;return r===false&&!PixelJourney.active;}),'journal entry blocked in combat');await menu(p);
   await p.clock.runFor(1000);await p.evaluate(()=>{window.callbackCount=0;addLog('系統','佇列第一則');addLog('系統','佇列第二則');battleEndCallback=()=>callbackCount++;});
   await p.getByRole('button',{name:'清除已顯示紀錄',exact:true}).click();await p.getByRole('button',{name:'確認清除',exact:true}).click();check(await p.evaluate(()=>logQueue.some(n=>n.message==='佇列第二則')&&typeof battleEndCallback==='function'),'clear preserves pending queue and callback');await p.clock.runFor(2000);check(await p.evaluate(()=>callbackCount===1),'queue completion callback runs exactly once');check(await p.locator('.pjl-message').allTextContents().then(a=>a.some(t=>t.includes('佇列第二則'))),'pending records still arrive');
   await p.keyboard.press('Escape');await combat(p);await p.getByRole('button',{name:'返回原地',exact:true}).click();await p.clock.runFor(6000);await menu(p);check(await p.locator('.pjl-type').allTextContents().then(a=>a.includes('勝利')),'real movement battle victory appears in journal');await p.screenshot({path:path.join(out,'desktop-battle-journal.png')});
   await p.evaluate(()=>document.querySelectorAll('#battle-log .log-entry[data-log-type]').forEach(n=>n.remove()));await p.waitForFunction(()=>document.querySelector('.pjl-empty'));check(await p.locator('.pjl-clear').isDisabled(),'empty journal cannot clear again');
   for(const file of ['index.html','js/game.js','js/pixel-journal.js','css/pixel-journal.css','js/pixel-journey.js','js/pixel-world-view.js']){const r=await p.request.get('http://127.0.0.1:8322/'+file),hash=x=>crypto.createHash('sha256').update(x).digest('hex');assert.equal(r.status(),200);assert.equal(hash(await r.body()),hash(fs.readFileSync(path.resolve(__dirname,'..',file))));http.push(file);}
  }
  await p.evaluate(()=>displayLog('系統','不持久化的唯一紀錄'));await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);await menu(p);check(!(await p.locator('.pjl-message').allTextContents()).some(t=>t.includes('不持久化的唯一紀錄')),mode+' logs are not persisted');await c.close();
 }
 check(!errors.length,'no browser page errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,http,errors},null,2));console.log('PASS journal '+results.length+' HTTP '+http.length);
}finally{await browser.close();}}
main().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
