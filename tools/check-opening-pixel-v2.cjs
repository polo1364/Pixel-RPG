'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'art-source/opening-pixel-v2'),manifest=require('../art-source/opening-pixel-v2/manifest.json'),timeline=require('../assets/opening/timeline.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),report={checks:[],films:[],http:[]};
function check(v,label){assert.ok(v,label);report.checks.push(label);}
(async()=>{
 check(manifest.assets.length===25,'Seven plates, twelve props, six proportional NPCs');
 const norm=require('../art-source/opening-pixel-v2/normalization.json');
 for(const a of norm.assets){check(sha(fs.readFileSync(path.join(folder,'sources',a.id+'.png')))===a.sourceSha256,'source hash '+a.id);check(sha(fs.readFileSync(path.join(folder,'normalized',a.id+'.png')))===a.normalizedSha256,'normalized hash '+a.id);if(a.alphaBounds)check(a.alphaBounds.clearPixels>0,'transparent '+a.id);}
 for(const a of norm.actors)check(sha(fs.readFileSync(path.join(root,a.source)))===a.sourceSha256,'canonical hero preserved '+a.id);
 const baseline=require('../art-source/opening-pixel-v2/baseline.json');
 for(const file of Object.keys(baseline).filter(f=>f.endsWith('.mp4')||f==='css/pixel-opening.css'||f.startsWith('js/')&&f!=='js/pixel-opening.js'))check(sha(fs.readFileSync(path.join(root,file)))===baseline[file],'original preserved '+file);
 check(JSON.stringify(timeline.shots.map(s=>s.captions))===JSON.stringify(manifest.shots.map(s=>s.captions)),'original captions and timing preserved');
 for(const file of ['cinematic.mp4','reduced.mp4','仙途行旅-像素開場.mp4']){
  const relative='assets/opening/pixel-v2/'+file,absolute=path.join(root,relative),probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',absolute],{encoding:'utf8'})),v=probe.streams.find(s=>s.codec_type==='video'),a=probe.streams.find(s=>s.codec_type==='audio');
  check(v.width===1920&&v.height===1080&&v.codec_name==='h264'&&v.pix_fmt==='yuv420p'&&v.avg_frame_rate==='30/1','1080p30 H264 '+file);check(Math.abs(+probe.format.duration-120)<.05&&+v.nb_frames===3600,'120 seconds / 3600 frames '+file);check(a.codec_name==='aac','AAC audio '+file);
  const response=await fetch('http://127.0.0.1:8322/'+encodeURI(relative));check(response.ok,'HTTP '+file);const data=Buffer.from(await response.arrayBuffer());check(sha(data)===sha(fs.readFileSync(absolute)),'HTTP exact bytes '+file);report.http.push({file,status:response.status,bytes:data.length});report.films.push({file,width:v.width,height:v.height,fps:v.avg_frame_rate,duration:+probe.format.duration,frames:+v.nb_frames,bytes:+probe.format.size,sha256:sha(data)});
 }
 for(const s of timeline.shots){const r=await fetch('http://127.0.0.1:8322/'+s.image);check(r.ok,'HTTP still '+s.id);check(sha(Buffer.from(await r.arrayBuffer()))===sha(fs.readFileSync(path.join(root,s.image))),'HTTP still bytes '+s.id);}
 fs.writeFileSync(path.join(folder,'delivery-checks.json'),JSON.stringify(report,null,2)+'\n');console.log('PASS '+report.checks.length+' delivery checks: metadata, provenance, preservation, exact HTTP bytes.');
})().catch(e=>{console.error(e);process.exitCode=1;});
