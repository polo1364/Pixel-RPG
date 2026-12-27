// 像素版特效 P14（二）：聚寶之地五種寶箱、煉器之地三種魔像的 24 招技能與 8 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；護體與弱化狀態留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.fist)return;
const {tint,P,S,clamp,hex,seeded,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,xtal,plume,rock,jaws,talisman,gather,flare,wing,crown,dust,curl,fist}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.coin=pal('3c1c08 7c4410 b87818 e8ac2c fcd458 fff0a0 fffce8');
P.wood2=pal('200e08 482010 78381c a4562c c87c44 e8ac70 fce0b0');
P.plat=pal('1c2434 445068 7c8ca4 b0bccc d8e0e8 f4f8fc ffffff');
P.dia=pal('102058 2048a8 3c80e4 74b8fc b4e0ff e8f8ff ffffff');
P.stone=pal('1a1814 3a362c 5a5646 807a66 a69e86 c8c0a4 ece4c8');
P.moss=pal('10200c 24440c 40701c 6c9c2c a0c84c d4ec8c f8ffd8');
P.glyph=pal('04282c 0c5054 14888c 24b4ac 48dcc8 90f4e4 f0fffa');
P.tongue=pal('3c0c14 7c1c24 b83434 e05c50 f88c78 fcbcac fff0e8');
P.weak=pal('180a2c 341854 5c2c8c 8c4cc8 b880ec dcb8fc f8ecff');
const GEMS=[P.dia,P.glyph,P.rose,P.vio,P.jade];
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL['dungeon-'+id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});

// ======== 共用圖形 ========
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w);
const hit=(b,f,x,y,h,p,r,seed,n=22)=>slam(b,f,x,y,h,p,r,seed,n);
// 方孔錢：sq 為側轉壓扁程度
const coin=(g,x,y,r,sq,k=1,p=P.coin)=>{sq=max(.18,abs(sq));shape(g,x,y,[-r*sq-1,-r-1,r*sq+1,r+1],0,(u,v)=>{const U=u/sq,e=hypot(U,v)/r;if(e>1)return 0;if(sq>.45&&abs(U)<r*.27&&abs(v)<r*.27)return p[0];if(e>.8)return p[U+v<0?6:3];return sq>.45&&abs(U)<r*.42&&abs(v)<r*.42?p[2]:p[U+v<-r*.35?5:U+v<r*.5?4:3]},p[0],k)};
// 元寶：兩端翹起的船形金錠
const ingot=(g,x,y,s,an,k=1)=>shape(g,x,y,[-17*s,-11*s,17*s,9*s],an,(u,v)=>{u/=s;v/=s;const e=u/16;if(abs(e)>=1)return 0;const top=-2-7*abs(e)**2.4,bot=7.5*sqrt(1-e*e);if(hypot(u/6.4,(v+3)/5)<1)return P.coin[v<-5?6:u<0?5:4];if(v<top||v>bot)return 0;return P.coin[v<top+1.8?6:u+v<-5?5:u+v<6?4:2]},P.coin[0],k);
// 金屬塊：正面、頂面、亮邊
const block=(g,x,y,W,H,D,k,p,deco,an=0)=>shape(g,x,y,[-W-1,-H-D-1,W+1,1],an,(u,v)=>{const A=abs(u);if(v>0)return 0;if(v<-H){const z=(-H-v)/D;return z<=1&&A<W-z*D*.7?p[z>.82?6:5]:0}if(A>W)return 0;if(A>W-2.4||v<-H+2.4||v>-2.4)return p[u<0||v<-H+2.4?6:2];const c=deco&&deco(u,v+H/2);return c||p[u+v*.3<-W*.55?5:u<W*.35?4:3]},p[0],k);
// 回紋：方形螺旋刻線
const fret=(u,v,r)=>{const m=max(abs(u),abs(v));if(m>r)return false;const q=floor(m/(r/3.5));return q===3||q===1&&!(u>0&&abs(v)<r*.15)||q===2&&u>0&&v>0&&v<r*.3};
// 石拳：四節方石指，掌背刻回紋
const stoneFist=(g,x,y,s,an,k,glow=0,p=P.stone,fl=1)=>shape(g,x,y,[-23*s,-24*s,23*s,24*s],an,(u,v)=>{u=u*fl/s;v/=s;const A=abs(u);if(A>22||v>22)return 0;if(v>13)return A<16?p[v<15?1:u<0?4:2]:0;if(v<-8){const c=mod(u+22,11),i=floor((u+22)/11),t=-22+[2,0,.6,3][clamp(i/3)*3|0];if(c<1.2||c>10.4||v<t)return 0;return p[v<t+2.6?6:v<-13?(c<4?5:4):v<-11.6?1:c<5?4:3]}if(v<-6.6)return p[1];if(fret(u,v-3.4,8.6))return P.glyph[glow>.5?5:glow>.2?4:3];if(A>19.6)return p[u<0?5:2];return p[noise(u*4+60,v*4+50)>.62?5:u<-6?5:u<9?4:3]},p[0],k);
const leafy=(g,x,y,s,k,seed)=>{const r=seeded(seed);for(let i=0;i<6;i++)shard(g,x+(r()-.5)*18*s,y+(r()-.5)*7*s,(6+r()*4)*s,2.6*s,(r()-.5)*2.6,P.moss,k,i,P.moss[0])};
// 環繞座標：第 i 片、共 n 片
const orbit=(px,hy,i,n,rot,R,Y=0,sq=.28)=>{const m=i/n*TAU+rot;return [px+cos(m)*R,hy+Y+sin(m)*R*sq,sin(m)>=0,cos(m),sin(m)]};
const prism=(g,x,y,H,w,k,p=P.dia)=>{if(H<4)return;shape(g,x,y,[-w-1,-H-1,w+1,2],0,(u,v)=>{const h=-v;if(h<-1||h>H)return 0;const W=h>H*.76?w*(H-h)/(H*.24):w,e=u/W;if(abs(u)>W)return 0;return abs(e+.22)<.12?p[6]:p[e<-.22?(h>H*.76?6:5):e<.4?(h>H*.76?5:4):mod(h,17)<2?4:2]},p[0],k)};

