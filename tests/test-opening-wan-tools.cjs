'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const {promptFor}=require('../tools/prepare-opening-wan.cjs'),{captionsAss}=require('../tools/render-opening-wan.cjs'),plan=require('../art-source/opening-wan-story/production-plan.json');
const environment=promptFor(plan.shots.find(s=>s.id==='tree')),character=promptFor(plan.shots.find(s=>s.id==='guardian'));
assert.ok(environment.includes('完全無人'));assert.ok(!environment.includes('左側NPC')&&!environment.includes('局部關節'));
assert.ok(character.includes('左側NPC')&&character.includes('局部關節'));
const ass=captionsAss();let count=0;
for(const s of plan.shots)for(const c of s.captions){assert.ok(ass.includes('}'+c.text+'\n'));if(c.speaker)assert.ok(ass.includes('}'+c.speaker+'\n'));count++;}
assert.ok(ass.includes('PlayResX: 1280')&&ass.includes('PlayResY: 720'));
const files=['assets/opening/timeline.json','js/pixel-opening.js','index.html'],sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),before=files.map(sha);
const revision=['v4/','v3/','v2/',''].find(v=>fs.existsSync('art-source/opening-wan-story/'+v+'production-plan.json')),approvalFile='art-source/opening-wan-story/'+revision+'review/approval.json',approved=fs.existsSync(approvalFile)&&JSON.parse(fs.readFileSync(approvalFile)).status==='PASS';
// Never let a regression test activate a fully approved real delivery.
if(!approved){const result=spawnSync(process.execPath,['tools/render-opening-wan.cjs','--activate'],{encoding:'utf8'});assert.equal(result.status,1);assert.ok(/approval\.json|PARTIAL|FAIL/.test(result.stderr));assert.deepEqual(files.map(sha),before,'Incomplete visual review means no live entry writes');}
console.log(`PASS environment/character prompt separation, ${count} original caption/speaker pairs and 720p ASS. ${approved?'Approved delivery: activation command deliberately not run.':'Unapproved activation refused without entry writes.'} No paid retries.`);
