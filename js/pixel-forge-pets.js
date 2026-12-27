// 像素版特效 P06：12 隻寵物與靈獸的 24 招技能與 12 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.tube)return;
const {TEXEL}=F,{tint,P,S,clamp,seeded,noise,Layer,halo,shard,line,bolt,rock,sparks,gather,star,dust,lerp,rays,lens,wave,motes,chips,ribbon,ellipse,arc,plate,shape,flames,cloud,chain,glyph,flare,tube,gem,eye,beast}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,exp}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,env=(a,i,o,d=.2)=>S((a-i)/.14)*(1-S((a-o)/d)),beat=(a,at,w=.2)=>a<at?0:exp(-(a-at)/w*2.2);
const ball=(g,x,y,r,p,k=1)=>shape(g,x,y,[-r-1,-r-1,r+1,r+1],0,(u,v)=>{const d=hypot(u,v)/r;return d<1?p[hypot(u+r*.3,v+r*.3)<r*.36?6:d<.62?5:d<.85?4:3]:0},p[0],k);
// 飛行物：q 為進度，curve 由施術者到目標，拖一條尾光
const shot=(b,f,curve,q,r,p,tail=.3)=>{if(q<=0||q>=1)return;ribbon(b,f,u=>[...curve(u),true],max(0,q-tail),q,r*1.5,p,40);ball(f,...curve(q),r,p)};
const hit=(b,f,x,y,h,p,r,seed,n=34)=>{if(h<0||h>.6)return;halo(b,x,y,r*1.25,p,1.1*(1-h/.42));flare(f,x,y,r*.85,p,h,seed%9+1,.2);if(h<.17)ball(f,x,y,r*.2*(1-(h/.17)**2)+1,[p[4],p[4],p[5],p[5],p[6],p[6],p[6]]);if(h<.2)ellipse(b,x,y,8+h*r*3,8+h*r*2.8,tint(p,1.5-h*6),4,1,0);sparks(f,seed,n,x,y,h,r*3,p,90,.38)};
// 光束：由起點一路亮到終點，內白外彩
const beam=(g,x0,y0,x1,y1,w,p,k,head=1)=>{const L=hypot(x1-x0,y1-y0),an=atan2(y1-y0,x1-x0);shape(g,x0,y0,[0,-w-1,L*head,w+1],an,(u,v)=>{const e=abs(v)/w;return u<0||u>L*head||e>1?0:p[e<.34?6:e<.66?5:e<.88?4:3]},p[1],k)};
const cone=(g,x0,y0,x1,y1,w,p,head,tail,t)=>{const dx=x1-x0,dy=y1-y0,L=hypot(dx,dy),ux=dx/L,uy=dy/L,M=w*1.7+10;g.shade(min(x0,x1)-M,min(y0,y1)-M,max(x0,x1)+M,max(y0,y1)+M,p,(i,j)=>{const u=((i-x0)*ux+(j-y0)*uy)/L,v=(j-y0)*ux-(i-x0)*uy;if(u<tail||u>head)return 0;const n=noise(u*150-t*420,v*3.4+600),m=noise(u*60-t*260,v*1.5+200),cap=Math.sqrt(clamp((head-u)/.24)),W=(2.5+w*u**.85)*cap*(.62+.75*m);const e=abs(v+sin(u*11-t*24)*4*u)/max(.6,W);return e<1?1.16-e*.72-u*.2-(1-n)*.42*u-max(0,(tail+.14-u)/.14)*.6:0},.12,.05)};
const missile=(g,x,y,an,k=1)=>shape(g,x,y,[-6,-13,6,12],an,(u,v)=>{const A=abs(u);if(v<-5)return A<4*(1-((-v-5)/8)**2)?P.fire[u<0?4:3]:0;if(v<6)return A<4?v>-3&&v<-1?P.gold[4]:P.teal[u<-1?5:u<2?4:2]:0;return v<11&&A<6&&A>1.4?P.gold[u<0?4:2]:0},P.teal[0],k);
const crescent=(g,x,y,r,an,p,k)=>shape(g,x,y,[-r,-r,r,r],an,(u,v)=>{const d=hypot(u,v),e=hypot(u+r*.42,v);if(d>r-1||e<r*.98)return 0;return p[d>r-3.4?6:d>r-7?5:3]},p[0],k);

const SKILL={},NORMAL={},add=(id,n,art)=>SKILL['pet/'+id+'/'+n]=Object.assign(art,{id}),hitting=(id,art)=>NORMAL[id]=Object.assign(art,{id});

