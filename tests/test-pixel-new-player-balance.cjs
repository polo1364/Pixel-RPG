'use strict';
const assert=require('node:assert/strict');
const {create}=require('./pixel-combat-audit-helpers.cjs');
const t=create(),results=[];
for(const cls of Object.keys(t.h.api.classes)){
 const s=t.state(cls),r=t.fight(s,{seed:3});results.push({cls,outcome:r.outcome,seconds:r.seconds});
 assert.equal(r.outcome,'victory',`${cls} must survive an ordinary first-region enemy without later progression`);
 assert.ok(r.seconds<=30,`${cls} first battle should finish within 30 seconds`);
}
console.log(JSON.stringify(results));
