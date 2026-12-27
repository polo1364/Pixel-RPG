// 像素版特效 P07：青雲山麓 13 種敵人的 22 招技能與 13 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；增減益的持續畫面由 pixel-forge-status.js 接手，這裡只多留纏足、根牢與護陣本體。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.shot)return;
const {tint,P,INK,S,clamp,seeded,noise,halo,shard,line,rock,sparks,gather,star,dust,lerp,rays,lens,leafburst,wave,motes,chips,ribbon,ellipse,arc,shape,leaf,flames,cloud,chain,flare,tube,drop,ball,shot,hit:burst,crescent,claw}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,exp}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,env=(a,i,o,d=.2)=>S((a-i)/.14)*(1-S((a-o)/d)),beat=(a,at,w=.2)=>a<at?0:exp(-(a-at)/w*2.2);
// 刀光淡出降整體透明度，尾端不碎成虛線
const slash=(g,cx,cy,r,a0,a1,p,fade,wd,seed,tilt,pal)=>{const k=1-clamp(fade),n=a1<a0?-1:1,L=abs(a1-a0);if(k<.08||p<=0)return;
 g.shade(cx-r,cy-r*tilt,cx+r,cy+r*tilt,tint(pal,k),(i,j)=>{const x=i-cx,y=(j-cy)/tilt,d=hypot(x,y);if(d>r||d<r-wd)return 0;const u=(((atan2(y,x)-a0)*n)%TAU+TAU)%TAU/L;if(u>=1||u>=p)return 0; // 角度取餘數，刀光跨過半圈也不會被切平
  const tail=clamp((p-u)/.95),e=(r-d)/(wd*sin(PI*u)**.6*(1-.5*tail)+.01);return e>=1?0:(1-e)**.8*(1.25-tail*.5)-noise(i*2+seed*31,j*3)*.12*e})};
// 石塊、重砸用的命中：有爆光與碎屑，不帶圓圈
const slam=(b,f,x,y,h,p,r,seed,n=34)=>{if(h<0||h>.6)return;halo(b,x,y,r*1.25,p,1.1*(1-h/.42));flare(f,x,y,r*.85,p,h,seed%9+1,.2);if(h<.17)ball(f,x,y,r*.2*(1-(h/.17)**2)+1,[p[4],p[4],p[5],p[5],p[6],p[6],p[6]]);sparks(f,seed,n,x,y,h,r*3,p,90,.38)};
const hit=(b,f,x,y,h,p,r,seed,n)=>(p===P.earth?slam:burst)(b,f,x,y,h,p,r,seed,n);
// px,hy 是被作用者腳底；sx,sy 是施術者腳底；d 為施術者在哪一側
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1});return art};

// ======== 這一批的共用圖形 ========
const POLY=new Map();
// 不規則岩塊：受光面、側面、裂紋；moss 為頂部苔量
const stone=(g,x,y,r,an,seed,k=1,moss=0)=>{let e=POLY.get(seed);if(!e){const q=seeded(seed);POLY.set(seed,e=Array.from({length:7},()=>.7+.3*q()))}const c=cos(an),s=sin(an);
 shape(g,x,y,[-r-1,-r-1,r+1,r+1],an,(u,v)=>{const n=(atan2(v,u)/TAU+1)%1*7,i=floor(n),R=r*lerp(e[i],e[(i+1)%7],n-i),q=hypot(u,v)/R;if(q>=1)return 0;const X=u*c-v*s,Y=u*s+v*c,l=(-X*.5-Y)/r+(noise(u*3+seed*19,v*3+80)-.5)*.5;
  if(moss&&Y<-r*(.72-moss*.7)+sin(X*.7)*2)return P.wood[l>.8?5:l>.4?4:3];if(q<.8&&abs(noise(u*2+seed*31,v*2)-.5)<.02)return P.earth[1];return P.earth[l>.62?5:l>.1?4:l>-.4?3:2]},P.earth[0],k)};
// 上下兩排牙合攏：gap 為張口大小
const jaws=(g,x,y,w,gap,H,n,p,k=1,an=0,gum=p[2])=>shape(g,x,y,[-w-1,-gap-H-9,w+1,gap+H+9],an,(u,v)=>{const e=u/w;if(abs(e)>=1)return 0;const D=gap+(H+2)*(1-.22*e*e)-abs(v);if(v&&D<-3.6*(1-e*e*.6))return 0;if(D<0)return gum;const c=((e+1)*n/2)%1,i=floor((e+1)*n/2),big=i===1||i===n-2?1.25:.82,q=1-abs(c-.5)*2;return D<H*big*Math.sqrt(1-e*e*.6)*min(1,q*1.35)?p[c<.42?6:c<.62?5:4]:0},p[0],k);
const arrow=(g,x,y,L,an,p,fl,k=1,z=1)=>shape(g,x,y,[-L,-5*z,1,5*z],an,(u,v)=>{const A=abs(v)/z;if(u>-9*z)return A<4*(-u/(9*z))+.5?P.steel[v<0?6:4]:0;if(u<-L+9*z&&A<3.6&&A>.6&&u>-L+A*1.6)return fl[v<0?5:3];return A<1.25?p[v<0?5:3]:0},P.xuan[0],k);
// 直立崖壁：斜切頂、岩層與發亮刻紋；lit 為刻紋亮度
const slab=(g,x,y,W,H,grow,seed,lit,k=1)=>{if(grow<.04)return;const h=H*grow;shape(g,x,y,[-W-1,-h-5,W+1,3],0,(u,v)=>{const e=abs(u)/W,V=v+h,cut=(seed&1?u:-u)*.26+W*.12+(noise(u*4+seed*30,5)-.5)*4;if(e>=1||V<cut||v>2.5-e*e*3)return 0;
 const n=noise(u*2+seed*40,V*3);if(e<.56&&V>14&&V<14+W*2.6){const r=V-14-W*1.3,q=abs(abs(u)+abs(r)*.62-W*.5);if(q<1.05||abs(u)<.9&&abs(r)<W*.42)return lit>.12?P.teal[lit>.75?6:lit>.4?5:4]:P.earth[1]}
 if(V<cut+3)return P.wood[u<0?4:3];if(V<cut+5)return P.earth[5];if((V+floor(n*4)+seed*5)%17<1.1)return P.earth[1];return P.earth[u<-W*.42?4:u<W*.45?(n>.56?3:2):1]},P.earth[0],k)};
// 山峰：雪線、稜線與背光面
const peak=(g,x,y,W,H,seed,p,k=1)=>shape(g,x,y,[-W-1,-H-1,W+1,2],0,(u,v)=>{const q=-v/H,r=sin(q*9+seed)*W*.07,w=W*(1-q)*(.9+.2*noise(v*3+seed*50,seed*20));if(q<0||abs(u-r*.4)>w)return 0;const n=noise(u*3+seed*30,v*3),R=u-r-(n-.5)*6;if(q>.7+(noise(u*6,seed*9)-.5)*.2)return p[R<0?6:5];return p[R<-w*.4?4:R<0?5-(n>.5?1:0):R<w*.45?3:2]},p[0],k);
const saber=(g,x,y,L,an,p,k=1)=>shape(g,x,y,[-9,-L,11,16],an,(u,v)=>{if(v>4)return abs(u)<2.2&&v<14?P.scale[(v|0)%4<2?2:1]:hypot(u,v-13)<3?P.gold[4]:0;if(v>0)return abs(u)<7?P.gold[v<2?5:3]:0;const q=-v/L,back=-3.4-q*1.5,edge=4+q*5.5-max(0,q-.76)*42;if(u<back||u>edge)return 0;for(let i=0;i<4;i++)if(hypot(u-back,v+L*(.2+i*.17))<2.7)return hypot(u-back,v+L*(.2+i*.17))<1?p[0]:P.gold[5];return p[u>edge-2.2?6:u>edge-4?4:q>.5?3:2]},p[0],k);
// 兔足：長蹠加三趾；踢印也用它
const foot=(g,x,y,s,an,p,k=1)=>shape(g,x,y,[-8*s,-17*s,8*s,13*s],an,(u,v)=>{u/=s;v/=s;if(hypot(u/5.4,(v-2)/10)<1)return hypot(u/3,(v-4)/5)<1?p[6]:p[u<-1?5:4];for(let i=-1;i<2;i++)if(hypot(u-i*4.4,v+10-(i?0:2.6))<2.9)return p[i?5:6];return 0},p[0],k);
// 岩拳：拳面朝下
const fist=(g,x,y,s,k=1)=>shape(g,x,y,[-21*s,-54*s,21*s,4*s],0,(u,v)=>{u/=s;v/=s;const n=noise(u*3,v*3+40);
 for(let i=0;i<4;i++){const c=-13+i*8.7,Y=i%3?-4:-6.5,e=hypot(u-c,v-Y);if(e<5.2)return e>4.3?P.earth[1]:P.earth[u-c+v-Y<-3?6:u-c<1.5?5:4]}
 if(hypot((u+16)/6,(v+15)/9)<1)return P.earth[u<-18?5:3];if(hypot(u/18.5,(v+14)/13)<1)return P.earth[u<-7+(n-.5)*8?5:u<7?(n>.6?4:3):2];
 const w=9.5+(v+54)*.06+(noise(v*5+90,u>0?20:70)-.5)*5;return v<-16&&abs(u)<w?P.wood[n>.6?4:u<-3?3:u<4?(n>.4?3:2):1]:0},P.earth[0],k);