// ======== 貪婪的寶箱怪 ========
add('06-01','44,28,8',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 金幣噴射：箱口噴泉般吐出大量方孔錢，拋物線砸落
 const X=sx-d*24,Y=sy-44,k=S((a+.75)/.15)*(1-S((a-.05)/.2));if(k>.08){halo(b,X,Y,60*S((a+.75)/.3),P.coin,k);for(let i=0;i<6;i++)lick(b,X-d*4,Y+(i-2.5)*7,(40+i%2*16)*S((a+.55)/.2),7,-d*(1.1-(i-2.5)*.16),t+i,P.coin,k)}
 for(let i=0;i<34;i++){const at=(i%17)*.026-.42+(i>16?.05:0),h=a-at,q=(h+.36)/.36;if(q<=0||h>.42)continue;const o=(i*7)%17-8,x1=px+o*3.6,y1=hy-22-(i*11)%48,H=34+(i*13)%46;if(q<1){const x=lerp(X,x1,q),y=lerp(Y,y1,q)-sin(q*PI)*H;for(let j=2;j>0;j--){const e=max(0,q-j*.05);coin(b,lerp(X,x1,e),lerp(Y,y1,e)-sin(e*PI)*H,5.6-j*.8,cos(t*17+i),.4)}coin(i%3?f:b,x,y,7+i%3*1.4,cos(t*17+i))}else{const v=((i*5)%9-4)*17,z=fade(h,.24,.18);coin(i%2?f:b,x1+v*h,min(hy+6,y1-60*h+430*h*h),6.4,cos(t*15+i),z)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.coin,68,7201,30);wave(b,px,hy+7,86,P.coin,a,.42,.27);for(let i=0;i<4;i++)star(f,px+(i-1.5)*22,hy-34-(i*19)%40,15*(1-S(abs(a-.08-i*.09)/.1)),P.coin,3)}
});
const coinShield=(b,f,px,hy,m,g,k,t)=>{const x=px+m*30,y=hy-42;halo(b,x,y,52*g,P.coin,k*.8);shape(f,x,y,[-30*g,-37*g,30*g,40*g],0,(u,v)=>{u/=g;v/=g;const w=v<-4?27:27*sqrt(max(0,1-((v+4)/42)**2)),A=abs(u);if(v<-34+A*A*.012||A>w||v>37)return 0;if(A>w-3||v<-31+A*A*.012)return P.coin[u+v<0?6:3];const r=floor((v+34)/8.4),cu=mod(u+(r%2)*5.2+60,10.4)-5.2,cv=mod(v+34,8.4)-4.2,e=hypot(cu,cv*1.1);if(e>5.2)return P.coin[1];if(abs(cu)<1.4&&abs(cv)<1.4)return P.coin[0];return P.coin[cu+cv<-1.6?6:cu+cv<2?4:3]},P.coin[0],k);gem(f,x,y-3,.72*g,P.rose,k)};
add('06-02','42,26,8',(b,f,{a,t,px,hy,m,held})=>{ // 吞金護體：漫天金幣吸入箱口，吐出後拼成金盾
 const k=held?1:fade(a,.5,.25);if(k<.08)return;if(!held){for(let i=0;i<30;i++){const h=a+1.05-i*.023,q=h/.42;if(q<=0||q>=1)continue;const n=i*2.4,R=(1-q**1.5)*(78+i%5*11),x=px+m*16+cos(n+q*2.6)*R,y=hy-46+sin(n+q*2.6)*R*.62;coin(i%2?f:b,x,y,7.4*(1-q*.4),cos(t*14+i),S(q*5))}const s=S((a+.95)/.2)*(1-S((a+.1)/.1));if(s>.05)for(let i=0;i<5;i++)curl(b,px+m*16+cos(i*TAU/5+t*4)*24,hy-46+sin(i*TAU/5+t*4)*17,.6*s,i%2?1:-1,P.coin,s)}
 const g=held?.94+.03*sin(t*3):out((a+.22)/.22);if(g>.06)coinShield(b,f,px,hy,m,g,k,t);for(let i=0;i<8;i++){const [x,y,z]=orbit(px,hy,i,8,t*1.7,50*(held?1:out((a+.05)/.2)),-26,.24);if(held||a>-.05)coin(z?f:b,x,y,6,cos(t*5+i),k)}
 if(!held&&a>=0){hit(b,f,px+m*30,hy-42,a,P.coin,64,7211,26);wave(b,px,hy+6,96,P.coin,a,.44,.27)}
},'shield');
add('06-03','44,14,8',(b,f,{a,t,px,hy,d})=>{ // 貪婪撕咬：木箱巨口從上下獠牙急合，第二口再撕開
 for(const [i,at] of [0,.2].entries()){const h=a-at,c=S((h+(i?.09:.26))/(i?.09:.26))**2,k=S((h+(i?.12:.42))/.08)*(1-S((h-(i?.12:.06))/(i?.2:.05)));if(k<.08)continue;const G=lerp(i?26:52,1,c),x=px+d*4,y=hy-46,n=(i?-.24:.1)*d;
  for(const s of [-1,1])shape(s<0?b:f,x,y+s*G,[-48,-40,48,40],n,(u,v)=>{v*=s;const A=abs(u);if(A>45||v>34||v<-19)return 0;if(v<0){const c=mod(u+45,15)-7.5,w=6.4*(1+v/(mod(floor((u+45)/15),2)?18:12));return w>0&&abs(c)<w?P.cream[c<-1?6:c<2.4?5:3]:0}if(v>33-A*A*.012)return 0;if(v<6)return P.coin[u*s<-14?6:v<2?5:3];if(A>39||abs(A-17)<3.4)return P.coin[u<0?5:3];if(abs(u)<6&&v<16)return P.rose[hypot(u,v-10)<3?5:3];return P.wood2[mod(v,9)<1.4?1:noise(u*2+80,v*9)>.55?4:3]},P.wood2[0],k);
  if(h>=0){hit(b,f,x,y,h,i?P.tongue:P.coin,i?74:60,7221+i,i?32:18);for(const s of [-1,1])lens(f,x+s*17,y,62,6,P.cream,h,.2,PI/2+s*.2)}}
 if(a>=0){chips(f,px,hy-46,a-.18,14,7223,P.cream,P.wood2[0],1.2);wave(b,px,hy+6,82,P.coin,a,.4,.27);motes(f,7224,12,px,hy-40,42,30,a,.7,P.tongue,-30)}
});
basic('貪婪的寶箱怪',(b,f,{a,px,hy,d,t})=>{ // 貪舌捲金：長舌裹著銅錢彈出，再捲回箱口
 const q=S((a+.2)/.2)**1.3*(1-S((a-.05)/.16)),k=vis(a,.17),X=px+d*106,Y=hy-52,x=lerp(X,px+d*6,q),y=hy-54+sin(q*PI)*8;if(k>.08){const C=u=>[lerp(X,x,u),lerp(Y,y,u)+sin(u*PI*2.2+a*8)*13*(1-q*.6)];tube(f,C,u=>10-u*3.4,P.tongue,k);tube(f,u=>{const [i,j]=C(u*.86);return [i,j-1]},()=>1.1,P.tongue.map(()=>P.tongue[1]),k);coin(f,x-d*3,y-2,12,1,k);tube(f,u=>{const m=(d>0?0:PI)+d*(.2+u*4.4);return [x-d*3+cos(m)*(13.5-u*1),y-2+sin(m)*(13.5-u*1)]},u=>5.4*(1-u*.72),P.tongue,k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.coin,44,7231,16);for(let i=0;i<6;i++){const s=(i-2.5)*36;coin(i%2?f:b,px+s*a,hy-56-70*a+420*a*a,5,cos(t*16+i),1-S((a-.26)/.12))}}
});

// ======== 黃金寶箱怪王 ========
const chestFace=(u,v)=>{const A=abs(u);if(abs(v+4)<1.6)return P.coin[1];if(abs(A-25)<3.6)return P.coin[u<0?6:5];if(A<8&&v>-9&&v<10)return hypot(u,v-1)<2.6||abs(u)<1.4&&v>1&&v<7?P.coin[0]:P.jade[v<-5?5:4];return v>-2?P.zhu[mod(v+u*.2,9)<1.2?1:u<0?3:2]:0};
add('07-01','50,32,6',(b,f,{a,t,px,hy})=>{ // 黃金重壓：金錠巨箱自高空砸落，地面壓出方坑
 const q=S((a+.24)/.24)**2,g=S((a+.8)/.2),k=g*fade(a,.42,.24),y=a<0?lerp(hy-172+4*sin(t*9),hy-50,q):hy-50+3*sin(a*60)*max(0,1-a*7),sh=S((a+.7)/.6);if(k>.08){shape(b,px,hy+8,[-62,-20,62,20],0,(u,v)=>abs(u)+abs(v)*.9<58*sh&&abs(v)<17*sh?P.basalt[a>0?(abs(v)>13*sh?1:0):1]:0,0,a<0?.45*k:k);if(a<.04)for(let i=0;i<5;i++)ribbon(b,b,u=>[px+(i-2)*21,y-60-u*70*q,true],0,1,i%2?6:10,tint(P.coin,q*k),24);block(f,px,y,45,40,17,k,P.coin,chestFace);crown(f,px,y-55,.86,k);for(const s of [-1,1])for(let i=0;i<3;i++)coin(f,px+s*(44-i*2),y-28+i*11,7,.8,k)}
 if(a>=0){hit(b,f,px,hy-20,a,P.coin,82,7241,36);cracks(b,px,hy+8,104,out(a/.1),fade(a,.44,.24),7242,P.earth);wave(b,px,hy+8,128,P.coin,a,.48,.26);chips(f,px,hy+2,a,20,7243,P.coin,P.coin[0],1.4);for(const s of [-1,1])dust(b,px+s*48,hy+9,42,24,a,7244+s,.7)}
});
// 金甲片：上寬下尖、中央一條脊
const plate6=(g,x,y,sx,k,lit)=>{const W=17*max(.22,abs(sx));shape(g,x,y,[-W-1,-25,W+1,27],0,(u,v)=>{const e=abs(u)/W,w=v<8?1-max(0,-v-16)*.05:1-(v-8)/19;if(v<-23||v>25||e>w)return 0;if(e>w-.2||v<-20.5)return P.coin[u<0?6:4];if(e<.1)return P.coin[6];if(hypot(u/W*1.4,(v+4)/9)<.42)return P.glyph[lit?5:3];return P.coin[u<0?(lit?5:4):3]},P.coin[0],k)};
add('07-02','48,30,8',(b,f,{a,t,px,hy,held})=>{ // 金甲護身：六片金甲依序飛來扣合，外緣留下金光
 const k=held?1:fade(a,.5,.25);if(k<.08)return;halo(b,px,hy-44,70,P.coin,k*(held?.35:.6*S((a+.9)/.4)));for(let i=0;i<6;i++){const at=-.95+i*.16,h=held?1:a-at,q=held?1:S(h/.18);if(h<=0)continue;const m=i/6*TAU+(held?t*.7:(a+.95)*1.1)+.3,R=lerp(130,47,q),x=px+cos(m)*R,y=hy-40+sin(m)*13-(1-q)*46,z=sin(m)>=0;plate6(z?f:b,x,y,.42+.58*abs(sin(m)),k*S(q*3),!held&&h>.16&&h<.34||held&&floor(t*3)%6===i);if(!held&&h>.16&&h<.42)star(z?f:b,x,y-16,18*(1-(h-.16)/.26),P.coin,3)}
 if(!held&&a>=0){hit(b,f,px,hy-44,a,P.coin,76,7251,30);for(let i=0;i<2;i++)wave(b,px,hy+6-i*46,104-i*20,P.coin,a-i*.05,.44,.27)}
},'shield');
add('07-03','40,24,20',(b,f,{a,t,px,hy})=>{ // 財寶誘惑：兩圈錢串繞身加速，幻光珍寶收束於眼前
 const g=S((a+1.1)/.3),c=S((a+.42)/.42),k=g*fade(a,.24,.26),sp=t*3+max(0,a+.9)**2*7;if(k>.08){halo(b,px,hy-56,74,P.rose,k*.8);for(const [j,Y,n] of [[0,-26,12],[1,-68,10]]){const R=lerp(66-j*8,30,c);ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*R,hy+Y+sin(m)*R*.27,sin(m)>0]},0,1,3.4,tint(P.zhu,k),50);for(let i=0;i<n;i++){const [x,y,z,cs]=orbit(px,hy,i,n,j?-sp:sp,R,Y,.27);coin(z?f:b,x,y,7.4,.35+.65*abs(cs),k)}}
  for(let i=0;i<5;i++){const m=(i-2)*.52,R=lerp(74,24,c),x=px+sin(m)*R*1.1,y=hy-74-cos(m)*R*.78,B=y+sin(t*5+i)*3;halo(b,x,B,20,GEMS[i],k);i===2?ingot(f,x,B,.95,0,k):gem(f,x,B,.82,GEMS[i],k,sin(t*3+i)*.2)}}
 if(a>=0){hit(b,f,px,hy-62,a,P.rose,70,7261,30);for(let i=0;i<14;i++){const m=i/14*TAU,e=out(a/.34),z=fade(a,.3,.24),x=px+cos(m)*(14+58*e),y=hy-54+sin(m)*(12+42*e)+34*a*a;i%3?coin(i%2?f:b,x,y,6.4,cos(t*13+i),z):gem(f,x,y,.56,GEMS[i%5],z)}for(let i=0;i<3;i++)star(f,px+(i-1)*26,hy-66+i%2*24,20*(1-S(abs(a-.06-i*.08)/.12)),P.coin,3)}
});
basic('黃金寶箱怪王',(b,f,{a,t,px,hy,d})=>{ // 金王擲冠：鑲玉金冠翻飛擲來，尖角擦出金芒後彈起
 const q=S((a+.24)/.24),bk=S(a/.24),k=vis(a,.16),x=a<0?lerp(px+d*106,px+d*4,q):px+d*(4+34*bk),y=a<0?hy-58-sin(q*PI)*30:hy-58-46*sin(bk*PI*.62),n=-d*(a+.25)*17;if(k>.08){for(let i=0;i<3;i++)ribbon(b,b,u=>[x+d*(10+u*(a<0?66*q:24)),y-12+i*12-sin(u*2)*(a<0?16*q:-14),true],0,1,i===1?10:5,tint(P.coin,k*.9),28);halo(b,x,y,36,P.coin,k);const s=1.02;shape(f,x,y,[-30,-30,30,30],n,(u,v)=>{u/=s;v/=s;const A=abs(u);if(v>7&&v<17)return A<22?(v<9.4||v>15?P.coin[6]:mod(u+22,8.8)<3?P.jade[4]:P.coin[u<0?5:3]):0;if(v>=17||v<-24)return 0;for(const [c,H,w] of [[0,25,8],[13,15,7],[-13,15,7],[20,10,5],[-20,10,5]]){const z=(7-v)/(H+7),W=w*(1-z);if(z<1&&abs(u-c)<W)return c===0&&hypot(u,v+2)<4?P.glyph[u<0?5:3]:P.coin[u-c<-W*.2?6:u-c<W*.4?4:2]}return 0},P.coin[0],k)}
 if(a>=0){hit(b,f,px,hy-58,a,P.coin,46,7271,20);lens(f,px,hy-58,60,6,P.coin,a,.18,d*.5);wave(b,px,hy+6,60,P.coin,a,.34,.28);motes(f,7272,10,px,hy-50,34,24,a,.42,P.coin,-30)}
});

