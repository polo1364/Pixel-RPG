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

    // Soft flakes painted once: a far speck, a nearer tuft and a small six-armed crystal.
    let flakes=null;
    function flakeArt() {
        if(flakes)return flakes;
        flakes=[7,12,20].map((size,kind)=>{
            const c=document.createElement('canvas');c.width=c.height=size*4;
            const g=c.getContext('2d');g.scale(4,4);g.translate(size/2,size/2);
            const halo=g.createRadialGradient(0,0,0,0,0,size/2);
            halo.addColorStop(0,kind===2?'#ffffff70':'#ffffff');halo.addColorStop(kind===2?.4:.45,kind===2?'#e9f4ff38':'#f2f8ffd0');halo.addColorStop(.78,kind===2?'#e9f4ff18':'#7f9cc870');halo.addColorStop(1,'#7f9cc800');
            g.fillStyle=halo;g.fillRect(-size/2,-size/2,size,size);
            if(kind===2){
                g.strokeStyle='#ffffff';g.lineWidth=1.25;g.lineCap='round';
                for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-6.6);g.moveTo(-1.9,-5.4);g.lineTo(0,-3.7);g.lineTo(1.9,-5.4);g.stroke();}
            }
            return c;
        });
        return flakes;
    }
    // Every flake drifts down to its own spot on the land and melts into it.
    function snow(ctx,w,h,t,blizzard,density,offset,battle,reduced) {
        const art=flakeArt(),count=Math.min(700,Math.max(150,w*h/(blizzard?1300:1750)))*density;
        const gust=root.PixelMapMotion?.gust(t)??.5;
        const lean=(battle?1:-1)*(blizzard?1.5+.5*gust:.32+.25*gust);
        for(let i=0;i<count;i++){
            const [a,b,c]=seeds[i%seeds.length],turn=Math.floor(i/seeds.length)*.37;
            const cycles=t*(blizzard?.62+c*.5:.17+c*.13)+a+turn,phase=cycles%1,round=Math.floor(cycles);
            const kind=c>.95?2:c>.5?1:0,fall=(battle?h*.9:300)+c*90,left=1-Math.min(1,phase/.88);
            const x=wrap(b*(w+160)+round*149-offset.x,w+160)-80+left*fall*lean+Math.sin(t*(1.1+b)+i)*(blizzard?5:13)*(.3+left);
            const y=wrap(((a*7.31+c*3.17)%1)*(h+140)+round*83-offset.y,h+140)-70-left*fall;
            if(x<-24||y<-24||x>w+24||y>h+24)continue;
            const size=[6,10.5,11][kind]*(.8+b*.45);
            ctx.globalAlpha=Math.min(1,phase*9)*(phase>.88?1-(phase-.88)/.12:1)*[.72,.9,.95][kind];
            if(blizzard&&kind<2){
                // Driven flakes smear along the wind instead of tumbling.
                ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(1,-lean));ctx.drawImage(art[kind],-size*1.5,-size*.36,size*3,size*.72);ctx.restore();
            }else if(kind===2&&!reduced){
                ctx.save();ctx.translate(x,y);ctx.rotate(t*(b-.5)*1.6+i);ctx.drawImage(art[2],-size/2,-size/2,size,size);ctx.restore();
            }else ctx.drawImage(art[kind],x-size/2,y-size/2,size,size);
        }
    }
    // White-out: sheets of powder race past whenever the wind picks up.
    function powder(ctx,w,h,t,strength,eco,battle) {
        const gust=root.PixelMapMotion?.gust(t)??.5;
        ctx.save();ctx.scale(1,.2);
        for(let i=0;i<(eco?3:7);i++){
            const [a,b,c]=seeds[i+40],r=Math.max(230,w*(.2+c*.22)),span=w+2*r,run=wrap(a*span+t*(230+c*210),span);
            glow(ctx,battle?run-r:w+r-run,(.06+b*.9)*h/.2,r,'#eef6ff',strength*(.12+.34*gust));
        }
        ctx.restore();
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

    // ---- Pieces: one careful drawing each, shared by the air and the ground ----
    const pieces=new Map();
    function piece(kind,n=0) {
        const tones={gale:3,petals:3,embers:2}[kind]||1,key=kind+Math.abs(Math.floor(n))%tones;
        if(pieces.has(key))return pieces.get(key);
        const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),tone=Math.abs(Math.floor(n))%tones;
        g.translate(32,32);g.lineJoin=g.lineCap='round';
        if(kind==='gale'){
            const [dark,mid,lit]=[['#6f1c14','#c93d26','#f58a4a'],['#7c3a10','#dc7a24','#ffc45c'],['#5a1420','#a82a34','#e8665a']][tone];
            g.beginPath();
            [[0,-28],[5,-16],[13,-19],[12,-9],[27,-9],[18,1],[23,8],[10,9],[3,15],[0,13]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
            [[-3,15],[-10,9],[-23,8],[-18,1],[-27,-9],[-12,-9],[-13,-19],[-5,-16]].forEach(([x,y])=>g.lineTo(x,y));g.closePath();
            const f=g.createLinearGradient(-20,-24,16,18);f.addColorStop(0,lit);f.addColorStop(.5,mid);f.addColorStop(1,dark);
            g.fillStyle=f;g.fill();g.strokeStyle='#3c100c';g.lineWidth=3;g.stroke();
            g.strokeStyle=lit;g.lineWidth=1.7;g.beginPath();for(const [x,y] of [[0,-22],[20,-7],[-20,-7],[16,6],[-16,6]]){g.moveTo(0,11);g.lineTo(x,y);}g.stroke();
            g.strokeStyle='#3c100c';g.lineWidth=3;g.beginPath();g.moveTo(0,12);g.quadraticCurveTo(1,22,6,29);g.stroke();
        }else if(kind==='petals'){
            const [dark,mid,lit]=[['#c9648a','#f7a9c4','#fff0f5'],['#d88aa4','#ffd0df','#ffffff'],['#b04a78','#ec86ad','#ffdbe8']][tone];
            g.beginPath();g.moveTo(0,26);g.bezierCurveTo(-27,10,-22,-22,-5,-25);g.lineTo(0,-17);g.lineTo(5,-25);g.bezierCurveTo(22,-22,27,10,0,26);
            const f=g.createRadialGradient(-5,-10,2,0,2,30);f.addColorStop(0,lit);f.addColorStop(.55,mid);f.addColorStop(1,dark);
            g.fillStyle=f;g.fill();g.strokeStyle='#9c4166';g.lineWidth=2.4;g.stroke();
            g.strokeStyle=dark;g.lineWidth=1.4;g.beginPath();for(const x of[-9,0,9]){g.moveTo(0,20);g.quadraticCurveTo(x,4,x*.8,-10);}g.stroke();
        }else{
            const [dark,lit]=[['#2c2627','#8f8480'],['#3a3032','#b5a7a0']][tone];
            g.beginPath();[[-20,-6],[-8,-19],[9,-15],[21,-3],[13,14],[-4,19],[-17,10]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
            const f=g.createLinearGradient(-14,-16,14,16);f.addColorStop(0,lit);f.addColorStop(1,dark);g.fillStyle=f;g.fill();g.strokeStyle='#1d1819';g.lineWidth=2;g.stroke();
            g.strokeStyle='#ff8a3c';g.lineWidth=1.6;g.globalAlpha=.8;g.beginPath();g.moveTo(-9,8);g.lineTo(0,-2);g.lineTo(10,2);g.stroke();
        }
        pieces.set(key,c);return c;
    }
    const wash=(ctx,w,h,color,alpha)=>{ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.fillRect(0,0,w,h);};
    // One drifting piece on its way to its own spot of land; every sky below reuses this path.
    function fall(i,s,{speed,height,lean,sway}) {
        const [a,b,c]=seeds[i%seeds.length],cycles=s.t*speed*(.75+c*.6)+a+Math.floor(i/seeds.length)*.37,phase=cycles%1,round=Math.floor(cycles);
        const left=1-Math.min(1,phase/.86),drop=(s.battle?s.h*.9:height)*(.8+c*.4);
        return {phase,left,c,b,
            x:wrap(b*(s.w+240)+round*149-s.origin.x,s.w+240)-120+left*drop*lean*(s.battle?1:-1)+Math.sin(s.t*(1+b)+i)*sway*(.25+left),
            y:wrap(((a*7.31+c*3.17)%1)*(s.h+140)+round*83-s.origin.y,s.h+140)-70-left*drop,
            fade:Math.min(1,phase*8)*(phase>.86?1-(phase-.86)/.14:1)};
    }
    // Soft light and mist have no fine detail, so they are painted small and enlarged: far fewer pixels to blend.
    let small=null;
    function soft(ctx,s,scale,mode,paint) {
        const W=Math.ceil(s.w/scale),H=Math.ceil(s.h/scale);
        small ||= document.createElement('canvas');if(small.width!==W||small.height!==H){small.width=W;small.height=H;}
        const g=small.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.setTransform(1/scale,0,0,1/scale,0,0);
        g.save();paint(g);g.restore();
        ctx.globalAlpha=1;ctx.globalCompositeOperation=mode;ctx.imageSmoothingEnabled=true;ctx.drawImage(small,0,0,W*scale,H*scale);ctx.globalCompositeOperation='source-over';
    }
    const SKIES={
        // Distance disappears first; a pocket of clearer air stays around the traveller.
        fog(ctx,s) {
            const breath=.78+.22*Math.sin(s.t*.21)+.08*Math.sin(s.t*.57+1),near=Math.min(170,s.w*.24),far=Math.max(330,Math.hypot(s.w,s.h)*.46);
            soft(ctx,s,4,'source-over',ctx=>{
            const g=ctx.createRadialGradient(s.px,s.py-20,near*.45,s.px,s.py-20,far);
            g.addColorStop(0,'#dbe6e800');g.addColorStop(.32,'#d6e2e462');g.addColorStop(.68,'#cddadeb8');g.addColorStop(1,'#c5d3d9dc');
            ctx.globalAlpha=Math.min(1,s.part*breath);ctx.fillStyle=g;ctx.fillRect(0,0,s.w,s.h);
            ctx.scale(1,.26);
            for(let i=0;i<(s.eco?5:12);i++){
                const [a,b,c]=seeds[i+60],r=Math.max(210,s.w*(.2+c*.2)),span=s.w+2*r,x=wrap(a*span+s.t*(9+c*17)-s.origin.x*.6,span)-r,y=wrap(b*(s.h+260)-s.origin.y*.8,s.h+260)-130;
                glow(ctx,x,y/.26,r,i%3?'#eaf2f3':'#b9c9d2',s.part*(.3+.2*Math.sin(s.t*.3+i*1.7)));
            }
            });
        },
        // Leaves come in waves: each gust carries a whole flock across.
        gale(ctx,s) {
            const gust=root.PixelMapMotion?.gust(s.t)??.6,dir=s.battle?-1:1;
            wash(ctx,s.w,s.h,'#8a4a22',s.part*.2);
            ctx.lineCap='round';ctx.strokeStyle='#fff3dc';
            for(let i=0;i<(s.eco?4:10)&&!s.reduced;i++){
                const [a,b,c]=seeds[i+90],p=wrap(s.t*(.42+c*.25)+a,1),len=110+c*150,x=(dir>0?p:1-p)*(s.w+2*len)-len,y=b*s.h+Math.sin(p*5+i)*16;
                ctx.globalAlpha=s.part*Math.sin(p*Math.PI)*(.18+.3*gust);ctx.lineWidth=1.2+c;ctx.beginPath();ctx.moveTo(x-len/2,y);ctx.bezierCurveTo(x-len/6,y-13,x+len/6,y+13,x+len/2,y-4);ctx.stroke();
            }
            const count=Math.min(260,Math.max(80,s.w*s.h/4600))*s.density;
            for(let i=0;i<count;i++){
                const [a,b,c]=seeds[i],flock=Math.floor(i/14),span=s.w+300,run=s.t*(235+c*190)+flock*211+a*170;
                const x=wrap(dir*run-s.origin.x,span)-150,round=Math.floor((dir*run-s.origin.x)/span);
                const y=wrap(b*(s.h+120)+round*97-s.origin.y+Math.sin(s.t*2.1+i)*22+Math.sin(x*.012+flock)*30,s.h+120)-60,size=c>.86?30+b*12:13+c*11;
                ctx.save();ctx.translate(x,y);ctx.rotate(s.t*(2+c*4)*(i%2?1:-1)+i);ctx.scale(1,.35+.65*Math.abs(Math.cos(s.t*(2.4+b*2)+i)));
                ctx.globalAlpha=Math.min(1,.7+gust*.5);ctx.drawImage(piece('gale',i),-size/2,-size/2,size,size);ctx.restore();
            }
        },
        // Grey ash drifts, live sparks drop faster and hiss out where they land.
        embers(ctx,s) {
            wash(ctx,s.w,s.h,'#3b130e',s.part*.38);
            const count=Math.min(520,Math.max(150,s.w*s.h/1900))*s.density;
            for(let i=0;i<count;i++){
                if(i%5<2){
                    const f=fall(i,s,{speed:.16,height:260,lean:.3,sway:16}),size=7+f.c*8;if(f.x<-20||f.x>s.w+20||f.y<-20||f.y>s.h+20)continue;
                    ctx.save();ctx.globalAlpha=f.fade*.85;ctx.translate(f.x,f.y);ctx.rotate(s.t*(f.b-.5)*3+i);ctx.drawImage(piece('embers',i),-size/2,-size/2,size,size);ctx.restore();continue;
                }
                const f=fall(i,s,{speed:.5,height:340,lean:.34,sway:5});if(f.x<-30||f.x>s.w+30||f.y<-30||f.y>s.h+30)continue;
                const flick=.75+.25*Math.sin(s.t*11+i*3),dir=s.battle?1:-1;
                if(f.left>0){
                    const len=13+f.c*21,x2=f.x+len*.34*dir,y2=f.y-len,g=ctx.createLinearGradient(f.x,f.y,x2,y2);
                    g.addColorStop(0,'#fff2b8');g.addColorStop(.3,'#ff9a3a');g.addColorStop(1,'#e0341800');
                    ctx.globalAlpha=f.fade*flick;ctx.strokeStyle=g;ctx.lineWidth=1.8+f.c*1.7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(x2,y2);ctx.stroke();
                    if(!s.eco&&f.c>.35)glow(ctx,f.x,f.y,9+f.c*9,'#ff7a2a',f.fade*flick*.7);
                }else{
                    const out=(f.phase-.86)/.14;glow(ctx,f.x,f.y,6+out*13,'#ff8a34',(1-out)*.75);
                    ctx.fillStyle='#ffdf9a';ctx.globalAlpha=1-out;
                    for(const k of[-1,0,1]){ctx.beginPath();ctx.arc(f.x+k*out*9,f.y-Math.sin(out*Math.PI)*(6+3*(k===0)),1.25,0,6.28);ctx.fill();}
                }
            }
        },
        // The night leans in, then a star crosses and lights the land where it goes down.
        meteors(ctx,s) {
            wash(ctx,s.w,s.h,'#0a0d2f',s.part*.4);
            for(let i=0;i<(s.eco?26:64);i++){
                const [a,b,c]=seeds[i+130],x=wrap(a*(s.w+40)-s.origin.x*.4,s.w+40)-20,y=wrap(b*(s.h+40)-s.origin.y*.4,s.h+40)-20,p=Math.max(0,Math.sin(s.t*(.8+c*1.5)+i*2.1));
                ctx.globalAlpha=s.part*p*.9;ctx.fillStyle=i%4?'#e9f2ff':'#ffe9b8';const r=.7+c*1.2;
                ctx.beginPath();ctx.moveTo(x,y-r*3);ctx.quadraticCurveTo(x,y,x+r*3,y);ctx.quadraticCurveTo(x,y,x,y+r*3);ctx.quadraticCurveTo(x,y,x-r*3,y);ctx.quadraticCurveTo(x,y,x,y-r*3);ctx.fill();
            }
            if(s.reduced)return;
            ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
            for(let i=0;i<7;i++){
                const cycles=s.t/(3.1+i*.63)+seeds[i+200][0],round=Math.floor(cycles),p=(cycles%1)*(3.1+i*.63)/1.15;if(p>1.7)continue;
                const [a,b,c]=seeds[(round*13+i*37)%500],tx=(.08+a*.84)*s.w,ty=(s.battle?.3+b*.35:.2+b*.72)*s.h,dx=.86,dy=.51,dist=Math.max(s.w,s.h)*.62,big=.7+c*.8,tint=i%3===0?'#ffd9a0':i%3===1?'#a9d4ff':'#d5b8ff';
                if(p<1){
                    const at=1-p*p*.35-p*.65,x=tx-dx*dist*at,y=ty-dy*dist*at,len=(130+c*150)*Math.min(1,p*3),g=ctx.createLinearGradient(x,y,x-dx*len,y-dy*len);
                    g.addColorStop(0,'#ffffff');g.addColorStop(.12,tint);g.addColorStop(1,tint+'00');ctx.strokeStyle=g;
                    ctx.globalAlpha=s.part*.35;ctx.lineWidth=7*big;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-dx*len,y-dy*len);ctx.stroke();
                    ctx.globalAlpha=s.part;ctx.lineWidth=2.1*big;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-dx*len,y-dy*len);ctx.stroke();
                    glow(ctx,x,y,17*big,tint,s.part*.9);
                    for(let k=1;k<6;k++){const q=k*len/6;ctx.globalAlpha=s.part*(1-k/6)*.9;ctx.fillStyle=tint;ctx.beginPath();ctx.arc(x-dx*q+Math.sin(k*9+s.t*8)*5,y-dy*q+Math.cos(k*7+s.t*7)*5,1.3,0,6.28);ctx.fill();}
                }else{
                    const out=(p-1)/.7;ctx.save();ctx.translate(tx,ty);ctx.scale(1,.42);glow(ctx,0,0,(50+130*out)*big,tint,s.part*(1-out)*.75);ctx.restore();
                    for(let k=0;k<9;k++){const r=out*46*big,t=k*.698+i;ctx.globalAlpha=s.part*(1-out);ctx.fillStyle=k%2?'#ffffff':tint;ctx.beginPath();ctx.arc(tx+Math.cos(t)*r,ty+Math.sin(t)*r*.45-Math.sin(out*Math.PI)*16,1.5,0,6.28);ctx.fill();}
                }
            }
        },
        // Petals tip over and over as they settle.
        petals(ctx,s) {
            wash(ctx,s.w,s.h,'#ffd9e6',s.part*.07);
            const count=Math.min(330,Math.max(90,s.w*s.h/3400))*s.density;
            for(let i=0;i<count;i++){
                const f=fall(i,s,{speed:.13,height:290,lean:.55,sway:30}),size=8+f.c*8;if(f.x<-20||f.x>s.w+20||f.y<-20||f.y>s.h+20)continue;
                ctx.save();ctx.globalAlpha=f.fade;ctx.translate(f.x,f.y);ctx.rotate(Math.sin(s.t*(.9+f.b)+i)*1.2+i);
                ctx.scale(1,f.left>0?.3+.7*Math.abs(Math.cos(s.t*(1.3+f.b*1.4)+i)):.7);ctx.drawImage(piece('petals',i),-size/2,-size/2,size,size);ctx.restore();
            }
        },
        // Thin violet rain; where a drop lands a small cold flame stands up for a moment.
        ghostfire(ctx,s) {
            wash(ctx,s.w,s.h,'#1b0f40',s.part*.24);
            const count=Math.min(300,Math.max(80,s.w*s.h/3800))*s.density,dir=s.battle?1:-1;
            for(let i=0;i<count;i++){
                const [a,b,c]=seeds[i%seeds.length],cycles=s.t*(.38+c*.2)+a+Math.floor(i/seeds.length)*.41,p=cycles%1,round=Math.floor(cycles),fire=c>.52;
                const x=wrap(b*(s.w+100)+round*137-s.origin.x,s.w+100)-50,y=wrap(((a*7.31+c*3.17)%1)*(s.h+120)+round*67-s.origin.y,s.h+120)-60;
                if(x<-30||x>s.w+30||y<-30||y>s.h+420)continue;
                if(p<.4){
                    const d=(.4-p)*820,len=10+c*13,sx=x+d*.12*dir,sy=y-d;
                    ctx.globalAlpha=.3+c*.4;ctx.strokeStyle=fire?'#c9b2ff':'#9d8fd8';ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+len*.12*dir,sy-len);ctx.stroke();continue;
                }
                const out=(p-.4)/.6;
                if(out<.25){ctx.globalAlpha=(1-out*4)*.7;ctx.strokeStyle='#cdbcff';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y,2+out*26,(2+out*26)*.36,0,0,6.28);ctx.stroke();}
                if(!fire)continue;
                const life=Math.sin(Math.min(1,out*1.05)*Math.PI),tall=(11+c*8)*life,wob=Math.sin(s.t*7+i)*2.2,cy=y-out*7;
                glow(ctx,x,cy-tall*.4,15+c*7,'#6f7bff',life*.6);
                for(const [k,color,alpha] of [[1,'#5a55e8',.75],[.66,'#7fc4ff',.9],[.34,'#f0fbff',1]]){
                    const H=tall*k*1.25,W=(4.6+c*2)*k*life;ctx.globalAlpha=life*alpha;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x+wob*k,cy-H);
                    ctx.bezierCurveTo(x+W*.4,cy-H*.6,x+W*1.3,cy-H*.35,x+W*.7,cy);ctx.quadraticCurveTo(x,cy+W*.6,x-W*.7,cy);ctx.bezierCurveTo(x-W*1.3,cy-H*.35,x-W*.2,cy-H*.55,x+wob*k,cy-H);ctx.fill();
                }
            }
        },
        // Hanging curtains of light, with their glow broken up on the ground below.
        aurora(ctx,s) {
            wash(ctx,s.w,s.h,'#050a26',s.part*.38);
            const strip=curtain(),step=s.eco?12:6;
            soft(ctx,s,3,'lighter',ctx=>{
            ctx.globalCompositeOperation='lighter';
            for(let band=0;band<3;band++){
                const base=s.h*[.1,.36,.64][band],tall=s.h*[.34,.3,.26][band],slow=s.t*(.16+band*.05);
                for(let x=-step;x<s.w+step;x+=step){
                    const u=(x+s.origin.x*.25)/Math.max(520,s.w*.6),fold=Math.sin(u*5+slow*2+band*2)+.5*Math.sin(u*11-slow*3+band),pleat=.5+.3*Math.sin(u*19+Math.sin(u*7+slow)*2.4+slow*4)+.2*Math.sin(u*37-slow*5+Math.sin(u*5)*3);
                    const y=base+fold*s.h*.055,light=(.4+.6*pleat)*(.55+.45*Math.sin(u*3.1-slow*1.7+band*1.3));if(light<=.02)continue;
                    ctx.globalAlpha=s.part*Math.min(1,light*[1,.8,.62][band]);ctx.drawImage(strip,(band*21)%62,0,1,128,x,y-tall*(.42+.12*pleat),step,tall*(1.16+.14*pleat));
                }
            }
            });
            ctx.globalCompositeOperation='lighter';
            for(let i=0;i<(s.eco?16:42);i++){
                const [a,b,c]=seeds[i+260],x=wrap(a*(s.w+60)-s.origin.x,s.w+60)-30,y=wrap(b*(s.h+60)-s.origin.y,s.h+60)-30,p=Math.max(0,Math.sin(s.t*(.7+c)+i*1.9));
                ctx.save();ctx.translate(x,y);ctx.scale(1,.3);glow(ctx,0,0,20+c*30,['#5affc0','#66d9ff','#c08bff'][i%3],s.part*p*.4);ctx.restore();
            }
        }
    };
    let veil=null;
    function curtain() {
        if(veil)return veil;
        veil=document.createElement('canvas');veil.width=64;veil.height=128;const g=veil.getContext('2d');
        for(let x=0;x<64;x++){
            const f=g.createLinearGradient(0,0,0,128),[top,mid,low]=x<21?['#b06bff','#54e6ff','#5dffb0']:x<42?['#ff7ad0','#8f8bff','#4fe8ff']:['#6a7bff','#4fe0d0','#a8ff9a'];
            f.addColorStop(0,top+'00');f.addColorStop(.3,top+'60');f.addColorStop(.55,mid+'b0');f.addColorStop(.72,low+'f0');f.addColorStop(.84,low+'70');f.addColorStop(1,low+'00');g.fillStyle=f;g.fillRect(x,0,1,128);
        }
        return veil;
    }
    function rainbow(ctx,w,h,t,strength,origin) {
        ctx.save();
        const r=Math.max(w*.62,h*.8),cx=w*.56,cy=h*.2+r,wide=Math.max(46,r*.09),g=ctx.createRadialGradient(cx,cy,r-wide,cx,cy,r+wide*.15);
        ['#8a5cff00','#8a5cff','#4f8dff','#3fd6c8','#7be35f','#ffe65a','#ff9d45','#ff5a5a','#ff5a5a00'].forEach((c,i,l)=>g.addColorStop(i/(l.length-1),c));
        ctx.globalCompositeOperation='screen';ctx.globalAlpha=strength*.5;ctx.strokeStyle=g;ctx.lineWidth=wide*1.3;ctx.beginPath();ctx.arc(cx,cy,r-wide*.42,Math.PI*1.04,Math.PI*1.96);ctx.stroke();
        // Wet ground still catches the light.
        for(let i=0;i<46;i++){
            const [a,b,c]=seeds[i+310],x=wrap(a*(w+40)-origin.x,w+40)-20,y=wrap(b*(h+40)-origin.y,h+40)-20,p=Math.max(0,Math.sin(t*(1.1+c)+i*2.3));
            ctx.globalAlpha=strength*p*.8;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(x,y,2+c*3,.8+c*.5,0,0,6.28);ctx.fill();
        }
        ctx.restore();
    }

    function draw(ctx,id,w,h,now,px,py,offset,preview) {
        // Settlements bring their own daylight; only the falling weather is painted there.
        const field=Object.hasOwn(palettes,id);
        if(!w||!h||!field&&!root.PixelWeather?.has?.(id))return;
        const [shadow,light,haze,exposure]=palettes[field?id:'azure_foothills'];
        const clock=preview||root.PixelAudio?.weatherClock?.(id);
        // The picture follows the clock itself; the sound engine only lends the timing of its thunder.
        const live=preview?.scene||root.PixelWeather.scene(id,new Date());
        const {period,weather}=live,power=live.force??1;
        const reduced=root.PixelSettings?.reducedMotion?.()??root.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const eco=root.PixelSettings?.getSnapshot?.().quality==='eco';
        const t=reduced?0:now/1000, wet=weather!=='clear';
        const spells=(live.next?[[weather,1-live.mix],[live.next,live.mix]]:[[weather,1]]).map(([kind,part])=>[kind,part*power]);
        const density=(eco ? .45 : 1)*(offset ? 1 : .9);
        const origin=offset||{x:0,y:0};
        ctx.save();
        if(!field){/* own daylight */}else if(period==='night'){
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
        for(const [kind,part] of spells){
            if(kind==='clear'||part<=0)continue;
            const storm=kind==='storm',blizzard=kind==='blizzard';
            if(blizzard||kind==='snow'){
                ctx.globalAlpha=(blizzard ? .36 : .2)*part;ctx.fillStyle=blizzard?'#5f7ca6':'#6c8ab8';ctx.fillRect(0,0,w,h);
                snow(ctx,w,h,t,blizzard,density*part,origin,!offset,reduced);
                if(blizzard&&!reduced)powder(ctx,w,h,t,part,eco,!offset);
                continue;
            }
            if(SKIES[kind]){
                ctx.save();SKIES[kind](ctx,{w,h,t,part,density:density*part,eco,battle:!offset,origin,px,py,reduced});ctx.restore();
                continue;
            }
            ctx.globalAlpha=(storm ? .27 : .14)*part;ctx.fillStyle='#152849';ctx.fillRect(0,0,w,h);
            rain(ctx,w,h,t,storm,density*exposure*part,origin,!offset,reduced);
        }
        if(live.rainbow)rainbow(ctx,w,h,t,live.rainbow,origin);
        if(field&&(period==='night'||period==='dusk')){
            fireflies(ctx,w,h,t,light,origin,density*(wet ? .42 : 1)*(period==='night'?1:.5));
        }
        if(weather==='storm'&&!reduced)lightning(ctx,w,h,clock?.seconds??(t%29.75),exposure);
        ctx.restore();
    }
    root.PixelWeatherFx=Object.freeze({draw,piece});
})(window);
