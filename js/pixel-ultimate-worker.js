'use strict';
// Prepare the class animations at native battle resolution before playback.
importScripts('skill-vfx-distinct-renderer.js?v=battle2x');
self.onmessage=async({data:{effect,passive}})=>{
    let source;
    try{
        const response=await fetch('../assets/battles/skill-preview/sources/'+effect.family+'.webp');
        if(!response.ok)throw Error('Missing effect material');
        source=await createImageBitmap(await response.blob());
        const layer=new OffscreenCanvas(1024,1024);
        const ctx=layer.getContext('2d',{willReadFrequently:true});
        const sources={[effect.family]:source};
        function render(skill,count){
            for(let i=0;i<count;i++){
                self.SkillVfxDistinctRenderer.draw(ctx,skill,(i+.5)/16,sources);
                const frame=layer.transferToImageBitmap();
                self.postMessage(frame,[frame]);
            }
        }
        // A shield can already be looping while the entrance is playing.
        if(passive)render(passive,16);
        render(effect,16);
    }catch{
        self.postMessage(null);
    }finally{
        source?.close();
        self.close();
    }
};
