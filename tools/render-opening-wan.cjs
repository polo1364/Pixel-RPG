'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),revision=['v4/','v3/','v2/',''].map(v=>'art-source/opening-wan-story/'+v+'production-plan.json').find(f=>fs.existsSync(path.join(root,f)));
const planPath=path.join(root,revision),folder=path.dirname(planPath),folderRelative=path.relative(root,folder).replaceAll('\\','/'),plan=JSON.parse(fs.readFileSync(planPath,'utf8')),output=path.join(root,plan.outputDirectory);
const sha=buffer=>crypto.createHash('sha256').update(buffer).digest('hex'),read=file=>fs.readFileSync(path.join(root,file));
const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}));
const ffmpeg=args=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{cwd:root,stdio:['ignore','inherit','inherit']});
const assTime=t=>`${Math.floor(t/3600)}:${String(Math.floor(t/60)%60).padStart(2,'0')}:${(t%60).toFixed(2).padStart(5,'0')}`;
function captionsAss(){
 let ass='[Script Info]\nScriptType: v4.00+\nPlayResX: 1280\nPlayResY: 720\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Caption,Microsoft JhengHei,35,&H00D2EBF4,&H00D2EBF4,&H00190F06,&H90190F06,-1,0,0,0,100,100,0,0,1,2,1,2,67,67,48,1\nStyle: Speaker,Microsoft JhengHei,24,&H00C1D8A9,&H00C1D8A9,&H00190F06,&H90190F06,0,0,0,0,100,100,0,0,1,2,1,2,67,67,101,1\nStyle: Title,Microsoft JhengHei,85,&H00AEDFF0,&H00AEDFF0,&H00190F06,&H90190F06,-1,0,0,0,100,100,0,0,1,3,1,5,67,67,0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n';
 for(const s of plan.shots)for(const c of s.captions){ass+=`Dialogue: 0,${assTime(c.start)},${assTime(c.end)},${s.id==='title'?'Title':'Caption'},,0,0,0,,{\\fad(180,180)}${c.text}\n`;if(c.speaker&&s.id!=='title')ass+=`Dialogue: 1,${assTime(c.start)},${assTime(c.end)},Speaker,,0,0,0,,{\\fad(180,180)}${c.speaker}\n`;}
 return ass;
}
function media(file,duration,audio=false){const p=probe(file),v=p.streams.find(s=>s.codec_type==='video');assert.ok(v&&v.width===1280&&v.height===720&&v.codec_name==='h264'&&v.avg_frame_rate==='30/1','720p30 H264 '+file);assert.ok(Math.abs(+p.format.duration-duration)<.15,'Duration '+file);if(audio)assert.ok(p.streams.some(s=>s.codec_type==='audio'&&s.codec_name==='aac'),'AAC audio '+file);return p;}
function verifySources(){for(const [file,hash]of Object.entries(plan.sourceHashes)){if(file==='index.html'){assert.ok(read(file).toString().includes('js/pixel-opening.js?v=pixel-hd-20261004b'),'Opening import changed');continue;}assert.equal(sha(read(file)),hash,'Prepared source changed '+file);}}
function verifyClip(shot){const receipt=JSON.parse(read(plan.taskDirectory+'/'+shot.id+'.json'));assert.equal(receipt.status,'SUCCEEDED');assert.equal(receipt.planSha256,sha(fs.readFileSync(planPath)));const file=path.join(output,'clips',shot.id+'.mp4');assert.equal(sha(fs.readFileSync(file)),receipt.downloadSha256);media(file,shot.duration);return file;}
function review(){
 fs.mkdirSync(path.join(folder,'review'),{recursive:true});
 const requested=process.argv[process.argv.indexOf('--shot')+1];const shots=process.argv.includes('--shot')?plan.shots.filter(s=>s.id===requested):plan.shots;
 assert.ok(shots.length,'Unknown shot');
 const result=[];
 for(const s of shots){const clip=verifyClip(s),sheet=path.join(folder,'review',s.id+'.png');
  const count=Math.ceil(s.duration*2);ffmpeg(['-i',clip,'-vf',`fps=2,scale=320:180:flags=neighbor,tile=4x${Math.ceil(count/4)}:nb_frames=${count}`,'-frames:v','1',sheet]);
  result.push({id:s.id,sha256:sha(fs.readFileSync(clip)),sheet:folderRelative+'/review/'+s.id+'.png',sampleIntervalSeconds:.5,status:'NEEDS_VISUAL_REVIEW'});
 }
 fs.writeFileSync(path.join(folder,'review/candidates.json'),JSON.stringify(result,null,2)+'\n');console.log('Generated chronological half-second review sheets; these are not visual approval.');
}
function assemble(){
 verifySources();fs.mkdirSync(path.join(folder,'normalized-clips'),{recursive:true});fs.mkdirSync(path.join(output,'stills'),{recursive:true});const entries=[];
 for(const s of plan.shots){const input=verifyClip(s),normalized=path.join(folder,'normalized-clips',s.id+'.mp4');
  ffmpeg(['-i',input,'-an','-vf',`fade=t=in:st=0:d=0.28,fade=t=out:st=${s.duration-.28}:d=0.28,format=yuv420p`,'-r','30','-t',String(s.duration),'-c:v','libx264','-preset','fast','-crf','14','-threads','4',normalized]);
  entries.push("file '"+normalized.replaceAll('\\','/')+"'");
  ffmpeg(['-ss',String(Math.min(3,s.duration/2)),'-i',input,'-frames:v','1',path.join(output,'stills',s.id+'.png')]);
 }
 const list=path.join(folder,'concat.txt');fs.writeFileSync(list,entries.join('\n')+'\n');
 ffmpeg(['-f','concat','-safe','0','-i',list,'-i',path.join(root,plan.audioSource),'-map','0:v:0','-map','1:a:0','-c','copy','-t','120','-movflags','+faststart',path.join(output,'cinematic.mp4')]);
 const ass=captionsAss();
 fs.writeFileSync(path.join(folder,'captions.ass'),ass);
 ffmpeg(['-i',path.join(output,'cinematic.mp4'),'-vf',`subtitles=${folderRelative}/captions.ass`,'-c:v','libx264','-preset','fast','-crf','14','-threads','4','-c:a','copy','-movflags','+faststart',path.join(output,'仙途行旅-Wan故事開場.mp4')]);
 const timeline={...plan.originalTimeline,src:plan.outputDirectory+'/cinematic.mp4?v=wan-story-v'+plan.version,shots:plan.shots.map(s=>({id:s.id,start:s.start,duration:s.duration,act:s.act,image:plan.outputDirectory+'/stills/'+s.id+'.png',captions:s.captions}))};
 fs.writeFileSync(path.join(output,'timeline.json'),JSON.stringify(timeline,null,2)+'\n');
 const evidence={status:'ASSEMBLED_NOT_ACTIVATED',planSha256:sha(fs.readFileSync(planPath)),clips:plan.shots.map(s=>({id:s.id,sha256:sha(fs.readFileSync(verifyClip(s)))})),films:[],artifacts:[],originalReducedSrc:timeline.reducedSrc};
 for(const name of ['cinematic.mp4','仙途行旅-Wan故事開場.mp4']){const file=path.join(output,name);media(file,120,true);evidence.films.push({file:plan.outputDirectory+'/'+name,sha256:sha(fs.readFileSync(file))});}
 const audioHash=file=>execFileSync('ffmpeg',['-v','error','-i',file,'-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-'],{encoding:'utf8'}).trim();
 evidence.audioHash=audioHash(path.join(output,'cinematic.mp4'));assert.equal(evidence.audioHash,audioHash(path.join(root,plan.audioSource)),'Original audio packets preserved');
 for(const file of [plan.outputDirectory+'/timeline.json',folderRelative+'/captions.ass',...plan.shots.map(s=>plan.outputDirectory+'/stills/'+s.id+'.png')])evidence.artifacts.push({file,sha256:sha(read(file))});
 fs.writeFileSync(path.join(folder,'delivery-checks.json'),JSON.stringify(evidence,null,2)+'\n');console.log('PASS assembled 120s/720p30 films, original audio and captions; live entry unchanged.');
}
function activate(){
 verifySources();const review=JSON.parse(fs.readFileSync(path.join(folder,'review/approval.json'),'utf8'));
 assert.equal(review.status,'PASS');assert.equal(review.shots.length,13);
 for(const s of plan.shots){const file=verifyClip(s),approved=review.shots.find(r=>r.id===s.id);assert.ok(approved&&approved.status==='PASS'&&approved.sha256===sha(fs.readFileSync(file)),'Missing visual approval '+s.id);}
 const delivery=JSON.parse(fs.readFileSync(path.join(folder,'delivery-checks.json'),'utf8'));
 assert.equal(delivery.planSha256,sha(fs.readFileSync(planPath)));assert.equal(delivery.status,'ASSEMBLED_NOT_ACTIVATED');
 assert.deepEqual(delivery.clips,plan.shots.map(s=>({id:s.id,sha256:sha(fs.readFileSync(verifyClip(s)))})));
 const artifacts=[plan.outputDirectory+'/cinematic.mp4',plan.outputDirectory+'/仙途行旅-Wan故事開場.mp4',plan.outputDirectory+'/timeline.json',folderRelative+'/captions.ass',...plan.shots.map(s=>plan.outputDirectory+'/stills/'+s.id+'.png')];
 for(const file of artifacts){const entry=[...delivery.films,...delivery.artifacts].find(e=>e.file===file);assert.ok(entry,'Missing delivery provenance '+file);assert.equal(sha(read(file)),entry.sha256,'Delivery bytes changed '+file);}
 assert.equal(fs.readFileSync(path.join(folder,'captions.ass'),'utf8'),captionsAss(),'Subtitles derived from sealed original captions');
 const candidate=JSON.parse(fs.readFileSync(path.join(output,'timeline.json'),'utf8'));media(path.join(output,'cinematic.mp4'),120,true);assert.deepEqual(candidate.shots.map(s=>s.captions),plan.originalTimeline.shots.map(s=>s.captions));assert.equal(candidate.reducedSrc,plan.originalTimeline.reducedSrc);
 const player=path.join(root,'js/pixel-opening.js'),old=fs.readFileSync(player,'utf8');assert.ok(old.includes('timeline.json?v=pixel-hd-20261004b'));
 const index=path.join(root,'index.html'),html=fs.readFileSync(index,'utf8');assert.ok(/js\/pixel-opening\.js\?[^"']+/.test(html));
 const stamp=new Date().toISOString().replaceAll(/[-:.TZ]/g,'');
 for(const relative of ['assets/opening/timeline.json','js/pixel-opening.js','index.html'])fs.copyFileSync(path.join(root,relative),path.join(root,relative+'.bak.'+stamp));
 try{
  fs.writeFileSync(path.join(root,'assets/opening/timeline.json'),JSON.stringify(candidate,null,2)+'\n');
  fs.writeFileSync(player,old.replace('timeline.json?v=pixel-hd-20261004b','timeline.json?v=wan-story-v'+plan.version));
  fs.writeFileSync(index,html.replace(/js\/pixel-opening\.js\?[^"']+/,'js/pixel-opening.js?v=wan-story-v'+plan.version));
 }catch(error){for(const relative of ['assets/opening/timeline.json','js/pixel-opening.js','index.html'])fs.copyFileSync(path.join(root,relative+'.bak.'+stamp),path.join(root,relative));throw error;}
 console.log('Activated visually reviewed Wan film; original reduced version preserved. Backup stamp: '+stamp+'. Run live browser acceptance next.');
}
if(require.main===module)try{if(process.argv.includes('--review'))review();else if(process.argv.includes('--assemble'))assemble();else if(process.argv.includes('--activate'))activate();else throw Error('Choose --review [--shot ID], --assemble or --activate.');}catch(e){console.error(e.message);process.exitCode=1;}
module.exports={captionsAss};
