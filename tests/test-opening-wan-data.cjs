'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),revision=['v4/','v3/','v2/',''].map(v=>'art-source/opening-wan-story/'+v+'production-plan.json').find(f=>fs.existsSync(path.join(root,f))),plan=require(path.join(root,revision)),story=require('../js/pixel-story-data.js');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
const timeline=require('../assets/opening/timeline.json'),activation=require(path.join(root,path.dirname(revision),'activation-checks.json'));
const names=Object.fromEntries([...fs.readFileSync(path.join(root,'js/pixel-life.js'),'utf8').matchAll(/\{id:'([^']+)',name:'([^']+)'/g)].map(m=>[m[1],m[2]]));
const npcData=require('../js/pixel-npc-data.js');
const villagers=Object.entries(names).map(([id,name])=>({id,name}));
function currentNpc(id){
 const mapId=npcData.location(id,'village'),kind=mapId.startsWith('interior/')?'interior':'village';
 return npcData.candidates({entry:{id:mapId,kind}},villagers).find(n=>n.id===id);
}
let checks=0;const check=(value,label)=>{assert.ok(value,label);checks++;};
check(plan.model==='wan3.0-video'&&plan.resolution==='720P'&&plan.audio===false&&plan.promptExtend===false,'Authorized model/settings');
check([12,12.6,13.6,15.5].includes(plan.budgetUsd)&&plan.reservedPriceUsdPerSecond===.1,'Authorized budget');
check(plan.shots.length===13&&plan.duration===120,'13 shots / 120 seconds');
check(new Set(plan.shots.flatMap(s=>s.characters.filter(c=>c.role==='protagonist').map(c=>c.className))).size===9,'9 independent protagonist routes');
let at=0,sources=0;
for(const s of plan.shots){
 check(s.start===at&&s.duration>=2&&s.duration<=30,'Continuous shot '+s.id);at+=s.duration;
 const image=fs.readFileSync(path.join(root,s.frame));check(image.readUInt32BE(16)===1280&&image.readUInt32BE(20)===720,'720p first frame '+s.id);check(hash(s.frame)===s.frameSha256,'Immutable first frame '+s.id);
 check(s.prompt.includes('固定機位')&&s.prompt.includes('不新增人物')&&s.prompt.includes(s.action),'Style/action policy '+s.id);
 if(s.lastFrame){check(hash(s.lastFrame)===s.lastFrameSha256,'Immutable last frame '+s.id);}
 if(plan.version>=3&&s.characters.length)check(s.prompt.includes('每位可見身高約佔畫面高度三分之一'),'Fixed actor scale '+s.id);
 for(const ref of s.source){if(ref.file!=='js/pixel-story-data.js')continue;const chapter=story.chapters.find(c=>c.chapterId===ref.chapterId),indices=[...ref.field.matchAll(/\[(\d+)\]/g)].map(m=>+m[1]);check(!!chapter,'Chapter exists');const actual=ref.field.startsWith('intro')?chapter.intro[indices[0]]:chapter.steps[indices[0]].lines[indices[1]];check(actual===ref.text&&actual.includes(ref.excerpt),'Current source original '+s.id);sources++;}
 for(const actor of s.characters){check(fs.existsSync(path.join(root,actor.reference)),'Canonical actor art '+s.id);if(actor.role==='npc')check(names[actor.id]===actor.name&&currentNpc(actor.id)?.name===actor.name,'Current NPC identity/location '+s.id);}
 for(const c of s.captions){check(c.start>=s.start&&c.end<=at&&c.end>c.start,'Caption bounds '+s.id);if(s.id!=='title')check(s.source.some(r=>r.text.includes(c.text)),'Original caption '+s.id);}
}
const prior=(plan.priorReservations||[]).reduce((n,p)=>{check(hash(p.receiptFile)===p.sha256,'Prior rejected task preserved');return n+p.reservedUsd;},0);
const newSeconds=plan.shots.filter(s=>!s.reuse).reduce((n,s)=>n+s.duration,0);
check(at===120&&Math.round((newSeconds*plan.reservedPriceUsdPerSecond+prior)*100)<=Math.round(plan.budgetUsd*100),'Total time and cost including prior attempts and accepted reuse');
assert.deepEqual(plan.shots.map(s=>s.captions),plan.originalTimeline.shots.map(s=>s.captions));checks++;
// The preparation snapshot predates approved activation and later NPC/settings work.
// Preserve immutable production inputs; validate mutable integration by its contract.
const mutableIntegration=new Set(['assets/opening/timeline.json','index.html','js/pixel-opening.js','js/pixel-story-data.js','js/pixel-life.js','js/pixel-npc-data.js']);
for(const [file,sha]of Object.entries(plan.sourceHashes))if(!mutableIntegration.has(file))check(hash(file)===sha,'Prepared source preserved '+file);
check(activation.status==='PASS_LIVE_ACCEPTED','Wan activation was accepted');
const deliveryFile=path.posix.join(path.posix.dirname(revision),'delivery-checks.json'),delivery=require(path.join(root,deliveryFile));
check(hash(deliveryFile)===activation.deliverySha256,'Accepted delivery receipt unchanged');
check(hash(revision)===delivery.planSha256,'Accepted production plan unchanged');
check(delivery.films.some(f=>f.file===plan.outputDirectory+'/cinematic.mp4'),'Delivery includes runtime film');
for(const artifact of [...delivery.films,...delivery.artifacts])check(hash(artifact.file)===artifact.sha256,'Accepted delivery unchanged '+artifact.file);
const timelineReceipt=activation.entries.find(e=>e.file==='assets/opening/timeline.json');
check(!!timelineReceipt&&hash(timelineReceipt.file)===timelineReceipt.sha256,'Live timeline matches accepted activation');
assert.deepEqual(timeline,{...plan.originalTimeline,src:plan.outputDirectory+'/cinematic.mp4?v=wan-story-v'+plan.version,shots:plan.shots.map(s=>({id:s.id,start:s.start,duration:s.duration,act:s.act,image:plan.outputDirectory+'/stills/'+s.id+'.png',captions:s.captions}))});checks++;
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),runtime=fs.readFileSync(path.join(root,'js/pixel-opening.js'),'utf8');
check(html.includes('js/pixel-opening.js?v='+activation.cache),'Accepted opening import');
check(runtime.includes("fetch('assets/opening/timeline.json?v="+activation.cache+"')"),'Runtime loads accepted timeline');
check(html.match(/<h1>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g,'')==='仙途行旅','Original opening title remains the game title');
console.log(`PASS ${checks} Wan preparation checks: 13 frames, 9 routes, ${sources} current source references, original captions and US$${plan.budgetUsd} total ceiling; accepted runtime and immutable film verified.`);
