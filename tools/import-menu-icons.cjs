'use strict';
// Deterministic import only: preserve generated originals, normalize runtime icon dimensions.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sharp=require(process.env.SHARP_MODULE||'sharp');
const root=path.resolve(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(root,'art-source/menu-icons/generation.json'),'utf8'));
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
(async()=>{
 for(const item of manifest.files){
  const original=path.join(root,item.original),runtime=path.join(root,item.runtime);
  if(fs.existsSync(original)||fs.existsSync(runtime))throw Error('Refusing to replace existing icon: '+item.name);
  fs.copyFileSync(item.source,original);
  await sharp(original).resize(256,256,{fit:'contain',kernel:'nearest',background:'#302c39'}).png({compressionLevel:9}).toFile(runtime);
  const metadata=await sharp(runtime).metadata();
  if(metadata.width!==256||metadata.height!==256)throw Error('Invalid icon dimensions: '+item.name);
  console.log(item.name+' 256x256 '+fs.statSync(runtime).size+' bytes sha256='+hash(runtime));
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
