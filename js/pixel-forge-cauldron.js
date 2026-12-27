// 像素版特效 P17（一）：五行秘境水行魔尊與守護者、火行四怪的 18 招技能與 6 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；滄海、火星與護身火牆留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.suds)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,curl,drop,splash,trail,orbit,trident,sweep,gash,suds,horn}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.deepsea=pal('040a24 0a1c4c 143878 2460ac 4498d8 94d4f8 f0fcff');
P.hellf=pal('140408 3c0810 7c1014 c42818 f06820 fcc048 fff8d0');
P.redsun=pal('4c0c08 98200c dc4810 fc8420 fcbc44 fcec94 fffff0');
P.incan=pal('5c1404 b43408 f07818 fcb83c fce48c fff8d0 ffffff');
P.smog=pal('0c0a10 1c1820 302a34 48404c 645a64 8a7e84 b8acac');
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL['element-'+id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
// 浪頭：尖頂前傾、頂端伸出白沫爪；m 為前進方向
const comber=(g,x,y,H,W,m,k,t,p=P.brine)=>{if(H<8||k<.08)return;shape(g,x,y,[-W*1.3,-H-3,W*1.15,9],0,(u,v)=>{const U=u*m,e=-v/H,foot=6*sqrt(max(0,1-(U/(W*1.05))**2))+1.6*sin(U*.4+t*9);if(v>foot||e>1)return 0;const c=max(0,e),back=-W*1.12*(1-c)**2.1+W*.6*c*c,front=W*.3*(1-c)**2+W*.92*c**1.9;if(U<back||U>front+(e<0?W*.5:0))return 0;if(v>foot-4-3*noise(U*.4+90,t*12))return p[noise(U*.5+300,v*.5+t*9)>.4?6:5];const z=(U-back)/max(1,front-back);if(z>.86||e>.94)return p[noise(u*.5+300,v*.5+200)>.4?6:5];if(z<.07)return p[4];const n=mod(z*W*.9+e*20-t*26,15);return n<2?p[5]:n<8?p[3]:p[2]},p[0],k);for(let i=0;i<4;i++){const e=1-i*.1,X=x+m*(W*.92*e**1.9),Y=y-H*e;tube(g,u=>[X+m*(u*W*(.24-i*.03)),Y+u*u*H*(.15-i*.012)-sin(u*PI)*3],u=>max(.9,(4.4-i*.4)*(1-u*.75)),[p[1],p[4],p[5],p[5],p[6],p[6],p[6]],k)}};
// 火舌叢：一排高低不同的實心火舌
const blaze=(g,x,y,n,W,H,t,k,p,an=0)=>{for(let i=0;i<n;i++){const s=n>1?i/(n-1)*2-1:0;lick(g,x+s*W,y,H*(1-.4*s*s)*(.8+.28*noise(i*41+floor(t*9)*3,7)),max(4,W/n*1.5),an+s*.22,t+i*.7,p,k)}};
// 黑煙團：疊起的暗色圓團，不用亮邊
// 黑煙團：連成一片的翻捲濃煙，邊緣參差
const smog=(g,x,y,r,k,seed)=>{if(k<.08)return;const q=Array.from({length:11},(_,i)=>[(noise(i*31+seed*17,11)-.5)*r*2,(noise(i*47+seed*23,29)-.5)*r*1.2,r*(.26+.3*noise(i*19+seed*13,53))]);shape(g,x,y,[-r*1.7,-r*1.4,r*1.7,r*1.4],0,(u,v)=>{let m=0,b=0;for(const [X,Y,R] of q){const e=1-hypot(u-X,v-Y)/R;if(e>0){m+=e;b+=e*((u-X)*.6+(v-Y))/R}}if(m<=.04)return 0;const z=b/m+v/r*.5+(noise(u*.5+300,v*.5+200)-.5)*.3;return P.smog[z<-.55?4:z<-.12?3:z<.4?2:1]},P.smog[0],k)};
// 爆炎：中央火團往外翻、火舌長短不一且偏向上竄
const burst=(b,f,x,y,R,h,k,seed,p=P.redsun,q=P.hellf,n=11)=>{if(k<.08)return;const e=out(h/.28);for(let i=0;i<7;i++){const m=noise(i*31+seed*7,9)*TAU,r=R*.42*noise(i*53+seed*3,71)*e;ball(b,x+cos(m)*r,y+sin(m)*r*.8-h*24,R*(.24+.2*noise(i*17+seed,33))*(.5+.5*e)*(1-S((h-.1)/.3)*.6),i%3?p:q,k)}for(let i=0;i<n;i++){const m=(i+noise(i*29+seed*11,5)*.9)/n*TAU,w=noise(i*43+seed*5,77),r=R*(.12+.42*w)*e,up=max(0,-sin(m)),an=m+PI/2+cos(m)*-.45;lick(i%3?b:f,x+cos(m)*r,y+sin(m)*r*.75-h*20,R*(.42+.5*w+.35*up)*(1-.35*e),R*(.1+.07*w),an,h*3+i*1.7,i%2?p:q,k)}};

// ======== 水行魔尊 ========
add('3-3-01','2,8,36',(b,f,{a,t,px,hy})=>{ // 深海重壓：深藍水球罩下，水壓由外向內一層層擠緊
 const k=S((a+1)/.16)*fade(a,.2,.26),q=S((a+.75)/.75)**1.7,R=lerp(98,43,q)+(a>0?out(a/.2)*20:0),Y=hy-46;if(k>.08){shape(b,px,Y,[-R*1.1,-R*1.1,R*1.1,R*1.1],0,(u,v)=>{const e=hypot(u,v)/(R*(1+.03*sin(atan2(v,u)*7+t*5)));if(e>1)return 0;const j=mod(e*5+t*1.3,1);return e>.94?P.deepsea[5]:e>.87?P.deepsea[3]:j<.13&&e>.3?P.deepsea[3]:e>.55?P.deepsea[2]:P.deepsea[1]},P.deepsea[0],k);
  for(let i=0;i<8;i++){const m=i/8*TAU+.39,r=R+7+5*sin(t*9+i),x=px+cos(m)*r,y=Y+sin(m)*r;{const z=k*S((a+.7)/.2);for(let j=0;j<2;j++)tube(i%2?f:b,u=>{const n=m+j*.16+(1-u)*.55,w=r+(1-u)*(34-j*12);return [px+cos(n)*w,Y+sin(n)*w]},u=>max(.7,(5.6-j*2)*sin(u*PI*.55+.25)),j?P.brine:P.deepsea,z)}}
  for(let i=0;i<16;i++){const h=mod(t*.75+i*.173,1);suds(i%2?f:b,px+((i*37)%100-50)*(1-q*.5)+sin(h*8+i)*4,hy+4-h*96,(3+i%4*1.4)*(1-q*.3),k*sin(h*PI))}}
 if(a>=0){hit(b,f,px,Y,a,P.deepsea,86,9501,34);for(let i=0;i<9;i++){const m=i/9*TAU,e=out(a/.32);tube(i%2?f:b,u=>{const n=m+(u-.5)*.5;return [px+cos(n)*(40+58*e),Y+sin(n)*(36+48*e)]},u=>max(.7,5.4*sin(u*PI)),P.deepsea,fade(a,.16,.26))}wave(b,px,hy+7,112,P.deepsea,a,.46,.27);for(let i=0;i<14;i++){const m=i*2.4;suds(i%2?f:b,px+cos(m)*(30+130*a),Y+sin(m)*(26+90*a)-60*a,3+i%3*1.6,fade(a,.4,.2))}}
});
add('3-3-02','6,20,44',(b,f,{a,t,px,hy,d})=>{ // 怒濤連擊：三道浪頭一道高過一道，接連拍下
 for(const [i,at] of [-.4,-.2,0].entries()){const h=a-at,q=S((h+.42)/.42)**1.3,k=S((h+.44)/.1)*(1-S((h-.03)/.15)),H=(64+i*31)*S((h+.44)/.22)*(1-.35*S(h/.16)),X=px+d*lerp(150,26,q);comber(i===1?b:f,X,hy+9+(i===1?-6:2),H,42+i*10,-d,k,t+i,i===1?P.deepsea:P.brine);if(h>=0){hit(b,f,px,hy-26-i*14,h,P.brine,44+i*20,9511+i,12+i*9);splash(b,f,px,hy+8,h,40+i*18,34+i*22,i===2?1:.8);wave(b,px,hy+7,76+i*26,P.brine,h,.42,.27)}}
});
add('3-3-03','4,8,40',(b,f,{a,t,px,hy})=>{ // 海潮吞噬：七道渦流在腳下捲成黑洞，水牙自四周合攏吞下
 const k=S((a+1.1)/.14)*fade(a,.32,.28),g=S((a+1.1)/.6),c=S((a+.16)/.16)**1.5*(1-S((a-.14)/.2));if(k>.08){const Y=hy+5;shape(b,px,Y,[-92,-31,92,31],0,(u,v)=>{const y=v*3,e=hypot(u,y)/(90*g);if(e>1)return 0;const n=mod(atan2(y,u)/TAU*7+e*2.6+t*1.6,1);return e<.26?P.deepsea[0]:e<.34?P.deepsea[1]:n<.16?P.deepsea[6]:n<.32?P.deepsea[5]:n<.62?P.deepsea[3]:P.deepsea[2]},P.deepsea[0],k);
  for(let i=0;i<7;i++){const n0=i/7*TAU-t*3.4;ribbon(b,f,u=>{const n=n0+u*2.3,R=(96-u*74)*g;return [px+cos(n)*R,Y-u*22-sin(u*PI)*13+sin(n)*R*.3,sin(n)>0]},0,1,6,tint(i%2?P.brine:P.deepsea,k),30)}
  if(c>.06)for(let i=0;i<10;i++){const n=i/10*TAU+.3,z=sin(n)>0,R=lerp(76,17,c),H=(z?46:88)*c;tube(z?f:b,u=>[px+cos(n)*(R+(1-u)*22),Y+sin(n)*(R*.3+6)-u*H],u=>max(.8,(2+5*c)*(1-u)**.8*S(u*5+.35)),i%2?P.deepsea:P.brine,k)}
  for(let i=0;i<12;i++){const h=mod(t*1.1+i/12,1),n=i*2.4+h*7;suds(sin(n)>0?f:b,px+cos(n)*80*(1-h),Y-10+sin(n)*22*(1-h),2.4+i%3,k*S(h*5))}}
 if(a>=0){hit(b,f,px,hy-40,a,P.deepsea,84,9521,30);splash(b,f,px,hy+6,a-.05,52,64,1);for(let i=0;i<2;i++)wave(b,px,hy+7,130-i*40,P.brine,a-i*.09,.48,.27)}
});
basic('水行魔尊',(b,f,{a,t,px,hy,d})=>{ // 海戟挑浪：三叉戟自低處挑起，掀開一道扇形白浪
 const q=S((a+.14)/.17)**1.2,k=vis(a,.16),X=px+d*82,Y=hy-40,n=lerp(2.05,.62,q),L=84;if(k>.08){if(q>.05){sweep(b,X,Y,L+16,30,2.05,n,-d,P.brine,k,1,5);for(let i=0;i<6;i++){const m=lerp(2.0,n,i/5),R=L+18+i%2*7;curl(i%2?f:b,X-d*sin(m)*R,Y-cos(m)*R,.62*q,-d,P.brine,k)}}trident(f,X-d*sin(n)*L,Y-cos(n)*L,96,atan2(-cos(n),-d*sin(n)),P.deepsea,k,1.15)}
 if(a>=0){hit(b,f,px,hy-50,a,P.brine,48,9531,16);for(let i=0;i<10;i++){const v=((i*7)%11-5)*17;drop(i%2?f:b,px+v*a*1.4,hy-54-(120+i%4*34)*a+430*a*a,.75+i%3*.2,P.brine,1-S((a-.27)/.12))}wave(b,px,hy+6,58,P.brine,a,.34,.28)}
});

// ======== 水行守護者 ========
add('3-4-01','6,24,44',(b,f,{a,t,px,hy,held})=>{ // 滄海領域：海水漫上腳邊，水位升到膝間，波紋一圈圈盪開
 const k=held?1:fade(a,.52,.25),g=held?1:S((a+.8)/.6),lv=(held?1:S((a+.5)/.5))*(19+2*sin(t*2));if(k<.08)return;const R=88*g,r=R*.25,Y=hy+8;halo(b,px,hy-30,78,P.brine,k*.4);
 shape(b,px,Y-lv,[-R-1,-r-6,R+1,r+4],0,(u,v)=>{const e=hypot(u/R,v/r);if(e>1)return 0;const n=mod(e*3.4-t*.8,1),w=noise(u*2+t*30+400,v*7+90);return e>.94?P.brine[6]:n<.1?P.brine[6]:n<.2?P.brine[5]:w>.68?P.brine[4]:P.brine[3]},P.brine[0],k);
 shape(f,px,Y-lv,[-R-1,-6,R+1,r+lv+5],0,(u,v)=>{const e=u/R;if(abs(e)>=1)return 0;const c=sqrt(1-e*e)*r;if(v<c-3&&v>-3+1.6*sin(u*.2+t*4)){const i=hypot(e,v/r),n=mod(i*3.4-t*.8,1);return n<.1?P.brine[6]:n<.2?P.brine[5]:noise(u*.4+t*9+400,v*.6+90)>.72?P.brine[4]:P.brine[3]}const top=c-3+2.2*sin(u*.16+t*5)+1.4*sin(u*.37-t*7),low=c+lv*(1-.25*abs(e));if(v<top||v>low)return 0;if(v<top+2.6)return P.brine[6];if(v<top+4.6)return P.brine[5];return mod(v-top+3*sin(u*.09+t*2)+60,9)<1.8?P.brine[4]:v>low-3?P.brine[1]:P.brine[2]},P.brine[0],k);
 for(let i=0;i<5;i++){const h=mod(t*.42+i/5,1),x=px+((i*41)%130-65)*g;suds(i%2?f:b,x,Y-lv-4-h*34,2.6+i%3,k*sin(h*PI))}
 for(const s of [-1,1])curl(f,px+s*R*.82,Y-lv*.5+4+sin(t*2.4+s)*3,.86*g,s,P.brine,k);
 if(!held&&a>=0){hit(b,f,px,hy-46,a,P.brine,64,9541,18);wave(b,px,hy+8,140,P.brine,a,.52,.26);splash(b,f,px,hy+6,a,84,30,.9)}
},'shield');
add('3-4-02','4,8,28',(b,f,{a,t,px,hy})=>{ // 玄水天幕：黑色水簾自天垂落，把目標隔在簾中
 const q=S((a+.4)/.4)**1.8,k=S((a+.62)/.12)*fade(a,.42,.28),T=hy-164,H=(hy+10-T)*q;if(k>.08){const veil=(g,x,W,y0,h,seed,z)=>shape(g,x,y0,[-W-4,0,W+4,h],0,(u,v)=>{const w=W+2.4*sin(v*.12+t*9+seed);if(abs(u)>w)return 0;const l=h-v+7*noise(u*9+seed*70+200,30);if(l<7)return P.deepsea[5];if(l<11)return P.deepsea[4];const n=noise(u*13+seed*90+300,floor((v-t*330)/26)*17+50);if(abs(u)>w-2)return P.deepsea[4];return n>.8?P.deepsea[4]:n>.56?P.deepsea[2]:P.deepsea[1]},P.deepsea[0],z);
  veil(b,px,58,T,H,1,k);for(const s of [-1,1])veil(f,px+s*47,13,T+18,H-14,s+4,k);
  for(let i=0;i<9;i++){const s=(i-4)/4,x=px+s*62,y=T+9+abs(s)*7+sin(t*2+i*2)*2;ball(i%2?f:b,x,y,15-abs(s)*4+i%2*3,[P.deepsea[0],P.deepsea[1],P.deepsea[1],P.deepsea[2],P.deepsea[2],P.deepsea[3],P.deepsea[4]],k);if(i%2)curl(f,x,y+3,.8,s<0?-1:1,P.deepsea,k)}for(let i=0;q>.9&&i<9;i++)suds(f,px+(i-4)*14,hy+8+i%2*3,6+i%3,k);
  if(q>.95)for(let i=0;i<12;i++){const h=mod(t*2+i/12,1),x=px+((i*29)%124-62);drop(i%2?f:b,x+(x-px)*h*.2,hy+4-sin(h*PI)*20,.65,P.brine,k*sin(h*PI))}}
 if(a>=0){hit(b,f,px,hy-34,a,P.deepsea,82,9551,28);splash(b,f,px,hy+8,a,72,40,1);for(let i=0;i<2;i++)wave(b,px,hy+8,128-i*36,P.brine,a-i*.09,.48,.27)}
});
const seawall=(g,x,y,W,H,m,k,t)=>shape(g,x,y,[-W*1.5,-H-12,W*1.5,10],0,(u,v)=>{const U=u*m,V=-v,bulge=W*(.5+.5*sin(clamp(V/H)*2.5+.25)),top=(H+4*sin(u*.13+t*8)+5*noise(u*.35+300,t*14))*(U<0?clamp(1-(-U/(W*1.42))**1.7):1),foot=-6-2*sin(U*.27+t*7);if(V<foot*clamp((U+W*1.42)/(W*.5))||V>top||U>bulge||U<-W*1.42)return 0;if(V>top-7)return P.brine[noise(u*.5+300,v*.5+200)>.4?6:5];if(U>bulge-5)return P.brine[noise(u*.5+300,v*.5+200-t*60)>.45?6:5];if(V<foot+7+4*noise(u*.3+80,t*16))return P.brine[noise(u*.5+300,v*.5+t*22)>.4?6:5];const n=mod(V+U*.35+sin(U*.12)*4-t*30,19);return n<2?P.brine[5]:n<5?P.deepsea[4]:V>H*.55?P.deepsea[3]:P.deepsea[2]},P.deepsea[0],k);
add('3-4-03','4,14,34',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 海嘯天災：海水先退去露出濕地，再以整面水牆壓來
 const r=S((a+1.05)/.45),k0=S((a+1.1)/.1)*(1-S((a+.12)/.12));if(k0>.08){const R=lerp(98,20,r),X=px+d*r*92;shape(b,X,hy+6,[-R-1,-R*.26-1,R+1,R*.26+1],0,(u,v)=>{const e=hypot(u/R,v/(R*.25));if(e>1)return 0;const n=mod(e*4+t*2,1);return e>.9?P.brine[6]:n<.16?P.brine[5]:P.brine[3]},P.brine[0],k0);for(let i=0;i<6;i++){const x=px+((i*31)%110-55);if((x-px)*d<R*0+d*(X-px)*.6)shape(b,x,hy+2+i%3*5,[-11,-3,11,3],0,(u,v)=>{const e=hypot(u/10,v/2.4);return e>1?0:e>.7?P.brine[4]:P.deepsea[3]},0,k0*r)}for(let i=0;i<8;i++){const h=mod(t*1.6+i/8,1);trail(b,px+d*(h*90-50),hy+1+i%4*4,px+d*(h*90-76),hy+1+i%4*4,3.4,P.brine,k0*r*sin(h*PI),t)}}
 const q=S((a+.62)/.64)**1.5,k=S((a+.64)/.1)*(1-S((a-.05)/.2)),X=lerp(sx+d*46,px+d*22,q),H=126*S((a+.64)/.24)*(1-.45*S(a/.2));if(k>.08&&H>6){halo(b,X,hy-60,104,P.deepsea,k);seawall(b,X+d*8,lerp(sy,hy,q)+4,58,H,-d,k,t);seawall(f,X+d*6,lerp(sy,hy,q)+13,60,H*.33,-d,k,t+.5)}
 if(a>=0){hit(b,f,px,hy-48,a,P.brine,100,9561,42);splash(b,f,px,hy+9,a,98,104,1);for(let i=0;i<20;i++){const v=((i*7)%21-10)*21;drop(i%2?f:b,px+v*a,hy-60-(190+i%5*34)*a+500*a*a,.9+i%3*.3,i%3?P.brine:P.deepsea,1-S((a-.44)/.2))}for(let i=0;i<3;i++)wave(b,px,hy+8,150-i*36,P.brine,a-i*.08,.52,.26)}
});
basic('水行守護者',(b,f,{a,t,px,hy,d})=>{ // 月斧回潮：藍月斧掄出半輪水刃，收斧時水流跟著倒捲
 const go=S((a+.2)/.21)**1.2,back=S((a-.05)/.2),k=vis(a,.2),X=px+d*78,Y=hy-46,n=lerp(lerp(-.75,1.72,go),.7,back),L=74;if(k>.08){sweep(b,X,Y,L+12,26*(1-back*.6),lerp(-.75,.5,back),n,-d,P.brine,k,1,7);const x=X-d*sin(n)*L,y=Y-cos(n)*L;tube(f,u=>[lerp(X+d*sin(n)*14,x,u),lerp(Y+cos(n)*14,y,u)],()=>2.5,P.deepsea,k);shape(f,x,y,[-31,-31,31,31],-d*n,(u,v)=>{const U=u*d,e=hypot(U,v),j=hypot(U-11,v+3);if(e<6.5)return P.jin[U+v<-3?6:e<3?5:4];if(e>29||j<23)return 0;const z=(29-e)/max(1,6+(j-23));return z<.22?P.brine[6]:z<.5?P.brine[5]:P.brine[U<-14?4:3]},P.deepsea[0],k);if(back>0)for(let i=0;i<9;i++){const h=clamp(back*1.5-i*.06),m=i*2.4;if(h>0&&h<1)drop(i%2?f:b,lerp(px+cos(m)*44,x,h),lerp(hy-46+sin(m)*36,y,h),.8,P.brine,k)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.brine,46,9571,15);gash(f,px,hy-48,48,11,d>0?PI-.45:.45,0,out(a/.1),P.brine,1-S((a-.18)/.18),false);wave(b,px,hy+6,56,P.brine,a,.34,.28)}
});

