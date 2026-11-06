'use strict';
const {visitService}=require('./pixel-service-test-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field,walk}=require('./pixel-encounter-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/supplies-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];
const check=(v,t)=>{assert.ok(v,t);results.push(t);console.log(t);};
async function menu(p){await visitService(p,'supplies');}
async function fixture(p){await p.evaluate(()=>{
    gameState.inventory=PixelJourneyData.shop('recovery').slice(0,3).map((x,i)=>({id:'supplies-'+i,type:'consumable',subtype:x.type,name:x.name,description:x.desc,recovery:x.value,quantity:4}));
    gameState.inventory.push({id:'mixed',type:'consumable',subtype:'both_percent',name:'戰鬥補給包',hpPercent:1,quantity:3});
    gameState.autoPotionConfig={enabled:true,threshold:50,potionName:'舊藥名',extra:'保留'};
    gameState.autoPotionThreshold=50;gameState.selectedPotionId='legacy-selection';gameState.potionCooldown=0;saveGame();
});}
async function main(){
 const browser=await chromium.launch();
 try{
  for(const [mode,viewport] of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390}})){
   const context=await browser.newContext({viewport,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
   await fresh(p);await menu(p);
   check(await p.locator('#pj-panel[data-screen=supplies]').isVisible(),mode+' real menu entry');
   check(await p.locator('.psu-empty').isVisible(),mode+' empty inventory guidance');
   check(await p.locator('.psu-toggle').evaluate(n=>n===document.activeElement),mode+' initial focus');
   const pos=await p.evaluate(()=>PixelWorld.getSnapshot().position);assert.ok(Number.isFinite(pos.x)&&Number.isFinite(pos.y));await p.keyboard.down('w');await p.clock.runFor(400);await p.keyboard.up('w');
   check(await p.evaluate(()=>JSON.stringify(PixelWorld.getSnapshot().position))===JSON.stringify(pos),mode+' movement stopped while menu open');
   await p.keyboard.press('ArrowRight');check(await p.locator('[data-threshold="30"]').evaluate(n=>n===document.activeElement),mode+' arrow navigation');
   await p.keyboard.press('Enter');check(await p.locator('[data-threshold="30"]').getAttribute('aria-pressed')==='true',mode+' Enter edits draft');
   await p.keyboard.press('Escape');await menu(p);check(await p.locator('[data-threshold="50"]').getAttribute('aria-pressed')==='true',mode+' leaving discards unsaved draft');
   await p.keyboard.press('Escape');await fixture(p);await menu(p);
   check(await p.locator('.psu-potions li').count()===3,mode+' only eligible HP potions listed');
   await p.waitForFunction(()=>{const nodes=[...document.querySelectorAll('.psu-potions img')];return nodes.length===3&&nodes.every(n=>n.complete&&n.naturalWidth>0);});
   check(await p.locator('.psu-potions img').count()===3,mode+' existing potion artwork loaded');
   await p.locator('.psu-potions img').evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));await p.clock.runFor(300);
   check(await p.evaluate(()=>innerWidth===visualViewport.width),mode+' no legacy mobile scaling');
   check(await p.locator('.psu-supplies').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' no horizontal overflow');
   await p.screenshot({path:path.join(out,mode+'-supplies.png')});
   if(mode!=='desktop'){await p.locator('.psu-links').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,mode+'-stock.png')});}
   await p.locator('[data-threshold="70"]').click();
   if(mode==='desktop'){
    await p.evaluate(()=>{checkAndRecoverResources();saveGame();});
    const before=await p.evaluate(()=>JSON.stringify(gameState)),disk=await p.evaluate(()=>storage.getItem('pixel_rpg_game_save'));
    await p.evaluate(()=>{window.oldPut=storage.setItem;storage.setItem=()=>{throw Error('QA supplies storage failure');};});
    await p.getByRole('button',{name:'保存補給設定',exact:true}).click();
    check(await p.locator('#pj-notice').textContent().then(t=>t.includes('存檔失敗')), 'visible save failure');
    const after=await p.evaluate(()=>JSON.stringify(gameState));
    if(after!==before)fs.writeFileSync(path.join(out,'rollback-diagnostic.json'),JSON.stringify({before:JSON.parse(before),after:JSON.parse(after)},null,2));
    check(after===before,'save failure restores entire runtime state');
    check(await p.evaluate(()=>storage.getItem('pixel_rpg_game_save'))===disk,'save failure retains saved bytes');
    await p.evaluate(()=>storage.setItem=oldPut);
   }
   const inventoryBefore=await p.evaluate(()=>JSON.stringify(gameState.inventory));
   await p.getByRole('button',{name:'保存補給設定',exact:true}).dblclick();
   check(await p.evaluate(()=>gameState.autoPotionConfig.threshold===70&&gameState.autoPotionThreshold===70),mode+' synchronized threshold fields');
   check(await p.evaluate(()=>JSON.stringify(gameState.inventory))===inventoryBefore,mode+' save does not consume potion');
   check(await p.evaluate(()=>gameState.autoPotionConfig.potionName==='舊藥名'&&gameState.autoPotionConfig.extra==='保留'&&gameState.selectedPotionId==='legacy-selection'),mode+' unrelated legacy settings retained');
   check(await p.getByRole('button',{name:'保存補給設定',exact:true}).isDisabled(),mode+' no duplicate save after apply');
   await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);await menu(p);
   check(await p.locator('[data-threshold="70"]').getAttribute('aria-pressed')==='true',mode+' threshold survives real reload');
   await p.locator('.psu-toggle').click();await p.getByRole('button',{name:'保存補給設定',exact:true}).click();
   check(await p.evaluate(()=>!gameState.autoPotionConfig.enabled),mode+' disable saves');
   const disabled=await p.evaluate(()=>{gameState.player.hp=1;const old=JSON.stringify(gameState.inventory);return !tryAutoPotion()&&old===JSON.stringify(gameState.inventory);});check(disabled,mode+' disabled original engine consumes nothing');
   await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);await menu(p);
   check(await p.locator('.psu-toggle').getAttribute('aria-pressed')==='false',mode+' disable survives real reload');
   check(await p.locator('.psu-links').innerText().then(text=>/百草|藥鋪/.test(text)),mode+' shop provider directions');await visitService(p,'shop');check(await p.locator('#pj-panel[data-screen=shop]').isVisible(),mode+' actual NPC shop');await p.keyboard.press('Escape');await visitService(p,'bag');check(await p.locator('#pj-panel[data-screen=bag]').isVisible(),mode+' personal bag');await p.keyboard.press('Escape');
   if(mode==='desktop'){
    await p.evaluate(()=>{gameState.autoPotionConfig={threshold:55};PixelJourney.open('supplies');});
    check(await p.locator('.psu-toggle').getAttribute('aria-pressed')==='false','legacy missing enabled matches disabled engine');
    check(await p.locator('[data-threshold="55"]').getAttribute('aria-pressed')==='true','legacy custom threshold remains visible');
    await p.keyboard.press('Escape');
    await fixture(p);await menu(p);await p.locator('[data-threshold="60"]').click();await p.getByRole('button',{name:'保存補給設定',exact:true}).click();
    const engine=await p.evaluate(()=>{
      const r={},max=gameState.player.maxHp;gameState.player.hp=max*0.6;gameState.potionCooldown=0;
      r.equal=!tryAutoPotion();gameState.player.hp=max*0.59;r.trigger=tryAutoPotion();
      r.best=gameState.player.hp===max&&gameState.inventory.find(i=>i.id==='supplies-2').quantity===3&&gameState.inventory.find(i=>i.id==='supplies-0').quantity===4;
      r.cooldown=gameState.potionCooldown===Date.now()+2000;gameState.player.hp=1;r.noDouble=!tryAutoPotion();
      gameState.potionCooldown=Date.now()-1;r.again=tryAutoPotion()&&gameState.inventory.find(i=>i.id==='supplies-2').quantity===2;
      gameState.inventory=gameState.inventory.filter(i=>i.id==='mixed');gameState.player.hp=1;gameState.potionCooldown=0;const before=JSON.stringify([gameState.inventory,gameState.player.gold]);r.noMixed=!tryAutoPotion()&&JSON.stringify([gameState.inventory,gameState.player.gold])===before;
      gameState.inventory=[];r.empty=!tryAutoPotion();return r;
    });for(const [key,value]of Object.entries(engine))check(value,'original potion engine '+key);
    await p.locator('[data-threshold="30"]').click();await p.evaluate(()=>isBattleInProgress=true);await p.getByRole('button',{name:'保存補給設定',exact:true}).click();check(await p.evaluate(()=>gameState.autoPotionConfig.threshold===60),'save blocked during battle');await p.evaluate(()=>isBattleInProgress=false);
    await p.keyboard.press('Escape');check(await p.evaluate(()=>{isBattleInProgress=true;const result=PixelJourney.open('supplies');isBattleInProgress=false;return result===false&&!PixelJourney.active;}),'entry blocked during battle');
    for(const file of ['index.html','js/pixel-supplies.js','css/pixel-supplies.css','js/pixel-journey.js','js/pixel-world-view.js']){
      const response=await p.request.get('http://127.0.0.1:8322/'+file),hash=x=>crypto.createHash('sha256').update(x).digest('hex');assert.equal(response.status(),200);assert.equal(hash(await response.body()),hash(fs.readFileSync(path.resolve(__dirname,'..',file))));http.push(file);
    }
    await fixture(p);await field(p);await walk(p);
    const live=await p.evaluate(()=>{window.potionCalls=0;window.originalPotion=tryAutoPotion;tryAutoPotion=function(){const used=originalPotion();if(used)potionCalls++;return used;};gameState.player.hp=gameState.player.maxHp*.3;gameState.potionCooldown=0;return gameState.inventory.find(i=>i.id==='supplies-2').quantity;});
    for(let i=0;i<30&&await p.evaluate(()=>potionCalls===0&&PixelBattle.phase==='combat');i++)await p.clock.runFor(200);
    check(await p.evaluate(()=>potionCalls>0),'real movement encounter invokes original auto potion');
    check(await p.evaluate(()=>gameState.inventory.find(i=>i.id==='supplies-2')?.quantity)<live,'real encounter consumes owned potion');
    await p.screenshot({path:path.join(out,'desktop-live-battle.png')});
   }
   await context.close();
  }
  check(errors.length===0,'no browser page errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,http,errors},null,2));
  console.log('PASS supplies browser '+results.length+' HTTP '+http.length);
 }finally{await browser.close();}
}
main().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