// ======== 白金寶箱巨獸 ========
const horn2=(g,x,y,L,w,an,bend,k,p=P.plat)=>tube(g,u=>{const m=an+bend*u;return [x+sin(m)*L*u,y-cos(m)*L*u]},u=>max(.8,w*(1-u)**.8),p,k);
add('08-01','18,28,44',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 白金衝撞：白金箱蓋化成帶角的撞城錐直衝而來
 const q=S((a+.52)/.52)**1.4,k=S((a+.55)/.1)*(1-S((a-.12)/.2)),x=lerp(sx-d*10,px+d*20,q),y=lerp(sy,hy,q)-44;if(k>.08){for(let i=0;i<6;i++)ribbon(b,b,u=>[lerp(x+d*14,x+d*(40+100*q),u),y-34+i*14,true],0,1,i%2?5:11,tint(i%2?P.glyph:P.plat,k*S(q*2)),30);halo(b,x-d*14,y,60,P.plat,k);
  shape(f,x,y,[-46,-44,46,44],0,(u,v)=>{const U=-u*d,A=abs(v);if(U<-22+A*A*.009||U>42)return 0;const w=U<4?37:37*(1-(U-4)/40)**.8;if(A>w)return 0;if(A>w-3.4)return P.coin[v<0?6:3];if(U>-9&&U<-3)return P.coin[v<-9?6:v<12?4:2];const e=abs(U-10)/11+A/14;if(e<1)return P.glyph[e>.78?1:U-v*.4<8?5:3];return P.plat[mod(U-A*.8,15)<1.6?2:v<-12?5:v<9?4:3]},P.plat[0],k);for(const s of [-1,1])horn2(s<0?b:f,x-d*2,y+s*30,52,9,-d*(PI/2+s*.42),d*s*.72,k,P.plat)}
 if(a>=0){hit(b,f,px,hy-44,a,P.plat,80,7281,36);lens(f,px-d*26,hy-44,98,9,P.plat,a,.22);chips(f,px,hy-34,a,18,7282,P.plat,P.plat[0],1.4);wave(b,px,hy+7,108,P.glyph,a,.44,.27);cracks(b,px,hy+7,72,out(a/.1),fade(a,.36,.26),7283,P.basalt)}
});
const goldMirror=(b,f,px,hy,m,g,k,fl)=>{const x=px+m*36,y=hy-44;halo(b,x,y,54*g,P.coin,k*.7);shape(f,x,y,[-22*g,-46*g,22*g,46*g],m*.1,(u,v)=>{u/=g;v/=g;const e=hypot(u/20,v/44);if(e>1)return 0;if(e>.86)return P.coin[u+v*.4<0?6:3];if(e>.8)return P.coin[1];const c=mod(u*1.3+v*.6-fl*110+300,110);return c<9?P.coin[6]:c<14||c>20&&c<24?P.plat[5]:P.coin[v<-8+u?5:v<18+u?4:3]},P.coin[0],k);for(const s of [-1,1])gem(f,x,y+s*44*g,.5*g,P.glyph,k)};
add('08-02','40,30,12',(b,f,{a,t,px,hy,m,vx,vy,held})=>{ // 貴金反射：金鏡豎起，來襲光束打在鏡面後沿原路折返
 const k=held?1:fade(a,.52,.24);if(k<.08)return;const g=held?.92:out((a+.72)/.22),x=px+m*42,y=hy-46;if(g>.05)goldMirror(b,f,px,hy,m,g,k,held?t*.45:(a+.7)*1.4);if(held)return;
 const i=S((a+.42)/.4),z=1-S((a-.0)/.08),X=lerp(vx,x,.12),Y=vy-66;if(i>.02&&z>.08){ribbon(b,f,u=>[lerp(X,x,u),lerp(Y,y,u),false],max(0,i-.6),i,9,tint(P.dia,z),40);const xx=lerp(X,x,i),yy=lerp(Y,y,i);star(f,xx,yy,20,tint(P.dia,z),3)}
 if(a>=0){const o=out(a/.24),e=S((a-.14)/.26),w=fade(a,.38,.2);for(let j=-1;j<2;j++)if(o>e+.02)ribbon(f,f,u=>[lerp(x,vx+m*-18,u),lerp(y,vy-56,u)+j*u*30,true],e,o,j?7:14,tint(j?P.plat:P.coin,w),44);const q=min(1,o);if(w>.2)star(f,lerp(x,vx-m*18,q),lerp(y,vy-56,q),26*(1-e),tint(P.coin,w),4);hit(b,f,x,y,a,P.coin,66,7291,28);for(let j=0;j<6;j++){const n=j/6*TAU+.3;lens(f,x+cos(n)*20,y+sin(n)*22,30,4,P.coin,a-.02,.2,n)}}
},'shield');
add('08-03','30,10,16',(b,f,{a,t,px,hy,d})=>{ // 巨箱吞噬：白金巨口在身後張開，把虛影吸入後轟然闔上
 const g=out((a+1)/.4),c=S((a+.12)/.12)**2,k=S((a+1)/.15)*fade(a,.34,.26),y=hy-46,G=lerp(56*g,3,c);if(k>.08){halo(b,px,y,88,P.tongue,k*.8);if(c<.95)shape(b,px,y,[-54,-58,54,58],0,(u,v)=>{const e=hypot(u/52,v/(G+4));if(e>1)return 0;const s=mod(atan2(v,u)*3/TAU+e*2.2+t*1.6,1);return e<.3?P.tongue[0]:s<.2?P.tongue[2]:P.tongue[e<.7?0:1]},P.tongue[0],k);
  if(a<0)for(let i=0;i<14;i++){const h=mod(t*1.4+i*.31,1),n=i*2.4,R=(1-h)*(86+i%3*14);shard(i%3?b:f,px+cos(n)*R,y+sin(n)*R*.75,17*(1-h)+3,3,n-PI/2,i%2?P.plat:P.coin,S(h*4),i,P.plat[1])}
  for(const s of [-1,1])shape(s<0?b:f,px,y+s*G,[-60,-44,60,44],0,(u,v)=>{v*=s;const A=abs(u);if(A>57||v<-23)return 0;const arch=A*A*.0065;if(v<arch){const cu=mod(u+57,16.3)-8.15,i=floor((u+57)/16.3),L=(i%2?22:15)*(1-.2*(A/57)),w=7*(1-(arch-v)/L);return w>0&&abs(cu)<w?P.cream[cu<-1?6:cu<2.6?5:3]:0}if(v>arch+27-A*.13)return 0;if(v<arch+6)return P.coin[v<arch+2?6:4];if(A>48||abs(A-22)<4)return P.coin[u<0?5:3];if(A<11&&v<arch+20)return P.glyph[A+abs(v-arch-13)<8?(u<0?5:3):1];return P.plat[u*.3+v<arch+13?5:3]},P.plat[0],k);for(const s of [-1,1])horn2(b,px+s*48,y-G-14,34,8,s*.7,-s*.9,k,P.coin)}
 if(a>=0){hit(b,f,px,y,a,P.tongue,82,7301,34);for(const s of [-1,1])lens(f,px+s*24,y,80,7,P.plat,a,.22,PI/2);wave(b,px,hy+7,112,P.coin,a,.46,.27);chips(f,px,y,a,16,7302,P.cream,P.plat[0],1.3)}
});
basic('白金寶箱巨獸',(b,f,{a,px,hy,d})=>{ // 白金獠突：一對白金彎角低伏前伸，向上挑擊
 const q=S((a+.16)/.16)**1.4,k=vis(a),x=px+d*lerp(98,42,q),y=hy-lerp(22,42,q),up=lerp(.1,.62,S((a+.06)/.12));if(k>.08){for(let i=0;i<3;i++)ribbon(b,b,u=>[x+d*(4+u*54),y-14+i*14,true],0,1,i===1?10:5,tint(i===1?P.glyph:P.plat,k*q),24);for(const s of [1,-1]){horn2(s>0?b:f,x+d*4,y+s*-15+4,64,8.6,-d*(PI/2-.02+(s>0?.05:-.3)),d*up*(s>0?1.7:1.2),k,P.plat);shape(s>0?b:f,x+d*5,y+s*-15+4,[-6,-12,6,12],0,(u,v)=>hypot(u/5.4,v/10)<1?P.coin[v<-3?6:v<5?4:2]:0,P.coin[0],k)}gem(f,x+d*10,y+2,.8,P.glyph,k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.plat,48,7311,20);for(let i=0;i<2;i++){const h=a-i*.02,g=out(h/.09),z=1-S((h-.12)/.16);if(z>.08&&h>=0)tube(f,u=>{const e=u*g;return [px+d*(26-e*40)+i*13,hy-22-e*74-sin(e*PI)*-d*i*4]},u=>max(.7,5*sin(PI*min(1,u*.94+.03))**.8),i?P.glyph:P.plat,z)}wave(b,px,hy+6,58,P.plat,a,.34,.28)}
});

