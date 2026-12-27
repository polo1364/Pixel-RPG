(function (root) {
    'use strict';

    // Night shadow, firefly light, mist, rainfall exposure.
    const palettes = {
        azure_foothills:     ['#102748', '#dfff76', '#e4fff5', 1],
        blackstone_cavern:   ['#151532', '#82ffed', '#bbcbea', .23],
        scarlet_forest:      ['#301a43', '#ffce60', '#ffe3ce', .85],
        nether_abyss:        ['#130f38', '#bb91ff', '#cfbafa', .55],
        celestial_expanse:   ['#183059', '#fff5b0', '#fff7e2', 1],
        tribulation_ruins:   ['#231938', '#ffac68', '#ffdad4', 1],
        stellar_road:        ['#161540', '#96efff', '#d5cdff', .68],
        grand_void_court:    ['#1a2154', '#ffe598', '#ffefdb', .8],
        nine_heavens_domain: ['#131b46', '#c4bfff', '#d4eaff', 1],
        chaos_sea:           ['#081e3b', '#62ffdf', '#b6e7f4', 1]
    };
    const wrap = (x, span) => ((x % span) + span) % span;
    const rand = i => wrap(Math.sin(i * 73.73 + 4.7) * 43758.5453, 1);
    const seeds = Array.from({length: 520}, (_, i) => [rand(i), rand(i+537), rand(i+1120)]);

    function glow(ctx, x, y, radius, color, alpha) {
        const g = ctx.createRadialGradient(x,y,0,x,y,radius);
        g.addColorStop(0,color);
        g.addColorStop(1,color+'00');
        ctx.fillStyle=g;
        ctx.globalAlpha=alpha;
        ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    }

    function mist(ctx,w,h,t,color,eco) {
        ctx.save();
        ctx.scale(1,.23);
        for(let i=0;i<(eco?4:9);i++){
            const [a,b,c]=seeds[i];
            const r=Math.max(240,w*(.26+c*.3));
            const x=wrap(a*(w+2*r)+t*(7+c*9),w+2*r)-r;
            glow(ctx,x,(.14+b*.78)*h/.23+Math.sin(t*.27+i)*24,r,color,.32);
        }
        ctx.restore();
    }

    function fireflies(ctx,w,h,t,color,offset,density) {
        const count=Math.min(46,Math.max(16,w*h/13500))*density;
        for(let i=0;i<count;i++){
            const [a,b,c]=seeds[i];
            const x=Math.round(wrap(a*(w+64)+Math.sin(t*.6+i)*23-offset.x,w+64)-32);
            const y=Math.round(wrap(b*(h+64)+Math.cos(t*.85+i)*13-offset.y,h+64)-32);
            const pulse=.55+.44*Math.sin(t*(1.3+c)+i*5);
            glow(ctx,x,y,10+c*11,color,pulse*.52);
            ctx.globalAlpha=pulse;
            ctx.fillStyle=color;
            ctx.fillRect(x-3,y-1,6,2);
            ctx.fillStyle='#ffffdc';
            ctx.fillRect(x-1,y-2,2,3);
        }
    }

    function rain(ctx,w,h,t,storm,density,offset,battle,reduced) {
        const count=Math.min(510,Math.max(125,w*h/1550))*density*(storm?1:.68)*(battle?1:1.9);
        const drift=battle ? (storm ? .29 : .13) : -(storm ? .42 : .2)*(.75+.5*(root.PixelMapMotion?.gust(t)??.5));
        ctx.lineWidth=1.2;
        ctx.strokeStyle=storm?'#d0eaff':'#c4edff';
        ctx.fillStyle='#dffaff';
        for(let i=0;i<count;i++){
            const [a,b,c]=seeds[i%seeds.length];
            // Each streak ends at its own ground point, then fans into two bouncing droplets.
            const cycles=t*(1.3+c*.8)+a+Math.floor(i/seeds.length)*.41;
            const phase=cycles%1;
            const x=wrap(b*(w+100)+Math.floor(cycles)*137-offset.x,w+100)-50;
            const floor=battle?h*.46:0;
            const y=floor+wrap(c*(h-floor+260)+Math.floor(cycles)*67-offset.y,h-floor+260);
            if(phase<.77){
                const d=(.77-phase)*(battle?Math.max(340,h*.75):340);
                const px=x+d*drift,py=y-d,len=8+c*11;
                if(py>h+len||py<0)continue;
                ctx.globalAlpha=(battle ? .21 : .34)+c*.35;
                ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+len*drift,py-len);ctx.stroke();
            }else if(!reduced&&y<h){
                const f=(phase-.77)/.23,r=1+f*7;
                ctx.globalAlpha=(1-f)*.78;
                ctx.beginPath();ctx.ellipse(x,y,r,r*.32,0,0,Math.PI*2);ctx.stroke();
                for(const side of [-1,1])if(battle)ctx.fillRect(Math.round(x+side*r),Math.round(y-24*f*(1-f)),2,2);else{ctx.beginPath();ctx.arc(x+side*r,y-24*f*(1-f),1.1,0,6.28);ctx.fill();}
            }
        }
    }

    // Leading edges of the low rumbles in the 29.75 s ElevenLabs loop.
    function lightning(ctx,w,h,seconds,exposure) {
        const cues=[9.45,13.15,18.48,23.78];
        for(const [i,cue] of cues.entries()){
            const age=seconds-cue;
            if(age<0||age>.56)continue;
            const power=Math.exp(-age*6)*exposure;
            const x=w*(.16+seeds[i][0]*.68);
            // Bake the fade into the gradient to avoid a separate full-screen alpha pass.
            const flash=ctx.createRadialGradient(x,0,0,x,0,Math.max(w,h)*.8);
            flash.addColorStop(0,'rgba(210,223,255,'+power*.53+')');
            flash.addColorStop(1,'#d2dfff00');
            ctx.globalAlpha=1;ctx.fillStyle=flash;ctx.fillRect(0,0,w,h);
            if(exposure<.5)continue;
            ctx.lineJoin='bevel';
            ctx.beginPath();ctx.moveTo(x,0);
            for(let j=1;j<=12;j++){
                const px=x+(seeds[i*16+j][2]-.5)*w*.085-j*w*.006;
                const py=h*j*.034;
                ctx.lineTo(px,py);
                if(j===5||j===8){
                    ctx.lineTo(px+w*.04,py+h*.022);ctx.lineTo(px+w*.052,py+h*.07);ctx.moveTo(px,py);
                }
            }
            ctx.globalAlpha=power*.32;ctx.strokeStyle='#93baff';ctx.lineWidth=7;ctx.stroke();
            ctx.globalAlpha=power;ctx.strokeStyle='#f6ffff';ctx.lineWidth=2;ctx.stroke();
        }
    }

    function draw(ctx,id,w,h,now,px,py,offset,preview) {
        if(!Object.hasOwn(palettes,id)||!w||!h)return;
        const [shadow,light,haze,exposure]=palettes[id];
        const clock=preview||root.PixelAudio?.weatherClock?.(id);
        const {period,weather}=clock?.scene||root.PixelWeather.scene(id,new Date());
        const reduced=root.PixelSettings?.reducedMotion?.()??root.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const eco=root.PixelSettings?.getSnapshot?.().quality==='eco';
        const t=reduced?0:now/1000, wet=weather!=='clear', storm=weather==='storm';
        const density=(eco ? .45 : 1)*(offset ? 1 : .9);
        const origin=offset||{x:0,y:0};
        ctx.save();
        if(period==='night'){
            const r=Math.min(245,Math.max(115,w*.28));
            const g=ctx.createRadialGradient(px,py-18,12,px,py-18,r);
            g.addColorStop(0,shadow+'10');g.addColorStop(.62,shadow+'65');g.addColorStop(1,shadow+'98');
            // Only shade the light's bounding square with the radial gradient.
            // Its outer color is constant everywhere else, including large battle arenas.
            const left=Math.max(0,Math.floor(px-r)),right=Math.min(w,Math.ceil(px+r));
            const top=Math.max(0,Math.floor(py-18-r)),bottom=Math.min(h,Math.ceil(py-18+r));
            if(left<right&&top<bottom){
                ctx.fillStyle=shadow+'98';
                ctx.fillRect(0,0,w,top);ctx.fillRect(0,bottom,w,h-bottom);
                ctx.fillRect(0,top,left,bottom-top);ctx.fillRect(right,top,w-right,bottom-top);
                ctx.fillStyle=g;ctx.fillRect(left,top,right-left,bottom-top);
            }else{ctx.fillStyle=shadow+'98';ctx.fillRect(0,0,w,h);}
            glow(ctx,px,py-18,r*.68,'#ffcf78',.16+.015*Math.sin(t*2));
        }else if(period!=='day'){
            const dawn=period==='dawn';
            const g=ctx.createLinearGradient(0,0,w*.45,h);
            g.addColorStop(0,dawn?'#ffdc9577':'#ff934766');
            g.addColorStop(1,dawn?haze+'15':'#30184f66');
            ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
            if(dawn)mist(ctx,w,h,t,haze,eco);
        }
        if(wet){
            ctx.globalAlpha=storm ? .27 : .14;ctx.fillStyle='#152849';ctx.fillRect(0,0,w,h);
            rain(ctx,w,h,t,storm,density*exposure,origin,!offset,reduced);
        }
        if(period==='night'||period==='dusk'){
            fireflies(ctx,w,h,t,light,origin,density*(wet ? .42 : 1)*(period==='night'?1:.5));
        }
        if(storm&&!reduced)lightning(ctx,w,h,clock?.seconds??(t%29.75),exposure);
        ctx.restore();
    }
    root.PixelWeatherFx=Object.freeze({draw});
})(window);
