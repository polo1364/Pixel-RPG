'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const source=fs.readFileSync(require('node:path').join(__dirname,'../js/game.js'),'utf8');
function fn(name){const start=source.indexOf('function '+name+'(');assert.ok(start>=0);const rest=source.slice(start),end=rest.search(/\n\s*function /);return rest.slice(0,end);}
const catalog={monsters:[{id:'azure_foothills_normal_1',name:'測試妖獸'}],getById:id=>id==='azure_foothills_normal_1'?{id}:null,getLegacyNameMap:()=>({'舊妖獸':'azure_foothills_normal_1'})};
const c={window:{RegionMonsterCatalog:catalog},gameState:{codex:{monsters:{azure_foothills_normal_1:{killCount:1000}},specialMonsters:{special_1:{killCount:50}}}},getSpecialBossCompatRecord:value=>['特殊魔尊','special_1'].includes(value)?{id:'special_1'}:null};vm.createContext(c);vm.runInContext(fn('resolveMonsterCodexKey')+'\n'+fn('getTitleMonsterKillCount'),c);
let count=0;for(const [name,expected]of [['測試妖獸',1000],['azure_foothills_normal_1',1000],['舊妖獸',1000],['特殊魔尊',50],['special_1',50],['不存在',0]]){assert.equal(c.getTitleMonsterKillCount(name),expected,name);count++;}
c.gameState.codex={monsters:{未遷移名稱:{killCount:25}}};assert.equal(c.getTitleMonsterKillCount('未遷移名稱'),25);count++;delete c.gameState.codex;assert.equal(c.getTitleMonsterKillCount('不存在'),0);count++;
console.log('PASS honors core '+count);
