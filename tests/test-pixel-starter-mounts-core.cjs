'use strict';
const assert = require('node:assert/strict');
const M = require('../js/pixel-mounts.js');
const S = require('../js/pixel-save-slots.js');
const now = Date.UTC(2026,9,4,8), duration = 72 * 3600000;
const realms = ['qi_refining','foundation','golden_core'].map(id => ({id}));
let checks = 0;
const check = (value, label) => {assert.ok(value,label);checks++;};
for (const [roll,id] of [[0,'horse'],[.599999,'horse'],[.6,'beast'],[.899999,'beast'],[.9,'sword'],[.999999,'sword']]) {
    check(M.rollStarterMount(() => roll) === 'starter_' + id,'weighted draw boundary '+roll);
}
const draws = {starter_horse:0,starter_beast:0,starter_sword:0};
for (let i=0;i<1000;i++) draws[M.rollStarterMount(() => (i+.5)/1000)]++;
assert.deepEqual(draws,{starter_horse:600,starter_beast:300,starter_sword:100});checks++;
for (const [base,speed] of [['horse',175],['beast',212.5],['sword',250]]) {
    const id = 'starter_'+base, state = {player:{cultivation:{realm:'qi_refining'}}};
    const granted = M.grantStarterTrial(state,id,now);
    check(granted.ok && !state.pixelMounts,'grant is pure for legacy saves');
    state.pixelMounts = granted.value;
    check(state.pixelMounts.starterTrial.expiresAt === now+duration,'exactly 72 hours');
    check(!state.pixelMounts.selectedId && !state.pixelMounts.riding,'grant does not select or ride');
    check(M.getSnapshot(state,'village',false,realms,now).available.filter(m=>m.temporary).length===1,'only drawn trial visible');
    check(!M.transition(state,'claim',id,realms,now).ok,'cannot claim trial from stable');
    state.pixelMounts = M.transition(state,'select',id,realms,now).value;
    state.pixelMounts = M.transition(state,'ride',null,realms,now).value;
    check(M.getSnapshot(state,'region',false,realms,now+duration-1).speed===speed,'ride until final millisecond');
    check(M.getSnapshot(state,'region',false,realms,now+duration).speed===125,'walking exactly at expiry');
    check(!M.transition(state,'select',id,realms,now+duration).ok,'cannot select expired trial');
    check(!M.transition(state,'ride',null,realms,now+duration).ok,'cannot ride expired trial');
    const original = JSON.stringify(state);
    M.getSnapshot(state,'village',false,realms,now+duration);
    check(JSON.stringify(state)===original,'snapshot does not mutate save');
    check(M.syncExpiration(state,now+duration),'expiration clears stored selection');
    check(!state.pixelMounts.selectedId && !state.pixelMounts.riding && state.pixelMounts.starterTrial.claimed,'claim retained after dismount');
    check(!M.grantStarterTrial(state,id,now+duration+1).ok,'expired trial cannot be renewed');
    // Permanent mount of the same appearance is independent of the expired trial.
    state.player.cultivation.realm='golden_core';
    state.player.level=100;
    state.pixelMounts.quests={...state.pixelMounts.quests,[base]:{accepted:true,progress:M.getMount(base).target}};
    state.pixelMounts=M.transition(state,'claim',base,realms,now+duration).value;
    state.pixelMounts=M.transition(state,'select',base,realms,now+duration).value;
    state.pixelMounts=M.transition(state,'ride',null,realms,now+duration).value;
    check(!M.syncExpiration(state,now+duration+10000),'expiration never clears permanent mount');
    check(M.getSnapshot(state,'region',false,realms,now+duration+10000).speed===speed,'permanent speed preserved');
    check(M.assetId(id)===base,'trial shares original art');
}
const damaged={pixelMounts:{owned:['horse'],selectedId:'starter_sword',riding:true,starterTrial:{claimed:true,mountId:'starter_sword',grantedAt:now,expiresAt:Infinity}}};
check(M.getSnapshot(damaged,'region',false,realms,now).speed===125,'bad deadline grants no speed');
check(!M.grantStarterTrial(damaged,'starter_horse',now).ok,'damaged claim marker cannot grant twice');
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},manager=S.create(storage);
for(let i=0;i<9;i++){
    const state={player:{class:S.names[i],name:'限時坐騎'+i},inventory:[],pixelMounts:M.grantStarterTrial({},M.trialCatalog[i%3].id,now+i*1000).value};
    manager.put(state,true);
}
const exported=JSON.stringify(manager.read()), imported=S.parse(exported);
for(let i=0;i<9;i++){
    const trial=imported.slots[S.ids[i]].pixelMounts.starterTrial;
    check(trial.grantedAt===now+i*1000 && trial.expiresAt===now+i*1000+duration,'nine slot deadline preserved '+i);
    check(!M.grantStarterTrial(imported.slots[S.ids[i]],'starter_horse',now+duration).ok,'import cannot regrant '+i);
}
console.log('PASS starter mounts core '+checks);
