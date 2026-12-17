'use strict';
const fs=require('fs'),sharp=require('sharp'),assert=require('assert/strict'),path=require('path');
global.window={};require('../js/pixel-equipment-art.js');
const groups=require('../art-source/art-remaster-v2/M1/ids.json'),mounts=require('../assets/pixel-mounts/manifest.json'),list=require('../art-source/art-remaster-v2/M3/outputs.json');
const grids=[[[0,418,828,1254],[0,387,811,1254]],[[0,400,817,1254],[0,395,805,1254]],[[0,400,845,1312],[0,360,805,1199]]];
function grid(n,m,size){return Array.from({length:m*n},(_,i)=>[i%n*size,Math.floor(i/n)*size,size,size])}
// Match the variable pose boundaries used by the battle renderer. The 1x
// fallback uses the same pivots and half the pixel dimensions of each rect.
function boxes(r){
    const name=path.parse(r.file).name;
    if(name.endsWith('-battle'))return window.PixelEquipmentArt.bodies[name].map(b=>b.map(x=>x*2));
    if(name.startsWith('poses-')){
        const [xs,ys]=grids[+name.slice(6)];
        return grid(3,3,1).map(([x,y])=>[xs[x],ys[y],xs[x+1]-xs[x],ys[y+1]-ys[y]].map(a=>a*2));
    }
    if(name.startsWith('motion-')){
        const i=+name.slice(7);
        return grid(4,i<4?4:groups[i].length,512);
    }
    if(r.base.includes('pixel-mounts')){
        const entry=[...Object.values(mounts.mounts),...Object.values(mounts.riders)].find(x=>x.sheet===r.base);
        return entry.frames.map(f=>[f.x*2,f.y*2,f.width*2,f.height*2]);
    }
    return grid(r.width/128,r.height/128,128);
}
const catalog=require('../assets/battles/skill-preview/catalog.json');
const {effects,canvas}=require('../assets/battles/vfx/manifest.json');
const out='tmp/frame-audit';
fs.mkdirSync(out,{recursive:true});
const sheets=[];
for(const r of list.filter(r=>r.base)){
    const rects=boxes(r);
    sheets.push({kind:'2x',file:r.file,rects});
    sheets.push({kind:'1x',file:r.base,rects:rects.map(rect=>rect.map(x=>x/2))});
}
for(const e of catalog.effects)sheets.push({kind:'skill',file:e.atlas,rects:grid(4,4,512)});
for(const family of catalog.families)sheets.push({kind:'source',file:'assets/battles/skill-preview/sources/'+family+'.webp',rects:grid(4,4,512)});
for(const [key,e] of Object.entries(effects)){
    for(let i=1;i<=e.frames;i++)sheets.push({kind:'vfx',key,file:e.path.replace('{frame}',String(i).padStart(3,'0')),rects:[[0,0,...(e.outputSize??canvas)]]});
}
function measure(data,width,[x,y,w,h]){
    let l=w,t=h,r=-1,b=-1,n=0,sx=0,sy=0,alpha=0,edge=0,hash=0;
    for(let j=0;j<h;j++)for(let i=0,p=((j+y)*width+x)*4;i<w;i++,p+=4){
        const a=data[p+3];
        if(!a)continue;
        hash=Math.imul(hash^((data[p]<<24)|(data[p+1]<<16)|(data[p+2]<<8)|a),16777619)+i+j*w|0;
        alpha+=a;sx+=a*i;sy+=a*j;
        if(a<=8)continue;
        n++;l=Math.min(l,i);t=Math.min(t,j);r=Math.max(r,i);b=Math.max(b,j);
        if(!i||!j||i===w-1||j===h-1)edge++;
    }
    return {n,alpha,edge,hash,box:n?[l,t,r-l+1,b-t+1]:null,cx:Math.round(sx/alpha),cy:Math.round(sy/alpha)};
}
async function scan(){
    let index=0;
    async function worker(){
        while(index<sheets.length){
            const s=sheets[index++];
            const {data,info:{width,height}}=await sharp(s.file,{failOn:'warning'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
            s.frames=s.rects.map(rect=>{
                const [x,y,w,h]=rect;
                assert(x>=0&&y>=0&&x+w<=width&&y+h<=height,s.file+' '+rect);
                return measure(data,width,rect);
            });
        }
    }
    await Promise.all(Array.from({length:3},worker));
    fs.writeFileSync(out+'/frames.json',JSON.stringify(sheets));
    for(const [kind,items] of Object.entries(Object.groupBy(sheets,s=>s.kind))){
        const frames=items.flatMap(s=>s.frames);
        const empty=frames.filter(f=>!f.alpha).length;
        console.log(kind,items.length,frames.length,{empty,edge:frames.filter(f=>f.edge).length});
        assert.equal(empty,0,kind+' fully transparent frame');
        if(kind==='skill'||kind==='vfx')assert(!frames.some(f=>f.edge),kind+' visible border');
    }
    for(const s of sheets){
        if(s.kind==='vfx')continue; // independent PNGs, including reversible loops
        for(const [i,f] of s.frames.entries()){
            const label=s.file+' #'+i;
            if(i)assert.notEqual(f.hash,s.frames[i-1].hash,label+' repeated frame');
            if(s.kind!=='2x'&&s.kind!=='1x')continue;
            assert(f.n>100,label+' missing silhouette');
            const scale=s.kind==='2x'?2:1;
            if(s.file.includes('/motion-'))assert.equal(f.box[1]+f.box[3],228*scale,label+' foot drift');
            if(s.file.includes('-walk.'))assert.equal(f.box[1]+f.box[3],56*scale,label+' foot drift');
        }
    }
}
scan().catch(e=>{console.error(e);process.exitCode=1});
