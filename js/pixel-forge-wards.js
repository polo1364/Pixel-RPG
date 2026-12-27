// 像素版特效 P02：九職業主動技（護身、回復、反擊與歸一）。畫面設計見 docs/pixel-vfx-batches.csv。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.motes)return;
const {tint,P,INK,S,clamp,hex,seeded,noise,BAYER,veil,halo,ring,shard,line,sparks,gather,dust,lerp,rays,lens,wave,motes,chips}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,exp}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const pal=s=>s.split(' ').map(hex);
P.spring=pal('0e3428 1a6044 2e9c58 68d470 b0f48c e8ffc4 ffffff');
P.water=pal('0c2448 164a80 2a7cc0 54b0e4 94dcf8 d4f6ff ffffff');
P.xuan=pal('0a0c16 1a2032 2e3a54 4c607e 7c98b8 b8d4ec f4fbff');
P.wind=pal('123038 1e5a60 3c9490 74ccb8 b4f0d8 e8fff4 ffffff');
P.mind=pal('1a1440 34287c 5a48b8 8c7ce4 c0b4fc e8e4ff ffffff');
P.air=pal('2a3450 4c5c84 7c90b8 b0c4dc d8e6f2 f4faff ffffff');
P.fate=pal('3a0c1c 7c1830 c43840 f47858 ffb888 ffe8c8 ffffff');
P.force=pal('2a1c3c 5c3a58 a0604c e09850 ffcc78 fff0b8 ffffff');
P.void=pal('08060e 181428 34304c 6c6888 b0acc8 e8e6f4 ffffff');

// 沿曲線流動的光帶：尾細頭亮，曲線第三個值決定在角色前或後
function ribbon(b,f,curve,u0,u1,wd,p,n=60){
 if(u1-u0<.01||wd<.5)return;const q=[];let last=null,len=0;
 for(let i=0;i<=n;i++){ // 取樣點之間補滿，光帶才不會斷成一點一點
  const v=i/n,c=curve(lerp(u0,u1,v)),k=last?max(1,Math.ceil(max(abs(c[0]-last[0]),abs(c[1]-last[1])))):1;
  for(let m=1;m<=k;m++){const e=m/k,V=(i-1+e)/n;if(last||m===k)q.push([last?lerp(last[0],c[0],e):c[0],last?lerp(last[1],c[1],e):c[1],c[2]?f:b,max(1,Math.round(wd*min(1,.15+V*1.3)*Math.sqrt(clamp((1-V)*6)))),clamp(V)])}
  if(last)len+=hypot(c[0]-last[0],c[1]-last[1]);last=c;
 }
 if(len<wd*7)for(const o of q)o[3]=max(1,Math.round(o[3]*len/wd/7)); // 剛冒出頭時先細後粗，不出現方塊
 for(const [x,y,g,w,v] of q)g.dot(x-w/2-1,y-w/2-1,w+2,p[v<.4?1:2]);
 for(const [x,y,g,w,v] of q)g.dot(x-w/2,y-w/2,w,p[v<.3?3:v<.65?4:5]);
 for(const [x,y,g,w,v] of q)if(w>2&&v>.35)g.dot(x-.5,y-.5,1,p[6]);
}
const gone=wear=>1-clamp((wear-.35)/.75); // 磨損值換成整體淡出的程度
function ellipse(g,x,y,rx,ry,p,wd,k=1,wear=.4){ // 直立的衝擊圈
 if(k<=0||rx<1||gone(wear)*min(1,k*1.6)<.09)return;p=tint(p,gone(wear)*min(1,k*1.6));k=max(k,.9);wear=min(wear,.2);const m=wd/min(rx,ry);g.shade(x-rx*(1+m)-1,y-ry*(1+m)-1,x+rx*(1+m)+1,y+ry*(1+m)+1,p,(i,j)=>{const v=1-abs(hypot((i-x)/rx,(j-y)/ry)-1)/m;return v>0?v*k*1.1-noise(i*2,j*3)*wear:0});
}
function arc(b,f,x,y,r,sq,a0,a1,wd,p,k=1){ // 等寬弧線，前半圈在角色前
 if(k<.09)return;p=tint(p,k*1.6);const n=max(4,floor(abs(a1-a0)*r*1.3));for(let i=0;i<=n;i++){const an=a0+(a1-a0)*i/n,e=min(i,n-i)<3?1:wd,g=sin(an)>0?f:b;g.dot(x+cos(an)*r-e/2,y+sin(an)*r*sq-e/2,e,p[k>.8?6:k>.5?5:k>.25?4:3])}
}

