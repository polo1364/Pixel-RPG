'use strict';
const assert=require('node:assert/strict');
const S=require('../js/pixel-save-slots.js');
let checks=0;
function check(test,label){assert.ok(test,label);checks++;}
function memory(initial=null){const data=new Map(initial?[[S.KEY,initial]]:[]);return {data,fail:null,getItem:k=>data.get(k)??null,setItem(k,v){if(this.fail===k)throw Error('QuotaExceededError');data.set(k,v);}};}
const payload=i=>({player:{class:S.names[i],name:'角色'+i,level:i+1,gold:100+i,equipment:{weapon:{id:'weapon'+i}}},inventory:[{id:i,quantity:i+1}],cards:{collection:[{id:'card'+i}]},pixelWorld:{mapId:'village',position:{x:i,y:i},facing:'left'},pixelStory:{completed:[i],claimed:[i]},unknown:{keep:[1,{future:true}]}});
const old=JSON.stringify(payload(0)),storage=memory(old),manager=S.create(storage);
check(storage.getItem(S.KEY)===old,'read legacy does not write');
check(manager.read().activeId==='guardian','legacy assigned correct class');
manager.put(payload(0));
check(storage.getItem(S.KEY+'_legacy_backup_v1')===old,'exact legacy bytes retained');
for(let i=1;i<9;i++)manager.put(payload(i),true);
check(Object.keys(manager.read().slots).length===9,'all nine independent slots');
for(let i=0;i<9;i++){manager.activate(S.ids[i]);assert.deepEqual(manager.current(),payload(i));checks++;}
check(storage.getItem(S.KEY+'_legacy_backup_v1')===old,'legacy backup survives autosaves');
assert.throws(()=>manager.put(payload(0),true),/已有角色/);checks++;
assert.throws(()=>manager.put(payload(0)),/不符/);checks++;
let before=storage.getItem(S.KEY);storage.fail=S.KEY;
assert.throws(()=>manager.activate('guardian'),/Quota/);checks++;
check(storage.getItem(S.KEY)===before && manager.read().activeId==='cloud','failed main write retains active slot and bytes');
storage.fail=S.KEY+'_backup';assert.throws(()=>manager.activate('guardian'),/Quota/);checks++;
check(storage.getItem(S.KEY)===before,'failed backup prevents main write');storage.fail=null;
const other=S.create(storage);manager.activate('guardian');
assert.throws(()=>other.put(payload(8)),/另一個分頁/);checks++;
before=storage.getItem(S.KEY);manager.import(JSON.stringify(payload(3)));
check(storage.getItem(S.KEY+'_before_import')===before,'dedicated import backup');
manager.put(payload(3));check(storage.getItem(S.KEY+'_before_import')===before,'import backup survives next save');
manager.recover('before_import');check(manager.read().activeId==='guardian' && Object.keys(manager.read().slots).length===9,'explicit import recovery restores original roster after autosave');
manager.import(before);check(Object.keys(manager.read().slots).length===9,'bundle restores all nine');
const broken=memory('{broken');broken.data.set(S.KEY+'_backup',before);const damaged=S.create(broken);
check(!!damaged.issue,'damaged save recoverable without pretending empty');
assert.throws(()=>damaged.put(payload(0)),/無法讀取/);checks++;
damaged.recover();check(!damaged.issue && damaged.read().activeId==='guardian','backup restores damaged root');
check(broken.getItem(S.KEY+'_damaged_backup')==='{broken','damaged bytes preserved');
for(const invalid of ['null','{}',JSON.stringify({...payload(0),inventory:[null]}),JSON.stringify({...payload(0),cards:{collection:{}}}),JSON.stringify({format:'pixel-rpg-slots',schemaVersion:99}),JSON.stringify({format:'pixel-rpg-slots',schemaVersion:2,slots:{cloud:payload(0)},activeId:'cloud'})]){
    const current=storage.getItem(S.KEY);assert.throws(()=>manager.import(invalid));check(storage.getItem(S.KEY)===current,'bad import leaves saved bytes untouched');
}
const fresh=memory(old);fresh.fail=S.KEY+'_legacy_backup_v1';assert.throws(()=>S.create(fresh).put(payload(0)));check(fresh.getItem(S.KEY)===old,'legacy backup must succeed first');
for(const field of ['cards','pets']){const raw={...payload(0),[field]:{[field==='cards'?'collection':'owned']:[null]}};const before=storage.getItem(S.KEY);assert.throws(()=>manager.import(raw));check(storage.getItem(S.KEY)===before,'null '+field+' never replaces current save');}
const overwriteStorage=memory(),overwriteManager=S.create(overwriteStorage);
for(let i=0;i<9;i++)overwriteManager.put({...payload(i),gameDifficulty:'hard'},true);
const originalRoster=overwriteManager.read(),originalBytes=overwriteStorage.getItem(S.KEY);
const replacement={...payload(0),player:{...payload(0).player,name:'重建角色',level:1},inventory:[],gameDifficulty:'easy'};
assert.throws(()=>overwriteManager.put(replacement,true),/難度|已有角色/);checks++;
assert.throws(()=>overwriteManager.put(replacement,false,true),/只有建立/);checks++;
for(const failingKey of [S.KEY+'_before_overwrite',S.KEY+'_backup',S.KEY]){
    overwriteStorage.fail=failingKey;
    assert.throws(()=>overwriteManager.put(replacement,true,true),/Quota/);checks++;
    check(overwriteStorage.getItem(S.KEY)===originalBytes,'failed overwrite write preserves original roster');
    assert.deepEqual(overwriteManager.read(),originalRoster);checks++;
}
overwriteStorage.fail=null;
overwriteManager.put(replacement,true,true);
assert.deepEqual(overwriteManager.current(),replacement);checks++;
check(overwriteManager.read().activeId==='guardian','overwrite activates new character');
for(let i=1;i<9;i++){assert.deepEqual(overwriteManager.read().slots[S.ids[i]],originalRoster.slots[S.ids[i]]);checks++;}
check(overwriteStorage.getItem(S.KEY+'_before_overwrite')===originalBytes,'overwrite keeps exact original roster backup');
overwriteManager.put({...replacement,player:{...replacement.player,gold:900}});
check(overwriteStorage.getItem(S.KEY+'_before_overwrite')===originalBytes,'overwrite backup survives later autosaves');
assert.throws(()=>overwriteManager.put({...replacement,gameDifficulty:'hell'}),/難度/);checks++;
overwriteManager.recover('before_overwrite');
assert.deepEqual(overwriteManager.read().slots,originalRoster.slots);checks++;
check(overwriteManager.read().activeId==='cloud','overwrite recovery restores original active character and difficulty');
const staleManager=S.create(overwriteStorage);overwriteManager.activate('guardian');
const latestBytes=overwriteStorage.getItem(S.KEY),latestBackup=overwriteStorage.getItem(S.KEY+'_before_overwrite');
assert.throws(()=>staleManager.put(replacement,true,true),/另一個分頁/);checks++;
check(overwriteStorage.getItem(S.KEY)===latestBytes&&overwriteStorage.getItem(S.KEY+'_before_overwrite')===latestBackup,'stale overwrite preserves live roster and dedicated backup');
console.log(`Pixel save slots: ${checks} checks passed.`);