// ======== 幼龍 ========
// 小火花：一粒火星蹦跳過去，爆成細碎火豆
add('drake_hatchling',0,{paint(b,f,{a,px,hy,sx,sy}){
 const y=hy-40,mid=[lerp(sx,px,.62),hy-6],q=(a+.5)/.5;
 const c=u=>u<.62?[lerp(sx,mid[0],u/.62),lerp(sy,mid[1],u/.62)-sin(u/.62*PI)*34]:[lerp(mid[0],px,(u-.62)/.38),lerp(mid[1],y,(u-.62)/.38)-sin((u-.62)/.38*PI)*26];
 shot(b,f,c,q,4.5+sin(a*60),P.fire,.2);if(a<-.36)halo(b,sx,sy,22,P.fire,1-(a+.6)/.3);const m=a+.19;if(m>0&&m<.3){sparks(f,900,12,...mid,m,100,P.fire,160,.28,-2.7,-.4);ellipse(b,...mid,5+m*80,2+m*20,tint(P.fire,1.2-m*4),2,1,0)}
 hit(b,f,px,y,a,P.fire,44,901,22);for(let i=0;i<7;i++){const h=a-.05-i*.045,r=seeded(i+902),x=px+(r()-.5)*74,Y=y+(r()-.6)*56;if(h>0&&h<.2){flare(f,x,Y,15,i%2?P.gold:P.fire,h,i+1,.17);sparks(f,903+i,6,x,Y,h,90,P.fire,90,.18)}}
}});
hitting('drake_hatchling',{paint(b,f,{a,px,hy,sx,sy}){ // 幼龍吐燄：鼓起一口金焰，落點蹦出三枚小火星
 const y=hy-38;shot(b,f,u=>[lerp(sx,px,u),lerp(sy,y,u)-sin(u*PI)*22],(a+.36)/.36,8,P.fire,.34);if(a<-.28)ball(f,sx,sy,3+(a+.4)*45,P.gold,S((a+.4)/.05));
 if(a>=0){const k=1-S((a-.16)/.24);halo(b,px,y,54,P.fire,k);flames(b,px-26,px+26,hy+4,40*out(a/.08),a*1.4,k);for(let i=0;i<3;i++){const h=a-.02,n=-2.5+i*.95,X=px+cos(n)*150*h,Y=y+sin(n)*130*h+260*h*h;if(h>0&&h<.38)shot(b,f,u=>[lerp(px,X,u),lerp(y,Y,u)],.99,5.5*(1-h/.5),P.fire,.4)}hit(b,f,px,y,a,P.fire,42,943,16)}
}});
// ======== 飛龍 ========
// 烈焰噴射：扇形龍息由細轉寬，白熱火舌捲過
add('wyvern',0,{beast:(a,A)=>[{x:A.sx-6,y:A.sy+30,size:74,k:.0,color:'',front:false}],paint(b,f,{a,px,hy,sx,sy,t}){
 const y=hy-42,hd=out((a+.36)/.36)*1.12,tl=S((a-.16)/.34)*1.1;if(a>-.36&&tl<1.05){cone(b,sx,sy,px+40,y,46,P.fire,hd,tl,t);cone(f,sx,sy,px+30,y+4,20,P.gold,hd*.96,tl,t+.3)}
 gather(f,sx,sy,a+.6,.3,P.fire,905,22,40);if(a>=0){const k=1-S((a-.34)/.26);halo(b,px,y,82,P.fire,k);flames(b,px-44,px+44,hy+5,72*out(a/.14),t*1.4,k);flames(f,px-30,px+30,hy+7,30*out(a/.14),t*1.6+2,k);sparks(f,906,44,px,y,a,240,P.fire,-60,.46,-1.4,.9)}
}});
// 龍之咆哮：飛龍現身張口，弧形聲浪一道道推過敵人
add('wyvern',1,{beast:a=>[{x:F.petX-104,y:F.petY+2-4*sin(a*30)*beat(a,-.3,.5),size:98+10*S((a+.4)/.12),k:.92*env(a,-.6,.3,.24),color:'rgba(255,120,40,.2)',front:true}],paint(b,f,{a,px,hy}){
 const y=hy-48,x0=px-62;for(let i=0;i<5;i++){const h=a+.3-i*.1;if(h<0||h>.44)continue;const R=18+h*250,k=1-S((h-.22)/.2);shape(i%2?b:f,x0,y,[0,-R,R+1,R],0,(u,v)=>{const d=hypot(u,v*1.15),an=abs(atan2(v,u));return u>0&&an<.62&&d<R&&d>R-7*(1-(an/.66)**2)?P.scale[d>R-2?6:d>R-4?5:3]:0},P.scale[0],k)}
 for(let i=0;i<3;i++)dust(b,px-30+i*34,hy+5,28,18+i*4,a+.12-i*.07,80+i,.5);if(a>=0){halo(b,px,y,66,P.fire,.8*(1-a/.4));sparks(f,908,36,px-10,y,a,280,P.scale,30,.4,-.6,.6)}
}});
hitting('wyvern',{paint(b,f,{a,px,hy,sx,sy}){ // 飛翼破風：兩道翼形風刃一高一低
 for(const [i,d] of [0,.09].entries()){const q=(a+.36-d)/.36,Y=hy-(i?24:62);if(q>0&&q<1.35){const x=lerp(sx,px,q),y=lerp(sy,Y,min(1,q)),k=1-S((q-1.05)/.28);crescent(f,x,y,21,atan2(Y-sy,px-sx)*(1-min(1,q)),i?P.wind:P.scale,k);for(const o of [-11,0,11])ribbon(b,f,u=>[x-10-(1-u)*64,y+o*(.4+.6*u)+(1-u)*6,false],0,1,4,tint(i?P.wind:P.scale,k*.8),24)}const h=a-d;if(h>=0&&h<.34){lens(f,px,Y,62,6,i?P.wind:P.gold,h,.24,i?.2:-.2);sparks(f,910+i,24,px,Y,h,230,i?P.wind:P.scale,40,.32,-.8,.8)}}
}});
// ======== 巨龍 ========
// 煉獄火海：地裂沿敵腳蔓延，熔岩火浪往兩側湧
add('elder_dragon',0,{paint(b,f,{a,t,px,hy}){
 const g=out((a+.5)/.5),k=1-S((a-.36)/.26),r=seeded(914),pts=[];for(let i=0;i<=14;i++)pts.push([px-88+i*12.6,hy+4+(r()-.5)*9]);const n0=7-7*g,n1=7+7*g,cr=pts.filter((_,i)=>i>=n0&&i<=n1);
 if(cr.length>1&&k>.08){halo(b,px,hy+4,88*g,P.fire,.7*k);flames(b,cr[0][0]+8,cr[cr.length-1][0]-8,hy+5,20*g,t*1.3,k);for(let i=1;i<cr.length;i++){const m=pts.indexOf(cr[i]),z=1-abs(m-7.5)/7.5;line(f,[cr[i-1],cr[i]],Math.round(3+z*6),tint(P.earth,k)[0])}for(let i=1;i<cr.length;i++){const m=pts.indexOf(cr[i]),z=1-abs(m-7.5)/7.5;if(z>.1)line(f,[cr[i-1],cr[i]],Math.round(1+z*4),tint(P.fire,k)[3]);if(z>.35)line(f,[cr[i-1],cr[i]],Math.round(z*2),tint(P.fire,k)[6])}for(const i of [3,6,9,11])if(i>=n0&&i<=n1){const [x,y]=pts[i];line(f,[[x,y],[x+(i%2?7:-9),y+9]],3,tint(P.earth,k)[0])}}
 if(a>-.06){const h=a+.06;halo(b,px,hy-20,100,P.fire,k);for(const s of [-1,1]){const w=out(h/.4)*86+6;flames(b,min(px,px+s*w)-8,max(px,px+s*w)+8,hy+4,64*out(h/.12)*(1-.3*h),t*1.2+s,k);flames(f,min(px,px+s*w*.8),max(px,px+s*w*.8),hy+7,26*out(h/.12),t*1.5+s+2,k,P.gold)}chips(f,px,hy-4,a,12,916,P.earth,P.earth[0],1.2);sparks(f,917,46,px,hy-6,h,260,P.fire,230,.5,-2.7,-.4)}
}});
// 上古龍威：巨龍身影放大壓來，陰影蓋住敵人，護甲龜裂下沉
add('elder_dragon',1,{beast:a=>[{x:F.petX+4,y:F.petY+6,size:112+58*out((a+.55)/.5),k:.86*env(a,-.58,.36,.24),color:'rgba(20,60,96,.42)'}],paint(b,f,{a,px,hy}){
 const k=env(a,-.5,.38,.22),q=out((a+.5)/.45);shape(b,px,hy+3,[-72*q-1,-15,72*q+1,15],0,(u,v)=>hypot(u/(72*q),v/14)<1?P.xuan[0]:0,0,.62*k);
 for(let i=0;i<3;i++){const h=a+.14-i*.1;if(h>0&&h<.42)ellipse(f,px,hy-88+h*190,58-h*24,13-h*6,tint(P.ice,1.3-h*2.8),4,1,0)}
 if(a>=0){for(let i=0;i<4;i++){const z=a*(60+i*16),K=1-S((a-.32)/.22);plate(f,px-30+i*20,hy-56+(i%2)*14+z*.5+a*a*60,11,.8,P.xuan,beat(a,0,.12),K,(i-1.5)*a*1.6)}wave(b,px,hy+4,112,P.ice,a,.44,.26);dust(b,px,hy+6,66,20,a,84,.55);chips(f,px,hy-40,a,10,918,P.xuan,P.xuan[0],.9)}
}});
hitting('elder_dragon',{beast:a=>[{x:F.petX-4,y:F.petY-8-46*out((a+.36)/.36),size:84,k:.9*env(a,-.4,.08,.2),color:'rgba(80,190,230,.22)'}],paint(b,f,{a,px,hy}){ // 蒼龍盤雷：龍沿雲帶盤升，雷由雙角落下
 const q=clamp((a+.38)/.38),k=1-S((a-.08)/.22);ribbon(b,f,u=>{const n=u*TAU*1.3+1;return [px+cos(n)*(42-u*14),hy-2-u*104,sin(n)>0]},max(0,q-.7),q,7,tint(P.air,k),70);for(const s of [-1,1])cloud(b,px+s*22,hy-112,.42,k*q,920+s);
 if(a>=-.03){const n=floor(a*30);if(a<.18)for(const s of [-1,1])bolt(f,[[px+s*17,hy-112],[px-s*8,hy-70],[px+s*3,hy-2]],921+n+s,a<.08?3:1);hit(b,f,px,hy-34,a,P.bolt,58,923);wave(b,px,hy+3,74,P.bolt,a,.36,.26)}
}});
// ======== 龍神 ========
// 煉獄火海：炎日裂開，流火如雨落成金焰之海
add('dragon_god',0,{paint(b,f,{a,t,px,hy}){
 const X=px,Y=hy-128,s=S((a+.6)/.24)*(1-S((a-.1)/.25)),k=1-S((a-.4)/.24);if(s>.06){halo(b,X,Y,56,P.fire,s);ball(b,X,Y,19*s,P.fire);if(a>-.36)line(b,[[X-14,Y-6],[X-4,Y+2],[X+3,Y-4],[X+14,Y+7]].map(p=>[X+(p[0]-X)*s,p[1]]),2,P.fire[0]);rays(b,X,Y,62,P.gold,s*.9,12,a)}
 for(let i=0;i<11;i++){const at=-.24+i*.05,q=(a-at+.2)/.2,x=px-62+(i*37%11)*12.4;if(q>0&&q<1)shot(b,f,u=>[lerp(X+(x-X)*.2-14,x,u),lerp(Y,hy,u*u)],q,4+i%3,i%3?P.fire:P.gold,.4);const h=a-at;if(h>0&&h<.3){sparks(f,925+i,8,x,hy,h,140,P.fire,200,.26,-2.7,-.4)}}
 if(a>-.12&&k>.08){const g=out((a+.12)/.3);halo(b,px,hy-20,96,P.fire,g*k);flames(b,px-80*g,px+80*g,hy+4,58*g,t*1.1,k,P.fire);flames(f,px-64*g,px+64*g,hy+7,27*g,t*1.3+2,k,P.gold)}
}});
// 上古龍威：金龍盤身俯視，一層層金色威壓自天落下
add('dragon_god',1,{beast:a=>[{x:F.petX,y:F.petY-30-8*S((a+.5)/.4),size:138,k:.9*env(a,-.58,.36,.24),color:'rgba(255,214,90,.34)'}],paint(b,f,{a,px,hy}){
 const k=env(a,-.3,.36,.24),p=out((a+.2)/.2);halo(b,px,hy-100,70,P.gold,.7*env(a,-.55,.3));
 for(let i=0;i<4;i++){const q=clamp((a+.34-i*.08)/.26);if(q>0&&k>.08)arc(b,f,px,lerp(hy-124,hy-4-i*17,q*q),46-i*3,.22,0,TAU,4,P.gold,k*(1-.12*i))}
 for(let i=0;i<6;i++){const q=clamp((a+.28-(i*5%6)*.03)/.24),x=px-45+i*18;if(q>0&&q<1){const y=lerp(hy-124,hy-10,q*q);ribbon(b,f,u=>[x,y-10-(1-u)*34*q,true],0,1,5,P.gold,14);plate(f,x,y,8,.8,P.gold,.6,S(q*6))}}
 if(a>=0){halo(b,px,hy-30,80,P.gold,1-a/.4);wave(b,px,hy+4,120,P.gold,a,.44,.26);wave(b,px,hy+4,82,P.holy,a-.08,.4,.26);dust(b,px,hy+7,70,18,a,86,.5);chips(f,px,hy,a,9,935,P.earth,P.earth[0],.9);sparks(f,936,34,px,hy-8,a,220,P.gold,120,.4,-3.1,0)}
}});
// 星辰寂滅：星宿被暗星一顆顆吞沒，歸寂後只剩一線白芒
add('dragon_god',2,{paint(b,f,{a,px,hy}){
 const y=hy-50,r=a<-.05?22*S((a+.6)/.3):22*(1-S((a+.05)/.05));halo(b,px,y,72,P.mind,(a<0?.8:.8*(1-a/.3))*S((a+.6)/.2));
 for(let i=0;i<13;i++){const q=clamp((a+.58-i*.02)/.36),n=i*2.4+q*2.6,R=(46+i%4*13)*(1-q*q),x=px+cos(n)*R,Y=y+sin(n)*R*.72;if(q<1&&a<0){ribbon(b,f,u=>{const e=max(0,q-.14*(1-u)),N=i*2.4+e*2.6,L=(46+i%4*13)*(1-e*e);return [px+cos(N)*L,y+sin(N)*L*.72,true]},0,1,3,i%3?P.mind:P.gold,14);star(f,x,Y,(9+i%3*2)*S((a+.62)/.1),i%3?P.mind:P.gold,2.4)}}
 if(r>2){shape(f,px,y,[-r-4,-r-4,r+4,r+4],0,(u,v)=>{const d=hypot(u,v);return d<r?P.void[0]:d<r+2.6?P.mind[noise(atan2(v,u)*20+90,a*90+80)>.5?6:4]:0},0)}
 if(a>=.06){const h=a-.06,k=1-S((h-.2)/.3);lens(f,px,y,150,5,P.holy,h,.5);lens(f,px,y,64,14,P.mind,h,.2);if(h<.34)ellipse(b,px,y,6+h*330,3+h*60,tint(P.holy,1.3-h*3.8),3,1,0);sparks(f,940,40,px,y,h,260,P.mind,0,.4);if(k>.1)halo(b,px,y,60,P.holy,k*.7)}
}});
hitting('dragon_god',{paint(b,f,{a,px,hy}){ // 龍神鎮珠：雙角拱起金珠，珠落雲開
 const k=env(a,-.4,.12,.2),y=a<-.14?hy-104:lerp(hy-104,hy-26,clamp((a+.14)/.14)**2),u0=1-S((a+.14)/.1);
 if(k>.08&&a<.02)for(const s of [-1,1])tube(b,u=>[px+s*(7+18*sin(u*2.4)),hy-88-u*34],u=>4.4*(1-u*.8),P.gold,k*u0);
 if(k>.08&&a<.1){halo(b,px,y,34,P.gold,k);ball(f,px,y,12,P.gold,k)}
 if(a>=0){hit(b,f,px,hy-26,a,P.gold,58,942);wave(b,px,hy+3,92,P.gold,a,.4,.26);const q=out(a/.26),K=1-S((a-.14)/.24);for(const s of [-1,1])for(let i=0;i<2;i++)tube(f,u=>{const n=u*4.6;return [px+s*(18+q*36-i*20+cos(n)*9*(1-u*.6)),hy-4-i*9+sin(n)*8*(1-u*.6)]},u=>3.4*(1-u*.5),P.holy,K)}
}});
// ======== 靈眼傀儡 ========
const iris=(g,x,y,r,open,p,k)=>{for(let i=0;i<6;i++){const n=i*TAU/6+open*1.1;shape(g,x+cos(n)*r*(.5+.5*open),y+sin(n)*r*(.5+.5*open),[-r*.62,-r*.3,r*.62,r*.3],n+1.1,(u,v)=>{const e=abs(u)/(r*.6);return e<1&&abs(v)<r*.27*(1-e*e*.7)?P.brass[v<0?5:3]:0},P.brass[0],k)}if(open>.2)ball(g,x,y,r*.4*open,p,k)};
// 靈光射擊：靈眼校準後射出一束纖細青光
add('scout_drone',0,{paint(b,f,{a,px,hy,sx,sy}){
 const x=lerp(sx,px,.14),Y=lerp(sy,hy-44,.14),y=hy-44,k=env(a,-.58,.3,.22),o=S((a+.4)/.3);if(k>.08)iris(f,x,Y,13,o,P.jade,k);if(a<0)halo(b,x,Y,18+22*o,P.jade,o);gather(f,x,Y,a+.5,.44,P.jade,944,26,44);
 const w=a<-.03?0:a<.2?5.5+sin(a*90):5.5*(1-S((a-.2)/.16));if(w>.7)beam(f,x+6,Y,px+4,y,w,P.jade,1,clamp((a+.03)/.04));
 if(a>=0){hit(b,f,px,y,a,P.jade,60,945,42);if(a>.1&&a<.5)for(let i=0;i<3;i++){const h=a-.1-i*.06;if(h>0)ellipse(b,px,y,6+h*110,14+h*170,tint(P.jade,1-h*3),2,1,0)}}
}});
hitting('scout_drone',{paint(b,f,{a,px,hy,sx,sy}){ // 靈眼點射：銅鏡片旋開，綠光連點三發
 const y=hy-44,x=lerp(sx,px,.16),Y=lerp(sy,y,.16);iris(f,x,Y,9,S((a+.38)/.18),P.jade,env(a,-.4,.14,.16));
 for(let i=0;i<3;i++){const d=(i-1)*.08,T=[px+[-14,10,0][i],y+[-12,4,18][i]],q=(a-d+.18)/.18;if(q>0&&q<1){const e=max(0,q-.34);line(f,[[lerp(x,T[0],e),lerp(Y,T[1],e)],[lerp(x,T[0],q),lerp(Y,T[1],q)]],5,P.jade[2]);line(f,[[lerp(x,T[0],e),lerp(Y,T[1],e)],[lerp(x,T[0],q),lerp(Y,T[1],q)]],3,P.jade[5])}hit(b,f,...T,a-d,P.jade,30,947+i,14)}
}});
// ======== 戰甲傀儡 ========
// 靈彈連射：三顆靈彈錯開軌跡，連中三次
add('assault_mech',0,{paint(b,f,{a,px,hy,sx,sy}){
 for(let i=0;i<3;i++){const d=(i-1)*.14,T=[px+[-12,14,0][i],hy-[60,42,26][i]],q=(a-d+.34)/.34;if(q>-.2&&q<.1)flare(f,sx,sy,20,P.teal,(q+.2)*.3,i+1,.1);shot(b,f,u=>[lerp(sx,T[0],u),lerp(sy,T[1],u)+sin(u*PI)*[-44,26,-14][i]],q,7,P.teal,.36);hit(b,f,...T,a-d,P.teal,46+i*8,950+i,26)}
}});
// 導彈齊射：雙枚導彈分走上下弧線，交叉爆破
add('assault_mech',1,{paint(b,f,{a,px,hy,sx,sy}){
 const y=hy-42;for(const [i,s] of [-1,1].entries()){const d=i*.1,q=clamp((a-d+.52)/.52),e=q*q*(1.5-.5*q),T=[px+s*-10,y+s*10],c=u=>[lerp(sx,T[0],u),lerp(sy,T[1],u)+s*sin(u*PI)*(s<0?62:34)];
  if(q>0)for(let j=0;j<9;j++){const v=e*(j/9),h=a-d+.52-v*.52,[x,Y]=c(v);if(h<.5&&v>.04)ball(b,x,Y,3+h*9,P.air,(1-h*2)*.8*(q<1?1:1-S((a-d)/.2)))}
  if(q>0&&q<1){const [x,Y]=c(e),[X,Z]=c(min(1,e+.02));ribbon(b,f,u=>[...c(max(0,e-.12*(1-u))),true],0,1,8,P.fire,20);missile(f,x,Y,atan2(X-x,-(Z-Y)))}
  const h=a-d;hit(b,f,...T,h,i?P.gold:P.fire,68,955+i,36);if(h>=0)dust(b,T[0],T[1]+16,30,26,h,88+i,.44)}
}});
hitting('assault_mech',{paint(b,f,{a,px,hy}){ // 戰甲雙鋒：左右臂刃，一刺一挑
 const y=hy-42,q=(a+.2)/.2,k=1-S((a-.02)/.14);if(a>-.3&&k>.08){const x=lerp(px-104,px-6,clamp(q)**2);shape(f,x,y+4,[-9,-52,9,12],PI/2,(u,v)=>{if(v>0)return v<9&&abs(u)<7?P.brass[u<0?5:3]:0;const w=min(6,(v+52)*.42);return abs(u)<w?P.teal[abs(u)<1.2?6:u<0?5:3]:0},P.teal[0],k*S((a+.3)/.08));for(const o of [-8,8])ribbon(b,f,u=>[x-20-(1-u)*52,y+4+o*u,false],0,1,4,tint(P.teal,k),20)}
 if(a>=0)lens(f,px,y+4,70,7,P.teal,a,.2);const h=a-.1;if(h>-.06){const c=u=>[px-34+u*62,hy+2-u*92+sin(u*PI)*20,true],e=out((h+.06)/.1);ribbon(b,f,c,max(0,h*3),e,11,tint(P.brass,1-S((h-.1)/.16)),50);ribbon(b,f,c,max(0,h*3),e,5,tint(P.teal,1-S((h-.1)/.16)),50)}
 hit(b,f,px-4,y,a,P.teal,44,958,22);hit(b,f,px+8,y-12,h,P.gold,46,959,26)
}});
// ======== 仙府守護 ========
// 靈炮轟擊：赤金炮丸高高拋落，撞碎甲片
add('fortress_golem',0,{paint(b,f,{a,px,hy,sx,sy}){
 const y=hy-34,q=(a+.42)/.42,c=u=>[lerp(sx,px,u),lerp(sy,y,u)-sin(u*PI)*84];const m=a+.44;if(m>0&&m<.3){flare(f,sx+8,sy-8,34,P.fire,m,3,.2);dust(b,sx,sy+8,24,16,m,90,.3)}
 if(q>0&&q<1){ribbon(b,f,u=>[...c(u),true],max(0,q-.4),q,13,P.fire,40);const [x,Y]=c(q);shape(f,x,Y,[-12,-12,12,12],q*5,(u,v)=>{const d=hypot(u,v);return d<11?abs(v)<2.2?P.gold[4]:P.xuan[u+v<-7?5:u+v<3?3:2]:0},P.xuan[0])}
 if(a>=0){hit(b,f,px,y,a,P.fire,92,961,56);wave(b,px,hy+4,124,P.gold,a,.46,.26);dust(b,px,hy+6,74,38,a,91,.6);chips(f,px,y,a,16,962,P.xuan,P.xuan[0],1.3);for(let i=0;i<4;i++)plate(f,px+cos(i*1.6+.5)*a*150,y-10+sin(i*1.6+.5)*a*90+a*a*120,10,.75,P.xuan,.3,1-S((a-.28)/.24),a*7+i)}
}});
// 護盾生成：厚重盾板由下升起，兩扇銅門合攏上鎖（目標是我方）
add('fortress_golem',1,{paint(b,f,{a,px,hy}){
 const k=env(a,-.56,.4,.24),up=out((a+.52)/.3),x=px+48,o=22*(1-S((a+.16)/.16));if(k<.08)return;dust(b,x,hy+6,44,14,a+.5,93,.5);halo(b,x,hy-40,62,P.gold,k*(.25+beat(a,0,.35)));
 for(const s of [-1,1])shape(f,x+s*27,hy+6-up*70,[-7,0,7,74],0,(u,v)=>v>0&&v<up*70&&abs(u)<6?v<7?P.gold[u<0?5:3]:abs((v%19)-9)<1?P.xuan[1]:P.xuan[u<-3?5:u<3?4:2]:0,P.xuan[0],k); // 兩側門柱
 for(const s of [-1,1])shape(f,x+s*o,hy+4-up*60,[-22,0,22,66],0,(u,v)=>{const U=u*s;if(U<.6||U>20||v<0||v>up*60)return 0;if(U>18||v<3)return P.gold[4];for(const q of [14,32,50])for(const r of [6,13])if(hypot(U-r,v-q)<2.6)return P.gold[hypot(U-r+.8,v-q+.8)<1.2?6:3];return P.brass[U<2?1:s<0?(v%22<1?1:3):(v%22<1?1:2)]},P.brass[0],k);
 if(a>=-.02){const h=a+.02,d=5*(1-S(h/.06));shape(f,x,hy-30-d,[-14,-14,14,14],0,(u,v)=>{const r=hypot(u,v);return r<12?r>9?P.gold[u+v<0?6:4]:r>7?P.gold[1]:P.jade[r<3?6:u+v<0?5:4]:0},P.gold[0],k);if(h<.38)ellipse(f,x,hy-30,16+h*190,16+h*190,tint(P.gold,1.4-h*3.7),4,1,0);sparks(f,964,34,x,hy-30,h,210,P.gold,110,.38);wave(b,x,hy+5,92,P.gold,h,.42,.26)}
}});
hitting('fortress_golem',{paint(b,f,{a,px,hy}){ // 仙府鳴鐘：銅鐘顯形，橫槌一敲
 const k=env(a,-.4,.16,.2),y=hy-104,sw=sin(max(0,a)*26)*.12*exp(-max(0,a)*6),m=1-clamp((a+.16)/.16)**2;if(k>.08){shape(f,px,y,[-25,-4,25,46],sw,(u,v)=>{if(v<0)return hypot(u,v)<4&&v>-4?P.brass[5]:0;const w=v<34?12+v*.18+max(0,v-24)*.35:23;if(abs(u)>w||v>40)return 0;if(v>35||abs(v-9)<1.1||abs(v-25)<1.1)return P.brass[6];if(v>11&&v<23&&abs((u+48)%12-6)<1.6&&abs(v-17)<3)return P.brass[5];return P.brass[u<-w*.45?5:u<w*.3?4:2]},P.brass[0],k);tube(f,u=>[px-31-m*36-u*42,y+26],()=>4.6,P.earth,k)}
 if(a>=0){for(let i=0;i<3;i++){const h=a-i*.07;if(h>0&&h<.38)ellipse(i%2?b:f,px,y+24+h*50,22+h*170,18+h*130,tint(P.brass,1.35-h*3.6),4-i,1,0)}lens(f,px-24,y+26,30,8,P.gold,a,.16);halo(b,px,hy-46,72,P.gold,1-a/.36);sparks(f,966,30,px,hy-44,a,190,P.gold,120,.36)}
}});
// ======== 造化核心 ========
// 靈炮轟擊：兩束星流繞行匯成青白炮核，撞開護甲
add('genesis_core',0,{paint(b,f,{a,px,hy,sx,sy}){
 const y=hy-44,mx=lerp(sx,px,.42),my=lerp(sy,y,.42)-24,q=clamp((a+.58)/.38);for(const o of [0,PI])if(a<-.1)ribbon(b,f,u=>{const e=clamp(q-.4*(1-u)),n=e*8+o,R=40*(1-e)+3;return [lerp(sx,mx,S(e))+cos(n)*R,lerp(sy,my,S(e))+sin(n)*R*.6,sin(n)>0]},0,1,6,o?P.jade:P.soul,40);
 const g=S((a+.42)/.24),z=clamp((a+.14)/.14);if(a<0&&g>0){const x=lerp(mx,px,z*z),Y=lerp(my,y,z*z);halo(b,x,Y,38*g,P.soul,g);if(z>0)ribbon(b,f,u=>[lerp(mx,x,u),lerp(my,Y,u),true],0,1,16,P.soul,30);ball(f,x,Y,13*g,P.soul);arc(b,f,x,Y,19*g,.35,a*9,a*9+4.6,2,P.jade,1)}
 if(a>=0){hit(b,f,px,y,a,P.soul,84,970,52);for(let i=0;i<5;i++){const n=i*1.257+.3;plate(f,px+cos(n)*(12+a*170),y+sin(n)*(12+a*130)+a*a*90,10,.7,P.xuan,.5,1-S((a-.24)/.24),a*6+i)}ellipse(b,px,y,10+a*150,34+a*200,tint(P.jade,1.3-a*3.4),3,1,0)}
}});
// 護盾生成：核心分出六片光板，在我方身前拼成透明護盾
add('genesis_core',1,{paint(b,f,{a,px,hy,sx,sy}){
 const x=px+24,y=hy-46,k=1-S((a-.42)/.22);halo(b,x,y,64,P.jade,(.25+.8*beat(a,0,.35))*k*S((a+.4)/.2));
 for(let i=0;i<6;i++){const q=out((a+.56-i*.045)/.32),n=i*TAU/6+PI/6;if(q<=0||k<.08)continue;const X=lerp(max(30,min(F.petW-30,sx)),x+cos(n)*25,q),Y=lerp(sy,y+sin(n)*27,q);shape(f,X,Y,[-16,-16,16,16],(1-q)*4,(u,v)=>{const m=max(abs(u)*.866+abs(v)*.5,abs(v))/14.4;if(m>1)return 0;return m>.86?P.jade[a>0&&a<.16?6:5]:abs(u+v*.6)<1.4?P.jade[5]:0},0,k*min(1,q*3));shape(f,X,Y,[-16,-16,16,16],(1-q)*4,(u,v)=>max(abs(u)*.866+abs(v)*.5,abs(v))<12.4&&abs(u+v*.6)>=1.4?P.jade[u+v<0?4:3]:0,0,k*min(1,q*3)*.42)}
 if(a>=-.03){const h=a+.03;shape(f,x,y,[-9,-9,9,9],h*2,(u,v)=>abs(u)+abs(v)<8.5?P.jade[u<0?6:5]:0,P.jade[1],k);if(h<.4)ellipse(f,x,y,44+h*110,46+h*110,tint(P.jade,1.35-h*3.4),3,1,0);sparks(f,972,30,x,y,h,190,P.jade,0,.4)}
}});
// 創世光束：造化輪於天展開，金白光柱劈下
add('genesis_core',2,{paint(b,f,{a,px,hy}){
 const Y=hy-126,k=env(a,-.6,.3,.24),o=out((a+.56)/.34);if(k>.08){arc(b,b,px,Y,46*o,.32,0,TAU,4,P.gold,k);arc(b,b,px,Y,33*o,.32,0,TAU,2,P.jade,k);for(let i=0;i<8;i++){const n=i*TAU/8+a*3;gem(b,px+cos(n)*46*o,Y+sin(n)*46*.32*o,.42,i%2?P.jade:P.gold,k)}halo(b,px,Y,56,P.gold,k)}
 const w=a<-.06?S((a+.4)/.3)*1.6:a<.26?24*out((a+.06)/.07)+sin(a*80)*1.4:24*(1-S((a-.26)/.18));if(a>-.34&&w>.8)shape(f,px,Y,[-w-5,0,w+5,hy+10-Y],0,(u,v)=>{const n=noise(u*9+300,v*1.1-a*520),e=abs(u)/(w*(.86+.24*n)),end=hy+3-Y+6*Math.sqrt(max(0,1-(u/w)**2));if(e>=1||v>end)return 0;return e>.8?P.gold[3]:e>.6?P.gold[n>.5?5:4]:e>.38?P.gold[n>.42?6:5]:n>.66?P.gold[5]:P.holy[6]},w>6?P.gold[2]:0,a<-.06?.7:1-S((a-.3)/.14));
 if(a>=0){halo(b,px,hy-30,98,P.gold,1-a/.5);wave(b,px,hy+4,128,P.gold,a,.46,.26);wave(b,px,hy+4,86,P.jade,a-.08,.4,.26);sparks(f,974,54,px,hy-4,a,270,P.gold,150,.44,-3,-.1);for(const s of [-1,1])for(let i=0;i<3;i++){const z=out(a/.36);shard(f,px+s*(14+z*(22+i*15)),hy-22-i*17+a*a*110,17,7,s*(.4+a*4),P.steel,1-S((a-.28)/.22),i,P.steel[0])}}
}});
const taiji=(g,x,y,R,n,k)=>shape(g,x,y,[-R-1,-R-1,R+1,R+1],n,(u,v)=>{const d=hypot(u,v)/R;if(d>1)return 0;if(d>.9)return P.gold[4];const A=hypot(u,v+R*.45)/R,B=hypot(u,v-R*.45)/R,l=A<.45?A>.13:B<.45?B<.13:u>0;return l?P.holy[5]:P.xuan[1]},P.gold[0],k);
hitting('genesis_core',{paint(b,f,{a,px,hy,sx,sy}){ // 造化演卦：爻片繞太極推進
 const y=hy-44,q=clamp((a+.36)/.36),e=q*q,x=lerp(sx,px,e),Y=lerp(sy,y,e)-sin(e*PI)*14,k=1-S((a-.04)/.18),R=19;if(a>-.38&&k>.08){halo(b,x,Y,46,P.gold,k*.8);for(let i=0;i<8;i++){const z=S((a+.38-i*.018)/.1),n=i*TAU/8-a*3,D=R+12+max(0,a)*150;shape(f,x+cos(n)*D,Y+sin(n)*D,[-7,-5,7,5],n+PI/2,(u,v)=>abs(u)<6&&abs(v)<4&&abs(v)%3<1.7&&!((i>>(floor((v+4)/3)))&1&&abs(u)<1.2)?P.jade[4]:0,P.jade[0],k*z)}taiji(f,x,Y,R*S((a+.34)/.12),a*7,k)}
 hit(b,f,px,y,a,P.gold,58,977)
}});
// ======== 虛空靈眼 ========
const slit=(g,x,y,s,open,w,k)=>eye(g,x,y,s,open,P.dusk,k,(u,v,d)=>abs(u)<w*(1-abs(v)/9.5)?P.dusk[0]:P.dusk[d<4?6:d<6.5?5:3]);
// 虛空凝視：虛空眼睜開，細瞳鎖定後牽回一縷氣血
add('void_gazer',0,{paint(b,f,{a,px,hy,sx,sy}){
 const Y=hy-116,k=env(a,-.58,.32,.22),o=.1+.9*S((a+.36)/.2),y=hy-44;if(k>.08){halo(b,px,Y,62,P.dusk,k);slit(f,px,Y,1.25,o,a<-.08?4:1.4,k);for(const s of [-1,1])tube(b,u=>[px+s*(30+u*17),Y-3-sin(u*PI)*13],u=>4.2*(1-u*.85),P.dusk,k)}
 if(a>-.06&&a<.2)shape(f,px,Y+7,[-22,0,22,y-Y+24],0,(u,v)=>{const w=2+v*.2,e=abs(u)/w;return v<y-Y+17+5*Math.sqrt(max(0,1-e*e))&&e<1?P.dusk[e<.35?6:e<.7?5:noise(u*9+90,v*2-a*300)>.5?4:3]:0},P.dusk[1],(1-S((a-.08)/.12))*.9);
 hit(b,f,px,y,a,P.dusk,62,980,34);const q=(a-.06)/.46;if(q>0&&q<1.3)for(const s of [-1,1])ribbon(b,f,u=>[lerp(px,sx,u),lerp(y,sy,u)-sin(u*PI)*(24+s*13),true],max(0,q-.4),min(1,q),s>0?6:4,P.blood,50);if(q>.7)halo(b,sx,sy,26,P.blood,1.4-q)
}});
hitting('void_gazer',{paint(b,f,{a,px,hy}){ // 虛瞳凝視：豎瞳睜開，瞳孔收窄刺出冷光
 const Y=hy-106,k=env(a,-.4,.12,.2),y=hy-42;if(k>.08){halo(b,px,Y,46,P.dusk,k);shape(f,px,Y,[-15,-26,15,26],0,(u,v)=>{const e=abs(v)/24,w=13*S((a+.38)/.18)*(1-e*e);if(e>1||abs(u)>w)return 0;if(abs(u)>w-1.8)return P.dusk[5];const q=(a<-.06?5:1.3)*(1-e*e*1.1);return abs(u)<q?P.dusk[0]:P.dusk[abs(u)<q+2?6:u<0?4:3]},P.dusk[0],k)}
 if(a>-.05&&a<.14){const L=clamp((a+.05)/.05);shape(f,px,Y+8,[-6,0,6,y+26-Y],0,(u,v)=>{const H=(y+22-Y)*L,w=4.6*(1-v/H);return v<H&&abs(u)<w?P.ice[abs(u)<1.4?6:5]:0},P.dusk[2],1-S((a-.06)/.08))}
 hit(b,f,px,y,a,P.dusk,50,982,26);if(a>=0)lens(f,px,y,8,58,P.ice,a,.22)
}});
// ======== 暗影獵手 ========
const claw=(b,f,x,y,h,m,n,p,L=46)=>{for(let i=0;i<n;i++){const z=h-i*.022,q=out(z/.1),k=1-S((z-.16)/.2);if(z<=0||k<.08)continue;tube(f,u=>{const e=u*q;return [x+m*(-L*.62+i*13+e*L-sin(e*PI)*9),y-L+e*L*2+i*2]},u=>max(.6,4.8*sin(PI*min(1,u*.92+.05))**.8),p,k)}};
// 暗影突襲：影子貼地鑽到敵後，黑豹撲出交錯兩爪
add('shadow_stalker',0,{beast:a=>[{x:F.petX+58-44*out((a+.2)/.2),y:F.petY+4-20*sin(clamp((a+.24)/.3)*PI),size:92,k:.95*env(a,-.3,.04,.22),color:'rgba(90,40,170,.34)',flip:true,front:true}],paint(b,f,{a,px,hy,sx,sy}){
 const q=clamp((a+.6)/.36),x=lerp(sx,px+56,q),y=lerp(sy+20,hy+5,min(1,q*1.4)),k=1-S((a+.12)/.16);if(k>.08){shape(b,x,y,[-31,-8,31,8],0,(u,v)=>hypot(u/30,v/7)<1?P.dusk[hypot(u/30,v/7)>.8?3:0]:0,0,.9*k);ribbon(b,f,u=>[lerp(max(sx,x-90),x,u),y+(1-u)*3,false],0,1,9,tint(P.dusk,k*.8),30)}
 if(a>-.24)for(let i=0;i<5;i++)ribbon(b,f,u=>[px+40+i*9+sin(u*5+i)*4,hy+4-u*(26+i%3*14),true],0,out((a+.24)/.16),5,tint(P.dusk,1-S((a+.02)/.2)),20);
 claw(b,f,px,hy-44,a+.05,-1,3,P.dusk);claw(b,f,px,hy-44,a-.07,1,3,P.dusk);hit(b,f,px,hy-44,a,P.dusk,58,985);hit(b,f,px,hy-44,a-.12,P.blood,50,986,24)
}});
// 虛空汲取：血珠沿兩股絲線逆流，在獵手身前凝成血晶
add('shadow_stalker',1,{paint(b,f,{a,px,hy,sx,sy}){
 const y=hy-44,go=clamp((a+.5)/.4),back0=1-S((a-.42)/.2);for(const s of [-1,1]){const c=u=>[lerp(sx,px,u)+sin(u*9+s)*3,lerp(sy,y,u)+s*sin(u*PI)*26,true];ribbon(b,f,c,0,go,4,tint(P.dusk,back0),60);if(a>-.06)for(let i=0;i<5;i++){const q=(a+.06-i*.075)/.36;if(q>0&&q<1)ball(f,...c(1-q*q),4.6-i*.4,P.blood)}}
 if(a>-.1){halo(b,px,y,58,P.blood,.9*(1-S((a-.2)/.3)));if(a<.34)for(let i=0;i<5;i++){const q=clamp((a+.1-i*.03)/.26),n=i*1.257+q*2.2,R=48*(1-q);if(q>0&&q<1)ribbon(b,f,u=>[px+cos(n-(1-u))*(R+(1-u)*14),y+sin(n-(1-u))*(R+(1-u)*14),i%2===0],0,1,5,P.blood,16)}}hit(b,f,px,y,a,P.dusk,44,988,22);
 const g=S((a-.2)/.24);if(g>0){halo(b,sx,sy,40*g,P.blood,back0);gem(f,sx,sy,.95*g,P.blood,back0)}gather(f,px,y,a+.44,.36,P.dusk,989,22,60)
}});
hitting('shadow_stalker',{beast(a){const q=clamp((a+.36)/.36);return [{x:F.petX-112+q*78,y:F.petY+6-(q>.45?sin((q-.45)/.55*PI*.75)*36:0),size:78,k:.95*env(a,-.4,.02,.18),color:'rgba(90,40,170,.3)',flip:false,front:true}]},paint(b,f,{a,px,hy}){ // 幽豹伏襲：伏行後躍起，由下往上撕出紫痕
 const q=clamp((a+.36)/.36);if(q<.5)dust(b,px-108+q*78,hy+6,20,9,a+.36,95,.3);const m=1-S((a+.02)/.14);if(m>.08)for(let i=0;i<3;i++)ribbon(b,f,u=>[px-132+q*84+u*30-i*7,hy+4-i*9-(q>.45?sin((q-.45)/.55*PI*.75)*30:0)*u,false],0,1,6-i,tint(P.dusk,m),26);for(let i=0;i<3;i++){const h=a+.05-i*.025,e=out(h/.11),k=1-S((h-.15)/.2);if(h>0&&k>.08)tube(f,u=>{const v=u*e;return [px-34+i*13+v*42,hy+2+i*3-v*88+sin(v*PI)*12]},u=>max(.6,4.8*sin(PI*min(1,u*.92+.05))**.8),P.dusk,k)}hit(b,f,px,hy-42,a,P.dusk,52,991,28)
}});
// ======== 深淵魔尊 ========
// 深淵波動：深紫浪峰推過敵人，紅色回流貼地退去
add('abyss_lord',0,{paint(b,f,{a,t,px,hy}){
 const q=(a+.46)/.8,x=lerp(px-120,px+70,clamp(q)),k=S((a+.5)/.12)*(1-S((a-.14)/.2));
 if(k>.08)for(const [g,o,z,s] of [[b,20,1,0],[f,0,.66,2]]){const H=70*z,p=tint(P.dusk,k),X=x-o;
  shape(g,X,hy+8,[-104,-H*1.25,46*z+8,1],0,(u,v)=>{if(v>0)return 0;
   const fr=30*z*(1-((-v)/H-.42)**2*2.2)+(-v/H>.42?((-v/H-.42)/.58)**1.6*24*z:0),bk=(u+100)/(100+26*z);if(bk<0||u>fr)return 0;
   const top=H*(bk<1?S(bk)**1.25:1)+2.4*sin(u*.17+t*11+s);if(-v>top)return 0;
   if(hypot((u-20*z)/(17*z),(v+H*.55)/(H*.2))<1)return 0; // 浪捲下的空腔
   const n=noise(u*1.4+t*60,v*2+900),foot=-2.4-2.4*sin(u*.45-t*16);if(v>foot+2.4&&n>.45)return 0;const d=min(top+v,fr-u),m=((d+n*7-t*34)%13+13)%13;return p[d<2.2||v>foot?6:d<5+n*4?5:m<2.2?5:m<5.5?4:d>H*.5?2:3]},p[0]);
  for(let i=0;i<4;i++){const h=(t*2.4+i*.25+z)%1;g.dot(X+22*z+h*26+i*4,hy+8-H*(.95-h*.7)-i*3,i%2?3:2,p[i%2?6:5])}}
 hit(b,f,px,hy-40,a,P.dusk,62,994,40);const r=(a-.16)/.4;if(r>0&&r<1.3)for(let i=0;i<4;i++)ribbon(b,f,u=>[lerp(px+44,px-120,u)+i*8,hy+1+i*4-sin(u*9+i)*3,i>1],max(0,r-.5),min(1,r),i%2?5:7,P.blood,60)
}});
// 虛空囚籠：四方鎖鏈拉緊，巨鎖落下扣住
add('abyss_lord',1,{paint(b,f,{a,px,hy}){
 const y=hy-42,k=1-S((a-.42)/.22),q=out((a+.52)/.36),tight=1-S((a+.06)/.08),J=beat(a,0,.16)*3*sin(a*70);if(k<.08)return;
 for(const [i,[u,v]] of [[-1,-1],[1,-1],[-1,1],[1,1]].entries()){const X=px+u*92,Y=v<0?hy-124:hy+14,z=clamp(q*1.1-i*.03);chain(i<2?b:f,X,Y,lerp(X,px+u*9,z),lerp(Y,y+v*9,z)+J,16*tight,P.xuan,k,1.15);shape(f,X,Y,[-7,-7,7,7],0,(m,n)=>abs(m)+abs(n)<7?P.dusk[m<0?5:3]:0,P.dusk[0],k*S((a+.58)/.08))}
 for(const Y of [-62,-20]){chain(b,px-34,hy+Y,px+34,hy+Y,-9,P.xuan,k*S((a+.1)/.1));chain(f,px-34,hy+Y,px+34,hy+Y,11,P.xuan,k*S((a+.1)/.1))}
 const d=clamp((a+.2)/.2),Y=lerp(hy-128,y,d*d)+J;shape(f,px,Y,[-17,-26,17,17],0,(u,v)=>{if(v<-3){const r=hypot(u,v+4);return v>-22&&r<15&&r>9?P.xuan[u<0?5:3]:0}if(abs(u)>14.5||v>14)return 0;if(abs(u)>12||v<0||v>11.5)return P.gold[u<0?4:2];return hypot(u,v-4)<3||abs(u)<1.4&&v>4&&v<10?P.dusk[6]:P.xuan[u<-3?4:u<4?3:2]},P.xuan[0],k*S((a+.24)/.06));
 if(a>=0){hit(b,f,px,y,a,P.dusk,58,997,30);wave(b,px,hy+4,92,P.dusk,a,.42,.26)}
}});
const soul=(g,x,y,s,an,p,k=1)=>shape(g,x,y,[-9*s,-9*s,24*s,9*s],an,(u,v)=>{u/=s;v/=s;const w=u<0?Math.sqrt(max(0,60-u*u)):7.7*(1-u/23)+sin(u*.6)*1.4;if(u<-7.7||abs(v)>w)return 0;if(hypot(u+2,v-2.8)<1.7||hypot(u+2,v+2.8)<1.7)return p[0];return p[u<-4?6:u<4?5:u<13?4:3]},p[0],k);
hitting('abyss_lord',{paint(b,f,{a,px,hy,sx,sy}){ // 魔尊御魂：四枚紫魂沿弧線輪流墜擊
 for(let i=0;i<4;i++){const d=(i-1.5)*.055,q=(a-d+.34)/.34,s=i%2?1:-1,T=[px+(i-1.5)*13,hy-58+i*9],c=u=>[lerp(sx,T[0],u)+s*sin(u*PI)*16,lerp(sy,T[1],u)-sin(u*PI)*(38+i*15)];if(q>0&&q<1){const [x,y]=c(q),[X,Y]=c(max(0,q-.04));soul(f,x,y,.86,atan2(Y-y,X-x),P.dusk);halo(b,x,y,20,P.dusk,.8)}hit(b,f,...T,a-d,P.dusk,34,1000+i,14)}
}});
// ======== 混沌奇點 ========
const hole=(b,f,x,y,r,k,n)=>{if(r<2||k<.08)return;if(r>5)for(let i=0;i<3;i++)ribbon(b,f,u=>{const m=n+i*TAU/3+u*1.9,X=cos(m)*r*(2.3-i*.22),Y=sin(m)*r*.6;return [x+X*.95-Y*.3,y+X*.3+Y*.95,sin(m)>0]},0,1,4,tint(i===1?P.teal:P.dusk,k),40);halo(b,x,y,r*2.3,P.dusk,k);shape(f,x,y,[-r-3,-r-3,r+3,r+3],0,(u,v)=>{const d=hypot(u,v);return d<r?P.void[0]:d<r+2.4?P.dusk[((atan2(v,u)+n)%TAU+TAU)%TAU<3.6?6:4]:0},0,k)};
// 深淵波動：奇點扭曲空間，偏斜的波環逐圈擴散，氣血倒捲
add('chaos_singularity',0,{paint(b,f,{a,px,hy,sx,sy}){
 const y=hy-46,k=env(a,-.54,.3,.24);hole(b,f,px,y,15*S((a+.54)/.34)*(1+.3*beat(a,0,.15)),k,a*8);gather(f,px,y,a+.5,.46,P.dusk,1005,36,82);
 for(let i=0;i<4;i++){const h=a+.02-i*.1;if(h<0||h>.4)continue;const R=16+h*190,n=.5+i*.75,K=1.3-h*3.3,p=[P.dusk,P.teal,P.dusk,P.blood][i];for(const [g,s,e] of [[b,PI,TAU],[f,0,PI]])ribbon(g,g,u=>{const m=lerp(s,e,u),c0=cos(m)*R,s0=sin(m)*R*.42;return [px+c0*cos(n)-s0*sin(n),y+c0*sin(n)+s0*cos(n),false]},0,1,5,tint(p,K),60)}
 if(a>=0)sparks(f,1006,36,px,y,a,240,P.dusk,0,.4);const q=(a-.12)/.4;if(q>0&&q<1.3)for(let i=0;i<3;i++)ribbon(b,f,u=>[lerp(px,sx,u)+sin(u*7+i*2)*7,lerp(y,sy,u)-sin(u*PI)*(10+i*14),true],max(0,q-.4),min(1,q),4,P.blood,50)
}});
// 虛空囚籠：上下晶錐對合，成封閉的八面晶牢
add('chaos_singularity',1,{paint(b,f,{a,px,hy}){
 const y=hy-44,k=1-S((a-.42)/.22),d=64*(1-S((a+.3)/.3)),R=39,H=62;if(k<.08)return;halo(b,px,y,70,P.dusk,k*(.35+.8*beat(a,0,.3)));
 for(const s of [-1,1])shape(f,px,y+s*d,[-R-1,s<0?-H-1:0,R+1,s<0?0:H+1],0,(u,v)=>{const e=abs(v)/H;if(v*s<0||e>1||abs(u)>R*(1-e))return 0;const m=lerp(-R*.28,0,e),n=lerp(R*.36,0,e);return P.dusk[u<m?5:u<n?(s<0?4:3):(s<0?3:2)]},0,k*.5*S((a+.56)/.16));
 for(const s of [-1,1])shape(f,px,y+s*d,[-R-1,s<0?-H-1:0,R+1,s<0?0:H+1],0,(u,v)=>{const e=abs(v)/H,w=R*(1-e);if(v*s<0||abs(u)>w||e>1)return 0;const m=lerp(-R*.28,0,e),n=lerp(R*.36,0,e);if(abs(u)>w-1.7||abs(v)<1.8||abs(u-m)<1||abs(u-n)<1)return P.dusk[a>0&&a<.14?6:5];return 0},0,k*S((a+.56)/.16));
 if(a>=0){for(let i=0;i<3;i++){const h=a-i*.05;if(h>0&&h<.34)star(f,px+[-30,28,4][i],y+[-20,16,-50][i],18*(1-h/.34),P.dusk,3)}lens(f,px,y,86,6,P.dusk,a,.3);if(a<.36)ellipse(b,px,y,40+a*160,16+a*70,tint(P.dusk,1.3-a*3.6),4,1,0);sparks(f,1010,34,px,y,a,210,P.dusk,60,.38)}
}});
// 混沌崩塌：碎岩與符印旋入黑核，靜一瞬後崩響
add('chaos_singularity',2,{paint(b,f,{a,px,hy,sx,sy}){
 const y=hy-48,q=clamp((a+.58)/.5),r=a<-.06?9+15*q:24*(1-S((a+.06)/.05));if(a<0)hole(b,f,px,y,r,S((a+.58)/.12),a*10);
 if(a<-.07)for(let i=0;i<14;i++){const z=clamp(q*1.35-i*.025),n=i*2.4+z*z*5,R=(62+i%4*13)*(1-z*z);if(R<r*.6||z<=0)continue;const x=px+cos(n)*R,Y=y+sin(n)*R*.62,K=S(z*6);i%3===2?gem(f,x,Y,.5,P.gold,K):shard(f,x,Y+6,13*(1-z*.5),6,n*2,i%2?P.earth:P.void,K,i,P.void[0])}
 for(let i=0;i<4;i++)if(a<-.07)ribbon(b,f,u=>{const n=i*PI/2+a*9+u*2.2,R=74*(1-u);return [px+cos(n)*R,y+sin(n)*R*.62,sin(n)>0]},0,S((a+.5)/.2),6,i%2?P.blood:P.dusk,40);
 if(a>=0){hit(b,f,px,y,a,P.dusk,104,1012,60);rays(b,px,y,120,P.dusk,1.1*(1-a/.4),15,.2);lens(f,px,y,140,9,P.holy,a,.24);const h=a-.09;if(h>0&&h<.4)ellipse(b,px,y,14+h*330,10+h*230,tint(P.blood,1.3-h*3.4),5,1,0);wave(b,px,hy+4,128,P.dusk,a,.46,.26);chips(f,px,y,a,13,1014,P.void,P.void[0],1.3);const g=(a-.2)/.34;if(g>0&&g<1.3)for(const s of [-1,1])ribbon(b,f,u=>[lerp(px,sx,u),lerp(y,sy,u)+s*sin(u*PI)*18,true],max(0,g-.4),min(1,g),5,P.blood,50)}
}});
hitting('chaos_singularity',{paint(b,f,{a,px,hy}){ // 奇點坍縮：傾斜星盤旋入一點，再迸成星芒
 const y=hy-44,q=clamp((a+.4)/.36);if(a<-.02){for(let i=0;i<4;i++)ribbon(b,f,u=>{const n=i*PI/2+q*6+u*2.4,R=64*(1-u*.8)*(1-q*q*.95),x=cos(n)*R,v=sin(n)*R*.34;return [px+x*.94-v*.34,y+x*.34+v*.94,sin(n)>0]},0,1,6*(1-q*.4),i%2?P.dusk:P.teal,40);hole(b,f,px,y,9*(1-q*.5),1,a*9)}
 if(a>=0){star(f,px,y,46*(1-a/.34),P.dusk,7);hit(b,f,px,y,a,P.dusk,64,1017,40);rays(b,px,y,78,P.teal,1-a/.3,10,.3)}
}});

