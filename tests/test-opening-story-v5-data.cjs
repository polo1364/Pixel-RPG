'use strict';
// Static checks for the story opening v5: plan, delivered media, timeline and (with --live) the activated entry.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),json=f=>JSON.parse(read(f)),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
const plan=json('art-source/opening-story-v5/plan.json'),timeline=json('assets/opening/story-v5/timeline.json'),checks=json('art-source/opening-story-v5/delivery-checks.json');
let count=0;const ok=(value,label)=>{assert.ok(value,label);count++;};
// plan structure
ok(plan.shots.length===8&&plan.duration===84,'8 shots / 84 seconds');
let cursor=0;for(const s of plan.shots){ok(s.start===cursor,'contiguous start '+s.id);cursor+=s.duration;}
ok(cursor===plan.duration,'shot durations sum to film duration');
ok(plan.shots.map(s=>s.act).join('')==='起承承轉轉合合合','act order 起承轉合');
ok(new Set(plan.shots.map(s=>s.id)).size===8&&plan.shots.at(-1).id==='title','unique ids, title last');
const relics=plan.shots.find(s=>s.kind==='montage');
ok(relics.segments.length===9&&relics.duration===18,'nine relics, two seconds each');
ok(new Set(relics.segments.map(s=>s.hero)).size===9,'nine distinct class clips');
ok(relics.segments.map(s=>s.label).join('')==='誓箋血印追令經頁警鐘斷劍鎖環星盤雲羽','relic labels in class order');
// caption text must still exist in the game scripts it quotes
const story=read('js/pixel-story-data.js'),life=read('js/pixel-life.js');
const quoted={
 '那晚樹根像鼓一樣震了三下，卻沒有風。':story,'是樹自己一點一點暗下來。':story,'村口的護符只護住了有村籍的人':story,'沒有名字的人，也有人守嗎？':story,
 '葉脈有水，枝皮柔韌。失去靈光和枯死不是同一回事。':story,'如果經書寫的都是真的，樹就不該暗。':story,'先去青雲山麓走通一段路':story,'帶回觀察，不必帶回一個預先決定的答案。':story,
 '閉上眼也能看見一點綠光':life,'我會繼續守著它。你若往山裡去，也請平安回來。':life};
for(const [text,source]of Object.entries(quoted))ok(source.includes(text),'quoted line still in game data: '+text);
const strip=s=>s.replace(/[，。；？、]/g,'');
const all=plan.shots.flatMap(s=>s.captions||[]).map(c=>strip(c.text)).join('|');
for(const text of Object.keys(quoted))ok(all.includes(strip(text)),'plan caption carries quoted line: '+text);
// timeline mirrors the plan
ok(timeline.duration===84&&timeline.shots.length===8,'timeline duration and shots');
ok(/^assets\/opening\/story-v5\/cinematic\.mp4\?v=story-v5$/.test(timeline.src)&&/^assets\/opening\/story-v5\/reduced\.mp4\?v=story-v5$/.test(timeline.reducedSrc),'timeline sources');
for(const [i,s]of timeline.shots.entries()){
 const p=plan.shots[i];ok(s.id===p.id&&s.start===p.start&&s.duration===p.duration&&s.act===p.act,'timeline shot matches plan '+s.id);
 ok(fs.existsSync(path.join(root,s.image)),'still exists '+s.id);
 let last=s.start;for(const c of s.captions){ok(c.start>=last&&c.end>c.start&&c.end<=s.start+s.duration,'caption inside shot and ordered '+s.id+' '+c.start);last=c.end;ok(typeof c.text==='string'&&c.text.length>0&&c.text.length<=30,'caption length '+c.text);}
 if(p.kind==='montage'){ok(s.captions.length===9&&s.captions.every(c=>c.speaker===plan.relicHeading),'relic heading on every card');}
 else ok(JSON.stringify(s.captions)===JSON.stringify(p.captions.map(({start,end,speaker,text})=>({start,end,speaker,text}))),'captions equal plan '+s.id);
}
// delivered media
ok(checks.planSha256===sha('art-source/opening-story-v5/plan.json'),'delivery built from current plan');
ok(checks.sceneSha256===sha('art-source/opening-story-v5/scene.js'),'delivery built from current scene renderer');
for(const [file,info]of Object.entries(checks.files)){ok(fs.existsSync(path.join(root,file)),'delivered file exists '+file);ok(sha(file)===info.sha256,'delivered hash '+file);}
for(const file of ['assets/opening/story-v5/cinematic.mp4','assets/opening/story-v5/reduced.mp4']){
 const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames:format=duration','-of','json',path.join(root,file)],{encoding:'utf8'})),v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio');
 ok(v.codec_name==='h264'&&v.width===1920&&v.height===1080&&v.r_frame_rate==='30/1','video format '+file);
 ok(+v.nb_frames===2520&&Math.abs(+info.format.duration-84)<.1,'2520 frames / 84 s '+file);ok(a&&a.codec_name==='aac','aac track '+file);
}
// previous opening stays restorable
for(const file of ['assets/opening/wan-story/v4/cinematic.mp4','assets/opening/wan-story/v4/timeline.json','assets/opening/pixel-v3-hd/reduced.mp4'])ok(fs.existsSync(path.join(root,file)),'previous opening kept '+file);
if(process.argv.includes('--live')){
 ok(read('assets/opening/timeline.json')===read('assets/opening/story-v5/timeline.json'),'live timeline is the v5 timeline');
 const player=read('js/pixel-opening.js'),index=read('index.html');
 ok(player.includes("assets/opening/timeline.json?v=story-v5"),'player fetches v5 timeline');
 ok(!player.includes('2:00'),'player clock no longer hard-coded to 2:00');
 ok(index.includes('js/pixel-opening.js?v=story-v5'),'index loads v5 player');
 for(const id of ['po-film-pause','po-film-sound','po-film-skip','replay-opening-btn'])ok(player.includes(id),'control kept '+id);
 ok(player.includes('reducedMotion')&&player.includes('stopImmediatePropagation'),'reduced motion and key isolation kept');
}
console.log(`PASS opening story v5 data: ${count} checks${process.argv.includes('--live')?' (live entry)':''}`);
