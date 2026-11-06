'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),folder='art-source/opening-wan-story/v3',planFile=folder+'/production-plan.json';
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
if(fs.existsSync(path.join(root,planFile))){console.log('Existing v3 plan retained; resume without replacing provenance.');process.exit(0);}
const prior=require('../art-source/opening-wan-story/v2/production-plan.json'),proposal=require('../art-source/opening-wan-story/v2/rework/first-last-frame-proposal.json');
assert.equal(proposal.newTotalConservativeCeilingUsd,13.6);
const files=['art-source/opening-wan-story/tasks/tree.json','art-source/opening-wan-story/v2/tasks/tree.json','art-source/opening-wan-story/v2/tasks/dao.json'];
const reservations=files.map(file=>{const r=JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));assert.equal(r.status,'SUCCEEDED');return {receiptFile:file,sha256:sha(file),reservedUsd:r.reservedUsd,taskId:r.taskId};});
assert.equal(reservations.reduce((n,r)=>n+r.reservedUsd,0),2.2);
assert.deepEqual(fs.readdirSync(path.join(root,'art-source/opening-wan-story/v2/tasks')).filter(f=>f.endsWith('.json')).sort(),['dao.json','tree.json']);
for(const [f,h]of Object.entries(prior.sourceHashes)){if(f==='index.html')continue;assert.equal(sha(f),h,'Prepared source changed '+f);}
const shots=prior.shots.map(s=>{const replacement=proposal.shots.find(r=>r.id===s.id);return replacement?{...s,prompt:replacement.prompt,lastFrame:replacement.lastFrame,lastFrameSha256:replacement.lastFrameSha256}:{...s};});
const tree=shots.find(s=>s.id==='tree'),clip='assets/opening/wan-story/v2/clips/tree.mp4';
tree.reuse={receiptFile:files[1],receiptSha256:sha(files[1]),clip,clipSha256:sha(clip)};
const review=require('../art-source/opening-wan-story/v2/review/approval.json').shots.find(s=>s.id==='tree');assert.equal(review.status,'PASS');assert.equal(review.sha256,tree.reuse.clipSha256);
const plan={...prior,version:3,status:'PREPARED_NOT_GENERATED',authorization:'User approved fixed-scale first/last-frame dao retry and total ceiling US$13.60 on 2026-10-05; reuse accepted tree',budgetUsd:13.6,priorReservations:reservations,taskDirectory:folder+'/tasks',outputDirectory:'assets/opening/wan-story/v3',shots};
fs.mkdirSync(path.join(root,folder),{recursive:true});fs.writeFileSync(path.join(root,planFile),JSON.stringify(plan,null,2)+'\n');
console.log('Prepared immutable v3: US$2.20 previous reservations + 114 new seconds US$11.40 = US$13.60. Accepted tree reused; no paid task created.');
