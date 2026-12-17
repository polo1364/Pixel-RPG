'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp');
const {cut}=require('../art-source/art-remaster-v2/A2/pack.cjs');
const {split}=require('../art-source/art-remaster-v2/D1/pack.cjs');
const source='art-source/art-remaster-v2/',out='assets/actors-2x/';
const roster=require('../assets/pixel-characters/source/whole-walk-v4/manifest.json');

// Leave one pixel above and below for the runtime outline (96 pixels at 2x).
async function pack(name,poses,cols){
    const layers=[];
    for(const [i,pose] of poses.entries()){
        const original=Buffer.isBuffer(pose)?pose:await pose.png().toBuffer();
        const {data,info}=await sharp(original).resize({height:94}).png().toBuffer({resolveWithObject:true});
        assert(info.width<=126,name+' too wide at '+i+' '+info.width);
        layers.push({input:data,left:i%cols*128+64-Math.floor(info.width/2),top:Math.floor(i/cols)*128+112-94});
    }
    await sharp({create:{width:cols*128,height:poses.length/cols*128,channels:4,background:'#00000000'}})
        .composite(layers).png().toFile(out+name);
}

(async()=>{
    fs.mkdirSync(out,{recursive:true});
    for(const id of Object.keys(roster)){
        const name=id+'-walk.png';
        const poses=id==='sword'?await cut('walk',[0,280,561,841,1122,1402],[0,280,554,820,1122]):
            await split(source+'B1/'+name,5,4,1.5);
        await pack(name,poses,5);
    }
    // The first two B3 sheets contain animals. Preserve the dedicated A2 elder row.
    for(let i=2;i<40;i++){
        const poses=await split(source+'B3/cast'+i+'.png',8,6,1.5);
        if(i===22)poses.splice(32,8,...await cut('elder',[0,440,885,1330,1774],[0,440,887]));
        await pack('map-'+String(i-1).padStart(3,'0')+'.png',poses,8);
    }
})().catch(error=>{console.error(error);process.exitCode=1});