// ---- 回春術：腳下春草抽長，綠意由下而上流過全身，傷口處發芽 ----
function grass(g,x,y,L,lean,p){
 if(L<3)return;const n=floor(L);
 for(let i=0;i<=n;i++){const u=i/n;g.dot(x+lean*L*u*u-2,y-L*u*(1-.18*abs(lean)*u)-1,u<.6?5:3,INK.wood)}
 for(let i=0;i<=n;i++){const u=i/n,X=x+lean*L*u*u-1,Y=y-L*u*(1-.18*abs(lean)*u);g.dot(X,Y,u<.55?3:u<.85?2:1,p[min(5,1+floor(u*4.6))]);if(u>.2&&u<.8)g.dot(X,Y,1,p[min(6,3+floor(u*3))])}
}
function fern(b,f,x,y,h,turn,L,grow,p){ // 末端捲起的嫩芽
 if(grow<=.02)return;const pts=[];let X=x,Y=y,H=h;for(let i=0;i<=70;i++){pts.push([X,Y]);const v=i/70;X+=cos(H)*L/70;Y+=sin(H)*L/70;H+=turn*(.006+.17*v**2.6)}
 ribbon(b,f,u=>{const q=pts[min(70,floor(u*70))];return [q[0],q[1],true]},0,min(1,grow),5,p,70);
 for(let i=22;i<52;i+=13)if(i/70<grow-.1){const [u,v]=pts[i],[s,t]=pts[i+1],an=atan2(t-v,s-u)+PI/2;shard(f,u,v,10,3.4,an+(i%2?.9:-.9),p,S((grow-i/70)*5),i,INK.wood)}
}
F.register('hui-chun-shu','PixelHuichunArt',{tint:'8,30,22',self:true,paint(b,f,A){
 const {a,t,px,py,hy}=A,cy=py-42,out=1-S((a-.5)/.32);
 for(let i=0;i<44;i++){ // 春草由腳下一圈圈往外長
  const an=i*2.4,r=16+i*1.75,s=sin(an),x=px+cos(an)*r,y=hy+3+s*r*.27,k=S((a+.68-r*.0062)/.2)*out;
  grass(s>0?f:b,x,y,(13+i*7%16)*(s>0?.85:1.5)*k,cos(an)*.42+sin(t*5+i)*.1,i%3?P.spring:P.wood);
 }
 for(let n=0;n<3;n++){const z=(a+.55-n*.07)/.62;if(z>0&&z<1.7)ribbon(b,f,u=>{const an=u*TAU*1.7+n*TAU/3+1;return [px+cos(an)*(34-9*u),py+6-u*104+sin(an)*8,sin(an)>0]},max(0,z-.7),min(1,z),5,tint(n===1?P.gold:P.spring,(1.7-z)*3),120)}
 if(a>-.5&&a<0){halo(b,px,hy,70,P.spring,.8*S((a+.5)/.4),.5);motes(b,121,20,px,hy,60,10,a+.5,.5,P.spring,90)}
 if(a<-.02)return;
 const m=1-S((a-.3)/.45);
 veil(b,px-56,2,px+56,hy+8,P.spring,(i,j)=>{const u=abs(i-px)/50;return (1-u)*(.95+.16*sin(i*.33+sin(j*.03+a*9)*1.3)+.1*sin(j*.06+a*40))*m*(j>hy?.5:1)*clamp((j+30)/70)});
 for(let n=0;n<6;n++){const s=n&1?1:-1,q=n>>1;fern(b,f,px+s*(20+q*17),hy+3,-PI/2+s*(.05+q*.2),s*(1.15-q*.1),112-q*17,S((a-q*.025)/.24)*(1-S((a-.52)/.28)),q&1?P.wood:P.spring)}
 for(const [i,x,y,d] of [[0,-13,-56,-.3],[1,11,-40,.3],[2,-6,-24,-.1]]){const k=S((a-.03-i*.06)/.14)*out;if(k>.1){halo(f,px+x,py+y,15,P.spring,.8*(1-S((a-.2)/.3)));line(f,[[px+x,py+y],[px+x+d*9*k,py+y-9*k]],2,P.spring[4]);for(const s of [-1,1])shard(f,px+x+d*9*k,py+y-8*k,14,4.4,s*.95+d,P.spring,k,i,INK.wood)}}
 rays(b,px,cy,165,P.spring,1-a/.45,16,a*.7);wave(b,px,hy+4,150,P.spring,a,.5);wave(b,px,hy+4,104,P.gold,a-.08,.44);
 halo(b,px,cy,124,P.spring,1-a/.5);motes(f,122,34,px,hy-6,72,18,a,.82,P.spring,130);motes(f,123,20,px,hy-10,66,20,a-.04,.8,P.wood,115,'leaf');
 sparks(f,124,44,px,hy-6,a,190,P.spring,-70,.6,-2.7,-.45);
}});

// ---- 清心訣：清水當頭淌下，把身上的黑濁洗落流走 ----
F.register('qing-xin-jue','PixelQingxinArt',{tint:'8,18,42',self:true,paint(b,f,A){
 const {a,t,px,py,hy}=A,top=py-86,go=clamp((a+.5)/.3),end=S((a-.24)/.3),wash=lerp(top-6,hy+4,S((a+.2)/.34)),base=hy+3;
 for(let n=0;n<6;n++){ // 黑濁：完整的煙帶繞身，被水面往下推走，不碎成塊
  const y0=top+16+n*14,y=max(y0,wash),k=S((a+.9-n*.03)/.3)*clamp((base-y+4)/16);if(k<.09)continue;
  const p=tint(P.evil,k),r=27+n*7%5*3,q=t*1.7+n*2.2;
  ribbon(b,f,u=>{const an=q+u*3.6;return [px+cos(an)*r,min(base,y+sin(an)*8+sin(u*5+n)*3),sin(an)>0]},0,1,7-n%3,p,60);
 }
 for(let n=0;n<2;n++){const z=(a-.02-n*.1)/.55;if(z>0&&z<1){const R=22+118*(1-(1-z)**2);ellipse(b,px,hy+6,R,R*.27,tint(P.evil,(1-z)*1.5),3*(1-z)+1.2,.62,0)}} // 濁水貼地流走
 const w=12*(1-end),flow=(i,j)=>.5+.25*sin(i*.75+sin(j*.035+a*21)*1.6)+.25*sin(j*.07-a*62+i*.2); // 平滑水紋
 if(go>0&&w>.8){ // 水柱：實心、邊緣連續
  const y1=lerp(-10,top+8,go*go),p=tint(P.water,(1-end)*2);
  f.shade(px-20,0,px+20,y1,p,(i,j)=>{const W=w*(1+.09*sin(j*.06-a*50))*Math.sqrt(clamp((y1-j)/(go<1?30:5)+.02)),u=abs(i-px)/W;return u<1?1.05-u*.78+(flow(i,j)-.5)*.3*(1-u):0},.05);
 }
 if(go>=1&&end<1&&wash>top+8){ // 水由頭頂分開，貼著身形淌下
  const X=j=>{const v=clamp((j-top)/(base-top));return w*.9+(33-w*.9)*sin(min(1,v*1.7)*PI/2)+v*v*8},y1=min(base,wash);
  veil(f,px-46,top+3,px+46,y1,P.water,(i,j)=>{const R=X(j),e=abs(i-px)/R;return e<1?(.06+.16*flow(i,j)+.5*e**6)*(1-end)*clamp((base-j)/14):0});
 }
 if(a<0)return;
 const z=a/.62;
 if(z<1){ // 水冠：前後兩片相連的水幕，先升起再落回地面
  const H=74*sin(PI*z**.62),r0=24+56*(1-(1-z)**2),ry=r0*.3,p=tint(P.water,(1-z)*4);
  const sheet=(i,j,front)=>{const q=clamp((base-j)/80),R=r0*(1+.55*q*q+.12*q),u=(i-px)/R;if(abs(u)>=1)return null;const s=Math.sqrt(1-u*u),th=Math.asin(u),y=base+(front?ry*s:-ry*s),h=H*(front?.36:1)*(.52+.48*min(1,(1-abs(u))*7)*(.5+.5*cos(th*(front?11:13)+(front?.6:0)))**1.2);return j<=y&&j>=y-h?[(j-y+h),(y-j)/max(1,h),th]:null};
  const x=r0*1.7+2,y0=base-H-ry-2;
  b.shade(px-x,y0,px+x,base,p,(i,j)=>{const c=sheet(i,j,false);return c?c[0]<2?.95:c[0]<5?.74:.4+.22*c[1]+.07*sin(c[2]*26):0},.05);
  f.shade(px-x,y0,px+x,base+ry+1,p,(i,j)=>{const c=sheet(i,j,true);return c?c[0]<2?.95:c[0]<4?.74:.46+.2*c[1]+.07*sin(c[2]*22):0},.05);
  for(let i=0;i<16;i++){const s=i&1?1:-1,k=(i*5%16)/16,v=clamp((a-k*.05)/.58),x1=px+s*(14+(26+k*96)*v),y1=base-20-(150+i*7%16*9)*v+(190+i%3*30)*v*v,e=2.6-i%3*.5;if(v>0&&y1<base)f.shade(x1-e-1,y1-e*1.3-1,x1+e+1,y1+e*1.3+1,p,(q,m)=>1.25-hypot((q-x1)/e,(m-y1)/e/1.25)*.75,.02)} // 水珠
 }
 for(let n=0;n<3;n++)wave(b,px,hy+4,168-n*34,n===1?P.ice:P.water,a-n*.09,.5);
 for(let n=0;n<2;n++){const q=(a-.02-n*.12)/.5;if(q>0&&q<1){const R=22+112*(1-(1-q)**2);ellipse(b,px,py-60,R,R*.34,tint(P.holy,(1-q)*1.4),1.3,.9,0)}} // 清磬般的一圈漣漪
 rays(b,px,py-50,150,P.ice,.8*(1-a/.42),12,.26);halo(b,px,py-44,122,P.water,1-a/.5);
}});

