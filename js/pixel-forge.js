// 像素原生特效引擎：在低解析度緩衝區直接畫有限色階的像素，再以最近鄰放大。
// 命中時間、角色動作、音效鍵與狀態規則沿用各招原有路由，這裡只負責畫面。
// 設計原則：先看招式名稱與實際效果再決定畫什麼；不加與名稱無關的裝飾。
(function(root){
'use strict';
const TEXEL=1.2; // 一個像素等於 1.2 單位（角色身高 102 單位，約 85 像素）
const {PI,sin,cos,min,max,abs,atan2,floor,exp}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y); // Math.hypot 慢很多
const clamp=v=>v<0?0:v>1?1:v,S=v=>{v=clamp(v);return v*v*(3-2*v)};
const rgb=(r,g,b)=>(255<<24|b<<16|g<<8|r)>>>0;
const hex=s=>rgb(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16));
const P={
 fire:'3a1020 7c1a1c c03018 ec6a1c fba83a ffe07a fff8dc',ice:'14284e 1f5088 3388c0 62bfe4 a4e6f6 e6fcff ffffff',
 bolt:'3a2060 6a3cae a070e8 e0b0ff fff0a0 fffbe0 ffffff',earth:'2a1a18 4a3024 74502f a07a44 c8a466 e8d09a fff4d0',
 gold:'4a2a14 8a5418 c88a24 f0be44 ffe07c fff6c8 ffffff',steel:'182450 28509a 4688d4 7cc0f4 b8e6ff f0fcff ffffff',
 cloud:'18122c 281e46 3e3068 5c4a92 5c4a92 5c4a92 5c4a92'
};
for(const k in P)P[k]=P[k].split(' ').map(hex);
const INK={fire:hex('2c0a16'),ice:hex('0e1a40'),earth:hex('221414'),steel:hex('101638'),gold:hex('422010')};
function seeded(seed){let s=(seed*2654435761+1)>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 可無縫重複的雲狀雜訊表，畫每格時只查表。
const NZ=new Float32Array(65536);
(function(){
 const r=seeded(7);let total=0;
 for(const [cells,amp] of [[16,.55],[32,.28],[64,.17]]){
  const g=Float32Array.from({length:cells*cells},r),step=256/cells;total+=amp;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const u=x/step,v=y/step,i=floor(u),j=floor(v),a=S(u-i),b=S(v-j),i2=(i+1)%cells,j2=(j+1)%cells;
   NZ[y<<8|x]+=amp*((g[j*cells+i]*(1-a)+g[j*cells+i2]*a)*(1-b)+(g[j2*cells+i]*(1-a)+g[j2*cells+i2]*a)*b);
  }
 }
 for(let i=0;i<65536;i++)NZ[i]=clamp((NZ[i]/total-.5)*1.5+.5);
})();
const noise=(x,y)=>NZ[(floor(y)&255)<<8|floor(x)&255];
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);

class Layer{
 constructor(){this.canvas=document.createElement('canvas');this.w=0;this.h=0}
 begin(w,h){
  if(w!==this.w||h!==this.h){
   this.w=this.canvas.width=w;this.h=this.canvas.height=h;
   this.c=this.canvas.getContext('2d',{willReadFrequently:true});
   this.img=this.c.createImageData(w,h);this.d=new Uint32Array(this.img.data.buffer);
  }else if(this.x1>this.x0)for(let y=this.y0;y<this.y1;y++)this.d.fill(0,y*w+this.x0,y*w+this.x1);
  this.last=[this.x0??0,this.y0??0,this.x1??0,this.y1??0];
  this.x0=w;this.y0=h;this.x1=0;this.y1=0;
 }
 // 把範圍裁進畫布並記下髒區
 box(x0,y0,x1,y1){
  x0=max(0,floor(x0));y0=max(0,floor(y0));x1=min(this.w,Math.ceil(x1));y1=min(this.h,Math.ceil(y1));
  if(x1<=x0||y1<=y0)return null;
  if(x0<this.x0)this.x0=x0;if(y0<this.y0)this.y0=y0;if(x1>this.x1)this.x1=x1;if(y1>this.y1)this.y1=y1;
  return [x0,y0,x1,y1];
 }
 dot(x,y,z,color){const b=this.box(x,y,floor(x)+z,floor(y)+z);if(b)for(let j=b[1];j<b[3];j++)for(let i=b[0];i<b[2];i++)this.d[j*this.w+i]=color}
 // 強度場轉有限色階
 shade(x0,y0,x1,y1,pal,fn,lo=.12,dither=.07){
  const b=this.box(x0,y0,x1,y1);if(!b)return;
  for(let y=b[1];y<b[3];y++)for(let x=b[0];x<b[2];x++){
   const v=fn(x,y);if(!(v>lo))continue;
   const q=((v-lo)/(1-lo)+(BAYER[(y&3)<<2|x&3]-.5)*dither)*6.99;
   this.d[y*this.w+x]=pal[q<0?0:q>6?6:floor(q)];
  }
 }
 outline(color){
  const b=this.box(this.x0-1,this.y0-1,this.x1+1,this.y1+1);if(!b)return;
  const {d,w}=this,hit=[];
  for(let y=max(1,b[1]);y<min(this.h-1,b[3]);y++)for(let x=max(1,b[0]);x<min(w-1,b[2]);x++){
   const i=y*w+x;if(!d[i]&&(d[i-1]||d[i+1]||d[i-w]||d[i+w]))hit.push(i);
  }
  for(const i of hit)d[i]=color;
 }
 commit(){
  const l=this.last,x0=min(l[2]>l[0]?l[0]:this.w,this.x0),y0=min(l[3]>l[1]?l[1]:this.h,this.y0),x1=max(l[2],this.x1),y1=max(l[3],this.y1);
  if(x1>x0&&y1>y0)this.c.putImageData(this.img,0,0,x0,y0,x1-x0,y1-y0);
 }
 blit(c){
  const w=this.x1-this.x0,h=this.y1-this.y0;if(w<=0||h<=0)return;
  const smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
  c.drawImage(this.canvas,this.x0,this.y0,w,h,this.x0*TEXEL,this.y0*TEXEL,w*TEXEL,h*TEXEL);
  c.imageSmoothingEnabled=smooth;
 }
}