// ======== 鑽石寶箱主宰 ========
// 切面鑽石：平頂、腰線、收尖的底
const brill=(g,x,y,s,an,k)=>shape(g,x,y,[-27*s,-30*s,27*s,32*s],an,(u,v)=>{u/=s;v/=s;const w=v<-10?14+(v+26)*.7:25*(1-(v+10)/40),A=abs(u);if(v<-26||v>30||A>w)return 0;if(v<-10)return P.dia[A<7?6:u<0?5:3];if(abs(v+9)<1.2)return P.dia[1];const e=u/w;return P.dia[e<-.62?5:e<-.18?6:e<.24?4:e<.66?5:2]},P.dia[0],k);
add('09-01','10,22,60',(b,f,{a,t,px,hy})=>{ // 鑽晶風暴：鑽晶捲成上升風柱，越轉越密後炸開
 const g=S((a+1)/.5),k=S((a+1)/.15)*fade(a,.22,.28);if(k>.08){halo(b,px,hy-50,84,P.dia,k);for(let j=0;j<5;j++){const Y=-4-j*25*g,R=(24+j*9)*lerp(.6,1,g);ribbon(b,f,u=>{const m=u*TAU*.86+t*(8-j*.6)+j;return [px+cos(m)*R,hy+Y+sin(m)*R*.27,sin(m)>0]},0,1,7-j*.5,tint(j%2?P.dia:P.cel,k),54)}
  for(let i=0;i<26;i++){const u=mod(i*.383+t*.75,1),m=i*2.4+t*8.5,R=(26+u*42)*lerp(.6,1,g),z=sin(m)>0;if(u>g)continue;xtal(z?f:b,px+cos(m)*R,hy+2-u*112+sin(m)*R*.27,(9+i%4*3),4+i%3,sin(m)*.9+.4,i%5?P.dia:P.plat,k*sin(clamp(u*1.05)*PI)**.4)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.dia,80,7321,36);for(let i=0;i<14;i++){const m=i/14*TAU+.2,e=out(a/.3),z=fade(a,.32,.26);xtal(i%2?f:b,px+cos(m)*(18+66*e),hy-50+sin(m)*(16+46*e)+30*a*a,14-i%3*3,5,m+PI/2,i%4?P.dia:P.plat,z)}wave(b,px,hy+7,112,P.dia,a,.46,.27);for(let i=0;i<4;i++)star(f,px+(i-1.5)*24,hy-40-(i*31)%50,20*(1-S(abs(a-.08-i*.06)/.12)),P.dia,3)}
});
add('09-02','10,24,58',(b,f,{a,t,px,hy,held})=>{ // 鑽石壁壘：八面晶柱依次破土升起，環成一圈
 const k=held?1:fade(a,.5,.25);if(k<.08)return;halo(b,px,hy-34,74,P.dia,k*(held?.35:.7*S((a+.9)/.5)));const L=[];for(let i=0;i<8;i++){const h=held?1:a+.96-i*.12,q=held?1:out(h/.2);if(h<=0)continue;const [x,y,z,cs,sn]=orbit(px,hy+4,i,8,.39,60,0,.26);L.push([y,x,z,i,h,q])}L.sort((p,q)=>p[0]-q[0]);for(const [y,x,z,i,h,q] of L){const H=(z?(held?34:44):74)*q,on=held?mod(t*2.2,8)-i:9;prism(z?f:b,x,y,H,10.5,k,abs(on)<.6?P.plat:P.dia);prism(z?f:b,x+9,y+3,H*.45,5.5,k,P.dia);if(!held&&h<.3){dust(z?f:b,x,y+3,17,8,h,7330+i,.3);star(f,x,y-H,18*(1-h/.3),P.dia,3)}else if(abs(on)<.6)star(f,x,y-H,11,P.dia,2)}
 if(!held&&a>=0){hit(b,f,px,hy-44,a,P.dia,72,7331,28);wave(b,px,hy+6,112,P.dia,a,.46,.26);wave(b,px,hy-40,90,P.dia,a-.05,.4,.26)}
},'shield');
const RAY=[P.rose,P.coin,P.glyph,P.dia,P.vio];
add('09-03','14,16,52',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 折射光束：白光射進懸空鑽晶，分成五色光束齊射
 const g=out((a+.75)/.25),k=S((a+.75)/.12)*(1-S((a-.24)/.2)),X=lerp(sx,px,.42),Y=min(sy,hy)-84,i=S((a+.42)/.16),q=S((a+.16)/.16);if(k>.08){halo(b,X,Y,54,P.dia,k);if(i>.03){ribbon(b,b,u=>[lerp(sx-d*24,X,u),lerp(sy-54,Y,u),true],0,i,14,tint(P.plat,k),36);ball(b,sx-d*24,sy-54,7,P.dia,k)}
  if(q>.03)for(let j=0;j<5;j++){const n=(j-2),y1=hy-46+n*17,x1=px-d*(30-abs(n)*7);ribbon(j===2?f:b,b,u=>[lerp(X,x1,u),lerp(Y,y1,u)+n*sin(u*PI)*9,true],0,q,j===2?11:9,tint(RAY[j],k),50)}
  brill(f,X,Y,g,sin(t*3)*.08,k);for(let j=0;j<3;j++)star(f,X+[-22,20,3][j],Y+[-14,-20,24][j],12*(.5+.5*sin(t*11+j*2)),tint(P.dia,k),2)}
 if(a>=0){hit(b,f,px,hy-46,a,P.dia,70,7341,24);for(let j=0;j<5;j++)hit(b,f,px-d*(12-abs(j-2)*4),hy-46+(j-2)*17,a-.02-j*.03,RAY[j],26,7342+j,8);for(let j=0;j<10;j++){const m=j/10*TAU,e=out(a/.26);shard(j%2?f:b,px+cos(m)*(16+48*e),hy-46+sin(m)*(14+36*e),17*fade(a,.26,.24)+1,4,m+PI/2,RAY[j%5],fade(a,.36,.2),j,P.dia[0])}wave(b,px,hy+6,90,P.dia,a,.42,.27)}
});
basic('鑽石寶箱主宰',(b,f,{a,t,px,hy,d})=>{ // 鑽光折射：切面鑽石旋入，白光在身前分折成三色晶芒
 const q=S((a+.24)/.15),e=S((a+.09)/.09),k=vis(a,.16),X=px+d*lerp(104,46,q),Y=hy-66;if(k>.08){for(let i=0;i<3;i++)star(b,X+d*(20+i*13),Y+(i%2?7:-6),9-i*2,tint(P.dia,k),2);halo(b,X,Y,34,P.dia,k);brill(f,X,Y,.86,(1-q)*5,k);if(e>.03)for(let i=0;i<3;i++)shape(i===1?f:b,X,Y,[-7,-88,7,0],aim(px-d*6-X,hy-74+i*22-Y),(u,v)=>{const L=hypot(px-d*6-X,hy-74+i*22-Y)+14,z=-v/(L*e);if(z<0||z>1)return 0;const w=6*sin(PI*(z*.92+.06))**.6;return abs(u)<w?RAY[[0,2,4][i]][abs(u)<w*.35?6:u<0?5:3]:0},RAY[[0,2,4][i]][0],k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.dia,46,7351,18);for(let i=0;i<9;i++){const m=i/9*TAU+.3,g=out(a/.17);shard(i%2?f:b,px+cos(m)*(12+28*g),hy-54+sin(m)*(12+24*g),14*(1-S((a-.1)/.2))+1,3.6,m+PI/2,RAY[[0,2,4][i%3]],1-S((a-.24)/.12),i,P.dia[0])}}
});

