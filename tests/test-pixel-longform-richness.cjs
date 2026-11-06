'use strict';
const assert=require('node:assert/strict');
const D=require('../js/pixel-longform-data');
const authored=require('../js/pixel-longform-investigations').cases;
let checks=0,added=0;
function check(value,label){assert.ok(value,label);checks++;}
check(Object.keys(authored).length===972,'all twelve volumes of all nine classes have authored enrichment');
const texts=new Set();
for(const c of D.campaigns){
 for(const q of c.quests){
  const a=authored[q.id],first=q.volume===1,main=q.kind==='main';
  check(!!a,'case is enriched '+q.id);
  const nodes=[...a.beforeDecision,...a.beforeReport],expected=first?(main?10:4):(main?4:2);
  check(nodes.length===expected,'explicit additional event scope '+q.id);added+=nodes.length;
  check(a.people.length>=1,'additional named character '+q.id);
  check(a.evidence.length>=(first&&main?2:1),'additional authored physical evidence '+q.id);
  check(a.beforeReport.filter(n=>n.linesByChoice).length>=(first&&main?3:1),'choice changes actual follow-up '+q.id);
  if(main)check(a.beforeDecision.some(n=>n.type==='deduce'&&n.requiresEvidence.length),'main has new evidence-dependent reasoning '+q.id);
  check(a.beforeReport.every(n=>n.type!=='deduce'&&!n.requiresEvidence),'legacy pending choices require no skipped added evidence '+q.id);
  for(const n of nodes){
   check(n.lines.length>=(first?3:2),'new event develops more than one assertion '+n.id);
   if(n.linesByChoice){
    check(n.linesByChoice.people.length>=2&&n.linesByChoice.records.length>=2,'both consequences have developed dialogue '+n.id);
    check(JSON.stringify(n.linesByChoice.people)!==JSON.stringify(n.linesByChoice.records),'two decisions have different consequences '+n.id);
   }
   check(q.steps.some(s=>s.id===n.id),'authored node integrated '+n.id);
   if(n.emphasis)check(n.emphasis.every(t=>[...n.lines,...Object.values(n.linesByChoice||{}).flat()].some(line=>line.includes(t))),'emphasis matches visible prose '+n.id);
  }
  for(const e of a.evidence){check(!texts.has(e.text),'evidence is independently authored '+q.id);texts.add(e.text);}
 }
}
check(added===3366,'3366 authored investigation events added without new quota/wait battles');
check(D.campaigns.reduce((total,c)=>total+c.quests.reduce((n,q)=>n+q.steps.length,0),0)===9414,'9414 total playable events');
console.log('PASS all-class all-volume richness '+checks+' checks');
