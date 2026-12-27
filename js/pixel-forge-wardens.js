// 像素版特效 P20（一）：通用怪物與舊名錄的守山靈獸、寒冰魔君、死神使者與洞府守護者，18 招技能與 4 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；護盾、增益、減益與控制留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.windwheel)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,drop,trail,sweep,gash,curl,chain,burst,bluff,peak,xtal,rift,pike,jian,beam,eye,horn,jaws,ghostly,shade,wraithHand,scythe,trident,scimitar,broad,comber,talisman,scute,pillar,banner,dart,splash,plume,arcz,strike,spark,leaf,petal}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),ang=(x,y)=>atan2(y,x),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL[id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
P.vale=pal('0c2414 1c4c28 3c8040 78b858 b8e080 e8f8b8 fffff0');
P.snow=pal('24406c 4878a8 80b0d8 b4dcf4 dcf4fc f4fcff ffffff');
P.doom=pal('04080c 0c1c1c 143830 1c7058 4cc890 b0f8d0 f4fff8');

// ======== 守山靈獸 ========
// 鹿角：主幹外彎，四支分叉往上收尖
const antler=(g,x,y,s,m,k,p=P.aur,an=0)=>{const c=cos(an),n=sin(an),T=(u,v)=>{u*=s*m;v*=s;return [x+c*u-n*v,y+n*u+c*v]},B=u=>[5+31*sin(u*1.95),-72*u];for(const [q,U,V] of [[.2,20,-15],[.42,-13,-22],[.62,17,-20],[.8,-10,-17]]){const [X,Y]=B(q);tube(g,u=>T(X+U*u,Y+V*(u*.35+u*u*.65)),u=>max(.7,3.6*s*(1-u*.8)),p,k)}tube(g,u=>T(...B(u)),u=>max(.8,5.2*s*(1-u*.78)),p,k)};
// 鹿首正面：長吻、側耳、含光雙目
const stag=(g,x,y,s,k,p,glow)=>{for(const m of [-1,1]){antler(g,x+m*8*s,y-17*s,s*1.05,m,k,P.aur);shape(g,x+m*21*s,y-11*s,[-11*s,-7*s,11*s,7*s],m*-.42,(u,v)=>{const e=hypot(u/(10*s),v/(5*s));return e>1?0:e<.55?p[2]:p[4]},p[0],k)}shape(g,x,y,[-18*s,-26*s,18*s,37*s],0,(u,v)=>{u/=s;v/=s;const A=abs(u),w=v<-4?16*sqrt(max(0,1-((v+4)/20)**2)):v<22?lerp(16,8.5,(v+4)/26):8.5*sqrt(max(0,1-((v-22)/12)**2));if(A>w)return 0;if(abs(v-(-1+(A-9)*-.35))<2.2&&A>5&&A<13)return glow[A<10?6:5];if(v>24&&A<4.6&&v<29)return p[0];if(A<2.4&&v<20)return p[5];return p[A>w-2?2:u<0?4:3]},p[0],k)};
add('boss-mountain-01','24,30,8',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 山靈震地：巨蹄落地，地脊一節節拱起衝到對手腳下
 const X=sx-d*45,h=a+.15,c=S((a+.95)/.3)*(1-S((a+.16)/.06));if(c>.08){halo(b,X,sy-6,58,P.vale,c);for(let i=0;i<8;i++){const m=i/8*TAU+t*1.4,z=sin(m)>0;rock(z?f:b,X+cos(m)*46,sy-6+sin(m)*11-14*c-6*sin(t*5+i),4+i%3*2,t*3+i,i,P.granite,c,P.vale)}}
 if(h>=0){const z=fade(a,.3,.24);cracks(b,X,sy+8,66,out(h/.09),z,9101,P.vale);hit(b,f,X,sy+2,h,P.terra,56,9102,16);wave(b,X,sy+7,92,P.terra,h,.4,.27);dust(b,X,sy+8,52,14,h,9103,.5);for(let i=0;i<9;i++){const u=(i+.6)/9.4,r=S((h-.15*u)/.05)*(1-S((h-.15*u-.24)/.2));if(r>.06)bluff(i%2?f:b,lerp(X,px,u)+(i%2?5:-5),lerp(sy,hy,u)+(i%2?12:4),9+u*6,(20+u*34+i%2*8)*r,(i%2?.16:-.16),i+3,1,P.granite,4)}}
 if(a>=0){hit(b,f,px,hy-30,a,P.terra,92,9104,36);for(let i=0;i<7;i++){const s=(i-3)/3,g=out(a/.1)*fade(a,.32,.24);bluff(i%2?f:b,px+s*48,hy+(i%2?13:5),12,(i%2?26:70-abs(s)*18)*g,s*.42,i+13,1,P.granite,5)}cracks(b,px,hy+8,88,out(a/.1),fade(a,.4,.24),9105,P.vale);for(let i=0;i<12;i++){const v=(i-5.5)*36;rock(i%2?f:b,px+v*a,hy-24-(170+i%4*40)*a+480*a*a,5+i%3*2.2,a*9+i,i,P.granite,fade(a,.34,.2))}dust(b,px,hy+8,74,19,a,9106,.6);wave(b,px,hy+8,116,P.vale,a,.46,.27)}
});
add('boss-mountain-02','40,30,6',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 靈角衝鋒：金色枝鋒在前額成形，低頭直線頂入
 const g=S((a+.8)/.34),q=S((a+.41)/.41),r=S((a-.06)/.2),k=S((a+.8)/.14)*(1-S((a-.14)/.16)),X=lerp(sx,px+d*64,q)-d*(34+S((a+.1)/.1)*24)+d*r*16,Y=lerp(sy,hy,q)-46;if(k>.08){halo(b,X,Y,60*g,P.aur,k);if(q>.05)for(let i=0;i<5;i++)trail(b,X+d*8,Y+(i-2)*15,X+d*(24+96*q),Y+(i-2)*21,i===2?15:9,i%2?P.vale:P.aur,k*(1-r),t+i);for(const s of [-1,1])antler(s>0?f:b,X+d*16,Y+s*7,.95*g,s,k,P.aur,-d*PI/2);for(let i=0;i<6;i++){const h=mod(t*2+i/6,1);spark(f,X-d*56*h,Y+sin(i*2.4)*34*(1-h*.4),9*(1-h),P.aur,k*g)}if(q>.1&&q<.98)dust(b,X+d*52,lerp(sy,hy,q)+7,26,9,mod(a*3,.3),9111,.4)}
 if(a>=0){hit(b,f,px,hy-46,a,P.aur,94,9112,36);for(const s of [-1,1])for(let i=0;i<2;i++)gash(i?b:f,px-d*4,hy-46+s*(9+i*15),62-i*12,8,(d>0?PI:0)+s*.24,0,out((a-i*.03)/.08),P.aur,fade(a,.24,.24),false);for(let i=0;i<11;i++){const m=(i/10-.5)*2.4,v=130+i%4*40;leaf?petal(i%2?f:b,px-d*cos(m)*(18+v*a),hy-46+sin(m)*(14+v*a)+130*a*a,13,4.4,m+a*9+i,P.vale,fade(a,.34,.24)):0}wave(b,px,hy+7,108,P.aur,a,.44,.27)}
});
const cupola=(b,f,px,hy,t,k,g=1)=>{for(const [x,W,H,s,z] of [[-43,24,74,2,0],[41,25,82,5,0],[-3,35,116,8,0]])peak(b,px+x,hy+4,W*g,H*g,s,P.vale,k);const C=u=>{const m=PI+u*PI;return [px+cos(m)*63,hy+6+sin(m)*124*g,false]};ribbon(b,b,C,0,1,4.4,tint(P.aur,k),70);for(const s of [-1,1]){tube(b,u=>[px+s*(63-30*u),hy+6-u*106*g-sin(u*PI)*18],()=>1.5,P.aur,k*.8);const h=mod(t*.5+(s>0?.5:0),1);spark(b,...C(h).slice(0,2),13,P.aur,k)}for(let i=0;i<10;i++){const m=i/10*TAU+t*.35,z=sin(m)>0;gem(z?f:b,px+cos(m)*62,hy+8+sin(m)*14,.36,i%2?P.aur:P.jadef,k)}for(const s of [-1,1])peak(f,px+s*46,hy+17,17*g,27*g,s+4,P.vale,k)};
add('boss-mountain-03','8,32,16',(b,f,{a,t,px,hy,held})=>{ // 護山靈障：青山自腳下展開，金紋穹頂合攏
 if(held){halo(b,px,hy-48,60,P.vale,.35);cupola(b,f,px,hy,t,1);return}
 const g=out((a+.95)/.95),k=S((a+1)/.16)*fade(a,.68,.2);if(k>.08){halo(b,px,hy-46,76*g,P.vale,k);cupola(b,f,px,hy,t,k,g);if(a<0)for(const s of [-1,0,1])dust(b,px+s*40,hy+8,30,9,mod(a*2+1,.4),9121+s,.42)}
 if(a>=0){hit(b,f,px,hy-54,a,P.aur,64,9122,16);for(let i=0;i<2;i++)wave(b,px,hy+8,122-i*30,i?P.vale:P.aur,a-i*.08,.48,.27);for(let i=0;i<9;i++){const m=PI+(i+.5)/9*PI;star(b,px+cos(m)*66,hy+6+sin(m)*122,(17-i%3*4)*(1-S((a-.12)/.24)),P.aur,3)}}
},'shield');
const heave=(b,f,px,hy,t,k)=>{for(let j=0;j<2;j++){const R=34+j*18;ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*R,hy+8+sin(m)*R*.27+3.4*sin(m*5-t*7+j*2),sin(m)>0]},0,1,j?4:5.4,tint(j?P.terra:P.ochre,k*(j?.8:1)),60)}for(let i=0;i<9;i++){const m=i/9*TAU+.2,z=sin(m)>0,h=abs(sin(t*4.4+i*1.7));rock(z?f:b,px+cos(m)*44,hy+7+sin(m)*12-h*13,3.4+i%3*1.6,i+t*2,i,P.granite,k)}for(let i=0;i<4;i++){const h=mod(t*.8+i/4,1);tube(i%2?f:b,u=>[px+[-26,25,-17,18][i],hy-70+h*54+u*11],u=>max(.7,2.6*(1-u)),P.ochre,k*sin(h*PI))}};
add('boss-mountain-04','40,24,6',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 大地咆哮：吼聲成弧推進，腳下土浪起伏
 if(held){halo(b,px,hy-6,42,P.ochre,.35);heave(b,f,px,hy,t,1);return}
 for(let i=0;i<5;i++){const u=(a+.46-i*.085)/.42;if(u<=0||u>=1.12)continue;const X=lerp(sx-d*30,px,u),Y=lerp(sy-58,hy-48,u),R=16+52*u,k=S(u/.1)*(1-S((u-.92)/.2));ribbon(b,f,v=>{const m=v*TAU;return [X+cos(m)*R*.34,Y+sin(m)*R*.92,cos(m)*d<0]},0,1,3+3.4*u,tint(i%2?P.ochre:P.terra,k),54);const g=lerp(sy,hy,u)+8;shape(b,X,g,[-26,-16,26,5],0,(x,y)=>{const H=14*cos(x/26*PI/2)**2;return y<-H||y>4?0:y<-H+3?P.vale[4]:P.terra[y<-H*.4?4:3]},P.terra[0],k)}
 const c=S((a+.75)/.2)*(1-S((a+.05)/.1));if(c>.08)for(let i=0;i<7;i++){const h=mod(t*2.2+i/7,1),m=(i-3)*.34;tube(b,u=>[sx-d*(30+cos(m)*(12+h*30+u*13)),sy-60+sin(m)*(12+h*30+u*13)],u=>max(.7,2.8*(1-u)),P.ochre,c*sin(h*PI))}
 if(a>=0){hit(b,f,px,hy-42,a,P.ochre,86,9131,28);for(let i=0;i<3;i++)wave(b,px,hy+8,124-i*30,i%2?P.vale:P.terra,a-i*.08,.5,.28);dust(b,px,hy+8,66,17,a,9132,.55);cracks(b,px,hy+8,70,out(a/.1),fade(a,.36,.24),9133,P.terra);heave(b,f,px,hy,t,S((a-.05)/.12)*fade(a,.66,.22))}
});
add('boss-mountain-05','30,24,10',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 碎岩飛射：巨岩升空裂成五塊尖岩，交錯射入
 const X=sx-d*50,Y=sy-lerp(8,104,out((a+1.1)/.5)),k=S((a+1.1)/.14)*(1-S((a+.46)/.06)),w=S((a+.7)/.24);if(k>.08){halo(b,X,Y,50,P.vale,k*w);const J=w*2*sin(t*60);rock(f,X+J,Y,27,.2,7,P.granite,k,P.vale);for(let i=0;i<5;i++){const m=i/5*TAU+.4;tube(f,u=>[X+J+cos(m+sin(u*4)*.2)*24*u,Y+sin(m+sin(u*4)*.2)*22*u],u=>max(.6,2.4*(1-u*.6)),P.vale,w)}for(let i=0;i<7;i++){const h=mod(t*1.1+i/7,1);rock(b,X+sin(i*2.4)*38,lerp(sy+4,Y+14,h),3+i%3,h*7+i,i,P.granite,k*sin(h*PI))}}
 const s0=a+.46;if(s0>=0&&s0<.5){hit(b,f,X,Y,s0,P.vale,48,9141,18);dust(b,X,Y,30,10,s0,9142,.4)}
 for(let i=0;i<5;i++){const at=-.3+i*.075,q=S((a+.44)/(at+.44))**1.7,m=(i-2)*.62,z=S((a+.46)/.04)*(1-S((a-at-.05)/.16)),h=a-at;if(z>.08){const x0=X+d*cos(m)*22,y0=Y+(i-2)*21,tx=px-d*4,ty=hy-46+(2-i)*11,x=lerp(x0,tx,q),y=lerp(y0,ty,q)-sin(q*PI)*(i%2?26:-9),n=aim(tx-x0,ty-y0);if(q>.04&&h<.04)trail(b,x,y,lerp(x,x0,.3),lerp(y,y0,.3)-4,6,P.terra,z,t+i);xtal(f,x,y,30+i%2*6,10,n,P.granite,z);tube(f,u=>[x+sin(n)*(u*30-13),y-cos(n)*(u*30-13)+1],u=>max(.6,1.7*(1-u)),P.vale,z)}if(h>=0&&h<.4)hit(b,f,px-d*4,hy-46+(2-i)*11,h,P.terra,i===4?88:38,9143+i,i===4?32:8)}
 if(a>=0){for(let i=0;i<13;i++){const m=i*2.4,v=90+i%4*40;rock(i%2?f:b,px+cos(m)*v*a,hy-46+sin(m)*v*a*.8+300*a*a,4+i%3*2,a*9+i,i,P.granite,fade(a,.3,.22))}wave(b,px,hy+7,104,P.terra,a,.44,.27)}
});
const chorus=(b,f,px,hy,t,k,g=1,L=[1,1,1])=>{for(const [i,x,W,H] of [[0,-50,21,54],[2,50,21,54],[1,0,27,88]]){const l=L[i]*(.55+.45*max(0,sin(t*2.6-i*2.09)));peak(b,px+x,hy-(i===1?22:4)+2*sin(t*1.7+i),W*g,H*g,i*3+1,P.fane||P.vale,k);if(l>.3){const X=px+x,Y=hy-(i===1?22:4)-H*g;star(b,X,Y,17*l,P.aur,3);for(let j=0;j<2;j++){const h=mod(t*.8-i*.33+j*.5,1),r=9+h*25;tube(b,u=>{const m=PI*1.12+u*PI*.76;return [X+cos(m)*r,Y+4+sin(m)*r*.8]},u=>max(.7,2.7*sin(u*PI)),P.aur,k*(1-h))}}}for(let j=0;j<2;j++){const h=mod(t*.45+j*.5,1);ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*(56-h*14),hy+8-h*62+sin(m)*(14-h*4),sin(m)>0]},0,1,4,tint(j?P.aur:P.vale,k*sin(h*PI)),56)}};
add('boss-mountain-06','14,30,14',(b,f,{a,t,px,hy,held})=>{ // 山脈回響：三座山峰依次應鳴，回波繞身
 if(held){chorus(b,f,px,hy,t,1);return}
 const g=out((a+1.2)/.45),k=S((a+1.2)/.14)*fade(a,.68,.2);if(k>.08)chorus(b,f,px,hy,t,k,g,[0,1,2].map(i=>S((a+.75-i*.28)/.12)));
 for(let i=0;i<3;i++){const h=a+.72-i*.28,X=px+[-50,0,50][i],Y=hy-[50,96,50][i];if(h>=0&&h<.6){hit(b,f,X,Y,h,P.aur,34,9151+i,8);for(let j=0;j<2;j++)lens(b,X,Y,48-j*14,5,P.aur,h-j*.06,.24)}}
 if(a>=0){halo(b,px,hy-48,90,P.vale,1-S(a/.34));for(let i=0;i<3;i++)wave(b,px,hy+7-i*24,112-i*20,i%2?P.vale:P.aur,a-i*.07,.46,.27);for(let i=0;i<8;i++){const m=i/8*TAU;tube(sin(m)>0?f:b,u=>[px+cos(m)*(46+u*4),hy+6+sin(m)*12-(20+80*out(a/.2))*u],u=>max(.7,4.2*(1-u)),i%2?P.vale:P.aur,fade(a,.14,.28))}}
});
add('boss-mountain-07','8,34,22',(b,f,{a,t,px,hy})=>{ // 地脈復甦：地脈匯入泉眼，雙流托起靈珠落入身中
 const g=S((a+1.1)/.45),k=S((a+1.15)/.14)*fade(a,.42,.28),w=S((a+.7)/.55),r=S((a+.06)/.1),Y=lerp(hy-22,hy-114,w)+r*62;if(k>.08){for(let i=0;i<6;i++){const s=i%2?1:-1,y=hy+4+(i>>1)*5;tube(b,u=>[px+s*(96-(96-14)*g*(1-u)),y+3*sin(u*9+i)*(u)],u=>max(.7,3.6*(1-u*.7)),i%3?P.jadef:P.aur,k)}shape(b,px,hy+8,[-44,-12,44,12],0,(u,v)=>{const e=hypot(u/(42*g),v/(11*g));return e>1?0:e>.86?P.jadef[6]:mod(e*3.4-t*1.4,1)<.24?P.jadef[5]:P.jadef[e<.4?4:3]},P.jadef[0],k);
  for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*TAU*1.25+j*PI+t*3.2,R=33*(1-u*.55)*(1-r*.4);return [px+cos(m)*R,hy+4-u*(hy-Y-8),sin(m)>0]},0,w,8,tint(j?P.jadef:P.brine,k*(1-S((a-.2)/.2))),54);
  if(w>.05&&a<.12){halo(b,px,Y,36*w,P.jadef,k);ball(b,px,Y,13*w*(1-S((a-.02)/.1)),P.jadef,k);star(b,px-4,Y-5,20*w,P.jadef,3)}for(let i=0;i<9;i++){const h=mod(t*.9+i/9,1);drop(i%2?f:b,px+sin(i*2.4)*38,hy+2-h*66,.6,i%3?P.jadef:P.aur,k*sin(h*PI))}}
 if(a>=0){halo(b,px,hy-46,92,P.jadef,1-S(a/.4));for(let i=0;i<2;i++)wave(b,px,hy+7,112-i*30,i?P.aur:P.jadef,a-i*.08,.48,.27);for(let i=0;i<12;i++){const m=i/12*TAU,e=out(a/.3),z=fade(a,.34,.26);petal(sin(m)>0?f:b,px+cos(m)*(18+38*e),hy+4+sin(m)*11-(12+i%4*15)*e,16*e+3,5,m+PI/2+(cos(m)>0?-.6:.6),P.vale,z)}motes(f,9161,16,px,hy-30,42,40,a,.8,P.jadef,-70)}
});
const tether=(b,f,px,hy,t,k)=>{shape(b,px,hy+8,[-57,-16,57,16],0,(u,v)=>{const e=hypot(u/54,v/14.5),m=mod(atan2(v*3.7,u)/TAU*8+t*.16,1);if(e>1)return 0;if(e>.9)return P.vale[5];if(e>.8)return P.vale[2];return e>.5&&abs(m-.5)<(e-.5)*.9?P.aur[e>.68?4:3]:e<.46&&e>.4?P.vale[4]:0},P.vale[0],k);for(const s of [-1,1])antler(b,px+s*27,hy+4,.62,s,k*(.8+.2*sin(t*3)),P.vale);for(let i=0;i<6;i++){const h=mod(t*.75+i/6,1);tube(i%2?f:b,u=>[px+[-34,-20,-9,12,24,36][i],hy-78+h*62+u*15],u=>max(.7,3*(1-u)),P.vale,k*sin(h*PI))}};
add('boss-mountain-08','14,28,10',(b,f,{a,t,px,hy,held})=>{ // 守山威壓：巨靈鹿首俯視壓下，足下留減速環
 if(held){tether(b,f,px,hy,t,1);return}
 const g=S((a+1.05)/.35),q=S((a+.2)/.2)**1.6,k=g*fade(a,.12,.28),Y=lerp(hy-112-3*sin(t*2),hy-88,q),s=lerp(.86,1.02,q);if(k>.08){halo(b,px,Y,86,P.vale,k);stag(b,px,Y,s,k*.96,P.vale,P.aur);for(let i=0;i<8;i++){const h=mod(t*1.5+i/8,1),x=px+(i-3.5)*17;tube(i%2?f:b,u=>[x,Y+20+h*66+u*24],u=>max(.7,3.8*(1-u)),i%2?P.aur:P.vale,k*sin(h*PI)*(.4+.6*q))}}
 if(a>=0){hit(b,f,px,hy-36,a,P.vale,84,9171,26);cracks(b,px,hy+8,74,out(a/.1),fade(a,.36,.24),9172,P.vale);dust(b,px,hy+8,72,17,a,9173,.55);for(let i=0;i<2;i++)wave(b,px,hy+8,118-i*34,i?P.aur:P.vale,a-i*.07,.46,.27);tether(b,f,px,hy,t,S((a-.05)/.12)*fade(a,.66,.22))}
});
basic('守山靈獸',(b,f,{a,t,px,hy,d})=>{ // 鹿角撼岳：金色枝角自低處前頂，山形靈紋沿地脈浮起
 const g=S((a+.27)/.08),q=S((a+.15)/.15)**1.5,r=S((a-.05)/.16),k=vis(a,.15),X=px+d*(lerp(92,42,q)+r*14),Y=hy-lerp(18,40,q);if(k>.08){for(const s of [-1,1])antler(s>0?f:b,X,Y+s*5,.72*g,s,k,P.aur,-d*lerp(1.9,1.25,q));if(q>.05)for(let i=0;i<5;i++){const h=S((a+.12-i*.02)/.2);ball(b,X+d*(20+h*(30+i*7)),Y+12+(i-2)*9,3.4*(1-h*.6),i%2?P.vale:P.aur,k*(1-r))};for(let i=0;i<4;i++){const h=S((a+.2-i*.045)/.07);if(h>.2)peak(b,px+d*(78-i*23),hy+9,11,(16+i*7)*h,i+2,P.vale,k)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.aur,48,9181,18);for(const s of [-1,1])gash(f,px,hy-48+s*8,42,6,(d>0?PI:0)+s*.34+d*.3,0,out(a/.08),P.aur,1-S((a-.16)/.18),false);wave(b,px,hy+6,60,P.vale,a,.34,.28)}
});