// ======== 神話寶箱神 ========
const PILE=(()=>{const r=seeded(7360),o=[];for(let i=0;i<54;i++){const row=i<17?0:i<31?1:i<42?2:i<50?3:4,n=[17,14,11,8,4][row],j=i-[0,17,31,42,50][row],u=n>1?j/(n-1)*2-1:0;o.push({x:u*(64-row*12)+(r()-.5)*6,y:4-row*10.5+(r()-.5)*4+u*u*2,k:floor(r()*7),at:r()*.32+row*.09,an:(r()-.5)*.8,z:r()})}return o})();
const treasure=(g,q,x,y,t,k,fall)=>{const sq=fall?cos(t*13+q.an*9):.55+q.z*.4;q.k<4?coin(g,x,y,8.2,sq,k):q.k===4?gem(g,x,y,.74,GEMS[floor(q.z*5)],k,q.an):ingot(g,x,y,.86,q.an,k)};
add('10-01','44,28,14',(b,f,{a,t,px,hy,held})=>{ // 神藏鎮壓：珍寶如瀑傾落，把玩家半身埋進寶山
 const k=held?1:1;halo(b,px,hy-30,80,P.coin,held?.4:.9*S((a+.9)/.4));for(const [i,q] of PILE.entries()){const h=held?1:a+.78-q.at*1.35,Z=held?1:clamp(h/.3),y=lerp(hy-190,hy+q.y,Z*Z);if(h<=0)continue;const back=i%5===0,G=back?b:f;if(Z<1){ribbon(b,b,u=>[px+q.x,y-10-u*30,true],0,1,3.4,P.coin,8)}treasure(G,q,px+q.x,y+(Z>=1&&!held&&a>0&&a<.16?sin(a*50+i)*2:0),t+i,k,Z<1)}
 if(held){const u=mod(t*.8,3);star(f,px+[-34,20,2][floor(u)],hy-[8,20,36][floor(u)],15*sin(mod(u,1)*PI),P.coin,3)}
 else if(a>=0){hit(b,f,px,hy-26,a,P.coin,82,7361,34);wave(b,px,hy+8,122,P.coin,a,.46,.26);for(const s of [-1,1])dust(b,px+s*58,hy+9,36,18,a,7362+s,.6);motes(f,7364,16,px,hy-44,60,26,a,.8,P.coin,40)}
});
add('10-02','46,34,10',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 萬寶神光：九件珍寶扇形展開，光芒匯成一道轟向玩家
 const g=S((a+1.05)/.6),k=S((a+1.05)/.15)*(1-S((a-.22)/.22)),X=lerp(sx,px,.24),Y=sy-86,q=S((a+.12)/.12);if(k>.08){halo(b,X,Y,72,P.coin,k);for(let i=0;i<9;i++){const h=a+1-i*.07,z=out(h/.18);if(h<=0)continue;const n=(i-4)/4*1.75,R=62*z,x=X+sin(n)*R,y=Y+18-cos(n)*R*.82;if(h>.2)ribbon(b,b,u=>[lerp(x,X,u),lerp(y,Y+18,u),true],0,S((h-.2)/.2),4.6,tint(i%2?P.coin:GEMS[i%5],k),20);halo(b,x,y,17,i%3===1?GEMS[i%5]:P.coin,k);i%3===0?coin(f,x,y,10,cos(t*3+i)*.4+.6,k):i%3===1?gem(f,x,y,.95,GEMS[i%5],k):ingot(f,x,y,.95,0,k)}
  const c=S((a+.5)/.45);if(c>.05){ball(f,X,Y+18,4+10*c,P.coin,k);star(f,X,Y+18,(24+12*sin(t*22))*c,tint(P.coin,k),4)}if(q>.03)for(const [w,p,o] of [[30,P.coin,0],[14,P.cream,1]])ribbon(o?f:b,b,u=>[lerp(X,px-d*16,u),lerp(Y+18,hy-46,u),true],0,q,w*(1-S((a-.14)/.22)*.8),tint(p,k),50)}
 if(a>=0){hit(b,f,px,hy-48,a,P.coin,86,7371,38);for(let i=0;i<9;i++){const m=i/9*TAU+.2,e=out(a/.3),z=fade(a,.34,.24),x=px+cos(m)*(18+54*e),y=hy-48+sin(m)*(16+40*e)+40*a*a;i%3?coin(i%2?f:b,x,y,6.6,cos(t*12+i),z):gem(f,x,y,.6,GEMS[i%5],z)}wave(b,px,hy+7,112,P.coin,a,.46,.27)}
});
add('10-03','10,40,28',(b,f,{a,t,px,hy})=>{ // 神箱再生：散開的箱體碎片合攏，翠光由下往上補好裂縫
 const g=S((a+1)/.3),k=g*fade(a,.5,.24),c=S((a+.72)/.62);if(k<.08)return;halo(b,px,hy-40,72,P.jade,k*(.25+.5*c));for(let i=0;i<10;i++){const n=i/10*TAU+.3,R=lerp(88,30,c),x=px+cos(n)*R*1.05,y=hy-42+sin(n)*R*.72,z=1-S((a+.08)/.12);if(z>.08)shape(sin(n)>0?f:b,x,y,[-14,-12,14,12],n*.7*(1-c)+(1-c)*t,(u,v)=>{const e=abs(u)/12.5+abs(v+u*.25)/14;if(e>1||v>9||u>9+v*.4)return 0;return v<-6||u<-8?P.coin[5]:abs(u-v)<1.4?P.coin[4]:P.shen[u<0?3:2]},P.coin[0],k*z)}
 const L=S((a+.62)/.62);if(L>.03){for(let i=0;i<9;i++){const s=(i-4)/4,h=(58+(1-abs(s))*60)*L;lick(i%2?b:f,px+s*50,hy+8,h*(i%2?1:.42),9,s*.1,t+i,i%3?P.jade:P.glyph,k)}ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*54,hy+4-L*92+sin(m)*14,sin(m)>0]},0,1,6,tint(P.jade,k*(1-S((a-.05)/.2))),50)}
 if(a>=0){hit(b,f,px,hy-44,a,P.jade,76,7381,26);const o=out(a/.24);for(const s of [-1,1])wing(b,b,px+s*18,hy-46,s,o,1.05,k,P.coin,P.jade,7);for(let i=0;i<5;i++)gem(i%2?f:b,px+(i-2)*22,hy-20-out(a/.6)*(56+i%2*20),.62,P.jade,k);motes(f,7382,24,px,hy-30,54,34,a,.85,P.jade,78);wave(b,px,hy+6,112,P.jade,a,.46,.27)}
});
basic('神話寶箱神',(b,f,{a,px,hy,d})=>{ // 神羽拂金：金翼扇動，五枚長短交錯的翎羽掃過
 const o=out((a+.25)/.09),sw=S((a+.12)/.14),k=vis(a,.12),X=px+d*88,Y=hy-46;if(k>.08){halo(b,X,Y-14,48,P.coin,k);wing(b,f,X,Y,-d,o*(1-.42*sw),1.02,k,P.coin,P.glyph,8)}
 for(let i=0;i<7;i++){const at=(i-6)*.022,q=clamp((a-at+.13)/.13);if(q<=0||a-at>.03)continue;const x=lerp(X-d*16,px+d*((i*5)%7-3)*3,q),y=lerp(Y-34+i*4,hy-82+i*9,q)-sin(q*PI)*10,m=-d*(PI/2-.1+(i-3)*.05);ribbon(b,b,u=>[x+d*(8+u*30),y+sin(u*3)*3,true],0,1,4,P.coin,14);plume(f,x,y,.78+i%2*.24,m,1,i%2?P.cream:P.coin,P.glyph)}
 if(a>=0){hit(b,f,px,hy-54,a,P.coin,46,7391,18);for(let i=0;i<4;i++)lens(f,px,hy-74+i*14,54-i%2*12,4.4,i%2?P.glyph:P.coin,a-i*.015,.18,-d*.12);const r=seeded(7392);for(let i=0;i<8;i++){const m=r()*TAU,v=60+r()*80;plume(i%2?f:b,px+cos(m)*v*a,hy-54+sin(m)*v*a*.8+70*a*a,.36+r()*.14,m+a*8,1-S((a-.24)/.14),i%2?P.coin:P.cream,P.glyph)}}
});

