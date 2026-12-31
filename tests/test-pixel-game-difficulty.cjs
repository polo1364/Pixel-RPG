'use strict';
const assert=require('node:assert/strict');
const D=require('../js/pixel-game-difficulty.js'),S=require('../js/pixel-save-slots.js');
for(const [id,hp,atk,reward] of [['easy',.75,.7,1],['normal',1,1,1],['hard',1.3,1.25,1.25],['hell',1.65,1.5,1.5]]){
 const e={hp:100,maxHp:100,atk:40,baseAtk:40,def:7,crit:5};D.applyEnemy(e,id);
 assert.deepEqual([e.hp,e.maxHp,e.atk,e.baseAtk,e.def],[Math.floor(100*hp),Math.floor(100*hp),Math.floor(40*atk),Math.floor(40*atk),7]);
 const saved=JSON.stringify(e);D.applyEnemy(e,id);assert.equal(JSON.stringify(e),saved,'difficulty is applied once');
 const restored=JSON.parse(saved);restored.hp=12;D.applyEnemy(restored,id);assert.equal(restored.hp,12,'restored HP is preserved');
 assert.equal(D.reward(101,id),Math.floor(101*reward));
 // 材料按機率進位：亂數低於小數部分才多給一個，整數結果不受亂數影響。
 assert.equal(D.rewardCount(1,id,()=>0),Math.ceil(reward));assert.equal(D.rewardCount(1,id,()=>.999),1);
 assert.equal(D.rewardCount(4,id,()=>0),4*reward);assert.equal(D.rewardCount(0,id,()=>0),0);
 let total=0,seed=7;const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;for(let i=0;i<20000;i++)total+=D.rewardCount(1,id,rng);
 assert.ok(Math.abs(total/20000-reward)<.02,id+' average material count '+total/20000);
}
for(const id of ['abyss',null,['hard'],{},1])assert.throws(()=>D.validate(id));D.validate(undefined);
const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
const manager=S.create(storage),payload={player:{class:S.names[0],name:'test'},inventory:[],gameDifficulty:'hard'};
manager.put(payload,true);assert.throws(()=>manager.put({...payload,gameDifficulty:'easy'}),/難度/);
assert.throws(()=>manager.put({...payload,gameDifficulty:undefined}),/難度/);
assert.equal(manager.current().gameDifficulty,'hard');
assert.throws(()=>manager.import({...payload,gameDifficulty:'easy'}),/難度/);
manager.import({...payload,gameDifficulty:undefined});assert.equal(manager.current().gameDifficulty,'hard','old imports retain the existing slot lock');
storage.setItem(S.KEY+'_backup',JSON.stringify({...payload,gameDifficulty:undefined}));manager.recover();
assert.equal(manager.current().gameDifficulty,'hard','old backups retain the existing slot lock');
storage.setItem(S.KEY+'_backup',JSON.stringify({...payload,gameDifficulty:'hell'}));assert.throws(()=>manager.recover(),/難度/);
const legacy={player:{class:S.names[1],name:'legacy'},inventory:[]};manager.put(legacy,true);manager.put({...legacy,gameDifficulty:'easy'});
assert.throws(()=>manager.put({...legacy,gameDifficulty:'hell'}),/難度/);
assert.throws(()=>S.parse({...legacy,gameDifficulty:'invalid'}),/難度/);
console.log('PASS difficulty multipliers, serialization, legacy selection and immutable slots');