// ---- 玄甲反震：黑鐵甲片逐片扣上，受擊時把衝擊震回去 ----
function plate(g,x,y,r,q,p,lit,k=1,spin=0){ // 六角甲片：倒角、內凹、中央鉚釘；q 為側轉後的寬度
 if(k<=.08||q<.12)return;p=tint(p,k);const ice=tint(P.ice,k),c0=cos(spin),s0=sin(spin),R=r+2,B=g.box(x-R*1.2,y-R*1.2,x+R*1.2,y+R*1.2);if(!B)return;const {d,w}=g;
 for(let j=B[1];j<B[3];j++)for(let i=B[0];i<B[2];i++){
  const u0=i-x,v0=j-y,u=(u0*c0+v0*s0)/q,v=v0*c0-u0*s0,m=max(abs(u)*.866+abs(v)*.5,abs(v))/r;if(m>=1.08)continue;
  let c;if(m>.94)c=lit>.5?p[5]:p[0];else if(m>.76)c=p[u+v<-r*.25?5:u+v<r*.35?4:2];else if(m>.68)c=lit>.15?ice[lit>.6?6:4]:p[1];
  else if(hypot(u,v)<r*.2)c=p[u+v<0?6:3];else c=p[lit>.7?4:(u+v)/r<-.35?3:(noise(i*4,j*4)>.6?2:1)+(abs(u+v*.6)<1.2?1:0)];
  d[j*w+i]=c;
 }
}
function hexring(b,x,y,r,p,wd,sq=1,wear=0){
 if(gone(wear)<.09)return;p=tint(p,gone(wear));wear=min(wear,.25);
 b.shade(x-r*1.16-wd,y-r*sq-wd,x+r*1.16+wd,y+r*sq+wd,p,(i,j)=>{const u=abs(i-x),v=abs(j-y)/sq;return 1.05-abs(max(u*.866+v*.5,v)-r)/wd-noise(i*2,j*3)*wear});
}
F.register('xuan-jia-fan-zhen','PixelXuanjiaArt',{tint:'10,12,26',self:true,paint(b,f,A){
 const {a,t,px,py,hy,ex,ey,held,recoil,hitAge:h,reflected,last}=A,cy=py-42,spent=held&&last?S(h/.3):0;
 for(let i=0;i<24;i++){
  const row=floor(i/8),an=(i%8+row*.5)/8*TAU+.2,s=sin(an),k0=held?1:S((a+.78-(i*7%24)*.021)/.17);if(k0<=0)continue;
  if(held&&s>.3)continue;const hide=s>.3?S((a-.08)/.24):0;if(hide>=1)continue;
  const r=lerp(150,47,k0)+(held?recoil*9+spent*70:a>0?7*exp(-a*10)*abs(sin(a*46)):0),x=px+cos(an)*r,y=py-73+row*29+s*7+(held?sin(t*2.2+i)*1.2:0)-(1-k0)*34*cos(i);
  const lit=held?recoil:max(clamp(1-abs(a+.61-(i*7%24)*.021)/.07),a>=0?1-a/.3:0);
  plate(s>.3?f:b,x,y,17,max(.34,abs(s)**.6),P.xuan,lit,(1-hide)*(1-spent),(1-k0)*3);
 }
 if(held){
  if(recoil>.05)halo(b,px,cy,84,P.ice,.8*recoil);
  if(h>=0&&h<.54&&reflected){ // 反震：甲面震出的六角衝擊波沿原路彈回敵人
   const x0=px+40,y0=cy,y1=ey-42,v=clamp(h/.24);hexring(b,px,cy,48+h*170,P.xuan,5,1,h*2);
   if(h<.3)for(let n=0;n<4;n++){const q=v-n*.11;if(q>0){const x=lerp(x0,ex,q),y=lerp(y0,y1,q),r=(15+30*q)*(1-n*.13);f.shade(x-r*.4,y-r,x+r*.75,y+r,n&1?P.ice:P.xuan,(i,j)=>{const w=abs(j-y)/r;if(w>=1)return 0;const X=x+r*.55*(1-w*w)-(w>.5?(w-.5)*r*.2:0);return 1.15-abs(i-X)/(6-n)-noise(i*3,j*3)*.4},.1)}}
   if(last&&v<1)for(let n=0;n<4;n++)plate(f,lerp(x0,ex,v)-n*13,lerp(y0,y1,v)+(n-1.5)*19,13,.8,P.xuan,.6,1,h*16+n);
   const z=h-.22;if(z>=0){hexring(b,ex,y1,18+z*330,P.ice,6,1,z*2.2);hexring(f,ex,y1,10+z*200,P.xuan,4,1,z*3);halo(b,ex,y1,96,P.ice,1-z/.3);sparks(f,141,46,ex,y1,z,240,P.ice,90,.32,-1,1);if(last)chips(f,ex,y1,z,18,142,P.xuan,P.xuan[0],1.4)}
  }
  return;
 }
 if(a<-.02){if(a>-.7)halo(b,px,cy,74,P.xuan,.7*S((a+.7)/.5));sparks(f,143,24,px,cy,a+.4,120,P.ice,60,.35);return}
 hexring(b,px,cy,46+230*(1-(1-min(1,a/.5))**2),P.ice,7*(1-a/.55)+1,1,a*1.9);hexring(b,px,cy,40+160*(1-(1-min(1,a/.5))**2),P.xuan,8*(1-a/.6)+1,1,a*1.8);
 hexring(f,px,hy+4,30+170*min(1,a/.45),P.steel,4,.28,a*2.1);rays(b,px,cy,170,P.ice,.95*(1-a/.36),12,.13);halo(b,px,cy,132,P.ice,1-a/.4);
 dust(f,px,hy+9,76,20,a,14,.5);sparks(f,144,70,px,cy,a,250,P.ice,110,.5);sparks(f,145,30,px,cy,a,190,P.gold,220,.5);motes(f,146,24,px,cy,70,46,a-.1,.65,P.steel,30);
}});

