'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,place,accept,advanceLines}=require('./test-pixel-longform-browser.cjs');
const D=require('../js/pixel-longform-data');
const authored=require('../js/pixel-longform-investigations').cases;
const requested=process.argv.slice(2),campaigns=requested.length?D.campaigns.filter(c=>requested.includes(c.id)):D.campaigns;
assert.ok(!requested.length||campaigns.length===new Set(requested).size,'requested professions exist');
assert.ok(campaigns.every(c=>c.quests.every(q=>authored[q.id])),'all selected professions have their twelve-volume authored expansion');
const out=path.resolve(__dirname,'../tmp/longform-expansion-qa',requested.length?'subset-'+campaigns.map(c=>c.id).join('-'):'.');
const checks=[],errors=[];
function check(value,label){assert.ok(value,label);checks.push(label);}
async function openEvent(p,q,n){
 const npc=['talk','report'].includes(n.type);
 await place(p,n.mapId,npc?`${q.id}:${n.targetId}`:n.targetId,npc?'npc':'station');
 if(!npc&&n.id.includes('.deep-'))check((await p.locator('#pw-near').innerText()).includes(n.label),'nearby object displays the current event '+n.id);
 await p.keyboard.press('e');
 if(npc){
  while(await p.getByRole('button',{name:'繼續交談',exact:true}).count())await p.getByRole('button',{name:'繼續交談',exact:true}).click();
  await p.locator('#pl-service').getByRole('button',{name:'續作 · '+n.label+' · '+(q.kind==='main'?'主線':'支線')+(n.type==='report'?' ? 可回報':''),exact:true}).click();
 }
}
async function checkConsequence(p,n,branch,label){
 // The event's shared scene setup precedes the selected witness response.
 for(let i=0;i<n.lines.length;i++)await p.locator('.plf-actions').getByRole('button',{name:'繼續',exact:true}).click();
 check(await p.locator('.plf-page .plf-prose').first().innerText()===n.linesByChoice[branch][0],label);
}
async function runCase(p,q,branch,saveFailure=false,screenshot=null){
 await accept(p,q.id);
 let testedFailure=false,testedReload=false;
 for(const n of q.steps){
  await openEvent(p,q,n);
  if(n.linesByChoice){
   await checkConsequence(p,n,branch,'selected consequence is actually rendered '+n.id+'/'+branch);
  }
  if(screenshot&&n.linesByChoice){
   check(await p.locator('.plf-journal').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'expanded dialogue has no horizontal overflow '+screenshot);
   check(await p.locator('.plf-actions button').evaluateAll(a=>a.every(e=>e.getBoundingClientRect().height>=44)),'expanded actions have 44px targets '+screenshot);
   await p.screenshot({path:path.join(out,screenshot+'.png')});screenshot=null;
  }
  await advanceLines(p);
  if(n.type==='choice')await p.locator('.plf-actions').getByRole('button',{name:n.options.find(o=>o.id===branch).label,exact:true}).click();
  else if(n.type==='deduce'){
   const wrong=n.options.find(o=>o.id!==n.answer);
   await p.locator('.plf-actions').getByRole('button',{name:wrong.label,exact:true}).click();
   check(await p.evaluate(({id,nodeId})=>PixelLongformSystem.view(gameState,id).node.id===nodeId,{id:q.id,nodeId:n.id}),'incorrect reasoning remains retryable '+n.id);
   await p.locator('.plf-actions').getByRole('button',{name:n.options.find(o=>o.id===n.answer).label,exact:true}).click();
  }else if(n.type==='battle'){
   await p.getByRole('button',{name:'開始劇情交鋒',exact:true}).click();
   for(let i=0;i<120;i++){if(await p.evaluate(()=>PixelBattle.phase==='result'))break;await p.clock.runFor(500);}
   check(await p.evaluate(()=>PixelBattle.phase==='result'&&gameState.pixelBattle.outcome==='victory'),'existing native battle remains playable '+q.id);
   await p.getByRole('button',{name:'返回續作記事',exact:true}).click();
  }else{
   const b=p.locator('.plf-actions').getByRole('button',{name:n.type==='report'?'結案並收錄記事':'確認記錄並保存',exact:true});
   if(saveFailure&&!testedFailure&&n.id.includes('.deep-')&&n.type==='inspect'){
    await p.evaluate(()=>{PixelWorld.capturePosition();window.expansionBefore=JSON.stringify(gameState);window.expansionPut=storage.setItem;storage.setItem=()=>{throw Error('Expansion QA persistence failure');};});
    await b.click();check(await p.evaluate(()=>JSON.stringify(gameState)===expansionBefore),'new evidence save failure restores all state');
    await p.evaluate(()=>storage.setItem=expansionPut);await openEvent(p,q,n);await advanceLines(p);testedFailure=true;
   }
   await p.locator('.plf-actions').getByRole('button',{name:n.type==='report'?'結案並收錄記事':'確認記錄並保存',exact:true}).dblclick();
  }
  check(await p.evaluate(({id,nodeId})=>PixelLongformSystem.view(gameState,id).node?.id!==nodeId,{id:q.id,nodeId:n.id}),'production event advances once '+n.id);
  if(!testedReload&&n.id.includes('.deep-')){
   const before=await p.evaluate(id=>JSON.stringify(PixelLongformSystem.view(gameState,id).record),q.id);
   await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
   check(await p.evaluate(({id,before})=>JSON.stringify(PixelLongformSystem.view(gameState,id).record)===before,{id:q.id,before}),'new stable cursor survives native reload '+q.id);testedReload=true;
  }
 }
 check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).complete,q.id),'expanded case concludes '+q.id+'/'+branch);
}
async function prepare(p,c){
 await fresh(p,c.className);
 await p.evaluate(id=>{gameState.pixelStory={version:2,completed:[id+'.ch10'],claimed:[id+'.ch10'],dialogue:{}};gameState.player.level=135;gameState.player.atk=100000;gameState.player.def=100000;gameState.player.hp=gameState.player.maxHp;gameState.player.ap=100;},c.id);
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch();
 try{
  for(const [mode,viewport]of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390}})){
   for(const c of mode==='desktop'?campaigns:campaigns.filter(c=>c.id==='guardian')){
    const context=await browser.newContext({viewport,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();
    p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await prepare(p,c);
    const list=c.quests.filter(q=>q.volume===1);
    for(const q of list)await runCase(p,q,mode==='portrait'?'records':'people',mode==='desktop'&&c.id==='guardian'&&q.id.endsWith('m01'),q.id.endsWith('m01')&&c.id==='guardian'?mode+'-consequence':null);
    // Older numeric saves resume their original pending choice, not an inserted event.
    if(mode==='desktop'){
     const q=list[0];await p.evaluate(q=>{gameState.pixelStory.longform.quests[q.id]={accepted:true,step:5,evidence:{},choices:{}};},q);
     check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).node.id===id+'.decision',q.id),'native runtime understands legacy numeric choice '+c.id);
     await openEvent(p,q,q.steps.find(n=>n.id===q.id+'.decision'));await advanceLines(p);
     await p.locator('.plf-actions').getByRole('button',{name:q.steps.find(n=>n.id===q.id+'.decision').options[1].label,exact:true}).click();
     const node=await p.evaluate(id=>PixelLongformSystem.view(gameState,id).node,q.id);
     check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).record.cursorId!==undefined,q.id),'legacy advance adopts stable cursor '+c.id);
     // Continue all later nodes through the production UI including records-specific witness responses.
     for(const n of q.steps.slice(q.steps.indexOf(q.steps.find(s=>s.id===node.id)))){
      await openEvent(p,q,n);
      if(n.linesByChoice)await checkConsequence(p,n,'records','records choice changes later testimony '+n.id);
      await advanceLines(p);await p.locator('.plf-actions').getByRole('button',{name:n.type==='report'?'結案並收錄記事':'確認記錄並保存',exact:true}).click();
     }
     check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).complete,q.id),'legacy choice reaches expanded conclusion '+c.id);
     await p.evaluate(id=>{gameState.pixelStory.longform.quests[id]={accepted:true,step:0,cursorId:'missing-event'};PixelServiceAccess.withContinuation('longform',()=>PixelLongform.openQuest(id));},q.id);
     check(await p.locator('.plf-page').innerText().then(t=>/進度|事件/.test(t)),'unknown event cursor has a readable recovery state '+c.id);
     check(!await p.evaluate(id=>PixelLongformSystem.apply(gameState,{questId:id,type:'talk',nodeId:id+'.witness-a',targetId:'voice-a',mapId:`longform/${id}/0`}),q.id),'unknown cursor cannot silently restart '+c.id);
    }
    await context.close();
   }
  }
  check(errors.length===0,'no expanded-story browser errors');
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors,classes:campaigns.map(c=>c.id),desktopCases:campaigns.length*9,mobileGuardian:campaigns.some(c=>c.id==='guardian'),legacyChoices:campaigns.length,scope:'Isolated prepared original-finale state; selected professions expanded volume-one cases on desktop, guardian volume on mobile portrait/landscape when selected, legacy pending choices and both consequence texts. Production event UI/save/native battles; fixture positions are not human playtime.',humanPlaytimeVerified:false},null,2));
  console.log('PASS expanded investigations browser '+checks.length+' checks');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
