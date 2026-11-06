'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{once}=require('node:events');
const {chromium}=require('playwright'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'art-source/opening-pixel-v3-hd'),output=path.join(root,'assets/opening/pixel-v3-hd'),plan=require('../art-source/opening-pixel-v3-hd/production-plan.json');
fs.mkdirSync(path.join(output,'stills'),{recursive:true});
function run(args){return new Promise((resolve,reject)=>{const p=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{cwd:root,stdio:['ignore','inherit','inherit']});p.on('error',reject);p.on('close',c=>c===0?resolve():reject(Error('ffmpeg exit '+c)));});}
const assTime=t=>`${Math.floor(t/3600)}:${String(Math.floor(t/60)%60).padStart(2,'0')}:${(t%60).toFixed(2).padStart(5,'0')}`;
async function png(page,time,options){const url=await page.evaluate(({time,options})=>{OpeningPixelFilm.draw(time,options);return OpeningPixelFilm.canvas.toDataURL('image/png');},{time,options});return Buffer.from(url.split(',')[1],'base64');}
(async()=>{
 const browser=await chromium.launch();try{
  const page=await browser.newPage({viewport:{width:1100,height:780}});await page.goto('http://127.0.0.1:8322/art-source/opening-pixel-v3-hd/index.html');await page.evaluate(()=>OpeningPixelFilm.ready);
  const canvasSize=await page.evaluate(()=>({width:OpeningPixelFilm.canvas.width,height:OpeningPixelFilm.canvas.height}));assert.deepEqual(canvasSize,{width:1920,height:1080});const evidence={canvas:canvasSize,nativeRaster:true,shots:[],motion:[]};
  for(const s of plan.shots){const t=s.start+Math.min(5,s.duration-1),file=path.join(output,'stills',s.id+'.png');
   await sharp(await png(page,t,{transition:false})).png().toFile(file);
   await sharp(await png(page,t,{transition:false,subtitles:true})).png().toFile(path.join(folder,'stills',s.id+'.png'));
   await sharp(await png(page,t,{transition:false,reduced:true})).png().toFile(path.join(folder,'stills',s.id+'-reduced.png'));
   const a=await png(page,s.start+.6,{transition:false}),b=await png(page,s.start+2.8,{transition:false});
   evidence.motion.push({id:s.id,changed:!a.equals(b),expected:s.characters.length>0||s.id==='tree'});
   assert.ok(s.characters.length===0&&s.id!=='tree'||!a.equals(b),'Missing animated scene '+s.id);
   evidence.shots.push({id:s.id,start:s.start,duration:s.duration,image:'assets/opening/pixel-v3-hd/stills/'+s.id+'.png'});
  }
  const manifest={...plan,status:'rendered',shots:plan.shots.map(s=>({...s,image:'assets/opening/pixel-v3-hd/stills/'+s.id+'.png'}))};
  fs.writeFileSync(path.join(folder,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');fs.writeFileSync(path.join(folder,'animation-checks.json'),JSON.stringify(evidence,null,2)+'\n');
  if(process.argv.includes('--preview')){console.log('PASS 13 scene previews; nine protagonist scenes plus ancient tree have independent animation.');return;}
  const args=['-f','image2pipe','-framerate','30','-i','pipe:0','-i','assets/opening/cinematic.mp4','-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','fast','-crf','14','-threads','4','-pix_fmt','yuv420p','-c:a','copy','-t','120','-movflags','+faststart',path.join(output,'cinematic.mp4')];
  const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{cwd:root,stdio:['pipe','inherit','inherit']});let encoderError=null;encoder.on('error',e=>{encoderError=e;});encoder.stdin.on('error',e=>{encoderError=e;});const ended=once(encoder,'close');
  for(let i=0;i<3600;i++){if(encoderError)throw encoderError;const data=await png(page,i/30,{});if(!encoder.stdin.write(data))await once(encoder.stdin,'drain');if(i%300===0)console.log('Rendering '+i+'/3600 frames ('+Math.round(i/30)+'s)');}
  encoder.stdin.end();const [code]=await ended;assert.equal(code,0,'normal encoder');console.log('Rendered full layered animation.');
  const clips=[];
  for(const s of plan.shots){const target=path.join(folder,'stills',s.id+'-reduced.mp4');await run(['-loop','1','-i',path.join(folder,'stills',s.id+'-reduced.png'),'-t',String(s.duration),'-vf',`fade=t=in:st=0:d=0.28,fade=t=out:st=${s.duration-.28}:d=0.28`,'-r','30','-c:v','libx264','-preset','fast','-crf','14','-threads','4','-pix_fmt','yuv420p',target]);clips.push("file '"+target.replaceAll('\\','/')+"'");}
  const concat=path.join(folder,'reduced-concat.txt');fs.writeFileSync(concat,clips.join('\n')+'\n');await run(['-f','concat','-safe','0','-i',concat,'-i','assets/opening/cinematic.mp4','-map','0:v:0','-map','1:a:0','-c','copy','-t','120','-movflags','+faststart',path.join(output,'reduced.mp4')]);
  let ass='[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Caption,Microsoft JhengHei,52,&H00D2EBF4,&H00D2EBF4,&H00190F06,&H90190F06,-1,0,0,0,100,100,0,0,1,3,1,2,100,100,72,1\nStyle: Speaker,Microsoft JhengHei,36,&H00C1D8A9,&H00C1D8A9,&H00190F06,&H90190F06,0,0,0,0,100,100,0,0,1,2,1,2,100,100,152,1\nStyle: Title,Microsoft JhengHei,128,&H00AEDFF0,&H00AEDFF0,&H00190F06,&H90190F06,-1,0,0,0,100,100,0,0,1,4,1,5,100,100,0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n';
  for(const s of plan.shots)for(const c of s.captions){ass+=`Dialogue: 0,${assTime(c.start)},${assTime(c.end)},${s.id==='title'?'Title':'Caption'},,0,0,0,,{\\fad(180,180)}${c.text}\n`;if(c.speaker&&s.id!=='title')ass+=`Dialogue: 1,${assTime(c.start)},${assTime(c.end)},Speaker,,0,0,0,,{\\fad(180,180)}${c.speaker}\n`;}
  fs.writeFileSync(path.join(folder,'captions.ass'),ass);await run(['-i',path.join(output,'cinematic.mp4'),'-vf','subtitles=art-source/opening-pixel-v3-hd/captions.ass','-c:v','libx264','-preset','fast','-crf','14','-threads','4','-c:a','copy','-movflags','+faststart',path.join(output,'仙途行旅-像素開場.mp4')]);
  console.log('PASS exported normal, reduced and subtitled 1080p / 30fps / 120s films.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