// ======== 火行妖獸 ========
add('4-1-01','42,14,4',(b,f,{a,t,px,hy,d})=>{ // 火爪：燃火前爪撲抓，三道爪痕留在身上繼續燒
 const q=S((a+.2)/.22)**1.4,k=S((a+.3)/.06)*(1-S((a-.05)/.1)),x=px+d*lerp(60,-14,q),y=hy-lerp(98,26,q);if(k>.08){halo(b,x,y,40,P.redsun,k);const X=x+d*46,Y=y-34;for(let i=0;i<6;i++){const u=i/5;lick(b,lerp(X,x,u),lerp(Y,y-6,u)-5,30-i*2,7.4,d*.5,t+i,P.redsun,k)}tube(f,u=>[lerp(X,x,u),lerp(Y,y,u)+sin(u*PI)*5],u=>7+5.4*u*u,P.hellf,k);for(let i=0;i<4;i++){const n=(i-1.5)*.42,cx=x-d*cos(n)*10+sin(n)*4*d,cy=y+4+cos(n)*7+(d>0?1:1)*sin(n)*9;ball(f,x-d*(11-abs(i-1.5)*2)+(i-1.5)*5,y+5+abs(1.5-i)*-1.6,5.2,P.hellf,k);horn(f,x-d*(13-abs(i-1.5)*2)+(i-1.5)*5,y+8-abs(1.5-i)*1.6,19,d>0?2.1:PI-2.1,d*4,3.6,P.redsun,k)}}
 const o=S((a+.1)/.12),z=fade(a,.44,.28);if(o>.03&&z>.08)for(let i=0;i<3;i++){const C=u=>[px+d*(34+(i-1)*17-u*56)+d*sin(u*PI)*6,hy-86+(i-1)*5+u*66];tube(f,u=>C(u*o),u=>max(.8,6.4*sin(u*PI*.94+.1)),P.hellf,z);tube(f,u=>C(.08+u*o*.84),u=>max(.6,2.4*sin(u*PI)),P.redsun,z);if(a>0)for(let j=0;j<4;j++){const [X,Y]=C(.16+j*.22);lick(j%2?f:b,X,Y,17+5*sin(t*13+i*2+j),4.6,d*.12,t*1.3+i+j,P.redsun,z)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.redsun,72,9581,30);motes(f,9582,16,px,hy-46,44,40,a,.6,P.redsun,40);wave(b,px,hy+6,84,P.redsun,a,.42,.27)}
});
const SPOT=[[-19,-64],[15,-55],[-9,-39],[20,-29],[-18,-19],[5,-73]];
const cling=(b,f,px,hy,t,i,k)=>{const [u,v]=SPOT[i],x=px+u,y=hy+v,p=mod(t*.8+i*.37,1);halo(b,x,y,13,P.redsun,k*.7);shape(f,x,y,[-7,-6,7,6],0,(X,Y)=>{const e=hypot(X/(5.6+sin(t*5+i)),Y/(4.4+noise(X*9+300,i*50)*1.6));return e>1?0:e>.62?P.hellf[3]:e>.34?P.redsun[3]:P.redsun[5]},P.hellf[1],k);lick(f,x,y-1,14+4*sin(t*11+i*2),4,sin(t*4+i)*.2,t+i,P.redsun,k);if(i%2)ball(b,x+sin(p*6)*4,y-12-p*26,3.6*(1-p*.4),[P.smog[1],P.smog[2],P.smog[2],P.smog[3],P.smog[3],P.smog[4],P.smog[4]],k*sin(p*PI))};
add('4-1-02','34,14,6',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 火星附著：幾粒火星飛來黏在衣角，慢慢燒出紅邊
 if(held){for(let i=0;i<6;i++)cling(b,f,px,hy,t,i,1);return}
 const k=fade(a,.6,.24);for(let i=0;i<6;i++){const at=(i-5)*.06,h=a-at,q=S((h+.42)/.42),[u,v]=SPOT[i],X=sx-d*22,Y=sy-52;if(h<0){if(h>-.42){const C=e=>[lerp(X,px+u,e),lerp(Y,hy+v,e)-sin(e*PI)*(34+i%3*20)+sin(e*13+i)*5],[x,y]=C(q);tube(f,e=>C(max(0,q-e*.2)),e=>max(.7,3.8*(1-e)),P.redsun,1);ball(f,x,y,5,P.redsun);star(f,x,y,11,P.redsun,2)}}else{cling(b,f,px,hy,t,i,k*S(h/.12));if(h<.3){halo(b,px+u,hy+v,30*(1-h/.3),P.redsun,1);star(f,px+u,hy+v,20*(1-h/.3),P.redsun,3)}}}
 if(a>=0){hit(b,f,px,hy-46,a,P.redsun,58,9591,26);motes(f,9592,18,px,hy-36,36,34,a,.8,P.redsun,44);wave(b,px,hy+6,74,P.redsun,a,.42,.27)}
});
add('4-1-03','44,4,8',(b,f,{a,t,px,hy})=>{ // 燃血：血珠自腳下逆流聚到心口，燃成赤霞向外擴開
 const Y=hy-50,g=S((a+.95)/.75),k=S((a+1)/.12)*(1-S((a-.02)/.1));if(k>.08){halo(b,px,Y,30+34*g,P.crim,k);for(let i=0;i<20;i++){const h=mod(t*1.05+i*.097,1),m=i*2.4+h*3.4,R=(56-i%3*8)*(1-h)**.7;drop(sin(m)>0?f:b,px+cos(m)*R,lerp(hy+8,Y,h**1.2)+sin(m)*R*.22,.62+i%3*.18,P.crim,k*S(h*7))}for(let j=0;j<3;j++)ribbon(b,f,u=>{const m=u*4.2+t*3+j*TAU/3,R=48*(1-u)**.8;return [px+cos(m)*R,hy+7-u*57+sin(m)*R*.24,sin(m)>0]},0,1,4.4,tint(P.crim,k),34);const r=(5+5*g)*(1+.16*max(0,sin(t*13)));ball(f,px,Y,r,P.crim,k);for(let i=0;i<7;i++)lick(b,px+(i-3)*9,Y+14,(44+30*g)*(1-abs(i-3)*.17),8.6,(i-3)*.17,t+i,i%2?P.crim:P.hellf,k*g)}
 if(a>=0){hit(b,f,px,Y,a,P.crim,92,9601,36);const e=out(a/.36),z=fade(a,.24,.3);burst(b,f,px,Y,78,a,z,3,P.crim,P.hellf,13);for(let i=0;i<5;i++){const m=i/5*TAU+a*2;tube(i%2?f:b,u=>{const n=m+u*1.1,R=(34+62*e)*(1-.12*u);return [px+cos(n)*R,Y+24+sin(n)*R*.36]},u=>max(.8,6.4*sin(u*PI)),P.crim,z)}for(let i=0;i<2;i++)wave(b,px,hy+7,120-i*36,P.crim,a-i*.08,.46,.27);motes(f,9602,18,px,Y,54,42,a,.72,P.crim,30)}
});
basic('火行妖獸',(b,f,{a,t,px,hy,d})=>{ // 焰狼撲咬：火焰凝成上下兩排尖牙，猛然合攏
 const c=S((a+.13)/.13)**2,k=vis(a,.13),G=lerp(42,5,c)+S((a-.05)/.12)*9,X=px+d*lerp(26,2,c),Y=hy-50;if(k>.08){halo(b,X,Y,52,P.redsun,k);for(const s of [-1,1]){const g=s<0?b:f;for(let i=0;i<7;i++){const u=(i-3)/3,x=X+u*37,y=Y+s*(G+16-u*u*11);lick(g,x,y+s*6,30-abs(i-3)*3,9,s<0?u*.5:PI-u*.5,t+i,P.redsun,k)}tube(g,u=>[X+(u*2-1)*41,Y+s*(G+18-(u*2-1)**2*13)],u=>4.2+3*sin(u*PI),P.hellf,k);for(let i=0;i<6;i++){const u=(i-2.5)/2.5,L=(i===1||i===4?24:15);shape(g,X+u*33,Y+s*(G+17-u*u*12),[-5.4,-L,5.4,2],s<0?PI:0,(U,v)=>{const w=4.7*(1+v/L);return v>1||w<0||abs(U)>w?0:P.redsun[U<-1?6:U<1.6?5:4]},P.hellf[1],k)}}}
 if(a>=0){hit(b,f,px,Y,a,P.redsun,48,9611,18);chips(f,px,Y,a,10,9612,P.redsun,P.hellf[1],1);wave(b,px,hy+6,56,P.redsun,a,.34,.28)}
});

