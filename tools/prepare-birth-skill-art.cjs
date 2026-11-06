'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const sharp=require(process.env.SHARP_MODULE||'sharp');
const root=path.resolve(__dirname,'..'),source=path.join(root,'art-source/birth-skills-v1'),target=path.join(root,'assets/birth-skills');
const context={window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,'js/skill-system.js'),'utf8'),context);
const catalog=context.window.SharedSkillSystem.catalog,partial=process.argv.includes('--partial');
fs.mkdirSync(target,{recursive:true});
(async()=>{
 const manifest=[],tiles=[];
 for(const skill of catalog){
  const original=path.join(source,skill.id+'.png');
  if(!fs.existsSync(original)){if(partial)continue;throw Error('Missing original: '+skill.id);}
  const output=path.join(target,skill.id+'.webp');
  await sharp(original).resize(256,256,{fit:'cover'}).webp({quality:86}).toFile(output);
  const info=await sharp(output).metadata(),data=fs.readFileSync(output);
  if(info.width!==256||info.height!==256)throw Error('Wrong dimensions: '+skill.id);
  manifest.push({id:skill.id,name:skill.name,type:skill.type,source:path.relative(root,original).replaceAll('\\','/'),file:path.relative(root,output).replaceAll('\\','/'),width:256,height:256,bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex')});
  const index=manifest.length-1,x=(index%8)*144,y=Math.floor(index/8)*178;
  tiles.push({input:await sharp(output).resize(128,128).png().toBuffer(),left:x+8,top:y+8});
  const label=Buffer.from(`<svg width="144" height="36"><text x="72" y="19" text-anchor="middle" font-family="Microsoft JhengHei, sans-serif" font-size="14" fill="#173f43">${skill.name}</text><text x="72" y="34" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#59675e">${index+1} · ${skill.type}</text></svg>`);
  tiles.push({input:label,left:x,top:y+139});
 }
 if(new Set(manifest.map(x=>x.sha256)).size!==manifest.length)throw Error('Duplicate icon files');
 const out=path.join(root,'tmp/birth-skills-qa');fs.mkdirSync(out,{recursive:true});
 await sharp({create:{width:1152,height:Math.ceil(manifest.length/8)*178,channels:3,background:'#f5f2e9'}}).composite(tiles).png().toFile(path.join(out,'icon-contact-sheet.png'));
 if(!partial)fs.writeFileSync(path.join(source,'manifest.json'),JSON.stringify({version:1,style:'painted-jewel-icons',generator:'image_gen',icons:manifest},null,2)+'\n');
 console.log(JSON.stringify({icons:manifest.length,totalBytes:manifest.reduce((n,x)=>n+x.bytes,0),partial}));
})().catch(error=>{console.error(error);process.exitCode=1;});
