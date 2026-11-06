'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');
const staged=process.argv.includes('--staged');
const folder=staged?'tmp/alternating-walk':'assets/pixel-characters';
const records=JSON.parse(fs.readFileSync(path.join(root,folder,staged?'rig-poses.json':'rig-packing.json'),'utf8'));
let checks=0;
function check(value,message){assert.ok(value,message);checks++;}
(async()=>{
    const browser=await chromium.launch({headless:true});
    try{
        const page=await browser.newPage();await page.goto('http://127.0.0.1:8322');
        for(const record of records){
            for(let row=0;row<4;row++){
                const a=record.poses.find(p=>p.row===row&&p.col===1),b=record.poses.find(p=>p.row===row&&p.col===3);
                const axis=row===1||row===2?'x':'y';
                const forward=row===1||row===3?-1:1;
                check((a.feet.left[axis]-a.feet.right[axis])*forward>4,`${record.id}/${row}: anatomical LEFT leads contact A`);
                check((b.feet.left[axis]-b.feet.right[axis])*forward< -4,`${record.id}/${row}: anatomical RIGHT leads contact B`);
                check(Math.abs(a.feet.left[axis]-b.feet.right[axis])<.001&&Math.abs(a.feet.right[axis]-b.feet.left[axis])<.001,`${record.id}/${row}: actual limbs exchange destinations`);
            }
            const raster=await page.evaluate(async url=>{
                const img=new Image();img.src=url;await img.decode();
                const c=document.createElement('canvas');c.width=256;c.height=256;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
                const feet=[];
                // Test the rendered boots, not just rig metadata: front and back silhouettes must reverse.
                for(const row of [0,3])for(const col of [1,3]){
                    const p=ctx.getImageData(col*64,row*64,64,64).data;const lower=[-1,-1];
                    for(let y=46;y<63;y++)for(let x=20;x<44;x++)if(p[(y*64+x)*4+3]>=128)lower[x<32?0:1]=Math.max(lower[x<32?0:1],y);
                    feet.push({row,col,lower});
                }
                return feet;
            },`${folder}/${record.id}-walk.png`);
            for(const row of [0,3]){
                const a=raster.find(f=>f.row===row&&f.col===1).lower,b=raster.find(f=>f.row===row&&f.col===3).lower;
                check(a.every(n=>n>=46)&&b.every(n=>n>=46),`${record.id}/${row}: both rendered boots visible`);
                check((a[0]-a[1])*(b[0]-b[1])<0,`${record.id}/${row}: rendered front boot switches screen side`);
                check(Math.min(Math.abs(a[0]-a[1]),Math.abs(b[0]-b[1]))>=4,`${record.id}/${row}: alternation visibly separated by at least 4 pixels`);
            }
        }
        const out=path.join(root,'tmp/alternating-walk');fs.mkdirSync(out,{recursive:true});
        fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,characters:records.length,staged,note:'Rig limb identity and rendered front/back boot alternation. Does not certify overall art quality.'},null,2));
        console.log(`PASS alternating walk: ${checks} checks, ${records.length} characters`);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
