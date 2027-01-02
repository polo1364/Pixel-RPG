'use strict';
// 吉時渡劫敵人弱一成、凶時強一成：修行頁的「敵人強度」與時辰說明要反映出來；
// 命格頁的時辰說明寫的是遊戲內時鐘，不是本地時間。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pickClass}=require('./pixel-pager-helpers.cjs');
(async()=>{
 const browser=await chromium.launch();let checks=0;const ok=(c,l)=>{assert.ok(c,l);checks++;};
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());
  await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','時辰測試');
  await pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  const open=async(page,index)=>{await p.evaluate(([page,index])=>{const c=gameState.player.cultivation;c.layer=CULTIVATION_REALMS.find(r=>r.id===c.realm).maxLayers;c.heartTrialClearance=c.realm;c.cultivationExp=c.cultivationExpToNext;c.heartDemonTrial=null;Object.keys(c.heartDemons||{}).forEach(k=>c.heartDemons[k]=0);setGameClock(index);PixelServiceAccess.withContinuation(page,()=>PixelJourney.open(page));},[page,index]);await p.clock.runFor(500);
   return p.evaluate(()=>({text:document.querySelector('.pj-content').innerText,name:getCurrentTimeCycle().name,timing:checkBreakthroughTiming(),base:tribulationEnemyDifficulty(TRIBULATION_CONFIG[gameState.player.cultivation.realm]),factor:tribulationTimingDifficulty(checkBreakthroughTiming())}));};
  const names=await p.evaluate(()=>Array.from({length:60},(_,i)=>TIANGAN[i%10]+DIZHI[i%12]));
  const types=await p.evaluate(()=>Object.fromEntries(Object.entries(BREAKTHROUGH_TIMING).map(([k,v])=>[k,v.type])));
  const lucky=names.findIndex(n=>types[n]==='auspicious'),bad=names.findIndex(n=>types[n]&&types[n]!=='auspicious'),plain=names.findIndex(n=>!types[n]);
  ok(lucky>=0&&bad>=0&&plain>=0,'found lucky, unlucky and plain hours');
  for(const [label,index,factor,word] of [['lucky',lucky,0.9,'天劫敵人弱一成'],['unlucky',bad,1.1,'天劫敵人強一成'],['plain',plain,1,null]]){
   const c=await open('cultivation',index);
   ok(c.name===names[index],label+' clock set to '+names[index]);
   ok(c.factor===factor,label+' factor '+c.factor);
   ok(c.text.includes(`敵人強度 ${(c.base*factor).toFixed(2)} 倍`),label+' strength shown with timing: '+(c.base*factor).toFixed(2));
   ok(word?c.text.includes(word):!c.text.includes('天劫敵人'),label+' timing note on cultivation page');
   const d=await open('destiny',index);
   ok(word?d.text.includes(word):!d.text.includes('天劫敵人'),label+' timing note on destiny page');
  }
  const started=await p.evaluate(index=>{setGameClock(index);let seen=null;const original=buildFixedChallengeEnemyStats;buildFixedChallengeEnemyStats=(challenge,options)=>{seen=options?.difficulty;return original(challenge,options);};try{const c=gameState.player.cultivation,realm=CULTIVATION_REALMS.find(r=>r.id===c.realm),next=CULTIVATION_REALMS[CULTIVATION_REALMS.indexOf(realm)+1];startTribulation(c.realm,next,{native:true});}catch(e){}finally{buildFixedChallengeEnemyStats=original;}return {seen,want:tribulationEnemyDifficulty(TRIBULATION_CONFIG[gameState.player.cultivation.realm])*0.9};},lucky);
  ok(Math.abs(started.seen-started.want)<1e-9,'battle uses the same strength as shown: '+started.seen);
  const fine=await p.evaluate(()=>{PixelServiceAccess.withContinuation('destiny',()=>PixelJourney.open('destiny'));return document.querySelector('.pd-fine')?.textContent||'';});
  ok(fine.includes('遊戲內時鐘')&&fine.includes('15 分鐘')&&!fine.includes('本地時間'),'destiny page explains the in-game clock: '+fine);
  assert.deepEqual(errors,[]);checks++;
 }finally{await browser.close();}
 console.log('PASS tribulation timing '+checks);
})();
