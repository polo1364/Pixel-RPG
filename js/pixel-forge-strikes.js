// 像素版特效 P01：九職業主動技（攻擊與咒印）。畫面設計見 docs/pixel-vfx-batches.csv。
(function(root){
'use strict';
const F=root.PixelForge;if(!F)return;
const {P,INK,S,clamp,hex,seeded,noise,Blaze,BAYER,veil,halo,ring,slash,shard,line,bolt,sparks,gather,star,dust,rock}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const pal=s=>s.split(' ').map(hex);
P.blood=pal('2a0612 5a0a1e 981228 d02a34 f05a4c ff9c80 ffe6d4');
P.wood=pal('12281c 1e4a28 347430 5aa03c 8cc850 c8ec80 f4ffd0');
P.evil=pal('0c0812 1a1024 2c1a3a 442a54 604070 8a6496 c0a0c4');
P.holy=pal('4a3418 8a6830 d0a850 f4d888 fff0c0 fffbe8 ffffff');
P.soul=pal('0e2a44 1c5070 348ca8 60c4d8 9ce8f0 d4faff ffffff');
INK.blood=hex('1c040c');INK.wood=hex('0c1c14');INK.evil=hex('08040c');
const lerp=(a,b,t)=>a+(b-a)*t;

// ---- 華麗層：光芒、爆閃、震波、飄散物 ----
function rays(b,x,y,r,pl,k,n,rot=0,sq=1){ // 由中心放出的光束
 if(k<=0)return;veil(b,x-r,y-r*sq,x+r,y+r*sq,pl,(i,j)=>{
  const dx=i-x,dy=(j-y)/sq,d=hypot(dx,dy)/r;if(d>=1)return 0;const A=((atan2(dy,dx)+rot)/TAU*n%n+n)%n,m=floor(A),u=A-m;
  return abs(u-.5)<.13+.1*(m*7%5)/5?(1-d/(.62+.38*(m*3%4)/3))*k:0;
 });
}
function flare(b,x,y,r,pl,t,seed=1,span=.2){ // 命中瞬間的尖芒爆閃
 if(t<0||t>span)return;const k=t/span,R=r*(.55+.45*S(k*3)),in0=max(0,k-.35)/.65;
 b.shade(x-R,y-R,x+R,y+R,pl,(i,j)=>{
  const dx=i-x,dy=j-y,d=Math.sqrt(dx*dx+dy*dy)/R;if(d>=1)return 0;const a=atan2(dy,dx)/TAU*22+seed*3.7,q=((a%1)+1)%1,m=floor(((a%22)+22)%22),L=.3+.7*(((m*13+seed*5)%7)/6),w=1-abs(q-.5)*2;
  const e=d/(L*w**.8+.12);return e<1&&d>in0*L?1.25-e*.95-k*.45:0;
 },.1);
}
function splat(b,x,y,r,pl,t,seed,span=.24){ // 不規則炸開的團塊：血花、火球
 if(t<0||t>span)return;const k=t/span,R=r*(.5+.5*S(k*2.2));
 b.shade(x-R*1.3,y-R*1.3,x+R*1.3,y+R*1.3,pl,(i,j)=>{
  const dx=i-x,dy=j-y;if(dx*dx+dy*dy>R*R*1.7)return 0;const a=atan2(dy,dx)/TAU*256+256,d=hypot(dx,dy)/(R*(.35+.95*noise(a*1.5,seed*29)*(.6+.8*noise(a*5,seed*51))));
  return d<1&&d>k*1.15-.35?1.2-d*.7-k*.55-(noise(i*3+seed*9,j*3)-.4)*.5:0;
 },.1);
}
function lens(b,x,y,rx,ry,pl,t,span=.18,ang=0){ // 細長光芒：刺擊、重劈
 if(t<0||t>span)return;const k=t/span,c0=cos(ang),s0=sin(ang),X=rx*(.6+.4*S(k*3)),Y=ry*(1-k*.8),W=abs(c0)*X+abs(s0)*Y,H=abs(s0)*X+abs(c0)*Y;
 b.shade(x-W,y-H,x+W,y+H,pl,(i,j)=>{const u=abs((i-x)*c0+(j-y)*s0)/X,v=abs((j-y)*c0-(i-x)*s0)/Y;if(u+v>=1)return 0;const e=v+u**.55;return e<1?1.35-e:0},.1);
}
function leafburst(b,x,y,r,pl,t,n,span=.42){ // 葉片由中心綻開
 if(t<0||t>span)return;const k=t/span,e=1-(1-k)**3;for(let q=0;q<2;q++)for(let i=0;i<n;i++){const a=(i+q*.5)/n*TAU+k*.7,L=r*(q?.62:1);shard(b,x+cos(a)*L*e,y+sin(a)*L*e*.85,26*(1-k*.6)*(q?.8:1),6.5*(1-k*.5),a+PI/2,pl,1-S((k-.7)/.3),i,INK.wood)}
}
function square(b,x,y,r,pl,t,span=.2){ // 方印落下的方形強光
 if(t<0||t>span)return;const k=t/span,R=r*(.6+.4*S(k*3));for(const q of [0,PI/4]){const c0=cos(q),s0=sin(q),L=R*(q?.8:1);b.shade(x-R*1.2,y-R*1.2,x+R*1.2,y+R*1.2,pl,(i,j)=>{const u=max(abs((i-x)*c0+(j-y)*s0),abs((j-y)*c0-(i-x)*s0))/L;return u<1&&u>k*1.1-.15?(u>.9||(u<.62&&u>.54)?1.1:0)*(1.1-k*.6):0},.1)}
}
function wave(b,x,y,r,pl,t,span=.42,sq=.3){ // 貼地擴散的震波
 if(t<0||t>span)return;const k=t/span;ring(b,x,y,r*(1-(1-k)**2.4),pl,2+9*(1-k),sq,.25+k*.95);
}
function motes(b,seed,n,cx,cy,rx,ry,t,span,pl,rise,kind){ // 餘韻：緩緩飄散的光點、葉片、血滴或咒文
 if(t<0||t>span*1.3)return;const r=seeded(seed);
 for(let i=0;i<n;i++){
  const t0=r()*span*.35,life=span*(.5+r()*.4),x0=cx+(r()-.5)*2*rx,y0=cy+(r()-.5)*2*ry,sw=r()*TAU,z=t-t0,q=z/life;if(q<=0||q>=1)continue;
  const x=x0+sin(sw+z*7)*7,y=y0-rise*z;
  if(kind==='leaf')shard(b,x,y,7+i%4,3,sw+z*6,pl,1-S((q-.75)/.25),i,INK.wood);
  else if(kind==='glyph')glyph(b,x,y,i,pl[q<.3?6:q<.7?4:3]);
  else{const g=q<.25?6:q<.55?5:q<.8?4:3;if(i%3===0&&q<.7){b.dot(x-1,y,3,pl[g-1]);b.dot(x,y-1,1,pl[g-1]);b.dot(x,y+3,1,pl[g-1])}b.dot(x,y+1,1,pl[g])}
 }
}
function helix(b,f,x0,x1,y,amp,ph,k,pl){ // 繞著直線旋進的雙股氣勁
 const n=abs(x1-x0);for(let q=0;q<2;q++)for(let i=0;i<n;i++){const u=i/n,a=u*TAU*3.2+ph+q*PI,A=amp*sin(PI*min(1,u*1.1+.05))*k,g=sin(a)>0?f:b;g.dot(x0+(x1-x0)*u,y+cos(a)*A,sin(a)>0?3:2,pl[sin(a)>.5?5:sin(a)>0?4:3])}
}

// 一座會從中間裂開的山
function mountain(b,x,y,W,H,grow,split){
 if(grow<=0)return;const h=H*grow,fall=split*split*H*.45,q=b.box(x-W-split*70,y-h-3,x+W+split*70,y+3);if(!q)return;const {d,w}=b;
 const at=(i,j)=>{
  const v=(y-j)/H,side=i<x?-1:1,shift=side*split*(16+46*max(0,v)),u=(i-x-shift)/W,V=v+fall/H+1-grow;
  if(v<0||v>grow||u*side<0)return 0;
  const ridge=(1-V)*(.92+.16*noise(j*3+90,side*40+60))+.05*sin(V*19+side);if(abs(u)>ridge||V>1)return 0;
  if(split>0&&abs(u)<.05)return 7;
  const n=noise(i*2,j*2.4),rib=((u*3.2+(noise(i*1.2,j*.8)-.5)*2.4+V*side*1.6)%1+1)%1,l=(rib<.45?.58:rib<.8?.34:.14)+(n-.5)*.24-(u>.1?.1:0)+(V>.76+(n-.5)*.25?.34:0);
  return max(1,min(6,1+floor(l*6)));
 };
 for(let j=q[1];j<q[3];j++)for(let i=q[0];i<q[2];i++){const v=at(i,j);if(v)d[j*w+i]=v===7?P.earth[5]:P.earth[v===6?5:v];else if(at(i-1,j)||at(i+1,j)||at(i,j+1))d[j*w+i]=INK.earth}
}
function chips(b,x,y,a,n,seed,pl,ink,speed=1){ // 剝落的碎塊
 if(a<0||a>.8)return;const r=seeded(seed);
 for(let i=0;i<n;i++){
  const u=-.2-r()*2.75,v=(60+r()*120)*speed,X=x+cos(u)*v*a,Y=y+sin(u)*v*a+270*a*a,s=2+r()*4;
  if(a<.66||r()<.5)shard(b,X,Y+s,s*2.2,s,a*9+i,pl,1,seed+i,ink);
 }
}
// ---- 開山斬 ----
F.register('kai-shan-zhan','PixelKaishanArt',{tint:'32,22,16',paint(b,f,A){
 const {a,ex,ey}=A,up=S((a+.62)/.3),gone=1-S((a-.62)/.2);
 mountain(b,ex,ey+3,92,min(178,ey-6),up*(gone>.02?1:0),S(a/.5)*(a>0?1:0));
 if(a>-.6&&a<-.2)dust(b,ex,ey+4,92,18,a+.6,5,.5);
 // 重刃從高處直落
 const k=clamp((a+.17)/.17);
 if(k>0&&a<.34){
  const top=max(2,ey-190),y1=lerp(top+30,ey+8,k*k),fade=clamp((a-.06)/.26);
  f.shade(ex-22,top,ex+22,y1,P.steel,(i,j)=>{
   const v=(j-top)/(y1-top),wd=(6+22*v)*(1-fade)*(1-clamp((v-.93)/.07)*.7),u=abs(i-ex+(1-v)*8*(1-k));
   return u<wd?(1-u/wd)**.7*1.15-noise(i*3,j*1.5-a*500)*(.25+.7*(1-v)+fade):0;
  },.1);
  f.outline(INK.steel);
 }
 if(a>0){
  halo(b,ex,ey-34,120,P.holy,1-a/.22);
  const g=.6+.4*S(a/.12);if(a<.75)for(const m of [-1,1])line(f,[[ex,ey+4],[ex+m*24*g,ey+8],[ex+m*42*g,ey+4],[ex+m*74*g,ey+10]],a<.5?3:1,P.earth[0]);
 }
 if(a>0){ // 山腹裂口透出的金光與地裂
  const m=1-S((a-.3)/.4),op=S(a/.12);
  veil(b,ex-60,2,ex+60,ey+4,P.gold,(i,j)=>{const v=(ey-j)/190;return (1-abs(i-ex)/(8+op*(10+44*v)))*(1.1-v*.75)*m});
  for(const s of [-1,1]){let p=[[ex,ey+5]];for(let n=1;n<7;n++)p.push([ex+s*n*22*op,ey+5+(n&1?7:-3)+n]);if(m>.1){line(f,p,5,P.earth[0]);line(f,p,3,P.gold[2]);line(f,p,1,P.gold[6])}}
 }
 rays(b,ex,ey-70,170,P.gold,.9*(1-a/.34)*(a>0),18,.2);wave(b,ex,ey+6,150,P.earth,a);wave(b,ex,ey+6,112,P.gold,a-.05,.36);lens(f,ex,ey-4,128,15,P.gold,a,.24);lens(f,ex,ey-34,100,13,P.holy,a,.16,PI/2);
 dust(f,ex,ey+10,96,34,a-.02,3,.7);chips(f,ex,ey-46,a,38,11,P.earth,INK.earth,1.5);chips(b,ex,ey-90,a-.03,18,12,P.earth,INK.earth,1.8);motes(f,13,34,ex,ey-30,90,40,a-.1,.7,P.gold,70);sparks(f,31,50,ex,ey-10,a,230,P.steel,120,.4,-3,-.1);
}});
// ---- 追魂刺 ----
F.register('zhui-hun-ci','PixelZhuihunArt',{tint:'10,18,40',foe(a){
 if(a<0||a>.62)return [];const out=S(a/.12);
 return [{k:.85*(1-S((a-.42)/.2)),dx:.42*out,dy:-.06*out-.1*S((a-.2)/.3),gone:clamp((a-.2)/.36)}];
},paint(b,f,A){
 const {a,hx,ex,ey,hy}=A,cy=ey-40,dir=ex>=hx?1:-1;
 gather(f,hx+24*dir,hy-36,a+.75,.5,P.soul,5,24,40);
 const pt=(a+.62)/.5;if(pt>0&&pt<1.1)star(f,hx+26*dir,hy-36,5+9*S(pt)*(1-S((pt-.95)/.15)),P.soul,2);
 for(const [at,x0,x1,y,wd] of [[-.05,min(hx*dir+18,ex*dir-80)*dir,ex+44*dir,cy,6],[.17,ex-34*dir,ex+104*dir,cy-6,5]]){ // 先刺穿身體，再追上魂影
  const z=a-at;if(z<0||z>.24)continue;const head=lerp(x0,x1,clamp(z/.05)),fade=clamp((z-.06)/.18),L=abs(head-x0);
  f.shade(min(x0,head),y-wd-1,max(x0,head)+1,y+wd+1,P.soul,(i,j)=>{
   const u=abs(head-i)/max(1,L),half=wd*(u<.1?u/.1:(1-u)**.8)*(1-fade*.8);return abs(j-y)<half?(1-abs(j-y)/half)**.6*1.2-noise(i*2+z*900,j*4)*(fade*1.2+u*.4):0;
  },.12);
 }
 f.outline(INK.steel);
 for(const [at,X,Y,q] of [[-.04,ex,cy,1],[.17,ex+44*dir,cy-6,.85]]){ // 旋進氣勁與穿透圈
  const z=a-at;if(z<0||z>.36)continue;const k=1-S((z-.12)/.24);if(k>.08)helix(b,f,X-150*dir*q,X+66*dir,Y,17*(1+z*2),-z*26,k,P.soul);
  for(let n=0;n<4;n++){const e=z-n*.025,r=(9+e*150)*q;if(e>0&&e<.22)b.shade(X+(n-2)*24*dir-r*.35-4,Y-r-4,X+(n-2)*24*dir+r*.35+4,Y+r+4,P.soul,(i,j)=>1-abs(hypot((i-X-(n-2)*24*dir)/.35,j-Y)-r)/(5*(1-e/.24)+1)-noise(i*3,j*3)*e*3.4)}
 }
 lens(f,ex,cy,104,12,P.soul,a,.16);lens(f,ex+44*dir,cy-6,132,17,P.soul,a-.2,.2);lens(f,ex+44*dir,cy-6,60,9,P.soul,a-.2,.2,PI/2);rays(b,ex+44*dir,cy-6,130,P.soul,.9*(1-(a-.2)/.28)*(a>.2),14,.1);
 motes(f,44,44,ex+44*dir,cy-6,44,38,a-.22,.66,P.soul,64);
 if(a>=0&&a<.2)halo(b,ex,cy,96,P.soul,1-a/.2);
 sparks(f,41,34,ex,cy,a,170,P.soul,60,.35,-.7*1,.7);
 if(a>.2){halo(b,ex+44*dir,cy-6,58,P.soul,.8*(1-(a-.2)/.2));sparks(f,43,54,ex+44*dir,cy-8,a-.2,120,P.soul,-70,.6)}
}});
// ---- 三才連斬：天自上落、地自下撩、人橫斬 ----
const REACH=[123,92,92,205,109,130,190,210,132];
F.register('san-cai-lian-zhan','PixelSancaiArt',{tint:'18,20,34',pose(id,a,gap,unit){
 const go=S((a+.72)/.28)*(1-S((a-.2)/.4)),beat=a<-.31?a+.42:a<-.1?a+.21:a,cast=[3,7,8].includes(id),jab=S((beat+.1)/.09)*(1-S((beat-.02)/.09));
 const live=a>-.62&&a<.4;
 return {dx:max(0,gap-REACH[id]*unit)*go+jab*14*unit*go,lift:jab*7*unit,flip:1,frame:!live?0:cast?(beat<-.04?4:5):beat<-.05?2:3,sword:!live?0:beat<-.05?4:beat<.03?5:6};
},paint(b,f,A){
 const {a,ex,ey}=A,cy=ey-42;
 const cuts=[[-.42,'steel',(g,z,q)=>{slash(g,ex-50,cy+4,108,-2.1,1,S(z/.1)*1.15,q,36,1,1.05,P.steel);slash(b,ex-50,cy+4,86,-1.9,.9,S((z-.03)/.1)*1.15,q,14,11,1.05,P.steel);motes(b,501,18,ex+10,cy-70,60,30,z,.4,P.steel,-120)}],
  [-.21,'earth',(g,z,q)=>{slash(g,ex-50,cy-8,108,2.1,-1,S(z/.1)*1.15,q,36,2,1,P.gold);slash(b,ex-50,cy-8,86,1.9,-.9,S((z-.03)/.1)*1.15,q,14,12,1,P.earth);for(let n=0;n<5;n++)shard(b,ex-34+n*18,ey+4,34+n%2*16,8,(n-2)*.24,P.earth,S((z-n*.012)/.06)*(1-S((z-.26)/.14)),n,INK.earth)}],
  [0,'blood',(g,z,q)=>{slash(g,ex-6,cy+6,132,3.4,-.45,S(z/.1)*1.15,q,44,3,.34,P.blood);slash(b,ex-6,cy-2,104,3.3,-.35,S((z-.03)/.1)*1.15,q,18,13,.3,P.gold)}]];
 for(const [at,k,cut] of cuts){const z=a-at;if(z>0&&z<.44)cut(f,z,S((z-.13)/.3))}
 f.outline(INK.steel);
 // 三道刀痕各留一個方向，最後一斬時同時迸開
 const m=a<0?1:1-S((a-.16)/.26);
 for(const [at,p,x0,y0,x1,y1] of [[-.38,P.steel,-10,-46,16,32],[-.17,P.earth,-26,28,22,-34],[.04,P.blood,-44,2,46,-2]])if(a>at&&m>.05){
  const g=clamp((a-at)/.05),X=ex+x0,Y=cy+y0;line(f,[[X,Y],[X+(x1-x0)*g,Y+(y1-y0)*g]],a>0&&a<.1?4:2,p[a>0&&a<.2?6:4]);
 }
 sparks(f,51,26,ex+4,cy-20,a+.42,170,P.steel,120,.3);sparks(f,52,30,ex,ey-4,a+.21,180,P.earth,160,.35,-2.6,-.5);dust(f,ex-10,ey+8,46,16,a+.22,7,.4);
 if(a>=0){for(let n=0;n<3;n++)lens(f,ex,cy,118,15,[P.steel,P.gold,P.blood][n],a,.2,-PI/2+n*TAU/3);
  for(let n=0;n<3;n++){const p=[P.steel,P.gold,P.blood][n],an=-PI/2+n*TAU/3;rays(b,ex+cos(an)*10,cy+sin(an)*10,165,p,.85*(1-a/.36),7,n*.3);sparks(f,55+n,40,ex,cy,a,300,p,20,.6,an-.45,an+.45)} // 天地人三色同時迸開
  wave(b,ex,ey+5,140,P.gold,a);motes(f,58,30,ex,cy,70,46,a-.1,.6,P.holy,50);halo(b,ex,cy,124,P.blood,.9*(1-a/.3));sparks(f,53,64,ex,cy,a,230,P.blood,60,.5,-.8,.8);sparks(f,54,40,ex,cy,a,200,P.steel,60,.5,2.3,4)}
}});
// ---- 誅邪一擊 ----
function evil(g,ex,ey,a,power,split,front){ // 邪氣：纏在目標身上，被切開後往兩側散
 if(power<=0)return;
 g.shade(ex-96,ey-112,ex+96,ey+8,P.evil,(i,j)=>{
  const s=i<ex?-1:1,x=i-s*split*36,y=(ey-j)/104;if((x-ex)*s<0)return 0;
  const n=noise(i*2.2+40,j*2.6+a*260),n2=noise(i*4,j*4+a*420),half=54*max(0,1-y/1.05)**.55*(.45+.95*n)+2,e=abs(x-ex-(noise(j*2+a*300,7)-.5)*26*y)/half;
  if(e>1||y>1.02*power||j>ey+6-12*((x-ex)/56)**2||n2<.2+.42*y)return 0;if(front&&(n<.6||y>.5))return 0;
  return clamp(.2+.7*n2+.25*(1-e))*(.5+.5*power)-(1-power)*n*1.4;
 },.16);
}
F.register('zhu-xie-yi-ji','PixelZhuxieArt',{tint:'14,10,24',paint(b,f,A){
 const {a,hx,hy,ex,ey,execute}=A,cy=ey-42,power=S((a+.78)/.35)*(1-S((a-(execute?.03:.08))/(execute?.1:.5))),split=S(a/.3);
 evil(b,ex,ey,a,power,split,false);evil(f,ex,ey,a,power,split,true);b.outline(INK.evil);f.outline(INK.evil);
 gather(f,hx+24,hy-46,a+.66,.45,P.holy,9,30,52);
 const k=clamp((a+.09)/.09);
 if(k>0&&a<.36){ // 一道正氣白刃，斜劈而下
  const fade=clamp((a-.08)/.27),top=max(2,ey-168),bottom=lerp(top+20,ey+10,k);
  f.shade(ex-50,top,ex+50,bottom,P.holy,(i,j)=>{
   const v=(j-top)/(ey+10-top),x=ex+(.5-v)*46,wd=(3+20*sin(PI*min(1,v*1.02))**.7)*(1-fade);return abs(i-x)<wd?(1-abs(i-x)/wd)**.55*1.25-noise(i*3,j*2+a*600)*fade*1.2:0;
  },.1);
 }
 if(a>0){
  const m=1-S((a-.18)/.4);flare(f,ex,cy+10,execute?120:92,P.holy,a,6,.18);
  veil(b,ex-70,2,ex+70,ey+8,P.holy,(i,j)=>(1-abs(i-ex)/((execute?62:46)*(.5+.5*S(a/.08))*(.85+.3*noise(i*5,a*200))))*1.05*m*(j>ey?.5:1)); // 正氣光柱
  rays(b,ex,cy,190,P.holy,(1-a/.42),22,a*.8);wave(b,ex,ey+5,150,P.holy,a);wave(b,ex,ey+5,104,P.gold,a-.07,.4);
  motes(f,66,48,ex,cy+10,74,50,a-.06,.75,P.holy,96);halo(b,ex,cy,execute?150:124,P.holy,1-a/.34);
  for(const s of [-1,1])sparks(f,61+s,execute?70:44,ex+s*18,cy,a,execute?250:170,P.holy,-90,.7,s>0?-1.2:PI-.6,s>0?.6:PI+1.2);
  if(execute)chips(f,ex,cy,a,24,70,P.evil,INK.evil,1.4); // 斬殺時邪氣整團碎散
 }
}});
// ---- 血煞斬 ----
F.register('xue-sha-zhan','PixelXueshaArt',{tint:'34,6,14',paint(b,f,A){
 const {a,px,py,ex,ey}=A,cy=ey-42;
 if(a>-.5&&a<0)for(let i=0;i<3;i++)slash(b,ex-34,cy,60+i*9,2.4+i*.2,1.2,S((a+.5)/.4),.35,8,70+i,.8,P.blood,1);
 for(const [at,r,a0,a1,wd,t] of [[-.05,122,-2.6,1.45,56,.92],[.02,92,-2.3,1.2,24,1.02],[.08,68,-2,1,13,1.15]]){const z=a-at;if(z>0&&z<.5)slash(f,ex-36,cy-6,r,a0,a1,S(z/.1)*1.15,S((z-.16)/.32),wd,r,t,P.blood)}
 f.outline(INK.blood);
 if(a<0)return;splat(f,ex,cy,84,P.blood,a,7,.2);rays(b,ex,cy,170,P.blood,1-a/.38,16,.3);wave(b,ex,ey+5,146,P.blood,a);halo(b,ex,cy,130,P.blood,1-a/.36);
 { // 血霧繞身旋轉，再被抽向施術者
  const k=S(a/.1)*(1-S((a-.34)/.34));if(k>0)for(const [r0,sq,wd] of [[62,.42,13],[84,.3,9]])b.shade(ex-r0-14,cy-r0*sq-14,ex+r0+14,cy+r0*sq+14,P.blood,(i,j)=>{const x=i-ex,y=(j-cy)/sq,an=atan2(y,x);return (1-abs(hypot(x,y)-r0)/wd)*.95*k-noise(an*40+a*240+128,hypot(x,y)*2)*.75},.1);
  const g=seeded(78);for(let i=0;i<26;i++){const u=-.35-g()*2.4,v=110+g()*150,X=ex+cos(u)*v*a,Y=cy+sin(u)*v*a+330*a*a,z=2+floor(g()*3);if(a<.62&&Y<ey+16){f.dot(X-1,Y-1,z+2,INK.blood);f.dot(X,Y,z,P.blood[3]);f.dot(X,Y,1,P.blood[6])}}
 }
 sparks(f,71,60,ex,cy,a,210,P.blood,320,.5,-1.1,1);
 // 血珠沿弧線流回施術者
 const r=seeded(77);
 for(let i=0;i<54;i++){
  const z=(a-.12-r()*.3)/.36,x0=ex+(r()-.5)*44,y0=cy+(r()-.5)*50,bend=-26-r()*52,s=2+floor(r()*3);if(z<=0||z>=1)continue;
  for(let n=5;n>=0;n--){const q=max(0,z-n*.035),e=q*q*(3-2*q),X=lerp(x0,px+4,e),Y=lerp(y0,py-44,e)+bend*sin(PI*q);f.dot(X,Y,n?max(1,s-1):s,P.blood[n?2:3]);if(!n)f.dot(X,Y,1,P.blood[5])}
 }
 if(a>.35){const k=S((a-.35)/.15)*(1-S((a-.62)/.24));halo(b,px,py-42,64,P.blood,k);rays(b,px,py-42,84,P.blood,.7*k,12,a)}
}});
// ---- 青木纏身：綠藤盤身勒緊，敵方降攻期間留在身上 ----
function vine(b,f,ex,ey,ph,grow,rad,time,seed){
 const N=150;let last=null;
 for(let n=0;n<=N*grow;n++){
  const u=n/N,an=ph+u*TAU*2.3,y=ey+5-u*84+sin(an)*rad*.2,x=ex+cos(an)*rad*(1-.28*u)+sin(time*2+u*6)*1.2,g=sin(an)>0?f:b,wd=u>.9?2:u>.55?3:4;
  g.dot(x-1,y-1,wd+2,INK.wood);last=[x,y,g];
 }
 for(let n=0;n<=N*grow;n++){
  const u=n/N,an=ph+u*TAU*2.3,y=ey+5-u*84+sin(an)*rad*.2,x=ex+cos(an)*rad*(1-.28*u)+sin(time*2+u*6)*1.2,front=sin(an)>0,g=front?f:b,wd=u>.9?2:u>.55?3:4;
  g.dot(x,y,wd,P.wood[front?3:2]);if(front)g.dot(x,y,1,P.wood[5]);
  if(n%15===8&&u<grow-.05)shard(g,x,y,9+n%4,3.6,(n%30===8?-1:1)*1.05+sin(time*3+n)*.12,P.wood,S((grow-u)/.12),seed+n,INK.wood);
 }
}
F.register('qing-mu-chan-shen','PixelQingmuArt',{tint:'10,28,20',ranged:.15,paint(b,f,A){
 const {a,t,hx,hy,ex,ey,held}=A;
 if(held){vine(b,f,ex,ey,.4,1,31,t,3);vine(b,f,ex,ey,3.5,.86,33,t,9);return}
 const dir=ex>=hx?1:-1,n=9;
 for(let i=0;i<n;i++){ // 藤根一路破土過去
  const z=a+.6-i*.04,x=lerp(hx+34*dir,ex-46*dir,i/(n-1)),y=lerp(hy,ey,i/(n-1))+7,k=S(z/.08)*(1-S((z-.3)/.2));
  if(k>.2){const g=i&1?f:b;let p=[];for(let q=0;q<=1;q+=.1)p.push([x+(q-.5)*26*dir,y-sin(q*PI)*(13+i*1.4)*k]);line(g,p,5,INK.wood);line(g,p,3,P.wood[2]);line(g,p,1,P.wood[4]);shard(g,x,y-12*k,9,3.4,.5*dir,P.wood,k,i,INK.wood)}
 }
 const grow=S((a+.28)/.32),tight=S((a+.02)/.09),rad=lerp(50,31,tight)+(a>0?3*Math.exp(-a*9)*sin(a*50):0);
 if(grow>0){vine(b,f,ex,ey,.4,grow,rad,t,3);vine(b,f,ex,ey,3.5,grow*.86,rad+2,t,9)}
 dust(f,ex,ey+9,54,16,a+.26,8,.45);
 motes(f,84,26,ex,ey-10,70,20,a+.25,.6,P.wood,110,'leaf');
 if(a>-.2)for(let i=0;i<22;i++){ // 青葉繞身盤旋而上
  const z=(a+.2-i*.012)/.85;if(z<=0||z>=1)continue;const an=i*2.4+z*9,r=(46+i%5*9)*(1-.25*z),g=sin(an)>0?f:b;shard(g,ex+cos(an)*r,ey-6-z*118+sin(an)*r*.25,9+i%3*2,3.8,an+PI/2,P.wood,S(z*6)*(1-S((z-.8)/.2)),i,INK.wood);
 }
 if(a>=0){leafburst(f,ex,ey-42,92,P.wood,a,10);rays(b,ex,ey-42,160,P.wood,1-a/.4,16,-a);wave(b,ex,ey+6,140,P.wood,a);wave(b,ex,ey+6,96,P.wood,a-.08,.4);
  for(let i=0;i<10;i++){const u=(i-4.5)/4.5;shard(b,ex+u*56,ey+3,40-14*abs(u)+i%3*7,5,u*.8,P.wood,S((a-abs(u)*.05)/.08)*(1-S((a-.5)/.3)),i+20,INK.wood)}
  halo(b,ex,ey-40,120,P.wood,1-a/.4);sparks(f,81,56,ex,ey-42,a,150,P.wood,60,.7)}
}});
// ---- 五行輪轉 ----
const FIVE=['fire','ice','thunder','wood','earth'],TINT={fire:P.fire,ice:P.ice,thunder:P.bolt,wood:P.wood,earth:P.earth},EDGE={fire:INK.fire,ice:INK.ice,thunder:P.bolt[0],wood:INK.wood,earth:INK.earth};
function orb(g,x,y,r,kind,t){ // 五行靈氣各有自己的質地
 if(r<1.5)return;const p=TINT[kind];
 if(kind==='ice'){shard(g,x,y+r,r*2.1,r*.8,.15,p,1,3,EDGE.ice);shard(g,x+r*.4,y+r*.8,r*1.3,r*.45,.8,p,1,4,EDGE.ice);return}
 if(kind==='earth'){rock(g,x,y+r*.9,r,r*1.8,.05,1,31);return}
 if(kind==='wood'){for(let i=0;i<3;i++)shard(g,x,y+r*.8,r*1.9,r*.6,(i-1)*.7+sin(t*6)*.08,p,1,i,EDGE.wood);return}
 g.shade(x-r*1.5,y-r*2,x+r*1.5,y+r*1.2,p,(i,j)=>{
  const dx=i-x,dy=j-y,up=kind==='fire'&&dy<0?.62:1,d=hypot(dx,dy*up)/r;return clamp(1.25-d-(noise(i*4,j*4+t*300)-.35)*(kind==='fire'?.8:.35));
 },.16);
 if(kind==='thunder')for(let i=0;i<2;i++){const q=seeded(floor(t/.06)*7+i)()*TAU;bolt(g,[[x+cos(q)*r*.4,y+sin(q)*r*.4],[x+cos(q)*r*2,y+sin(q)*r*2]],floor(t/.06)+i*9,1)}
}
F.register('wu-xing-lun-zhuan','PixelWuxingArt',{tint:'16,14,34',ranged:.12,elements:FIVE,paint(b,f,A,pool){
 const {a,t,hx,hy,ex,ey,element}=A,dir=ex>=hx?1:-1,cy=ey-40,cx=hx+34*dir,oy=max(46,hy-58),pick=FIVE.indexOf(element),p=TINT[element];
 if(a<-.1&&a>-.95){ // 五行相生：五色光環與各自的拖尾
  const k=S((a+.95)/.2)*(1-S((a+.32)/.18)),sp=S((a+.92)/.52)*TAU*2;
  for(let i=0;i<5&&k>.05;i++){const c0=TINT[FIVE[i]];for(let n=1;n<26;n++){const an=PI/2+(i-pick)*TAU/5+sp-n*.045,g=sin(an)>0?f:b;g.dot(cx+cos(an)*44-1,oy+sin(an)*25-1,n<8?4:n<16?3:2,c0[n<5?5:n<12?4:n<19?3:2])}}
 }
 const show=S((a+.95)/.2),turn=S((a+.92)/.52)*(TAU*2),fade=1-S((a+.42)/.12),go=clamp((a+.24)/.24);
 if(a<0){
  for(let i=0;i<5;i++){
   const an=PI/2+(i-pick)*TAU/5+turn-TAU*2,near=(sin(an)+1)/2,mine=i===pick,k=mine?1:fade;if(k*show<.05||(mine&&go>0))continue;
   orb(near>.5?f:b,cx+cos(an)*44,oy+sin(an)*25,(8+5*near)*show*k*(mine?1+.55*(1-fade):1),FIVE[i],t);
  }
  if(go>0){const e=go*go,x=lerp(cx,ex,e),y=lerp(oy+20,cy,e)-26*sin(PI*go);for(let n=16;n>0;n--){const q=max(0,go-n*.022),z=q*q,X=lerp(cx,ex,z),Y=lerp(oy+20,cy,z)-26*sin(PI*q)+sin(n*1.3+t*30)*n*.5,w=max(2,12-n*.6);b.dot(X-w/2,Y-w/2,floor(w),p[max(1,5-floor(n/4))])}orb(f,x,y,21,element,t)}
 }
 f.outline(EDGE[element]);b.outline(EDGE[element]);
 if(a<-.1)halo(b,cx,oy,84,P.holy,.75*S((a+.95)/.2)*(1-S((a+.32)/.18)));
 if(go>0&&a<0){const e=go*go;halo(b,lerp(cx,ex,e),lerp(oy+20,cy,e)-26*sin(PI*go),52,p,1)}
 if(a<0)return;const m=1-S((a-.55)/.25);if(element==='fire'){splat(f,ex,cy,92,p,a,9,.24);splat(b,ex,cy-12,106,p,a-.03,14,.34)}
 if(element==='ice')for(let i=0;i<12;i++){const an=i/12*TAU,L=30+90*(1-(1-clamp(a/.4))**2);if(a<.4)shard(i&1?f:b,ex+cos(an)*L,cy+sin(an)*L*.8,22,5,an+PI/2,P.ice,1-S((a-.22)/.18),i+40,INK.ice)}
 if(element==='thunder')flare(f,ex,cy,96,p,a,9,.18);
 if(element==='wood')leafburst(f,ex,cy,86,p,a,8);
 if(element==='earth')splat(b,ex,cy,112,P.earth,a,21,.26);
 for(let i=0;i<5;i++)wave(b,ex,ey+5,150-i*13,TINT[FIVE[(pick+i)%5]],a-i*.035,.46); // 五色震波依相生次序擴開
 rays(b,ex,cy,175,p,1-a/.42,18,a*.6);
 if(element==='fire'){const z=pool.blaze||(pool.blaze=new Blaze(128,112,.0165));z.run(a*1.6,v=>S(v/.06)*(1-S((v-.5)/.32)));const rim=(i,j)=>j<ey+9-10*((i-ex)/54)**2+noise(i*5,9)*4;z.draw(b,ex,ey+10,.26,rim);z.draw(f,ex,ey+11,.46,(i,j)=>rim(i,j)&&j>ey-24+noise(i*3,j*3)*20)}
 if(element==='ice')for(let i=0;i<17;i++){const an=i/17*TAU;shard(sin(an)>0?f:b,ex+cos(an)*38,ey-2+sin(an)*11,(sin(an)>0?26:50)+i%3*16,9,cos(an)*.75,P.ice,S((a-i%4*.012)/.07)*m,i,INK.ice)}
 if(element==='thunder'&&a<.6){const q=floor(t/.05);if(a<.34)for(const o of [-26,0,24])bolt(o?b:f,[[ex+o*2.2,0],[ex+o,ey]],q*5+o,o?1:3);for(let i=0;i<8;i++){const an=i/6*TAU+q;bolt(i&1?f:b,[[ex,cy],[ex+cos(an)*46,cy+sin(an)*34],[ex+cos(an+.3)*84*m,cy+sin(an+.3)*56*m]],q*9+i,a<.12?2:1)}}
 if(element==='wood')for(let i=0;i<15;i++){const u=(i-7)/7;shard(i&1&&i%4<3?f:b,ex+u*56,ey+(i&1?9:3),(i&1?40:84)-18*abs(u)+i%3*10,7,u*.8,P.wood,S((a-abs(u)*.05)/.09)*m,i+5,INK.wood)}
 if(element==='earth')for(const [x,W,H,l,g] of [[-62,18,54,.32,b],[60,19,60,-.32,b],[-32,20,86,.12,b],[34,20,92,-.12,b],[0,25,118,0,b],[-26,14,24,.1,f],[28,15,26,-.1,f]])rock(g,ex+x,ey+(g===f?11:1),W,H,l,S((a-abs(x)*.0008)/.09)*m,90+x);
 if(element==='earth')dust(f,ex,ey+11,84,26,a,3,.6);
 if(element==='earth')chips(f,ex,cy,a,26,95,P.earth,INK.earth,1.4);
 if(element==='wood')motes(f,96,28,ex,cy,80,50,a,.8,p,70,'leaf');else motes(f,96,44,ex,cy,78,52,a-.05,.75,p,element==='ice'?-40:90);
 halo(b,ex,cy,132,p,1-a/.4);
 sparks(f,91,84,ex,cy,a,260,p,element==='fire'?-60:80,.6);
}});
// ---- 破甲咒：咒文爬上護甲，經過處龜裂；降防期間裂痕留在身上 ----
const GLYPH=['1110010110101110','0101111001011011','1011010011110101','0110110110110110','1001111101101001','1111010101111000'];
function glyph(g,x,y,n,color,z=1){for(let i=0;i<16;i++)if(GLYPH[n%6][i]==='1')g.dot(x+(i%4-2)*z,y+(floor(i/4)-2)*z,z,color)}
F.register('po-jia-zhou','PixelPojiaArt',{tint:'34,20,20',ranged:.12,foe(a){return a>-.12?[{k:a<0?.7:1,cracks:clamp((a+.12)/.2)}]:[]},paint(b,f,A){
 const {a,t,hx,hy,ex,ey,held}=A,cy=ey-42;
 if(held){for(let i=0;i<2;i++){const z=(t*.55+i*.5)%1;shard(f,ex-16+i*30,cy+z*46,6,3,z*7+i,P.steel,z<.85?1:0,i,INK.steel)}return}
 const go=(a+.7)/.56,x0=hx+22,y0=hy-46;
 for(let s=0;s<2;s++)for(let i=0;i<30;i++){ // 兩道咒文連成一線飛出，再繞身爬上
  const q=go*1.75-i*.034;if(q<=0||a>.12)continue;let x,y,g=f;
  if(q<1){x=lerp(x0,ex-30,q);y=lerp(y0,cy+22,q)-sin(q*PI)*(s?-14:36)+sin(q*14+s*3)*5}
  else{const an=PI*(1+s)+(q-1)*TAU*1.5*(s?-1:1);x=ex+cos(an)*44;y=cy+26-(q-1)*68+sin(an)*9;g=sin(an)>0?f:b}
  if(i<9)halo(b,x,y,13-i,P.blood,.8);const hot=i<3||a>-.05;for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1]])glyph(g,x+u*2,y+v*2,i,INK.blood,2);glyph(g,x,y,i,hot?P.holy[5]:P.blood[4],2);
 }
 if(a>-.62&&a<.5){ // 腳下咒陣：由咒文圍成，命中時收緊
  const k=S((a+.62)/.2)*(1-S((a-.3)/.2)),r=(a<0?84:84-26*S(a/.08));if(k>.4)for(let n=0;n<22;n++){const an=n/22*TAU+a*1.6;glyph(sin(an)>0?f:b,ex+cos(an)*r,ey+4+sin(an)*r*.27,n,a>0&&a<.16?P.holy[6]:P.blood[sin(an)>0?5:3],sin(an)>0?2:1)}
 }
 if(a>=0){
  if(a<.3){ // 護甲被咒力撐裂的亮紋
   const g=S(a/.07),r=seeded(19);for(let n=0;n<11;n++){let an=n/11*TAU+r()*.4,X=ex,Y=cy,q=[[X,Y]];for(let i=0;i<4;i++){const L=(12+r()*13)*g;X+=cos(an)*L;Y+=sin(an)*L*.9;an+=(r()-.5)*1.3;q.push([X,Y])}if(a<.18)line(f,q,4,P.blood[2]);line(f,q,a<.18?2:1,P.holy[a<.1?6:4])}
  }rays(b,ex,cy,165,P.blood,1-a/.38,20,.4);wave(b,ex,cy+4,130,P.steel,a,.34,.85);wave(b,ex,ey+5,140,P.blood,a);
  halo(b,ex,cy,124,P.blood,1-a/.36);chips(f,ex,cy-6,a,30,33,P.steel,INK.steel,1.1);chips(f,ex,cy-14,a-.02,26,35,P.steel,INK.steel,1.9);chips(b,ex,cy-10,a,22,36,P.steel,INK.steel,1.6);
  motes(f,37,20,ex,cy,70,46,a-.08,.7,P.blood,60,'glyph');
  sparks(f,34,40,ex,cy,a,190,P.holy,120,.45);
 }
}});
// ---- 鎮魂印 ----
function seal(g,x,y,W,k){ // 方印：印鈕、印身、朱砂印面
 const H=W*.8,{d,w}=g,q=g.box(x-W/2-1,y-H-W*.42,x+W/2+1,y+1);if(!q)return;
 const part=(i,j)=>{const u=(i-x)/(W/2),v=(y-j)/H;if(v<0||abs(u)>1)return 0;if(v<.17)return abs(u)<.97?P.blood[u<0?4:3]:0;
  if(v<=1){const l=.52-u*.3+(v>.86?.3:0)-(v<.26?.25:0)+(noise(i*3,j*5)-.5)*.18;return P.gold[max(1,min(6,floor(l*7)))]}
  const e=hypot(u/.36,(v-1.16)/.34);return e<1&&!(e<.42)?P.gold[u<0?5:3]:0};
 for(let j=q[1];j<q[3];j++)for(let i=q[0];i<q[2];i++){const c=part(i,j);if(c)d[j*w+i]=c;else if(part(i-1,j)||part(i+1,j)||part(i,j-1)||part(i,j+1))d[j*w+i]=INK.gold}
 for(let n=0;n<3;n++)glyph(g,x+(n-1)*W*.29+1,y-H*.52,n+k,P.gold[1],max(1,floor(W/22)));
}
F.register('zhen-hun-yin','PixelZhenhunArt',{tint:'16,12,38',ranged:.12,foe(a){ // 魂影浮出後被按回體內
 if(a<-.5||a>.1)return [];const out=S((a+.5)/.2),down=clamp((a+.09)/.1);return [{k:.8*out*(1-S(a/.1)),dy:-.46*out*(1-down*down)}];
},paint(b,f,A){
 const {a,ex,ey,cut}=A,top=ey-90,W=82,show=S((a+.62)/.18),z=clamp((a+.1)/.1),stay=1-S((a-.42)/.14);
 if(a<.56&&show>0){const y=a<0?lerp(max(66,ey-150)-(1-show)*26,top+4,z*z):top+4+2*sin(a*60)*Math.exp(-a*16);if(show*stay>.5||(floor(a*60)&1))seal(f,ex,y,W*(.7+.3*show),0)}
 { // 印下金光罩住目標，兩側咒文隨印降下
  const k=show*stay*(a<0?.75:1);if(k>.05){veil(b,ex-70,max(0,ey-150),ex+70,ey+8,P.gold,(i,j)=>{const v=(j-ey+150)/158,w=34+26*v;return abs(i-ex)<w&&j<ey+8-13*((i-ex)/60)**2?(.5+.38*(((i-ex)*.12+a*3)%1+1)%1*.6+(abs(i-ex)>w-4?.3:0))*k*(1-S((a-.3)/.25)):0});
   for(const s of [-1,1])for(let n=0;n<7;n++){const y=ey-118+((n*19+(a+1)*130)%132),e=S((y-ey+118)/20)*(1-S((y-ey+4)/14));if(e*k>.45)glyph(f,ex+s*(58+n%2*9),y,n+(s>0?3:0),P.gold[a>0&&a<.2?6:4],2)}}
 }
 if(a<0)return;
 square(f,ex,top+14,74,P.gold,a);rays(b,ex,ey-50,180,P.gold,1-a/.42,20,.15);
 for(let n=0;n<3;n++){const z=(a-n*.06)/.4;if(z>0&&z<1){const w=60+96*(1-(1-z)**2),h=w*.3,wd=1.5+5*(1-z);b.shade(ex-w-wd,ey+3-h-wd,ex+w+wd,ey+3+h+wd,n&1?P.blood:P.gold,(i,j)=>1-abs(max(abs(i-ex),abs(j-ey-3)/.3)-w)/(wd*2)-noise(i*2,j*3)*z*1.3)}} // 方形震波
 motes(f,39,40,ex,ey-20,78,40,a-.05,.7,P.gold,80);motes(b,40,30,ex,ey-40,50,40,a,.6,P.soul,60);
 // 地上的方形印記，削減速度條時燒得更久更亮
 const hold=1-S((a-(cut?.62:.36))/.2),g=S(a/.05);
 if(hold>0){
  const w=58*g,h=17*g;
  b.shade(ex-w,ey+3-h,ex+w,ey+3+h,P.blood,(i,j)=>{const u=abs(i-ex)/w,v=abs(j-ey-3)/h,m=max(u,v),r=m>.86||(m<.74&&(abs(((i-ex)/w*3+9.5)%1-.5)<.17||abs(((j-ey-3)/h*2+8.5)%1-.5)<.2));return r&&noise(i*3,j*5)<hold*1.1?(cut?1:.62)-m*.12:0},.1);
 }
 halo(b,ex,ey-40,130,P.gold,1-a/.36);dust(f,ex,ey+10,74,18,a,6,.45);sparks(f,37,46,ex,ey-86,a,180,P.gold,160,.45);
 if(cut&&a<.6)for(let n=0;n<4;n++){const x=ex+(n-1.5)*30,y=ey+(n%3?10:-1);shard(n%3?f:b,x,y,26,4,PI,P.gold,S((a-.05-n*.03)/.05)*hold,n,INK.gold)}
}});
Object.assign(F.kit,{lerp,rays,flare,splat,lens,leafburst,square,wave,motes,helix,chips,glyph,seal});
})(window);
