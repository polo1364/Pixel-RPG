'use strict';
// Crop complete alpha silhouettes; source grid dimensions are never guessed.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {species,propNames}=require('../js/pixel-world-life.js');
const target=path.resolve(__dirname,'../assets/pixel-world/life');fs.mkdirSync(target,{recursive:true});
(async()=>{const browser=await chromium.launch();try{
    const page=await browser.newPage();await page.goto('http://127.0.0.1:8322');
    const manifest={tool:'image_gen built-in',normalization:'Complete alpha silhouettes, transparent padding, uniform aspect ratio; no painting or image synthesis.',assets:[]};
    for(const family of ['actors','props']){
        const packed=await page.evaluate(async family=>{
            const image=new Image();image.src=`art-source/world-life/${family}-source.png`;await image.decode();
            const source=document.createElement('canvas');source.width=image.naturalWidth;source.height=image.naturalHeight;
            const ctx=source.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
            const pixels=ctx.getImageData(0,0,source.width,source.height).data;
            if(pixels[3]!==0)throw Error(family+' source lacks transparent background');
            // Occupied rows can overlap in Y (antlers beside another sprite's paws).
            // Identify complete connected silhouettes instead of slicing through a guessed grid.
            const visited=new Uint8Array(source.width*source.height),queue=new Int32Array(visited.length),components=[];
            for(let start=0;start<visited.length;start++){
                if(visited[start]||pixels[start*4+3]<8)continue;
                let head=0,tail=1,left=source.width,top=source.height,right=0,bottom=0;
                queue[0]=start;visited[start]=1;
                while(head<tail){
                    const at=queue[head++],x=at%source.width,y=Math.floor(at/source.width);
                    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
                    for(const next of [x>0?at-1:-1,x+1<source.width?at+1:-1,y>0?at-source.width:-1,y+1<source.height?at+source.width:-1]){
                        if(next<0||visited[next]||pixels[next*4+3]<8)continue;visited[next]=1;queue[tail++]=next;
                    }
                }
                components.push({left,right,top,bottom,area:tail});
            }
            const cores=components.slice().sort((a,b)=>b.area-a.area).slice(0,16);
            if(cores.length!==16||cores[15].area<500)throw Error(family+' cannot identify sixteen independent complete silhouettes');
            const ordered=cores.slice().sort((a,b)=>(a.top+a.bottom)-(b.top+b.bottom)),cells=[];
            for(let row=0;row<4;row++)cells.push(...ordered.slice(row*4,row*4+4).sort((a,b)=>(a.left+a.right)-(b.left+b.right)).map(b=>({...b})));
            for(const component of components){
                if(cores.includes(component))continue;
                const cx=(component.left+component.right)/2,cy=(component.top+component.bottom)/2;
                const closest=cells.reduce((a,b)=>{
                    const distance=q=>Math.max(q.left-cx,0,cx-q.right)**2+Math.max(q.top-cy,0,cy-q.bottom)**2;
                    return distance(a)<=distance(b)?a:b;
                });
                closest.left=Math.min(closest.left,component.left);closest.right=Math.max(closest.right,component.right);
                closest.top=Math.min(closest.top,component.top);closest.bottom=Math.max(closest.bottom,component.bottom);
            }
            for(const b of cells){b.x=Math.max(0,b.left-2);b.y=Math.max(0,b.top-2);b.width=Math.min(source.width,b.right+3)-b.x;b.height=Math.min(source.height,b.bottom+3)-b.y;}
            const rows=Array.from({length:4},(_,row)=>[Math.min(...cells.slice(row*4,row*4+4).map(b=>b.y)),Math.max(...cells.slice(row*4,row*4+4).map(b=>b.y+b.height))]);
            const atlas=document.createElement('canvas');atlas.width=atlas.height=1024;
            const atlasCtx=atlas.getContext('2d');atlasCtx.imageSmoothingQuality='high';
            const individual=cells.map((b,i)=>{
                const ratio=Math.min(184/b.width,184/b.height),w=Math.round(b.width*ratio),h=Math.round(b.height*ratio);
                const canvas=document.createElement('canvas');canvas.width=w+8;canvas.height=h+8;
                const c=canvas.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(image,b.x,b.y,b.width,b.height,4,4,w,h);
                const cellScale=Math.min(232/b.width,232/b.height),cw=Math.round(b.width*cellScale),ch=Math.round(b.height*cellScale);
                atlasCtx.drawImage(image,b.x,b.y,b.width,b.height,i%4*256+(256-cw)/2,Math.floor(i/4)*256+244-ch,cw,ch);
                return {bounds:b,size:[canvas.width,canvas.height],png:canvas.toDataURL('image/png').split(',')[1]};
            });
            return {sourceSize:[source.width,source.height],rows,individual,atlas:atlas.toDataURL('image/png').split(',')[1]};
        },family);
        for(const [i,item]of packed.individual.entries()){
            const id=family==='actors'?species[i].id:'prop-'+i;
            if(family==='actors')fs.writeFileSync(path.join(target,id+'.png'),Buffer.from(item.png,'base64'));
            manifest.assets.push({id,family,name:family==='actors'?species[i].name:propNames[i],sourceBounds:item.bounds,size:item.size,source:`art-source/world-life/${family}-source.png`,figureHeight:family==='actors'?species[i].figureHeight:null});
        }
        if(family==='props')fs.writeFileSync(path.join(target,'props.png'),Buffer.from(packed.atlas,'base64'));
        manifest[family]={sourceSize:packed.sourceSize,rowBands:packed.rows};
    }
    fs.writeFileSync(path.join(target,'manifest.json'),JSON.stringify(manifest,null,2));
    console.log('PASS packed 16 complete actors and 16 props without grid clipping');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