// ======== 火行妖王 ========
add('4-2-01','42,16,4',(b,f,{a,t,px,hy,d})=>{ // 烈焰連爪：三輪爪痕交錯掃過，火星一輪比一輪猛
 for(const [i,at] of [-.36,-.18,0].entries()){const h=a-at,s=i%2?-d:d,o=out((h+.09)/.13),z=S((h+.09)/.03)*fade(h,i===2?.2:.1,.2);if(z>.08)for(let j=0;j<3;j++){const A=(s>0?PI:0)+(i===2?0:s*(i?-.62:.62)),n=j-1;gash(j%2?b:f,px+(i===2?0:n*13),hy-50+n*(i===2?21:15),50+i*9,11+i*2,A+n*.09,0,o,i===1?P.hellf:P.redsun,z,false);if(h>0)for(let e=0;e<2;e++)lick(f,px+(e*2-1)*26+n*9,hy-48+n*17,15*z,4.4,0,t+j+e,P.redsun,z)}if(h>=0){hit(b,f,px,hy-50,h,P.redsun,42+i*17,9621+i,12+i*10);chips(f,px,hy-50,h,8+i*5,9625+i,P.redsun,P.hellf[1],1.2)}}
 if(a>=0)wave(b,px,hy+7,102,P.redsun,a,.44,.27)
});
add('4-2-02','44,16,4',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 爆炎：火球貼上目標後先縮後脹，轟然炸開、黑煙翻捲
 const q=S((a+.72)/.42),X=lerp(sx-d*26,px+d*6,q),Y=lerp(sy-54,hy-48,q)-sin(q*PI)*18,k=S((a+.76)/.08)*(1-S((a-.01)/.03)),sq=S((a+.3)/.14),sw=S((a+.14)/.14)**2,R=lerp(lerp(17,8,sq),35,sw);if(k>.08){halo(b,X,Y,R*2+22,P.redsun,k);if(q<1)for(const o of [-.3,.3,0])lick(b,X,Y,o?46:66,13,aim(sx-px,sy-hy)*1+o,t+o*3,P.redsun,k);if(sq>0&&sw<.4)for(let i=0;i<10;i++){const h=mod(t*3+i/10,1),m=i/10*TAU;shard(i%2?f:b,X+cos(m)*58*(1-h),Y+sin(m)*50*(1-h),14,3.4,m+PI/2,P.redsun,k*sin(h*PI),i,P.hellf[1])}for(let i=0;i<8;i++){const m=i/8*TAU+t*4;lick(i%2?f:b,X+cos(m)*R*.7,Y+sin(m)*R*.7,R*.9,R*.36,m+PI/2,t+i,P.redsun,k)}ball(f,X,Y,R,P.redsun,k)}
 if(a>=0){hit(b,f,px,hy-48,a,P.redsun,108,9631,48);const e=out(a/.3),z=fade(a,.2,.26);for(let i=0;i<9;i++){const m=i/9*TAU+.2,r=26+54*out(a/.5);smog(b,px+cos(m)*r*1.05,hy-52+sin(m)*r*.66-a*60,20+7*sin(i*3),fade(a,.36,.34)*S(a/.08),i)}burst(b,f,px,hy-46,96,a,z,5,P.redsun,P.hellf,15);cracks(b,px,hy+8,88,out(a/.1),fade(a,.4,.25),9632,P.hellf);wave(b,px,hy+8,132,P.redsun,a,.46,.27);chips(f,px,hy-44,a,18,9633,P.smog,P.smog[0],1.6)}
});
add('4-2-03','44,18,4',(b,f,{a,t,px,hy,held})=>{ // 火焰護身：貼身火牆由腳邊螺旋捲到肩頭，環著身體燒
 const k=held?1:fade(a,.5,.25),g=held?1:S((a+.85)/.75);if(k<.08)return;halo(b,px,hy-38,70+4*sin(t*6),P.redsun,k*(.35+.35*g));const n=34;for(let i=0;i<n;i++){const u=i/n;if(u>g)break;const m=u*TAU*2.1+t*1.5,R=55-u*13,z=sin(m)>0,x=px+cos(m)*R,y=hy+9-u*60+sin(m)*R*.27;lick(z?f:b,x,y,(z?21:29)*(1-u*.25)*(.85+.25*sin(t*9+i*1.7)),6.6,cos(m)*.2-.25,t+i*.6,i%4===3?P.hellf:P.redsun,k)}
 for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*TAU*2.1*g+t*1.5+j*PI*.12,R=55-u*13*g;return [px+cos(m)*R,hy+10-u*g*60+sin(m)*R*.27,sin(m)>0]},0,1,j?2.6:4.6,tint(j?P.redsun:P.hellf,k),76);for(let i=0;i<7;i++){const h=mod(t*.8+i/7,1);ball(f,px+sin(i*2.4+h*3)*52,hy-14-h*70,2.8*(1-h*.5),P.redsun,k*sin(h*PI))}
 if(!held&&a>=0){hit(b,f,px,hy-44,a,P.redsun,72,9641,24);wave(b,px,hy+7,118,P.redsun,a,.46,.27)}
},'shield');
basic('火行妖王',(b,f,{a,t,px,hy,d})=>{ // 炎獅吼鬃：焰鬃放射張開，赤金聲波一圈圈推向目標
 const g=out((a+.25)/.14),k=vis(a,.15),X=px+d*84,Y=hy-54;if(k>.08){halo(b,X,Y,58*g,P.redsun,k);for(let r=0;r<2;r++)for(let i=0;i<13;i++){const m=i/13*TAU+r*.24+sin(t*20)*.03;lick(b,X+cos(m)*(r?17:20),Y+sin(m)*(r?17:20),(r?27:45)*g*(.8+.35*noise(i*37+r*50,40))*(1+.12*sin(t*17+i)),r?6.4:9,m+PI/2,t+i,r?P.redsun:P.hellf,k)}shape(f,X,Y,[-25,-27,25,30],0,(u,v)=>{const A=abs(u),w=v<-8?17-(-8-v)*.35:v<6?19-(v+8)*.32:14.5-max(0,v-16)*.8;if(hypot(A-17,v+19)<6)return P.hellf[hypot(A-17,v+19)<3?4:2];if(v<-23||v>26||A>w)return 0;if(A>4&&A<13&&abs(v+9+A*.42-3)<2.2)return P.incan[6];if(A>3&&A<15&&abs(v+14.4+A*.42-3)<1.8)return P.hellf[1];if(v>-1&&v<4&&A<5.4-(v+1)*.6)return P.hellf[1];const M=10.4;if(v>5&&v<22&&A<M){if((v<13&&abs(A-7)<2.6*(1-(v-5)/8))||(v>15&&abs(A-6)<2.2*((v-15)/7)))return P.incan[6];return v>15&&A<5?P.redsun[1]:P.hellf[0]}if(A<3.4&&v<0)return P.redsun[5];return v>3?P.redsun[A<13?5:4]:P.redsun[u<-7?4:A<9?3:2]},P.hellf[0],k)}
 for(let i=0;i<4;i++){const h=a+.16-i*.06,q=clamp(h/.17),z=S(h/.03)*(1-S((h-.17)/.12));if(z<.08||h<=0)continue;const x=lerp(X-d*16,px-d*16,q),R=17+q*28;tube(i%2?b:f,u=>{const n=(u-.5)*2.1;return [x-d*(cos(n)*R*.62-R*.3),Y+4*q+sin(n)*R]},u=>max(.8,5.6*sin(u*PI)**.7),i%2?P.jin:P.redsun,z)}
 if(a>=0){hit(b,f,px,hy-50,a,P.redsun,46,9651,16);wave(b,px,hy+6,60,P.redsun,a,.34,.28);motes(f,9652,10,px,hy-46,34,30,a,.4,P.redsun,20)}
});

