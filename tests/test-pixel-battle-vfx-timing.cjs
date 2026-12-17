'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),catalog=JSON.parse(fs.readFileSync(path.join(root,'assets/battles/skill-preview/catalog.json')));
let checks=0;const check=(value,name)=>{assert.ok(value,name);checks++;},same=(a,b,name)=>{assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),name);checks++;};
function skills(source){const window={};vm.runInNewContext(source,{window,console});return window;}
const source=fs.readFileSync(path.join(root,'js/skill-system.js'),'utf8'),system=skills(source).SharedSkillSystem;
const passiveIds=system.catalog.filter(s=>s.type==='passive').map(s=>s.id);
// Callback metadata must never become part of saved runtime or change RNG consumption.
function sequence(shared,onTrigger,selection=passiveIds){
 const state=shared.createPassiveCombatState(selection,30,{pursuitReady:true}),player={hp:500,maxHp:1000,shield:0},activeState={cooldowns:{'jing-lei-jue':5}};
 const results=[],events=['battleStart','beforeAttack','normalAttack','normalAttack','normalAttack','beforeActiveSkill','activeSkill','afterAction','incomingHit','dodge','elementalDamage','kill'];let rolls=0;
 for(const event of events)results.push(shared.resolvePassiveEvent(state,event,{player,damage:900,allowDodge:false,activeState,skillId:'jing-lei-jue',onTrigger},()=>{rolls++;return 0;}));
 return {results,state,player,activeState,rolls};
}
const triggers=[],withVfx=sequence(system,id=>triggers.push(id));same(withVfx,sequence(system),'notifications preserve passive results, state, cooldowns and RNG');
const state=system.createPassiveCombatState(['bu-qu-yi-zhi','sheng-sheng-bu-xi'],1),events=[];
system.resolvePassiveEvent(state,'battleStart',{player:{hp:100,maxHp:100},onTrigger:id=>events.push(id)});check(events.length===0,'conditional passives do not trigger at opening');
system.resolvePassiveEvent(state,'incomingHit',{player:{hp:100,maxHp:100},damage:10,allowDodge:false,onTrigger:id=>events.push(id)});check(events.length===0,'nonlethal hit does not trigger survival');
system.resolvePassiveEvent(state,'afterAction',{player:{hp:100,maxHp:100},onTrigger:id=>events.push(id)});check(events.length===0,'full HP does not play recovery');
system.resolvePassiveEvent(state,'incomingHit',{player:{hp:100,maxHp:100},damage:200,allowDodge:false,onTrigger:id=>events.push(id)});same(events,['bu-qu-yi-zhi'],'survival triggers at actual lethal event');
system.completePassivePlayerAction(state,{player:{hp:80,maxHp:100},onTrigger:id=>events.push(id)});same(events,['bu-qu-yi-zhi','sheng-sheng-bu-xi'],'action recovery notifies only with missing HP');
const first=system.createPassiveCombatState(['xian-fa-zhi-ren'],1),gauges={player:0},opening=[];
system.applyPassiveBattleStart(first,gauges,id=>opening.push(id));system.applyPassiveBattleStart(first,gauges,id=>opening.push(id));same(opening,['xian-fa-zhi-ren'],'legitimate starting gauge notifies once');check(gauges.player>0,'starting gauge remains applied');

const generated=require('../tools/build-skill-vfx-catalog.cjs').build(),expected=new Map(generated.effects.map(e=>[e.key,e]));
for(const effect of catalog.effects.filter(e=>e.category==='monster')){const row=expected.get(effect.key);check(effect.target===row.target&&effect.lifecycle===row.lifecycle,effect.key+' routing matches generator');}
for(const template of ['defense','healing'])check(catalog.effects.filter(e=>e.category==='monster'&&e.template===template).every(e=>e.target==='enemy'),template+' targets caster');

