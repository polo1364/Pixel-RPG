// 像素版特效 P08：玄石洞窟 13 種敵人的 22 招技能與 13 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；護盾、反擊架勢與束縛的本體留在場上直到狀態解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.stone)return;
const {tint,P,INK,S,clamp,hex,seeded,noise,halo,shard,line,bolt,sparks,gather,star,dust,lerp,lens,wave,motes,chips,ribbon,ellipse,arc,shape,flames,chain,talisman,flare,tube,gem,ball,hit:burst,beam,claw,stone,jaws,cracks}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,exp}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,env=(a,i,o,d=.2)=>S((a-i)/.14)*(1-S((a-o)/d)),beat=(a,at,w=.2)=>a<at?0:exp(-(a-at)/w*2.2);
const pal=s=>s.split(' ').map(hex);
P.slate=pal('0e0c14 201e2a 363442 545264 76748a 9c9ab0 cccadc');
P.amber=pal('3c1808 7c3410 c0601c f09430 ffc458 ffec9c fffce8');
P.ame=pal('1c0a34 401a70 7032b8 a45ee8 c890fc e0bcff f8ecff');
P.obsid=pal('07060e 14121f 27233e 403a64 7468ac bcb2ec f6f2ff');
P.rose=pal('300818 681430 b02a3c e85a48 ff9c74 ffdcb8 ffffff');

// 刀光淡出降整體透明度，尾端不碎成虛線
const soft=p=>[p[0],p[1],p[2],p[3],p[3],p[4],p[4]]; // 等寬弧線用：不衝到全白
const slash=(g,cx,cy,r,a0,a1,p,fade,wd,seed,tilt,pl)=>{const k=1-clamp(fade),n=a1<a0?-1:1,L=abs(a1-a0);if(k<.08||p<=0)return;
 g.shade(cx-r,cy-r*tilt,cx+r,cy+r*tilt,tint(pl,k),(i,j)=>{const x=i-cx,y=(j-cy)/tilt,d=hypot(x,y);if(d>r||d<r-wd)return 0;const u=(((atan2(y,x)-a0)*n)%TAU+TAU)%TAU/L;if(u>=1||u>=p)return 0;
  const tail=clamp((p-u)/.95),e=(r-d)/(wd*sin(PI*u)**.6*(1-.5*tail)+.01);return e>=1?0:(1-e)**.8*(1.25-tail*.5)-noise(i*2+seed*31,j*3)*.12*e})};
const slam=(b,f,x,y,h,p,r,seed,n=34)=>{if(h<0||h>.6)return;halo(b,x,y,r*1.25,p,1.1*(1-h/.42));flare(f,x,y,r*.85,p,h,seed%9+1,.2);if(h<.17)ball(f,x,y,r*.2*(1-(h/.17)**2)+1,[p[4],p[4],p[5],p[5],p[6],p[6],p[6]]);sparks(f,seed,n,x,y,h,r*3,p,90,.38)};
// px,hy 被作用者腳底；sx,sy 施術者腳底；d 施術者在哪一側；vx,vy 玩家腳底（反擊架勢用）；m 玩家在哪一側
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,vx:A.px,vy:A.py,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1});return art};

// ======== 這一批的共用圖形 ========
const POLY=new Map();
// 稜角岩塊，可帶發光礦脈
const crag=(g,x,y,r,an,seed,p=P.slate,vein,k=1)=>{if(r<1.5)return;let e=POLY.get(seed);if(!e){const q=seeded(seed+500);POLY.set(seed,e=Array.from({length:7},()=>.68+.32*q()))}const c=cos(an),s=sin(an);
 shape(g,x,y,[-r-1,-r-1,r+1,r+1],an,(u,v)=>{const n=(atan2(v,u)/TAU+1)%1*7,i=floor(n),q=hypot(u,v)/(r*lerp(e[i],e[(i+1)%7],n-i));if(q>=1)return 0;const X=u*c-v*s,Y=u*s+v*c,z=noise(u*3+seed*19,v*3+80),w=min(2.2,24/r);
  if(q<.84&&abs(noise(u*w+seed*31,v*w)-.5)<.045*w/2.2+.008)return vein||p[1];const l=(-X*.5-Y)/r+(z-.5)*.5+(i%2?.14:-.1);return p[l>.62?5:l>.12?4:l>-.4?3:2]},p[0],k)};
const SPIRAL=['1111111','1000001','1011101','1010101','1010001','1011111','1000000'];
// 刻回紋的方石：lit 為刻紋亮度，q 為側轉寬度
const tile=(g,x,y,s,an,lit,k=1,q=1,p=P.earth)=>{if(q<.12||s<4)return;shape(g,x,y,[-s*q-1,-s-1,s*q+1,s+1],an,(u,v)=>{u/=q*s;v/=s;const U=abs(u),V=abs(v);if(U>1||V>1||U+V>1.8)return 0;if(max(U,V)>.86)return p[u+v<0?5:2];const i=floor((u+.7)/.2),j=floor((v+.7)/.2);if(i>=0&&j>=0&&i<7&&j<7&&SPIRAL[j][i]==='1')return lit>.1?P.teal[lit>.75?6:lit>.4?5:4]:p[1];return p[u+v<-.5?4:u+v<.6?3:2]},lit>.6?P.teal[1]:p[0],k)};
// 稜面甲片：上寬下尖、中脊分明暗、頂端嵌一小片菱晶
const scute=(g,x,y,w,h,an,p,rim,core,k=1,lit=0)=>{if(w<3||h<3)return;shape(g,x,y,[-w-1,-h-1,w+1,h+1],an,(u,v)=>{const t=(v+h)/(2*h),U=abs(u),W=w*(t<.16?.72+t*1.75:t<.6?1:1-((t-.6)/.4)**1.5*.9);if(t<0||t>1||U>W)return 0;if(U>W-2.2||t<.07||t>.93)return rim[u+v<0?5:3];if(U>W-3.4)return p[0];const c=U/(w*.2)+abs(v+h*.42)/(h*.24);if(c<1)return core[u<0?5:4];if(U<.9)return p[lit>.2?6:5];if(abs(v-h*.12-U*.5)<.8||abs(v-h*.5-U*.5)<.8)return p[1];return p[min(6,(u<0?4:2)+(U<w*.36?0:u<0?-1:1)+(lit>.5?2:lit>.2?1:0))]},p[0],k)};
// 刻紋岩柱
const pillar=(g,x,y,W,H,grow,lit,k=1,p=P.slate)=>{const h=H*grow;if(h<3)return;shape(g,x,y,[-W-2,-h-1,W+2,3],0,(u,v)=>{const V=v+h,cap=V<7||v>-5,w=cap?W+1.5:W-1;if(abs(u)>w||V<0||v>2)return 0;if(cap)return p[V<2||v>-5&&v<-3?5:u<0?4:3];if(abs(u)<W*.42){const j=floor(V/2.6)%6;if(['11111','10001','10111','10100','10111','00000'][j][floor((u/(W*.42)+1)*2.49)]==='1')return lit>.12?P.teal[lit>.7?6:lit>.4?5:4]:p[1]}return p[u<-W*.5?4:u<W*.4?3:2]},p[0],k)};
// 沉積岩層：每層顏色不同，邊緣有缺口
const BEDS=[P.earth,P.slate,P.gold,P.earth,P.slate];
const bed=(g,x,y,W,H,n,k=1,off=0)=>shape(g,x+off,y,[-W-1,-H-1,W+1,1],0,(u,v)=>{const p=BEDS[n%5],e=W*(1-.07*noise(v*9+n*40,n*23+(u>0?90:0))-.03);if(abs(u)>e||v<-H+(noise(u*3+n*50,n*9)-.5)*2.4||v>0)return 0;if(v<-H+2.6)return p[n%5===2?5:4];const z=noise(u*2+n*30,v*4);if(abs((u+v*.6+n*17+300)%29-14)<.7)return p[1];return p[v>-2.2?1:z>.62?4:z>.36?3:2]},P.earth[0],k);
// 岩質肢體：粗糙石面、裂紋與發光礦脈，後端碎散收尾
const limb=(g,x0,y0,x1,y1,w0,w1,seed,k=1,vein=P.teal[4])=>{const L=hypot(x1-x0,y1-y0),an=atan2(y1-y0,x1-x0);shape(g,x0,y0,[0,-max(w0,w1)-4,L,max(w0,w1)+4],an,(u,v)=>{const j=floor((u+v*.25)/11+9),W=lerp(w0,w1,u/L)*(.88+.24*noise(j*37+seed*20,seed*40))*(u>L-16?Math.sqrt(max(0,(L-u)/16)):1),n=noise(u*3+seed*30,v*3);if(abs(v)>W)return 0;const m=((u+v*.25)/11+9)%1;if(m<.1)return P.slate[1];if(j%2&&abs(v+W*.25)<1.3&&m>.25&&m<.85)return vein;return P.slate[v<-W*.42?5:v<W*.15?(n>.55?4:3):n>.6?3:2]},P.slate[0],k)};
const horn=(g,x,y,L,an,bend,w,p,k=1)=>{const c=cos(an),s=sin(an);tube(g,u=>{const X=u*L,Y=sin(u*PI*.62)*bend;return [x+c*X-s*Y,y+s*X+c*Y]},u=>max(.8,w*(1-u*.9)),p,k)};
// 石矛、石矢：尖端朝 +x
const spear=(g,x,y,L,an,p,tip,k=1,z=1)=>shape(g,x,y,[-L,-8*z,1,8*z],an,(u,v)=>{const A=abs(v)/z,t=-u/z;if(t<24)return t>=0&&A<(t<17?t*.4:(24-t)*.95+.6)?tip[A<.8?6:v<0?5:3]:0;if(t<29)return A<3.4?P.gold[v<0?5:3]:0;return A<1.8?p[v<-.4?5:v<.8?4:2]:0},p[0],k);
const rockbolt=(g,x,y,L,an,lit,k=1)=>shape(g,x,y,[-L,-9,1,9],an,(u,v)=>{const A=abs(v),t=-u;if(t<0)return 0;const w=t<15?t*.54:t>L-10?5+(t-L+10)*.35:4.4+(noise(t*6,7)-.5)*1.6;if(A>w)return 0;if(t>17&&t<L-10&&A<1.5&&t%7<4.4)return lit>.4?P.teal[lit>.8?6:5]:P.earth[1];return P.earth[v<-w*.3?5:v<w*.3?4:2]},P.earth[0],k);
// 馬蹄磁鐵：開口朝 +x，兩端一紅一青
const magnet=(g,x,y,s,an,k=1,lit=0)=>shape(g,x,y,[-17*s,-16*s,20*s,16*s],an,(u,v)=>{u/=s;v/=s;const A=abs(v),r=hypot(u,v);const on=u<0?r<15&&r>6.4:A<15&&A>6.4&&u<19;if(!on)return 0;if(u>9)return (v<0?P.rose:P.teal)[u>17.4?6:A>12?3:lit>.4?5:4];if(u>7.4)return P.gold[5];return P.slate[r>13&&u<0||A>13?5:u<0&&r<8||A<8?2:v<0?4:3]},P.slate[0],k);
// 黑曜鏡：不規則多邊形、斜向反光
const mirror=(g,x,y,s,q,shine,k=1)=>{if(q<.12)return;shape(g,x,y,[-25*s*q,-39*s,25*s*q,39*s],0,(u,v)=>{u/=s*q;v/=s;const e=max(abs(u)*.94+abs(v)*.34,abs(v)*.98+abs(u)*.2-(u*v>0?2:0))/34*1.42;if(e>1.3||abs(u)>23)return 0;if(e>1.17)return P.ame[u+v<0?5:3];if(e>1.08)return P.obsid[0];const w=((u+v*.7+shine*90)%64+64)%64;if(w<5||w>9&&w<11)return P.obsid[6];if(w<17)return P.obsid[4];return P.obsid[(u*.8-v+200)%23<1?4:u-v*.5<-6?3:2]},P.obsid[0],k)};
const splash=(f,b,x,y,h,seed,n,sp,p=P.obsid)=>{if(h<0||h>.6)return;const r=seeded(seed);for(let i=0;i<n;i++){const m=-.2-r()*2.74,v=sp*(.45+r()*.8),X=x+cos(m)*v*h,Y=y+sin(m)*v*h+300*h*h,s=3+r()*4.4,K=1-S((h-.34)/.2);i%3===2?shard(f,X,Y,s*3,s*.8,m+h*9,P.obsid,K,seed+i,P.obsid[0]):ball(i%2?f:b,X,Y,s,p,K)}};
const MUD=pal('0e0a08 1e1812 342a1e 54462e 7a6844 a08c60 c8b888');
const SKILL={},NORMAL={},add=(id,art)=>SKILL['blackstone-'+id]=wrap(art),hitting=(id,art)=>NORMAL['normal/monster/blackstone-'+id]=wrap({nodim:true,...art});

