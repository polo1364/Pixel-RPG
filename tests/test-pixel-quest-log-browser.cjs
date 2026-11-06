'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,approach,accept}=require('./test-pixel-story.cjs'),{place}=require('./test-pixel-longform-browser.cjs');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/full-simulation/story/quest-log');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];const check=(v,t)=>{assert.ok(v,t);results.push(t);console.log(t);};
const ledger=p=>p.evaluate(()=>JSON.stringify([gameState.player.gold,gameState.player.exp,gameState.inventory,gameState.pixelStory,gameState.dailyQuests]));
async function main(){const b=await chromium.launch();try{
 for(const [mode,viewport]of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390},narrow:{width:320,height:740}})){
  const c=await b.newContext({viewport,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await fresh(p,'雲霄真君');
  check(await p.locator('#pw-task-tracker > summary').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&r.height>=44&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('summary')===n;}),mode+' collapsed task tracker reachable');
  check(await p.locator('.pw-header nav button').evaluateAll(nodes=>nodes.length===4&&nodes.every((n,i)=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&r.height>=44&&nodes.slice(0,i).every(other=>{const b=other.getBoundingClientRect();return r.right<=b.left||r.left>=b.right||r.bottom<=b.top||r.top>=b.bottom;});})),mode+' all four map menu controls fit without overlap');
  await visitService(p,'quests');let before=await ledger(p);await require('./pixel-service-test-helpers.cjs').visitService(p,'quests');
  check(await p.locator('#pj-panel[data-screen=quests]').isVisible()&&await p.locator('.pql-empty').count()===2,mode+' empty accepted quest list');
  check(await ledger(p)===before,mode+' opening quest log never starts or saves a quest');
  await p.keyboard.press('Escape');await p.keyboard.press('q');check(await p.evaluate(()=>!PixelJourney.active),mode+' removed Q shortcut cannot bypass commission NPC');
  await p.keyboard.press('Escape');await approach(p,'innkeeper');await accept(p);
  await place(p,'village','innkeeper');await p.keyboard.press('e');while(await p.getByRole('button',{name:'繼續交談',exact:true}).count())await p.getByRole('button',{name:'繼續交談',exact:true}).click();
  await p.getByRole('button',{name:/^支線 · 少了半袋的米/}).click();await p.getByRole('button',{name:'繼續',exact:true}).click();await p.getByRole('button',{name:'接受支線並保存',exact:true}).click();
  await visitService(p,'daily');
  await p.evaluate(()=>{gameState.dailyQuests.quests=['kill_5','kill_10'].map(id=>({...DAILY_QUEST_POOL.find(q=>q.id===id),accepted:false,progress:0}));gameState.dailyQuests.completed=[];PixelJourney.refresh();});
  await p.locator('[data-quest=kill_5]').getByRole('button',{name:'接取委託',exact:true}).click();
  await p.evaluate(()=>PixelJourney.close());await visitService(p,'quests');before=await ledger(p);
  check(await p.locator('.pql-group[data-kind=main] .pql-card').count()===1&&await p.locator('.pql-group[data-kind=side] .pql-card').count()===2,mode+' accepted chapter street quest and daily merged');
  check(await p.locator('.pql-group[data-kind=main] .pql-kind').evaluate(n=>getComputedStyle(n).backgroundColor)==='rgb(243, 198, 91)'&&await p.locator('.pql-group[data-kind=side] .pql-kind').first().evaluate(n=>getComputedStyle(n).backgroundColor)==='rgb(128, 201, 237)',mode+' gold main and blue side labels');
  check(await p.locator('[data-quest-id=short-rice] .pql-objectives li').count()===2,mode+' both outstanding witnesses and locations visible');
  check(!/undefined|interior\//.test(await p.locator('.pql-objectives').allTextContents().then(a=>a.join(''))),mode+' readable next-step destinations');
  check(await p.locator('.pql-log').evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.scrollTop===0),mode+' no horizontal overflow and heading starts at top');
  check(await p.locator('.pql-columns').evaluate(n=>n.classList.contains('pvp-linear')&&n.scrollWidth<=n.clientWidth+1),mode+' responsive task columns');
  await p.screenshot({path:path.join(out,mode+'-active.png')});
  await p.click('[data-quest-filter=main]');check(await p.locator('.pql-group[data-kind=side]').count()===0,mode+' main filter');
  await p.click('[data-quest-filter=side]');check(await p.locator('.pql-group[data-kind=main]').count()===0,mode+' side filter');
  await p.click('[data-quest-filter=all]');await p.getByRole('button',{name:'更新列表',exact:true}).click();check(await ledger(p)===before,mode+' filtering and refreshing never alter quests or rewards');
  await p.locator('[data-quest-id=cloud\\.ch00]').getByRole('button',{name:'查看任務詳情'}).click();check(await p.locator('#pj-panel[data-screen=story]').isVisible(),mode+' main detail opens correct story');
  await require('./pixel-service-test-helpers.cjs').visitService(p,'quests');await p.locator('[data-quest-id=short-rice]').getByRole('button',{name:'查看任務詳情'}).click();check(await p.locator('#pj-panel[data-screen=sidequests]').isVisible(),mode+' side detail opens correct notebook');
  await p.evaluate(()=>{gameState.pixelStory.chapters['cloud.ch00'].step=PixelStorySystem.view(gameState).route.steps.length;gameState.pixelStory.sideQuests['short-rice']={accepted:true,clues:Object.keys(PixelSidequestSystem.clues),resolved:true};gameState.dailyQuests.quests[0].progress=5;PixelServiceAccess.withContinuation('quests',()=>PixelJourney.open('quests'));});
  check(await p.locator('.pql-status[data-ready=true]').count()===3,mode+' report and reward states distinguished');await p.screenshot({path:path.join(out,mode+'-ready.png')});
  await p.evaluate(()=>{const route=PixelStorySystem.view(gameState).route;gameState.pixelStory.chapters[route.chapterId].step=route.steps.findIndex(s=>s.battle);PixelServiceAccess.withContinuation('quests',()=>PixelJourney.open('quests'));});
  check(await p.locator('[data-quest-id=cloud\\.ch00] .pql-objectives').innerText().then(t=>t.includes('青雲山麓')&&!t.includes('青禾村')),mode+' battle target shows correct region');
  const ids=await p.evaluate(()=>{const c=PixelLongformSystem.campaign(gameState),side=c.quests.find(q=>q.kind==='side'),main=c.quests.find(q=>q.kind==='main'&&q.id!==side.prerequisite&&(!q.prerequisite||q.prerequisite===side.prerequisite));gameState.pixelStory.completed=[c.id+'.ch10','cloud.ch00'];const quests={[main.id]:{accepted:true,cursorId:main.steps[0].id},[side.id]:{accepted:true,cursorId:side.steps[0].id}};if(side.prerequisite)quests[side.prerequisite]={complete:true};gameState.pixelStory.longform={version:1,campaignId:c.id,quests,receipts:{}};return {main:main.id,side:side.id};});await require('./pixel-service-test-helpers.cjs').visitService(p,'quests');
  check(await p.locator(`.pql-group[data-kind=main] [data-quest-id="${ids.main}"]`).count()===1&&await p.locator(`.pql-group[data-kind=side] [data-quest-id="${ids.side}"]`).count()===1,mode+' sequel main and side classified');
  await p.locator(`[data-quest-id="${ids.side}"]`).getByRole('button',{name:'查看任務詳情'}).click();check(await p.locator('#pj-panel[data-screen=longform]').isVisible()&&await p.locator('[data-quest]').count()===1&&await p.locator('[data-quest]').getAttribute('data-quest')===ids.side,mode+' sequel detail scoped to selected quest');
  await visitService(p,'quests');check(await p.locator('#pj-panel[data-screen=quests]').isVisible()&&await p.evaluate(()=>PixelServiceAccess.hasService('quests')),mode+' commission NPC quest entry');
  if(mode==='desktop')for(const file of ['js/pixel-quest-log.js','css/pixel-quest-log.css','js/pixel-journey.js','js/pixel-world-view.js','index.html']){const r=await p.request.get('http://127.0.0.1:8322/'+file),hash=x=>crypto.createHash('sha256').update(x).digest('hex');assert.equal(r.status(),200);assert.equal(hash(await r.body()),hash(fs.readFileSync(path.resolve(__dirname,'..',file))));http.push(file);}
  await c.close();
 }
 check(!errors.length,'no browser errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,http},null,2));console.log('PASS quest log browser '+results.length+' HTTP '+http.length);
}finally{await b.close();}}
main().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