let now=0,render;const draws=[];
const window={fetch:async()=>({ok:true,json:async()=>catalog})},context=vm.createContext({window,fetch:window.fetch,performance:{now:()=>now},requestAnimationFrame:f=>{render=f;return 1;},cancelAnimationFrame(){},matchMedia:()=>({matches:false}),Image:class{set src(s){this.width=2048;queueMicrotask(()=>this.onload());}},document:{createElement(){return {width:960,height:480,setAttribute(){},remove(){},getContext:()=>({save(){},restore(){},setTransform(){},clearRect(){},translate(){},scale(){},quadraticCurveTo(){},bezierCurveTo(){},rotate(){},arc(){},stroke(){},moveTo(){},lineTo(){},closePath(){},fillRect(){},beginPath(){},ellipse(){},fill(){},drawImage(...args){draws.push(args);}})};}}});
vm.runInContext(fs.readFileSync(path.join(root,'js/pixel-battle-vfx.js'),'utf8'),context);
const flush=()=>new Promise(setImmediate),arena={dataset:{},clientWidth:960,clientHeight:480,querySelector:()=>null,prepend(){}};
(async()=>{
 const api=window.PixelBattleVfx;await api.ready;
 api.start(arena,{class:'護法真君'},{},[]);check(api.snapshot.playing===0&&api.snapshot.pending===0,'empty opening has no clips');
 const shield={kind:'class',className:'雲霄真君',skillId:'cloud_aegis',phase:'loop',stableKey:'class:cloud_aegis:cloud_aegis',persistent:true};
 api.emit(shield);await flush();now=2100;render(now);check(api.snapshot.playing===1,'shield persists beyond atlas duration');
 const firstFrame=draws.at(-1)[1];api.emit(shield);await flush();now=2300;render(now);check(api.snapshot.playing===1,'loop refresh does not duplicate');check(draws.at(-1)[1]!==firstFrame,'persistent state continues animating');
 api.emit({...shield,phase:'exit'});check(api.snapshot.playing===0,'real exit clears shield');
 api.emit(shield);api.emit({...shield,phase:'exit'});await flush();check(api.snapshot.playing===0,'exit cancels pending image load');
 api.start(arena,{class:'鐵壁真君'},{},[]);now=0;const heal={kind:'class',skillId:'bulwark_stillness',phase:'main',stableKey:'heal'};
 api.emit(heal);await flush();now=1000;api.emit(heal);await flush();now=1700;render(now);check(api.snapshot.playing===1,'second healing within 1500ms is not suppressed');now=2700;render(now);check(api.snapshot.playing===0,'one-shot healing expires normally');
 const charge=catalog.effects.find(e=>e.category==='monster'&&e.template==='charge');
 api.monster({monsterId:charge.ownerId,skillId:charge.id,phase:'enter',stableKey:'charge'});await flush();check(api.lastEffect.target==='enemy','charge telegraph is on caster');now=5000;render(now);check(api.snapshot.playing===1,'charge remains while awaiting response');
 api.monster({monsterId:charge.ownerId,skillId:charge.id,phase:'main',stableKey:'charge'});await flush();check(api.lastEffect.target==='player','released charge hits player');now=6500;render(now);check(api.snapshot.playing===0,'released charge is a one-shot');
 for(const count of [1,2,3]){api.start(arena,{class:'護法真君'},Array.from({length:count},()=>({})),[]);api.emit({kind:'shared',skillId:'po-jun-jian-jue',targetIndex:count-1});await flush();check(api.lastEffect.targetIndex===count-1,'correct target index for '+count+' foes');api.stop();check(api.snapshot.playing===0&&api.snapshot.pending===0,'stop clears '+count+' foe stage');}
 // Compare against a supplied pre-edit snapshot without depending on a backup in the permanent test.
 if(process.env.VFX_TIMING_BASELINE){const rows=JSON.parse(fs.readFileSync(process.env.VFX_TIMING_BASELINE,'utf8').replace(/^\uFEFF/,'')),before=rows.find(r=>r.file==='js/skill-system.js'),old=skills(fs.readFileSync(path.join(root,before.backup),'utf8')).SharedSkillSystem;same(withVfx,sequence(old),'pre-edit passive gameplay parity');for(const id of passiveIds)same(sequence(system,()=>{},[id]),sequence(old,undefined,[id]),id+' pre-edit passive gameplay parity');}
 const out=path.join(root,'tmp/vfx-timing-fix-20261005');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'unit.json'),JSON.stringify({checks,monsterSkills:351,passiveNotifications:triggers,baselineCompared:!!process.env.VFX_TIMING_BASELINE},null,2));console.log('PASS VFX timing unit '+checks);
})().catch(e=>{console.error(e);process.exitCode=1;});
