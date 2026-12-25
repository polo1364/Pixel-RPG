'use strict';
const {visitService}=require('./pixel-service-test-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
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
   check(await p.locator('.psu-heading').evaluate(n=>n===document.activeElement),mode+' stock focus');
   const pos=await p.evaluate(()=>PixelWorld.getSnapshot().position);assert.ok(Number.isFinite(pos.x)&&Number.isFinite(pos.y));await p.keyboard.down('w');await p.clock.runFor(400);await p.keyboard.up('w');
   check(await p.evaluate(()=>JSON.stringify(PixelWorld.getSnapshot().position))===JSON.stringify(pos),mode+' movement stopped while menu open');
   await p.keyboard.press('Escape');await fixture(p);await menu(p);
   check(await p.locator('.psu-potions li').count()===3,mode+' only eligible HP potions listed');
   await p.waitForFunction(()=>{const nodes=[...document.querySelectorAll('.psu-potions img')];return nodes.length===3&&nodes.every(n=>n.complete&&n.naturalWidth>0);});
   check(await p.locator('.psu-potions img').count()===3,mode+' existing potion artwork loaded');
   if(mode==='desktop'){
    for(const src of await p.locator('.psu-potions img').evaluateAll(nodes=>nodes.map(n=>n.src))){
     const response=await p.request.get(src);
     const file=path.resolve(__dirname,'..','.'+decodeURIComponent(new URL(src).pathname));
     const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
     check(response.ok()&&hash(await response.body())===hash(fs.readFileSync(file)),mode+' stock icon matches file');
     http.push(src);
    }
   }
   await p.locator('.psu-potions img').evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));await p.clock.runFor(300);
   check(await p.evaluate(()=>innerWidth===visualViewport.width),mode+' no legacy mobile scaling');
   check(await p.locator('.psu-supplies').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' no horizontal overflow');
   await p.screenshot({path:path.join(out,mode+'-supplies.png')});
   if(mode!=='desktop'){await p.locator('.psu-links').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,mode+'-stock.png')});}
   check(await p.locator('.psu-toggle,[data-threshold],#auto-potion-threshold').count()===0,mode+' no legacy automatic controls');
   check(await p.locator('[data-heal-at="40"]').getAttribute('aria-pressed')==='true',mode+' heals below 40% by default');
   await p.locator('[data-heal-at="0"]').click();check(await p.locator('[data-heal-at="0"]').getAttribute('aria-pressed')==='true',mode+' automatic potions can be turned off');
   await p.keyboard.press('Escape');await p.evaluate(()=>{gameState.player.hp=1;gameState.player.hpRegen=0;saveGame()});
   await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);await menu(p);
   check(await p.evaluate(()=>gameState.autoPotionConfig?.extra==='保留'),mode+' old save intact');
   await p.keyboard.press('Escape');await p.evaluate(()=>{gameState.player.hp=1;checkAndRecoverResources()});await p.clock.runFor(2500);
   const stock=()=>p.evaluate(()=>gameState.inventory.filter(i=>String(i.id).startsWith('supplies-')).reduce((n,i)=>n+i.quantity,0));
   check(await stock()===12,mode+' no map consumption after reload');
   await field(p);await p.evaluate(()=>{gameState.player.speed=600;gameState.player.hp=1;gameState.autoPotionConfig={enabled:true,threshold:100};const make=generateEnemy;generateEnemy=(...a)=>{generateEnemy=make;return Object.assign(make(...a),{hp:4000,maxHp:4000,atk:1});};PixelBattle.encounter()});
   await p.locator('.atb-auto[aria-pressed=false]').click();
   await p.evaluate(()=>{const atb=PixelATB.current;for(let i=0;i<60&&!atb.move;i++)atb.tick(100,600,1)});
   {const kind=await p.evaluate(()=>PixelATB.current?.move?.command.kind);check(['attack','skill','ultimate','guard'].includes(kind),mode+' auto acts without drinking when turned off '+kind);}
   await p.clock.fastForward(800);check(await stock()===12,mode+' auto combat preserves stock when turned off');
   await p.evaluate(()=>{PixelSettings.update({autoPotion:40});gameState.player.skills=[];gameState.player.sharedActiveCombat.selected=[];gameState.player.monsterSkillDebuffs=[];window.oldMove=PixelATB.current.move;});
   // 用遊戲自己的時鐘推進，敵我出手才會真的結算。
   for(let i=0;i<150&&await p.evaluate(()=>{const m=PixelATB.current.move;if(m&&m!==oldMove&&m.command.kind!=='enemy')return false;gameState.player.hp=Math.ceil(gameState.player.maxHp*.3);return true;});i++)await p.clock.runFor(50);
   check(await p.evaluate(()=>PixelATB.current?.move?.command.kind)==='potion',mode+' auto drinks below the chosen health');
   await p.clock.runFor(1500);check(await stock()===11,mode+' one potion is used at a time');
   await context.close();
  }
  check(errors.length===0,'no browser page errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,http,errors},null,2));
  console.log('PASS supplies browser '+results.length+' HTTP '+http.length);
 }finally{await browser.close();}
}
main().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