// ======== 玄鐵甲蟲 ========
// 玄鐵反震：五片鐵甲在身前扣成弧盾；挨打時甲片一沉一彈，震波推回去
const SHELL=[[0,-46,13,21],[-9,-76,11,15],[-9,-18,11,14],[-23,-60,10,16],[-23,-32,10,15]];
add('iron-counter',{tint:'16,24,44',ward:'counter',paint(b,f,{a,t,px,hy,vx,vy,m,held}){
 const rel=held?0:S((a+.44)/.1)*(1-S((a+.16)/.1)),k=held?1:1-S((a-.16)/.26),punch=held?0:beat(a,-.17,.12),X=px+m*(40-rel*9+punch*14);
 for(let i=4;i>=0;i--){const [x,y,w,h]=SHELL[i],g=held||a<-.5?out((a+1.02-i*.11)/.2):1,n=a+.84-i*.11,lit=max(beat(n,0,.14),punch,held?S(1-abs(((t*.45-i*.12)%1+1)%1-.2)*9)*.8:0);if(g<.05)continue;scute(f,X+m*(x+(1-g)*46),hy+y-(1-g)*16,w,h,m*(y+46)*-.011,P.xuan,P.brass,P.teal,k*min(1,g*1.4),lit);if(n>0&&n<.12)star(f,X+m*x,hy+y,17-n*80,P.steel,2.4)}
 if(held)return;const h=a+.18;if(h>=0){halo(b,X,hy-46,64,P.steel,1-h/.35);flare(f,X+m*8,hy-46,42,P.steel,h,3,.2);sparks(f,1401,26,X,hy-46,h,210,P.gold,120,.36)}
 const q=clamp(h/.18);if(h>0&&a<.06)for(let i=0;i<4;i++){const e=q-i*.13;if(e<=0)continue;const x=lerp(X,vx,e),Y=lerp(hy-46,vy-46,e),R=20+e*22;shape(i%2?b:f,x-m*R*.6,Y,[-R-1,-R-1,R+1,R+1],m>0?0:PI,(u,v)=>{const z=hypot(u,v),n=abs(atan2(v,u));return n<1.05&&z<R&&z>R-7*(1-n*.75)?P.steel[z>R-2?6:z>R-4?4:3]:0},P.steel[0],1-i*.16)}
 if(a>=0){burst(b,f,vx,vy-46,a,P.steel,64,1402,30);wave(b,vx,vy+5,96,P.steel,a,.42,.26);dust(b,vx,vy+7,48,16,a,171,.5)}
}});
hitting('iron-beetle',{paint(b,f,{a,px,hy,d}){ // 玄鉗絞剪：兩片鉗刃錯身交剪
 const y=hy-46,g=1-S((a+.17)/.18),k=S((a+.18)/.04)*(1-S((a-.15)/.15)),X=px+d*44;for(const s of [-1,1]){const n=s*(g*1.05-.12);tube(f,u=>{const x=-u*70,v=s*sin(u*PI*.85)*17;return [X+d*(x*cos(n)+abs(sin(n))*0),y+s*3+v*cos(n)+70*u*sin(n)]},u=>8.4*(1-u)**.7+.8,s<0?P.xuan:P.slate,k);if(k>.5)gem(f,X-d*8,y+s*(6+g*18),.42,P.gold,k)}
 if(a>=0){burst(b,f,px,y,a,P.steel,44,1405,14);lens(f,px-d*4,y,60,5,P.gold,a,.18,0);sparks(f,1406,20,px,y,a,190,P.fire,150,.32)}
}});
// ======== 晶洞岩蛛 ========
// 晶絲縛足：晶絲射到腳邊織成貼地蛛網，四周晶錨釘住；降速期間留在腳下
const web=(b,f,x,y,R,g,k,lit=0)=>{if(g<.04||k<.1)return;const p=tint(P.ame,k),N=9,V=(i,r)=>{const m=i/N*TAU+.2;return [x+cos(m)*R*r,y+sin(m)*R*r*.27]};for(const [w,c] of [[3,p[1]],[1,p[lit>.5?6:5]]]){for(let i=0;i<N;i++)line(b,[[x,y],V(i,g)],w,c);for(const r of [.32,.6,.88])if(g>r)for(let i=0;i<N;i++){const A=V(i,r),B=V(i+1,r),M=[(A[0]+B[0])/2*.93+x*.07,(A[1]+B[1])/2*.93+y*.07];line(b,[A,M,B],w,w>1?p[1]:p[lit>.5?6:4])}}};
add('crystal-thread',{tint:'26,12,46',paint(b,f,{a,t,px,hy,sx,sy,d,held}){
 const k=held?1:1-S((a-.5)/.25),g=held?1:out((a+.3)/.3);if(k<.08)return;
 if(a<.04)for(let i=0;i<5;i++){const q=clamp((a+.62-i*.05)/.3);if(q<=0)continue;const m=i/5*TAU+.6,X=px+cos(m)*46,Y=hy+3+sin(m)*12,c=u=>[lerp(sx-d*24,X,u),lerp(sy-46,Y,u)-sin(u*PI)*(26-i*4),true];ribbon(b,f,c,0,q,3,P.ame,50);if(q<1)gem(f,...c(q).slice(0,2),.5,P.ame,1,a*9)}
 web(b,f,px,hy+3,58*(held?.9:1),g,k,beat(a,0,.2)+(held?S(1-abs(((t*.5)%1+1)%1-.5)*8):0));
 for(let i=0;i<6;i++){const m=i/6*TAU+.5,z=sin(m)>0,q=out((a+.24-i*.03)/.12)*(held?.72:1);if(q>.05)shard(z?f:b,px+cos(m)*52,hy+5+sin(m)*14,(z?18:26),5.4,cos(m)*.5,P.ame,q*k,i+30,P.ame[0])}
 const w=S((a+.1)/.12);if(w>.05)for(const [i,Y] of [[0,-5],[1,-14],[2,-22]])arc(b,f,px+(i-1)*2,hy+Y,(21-i*2.4)*(1+.5*(1-w)),.26,0,TAU,3,soft(P.ame),k*w);
 if(a>=0&&!held){burst(b,f,px,hy-14,a,P.ame,54,1410,24);wave(b,px,hy+4,86,P.ame,a,.4,.27);motes(f,1411,12,px,hy-26,44,24,a,.7,P.ame,30)}
}});
hitting('crystal-spider',{paint(b,f,{a,px,hy}){ // 晶絲結網：立起的稜網往身上收攏，四角紫晶扣住
 const y=hy-46,g=S((a+.17)/.17),k=S((a+.18)/.05)*(1-S((a-.16)/.16)),R=lerp(74,40,g)*(1+.1*beat(a,0,.1)),p=tint(P.ame,k);if(k>.1){const C=[[0,-R*1.08],[R*.86,0],[0,R*1.02],[-R*.86,0]].map(([x,Y])=>[px+x,y+Y]);for(const [w,c] of [[3,p[2]],[1,p[6]]])for(let i=0;i<4;i++){const A=C[i],B=C[(i+1)%4],D=C[(i+2)%4],E=C[(i+3)%4];line(b,[A,B],w,c);for(const u of [.33,.67])line(i<1?f:b,[[lerp(A[0],B[0],u),lerp(A[1],B[1],u)],[lerp(E[0],D[0],u),lerp(E[1],D[1],u)]],w>1?2:1,w>1?p[2]:p[4])}for(const [x,Y] of C)gem(f,x,Y,.72,P.ame,k)}
 if(a>=0){burst(b,f,px,y,a,P.ame,42,1414,14);chips(f,px,y,a,8,1415,P.ame,P.ame[0],1)}
}});
// ======== 石殼蠍 ========
// 蠍尾：一節節石殼，末端是燒亮的彎鉤；curve(u) 由尾根到針座
const tail=(g,c,n,s,k,an,hook=1)=>{for(let i=0;i<n;i++){const e=(i+.4)/n,[x,y]=c(e),[X,Y]=c(min(1,e+.06)),m=atan2(Y-y,X-x);shard(g,x+cos(m-hook*PI/2)*-s*.3,y+sin(m-hook*PI/2)*-s*.3,s*2.1,s*.5,m+PI/2+hook*-PI/2*-1+(hook>0?PI:0),P.amber,k,i,P.amber[0])}
 for(let i=0;i<n;i++){const a0=i/n,a1=(i+1.12)/n;tube(g,u=>c(min(1,lerp(a0,a1,u))),u=>s*(1-.34*(a0+u/n))*(.8+.26*sin(u*PI)),P.slate,k)}
 const [x,y]=c(1);tube(g,u=>{const m=an-hook*.9+u*1.9*hook,L=s*2.9;return [x+cos(m)*L*u,y+sin(m)*L*u]},u=>s*.74*(1-u*.93),P.amber,k)};