// ---- 共用筆法 ----
let role=0; // 九職業共用同一招的演出，只有火星、碎屑等粒子的散布各自不同
function veil(b,x0,y0,x1,y1,pal,fn){ // 半透明的分階光，只填空白處，不蓋住已畫好的像素
 const {d,w}=b,q=b.box(x0,y0,x1,y1);if(!q)return;
 for(let j=q[1]&~1;j<q[3];j+=2)for(let i=q[0]&~1;i<q[2];i+=2){ // 每 2×2 像素算一次
  const v=fn(i,j);if(!(v>.06))continue;
  const k=min(5,floor(v*6+(BAYER[(j&6)<<1|i>>1&3]-.5)*.3));if(k<0)continue;const color=((pal[min(5,2+(k>>1))]&0xffffff)|(26+k*30)<<24)>>>0;
  for(let y=max(j,q[1]);y<min(j+2,q[3]);y++)for(let x=max(i,q[0]);x<min(i+2,q[2]);x++){const n=y*w+x;if(!d[n])d[n]=color}
 }
}
function halo(b,x,y,r,pal,k,sq=1){ // 光暈：中心濃、外緣淡
 if(k>0)veil(b,x-r,y-r*sq,x+r,y+r*sq,pal,(i,j)=>{const v=1-hypot(i-x,(j-y)/sq)/r;return v>0?v*k*1.15:0});
}
// 整體淡出：降低整個色階的不透明度，不會碎成網點或虛線
function tint(pal,k){k=Math.round(clamp(k)*6)/6;return k>=1?pal:pal.map(c=>((c&0xffffff)|Math.round(k*255)<<24)>>>0)}
function ring(b,x,y,r,pal,wd,sq,wear){
 const k=1-clamp((wear-.3)/.8);if(k<.09)return;pal=tint(pal,k);wear=min(wear,.3)*.8;
 const q=b.box(x-r-wd,y-(r+wd)*sq,x+r+wd,y+(r+wd)*sq);if(!q)return;const {d,w}=b,R=r+wd,I=max(0,r-wd);
 for(let j=q[1];j<q[3];j++){ // 每列只走圓環經過的左右兩段
  const dy=(j-y)/sq,o=R*R-dy*dy;if(o<=0)continue;const xo=Math.sqrt(o),xi=I*I>dy*dy?Math.sqrt(I*I-dy*dy):0;
  for(const [a,z] of xi>1?[[x-xo,x-xi],[x+xi,x+xo]]:[[x-xo,x+xo]])for(let i=max(q[0],floor(a));i<min(q[2],z+1);i++){
   const v=1-abs(Math.sqrt((i-x)*(i-x)+dy*dy)-r)/wd-noise(i*2,j*3)*wear;if(!(v>.12))continue;
   const g=((v-.12)/.88+(BAYER[(j&3)<<2|i&3]-.5)*.07)*6.99;d[j*w+i]=pal[g<0?0:g>6?6:floor(g)];
  }
 }
}
function slash(b,cx,cy,r,a0,a1,p,fade,thick,seed,tilt,pal,rag=.6){ // 月牙劍光：前緣銳亮，尾端被雜訊啃碎
 if(p<=0||fade>=1)return;
 b.shade(cx-r,cy-r*tilt,cx+r,cy+r*tilt,pal,(i,j)=>{
  const x=i-cx,y=(j-cy)/tilt,s=x*x+y*y;if(s>r*r||s<(r-thick)*(r-thick))return 0;const d=Math.sqrt(s);
  let u=(atan2(y,x)-a0)/(a1-a0);if(u<=0||u>=1||u>=p)return 0;
  const tail=clamp((p-u)/.95),t=thick*sin(PI*u)**.6*(1-.55*tail)+.01,k=(r-d)/t;if(k<=0||k>=1)return 0;
  return (1-k)**.8*(1.25-tail*.55)-noise(i*2+seed*31+p*50,j*3)*rag*(k*.7+fade*1.6);
 });
}
function shard(b,x,y,L,wd,ang,pal,grow,seed,edge){ // 有受光面與暗面的晶體
 if(grow<=0)return;L*=grow;const ux=sin(ang),uy=-cos(ang),r=L+wd+2,{d,w}=b,q=b.box(x-r,y-r,x+r,y+r);if(!q)return;
 for(let j=q[1];j<q[3];j++)for(let i=q[0];i<q[2];i++){
  const k=((i-x)*ux+(j-y)*uy)/L;if(k<-.03||k>=1)continue;
  const v=-(i-x)*uy+(j-y)*ux,half=wd*(k<.62?.72+.45*k:clamp((1-k)/.38)),av=abs(v);if(av>=half+1)continue;
  if(av>=half||k>=.97){if(k>0)d[j*w+i]=edge;continue}
  const s=v/half,f=(s<-.25?.86:s<.25?.6:.34)+(noise(i*2+seed*17,j*2)-.5)*.32+.12*(k-.5);
  d[j*w+i]=abs(s+.25)<.1?pal[6]:pal[min(6,floor(clamp((f-.12)/.88)*6.99))];
 }
}
function line(b,pts,wd,color){
 for(let n=1;n<pts.length;n++){
  const [x0,y0]=pts[n-1],[x1,y1]=pts[n],k=max(1,Math.ceil(max(abs(x1-x0),abs(y1-y0))));
  for(let i=0;i<=k;i++)b.dot(x0+(x1-x0)*i/k-wd/2+.5,y0+(y1-y0)*i/k-wd/2+.5,wd,color);
 }
}
function bolt(b,pts,seed,wd){
 const r=seeded(seed);let p=pts;
 for(let n=0;n<4;n++){
  const q=[p[0]];
  for(let i=1;i<p.length;i++){
   const [x0,y0]=p[i-1],[x1,y1]=p[i],k=(r()-.5)*.55;q.push([(x0+x1)/2-(y1-y0)*k,(y0+y1)/2+(x1-x0)*k],p[i]);
  }
  p=q;
 }
 line(b,p,wd+4,P.bolt[1]);line(b,p,wd+2,P.bolt[3]);line(b,p,wd,P.bolt[6]);return p;
}
function sparks(b,seed,n,cx,cy,t,sp,pal,g,span,a0=0,a1=TAU){
 if(t<0||t>span*1.4)return;const r=seeded(seed+role*131);
 for(let i=0;i<n;i++){
  const a=a0+(a1-a0)*r(),v=sp*(.3+r()),life=span*(.6+r()*.8),big=r()<.4;if(t>life)continue;
  for(let k=4;k>=0;k--){
   const q=t-k*.014;if(q<0)continue;const D=(1-exp(-3*q))*.533;
   b.dot(cx+cos(a)*v*D,cy+sin(a)*v*D+g*q*q,big&&k<2&&t<life*.6?2:1,pal[max(1,min(6,floor(6.5-3.5*t/life-k*.6)))]);
  }
 }
}
function gather(b,x,y,t,span,pal,seed,n,rad){ // 靈氣往一點收束
 if(t<0||t>span*1.1)return;const r=seeded(seed+role*131);
 for(let i=0;i<n;i++){
  const q=(t-r()*span*.6)/(span*.45),a=r()*TAU,L=rad*(.6+r()*.6);if(q<=0||q>=1)continue;
  for(let k=3;k>=0;k--){const e=1-max(0,q-k*.05)**1.6;b.dot(x+cos(a+e*1.3)*L*e,y+sin(a+e*1.3)*L*e*.8,k?1:2,pal[6-k])}
 }
}
function star(b,x,y,r,pal,wd){ // 只給劍招用的劍芒
 if(r<2)return;
 b.shade(x-r,y-r,x+r,y+r,pal,(i,j)=>{
  const dx=i-x,dy=j-y;let v=max(0,1.5-hypot(dx,dy)/(r*.22));
  for(let n=0;n<4;n++){const a=n*PI/4,L=r*(n&1?.55:1),u=abs(dx*cos(a)+dy*sin(a)),s=abs(dy*cos(a)-dx*sin(a)),q=wd*(1-u/L);if(u<L&&s<q)v=max(v,1-s/q*.5)}
  return min(1,v);
 },.1,0);
}
function dust(b,x,y,rx,ry,t,seed,life){
 if(t<0||t>life)return;const g=seeded(seed),k=t/life,{d,w}=b;
 for(let n=0;n<9;n++){
  const a=n/4-1,cx=x+a*rx*(.5+.6*S(k*1.5)),cy=y-(1-a*a)*ry*S(k)*.8-g()*4,r=(5+g()*7)*(1+.5*k)*(1-S((k-.45)/.55)),q=b.box(cx-r-4,cy-r-4,cx+r+4,cy+r+4);if(!q||r<.5)continue;
  for(let j=q[1];j<q[3];j++)for(let i=q[0];i<q[2];i++){
   if(hypot(i-cx,j-cy)+(noise(i*3+seed*9,j*3)-.5)*7>=r)continue;
   const s=(i-cx+(j-cy)*1.4)/r;d[j*w+i]=P.earth[s<-.5?4:s<.4?3:2];
  }
 }
}
function rock(b,x,y,W,H,lean,grow,seed){ // 厚岩：平頂、斷層、裂紋
 if(grow<=0)return;const h=H*grow,r=seeded(seed),crown=Array.from({length:7},()=>.8+.2*r()),{d,w}=b;
 const q=b.box(x-W*1.3-abs(lean)*h,y-h-2,x+W*1.3+abs(lean)*h,y+h*.06+3);if(!q)return;
 const inside=(i,j)=>{
  const v=(y-j)/h,u=(i-x-lean*(y-j))/W,k=clamp((u+1)/2)*5.99,n=floor(k),top=crown[n]+(crown[n+1]-crown[n])*(k-n);
  return v>-.06&&v<top&&abs(u)<1.02-.24*max(0,v)+(noise(i*2+seed*23,j*3)-.5)*.16?[u,v,top]:null;
 };
 for(let j=q[1];j<q[3];j++)for(let i=q[0];i<q[2];i++){
  const p=inside(i,j);
  if(!p){if(inside(i-1,j)||inside(i+1,j)||inside(i,j-1)||inside(i,j+1))d[j*w+i]=INK.earth;continue}
  const [u,v,top]=p,n=noise(i*2+seed*23,j*3);
  let l=(u<-.35+(n-.5)*.4?.66:u<.3+(n-.5)*.5?.48:.28)+(noise(i+seed*41,j*5)-.5)*.34;if(v>top-.09)l=.86;
  const crack=abs(((v*3.1+u*.5+n*.8)%1+1)%1-.5)<.045;d[j*w+i]=crack?P.earth[0]:P.earth[max(1,min(5,floor(l*7)))];
 }
}
function blade(b,x,y,L,an){ // 飛劍：劍身、護手、劍柄
 if(L<4)return;const ux=sin(an),uy=-cos(an),{d,w}=b,q=b.box(x-L-7,y-L-7,x+L+7,y+L+7);if(!q)return;
 const part=(i,j)=>{
  const u=((i-x)*ux+(j-y)*uy)/L,v=-(i-x)*uy+(j-y)*ux;
  if(abs(u-.18)<.05&&abs(v)<6)return P.gold[3];if(u>0&&u<.16&&abs(v)<1.4)return P.bolt[1];
  return u>.2&&u<1&&abs(v)<3*clamp((1-u)/.22)+.4?P.steel[v>.4?2:5]:0;
 };
 for(let j=q[1];j<q[3];j++)for(let i=q[0];i<q[2];i++){
  const p=part(i,j);if(p)d[j*w+i]=p;else if(part(i-1,j)||part(i+1,j)||part(i,j-1)||part(i,j+1))d[j*w+i]=INK.steel;
 }
}
// 逐格燃燒模擬；時間倒退時重來，所以任何時刻重播結果一致。
class Blaze{
 constructor(w,h,decay=.0135){this.decay=decay;this.w=w;this.h=h;this.a=new Float32Array(w*h);this.b=new Float32Array(w*h);this.reset()}
 reset(){this.a.fill(0);this.t=0;this.r=seeded(2)}
 run(t,power){
  if(t<this.t-.001)this.reset();if(t-this.t>.35)this.t=t-.35;
  const {w,h,r}=this;
  for(;this.t<t;this.t+=.006){
   const p=power(this.t),mid=w/2,spread=w*.42*p,phase=this.t*60;
   if(p>0)for(let x=max(1,floor(mid-spread));x<min(w-1,mid+spread);x++){
    const e=(x-mid)/spread,v=(1.14-.7*e*e)*(.5+.5*noise(x*5+phase,phase*.7))*(.75+.3*r());
    for(let y=h-4;y<h;y++)if(this.a[y*w+x]<v)this.a[y*w+x]=v;
   }
   const {a,b}=this;
   for(let y=0;y<h-1;y++)for(let x=1;x<w-1;x++){
    const s=(y+1)*w+x+floor(r()*3)-1,s2=y<h-2?s+w:s;
    const v=a[s]*.5+a[max(0,s-1)]*.17+a[min(w*h-1,s+1)]*.17+a[min(w*h-1,s2)]*.16-r()*this.decay;b[y*w+x]=v>0?min(1.2,v):0;
   }
   b.fill(0,(h-1)*w);this.a=b;this.b=a;
  }
 }
 draw(b,cx,base,lo,keep){
  const {w,h,a}=this,x0=floor(cx-w/2),y0=floor(base-h);
  b.shade(x0+1,y0,x0+w-1,y0+h,P.fire,(i,j)=>keep&&!keep(i,j)?0:a[(j-y0)*w+i-x0]||0,lo,.1);
 }
}