// ======== 寒冰魔君 ========
const icevine=(b,f,px,hy,t,k,g=1)=>{for(let j=0;j<3;j++){const n0=j/3*TAU+.5,C=u=>{const m=n0+u*TAU*.95,R=36-u*15;return [px+cos(m)*R,hy+7+sin(m)*R*.27-u*34,sin(m)>0]};let q=C(0);for(let i=1;i<=18;i++){const u=i/18;if(u>g)break;const p1=C(u),z=p1[2]?f:b,A=q;tube(z,v=>[lerp(A[0],p1[0],v),lerp(A[1],p1[1],v)],()=>3.1*(1-u*.6),P.rime,k);if(i%3===1)xtal(z,p1[0]+cos(n0+u*6)*3,p1[1]-5,12-u*4,3.4,cos(n0+u*6)*.7,P.rime,k);q=p1}}};
const frostfield=(b,f,px,hy,t,k,g=1)=>{const R=82*g;shape(b,px,hy+8,[-R-1,-R*.27-1,R+1,R*.27+1],0,(u,v)=>{const m=atan2(v*3.8,u),e=hypot(u/R,v/(R*.27))+.05*sin(m*9)+.03*sin(m*17+2);if(e>1)return 0;const c=abs(noise(u*.55+80,v*2+40)-.5);return e>.92?P.snow[6]:c<.025?P.rime[2]:noise(u*.4+20,v*1.4)>.62?P.snow[5]:P.snow[4]},P.rime[1],k);for(let i=0;i<9;i++){const m=i/9*TAU+.3,z=sin(m)>0;xtal(z?f:b,px+cos(m)*R*.82,hy+5+sin(m)*R*.2,(z?19:30+i%3*7)*g,z?5:7,cos(m)*.4,P.rime,k)}for(let i=0;i<10;i++){const h=mod(t*.42+i*.37,1);spark(i%3?b:f,px+((i*37)%130-65)+sin(h*7+i)*9,hy-94+h*98,5+i%2*2,P.snow,k*sin(h*PI))}};
add('region-elite-16-skill','16,30,46',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 永凍領域：雪原自地面擴散，霜藤凍住雙足
 if(held){halo(b,px,hy-10,52,P.rime,.35);frostfield(b,f,px,hy,t,1);icevine(b,f,px,hy,t,1);return}
 const g=out((a+.85)/.8),k=S((a+.85)/.14)*fade(a,.68,.2);if(k>.08){halo(b,px,hy-22,88*g,P.rime,k*.8);frostfield(b,f,px,hy,t,k,g);if(a<0)for(let j=0;j<4;j++){const n=t*5+j*PI/2;ribbon(b,f,u=>{const m=n+u*2.1,R=(100-u*34)*g;return [px+cos(m)*R,hy-14-j*21+sin(m)*R*.24,sin(m)>0]},0,1,5,tint(j%2?P.snow:P.rime,k*S((a+.6)/.2)),30)}icevine(b,f,px,hy,t,k,S((a+.34)/.36))}
 if(a>=0){hit(b,f,px,hy-34,a,P.rime,88,9201,32);for(let i=0;i<9;i++){const s=(i-4)/4,e=out(a/.09)*fade(a,.34,.24);xtal(i%2?f:b,px+s*46,hy-(i%2?2:16),(i%2?30:66-abs(s)*18)*e,9,s*.5,P.rime,1)}for(let i=0;i<14;i++){const m=i*2.4,v=90+i%4*32;shard(i%2?f:b,px+cos(m)*v*a*1.2,hy-40+sin(m)*v*a+170*a*a,11,4.4,m+a*8,P.rime,fade(a,.3,.24),i,P.rime[0])}for(let i=0;i<2;i++)wave(b,px,hy+8,128-i*34,P.snow,a-i*.08,.48,.27)}
});
basic('寒冰魔君',(b,f,{a,t,px,hy,d})=>{ // 冰戟凝潮：三稜冰戟下壓，冰刺循地逐根隆起
 const g=S((a+.28)/.08),q=S((a+.13)/.13)**1.7,k=vis(a,.14),x=lerp(px+d*46,px+d*5,q),y=lerp(hy-104,hy-32,q),n=ang(-d*52,72);if(k>.08){halo(b,x,y,34,P.rime,k*g);if(q>.05)trail(b,x+d*18,y-26,x+d*66,y-92,15,P.rime,k*(1-S(a/.1)),t);trident(f,x,y,88*g+4,n,P.rime,k,1.25);for(let i=0;i<5;i++)xtal(i%2?f:b,px+d*(88-i*20),hy+3-(i%2?0:3),(20+i*7)*S((a+.21-i*.042)/.05),6.4,-d*.24,P.rime,k)}
 if(a>=0){hit(b,f,px,hy-42,a,P.rime,48,9211,18);for(let i=0;i<5;i++)xtal(i%2?f:b,px+(i-2)*15,hy-3-(i%2?0:7),(42-abs(i-2)*9)*out(a/.07)*(1-S((a-.18)/.16)),8,(i-2)*.24,P.rime,1);chips(f,px,hy-42,a,10,9212,P.rime,P.rime[0],1.2);wave(b,px,hy+6,56,P.snow,a,.34,.28)}
});