// 石掌：掌心朝前，四指併攏
const palm=(g,x,y,s,k=1)=>shape(g,x,y,[-24*s,-46*s,24*s,16*s],0,(u,v)=>{u/=s;v/=s;const n=noise(u*3+60,v*3);if(hypot((u+17-(v+4)*.22)/5,(v+6)/12)<1)return P.earth[u<-18?5:3];if(v>-16){if(abs(u)>15-max(0,v)*.3||v>14)return 0;if(abs(hypot(u,v-1)-7)<1.1)return P.gold[5];return P.earth[u<-6?5:u<7?(n>.55?4:3):2]}const i=floor((u+16)/8);if(i<0||i>3)return 0;const c=-12+i*8,L=[-36,-43,-42,-34][i];if(abs(u-c)>3.6||v<L+((u-c)/3.6)**2*4)return 0;return abs(v+26)<.9?P.earth[1]:P.earth[u<c-1?5:u<c+2?4:2]},P.earth[0],k);
const banner=(g,x,y,H,open,t,s,k=1)=>{if(k<.1)return;const p=tint(P.scale,k);line(g,[[x,y],[x,y-H]],5,P.gold[0]);line(g,[[x,y],[x,y-H]],3,P.gold[3]);shard(g,x,y-H+3,17,5,0,P.steel,1,3,INK.steel);const W=39*open,h=36;if(W<3)return;
 shape(g,x+s*2,y-H+8,[s>0?0:-W,-8,s>0?W:0,h+9],0,(u,v)=>{const e=abs(u)/W,dy=sin(e*5-t*11)*3.4*e;v-=dy;const tail=h-(e>.62?(1-abs(e-.81)/.19)*9:0);if(v<0||v>tail)return 0;if(v<2.5||v>tail-2||e>.95)return P.gold[4];const X=(e-.48)*39,Y=v-h*.47;{const n=(X-Y)*.707,m=abs((X+Y)*.707+n*n*.02-1);if(abs(n)<13&&m<2.6*(1-abs(n)/13)+.3)return P.gold[5]}return p[cos(e*5-t*11)>.2?4:cos(e*5-t*11)>-.5?3:2]},P.scale[0],k)};
const grass=(g,x,y,L,lean,k=1)=>{if(L<4||k<.1)return;const p=tint(P.wood,k),n=Math.round(L),X=u=>x+lean*L*.75*u*u;for(let i=0;i<=n;i++){const u=i/n,w=u<.4?3:u<.75?2:1;g.dot(X(u)-w/2-1,y-L*u,w+1,p[0])}for(let i=0;i<=n;i++){const u=i/n,w=u<.4?2:1;g.dot(X(u)-w/2,y-L*u,w,p[min(5,2+floor(u*4))]);if(u>.15&&u<.8)g.dot(X(u)-w/2,y-L*u,1,p[5])}};
const vine=(b,f,x,y,r,u0,u1,turn,H,p,k,wd=6)=>ribbon(b,f,u=>{const n=u*TAU*turn-.6;return [x+cos(n)*r*(1-u*.22),y-u*H+sin(n)*r*.2,sin(n)>0]},u0,u1,wd,tint(p,k),90);
const root_=(g,x0,y0,x1,y1,bend,w,q,k=1)=>{if(q<.05)return;tube(g,u=>{const e=u*q;return [lerp(x0,x1,e)+bend*sin(e*PI)+sin(e*9)*1.8,lerp(y0,y1,e)]},u=>max(1.2,w*(1-u*.78)*min(1,q*2)*(1+.13*sin(u*26+w))),BARK,k)};
const BARK=[P.earth[0],P.earth[0],P.earth[1],P.earth[1],P.earth[2],P.earth[3],P.earth[3]];
const AMBER=[P.gold[0],P.gold[1],P.gold[2],P.gold[3],P.gold[4],P.gold[5],P.gold[6]],INKWIND=[P.void[0],P.void[1],P.dusk[1],P.dusk[2],P.dusk[3],P.dusk[4],P.dusk[5]];
const scatter=(b,seed,n,x,y,a,sp,span=.55,up=60)=>{if(a<0||a>span)return;const r=seeded(seed);for(let i=0;i<n;i++){const m=r()*TAU,v=sp*(.35+r()*.75),e=1-exp(-4*a);leaf(b,x+cos(m)*v*e*.3,y+sin(m)*v*e*.24-up*a*(.3+r())+90*a*a,.62+r()*.45,m+a*9*(i&1?1:-1),1-S((a/span-.6)/.4))}};
const cracks=(g,x,y,R,q,k,seed,p=P.earth)=>{if(q<.05||k<.1)return;const c0=tint(p,k)[0],c1=tint(p,k)[1],r=seeded(seed);for(let i=0;i<8;i++){const m=i/8*TAU+r()*.5,pts=[[x,y]];for(let j=1;j<4;j++)pts.push([x+cos(m+(r()-.5)*.5)*R*j/3*q,y+sin(m+(r()-.5)*.5)*R*.26*j/3*q]);line(g,pts.slice(0,2),3,c0);line(g,pts.slice(0,3),2,c0);line(g,pts,1,c1)}};

const SKILL={},NORMAL={},add=(id,art)=>SKILL[id]=wrap(art),hitting=(id,art)=>NORMAL['normal/monster/azure-'+id]=wrap({nodim:true,...art});