// ---- 疾風步：腳下起風，身形拉出兩道殘影 ----
const HASTE=a=>S((a+.42)/.14)*(1-S((a-.06)/.2));
F.register('ji-feng-bu','PixelJifengArt',{tint:'10,28,34',self:true,me(a){
 const v=HASTE(a);return v>.03?[{k:.62*v,dx:-.42*v,color:'rgba(150,240,214,.62)'},{k:.4*v,dx:-.86*v,color:'rgba(92,196,190,.72)'}]:[];
},paint(b,f,A){
 const {a,t,px,py,hy,w,held,hitAge:h,dodged}=A,cy=py-42;
 if(held){
  const k=h<0?1:1-S(h/.4);
  for(let n=0;n<2;n++){const q=t*1.5+n*.5;ribbon(b,f,u=>{const an=(u+q)*TAU;return [px+cos(an)*(34+u*6),hy+2-u*13-n*5+sin(an)*10,sin(an)>0]},0,.52*k,4,P.wind,60)}
  for(let i=0;i<3;i++){const an=t*8+i*2.1;shard(sin(an)>0?f:b,px+cos(an)*41,hy-8-i*7+sin(an)*11,8,3,an,P.wood,k,i,INK.wood)}
  if(h>=0){if(dodged)for(let n=0;n<6;n++)ribbon(b,f,u=>[px-40+u*170,cy-38+n*16+sin(u*5+n)*6,n&1],clamp(h/.3-.6),clamp(h/.18),6-n%3,P.wind,90);else sparks(f,150,34,px,hy-12,h,170,P.wind,30,.36)}
  return;
 }
 const v=HASTE(a);
 if(a>-.8&&a<-.1)for(let n=0;n<3;n++){const z=(a+.78-n*.08)/.42;ribbon(b,f,u=>{const an=u*TAU*1.5+n*2.1;return [px+cos(an)*(62-26*u),hy+5-u*24+sin(an)*(17-6*u),sin(an)>0]},max(0,z-.6),min(1,z),6,P.wind,110)}
 if(v>.02){ // 身後拖曳的長風與掠過的風線
  for(let n=0;n<8;n++){const L=(165-n*5%8*15)*v,y=py-8-n*10,x=px-6-n*11%8*5;ribbon(b,f,u=>[x-L*(1-u),y+(1-u)*(1-u)*(n-3.5)*7+sin(u*7-t*18+n*1.9)*9*(1-u),n%4===0],0,1,[6,3,5,3,7,4,3,5][n],n%3===1?P.air:P.wind,70)}
  const r=seeded(151);for(let i=0;i<18;i++){const y=hy-125+r()*140,x=((r()*w*1.6-(a+.5)*1500*(0.7+r()*.6))%(w*1.3)+w*1.3)%(w*1.3)-w*.15,L=30+r()*70;if(r()<v)line(b,[[x,y],[x+L,y]],i%4?1:2,P.wind[i%3?3:5])}
 }
 dust(f,px-24,hy+7,44,14,a+.36,15,.4);
 for(let i=0;i<24;i++){ // 草葉被氣流捲起
  const z=(a+.4-i*.016)/.85;if(z<=0||z>=1)continue;const an=i*2.4+z*13,r=(26+i%6*13)*(.5+z);shard(sin(an)>0?f:b,px+cos(an)*r-40*z*v,hy-4-z*(70+i%4*16)+sin(an)*r*.28,9+i%3*2,3.4,an*1.4,i%3?P.wood:P.spring,1-S((z-.75)/.25),i,INK.wood);
 }
 if(a<0)return;
 const m=1-S((a-.3)/.4);
 for(let n=0;n<6;n++){const e=S(a/.26);ribbon(b,f,u=>{const an=u*3.5+n*TAU/6-a*9,r=14+u*(112*e);return [px+cos(an)*r,cy+16+sin(an)*r*.46,sin(an)>.35]},.04,.98,2+5.5*m,tint(n&1?P.air:P.wind,m*1.3),120)} // 旋開的風渦
 for(let n=0;n<3;n++)ellipse(b,px-22-n*30-a*130,cy,11+a*38,40+a*70,P.wind,4,1-a/.36,.3+a);
 wave(b,px,hy+4,158,P.wind,a,.44);wave(b,px,hy+4,110,P.air,a-.07,.4);halo(b,px,cy,118,P.wind,1-a/.4);
 sparks(f,152,60,px,cy,a,270,P.wind,10,.5,PI-.6,PI+.6);motes(f,153,30,px,cy,84,44,a,.75,P.wind,40);
}});