// ======== 火行魔尊 ========
add('4-3-01','40,4,4',(b,f,{a,t,px,hy})=>{ // 煉獄魔火：地面裂開暗紅火口，黑紅魔火自下噴起
 const c=S((a+.95)/.7),k=S((a+.95)/.12)*fade(a,.42,.28);if(k<.08)return;cracks(b,px,hy+7,40+66*c,1,k,9661,P.hellf);shape(b,px,hy+6,[-74,-19,74,19],0,(u,v)=>{const w=16*c*(1-(u/72)**2)*(.75+.5*noise(u*5+300,50));return abs(u)>72*c||abs(v)>w?0:abs(v)>w-2.4?P.hellf[4]:abs(v)>w*.5?P.hellf[2]:P.hellf[noise(u*5+300,v*9+t*40+90)>.6?4:1]},P.hellf[0],k);
 for(let i=0;i<7;i++){const s=[0,-1,1,-2,2,-3,3][i],at=-.14+abs(s)*.04,g=out((a-at)/.13)*(1-S((a-.3-abs(s)*.02)/.3)),x=px+s*18,z=i%2,y=hy+(z?11:1);const low=S((a+.6)/.3)*.17;const H=(z?82:140-abs(s)*17)*max(g,low*(1+.3*sin(t*15+i)));if(H<5)continue;lick(z?f:b,x,y,H,(z?12:17),s*.05,t+i,[P.hellf[0],P.smog[0],P.smog[1],P.hellf[1],P.hellf[2],P.hellf[3],P.hellf[4]],k);lick(z?f:b,x,y+1,H*.62,(z?7:9.6),s*.04,t+i+.4,P.hellf,k)}
 if(a>=0){hit(b,f,px,hy-30,a,P.hellf,88,9662,38);for(let i=0;i<6;i++)smog(b,px+(i-2.5)*23,hy-92-i%2*20-a*54,20+i%3*5,fade(a,.34,.3)*S(a/.12),i);chips(f,px,hy-6,a,18,9663,P.smog,P.hellf[1],1.5);wave(b,px,hy+8,124,P.hellf,a,.46,.27)}
});
const scimitar=(g,x,y,L,an,m,k,p=P.hellf)=>shape(g,x,y,[-L*.4,-L-2,L*.4,22],an,(u,v)=>{const U=u*m;if(v>4)return abs(U)<2.6&&v<18?P.jin[mod(v,5)<2?2:4]:hypot(U,v-18)<3.6?P.jin[5]:0;if(v>0)return abs(U)<9?P.jin[v<2?6:4]:0;const e=-v/L;if(e>1)return 0;const c=-sin(e*PI*.62)*L*.2+e*e*L*.3,w=(3.5+L*.085*sin(min(1,e*1.25)*PI*.8+.35))*(1-e**6),z=(U-c)/w;if(abs(z)>1)return 0;return z>.62?P.redsun[6]:z>.2?P.redsun[4]:z>-.1?p[4]:z<-.72?p[2]:mod(e*L+U,14)<3?P.redsun[3]:p[1]},p[0],k);
add('4-3-02','42,14,4',(b,f,{a,t,px,hy,d})=>{ // 焚天斬：長刀轉落，一刀斜斬拉開整道天火裂口
 const g=S((a+.8)/.3),q=S((a+.15)/.17)**1.6,k=S((a+.8)/.1)*(1-S((a-.1)/.14)),X=px+d*70,Y=hy-52,n=lerp(-.55-.4*S((a+.5)/.3),1.75,q);if(k>.08){halo(b,X-d*sin(n)*54,Y-cos(n)*54,64,P.redsun,k*g);if(q>.04)sweep(b,X,Y,120,38,-.95,n,-d,P.redsun,k,1,9);for(let i=0;i<5;i++){const R=34+i*18;lick(b,X-d*sin(n)*R,Y-cos(n)*R,(31-i*2)*g,8.6,q>.02&&q<1?-d*n-d*-1.5:sin(t*4+i)*.2,t+i,P.redsun,k)}scimitar(f,X,Y,106*g+3,-d*n,-d,k)}
 const o=out((a+.03)/.12),z=fade(a,.34,.3);if(a>-.03&&z>.08){const A=d*.72,C=u=>[px+d*(66-132*u),hy-122+u*124];tube(b,u=>C(u*o),u=>max(.8,(15+3*sin(u*21))*sin(u*PI)**.7),P.hellf,z);tube(f,u=>C(.03+u*o*.94),u=>max(.7,6.4*sin(u*PI)),P.redsun,z);for(let i=0;i<9;i++){const u=.1+i*.1;if(u<o){const [x,y]=C(u);lick(i%2?f:b,x,y,(35-abs(i-4)*3)*z,8,i%2?-A*.4:-A*.4,t+i,i%3?P.redsun:P.hellf,z)}}}
 if(a>=0){hit(b,f,px,hy-54,a,P.redsun,88,9671,36);chips(f,px,hy-50,a,16,9672,P.redsun,P.hellf[1],1.5);wave(b,px,hy+7,112,P.redsun,a,.44,.27)}
});
add('4-3-03','46,18,4',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 浴火狂暴：全身著火，焰色由橙燒到白，氣焰一波波炸開
 const c=clamp(S((a+.43)/.39)-S((a-.09)/.52)),X=lerp(sx,px+d*53,c),Y=lerp(sy,hy,c)-sin(c*PI)*21,g=S((a+1.05)/.8),k=S((a+1.1)/.14)*(1-S((a-.42)/.24)),hot=S((a+.55)/.45);if(k>.08){halo(b,X,Y-42,60+34*g,P.redsun,k);for(let i=0;i<13;i++){const s=(i-6)/6,H=(58+46*g)*(1-.42*s*s)*(.86+.2*sin(t*13+i*2));lick(b,X+s*39,Y+7,H,11,s*.24,t*1.4+i,P.hellf,k);lick(b,X+s*32,Y+6,H*.72,8.4,s*.18,t*1.5+i,hot>.5?P.incan:P.redsun,k)}for(let i=0;i<8;i++){const s=(i-3.5)/3.5;lick(f,X+s*41,Y+11,(17+13*g)*(.85+.25*sin(t*15+i)),6.6,s*.3,t+i,hot>.7?P.incan:P.redsun,k)}}
 for(const [i,at] of [-.75,-.48,-.2,0].entries()){const h=a-at,e=out(h/.3),z=1-S((h-.1)/.24);if(h<=0||z<.08)continue;const x=i===3?px:X,y=i===3?hy-48:Y-42,n=i===3?14:10;burst(b,f,x,y,i===3?88:62+i*8,h,z*.95,i+7,i>1?P.incan:P.redsun,i>1?P.redsun:P.hellf,n);wave(b,x,(i===3?hy:Y)+7,i===3?126:84,P.redsun,h,.4,.27)}
 if(a>=0){hit(b,f,px,hy-48,a,P.incan,94,9681,42);chips(f,px,hy-46,a,16,9682,P.redsun,P.hellf[1],1.5)}
});
basic('火行魔尊',(b,f,{a,t,px,hy,d})=>{ // 熔刃橫斷：赤黑彎刀橫斬，熔漿在半空拖成一條火線再滴落
 const q=S((a+.17)/.2)**1.3,k=vis(a,.13),x=px+d*lerp(98,8,q),y=hy-50-sin(q*PI)*7;if(k>.08){halo(b,x-d*20,y,34,P.redsun,k);scimitar(f,x,y,78,d>0?-PI/2-.12+q*.24:PI/2+.12-q*.24,-d,k)}
 const z=S((a+.13)/.05)*(1-S((a-.24)/.15));if(z>.08){const x1=px-d*lerp(-60,62,S((a+.13)/.15)),x0=px+d*70;tube(b,u=>[lerp(x0,x1,u),hy-49+sin(u*9+t*8)*2],u=>max(.8,6.8*sin(u*PI)**.6),P.hellf,z);tube(f,u=>[lerp(x0,x1,.04+u*.92),hy-49+sin(u*9+t*8)*2],u=>max(.7,3*sin(u*PI)**.6),P.redsun,z);for(let i=0;i<7;i++){const h=a+.03-i*.02,X=px+(i-3)*17;if(h>0)drop(i%2?f:b,X,hy-46+18*h+330*h*h,.62+i%3*.14,P.redsun,z)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.redsun,46,9691,16);chips(f,px,hy-50,a,10,9692,P.redsun,P.hellf[1],1);wave(b,px,hy+6,56,P.redsun,a,.34,.28)}
});

