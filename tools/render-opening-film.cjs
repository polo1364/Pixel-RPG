'use strict';
// Local, reproducible assembly; no remote API, game state, or save access.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),manifest=require('../art-source/opening-film/manifest.json');
const out=path.join(root,'assets/opening'),tmp=path.join(root,'tmp/opening-render');
fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync(out,{recursive:true});
const run=(args,label)=>{const p=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{cwd:root,encoding:'utf8',maxBuffer:4e6});fs.writeFileSync(path.join(tmp,label+'.log'),p.stderr||'');if(p.error||p.status!==0)throw Error(label+': '+(p.error||p.stderr));};
const relative=p=>path.relative(root,p).replaceAll('\\','/');
const time=n=>{const cs=Math.round(n*100);return `${Math.floor(cs/360000)}:${String(Math.floor(cs/6000)%60).padStart(2,'0')}:${String(Math.floor(cs/100)%60).padStart(2,'0')}.${String(cs%100).padStart(2,'0')}`;};
const wrap=s=>{const a=Array.from(s);if(a.length<=22)return s;let at=22;for(let i=21;i>=12;i--)if('，。；？'.includes(a[i])){at=i+1;break;}return a.slice(0,at).join('')+'\\N'+wrap(a.slice(at).join(''));};
const header=`[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
WrapStyle: 2
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Quote,Microsoft JhengHei,46,&H00F2F4F6,&H00FFFFFF,&H00100D08,&H90000000,0,0,0,0,100,100,1,0,1,2,1,2,65,65,45,1
Style: Speaker,Microsoft JhengHei,27,&H00AECDE3,&H00FFFFFF,&H00100D08,&H90000000,0,0,0,0,100,100,1,0,1,1,1,2,65,65,160,1
Style: Title,Microsoft JhengHei,94,&H00AECDE3,&H00FFFFFF,&H00100D08,&H90000000,0,0,0,0,100,100,10,0,1,2,1,5,60,60,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
const events=[];
for(const s of manifest.shots)for(const c of s.captions){
 const title=s.id==='title';
 events.push(`Dialogue: 1,${time(c.start)},${time(c.end)},${title?'Title':'Quote'},,0,0,0,,{\\fad(250,250)}${wrap(c.text)}`);
 if(c.speaker)events.push(`Dialogue: 1,${time(c.start)},${time(c.end)},Speaker,,0,0,0,,{\\fad(250,250)}${c.speaker}`);
}
const ass='art-source/opening-film/captions.ass';fs.writeFileSync(path.join(root,ass),header+events.join('\n')+'\n');
const mode=process.argv.includes('--reduced')?'reduced':'cinematic';
const files=[];
for(const [i,s]of manifest.shots.entries()){
 if(!fs.existsSync(path.join(root,s.image)))throw Error('Missing story illustration: '+s.image);
 const length=s.duration+(i<manifest.shots.length-1?.5:0),frames=length*24;
 let filter='scale=2560:1440:force_original_aspect_ratio=increase,crop=2560:1440';
 // Fixed cameras: fractional crop offsets in zoompan caused visible jitter.
 filter+=`,scale=1280:720,fps=24`;
 if(s.id==='leaves')filter='crop=iw*0.58:ih*0.58:iw*0.18:0,'+filter;
 if(s.id==='title')filter+=',eq=brightness=-0.15';
 filter+=',setsar=1,format=yuv420p';
 if(i===0)filter+=',fade=t=in:st=0:d=0.7';
 if(i===manifest.shots.length-1)filter+=`,fade=t=out:st=${length-.8}:d=0.8`;
 const file=path.join(tmp,`${mode}-${String(i).padStart(2,'0')}.mp4`);files.push(file);
 run(['-loop','1','-i',s.image,'-vf',filter,'-t',String(length),'-an','-c:v','libx264','-preset','fast','-crf','21','-threads','2',file],`${mode}-${i}`);
 console.log(`Rendered ${mode} ${i+1}/${manifest.shots.length}: ${s.id}`);
}
const args=['-filter_complex_threads','2'];for(const f of files)args.push('-threads','1','-i',relative(f));
args.push('-f','lavfi','-i',`anoisesrc=color=pink:amplitude=0.025:seed=19:duration=${manifest.delivery.durationSeconds}:sample_rate=48000`);
const filters=[];let prev='0:v';
for(let i=1;i<files.length;i++){const name='mix'+i;filters.push(`[${prev}][${i}:v]xfade=transition=fade:duration=0.5:offset=${manifest.shots[i].start}[${name}]`);prev=name;}
filters.push(`[${files.length}:a]highpass=f=350,lowpass=f=1400,afade=t=in:st=0:d=3,afade=t=out:st=117:d=3[a]`);
args.push('-filter_complex',filters.join(';'),'-map',`[${prev}]`,'-map','[a]','-t',String(manifest.delivery.durationSeconds),'-c:v','libx264','-preset','fast','-crf','22','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart',relative(path.join(out,mode+'.mp4')));
run(args,mode+'-assembly');
if(mode==='cinematic')run(['-i','assets/opening/cinematic.mp4','-vf',`drawbox=x=0:y=ih-185:w=iw:h=185:color=black@0.38:t=fill,ass=${ass}`,'-c:v','libx264','-preset','fast','-crf','22','-threads','2','-c:a','copy','-movflags','+faststart','assets/opening/仙途行旅-劇情開場.mp4'],'subtitled');
const data={duration:manifest.delivery.durationSeconds,src:'assets/opening/cinematic.mp4?v=steady-20261001b',reducedSrc:'assets/opening/reduced.mp4?v=steady-20261001b',shots:manifest.shots.map(s=>({id:s.id,start:s.start,duration:s.duration,act:s.act,image:s.image,captions:s.captions}))};
fs.writeFileSync(path.join(out,'timeline.json'),JSON.stringify(data,null,2)+'\n');
console.log(`PASS ${mode} assembled ${manifest.delivery.durationSeconds}s; timeline and exact original captions saved.`);
