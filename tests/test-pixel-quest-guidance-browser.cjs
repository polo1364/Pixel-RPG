'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,approach,lines}=require('./test-pixel-story.cjs');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/full-simulation/story/guidance');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];function check(v,label){assert.ok(v,label);results.push(label);console.log(label);}
const ledger=p=>p.evaluate(()=>JSON.stringify([gameState.player.gold,gameState.player.exp,gameState.inventory,gameState.materials,gameState.pixelStory]));
async function main(){const browser=await chromium.launch();try{
 for(const [mode,viewport]of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390}})){
  const c=await browser.newContext({viewport,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await fresh(p,'雲霄真君');check(await p.locator('#pw-tutorial').isHidden(),mode+' guidance begins inside collapsed tracker');await p.locator('#pw-task-tracker > summary').click();check(await p.locator('#pw-tutorial').isVisible(),mode+' expanded tracker exposes new-character guidance');
  check(await p.evaluate(()=>{const m=PixelQuestMarkers.forMap(gameState,PixelNPCData.location('innkeeper','village')).innkeeper;return m.length===2&&m[0].kind==='main'&&m[1].kind==='side'&&m.every(x=>x.symbol==='!');}),mode+' same NPC main and side offers');
  await p.click('#pw-tutorial');check(await p.evaluate(()=>!PixelJourney.active),mode+' remote tutorial points to commission NPC');await visitService(p,'story');check(await p.locator('[data-tutorial=move]').count()===1,mode+' one current tutorial');
  check((await p.locator('.pst-tutorial').innerText()).includes(mode==='desktop'?'WASD':'長按方向鍵'),mode+' correct input guidance');
  check(await p.locator('.pst-reward').innerText().then(t=>t.includes('靈石 100')&&t.includes('小回血丹 × 5')),mode+' reward preview');
  check(await p.locator('.pst-journal').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' no horizontal overflow');
  await p.screenshot({path:path.join(out,mode+'-tutorial.png')});
  if(mode==='desktop'){
   const before=await ledger(p);await p.evaluate(()=>{window.qaPut=storage.setItem;storage.setItem=()=>{throw Error('QA tutorial save failure');};});
   await p.getByRole('button',{name:'已了解',exact:true}).click();check(await ledger(p)===before,'tutorial failure restores resources and story');
   await p.evaluate(()=>storage.setItem=qaPut);
  }
  await p.getByRole('button',{name:'已了解',exact:true}).click();check(await p.evaluate(()=>gameState.pixelStory.tutorialRead['cloud.ch00:move']&&!PixelStorySystem.view(gameState).started),mode+' teaching saved without starting quest');
  await p.locator('.pst-tip-archive > summary').click();await p.locator('.pst-tip-archive details > summary').first().click();check(await p.locator('.pst-tip-archive details').first().innerText().then(t=>t.includes('金色 !')),mode+' reread available');
  await p.locator('.pst-tip-archive details > summary').nth(1).click();await p.locator('.pst-tip-archive details').nth(1).getByRole('button',{name:'查看相關功能',exact:true}).click();check(await p.locator('#pj-panel[data-screen=bag]').isVisible()&&await p.evaluate(()=>gameState.pixelStory.tutorialRead['cloud.ch00:bag']&&!PixelStorySystem.view(gameState).started),mode+' related function opens and teaching does not gate story');
  await p.keyboard.press('Escape');
  await approach(p,'innkeeper');await lines(p);await p.locator('.pst-dialogue-actions button').first().click();await p.getByRole('button',{name:'接受委託並保存',exact:true}).click();
  check(await p.evaluate(()=>!PixelQuestMarkers.forMap(gameState,PixelNPCData.location('innkeeper','village')).innkeeper.some(m=>m.kind==='main')),mode+' accept hides main exclamation');
  await p.evaluate(()=>{PixelJourney.close();gameState.pixelStory={...gameState.pixelStory,chapters:{...gameState.pixelStory.chapters,'cloud.ch00':{step:3,choice:0}}};});
  await approach(p,'innkeeper');await lines(p);await p.keyboard.press('Escape');await p.clock.runFor(80);
  check(await p.evaluate(()=>PixelQuestMarkers.forMap(gameState,PixelWorld.getSnapshot().mapId).innkeeper[0].symbol==='?'),mode+' question mark only when ready to report');
  // Verify actual label-layer pixels, not just the marker query.
  check(await p.evaluate(()=>{const canvas=document.getElementById('pw-labels'),rect=canvas.getBoundingClientRect(),bytes=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;let gold=0,blue=0;for(let i=0;i<bytes.length;i+=4){const a=bytes[i]===243&&bytes[i+1]===198&&bytes[i+2]===91,b=bytes[i]===128&&bytes[i+1]===201&&bytes[i+2]===237;if((a||b)&&bytes[i+3]===255){const pixel=i/4,n=document.elementFromPoint(rect.left+pixel%canvas.width/canvas.width*rect.width,rect.top+Math.floor(pixel/canvas.width)/canvas.height*rect.height);if(n&&!n.closest('.pw-header,.pw-location,.pw-minimap')){if(a)gold++;else blue++;}}}return gold>0&&blue>0;}),mode+' rendered gold and blue marker pixels visible outside HUD');
  await p.screenshot({path:path.join(out,mode+'-markers.png')});await approach(p,'innkeeper');await lines(p);
  const gold=await p.evaluate(()=>gameState.player.gold),exp=await p.evaluate(()=>gameState.player.exp);
  await p.evaluate(()=>{gameState.inventory=Array.from({length:gameState.maxInventory},(_,id)=>({id:id+9900,type:'consumable',subtype:'starter_pack',name:'容量'+id}));PixelWorld.capturePosition();checkAndRecoverResources();});
  let before=await ledger(p);await p.getByRole('button',{name:'回報並領取紀念物',exact:true}).click();check(await ledger(p)===before,mode+' full bag changes neither chapter nor partial reward');
  check(await p.locator('.pj-notice').innerText().then(t=>t.includes('空間不足')),mode+' full bag actionable message');
  await p.evaluate(()=>{gameState.inventory=[];window.qaPut=storage.setItem;window.qaSound=playSound;window.qaQuestSounds=0;playSound=function(name,...args){if(name==='quest_complete')qaQuestSounds++;return qaSound(name,...args);};storage.setItem=()=>{throw Error('QA reward save failure');};});
  before=await ledger(p);await p.getByRole('button',{name:'回報並領取紀念物',exact:true}).click();check(await ledger(p)===before,mode+' save failure restores gold potions materials and progress');check(await p.evaluate(()=>qaQuestSounds===0),mode+' failed save has no completion sound');
  await p.evaluate(()=>storage.setItem=qaPut);await p.getByRole('button',{name:'回報並領取紀念物',exact:true}).dblclick();
  check(await p.evaluate(({gold,exp})=>gameState.player.gold===gold+100&&gameState.player.exp===exp&&gameState.inventory.find(i=>i.name==='小回血丹').quantity===5&&gameState.inventory.find(i=>i.name==='小回氣丹').quantity===2&&gameState.pixelStory.rewardClaims['cloud.ch00'],{gold,exp}),mode+' exact once-only chapter receipt');
  check(await p.evaluate(()=>qaQuestSounds===1),mode+' successful retry plays once');
  check(await p.evaluate(()=>{const m=PixelQuestMarkers.forMap(gameState,PixelWorld.getSnapshot().mapId).innkeeper;return m.length===1&&m[0].kind==='side'&&m[0].symbol==='!';}),mode+' report removes main marker and keeps available side');
  await p.screenshot({path:path.join(out,mode+'-receipt.png')});await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
  check(await p.evaluate(()=>gameState.pixelStory.rewardClaims['cloud.ch00']&&gameState.pixelStory.tutorialRead['cloud.ch00:move']),mode+' receipt and read state persist');
  // Existing completed chapter receives a new reward without replaying any story step.
  await p.evaluate(()=>{gameState.pixelStory={...gameState.pixelStory,completed:[...gameState.pixelStory.completed,'cloud.ch01'],claimed:[...gameState.pixelStory.claimed,'cloud.ch01']};gameState.materials.enhanceStone=7;gameState.inventory=[createStarterPackConsumable('hp',7),createStarterPackConsumable('ap',8)];gameState.maxInventory=2;});await visitService(p,'story');await p.evaluate(()=>PixelStory.selectChapter('cloud.ch01'));
  const legacyGold=await p.evaluate(()=>gameState.player.gold);before=await ledger(p);
  await p.evaluate(()=>{window.qaPut=storage.setItem;storage.setItem=()=>{throw Error('QA legacy save failure');};});await p.getByRole('button',{name:'補領本章報酬',exact:true}).click();check(await ledger(p)===before,mode+' legacy claim save failure restores stack quantities');
  // The failed claim re-renders and re-paginates the story page; let the layout settle before the retry.
  await p.evaluate(()=>storage.setItem=qaPut);await p.waitForTimeout(400);await p.getByRole('button',{name:'補領本章報酬',exact:true}).dblclick();
  check(await p.evaluate(g=>gameState.player.gold===g+200&&gameState.materials.enhanceStone===9&&gameState.inventory[0].quantity===12&&gameState.inventory[1].quantity===10&&gameState.pixelStory.rewardClaims['cloud.ch01'],legacyGold),mode+' legacy full bag existing stacks claim once');
  check(await p.getByRole('button',{name:'補領本章報酬',exact:true}).count()===0,mode+' claimed legacy button disappears');
  await p.evaluate(()=>{PixelJourney.close();gameState.pixelStory={...gameState.pixelStory,sideQuests:{...gameState.pixelStory.sideQuests,[PixelSidequestSystem.id]:{accepted:true,clues:Object.keys(PixelSidequestSystem.clues),resolved:true}}};PixelStory.refreshTracker();PixelSidequests.refreshTracker();});await p.clock.runFor(80);if(await p.locator('#pw-task-tracker').getAttribute('open')===null)await p.locator('#pw-task-tracker > summary').click();await p.screenshot({path:path.join(out,mode+'-side-hud.png')});check(await p.locator('#pw-sidequest').isVisible(),mode+' active side tracker exposes saved task');await visitService(p,'sidequests');check(await p.locator('#pj-panel[data-screen=sidequests]').isVisible(),mode+' active side notebook opens through commission NPC');
  if(mode==='desktop')for(const file of ['index.html','js/pixel-story-data.js','js/pixel-story-system.js','js/pixel-story.js','js/pixel-quest-markers.js','js/pixel-world-view.js','js/pixel-world-renderer.js','js/pixel-sidequests.js','js/pixel-longform.js','css/pixel-story.css']){const r=await p.request.get('http://127.0.0.1:8322/'+file);assert.equal(r.status(),200);const hash=b=>crypto.createHash('sha256').update(b).digest('hex');assert.equal(hash(await r.body()),hash(fs.readFileSync(path.resolve(__dirname,'..',file))));http.push(file);}
  await c.close();
 }
 check(!errors.length,'no browser page errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,http},null,2));console.log('PASS quest guidance browser '+results.length+' HTTP '+http.length);
}finally{await browser.close();}}
main().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