// ======== 遠古魔像 ========
const armSeg=(g,x,y,r,k,seed,p=P.stone)=>{rock(g,x,y,r,seed*.7,seed,p,k)};
add('11-01','30,28,18',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 石拳：石節一段段接長，巨拳平轟後收回
 const q=S((a+.24)/.24)**1.7*(1-S((a-.16)/.34)),k=S((a+.6)/.12)*fade(a,.42,.2),X=sx-d*22,Y=sy-46,x=lerp(X-d*8,px+d*20,q),y=lerp(Y,hy-48,q);if(k>.08){for(let i=0;i<5;i++){const u=(i+.3)/5.6;armSeg(b,lerp(X,x,u),lerp(Y,y,u)+sin(u*PI)*5,12+i%2*2,k,i+3)}if(q>.1&&a<.05)for(let i=0;i<4;i++)ribbon(b,b,u=>[x+d*(20+u*80*q),y-24+i*16,true],0,1,i%2?6:11,tint(i%2?P.glyph:P.stone,k*q),28);stoneFist(f,x,y,1.32,-d*PI/2,k,S((a+.5)/.3),P.stone,d);leafy(f,x+d*16,y-26,1.1,k,7401)}
 if(a>=0){hit(b,f,px,hy-48,a,P.earth,78,7402,34);lens(f,px-d*20,hy-48,84,9,P.stone,a,.2);chips(f,px,hy-42,a,20,7403,P.stone,P.stone[0],1.4);wave(b,px,hy+7,96,P.glyph,a,.42,.27);dust(b,px,hy+9,60,24,a,7404,.6)}
});
const slab=(g,x,y,W,H,an,k,lit,m=1)=>shape(g,x,y,[-W-1,-H-1,W+1,H+1],an,(u,v)=>{const A=abs(u),w=W*(v>H*.3?1-(v-H*.3)/(H*1.7):1);if(A>w||abs(v)>H)return 0;if(A>w-2.6||abs(v)>H-2.6)return P.stone[u+v<0?6:2];if(fret(u*m,v+1,min(W,H)*.58))return P.glyph[lit?5:3];return P.stone[noise(u*4+50,v*4+70)>.6?5:u+v<-6?5:u<W*.3?4:3]},P.stone[0],k);
add('11-02','26,32,20',(b,f,{a,t,px,hy,held})=>{ // 古甲：雙肩石甲落位，胸甲左右閉合發亮
 const k=held?1:fade(a,.52,.24);if(k<.08)return;const T=held?1:0,pul=held?S(sin(t*2)*2-.6):0,h=i=>held?1:S((a+.82-i*.2)/.2);halo(b,px,hy-50,72,P.glyph,k*(held?.4:.7*S((a+.8)/.6)));
 for(const s of [-1,1]){const q=h(0),c=h(2),l=h(3);if(q>.03){slab(f,px+s*lerp(96,40,q),hy-lerp(130,72,q),19,15,s*.34,k*S(q*3),!held&&a>-.02&&a<.3||pul>.5,s);leafy(f,px+s*lerp(96,40,q),hy-lerp(130,72,q)-14,1,k*q,7410+s)}if(c>.03)slab(f,px+s*lerp(70,14.5,c),hy-40,14,24,0,k*S(c*3),!held&&a>-.02||pul>.3,s);if(l>.03)slab(b,px+s*lerp(80,46,l),hy-14,12,19,s*-.12,k*S(l*3),false,s)}
 if(!held){for(const [i,at] of [-.62,-.22,-.02].entries()){const z=a-at;if(z>=0&&z<.3)for(const s of [-1,1])star(f,px+s*[40,14,46][i],hy-[72,40,14][i],22*(1-z/.3),P.glyph,3)}if(a>=0){hit(b,f,px,hy-42,a,P.glyph,72,7411,26);wave(b,px,hy+6,104,P.glyph,a,.46,.27);chips(f,px,hy-30,a,10,7412,P.stone,P.stone[0],1)}}
},'shield');
add('11-03','36,28,16',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 震地：重落的震波犁開地面，石板一排排掀起衝向玩家
 const X=sx-d*10,L=abs(px-X);for(let i=0;i<8;i++){const u=i/7,h=a+.26-u*.26,x=lerp(X,px,u),y=lerp(sy,hy,u)+6,z=out(h/.07)*(1-S((h-.3)/.24));if(h<=0||z<.08)continue;const H=(24+u*26)*z;for(const s of [-1,1])shape(s>0?f:b,x+s*8,y+s*6,[-13,-H-4,13,4],s*.16-d*.18,(U,v)=>{const A=abs(U),n=noise(U*6+i*31,40)*7;if(v>2||v<-H+n||A>11)return 0;return v<-H+n+3?P.stone[6]:abs(v+H*.5)<1.2&&A<8?P.glyph[4]:P.stone[U<-4?5:U<4?4:2]},P.stone[0],z);dust(b,x,y+3,28,16,h,7420+i,.42)}
 const k=S((a+.26)/.03)*fade(a,.36,.26);if(k>.08){tube(b,u=>[lerp(X,px,u*clamp((a+.26)/.26)),lerp(sy,hy,u*clamp((a+.26)/.26))+8+sin(u*17)*4],u=>5.5-u*2,P.glyph.map((c,i)=>i<2?P.stone[0]:c),k)}
 if(a>=0){hit(b,f,px,hy-24,a,P.earth,78,7431,34);cracks(b,px,hy+8,110,out(a/.1),fade(a,.46,.24),7432,P.stone);wave(b,px,hy+8,126,P.glyph,a,.48,.26);chips(f,px,hy-4,a,24,7433,P.stone,P.stone[0],1.5);for(let i=0;i<5;i++)rock(i%2?f:b,px+(i-2)*30*out(a/.2),hy-8-sin(clamp(a/.6)*PI)*(46+i%2*22),8+i%3*3,a*6+i,7434+i,P.stone,fade(a,.5,.2))}
});
basic('遠古魔像',(b,f,{a,t,px,hy,d})=>{ // 古岩滾擂：青苔巨岩沿地滾來，撞上後抖落碎石與綠葉
 const q=S((a+.25)/.25),bk=S(a/.2),k=vis(a,.17),x=px+d*(a<0?lerp(108,24,q):24+16*bk),y=hy-24-(a<0?abs(sin(q*PI*2))*6:sin(bk*PI)*8),n=-d*q*7;if(k>.08){dust(b,x+d*26,hy+7,30,16,mod(a+.25,.3),7441,.34);for(let i=0;i<3;i++)ribbon(b,b,u=>[x+d*(16+u*44*(1-bk)),y-16+i*17,true],0,1,i===1?9:5,tint(P.stone,k*(1-bk)),20);rock(f,x,y,31,n,7442,P.stone,k,P.glyph);for(let i=0;i<3;i++){const m=n+i*2.1;leafy(f,x+sin(m)*24,y-cos(m)*24,.95,k,7443+i)}}
 if(a>=0){hit(b,f,px,hy-42,a,P.earth,46,7446,18);chips(f,px,hy-30,a,9,7447,P.stone,P.stone[0],1);cracks(b,px,hy+7,54,out(a/.1),1-S((a-.2)/.16),7448,P.stone);const r=seeded(7449);for(let i=0;i<9;i++){const m=r()*TAU,v=60+r()*70;shard(i%2?f:b,px+cos(m)*v*a,hy-46+sin(m)*v*a+60*a*a,8,3,m+a*9,P.moss,1-S((a-.26)/.14),i,P.moss[0])}}
});