// ---- 六招 ----  A：a＝距命中秒數；hx,hy 施術者腳底；ex,ey 目標腳底（單位為像素）
const ART={
 'lie-yan-jian-qi':{tint:'46,14,12',ranged:.2,paint(b,f,A,pool){ // 劍刃聚火 → 火焰劍氣飛斬 → 延燒
  const {a,t,hx,hy,ex,ey}=A,cy=ey-40;
  gather(f,hx+26,hy-28,a+.8,.5,P.fire,3,36,46);
  const lit=S((a+.72)/.2)*(1-S((a+.26)/.07));
  if(lit>0)for(let i=0;i<9;i++)shard(f,hx+16+i*3,hy-36+i*3.2,(9+5*sin(t*40+i*2))*lit+3,3.4,-.25+.2*sin(t*30+i),P.fire,1,i,INK.fire);
  if(a>0){
   const z=pool.blaze||(pool.blaze=new Blaze(150,112));z.run(a,v=>S(v/.1)*(1-S((v-.42)/.24)));
   const rim=(i,j)=>j<ey+9-11*((i-ex)/62)**2+noise(i*5,9)*4;z.draw(b,ex,ey+10,.26,rim);z.draw(f,ex,ey+11,.4,(i,j)=>rim(i,j)&&j>ey-20+noise(i*3,j*3+t*90)*26);
  }
  const go=(a+.28)/.28;
  if(go>0&&go<1.12){
   const x0=hx+22,cx=x0+(ex-x0-22)*min(go,1.1),grow=S(go*4+.3);
   f.shade(cx-70,cy-46,cx+32,cy+46,P.fire,(i,j)=>{
    const v=(j-cy)/(44*grow);if(abs(v)>=1)return 0;const q=1-v*v,u=cx+30*q**.5-i,L=(10+46*noise(i*2+t*420,j*3))*q;
    return u>0&&u<L?(1-u/L)**.75*1.1:0;
   },.1,.1);
  }
  b.outline(INK.fire);f.outline(INK.fire);
  if(go>0&&go<1.12)halo(b,hx+30+(ex-hx-44)*min(go,1.1),cy,54,P.fire,.6);
  if(a>=0)halo(b,ex,cy,112,P.fire,1-a/.3);
  sparks(f,3,90,ex,cy+10,a,200,P.fire,-30,.6);sparks(f,7,44,ex,ey,a-.2,130,P.fire,-60,.5,-2.6,-.5);
 }},
 'jing-lei-jue':{tint:'22,14,52',ranged:.2,paint(b,f,A){ // 烏雲壓頂 → 驚雷直落 → 電流纏身；追加雷只在真的觸發時出現
  const {a,t,ex,ey,extra}=A,cy=ey-40,k=S((a+.8)/.3)*(1-S((a-.5)/.3));
  if(k>0)b.shade(0,0,b.w,50,P.cloud,(i,j)=>{const n=noise(i*.8+t*26,j*2.2);return (30*k-j)/26+n*.95>.45?clamp(n*1.3-.12)*.57+.13:0},.1,.12);
  for(const [q,x] of [[-.62,ex*.3],[-.5,ex*.95],[-.38,ex*.6]])if(a>q&&a<q+.07)halo(b,x,12,62,P.bolt,.9,.4);
  const strikes=[[-.2,ex-56,2,b],[-.09,ex+50,2,b],[0,ex,6,f]];if(extra)strikes.push([.2,ex-28,3,f],[.29,ex+30,4,f]);
  for(let n=0;n<strikes.length;n++){
   const [at,x,wd,g]=strikes[n],q=a-at;if(q<0||q>(n===2?.24:.13))continue;
   const s=100+n*10+floor(q/.045),p=bolt(g,[[x+18,0],[x-14,ey*.3],[x+12,ey*.62],[x,ey+2]],s,max(1,floor(wd*(1-q*2.4))));
   for(const [i,m] of [[12,-1],[20,1],[28,-1],[36,1],[44,-1]])bolt(g,[p[i],[p[i][0]+m*18,p[i][1]+12],[p[i][0]+m*(30+i%9*2),p[i][1]+30]],s+i,1);
   halo(b,x,ey-6,48,P.bolt,.9,.5);ring(f,x,ey+3,10+q*240,P.bolt,4,.3,q*2);
  }
  if(a>0&&a<.7){
   const r=seeded(floor(t/.09)+1);
   for(let i=0;i<4;i++){const u=r()*TAU,v=r()*TAU;bolt(f,[[ex+cos(u)*46,cy+sin(u)*34],[ex+r()*32-16,cy+r()*32-16],[ex+cos(v)*48,cy+sin(v)*36]],floor(r()*999),1)}
  }
  if(a>=0){halo(b,ex,cy+6,124,P.bolt,1-a/.3);if(a<.7)ring(b,ex,ey+2,20+190*a,P.bolt,6,.28,a*1.5)}
  sparks(f,6,80,ex,ey-6,a,230,P.bolt,120,.55,-3.1,0);
 }},
 'han-shuang-feng-mai':{tint:'8,26,62',ranged:.15,paint(b,f,A){ // 寒氣貼地 → 霜沿經脈上身 → 冰晶封住；減速期間腳下留冰
  const {a,t,hx,ex,ey,held,w}=A,cy=ey-40,r=seeded(4);
  if(held){
   b.shade(ex-58,ey-13,ex+58,ey+15,P.ice,(i,j)=>{const n=noise(i*2,j*4);return hypot(i-ex,(j-ey-1)/.22)<56*(.75+n*.4)?.35+n*.6:0},.1);
   for(let i=0;i<5;i++)shard(f,ex-42+i*21,ey+8,11+r()*8,5+r()*2,(i-2)*.26,P.ice,1,40+i,INK.ice);
  }else{
   const m=1-S((a-.62)/.2),dir=ex>=hx?1:-1,x0=hx+18*dir,go=S((a+.62)/.5),reach=x0+(ex+58*dir-x0)*go,span=max(1,abs(ex-hx));
   if(a>-.62&&m>0)b.shade(min(x0,reach),ey-18,max(x0,reach),ey+24,P.ice,(i,j)=>{
    const n=noise(i*2,j*4),wide=6+9*min(1.1,abs(i-hx)/span),d=abs(j-ey-3)/wide;
    return d<(.6+.6*n)*clamp(abs(i-x0)/34)*clamp(abs(reach-i)/36)**.7*m?.3+n*.65:0;
   },.14);
   if(a>-.62&&a<.2)f.shade(min(x0,reach),ey-32,max(x0,reach)+8,ey+8,P.ice,(i,j)=>(noise(i*1.3-t*90,j*2.4)*1.5-.55-(ey-j)/60-clamp((abs(reach-i)-40)/80)-clamp(1-abs(reach-i)/26))*(1-S(a/.2)),.12);
   const steps=min(10,floor((span-60)/14));
   for(let i=0;i<steps;i++){const q=a+.55-i*.045;shard(i&1?f:b,hx+(36+i*14)*dir,ey+4+(i&1)*4,10+i*2.4,4+i*.3,.3*dir,P.ice,S(q/.07)*m,i,INK.ice)}
   for(let i=0;i<9;i++)shard(b,ex-72+i*18,ey-1,54+40*cos((i-4)*.33)+r()*18,10+r()*5,(i-4)*.15,P.ice,S((a+.02-abs(i-4)*.02)/.09)*m,20+i,INK.ice);
   for(let i=0;i<8;i++)shard(f,ex-66+i*19,ey+9,18+r()*20,7+r()*4,(i-3.5)*.24,P.ice,S((a-.03-abs(i-3.5)*.02)/.09)*m,40+i,INK.ice);
   if(a>-.02)halo(b,ex,cy,108,P.ice,.85*(1-S((a-.05)/.3)));
   sparks(f,8,70,ex,cy,a,150,P.ice,40,.5);
  }
  const g=seeded(12),power=held?.35:S((a+.1)/.15)*(1-S((a-.55)/.25)); // 飄霜
  for(let i=0;i<40;i++){const x=ex+(g()*2-1)*(held?46:80)+sin(t*3+i)*4,y=ey-96+(g()*96+t*34)%96,z=g()<.35?2:1;if(g()<power)f.dot(x,y,z,P.ice[5])}
 }},
 'jin-gang-hu-ti':{tint:'40,26,8',self:true,paint(b,f,A){ // 金光入體 → 金剛罩成形；護盾存在時罩子持續，受擊時亮起
  const {a,t,px,py,hy,held,recoil}=A,cx=px,cy=py-42;
  if(!held)gather(f,px,py-40,a+.85,.6,P.gold,13,40,66);
  const o=held?1:S((a+.28)/.28),soft=held?1:S((a-.35)/.4);if(o<=.03)return;
  const rx=54*o*(1+recoil*.04),ry=57*o*(1+recoil*.04),strong=clamp(1-soft*.62+recoil);
  for(let pass=0;pass<2;pass++)(pass?f:b).shade(cx-rx-3,cy-ry-3,cx+rx+3,cy+ry+3,P.gold,(i,j)=>{
   const x=(i-cx)/rx,y=(j-cy)/ry,d=hypot(x,y);if(d>1.02)return 0;
   const front=(j>cy+20&&d>.6)||d>.9;if(front!==!!pass)return 0;
   const g=atan2(y,x),wob=noise(i*2+t*30,j*2+t*70);let v=clamp(1-abs(d-.95)/.06)*(.6+.4*cos(g+2.2-t*3))*(.7+.3*strong);
   if(d<.92&&BAYER[(j&3)<<2|i&3]>.96-clamp((d-.45)*.8+(wob-.5)*.4)*strong)v=max(v,.6);
   return max(v,min(1,clamp(1-abs(d-.8)/.05)*clamp(1-abs(g+2.2)/.45)*1.5));
  });
  if(!held&&a>0){
   ring(b,px,hy+2,30+190*a,P.gold,6,.28,a*1.9);ring(b,px,hy+2,10+120*a,P.gold,4,.28,a*1.9);
   halo(b,cx,cy,94,P.gold,.7*(1-S(a/.5)));sparks(f,14,60,px,hy-20,a,170,P.gold,-40,.6);
  }
  if(recoil>.05)halo(b,cx,cy,86,P.gold,.6*recoil);
 }},
 'po-jun-jian-jue':{tint:'10,18,56',ranged:.3,paint(b,f,A){ // 七劍列陣 → 齊射破陣 → 決勝一斬
  const {a,hx,hy,ex,ey}=A,cy=ey-40;gather(f,hx+24,hy-34,a+.95,.4,P.steel,15,30,52);
  for(let i=0;i<7;i++){
   const q=S((a+.86-i*.025)/.14),go=clamp((a+.44-i*.045)/.12);if(q<=0)continue;
   const sx=hx-46+i*15,sy=max(20,hy-90-15*sin(i/6*PI)),tx=ex+(i-3)*5,ty=cy+(i-3)*7,an=atan2(ty-sy,tx-sx)+PI/2;
   if(go<1){
    const x=sx+(tx-sx)*go,y=sy+(ty-sy)*go;
    if(go>0)line(b,[[x,y],[x-sin(an)*60*go,y+cos(an)*60*go]],2,P.steel[4]);blade(f,x,y,36*q,an);
   }
   const z=a+.32-i*.045;if(z>0&&z<.12)star(f,tx,ty,24-z*140,P.steel,2.4);
  }
  for(const [a0,a1,r,at,tilt,wd,fade] of [[-2.3,1.2,62,-.2,.55,20,.12],[2.3,-1.1,58,-.1,.75,20,.12],[-2.4,1.9,82,-.03,.85,34,.2]]){
   const z=a-at;if(z>0)slash(f,ex-22,cy-4,r,a0,a1,S(z/.12)*1.15,S((z-fade)/.3),wd,r,tilt,P.steel);
  }
  f.outline(INK.steel);
  if(a>=0){halo(b,ex,cy,118,P.steel,1-a/.3);if(a<.15)star(f,ex,cy,80-a*260,P.steel,6);if(a<.6)ring(b,ex,ey+2,20+200*a,P.steel,6,.28,a*1.8)}
  sparks(f,21,36,ex,cy,a+.3,160,P.steel,40,.3);sparks(f,22,90,ex,cy,a,240,P.steel,30,.6);
 }},
 'hou-tu-zhen-ji':{tint:'34,20,12',ranged:.12,paint(b,f,A){ // 大地震裂 → 岩脈衝去 → 巨岩夾擊；護盾存在時腳邊留護身岩
  const {a,hx,hy,px,py,ex,ey,held,recoil}=A,me=1-S((a-.62)/.2);
  const ward=held?1:S((a-.1)/.2);
  if(ward>0)for(const [x,W,H,g] of [[-38,11,22,b],[-14,9,17,b],[30,12,25,b],[-30,9,12,f],[6,10,10,f],[36,9,13,f]])rock(g,px+x,hy+(g===f?9:-2),W,H*(1+recoil*.3),x*.002,ward,120+x);
  if(held){if(recoil>.4)dust(f,px,hy+8,44,12,(1-recoil)*.5,5,.4);return}
  const dir=ex>=hx?1:-1,span=abs(ex-hx);
  if(a>-.05&&me>.1)for(let i=0;i<9;i++){
   const g=seeded(i+1),u=i/9*TAU+.2,L=(26+70*S(a/.2))*(.8+.3*sin(i*4)),p=[[ex,ey+4]];
   for(const q of [.35,.7,1])p.push([ex+cos(u+(g()-.5)*.5)*L*q,ey+4+sin(u+(g()-.5)*.5)*L*q*.26]);line(b,p,3,P.earth[1]);line(b,p,1,P.earth[0]);
  }
  const n=max(1,min(9,floor((span-70)/20)));
  for(let i=0;i<n;i++){const q=a+.42-i*.38/n,x=hx+(42+i*(span-84)/max(1,n-1))*dir;if(q>0){rock(f,x,ey+7,9+i*.8,15+i*3,.2*dir,S(q/.07)*(1-S((q-.32)/.16)),90+i);dust(f,x,ey+9,15,9,q,i+1,.42)}}
  for(const [x,W,H,l] of [[-62,20,66,.22],[62,21,72,-.22],[-30,17,84,.08],[32,18,80,-.08]])rock(b,ex+x,ey+2,W,H,l,S((a+.03)/.09)*me,60+x);
  dust(b,ex,ey,100,66,a-.02,4,.8);
  for(const [x,W,H,l] of [[-58,17,30,.2],[-20,15,20,.05],[18,16,18,-.05],[57,18,32,-.2]])rock(f,ex+x,ey+11,W,H,l,S((a-.01)/.09)*me,180+x);
  dust(f,ex,ey+12,92,26,a,3,.65);dust(f,ex,ey+12,90,28,a-.6,6,.3);
  if(a>0){
   const r=seeded(9+role*131);
   for(let i=0;i<26;i++){
    const u=-.25-r()*2.65,v=90+r()*130,x=ex+cos(u)*v*a,y=ey-14+sin(u)*v*a*1.5+250*a*a,s=2.5+r()*6;if(y>ey+8)continue;
    const c=cos(a*8+i),e=sin(a*8+i),q=f.box(x-s*1.5,y-s*1.5,x+s*1.5,y+s*1.5);if(!q)continue;
    for(let j=q[1];j<q[3];j++)for(let k=q[0];k<q[2];k++){
     const X=k-x,Y=j-y,m=max(abs(X*c-Y*e),abs(X*e+Y*c)*1.2);if(m<s)f.d[j*f.w+k]=m>=s-1?INK.earth:P.earth[X+Y<-1?4:X+Y>s*.6?1:2];
    }
   }
  }
 }}
};

