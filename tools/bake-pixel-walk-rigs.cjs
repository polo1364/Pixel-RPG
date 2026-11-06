'use strict';
// Animate the generated, separate body/left-leg/right-leg textures into the existing 64px atlas contract.
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');
const {catalog}=require('../js/pixel-character-art.js');
async function bake(selected=[],install=false){
    const arts=Object.values(catalog).filter(a=>!selected.length||selected.includes(a.id));
    const browser=await chromium.launch({headless:true});
    try{
        const page=await browser.newPage();await page.goto('http://127.0.0.1:8322');
        const records=[];
        for(const art of arts){
            const result=await page.evaluate(async id=>{
                const image=new Image();image.src=`assets/pixel-characters/source/rig-v3/${id}.png`;await image.decode();
                const source=document.createElement('canvas');source.width=image.width;source.height=image.height;
                const input=source.getContext('2d');input.drawImage(image,0,0);
                const pixels=input.getImageData(0,0,image.width,image.height).data;
                // Follow connected opaque shapes: a weapon may cross an ideal grid boundary.
                // Assign the whole shape by its centre, avoiding clipped weapons and neighbouring-row fragments.
                const visited=new Uint8Array(image.width*image.height),groups=Array.from({length:12},()=>[]);
                for(let seed=0;seed<visited.length;seed++){
                    if(visited[seed]||pixels[seed*4+3]<128)continue;
                    const queue=[seed];visited[seed]=1;let sx=0,sy=0;
                    for(let n=0;n<queue.length;n++){
                        const p=queue[n],x=p%image.width,y=Math.floor(p/image.width);sx+=x;sy+=y;
                        for(const q of [x>0?p-1:-1,x+1<image.width?p+1:-1,y>0?p-image.width:-1,y+1<image.height?p+image.width:-1]){
                            if(q>=0&&!visited[q]&&pixels[q*4+3]>=128){visited[q]=1;queue.push(q);}
                        }
                    }
                    if(queue.length<24)continue;
                    const row=Math.min(3,Math.floor(sy/queue.length/image.height*4)),col=Math.min(2,Math.floor(sx/queue.length/image.width*3));
                    groups[row*3+col].push(...queue);
                }
                const parts=groups.map((points,index)=>{
                    if(!points.length)throw new Error(`Empty rig part ${id}/${index}`);
                    let x=image.width,y=image.height,right=0,bottom=0;
                    for(const p of points){const px=p%image.width,py=Math.floor(p/image.width);x=Math.min(x,px);y=Math.min(y,py);right=Math.max(right,px);bottom=Math.max(bottom,py);}
                    const w=right-x+1,h=bottom-y+1,texture=document.createElement('canvas');texture.width=w;texture.height=h;
                    const tc=texture.getContext('2d'),data=tc.createImageData(w,h);
                    for(const p of points){const target=((Math.floor(p/image.width)-y)*w+(p%image.width-x))*4;data.data.set(pixels.subarray(p*4,p*4+4),target);}
                    tc.putImageData(data,0,0);
                    return {x,y,w,h,row:Math.floor(index/3),col:index%3,texture};
                });
                const sheet=document.createElement('canvas');sheet.width=256;sheet.height=256;
                const ctx=sheet.getContext('2d');ctx.imageSmoothingEnabled=false;
                const poses=[];
                for(let row=0;row<4;row++)for(let col=0;col<4;col++){
                    const stride=col===1?1:col===3?-1:0;
                    const side=row===1||row===2;
                    const body=parts[row*3],left=parts[row*3+1],right=parts[row*3+2];
                    const bodyHeight=38,bodyWidth=Math.min(52,Math.round(body.w/body.h*bodyHeight));
                    const legHeight=18,bodyY=col===2?4:5;
                    const legs=[{name:'left',part:left,phase:stride},{name:'right',part:right,phase:-stride}];
                    // Draw the far leg first. Limb identity never swaps when the stride reverses.
                    if(row===0||row===1)legs.reverse();
                    ctx.save();ctx.translate(col*64,row*64);
                    const feet={};
                    for(const leg of legs){
                        const sign=leg.name==='left'?1:-1;
                        const hipX=side?32:32+sign*(row===0?5:-5);
                        const dx=side?leg.phase*(row===1?-5:5):0;
                        const hipY=side?37:(stride?34:37)+leg.phase*(row===0?3:-3);
                        const angle=-Math.atan2(dx,legHeight);
                        const width=Math.min(9,Math.round(leg.part.w/leg.part.h*legHeight));
                        ctx.save();ctx.translate(hipX,hipY);ctx.rotate(angle);
                        // The far profile part is drawn facing outwards in the source rig.
                        if(side&&leg.name==='right')ctx.scale(-1,1);
                        ctx.drawImage(leg.part.texture,-Math.floor(width/2),0,width,legHeight);
                        ctx.restore();
                        feet[leg.name]={x:hipX+Math.sin(-angle)*legHeight,y:hipY+Math.cos(angle)*legHeight};
                    }
                    ctx.drawImage(body.texture,Math.round(32-bodyWidth/2),bodyY,bodyWidth,bodyHeight);
                    ctx.restore();poses.push({row,col,stride,feet});
                }
                return {sheet:sheet.toDataURL(),parts:parts.map(({texture,...part})=>part),poses};
            },art.id);
            const out=path.join(root,install?'assets/pixel-characters':'tmp/alternating-walk');fs.mkdirSync(out,{recursive:true});
            fs.writeFileSync(path.join(out,`${art.id}-walk.png`),Buffer.from(result.sheet.split(',')[1],'base64'));
            records.push({id:art.id,parts:result.parts,poses:result.poses});
        }
        fs.writeFileSync(path.join(root,install?'assets/pixel-characters/rig-packing.json':'tmp/alternating-walk/rig-poses.json'),JSON.stringify(records,null,2));
        console.log(`Baked ${records.length} alternating-leg atlases to ${install?'game assets':'review staging'}`);
        return records;
    }finally{await browser.close();}
}
module.exports={bake};
if(require.main===module)bake(process.argv.slice(2).filter(v=>v!=='--install'),process.argv.includes('--install')).catch(e=>{console.error(e);process.exitCode=1;});