// ======== 符文魔像 ========
add('12-01','48,18,8',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 火符爆破：三張火符旋飛貼身，符心起火後連環引爆
 for(let i=0;i<3;i++){const at=(i-1)*.1,h=a-at,q=S((a+.62-i*.07)/.34),go=1-S((h+.0)/.03),x1=px+[14,-16,3][i]*d,y1=hy-[64,40,24][i],x=lerp(sx-d*18,x1,q),y=lerp(sy-58,y1,q)-sin(q*PI)*(34+i*12),k=S((a+.75-i*.07)/.08)*go;if(k>.08){if(q>.03&&q<.98)for(let j=1;j<4;j++){const e=max(0,q-j*.07);lick(b,lerp(sx-d*18,x1,e),lerp(sy-58,y1,e)-sin(e*PI)*(34+i*12)+8,20-j*3,6,d*1.1,t+j,P.blaze,k)}const w=S((h+.24)/.22);talisman(f,x,y,1.05+.12*w*sin(t*50),d*(.2-i*.2)+(1-q)*t*4,i,k,q<.98?cos((1-q)*9):1);if(w>.05){halo(b,x,y,34*w,P.blaze,k);for(let j=0;j<5;j++)lick(f,x+(j-2)*5,y+15,(20+j%2*9)*w,5,(j-2)*.16,t+j,P.blaze,k*w)}}
  if(h>=0){hit(b,f,x1,y1,h,P.blaze,i===1?74:54,7451+i,i===1?32:18);const z=1-S((h-.12)/.24),e=out(h/.18);if(z>.08)for(let j=0;j<7;j++){const m=j/7*TAU+i;lick(j%2?f:b,x1+cos(m)*(8+26*e),y1+sin(m)*(8+22*e),36*z,9.5,aim(cos(m),sin(m)),t+j,j%2?P.blaze:P.sun,z)}for(let j=0;j<4;j++){const m=j*1.7+i,v=80+j*18;shape(f,x1+cos(m)*v*h,y1+sin(m)*v*h-30*h+90*h*h,[-5,-4,5,4],m+h*9,(u,w)=>abs(u)<4&&abs(w)<3?P.paper[u<0?4:2]:0,P.blaze[2],1-S((h-.3)/.2))}}}
 if(a>=0){wave(b,px,hy+7,100,P.blaze,a,.44,.27);motes(f,7455,16,px,hy-40,46,32,a,.74,P.blaze,64)}
});
// 刻紋石符：n 決定字形，lit 是否點亮
const RUNES=[(u,v)=>abs(abs(u)+abs(v)*.8-7)<1.5||hypot(u,v)<2.2,(u,v)=>abs(mod(v-sin(u*.55)*2.6+30,6.4)-3.2)<1.2&&abs(u)<8&&abs(v)<9,(u,v)=>{const e=hypot(u,v);return e<9&&mod(e-(atan2(v,u)+PI)/TAU*5.4,5.4)<2.1},(u,v)=>{const t=max(v-6,-v*.5-4.5+abs(u)*.9+1.2);return abs(t)<1.1&&v<8&&v>-10||hypot(u,v-1.5)<1.8},(u,v)=>abs(u)<7.5&&abs(v)<10&&mod(v-abs(u)*.7+40,6)<2.1,(u,v)=>hypot(u,v)<8.6&&hypot(u-3.4,v-1.4)>6.6||hypot(u-3.4,v-1.4)<2.1];
const runeSlab=(g,x,y,s,n,lit,k,p=P.glyph,sq=1)=>{sq=max(.3,abs(sq));shape(g,x,y,[-12*s*sq-1,-15*s-1,12*s*sq+1,15*s+1],0,(u,v)=>{const U=u/s/sq,V=v/s,A=abs(U),B=abs(V);if(A>12||B>15||A+B>22)return 0;if(A>10||B>13||A+B>19.6)return P.coin[U+V<0?5:3];if(RUNES[n%6](U,V))return p[lit?5:3];return lit?p[1]:P.stone[U<-3?4:U<4?3:2]},P.stone[0],k)};
add('12-02','8,34,38',(b,f,{a,t,px,hy,held})=>{ // 護體符文：六枚青符依序點亮，環成一圈護陣
 const k=held?1:fade(a,.52,.24);if(k<.08)return;const g=held?1:S((a+.95)/.25),rot=held?t*.8:(a+.95)*1.5,R=54;halo(b,px,hy-40,70,P.glyph,k*g*(held?.35:.7));const n=held?6:clamp((a+.75)/.75)*6;for(const [j,Y] of [[0,-22],[1,-58]])ribbon(b,f,u=>{const m=rot+u*TAU;return [px+cos(m)*R,hy+Y+sin(m)*R*.26,sin(m)>0]},0,n/6,j?3.4:4.6,tint(P.glyph,k),56);
 for(let i=0;i<6;i++){const [x,y,z,cs,sn]=orbit(px,hy,i,6,rot,R*(held?1:lerp(1.7,1,g)),-40,.26),h=n-i,lit=held?floor(t*2.4)%6===i||z:h>.5;runeSlab(z?f:b,x,y+sin(t*2+i)*2,1.02,i,lit,k*g,P.glyph,.4+.6*abs(sn));if(!held&&h>.4&&h<2.2)star(z?f:b,x,y,22*(1-abs(h-1)/1.2),P.glyph,3)}
 if(!held&&a>=0){hit(b,f,px,hy-40,a,P.glyph,74,7461,28);for(let i=0;i<2;i++)wave(b,px,hy+6-i*44,108-i*20,P.glyph,a-i*.05,.44,.27)}
},'shield');
// 衰弱符印：倒三角印框，中央一道下折箭紋
const weakSeal=(g,x,y,s,k,ph)=>shape(g,x,y,[-28*s,-26*s,28*s,28*s],0,(u,v)=>{u/=s;v/=s;const A=abs(u),w=(26-v)*.52;if(v<-24||v>26||A>w)return 0;if(A>w-3.2||v<-21)return P.weak[u<0?6:4];if(A>w-4.8||v<-19.6)return P.weak[0];const q=v+30+A*.9,m=mod(q-ph,13);return A<w-6&&m<4.4?P.weak[m<1.6?6:5]:P.weak[v<-6?2:1]},P.weak[0],k);
add('12-03','26,10,44',(b,f,{a,t,px,hy,held})=>{ // 衰弱符文：巨大紫印自頭頂壓下，縮成小印留在身上，力氣沿下行紋流失
 if(held){const y=hy-110+sin(t*2.4)*2;halo(b,px,y,28,P.weak,.6);weakSeal(f,px,y,.68,1,t*15);for(let i=0;i<4;i++){const u=mod(t*.6+i/4,1),s=i%2?1:-1,x=px+s*(27+i*2);shape(i%2?f:b,x,hy-70+u*66,[-7,-6,7,7],0,(U,V)=>{const q=V-(-3+(4-abs(U))*1.05);return abs(U)<6&&q>-1&&q<2.6?P.weak[q<.6?6:4]:0},P.weak[0],sin(u*PI))}return}
 const g=out((a+.9)/.3),q=S((a+.3)/.3)**1.6,k=S((a+.9)/.12),s=a<0?lerp(1.9,1.35,q)*g:lerp(1.35,.68,S((a-.12)/.3)),y=a<0?lerp(hy-146,hy-58,q):lerp(hy-58,hy-110,S((a-.12)/.34));halo(b,px,y,72*s*.6,P.weak,k);if(q>.05&&a<.1)for(let i=0;i<5;i++)ribbon(b,b,u=>[px+(i-2)*17,y-34-u*52*q,true],0,1,i%2?5:9,tint(P.weak,q*(1-S(a/.1))),20);weakSeal(a<.12?b:f,px,y,s,k,t*22);for(let i=0;i<4;i++){const h=clamp((a+.7-i*.08)/.2);if(h>0&&a<.05)runeSlab(f,px+[-46,46,-34,34][i],y+[-16,-16,24,24][i],.62,i,true,h*(1-S(a/.05)),P.weak)}
 if(a>=0){hit(b,f,px,hy-54,a,P.weak,72,7471,26);wave(b,px,hy+6,92,P.weak,a,.44,.27);for(let i=0;i<7;i++){const h=a-i*.04,u=h/.45;if(u>0&&u<1)tube(i%2?f:b,e=>[px+(i-3)*11,hy-86+u*70+e*20],e=>3.4*(1-e*.8),P.weak,sin(u*PI))}motes(f,7472,16,px,hy-60,42,30,a,.74,P.weak,-66)}
});
basic('符文魔像',(b,f,{a,t,px,hy,d})=>{ // 符紋旋印：青金方印刻紋逐筆亮起，翻轉拍在身上
 const q=S((a+.14)/.14)**1.5,w=clamp((a+.25)/.14),k=vis(a),x=px+d*(lerp(72,8,q)+16*S((a-.05)/.14)),y=hy-54,sq=a<-.02?max(.2,abs(cos((1-q)*PI*1.5))):1,z=1.02;if(k>.08){halo(b,x,y,48,P.glyph,k);for(let i=0;i<3;i++)ribbon(b,b,u=>[x+d*(16+u*60*(1-S(a/.1))),y-20+i*20,true],0,1,i===1?10:5,tint(P.glyph,k*(1-S(a/.12))),24);shape(f,x,y,[-28*z*sq-1,-29*z,28*z*sq+1,29*z],0,(u,v)=>{const U=u/z/sq,V=v/z,m=max(abs(U),abs(V));if(m>27||abs(U)+abs(V)>48)return 0;if(m>22.5)return P.coin[U+V<0?6:3];if(m>21)return P.stone[0];const A=mod(atan2(V,U)/TAU+.25,1);return fret(U,V,18)?P.glyph[A<w?5:2]:P.stone[U+V<-10?5:U+V<12?4:3]},P.coin[0],k)}
 if(a>=0){hit(b,f,px,y,a,P.glyph,46,7481,18);const e=out(a/.18),z2=1-S((a-.16)/.16);for(let i=0;i<4;i++)runeSlab(i%2?f:b,px+[-1,1,-1,1][i]*(16+26*e),y+[-1,-1,1,1][i]*(12+22*e),.5,i,true,z2);wave(b,px,hy+6,60,P.glyph,a,.36,.28)}
});