// ---- 接回既有戰鬥繪圖介面 ----
const pools=new Map();
function pool(id){let p=pools.get(id);if(!p){if(pools.size>7)pools.delete(pools.keys().next().value);pools.set(id,p={back:new Layer(),front:new Layer(),key:''})}return p}
function painter(id,hit,element){
 const art=ART[id];
 return function(c,index,t,front,arena){
  const a=t-hit,held=!!arena.persistent;if(!held&&a>.9)return;
  const p=pool(id+(element||'')+(held?'@':'')),key=index+'|'+t+'|'+arena.sx+'|'+arena.tx+'|'+arena.ty+'|'+arena.px+'|'+arena.width;
  if(p.key!==key){
   const w=Math.ceil(arena.width/TEXEL),h=Math.ceil(arena.height/TEXEL),n=v=>(v||0)/TEXEL,px=n(arena.px??arena.sx),py=n(arena.py??arena.sy);
   p.key=key;role=index;p.back.begin(w,h);p.front.begin(w,h);
   art.paint(p.back,p.front,{a,t,w,h,held,recoil:arena.recoil||0,extra:arena.bonusLightning,cut:arena.gaugeCut,execute:arena.execute,purge:arena.purge,unity:arena.unityCount,capped:arena.counterCapped,hitAge:arena.counterAge??-1,critical:arena.critical,dodged:arena.dodged,reflected:arena.reflected,last:arena.lastCounter,element,sx:n(arena.sx),hx:art.self?px:n(arena.px??arena.sx),hy:n(arena.sy),px,py,ex:n(arena.tx),ey:n(arena.ty)},p);
   p.back.commit();p.front.commit();
  }
  c.save();
  if(!front&&!held&&!art.nodim){ // 出招時全場微暗，讓色彩跳出來
   const dim=S((a+.8)/.25)*(1-S((a-.4)/.4));if(dim>0){c.fillStyle='rgba('+art.tint+','+(.42*dim).toFixed(3)+')';c.fillRect(0,0,arena.width,arena.height)}
  }
  (front?p.front:p.back).blit(c);c.restore();
 };
}
const ROLES=['guardian','berserker','shadow','dao','iron','sword','chain','spirit','cloud'];
// 把一招換成像素版：art.paint 畫面、art.ranged 只踏前一步、art.pose 自訂站位、art.foe／art.me 畫在目標或施術者身上的魂影、殘影或裂痕。
function register(id,host,art){
 ART[id]=art;
 for(const role of ROLES)for(const element of art.elements||[undefined]){
  const route=root[host]?.route('shared/'+id+'/'+role,element);if(!route)continue;
  const pose=route.heroPose,step=art.ranged,hit=route.hit;
  route.paint=painter(id,hit,element);route.forge=id;
  if(art.pose)route.heroPose=(index,t,gap,unit)=>art.pose(index,t-hit,gap,unit);
  // 隔空出手的招式只踏前一步，不再衝到敵人身上。
  else if(step)route.heroPose=(index,t,gap,unit)=>{const p=pose(index,t,gap,unit);return {...p,dx:min(max(0,p.dx),gap*step),lift:min(p.lift,22*unit),flip:1}};
 }
}
// 絕招與職業機制：施放畫面接在職業路由上；art.live 畫受擊、消耗次數時仍在場的守紋、金鐘、鎖鏈等。
function ultimate(id,art){
 const offensive=id==='sage_lance',route=root.PixelProfessionArt?.route(offensive?'sage_revelation':id,offensive);if(!route)return;
 ART[id]=art;route.forge=id;
 if(art.paint){const paint=painter(id,route.hit);route.paint=art.under?(c,index,t,front,arena)=>{if(!front)art.under(c,index,t,arena);paint(c,index,t,front,arena)}:paint}
 if(!art.live)return;
 route.live=function(c,index,raw,front,arena){
  const p=pool(id+'@'),time=arena.time??raw,n=v=>(v||0)/TEXEL,key=time+'|'+raw+'|'+arena.sx+'|'+arena.sy+'|'+arena.tx+'|'+arena.width+'|'+arena.value;
  if(p.key!==key){
   p.key=key;role=index;const w=Math.ceil(arena.width/TEXEL),h=Math.ceil(arena.height/TEXEL);p.back.begin(w,h);p.front.begin(w,h);
   art.live(p.back,p.front,{t:time,time,raw,w,h,n:arena.value||0,extra:arena.extra,counter:arena.counter,since:arena.since??9,recent:arena.recent??9,arena,px:n(arena.sx),hy:n(arena.sy),ex:n(arena.tx),ey:n(arena.ty)},p);
   p.back.commit();p.front.commit();
  }
  c.save();(front?p.front:p.back).blit(c);c.restore();
 };
}
// 被動：九職業共用一套畫面，時間點各依原路由；art.me／art.foe 畫在主角或敵人的輪廓上，art.move 決定主角位移。
let mine=[],theirs=[];
function passive(id,art){
 for(const role of ROLES){
  const route=root.PixelInsightArt?.route('shared/'+id+'/'+role);if(!route)continue;
  const hit=route.hit;route.forge=id;
  if(art.move)route.move=(a,unit,room)=>{const m=art.move(a,room/unit);return m&&{passivePose:true,dt:a,opacity:1,frame:m.frame||0,dx:(m.dx||0)*unit,lift:(m.lift||0)*unit,echoes:m.echoes?.map(([x,y,k])=>[x*unit,y*unit,k])}};
  route.live=route.paint=function(c,index,t,front,arena){
   const a=t-hit,held=arena.hold||arena.charged||arena.ready||arena.stacks||arena.spent>=0;if(!held&&a>.9)return;
   const p=pool('passive/'+id),n=v=>(v||0)/TEXEL,time=arena.time??t,key=[index,t,time,arena.sx,arena.sy,arena.tx,arena.width,arena.spent,arena.stacks].join('|');
   const A={a,t,time,w:Math.ceil(arena.width/TEXEL),h:Math.ceil(arena.height/TEXEL),px:n(arena.sx),hy:n(arena.sy),ex:n(arena.tx),ey:n(arena.ty)};
   if(p.key!==key){p.key=key;role_(index);p.back.begin(A.w,A.h);p.front.begin(A.w,A.h);art.paint(p.back,p.front,A,arena,max(0,arena.sx-43));p.back.commit();p.front.commit()}
   if(!front){if(art.me)mine.push(...art.me(A,arena).map(g=>({...g,time})));if(art.foe)theirs.push(...art.foe(A,arena).map(g=>({...g,time})))}
   c.save();(front?p.front:p.back).blit(c);c.restore();
  };
 }
}
const role_=i=>{role=i%9};
const HOST={'lie-yan-jian-qi':'PixelLieyanArt','jing-lei-jue':'PixelJingleiArt','han-shuang-feng-mai':'PixelHanshuangArt','jin-gang-hu-ti':'PixelJingangArt','po-jun-jian-jue':'PixelPojunArt','hou-tu-zhen-ji':'PixelHoutuArt'};
for(const id in HOST)register(id,HOST[id],ART[id]);
// 灼燒期間的餘火：強度跟著每次灼燒結算跳動。
if(root.PixelLieyanArt){
 const flame={back:new Layer(),front:new Layer(),blaze:new Blaze(96,58,.034),state:null,time:-1};
 root.PixelLieyanArt.drawBurn=function(c,state,x,y,height,time,front){
  const unit=height/102;if(!(unit>0))return;const q=flame,W=100,H=70;
  const rim=(i,j)=>j<H-2-9*((i-W/2)/34)**2+noise(i*5,9)*3;
  if(q.state!==state){q.state=state;q.blaze.reset()}
  if(q.time!==time){
   q.time=time;const age=max(0,(time-state.started)/1000),pulse=exp(-max(0,time-state.pulse)/260);
   q.back.begin(W,H);q.front.begin(W,H);q.blaze.run(age,()=>.62+.3*pulse);
   q.blaze.draw(q.back,W/2,H-6,.32,rim);q.back.outline(INK.fire);
   q.blaze.draw(q.front,W/2,H-1,.44,(i,j)=>rim(i,j)&&j>H-20+noise(i*4,j*4+age*70)*12);q.front.outline(INK.fire);
   q.back.commit();q.front.commit();
  }
  c.save();c.translate(x-W/2*TEXEL*unit,y-(H-8)*TEXEL*unit);c.scale(unit,unit);(front?q.front:q.back).blit(c);c.restore();
 };
}

