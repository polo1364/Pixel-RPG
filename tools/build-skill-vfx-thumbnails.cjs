'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const ROOT=path.resolve(__dirname,'..');
(async()=>{const c=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/battles/skill-preview/catalog.json')));fs.mkdirSync(path.join(ROOT,'assets/battles/skill-preview/thumbnails'),{recursive:true});let count=0;for(const e of c.effects){await sharp(path.join(ROOT,e.atlas)).extract({left:512,top:1024,width:512,height:512}).resize(128,128).webp({quality:80,alphaQuality:100}).toFile(path.join(ROOT,e.thumbnail));count++;}console.log('Built '+count+' small gallery thumbnails.');})().catch(error=>{console.error(error);process.exitCode=1;});