// ---- 凝神訣：四周光點靜止，收進眉心；敵人要害浮現一點 ----
function vital(b,f,x,y,t,k){ // 要害：一個細點與緩緩收束的圓
 if(k<=0)return;halo(f,x,y,15,P.mind,.9*k);f.dot(x-2,y-2,5,P.mind[1]);f.dot(x-1,y-1,3,P.mind[6]);
 const z=(t*.8)%1;arc(f,f,x,y,24-15*z,1,0,TAU,1,P.mind,z<.15?.3:.7);
}
F.register('ning-shen-jue','PixelNingshenArt',{tint:'14,10,40',paint(b,f,A){
 const {a,t,px,py,hy,ex,ey,held,hitAge:h,critical}=A,bx=px+4,by=py-70,vx=ex,vy=ey-48;
 if(held){
  if(h<0){vital(b,f,vx,vy,t,1);halo(f,bx,by,12,P.mind,.55+.2*sin(t*4));return}
  const k=1-h/.36,z=critical?1.5:1;if(k>0){lens(f,vx,vy,96*z,9*z,P.mind,h,.3);if(critical)lens(f,vx,vy,96,9,P.holy,h,.3,PI/2);halo(b,vx,vy,80*z,P.mind,k);arc(f,f,vx,vy,8+h*190*z,1,0,TAU,2,P.mind,k)}
  sparks(f,160,critical?50:22,vx,vy,h,190*z,critical?P.holy:P.mind,30,.34);return;
 }
 const go=clamp((a+.32)/.3),still=S((a+.62)/.12),r=seeded(161);
 for(let i=0;i<70;i++){ // 浮動 → 靜止 → 收進眉心
  const an=r()*TAU,L=44+r()*122,ph=r()*9,amp=(1-still)*10,x0=px+cos(an)*L*1.15+sin(t*7+ph)*amp,y0=py-52+sin(an)*L*.72+cos(t*6+ph)*amp,q=clamp(go*1.5-r()*.5),show=S((a+.95-r()*.2)/.15);if(show<=.1||q>=1)continue;
  if(q<=0){const g=i%4;f.dot(x0,y0-g,1,P.mind[5]);f.dot(x0-g,y0,1,P.mind[5]);f.dot(x0+g,y0,1,P.mind[5]);f.dot(x0,y0+g,1,P.mind[5]);f.dot(x0-.5,y0-.5,i%3?2:3,P.mind[still>.9?6:4])}
  else for(let n=7;n>=0;n--){const e=max(0,q-n*.035)**2,X=lerp(x0,bx,e),Y=lerp(y0,by,e);f.dot(X,Y,n?1:2,P.mind[max(2,6-(n>>1))])}
 }
 const lock=S((a+.6)/.58),fade=1-S((a-.4)/.35); // 三重圓弧轉動，凝神時缺口對齊
 if(a>-.85&&fade>.05)for(let n=0;n<3;n++){
  const R=42+n*20,q=3+n,rot=(1-lock)*(n&1?-4:4)*(1+n*.4)-PI/2,k=S((a+.85-n*.06)/.2)*fade;
  for(let m=0;m<q;m++){const a0=rot+m*TAU/q,d=n&1?-1:1;ribbon(b,b,u=>{const an=a0+d*u*TAU/q*.96;return [bx+cos(an)*(R+4*u),by+sin(an)*(R+4*u)]},0,1,a>0&&a<.2?6:4.6,tint(P.mind,k),90)}
 }
 if(go>0&&a<.1){halo(f,bx,by,10+16*go,P.mind,go);for(let n=0;n<3;n++){const z=(go*1.4-n*.2);if(z>0&&z<1)arc(f,f,bx,by,64*(1-z)+4,1,0,TAU,2,P.mind,z)}}
 if(a>=0){
  lens(f,bx,by,84,7,P.holy,a,.26);lens(f,bx,by,46,12,P.mind,a,.2);rays(b,bx,by,190,P.mind,1-a/.46,26,0);halo(b,bx,by,118,P.mind,1-a/.5);
  for(let n=0;n<3;n++){const z=(a-n*.07)/.5;if(z>0&&z<1)arc(b,b,px,hy+4,20+150*z,.28,0,TAU,2,P.mind,1-z)}
  const z=clamp(a/.12);if(a<.34){ // 神念一線直抵要害
   const X=lerp(bx,vx,z),Y=lerp(by,vy,z),X0=lerp(bx,vx,clamp((a-.12)/.2)),Y0=lerp(by,vy,clamp((a-.12)/.2));line(b,[[X0,Y0],[X,Y]],5,P.mind[2]);line(f,[[X0,Y0],[X,Y]],2,P.mind[5]);line(f,[[X0,Y0],[X,Y]],1,P.mind[6])}
  if(a>.1){const q=a-.1;for(let n=0;n<3;n++){const u=clamp((q-n*.06)/.24);if(u>0&&u<1)arc(f,f,vx,vy,78*(1-u)+7,1,0,TAU,u>.6?3:2,P.mind,.4+u*.6)}halo(b,vx,vy,64,P.mind,1-q/.4);lens(f,vx,vy,58,6,P.mind,q-.24,.2);vital(b,f,vx,vy,t,S(q/.2))}
  motes(f,162,36,bx,by+10,80,46,a,.8,P.mind,28);
 }
}});

