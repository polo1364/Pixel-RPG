'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {promptFor}=require('./prepare-opening-wan.cjs');
const root=path.resolve(__dirname,'..'),oldFolder='art-source/opening-wan-story',folder=oldFolder+'/v2',planFile=folder+'/production-plan.json';
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
if(fs.existsSync(path.join(root,planFile))){console.log('Existing revision retained; resume it without changing its plan.');process.exit(0);}
const original=require('../art-source/opening-wan-story/production-plan.json'),receiptFile=oldFolder+'/tasks/tree.json',receipt=JSON.parse(fs.readFileSync(path.join(root,receiptFile),'utf8'));
assert.equal(receipt.taskId,'b3eaf612-02f8-444d-833f-00dfe7f044e1');assert.equal(receipt.status,'SUCCEEDED');assert.equal(receipt.reservedUsd,.6);assert.equal(receipt.planSha256,sha(oldFolder+'/production-plan.json'));
assert.deepEqual(fs.readdirSync(path.join(root,oldFolder,'tasks')).filter(f=>f.endsWith('.json')),['tree.json'],'Unexpected prior task expenditure');
for(const [f,h]of Object.entries(original.sourceHashes)){if(f==='index.html')continue;assert.equal(sha(f),h,'Prepared source changed '+f);}
const shots=original.shots.map(s=>({...s,prompt:promptFor(s)}));
const tree=shots.find(s=>s.id==='tree');tree.lastFrame=oldFolder+'/rework/tree-end.png';tree.lastFrameSha256=sha(tree.lastFrame);
const plan={...original,version:2,status:'PREPARED_NOT_GENERATED',authorization:'User approved one 6-second tree retry and total conservative ceiling US$12.60 on 2026-10-05',budgetUsd:12.6,priorReservations:[{receiptFile,sha256:sha(receiptFile),reservedUsd:.6,taskId:receipt.taskId}],taskDirectory:folder+'/tasks',outputDirectory:'assets/opening/wan-story/v2',shots};
fs.mkdirSync(path.join(root,folder),{recursive:true});fs.writeFileSync(path.join(root,planFile),JSON.stringify(plan,null,2)+'\n');
console.log('Prepared immutable v2 plan: 120 seconds + prior rejected 6 seconds = US$12.60 ceiling; original plan, receipt and clip preserved.');
