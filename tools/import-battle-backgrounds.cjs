'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),sharp=require('sharp');
const root=path.resolve(__dirname,'..');
async function main(){
 const data=JSON.parse(fs.readFileSync(path.join(root,process.argv[2]||'art-source/battle-backgrounds/generation-record.json'),'utf8')),input=Array.isArray(data)?data:data.records;
 const catalog=[],records=[];
 fs.mkdirSync(path.join(root,'assets/battles/backgrounds/thumbs'),{recursive:true});
 fs.mkdirSync(path.join(root,'art-source/battle-backgrounds'),{recursive:true});
 for(const item of input){
  const source=item.source||'art-source/battle-backgrounds/'+item.id+'.png';
  if(item.path)fs.copyFileSync(item.path,path.join(root,source));
  const asset='assets/battles/backgrounds/'+item.id+'.webp',thumbnail='assets/battles/backgrounds/thumbs/'+item.id+'.webp';
  const bitmap=sharp(path.join(root,source));
  const meta=await bitmap.metadata();
  await bitmap.webp({lossless:true}).toFile(path.join(root,asset));
  await sharp(path.join(root,source)).resize({width:480}).webp({quality:86}).toFile(path.join(root,thumbnail));
  const group=item.id.startsWith('dungeon_')?'一般副本':item.id.startsWith('time_')?'時辰秘境':item.id.startsWith('element_')?'五行秘境':item.id==='tower'?'無盡塔':'野外區域';
  const row={id:item.id,name:item.name,group,asset,thumbnail,width:meta.width,height:meta.height};catalog.push(row);
  records.push({...row,source,generatedPath:item.path||item.generatedPath||null,prompt:item.prompt,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,asset))).digest('hex')});
 }
 fs.writeFileSync(path.join(root,'assets/battles/backgrounds/catalog.json'),JSON.stringify(catalog,null,2)+'\n');
 fs.writeFileSync(path.join(root,'art-source/battle-backgrounds/generation-record.json'),JSON.stringify({generatedWith:'image_gen.imagegen',date:'2026-10-04',records},null,2)+'\n');
 console.log('Imported '+catalog.length+' unique battle backgrounds');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