// ======== 泰坦魔像 ========
const cubeFist=(g,x,y,s,an,k,glow)=>shape(g,x,y,[-27*s,-29*s,27*s,27*s],an,(u,v)=>{u/=s;v/=s;const A=abs(u);if(A>26||v>26)return 0;if(v<-20){const z=(-20-v)/8;return z<1&&A<26-z*5?P.stone[6]:0}if(A>23||v>23)return P.stone[u<0?5:1];const c=mod(u+24,16);if(v<-6&&(c<1.4||v>-7.4))return P.stone[1];if(v>=-6&&fret(u,v-8.6,12.4))return P.glyph[glow>.5?5:4];return P.stone[noise(u*4+90,v*4+60)>.62?5:u<-8?5:u<10?4:3]},P.stone[0],k);
add('13-01','30,30,24',(b,f,{a,t,px,hy,d})=>{ // 泰坦重拳：方形符石巨拳從側下方劃弧上揮
 const q=S((a+.26)/.3)**1.4,k=S((a+.62)/.15)*(1-S((a-.24)/.2)),n=lerp(1.95,-.5,q),R=86,X=px+d*26,Y=hy-24,C=e=>[X+d*sin(e)*R*.72-d*(1-q)*0,Y-cos(e)*R*.8],[x,y]=C(n);if(k>.08){if(q>.03)ribbon(b,b,u=>[...C(lerp(1.95,n,u)),true],0,1,40,tint(P.stone,k*(1-S((a-.06)/.16))),50);if(q>.03)ribbon(b,b,u=>{const [i,j]=C(lerp(1.85,n,u));return [i-d*13,j,true]},0,1,11,tint(P.glyph,k*(1-S((a-.06)/.16))),50);halo(b,x,y,54,P.glyph,k);for(let i=1;i<4;i++){const [i1,j1]=C(n+i*.36);rock(b,i1+d*i*6,j1+i*3,15,i,7490+i,P.stone,k)}cubeFist(f,x,y,1.22,-d*lerp(-.2,.75,q),k,S((a+.5)/.3))}
 if(a>=0){hit(b,f,px+d*4,hy-62,a,P.glyph,80,7491,34);lens(f,px+d*2,hy-62,94,10,P.stone,a,.22,PI/2-d*.24);chips(f,px,hy-56,a,20,7492,P.stone,P.stone[0],1.5);wave(b,px,hy+7,100,P.glyph,a,.44,.27);cracks(b,px+d*22,hy+8,62,out(a/.1),fade(a,.36,.26),7493,P.stone)}
});
add('13-02','34,28,18',(b,f,{a,t,px,hy})=>{ // 巨神踐踏：巨大石足從天踩下，地面塌陷裂開
 const g=S((a+.75)/.2),q=S((a+.22)/.22)**2,k=g*fade(a,.32,.24),y=a<0?lerp(hy-124,hy+8,q):hy+8-70*S((a-.24)/.3),sh=S((a+.7)/.6);if(k>.08){shape(b,px,hy+8,[-66,-19,66,19],0,(u,v)=>hypot(u/64,v/17)<sh?P.stone[a>0&&hypot(u/64,v/17)>.8?2:0]:0,0,a<0?.45*k:k);if(a<.03)for(let i=0;i<4;i++)ribbon(b,b,u=>[px+(i-1.5)*24,y-70-u*60*q,true],0,1,i%2?6:11,tint(P.stone,q*k),20);
  shape(f,px,y,[-52,-112,52,3],0,(u,v)=>{const A=abs(u),h=-v;if(h<0||h>110)return 0;if(h<34){const w=47-max(0,h-20)*.6;if(A>w)return 0;const c=mod(u+48,24);if(h<17&&(c<1.8))return P.stone[0];if(h<17)return P.stone[h>14?6:c<9?5:c<17?4:2];if(h<19.4)return P.coin[u<0?5:3];return P.stone[u<-16?5:u<14?4:2]}if(h<42)return A<36?P.coin[h>39.6?6:u<-10?5:3]:0;const w=26+(h-42)*.12;if(A>w)return 0;if(fret(u,h-66,15))return P.glyph[5];if(mod(h-42,48)<1.8)return P.stone[1];return h>96&&noise(u*7+50,h*6)<(h-96)/15?0:P.stone[noise(u*4+70,h*4+30)>.62?5:u<-9?5:u<10?4:2]},P.stone[0],k);leafy(f,px-32,y-42,1.2,k,7501);leafy(f,px+30,y-38,1.2,k,7502)}
 if(a>=0){hit(b,f,px,hy-14,a,P.earth,88,7503,38);cracks(b,px,hy+8,130,out(a/.1),fade(a,.5,.22),7504,P.stone);for(let i=0;i<2;i++)wave(b,px,hy+8,140-i*34,i?P.glyph:P.stone,a-i*.07,.5,.26);chips(f,px,hy-2,a,26,7505,P.stone,P.stone[0],1.6);for(const s of [-1,1])dust(f,px+s*62,hy+11,44,26,a,7506+s,.75)}
});
add('13-03','28,32,26',(b,f,{a,t,px,hy,held})=>{ // 泰坦壁壘：岩牆由中央向外層層堆起，側板合攏鎖住
 const k=held?1:fade(a,.52,.24);if(k<.08)return;halo(b,px,hy-44,78,P.glyph,k*(held?.3:.6*S((a+.9)/.6)));const lit=held?S(sin(t*2)*2-.7):S(a/.05)*fade(a,.3,.3);
 for(let r=0;r<5;r++)for(let c=-2;c<3;c++){const at=-.98+abs(c)*.16+r*.075,h=held?1:a-at,q=held?1:S(h/.16);if(h<=0)continue;const low=r<2,W=11.5,x=px+c*23+(r%2?0:0),y=hy+7-r*19-(1-q)*-46,g=low&&abs(c)>1?f:b;if(low&&abs(c)<=1&&r>0&&held)continue;block(r===0?f:g,x,y-(r===0?0:0),W,r===0?14:17,2.6,k*S(q*2.5),P.stone,(u,v)=>(r+c)%2===0&&fret(u,v,6)?P.glyph[lit>.4?5:3]:0)}
 const s1=held?1:S((a+.26)/.26);if(s1>.03)for(const s of [-1,1]){const x=px+s*lerp(104,66,s1);block(f,x,hy+10,15,held?74:92,5,k*S(s1*3),P.stone,(u,v)=>fret(u,v+16,9)?P.glyph[lit>.4?5:4]:abs(v-14)<3||abs(v+34)<3?P.coin[u<0?5:3]:0);leafy(f,x,hy-(held?68:86),1.2,k,7511+s)}
 if(!held&&a>=0){hit(b,f,px,hy-44,a,P.glyph,78,7513,28);wave(b,px,hy+8,130,P.glyph,a,.48,.26);for(const s of [-1,1])dust(f,px+s*66,hy+11,30,16,a,7514+s,.6)}
},'shield');
basic('泰坦魔像',(b,f,{a,t,px,hy,d})=>{ // 泰坦落槌：長柄巨石槌劃弧砸落，地面裂開兩道斷層
 const q=S((a+.2)/.2)**1.8,k=vis(a,.17),X=px+d*88,Y=hy-20,n=-d*lerp(-.25,1.28,q),L=88,x=X+sin(n)*L,y=Y-cos(n)*L;if(k>.08){ribbon(b,b,u=>{const e=-d*lerp(-.25,lerp(-.25,1.28,q),u);return [X+sin(e)*L,Y-cos(e)*L,true]},0,1,30,tint(P.stone,k*(1-S(a/.14))),44);tube(b,u=>[lerp(X,x,u),lerp(Y,y,u)],()=>4.4,P.wood2,k);for(const u of [.2,.72])ball(b,lerp(X,x,u),lerp(Y,y,u),6.4,P.coin,k);shape(f,x,y,[-32,-22,32,22],n,(u,v)=>{const A=abs(u);if(A>30||abs(v)>19||A>24&&abs(v)>19-(A-24))return 0;if(A>24)return P.stone[u<0?6:2];if(A>21)return P.coin[v<0?6:3];if(fret(u,v,12.6))return P.glyph[q>.5?5:4];return P.stone[u+v<-10?5:u+v<14?4:3]},P.stone[0],k)}
 if(a>=0){hit(b,f,px,hy-30,a,P.earth,48,7521,20);const z=1-S((a-.22)/.16),g=out(a/.09);for(const s of [-1,1])shape(b,px,hy+8,[-74,-22,74,22],0,(u,v)=>{const U=u*s;if(U<4||U>70*g)return 0;const c=sin(U*.23)*4*s+s*U*.11,w=6.4*(1-U/(72*g));return abs(v-c)<w?abs(v-c)<w*.45?P.glyph[4]:P.stone[0]:0},P.stone[1],z);chips(f,px,hy-6,a,11,7522,P.stone,P.stone[0],1.1);wave(b,px,hy+8,78,P.stone,a,.36,.27)}
});

// ---- 接回怪物路由 ----
let warded=-1e9;
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward==='shield')art.paint=(b,f,A)=>{warded=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 護體招式本身就是護盾，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&key==='shield'&&performance.now()-warded<120||owns.call(F,id,key);
Object.assign(F.kit,{coin,ingot,block,fret,stoneFist,prism,runeSlab});
})(window);