Object.assign(F.kit,{ball,shot,hit,beam,cone,crescent,claw,soul});
// ---- 接回寵物繪圖入口 ----
const CX=250,HY=170,FW=430,FH=262,back=new Layer(),front=new Layer();F.petX=CX;F.petY=HY;F.petW=FW;
function run(c,art,a,sx,sy){ // 座標原點在目標胸口；sx、sy 是寵物的相對位置
 const A={a,t:a+2,px:CX,hy:HY,sx:max(12,min(FW-12,CX+sx/TEXEL)),sy:max(20,min(FH-14,HY+(sy-51)/TEXEL))},kin=art.beast?.(a,A)||[];
 back.begin(FW,FH);front.begin(FW,FH);art.paint(back,front,A);back.commit();front.commit();
 c.save();c.translate(-CX*TEXEL,51-HY*TEXEL);c.save();c.globalCompositeOperation='destination-over';for(const g of kin)if(!g.front)beast(c,art.id,g);back.blit(c);c.restore();
 for(const g of kin)if(g.front)beast(c,art.id,g);front.blit(c);c.restore();return true;
}
const byId=new Map(Object.keys(SKILL).map(k=>[root.PixelCompanionArt?.petSkill(k)?.id,SKILL[k]]));
const old=F.companion;F.companion=(c,id,t,stat,sx,sy)=>{const art=byId.get(id);return art?run(c,art,t-.61,sx,sy):old(c,id,t,stat)};
const normals=new Map(Object.keys(NORMAL).map(k=>[root.PixelNormalArt?.route('normal/pet/'+k)?.index,NORMAL[k]]));
F.petNormal=(c,index,t,front,arena)=>{const art=normals.get(index);if(!art)return false;if(!front||t<.12||t>1.03)return true;c.save();c.translate(arena.tx,arena.ty-51);run(c,art,t-.56,arena.sx??-190,arena.sy??60);c.restore();return true};
F.petNormals=normals;
})(window);
