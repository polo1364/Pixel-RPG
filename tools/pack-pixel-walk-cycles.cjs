'use strict';
// Crop complete generated poses only. Never synthesize, mirror or composite limbs.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),source='assets/pixel-characters/source/whole-walk-v4';
async function pack(install=false){
 const manifest=JSON.parse(fs.readFileSync(path.join(root,source,'manifest.json'),'utf8'));
 const out=path.join(root,install?'assets/pixel-characters':'tmp/whole-walk-qa');fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true});const report=[];
 try{
  const page=await browser.newPage();await page.goto('http://127.0.0.1:8322');
  for(const[id,entry]of Object.entries(manifest)){
   const result=await page.evaluate(async({source,entry})=>{
    const load=async file=>{const img=new Image();img.src=source+'/'+file;await img.decode();return img;};
    const sheet=document.createElement('canvas');sheet.width=320;sheet.height=256;const ctx=sheet.getContext('2d');ctx.imageSmoothingEnabled=false;
    const idle=await load(entry.idle);if(idle.width!==256||idle.height!==256)throw Error('Invalid preserved idle atlas');
    for(let row=0;row<4;row++)ctx.drawImage(idle,0,row*64,64,64,0,row*64,64,64);
    const records=[];
    if(entry.approvedAtlas){const img=await load(entry.approvedAtlas);if(img.width!==256||img.height!==256)throw Error('Invalid approved walk atlas');for(let row=0;row<4;row++)ctx.drawImage(img,0,row*64,256,64,64,row*64,256,64);}
    else{
     if(entry.rows.length!==4)throw Error('Need four directions');
     for(const[row,file]of entry.rows.entries()){
      const img=await load(file),input=document.createElement('canvas');input.width=img.width;input.height=img.height;const ic=input.getContext('2d');ic.drawImage(img,0,0);const data=ic.getImageData(0,0,img.width,img.height).data;const cells=[];
      for(let col=0;col<4;col++){
       let l=img.width,r=0,t=img.height,b=0,sum=0,count=0;const x0=Math.round(col*img.width/4),x1=Math.round((col+1)*img.width/4);
       for(let y=0;y<img.height;y++)for(let x=x0;x<x1;x++)if(data[(y*img.width+x)*4+3]>=128){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
       if(r<=l||b<=t)throw Error('Empty pose '+file+'/'+col);
       for(let y=t;y<t+(b-t)*.3;y++)for(let x=l;x<=r;x++)if(data[(y*img.width+x)*4+3]>=128){sum+=x;count++;}
       cells.push({x:l,y:t,w:r-l+1,h:b-t+1,anchor:sum/count});
      }
      const scale=Math.min(52/Math.max(...cells.map(c=>c.h)),28/Math.max(...cells.flatMap(c=>[c.anchor-c.x,c.x+c.w-c.anchor])));
      cells.forEach((c,col)=>{const w=Math.round(c.w*scale),h=Math.round(c.h*scale),x=(col+1)*64+32+Math.round((c.x-c.anchor)*scale),y=row*64+56-h;if(x<(col+1)*64||x+w>(col+2)*64||y<row*64)throw Error('Clipped pose '+file+'/'+col);ctx.drawImage(img,c.x,c.y,c.w,c.h,x,y,w,h);});records.push({row,file,cells,scale});
     }
    }
    return {png:sheet.toDataURL('image/png').split(',')[1],records};
   },{source,entry});
   fs.writeFileSync(path.join(out,id+'-walk.png'),Buffer.from(result.png,'base64'));report.push({id,source:entry,frameSize:64,columns:5,rows:4,foot:[32,56],walkCycle:[1,2,3,4],records:result.records});
  }
  fs.writeFileSync(path.join(out,'walk-cycle-packing.json'),JSON.stringify(report,null,2));console.log(`Packed ${report.length} whole-body walk atlases (idle + 4 walk frames per direction) into ${out}`);return report;
 }finally{await browser.close();}
}
module.exports={pack};
if(require.main===module)pack(process.argv.includes('--install')).catch(e=>{console.error(e);process.exitCode=1;});
