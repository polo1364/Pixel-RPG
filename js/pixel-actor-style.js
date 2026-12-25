// One rendering style for everyone on the map: player sheets and NPC artwork come from very different
// sources, so each is reduced to the same pixel grid with antialiased edges, shared colour handling and one outline.
(function(root){
    'use strict';
    const MARGIN=2,OUTLINE=[27,21,32],cache=new WeakMap();
    const canvasOf=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c;};
    // Halving first keeps thin detail when very large artwork shrinks to a 48px figure.
    function reduce(image,sx,sy,sw,sh,w,h){
        let source=image,x=sx,y=sy,cw=sw,ch=sh;
        while(cw>w*2&&ch>h*2){
            const next=canvasOf(Math.ceil(cw/2),Math.ceil(ch/2)),ctx=next.getContext('2d');
            ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
            ctx.drawImage(source,x,y,cw,ch,0,0,next.width,next.height);
            source=next;x=0;y=0;cw=next.width;ch=next.height;
        }
        const out=canvasOf(w+MARGIN*2,h+MARGIN*2),ctx=out.getContext('2d',{willReadFrequently:true});
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        ctx.drawImage(source,x,y,cw,ch,MARGIN,MARGIN,w,h);
        return out;
    }
    // Resampling softens pixel art; an unsharp pass restores faces and trim.
    function sharpen(d,w,h,amount){
        const src=d.slice();
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
            const i=(y*w+x)*4;
            // Transparent neighbours contain black, not a real contrast edge.
            // Sharpen the interior only so the outline keeps its original coverage.
            if(src[i+3]<240||src[i-1]<240||src[i+7]<240||src[i-w*4+3]<240||src[i+w*4+3]<240)continue;
            for(let c=0;c<3;c++){
                const around=src[i-4+c]+src[i+4+c]+src[i-w*4+c]+src[i+w*4+c];
                d[i+c]=Math.max(0,Math.min(255,src[i+c]+(src[i+c]*4-around)*amount/4));
            }
        }
    }
    function finish(canvas,amount){
        const ctx=canvas.getContext('2d'),{width:w,height:h}=canvas,image=ctx.getImageData(0,0,w,h),d=image.data;
        sharpen(d,w,h,amount);
        for(let i=0;i<d.length;i+=4){
            if(d[i+3]<8){d[i+3]=0;continue;}
            // Keep edge coverage, with a little more colour separation, and shared tonal steps.
            const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;
            for(let c=0;c<3;c++){
                const v=(l+(d[i+c]-l)*1.14-128)*1.07+128;
                d[i+c]=Math.max(0,Math.min(255,Math.round(v/8)*8));
            }
        }
        // Composite a one-pixel outline behind the resampled edge, once per cached pose.
        const alpha=d.slice(),row=w*4;
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
            const i=(y*w+x)*4,a=alpha[i+3];
            if(a===255)continue;
            const j=i+3;
            const adjacent=Math.max(alpha[j-4],alpha[j+4],alpha[j-row],alpha[j+row]);
            const diagonal=Math.max(alpha[j-row-4],alpha[j-row+4],alpha[j+row-4],alpha[j+row+4]);
            const coverage=Math.max(adjacent,diagonal*.38);
            if(!coverage)continue;
            const behind=coverage*(1-a/255);
            for(let c=0;c<3;c++)d[i+c]=(d[i+c]*a+OUTLINE[c]*behind)/(a+behind);
            d[j]=a+behind;
        }
        ctx.putImageData(image,0,0);
    }
    // Returns a canvas whose (MARGIN,MARGIN) is the source rectangle's origin at the given ratio; null if pixels are unreadable.
    function render(image,sx,sy,sw,sh,ratio){
        let frames=cache.get(image);
        if(!frames){frames=new Map();cache.set(image,frames);}
        const key=`${sx},${sy},${sw},${sh},${ratio}`;
        if(frames.has(key))return frames.get(key);
        let canvas=null;
        try{
            // The small allowance stops float error (46.00000001) from adding a row and breaking the shared 48px height.
            canvas=reduce(image,sx,sy,sw,sh,Math.ceil(sw*ratio-1e-6),Math.ceil(sh*ratio-1e-6));
            // Low-resolution sheets are already pixel art and need the stronger pass; large paintings barely any.
            finish(canvas,ratio>.5?1.15:.55);
        }catch(error){canvas=null;}
        frames.set(key,canvas);return canvas;
    }
    // The terrain is rendered at 2x. Use the original 2x atlas at that density,
    // falling back to the small sheets during loading and in economy mode.
    const detailedSheets=new Map();
    function drawDetailed(ctx,sheet,column,row,x,y,height,unit=0){
        if(!ctx.getTransform||Math.abs(ctx.getTransform().a)<1.5)return false;
        let image=detailedSheets.get(sheet);
        if(!image){
            image=new Image();
            image.src='assets/actors-2x/'+sheet.slice(sheet.lastIndexOf('/')+1);
            detailedSheets.set(sheet,image);
        }
        if(!image.complete||!image.naturalWidth){gate.need(image);return false;}
        const cell=128,foot=112,scale=unit?(height-2)/(unit*2):height/96;
        const pose=render(image,column*cell,row*cell,cell,cell,1);
        if(!pose)return false;
        ctx.imageSmoothingEnabled=true;
        ctx.imageSmoothingQuality='low';
        if(unit){
            ctx.fillStyle='#10282240';ctx.beginPath();
            ctx.ellipse(Math.round(x),Math.round(y)-3,Math.round(13*height/48),4,0,0,Math.PI*2);ctx.fill();
        }
        ctx.drawImage(pose,Math.round(x)-(cell/2+MARGIN)*scale,
            Math.round(y)-(foot+1+MARGIN)*scale,pose.width*scale,pose.height*scale);
        return true;
    }
    // 地圖每畫一格，就登記這一格還缺哪些圖；缺圖時地圖先蓋上載入畫面，不拿舊圖頂替。載入失敗的圖不等。
    const missing=new Set();
    const loading=image=>!!image&&!(image.complete&&!image.naturalWidth);
    const gate={begin(){missing.clear();},need(image){if(loading(image))missing.add(image);},hold(task){missing.add(task);},loading,get waiting(){return missing.size>0;}};
    root.PixelImageGate=gate;
    root.PixelActorStyle={render,MARGIN,drawDetailed};
})(window);
