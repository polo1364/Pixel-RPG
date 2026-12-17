'use strict';
const fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict');
const {split}=require('../art-source/art-remaster-v2/D1/pack.cjs');
const {cut}=require('../art-source/art-remaster-v2/A2/pack.cjs');
const groups=require('../art-source/art-remaster-v2/M1/ids.json');
global.window={};
require('../js/pixel-equipment-art.js');
const src='art-source/art-remaster-v2/',out='assets/battles/atb/2x/';
const heroes=['guardian','iron','berserker','chain','shadow','spirit','dao','cloud','sword'];

// Register source artwork to the approved animation bounds. The old pixels are
// only used for placement so existing pivots, masks and frame timing stay valid.
async function pack(name,parts,xs,ys,frames){
    const original=(frames?'assets/equipment/wardrobe/':'assets/battles/atb/')+name;
    const {data,info}=await sharp(original).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const layers=[];
    for(const [j,part] of parts.entries()){
        let box=frames?.[j];
        if(!box){
            const col=j%(xs.length-1),row=Math.floor(j/(xs.length-1));
            let l=xs[col+1],r=0,t=ys[row+1],b=0;
            for(let y=ys[row];y<ys[row+1];y++)for(let x=xs[col];x<xs[col+1];x++){
                if(data[4*(y*info.width+x)+3]<128)continue;
                l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
            }
            box=[l,t,r-l+1,b-t+1];
        }
        const [x,y,w,h]=box;
        assert(w>0&&h>0,name+' '+j);
        const art=Buffer.isBuffer(part)?sharp(part):part;
        const input=await art.resize(w*2,h*2,{fit:'fill'}).png().toBuffer();
        layers.push({input,left:x*2,top:y*2});
    }
    await sharp({create:{width:info.width*2,height:info.height*2,channels:4,background:'#00000000'}})
        .composite(layers).webp({quality:95,alphaQuality:100,effort:3}).toFile(out+name.replace('.png','.webp'));
}
(async()=>{
    fs.mkdirSync(out,{recursive:true});
    const read=(name,n)=>split('art-source/wardrobe/'+name+'.png',n,n,1.26);
    for(const [i,id] of heroes.entries()){
        const key=id+'-battle';
        const parts=i===8?[...await read('poses-0',3),...await read('poses-2',3)]:
            (await read('motion-'+Math.floor(i/2),4)).slice(i%2*8,i%2*8+8);
        await pack(key+'.webp',parts,null,null,window.PixelEquipmentArt.bodies[key]);
    }
    const grids=[
        ['strike',[0,418,828,1254],[0,387,811,1254]],
        ['wolf',[0,400,817,1254],[0,395,805,1254]],
        ['cast',[0,400,845,1312],[0,360,805,1199]]
    ];
    for(const [i,[id,xs,ys]] of grids.entries()){
        const parts=i===1?await cut(id,[0,400,820,1254],ys,src):
            await cut(id,[0,405,816,1254],i?[0,361,809,1254]:[0,393,809,1254]);
        await pack('poses-'+i+'.png',parts,xs,ys);
    }
    const edges=[0,256,512,768,1024];
    for(const [i,group] of groups.entries()){
        const parts=i<4?await split(src+'B2/hero'+(9+i)+'.png',4,4,1.45):
            group.length===1?await split(src+'M1/foes'+i+'.png',2,2):
                (await split(src+'M1/foes'+i+'.png',4,4,1.48)).slice(0,group.length*4);
        await pack('motion-'+i+'.png',parts,edges,edges);
        if(i%20===0)console.log(i);
    }
})().catch(error=>{console.error(error);process.exitCode=1});
