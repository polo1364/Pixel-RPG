'use strict';
// Arrange complete image-generated poses; never mirror, warp or splice body parts.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');
const source='assets/pixel-characters/source/whole-walk-v4';
async function build(selected=[]){
 const config=JSON.parse(fs.readFileSync(path.join(root,source,'phase-sources.json'),'utf8'));
 const output=path.join(root,'tmp/remaining-walk-qa');fs.mkdirSync(output,{recursive:true});
 const browser=await chromium.launch({headless:true});
 try{const page=await browser.newPage();await page.goto('http://127.0.0.1:8322');
  for(const[id,entry]of Object.entries(config)){
   if(selected.length&&!selected.includes(id))continue;
   const result=await page.evaluate(async({entry,source})=>{
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;const cache=new Map(),report=[];
    async function load(file){if(!cache.has(file)){const image=new Image();image.src=source+'/'+file;await image.decode();const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ic=c.getContext('2d');ic.drawImage(image,0,0);cache.set(file,{image,data:ic.getImageData(0,0,c.width,c.height).data});}return cache.get(file);}
    for(let row=0;row<4;row++)for(let col=0;col<4;col++){
     const override=entry.overrides?.[row+'-'+col];
     const file=override?.file||entry.phases[col];const{image,data}=await load(file);
     const rect=override?.crop|| (override?[0,0,image.width,image.height]:[Math.round((row%2)*image.width/2),Math.round(Math.floor(row/2)*image.height/2),Math.round(image.width/2),Math.round(image.height/2)]);
     const[x0,y0,cw,ch]=rect;
     if(x0<0||y0<0||cw<=0||ch<=0||x0+cw>image.width||y0+ch>image.height)throw Error('Invalid source crop '+file+' '+row+'/'+col);
     let l=image.width,r=-1,t=image.height,b=-1,sum=0,count=0;
     for(let y=y0;y<Math.min(y0+ch,image.height);y++)for(let x=x0;x<Math.min(x0+cw,image.width);x++)if(data[(y*image.width+x)*4+3]>=128){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
     if(r<=l||b<=t)throw Error('Empty pose '+file+' '+row+'/'+col);
     for(let y=t;y<t+(b-t)*.3;y++)for(let x=l;x<=r;x++)if(data[(y*image.width+x)*4+3]>=128){sum+=x;count++;}
     const anchor=sum/count,scale=Math.min(52/(b-t+1),28/Math.max(anchor-l,r+1-anchor));
     const w=Math.round((r-l+1)*scale),h=Math.round((b-t+1)*scale),x=col*64+32+Math.round((l-anchor)*scale),y=row*64+56-h;
     if(x<col*64||x+w>(col+1)*64||y<row*64)throw Error('Clipped pose '+file);
     ctx.drawImage(image,l,t,r-l+1,b-t+1,x,y,w,h);report.push({row,col,file,crop:rect,bounds:[l,t,r-l+1,b-t+1],anchor,scale,target:[x,y,w,h]});
    }
    return {png:canvas.toDataURL('image/png').split(',')[1],report};
   },{entry,source});
   fs.writeFileSync(path.join(output,id+'-reviewed.png'),Buffer.from(result.png,'base64'));
   fs.writeFileSync(path.join(output,id+'-crop-report.json'),JSON.stringify(result.report,null,2));
   console.log('Built candidate '+id+' (16 complete poses)');
  }
 }finally{await browser.close();}
}
module.exports={build};
if(require.main===module)build(process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1;});
