'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),folder='art-source/opening-wan-story/v4',file=folder+'/production-plan.json',sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
if(fs.existsSync(path.join(root,file))){console.log('Existing immutable v4 retained.');process.exit(0);}
const old=require('../art-source/opening-wan-story/v3/production-plan.json'),proposal=require('../art-source/opening-wan-story/v3/rework/contact-v3/prop-contact-proposal.json'),review=require('../art-source/opening-wan-story/v3/review/approval.json');
assert.equal(proposal.currentPlanSha256,sha('art-source/opening-wan-story/v3/production-plan.json'));assert.equal(proposal.newTotalCeilingUsd,15.5);assert.equal(review.shots.length,13);
for(const [f,h]of Object.entries(old.sourceHashes)){if(f==='index.html')continue;assert.equal(sha(f),h,'Prepared source changed '+f);}
const priorReservations=old.priorReservations.map(r=>{assert.equal(sha(r.receiptFile),r.sha256);return r;});
const shots=old.shots.map(s=>{const receiptFile=old.taskDirectory+'/'+s.id+'.json',r=JSON.parse(fs.readFileSync(path.join(root,receiptFile),'utf8')),clip=old.outputDirectory+'/clips/'+s.id+'.mp4',approved=review.shots.find(a=>a.id===s.id);
 assert.equal(r.status,'SUCCEEDED');assert.equal(r.planSha256,proposal.currentPlanSha256);assert.equal(r.downloadSha256,sha(clip));assert.equal(approved.sha256,r.downloadSha256);
 if(!r.reusedFrom)priorReservations.push({receiptFile,sha256:sha(receiptFile),reservedUsd:r.reservedUsd,taskId:r.taskId});
 const replacement=proposal.shots.find(r=>r.id===s.id),shot={...s};delete shot.reuse;
 if(replacement){assert.equal(approved.status,'FAIL');assert.equal(sha(replacement.lastFrame),replacement.lastFrameSha256);return {...shot,prompt:replacement.prompt,action:replacement.action,lastFrame:replacement.lastFrame,lastFrameSha256:replacement.lastFrameSha256};}
 assert.equal(approved.status,'PASS');return {...shot,reuse:{receiptFile,receiptSha256:sha(receiptFile),clip,clipSha256:sha(clip)}};
});
assert.equal(priorReservations.length,15);assert.equal(new Set(priorReservations.map(r=>r.taskId)).size,15);assert.equal(Math.round(priorReservations.reduce((n,r)=>n+r.reservedUsd,0)*100),1360);assert.equal(shots.filter(s=>!s.reuse).reduce((n,s)=>n+s.duration,0),19);
const plan={...old,version:4,status:'PREPARED_NOT_GENERATED',authorization:'User explicitly approved only berserker/shadow retries (19 seconds) and total ceiling US$15.50 on 2026-10-05; reuse all 11 accepted clips',budgetUsd:15.5,priorReservations,taskDirectory:folder+'/tasks',outputDirectory:'assets/opening/wan-story/v4',shots};
fs.mkdirSync(path.join(root,folder),{recursive:true});fs.writeFileSync(path.join(root,file),JSON.stringify(plan,null,2)+'\n');console.log('Prepared v4: prior US$13.60 + two retries US$1.90 = US$15.50; 11 accepted clips reused. No API POST.');