// ======== 火行守護者 ========
add('4-4-01','44,16,4',(b,f,{a,t,px,hy})=>{ // 火神降臨：頭戴焰冠的火神法相自火海升起，雙杖一同鎮地
 const g=out((a+1.1)/.6),k=S((a+1.1)/.2)*fade(a,.38,.28),q=S((a+.14)/.14)**1.7,Y=hy+34-52*g;if(k<.08)return;halo(b,px,hy-92,92,P.redsun,k*g*.8);
 for(let i=0;i<11;i++){const s=(i-5)/5;lick(b,px+s*24,Y-84+abs(s)*9,(58-abs(s)*22)*g,9,s*1.05,t+i,i%2?P.redsun:P.hellf,k)}
 for(const s of [-1,1])for(let i=0;i<4;i++)lick(b,px+s*(36+i*6),Y-60+i*3,(34-i*4)*g,8,s*(.2+i*.2),t*1.2+i,P.hellf,k);
 shape(b,px,Y,[-56,-112,56,22],0,(u,v)=>{const V=-v,A=abs(u);if(V<-20)return 0;
  if(V>99-A*.2&&V<110-abs(A-11)*1.6&&A<19)return P.jin[V>104?6:4];if(A<4&&V>=95&&V<112-A*2.4)return hypot(u,V-102)<2.6?P.redsun[6]:P.jin[5];
  if(A<16&&V>74&&V<100&&A<16-max(0,84-V)*.9){if(V>93)return P.jin[V>96?5:3];if(A>4&&A<11.5&&abs(V-87-A*.34)<1.5)return P.incan[4];if(V>89-A*.05&&V<93)return P.hellf[1];if(A<1.7&&V>80)return P.hellf[4];if(A<6.5&&abs(V-78.6)<1)return P.hellf[1];return P.hellf[A>12?2:3]}
  if(hypot(A-37,(V-63)*1.15)<14.5){const e=hypot(A-37,(V-63)*1.15);return e>11.6?P.jin[V>63?5:3]:e<4.6?P.redsun[5]:P.hellf[V>66?3:2]}
  const w=V>58?27:V>34?31-(58-V)*.34:23+(34-V)*.35;if(V>76||A>w)return 0;const e=hypot(u,(V-56)*1.1);if(e<9)return e<5?P.incan[5]:P.redsun[3];if(e<11.6)return P.jin[u+v<-60?6:4];if(A>w-2.6)return P.jin[3];if(V<37&&V>31)return P.jin[mod(u+60,8)<2?2:5];if(abs(V-74+A*.9)<1.6||abs(V-44-A*.5)<1.4)return P.jin[4];return P.hellf[V>40?(A<13?3:2):mod(u+v*.5+99,9)<2?1:2]},P.hellf[0],k);
 for(let i=0;i<5;i++)lick(b,px+(i-2)*5,Y-78,-0+(24-abs(i-2)*5)*g,5,PI+(2-i)*.16,t+i,P.redsun,k);
 for(let i=0;i<11;i++){const s=(i-5)/5;lick(b,px+s*56,hy+9,(64-abs(s)*16+i%2*14)*g,12.5,s*.16,t+i,i%2?P.redsun:P.hellf,k)}
 for(const s of [-1,1]){const x=px+s*57,y=lerp(hy-48,hy+11,q),z=k*S((a+.7)/.2);tube(b,u=>[px+s*(38+u*19),lerp(Y-60,y-56,u)+sin(u*PI)*7],u=>7.4-u*1.6,P.hellf,z);tube(f,u=>[x,y-u*96],()=>2.8,P.jin,z);ball(f,x,y-57,6.4,P.hellf,z);for(let i=0;i<5;i++)lick(f,x+(i-2)*4.6,y-96,28-abs(i-2)*5,5.6,(i-2)*.2,t+i+s,P.redsun,z);gem(f,x,y-96,.75,P.redsun,z);if(a>=0){for(let i=0;i<5;i++)lick(i%2?f:b,x+(i-2)*8,hy+11,(43-abs(i-2)*8)*(1-S((a-.16)/.26)),7.4,(i-2)*.24,t+i,P.redsun,1);cracks(b,x,hy+9,46,out(a/.1),k,9701+s,P.hellf);wave(b,x,hy+9,58,P.redsun,a,.38,.28)}}
 if(a>=0){hit(b,f,px,hy-40,a,P.redsun,88,9703,34);wave(b,px,hy+8,134,P.redsun,a,.48,.27)}
});
add('4-4-02','40,16,6',(b,f,{a,t,px,hy,d})=>{ // 天火流星：五顆流星自遠空錯落砸下，各自炸出火坑
 for(let i=0;i<5;i++){const at=-.44+i*.11,h=a-at,q=clamp((h+.36)/.36)**1.25,x1=px+[34,-38,14,-16,0][i],y1=hy+[-6,2,-30,4,-24][i],x0=x1+d*118,y0=hy-190,x=lerp(x0,x1,q),y=lerp(y0,y1,q),r=i===4?16:9+i%2*2.4;if(h<0&&h>-.36){const an=aim(x0-x1,y0-y1);for(const [o,L,w] of [[-.17,4.2,.7],[.17,4.2,.7],[0,6,.95]])lick(b,x,y,r*L,r*w,an+o,t+o*4+i,o?P.hellf:P.redsun,1);rock(f,x,y,r,t*7+i,i,P.smog,1,P.redsun);halo(b,x,y,r*2.4,P.redsun,.9)}
  if(h>=0){const z=fade(h,.24,.3);hit(b,f,x1,y1,h,P.redsun,i===4?82:42,9711+i,i===4?30:11);for(let j=0;j<5;j++)lick(j%2?f:b,x1+(j-2)*r*.8,min(hy+9,y1+22),(i===4?48:28)*(1-abs(j-2)*.18)*z,r*.52,(j-2)*.22,t+j+i,j%2?P.redsun:P.hellf,z);chips(f,x1,y1,h,i===4?12:6,9717+i,P.smog,P.smog[0],1.3);wave(b,x1,hy+8,i===4?116:58,P.redsun,h,.4,.27)}}
 if(a>=0)cracks(b,px,hy+8,84,out(a/.1),fade(a,.4,.25),9723,P.hellf)
});
add('4-4-03','50,14,2',(b,f,{a,t,px,hy})=>{ // 焚世炎爆：地平線先燒紅，火牆自四面合攏，在中央沖天而起
 const g=S((a+1.15)/.4),q=S((a+.62)/.6)**1.4,k=S((a+1.15)/.14)*(1-S((a-.02)/.14));if(k>.08){tube(b,u=>[px-124+u*248,hy-22+sin(u*17+t*4)*1.6],u=>max(.5,4.6*sin(u*PI)*g*(1-q)),P.hellf,k*(1-q*.9));tube(b,u=>[px-112+u*224,hy-22+sin(u*17+t*4)*1.6],u=>max(.5,1.7*sin(u*PI)*g*(1-q)),P.redsun,k*(1-q*.9));for(let i=0;i<15;i++){const s=(i-7)/7;lick(b,px+s*lerp(118,42,q),hy-19,(24+42*q)*g*(.8+.3*noise(i*37+300,floor(t*8)*20)),11,-s*.2,t+i,i%2?P.hellf:P.redsun,k)}
  for(const s of [-1,1])for(let i=0;i<6;i++){const x=px+s*(lerp(118,20,q)+i*10*(1-q*.4)),z=i%2;lick(z?f:b,x,hy+4+i%3*4,(42+26*q-i*3)*g*(.85+.2*sin(t*12+i)),11,-s*.28,t+i*.8+s,z?P.redsun:P.hellf,k)}for(let i=0;i<13;i++){const s=(i-6)/6;lick(f,px+s*lerp(108,34,q),hy+lerp(26,13,q)-abs(s)*8,(21+15*q)*g*(.75+.45*noise(i*37+90,floor(t*8)*20)),13,-s*.3,t+i,i%2?P.hellf:P.redsun,k)}}
 if(a>=-.03){const o=out((a+.03)/.14),z=fade(a,.34,.3);if(z>.08){for(let i=0;i<7;i++){const s=(i-3)/3;lick(b,px+s*25,hy+7,(172-abs(s)*56)*o*(.92+.1*sin(t*16+i)),19,s*.13,t*1.3+i,i%2?P.redsun:P.hellf,z)}lick(b,px,hy+7,138*o,17,0,t*1.5,P.incan,z);for(let i=0;i<8;i++){const m=i/8*TAU;lick(f,px+cos(m)*(34+30*o),hy+8+sin(m)*13,30*z,8,cos(m)*.7,t+i,P.redsun,z)}}}
 if(a>=0){hit(b,f,px,hy-44,a,P.redsun,108,9731,50);for(let i=0;i<3;i++)wave(b,px,hy+8,152-i*38,P.redsun,a-i*.07,.5,.27);cracks(b,px,hy+8,108,out(a/.1),fade(a,.4,.25),9732,P.hellf);for(let i=0;i<5;i++)smog(b,px+(i-2)*25,hy-132-i%2*15-a*30,21+i%3*4,fade(a,.34,.3)*S(a/.16),i)}
});
basic('火行守護者',(b,f,{a,t,px,hy,d})=>{ // 日盾彈焰：圓盾亮起太陽紋，劍尖彈出一枚帶尾火種
 const g=out((a+.25)/.1),k=vis(a,.15),X=px+d*80,Y=hy-50;if(k>.08){halo(b,X,Y,46*g,P.redsun,k);for(let i=0;i<12;i++){const m=i/12*TAU+t*1.6;shard(b,X+cos(m)*29*g*.75,Y+sin(m)*29*g,i%2?17:11,5,m+PI/2,P.redsun,k,i,P.hellf[1])}shape(f,X,Y,[-22,-29,22,29],0,(u,v)=>{const U=u/.74/g,V=v/g,e=hypot(U,V),m=atan2(V,U)+t*1.6;if(e>27)return 0;if(e>23.4)return P.jin[u+v<0?6:3];if(e>21.6)return P.jin[1];if(e<7)return P.redsun[e<3.6?6:5];return abs(mod(m/TAU*8,1)-.5)<.42*(1-(e-7)/16)?P.jin[5]:P.hellf[e<14?3:2]},P.hellf[0],k)}
 const q=S((a+.13)/.13)**1.2,z=S((a+.14)/.02)*(1-S((a-.02)/.04));if(z>.08){const x=lerp(X-d*26,px+d*3,q),y=lerp(Y,hy-52,q)-sin(q*PI)*13;trail(b,x,y,lerp(x,X-d*20,.75),lerp(y,Y,.75),12,P.redsun,z,t);for(const o of [-.35,.35,0])lick(f,x,y,o?22:32,6.8,aim(d,-.1)+o,t+o,P.redsun,z);ball(f,x,y,8.4,P.redsun,z)}
 if(a>=0){hit(b,f,px,hy-52,a,P.redsun,48,9741,18);burst(b,f,px,hy-50,46,a,1-S((a-.2)/.18),11,P.redsun,P.hellf,9);wave(b,px,hy+6,56,P.redsun,a,.34,.28)}
});

// ---- 接回怪物路由 ----
const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 海面與火牆本身就是護盾，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{comber,blaze,smog,scimitar,burst});
})(window);