// ======== 死神使者 ========
// 胸口指痕：五道黑痕，邊緣透出幽綠
const brand=(g,x,y,s,k,t,q=1)=>{for(let i=0;i<5;i++){const m=(i-2)*.3+(i===0?-.42:0),L=(i===0?15:23-abs(i-2.4)*2.4)*s,c=u=>[x+sin(m)*(5+u*L),y+5*s-cos(m)*(5+u*L)];tube(g,u=>c(u*q),u=>max(.9,4*s*(1-u*.62)),[P.doom[0],P.doom[0],P.doom[1],P.doom[1],P.doom[1],P.doom[2],P.doom[3]],k,P.doom[4])}ball(g,x,y+8*s,7.4*s,[P.doom[0],P.doom[0],P.doom[0],P.doom[1],P.doom[1],P.doom[2],P.doom[3]],k)};
const wither=(b,f,px,hy,t,k,q=1)=>{brand(f,px,hy-43,.76,k,t);for(let i=0;i<6;i++){const m=[-2.5,-.7,.35,2.8,1.9,-1.8][i],L=(15+i%3*5)*q*(.9+.1*sin(t*4+i));tube(f,u=>{const n=m+sin(u*6+i)*.24;return [px+cos(n)*(9+u*L),hy-40+sin(n)*(9+u*L)]},u=>max(.6,2*(1-u)),P.doom.map((c,j)=>P.doom[min(5,j+1)]),k)}for(let i=0;i<7;i++){const h=mod(t*.5+i/7,1),x=px+[-22,14,25,-9,-28,20,3][i];shape(i%2?f:b,x+sin(h*9+i)*5,hy-52+h*56,[-5,-5,5,5],h*8+i,(u,v)=>abs(u)+abs(v)*.8<4.4?P.chert[u<0?5:3]:0,P.chert[0],k*sin(h*PI))}for(let i=0;i<4;i++){const h=mod(t*.6+i/4,1);lick(b,px+(i-1.5)*17,hy-20-h*42,15*(1-h)+4,4,0,t+i,P.doom,k*sin(h*PI))}};
add('region-elite-15-skill','4,16,14',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 死亡刻印：枯手按上胸口留下黑色指痕，護甲沿刻痕風化
 if(held){halo(b,px,hy-42,38,P.doom,.4);wither(b,f,px,hy,t,1);return}
 const q=S((a+.24)/.24)**1.8,k=S((a+.85)/.22)*(1-S((a-.05)/.14)),X=px+d*lerp(86,12,q),Y=hy-lerp(78,44,q);if(k>.08){halo(b,X,Y,48,P.doom,k);for(let i=0;i<3;i++)trail(b,X+d*20,Y+(i-1)*6,X+d*(74-abs(i-1)*12),Y-6+(i-1)*13,i===1?15:10,i===1?P.doom:P.jet,k,t+i,(i-1)*5);wraithHand(f,X+d*8,Y,1.45,aim(-d,.12),q*.2,k,P.doom);for(let i=0;i<6;i++){const h=mod(t*1.2+i/6,1);lick(b,X+d*(h*52),Y+sin(i*2.4)*22-h*16,14*(1-h)+4,4.4,d*.6,t+i,P.doom,k*sin(h*PI))}}
 if(a>=0){hit(b,f,px,hy-44,a,P.doom,82,9221,24);const z=fade(a,.66,.22);wither(b,f,px,hy,t,S((a-.04)/.06)*z,out((a-.05)/.3));for(let i=0;i<11;i++){const m=i*2.4,v=80+i%4*32;shape(i%2?f:b,px+cos(m)*(12+v*a),hy-44+sin(m)*(10+v*a)+230*a*a,[-6,-6,6,6],m+a*7,(u,w)=>abs(u)+abs(w)*.7<5.4?P.chert[u<0?5:3]:0,P.chert[0],fade(a,.3,.22))}wave(b,px,hy+7,98,P.doom,a,.44,.27)}
});
basic('死神使者',(b,f,{a,t,px,hy,d})=>{ // 引魂回鐮：長柄骨鐮回勾，帶走一縷青色魂煙
 const q=S((a+.15)/.16)**1.3,r=S((a-.02)/.18),k=vis(a,.17),n=lerp(-1.2,.42,q),X=px+d*lerp(36,24,q)+d*r*24,Y=hy-lerp(84,50,q);if(k>.08){if(q>.05)sweep(b,px+d*40,hy-40,72,24,-1.7,lerp(-1.6,1.1,q),-d,P.doom,k*(1-r*.6),1,3);scythe(f,X,Y,.86,-d*n,d,P.bone,k)}
 if(a>=0){hit(b,f,px,hy-48,a,P.doom,46,9231,14);gash(f,px,hy-48,46,8,d>0?.5:PI-.5,0,out(a/.08),P.doom,1-S((a-.16)/.18),true);const z=S(a/.05)*(1-S((a-.24)/.14));if(z>.08){const x=px+d*(8+r*44),y=hy-58-r*20;tube(b,u=>[lerp(px,x,u)+sin(u*7+t*9)*4,lerp(hy-40,y+12,u)],u=>1+4.6*u,P.ghost,z);ghostly(f,x,y,.56,z,P.ghost,t,d*.4)}wave(b,px,hy+6,54,P.doom,a,.34,.28)}
});

