'use strict';
const fs=require('node:fs'),path=require('node:path');const {createCanvas,loadImage}=require('@napi-rs/canvas');
const ROOT=path.resolve(__dirname,'..'),catalog=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/battles/skill-preview/catalog.json')));
(async()=>{const effects=catalog.effects.filter(e=>e.category==='active'&&e.classId==='sword'),w=256,h=320,c=createCanvas(w*6,h*4),ctx=c.getContext('2d');
    ctx.fillStyle='#0b1d20';ctx.fillRect(0,0,c.width,c.height);
    for(let i=0;i<effects.length;i++){
        const e=effects[i],im=await loadImage(path.join(ROOT,e.atlas)),x=(i%6)*w,y=Math.floor(i/6)*h;
        ctx.strokeStyle='#315145';ctx.strokeRect(x+4,y+4,w-8,h-8);ctx.fillStyle='#e5cf9c';ctx.font='bold 18px Microsoft JhengHei';ctx.fillText(String(i+1).padStart(2,'0')+' '+e.name,x+12,y+28);
        for(let k=0;k<4;k++){const frame=[1,5,9,14][k],px=x+8+(k%2)*120,py=y+40+Math.floor(k/2)*126;ctx.drawImage(im,(frame%4)*512,Math.floor(frame/4)*512,512,512,px,py,120,120);}
        ctx.fillStyle='#b0c6b7';ctx.font='12px Microsoft JhengHei';ctx.fillText('蓄勢 → 成形 → 爆發 → 消散',x+14,y+h-13);
    }
    fs.writeFileSync(path.join(ROOT,'assets/battles/skill-preview/active-overview.png'),c.toBuffer('image/png'));console.log('Built 24-skill / 96-frame overview.');
})().catch(error=>{console.error(error);process.exitCode=1;});
