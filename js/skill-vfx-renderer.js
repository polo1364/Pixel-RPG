(function(root){
    'use strict';
    const TAU=Math.PI*2;
    const arcShapes=new Set(['slash','cleave','triple','claw','sweep']);
    const palettes={light:['#f2c665','#fff8d1'],circle:['#8370ed','#ddd8ff'],fire:['#ff6d29','#fff0a0'],ice:['#54b7ef','#e5fcff'],lightning:['#a969f4','#f5ddff'],water:['#2fabe0','#c7faff'],nature:['#63bd71','#deffc3'],metal:['#d8b779','#fff2cf'],void:['#9a54e7','#e7c9ff'],soul:['#7287e3','#e0eaff'],impact:['#eba477','#fff2de'],status:['#4bc4b5','#d5fff3']};
    const names={slash:'弧刃斬擊',cleave:'重刃劈落',pierce:'穿刺光矢',triple:'多段交錯',cross:'交叉爆點',drain:'收束汲取',crystal:'晶簇綻放',bolt:'分岔雷擊',vine:'纏繞藤蔓',shatter:'碎片衝擊',elements:'五行輪轉',heal:'上升治癒',shield:'立體護壁',sweep:'迴旋流線',aura:'持續氣場',seal:'符印束縛',dispel:'淨化散環',rebirth:'復生光焰',chain:'鏈節反陣',pillar:'焰柱迸發',wave:'潮浪湧起',leaf:'葉片旋舞',portal:'裂隙渦環',curse:'幽魂纏結',claw:'爪痕撕裂',charge:'蓄勢釋放',reward:'收益光印'};
    function random(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
    const ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
    function draw(ctx,effect,progress,sources){
        if(effect.design){const renderer=root.SkillVfxDistinctRenderer||(typeof module==='object'&&module.exports?require('./skill-vfx-distinct-renderer.js'):null);if(!renderer)throw new Error('Missing distinct skill renderer');return renderer.draw(ctx,effect,progress,sources);}
        const size=ctx.canvas.width,rng=random(effect.seed),[color,core]=palettes[effect.family],phase=Math.max(0,Math.min(1,progress));
        ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.save();ctx.scale(size/512,size/512);ctx.translate(256,256);
        // Source textures are shared ingredients; the skill's principal silhouette and
        // timed paths below are authored independently from its effect/owner seed.
        const envelope=Math.sin(Math.PI*phase),burst=ease((phase-.18)/.5),growth=.18+.82*burst;
        const fade=Math.min(1,phase*8)*Math.min(1,(1-phase)*5);
        const spin=(rng()-.5)*.4,arms=effect.arms,count=3+Math.floor(rng()*4),radius=106+rng()*29,angle=-.6+rng()*.8;
        ctx.globalAlpha=fade;ctx.lineCap='round';ctx.lineJoin='round';
        function glow(path,width=2,bright=true){
            ctx.beginPath();path();ctx.strokeStyle=color;ctx.lineWidth=width+2;ctx.shadowColor=color;ctx.shadowBlur=14;ctx.stroke();
            ctx.shadowBlur=0;ctx.strokeStyle=bright?core:color;ctx.lineWidth=width;ctx.stroke();
        }
        function point(x,y,r){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,core);g.addColorStop(.15,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
        function ring(r,sy=1,rotation=0,arc=TAU){glow(()=>ctx.ellipse(0,0,r,r*sy,rotation,0,arc),1.2);}
        function material(x,y,w,h,rotation=0,opacity=.5,offset=0,smooth=false){
            const source=sources[effect.family];if(!source)throw new Error('Missing generated source: '+effect.family);
            const cell=source.width/4,position=Math.min(15,Math.max(0,phase*15+offset)),frame=smooth?Math.floor(position):Math.min(15,Math.max(0,Math.floor(phase*16)+offset));
            ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.globalAlpha*=opacity;ctx.globalCompositeOperation='lighter';
            const alpha=ctx.globalAlpha,mix=smooth?position-frame:0;
            if(smooth)ctx.globalAlpha=alpha*(1-mix);ctx.drawImage(source,(frame%4)*cell,Math.floor(frame/4)*cell,cell,cell,-w/2,-h/2,w,h);
            if(mix>0){const next=frame+1;ctx.globalAlpha=alpha*mix;ctx.drawImage(source,(next%4)*cell,Math.floor(next/4)*cell,cell,cell,-w/2,-h/2,w,h);}ctx.restore();
        }
        function polygon(points,width=1.4){glow(()=>{ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();},width);}
        function sigil(r,segments){
            for(let i=0;i<segments;i++){const a=TAU*i/segments+spin*phase,rr=r*(.78+rng()*.22);glow(()=>{ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);ctx.lineTo(Math.cos(a+.07)*(rr+8),Math.sin(a+.07)*(rr+8));ctx.lineTo(Math.cos(a+.13)*(rr-5),Math.sin(a+.13)*(rr-5));},.8,false);}
        }
        // Each actor has its own crest geometry, with skill-specific fracture/filament paths.
        if(!arcShapes.has(effect.shape)&&effect.shape!=='pierce'){
            ctx.save();ctx.translate(0,112);ctx.scale(1,.32);ctx.globalAlpha*=.38;ring((68+arms*4)*growth);sigil((79+arms*4)*growth,arms*2);ctx.restore();
        }
        const shape=effect.shape;
        if(arcShapes.has(shape)){
            const n=shape==='triple'?3:shape==='claw'?count:shape==='cleave'?2:1;
            for(let j=0;j<n;j++){
                const local=ease((phase-j*.055)/.65),r=radius+j*13,rot=angle+j*(shape==='triple'?1.12:.2)+local*.65;
                ctx.save();ctx.rotate(rot);ctx.translate(0,j*13-n*5);
                // The generated energy is the stroke itself. Independent ellipse
                // outlines and ground crests were disconnected from its silhouette.
                material(0,0,r*2.4,r*2.05,0,.95,0,true);
                ctx.restore();
            }
        }else if(['pierce','bolt','pillar'].includes(shape)){
            const strands=shape==='pillar'?count+2:shape==='bolt'?3:count;
            for(let j=0;j<strands;j++){
                const x=(j-(strands-1)/2)*(shape==='pierce'?17:23),top=-146*growth+rng()*25,base=112;
                if(shape==='bolt'){
                    const nodes=Array.from({length:9},(_,k)=>[x+(rng()-.5)*(k===0?8:55),top+(base-top)*k/8]);
                    glow(()=>{ctx.moveTo(...nodes[0]);for(const p of nodes.slice(1))ctx.lineTo(...p);},2);
                    for(let k=2;k<7;k+=2)glow(()=>{ctx.moveTo(...nodes[k]);ctx.lineTo(nodes[k][0]+35*(rng()>.5?1:-1),nodes[k][1]+18);},.9);
                }else polygon([[x-7,base],[x-3,top+21],[x,top],[x+6,top+21],[x+9,base]],1.4);
                material(x,-8,shape==='pillar'?112:70,230*growth,0,.45);
            }
            point(0,95,48*envelope);ctx.save();ctx.translate(0,105);ring(radius*growth,.28);ctx.restore();
        }else if(['shield','aura','heal','rebirth','reward'].includes(shape)){
            material(0,shape==='heal'?-20:0,225*growth,260*growth,0,.62);
            if(shape==='shield'){
                const r=106*growth;polygon([[-r*.68,-r*.8],[0,-r],[r*.68,-r*.8],[r*.59,r*.55],[0,r],[-r*.59,r*.55]],2.1);
                polygon([[-r*.5,-r*.6],[0,-r*.77],[r*.5,-r*.6],[r*.4,r*.4],[0,r*.75],[-r*.4,r*.4]],1);
                for(let j=0;j<arms;j++){const a=TAU*j/arms;glow(()=>{ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);},.8,false);}
            }else{
                ring(radius*growth,.8,phase*.2);ring((radius-19)*growth,.8,-phase*.2);sigil((radius+9)*growth,arms+count);
                const n=shape==='reward'?5:arms;
                for(let j=0;j<n;j++){const a=TAU*j/n+phase*.65,r=radius*.62;glow(()=>ctx.ellipse(Math.cos(a)*r,Math.sin(a)*r,12+count,28+count,a,0,TAU),.9);}
                if(shape==='heal'||shape==='rebirth')for(let j=0;j<7;j++){const x=(rng()-.5)*120;glow(()=>{ctx.moveTo(x,110);ctx.bezierCurveTo(x-18,30,x+18,-50,x,-140*growth);},1);}
            }
        }else if(['portal','seal','elements','dispel','charge'].includes(shape)){
            material(0,0,255*growth,255*growth,spin*phase,.64);
            for(let j=0;j<3;j++)ring((radius+j*13)*growth,1,0,(shape==='dispel'?.8:1)*TAU);
            sigil((radius+26)*growth,arms*2+count);
            const n=shape==='elements'?5:arms;const vertices=[];
            for(let j=0;j<n;j++){const a=TAU*j/n+phase*(shape==='portal'?-.45:.2);vertices.push([Math.cos(a)*radius*.72*growth,Math.sin(a)*radius*.72*growth]);}
            for(let j=0;j<n;j++)glow(()=>{ctx.moveTo(...vertices[j]);ctx.lineTo(...vertices[(j+Math.max(1,Math.floor(n/2)))%n]);},1);
            for(const [x,y]of vertices)point(x,y,12+13*envelope);
            if(shape==='portal'){ctx.save();ctx.globalAlpha*=.8;const g=ctx.createRadialGradient(0,0,0,0,0,55*growth);g.addColorStop(0,'#09031d');g.addColorStop(.8,'#130425');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(-60,-60,120,120);ctx.restore();ring(57*growth);}
        }else if(['vine','leaf','chain','curse','drain','wave'].includes(shape)){
            const n=shape==='chain'?arms:count+2;
            for(let j=0;j<n;j++){
                const a=TAU*j/n+angle,x=Math.cos(a)*radius,y=Math.sin(a)*radius;
                glow(()=>{ctx.moveTo(x,y);ctx.bezierCurveTo(x*.9-y*.4,y*.9+x*.4,-x*.25,-y*.25,Math.cos(a+phase*TAU)*22,Math.sin(a+phase*TAU)*22);},1.2);
                if(shape==='chain')for(let k=0;k<7;k++){const f=(k+1)/8;glow(()=>ctx.ellipse(x*f,y*f,9,5,a+(k%2)*Math.PI/2,0,TAU),1.0);}
                else if(shape==='vine'||shape==='leaf')for(let k=0;k<4;k++){const f=(k+1)/5;ctx.save();ctx.translate(x*f,y*f);ctx.rotate(a+k*.8+phase*.3);polygon([[0,-12],[7,0],[0,12],[-7,0]],.8);ctx.restore();}
                material(x*.46,y*.46,105,140, a+phase*(shape==='drain'?-1:1),.32,j%2);
            }
            if(shape==='wave')for(let j=0;j<4;j++)glow(()=>ctx.ellipse(0,0,radius-j*16,(radius-j*16)*.62,phase*.7,0,TAU*growth),1.5);
        }else if(shape==='crystal'||shape==='shatter'){
            material(0,14,245*growth,245*growth,0,.48);
            for(let j=0;j<arms+count;j++){
                const a=TAU*j/(arms+count)+angle,near=16+rng()*28,far=(70+rng()*70)*growth;
                const pts=[[Math.cos(a-.09)*near,Math.sin(a-.09)*near],[Math.cos(a-.06)*far*.74,Math.sin(a-.06)*far*.74],[Math.cos(a)*far,Math.sin(a)*far],[Math.cos(a+.09)*far*.7,Math.sin(a+.09)*far*.7]];
                polygon(pts,1.5);glow(()=>{ctx.moveTo(...pts[0]);ctx.lineTo(...pts[2]);},.8);
            }
        }else{
            material(0,0,260*growth,260*growth,angle,.5);
            for(let j=0;j<arms+count;j++){const a=TAU*j/(arms+count)+angle,r=radius*(.5+rng()*.55)*growth;glow(()=>{ctx.moveTo(Math.cos(a)*10,Math.sin(a)*10);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);},1.2);}
            point(0,0,48*envelope);
        }
        // Deterministic secondary particles follow the authored shape; no Math.random
        // or game state is consulted during rendering or previews.
        for(let j=0;j<72;j++){
            const a=rng()*TAU,speed=30+rng()*140,delay=rng()*.28,age=Math.max(0,phase-delay),inward=shape==='drain';
            const d=inward?speed*(1-age):speed*age+25,x=Math.cos(a)*d,y=Math.sin(a)*d-(shape==='heal'?age*80:0);
            const r=(.6+rng()*1.5)*Math.min(1,age*12);ctx.globalAlpha=fade*(1-age)*(.4+rng()*.5);point(x,y,r*3);ctx.fillStyle=core;ctx.fillRect(x,y,r,r);
        }
        ctx.restore();
    }
    const api={draw,palettes,names};root.SkillVfxRenderer=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