// ---- 驅散訣：掌風推出淨波；有增益時光膜化灰吹走，無增益時實掌擊中 ----
function palm(g,x,y,s,p,k,wear=0){
 if(k<=0||gone(wear)<.09)return;p=tint(p,gone(wear));wear=min(wear,.25);const cap=[[-.36,-.12,-.46,-.72,.13],[-.12,-.2,-.15,-.95,.14],[.13,-.2,.17,-.93,.14],[.36,-.1,.47,-.7,.125],[-.36,.3,-.78,-.12,.14]];
 g.shade(x-s,y-s*1.15,x+s,y+s*.8,p,(i,j)=>{
  const u=(i-x)/s,v=(j-y)/s;let d=hypot(u/.47,(v-.2)/.47)-1;d*=.47;
  for(const [x0,y0,x1,y1,r] of cap){const dx=x1-x0,dy=y1-y0,q=clamp(((u-x0)*dx+(v-y0)*dy)/(dx*dx+dy*dy)),e=hypot(u-x0-dx*q,v-y0-dy*q)-r;if(e<d)d=e}
  if(d>0)return 0;const rim=clamp(1+d/.07);return (.42+rim*.65+(u+v<-.1?.12:0)-(abs(hypot(u-.35,v-.1)-.42)<.025&&v>-.1?.28:0))*k-noise(i*3,j*3)*wear;
 },.14);
}
F.register('qu-san-jue','PixelQusanArt',{tint:'16,22,40',ranged:.12,paint(b,f,A){
 const {a,t,hx,hy,ex,ey}=A,purge=A.purge!==false,cy=ey-42,x0=hx+30,y0=hy-44,go=(a+.3)/.3;
 gather(f,x0,y0,a+.85,.5,P.air,16,44,64);if(a>-.6&&a<-.25)halo(b,x0,y0,54,P.air,S((a+.6)/.3));
 const front=ex-64+128*S((a+.03)/.34);
 if(purge){ // 敵身增益光膜：由迎風面開始剝落成灰
  const k=S((a+.8)/.3);if(a<.36){const film=g=>(i,j)=>{if(i<front+noise(j*4,50)*18-9)return 0;const d=hypot((i-ex)/54,(j-cy)/56);return d>1?0:d>.9?g:0};
   b.shade(ex-58,cy-60,ex+58,cy+58,P.gold,film(.95*k),.2);f.shade(ex-58,cy+18,ex+58,cy+58,P.gold,film(.8*k),.2);
   veil(f,ex-56,cy-58,ex+56,cy+58,P.gold,(i,j)=>{const d=hypot((i-ex)/54,(j-cy)/56);return d<.9&&i>front?(.12+.5*d*d*d+.35*clamp(1-abs(((i+j*.6-t*90)%90+90)%90-20)/9))*k:0})}
  const r=seeded(171);for(let i=0;i<190;i++){ // 灰燼順風飛散
   const an=r()*TAU,q=.55+.45*r(),x=ex+cos(an)*54*q,y=cy+sin(an)*56*q,z=a+.03-(x-ex+64)/128*.27,v=90+r()*190,life=.35+r()*.4,s=1+floor(r()*2.6),sw=r()*9;if(z<=0||z>life)continue;
   const u=z/life;f.dot(x+v*z+30*z*z,y-(26+r()*40)*z+sin(sw+z*13)*8,max(1,Math.round(s*(1-u*.6))),u<.22?P.gold[5]:u<.42?P.gold[3]:P.void[u<.7?4:3]);
  }
 }
 if(go>0&&go<1.35){ // 層層推進的淨波
  for(let n=0;n<4;n++){const q=go-n*.13;if(q<=0||q>1.3)continue;const x=lerp(x0,ex,q),y=lerp(y0,cy,min(1,q)),r=(26+38*min(1,q))*(1-n*.1),k=(1-clamp((q-1)/.3))*(1-n*.16);if(k<.09)continue;const wp=tint(n&1?P.soul:P.air,k*1.5);
   (n?b:f).shade(x-r*.7,y-r,x+r*.6,y+r,wp,(i,j)=>{const w=(j-y)/r;if(abs(w)>=1)return 0;const X=x+r*.5*Math.sqrt(1-w*w),D=X-i;return D>-1&&D<17?(1-D/17)**1.1*1.1+.08-noise(i*2+a*500,j*4)*.14:0},.06)}
  for(let n=0;n<7;n++)ribbon(b,f,u=>[lerp(x0-10,ex+20,u),lerp(y0,cy,u)+(n-3)*(5+13*u)+sin(u*8+n-t*20)*5*u,n&1],clamp(go-.75),clamp(go),4+n%2*2,n%3?P.air:P.soul,100);
 }
 if(!purge){ // 掌力凝實
  if(go>0&&a<0)palm(f,lerp(x0+8,ex-8,go*go),lerp(y0,cy,go),lerp(18,48,go),P.air,.9,.25);
  if(a>=0&&a<.42)palm(f,ex,cy,50+S(a/.1)*16+a*40,P.air,1.1,S((a-.06)/.34)*1.3);
 }
 if(a<0)return;
 if(purge){
  for(let n=0;n<9;n++){const z=(a-n*.018)/.42;ribbon(b,f,u=>[ex-70+u*220,cy-50+n*12+sin(u*6+n*1.7)*(5+u*12),n%3===0],clamp(z*1.5-.7),clamp(z*1.5),7-n%3*2,n%3?P.air:P.soul,110)} // 順風扇開的清流
  halo(b,ex,cy,122,P.air,1-a/.4);wave(b,ex+20,ey+5,150,P.air,a,.5);sparks(f,172,60,ex-10,cy,a,300,P.gold,-20,.55,-.7,.55);motes(f,173,30,ex+20,cy,70,44,a-.1,.7,P.soul,44);
 }else{
  for(let n=0;n<3;n++){const z=(a-n*.055)/.4;if(z>0&&z<1)ellipse(b,ex+z*46+n*10,cy,(22+44*z),(40+72*z),n===1?P.soul:P.air,3+7*(1-z),1.1,.2+z)}
  rays(b,ex,cy,185,P.air,1-a/.38,14,.2);halo(b,ex,cy,130,P.air,1-a/.36);wave(b,ex,ey+5,146,P.air,a);dust(f,ex+10,ey+9,70,20,a,17,.5);
  sparks(f,174,80,ex,cy,a,300,P.air,40,.5,-1.1,1.1);motes(f,175,24,ex+20,cy,70,44,a-.06,.65,P.air,30);
 }
}});

