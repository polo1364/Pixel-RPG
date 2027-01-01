'use strict';
const {visitService}=require('./pixel-service-test-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),{fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/treasure-qa');fs.mkdirSync(out,{recursive:true});const results=[],errors=[],http=[];
const check=(v,t)=>{assert.ok(v,t);results.push(t);console.log(t);};
async function setup(p,type='reward',stat=null,mapId='village',equipment=false){
 await p.evaluate(({type,stat,mapId,equipment})=>{
  PixelJourney.close();PixelLife.close();PixelWorld.leave();const S=PixelTreasureSystem,D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),ns=PixelLife.npcs(mapId);let found;
  for(let i=0;i<10000&&!found;i++){
   const s=S.ensure({},getGameClock().played,'browser-'+i).state;S.place(s,m,ns,D);
   for(const b of S.boxes(s,m)){const r=S.outcome(s,b,gameState.player,()=>({name:'qa-equipment'}),()=>({}));if(r.type===type&&(!stat||r.penalty?.stat===stat)&&(!equipment||r.rewards.some(v=>v.item?.name==='qa-equipment'))){found={s,b};break;}}
  }if(!found)throw Error('No fixture');gameState.pixelTreasure=found.s;window.qaBox=found.b;
  const b=found.b,pos=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:(b.x+dx+.5)*32,y:(b.y+dy+.5)*32})).find(p=>D.canStand(m,p.x,p.y)&&ns.every(n=>Math.hypot(p.x-(n.x+.5)*32,p.y-(n.y+.5)*32)>20));
  gameState.pixelWorld={version:1,mapId,position:pos,facing:'up',spawnId:'village'};gameState.apRegenTime=gameState.hpRegenTime=Date.now();PixelWorld.enter();
 },{type,stat,mapId,equipment});await p.clock.runFor(64);
}
async function reload(p){await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);await p.clock.runFor(64);}
async function main(){const b=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await b.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p);
  check(await p.evaluate(()=>gameState.pixelTreasure?.version===1),mode+' old/new save initialized');
  await setup(p);check(await p.evaluate(()=>PixelWorld.getSnapshot().nearTreasure===qaBox.id),mode+' near generated chest');
  const point=await p.evaluate(()=>{const D=PixelWorldData,w=PixelWorld.getSnapshot(),c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(w.mapId),c),canvas=document.getElementById('pw-canvas'),rect=canvas.getBoundingClientRect(),vw=w.view.width,vh=w.view.height,camera=D.camera(m,w.position,vw,vh,w.view.insetTop,w.view.avoid);return{x:rect.left+((qaBox.x+.5)*32-camera.x)*rect.width/vw,y:rect.top+((qaBox.y+.5)*32-camera.y-16)*rect.height/vh};});
  if(mode==='desktop'){await p.mouse.move(point.x,point.y);check((await p.locator('#pw-inspection').innerText()).includes('可能有物資'),mode+' hover');await p.screenshot({path:path.join(out,mode+'-map.png')});await p.keyboard.press('e');}
  else{await p.touchscreen.tap(point.x,point.y);check(await p.locator('#pw-inspection.is-pinned').isVisible(),mode+' tap inspection '+JSON.stringify({point,hit:await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.outerHTML.slice(0,200),point)}));await p.screenshot({path:path.join(out,mode+'-map.png')});await p.locator('#pw-inspection button').first().tap();}
  check(await p.locator('.ptr-discovery').isVisible(),mode+' discovery');check(await p.locator('.ptr-history').count()===0,mode+' opening hides recent history');await p.screenshot({path:path.join(out,mode+'-discovery.png')});
  await p.keyboard.press('ArrowDown');check(await p.getByRole('button',{name:'開啟寶箱',exact:true}).evaluate(n=>n===document.activeElement),mode+' arrow selection');
  if(mode==='desktop'){
   await p.evaluate(()=>{window.economy=JSON.stringify([gameState.player,gameState.inventory]);window.put=storage.setItem;storage.setItem=()=>{throw Error('QA prepare failure');};});
   await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();check(await p.evaluate(()=>economy===JSON.stringify([gameState.player,gameState.inventory])&&!!gameState.pixelTreasure.pending),'prepare failure no reward/loss');
   await p.evaluate(()=>{storage.setItem=put;window.fixed=JSON.stringify(gameState.pixelTreasure.pending);window.writes=0;storage.setItem=(...a)=>{if(++writes===2)throw Error('QA settlement failure');return put(...a);};});
   await p.getByRole('button',{name:'重試保存與結算',exact:true}).click();check(await p.evaluate(()=>fixed===JSON.stringify(gameState.pixelTreasure.pending)&&economy===JSON.stringify([gameState.player,gameState.inventory])),'settlement failure rollback and fixed outcome');
   await p.evaluate(()=>storage.setItem=put);await p.getByRole('button',{name:'重試保存與結算',exact:true}).dblclick();
  }else await p.getByRole('button',{name:'開啟寶箱',exact:true}).tap();
  check(await p.evaluate(()=>gameState.pixelTreasure.history.length===1&&!gameState.pixelTreasure.pending),mode+' single settlement');check(await p.locator('.ptr-history').count()===0,mode+' result hides recent history');
  check(await p.locator('.ptr-ledger').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' no horizontal overflow');await p.screenshot({path:path.join(out,mode+'-result.png')});
  await p.evaluate(()=>window.savedTreasure=JSON.stringify(gameState.pixelTreasure));const saved=await p.evaluate(()=>savedTreasure);await reload(p);check(await p.evaluate(saved=>JSON.stringify(gameState.pixelTreasure)===saved,saved),mode+' reload no reroll');
  await visitService(p,'treasure');check(await p.locator('.ptr-record').count()===1,mode+' NPC history');await p.getByRole('button',{name:'查看紀錄',exact:true}).click();check(await p.locator('.ptr-seal').innerText()==='結果已保存',mode+' NPC record remains viewable');check(await p.evaluate(saved=>JSON.stringify(gameState.pixelTreasure.history)===JSON.stringify(JSON.parse(saved).history),saved),mode+' NPC inspection preserves history');await p.screenshot({path:path.join(out,mode+'-npc-history.png')});await p.keyboard.press('Escape');
  await setup(p);await p.evaluate(saved=>{gameState.pixelTreasure.history=JSON.parse(saved).history;},saved);await p.keyboard.press('e');check(await p.locator('.ptr-history').count()===0,mode+' next chest hides existing history');await p.screenshot({path:path.join(out,mode+'-existing-history-hidden.png')});await p.getByRole('button',{name:'返回地圖',exact:true}).click();check(await p.evaluate(saved=>JSON.stringify(gameState.pixelTreasure.history)===JSON.stringify(JSON.parse(saved).history),saved),mode+' dismiss preserves previous history');
  if(mode==='desktop'){
   for(const stat of ['hp','ap','gold']){
    await p.evaluate(()=>{gameState.player.hp=gameState.player.maxHp;gameState.player.ap=3;gameState.player.gold=50000;});await setup(p,'penalty',stat);await p.keyboard.press('e');const expected=await p.evaluate(stat=>({before:gameState.player[stat],loss:stat==='hp'?Math.min(gameState.player.hp-1,Math.ceil(gameState.player.maxHp*.1)):stat==='ap'?3:200}),stat);await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();check(await p.evaluate(({stat,expected})=>gameState.player[stat]===expected.before-expected.loss,{stat,expected}),stat+' actual deduction');await p.keyboard.press('Escape');
   }
   await setup(p,'empty');await p.keyboard.press('e');await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();check((await p.locator('.ptr-outcome').innerText()).includes('空空如也'),'empty receipt');await p.keyboard.press('Escape');
   // Force the real inventory adapter to refuse deliveries, then retry using the same saved items.
   await setup(p,'reward',null,'village',true);await p.evaluate(()=>{window.addOriginal=addToInventory;addToInventory=()=>false;});await p.keyboard.press('e');await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();const held=await p.evaluate(()=>gameState.pixelTreasure.held.length);check(held>0,'full bag holds rewards');await p.keyboard.press('Escape');await visitService(p,'treasure');await p.evaluate(()=>{addToInventory=addOriginal;gameState.inventory=[];window.heldBefore=JSON.stringify(gameState.pixelTreasure.held);window.put=storage.setItem;storage.setItem=()=>{throw Error('QA claim failure');};});await p.getByRole('button',{name:'領取',exact:true}).first().click();check(await p.evaluate(()=>heldBefore===JSON.stringify(gameState.pixelTreasure.held)&&gameState.inventory.length===0),'claim failure rollback');await p.evaluate(()=>storage.setItem=put);await p.getByRole('button',{name:'領取',exact:true}).first().dblclick();check(await p.evaluate(n=>gameState.pixelTreasure.held.length===n-1,held),'held claim once');await p.keyboard.press('Escape');
   const safe=await p.evaluate(()=>{const D=PixelWorldData,S=PixelTreasureSystem,c=D.createCatalog(PixelWorldBridge.sources()),bad=[];for(const e of c.entries){const m=D.makeMap(e,c),ns=PixelLife.npcs(e.id),s=S.ensure({},Date.now(),'audit').state;S.place(s,m,ns,D);for(const b of S.boxes(s,m))if(ns.some(n=>Math.hypot(n.x-b.x,n.y-b.y)<3)||m.portals.some(n=>Math.hypot(n.x-b.x,n.y-b.y)<3))bad.push(e.id);}return bad;});check(!safe.length,'all maps with actual NPC exclusions');
   const files=['index.html','js/game.js','js/pixel-treasure-system.js','js/pixel-treasure.js','js/pixel-chest-stage.js','css/pixel-chest-stage.css','css/pixel-treasure.css',...['stone','bronze','cloud','rattan'].map(k=>`assets/pixel-world/treasure-chest-${k}.webp`),'js/pixel-world-view.js','js/pixel-world-renderer.js','js/pixel-world-inspect.js','js/pixel-journey.js','js/pixel-slots-ui.js'];for(const f of files){const r=await p.request.get('http://127.0.0.1:8322/'+f),hash=v=>crypto.createHash('sha256').update(v).digest('hex');check(r.status()===200&&hash(await r.body())===hash(fs.readFileSync(path.resolve(__dirname,'..',f))),f+' HTTP matches disk');http.push(f);}
  }
  await c.close();
 }
 check(!errors.length,'no browser errors '+errors.join(';'));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,http},null,2));
}finally{await b.close();}}
if(require.main===module)main().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
module.exports={setup,reload};
