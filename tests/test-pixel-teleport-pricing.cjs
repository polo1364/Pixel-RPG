'use strict';
const assert=require('node:assert/strict'),D=require('../js/pixel-world-data.js'),T=require('../js/pixel-travel.js'),{sources,regionUnlockLevel}=require('./pixel-world-fixtures.js');
const c=D.createCatalog(sources),context={regionUnlockLevel,cycleName:'甲子',now:Date.now()},state={player:{class:'護法真君',level:999,ap:1000,gold:100000},iteration:{count:0},endlessMode:{checkpoint:40}};let checks=0;
const check=(v,label)=>{assert.ok(v,label);checks++;};
for(const source of c.entries.filter(e=>['town','village','region'].includes(e.kind))){
 for(const target of c.entries.filter(e=>e.id!==source.id&&D.checkAccess(e,state,context).allowed)){
  const before=JSON.stringify(state),q=T.destinationQuote(state,c,context,source.id,target.id,D.checkAccess);
  check(q.allowed,source.id+' connects '+target.id);check(q.cost===q.distance*T.RATE&&q.cost>0,'positive fare from distance');check(q.path[0]===source.id&&q.path.at(-1)===target.id,'correct endpoints');check(JSON.stringify(state)===before,'quote never mutates resources');
 }
}
check(T.destinationQuote(state,c,context,'village','town',D.checkAccess).cost===200,'village-town fare multiplied by ten');
check(T.destinationQuote(state,c,context,'village','endless/40',D.checkAccess).cost===T.destinationQuote(state,c,context,'village','endless/1',D.checkAccess).cost,'checkpoint shares tower route');
state.player.gold=0;check(!T.destinationQuote(state,c,context,'village','town',D.checkAccess).allowed,'cannot afford');state.player.level=1;check(!T.destinationQuote(state,c,context,'village','blackstone_cavern',D.checkAccess).allowed,'locked target');check(!T.destinationQuote(state,c,context,'village','missing',D.checkAccess).allowed,'unknown target');check(!T.destinationQuote(state,c,context,'village','village',D.checkAccess).allowed,'same location');
console.log('PASS teleport pricing '+checks+' checks');