// ---- 逆命訣：裂痕倒流癒合，散開的血光逆行回心口，留下護體微光 ----
F.register('ni-ming-jue','PixelNimingArt',{tint:'34,8,20',self:true,me(a){
 const c=1-S((a+.42)/.42);return a>-.95&&c>.02?[{k:S((a+.95)/.15),cracks:c,color:'#ff5a4a'}]:[];
},paint(b,f,A){
 const {a,t,px,py,hy,held,hitAge:h}=A,cx=px,cy=py-46;
 const shell=(k,wear)=>{for(let pass=0;pass<2;pass++)(pass?f:b).shade(cx-46,cy-54,cx+46,cy+54,P.fate,(i,j)=>{const x=(i-cx)/43,y=(j-cy)/51,d=hypot(x,y);if(d>1.03||d<.86||(j>cy+18)!==!!pass)return 0;const g=((atan2(y,x)/TAU+t*.35)*2%1+1)%1;return clamp(1-abs(d-.95)/.07)*(.35+.75*g)*k-noise(i*3,j*3)*min(wear,.2)},.2)};
 if(held){
  if(h<0){shell(.85,.1);for(let i=0;i<5;i++){const z=(t*.5+i*.2)%1,an=-i*2.2-t*1.4;(sin(an)>0?f:b).dot(cx+cos(an)*44,hy-z*96,z<.6?2:1,P.fate[z<.5?5:4])}}
  else if(h<.53){const k=1-h/.5;shell(k,h*2);halo(b,cx,cy,90,P.fate,k);for(let i=0;i<14;i++){const an=i/14*TAU,L=44+h*170;shard(f,cx+cos(an)*L,cy+sin(an)*L*1.1,15*k,5*k,an+h*9,P.fate,1,i,P.fate[0])}sparks(f,180,34,cx,cy,h,200,P.fate,40,.38)}
  return;
 }
 const q=-a,r=seeded(181);
 if(q>0&&q<.85)for(let i=0;i<130;i++){ // 倒放：原本炸開的血光逆著軌跡飛回
  const an=r()*TAU,v=120+r()*330,g=60+r()*150,late=r()*.16,sz=1+floor(r()*3);for(let n=5;n>=0;n--){
   const z=max(0,q-late*q+n*.012),D=(1-exp(-3*z))*.45,x=cx+cos(an)*v*D,y=cy+sin(an)*v*D*.85+g*z*z;if(y<hy+12&&z<.86&&q<.8)f.dot(x,y,n?1:sz,P.fate[max(1,(q<.25?5:3)-(n>>1))])}
 }
 const e=S(q/.55)*(a<0?1:0),k=S((a+.9)/.2)*(1-S((a-.42)/.35)); // 碎裂的命輪逆轉，重新接合
 if(k>.04)for(let n=0;n<9;n++){const an=n/9*TAU-t*2.6*(a<0?1:.4),ox=cos(an+1)*e*(34+n%3*26),oy=sin(an+1)*e*(26+n%4*17);ribbon(b,b,u=>{const q=an+e*n-u*TAU/9*(1.5-e*.5);return [cx+ox+cos(q)*66,cy+oy+sin(q)*66]},0,1,a>=0&&a<.25?9:7,tint(n%3===1||a>=0&&a<.25?P.gold:P.fate,k),70)}
 for(let n=0;n<3;n++){const z=(a+.4-n*.06)/.55;if(z>0&&z<1.7)ribbon(b,f,u=>{const an=-u*TAU*1.6+n*TAU/3;return [px+cos(an)*(50-22*u),hy+4-u*(hy-cy+4)+sin(an)*12*(1-u*.5),sin(an)>0]},max(0,z-.7),min(1,z),6,tint(n===1?P.gold:P.fate,(1.6-z)*3),120)}
 if(a>-.3)halo(f,cx,cy,12+8*S((a+.3)/.3),P.fate,S((a+.3)/.3)*(1-S((a-.3)/.3)));
 if(a<0)return;
 for(const [at,R,p] of [[0,150,P.fate],[.17,190,P.gold]]){const z=(a-at)/.42;if(z>0&&z<1){const rr=20+R*(1-(1-z)**2);ellipse(b,cx,cy,rr,rr*.92,p,3+9*(1-z),1.15,z*.9);halo(b,cx,cy,110,p,1-z*1.3)}} // 心跳重起：兩拍
 rays(b,cx,cy,185,P.fate,1-a/.44,20,-a*.9);rays(b,cx,cy,120,P.gold,.9*(1-(a-.17)/.36)*(a>.17),12,a);wave(b,px,hy+4,150,P.fate,a);wave(b,px,hy+4,120,P.gold,a-.17,.42);
 shell(S((a-.12)/.3)*.95,.1);motes(f,182,40,cx,cy+18,64,46,a,.8,P.fate,96);sparks(f,183,56,cx,cy,a,220,P.gold,-50,.55);
}});

// ---- 借勢反擊：把承受的衝擊壓成一團，沿原路反推 ----
F.register('jie-shi-fan-ji','PixelJieshiArt',{tint:'26,16,34',ranged:.14,paint(b,f,A){
 const {a,t,hx,hy,ex,ey,capped}=A,Z=capped?1.25:1,x0=hx+38,y0=hy-46,cy=ey-42,go=clamp((a+.17)/.17),load=S((a+.8)/.5),press=S((a+.36)/.12)*(1-S((a+.2)/.05));
 if(a<-.25)for(let n=0;n<7;n++){ // 來勢一圈圈壓向身前
  const z=(a+.98-n*.075)/.34;if(z<=0||z>=1)continue;const e=z*z,x=lerp(lerp(x0,ex,.72),x0,e),y=lerp(lerp(y0,cy,.72),y0,e),R=lerp(58,9,e);ellipse(n&1?f:b,x,y,R*.36,R,n%3===1?P.blood:P.force,4,.5+z*.7,.35);
 }
 if(a>-.85&&a<-.2){gather(f,x0,y0,a+.85,.6,P.force,19,60,100);for(let n=0;n<5;n++){const q=t*2.6+n*.2;ribbon(b,f,u=>{const an=(q+u*.6)*TAU,R=(44-26*u)*(1-.35*press);return [x0+cos(an)*R,y0+sin(an+n)*R*.8,sin(an)>0]},0,load,4,P.force,50)}}
 if(a>-.8&&a<.02){ // 壓縮的勁團
  const x=lerp(x0,ex,go*go),y=lerp(y0,cy,go),R=(7+17*load)*Z,rx=R*(1-.45*press+.7*go*(1-go)),ry=R*(1+.4*press);
  f.shade(x-rx*1.3,y-ry*1.3,x+rx*1.3,y+ry*1.3,P.force,(i,j)=>{const u=(i-x)/rx,v=(j-y)/ry,d=hypot(u,v),an=atan2(v,u);return 1.35-d-noise(an*40+d*70+128-t*260,d*60)*.3},.2);
  halo(b,x,y,R*3.2,P.force,.95*load);
  if(go>0)for(let n=1;n<7;n++){const q=go-n*.13;if(q>0){const X=lerp(x0,ex,q*q);ellipse(n&1?f:b,X,lerp(y0,cy,q),(5+n*3)*Z,(14+n*8)*Z,n&1?P.gold:P.force,4,1.1-n*.12,.2+n*.06)}}
 }
 f.outline(P.force[0]);if(a>-.17&&a<0)rays(b,x0,y0,110,P.force,1+a/.17,14,0);
 if(a<0)return;
 const L=(92+110*S(a/.2))*Z,m=1-S((a-.14)/.3); // 錐形反推，直透敵後
 if(m>0)for(const g of [b,f])g.shade(ex-30,cy-L*.62,ex+L,cy+L*.62,tint([3,3,3,4,5,6,6].map(n=>P.force[n]),m*1.4),(i,j)=>{
  const u=(i-ex+30)/(L+30),v=abs(j-cy)/(9+u*L*.5);if(v>1||(g===f&&abs(noise(i*1.4-a*620,j*5)-.5)>.11))return 0;return (1.2-u*.75-v*.55)*m-noise(i*1.4-a*620,j*5)*(.35+u*.3);
 },.42);
 for(let n=0;n<4;n++){const z=(a-n*.045)/.36;if(z<=0||z>=1)continue;const X=ex-14+(150*z+n*6)*Z,H=(26+70*z)*Z;f.shade(X-H*.75,cy-H,X+5,cy+H,tint(n&1?P.gold:P.force,1.5-z*1.5),(i,j)=>{const w=abs(j-cy)/H,D=X-w*H*.68-i;return w<1&&D>0?(1-D/(4+9*(1-z)))*1.2-noise(i*3,j*3)*.2:0},.1)}
 lens(f,ex,cy,150*Z,15,P.gold,a,.2);halo(b,ex,cy,126*Z,P.force,1-a/.36);rays(b,ex,cy,170*Z,P.force,.9*(1-a/.34),16,.4);wave(b,ex+16,ey+5,150*Z,P.force,a);wave(b,ex+34,ey+5,110*Z,P.gold,a-.06,.4);
 dust(f,ex+24,ey+9,84,24,a,20,.6);sparks(f,191,capped?120:84,ex,cy,a,340*Z,P.force,60,.55,-.62,.62);sparks(f,192,26,ex,cy,a,170,P.gold,120,.45,2.2,4.1);motes(f,193,24,ex+40,cy,80,46,a-.08,.7,P.force,34);
}});

