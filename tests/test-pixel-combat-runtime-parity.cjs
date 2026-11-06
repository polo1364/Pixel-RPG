'use strict';
const assert=require('node:assert/strict');
const parity=require('../tmp/combat-production-parity-harness.js');
const {create}=require('./pixel-combat-audit-helpers.cjs');
const probe=parity.runProductionIncompleteActionStopProbe();
assert.equal(probe.completed,false);assert.equal(probe.reason,'resolver-probe');
assert.deepEqual(probe.completedPhases,['turnStart','companionTurnStart','playerAction']);
const t=create(),h=t.h;
for(const id of ['easy','normal','hard','hell']){
 const s=t.state('劍仙真君',1,id);const originalCalculate=h.context.CombatBalance.calculateDamage;
 const calls=[];h.context.CombatBalance={...h.context.CombatBalance,calculateDamage(...args){calls.push(args);return originalCalculate(...args);}};
 const r=t.fight(s,{seed:7});assert.ok(r.logs.some(x=>x.type==='戰鬥'));assert.ok(calls.length>0);
 for(const [atk,def,pen,variance]of calls){assert.ok(Number.isFinite(originalCalculate(atk,def,pen,variance)));assert.ok(pen>=0);}
 h.context.CombatBalance={...h.context.CombatBalance,calculateDamage:originalCalculate};
}
console.log('PASS production runtime: actual scheduler/resolver stop propagation and shared damage kernel in all difficulties');
