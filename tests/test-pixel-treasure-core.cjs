'use strict';
const assert=require('node:assert/strict'),S=require('../js/pixel-treasure-system.js'),D=require('../js/pixel-world-data.js'),{sources}=require('./pixel-world-fixtures.js');
const catalog=D.createCatalog(sources);let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
const at=Date.parse('2026-09-30T06:00:00+08:00');
// 期別改看遊玩累積的時間：每個遊戲日（遊玩三小時）一期。
check(S.PERIOD===3*60*60*1000,'one game day per batch');for(const k of [0,1,2,7]){const t=k*S.PERIOD;check(S.epoch(t)===S.epoch(t-1)+1,'game day boundary');check(S.nextReset(S.epoch(t-1))===t,'next reset');}
{const legacy={pixelTreasure:{version:1,seed:'old',epoch:82000,maps:{village:[{id:'82000:village:0',x:1,y:1}]},previous:{},opened:{},pending:null,held:[],history:[]}},r=S.ensure(legacy,5*S.PERIOD+1,'x');check(r.changed&&r.state.clock==='game'&&r.state.epoch===5&&r.state.maps.village.length===1,'old real-time save keeps its chests and restarts from the current game day');check(!S.ensure(legacy,5*S.PERIOD+2,'x').changed,'migration happens once');}
const game={},s=S.ensure(game,at,'test-seed').state;check(S.ensure(game,at+1,'ignored').changed===false,'stable seed');
for(const entry of [...catalog.entries,catalog.get('endless/999')]){
 const map=D.makeMap(entry,catalog),pool=S.candidates(map,[],D),allowed=new Set(pool.map(p=>p.x+','+p.y));
 S.place(s,map,[],D);const boxes=S.boxes(s,map);check(boxes.length<=S.limit(entry),'count bound '+entry.id);check(boxes.every(b=>allowed.has(b.x+','+b.y)),'reachable safe '+entry.id);
 const first=JSON.stringify(boxes);S.place(s,map,[],D);check(first===JSON.stringify(S.boxes(s,map)),'reentry stable '+entry.id);
 const restored=JSON.parse(JSON.stringify(game));check(JSON.stringify(S.boxes(restored.pixelTreasure,map))===first,'save stable '+entry.id);
}
const old=JSON.parse(JSON.stringify(s.maps));S.ensure(game,at+S.PERIOD,'ignored');
for(const entry of catalog.entries){const map=D.makeMap(entry,catalog);S.place(s,map,[],D);check(s.maps[entry.id].every(p=>!old[entry.id].some(q=>p.x===q.x&&p.y===q.y)),'avoid previous '+entry.id);}
const nowEpoch=s.epoch;S.ensure(game,at-10*S.PERIOD);check(s.epoch===nowEpoch,'clock reversal');s.pending={id:'prepared'};S.ensure(game,at+20*S.PERIOD);check(s.epoch===nowEpoch,'pending blocks refresh');s.pending=null;S.ensure(game,at+20*S.PERIOD);check(s.epoch===S.epoch(at+20*S.PERIOD),'offline skip');
for(const kind of ['dungeon','element','endless']){const entries=catalog.entries.filter(e=>e.kind===kind),a=entries[0],b=kind==='endless'?catalog.get('endless/80'):entries.find(e=>e.id!==a.id&&e.sourceId===a.sourceId);check(S.group(a)===S.group(b),'shared group '+kind);check(S.count(s,a)===S.count(s,b),'shared quota '+kind);}
const outcomes={reward:0,empty:0,penalty:0},penalties={hp:0,ap:0,gold:0},categories=new Set(),tiers=new Set(),counts=new Set();
for(let i=0;i<12000;i++){
 const level=[1,26,51,76][i%4],state={seed:'outcome'+i},box={id:'x',epoch:4},p={level,hp:80,maxHp:103,ap:3,gold:50000};
 const r=S.outcome(state,box,p,()=>({name:'裝備'}),(index,quantity)=>{tiers.add(level+':'+index);return {name:'藥品',quantity};});outcomes[r.type]++;
 if(r.penalty){penalties[r.penalty.stat]++;check(r.penalty.amount==={hp:11,ap:3,gold:200}[r.penalty.stat],'penalty clamp');}
 for(const v of r.rewards){categories.add(v.kind==='item'?v.item.name:v.material);check(v.kind==='item'||v.quantity<=S.tier(level),'material quantity');}
 if(r.type==='reward')counts.add(r.rewards.length);
 check(JSON.stringify(r)===JSON.stringify(S.outcome(state,box,p,()=>({name:'裝備'}),(index,quantity)=>({name:'藥品',quantity}))), 'deterministic result');
}
check(Math.abs(outcomes.reward/12000-.5)<.02&&Math.abs(outcomes.empty/12000-.25)<.02&&Math.abs(outcomes.penalty/12000-.25)<.02,'50/25/25 distribution');check(Object.values(penalties).every(n=>n>800&&n<1200),'equal penalties');check(categories.size===6,'all categories');check(counts.size===3,'1-3 draws');check(tiers.size===8,'all supply bands');
let zero=false,max=false;for(let i=0;i<100;i++){const n=S.count({seed:String(i),epoch:5},catalog.get('village'));zero ||= n===0;max ||= n===3;check(n<=3,'never more than three');}check(zero&&max,'0-3 random counts');
const roomEntry=catalog.entries.find(e=>e.kind==='interior'),legacy={seed:'x',epoch:7,opened:{},maps:{[roomEntry.id]:[{id:'7:r:0',x:5,y:5}],village:[0,1,2,3].map(i=>({id:'7:village:'+i,x:i,y:1}))}};
check(S.boxes(legacy,{id:roomEntry.id,entry:roomEntry}).length===0,'older indoor chests stay hidden');const four=S.boxes(legacy,{id:'village',entry:catalog.get('village')});check(four.length===3,'older fourth chest stays hidden');check(new Set(four.map(b=>S.style(b.id).key)).size===3,'chests on one map look different');
for(let i=0;i<100;i++){const r=S.outcome({seed:String(i)},{id:'low',epoch:1},{level:1,hp:1,maxHp:100,ap:0,gold:0},()=>({}),()=>({}));if(r.penalty)check(r.penalty.amount===0,'no negative resources');}
console.log('PASS treasure core '+checks+' checks',outcomes);
