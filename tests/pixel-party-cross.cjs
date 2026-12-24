'use strict';
// node tests/test-pixel-equipment-skill-stacking.cjs --full-party --dungeons --cross
// Each .bin file contains one 8-byte record per fight, ordered by loadout then target.
// Byte 0: 1 win, 2 loss, 128 issue bit. Byte 1: peak burn/poison (4 bits each).
// Bytes 2..3: action count. Bytes 4..7: post-settlement HP. Integers little endian.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir='tmp/party-cross/';
function targets(pool){
 const roster=pool.filter(t=>['dungeon','timeDungeon','fiveElement'].includes(t[0]));
 const region=id=>REGIONS.findIndex(r=>r.id===id);
 for(const unit of RegionMonsterCatalog.monsters){
  const i=region(unit.regionId);
  roster.push(unit.type==='lieutenant'?['lieutenant',i,true,unit.id]:['catalog',i,unit.type,unit.id]);
 }
 for(const unit of Object.values(SPECIAL_BOSSES))roster.push(['catalog',region(unit.regionId),'special',unit.id]);
 // Cover all five archetypes for normal, elite and guardian encounters.
 const next=[0,0,0];
 for(let floor=1;floor<=100;floor++){
  const rank=floor%10===0?2:floor%5===0?1:0;
  roster.push(['tower',floor,next[rank]++%5]);
 }
 return roster;
}
function seed(role,position){return (0xa31719b9+Math.imul(role*4000000+position,0x9e3779b1))>>>0}
function save(name,value){
 const file=dir+name+'.json';
 fs.writeFileSync(file+'.new',JSON.stringify(value,null,2));
 // Windows readers can briefly hold the old status open without delete sharing.
 for(let retry=0;;retry++){
  try{fs.renameSync(file+'.new',file);break}
  catch(e){
   if(!['EPERM','EBUSY','EACCES'].includes(e.code))throw e;
   if(retry>=12){if(name==='status')return;throw e}
   Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,25);
  }
 }
}
module.exports=async(createPlayer,install,setup,roles,errors)=>{
 fs.mkdirSync(dir,{recursive:true});
 const count=339,started=Date.now(),status={},jobs=roles.slice();
 const rows=roles.map(role=>[false,true].flatMap(sets=>require('../tmp/party-'+(sets?'sets':'matrix')+'/'+role+'.json').map(row=>[sets,row,role,false])));
 const total=rows.flat().length*count;
 assert.equal(total,29094336);
 const hash=crypto.createHash('sha256');
 for(const file of ['js/game.js','js/monster-skills.js','js/skill-system.js','js/pixel-battle.js','tests/pixel-party-full.cjs','tests/pixel-party-dungeons.cjs','tests/test-pixel-equipment-skill-stacking.cjs',__filename])hash.update(fs.readFileSync(file));
 for(const list of rows)hash.update(JSON.stringify(list));
 const revision=hash.digest('hex');
 const plan=dir+'plan.json';
 let roster;
 if(fs.existsSync(plan)){
  const previous=JSON.parse(fs.readFileSync(plan));
  assert.equal(previous.revision,revision,'Use a new results directory for a changed build');
  roster=previous.roster;
 }
 let initial=0;
 for(const [idx,role] of roles.entries()){
  const data=dir+idx+'.bin',s=status[role]={planned:rows[idx].length*count,done:0,wins:0,losses:0,issues:0,actions:0};
  if(fs.existsSync(data)){
   const b=fs.readFileSync(data);assert.equal(b.length%8,0);
   for(let i=0;i<b.length;i+=8){
    s.done++;s.actions+=b.readUInt16LE(i+2);
    if(b[i]&128)s.issues++;
    if(b[i]&1)s.wins++;if(b[i]&2)s.losses++;
   }
   initial+=s.done;
  }
 }
 function progress(state){
  const sum=k=>Object.values(status).reduce((a,s)=>a+s[k],0);
  const done=sum('done'),rate=(done-initial)*1000/Math.max(1,Date.now()-started);
  save('status',{state,pid:process.pid,updated:new Date(),total,done,settled:sum('wins')+sum('losses'),wins:sum('wins'),losses:sum('losses'),issues:sum('issues'),actions:sum('actions'),completeLoadouts:Object.values(status).reduce((a,s)=>a+Math.floor(s.done/count),0),perSecond:+rate.toFixed(2),hoursLeft:rate?+((total-done)/rate/3600).toFixed(2):null,status});
 }
 async function work(role){
  const idx=roles.indexOf(role),s=status[role],data=dir+idx+'.bin';
  let p,opened=0,retries=0;
  try{
   while(s.done<s.planned){
    if(errors.length)throw Error(errors[0]);
    const start=s.done,row=Math.floor(start/count);
    const length=Math.min(32,count-start%count);
    try{
     if(!p||start-opened>=9000){
      if(p)await p.close();
      p=await createPlayer(role);opened=start;
      await p.evaluate(install);
      const list=await p.evaluate(targets,await p.evaluate(setup));
      assert.equal(list.length,count);assert.equal(new Set(list.map(JSON.stringify)).size,count);
      if(!roster){
       roster=list;
       save('plan',{revision,roles,roster,seed:'(0xa31719b9 + Math.imul(roleIndex*4000000 + position,0x9e3779b1)) >>> 0'});
      }else assert.deepEqual(list,roster);
     }
     if(start>opened&&(start-opened)%1700<32)await p.requestGC?.();
     const batch=Array.from({length},(_,j)=>[...rows[idx][row],{seed:seed(idx,start+j),target:roster[(start+j)%count]}]);
     const results=await p.evaluate(xs=>partyRows(xs),batch);
     assert.equal(results.length,length);
     const bytes=Buffer.alloc(8*length);
     const issues=[];
     results.forEach((r,j)=>{
      const target=batch[j][4];
      assert.equal(r[0],batch[j][0]);assert.equal(r[1],batch[j][1][0]);
      const code=r[2]==='victory'?1:r[2]==='defeat'?2:0;
      if(code){
       assert.equal(r[16][0],target.seed);assert.deepEqual(r[16][1],target.target);
       bytes[j*8+1]=(Math.min(15,r[8])<<4)|Math.min(15,r[9]);
       bytes.writeUInt16LE(r[3],j*8+2);bytes.writeUInt32LE(r[14],j*8+4);
      }
      const failed=!code||!!r[15];
      if(failed)issues.push({role,position:start+j,row,...target,r});
      bytes[j*8]=code|(failed?128:0);
     });
     if(issues.length)fs.appendFileSync(dir+'issues.jsonl',issues.map(i=>JSON.stringify(i)+'\n').join(''));
     if(results.some(r=>r[2]==='error'))throw Error(JSON.stringify(issues[0]));
     fs.appendFileSync(data,bytes);
     s.issues+=issues.length;s.done+=length;
     for(const r of results){s.actions+=r[3];if(r[2]==='victory')s.wins++;else s.losses++}
     if(s.done%count===0)progress('running');
     retries=0;
    }catch(e){
     if(++retries>3||!(/Timeout|closed|crashed|net::ERR/.test(e.message)))throw e;
     if(p)await p.close().catch(()=>{});p=null;
    }
   }
  }finally{if(p)await p.close().catch(()=>{})}
 }
 progress('running');
 const timer=setInterval(()=>progress('running'),10000);
 try{
  await Promise.all(Array.from({length:jobs.length},async()=>{while(jobs.length)await work(jobs.shift())}));
  assert.deepEqual(errors,[]);
  for(const s of Object.values(status)){assert.equal(s.done,s.planned);assert.equal(s.wins+s.losses,s.done);assert.equal(s.issues,0)}
  progress('passed');
 }catch(e){progress('failed');throw e}finally{clearInterval(timer)}
};