// 地火尾針：燒紅的尾鉤從頭頂彎下來釘進地面，地縫噴火；灼燒期間地縫一直燒著
add('earthfire-sting',{tint:'44,16,10',paint(b,f,{a,t,px,hy,sx,sy,d,held}){
 const k=held?1:1-S((a-.5)/.25);if(k<.08)return;
 if(!held&&a<.42){const q=clamp((a+.26)/.26),e=q*q,w=S((a+.8)/.3),K=w*(1-S((a-.14)/.2)),tx=lerp(sx-d*30,px+d*17,e),ty=lerp(sy-104,hy-30,e);if(K>.08){tail(f,u=>[lerp(lerp(sx+d*6,px+d*70,e),tx,u)+d*sin(u*PI)*8,lerp(lerp(sy-52,hy-86,e),ty,u)-sin(u*PI)*lerp(38,40,e)],7,9.5,K,PI/2+d*lerp(.9,.35,e),d);halo(b,tx,ty+12,30,P.fire,K*(.6+.4*sin(t*20)))}}
 if(a<0){const h=S((a+.3)/.3);if(h>0)halo(b,px,hy+2,40*h,P.fire,.8,.35);return}
 const o=out(a/.14);cracks(b,px,hy+4,54*o,1,k,1420,P.fire);const pw=held?.62+.08*sin(t*5):lerp(1.5,.8,S(a/.4));halo(b,px,hy-10,56,P.fire,k*pw*.8);
 flames(b,px-44*o,px+44*o,hy+2,40*pw*o,t,k);flames(f,px-32*o,px+32*o,hy+9,17*pw*o,t*1.15+2,k);
 if(!held){burst(b,f,px+d*4,hy-14,a,P.fire,66,1421,34);dust(b,px,hy+7,50,16,a,172,.46);sparks(f,1422,30,px,hy,a,230,P.fire,150,.6,-2.7,-.4)}
}});
hitting('shell-scorpion',{paint(b,f,{a,px,hy,d}){ // 蠍尾點刺：尾節高彎，針尖一點即回
 const q=clamp((a+.17)/.17),r=S((a-.03)/.2),e=q*q*(1-r*.7),k=S((a+.18)/.04)*(1-S((a-.16)/.14)),tx=px+d*lerp(52,23,e),ty=lerp(hy-108,hy-54,e);if(k>.08)tail(f,u=>[lerp(px+d*88,tx,u)+d*sin(u*PI)*10,lerp(hy-34,ty,u)-sin(u*PI)*46],7,7.6,k,PI/2+d*lerp(-.2,.85,e),d);
 if(a>=0){burst(b,f,px+d*6,hy-44,a,P.amber,36,1425,12);lens(f,px,hy-42,46,4,P.amber,a,.16,-d*.7);const r2=seeded(1426);for(let i=0;i<6;i++){const m=-.3-r2()*2.5,v=70+r2()*70;ball(f,px+cos(m)*v*a,hy-44+sin(m)*v*a+280*a*a,2+r2()*2,P.amber,1-S((a-.3)/.14))}}
}});
// ======== 玄石妖狼 ========
// 玄牙奔襲：貼地疾奔，步步踏碎青晶，玄石巨牙一口咬合
add('stonefang-rush',{tint:'10,26,32',foe:a=>[1,2,3].map(i=>({dx:i*.38,k:(.62-i*.15)*env(a,-.46,.02,.16),color:['','rgba(80,224,206,.55)','rgba(40,96,120,.8)','rgba(22,22,40,.88)'][i]})),paint(b,f,{a,px,hy,sx,sy,d}){
 const y=hy-46;for(let i=0;i<7;i++){const u=(i+.4)/7,h=a+.4-i*.055,x=lerp(sx-d*16,px+d*34,u),Y=lerp(sy,hy,u)+5;if(h<0||h>.5)continue;const g=out(h/.07)*(1-S((h-.26)/.2));for(const s of [-1,1])shard(s<0?b:f,x+s*6,Y,15+i%3*4,4.4,s*.5+d*.25,P.teal,g,i+s+60,INK.wood);dust(b,x,Y+2,17,9,h,180+i,.4)}
 for(const h0 of [0]){const h=a-h0,g=32*(1-S((h+.18)/.18)),k=S((h+.2)/.06)*(1-S((h-.13)/.14));if(k>.08){jaws(f,px+d*2,y,37,g,24,5,FANG,k,-d*.12,P.slate[1]);}}
 if(a>=0){burst(b,f,px,y,a,P.teal,68,1430,32);const r=seeded(1431);for(let i=0;i<11;i++){const m=-.1-r()*2.94,v=110+r()*120,X=px+cos(m)*v*a,Y=y+sin(m)*v*a+300*a*a,K=1-S((a-.4)/.2);i%2?shard(f,X,Y,13,4,m+a*8,P.teal,K,i,INK.wood):crag(b,X,Y,4+r()*4,a*8,90+i,P.slate,null,K)}wave(b,px,hy+5,92,P.teal,a,.4,.26)}
}});
const FANG=[P.slate[0],P.slate[1],P.teal[2],P.teal[3],P.slate[5],P.teal[5],P.slate[6]];
hitting('stone-wolf',{paint(b,f,{a,px,hy,d}){ // 玄石裂爪：三道石爪斜拖，青痕留在後頭
 const y=hy-44,k=1-S((a-.13)/.16);for(let i=0;i<3;i++){const q=S((a+.25-i*.03)/.24);if(q<=0||k<.08)continue;const c=u=>[px+d*(38-u*74)+(i-1)*4,y-34+i*17+u*34-sin(u*PI)*10];tube(b,u=>c(u*q),u=>5.6*sin(PI*min(1,u*.9+.06))**.7,P.teal,k);if(q<1||a<.1){const [x,Y]=c(q);shard(f,x+d*15,Y-9,24,5.4,-d*2.02,P.slate,k,i+20,P.slate[0])}}
 if(a>=0){burst(b,f,px,y,a,P.teal,38,1435,12);chips(f,px,y,a,11,1436,P.slate,P.slate[0],1.1)}
}});
// ======== 礦脈傀儡 ========
// 礦甲固化：琥珀礦晶從背後一根根長出，胸前甲片逐層扣緊；增益期間背晶留著
add('oreplate-fortification',{tint:'42,24,10',paint(b,f,{a,t,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0;if(k<.08)return;halo(b,px,hy-50,76,P.amber,k*(held?.28:S((a+.7)/.4)*.5+.6*beat(a,0,.4)));
 for(const [i,[x,L,w,an]] of [[-20,66,11,-.62],[20,68,11,.6],[-9,84,13,-.28],[10,86,13,.26],[0,94,14,0],[-34,40,9,-.98],[34,42,9,.96]].entries()){const g=out((a+.92-i*.09)/.2);if(g>.05)shard(b,px+x,hy-44+abs(x)*.3,L*lerp(1,.72,low),w,an,P.amber,g*(k<1?.999:1),i+10,P.amber[0]);const h=a+.8-i*.09;if(h>0&&h<.13)star(f,px+x+sin(an)*L*.8,hy-44-cos(an)*L*.8,15*(1-h/.13),P.amber,2.2)}
 if(!held||a<.8)for(const [i,[x,y,w,h]] of [[-15,-26,13,10],[15,-26,13,10],[-14,-44,14,11],[14,-44,14,11],[0,-62,17,11]].entries()){const g=S((a+.42-i*.07)/.1),K=(held?1-S((a-.3)/.4):k)*g;if(K>.08)scute(f,px+x*(1+(1-g)*1.6),hy+y,w,h,x*.008,P.slate,P.gold,P.amber,K,beat(a+.32-i*.07,0,.12)+beat(a,0,.25))}
 if(a>=0&&a<.6){flare(f,px,hy-52,58,P.amber,a,2,.22);wave(b,px,hy+5,104,P.amber,a,.42,.26);sparks(f,1441,30,px,hy-46,a,190,P.amber,20,.45);dust(b,px,hy+7,52,14,a,190,.5)}
}});
hitting('ore-golem',{paint(b,f,{a,px,hy,d}){ // 礦拳突進：晶簇裹著拳鋒直衝
 const y=hy-46,q=clamp((a+.17)/.17),k=1-S((a-.1)/.16),x=lerp(px+d*92,px+d*13,q*q)-d*6*beat(a,0,.1);if(k>.08){for(let i=0;i<3;i++)ribbon(b,b,u=>[x+d*(14+(1-u)*58),y-15+i*15,true],0,1,8-abs(i-1)*2,tint(i===1?P.amber:P.gold,k*(a<0?1:.5)),20);limb(f,x+d*18,y,x+d*68,y+5,11,16,5,k);for(const [v,L,n] of [[-15,34,.62],[14,33,-.62],[-8,43,.26],[9,42,-.28],[0,48,0]])shard(f,x+d*13,y+v*.7,L,7.4,-d*(PI/2-n),P.amber,k,v+40,P.amber[0]);for(const [X,Y,R] of [[20,-11,13],[20,11,13],[13,0,15]])crag(f,x+d*X,y+Y,R,Y*.1,107+R,P.slate,P.amber[4],k)}
 if(a>=0){slam(b,f,px-d*4,y,a,P.amber,52,1445,20);const r=seeded(1446);for(let i=0;i<8;i++){const m=PI/2+d*(PI/2+(r()-.5)*2),v=90+r()*110;shard(f,px+cos(m)*v*a,y+sin(m)*v*a+240*a*a,10+r()*7,4,m+a*9,P.amber,1-S((a-.28)/.16),i,P.amber[0])}}
}});
// ======== 回聲岩蝠 ========
const bow=(g,x,y,R,s,span,p,wd,k)=>{if(k<.08)return;shape(g,x,y,[-R-1,-R-1,R+1,R+1],s>0?0:PI,(u,v)=>{const e=hypot(u,v),n=abs(atan2(v,u));return n<span&&e<R&&e>R-wd*(1-(n/span)**2*.8)?p[e>R-1.6?6:e>R-wd*.55?5:3]:0},p[0],k)};
// 岩窟震音：尖嘯過去、撞上洞壁再折回來，在雙耳兩側夾擊；降攻期間耳邊仍有回波
add('resonance-shock',{tint:'14,18,44',paint(b,f,{a,t,px,hy,sx,sy,d,held}){
 const y=hy-66,k=held?1:1-S((a-.5)/.25),y0=sy-74;if(k<.08)return;
 if(!held){gather(b,sx-d*18,y0,a+1.1,.42,P.soul,1450,24,44);for(let i=0;i<5;i++){const q=(a+.62-i*.075)/.34;if(q>0&&q<1)bow(i%2?b:f,lerp(sx-d*24,px+d*26,q),lerp(y0,y,q),10+q*24,-d,1.05,P.soul,6,min(1,q*6)*(1-S((q-.8)/.2)))}
  for(let i=0;i<4;i++){const q=(a+.3-i*.07)/.28,X=px-d*96;if(q>0&&q<1)bow(b,lerp(X,px-d*20,q),lerp(hy-88,y,q),26-q*6,d,1.05,P.mind,5,min(1,q*5)*(1-S((q-.8)/.2)))}
  const w=a+.34;if(w>0&&w<.42){for(let i=0;i<4;i++)shard(b,px-d*96,hy-92+i*18,20,5,d*1.4+(i-1.5)*.3,P.slate,1-S((w-.2)/.2),i+70,P.slate[0]);chips(b,px-d*92,hy-74,w,8,1451,P.slate,P.slate[0],.8)}}
 if(a>-.06){const n=held&&a>.7?2:3;for(const s of [-1,1])for(let i=0;i<n;i++){const u=((t*1.25+i/n+(s>0?.18:0))%1+1)%1,R=13+u*17;bow(f,px+s*(6+u*14),y,R,s,.8,s*d>0?P.soul:P.mind,4,sin(u*PI)*(held?.85:1)*k)}}
 if(a>=0&&!held){burst(b,f,px,y,a,P.soul,56,1452,24);for(let i=0;i<3;i++)for(const s of [-1,1])bow(b,px,y+6,24+out((a-i*.06)/.3)*62,s,.75,i%2?P.mind:P.soul,7,a>i*.06?1-S((a-.18-i*.05)/.2):0)}
}});
const wing=(g,x,y,s,m,fold,k=1)=>shape(g,x,y,[-46*s,-46*s,46*s,40*s],0,(u,v)=>{u=u/s*m;v/=s;u/=fold;if(u<0||u>44)return 0;const top=-10-26*sin(min(1,u/40)*PI*.62)+u*.12,n=(u/44*4)%1;let low=lerp(24,-10-26*sin(PI*.62)+7,(u/44)**1.35)-9*sin(n*PI)*(1-u/60);low=lerp(top+4,low,S(u/13));if(v<top||v>low)return 0;if(v<top+3.4)return P.slate[v<top+1.6?5:3];const z=abs(n-.02);if(z<.07||z>.95)return P.gold[4];return P.teal[v<top+12?4:(v+u*.4)%13<1.2?5:v>low-3?2:3]},P.teal[0],k);
hitting('echo-bat',{paint(b,f,{a,px,hy,d}){ // 蝠翼回聲：岩翼一扇，翼尖甩出兩道遲來的聲紋
 const y=hy-48,q=S((a+.16)/.2),k=S((a+.18)/.04)*(1-S((a-.12)/.14));if(k>.08)wing(f,px+d*lerp(58,30,q),y+lerp(-22,8,q),1.02,-d,lerp(.35,1,sin(q*PI*.8)),k);for(let i=0;i<3;i++){const h=a+.05-i*.07;if(h>0&&h<.34)bow(i?b:f,px+d*(28-out(h/.24)*46),y,30+i*4,-d,.95,i?P.mind:P.soul,8-i*1.6,1-S((h-.14)/.18))}
 if(a>=0)burst(b,f,px,y,a,P.soul,36,1455,10)
}});
// ======== 黑曜泥靈 ========
// 黑曜濺射：三股黑泥甩出，落點先炸泥冠、再迸黑曜碎晶
add('obsidian-splash',{tint:'22,12,34',paint(b,f,{a,px,hy,sx,sy,d}){
 for(let i=0;i<3;i++){const at=(i-1)*.1,q=(a-at+.42)/.42,T=[px+[20,-4,-22][i]*d,hy-[24,50,34][i]],c=u=>[lerp(sx-d*14,T[0],u),lerp(sy-52,T[1],u)-sin(u*PI)*[42,70,56][i]],h=a-at;
  if(q>0&&q<1){tube(f,u=>c(max(0,q-.13*(1-u))),u=>1.5+u*9+1.8*sin(u*9+q*20),MUD,1);for(let j=1;j<4;j++){const [X,Y]=c(max(0,q-.12-j*.045));ball(b,X+sin(j*4)*4,Y+j*3,4.6-j,MUD)};const [x,y]=c(q);for(let j=0;j<3;j++)shard(f,x+(j-1)*5,y+3,13,4.4,(j-1)*.7+q*6,P.obsid,1,i*3+j,P.obsid[0])}
  if(h>=0){burst(b,f,...T,h,P.ame,i===1?58:44,1460+i,20);splash(f,b,...T,h,1463+i,i===1?14:9,190,MUD);if(h<.36){const o=out(h/.13),K=1-S((h-.18)/.18);for(let j=0;j<8;j++){const m=-PI+(j+.5)/8*PI,R=(14+(j*3%4)*6)*o;ball(j%2?f:b,T[0]+cos(m)*(6+R),T[1]+6+sin(m)*R,6.4-(j*3%4)*1.1,MUD,K);ball(b,T[0]+cos(m)*(4+R*.55),T[1]+6+sin(m)*R*.55,6.6,MUD,K)}}}}
 if(a>.05){const o=out((a-.05)/.2),K=1-S((a-.5)/.25);shape(b,px,hy+4,[-54,-13,54,13],0,(u,v)=>{const e=hypot(u,v*4)/(44*o*(.84+.24*noise(atan2(v*4,u)*20+90,50)));return e<1?MUD[e>.84?1:v<-2?3:2]:0},MUD[0],K);for(let i=0;i<6;i++)shard(i%2?f:b,px-40+i*16,hy+5+i%2*4,15+i%3*6,5,(i-2.5)*.16,P.obsid,o*K,i+80,P.obsid[0])}
}});
hitting('obsidian-slime',{paint(b,f,{a,px,hy,d}){ // 黑曜濺泥：泥浪貼地捲來，浪頭裹著黑曜碎晶拍上腰際
 const q=clamp((a+.18)/.18),k=1-S((a-.1)/.17),x=lerp(px+d*70,px+d*4,q);if(k>.08)for(const [g,z,o] of [[b,1.16,-3],[f,.7,7]]){const H=48*z*S(q*1.5)*(1-.45*S(a/.2));if(H<7)continue;shape(g,x,hy+o,[-58,-H-6,58,3],0,(u,v)=>{const e=-u*d,h=H*exp(-(((e-1)/(e<1?25:10-min(4,-v*.09)))**2))-1+(noise(u*1.5+a*90,z*40)-.5)*H*.16;if(e<-52||e>24||v<-h||v>2)return 0;const t=v+h;return MUD[t<2.4?6:t<5?5:(t+sin(u*.16)*4+90)%12<2?2:t<H*.4?4:3]},MUD[0],k);for(let i=0;i<3;i++)shard(g,x+d*(i*12-1),hy+o-H*[.9,.74,.46][i]+4,(17-i*2)*S(q*1.6-.3),4.8,-d*(.55-i*.3),P.obsid,k,i+z*10,P.obsid[0]);if(H>24)for(let i=0;i<2;i++)ball(g,x-d*(9+i*7),hy+o-H*(.94-i*.16),3.6-i,MUD,k)}
 if(a>=0){burst(b,f,px,hy-34,a,P.ame,34,1468,10);splash(f,b,px,hy-30,a,1469,13,170,MUD)}
}});
// ======== 符紋石偶 ========
// 符紋岩矢：三面回紋石依序亮起，石矢穿過一面就更亮一分
add('rune-bolt',{tint:'12,30,34',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const x0=sx-d*22,y0=sy-54,y=hy-46,q=clamp((a+.24)/.24),an=atan2(y-y0,px-x0),X=u=>[lerp(x0,px,u),lerp(y0,y,u)];
 for(let i=0;i<3;i++){const g=out((a+.86-i*.12)/.16),[x,Y]=X(.17+i*.2),h=a+.24-(.17+i*.2)*.24,lit=max(.5*S((a+.7-i*.12)/.1),beat(h,0,.2)),k=1-S((h-.1)/.2);if(g>.05&&k>.08){halo(b,x,Y,32,P.teal,lit*k);tile(i%2?b:f,x,Y-(1-g)*20,19*g*(1+.14*beat(h,0,.1)),0,lit,k*min(1,g*1.5),.6);if(h>0&&h<.24)ellipse(f,x,Y,8+h*60,18+h*110,tint(P.teal,1.2-h*5),3,1,0)}}
 if(a<-.24){const g=S((a+.56)/.24);if(g>.05){gather(f,x0,y0,a+.8,.5,P.earth,1470,24,40);rockbolt(f,x0+d*14,y0,46*g,an,.3,1)}}else if(a<.02){ribbon(b,b,u=>[...X(u),true],max(0,q-.5),q,12,P.teal,40);rockbolt(f,...X(q),50,an,q>.5?1:.6,1);for(const s of [-1,1])ribbon(b,b,u=>[X(u)[0],X(u)[1]+s*8*(1-u*.4),true],max(0,q-.4),q,4,P.earth,30)}
 if(a>=0){slam(b,f,px,y,a,P.teal,68,1471,32);lens(f,px-d*16,y,96,7,P.teal,a,.24,an);const r=seeded(1472);for(let i=0;i<9;i++){const m=r()*TAU,v=80+r()*130;crag(i%2?f:b,px+cos(m)*v*a,y+sin(m)*v*a*.8+220*a*a,3.4+r()*4,a*9,110+i,P.earth,i%2?P.teal[5]:null,1-S((a-.36)/.2))}dust(b,px,hy+6,40,12,a,191,.45)}
}});
hitting('rune-construct',{paint(b,f,{a,px,hy,d}){ // 符紋掌印：方石大印平推，身上留下一方發亮回紋
 const y=hy-33,q=clamp((a+.17)/.17),k=1-S((a-.06)/.08),x=lerp(px+d*90,px+d*12,q*q);if(k>.08){for(let i=0;i<4;i++)ribbon(b,b,u=>[x+d*(10+(1-u)*52),y-21+i*14,true],0,1,4,tint(P.earth,k),14);shape(f,x+d*15,y,[-13,-15,13,15],0,(u,v)=>P.earth[v<-9?5:v<6?3:2],P.earth[0],k);tile(f,x,y,22,0,.35+.6*q,k,.52)}
 if(a>=0){halo(b,px,y,58,P.teal,1-a/.36);tile(f,px,y,20*(1+.22*(1-out(a/.1))),0,1,.95*(1-S((a-.16)/.22)),1,[P.teal[0],P.teal[1],P.teal[1],P.teal[2],P.teal[2],P.teal[4],P.teal[6]]);sparks(f,1475,22,px,y,a,170,P.teal,60,.34);chips(f,px,y+10,a,9,1476,P.earth,P.earth[0],1)}
}});
// ======== 斷層巨蜥 ========
// 斷層尾擊：節甲長尾貼地橫掃，腳下地層整片錯開
add('fault-tail',{tint:'40,24,12',paint(b,f,{a,px,hy,d}){
 const q=S((a+.2)/.26),k=S((a+.24)/.06)*(1-S((a-.16)/.18)),K=1-S((a-.5)/.24);
 if(a>-.02&&K>.08)for(const [i,[x,l]] of [[-46,1],[-16,-1],[15,1],[45,-1]].entries()){const h=out((a+.02-i*.02)/.1),up=(l>0?25:7)*h;for(let n=0;n<3;n++)bed(b,px+x,hy+9-up-n*9*h,14.4,9.6,n+i%2*2,K,l*1.5);if(l>0)bed(f,px+x,hy+15,13,8*h,4-i%2,K)}
 if(k>.08){slash(b,px+d*20,hy-34,88,d>0?-.3:PI+.3,d>0?PI+.5:-.5,q*1.1,S((a-.12)/.24),30,31,.42,P.earth);const M=lerp(-.3,PI*.92,q),cx=px+d*26,cy=hy-34;for(let i=9;i>=0;i--){const m=M-i*.17,z=sin(m)>0?f:b,r=5+i*.95;if(m<-.8)continue;crag(z,cx+d*cos(m)*72,cy+sin(m)*30,r,m,120+i%6,P.slate,P.teal[4],k);if(i%2===0)shard(z,cx+d*cos(m)*72,cy+sin(m)*30-r*.5,r*2.1,r*.6,d*.3,P.amber,k,i,P.amber[0])}}
 if(a>=0){slam(b,f,px,hy-34,a,P.earth,78,1480,38);lens(f,px,hy-36,110,8,P.gold,a,.22,0);wave(b,px,hy+6,112,P.earth,a,.44,.26);dust(b,px,hy+8,80,28,a,192,.7);const r=seeded(1481);for(let i=0;i<10;i++){const m=-.3-r()*2.5,v=110+r()*120;crag(i%2?f:b,px+cos(m)*v*a,hy-24+sin(m)*v*a+310*a*a,4+r()*5,a*9,130+i,i%3?P.slate:P.earth,null,K)}}
}});
// 裂隙岩甲：岩板從兩側合攏貼身，金光順著裂隙流過
const SEAM=[[-44,-2,15,58,0],[44,-2,15,60,1],[-26,-6,14,76,2],[27,-6,14,74,3],[-36,12,12,25,4],[35,12,12,27,5]];
add('rift-armor',{tint:'40,28,16',ward:'shield',paint(b,f,{a,t,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0;if(k<.08)return;halo(b,px,hy-40,68,P.gold,k*(held?.24:.7*beat(a,0,.4)));
 for(const [i,[x,y,W,H,n]] of SEAM.entries()){const g=out((a+.86-n*.1)/.2),front=i>3,h0=H*lerp(1,front?1:.66,low),s=x<0?-1:1;if(g<.05)continue;shape(front?f:b,px+x+s*(1-g)*44,hy+y,[-W-1,-h0-2,W+1,3],0,(u,v)=>{const V=(v+h0)/h0,U=u*-s,w=W*(V<.2?.45+V*2.7:1-.12*V)*(.93+.12*noise(v*4+n*40,n*30));if(V<0||v>2||abs(U)>w||V<.12&&U<-w*.2)return 0;const c=min(abs(u-W*.34*sin(v*.13+n*2)-2),V>.45?abs(u+W*.1-(V-.45)*W*(n%2?1.5:-1.5)):9);if(c<1.2){const z=((V*1.4-t*.7+n*.17)%1+1)%1;return P.gold[a>-.1&&z<.3?6:a>-.3?4:2]}if(c<2.4)return P.slate[1];return P.slate[U<-w*.35?2:U<w*.3?3:noise(u*4,v*4)>.55?5:4]},P.slate[0],k*min(1,g*1.4));const h=a+.72-n*.1;if(h>0&&h<.4)dust(front?f:b,px+x,hy+y+4,15,7,h,200+n,.36)}
 if(a>=0&&a<.6){flare(f,px,hy-44,48,P.gold,a,5,.2);wave(b,px,hy+5,98,P.gold,a,.4,.26);sparks(f,1485,28,px,hy-44,a,170,P.gold,30,.45)}
}});
hitting('fault-lizard',{paint(b,f,{a,px,hy,d}){ // 斷層踏爪：金爪巨足踏落，腳下岩層一高一低
 const q=clamp((a+.17)/.17),k=1-S((a-.14)/.15),y=lerp(hy-112,hy-4,q*q),K=1-S((a-.26)/.18);if(a>=0&&K>.08)for(const s of [-1,1])for(let n=0;n<2;n++)bed(b,px+s*24,hy+8-(s*d>0?3:13)*out(a/.08)-n*9,23,9.6,n+(s>0?2:0),K);
 if(k>.08){limb(f,px+d*2,y-12,px+d*27,y-80,12,17,6,k);for(let i=0;i<3;i++)shard(f,px+d*(16+i*6),y-24-i*16,17,5,d*1.1,P.teal,k,i,P.teal[0]);for(const [X,Y,R] of [[-11,-8,12],[12,-8,12],[0,-12,16]])crag(f,px+X,y+Y,R,X,146+R,P.slate,P.teal[4],k);for(let i=0;i<4;i++)horn(f,px-d*(16-i*10.5),y-6,17,PI/2+d*(.75-i*.42),d*4,5.6,P.gold,k)}
 if(a>=0){slam(b,f,px,hy-14,a,P.earth,48,1488,16);dust(b,px,hy+8,58,15,a,206,.46);chips(f,px,hy-4,a,11,1489,P.earth,P.earth[0],1.1)}
}});
// ======== 磁岩戰傀 ========
const field=(b,x0,y0,x1,y1,H,q,k,p,wd=4)=>ribbon(b,b,u=>[lerp(x0,x1,u),lerp(y0,y1,u)-sin(u*PI)*H,true],0,q,wd,tint(p,k),44);
const LODE_R=pal('1c080e 401420 702430 a83c40 d8685c ff9c80 ffd8c0'),LODE_B=pal('061a22 0e343e 18565e 28807f 4cb0a4 88e0cc d4fff0');
// 磁岩壓碎：赤青兩塊巨大磁岩互相吸引，把人夾在中間撞碎
add('magnetic-crush',{tint:'30,14,30',paint(b,f,{a,t,px,hy}){
 const y=hy-46,q=clamp((a+.3)/.3),g=S((a+.88)/.3),D=lerp(76+2.5*sin(t*30),24,q*q*q)+out(a/.12)*(a>0?9:0),K=1-S((a-.2)/.18);
 if(a<0)for(let i=0;i<5;i++)field(b,px-D+16,y+(i-2)*4,px+D-16,y+(i-2)*4,(i-2)*-23,1,g*(.6+.4*q),i%2?P.rose:P.teal,3);
 if(K>.08&&g>.05)for(const [s,p] of [[-1,LODE_R],[1,LODE_B]]){const R=29*g,x=px+s*D,z=s<0?b:f;halo(b,x,y,R*1.7,s<0?P.rose:P.teal,.8*g*K);for(const [X,Y,q,n] of [[15,-17,.62,1],[17,14,.66,2],[2,0,1,0]])crag(z,x+s*X*g,y+Y*g,R*q,s*.2+(1-g)*2+n,(s<0?150:154)+n,p,p[6],K);if(a<0)for(let i=0;i<4;i++)crag(b,x+s*(38+sin(t*9+i)*3),y-30+i*20,3.6+i%2*2,t*5+i,162+i,p,null,g)}
 if(a>=0){slam(b,f,px,y,a,P.rose,76,1490,30);sparks(f,1491,34,px,y,a,250,P.teal,60,.42);const r=seeded(1492);for(let i=0;i<14;i++){const m=r()*TAU,v=110+r()*150;crag(i%2?f:b,px+cos(m)*v*a,y+sin(m)*v*a*.85+230*a*a,4+r()*7,a*8,160+i,P.slate,(i%2?P.rose:P.teal)[5],1-S((a-.4)/.22))}if(a<.3)for(let i=0;i<4;i++){const n=floor(a/.05)*7+i,z=seeded(n+1500);bolt(f,[[px,y],[px+(z()-.5)*150,y+(z()-.5)*96]],n,1)}wave(b,px,hy+5,110,P.rose,a,.42,.26)}
}});
// 磁極牽引：兩極磁線勾住玩家，鐵砂和一縷縷力道被一路扯過去
add('weapon-pull',{tint:'12,22,48',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-46,g=S((a+.8)/.3),K=1-S((a-.42)/.28),k=g*K,mx=sx-d*36,my=sy-50;if(k<.08)return;const q=S((a+.62)/.34);
 for(let i=0;i<6;i++){const s=i<3?-1:1,n=i%3,H=s*(8+n*22);ribbon(b,b,u=>[lerp(mx,px+d*8,u),lerp(my+s*11,y+s*(5+n*8),u)-sin(u*PI)*-H,true],0,q,4-n*.6,tint(s<0?P.rose:P.water,k),50)}
 for(const s of [-1,1]){halo(b,mx,my+s*12,24,s<0?P.rose:P.water,k*(.7+.3*sin(t*26)))}magnet(f,mx+d*14,my,1.25*g,d>0?PI:0,K,1);
 const pull=S((a+.24)/.2);if(pull>0)for(let i=0;i<26;i++){const r=seeded(1510+i),u=((r()+t*(1.1+r()*.8))%1+1)%1,s=r()<.5?-1:1,H=s*r()*48,x=lerp(px+d*4,mx,u),Y=lerp(y+(r()-.5)*54,my+s*12,u)+sin(u*PI)*H,n=atan2(my-y,mx-px);shard(f,x,Y,7+r()*6,1.8,n+PI/2+cos(u*PI)*s*.5,P.xuan,k*pull*sin(u*PI)**.5,i,P.xuan[0])}
 for(let i=0;i<4;i++){const u=(a+.1-i*.1)/.42;if(u>0&&u<1){const c=e=>[lerp(px,mx,e),lerp(y-12+i*9,my,e)-sin(e*PI)*(i%2?26:-20),true];ribbon(b,f,c,max(0,u-.32),u,9,P.gold,30);ball(f,...c(u).slice(0,2),5,P.gold)}}
 if(a>=0){halo(b,px,y,58,P.water,1-a/.4);flare(f,px,y,44,P.water,a,4,.2);const r=seeded(1520);if(a<.4)for(let i=0;i<14;i++){const m=r()*TAU,R=20+r()*15;shard(i%2?f:b,px+cos(m)*R,y+sin(m)*R*1.2,9,2,PI/2+d*0+atan2(my-y,mx-px),P.xuan,1-S((a-.2)/.2),i,P.xuan[0])}sparks(f,1521,18,px,y,a,220,P.water,0,.4,d>0?-.7:PI-.7,d>0?.7:PI+.7);const h=a-.3;if(h>0)flare(f,mx,my,34,P.gold,h,2,.2)}
}});
hitting('magnet-golem',{paint(b,f,{a,px,hy}){ // 磁極合擊：兩隻磁臂左右夾上，電弧在中間跳
 const y=hy-46,q=clamp((a+.17)/.17),k=1-S((a-.15)/.15),D=lerp(84,41,q*q)+6*beat(a,0,.1);if(k>.08)for(const s of [-1,1]){limb(s<0?b:f,px+s*(D+14),y,px+s*(D+50),y+7,8.5,13,s<0?3:4,k,P.gold[4]);magnet(s<0?b:f,px+s*D,y,1.3,s<0?0:PI,k,q)}
 if(a>-.05&&a<.2)for(let i=0;i<2;i++){const n=floor((a+.2)/.04)*5+i;bolt(f,[[px-26,y+(i?12:-12)],[px+26,y+(i?-12:12)]],n+1530,2)}if(a>=0){burst(b,f,px,y,a,P.water,44,1531,16);sparks(f,1532,20,px,y,a,190,P.rose,80,.34)}
}});
// ======== 洞府巡守 ========
// 洞府符雷：三張符懸在頭頂，依序燃亮落雷，最後一道劈中本人
add('rune-thunder',{tint:'26,14,54',paint(b,f,{a,t,px,hy}){
 const top=max(34,hy-138);for(const [i,x,at] of [[0,-50,-.24],[1,50,-.12],[2,0,0]]){const g=out((a+.94-i*.1)/.18),h=a-at,k=g*(1-S((h-.1)/.2)),X=px+x,Y=top+(i===2?-6:8);if(k>.08){halo(b,X,Y,40,P.bolt,k*(h>-.2?1:.45));talisman(f,X,Y-(1-g)*22,.86*(1+.14*beat(h,0,.1)),sin(t*3+i)*.05,i,k,1)}
  if(h>=0&&h<.26){const s=1540+i*20+floor(h/.05),big=i===2,yy=hy+(big?0:4),pts=bolt(big?f:b,[[X,Y+22],[X-10,lerp(Y,yy,.4)],[X+9,lerp(Y,yy,.7)],[X,yy]],s,big?(h<.12?6:3):2);for(const j of big?[14,20,27,35,42]:[20,34])bolt(big?f:b,[pts[j],[pts[j][0]+(j%2?-1:1)*17,pts[j][1]+13],[pts[j][0]+(j%2?-1:1)*29,pts[j][1]+30]],s+j,1);halo(b,X,yy-6,big?70:42,P.bolt,1-h/.3,.6);flare(big?f:b,X,yy-(big?30:3),big?62:32,P.bolt,h,i+2,.2)}
  if(h>0&&h<.6)motes(f,1560+i,6,X,Y,9,20,h,.55,P.fire,-14)}
 if(a>=0){ball(f,px,hy-34,a<.1?13*(1-a/.1):0.1,P.bolt,a<.1?1:.05);wave(b,px,hy+4,108,P.bolt,a,.42,.26);sparks(f,1565,44,px,hy-20,a,250,P.bolt,90,.5,-3,-.1);cracks(b,px,hy+5,62,out(a/.1),1-S((a-.4)/.25),1566,P.ame);if(a>.08&&a<.55){const n=floor(a/.06);for(let i=0;i<3;i++){const z=seeded(n*9+i);bolt(f,[[px-32+z()*20,hy-z()*70],[px+12+z()*20,hy-z()*70]],n*5+i,1)}}}
}});
// 禁制石牢：刻紋石柱破土圍成一圈，青光鎖環一扣、符封住；定身期間矮柱留在原地
add('seal-prison',{ward:'bind',tint:'12,30,32',paint(b,f,{a,t,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.3):0,lit=max(beat(a,0,.5),held?.5+.2*sin(t*3):.2);if(k<.08)return;
 for(const [i,[x,y,W,H]] of [[-20,-9,8,92],[20,-9,8,92],[-46,-2,9,82],[46,-2,9,82]].entries()){const g=out((a+.76-i*.1)/.16);pillar(b,px+x,hy+y,W,H*lerp(1,.78,low),g,a>-.1?lit:.1,k)}
 for(const [i,[x,W,H]] of [[-33,8.5,33],[33,8.5,33]].entries()){const g=out((a+.36-i*.1)/.14);pillar(f,px+x,hy+13,W,H,g,a>-.1?lit:.1,k)}
 for(let i=0;i<6;i++){const h=a+.74-i*.1,x=[-20,20,-46,46,-33,33][i];if(h>0&&h<.4)dust(i>3?f:b,px+x,hy+[-6,-6,1,1,16,16][i],15,8,h,210+i,.36)}
 const c=S((a+.12)/.12);if(c>.05){arc(b,f,px,hy-20,49*lerp(1.5,1,c),.26,0,TAU,4,soft(P.teal),k*c);const s=.62*(1+.9*(1-c));talisman(f,px,hy-10,s,0,1,k*c,1)}
 if(a>=0&&!held){burst(b,f,px,hy-20,a,P.teal,52,1570,22);wave(b,px,hy+5,100,P.teal,a,.42,.26);motes(f,1571,12,px,hy-30,44,26,a,.8,P.teal,40)}
}});
hitting('cavern-warden',{paint(b,f,{a,px,hy,d}){ // 巡守穿刺：碧晶長矛直直刺出，再抽回
 const y=hy-46,q=S((a+.14)/.15)-.55*S((a-.06)/.2),k=S((a+.18)/.04)*(1-S((a-.18)/.13)),x=lerp(px+d*58,px-d*20,q),an=d>0?PI:0;for(const o of [-6,6])if(a>-.12&&k>.08)ribbon(b,b,u=>[lerp(px+d*96,x+d*20,u),y+o*(1-u*.7),true],0,1,4,tint(P.teal,k*(1-S((a-.02)/.1))),24);spear(f,x,y,98,an,P.gold,P.teal,k,1.15);if(a>=0){burst(b,f,px-d*4,y,a,P.teal,40,1574,12);lens(f,px-d*22,y,64,6,P.teal,a,.2,0);sparks(f,1575,18,px-d*10,y,a,230,P.teal,50,.3,d>0?PI-.4:-.4,d>0?PI+.4:.4)}
}});
// ======== 玄甲岩王 ========
const gate=(g,x,y,W,H,s,k,sq=1)=>shape(g,x,y,[s>0?0:-W*sq-1,-H-7,s>0?W*sq+1:0,1],0,(u,v)=>{const U=abs(u)/sq,V=v+H+(U/W)**2*7*0-6*(1-(U/W)**2)*-1*0;if(U>W||v>0||v<-H-6*(1-(U/W)**2))return 0;if(U>W-3||v>-3||v<-H-6*(1-(U/W)**2)+3)return P.brass[u<0?4:3];if(U<2.2)return P.brass[5];const i=U%9-5,j=(v+300)%16-8,e=hypot(i,j);if(e<2.6)return P.gold[i+j<0?5:3];if(e<3.6)return P.gore[0];return P.scale[(U%9<1)?1:noise(u*2+20,v*.6)>.55?3:2]},P.gore[0],k);
// 玄甲衝城：城門在身後立起，岩王金角連人帶門一起撞穿
add('shell-ram',{tint:'42,18,10',foe:a=>[1,2].map(i=>({dx:i*.42,k:(.6-i*.18)*env(a,-.42,.02,.16),color:i===1?'rgba(255,176,60,.6)':'rgba(150,50,24,.8)'})),paint(b,f,{a,px,hy,sx,sy,d}){
 const g=out((a+.94)/.26),X=px-d*20,y=hy-42,open=S(a/.14),K=1-S((a-.42)/.2);
 if(g>.05&&K>.08){const H=100*g;for(const s of [-1,1]){pillar(b,X+s*47,hy+3,8,112,g,0,K,P.earth);gate(b,X+s*40,hy+2,40,H-8,-s,K,max(.16,1-open*.84))}if(a<0)halo(b,X,hy-44,60,P.fire,.3*g);if(a>-.72&&a<-.3)dust(b,X,hy+6,52,10,a+.72,216,.4)}
 const q=clamp((a+.4)/.4),e=q*q,x=lerp(sx-d*40,px+d*14,e),Y=lerp(sy-40,y+4,e),k=env(a,-.8,.12,.16);if(k>.08){for(let i=0;i<4;i++)if(q>.08&&a<.08)ribbon(b,b,u=>[lerp(x+d*(82+i*9),x+d*16,u),Y-26+i*17,true],0,1,7,tint(i%2?P.amber:P.gold,k),20);halo(b,x,Y,36,P.amber,k);horn(f,x+d*28,Y+10,60,d>0?PI:0,d>0?14:-14,11,P.gold,k)}
 for(let i=0;i<5;i++){const u=(i+.5)/5,h=a+.36-i*.07;if(h>0&&h<.4)dust(b,lerp(sx,px+d*40,u),lerp(sy,hy,u)+6,24,14,h,220+i,.4)}
 if(a>=0){slam(b,f,px,y,a,P.amber,88,1580,44);lens(f,px-d*20,y,124,10,P.gold,a,.24,0);const r=seeded(1581);for(let i=0;i<15;i++){const m=PI/2+d*(PI/2-.2+(r()-.5)*2.2),v=130+r()*170,L=13+r()*17,n=r()*6+a*(6+r()*7),x1=X+cos(m)*v*a,y1=y+sin(m)*v*a-30*a+280*a*a;if(i%4===3)crag(f,x1,y1,5,a*8,180+i,P.earth,null,K);else shape(i%2?f:b,x1,y1,[-L/2,-3.4,L/2,3.4],n,(u,v)=>abs(v)<3-(abs(u)>L/2-3?noise(v*30+i*9,u>0?9:60)*4:0)?i%5===0?P.brass[v<0?5:3]:P.scale[v<-1?3:v<1.2?2:1]:0,P.gore[0],K)}wave(b,px,hy+5,122,P.amber,a,.44,.26);dust(b,px,hy+8,84,30,a,226,.7);cracks(b,px,hy+6,76,out(a/.1),K,1582)}
}});
// 黑曜反擊：黑曜鏡立在身前映著來招；挨打時鏡面一亮，把那一擊原路射回，鏡子隨之碎開
add('obsidian-rebound',{tint:'26,12,44',ward:'counter',paint(b,f,{a,t,px,hy,vx,vy,m,held}){
 const X=px+m*46,y=hy-48,g=held||a<-.5?out((a+1.3)/.45):1,crackt=a+.2,k=held?1:1-S((a-.02)/.1),turn=held||a<-.5?lerp(.15,1,S((a+1.2)/.5)):1;
 if(k>.08&&g>.04){halo(b,X,y,54*g,P.ame,held?.5:.6+.6*S((a+.44)/.24));mirror(f,X,y,g*1.04,.74*turn,held?t*.22:a*1.4,k);if(held)for(let i=0;i<3;i++){const n=t*1.3+i*TAU/3;shard(sin(n)>0?f:b,X+cos(n)*25,y+34+sin(n)*6-i*5,12,3.6,cos(n)*.4,P.ame,g,i+90,P.ame[0])}else if(a>-.44&&a<-.18)gather(f,X,y,a+.44,.26,P.ame,1590,34,60)}
 if(held)return;if(crackt>=0){flare(f,X,y,56,P.ame,crackt,3,.2);const q=clamp(crackt/.14),K=1-S((a-.06)/.16);if(K>.08){beam(f,X,y,vx,vy-46,8.5*(1+.3*sin(t*60))*K+1,P.ame,K,q);beam(b,X,y,vx,vy-46,15*K,P.obsid,K*.7,q)}}
 if(a>=0){burst(b,f,vx,vy-46,a,P.ame,76,1591,36);lens(f,vx+m*14,vy-46,100,8,P.ame,a,.24,atan2(vy-hy,vx-px));wave(b,vx,vy+5,100,P.ame,a,.42,.26);const r=seeded(1592);for(let i=0;i<14;i++){const n=r()*TAU,v=60+r()*120;shard(i%2?f:b,X+cos(n)*(8+v*a),y+sin(n)*(14+v*a)+260*a*a,12+r()*12,5,n+a*7,P.obsid,1-S((a-.4)/.22),i,P.ame[1])}}
}});
// 地層護壁：五層岩板由下往上一層層砸落疊好；護盾存在時沉成半人高的矮壁
add('strata-ward',{tint:'38,26,16',ward:'shield',paint(b,f,{a,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0;if(k<.08)return;const h=lerp(20,10.5,low);
 for(let i=0;i<5;i++){const q=clamp((a+.98-i*.17)/.16),W=[66,63,59,54,48][i];if(q<=0)continue;const Y=hy+4-i*h-(1-q*q)*92;bed(b,px,Y,W,h+1.4,i,k,(i%2?3:-3));const z=a+.82-i*.17;if(z>0&&z<.4){dust(b,px,hy+5-i*h,W,7,z,230+i,.32);if(z<.12)for(const s of [-1,1])star(f,px+s*W,hy-i*h,12*(1-z/.12),P.gold,2)}}
 for(const [i,s] of [-1,1].entries()){const q=out((a+.3-i*.1)/.14);if(q>.05)for(let n=0;n<2;n++)bed(f,px+s*47,hy+14-n*8.4*q,17-n*2,9*q,n+1+i*2,k)}
 if(a>=0&&a<.6){halo(b,px,hy-46,84,P.gold,1-a/.4);wave(b,px,hy+6,116,P.earth,a,.44,.26);dust(f,px,hy+12,66,13,a,236,.45);sparks(f,1600,26,px,hy-70,a,170,P.gold,120,.45)}
}});
hitting('shell-king',{paint(b,f,{a,px,hy,d}){ // 岩角上挑：金角貼地鏟起，碎石跟著飛
 const q=S((a+.12)/.2),k=S((a+.18)/.04)*(1-S((a-.15)/.14)),an=d>0?PI+lerp(-.35,1.05,q):lerp(.35,-1.05,q);if(a>-.07)slash(b,px+d*22,hy-34,70,d>0?2.2:.94,d>0?4.7:-1.56,S((a+.07)/.12)*1.15,S((a-.12)/.2),24,3,1.05,P.gold);if(k>.08)horn(f,px+d*lerp(46,24,q),hy+lerp(2,-12,q),62,an,d>0?13:-13,11,P.gold,k);
 if(a>=0){slam(b,f,px,hy-42,a,P.gold,50,1604,16);const r=seeded(1605);for(let i=0;i<9;i++){const x=px-30+i*7.5,v=170+r()*130;crag(i%2?f:b,x-d*a*50,hy-v*a+430*a*a,3.6+r()*4.4,a*9,190+i,i%3?P.slate:P.earth,null,1-S((a-.3)/.14))}dust(b,px,hy+7,44,14,a,240,.44)}
}});
// ======== 地脈龍獸 ========
// 晶龍龍首：面朝 +u；o 為張口，v 鏡射由 m 決定
const wyrm=(g,x,y,s,an,o,m,p,k=1)=>{const T=(u,v)=>[x+(cos(an)*u-sin(an)*v*m)*s,y+(sin(an)*u+cos(an)*v*m)*s];
 for(const [u0,v0,L,B] of [[-10,-9,26,10],[-14,-3,20,6]])tube(g,e=>T(u0-e*L,v0-sin(e*PI*.6)*B),e=>4*s*(1-e*.85),P.gold,k);
 for(const w of [-1,1])tube(g,e=>T(20-e*24,(w<0?-7:1)-sin(e*PI)*9*(w<0?1:-1)*(w<0?1:.2)+e*e*(w<0?-6:12)),e=>1.5*s*(1-e*.6),P.gold,k);
 shape(g,x,y,[-22*s,-24*s,36*s,28*s],an,(u,v)=>{u/=s;v=v*m/s;const J=o*max(0,u+8)*.5;if(hypot((u+9)/11,(v+2)/11)<1&&v<2-J*.2+4){if(hypot(u-1,v+6)<3.1)return hypot(u-2,v+6)<1.5?P.gold[6]:p[0];return p[v<-8?6:v<-3?4:3]}
  {const top=-10.5+max(0,u-1)*.3-(u>18?3.2*(1-((u-23)/5)**2):0),bot=2-J*.55-(u>24?(u-24)*1.1:0);if(u>-9&&u<30&&v>top&&v<bot){if(hypot(u-3,v+6)<3.1)return hypot(u-4,v+6)<1.6?P.gold[6]:p[0];if(hypot(u-24,v-top-2.6)<1.3)return p[0];if(v>bot-4&&u>6&&u<25&&(u%5)<3)return P.ivory[6];return p[v<top+2.4?6:v<top+5?4:3]}}
  {const top=3+J*.8,bot=top+7.5-max(0,u)*.2-(u>17?(u-17)*.6:0);if(u>-9&&u<23&&v>top-3.4&&v<bot){if(v<top)return u>7&&u<20&&(u%5)<2.6?P.ivory[6]:0;return p[v>bot-2.2?2:v<top+2?5:3]}}
  if(u>-9&&u<8&&v>=2-J*.55&&v<=3+J*.8)return P.scale[2];return 0},p[0],k)};
// 地脈龍嘯：地底晶脈一路隆起，青晶龍循著地脈竄出，張口吼到面前
add('vein-roar',{tint:'8,28,38',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const K=1-S((a-.36)/.26);for(let i=0;i<9;i++){const u=(i+.6)/9.4,h=a+.8-i*.075,x=lerp(sx-d*20,px+d*30,u),Y=lerp(sy,hy,u)+6;if(h<=0)continue;const g=out(h/.1)*K;for(const [o,L,z] of [[-8,24,.75],[7,20,1],[0,34,0]])shard(o>0?f:b,x+o,Y+o*.4,(L+i%3*6)*(o===0?1.1:1),6-abs(o)*.12,o*.05-d*.2,i%2?P.teal:P.water,g,i*3+o+40,P.teal[0]);if(h<.4)dust(b,x,Y+3,18,9,h,250+i,.36)}
 const q=clamp((a+.42)/.42),k=S((a+.46)/.1)*(1-S((a-.14)/.2)),c=u=>[lerp(sx-d*10,px+d*34,u),lerp(sy-4,hy-50,u)-sin(u*PI)*46-sin(u*PI*3)*10];if(k>.08){tube(b,u=>c(lerp(max(0,q-.75),q,u)),u=>2+u*11,P.teal,k);for(let i=0;i<8;i++){const e=lerp(max(0,q-.7),q,(i+.5)/8.6),[x,Y]=c(e);shard(b,x,Y-3-i*.7,10+i*1.6,3.6,-d*.5*-1,P.gold,k,i,INK.gold)}const [x,Y]=c(q),[X,Z]=c(max(0,q-.05)),an=q>=1?(d>0?PI:0):atan2(Y-Z,x-X);halo(b,x,Y,58,P.teal,k);wyrm(f,x,Y,1.32,an,.25+.75*S((a+.2)/.16),d>0?-1:1,P.teal,k)}
 for(let i=0;i<4;i++){const h=a+.1-i*.07;if(h>0&&h<.4)bow(i%2?b:f,px+d*(24-out(h/.3)*66),hy-50,26+h*70,-d,.95,i%2?P.water:P.teal,8,1-S((h-.16)/.2))}
 if(a>=0){burst(b,f,px,hy-46,a,P.teal,80,1610,38);wave(b,px,hy+5,122,P.teal,a,.46,.26);for(let i=0;i<7;i++)shard(i%2?f:b,px-48+i*16,hy+(i%2?11:2),34+i%3*12,8,(i-3)*.14,i%2?P.teal:P.water,out((a-i%3*.02)/.09)*K,i+60,P.teal[0]);dust(b,px,hy+8,74,22,a,260,.6)}
}});
// 晶龍蓄崩：十二片晶體繞著龍首越轉越亮；放招時收成一點，光束射出後崩成滿天碎晶
add('crystal-dragon-charge',{tint:'32,10,48',paint(b,f,{a,t,px,hy,sx,sy,d,held}){
 const cx=sx-d*6,cy=sy-94,y=hy-46,mx=sx-d*34,my=sy-66;
 if(held||a<-.26){const g=held?1:S((a+1.3)/.4),c=held?0:S((a+.52)/.24),pw=held?.6+.3*sin(t*5):lerp(.4,1,S((a+1)/.7)),X=lerp(cx,mx,c),Y=lerp(cy,my,c);halo(b,X,Y,50*g,P.ame,pw);
  for(let i=0;i<12;i++){const n=i/12*TAU+t*(held?1.7:1.6+c*3),R=(i%2?52:36)*(1-c*.86)*g,x=X+cos(n)*R,Z=Y+sin(n)*R*.42,z=sin(n)>0,w=out((held?t:a+1.4-i*.05)/.2);if(w>.05)shard(z?f:b,x,Z+9,(z?22:17)*(1-c*.4),z?5.6:4.4,cos(n)*.35,i%3?P.ame:P.rose,w,i+20,P.ame[0])}
  ball(f,X,Y,(held?8+1.4*sin(t*7):3+pw*7+c*5)*g,P.ame);for(let i=0;i<3;i++){const u=((t*.9+i/3)%1+1)%1;ribbon(b,f,e=>{const n=e*3+i*2.1+t*2,R=60*(1-u)*(1-e*.5);return [X+cos(n)*R,Y+sin(n)*R*.5,sin(n)>0]},0,1,3,tint(P.rose,sin(u*PI)*.9*g),24)}
  if(!held&&a<-.3)gather(f,X,Y,a+1.1,.75,P.ame,1620,50,84);return}
 const q=clamp((a+.26)/.12),K=1-S((a-.16)/.18);if(K>.08){beam(b,mx,my,px,y,22*K,P.rose,K*.8,q);beam(f,mx,my,px,y,(12+2*sin(t*70))*K,P.ame,K,q);halo(b,mx,my,46,P.ame,K);ball(f,mx,my,13*K+1,P.ame,K);for(let i=0;i<6;i++){const u=((t*3+i/6)%1+1)%1;if(u<q)shard(f,lerp(mx,px,u),lerp(my,y,u)+sin(u*20+i)*13,11,3.4,d*-PI/2,i%2?P.rose:P.ame,K,i,P.ame[0])}}
 if(a>=0){burst(b,f,px,y,a,P.ame,96,1621,54);lens(f,px,y,120,11,P.rose,a,.26,atan2(y-my,px-mx));wave(b,px,hy+5,130,P.ame,a,.46,.26);const r=seeded(1622);for(let i=0;i<18;i++){const m=r()*TAU,v=130+r()*190,e=(1-exp(-3*a))/3;shard(i%2?f:b,px+cos(m)*v*e*1.4,y+sin(m)*v*e*1.2+180*a*a,14+r()*15,5.4,m+PI/2+a*3,i%3?P.ame:P.rose,1-S((a-.5)/.24),i,P.ame[0])}for(let i=0;i<8;i++)shard(i%2?f:b,px-56+i*16,hy+(i%2?11:2),30+(i*5%4)*10,8,(i-3.5)*.15,P.ame,out((a-.03)/.1)*(1-S((a-.46)/.24)),i+90,P.ame[0])}
}});
// 深脈晶甲：背脊藍晶如扇展開，五片晶鱗從中央往外扣合；護盾存在時晶扇半收
add('deepvein-armor',{tint:'8,24,52',ward:'shield',paint(b,f,{a,t,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0;if(k<.08)return;halo(b,px,hy-46,80,P.water,k*(held?.32:.4*S((a+.9)/.4)+.6*beat(a,0,.4)));
 for(let i=0;i<9;i++){const n=(i-4)*.25,g=out((a+1-abs(i-4)*.08)/.24),L=lerp(i%2?74:92,i%2?56:66,low);if(g>.05)shard(b,px+(i-4)*7,hy-22,L,10,n,i%2?P.soul:P.water,g,i+7,P.water[0])}
 for(let i=0;i<5;i++){const at=-.62+[2,1,0,1,2][i]*.2+(i>2?.08:0),h=a-at,g=S((h+.1)/.1),n=(i-2)*.42,R=lerp(1,1.04,low),x=px+sin(n)*48*R,Y=hy-6-cos(n)*17+[-2,3,6,3,-2][i];if(g<.05)continue;scute(f,x,Y+(1-g)*-26,12.5,16*(1-.12*low),n*.55,P.water,P.soul,P.ice,k*g,max(beat(h,0,.16),beat(a,.02,.24),held?S(1-abs(((t*.5-i*.14)%1+1)%1-.2)*9)*.7:0));if(h>0&&h<.12)star(f,x,Y,16*(1-h/.12),P.water,2.3)}
 if(a>=0&&a<.6){flare(b,px,hy-60,62,P.water,a,6,.24);wave(b,px,hy+6,118,P.water,a,.44,.26);sparks(f,1630,30,px,hy-50,a,180,P.water,30,.5)}
}});
// 地磁禁域：六根磁柱繞成一圈，兩極磁弧在柱間交織；降速期間矮柱與低弧仍在轉
add('geomagnetic-prison',{tint:'26,12,48',paint(b,f,{a,t,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0,g=out((a+1)/.5),rot=t*(held?.55:.8);if(k<.08)return;const R=62*lerp(1.25,1,g)*lerp(1,.86,low),V=i=>{const n=rot+i*TAU/6;return [px+cos(n)*R,hy+4+sin(n)*R*.27,sin(n)>0]};
 shape(b,px,hy+4,[-R-4,-R*.3,R+4,R*.3],0,(u,v)=>{const e=hypot(u,v/.27)/R;return e<1?P.ame[e>.93?4:1]:0},0,k*g*(held?.42:.6));
 const o=S((a+.52)/.4);for(let i=0;i<6;i++){const [x0,y0,z0]=V(i),[x1,y1,z1]=V(i+1),[x2,y2,z2]=V(i+2),back=!z0&&!z1,p=i%2?P.rose:P.water,H=back?lerp(62,34,low):13;if(o>.05){ribbon(b,f,u=>[lerp(x0,x1,u),lerp(y0,y1,u)-16*lerp(1,.8,low)-sin(u*PI)*H,!back],0,o,back?4:3,tint(p,k),30);if(!z0&&!z2)ribbon(b,b,u=>[lerp(x0,x2,u),lerp(y0,y2,u)-16-sin(u*PI)*H*1.35,true],0,o,3,tint(P.ame,k*.8),30)}}
 for(let i=0;i<6;i++){const [x,y,z]=V(i),h=(z?25:30)*lerp(1,.8,low)*out((a+1.05-i*.07)/.2),p=i%2?P.rose:P.water;if(h<3)continue;const G=z?f:b;shape(G,x,y,[-7,-h-9,7,3],0,(u,v)=>{const w=v<-h+7?6.4:4.6+(v+h)/h*1.6;if(abs(u)>w||v>2||v<-h-2)return 0;if(v<-h+7)return p[u<-1.4?6:u<1.6?5:3];if(v<-h+9)return P.gold[4];return P.slate[u<-2?4:u<2?3:2]},P.slate[0],k);halo(b,x,y-h,14,p,k*.8)}
 if(a>=0&&!held){burst(b,f,px,hy-34,a,P.ame,66,1640,30);wave(b,px,hy+5,112,P.ame,a,.44,.27);for(let i=0;i<6;i++){const [x,y]=V(i);if(a<.2)bolt(i%2?f:b,[[x,y-22],[px,hy-30]],1650+i+floor(a/.05)*7,1)}sparks(f,1641,20,px,hy-30,a,190,P.rose,40,.4)}
}});
// 龍核再生：龍核懸在胸前隨心跳漲縮，雙龍繞核而行，生氣由四周流回
add('core-regeneration',{tint:'8,32,26',paint(b,f,{a,t,px,hy}){
 const k=env(a,-1.2,.42,.26),q=S((a+.1)/.18),y=lerp(hy-84,hy-50,q),pulse=max(beat(a,-.7,.16),beat(a,-.35,.16),beat(a,0,.24)),g=out((a+1.2)/.4);if(k<.08)return;halo(b,px,y,(56+22*pulse)*g,P.jade,k*(.6+.5*pulse));
 for(let i=0;i<8;i++){const m=i/8*TAU+.4,u=clamp((a+1.1-i%4*.1)/.8),e=((a*1.3+i*.29)%1+1)%1,c=v=>[px+cos(m+v*1.1)*96*(1-v),lerp(hy+4+sin(m)*22,y,v*v)-sin(v*PI)*14,sin(m)>0];if(u>0&&a<.1)ribbon(b,b,c,max(0,e-.36),e,6,tint(i%2?P.spring:P.jade,k*sin(e*PI)),30)}
 const R=(12.5+4*pulse)*g;ball(f,px,y,R*(1-.3*q),P.jade,k);if(g>.4)ball(f,px-R*.12,y-R*.1,R*.5,P.gold,k);
 for(const s of [0,PI]){const n=a*5.2+s,L=lerp(38,46,q),c=u=>{const m=n-u*2.5;return [px+cos(m)*L*g,y+sin(m)*L*.36*g+sin(u*9)*2,sin(m)>0]};for(let j=0;j<14;j++){const u=1-j/14,[x,Y,z]=c(u);tube(z?f:b,v=>c(max(0,u-v/13)),()=>5.4*(1-u*.8),s?P.gold:P.teal,k)}const [x,Y,z]=c(0),T=c(.06),an=atan2(Y-T[1],x-T[0]);wyrm(z?f:b,x,Y,.6,an,.25,cos(an)<0?-1:1,s?P.gold:P.teal,k)}
 if(a>=0){flare(f,px,y,60,P.jade,a,3,.24);wave(b,px,hy+5,118,P.spring,a,.46,.26);motes(f,1660,22,px,hy-34,54,32,a,.86,P.spring,66);for(let i=0;i<6;i++)shard(i%2?f:b,px-48+i*19,hy+(i%2?11:2),24+i%3*8,6.4,(i-2.5)*.18,P.jade,out((a-.03)/.14)*k,i+30,P.jade[0])}
}});
hitting('vein-dragon',{paint(b,f,{a,px,hy,d}){ // 地脈龍脊：岩脊從龍身一路竄來，在腳下頂出最高一根
 for(let i=0;i<5;i++){const u=i/4,h=a+.17-i*.042,x=px+d*lerp(98,0,u),z=i===4;if(h<=0)continue;const g=out(h/.07)*(1-S((h-.22-(z?.06:0))/.18)),L=z?66:26+i*7,G=z?b:f;if(g>.05){shard(b,x+d*10,hy+3,L*.62,7,.3*d,P.teal,g,i+3,P.teal[0]);shard(G,x,hy+(z?3:8),L,z?15:10,-d*.26,P.slate,g,i+12,P.slate[0]);shard(f,x-d*9,hy+10,L*.4,6,-d*.6,P.slate,g,i+31,P.slate[0]);if(z)shard(f,x+d*18,hy+10,24,6,d*.5,P.teal,g,40,P.teal[0])}if(h<.4)dust(b,x,hy+7,21,11,h,270+i,.36)}
 if(a>=0){slam(b,f,px,hy-34,a,P.teal,46,1670,14);chips(f,px,hy-14,a,10,1671,P.slate,P.slate[0],1.1)}
}});

// ---- 接回怪物路由 ----
const host=id=>root.PixelMountainArt?.route(id)||root.PixelCavernArt?.route(id);
const warded={shield:-1e9,counter:-1e9,bind:-1e9};let away=-1e9; // 本體衝出去時護陣先收起，不在原地留空殼
function mount(id,route,art){
 if(!route)return;const paint=art.paint;
 if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();if(art.ward==='bind'||!A.held||performance.now()-away>90)paint(b,f,A)};
 if(id==='blackstone-shell-ram'||id==='blackstone-fault-tail')art.paint=(b,f,A)=>{if(A.a>-.5&&A.a<.66)away=performance.now();paint(b,f,A)};
 F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id;
}
for(const id in SKILL)mount(id,host(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 岩甲、岩壁與鏡盾本身就是防護，石牢本身就是禁錮，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===(key==='bind'?0:1)&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{crag,tile,scute,pillar,bed,horn,spear,magnet,mirror,bow,wyrm,slam});
})(window);