// ---- 太虛歸一：身上每個增益化一縷光匯入一點，歸為無色後穿透敵人 ----
F.register('tai-xu-gui-yi','PixelTaixuArt',{tint:'6,4,14',ranged:.1,paint(b,f,A){
 const {a,t,hx,hy,px,py,ex,ey,w}=A,n0=min(5,A.unity??3),cy=ey-42,ox=hx+40,oy=max(44,hy-94),STR=[P.gold,P.soul,P.wood,P.blood,P.bolt];
 if(a>-1.05&&a<-.3){
  const fade=1-S((a+.42)/.1);
  for(let n=0;n<n0+2;n++){ // 增益依序抽離，螺旋收入一點；兩縷素光是自身真元
   const p=n<n0?STR[n]:P.void,z=(a+1-n*.05)/.42,an0=n/(n0+2)*TAU+.6;if(z<=0||z>1.75)continue;
   ribbon(b,f,u=>{const an=an0+u*5.4,R=62*(1-u)**.8,q=S(u*1.3);return [lerp(px,ox,q)+cos(an)*R,lerp(py-34,oy,q)+sin(an)*R*.55,sin(an)>0]},clamp(z-.72),min(1,z),n<n0?7:4,p,150);
  }
  for(let n=0;n<n0;n++)halo(b,px+cos(n*2.5)*18,py-40+sin(n*2.5)*26,30,STR[n],.9*S((a+1.05)/.15)*(1-S((a+.8-n*.05)/.2)));
  halo(b,ox,oy,56,P.void,S((a+.8)/.3)*fade);gather(f,ox,oy,a+.9,.55,P.void,21,60,110);
 }
 const dot=(g,x,y,r,k=1)=>{if(r<1)return;g.shade(x-r-4,y-r-4,x+r+4,y+r+4,P.void,(i,j)=>{const d=hypot(i-x,j-y);return d<r?.001:0},0,0);g.shade(x-r-4,y-r-4,x+r+4,y+r+4,P.void,(i,j)=>{const d=hypot(i-x,j-y)-r;return d>=-1&&d<3.4?1.2-abs(d-.6)*.33*k:0},.1)};
 if(a>-.72&&a<-.12){ // 無色圓點：靜默一拍
  const r=(3+9*S((a+.72)/.3))*(1-.45*S((a+.34)/.14));dot(f,ox,oy,r+sin(t*30)*.4);const z=(a+.42)/.22;if(z>0&&z<1){arc(b,b,ox,oy,14+90*z,1,0,TAU,1,P.void,1-z);arc(b,b,ox,oy,90*(1-z)+8,1,0,TAU,2,P.void,z)}
 }
 const go=clamp((a+.12)/.1);
 if(go>0&&a<.4){ // 一線貫穿
  const k=1-S((a-.08)/.3),far=min(w+20,ex+170),slope=(cy-oy)/(ex-ox),X=lerp(ox,far,go),wd=7*k;
  f.shade(ox,min(oy,cy+slope*170)-14,X,max(oy,cy+slope*max(0,far-ex))+14,P.void,(i,j)=>{const u=clamp((i-ox)/(ex-ox)),W=wd*(.25+.75*u)*(1-.8*clamp((i-ex-40)/130)),d=abs(j-oy-slope*(i-ox));return d<W*.3?.02:d<W?1.3-(d-W*.3)/W*.8-noise(i*2-a*900,j*4)*(.35+(1-k)*1.3):0},.015,0);
 }
 if(a<0)return;
 const grow=S(a/.09)*(1-S((a-.4)/.1)),R=34*grow; // 太虛一點張開，吞盡四周的光，再歸於一
 if(a<.52){
  const near=clamp(grow);for(let n=0;n<n0+3;n++){const p=n<n0?STR[n]:P.void,ph=n/(n0+3)*TAU-t*9;ribbon(b,f,u=>{const an=ph+u*4.6,q=(1-u)**1.2,rr=R+4+q*(96+n%3*16)*near;return [ex+cos(an)*rr,cy+sin(an)*rr*.42,sin(an)>.05]},.02,1,n<n0?6:4,p,110)}
  dot(f,ex,cy,R);if(R>8){arc(f,f,ex,cy,R+9,.34,.1,PI-.1,3,P.void,1);arc(f,f,ex,cy,R+14,.34,.25,PI-.25,1,P.gold,.7)}
  gather(b,ex,cy,a+.02,.45,P.void,22,110,170);gather(b,ex,cy,a+.02,.45,P.soul,23,50,150);
 }
 if(a<.34){for(let n=0;n<2;n++){const z=(a-n*.07)/.32;if(z>0&&z<1)arc(b,b,ex,cy,30+150*z,1,0,TAU,3,P.void,1-z)}rays(b,ex,cy,190,P.void,1-a/.32,24,-a*2);wave(b,ex,ey+5,150,P.void,a)}
 halo(b,ex,cy,120,n0?P.soul:P.void,.8*(1-a/.45));
 const c=a-.46;if(c>0){lens(f,ex,cy,170,8,P.void,c,.24);lens(f,ex,cy,120,8,P.void,c,.24,PI/2);halo(b,ex,cy,130,P.void,1-c/.3);arc(b,b,ex,cy,10+330*c,1,0,TAU,2,P.void,1-c/.36);for(let n=0;n<max(1,n0);n++)sparks(f,201+n,24,ex,cy,c,230,n0?STR[n]:P.void,20,.32)}
}});
Object.assign(F.kit,{ribbon,ellipse,arc,plate,hexring,gone});
})(window);
