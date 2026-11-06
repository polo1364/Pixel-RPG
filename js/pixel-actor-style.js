// One rendering style for everyone on the map: player sheets and NPC artwork come from very different
// sources, so each is reduced to the same pixel grid with hard edges, shared colour handling and one outline.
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
            if(src[i+3]<96)continue;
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
            if(d[i+3]<96){d[i+3]=0;continue;}
            // Hard silhouette, a little more colour separation, and shared tonal steps.
            const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;
            for(let c=0;c<3;c++){
                const v=(l+(d[i+c]-l)*1.14-128)*1.07+128;
                d[i+c]=Math.max(0,Math.min(255,Math.round(v/8)*8));
            }
            d[i+3]=255;
        }
        const solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]===255;
        const edge=[];
        for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!solid(x,y)&&(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)))edge.push((y*w+x)*4);
        for(const i of edge){d[i]=OUTLINE[0];d[i+1]=OUTLINE[1];d[i+2]=OUTLINE[2];d[i+3]=255;}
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
    root.PixelActorStyle={render,MARGIN};
})(window);
