'use strict';
// Deterministic sprite separation: copy complete source silhouettes, including detached parts.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const candidate=process.argv.includes('--candidate');
const output=path.resolve(__dirname,candidate?'../tmp/no-crop-qa/candidate':'../assets/pixel-world/frames');
fs.mkdirSync(output,{recursive:true});
async function main(){const browser=await chromium.launch();try{
 const page=await browser.newPage();await page.goto('http://127.0.0.1:8322');
 const manifest={normalization:'Lossless ownership masks, complete alpha bounds, no redraw or source overwrite.',families:{}};
 for(const family of ['outdoor','interior']){
  const source='assets/pixel-world/'+(family==='outdoor'?'props.png':'interior-props.png');
  const packed=await page.evaluate(async({source,family})=>{
   const image=new Image();image.src=source;await image.decode();const width=image.naturalWidth,height=image.naturalHeight;
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
   const pixels=ctx.getImageData(0,0,width,height).data,labels=new Int16Array(width*height).fill(-1),queue=new Int32Array(labels.length),components=[];
   const neighbors=at=>{const x=at%width,y=Math.floor(at/width);return [x?at-1:-1,x+1<width?at+1:-1,y?at-width:-1,y+1<height?at+width:-1];};
   for(let start=0;start<labels.length;start++){
    if(labels[start]!==-1||pixels[start*4+3]<8)continue;
    const index=components.length;let head=0,tail=1,left=width,right=-1,top=height,bottom=-1;queue[0]=start;labels[start]=index;
    while(head<tail){const at=queue[head++],x=at%width,y=Math.floor(at/width);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
     for(const next of neighbors(at))if(next>=0&&labels[next]===-1&&pixels[next*4+3]>=8){labels[next]=index;queue[tail++]=next;}
    }
    const slot=Math.min(3,Math.floor((top+bottom+1)/2/(height/4)))*4+Math.min(3,Math.floor((left+right+1)/2/(width/4)));
    components.push({left,right,top,bottom,area:tail,slot});
   }
   const cores=Array.from({length:16},(_,slot)=>components.filter(c=>c.slot===slot&&c.area>=512));
   if(cores.some(c=>!c.length))throw Error(family+' missing primary silhouette');
   const distance=(p,c)=>Math.max(c.left-p.x,0,p.x-c.right)**2+Math.max(c.top-p.y,0,p.y-c.bottom)**2;
   const nearest=p=>cores.map((group,slot)=>({slot,d:Math.min(...group.map(c=>distance(p,c)))})).sort((a,b)=>a.d-b.d||a.slot-b.slot)[0].slot;
   for(const c of components)if(c.area<512)c.slot=nearest({x:(c.left+c.right)/2,y:(c.top+c.bottom)/2});
   for(let at=0;at<labels.length;at++)if(labels[at]>=0)labels[at]=components[labels[at]].slot;
   // Extend ownership into antialias pixels; never drop faint edges or shadows.
   let head=0,tail=0;for(let at=0;at<labels.length;at++)if(labels[at]>=0)queue[tail++]=at;
   while(head<tail){const at=queue[head++];for(const next of neighbors(at))if(next>=0&&labels[next]===-1&&pixels[next*4+3]>0){labels[next]=labels[at];queue[tail++]=next;}}
   const bounds=Array.from({length:16},()=>({left:width,right:-1,top:height,bottom:-1,pixelCount:0,
    body:{left:width,right:-1,top:height,bottom:-1}}));
   let sourcePixels=0;
   for(let at=0;at<labels.length;at++)if(pixels[at*4+3]>0){
    const x=at%width,y=Math.floor(at/width);if(labels[at]<0)labels[at]=nearest({x,y});
    const b=bounds[labels[at]];b.left=Math.min(b.left,x);b.right=Math.max(b.right,x);b.top=Math.min(b.top,y);b.bottom=Math.max(b.bottom,y);b.pixelCount++;sourcePixels++;
    if(pixels[at*4+3]>=128){const body=b.body;body.left=Math.min(body.left,x);body.right=Math.max(body.right,x);body.top=Math.min(body.top,y);body.bottom=Math.max(body.bottom,y);}
   }
   const padding=3,largest=Math.max(...bounds.map(b=>Math.max(b.right-b.left+1,b.bottom-b.top+1)));
   // Preserve the 384px interior slots even when a new set has smaller silhouettes.
   const cell=Math.max(family==='interior'?384:0,Math.ceil((largest+padding*2+8)/32)*32),atlas=document.createElement('canvas');atlas.width=atlas.height=cell*4;const target=atlas.getContext('2d');
   const frames=bounds.map((b,index)=>{
    const w=b.right-b.left+1+padding*2,h=b.bottom-b.top+1+padding*2;
    if(w>cell-8||h>cell-8)throw Error(family+'/'+index+' silhouette exceeds atlas slot: '+w+'x'+h);
    const x=index%4*cell+Math.floor((cell-w)/2),y=Math.floor(index/4)*cell+cell-4-h;
    const frame=target.createImageData(w,h);
    for(let sy=b.top;sy<=b.bottom;sy++)for(let sx=b.left;sx<=b.right;sx++){
     const at=sy*width+sx;if(labels[at]!==index||pixels[at*4+3]===0)continue;
     frame.data.set(pixels.subarray(at*4,at*4+4),((sy-b.top+padding)*w+sx-b.left+padding)*4);
    }
    target.putImageData(frame,x,y);
    const cw=width/4,ch=height/4,originalY=Math.floor(index/4)*ch;
    return {index,x,y,width:w,height:h,padding,sourceBounds:{x:b.left,y:b.top,width:w-padding*2,height:h-padding*2},pixelCount:b.pixelCount,
     bodyWidth:b.body.right-b.body.left+1,pivotX:(b.body.left+b.body.right+1)/2-b.left+padding,
     originalCell:cw,pivotY:(family==='interior'?b.body.bottom+1:ch*.94+originalY)-b.top+padding};
   });
   return {source,sourceSize:[width,height],cellSize:cell,sourcePixels,frames,png:atlas.toDataURL('image/png').split(',')[1]};
  },{source,family});
  const bytes=Buffer.from(packed.png,'base64');delete packed.png;fs.writeFileSync(path.join(output,family+'.png'),bytes);
  manifest.families[family]={...packed,file:'assets/pixel-world/frames/'+family+'.png',sourceHash:crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'..',source))).digest('hex')};
 }
 fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 const api={};for(const [family,data]of Object.entries(manifest.families))api[family]={file:data.file,frames:data.frames};
 const code='(function(root){\n    \'use strict\';\n    const frames='+JSON.stringify(api)+';\n    if(typeof module===\'object\'&&module.exports)module.exports=frames;\n    root.PixelPropFrames=frames;\n})(typeof window!==\'undefined\'?window:globalThis);\n';
 fs.writeFileSync(candidate?path.join(output,'pixel-prop-frames.js'):path.resolve(__dirname,'../js/pixel-prop-frames.js'),code);
 console.log(JSON.stringify(Object.entries(manifest.families).map(([family,a])=>({family,sourcePixels:a.sourcePixels,frames:a.frames.map(f=>({index:f.index,size:[f.width,f.height],source:f.sourceBounds,pivotY:f.pivotY}))}))));
}finally{await browser.close();}}
main().catch(error=>{console.error(error);process.exitCode=1;});
