'use strict';
// 戰鬥結算：每種結算在電腦與手機橫式都緊湊、文字不被切掉、返回按鈕點得到。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
// 手動看畫面用：RESULT_SHOTS=資料夾 時只截圖、不檢查。
const shots=process.env.RESULT_SHOTS;
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
const show=(p,kind)=>p.evaluate(kind=>{
 const items=[['長刀','weapon','common'],['布頭巾','helmet','common'],['太古星隕流光護心寶鏡','accessory','legendary'],['青鋼劍','weapon','rare'],['皮甲','armor','uncommon'],['雲紋靴','boots','rare']].map(([name,type,rarity],i)=>({id:'qa-'+i,name,type,rarity,level:1}));
 const card=(item)=>({item,name:item.name,rarityLabel:getEquipmentRarityLabel(item.rarity)});
 const base=[{name:'靈石',amount:27,note:'戰鬥獎勵（含每日勝場靈石 15）'},{name:'歷練',amount:27,note:'角色成長'}];
 const now=Date.now(),r={version:1,phase:'result',outcome:'victory',regionId:RegionWorldSystem.regions[0].id,enemyName:'[煉氣期] 苔背山猿',origin:JSON.parse(JSON.stringify(gameState.pixelWorld)),rewards:[...base,card(items[0]),card(items[1])],logs:['試煉紀錄']};
 if(kind==='many')r.rewards=[...base,{name:'裝備碎片',amount:1,note:'戰鬥掉落'},{name:'珍品卡牌碎片',amount:3,note:'重複卡牌轉換'},...items.map(card),...items.map(card)];
 if(kind==='loss'||kind==='tower-loss'){r.outcome='defeat';r.rewards=[];}
 if(kind.startsWith('dungeon')){
  const id=Object.keys(DUNGEONS_DATA)[0],d=DUNGEONS_DATA[id].difficulties,level=Object.keys(d)[0];
  r.challenge={kind:'dungeon',dungeonId:id,difficulty:level,apCost:d[level].ap??d[level].apCost,battleStartTime:now,dailyConfig:{affixes:[],element:null}};r.dailyGold=15;
  r.challengeResult=kind==='dungeon-loss'?{refunded:10}:{isFirstClear:true,battleTime:12,held:1,rewards:{exp:1200,gold:3400,shards:12,materials:{enhanceStone:5,reforgeStone:2},equipment:items.slice(0,3)}};
  if(kind==='dungeon-loss')r.outcome='defeat';
 }
 if(kind==='time'){
  const id=Object.keys(TIME_CYCLE_DUNGEONS)[0];r.challenge={kind:'timeDungeon',dungeonId:id,apCost:TIME_CYCLE_DUNGEONS[id].apCost,battleStartTime:now};r.dailyGold=15;
  r.challengeResult={held:1,rewards:{gold:3400,cultivationExp:900,equipment:items.slice(0,2),materials:{herb:3,spirit_stone:2,monster_core:1,rare_herb:1,iron:4,rare_metal:1}}};
 }
 if(kind==='element'){
  const realm='metal',f=PixelElements.floors(realm)[0];
  r.challenge={kind:'fiveElement',realmId:realm,constellationId:f.constellationId,floorIndex:f.floorIndex,apCost:f.floor.ap,battleStartTime:now};r.challengeResult={};r.dailyGold=15;
  r.rewards=[{type:'gold',name:'靈石',amount:500},{type:'exp',name:'歷練',amount:900},{type:'essence',element:'metal',name:'金之精華',amount:4}];
 }
 if(kind.startsWith('tower')){
  r.challenge={kind:'tower',floor:20,battleStartTime:now};
  r.challengeResult={stage:'reward',reward:kind==='tower-loss'?null:{gold:3400,exp:900,chest:{rarity:'rare',shardType:'common',amount:8,evolutionStone:2,eternalSource:1}},special:kind==='tower'?{text:'天機符 1 張、靈石 5000'}:null};
  if(kind==='tower-buff'){showEndlessBuffSelection({native:true});r.challengeResult.stage='buff';}
 }
 gameState.pixelBattle=r;if(!PixelBattle.restore())throw Error('restore '+kind);
},kind);
const inspect=()=>{
 const box=document.querySelector('#pb-screen .pb-outcome'),frame=box.querySelector('.pvp-frame')||box,out={clip:[],tiny:[]};
 for(const n of box.querySelectorAll('*')){
  if(!n.checkVisibility())continue;const text=[...n.childNodes].filter(x=>x.nodeType===3&&x.data.trim());if(!text.length)continue;
  if(parseFloat(getComputedStyle(n).fontSize)<12)out.tiny.push(text[0].data);
  const range=document.createRange();range.selectNodeContents(n);const q=range.getBoundingClientRect(),card=n.closest('.pb-reward,.pz-rewards>div,.py-reward,.py-materials,.pe5-receipt>div,button')||box,b=card.getBoundingClientRect();
  if(q.right>b.right+1||q.left<b.left-1||(card!==box&&(q.bottom>b.bottom+2||q.top<b.top-2)))out.clip.push(text[0].data);
 }
 const cards=[...box.querySelectorAll('.pb-reward,.pz-rewards>div,.py-reward,.py-materials,.pe5-receipt>div')].filter(n=>n.checkVisibility()),r=box.getBoundingClientRect(),button=document.querySelector('#pb-screen .pb-footer button:last-child'),q=button.getBoundingClientRect(),hit=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);
 const lum=c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4;});return .2126*v[0]+.7152*v[1]+.0722*v[2];};
 const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),rgb=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);return [...cv.getImageData(0,0,1,1).data].slice(0,3);};
 out.dim=[...box.querySelectorAll('h2,p,small,strong,span')].filter(n=>n.checkVisibility()&&n.textContent.trim()&&(lum(rgb(getComputedStyle(n).color))+.05)/(lum([48,36,59])+.05)<4.5).map(n=>n.textContent);
 out.colors=new Set([...box.querySelectorAll('.pr-tone>strong')].map(n=>getComputedStyle(n).color)).size;
 out.plain=[...box.querySelectorAll('.pr-tone>strong')].filter(n=>getComputedStyle(n).color==='rgb(255, 255, 255)'||[...n.querySelectorAll('*')].some(x=>getComputedStyle(x).color!==getComputedStyle(n).color)).map(n=>n.textContent);
 out.frames=new Set([...box.querySelectorAll('.pr-tone')].map(n=>getComputedStyle(n).borderLeftColor)).size;
 return {...out,cards:cards.map(n=>Math.round(n.getBoundingClientRect().height)),scroll:frame.scrollHeight-frame.clientHeight,overflowY:getComputedStyle(frame).overflowY,inside:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=q.top+1,
  empty:Math.round(r.bottom-Math.max(...[...box.children].filter(n=>n.checkVisibility()).map(n=>n.getBoundingClientRect().bottom))),button:(hit===button||button.contains(hit))&&q.bottom<=innerHeight&&q.height>=43};
};
(async()=>{const browser=await chromium.launch();try{
 await Promise.all([[844,390,true],[667,375,true],[1440,900,false],[1024,768,false]].map(async([width,height,phone])=>{
  const page=await(await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone})).newPage(),errors=[];page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));
  await fresh(page);
  for(const size of ['standard','largest']){
   await page.evaluate(v=>PixelSettings.update({textSize:v}),size);
   for(const kind of ['wild','many','loss','dungeon','dungeon-loss','time','element','tower','tower-buff','tower-loss']){
    const at=`${width}px ${size} ${kind}`;await show(page,kind);await page.clock.runFor(300);
    const x=await page.evaluate(inspect);
    if(shots)await page.screenshot({path:`${shots}/r-${width}-${size}-${kind}.png`});
    if(shots){console.log(at,JSON.stringify(x));continue;}
    assert.deepEqual([x.clip,x.tiny,x.dim],[[],[],[]],at+' text fits and is easy to read');checks++;
    check(x.inside&&x.button,at+' panel and return button stay on screen');
    check(x.scroll<=1||/auto|scroll/.test(x.overflowY),at+' extra rewards can be scrolled');
    if(kind!=='many'&&size==='standard')check(x.scroll<=1,at+' fits without scrolling');
    check(x.empty<=30,at+' no blank area below the content '+x.empty);
    if(['wild','many'].includes(kind))check(await page.locator('#pb-screen .pb-reward').evaluateAll(ns=>ns.length>0&&ns.every(n=>n.querySelector('.pj-art'))),at+' every reward has a picture');
    if(kind==='many')check(x.colors>=6&&x.frames>=6&&!x.plain.length,at+' resources and rarities use different colours '+x.colors);
    if(kind==='wild')check(x.cards.length===4&&x.cards.every(h=>h<=72),at+' reward cards are one compact row each '+x.cards);
   }
  }
  assert.deepEqual(errors,[]);
 }));
 console.log('PASS battle result '+checks);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