// ======== 靈草山兔 ========
// 靈草蹬擊：躍起弧線灑葉，雙足印先後蹬在身上
add('azure-herb-kick',{tint:'14,34,18',paint(b,f,{a,px,hy,sx,sy,d}){
 const y=hy-44,X=px+d*22,c=u=>[lerp(sx,X,u),lerp(sy-34,y-6,u)-sin(u*PI)*52,true],q=clamp((a+.42)/.42),k=1-S((a-.12)/.2);
 if(q>0&&k>.08)ribbon(b,b,c,max(0,q-.62),q,13,tint(P.spring,k),60);if(q>0)for(let i=0;i<10;i++){const u=.08+i*.09,h=a+.42-u*.42;if(h>0&&h<.6){const [x,Y]=c(u);leaf(i%2?f:b,x+sin(i*4+h*5)*9,Y+h*46+(i%3)*4,.75+i%3*.14,i+h*8,1-S((h-.36)/.22))}}
 for(const [i,s] of [-1,1].entries()){const h=a-i*.08,x=px+d*8-d*i*15,Y=y+8-i*21;if(h<-.05)continue;foot(f,x+d*max(0,-h)*300,Y,1.15+.35*beat(h,0,.12),-d*(.9+i*.2),P.spring,1-S((h-.2)/.2));hit(b,f,x-d*6,Y,h,P.spring,38+i*14,1100+i,20)}
 if(a>=0){leafburst(f,px,y,62,P.wood,a-.05,9,.46);scatter(f,1102,14,px,y,a-.04,190);dust(b,px,hy+5,36,10,a,71,.4)}
}});
hitting('herb-hare',{paint(b,f,{a,px,hy,d}){ // 靈草蹬踢：一足飛蹬，嫩葉飄落
 const y=hy-40,q=clamp((a+.18)/.18),k=1-S((a-.13)/.16),x=lerp(px+d*70,px+d*7,q*q);ribbon(b,b,u=>[lerp(px+d*96,x,u),y-18*sin(u*PI)*(1-q*.4)-2,true],.1,1,9,tint(P.spring,k*.9),30);foot(f,x,y,1.25+.3*beat(a,0,.1),-d*1.25,P.ivory,k);
 if(a>=0){hit(b,f,px,y,a,P.spring,40,1105,16);scatter(f,1106,9,px,y-12,a,130,.46,20)}
}});
// ======== 苔背山猿 ========
// 苔岩重砸：高舉苔岩拋落，砸碎成岩塊與苔葉
add('azure-mossstone-smash',{tint:'26,26,14',paint(b,f,{a,px,hy,sx,sy,d}){
 const Y0=sy-112,q=clamp((a+.4)/.4),lift=S((a+.86)/.32),x=lerp(sx-d*8,px,q),y=a<-.4?lerp(sy-24,Y0,lift):lerp(Y0,hy-52,q*q)-sin(q*PI)*30;
 if(lift>0&&a<.02){if(a>-.42)for(let i=1;i<5;i++){const e=max(0,q-i*.055);ball(b,lerp(sx-d*8,px,e),lerp(Y0,hy-52,e*e)-sin(e*PI)*30,15-i*2.4,P.wood,.5-i*.08)}stone(f,x,y,27*min(1,.55+lift),a*5*d,11,1,.8);if(a<-.4)for(let i=0;i<5;i++){const h=(a+.86+i*.05)%.3;f.dot(x-18+i*9,y+22+h*90,2,P.earth[4])}}
 if(a>=0){hit(b,f,px,hy-44,a,P.earth,72,1110,30);const r=seeded(1111);for(let i=0;i<9;i++){const m=-.3-r()*2.6,v=110+r()*130,X=px+cos(m)*v*a,Y=hy-46+sin(m)*v*a+330*a*a;if(Y<hy+12)stone(i%2?f:b,X,Y,5+r()*7,a*9*(i&1?1:-1),20+i,1-S((a-.5)/.2),i%2?.7:0)}cracks(b,px,hy+5,70,out(a/.12),1-S((a-.5)/.3),1112);wave(b,px,hy+5,92,P.earth,a,.42,.26);dust(b,px,hy+7,64,28,a,72,.7);dust(f,px,hy+9,50,12,a-.04,73,.45);scatter(f,1113,16,px,hy-50,a,210)}
}});
hitting('moss-ape',{paint(b,f,{a,px,hy}){ // 苔拳擂地：石拳垂直擂落，碎石跳起
 const q=clamp((a+.17)/.17),k=1-S((a-.16)/.16),y=lerp(hy-108,hy+4,q*q);if(k>.08){for(const o of [-13,0,13])ribbon(b,b,u=>[px+o,lerp(y-94,y-50,u),true],0,1,5,tint(P.earth,.7*k*(1-S(a/.08))),14);fist(f,px,y,1.15,k)}
 if(a>=0){halo(b,px,hy-6,54,P.earth,1-a/.3);wave(b,px,hy+4,74,P.earth,a,.36,.26);cracks(b,px,hy+5,50,out(a/.1),1-S((a-.24)/.2),1115);const r=seeded(1116);for(let i=0;i<8;i++){const x=px-44+i*12.6,h=(150+r()*110)*a-430*a*a;if(h>-6)stone(i%2?f:b,x,hy+4-h,4+r()*4,a*11+i,30+i,1-S((a-.3)/.14),i%3?0:.7)}dust(f,px,hy+8,46,14,a,74,.44)}
}});
// ======== 尋寶鼠 ========
// 迅影撲咬：影子一路追來，金牙急合兩次
add('azure-shadow-pounce',{tint:'24,14,28',foe:a=>[0,1,2,3].map(i=>({dx:.34+i*.32,dy:0,k:(.5-i*.12)*env(a,-.36,.02,.16),color:['rgba(255,170,70,.9)','rgba(190,90,110,.95)','rgba(110,60,130,.86)','rgba(60,34,90,.9)'][i]})),paint(b,f,{a,px,hy,sx,sy,d}){
 const y=hy-46,q=clamp((a+.32)/.32),k=1-S((a-.02)/.16);if(q>0)for(const [i,o] of [-26,-10,8].entries())ribbon(b,b,u=>[lerp(sx,px+d*24,u),lerp(sy,hy,u)-30+o-sin(u*PI)*22,true],max(0,q-.5),q,7-i,tint(i===1?P.gold:P.dusk,k),40);
 for(const [i,at] of [0,.13].entries()){const h=a-at,g=h<0?24*(1-S((h+.13)/.13)):0,K=(h<-(i?.07:.13)?0:1)*(1-S((h-.1)/.1));if(K>.08)jaws(f,px+(i?-9:7),y+(i?10:-6),27,g,14,6,P.gold,K,i?.24:-.2,P.gold[1]);hit(b,f,px+(i?-9:7),y+(i?10:-6),h,P.gold,40+i*10,1120+i,22)}
 if(a>=0)dust(b,px+d*20,hy+5,34,9,a,75,.36)
}});
const TOOTH=[P.gold[0],P.gold[1],P.gold[2],P.gold[3],P.gold[3],P.gold[4],P.gold[5]];
const coin=(g,x,y,s,k=1)=>shape(g,x,y,[-7,-7,7,7],0,(u,v)=>{const w=max(.2,abs(s)),m=hypot(u/w,v)/6.4;if(m>=1)return 0;return w>.45&&abs(u/w)<2&&abs(v)<2?P.gold[1]:P.gold[m>.76?5:u<0?4:3]},P.gold[0],k);
hitting('treasure-rat',{paint(b,f,{a,px,hy,d}){ // 金牙急咬：兩枚門牙夾擊，銅錢彈出
 const y=hy-46,k=1-S((a-.12)/.14),g=18*(1-S((a+.15)/.15));for(const s of [-1,1])for(const m of [1,0])tube(m?b:f,u=>[px+d*(30-m*7-u*26+u*u*4),y+s*(g+24-u*24)+m*3-s*sin(u*PI)*5],u=>3.9*(1-u*.8),TOOTH,k);
 if(a>=0){hit(b,f,px,y,a,P.gold,38,1124,12);const r=seeded(1125);for(let i=0;i<7;i++){const m=-.5-r()*2.2,v=95+r()*85;coin(i%2?f:b,px+cos(m)*v*a,y+sin(m)*v*a+300*a*a,cos(a*22+i),1-S((a-.32)/.13))}}
}});
// ======== 青藤花妖 ========
const bloom=(g,x,y,s,k,an=0)=>shape(g,x,y,[-9*s,-9*s,9*s,9*s],0,(u,v)=>{const e=hypot(u,v)/s,m=atan2(v,u)+an;if(e<2.4)return P.gold[5];return e<5.4+2.6*cos(m*5)?P.fate[e<4.2?4:cos(m*5)>.5?6:5]:0},P.fate[1],k);
// 青藤纏足：青藤破土攀腳，纏緊後花苞綻開；減益期間留在腳踝
add('azure-vine-snare',{tint:'8,30,20',paint(b,f,{a,t,px,hy,sx,sy,d,held}){
 const k=held?1:1-S((a-.5)/.25),q=clamp((a+.56)/.56),sway=held?sin(t*2.4)*1.2:0;if(k<.08)return;
 if(a<.05)for(let i=0;i<2;i++){const h1=min(1,q*1.5),h0=max(0,h1-.5);tube(f,u=>{const e=lerp(h0,h1,u);return [lerp(sx-d*20,px+d*22,e),lerp(lerp(sy,hy,.55),hy,min(1,e*1.4))+2+i*11+sin(e*11+i*2)*3.4]},u=>1+2.2*sin(PI*min(1,u*.8+.1)),P.wood,q>0?1:0);for(let j=0;j<3;j++){const e=lerp(h0,h1,.3+j*.24);if(q>.1)leaf(f,lerp(sx-d*20,px+d*22,e),lerp(lerp(sy,hy,.55),hy,min(1,e*1.4))-3+i*11,.62,j*2.2+i,1)}}
 const g=S((a+.3)/.3);if(g>.03)for(const [i,s] of [-1,1].entries()){const H=lerp(54,44,held?S((a-.5)/.3):0),N=u=>s*(u*TAU*1.6)+i*2.4,C=u=>[px+sway+cos(N(u))*(30-u*9),hy+5-u*H*(i?1:.8)+sin(N(u))*6];for(const z of [0,1])for(let m=0;m<16;m++){const u0=m/16,u1=min(g,u0+.075);if(u0>=g||(sin(N(u0+.03))>0)!==!!z)continue;tube(z?f:b,v=>C(lerp(u0,u1,v)),()=>2.7*(1-u0*.45),P.wood,k)}for(let j=0;j<4;j++){const u=(j+.6)/4.4;if(u>g)continue;const n=s*(u*TAU*1.6)+i*2.4,z=sin(n)>0;leaf(z?f:b,px+sway+cos(n)*(34-u*9),hy+1-u*H*(i?1:.8)+sin(n)*7,.85,n+(z?.5:2.6),k)}}
 const o=S((a+.02)/.14);if(o>.05){bloom(f,px-15+sway,hy-6,o*.9,k,t*.4);bloom(f,px+17+sway,hy-17,o*.7,k,1-t*.4)}
 if(a>=0){wave(b,px,hy+4,64,P.spring,a,.4,.26);halo(b,px,hy-16,52,P.spring,.9*(1-a/.35));sparks(f,1130,24,px,hy-14,a,130,P.spring,60,.4,-3.1,0);motes(f,1131,9,px,hy-30,34,20,a,.7,P.wood,18,'leaf')}
}});
hitting('vine-sprite',{paint(b,f,{a,px,hy,sx,sy,d}){ // 藤梢輕鞭：藤鞭甩成弧，花瓣散開
 const y=hy-46,q=clamp((a+.18)/.18),k=1-S((a-.08)/.16),L=lerp(sx,px,.1);if(k>.08){const E=[lerp(px+d*70,px-d*20,q),lerp(y-66,y+4,q*q)],M=[lerp(px+d*96,px+d*34,q),lerp(y-60,y-46,q)],O=[px+d*92,y+12],c=u=>[lerp(lerp(O[0],M[0],u),lerp(M[0],E[0],u),u),lerp(lerp(O[1],M[1],u),lerp(M[1],E[1],u),u)];tube(f,c,u=>3.4*(1-u*.7),P.wood,k);for(const u of [.3,.52,.74]){const [x,Y]=c(u);leaf(f,x,Y-4,.75,-d*.8+u*3,k)}}
 if(a>=0){slash(f,px+d*12,y-6,46,d>0?-2.2:-.94,d>0?-4.4:1.26,S(a/.07)*1.15,S((a-.08)/.2),11,12,.8,P.spring);hit(b,f,px-d*8,y,a,P.fate,32,1134,10);const r=seeded(1135);for(let i=0;i<9;i++){const m=r()*TAU,e=out(a/.45)*(26+r()*30);shape(f,px-d*8+cos(m)*e,y+sin(m)*e*.8+60*a*a,[-4,-3,4,3],m+a*7,(u,v)=>hypot(u/3.8,v/2.2)<1?P.fate[v<0?6:4]:0,P.fate[2],1-S((a-.26)/.2))}}
}});
// ======== 山賊斥候 ========
// 伏徑斬：背後草叢一動，刀光自下往上挑
add('azure-ambush-cleave',{tint:'16,20,12',paint(b,f,{a,t,px,hy,d}){
 const X=px-d*44,y=hy-44,k=env(a,-.66,.3,.22),shake=sin(a*46)*(.18*env(a,-.5,-.1,.12))+.3*beat(a,-.1,.25);
 for(let i=0;i<11;i++){const z=i%2;grass(z?f:b,X-26+i*5.2,hy+(z?8:2),(26+(i*7%5)*5)*S((a+.66)/.16),(-1+i*.2+(i*3%4)*.12)+shake*(1+i%3*.4),k)}
 if(a>-.32&&a<-.02){const e=env(a,-.32,-.06,.05);star(f,X+d*6,hy-26,17*e,P.steel,2.6)}
 const at=a+.05;if(at>0){slash(f,px-d*4,y+2,66,d>0?2.5:.64,d>0?5.1:-1.96,S(at/.1)*1.15,S((at-.16)/.24),21,41,1.05,P.steel);slash(b,px-d*4,y+2,76,d>0?2.3:.84,d>0?5.2:-2.06,S(at/.12)*1.15,S((at-.13)/.24),10,42,1.05,P.gold)}
 if(a>=0){hit(b,f,px,y,a,P.steel,56,1140,28);lens(f,px,y,72,7,P.steel,a,.2,d*-1.05);scatter(f,1141,12,X+d*12,hy-20,a+.04,180,.55,90);sparks(f,1142,24,px,y,a,210,P.gold,150,.36,-2.4,-.6)}
}});
hitting('bandit-scout',{paint(b,f,{a,px,hy,d}){ // 反手短斬：短刀橫割，鐵屑飛出
 const y=hy-48,q=S((a+.1)/.12),k=1-S((a-.13)/.15);if(k>.08&&a<.16){const x=lerp(px+d*40,px-d*30,q);shape(f,x,y+3-sin(q*PI)*7,[-5,-24,5,9],-d*(1.9-q*.7),(u,v)=>v>1?abs(u)<1.8?P.earth[v%3<1.4?3:2]:0:v>-1?abs(u)<4.4?P.gold[4]:0:u>-2.4&&u<3-max(0,-v-16)*.7?P.steel[u>1?6:4]:0,INK.steel,k)}
 if(a>-.08){for(const o of [0,7])slash(o?b:f,px,y-2+o,48-o,d>0?.5:2.64,d>0?-3.4:6.5,S((a+.08)/.09)*1.15,S((a-.07)/.18),9,o+3,.3,o?P.xuan:P.steel)}
 if(a>=0){hit(b,f,px-d*4,y,a,P.steel,30,1145,10);sparks(f,1146,26,px-d*10,y,a,210,P.fire,190,.3,d>0?2.5:-.7,d>0?3.8:.6)}
}});
// ======== 流寇箭手 ========
// 穿雲箭：一箭連破三層雲氣，雲洞留在箭路上
add('azure-cloudpiercer-arrow',{tint:'14,24,48',paint(b,f,{a,px,hy,sx,sy,d}){
 const y0=sy-50,y=hy-46,x0=sx-d*18,q=clamp((a+.3)/.3),X=u=>[lerp(x0,px,u),lerp(y0,y,u)],an=atan2(y-y0,px-x0);
 for(let i=0;i<3;i++){const u=.24+i*.24,[x,Y]=X(u),h=a+.3-u*.3,k=S((a+.82-i*.07)/.2)*(1-S((h-.3)/.25)),o=h>0?out(h/.18)*16:0;if(k<.08)continue;for(const s of [-1,1])cloud(s<0?b:f,x+s*4,Y+s*(3+o)+7,.5,k,1150+i*2+(s>0?1:0),P.sky);if(h>0&&h<.3)ellipse(f,x,Y,4+h*36,10+h*95,tint(P.water,1.3-h*4),3,1,0)}
 if(a<-.28){const k=S((a+.8)/.2);gather(f,x0,y0,a+.78,.46,P.steel,1153,26,42);arrow(f,x0-d*8,y0,42,an,P.bamboo,P.water,k);if(a>-.42)halo(b,x0,y0,26,P.steel,S((a+.42)/.1))}
 else if(a<.03){ribbon(b,f,u=>[...X(u),true],max(0,q-.55),q,9,P.water,50);const [x,Y]=X(q);arrow(f,x,Y,46,an,P.bamboo,P.water,1,1.2);for(const s of [-1,1])line(f,[[x,Y],[x-cos(an-s*.5)*24,Y-sin(an-s*.5)*24]],2,P.water[5])}
 if(a>=0){hit(b,f,px,y,a,P.water,60,1154,34);const L=out(a/.1);lens(f,px-d*24*L,y+4,84,6,P.steel,a,.24,an);if(a<.32)for(let i=0;i<2;i++)ellipse(b,px-d*(10+i*16),y,7+a*50,18+a*130-i*6,tint(P.water,1.2-a*3.8),3,1,0);sparks(f,1155,26,px,y,a,260,P.water,40,.34,d>0?2.5:-.6,d>0?3.8:.6)}
}});
hitting('bandit-archer',{paint(b,f,{a,px,hy,sx,sy,d}){ // 竹矢穿風：竹箭平射，箭尾輕顫
 const y=hy-44,x0=sx-d*20,y0=sy-46,q=clamp((a+.17)/.17),an=atan2(y-y0,px-x0),k=1-S((a-.26)/.16);if(a<0){for(const o of [-5,5])ribbon(b,b,u=>[lerp(x0,px,u),lerp(y0,y,u)+o*(1-u*.5),true],max(0,q-.4),q,3,P.wind,30);arrow(f,lerp(x0,px,q),lerp(y0,y,q),36,an,P.bamboo,P.bamboo)}
 else{arrow(f,px-d*3,y,34,an+sin(a*70)*.13*exp(-a*9),P.bamboo,P.bamboo,k);hit(b,f,px-d*3,y,a,P.bamboo,30,1158,12);const r=seeded(1159);for(let i=0;i<5;i++){const h=out(a/.4);shard(f,px+d*(6+r()*44*h),y+(r()-.5)*40*h+80*a*a,9,2,r()*6+a*8,P.bamboo,1-S((a-.24)/.16),i,P.bamboo[0])}}
}});
// ======== 鐵鬃野狼 ========
// 鐵鬃撕裂：鋼鬃如針豎起射來，三道裂傷撕開
add('azure-ironmane-rend',{tint:'34,8,16',paint(b,f,{a,px,hy,sx,sy,d}){
 const y=hy-46,k=1-S((a-.36)/.22);for(let i=0;i<9;i++){const at=-.12+i%3*.05,q=(a-at+.24)/.24,m=-1.2+i*.3,x0=sx-d*4+cos(m-PI/2)*24,y0=sy-58+sin(m-PI/2)*24,g=S((a+.78-i*.02)/.14);if(q<=0){shard(f,x0,y0,20*g,3,m,P.xuan,1,i,INK.steel);continue}if(q>=1)continue;const x=lerp(x0,px+(i%3-1)*12,q),Y=lerp(y0,y+(i/3|0)*16-16,q);ribbon(b,b,u=>[lerp(x0,x,.6+.4*u),lerp(y0,Y,.6+.4*u),true],0,1,3,P.steel,12);shard(f,x,Y,22,3.4,atan2(px-x0,-(y-y0)),P.steel,1,i,INK.steel)}
 if(a>-.04){claw(b,f,px-d*2,y+4,a+.03,-d,3,P.blood,56);claw(b,f,px-d*2+d*3,y+1,a+.02,-d,3,P.steel,40)}
 if(a>=0){hit(b,f,px,y,a,P.blood,66,1165,30);const r=seeded(1166);for(let i=0;i<9;i++){const m=-.2-r()*2.7,v=70+r()*100;drop(i%2?f:b,px+cos(m)*v*a,y+sin(m)*v*a+260*a*a,.4+r()*.35,P.blood,k)}for(let i=0;i<6;i++){const m=r()*TAU,v=130*(.5+r());shard(f,px+cos(m)*v*a,y+sin(m)*v*a+160*a*a,11,2.4,m+PI/2+a*4,P.xuan,1-S((a-.24)/.2),i,INK.steel)}}
}});
hitting('iron-wolf',{paint(b,f,{a,px,hy,d}){ // 鐵鬃合牙：狼牙上下合攏，咬口迸出鋼火
 const y=hy-46,g=30*(1-S((a+.17)/.17)),k=S((a+.18)/.04)*(1-S((a-.14)/.14));if(k>.08){jaws(f,px,y,33,g,21,5,P.steel,k,-d*.16,P.xuan[2]);for(let i=0;i<6;i++)shard(b,px+d*(30-i*7),y-g-22-i*2,24-i*2,4,d*(1.15-i*.12),P.xuan,k,i,INK.steel)}
 if(a>=0){hit(b,f,px,y,a,P.steel,44,1169,14);sparks(f,1170,26,px,y,a,200,P.fire,130,.32)}
}});
// ======== 靈脈甲蟲 ========
// 靈脈蝕液：弧線噴出三團蝕液，濺開後冒泡腐蝕
const goo=(g,x,y,r,an,k=1)=>shape(g,x,y,[-r*2.4,-r-1,r+1,r+1],an,(u,v)=>{const w=u>0?Math.sqrt(max(0,r*r-u*u)):r*max(0,1+u/(r*2.4))**.7;if(abs(v)>=w)return 0;return hypot(u-r*.2,v+r*.35)<r*.26?P.teal[6]:P.teal[v<-w*.3?5:v<w*.35?4:3]},P.teal[0],k);
const pool=(g,x,y,rx,k,seed=3)=>shape(g,x,y,[-rx*1.2,-rx*.32,rx*1.2,rx*.32],0,(u,v)=>{const m=atan2(v*3.8,u),e=hypot(u,v*4)/(rx*(.86+.2*noise(m*18+100,seed*20)));return e<1?P.teal[e>.84?2:v<-rx*.05?4:3]:0},P.teal[0],k);
const bubble=(g,x,y,r,k=1)=>shape(g,x,y,[-r-1,-r-1,r+1,r+1],0,(u,v)=>{const e=hypot(u,v);return e<r?e>r-1.3?P.teal[5]:hypot(u+r*.35,v+r*.35)<r*.3?P.teal[6]:P.teal[3]:0},P.teal[1],k);
add('azure-vein-spit',{tint:'6,28,30',paint(b,f,{a,t,px,hy,sx,sy,d,held}){
 const y=hy-46,mx=sx-d*26,my=sy-36;if(a<-.38){const g=S((a+.8)/.4);goo(f,mx,my,3+g*9,d>0?PI:0);gather(b,mx,my,a+.8,.42,P.teal,1175,22,40)}
 for(let i=0;i<3;i++){const at=(i-1)*.08,q=(a-at+.4)/.4,T=[px+(i-1)*13,y+[4,-12,16][i]],c=u=>[lerp(mx,T[0],u),lerp(my,T[1],u)-sin(u*PI)*(58-i*14)];if(q>0&&q<1){const [x,Y]=c(q),[X,Z]=c(min(1,q+.03));ribbon(b,f,u=>[...c(u),true],max(0,q-.26),q,7,P.teal,30);goo(f,x,Y,9-i%2*2,atan2(Z-Y,X-x))}
  const h=a-at;if(h>=0&&h<.5){hit(b,f,...T,h,P.teal,34,1176+i,14);const r=seeded(1180+i);for(let j=0;j<6;j++){const m=-.2-r()*2.7,v=70+r()*80;drop(f,T[0]+cos(m)*v*h,T[1]+sin(m)*v*h+270*h*h,.4+r()*.3,P.teal,1-S((h-.3)/.2))}}}
 const k=held?1:1-S((a-.5)/.25);if(a>.02&&k>.08){const o=out((a-.02)/.2);pool(b,px,hy+3,36*o,k*.85);for(let i=0;i<7;i++){const u=((t*.8+i*.37)%1+1)%1;if(u<.85)bubble(i%2?f:b,px-28+i*9.4,hy+1-u*(26+i%3*11),1.8+i%3+u*1.6,k*(1-S((u-.62)/.23)))}}
}});
hitting('spirit-borer',{paint(b,f,{a,px,hy,d}){ // 靈脈滾撞：金甲捲成碧旋撞入
 const y=hy-34,q=clamp((a+.18)/.18),k=1-S((a-.1)/.16),x=lerp(px+d*86,px+d*6,q*q)+d*max(0,a)*70,n=-d*a*26;for(let i=0;i<3;i++)ribbon(b,b,u=>[x+d*(1-u)*62,y+(i-1)*13+sin(u*4+i)*3,true],0,1,5,tint(i===1?P.gold:P.teal,k*(a<0?1:.6)),20);
 shape(f,x,y,[-21,-21,21,21],0,(u,v)=>{const e=hypot(u,v)/20;if(e>=1)return 0;const m=((atan2(v,u)-n+e*2.6)/TAU*5%1+1)%1;if(m<.16)return P.teal[0];return m<.58?P.gold[e>.78?3:m<.32?6:4]:P.teal[e>.78?2:m<.72?5:4]},P.gold[0],k);
 if(a>=0){hit(b,f,px,y-4,a,P.teal,46,1185,18);wave(b,px,hy+4,60,P.teal,a,.34,.26);sparks(f,1186,18,px,y,a,190,P.gold,120,.34)}
}});
// ======== 斷崖石衛 ========
// 斷崖墜擊：影子越來越深，石衛砸落後崖石接連墜下
add('azure-clifffall-crush',{tint:'32,22,14',paint(b,f,{a,px,hy}){
 const k=env(a,-.5,.06,.12);shape(b,px,hy+4,[-60,-15,60,15],0,(u,v)=>hypot(u/(22+34*S((a+.5)/.5)),v/(5+8*S((a+.5)/.5)))<1?P.xuan[0]:0,0,.62*k);if(a>-.34&&a<.02)for(let i=0;i<6;i++)stone(i%2?f:b,px-50+i*20,hy-20-((a+.34)*(90+i%3*50))+(a+.34)**2*60,3+i%3,a*6+i,90+i);
 if(a>=0){const g=out(a/.07)*(1-S((a-.55)/.2)),r=seeded(1190);hit(b,f,px,hy-20,a,P.earth,84,1191,40);for(const [x,W,H,l] of [[-54,16,44,-.3],[52,17,50,.3],[-30,12,28,-.1],[28,13,30,.1]])rock(b,px+x*out(a/.12),hy+3,W,H,l,g,1192+x);cracks(b,px,hy+6,96,out(a/.12),1-S((a-.55)/.25),1193);wave(b,px,hy+5,124,P.earth,a,.46,.26);dust(b,px,hy+7,92,38,a,76,.8);dust(f,px,hy+11,74,15,a-.03,77,.5);
  for(let i=0;i<6;i++){const at=.08+i*.05,q=(a-at+.24)/.24,x=px-64+i*25.5+(i%2?6:-4),h=a-at;if(q>0&&q<1)stone(f,x,lerp(hy-168,hy-2,q*q),9+i%3*3,a*7+i,40+i);if(h>=0&&h<.5){chips(f,x,hy,h,5,1194+i,P.earth,P.earth[0],.8);dust(f,x,hy+7,16,8,h,78+i,.36)}}}
}});
// 崖壁護陣：六面刻紋崖壁依序升起，刻紋一起亮；護盾存在時縮低守在腳邊
const WALLS=[[-50,-4,0],[-27,-9,2],[27,-9,3],[50,-4,1],[-34,12,4],[35,12,5]];
add('azure-cliff-bulwark',{tint:'28,24,18',ward:true,paint(b,f,{a,t,px,hy,held}){
 const low=held?S((a-.45)/.35):0,k=held?1:1-S((a-.5)/.25),glow=max(beat(a,0,.5),held?.42+.2*sin(t*2.6):.3*S((a+.1)/.1));if(k<.08)return;
 for(const [i,[x,y,n]] of WALLS.entries()){const g=out((a+.92-n*.15)/.16),front=i>3,H=front?26:lerp([70,84,84,70][i],[38,46,46,38][i],low);slab(front?f:b,px+x,hy+y,front?11:12.5,H,g,n+1,glow,k);const h=a+.8-n*.15;if(h>0&&h<.4){dust(front?f:b,px+x,hy+y+3,17,8,h,90+n,.38);if(h<.14)star(f,px+x,hy+y-H-2,12*(1-h/.14),P.gold,2.2)}}
 if(a>=0&&a<.6){halo(b,px,hy-42,86,P.teal,1-a/.45);arc(b,f,px,hy+4,20+out(a/.3)*62,.24,0,TAU,4,P.teal,1-a/.5);wave(b,px,hy+5,104,P.gold,a,.4,.24);sparks(f,1200,26,px,hy-40,a,170,P.teal,-30,.45)}
}});
hitting('cliff-guard',{paint(b,f,{a,px,hy}){ // 崖岩下壓：石掌自上拍落，崩出岩片
 const q=clamp((a+.18)/.18),k=1-S((a-.14)/.16),y=lerp(hy-120,hy-38,q*q);shape(b,px,hy+4,[-40,-10,40,10],0,(u,v)=>hypot(u/(20+18*q),v/9)<1?P.xuan[0]:0,0,.55*k);for(const o of [-18,0,18])if(a<.04)ribbon(b,b,u=>[px+o,lerp(y-100,y-44,u),true],0,1,5,tint(P.gold,.7),14);palm(f,px,y+a*0,1.05+.12*beat(a,0,.1),k);
 if(a>=0){halo(b,px,hy-34,58,P.gold,.9*(1-a/.3));wave(b,px,hy+4,82,P.gold,a,.34,.26);chips(f,px,hy-18,a,12,1205,P.earth,P.earth[0],1.1);dust(f,px,hy+8,52,13,a,95,.42)}
}});
// ======== 黑風刀客 ========
const smoke=(b,f,x,y,r,a,k,seed)=>{for(let i=0;i<4;i++)ribbon(b,f,u=>{const m=seed+i*PI/2+a*6+u*2.3,R=r*(.25+u*.75);return [x+cos(m)*R,y+sin(m)*R*.7,sin(m)>0]},0,1,8,tint(INKWIND,k),30)};
// 黑風瞬斬：刀客化風穿身，一線紫刃慢半拍才裂開
add('azure-blackwind-flash',{tint:'8,4,18',foe:a=>a>-.34&&a<.12?[{dx:0,k:env(a,-.32,-.02,.12),color:'rgba(20,8,42,.92)'},{dx:.5,k:.6*env(a,-.3,-.04,.12),color:'rgba(70,30,130,.8)'},{dx:1,k:.36*env(a,-.3,-.06,.12),color:'rgba(108,60,172,.7)'}]:[],paint(b,f,{a,px,hy,sx,sy,d}){
 const y=hy-46,q=clamp((a+.24)/.26);if(a<-.02)smoke(b,f,sx,sy-42,34*S((a+.62)/.2),a,1-S((a+.24)/.16),1);if(q>0&&a<.24)for(const [i,o] of [-20,-4,12,26].entries())ribbon(b,b,u=>[lerp(sx,px-d*70,u),lerp(sy,hy,u)-42+o+sin(u*7+i)*5,true],max(0,q-.6),q,9-i,tint(INKWIND,1-S((a-.06)/.16)),60);
 if(a>=-.01){const w=a<.09?1:4+8*(1-S((a-.09)/.12)),L=out(a/.06)*98,k=1-S((a-.36)/.2),an=-d*.2;shape(f,px,y,[-L,-w-1,L,w+1],an,(u,v)=>{const e=abs(v)/(w*(1-(u/L)**2)+.4);return abs(u)<L&&e<1?P.dusk[e<.4?6:e<.75?5:4]:0},P.dusk[1],k);if(a>=.09){const h=a-.09;hit(b,f,px,y,h,P.dusk,64,1210,30);for(const s of [-1,1])sparks(f,1211+s,16,px,y,h,220,P.dusk,30,.36,s>0?-.4:PI-.4,s>0?.2:PI+.2);if(h<.3)smoke(b,b,px-d*74,hy-40,26+h*60,a,1-h/.3,2)}}
}});
// 罡風橫斬：巨大風刃橫推過場，草葉砂石被捲著走
add('azure-gale-cleave',{tint:'8,24,34',paint(b,f,{a,px,hy,sx,sy,d}){
 const y=hy-44,x0=sx-d*20,q=(a+.46)/.46,x=lerp(x0,px,q),Y=lerp(sy-44,y,min(1,q)),k=1-S((a-.14)/.2);gather(b,sx,sy-44,a+.95,.46,P.wind,1215,30,58);
 if(a>-.56&&a<-.3)slash(f,sx-d*6,sy-44,54,d>0?1.2:1.94,d>0?4.6:-1.46,S((a+.56)/.1)*1.15,S((a+.44)/.14),16,4,.5,P.wind);
 if(q>0&&k>.08){for(let i=0;i<5;i++)ribbon(b,b,u=>[x+d*(8+(1-u)*(60+i*9)),Y-38+i*19+sin(u*6+i*2+a*14)*5,true],0,1,6,tint(i%2?P.wind:P.air,k*.9),30);
  for(const [g,r,p,o] of [[b,58,P.air,13],[f,54,P.wind,0]])shape(g,x+d*(o+26),Y,[-r-1,-r-1,r+1,r+1],d>0?PI:0,(u,v)=>{const e=hypot(u,v*.98),z=hypot(u+20,v);if(e>r||z<r*1.02-3)return 0;return p[e>r-3?6:e>r-8?5:e>r-14?4:3]},p[0],k);
  for(let i=0;i<9;i++){const m=a*13+i*2.1,X=x+d*(14+i*8),Z=Y+sin(m)*36;i%3?leaf(f,X,Z,.8,m*2,k):stone(f,X,Z,3.6,m,50+i,k)}}
 if(a>=0){hit(b,f,px,y,a,P.wind,72,1216,34);lens(f,px,y,112,7,P.wind,a,.26,0);wave(b,px,hy+5,100,P.wind,a,.4,.26);scatter(f,1217,10,px,y,a,220);dust(b,px-d*18,hy+6,56,14,a,97,.5)}
}});
hitting('blackwind-swordsman',{paint(b,f,{a,px,hy,d}){ // 黑風掠刀：墨風裹刀由下撩起
 const y=hy-44,at=a+.09;if(a<.2)smoke(b,b,px+d*10,y+6,38,a,env(a,-.18,.06,.14),4);if(at>0){for(let i=1;i>=0;i--)slash(i?b:f,px+d*(2+i*3),y+4,56+i*5,d>0?1.5:1.64,d>0?-1.5:4.64,S(at/.1)*1.15,S((at-.1-i*.02)/.18),27-i*8,60+i,1.1,i?INKWIND:P.dusk)}
 if(a>=0){hit(b,f,px,y,a,P.dusk,42,1220,14);lens(f,px,y,52,5,P.dusk,a,.18,d*1.05)}
}});
// ======== 古松樹靈 ========
// 古根盤鎖：粗根從地下合圍，鐵鏈扣上鎖頭；減益期間根牢留在腰下
add('azure-pineroot-prison',{tint:'20,18,12',paint(b,f,{a,t,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.3):0,H=lerp(74,40,low),g=n=>out((a+.72-n*.09)/.4);if(k<.08)return;
 for(const [i,[x,X,B,w]] of [[-54,6,-20,9],[56,-8,20,9],[-34,-14,-20,7],[36,16,20,7]].entries())root_(b,px+x,hy+3,px+X,hy-H+i%2*7,B*(1-.45*low),w*(1-.42*low),g(i),k);
 for(const [i,[x,X,B,w,h]] of [[-46,22,-10,7,.5],[46,-22,10,7,.4],[-24,-34,-8,5,.36],[26,36,8,5,.4]].entries())root_(f,px+x,hy+9,px+X,hy+4-H*h,B,w*(1-.36*low),g(i+2),k);
 for(let i=0;i<5;i++){const h=a+.66-i*.09;if(h>0&&h<.5)dust(i%2?f:b,px-50+i*25,hy+7,16,9,h,100+i,.44)}
 const c=S((a+.14)/.14);if(c>.05){const y=hy-H*.46,X=36;chain(b,px-X*c,y-6,px+X*c,y-6,-4,P.xuan,k);chain(f,px-X,y,px-X+X*c,y+7,3,P.steel,k);chain(f,px+X,y,px+X-X*c,y+7,3,P.steel,k)}
 if(a>=-.02){const y=hy-H*.46+10,s=1+.4*beat(a,0,.14);shape(f,px,y,[-11*s,-15*s,11*s,11*s],0,(u,v)=>{u/=s;v/=s;if(v<-3){const e=hypot(u,v+3);return e<9&&e>5?P.steel[u<0?5:3]:0}if(abs(u)>9||v>9)return 0;if(hypot(u,v-1)<2.2||abs(u)<1&&v>0&&v<6)return P.wood[0];return P.brass[v<-1?6:u<-4?5:u<4?4:3]},P.brass[0],k)}
 if(a>=0){hit(b,f,px,hy-34,a,P.wood,54,1225,18);wave(b,px,hy+5,86,P.earth,a,.42,.26);motes(f,1226,10,px,hy-50,46,30,a,.8,P.wood,-22,'leaf')}
}});
// 松髓回生：地氣沿樹身上升，琥珀松髓一滴滴融入，枝頭抽出新針
const pine=(g,x,y,s,an,k)=>{for(let i=-3;i<4;i++)shard(g,x,y,(18-abs(i)*2)*s,2,an+i*.24,P.spring,k,i+5,INK.wood)};
add('azure-ancient-sap-renewal',{tint:'22,26,10',paint(b,f,{a,t,px,hy}){
 const k=env(a,-1,.4,.26);halo(b,px,hy-48,78,P.gold,k*(.45+.65*beat(a,0,.5)));for(let i=0;i<3;i++){const q=((a*1.15+i/3)%1+1)%1;arc(b,f,px,hy+2-q*78,46-q*13,.22,0,TAU,3,i%2?P.spring:AMBER,k*sin(q*PI))}
 for(let i=0;i<4;i++)ribbon(b,f,u=>{const n=i*PI/2+u*4.2+a*2;return [px+cos(n)*(42-u*14),hy+4-u*96,sin(n)>0]},max(0,S((a+.95)/.8)-.72),S((a+.95)/.8),6,tint(i%2?P.spring:AMBER,k),60);
 for(let i=0;i<7;i++){const q=(a+.76-i*.1)/.36,x=px-54+i*18;if(q>0&&q<1)drop(f,lerp(x,px,q*q),lerp(hy-8-i%2*10,hy-58,out(q)),.95+.4*sin(q*PI),AMBER);const h=a+.4-i*.1;if(h>0&&h<.16)ellipse(f,px,hy-58,3+h*90,3+h*80,tint(AMBER,1.2-h*7),2,1,0)}
 if(a>=0){flare(f,px,hy-58,54,P.gold,a,3,.24);wave(b,px,hy+4,96,P.spring,a,.46,.26);motes(f,1230,20,px,hy-30,44,30,a,.86,AMBER,62);for(let i=0;i<7;i++){const n=-2.75+i*.4,g=out((a-i%3*.04)/.16);pine(i%2?f:b,px+cos(n)*46,hy-52+sin(n)*42,g*.85,n+PI/2,k)}}
}});
hitting('ancient-pine-spirit',{paint(b,f,{a,px,hy,d}){ // 松針三疊：三束長針分路穿入
 for(let i=0;i<3;i++){const at=(i-1)*.06,q=(a-at+.17)/.17,Y=hy-[66,46,26][i],X=px+[4,-6,6][i],an=[.32,0,-.3][i]*d,h=a-at;if(q>0&&h<.24){const x=q<1?lerp(px+d*92,X,q):X,y=q<1?lerp(Y-[34,0,-30][i],Y,q):Y,k=1-S((h-.1)/.13);for(let j=-2;j<3;j++)shard(f,x+d*(18-abs(j)*3),y+j*4-(d*an*0),34,2.2,(d>0?-PI/2:PI/2)-(q<1?an:an*.6)+j*.03,j%2?P.wood:P.spring,k,j+4,INK.wood);if(q<1)ribbon(b,b,u=>[x+d*(16+(1-u)*42),y+(1-u)*(-[14,0,-14][i]),true],0,1,7,tint(P.spring,.8),16)}hit(b,f,X,Y,h,P.spring,30,1235+i,9)}
 if(a>.02)for(let i=0;i<7;i++){const h=a-.02,m=i*.9;shard(f,px+cos(m)*(14+h*88),hy-46+sin(m)*(12+h*60)+110*h*h,11,1.8,m+h*9,P.spring,1-S((h-.24)/.18),i,INK.wood)}
}});
// ======== 黑風寨主 ========
// 寨主奔襲：連影奔近，環刀斜劈到底
add('azure-chief-blade-raid',{tint:'34,10,10',foe:a=>[1,2,3].map(i=>({dx:i*.42,k:(.66-i*.16)*env(a,-.52,.02,.16),color:['','rgba(230,90,40,.68)','rgba(150,30,34,.8)','rgba(70,12,40,.88)'][i]})),paint(b,f,{a,px,hy,sx,sy,d}){
 const y=hy-46;for(let i=0;i<6;i++){const at=-.5+i*.085,x=lerp(sx,px+d*46,(i+.5)/6);dust(b,x,lerp(sy,hy,(i+.5)/6)+5,18,11,a-at,105+i,.4)}
 const w=clamp((a+.26)/.2),q=S((a+.05)/.11),k=env(a,-.3,.16,.16);if(k>.08)saber(f,lerp(px+d*34,px+d*8,q),lerp(hy-78,hy-34,q),52*w+4,d*(lerp(.5,-2.3,q)),P.xuan,k);
 const at=a+.04;if(at>0)for(const [g,r,wd,p] of [[f,78,26,P.scale],[b,90,13,P.gold]])slash(g,px+d*12,hy-48,r,d>0?-1.15:-1.99,d>0?-4.1:.96,S(at/.09)*1.15,S((at-.15)/.26),wd,r,1.02,p);
 if(a>=0){hit(b,f,px-d*4,y,a,P.scale,74,1240,40);lens(f,px,y,104,9,P.gold,a,.22,d*-.85);cracks(b,px-d*14,hy+6,64,out(a/.1),1-S((a-.45)/.25),1241,P.earth);sparks(f,1242,26,px-d*22,hy,a,240,P.gold,200,.42,-2.9,-.3)}
}});
// 黑風箭雨：墨雲結成風陣，箭分三批斜落
add('azure-bandit-volley',{tint:'14,8,16',paint(b,f,{a,px,hy,sx,sy,d}){
 const X=px+d*46,Y=max(30,hy-134),g=S((a+.88)/.3),k=g*(1-S((a-.3)/.24));if(k>.08){for(let i=0;i<4;i++)ribbon(b,f,u=>{const n=i*PI/2-a*6+u*2;return [X+cos(n)*(46-u*18)*g,Y+sin(n)*(15-u*5)*g,sin(n)>0]},0,1,8,tint(INKWIND,k),40);shape(b,X,Y,[-32,-12,32,12],0,(u,v)=>{const e=hypot(u/(30*g),v/(10*g));return e<1?P.dusk[e<.6?0:1]:0},P.dusk[3],k);cloud(b,X+34,Y-6,.44,k,1250,P.evil);cloud(b,X-34,Y-3,.4,k,1251,P.evil)}
 for(let i=0;i<4;i++){const q=(a+.76-i*.03)/.24;if(q>0&&q<1)arrow(f,lerp(sx-d*10,X,q),lerp(sy-50,Y,q)-sin(q*PI)*18,26,atan2(Y-sy+50,X-sx),P.earth,P.blood)}
 for(let i=0;i<13;i++){const n=i%3,at=-.12+n*.12+(i*5%7)*.012,q=(a-at+.22)/.22,x=px-60+(i*8%13)*9.6,y=hy+6-(i*3%5)*5-(i%4===1?34:0),X0=X+(i*5%13-6)*7,an=atan2(y-Y,x-X0),h=a-at;if(q>0&&q<1){const x1=lerp(X0,x,q),y1=lerp(Y,y,q);ribbon(b,b,u=>[lerp(X0,x1,.5+.5*u),lerp(Y,y1,.5+.5*u),true],0,1,4,P.scale,12);arrow(f,x1,y1,42,an,P.earth,P.blood)}else if(h>=0&&h<.62){arrow(y>hy-6?f:b,x,y,34,an+sin(h*60)*.08*exp(-h*10),P.earth,P.blood,1-S((h-.36)/.22));if(h<.22)flare(f,x,y,20,P.scale,h,i+1,.18);if(y>hy-6)dust(b,x,hy+7,12,6,h,110+i,.3)}}
 if(a>=0)halo(b,px,hy-36,66,P.scale,.9*(1-a/.4))
}});
// 聚眾戰吼：兩面狼紋戰旗展開，號令聲浪三重擴散
add('azure-blackwind-rally',{tint:'36,10,10',paint(b,f,{a,t,px,hy}){
 const k=env(a,-.8,.44,.26),o=out((a+.56)/.4);for(const s of [-1,1])banner(b,px+s*47,hy+3,104*out((a+.8)/.22),o,t,s,k);for(const s of [-1,1]){const h=a+.62;if(h>0)dust(b,px+s*47,hy+5,16,8,h,120+s,.36)}
 for(let i=0;i<3;i++){const h=a-i*.12;if(h<0||h>.42)continue;const R=20+h*230,K=1-S((h-.22)/.2);for(const m of [-1,1])shape(i%2?b:f,px,hy-54,[-R-1,-R*.62,R+1,R*.62],0,(u,v)=>{const e=hypot(u,v*1.7);return u*m>0&&abs(v)<R*.36&&e<R&&e>R-7*(1-abs(v)/(R*.36))?P.scale[e>R-2.4?6:e>R-4.6?5:4]:0},P.scale[1],K);wave(b,px,hy+4,70+i*22,i%2?P.gold:P.scale,h,.4,.24)}
 if(a>=-.1){const q=S((a+.1)/.14);halo(b,px,hy-46,82,P.scale,k*(.4+.8*beat(a,0,.4)));flames(b,px-34,px+34,hy+4,50*q,t*1.3,k*q,P.scale);sparks(f,1255,34,px,hy-20,a,200,P.fire,-120,.6,-2.8,-.3)}
}});
hitting('blackwind-chief',{paint(b,f,{a,px,hy,d}){ // 寨主劈山：金環厚刃當頭劈落
 const q=S((a+.12)/.13),k=S((a+.18)/.04)*(1-S((a-.16)/.15));saber(f,px+d*lerp(30,24,q),lerp(hy-88,hy-32,q),58,-d*lerp(-.5,1.25,q),P.xuan,k);if(a>-.07)slash(b,px+d*24,hy-40,74,d>0?-1.4:-1.74,d>0?-3.5:.36,S((a+.07)/.09)*1.15,S((a-.1)/.2),22,7,1,P.gold);
 if(a>=0){hit(b,f,px,hy-38,a,P.gold,50,1260,16);const L=out(a/.08);shape(f,px,hy-38,[-5,-62,5,46],0,(u,v)=>{const e=abs(u)/(3.6*(1-(abs(v+8)/54)**2)*(1-S((a-.08)/.16))+.1);return e<1&&abs(v+8)<54*L?P.gold[e<.5?6:5]:0},P.gold[1],1-S((a-.14)/.12));cracks(b,px,hy+5,48,L,1-S((a-.26)/.18),1261);dust(b,px,hy+6,40,11,a,125,.4)}
}});
// ======== 青角山君 ========
// 山君震嘯：虎口虛影隨聲浪撲面，草木盡掀
add('azure-mountain-roar',{tint:'8,26,30',foe:a=>{const q=S((a+.42)/.44);return [2,1,0].map(i=>{const e=max(0,q-i*.13);return {dx:-1.45*e,dy:.12*e,grow:1+.62*e,k:(.8-i*.24)*env(a,-.44,.06,.2),color:['rgba(70,226,196,.62)','rgba(30,150,150,.8)','rgba(14,84,104,.9)'][i]}})},paint(b,f,{a,px,hy,sx,sy,d}){
 const x0=sx-d*26,y0=sy-58,y=hy-48;gather(b,x0,y0,a+1,.42,P.teal,1265,28,52);
 for(let i=0;i<6;i++){const q=(a+.52-i*.085)/.5;if(q<=0||q>1.15)continue;const x=lerp(x0,px-d*8,q),Y=lerp(y0,y,q),R=12+q*40,K=min(1,q*5)*(1-S((q-.86)/.28));shape(i%2?b:f,x+d*R*.7,Y,[-R-1,-R-1,R+1,R+1],d>0?PI:0,(u,v)=>{const e=hypot(u,v),m=abs(atan2(v,u));return m<1&&e<R&&e>R-6*(1-m*.8)?P.teal[e>R-2?6:e>R-4?5:4]:0},P.teal[1],K)}
 halo(b,lerp(x0,px+d*30,clamp((a+.36)/.36)),lerp(y0,y,clamp((a+.36)/.36)),58,P.teal,env(a,-.4,.04,.16));
 for(let i=0;i<8;i++){const x=lerp(x0-d*20,px-d*46,i/7),h=a+.44-i*.07,Y=lerp(sy,hy,i/7)+7;if(h>-.12)grass(f,x,Y,13+i%3*5,-d*(.2+1.5*beat(h,0,.4)),env(h,-.12,.4,.2))}
 if(a>=0){hit(b,f,px,y,a,P.teal,70,1266,26);scatter(f,1267,14,px,y+10,a,250,.6);dust(b,px-d*24,hy+7,62,17,a,130,.55);for(let i=0;i<2;i++){const h=a-i*.08;if(h>0&&h<.34)ellipse(b,px,y,14+h*150,20+h*190,tint(P.teal,1.2-h*3.5),4,1,0)}}
}});
// 青角崩山：雙角貫入山石，整座岩峰從中崩開
add('azure-greenhorn-charge',{tint:'10,28,28',foe:a=>[1,2].map(i=>({dx:i*.4,k:(.56-i*.17)*env(a,-.42,.02,.18),color:i===1?'rgba(60,220,180,.6)':'rgba(20,90,100,.8)'})),paint(b,f,{a,px,hy,sx,sy,d}){
 const y=hy-42,q=clamp((a+.42)/.42),e=q*q,x=lerp(sx-d*24,px+d*2,e),Y=lerp(sy-46,y,e),k=env(a,-.86,.14,.18);
 const g=S((a+.5)/.22),K=1-S((a-.3)/.22);if(a<0&&g>.03)for(const [X,W,H,l] of [[-34,15,46,-.08],[36,15,42,.08]])rock(b,px+X,hy+2,W,H,l,g,1270+X);
 if(k>.08){for(let i=0;i<5;i++)if(q>.1&&a<.1)ribbon(b,b,u=>[lerp(x+d*(70+i*7),x+d*20,u),Y-24+i*12,true],0,1,5,tint(P.teal,k),20);for(const s of [-1,1])tube(f,u=>[x+d*(26-u*34),Y+s*(15-6*sin(u*PI*.8))-u*4],u=>6.6*(1-u*.86),P.teal,k);halo(b,x-d*8,Y,30,P.teal,k)}
 if(a>=0){hit(b,f,px,y,a,P.teal,82,1271,44);const r=seeded(1272);for(let i=0;i<11;i++){const m=-.15-r()*2.85,v=120+r()*150,X=px+cos(m)*v*a,Z=hy-30+sin(m)*v*a+340*a*a;if(Z<hy+14)stone(i%2?f:b,X,Z,6+r()*8,a*8*(i&1?1:-1),60+i,K)}lens(f,px-d*10,y,118,9,P.teal,a,.24);cracks(b,px,hy+6,92,out(a/.1),K,1273);wave(b,px,hy+5,116,P.teal,a,.44,.26);dust(b,px,hy+7,82,34,a,133,.7)}
}});
// 山脊靈障：青峰一座座隆起，靈障由峰頂合攏；護盾存在時留矮峰與薄障
add('azure-ridge-barrier',{tint:'10,28,26',ward:true,paint(b,f,{a,t,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0,q=S((a+.24)/.26);if(k<.08)return;
 for(const [i,[x,W,H,n]] of [[-52,22,58,0],[53,23,64,1],[-26,25,92,2],[28,26,100,3]].entries()){const g=out((a+.94-n*.16)/.22)*lerp(1,.56,low);if(g>.05)peak(b,px+x,hy+3,W*(.6+.4*g),H*g,n+1,P.jade,k);const h=a+.9-n*.16;if(h>0&&h<.4)dust(b,px+x,hy+5,20,9,h,140+n,.38)}
 for(const [x,W,H,n] of [[-40,15,20,4],[41,15,22,5]]){const g=out((a+.94-n*.13)/.2);if(g>.05)peak(f,px+x,hy+11,W,H*g,n,P.jade,k)}
 if(q>.03){const R=60,H=92*q,p=P.teal,gl=held?.16:.3;shape(b,px,hy+4,[-R-1,-H-1,R+1,3],0,(u,v)=>{const e=hypot(u/R,v/H);return e<1&&v<1?p[e>.86?4:3]:0},0,gl*k);
  const w=held&&a>.6?2:3;for(const g of [b])arc(g,g,px,hy+4,R,H/R,-PI,0,w,P.teal,k*.55);arc(b,f,px,hy+4,R,.2,0,TAU,w,P.teal,k*.55);const u=((t*.35)%1+1)%1,m=-PI*u;if(q>.9){halo(b,px+cos(m)*R,hy+4+sin(m)*H,15,P.teal,k);star(b,px+cos(m)*R,hy+4+sin(m)*H,7,P.teal,2)}}
 if(a>=0&&a<.6){flare(b,px,hy-88,40,P.teal,a,4,.24);halo(b,px,hy-46,92,P.teal,1-a/.45);wave(b,px,hy+5,112,P.jade,a,.44,.24);sparks(f,1280,28,px,hy-80,a,170,P.teal,120,.5)}
}});
// 亂岩傾落：落點先現影，七塊岩石錯落砸地
add('azure-rockfall-barrage',{tint:'34,22,14',paint(b,f,{a,px,hy}){
 for(let i=0;i<7;i++){const at=[-.34,-.2,-.26,-.08,.02,.12,0][i],x=px+[-58,46,-22,64,-42,24,2][i],y=hy+[2,6,10,1,11,9,4][i],R=[12,13,10,12,14,13,25][i],q=(a-at+.36)/.36,h=a-at;
  if(q>-.6&&q<1){const z=S((q+.6)/1.2);shape(b,x,y+2,[-R*1.6,-R*.45,R*1.6,R*.45],0,(u,v)=>{const e=hypot(u/(R*1.5*z),v/(R*.4*z));return e<1?e>.78?P.scale[3]:P.xuan[0]:0},0,.65)}
  if(q>0&&q<1){const Y=lerp(-R,y-R*.6,q*q);stone(f,x,Y,R*1.12,q*4+i,70+i,1,i%3===0?.5:0);for(let j=0;j<3;j++)stone(b,x+(j-1)*R*.8,Y-R*(1.5+j%2*.7),2.4+j%2,q*9+j,95+j,.85)}
  if(h>=0){if(h<.4)halo(b,x,y-6,R*3,P.earth,.9*(1-h/.4));wave(b,x,y+2,R*3.2,P.earth,h,.34,.26);dust(b,x,y+4,R*1.9,R*.9,h,150+i,.5);chips(f,x,y-3,h,i===6?12:6,1290+i,P.earth,P.earth[0],i===6?1.2:.85);if(h<.45){const z=1-S((h-.22)/.2);for(let j=0;j<3;j++)stone(j%2?f:b,x+(j-1)*R*(.7+out(h/.2)*.5),y-2,R*.42,j*2+i,80+i+j,z)}}}
 if(a>=0){hit(b,f,px,hy-34,a,P.earth,74,1299,30);cracks(b,px,hy+6,84,out(a/.1),1-S((a-.46)/.25),1298)}
}});
// 地脈復甦：四方地脈亮起匯到腳下，嫩草隨脈動一圈圈長高
add('azure-earthpulse-renewal',{tint:'10,30,18',paint(b,f,{a,t,px,hy}){
 const k=env(a,-1,.42,.26);if(k<.08)return;for(let i=0;i<8;i++){const m=i/8*TAU+.3,q=clamp((a+.98-i%2*.08)/.62),c=u=>{const L=112*(1-u)+6,w=sin(u*8+i)*5*(1-u);return [px+cos(m)*L+w,hy+5+sin(m)*L*.24,sin(m)>0]};ribbon(b,b,c,0,q,5,tint(P.jade,k),50);const z=((a*1.5+i*.13)%1+1)%1;if(z<q)halo(b,...c(z).slice(0,2),10,P.spring,k)}
 for(let i=0;i<3;i++){const h=a+.62-i*.31;if(h>0&&h<.4)arc(b,f,px,hy+5,72*(1-h/.4)+10,.24,0,TAU,4,P.spring,1-h/.5)}
 const g=S((a+.5)/.5);for(let i=0;i<14;i++){const z=i%2,x=px-56+i*8.6,L=(15+(i*5%4)*7)*g*(1+.2*beat(a,0,.3));grass(z?f:b,x,hy+(z?11:1),L*(z?.62:1.25),sin(t*2+i)*.22,k)}
 halo(b,px,hy-20,62,P.spring,k*(.4+.8*beat(a,0,.4)));if(a>=-.06){const h=a+.06,o=out(h/.2);for(let i=0;i<9;i++)grass(b,px-60+i*15,hy+1,(46+i%3*16)*o,sin(t*2+i)*.2+(i-4)*.07,k);wave(b,px,hy+5,110,P.spring,a,.46,.26);motes(f,1300,20,px,hy-26,48,28,h,.84,P.spring,74);for(const x of [-38,39])bloom(f,px+x,hy-4,out((a-.05)/.2)*.8,k,t)}
}});
hitting('greenhorn-king',{paint(b,f,{a,px,hy,d}){ // 青角挑月：雙角由低處挑起，角尖帶出一彎月光
 const q=S((a+.13)/.2),k=S((a+.18)/.04)*(1-S((a-.14)/.15)),x=px+d*lerp(26,10,q),y=lerp(hy+2,hy-52,q);if(k>.08)for(const s of [-1,1])tube(f,u=>[x+d*8+s*8-d*sin(u*1.9)*17+s*u*7,y+15-u*42],u=>6*(1-u*.86),P.teal,k);
 if(a>-.06)slash(f,px+d*8,hy-44,62,d>0?1.9:1.24,d>0?4.9:-1.76,S((a+.06)/.11)*1.15,S((a-.13)/.2),19,9,1.05,P.teal);if(a>=0){hit(b,f,px,hy-46,a,P.teal,48,1305,16);const Y=hy-86-out(a/.3)*10,K=1-S((a-.22)/.2);crescent(b,px-d*4,Y,17*out(a/.1),-.5,P.holy,K);halo(b,px-d*4,Y,32,P.holy,K);dust(b,px,hy+6,36,10,a,160,.36)}
}});

// ---- 接回怪物路由 ----
const host=id=>root.PixelAzureArt?.route(id)||root.PixelMountainArt?.route(id)||root.PixelCavernArt?.route(id);
let warded=-1e9,away=-1e9; // away：本體離開原位出招時，護陣先收起，不留空殼
function mount(id,route,art){
 if(!route)return;if(art.ward){const paint=art.paint;art.paint=(b,f,A)=>{warded=performance.now();if(!A.held||warded-away>90)paint(b,f,A)}}
 if(id==='azure-greenhorn-charge'||id==='azure-clifffall-crush'){const paint=art.paint;art.paint=(b,f,A)=>{if(A.a>-.5&&A.a<.62)away=performance.now();paint(b,f,A)}}
 F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id;
}
for(const id in SKILL)mount(id,host(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters=[...Object.keys(SKILL),...Object.keys(NORMAL)];
// 崖壁與靈峰本身就是護盾，不再疊一層通用護盾
const owns=F.owns;F.owns=(id,key)=>id===1&&key==='shield'&&performance.now()-warded<120||owns.call(F,id,key);
Object.assign(F.kit,{stone,jaws,arrow,slab,peak,saber,foot,fist,palm,banner,vine,scatter,cracks,bubble,bloom,coin});
})(window);
