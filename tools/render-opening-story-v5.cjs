'use strict';
// Builds the story opening (v5). Every frame is drawn natively at 1920x1080 by the scene renderers
// (no cropped / upscaled video), so sharpness is the same in every shot.
//   node tools/render-opening-story-v5.cjs --preview   review sheets only
//   node tools/render-opening-story-v5.cjs             full render into assets/opening/story-v5/
// Does not touch the live entry (assets/opening/timeline.json, js/pixel-opening.js, index.html).
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{spawn,execFileSync}=require('node:child_process'),{once}=require('node:events');
const {chromium}=require('playwright'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'art-source/opening-story-v5'),build=path.join(folder,'build'),review=path.join(folder,'review'),output=path.join(root,'assets/opening/story-v5');
const plan=JSON.parse(fs.readFileSync(path.join(folder,'plan.json'),'utf8')),FPS=plan.fps,VERSION=plan.version,SIZE=[plan.width,plan.height];
const ENCODE=['-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p','-r',String(FPS),'-g','30','-threads','4','-an'];
const rel=p=>path.relative(root,p).replaceAll('\\','/');
function run(args,stdin){return new Promise((resolve,reject)=>{const p=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{cwd:root,stdio:[stdin?'pipe':'ignore','inherit','inherit']});p.on('error',reject);p.on('close',c=>c===0?resolve():reject(Error('ffmpeg exit '+c+': '+args.join(' '))));if(stdin)stdin(p);});}
const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_frames,sample_rate,channels:format=duration,size','-of','json',file],{cwd:root,encoding:'utf8'}));
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const assTime=t=>`${Math.floor(t/3600)}:${String(Math.floor(t/60)%60).padStart(2,'0')}:${(t%60).toFixed(2).padStart(5,'0')}`;
const data=url=>Buffer.from(url.split(',')[1],'base64');
const frame=async(page,id,t,transition)=>data(await page.evaluate(({id,t,transition})=>{OpeningStory.draw(id,t,{transition});return OpeningStory.canvas.toDataURL('image/png');},{id,t,transition}));
function captionsFor(shot){
 if(shot.kind!=='montage')return shot.captions.map(({start,end,speaker,text})=>({start,end,speaker,text}));
 return shot.segments.map((s,i)=>({start:+(shot.start+i*2+.1).toFixed(2),end:+(shot.start+i*2+1.95).toFixed(2),speaker:plan.relicHeading,text:s.label}));
}
async function encode(target,total,next,label){
 let failure=null;
 await run(['-f','image2pipe','-framerate',String(FPS),'-i','pipe:0',...ENCODE,target],async p=>{
  p.stdin.on('error',e=>{failure=e;});
  try{for(let i=0;i<total;i++){if(failure)throw failure;const png=await next(i);if(!p.stdin.write(png))await once(p.stdin,'drain');if(i%150===0)console.log(`${label} ${i}/${total}`);}}catch(e){failure=e;}
  p.stdin.end();});
 if(failure)throw failure;
}
(async()=>{
 for(const d of [build,review,output,path.join(output,'stills')])fs.mkdirSync(d,{recursive:true});
 // Normalise the drawn figure originals: trim transparent margin, common 356 px height like the v3-hd actors.
 const normalized=path.join(folder,'normalized'),figures={};fs.mkdirSync(normalized,{recursive:true});
 for(const id of ['npc-child-front','npc-child-back','traveller-back']){const src=path.join(folder,'sources',id+'.png'),meta=await sharp(src).metadata();assert.ok(meta.hasAlpha,'figure needs alpha: '+id);
  const target=path.join(normalized,id+'.png');const {data:raw,info}=await sharp(src).ensureAlpha().raw().toBuffer({resolveWithObject:true});let x0=info.width,y0=info.height,x1=-1,y1=-1;
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(raw[(y*info.width+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}   // ignore faint stray alpha at the canvas edge
  await sharp(src).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).resize({height:356}).png().toFile(target);figures[id]={sourceSha256:sha(src),normalizedSha256:sha(target)};}
 const browser=await chromium.launch(),parts=[];
 try{
  const page=await browser.newPage({viewport:{width:1100,height:780}});page.on('pageerror',e=>{throw e;});
  await page.goto('http://127.0.0.1:8322/art-source/opening-story-v5/index.html');await page.evaluate(()=>OpeningStory.ready);
  assert.deepEqual(await page.evaluate(()=>[OpeningStory.canvas.width,OpeningStory.canvas.height]),SIZE,'native canvas size');
  if(process.argv.includes('--preview')){
   for(const s of plan.shots){const tiles=[],n=s.kind==='montage'?9:6,cols=3,rows=n/cols;
    for(let i=0;i<n;i++){const png=await frame(page,s.id,s.kind==='montage'?i*2+1.3:.4+i*(s.duration-.8)/5,false);tiles.push({input:await sharp(png).resize(640,360,{kernel:'lanczos3'}).toBuffer(),left:(i%cols)*640,top:Math.floor(i/cols)*360});}
    await sharp({create:{width:1920,height:rows*360,channels:3,background:'#000'}}).composite(tiles).jpeg({quality:90}).toFile(path.join(review,s.id+'-preview.jpg'));console.log('preview '+s.id);}
   return;
  }
  for(const s of plan.shots){
   const target=path.join(build,s.id+'.mp4'),still=path.join(output,'stills',s.id+'.png');parts.push(target);
   await encode(target,s.duration*FPS,i=>frame(page,s.id,i/FPS,true),s.id);
   if(s.kind==='montage'){
    const tiles=[];for(const [i,seg]of s.segments.entries())tiles.push({input:await sharp(await frame(page,s.id,i*2+1.4,false)).resize(636,357,{kernel:'lanczos3'}).toBuffer(),left:3+(i%3)*639,top:3+Math.floor(i/3)*359});
    await sharp({create:{width:1920,height:1080,channels:3,background:'#040a11'}}).composite(tiles).png().toFile(still);
   }else{
    await sharp(await frame(page,s.id,s.stillAt,false)).png().toFile(still);
   }
  }
 }finally{await browser.close();}
 // Assemble; ambient bed is the first 84 s of the existing opening track, faded out (the player keeps the video muted).
 const audio=['-t',String(plan.duration),'-i',plan.audioSource],audioOut=['-map','0:v:0','-map','1:a:0','-c:v','copy','-af',`afade=t=out:st=${plan.duration-2.5}:d=2.5`,'-c:a','aac','-b:a','128k','-t',String(plan.duration),'-movflags','+faststart'];
 const list=path.join(build,'concat.txt');fs.writeFileSync(list,parts.map(p=>`file '${p.replaceAll('\\','/')}'`).join('\n')+'\n');
 const silent=path.join(build,'video.mp4');await run(['-f','concat','-safe','0','-i',list,'-c','copy',silent]);
 const cinematic=path.join(output,'cinematic.mp4');await run(['-i',silent,...audio,...audioOut,cinematic]);
 // Reduced motion: one still per shot.
 const reducedParts=[];
 for(const s of plan.shots){const target=path.join(build,s.id+'-reduced.mp4');await run(['-loop','1','-i',path.join(output,'stills',s.id+'.png'),'-frames:v',String(s.duration*FPS),'-vf',`fade=t=in:st=0:d=0.28,fade=t=out:st=${s.duration-.28}:d=0.28`,...ENCODE,target]);reducedParts.push(target);}
 const reducedList=path.join(build,'reduced-concat.txt');fs.writeFileSync(reducedList,reducedParts.map(p=>`file '${p.replaceAll('\\','/')}'`).join('\n')+'\n');
 const reducedSilent=path.join(build,'reduced-video.mp4');await run(['-f','concat','-safe','0','-i',reducedList,'-c','copy',reducedSilent]);
 const reduced=path.join(output,'reduced.mp4');await run(['-i',reducedSilent,...audio,...audioOut,reduced]);
 // Timeline + subtitled copy.
 const timeline={duration:plan.duration,src:`${rel(cinematic)}?v=${VERSION}`,reducedSrc:`${rel(reduced)}?v=${VERSION}`,
  shots:plan.shots.map(s=>({id:s.id,start:s.start,duration:s.duration,act:s.act,image:`${rel(output)}/stills/${s.id}.png`,captions:captionsFor(s)}))};
 fs.writeFileSync(path.join(output,'timeline.json'),JSON.stringify(timeline,null,2)+'\n');
 let ass='[Script Info]\nScriptType: v4.00+\nPlayResX: 1280\nPlayResY: 720\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Caption,Microsoft JhengHei,34,&H00D2EBF4,&H00D2EBF4,&H00190F06,&H90190F06,-1,0,0,0,100,100,0,0,1,2,1,2,60,60,46,1\nStyle: Speaker,Microsoft JhengHei,23,&H00C1D8A9,&H00C1D8A9,&H00190F06,&H90190F06,0,0,0,0,100,100,0,0,1,2,1,2,60,60,100,1\nStyle: Title,Microsoft JhengHei,84,&H00AEDFF0,&H00AEDFF0,&H00190F06,&H90190F06,-1,0,0,0,100,100,0,0,1,3,1,5,60,60,0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n';
 for(const s of timeline.shots)for(const c of s.captions){const fad=s.id==='relics'?'{\\fad(60,60)}':'{\\fad(180,180)}';ass+=`Dialogue: 0,${assTime(c.start)},${assTime(c.end)},${s.id==='title'?'Title':'Caption'},,0,0,0,,${fad}${c.text}\n`;if(c.speaker&&s.id!=='title')ass+=`Dialogue: 1,${assTime(c.start)},${assTime(c.end)},Speaker,,0,0,0,,${fad}${c.speaker}\n`;}
 fs.writeFileSync(path.join(folder,'captions.ass'),ass);
 const subtitled=path.join(output,'仙途行旅-故事開場.mp4');
 await run(['-i',cinematic,'-vf','subtitles=art-source/opening-story-v5/captions.ass','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-threads','4','-c:a','copy','-movflags','+faststart',subtitled]);
 // Delivery checks.
 const checks={version:VERSION,generatedAt:new Date().toISOString(),planSha256:sha(path.join(folder,'plan.json')),sceneSha256:sha(path.join(folder,'scene.js')),figures,files:{}};
 for(const file of [cinematic,reduced,subtitled]){const info=probe(file),v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio');
  assert.equal(v.codec_name,'h264');assert.deepEqual([v.width,v.height],SIZE);assert.equal(v.r_frame_rate,'30/1');assert.equal(+v.nb_read_frames,plan.duration*FPS,'frame count '+file);assert.equal(a.codec_name,'aac');
  checks.files[rel(file)]={sha256:sha(file),bytes:+info.format.size,duration:+info.format.duration,frames:+v.nb_read_frames,video:`${v.codec_name} ${v.width}x${v.height} ${v.r_frame_rate}`,audio:`${a.codec_name} ${a.sample_rate}Hz ${a.channels}ch`};}
 checks.files[rel(path.join(output,'timeline.json'))]={sha256:sha(path.join(output,'timeline.json'))};
 for(const s of plan.shots){const f=path.join(output,'stills',s.id+'.png');checks.files[rel(f)]={sha256:sha(f)};}
 fs.writeFileSync(path.join(folder,'delivery-checks.json'),JSON.stringify(checks,null,2)+'\n');
 console.log(`PASS story opening ${VERSION}: ${plan.duration}s, ${plan.duration*FPS} frames at ${SIZE.join('x')}, normal/reduced/subtitled written to ${rel(output)}`);
})().catch(e=>{console.error(e);process.exitCode=1;});
