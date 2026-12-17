'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {split}=require('../art-source/art-remaster-v2/D1/pack.cjs');
const manifest=require('../assets/pixel-mounts/manifest.json');
const source='art-source/art-remaster-v2/',out='assets/actors-2x/';

async function save(name,width,height,layers){
    await sharp({create:{width,height,channels:4,background:'#00000000'}})
        .composite(layers).png().toFile(out+name);
}

(async()=>{
    fs.mkdirSync(out,{recursive:true});
    // Same B3 orientation limits as the village sheets, at twice the density.
    for(let i=0;i<2;i++){
        const cells=await split(source+'B3/cast'+i+'.png',8,6,1.5);
        const layers=[];
        for(const [j,cell] of cells.entries()){
            const {data,info}=await cell.resize(120,96,{fit:'inside'}).png().toBuffer({resolveWithObject:true});
            layers.push({input:data,left:j%8*128+64-Math.floor(info.width/2),top:Math.floor(j/8)*128+112-info.height});
        }
        await save('animal-0'+(i+1)+'.png',1024,768,layers);
    }
    // B5 source indices follow sorted filenames. Double the approved frame rectangles
    // exactly, including odd widths, so the existing saddle and grip anchors still fit.
    const records=[...Object.values(manifest.mounts),...Object.values(manifest.riders)].sort((a,b)=>a.sheet.localeCompare(b.sheet,'en'));
    for(const [i,{sheet,columns,rows,frames}] of records.entries()){
        const cells=await split(source+'B5/ride'+i+'.png',columns,rows,1.6,frames.length,sheet.endsWith('/sword.png')?.001:undefined);
        const layers=[];
        for(const [j,{x,y,width,height}] of frames.entries()){
            // These three flying rows include a second horizontal sword below the boots.
            // The mount renderer supplies the animated blade for each direction.
            if(j>=4&&/\/(guardian|dao|sword)-rider\.png$/.test(sheet)){
                const {width:w,height:h}=await cells[j].metadata();
                cells[j].extract({left:0,top:0,width:w,height:Math.floor(h*.795)});
            }
            const input=await cells[j].resize(width*2,height*2,{fit:'fill'}).png().toBuffer();
            layers.push({input,left:x*2,top:y*2});
        }
        await save(path.basename(sheet),columns*256,rows*192,layers);
    }
})().catch(error=>{console.error(error);process.exitCode=1});
