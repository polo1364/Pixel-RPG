'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const ROOT=path.resolve(__dirname,'..');
async function main(){
    const record=JSON.parse(fs.readFileSync(path.join(ROOT,'art-source/skill-vfx/generation-record.json')));
    const out=path.join(ROOT,'assets/battles/skill-preview/sources');fs.mkdirSync(out,{recursive:true});
    const reports=[];
    for(const entry of record.entries){
        const target=path.join(ROOT,'art-source/skill-vfx/'+entry.name+'-source.png');
        if(!fs.existsSync(target))fs.copyFileSync(entry.path,target);
        const meta=await sharp(target).metadata();if(!meta.hasAlpha)throw new Error('Generated source lacks alpha: '+entry.name);
        const cells=[];for(let i=0;i<16;i++){
            const x=Math.round((i%4)*meta.width/4),y=Math.round(Math.floor(i/4)*meta.height/4);
            const width=Math.round((i%4+1)*meta.width/4)-x,height=Math.round((Math.floor(i/4)+1)*meta.height/4)-y;
            const buffer=await sharp(target).extract({left:x,top:y,width,height}).resize(448,448,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).extend({top:32,bottom:32,left:32,right:32,background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer();
            cells.push({input:buffer,left:(i%4)*512,top:Math.floor(i/4)*512});
        }
        await sharp({create:{width:2048,height:2048,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(cells).webp({quality:92,alphaQuality:100}).toFile(path.join(out,entry.name+'.webp'));
        reports.push({family:entry.name,original:[meta.width,meta.height],normalized:[2048,2048],frames:16,alpha:true});
        entry.workspaceSource='art-source/skill-vfx/'+entry.name+'-source.png';entry.normalized='assets/battles/skill-preview/sources/'+entry.name+'.webp';
    }
    record.sources=reports;fs.writeFileSync(path.join(ROOT,'art-source/skill-vfx/generation-record.json'),JSON.stringify(record,null,2)+'\n');console.log('Imported '+reports.length+' original transparent source sheets.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
