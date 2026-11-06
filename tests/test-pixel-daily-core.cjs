'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../js/game.js'),'utf8');
function fn(name){const start=source.indexOf('function '+name+'(');assert.ok(start>=0,name);const rest=source.slice(start);const end=rest.search(/\n\s*function /);return end<0?rest:rest.slice(0,end);}
const pool=source.slice(source.indexOf('const DAILY_QUEST_POOL'),source.indexOf(';const TITLES_DATA',source.indexOf('const DAILY_QUEST_POOL'))+1);
const c={Date,Math,gameState:{player:{gold:0,shards:0,exp:0,expToNext:999999},dailyQuests:{}},addLog(){},saveGame(){},playSound(){},updateUI(){},updateDailyQuestsUI(){},checkTitleUnlock(){},levelUp(){},canCompleteQuest:()=>true,getQuestEligibility:()=>({eligible:true})};vm.createContext(c);
vm.runInContext(pool+['checkDailyQuestReset','resetDailyQuests','generateDailyQuests','updateQuestProgress','claimQuestReward','checkQuestMilestones','refreshQuest','acceptQuest'].map(fn).join('\n')+"\nvar BASIC_DAILY_QUEST_IDS=[];",c);
let count=0;function check(x,label){assert.ok(x,label);count++;}
vm.runInContext("resetDailyQuests();gameState.dailyQuests.quests=DAILY_QUEST_POOL.slice(0,5).map(q=>({...q,accepted:true,progress:q.target}));",c);
const qs=c.gameState.dailyQuests.quests;
for(let i=0;i<5;i++){c.claimQuestReward(qs[i].id);const gold=qs.slice(0,i+1).reduce((s,q)=>s+q.rewards.gold,0)+(i>=2?200:0)+(i>=4?500:0);check(c.gameState.player.gold===gold,'original quest and milestone rewards '+i);c.claimQuestReward(qs[i].id);check(c.gameState.player.gold===gold,'duplicate claim blocked '+i);}
check(c.gameState.dailyQuests.totalCompleted===5,'five completions once');
const before=JSON.stringify(c.gameState.dailyQuests);c.refreshQuest(qs[0].id);check(JSON.stringify(c.gameState.dailyQuests)===before,'completed quest cannot be refreshed');
vm.runInContext('resetDailyQuests()',c);let q=c.gameState.dailyQuests.quests[0];q.progress=q.target;c.claimQuestReward(q.id);check(c.gameState.dailyQuests.completed.length===0,'unaccepted reward rejected');c.acceptQuest(q.id);check(q.accepted,'accept preserves prior progress');
const accepted=JSON.stringify(c.gameState.dailyQuests);c.refreshQuest(q.id);check(JSON.stringify(c.gameState.dailyQuests)===accepted,'accepted quest cannot be refreshed');
c.gameState.dailyQuests.lastReset=0;c.claimQuestReward(q.id);check(c.gameState.dailyQuests.completed.length===0,'previous day reward cannot be claimed');check(c.gameState.dailyQuests.totalCompleted===5,'daily rollover preserves cumulative completions');
q=c.gameState.dailyQuests.quests[0];c.updateQuestProgress(q.type,1);check(q.progress===1,'pre-accept progress preserved');
c.gameState.dailyQuests.lastReset=0;c.updateQuestProgress('kill',1);check(new Date(c.gameState.dailyQuests.lastReset).toDateString()===new Date().toDateString(),'progress event rolls over stale day');
for(let i=0;i<3;i++){q=c.gameState.dailyQuests.quests[0];c.refreshQuest(q.id);check(c.gameState.dailyQuests.refreshCount===2-i,'refresh budget '+i);check(new Set(c.gameState.dailyQuests.quests.map(q=>q.id)).size===5,'unique quests '+i);}
const exhausted=JSON.stringify(c.gameState.dailyQuests);c.refreshQuest(c.gameState.dailyQuests.quests[0].id);check(JSON.stringify(c.gameState.dailyQuests)===exhausted,'refresh exhausted');
console.log('PASS daily core '+count);
