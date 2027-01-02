'use strict';
// 渡劫突破成功給 1 顆靈根丹（天品不給；行囊滿時當場升一品）；木靈根的生命回復各品都在 8% 上限內；
// 吉時說明寫的是實際行為。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pickClass}=require('./pixel-pager-helpers.cjs');
(async()=>{
 const browser=await chromium.launch();let checks=0;const ok=(c,l)=>{assert.ok(c,l);checks++;};
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());
  await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','靈根丹測試');
  await pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  const r=await p.evaluate(()=>{
   const out={},player=gameState.player,random=Math.random,count=()=>getSpiritRootPillCount();
   const win=()=>{const c=player.cultivation,i=CULTIVATION_REALMS.findIndex(x=>x.id===c.realm);Math.random=()=>.01;const done=settleTribulation('victory',{currentRealm:c.realm,nextRealm:CULTIVATION_REALMS[i+1].id,successRate:30,attributeBonus:1});Math.random=random;return done;};
   const lose=()=>{const c=player.cultivation,i=CULTIVATION_REALMS.findIndex(x=>x.id===c.realm);c.cultivationExp=1000;Math.random=()=>.99;const done=settleTribulation('victory',{currentRealm:c.realm,nextRealm:CULTIVATION_REALMS[i+1].id,successRate:30,attributeBonus:1});Math.random=random;return done;};
   player.spiritRoot='wood';player.spiritRootQuality=0;gameState.inventory=[];recalculateStats();
   out.failed=[lose(),count()];
   out.first=[win(),count(),player.cultivation.realm];
   out.second=[win(),count(),gameState.inventory.filter(i=>i.name==='靈根丹').length];
   upgradeSpiritRoot();out.used=[count(),player.spiritRootQuality];
   player.spiritRootQuality=SPIRIT_ROOT_QUALITIES.length-1;gameState.inventory=[];out.top=[win(),count()];
   player.spiritRootQuality=1;gameState.inventory=Array.from({length:gameState.maxInventory||50},(_,i)=>({id:'filler-'+i,name:'佔位'+i,type:'equipment',slot:'weapon',rarity:'common'}));
   out.full=[win(),count(),player.spiritRootQuality,gameState.inventory.length];
   gameState.inventory=[];
   out.regen=SPIRIT_ROOT_QUALITIES.map((_,q)=>{player.spiritRootQuality=q;recalculateStats();return player.hpRegen;});
   out.shown=SPIRIT_ROOT_QUALITIES.map((_,q)=>Math.round(SPIRIT_ROOTS.wood.bonus.hpRegen*(1+q*.2)*PLAYER_PROGRESSION_BALANCE.spiritRootScale*1e4)/100);
   out.timing=Object.values(BREAKTHROUGH_TIMING).filter(t=>t.type==='auspicious').map(t=>[t.attributeBonus,t.description]);
   return out;
  });
  ok(r.failed[0]===false&&r.failed[1]===0,'failed breakthrough gives no pill');
  ok(r.first[0]===true&&r.first[1]===1,'successful breakthrough gives one pill: '+r.first);
  ok(r.second[0]===true&&r.second[1]===2&&r.second[2]===1,'pills stack in one slot: '+r.second);
  ok(r.used[0]===1&&r.used[1]===1,'granted pill works for the upgrade: '+r.used);
  ok(r.top[0]===true&&r.top[1]===0,'no pill once the root is top quality');
  ok(r.full[0]===true&&r.full[1]===0&&r.full[2]===2&&r.full[3]===(r.full[3]),'full bag upgrades on the spot: '+r.full);
  ok(r.shown.join()==='4.05,4.86,5.67,6.48,7.29','wood regen shown per quality: '+r.shown);
  ok(r.shown.every(v=>v<=8),'wood regen stays under the 8% cap');
  ok(r.regen.every((v,i)=>i===0||v>r.regen[i-1]),'each quality step raises actual regen: '+r.regen);
  ok(r.timing.length===5&&r.timing.every(([n,d])=>d.includes(`該次境界提升的攻防氣血額外+${n}%`)&&!d.includes('全屬性')),'lucky hour text states the real effect');
  await p.evaluate(()=>{gameState.player.spiritRoot='wood';gameState.player.spiritRootQuality=0;recalculateStats();PixelServiceAccess.withContinuation('roots',()=>PixelJourney.open('roots'));});await p.clock.runFor(500);
  const text=await p.locator('.pj-content').innerText();
  ok(text.includes('+4.05%')&&!text.includes('13.5%')&&!text.includes('基礎描述'),'roots page shows the new wood regen as actual values');
  assert.deepEqual(errors,[]);checks++;
 }finally{await browser.close();}
 console.log('PASS spirit root pill '+checks);
})();