// ======== 洞府守護者 ========
add('boss-cavern-01','20,8,42',(b,f,{a,t,px,hy})=>{ // 洞府天雷：洞頂岩縫蓄電，紫白天雷劈落碎石
 const g=out((a+1.05)/.3),c=S((a+.8)/.7),k=S((a+1.05)/.12)*fade(a,.26,.28),T=hy-150;if(k>.08){halo(b,px,T+18,76,P.zap,k*c);for(let i=0;i<7;i++){const s=(i-3)/3,j=c*(a<0?1.4*sin(t*50+i):0);bluff(i%2?f:b,px+s*62+j,T-26+26*g,15,(50-abs(s)*22+i%2*9)*g,PI,i+5,k,P.slate)}for(let i=0;i<5;i++){const s=(i-2)*22;if(c>.1)arcz(f,px+s-9,T+4,px+s+10,T+22+i%2*7,2.6,P.zap,k*c,i,t,6)}if(a<0){ball(f,px,T+30,3+7*c+sin(t*40),P.zap,k);for(let i=0;i<5;i++){const h=mod(t*1.6+i/5,1);rock(b,px+(i-2)*23,T+24+h*h*100,2.6,h*8,i,P.slate,k*c*(1-h))}}}
 if(a>-.02){const z=1-S((a-.12)/.14);if(z>.08){strike(b,f,px,T+26,hy+3,13,P.zap,z,3,t);for(const s of [-1,1])arcz(b,px+s*10,T+30,px+s*21,hy+6,4.2,P.zap,z,s+9,t,13)}}
 if(a>=0){hit(b,f,px,hy-34,a,P.zap,100,9301,40);cracks(b,px,hy+8,84,out(a/.09),fade(a,.4,.24),9302,P.zap);for(let i=0;i<13;i++){const x=px+((i*37)%120-60),h=a*1.5-i%4*.06;if(h>0)rock(i%2?f:b,x,min(hy+7,T+20+h*h*560),5+i%3*2.6,h*6+i,i,P.slate,fade(a,.4,.22),P.zap)}for(let i=0;i<2;i++)wave(b,px,hy+8,122-i*36,P.zap,a-i*.07,.46,.27)}
});
const oculus=(g,x,y,s,o,k,t,n=0)=>eye(g,x,y,s,max(.06,o),P.jadef,k,(u,v,e)=>e>7.8?P.jadef[1]:abs(u)<lerp(3.6,1.3,n)*(1-(v/9)**2)?P.jadef[0]:e<4.4?P.jin[5]:P.jadef[mod(atan2(v,u)*4+t*2,2)<1?4:3]);
add('boss-cavern-02','6,34,20',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 靈眼射線：額前靈眼開瞳聚焦，翠光貫穿
 const o=S((a+.85)/.26),n=S((a+.45)/.4),k=S((a+.9)/.12)*(1-S((a-.32)/.16)),X=sx-d*37,Y=sy-88,go=S((a+.07)/.07),z=go*(1-S((a-.2)/.16));if(k>.08){halo(b,X,Y,60*o,P.jadef,k);for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*TAU+t*(j?-2:1.6);return [X+cos(m)*(36+j*8),Y+sin(m)*(15+j*5),sin(m)>0]},0,.72,j?2.4:3.4,tint(j?P.jin:P.jadef,k),40);if(a<0)for(let i=0;i<9;i++){const h=mod(t*1.4+i/9,1),m=i*2.4,r=(1-h)*62;tube(b,u=>[X+cos(m)*(r+u*12),Y+sin(m)*(r+u*12)*.7],u=>max(.7,2.6*(1-u)),P.jadef,k*n*sin(h*PI))}}
 if(z>.08){const x=lerp(X,px-d*3,go),y=lerp(Y,hy-48,go);beam(f,X-d*8,Y+3,x,y,11*z,P.jadef,z);for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*16-t*22+j*PI,R=15*z;return [lerp(X,x,u)+sin(m)*R*.5,lerp(Y,y,u)+sin(m)*R,cos(m)>0]},0,1,3,tint(j?P.jin:P.jadef,z),60);if(a>0)for(let i=0;i<5;i++)trail(b,px-d*8,hy-46+(i-2)*6,px-d*(48+i%2*20),hy-42+(i-2)*19,7,P.jadef,z,t+i)}
 if(k>.08)oculus(f,X,Y,.94,o*(1+.1*go),k,t,n);
 if(a>=0){hit(b,f,px,hy-48,a,P.jadef,92,9311,36);lens(f,px,hy-48,60,6,P.jadef,a,.26,PI/2);wave(b,px,hy+7,104,P.jadef,a,.44,.27)}
});
// 銅鎖：厚鎖身、鎖孔、鎖梁
const padlock=(g,x,y,s,k,op=0)=>{tube(g,u=>{const m=PI+u*PI;return [x+cos(m)*8*s,y-9*s-op*7*s+sin(m)*10*s]},()=>2.6*s,P.iron,k);shape(g,x,y,[-14*s,-11*s,14*s,13*s],0,(u,v)=>{u/=s;v/=s;const A=abs(u);if(A>12.6||abs(v)>10.4||A+abs(v)>20)return 0;if(hypot(u,v+1.6)<2.9||A<1.4&&v>0&&v<6.4)return P.jin[0];return A>10.4||abs(v)>8.4?P.jin[v<0?6:3]:P.jin[u+v<-6?5:u+v<7?4:3]},P.jin[0],k)};
const stake=(g,x,y,H,k,lit)=>{pillar(g,x,y,7,H,1,lit,k,P.slate);shape(g,x,y-H*.52,[-5,-9,5,9],0,(u,v)=>abs(u)>4||abs(v)>8?0:abs(u)<1&&abs(v)<6?P.zhu?.[3]||P.blood[3]:P.paper[5],P.paper[1],k)};
const edict=(b,f,px,hy,t,k,g=1,q=1)=>{const N=[[-52,-6,0],[52,-6,0],[-46,14,1],[46,14,1]];N.forEach(([x,y,z],i)=>{stake(z?f:b,px+x,hy+y,(z?27:36)*g,k,.6+.4*sin(t*4+i));const X=px+x,Y=hy+y-(z?22:30)*g,s=i%2?-1:1;chain(z?f:b,X,Y,lerp(X,px+s*(z?3:-4),q),lerp(Y,hy-(z?34:42),q),5-2*q+sin(t*3+i),P.iron,k,z?.92:.82)});if(q>.95)padlock(f,px,hy-33+sin(t*2.6)*.8,.78,k)};
add('boss-cavern-03','14,18,30',(b,f,{a,t,px,hy,held})=>{ // 禁制鎖鏈：四方符釘牽出玄鐵鏈，交叉扣鎖
 if(held){halo(b,px,hy-26,44,P.jin,.3);edict(b,f,px,hy,t,1);return}
 const g=S((a+.95)/.2),q=S((a+.46)/.46)**1.5,k=S((a+.98)/.1)*fade(a,.68,.2);if(k>.08){for(let i=0;i<4;i++){const h=a+.86-(i%2)*.06;if(h>=0&&h<.4){const x=px+[-52,52,-46,46][i],y=hy+[-6,-6,14,14][i];hit(b,f,x,y,h,P.jin,26,9321+i,6);dust(b,x,y+2,16,6,h,9325+i,.34)}}edict(b,f,px,hy,t,k,g,q);if(q>0&&q<1)for(let i=0;i<4;i++){const s=i%2?1:-1;star(f,px+s*lerp(50,3,q),hy-lerp(28,36,q)+(i>1?6:-6),13,P.jin,3)}}
 if(a>=0){hit(b,f,px,hy-34,a,P.jin,80,9326,26);for(let i=0;i<4;i++){const s=i%2?1:-1;lens(f,px+s*20,hy-34+(i>1?14:-14),38,4,P.silver,a,.22,(i%3?1:-1)*.7)}for(let i=0;i<2;i++)wave(b,px,hy+8,108-i*32,P.jin,a-i*.07,.44,.27)}
});
const TRI=[[1,1,1],[0,1,1],[1,0,1],[0,0,1],[1,1,0],[0,1,0],[1,0,0],[0,0,0]];
const trigram=(g,x,y,s,n,k,p)=>shape(g,x,y,[-10*s,-8*s,10*s,8*s],0,(u,v)=>{u/=s;v/=s;const j=floor((v+7)/5);if(j<0||j>2||mod(v+7,5)>3.2||abs(u)>9)return 0;return TRI[n][j]||abs(u)>1.8?p[mod(v+7,5)<1.4?6:4]:0},p[0],k);
const sanctum=(b,f,px,hy,t,k,g=1,lit=8)=>{for(const s of [-1,1])pillar(b,px+s*55,hy+3,8,104*g,1,.8,k,P.slate);if(g>.7)shape(b,px,hy-101*g,[-70,-19,70,8],0,(u,v)=>{const A=abs(u),c=(A/70)**2*9;if(v<-13-c+4||A>69-(v+13)*.35&&v<0||A>62||v>6)return A<69&&v>-15-c&&v<-8-c+4?P.jin[4]:0;if(v<-3)return P.jadef[mod(u+70,9)<2?1:v<-8?3:2];return v<-.5?P.jin[5]:P.slate[mod(u+60,20)<2?1:3]},P.slate[0],k);shape(b,px,hy+8,[-66,-18,66,18],0,(u,v)=>{const e=hypot(u/63,v/16.6);return e>1?0:e>.92?P.jin[5]:e>.86?P.jin[2]:e<.6&&e>.54?P.jadef[4]:0},P.jin[0],k);for(let i=0;i<8;i++)if(i<lit){const m=i/8*TAU+t*.22,z=sin(m)>0;trigram(z?f:b,px+cos(m)*52,hy+7+sin(m)*13,.62,i,k,i%2?P.jin:P.jadef)}for(const s of [-1,1])banner(b,px+s*36,hy+2,78,g,t+s,s,k)};
add('boss-cavern-04','18,26,18',(b,f,{a,t,px,hy,held})=>{ // 護府法陣：八卦逐爻亮起，陣旗與府門結界護身
 if(held){halo(b,px,hy-44,56,P.jin,.3);sanctum(b,f,px,hy,t,1);return}
 const g=out((a+.62)/.5),n=(a+1.1)/.115,k=S((a+1.1)/.12)*fade(a,.68,.2);if(k>.08){halo(b,px,hy-40,70*g,P.jadef,k);sanctum(b,f,px,hy,t,k,g,n);for(let i=0;i<8;i++){const h=a+1.1-i*.115,m=i/8*TAU+t*.22;if(h>0&&h<.24)star(sin(m)>0?f:b,px+cos(m)*52,hy+7+sin(m)*13,17*(1-h/.24),P.jin,3)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.jin,62,9331,14);for(let i=0;i<8;i++){const m=i/8*TAU+.2;tube(sin(m)>0?f:b,u=>[px+cos(m)*56,hy+8+sin(m)*14-u*(sin(m)>0?34:84)*out(a/.16)],u=>max(.7,4*(1-u)),i%2?P.jin:P.jadef,fade(a,.16,.28))}for(let i=0;i<2;i++)wave(b,px,hy+8,124-i*34,i?P.jadef:P.jin,a-i*.08,.48,.27)}
},'shield');
const FIVE=['jin','jadef','brine','wick','ochre'];
add('boss-cavern-05','22,16,40',(b,f,{a,t,px,hy})=>{ // 五雷連環：五行雷珠環繞，依序引雷匯向中心
 const g=out((a+1.2)/.4),k=S((a+1.2)/.14);for(let i=0;i<5;i++){const at=-.44+i*.11,h=a-at,m=i/5*TAU+max(0,-a)*2.6-PI/2,z=sin(m)>0,x=px+cos(m)*62*g,y=hy-112+sin(m)*17,p=P[FIVE[i]],q=k*(1-S((h-.08)/.1));if(q>.08){halo(b,x,y,26,p,q);ball(z?f:b,x,y,9*g+1.4*sin(t*20+i),p,q);for(let j=0;j<2;j++)arcz(z?f:b,x,y,x+cos(t*9+j*3+i)*17,y+sin(t*9+j*3+i)*15,2.4,p,q,i*3+j,t,5)}if(h>=0&&h<.24){const Z=1-S((h-.09)/.12);arcz(f,x,y,px+(i-2)*4*(i<4?1:0),hy-40,i===4?10:6.6,p,Z,i+2,t,12);arcz(b,x,y,px+(i-2)*13,hy+4,3.6,p,Z,i+12,t,10)}if(h>=0&&h<.6)hit(b,f,px+(i-2)*(i<4?9:0),hy-42+(i%2?9:-7)*(i<4?1:0),h,p,i===4?98:46,9341+i,i===4?36:10)}
 if(a>=0){for(let i=0;i<10;i++){const m=i/10*TAU,e=out(a/.12);arcz(i%2?f:b,px+cos(m)*12,hy-44+sin(m)*11,px+cos(m)*(28+42*e),hy-44+sin(m)*(24+36*e),3.4,P[FIVE[i%5]],fade(a,.16,.22),i+20,t,9)}for(let i=0;i<3;i++)wave(b,px,hy+8,126-i*30,P[FIVE[i+1]],a-i*.06,.46,.27)}
});
const flaw=(b,f,px,hy,t,k,q=1)=>{const X=px+7,Y=hy-35;for(let i=0;i<5;i++){const m=[-2.2,-.6,.5,1.7,2.9][i],L=(13+i%2*7)*q;tube(f,u=>{const n=m+.3*sin(u*7+i);return [X+cos(n)*u*L,Y+sin(n)*u*L]},u=>max(.6,2.3*(1-u)),P.jadef,k)}gem(f,X,Y,.42+.06*sin(t*7),P.jin,k,t*.6);spark(f,X,Y,11+4*sin(t*7),P.jin,k);const h=mod(t*.42,1);ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*33,hy-82+h*86+sin(m)*7,sin(m)>0]},0,1,2.8,tint(P.jadef,k*sin(h*PI)),40);for(const [x,y,L,n] of [[-17,-58,12,.4],[16,-60,11,-.4],[-12,-26,12,1.2],[13,-14,10,-1.1]])tube(f,u=>[px+x+cos(n)*(u-.5)*L,hy+y+sin(n)*(u-.5)*L],u=>max(.6,1.5*sin(u*PI)),P.jadef,k*(.55+.45*sin(t*3+x)))};
add('boss-cavern-06','8,28,20',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 洞察破綻：目光掃過，甲縫逐條亮起，定在最弱一點
 if(held){flaw(b,f,px,hy,t,1);return}
 const o=S((a+.95)/.2),q=S((a+.72)/.56),k=S((a+.95)/.12)*(1-S((a-.14)/.16)),X=sx-d*34,Y=sy-88,y=lerp(hy-88,hy+4,q<.5?q*2:2-q*2);if(k>.08){halo(b,X,Y,40,P.jadef,k);oculus(b,X,Y,.72,o,k,t,S((a+.2)/.2));if(q>0&&a<.03){shape(b,(X+px)/2,0,[-abs(X-px)/2-34,min(Y,hy-90)-4,abs(X-px)/2+34,hy+12],0,(u,v)=>{const w=((X-px)/2*d-u*d)/abs(X-px);if(w<0||w>1)return 0;const c=lerp(Y,y,w),W=w*w*6+1;return abs(v-c)<W&&noise(u*.7+t*60,v*2)>.36?P.jadef[abs(v-c)<W*.4?5:3]:0},0,k*.8);for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*(35+j*4),y+sin(m)*8+j*5,sin(m)>0]},0,1,j?2.2:4.6,tint(j?P.jin:P.jadef,k),44)}
  for(const [i,x,Y1,L,n] of [[0,-17,-58,14,.4],[1,16,-60,13,-.4],[2,-12,-26,14,1.2],[3,13,-14,12,-1.1]]){const z=S((a+.52-i*.1)/.06);if(z>.05){tube(f,u=>[px+x+cos(n)*(u-.5)*L,hy+Y1+sin(n)*(u-.5)*L],u=>max(.7,2.2*sin(u*PI)),P.jadef,k*z);if(a+.52-i*.1<.2)spark(f,px+x,hy+Y1,14*(1-S((a+.42-i*.1)/.1)),P.jadef)}}}
 if(a>=0){hit(b,f,px+7,hy-35,a,P.jadef,78,9351,24);for(let i=0;i<4;i++)lens(f,px+7,hy-35,58-i%2*18,4,i%2?P.jin:P.jadef,a,.26,i*PI/4+.2);wave(b,px,hy+7,96,P.jadef,a,.44,.27);flaw(b,f,px,hy,t,S((a-.04)/.1)*fade(a,.66,.22),out(a/.2))}
});
add('boss-cavern-07','10,28,34',(b,f,{a,t,px,hy})=>{ // 靈脈汲取：洞壁靈礦剝離，精華雙旋流入胸玉
 const g=S((a+1.15)/.3),c=S((a+.72)/.2),k=S((a+1.15)/.12)*fade(a,.3,.28),w=S((a+.7)/.55);if(k>.08){for(const s of [-1,1]){const X=px+s*78;for(let i=0;i<4;i++){const x=X-s*(i%2)*9,y=hy+3-i*21;rock(b,x+s*7,y,14-i*1.4,i*.6,i+4,P.slate,k*g);xtal(b,x-s*4,y-6,(27-i*2)*g*(1-c*.45),7,-s*(.7+i*.12),i%2?P.ame:P.jadef,k)}for(let i=0;i<6;i++){const h=mod(t*1.2+i/6,1);shard(b,lerp(X-s*8,px,h),lerp(hy-10-i*13,hy-46,h)-sin(h*PI)*16,9*(1-h*.5),4,h*9+i,i%2?P.ame:P.jadef,k*c*sin(h*PI),i,P.ame[0])}}
  if(w>.02)for(let j=0;j<4;j++){const s=j<2?-1:1;ribbon(b,f,u=>{const m=u*8+t*7*s+j*PI,R=17*sin(u*PI);return [px+s*lerp(72,2,u),lerp(hy-34,hy-46,u)+sin(m)*R,cos(m)>0]},0,w,6.4,tint(j%2?P.ame:P.jadef,k*(1-S((a-.08)/.16))),46)}gem(f,px,hy-45,.5+.24*w+.05*sin(t*14),P.jadef,k);halo(b,px,hy-45,44*w,P.jadef,k)}
 if(a>=0){star(f,px,hy-45,40*(1-S((a-.06)/.24)),P.jadef,4);halo(b,px,hy-46,90,P.jadef,1-S(a/.4));for(let i=0;i<8;i++){const m=i/8*TAU+.2,L=44*out(a/.18);tube(i%2?f:b,u=>[px+cos(m)*(9+u*L)+3*sin(u*9+i),hy-45+sin(m)*(9+u*L)*.92],u=>max(.6,2.6*(1-u)),P.jadef,fade(a,.24,.26))}for(let i=0;i<2;i++)wave(b,px,hy+7,110-i*32,i?P.ame:P.jadef,a-i*.08,.48,.27);motes(f,9361,14,px,hy-34,40,42,a,.8,P.jadef,-64)}
});
// 禁制玉版：菱形版面，回紋順逆可轉
const wardplate=(g,x,y,s,sq,rot,k,lit,p=P.jadef)=>shape(g,x,y,[-34*s*sq-1,-42*s,34*s*sq+1,42*s],0,(u,v)=>{u/=s*sq;v/=s;const e=abs(u)/33+abs(v)/41;if(e>1)return 0;if(e>.9)return P.jin[u+v<0?6:4];if(e>.83)return P.jin[1];const r=hypot(u,v*.8),n=mod(atan2(v*.8,u)/TAU*3+r*.055-rot,1);return r<5?P.jin[5]:n<.3?p[lit>.6?6:4]:n<.4?p[1]:P.slate[u<0?3:2]},P.slate[0],k);
add('boss-cavern-08','14,24,24',(b,f,{a,t,px,hy,vx,vy,m,held})=>{ // 禁制反噬：來招撞上禁制紋，紋路逆轉把力量噴回
 const B=a+.76,g=held?1:out((a+1.4)/.26),rev=held?0:S((B-.05)/.2),k=held?1:g*(1-S((a-.16)/.18)),X=px+m*44,Y=hy-46;
 if(k>.08){halo(b,X,Y,46,P.jadef,k*(.4+.5*rev));wardplate(f,X,Y+sin(t*2)*1.5,.92*g,.5,(held?t*.3:rev>0?-.3-rev*t*3:t*.3),k,held?.4+.3*sin(t*3):rev,rev>.5?P.voidr:P.jadef);for(const s of [-1,1])wardplate(b,px+m*24,Y+s*40,.38*g,.7,t*.4*s,k,.5);ribbon(b,f,u=>{const n=u*TAU+t*(rev>.5?-6:1.4);return [px+cos(n)*50,hy+8+sin(n)*13,sin(n)>0]},0,.86,3.4,tint(P.jin,k),50)}
 if(held)return;if(B>=0&&B<.5){hit(b,f,X+m*9,Y,B,P.silver,54,9371,16);for(let i=0;i<3;i++)wave(b,X+m*6,Y,44-i*10,P.jadef,B-i*.06,.3,1)}
 const c=S((a+.44)/.3)*(1-S(a/.06));if(c>.08){ball(f,X+m*16,Y,4+9*c,P.voidr,c);for(let i=0;i<7;i++){const h=mod(t*2+i/7,1),n=i*2.4;ball(f,X+m*16+cos(n)*34*(1-h),Y+sin(n)*34*(1-h),2.6,i%2?P.voidr:P.jin,c*h)}}
 const q=S((a+.09)/.09),z=S((a+.09)/.02)*(1-S((a-.16)/.18));if(z>.08){const x=lerp(X+m*14,vx,q),y=lerp(Y,vy-46,q);beam(f,X+m*14,Y,x,y,13*z,P.voidr,z);for(let j=0;j<3;j++)ribbon(b,f,u=>{const n=u*14-t*20+j*TAU/3;return [lerp(X,x,u),lerp(Y,y,u)+sin(n)*19*z,cos(n)>0]},0,1,3.6,tint(j?P.jadef:P.jin,z),50)}
 if(a>=0){hit(b,f,vx,vy-46,a,P.voidr,92,9372,34);for(let i=0;i<10;i++){const n=i*2.4,e=out(a/.4);shard(i%2?f:b,vx+cos(n)*(18+62*e),vy-46+sin(n)*(16+46*e),13,5,n+a*6,i%2?P.jadef:P.voidr,fade(a,.24,.26),i,P.voidr[0])}wave(b,vx,vy+7,104,P.voidr,a,.44,.27)}
},'counter');
// 府門：石門扇，邊框、門釘與銅環
const gate=(g,x,y,W,H,s,k,ring)=>{shape(g,x,y,[-W-1,-H-1,W+1,2],0,(u,v)=>{const A=abs(u),V=v+H;if(A>W||V<(u*s>0?0:3)*0||v>1)return 0;if(A>W-3||V<4||v>-4)return P.slate[u*s<0?5:3];if(mod(u+W+1,9)<3.4&&mod(V-6,17)<3.4)return P.jin[mod(V-6,17)<1.6?6:4];return P.slate[mod(V,34)<1.6?1:u<0?4:3]},P.slate[0],k);const X=x-s*(W-9),Y=y-H*.5;tube(g,u=>{const m=u*TAU+ring;return [X+cos(m)*6.5,Y+5+sin(m)*7.5]},()=>1.9,P.jin,k);ball(g,X,Y-3,3.6,P.jin,k)};
basic('洞府守護者',(b,f,{a,t,px,hy})=>{ // 鎮府封門：石門兩扇合攏，金色門環扣住靈印
 const g=S((a+.27)/.07),q=S((a+.15)/.15)**1.9,k=vis(a,.15),D=lerp(72,31,q)+S((a-.04)/.14)*9;if(k>.08){for(const s of [-1,1]){gate(s>0?f:b,px+s*D,hy+8,15,82*g,s,k,s*q*2);}dust(b,px,hy+8,58,10,a+.2,9381,.42)}
 if(a>=0){hit(b,f,px,hy-44,a,P.jin,48,9382,16);gem(f,px,hy-44,.8*(1-S((a-.14)/.14)),P.jadef,1);for(const s of [-1,1])lens(f,px+s*11,hy-44,44,4,P.jin,a,.2,PI/2);chips(f,px,hy-30,a,9,9383,P.slate,P.slate[0],1.1);wave(b,px,hy+6,58,P.jin,a,.34,.28)}
});

const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 護盾與架勢本身就有畫面，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{antler,stag,oculus,padlock,trigram,wardplate,frostfield});
})(window);