// ---- 身體狀態：結霜與鍍金直接染在角色身上 ----
const skin=document.createElement('canvas'),sc=skin.getContext('2d');
const MERIDIAN=[[[-.36,.6],[-.2,.5],[0,.62],[.2,.55],[.38,.7]],[[-.2,.5],[-.22,.26],[-.18,.03]],[[0,.62],[.02,.34],[-.04,.08]],[[.2,.55],[.24,.3],[.32,.05]]];
function body(c,kind,x,y,size,k,progress,draw){
 if(!(k>0))return;const m=c.getTransform(),scale=m.a||1,W=size*2.2,H=size*1.35,px=max(1,size/102*TEXEL);
 const w=Math.ceil(W*scale),h=Math.ceil(H*scale);if(!w||!h)return;if(skin.width!==w||skin.height!==h){skin.width=w;skin.height=h}
 const place=()=>sc.setTransform(scale,0,0,scale,(W/2-x)*scale,(H*.92-y)*scale);
 sc.setTransform(1,0,0,1,0,0);sc.globalCompositeOperation='source-over';sc.globalAlpha=1;sc.clearRect(0,0,w,h);place();draw(sc);
 sc.setTransform(scale,0,0,scale,W/2*scale,H*.92*scale);
 const ice=kind==='ice';sc.globalCompositeOperation='source-atop';sc.globalAlpha=1;sc.fillStyle=ice?'rgba(70,160,220,.55)':'rgba(240,180,50,.5)';sc.fillRect(-W/2,-H,W,H*1.2);
 sc.globalCompositeOperation='screen';sc.fillStyle=ice?'rgba(36,66,88,1)':'rgba(66,42,4,1)';sc.fillRect(-W/2,-H,W,H*1.2);
 if(ice){ // 經脈逐段亮起再被霜封住
  sc.globalCompositeOperation='source-over';sc.fillStyle='#f4ffff';
  for(const path of MERIDIAN)path.forEach(([u,v],i)=>{
   if(progress<i*.16)return;const r=px*2.5,sx=u*size,sy=-v*size;sc.fillRect(floor((sx-r)/px)*px,floor((sy-r)/px)*px,r*2,r*2);
   if(i){const [u0,v0]=path[i-1];for(let q=0;q<=1;q+=.05)sc.fillRect(floor((u0+(u-u0)*q)*size/px)*px,floor(-(v0+(v-v0)*q)*size/px)*px,px*2,px*2)}
  });
 }
 sc.globalCompositeOperation='destination-in';place();draw(sc);
 // 由腳往上爬，邊緣是像素階梯
 c.save();c.globalAlpha*=k;const p=ice?S((progress-.1)/.9):S(progress),top=H*1.05*p,step=px*3,smooth=c.imageSmoothingEnabled;c.beginPath();
 for(let i=-W/2;i<W/2;i+=step){const e=p>=1?H:max(0,top-noise(i/px*3+300,40)*size*.3*(1-p));c.rect(x+i,y+H*.08-e,step+.5,e)}
 c.clip();c.imageSmoothingEnabled=true;c.drawImage(skin,x-W/2,y-H*.92,W,H);c.imageSmoothingEnabled=smooth;c.restore();
}
// 目標的魂影：同一個姿勢染成單色，可離開身體。
function ghost(c,x,y,size,g,draw){
 if(!(g.k>0))return;const m=c.getTransform(),scale=m.a||1,W=size*2.2,H=size*1.35,w=Math.ceil(W*scale),h=Math.ceil(H*scale);if(!w||!h)return;
 if(skin.width!==w||skin.height!==h){skin.width=w;skin.height=h}
 sc.setTransform(1,0,0,1,0,0);sc.globalAlpha=1;sc.globalCompositeOperation='source-over';sc.clearRect(0,0,w,h);
 const place=()=>sc.setTransform(scale,0,0,scale,(W/2-x)*scale,(H*.92-y)*scale);
 if(g.clip){const u=max(1,size/102*TEXEL);sc.setTransform(scale,0,0,scale,W/2*scale,H*.92*scale);g.clip(sc,size,u);sc.globalCompositeOperation='destination-in';place();draw(sc)}
 else if(g.cracks){ // 護甲裂痕：由中央往外裂，只留在身體範圍內
  const u=max(1,size/102*TEXEL);sc.setTransform(scale,0,0,scale,W/2*scale,H*.92*scale);
  for(let n=0;n<7;n++){
   const r=seeded(n+3);let a=n/7*TAU+r()*.6,px=0,py=-size*.42;
   for(let i=0;i<5&&i/5<g.cracks;i++){
    const L=size*(.07+.07*r()),nx=px+cos(a)*L,ny=py+sin(a)*L;a+=(r()-.5)*1.5;
    for(let q=0;q<1;q+=.07){const X=floor((px+(nx-px)*q)/u)*u,Y=floor((py+(ny-py)*q)/u)*u;sc.fillStyle=g.color||'#ffe9b0';sc.fillRect(X-u,Y-u,u*3,u*2);sc.fillStyle='#1c0f12';sc.fillRect(X,Y,u*2,u*2)}
    px=nx;py=ny;
   }
  }
  sc.globalCompositeOperation='destination-in';place();draw(sc);
 }else{
  place();draw(sc);sc.setTransform(1,0,0,1,0,0);sc.globalCompositeOperation='source-atop';sc.fillStyle=g.color||'rgba(120,214,240,.72)';sc.fillRect(0,0,w,h);
  if(g.gone){sc.globalCompositeOperation='destination-out';const u=max(1,round2(size/102*TEXEL*2*scale));sc.fillStyle='#000';for(let j=0;j<h;j+=u)for(let i=0;i<w;i+=u)if(noise(i/u*6,j/u*6)<g.gone*1.15)sc.fillRect(i,j,u,u)}
 }
 c.save();c.globalAlpha*=min(1,g.k);const z=g.grow||1;c.drawImage(skin,x-W*z/2+(g.dx||0)*size,y-H*.92*z+(g.dy||0)*size,W*z,H*z);c.restore();
}
const round2=v=>Math.max(1,Math.round(v));
function coat(playing,held,id,time){
 const clip=playing.findLast(p=>p.dungeon?.forge===id&&!p.targetIndex);
 if(clip){const a=(time-clip.start)/1000-clip.dungeon.hit,ice=id==='han-shuang-feng-mai';if(a<.9)return ice?[held?max(.5,1-S((a-.5)/.35)*.5):1-S((a-.5)/.35),clamp((a+.24)/.3)]:[held?max(.3,1-S((a-.4)/.4)*.7):1-S((a-.4)/.4),clamp((a+.45)/.4)]}
 return held?[id==='han-shuang-feng-mai'?.5:.3,1]:null;
}
root.PixelForge={
 foe(c,playing,atb,time,x,y,size,draw){const k=coat(playing,atb?.activeFrost?.(),'han-shuang-feng-mai',time);if(k&&k[1]>0)body(c,'ice',x,y,size,k[0],k[1],draw);
  let cracked=false;for(const g of theirs.splice(0))if(abs(g.time*1000-time)<1)ghost(c,x,y,size,g,draw);
  for(const p of playing){
   const art=!p.targetIndex&&!p.persistent&&ART[p.dungeon?.forge];if(!art?.foe)continue;
   const a=(time-p.start)/1000-p.dungeon.hit;if(a>.9)continue;
   for(const g of art.foe(a)){cracked=cracked||g.cracks;ghost(c,x,y,size,g,draw)}
  }
  if(!cracked&&atb?.activeFracture?.()?.art?.forge)ghost(c,x,y,size,{k:.85,cracks:1},draw);
 },
 hero(c,playing,atb,time,x,y,size,draw){const s=atb?.activeShield?.(),k=coat(playing,s?.art?.forge==='jin-gang-hu-ti',"jin-gang-hu-ti",time);if(k&&k[1]>0)body(c,'gold',x,y,size,k[0],k[1],draw);
  for(const g of mine.splice(0))if(abs(g.time*1000-time)<1)ghost(c,x,y,size,g,draw);
  for(const p of playing){ // 施術者身上的殘影與裂痕
   const art=!p.targetIndex&&!p.persistent&&ART[p.dungeon?.forge];if(!art?.me)continue;
   const a=(time-p.start)/1000-p.dungeon.hit;if(a<=.9)for(const g of art.me(a))ghost(c,x,y,size,g,draw);
  }
 },
 has:command=>command?.kind==='skill'&&Object.hasOwn(ART,command.skill?.id||'')||command?.kind==='ultimate'&&!!command.profession,
 owns(id,key){
  const atb=root.PixelATB?.current;
  if(id===0&&(key==='shield'||key==='resist'||key==='counter')){ // 職業護盾與絕招的守紋、金鐘、鎖陣、天幕已自己畫出防護
   const v=typeof gameState==='undefined'?null:gameState.player,c=v?.classCombat,w=v?.classShields||{};
   if(Object.values(w).some(n=>n>0)||c?.counterStance?.hits>0||c?.incomingReductions?.some(r=>r.hits>0&&(r.source==='guardian_domain'||r.source==='bulwark_immortal')))return true;
  }
  return id===0&&key==='shield'?!!(atb?.activeShield?.()?.art?.forge||atb?.activeReactive?.()?.art?.forge||atb?.activeWard?.()?.art?.forge):id===0&&key==='counter'?!!atb?.activeReactive?.()?.art?.forge:id===0&&key==='evade'?!!atb?.activeWind?.()?.art?.forge:id!==1?false:key==='fire'?!!atb?.activeFlame?.(performance.now()):
   key==='defenseDown'?!!atb?.activeFracture?.()?.art?.forge:key==='attackDown'?!!atb?.activeVines?.()?.art?.forge:false;
 },
 get skills(){return Object.keys(ART)},register,ultimate,passive,painter,TEXEL,
 kit:{tint,P,INK,S,clamp,hex,seeded,noise,Layer,Blaze,BAYER,veil,halo,ring,slash,shard,line,bolt,sparks,gather,star,dust,rock,blade}
};
})(window);
