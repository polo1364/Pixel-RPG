// 像素版特效 P03：九職業絕招。畫面設計見 docs/pixel-vfx-batches.csv。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.ribbon)return;
const {tint,P,INK,S,clamp,hex,seeded,veil,halo,shard,line,sparks,gather,dust,lerp,rays,lens,wave,motes,chips,glyph,ribbon,ellipse,arc,plate}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,exp}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const pal=s=>s.split(' ').map(hex);
P.serpent=pal('0c2018 16402c 246a40 3c9c58 78cc78 c0f0a0 f4ffe0');
P.paper=pal('4a2c10 8a5c20 c89838 e8c860 f8e898 fff8d0 ffffff');
P.gore=pal('14040a 2a0812 440e1a 641824 86242c a83a38 c85c4c');
P.sky=pal('1c2444 34406c 566a9c 8098c4 b0c6e4 dcebf8 ffffff');
const out=v=>1-(1-clamp(v))**3;
const env=(a,x0,x1,y0,y1)=>S((a-x0)/(x1-x0))*(1-S((a-y0)/(y1-y0)));

// 有實心輪廓的圖形：fn(u,v) 以圖形自己的座標回傳顏色，0 表示空白；k 為整體不透明度
let mask=new Uint32Array(0);
function shape(g,x,y,box,an,fn,ink,k=1){
 k=Math.round(clamp(k)*8)/8;if(k<=0)return;
 const c0=cos(an),s0=sin(an),X=[],Y=[];for(const u of [box[0],box[2]])for(const v of [box[1],box[3]]){X.push(x+u*c0-v*s0);Y.push(y+u*s0+v*c0)}
 const q=g.box(min(...X)-1,min(...Y)-1,max(...X)+2,max(...Y)+2);if(!q)return;
 const W=q[2]-q[0]+2,H=q[3]-q[1]+2,{d,w}=g,al=Math.round(k*255)<<24;if(mask.length<W*H)mask=new Uint32Array(W*H);else mask.fill(0,0,W*H);
 for(let j=q[1];j<q[3];j++)for(let i=q[0];i<q[2];i++){const dx=i-x,dy=j-y;mask[(j-q[1]+1)*W+i-q[0]+1]=fn(dx*c0+dy*s0,dy*c0-dx*s0)||0}
 for(let j=q[1];j<q[3];j++)for(let i=q[0];i<q[2];i++){
  const m=(j-q[1]+1)*W+i-q[0]+1,c=mask[m]||(ink&&(mask[m-1]||mask[m+1]||mask[m-W]||mask[m+W])?ink:0);if(c)d[j*w+i]=((c&0xffffff)|al)>>>0;
 }
}
const lit=(p,v)=>p[max(0,min(6,floor(v*6.99)))];
function chain(g,x0,y0,x1,y1,sag,p,k=1,z=1){ // 一環正、一環側的鎖鏈
 if(k<.1)return;p=tint(p,k);const ink=p[0],L=hypot(x1-x0,y1-y0)+abs(sag)*.6,n=max(1,Math.round(L/(6*z)));
 for(let q=0;q<2;q++)for(let i=0;i<=n;i++){
  if((i&1)!==q)continue;const u=i/n,x=lerp(x0,x1,u),y=lerp(y0,y1,u)+sag*4*u*(1-u),an=atan2(y1-y0+sag*4*(1-2*u),x1-x0);
  if(q)line(g,[[x-cos(an)*4*z,y-sin(an)*4*z],[x+cos(an)*4*z,y+sin(an)*4*z]],4*z|0,ink),line(g,[[x-cos(an)*3.4*z,y-sin(an)*3.4*z],[x+cos(an)*3.4*z,y+sin(an)*3.4*z]],2*z|0,p[5]);
  else for(let m=0;m<14;m++){const e=m/14*TAU,X=cos(e)*4.6*z,Y=sin(e)*3*z,xx=x+X*cos(an)-Y*sin(an),yy=y+X*sin(an)+Y*cos(an);g.dot(xx-1,yy-1,3,ink)}
  if(!q)for(let m=0;m<18;m++){const e=m/18*TAU,X=cos(e)*4.6*z,Y=sin(e)*3*z;g.dot(x+X*cos(an)-Y*sin(an),y+X*sin(an)+Y*cos(an),z>1.2?2:1,p[Y<0?5:3])}
 }
}
const CLOUDS=new Map();
function cloud(g,x,y,s,k,seed,p=P.sky){ // 三階明暗的積雲；形狀固定，只算一次再貼上
 k=Math.round(clamp(k)*8)/8;if(k<=0)return;const key=seed+'|'+s;let m=CLOUDS.get(key);
 if(!m){
  const r=seeded(seed),B=[];for(let i=0;i<7;i++){const u=i/6*2-1;B.push([(u*42+(r()-.5)*9)*s,(-(1-u*u)*15+(r()-.5)*11)*s,(9+(1-u*u)*13+r()*9)*s])}
  const X=Math.ceil(70*s),U=Math.ceil(52*s),D=Math.ceil(14*s),W=X*2+1,H=U+D+1,a=new Uint8Array(W*H);
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const u=i-X,v=j-U;if(v>12*s)continue;let e=9,q=9;for(const [cx,cy,R] of B){e=min(e,hypot(u-cx,(v-cy)*1.25)/R);q=min(q,hypot(u-cx+R*.28,(v-cy+R*.34)*1.25)/R)}if(e<=1)a[j*W+i]=1+(q<.55?6:q<.8?5:q<1?4:v>5*s?2:3)}
  const o=a.slice();for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const n=j*W+i;if(!a[n]&&(a[n-1]||a[n+1]||a[n-W]||a[n+W]))o[n]=2}
  CLOUDS.set(key,m={X,U,W,H,a:o});
 }
 const x0=Math.round(x)-m.X,y0=Math.round(y)-m.U,q=g.box(x0,y0,x0+m.W,y0+m.H);if(!q)return;const al=Math.round(k*255)<<24,c=p.map(v=>((v&0xffffff)|al)>>>0);
 for(let j=q[1];j<q[3];j++)for(let i=q[0];i<q[2];i++){const v=m.a[(j-y0)*m.W+i-x0];if(v)g.d[j*g.w+i]=c[v-1]}
}

// ---- 玄武鎮界：玄龜負蛇落地，水界合攏；兩道守紋替你擋下兩擊 ----
function tortoise(b,x,y,s,k,look){
 const W=62*s,H=60*s;
 for(const m of [-1,1])shape(b,x+m*38*s,y,[-13*s,-20*s,13*s,3*s],0,(u,v)=>abs(u)<(8+(v+20*s)*.12/s)*s&&v<2*s?(v>-3*s&&((u/s+20)%6)<1.6?P.xuan[5]:lit(P.xuan,.42-u/s*.012)):0,P.xuan[0],k);
 const nx=x+W*.8,ny=y-20*s; // 頸與頭
 shape(b,nx,ny,[-14*s,-34*s,44*s,16*s],0,(u,v)=>{u/=s;v/=s;const neck=u>-14&&u<20&&abs(v+u*.62-2)<8.5-u*.08;const hx=u-24,hy=v+18,head=hypot(hx/14,hy/9.5)<1||(hx>0&&hx<18&&hy>-5&&hy<6.5-hx*.12);if(!neck&&!head)return 0;if(head){if(hypot(hx-4,hy+3)<2.3)return look>.5?P.gold[6]:P.gold[4];if(hx>5&&abs(hy-2.4)<.8)return P.xuan[0];return lit(P.xuan,.6-hy*.035-hx*.006)}return lit(P.xuan,((u+40)%7)<1.4?.3:.55-(v+u*.62)*.03)},P.xuan[0],k);
 shape(b,x-W*.92,y-9*s,[-20*s,-10*s,10*s,8*s],0,(u,v)=>{u/=s;v/=s;return u>-18&&u<9&&abs(v-u*.3)<(u+18)*.24?P.xuan[3]:0},P.xuan[0],k);
 shape(b,x,y-12*s,[-W-4,-H,W+4,8*s],0,(u,v)=>{ // 背甲：六角龜紋
  const e=u/W,q=-v/H;if(v>0)return abs(e)<1.04-v/(8*s)*.12&&v<6*s?lit(P.xuan,v<2.2*s?.82:.36):0;const r=e*e+q*q;if(r>1)return 0;
  const z=Math.sqrt(1-r*.86),U=u/z/(13*s),V=v/z/(13*s)+.4,row=Math.round(V/1.5),cx=Math.round((U-(row&1)*.866)/1.732)*1.732+(row&1)*.866,dx=abs(U-cx),dy=abs(V-row*1.5),h=max(dx*1.155,dx*.577+dy);
  const L=.4-e*.24+q*.26;return h>.88?P.xuan[0]:h>.72?lit(P.xuan,L+.28):h<.24?P.water[4]:lit(P.xuan,L-.06);
 },P.xuan[0],k);
}
function serpent(b,f,x,y,s,t,k){
 if(k<.1)return;const p=tint(P.serpent,k),q=[];
 ribbon(b,b,u=>[x-60*s+u*98*s,y-(44+sin(u*PI)*24+sin(u*PI*3.2+.4)*11)*s,true],0,1,9*s,p,80);
 const hx=x+40*s,hy=y-62*s;ribbon(b,b,u=>[hx-2*s+sin(u*4+t*2)*7*s,hy+12*s-u*44*s,true],0,1,8*s,p,50);
 const X=hx-2*s+sin(4+t*2)*7*s,Y=hy-32*s;
 shape(b,X,Y,[-8*s,-8*s,24*s,9*s],0,(u,v)=>{u/=s;v/=s;if(u>13&&u<22&&abs(v-2-(abs(u-19)<3?abs(u-16)*.3:0))<.8)return P.blood[4];if(hypot(u/13,v/6.4)>=1&&!(u>0&&u<15&&abs(v)<5-u*.15))return 0;return hypot(u-5,v+2)<1.8?P.gold[5]:lit(P.serpent,.62-v*.06)},P.serpent[0],k);
}
// 繞身一圈的水界：前後兩段浪帶
function tide(b,f,x,y,R,h,t,p,ph=0){
 for(const g of [b,f])g.shade(x-R-2,y-R*.3-h-4,x+R+2,y+R*.3+3,p,(i,j)=>{const u=(i-x)/R;if(abs(u)>=1)return 0;const s=Math.sqrt(1-u*u),th=Math.asin(u),base=y+(g===f?1:-1)*R*.28*s,H=h*(.72+.28*sin(th*7+t*4*(g===f?1:-1)+ph)),v=(base-j)/H;return v<0||v>1?0:v>.8?.97:v>.62?.75:.38+.2*v+.1*sin(th*18-t*7+v*4)},.05,.03);
}
F.ultimate('guardian_domain',{tint:'6,16,36',self:true,live(b,f,A){
 const {n,extra,since:h,t,px,hy}=A,hit=h<.48;
 for(let i=0;i<2;i++){ // 兩道守紋：每擋一擊散去一道
  const gone=i>=n;if(gone&&!(hit&&i===n))continue;const z=gone?out(h/.48):0,y=hy-6-i*30,R=49+z*46;
  tide(b,f,px,y,R,9,t,tint(P.water,(1-z)*1.3),i*2);
  const x=px+cos(t*1.3+i*PI)*R,g=sin(t*1.3+i*PI)>0?f:b;plate(g,x,y+sin(t*1.3+i*PI)*R*.28-5,10,max(.45,abs(sin(t*1.3+i*PI))),P.xuan,.6,1-z);
 }
 if(extra)ellipse(b,px,hy+3,58,16,tint(P.water,.6),1.6,1,0);
 if(hit){halo(b,px,hy-42,92,P.water,.9*(1-h/.4));sparks(f,300,40,px,hy-36,h,210,P.water,120,.4)}
},paint(b,f,A){
 const {a,t,px,hy}=A,k=env(a,-1.2,-.75,.36,.72),fall=a<-.3?0:clamp((a+.3)/.3)**2,s=1.04,x=px+4,y=hy-6-(1-fall)*(46+5*sin(t*4)),sq=a>=0?exp(-a*9)*3:0;
 if(a<-.2){gather(f,px,hy-60,a+1.35,1.1,P.water,31,90,130);halo(b,px,y-34,118,P.water,.75*S((a+1.3)/.5))}
 if(a>-1.25&&a<-.05)for(let n=0;n<5;n++)ribbon(b,f,u=>{const an=u*4.4+n*TAU/5+t*2.4,R=(104-30*u)*(1-.25*fall);return [px+cos(an)*R,hy+6-u*26+sin(an)*R*.28,sin(an)>0]},0,S((a+1.25-n*.05)/.5),6-n%2*2,tint(n&1?P.xuan:P.water,min(1,-a*9)),90); // 四方水脈匯來
 halo(b,x,y-40,112,P.soul,.55*k);tortoise(b,x,y+sq,s,k,S((a+.25)/.15));serpent(b,f,x,y+sq,s,t,k);
 if(a<0)return;
 const m=1-S((a-.5)/.35);
 for(let n=0;n<2;n++){const z=S((a-.02-n*.09)/.2);if(z>0)tide(b,f,px,hy+(n?-24:5),lerp(88,n?49:62,z),(n?10:12),t,tint(P.water,n?1:m*1.4),n*2)}
 for(let n=0;n<3;n++)wave(b,px,hy+5,190-n*36,n===1?P.xuan:P.water,a-n*.07,.55);
 rays(b,px,hy-48,190,P.water,1-a/.42,16,.2);halo(b,px,hy-46,140,P.water,1-a/.45);dust(f,px,hy+9,92,22,a,31,.5);
 for(let i=0;i<20;i++){const s0=i&1?1:-1,q=(i*7%20)/20,v=a/.7;if(v>=1)continue;const X=px+s0*(30+(30+i*53%97)*v*1.5),Y=hy-(130+i*37%120)*v+290*v*v;if(Y<hy+6)f.shade(X-4,Y-5,X+4,Y+5,P.water,(c,e)=>1.25-hypot((c-X)/(2.8-q),(e-Y)/3.4)*.75,.02)}
}});

// ---- 破天狂斬：血斧自天頂劈落，天幕裂開，火痕向兩側撕去 ----
function axe(g,x,y,s,an,k){
 shape(g,x,y,[-66*s,-150*s,66*s,42*s],an,(u,v)=>{
  u/=s;v/=s;const A=abs(u),q=(v+16)/54,edge=38-A*A*.0085,fan=11+52*max(0,q)**2.1;
  if(v>-16&&v<edge&&A<fan){const e=edge-v;if(e<2.6)return P.xuan[6];if(e<7)return P.xuan[u<0?5:4];if(e<9)return P.blood[4];if(A>fan-2)return P.gold[u<0?4:2];if(A<2.2&&v<edge-12||abs(A-fan*.52)<1.3&&v>0)return P.blood[4];return hypot(u,v+3)<6?(hypot(u+2,v+5)<2.4?P.fire[6]:P.blood[4]):P.xuan[u<-fan*.5?3:u<fan*.35?2:1]}
  if(v>-34&&v<=-16&&abs(u)<13)return v<-31||v>-19?P.gold[4]:P.gold[u<-4?4:u<5?3:2];
  if(v>-44&&v<=-34&&abs(u)<(v+44)*.9)return P.blood[4];
  if(v<=-44&&v>-142&&abs(u)<4.4)return ((v+u*.8+300)%11)<2.4?P.gold[2]:P.earth[u<-1?3:1];
  return v<=-142&&v>-149&&abs(u)<6.4?P.gold[3]:0;
 },P.blood[0],k);
}
F.ultimate('berserker_cleave',{tint:'46,6,12',paint(b,f,A){
 const {a,t,ex,ey,w}=A,cy=ey-42,load=S((a+.95)/.4),go=clamp((a+.17)/.17),k=S((a+1)/.25)*(1-S((a-.34)/.3)),m=1-S((a-.5)/.35);
 if(a<.5)for(let i=0;i<5;i++)cloud(b,ex+(i-2)*66+sin(t+i)*4+(a>0?(i-2||.5)*90*out(a/.5):0),max(A.h*.25,ey-205)+i%2*9,1.05,load*(1-S((a-.2)/.3)),60+i,P.gore); // 血雲
 if(a>0){ // 天裂：自天頂直到落斧處的一道熾口
  const o=S(a/.05)*(1-S((a-.12)/.4)),W=15*o;if(o>.03)b.shade(ex-W*2-9,0,ex+W*2+9,ey+2,P.fire,(i,j)=>{const c=ex+sin(j*.11)*5+((j>>3)%3-1)*3,q=W*(.45+.55*j/ey),d=abs(i-c)/q;return d<1?1.35-d*.85:0},.05);
  veil(b,ex-90,0,ex+90,ey,P.blood,(i,j)=>(1-abs(i-ex)/(26+60*j/ey))*.9*o);
 }
 const top=max(A.h*.23+34,ey-128),y=go>0?lerp(top,ey-34,go*go):top+4*sin(t*5),an=(1-go)*-.5*(a<-.17?1:1-go);
 if(go>0&&a<.16){const h=1-S(a/.16);veil(f,ex-60,0,ex+60,y,P.blood,(i,j)=>{const u=abs(i-ex)/(20+38*j/max(1,y));return u<1?(1-u*u)*(.2+.8*j/y)*h:0})}
 halo(b,ex,y,96,P.blood,.9*load*(a<0?1:0));axe(f,ex,y,1.02,an,k);
 if(a<-.1)gather(f,ex,y,a+.95,.8,P.blood,41,80,120);
 if(a<0)return;
 for(const s of [-1,1]){ // 火痕由落點往兩側一路撕開：連續的火牆，舌尖搖曳
  const far=out(a/.3)*Math.min(190,w*.55),die=1-S((a-.42)/.36);if(die<.08)break;
  for(const [g,H0,o] of [[b,64,0],[f,34,9]])g.shade(min(ex,ex+s*far),ey-H0*1.4,max(ex,ex+s*far),ey+9+o*.4,tint(P.fire,min(1,die*2)),(i,j)=>{
   const x=abs(i-ex)/far;if(x>=1)return 0;const q=i*.16-s*t*9+o,T=.5+.3*sin(q)+.2*sin(q*2.3+t*13),H=H0*(1-x*.62)*T*die*min(1,(1-x)*7)*min(1,a*14),v=(ey+8+o*.4-j)/max(1,H);return v<0||v>1?0:1.12-v*.86;
  },.04,.04);
 }
 const R=out(a/.24)*(w*.5);if(m>.1){const pts=s=>{const p=[[ex,ey+7]];for(let n=1;n<10;n++)p.push([ex+s*R*n/9,ey+7+(n&1?5:-3)]);return p};for(const s of [-1,1]){line(f,pts(s),6,tint(P.blood,m)[0]);line(f,pts(s),3,tint(P.fire,m)[3]);line(f,pts(s),1,tint(P.fire,m)[6])}}
 rays(b,ex,cy,210,P.fire,1-a/.4,18,.1);halo(b,ex,cy,150,P.blood,1-a/.45);wave(b,ex,ey+6,190,P.fire,a,.5);wave(b,ex,ey+6,140,P.blood,a-.06,.45);
 lens(f,ex,ey-6,170,17,P.fire,a,.24);dust(f,ex,ey+10,110,34,a-.02,42,.7);chips(f,ex,ey-10,a,30,43,P.earth,INK.earth,1.6);
 sparks(f,44,120,ex,ey-14,a,330,P.fire,120,.65,-3.05,-.1);motes(f,45,40,ex,cy,110,50,a-.05,.8,P.fire,80);
}});

// ---- 無影絕殺：隱入黑煙，左、右、上三刃，每一刃都留下一道影痕 ----
const CUTS=[[0,-.5,1],[.3,PI+.5,-1],[.62,PI/2,1]];
F.ultimate('assassin_execution',{tint:'10,4,26',paint(b,f,A){
 const {a,t,sx,hy,ex,ey}=A,cy=ey-42,p=P.shade||(P.shade=pal('0a0616 1c0e34 3c1e68 6c3cac a878ec dcc4ff ffffff')),dark=[p[0],p[0],p[1],p[1],p[2],p[3],p[4]];
 if(a>-.85&&a<.1)for(let n=0;n<8;n++){ // 身影化煙：煙帶收緊後散去
  const z=(a+.85-n*.025)/.8;if(z<=0||z>=1)continue;const R=lerp(62,10,S(z*1.6))+S((z-.6)/.4)*70;
  ribbon(b,f,u=>{const an=u*3.4+n*TAU/8+z*5;return [sx+cos(an)*R,hy-8-n*11+sin(an)*R*.24,sin(an)>0]},0,1,(9-n%3*2)*sin(PI*min(1,z*1.1)),tint(dark,(1-z)*2.4),60);
 }
 if(a>-.42&&a<0)for(let n=0;n<4;n++){const z=clamp((a+.36-n*.03)/.3);ribbon(b,f,u=>[lerp(sx+10,ex-20,u),lerp(hy-40,cy,u)+(n-1.5)*13+sin(u*6+n)*7,n&1],clamp(z*1.4-.5),z,5,dark,80)}
 halo(b,ex,cy,120,p,.75*env(a,-.2,0,.7,.88));
 for(const [n,[at,an,s]] of CUTS.entries()){
  const z=a-at;if(z<-.1||z>.62)continue;const c0=cos(an),s0=sin(an),L=n===2?128:104,go=clamp((z+.06)/.08),W=(n===2?13:10)*(z<.05?1:.55+.45*(1-S((z-.05)/.12))),fade=1-S((z-(n===2?.16:.3))/.2);
  if(go>0&&fade>.08){const q=tint(p,fade);shape(f,ex,cy,[-L,-18,L,18],an,(u,v)=>{const e=u/L;if(abs(e)>=1)return 0;const c=v-s*9*(1-e*e)+4*s,T=W*(1-e*e)**1.1;if(e>go*2-1||abs(c)>T)return 0;const d=abs(c)/T;return z<.09?(d<.42?p[6]:d<.7?p[5]:p[3]):(d<.5?p[0]:d<.78?p[2]:p[4])},p[0],fade)} // 白刃劃過，收成黑色影痕
  if(z>=0){lens(f,ex,cy,L*1.25,7,p,z,.14,an);rays(b,ex,cy,150+n*20,p,.95*(1-z/.24),10+n*4,an);sparks(f,50+n,50+n*22,ex,cy,z,260+n*50,p,60,.4,an-.7,an+.7);sparks(f,54+n,24,ex,cy,z,180,P.blood,160,.42)
   for(let i=0;i<5;i++){const v=z/.35;if(v<1){const A0=an+(i-2)*.2,D=out(v)*(80+i%2*24);shard(f,ex+c0*D*.7+cos(A0)*D*.4,cy+s0*D*.7+sin(A0)*D*.4,22*(1-v)+4,4.5,A0+PI/2,p,1-S((v-.6)/.4),i,p[0])}}}
 }
 const q=(a+.02-.62);if(q>-.16&&q<.1){const y=lerp(8,cy-26,clamp((q+.16)/.16)**2);shape(f,ex,y,[-9,-74,9,34],0,(u,v)=>{if(v>-28&&v<32&&abs(u)<5.4*min(1,(32-v)/20))return u<-.6?p[5]:u<.8?p[6]:p[3];if(abs(v+31)<3&&abs(u)<8.5)return P.gold[3];return v>-50&&v<-33&&abs(u)<2.6?p[2]:0},p[0],1-S(q/.1));veil(b,ex-15,0,ex+15,y,p,(i,j)=>(1-abs(i-ex)/13)*(j/y)*.95)}
 if(a>=.62){const z=a-.62;halo(b,ex,cy,150,p,1-z/.28);wave(b,ex,ey+5,170,p,z,.3);wave(b,ex,ey+5,120,P.blood,z-.04,.26);dust(f,ex,ey+9,70,18,z,55,.3)}else if(a>0)wave(b,ex,ey+5,110,p,a%.3,.3);
}});

// ---- 萬法歸一：三道篆籙燒去晦氣，合成一枚護身道印 ----
const SEALS=[P.blood,P.spring,P.water];
function talisman(g,x,y,s,an,n,k,turn=1){
 const hw=11*s*max(.16,abs(turn));
 shape(g,x,y,[-hw-1,-25*s,hw+1,25*s],an,(u,v)=>{u/=hw;v/=s;if(abs(u)>1||abs(v)>24)return 0;if(abs(u)>.86||abs(v)>22)return P.paper[2];
  const c=SEALS[n%3][2],U=u*9;if(v<-13&&(abs(v+18)<1&&abs(U)<6||abs(v+14)<1&&abs(U)<4||abs(U)<1))return c;if(v>-12&&v<8&&(abs(U-sin(v*(.5+n*.12))*4.2)<1.2||abs((v+20)%(6+n)-3)<.7&&abs(U)<5.5))return c;if(v>10&&(abs(hypot(U,v-15)-4.2)<1||abs(U)<.9&&v<20))return c;return P.paper[u<-.4?5:u<.5?4:3]},P.paper[0],k);
}
function taiji(g,x,y,R,sq,rot,k,ring8=true){
 if(R<4)return;shape(g,x,y,[-R*1.52,-R*1.52*sq,R*1.52,R*1.52*sq],0,(i,j)=>{
  const X=i/R,Y=j/R/sq,d=hypot(X,Y),c=cos(rot),s=sin(rot),u=X*c+Y*s,v=Y*c-X*s;
  if(d<1){if(d>.94)return P.gold[5];const h=hypot(u,v-.47),l=hypot(u,v+.47);if(h<.14)return P.sky[1];if(l<.14)return P.paper[6];return (l<.47||(u>0&&h>=.47))?P.sky[d>.8?0:1]:P.paper[d>.8?5:6]}
  if(!ring8||d<1.1||d>1.48)return 0;if(d<1.14||d>1.44)return P.gold[4];
  const q=((atan2(v,u)/TAU*8)%8+8)%8,m=floor(q),e=(q-m-.5)*2,b=floor((d-1.17)/.085),r=(d-1.17)/.085-b;return b<0||b>2||r>.62||abs(e)>.62?0:(0b110100101011100010111001>>m*3+b&1)&&abs(e)<.12?0:P.gold[6]; // 八卦爻
 },P.gold[0],k);
}
F.ultimate('tao_unity',{tint:'14,16,34',self:true,live(b,f,A){
 const {n,since:h,t,px,hy}=A,hit=h<.48;
 if(n>0||hit)taiji(b,px,hy+4,43,.3,t*.7,n>0?.9:1-h/.45);
 for(let i=0;i<3;i++){ // 每用去一次行動，燒掉一道籙
  const gone=i>=n;if(gone&&!(hit&&i===n))continue;const an=t*1.2+i*TAU/3,z=gone?h/.48:0,g=sin(an)>0?f:b,x=px+cos(an)*52,y=hy-44+sin(an)*13-z*34+sin(t*2+i)*3;
  talisman(g,x,y,.62,sin(t+i)*.12,i,1-S((z-.3)/.6),.55+.45*abs(sin(an)));if(gone){for(let q=0;q<4;q++)shard(f,x-8+q*5,y+12,18*(1-z),4,.2*sin(t*20+q),P.fire,1,q,INK.fire);sparks(f,310+i,26,x,y,h,130,P.gold,-60,.42)}
 }
},paint(b,f,A){
 const {a,t,px,hy}=A,cy=hy-46,join=S((a+.42)/.36),mk=S((a+1.3)/.3)*(1-S((a+.42)/.3));
 for(let n=0;n<5;n++)if(mk>.1){const y=hy-10-n*16;ribbon(b,f,u=>{const an=u*3.3+n*2.3+t*1.4,R=30+n%2*7;return [px+cos(an)*R,y+sin(an)*8,sin(an)>0]},0,1,7-n%3,tint(P.evil,clamp(mk*1.6-n*.12)),50)} // 晦氣
 if(a<.02)for(let n=0;n<3;n++){ // 三籙繞身燒去晦氣，再疊合為一
  const s=S((a+1.4-n*.14)/.25);if(s<=0)continue;const an=n*TAU/3+a*4.2+.4,R=lerp(66,0,join),x=px+cos(an)*R,y=lerp(cy-4,cy-18,join)+sin(an)*R*.34,g=sin(an)>0||join>.6?f:b;
  halo(b,x,y,44,SEALS[n],.7*s);if(join<.9)ribbon(b,f,u=>{const q=an-1.5*(1-u);return [px+cos(q)*R,y+(1-u)*10+(sin(q)-sin(an))*R*.34,sin(q)>0]},0,s,5,n===2?P.water:n?P.spring:P.fire,40);
  talisman(g,x,y-(1-s)*60,1.18+join*.25,sin(t*3+n)*.1*(1-join)+(n-1)*.35*(1-join),n,s,lerp(cos(an*.5+t),1,join));
 }
 if(a<0){if(a>-.4)gather(f,px,cy-18,a+.4,.38,P.gold,61,80,120);return}
 const o=out(a/.16),set=S((a-.42)/.36);
 rays(b,px,cy-6,205,P.gold,1-a/.5,24,a*.8);halo(b,px,cy-6,150,P.gold,1-a/.5);
 taiji(b,px,lerp(cy-6,hy+4,set),lerp(30+34*o,43,set),lerp(1,.3,set),a*1.6+1,1);
 for(let n=0;n<3;n++){const z=(a-n*.08)/.5;if(z>0&&z<1){const R=54+120*out(z);ellipse(b,px,cy-6,R,R,tint(SEALS[n],(1-z)*1.8),2+4*(1-z),1,0)}}
 for(let i=0;i<14;i++){const z=(a-i%4*.03)/.75;if(z>0&&z<1){const an=i/14*TAU+z,R=46+90*out(z);glyph(f,px+cos(an)*R,cy-6+sin(an)*R*.8-z*14,i,P.gold[z<.4?6:z<.7?5:3])}}
 wave(b,px,hy+5,180,P.gold,a,.5);sparks(f,62,70,px,cy,a,240,P.gold,20,.55);motes(f,63,36,px,cy,80,50,a-.05,.8,P.gold,50);
}});

// ---- 金剛不滅：金剛杵一擊震落黑霧，三層金鐘罩身 ----
function vajra(g,x,y,s,k){
 shape(g,x,y,[-24*s,-62*s,24*s,62*s],0,(u,v)=>{u/=s;v/=s;const q=abs(v),A=abs(u);if(q<11)return hypot(u/8,v/11)<1?P.gold[u<-2?5:u<3?4:2]:0;if(q<17)return A<11-abs(q-14)*.8?P.gold[q>15?5:3]:0;
  const z=(q-17)/42;if(z>1)return 0;const c=15*sin(PI*min(1,z*1.02)**.8)+1.5;if(A<3.4*(1-z*.7))return P.gold[u<0?6:4];if(abs(A-c)<3.3*(1-z*.35))return P.gold[u<0?(A<c?5:4):(A<c?3:2)];return z>.93&&A<5?P.gold[6]:0},P.gold[0],k);
}
const bellW=v=>v<.01?.02:.56+.24*v+.2*clamp((v-.78)/.22)**1.6-.56*clamp((.16-v)/.16)**2; // 鐘形半寬
function bell(b,f,x,y,s,k,shine){
 if(k<.1)return;const H=100*s,W=55*s,p=tint(P.gold,k);
 veil(b,x-W-2,y-H,x+W+2,y,P.gold,(i,j)=>{const v=(j-y+H)/H,q=abs(i-x)/(W*bellW(v));return q<1?(.1+.42*q**4+.25*shine)*k:0});
 f.shade(x-W-3,y-H-7,x+W+3,y+9,p,(i,j)=>{
  const v=(j-y+H)/H;if(v<0)return hypot(i-x,(j-y+H+1)*1.1)<6.5&&hypot(i-x,(j-y+H+1)*1.1)>3?.8:0;const w=W*bellW(min(1,v)),q=(i-x)/w,e=abs(q)<1?Math.sqrt(1-q*q):0;
  if(v<=1&&abs(abs(i-x)-w)<1.7)return .72+.28*(q<0)+shine*.2;const lip=y+7*e*s;if(abs(j-lip)<1.9&&abs(q)<=1)return .9;if(abs(j-(lip-9*s))<.8&&abs(q)<=1)return .6;
  return v>.2&&v<.86&&abs(q+.72)<.045?.62+shine*.3:0},.05,.02);
}
F.ultimate('bulwark_immortal',{tint:'36,22,6',self:true,live(b,f,A){
 const {n,since:h,t,px,hy}=A,hit=h<.48;
 for(let i=0;i<3;i++){const gone=i>=n,s=.98+i*.13;if(gone&&!(hit&&i===n))continue;const z=gone?h/.48:0;bell(b,f,px,hy+6+i*2,s*(1+z*.35),(gone?1-S(z):i===n-1?1:.7),hit?exp(-h*7):.12+.1*sin(t*2+i))}
 if(hit){const R=60+h*220;ellipse(b,px,hy-44,R,R*.9,tint(P.gold,1-h/.46),3,1,0);chips(f,px,hy-50,h,16,320+n,P.gold,INK.gold,1.3);sparks(f,321,44,px,hy-46,h,240,P.gold,90,.42)}
},paint(b,f,A){
 const {a,t,px,hy}=A,cy=hy-46,go=clamp((a+.2)/.2),y=go>0?lerp(max(A.h*.24+62,hy-190),hy-52,go*go):max(A.h*.24+62,hy-190)+3*sin(t*4),k=S((a+1.15)/.3)*(1-S((a-.16)/.24));
 const mist=S((a+1.3)/.35),drop=out((a+.02)/.45);
 if(mist>.1&&a<.45)for(let n=0;n<7;n++){const y0=lerp(hy-92+n*15,hy+5,drop),R=(27+n*5%4*5)*(1+drop*1.6);ribbon(b,f,u=>{const an=u*3.5+n*2.1+t*1.7*(a<0?1:.3);return [px+cos(an)*R,min(hy+6,y0+sin(an)*8),sin(an)>0]},0,1,8-n%3,tint(P.evil,mist*(1-S((a-.2)/.25))),56)} // 黑霧被震落
 halo(b,px,y,84,P.gold,.9*k);if(go>0&&a<.12)veil(b,px-20,0,px+20,y,P.gold,(i,j)=>(1-abs(i-px)/18)*(j/y));vajra(go>0?b:f,px,y,1.05,k);
 if(a<-.15)gather(f,px,y,a+1.1,.85,P.gold,71,80,110);if(a<0)return;
 for(let i=0;i<3;i++){const z=clamp((a-i*.1)/.16);if(z>0)bell(b,f,px,hy+6+i*2,(.98+i*.13)*(1.5-.5*out(z)),S(z*1.5),1-S((a-i*.1)/.3));const q=(a-i*.1)/.42;if(q>0&&q<1){const R=50+(110+i*24)*out(q);ellipse(b,px,cy,R,R*.92,tint(P.gold,(1-q)*1.7),2+5*(1-q),1,0)}} // 三聲鐘，三層罩
 rays(b,px,cy,200,P.gold,1-a/.46,20,.1);halo(b,px,cy,140,P.holy,1-a/.4);wave(b,px,hy+6,190,P.gold,a,.5);wave(b,px,hy+6,140,P.earth,a-.07,.45);
 dust(f,px,hy+10,96,24,a,72,.55);sparks(f,73,90,px,hy-10,a,270,P.gold,60,.6);motes(f,74,34,px,cy,80,46,a-.1,.75,P.gold,60);
}});

// ---- 一劍開天：長劍自地面挑起，雲海一分為二，晨光由天隙落下 ----
function greatsword(g,x,y,s,an,k,cut){
 shape(g,x,y,[-26*s,-176*s,26*s,40*s],an,(u,v)=>{if(v+y>cut)return 0;u/=s;v/=s;const A=abs(u);
  if(v<-6&&v>-172){const w=min(10.5,(v+172)*.34);if(A<w)return A<1.1&&v<-22?P.gold[4]:A>w-1.7?P.steel[u<0?6:4]:P.steel[u<0?5:v<-150?4:3]}
  if(v>=-9&&v<2&&A<23-abs(v+3)*.8)return A<5&&abs(v+3)<4?P.soul[5]:P.gold[u<0?5:3];if(v>=2&&v<30&&A<3.6)return ((v+u)%6+6)%6<2?P.gold[3]:P.steel[1];return v>=30&&v<38&&hypot(u,v-34)<5.4?P.gold[4]:0},INK.steel,k);
}
F.ultimate('sword_heaven',{tint:'12,18,44',paint(b,f,A){
 const {a,t,ex,ey,w}=A,cy=ey-42,sea=S((a+1.35)/.5)*(1-S((a-.62)/.26)),open=out(a/.5),up=out((a+.13)/.24);
 if(a>-.02){ // 天隙晨光
  const o=S((a+.02)/.12)*(1-S((a-.5)/.38)),T=6+44*open;veil(b,ex-T*1.9,0,ex+T*1.9,ey+14,P.holy,(i,j)=>{const v=j/ey,c=abs(i-ex)/(T*(1+v*.75));return c<1?(1-c*c*.8)*(1.02-v*.3)*o*clamp((ey+16-j)/30):0});
  for(let n=0;n<5;n++){const s=(n-2)*.17;veil(b,ex+min(0,s*ey)-14,0,ex+max(0,s*ey)+14,ey,P.gold,(i,j)=>{const c=abs(i-ex-s*j)/(3+j*.045);return c<1?(1-c)*.95*o*(1-j/ey*.5):0})}
 }
 for(let L=0;L<2;L++)for(let i=0;i<7;i++){const s=i<3.5?-1:1,x=ex+(i-3)*50+(L?25:0)+sin(t*.8+i+L)*5,d=(x<ex?-1:1)*open*(120+30*L);cloud(b,x+d,max(A.h*.25-22,ey-205)+(L?12:34)-abs(i-3)*2+(1-sea)*-30,1.15-L*.1,sea,80+i+L*9)} // 雲海
 if(a<-.05){gather(f,ex,ey-2,a+1.2,1,P.steel,81,90,130);const c=S((a+.9)/.5);ellipse(b,ex,ey+4,52*c,14*c,tint(P.steel,c),2,1,0);for(let i=0;i<9;i++){const z=((t*1.4+i*.31)%1);if(c>.3)line(f,[[ex-40+i*10,ey+4-z*56],[ex-40+i*10,ey-8-z*56]],i%3?1:2,P.steel[z<.5?6:4])}} // 劍氣先自地下透出
 if(up>0){const k=1-S((a-.42)/.3),y=lerp(ey+190,ey-34,up)-S((a-.1)/.6)*30;halo(b,ex,y-90,90,P.steel,.7*k);greatsword(f,ex,y,1.04,0,k,ey+7);
  if(a<.34)veil(b,ex-46,max(0,y-170),ex+46,ey+6,P.steel,(i,j)=>(1-abs(i-ex)/(16+26*clamp((j-y+170)/170)))*(1-S(a/.34)))}
 if(a<0)return;
 for(const s of [-1,1]){const z=a/.34;if(z<1)ribbon(b,f,u=>[ex+s*(10+52*sin(u*PI*.62)),lerp(ey+4,14,u),true],clamp(z*1.5-.6),clamp(z*1.7),9*(1-z*.5),P.steel,110)} // 上挑的雙弧劍光
 lens(f,ex,cy-24,190,11,P.steel,a,.24,PI/2);lens(f,ex,cy,120,8,P.gold,a,.18);rays(b,ex,16,240,P.gold,1-a/.6,22,.1);halo(b,ex,cy,140,P.steel,1-a/.4);
 wave(b,ex,ey+6,180,P.steel,a,.5);wave(b,ex,ey+6,130,P.gold,a-.07,.45);dust(f,ex,ey+10,86,30,a,82,.6);chips(f,ex,ey-4,a,20,83,P.earth,INK.earth,1.6);
 sparks(f,84,100,ex,ey-20,a,340,P.steel,90,.6,-2.3,-.85);motes(f,85,44,ex,cy-30,110,70,a-.1,.75,P.gold,-34);
}});

// ---- 鎖天反陣：四根鎖柱落地成陣；每次受擊，一條鎖鏈反抽敵人 ----
const POSTS=[[-46,-9,0],[46,-9,0],[-60,9,1],[60,9,1]];
function post(g,x,y,H,k,glow){
 shape(g,x,y,[-10,-H-13,10,5],0,(u,v)=>{const A=abs(u);if(v>-3)return A<9?P.xuan[u<-3?4:2]:0;if(v<-H)return v>-H-4&&A<8?P.gold[u<0?5:3]:A<(v+H+13)*.75?P.gold[u<0?5:3]:0;if(A>5.4)return 0;const q=(-v+3)%17;if(q<3)return P.gold[u<-1?4:2];return A<1.2&&q>7&&q<13?(glow>.4?P.soul[6]:P.soul[3]):P.xuan[u<-2.4?5:u<1.6?3:1]},P.xuan[0],k);
}
function array(b,f,px,hy,k,drop,glow,n=3,t=0){
 const top=[];for(const [i,[x,y,front]] of POSTS.entries()){const z=clamp(drop*1.6-i*.2),H=front?48:66,Y=hy+y-(1-z*z)*210;top.push([px+x,Y-H+4]);if(z>0)post(front?f:b,px+x,Y,H,k,glow)}
 return top;
}
F.ultimate('chain_array',{tint:'12,14,32',self:true,live(b,f,A){
 const {n,since:h,t,px,hy,ex,ey}=A,hit=h<.48;if(!n&&!hit)return;const k=n?1:1-S((h-.2)/.26),g=hit?1-h/.4:.3+.3*sin(t*3),cy=ey-42;
 ellipse(b,px,hy+3,66,17,tint(P.soul,.7*k),1.6,1,0);array(b,f,px,hy,k,2,g);
 const L=[[b,-46,-66,46,-66,9],[f,-60,-26,60,-26,10],[b,-46,-34,46,-34,10]];
 for(let i=0;i<n;i++){const [g0,x0,y0,x1,y1,s]=L[i];chain(g0,px+x0,hy+y0,px+x1,hy+y1,s+sin(t*2+i)*1.5,P.steel,1)}
 if(hit){ // 反抽：鎖鏈甩出、抽中、收回
  const z=clamp(h/.14),r=S((h-.24)/.2),X=lerp(lerp(px+44,ex,z),px+44,r),Y=lerp(lerp(hy-44,cy,z),hy-44,r);chain(f,px+44,hy-44,X,Y,(n&1?-1:1)*46*(1-z)+sin(h*40)*5*(1-r),P.steel,1-S((h-.36)/.1),1.35);
  const q=h-.13;if(q>=0){lens(f,ex,cy,120,11,P.steel,q,.2,n&1?.6:-.6);halo(b,ex,cy,100,P.soul,1-q/.3);rays(b,ex,cy,130,P.steel,1-q/.26,12,n);sparks(f,330+n,60,ex,cy,q,270,P.steel,80,.34)}
 }
},paint(b,f,A){
 const {a,t,px,hy}=A,cy=hy-46,d=clamp((a+.62)/.5)*1.0,top=array(b,f,px,hy,S((a+.75)/.15),d*1.0,S((a+.1)/.1)*(1-S((a-.3)/.4))+.2);
 if(a<-.35){halo(b,px,cy,90,P.soul,.7*S((a+1.1)/.4));for(let n=0;n<4;n++){const [x,y]=POSTS[n],z=S((a+1.1-n*.08)/.3);ellipse(b,px+x,hy+y,13*z,4.5*z,tint(P.soul,z),1.4,1,0);veil(b,px+x-9,0,px+x+9,hy+y,P.soul,(i,j)=>(1-abs(i-px-x)/8)*.6*z)}} // 落點先亮
 for(const [n,[x,y]] of POSTS.entries()){const at=-.62+(n*.2+1)/1.6*.5;dust(f,px+x,hy+y+4,22,9,a-at,90+n,.35);sparks(f,94+n,18,px+x,hy+y,a-at,150,P.steel,120,.3,-3,-.1)}
 const link=clamp((a+.14)/.14);if(link>0){ // 鎖鏈互扣，直鎖上天
  const g=(q,x0,y0,x1,y1,s)=>chain(q,x0,y0,lerp(x0,x1,link),lerp(y0,y1,link),s*link,P.steel,1);g(b,px-46,hy-66,px+46,hy-66,9);g(b,px+46,hy-34,px-46,hy-34,10);g(f,px-60,hy-26,px+60,hy-26,10);
  const sky=1-S((a-.36)/.24);if(sky>.1)for(const [n,[x,y]] of top.entries())chain(n<2?b:f,x,y,lerp(x,px+(n%2?1:-1)*(n<2?14:26),link),lerp(y,-14,link),0,tint(P.steel,sky),1,1.25);
 }
 if(a<0)return;
 for(let n=0;n<3;n++){const z=(a-n*.08)/.48;if(z>0&&z<1){const R=60+130*out(z);ellipse(b,px,hy+3,R,R*.28,tint(n&1?P.steel:P.soul,(1-z)*1.8),2.4*(1-z)+1,1,0)}}
 rays(b,px,cy,195,P.soul,1-a/.42,16,.2);halo(b,px,cy,140,P.steel,1-a/.42);lens(f,px,hy-26,130,8,P.soul,a,.2);lens(f,px,20,110,9,P.steel,a,.22);dust(f,px,hy+10,90,20,a,98,.5);sparks(f,99,80,px,hy-30,a,250,P.steel,90,.55);motes(f,100,28,px,cy,80,44,a-.1,.7,P.soul,56);
}});

// ---- 頓悟天機：天書翻頁，字光入身，留下一枚悟印 ----
function book(g,x,y,s,open,flip,k){
 shape(g,x,y,[-60*s,-32*s,60*s,32*s],0,(u,v)=>{u/=s;v/=s;const W=54*open,A=abs(u);if(A>W+3)return 0;const c=5*sin(min(1,A/max(1,W))*PI*.75),V=v+c;if(A>W||V<-24||V>24)return V>-26&&V<27?P.mind[A<4?2:1]:0;if(A<1.4)return P.paper[1];if(V>21.5)return P.paper[2];
  const line0=((V+24)%7),col=A/W;if(A>7&&A<W-6&&V>-19&&V<17&&line0>2&&line0<4.6&&(floor(A/3.2)*7+floor((V+24)/7)*5+(u>0?3:0))%5>0)return P.mind[2];return P.paper[col<.12?3:u<0?5:4]},P.mind[0],k);
 for(const q of flip){const z=((q%1)+1)%1,e=cos(z*PI),L=52*open*s;shape(g,x,y,[min(0,e*L)-1,-40*s,max(0,e*L)+1,26*s],0,(u,v)=>{const m=u/(e*L||1);if(m<0||m>1)return 0;const V=v/s+sin(z*PI)*15*m;return V>-24&&V<21?(m>.94?P.paper[3]:(floor((V+24)/3.5)&1)&&m>.15&&m<.85&&V>-19&&V<16&&floor(m*14)%4?P.mind[3]:P.paper[6]):0},P.mind[1],k)}
}
function insight(b,f,x,y,s,t,k){ // 悟印：蓮瓣托著一點明光
 if(k<.1)return;halo(b,x,y,30*s,P.gold,.8*k);
 shape(f,x,y,[-15*s,-15*s,15*s,15*s],0,(u,v)=>{const d=hypot(u,v)/(14*s),an=atan2(v,u)+t*.6,p=.66+.32*abs(cos(an*3));if(d<.24)return P.gold[6];if(d<.34)return P.mind[1];return d<p?(d>p-.13?P.mind[5]:abs(((an*3/PI)%1+1)%1-.5)>.42?P.mind[2]:P.mind[d<.55?4:3]):0},P.mind[0],k);
}
F.ultimate('sage_revelation',{tint:'18,14,44',self:true,live(b,f,A){
 const {time,px,hy}=A,rel=A.raw-2.54,y=hy-112+sin(time*2)*2;
 if(rel<0){insight(b,f,px,y,1,time,1);for(let i=0;i<4;i++){const an=time*1.6+i*PI/2;f.dot(px+cos(an)*21,y+sin(an)*8,2,P.gold[sin(an)>0?6:3])}return}
 const z=rel/.45,e=S(rel/.13);insight(b,f,px,lerp(y,hy-46,e),1+e*.6,time*4,1-S((rel-.13)/.14));if(rel>.1){const q=rel-.1,R=16+q*260;ellipse(b,px,hy-46,R,R,tint(P.mind,1-q/.34),3,1,0);rays(b,px,hy-46,130,P.gold,1-q/.3,14,.3);sparks(f,340,50,px,hy-46,q,220,P.gold,0,.34)}
},paint(b,f,A){
 const {a,t,px,hy}=A,cy=hy-46,x=px+3,y=max(40,hy-142)+3*sin(t*2.4),open=S((a+1.25)/.4),k=S((a+1.4)/.2)*(1-S((a-.32)/.3));
 halo(b,x,y,110,P.mind,.85*k);rays(b,x,y,150,P.gold,.55*k,18,t*.35);
 const flip=[];if(a>-.85&&a<.05)for(let n=0;n<5;n++){const z=(a+.85)*3.6-n*.24;if(z>0&&z<2.9)flip.push(z)} // 書頁連翻
 book(f,x,y,1.02,max(.08,open),flip,k);
 const r=seeded(101);for(let i=0;i<34;i++){ // 字光由書頁流下入身
  const at=-.75+r()*.7,z=(a-at)/.42,x0=x+(r()-.5)*96,sw=(r()-.5)*56;if(z<=0||z>=1)continue;const e=z*z;glyph(f,lerp(x0,px,e)+sin(z*PI)*sw,lerp(y+16,cy,e),i,z<.35?P.gold[6]:z<.75?P.gold[5]:P.mind[5]);
 }
 if(a>-.7&&a<.1)halo(b,px,cy,70,P.gold,.7*S((a+.7)/.6));if(a<0)return;
 for(let n=0;n<3;n++){const z=(a-n*.09)/.5;if(z>0&&z<1){const R=20+140*out(z);ellipse(b,px,cy,R,R,tint(n===1?P.gold:P.mind,(1-z)*1.8),2+4*(1-z),1,0)}} // 頓悟：三圈明光由心口擴開
 rays(b,px,cy,205,P.mind,1-a/.44,24,-.4*a);rays(b,px,cy,130,P.gold,1-a/.34,12,.3);halo(b,px,cy,140,P.gold,1-a/.4);wave(b,px,hy+5,170,P.mind,a,.5);
 const m=S((a-.12)/.3);if(m>0)insight(b,f,px,lerp(cy,hy-112,m),lerp(1.9,1,m),t,S(m*3));sparks(f,102,70,px,cy,a,240,P.gold,0,.55);motes(f,103,40,px,cy,84,50,a,.8,P.mind,70);
}});
// 沒有可冷卻的主動技時：天眼睜開，星矛貫落
F.ultimate('sage_lance',{tint:'10,10,40',paint(b,f,A){
 const {a,t,ex,ey}=A,cy=ey-42,y=max(A.h*.26+27,ey-140),op=S((a+.95)/.4)*(1-S((a-.3)/.25)),go=clamp((a+.14)/.14),k=1-S((a-.2)/.3);
 halo(b,ex,y,120,P.mind,.9*S((a+1.2)/.4)*(1-S((a-.3)/.3)));rays(b,ex,y,165,P.mind,.7*op,20,t*.3);
 if(a>-1.2)shape(f,ex,y,[-62,-32,62,32],0,(u,v)=>{const e=1-(u/60)**2;if(e<=0)return 0;const H=27*e*max(.07,op);if(abs(v)>H)return 0;if(abs(v)>H-2.6)return P.gold[v<0?5:3];const d=hypot(u,v);if(d<7)return d<3?P.gold[6]:P.mind[0];if(d<18)return P.mind[((atan2(v,u)*14/TAU+20)%1<.35)?5:d<11?4:2];return d<20?P.mind[0]:P.paper[v<-H*.4?4:6]},P.mind[0],S((a+1.2)/.25)*(1-S((a-.34)/.22)));
 if(a>-.8&&a<-.14)gather(f,ex,y,a+.8,.62,P.gold,111,90,130);
 if(go>0&&k>.05){const Y=lerp(y+10,ey+4,go*go);veil(b,ex-24,y,ex+24,Y,P.mind,(i,j)=>(1-abs(i-ex)/20)*k);
  shape(f,ex,Y,[-15,-150,15,3],0,(u,v)=>{const A0=abs(u);if(v+Y<y+8)return 0;if(v>-46){const w=min((-v+1)*.42,12.5*clamp((v+46)/12+.35));return A0<w?(A0<1.4?P.gold[6]:P.mind[u<0?6:4]):0}if(v>-53&&A0<11-(-46-v))return P.gold[4];return A0<2.8&&v>-150?P.mind[u<0?6:3]:0},P.mind[0],k)}
 if(a<0)return;
 for(let n=0;n<8;n++){const an=n*PI/4,z=a/.4;if(z<1){const D=20+120*out(z);shard(f,ex+cos(an)*D,cy+sin(an)*D*.7,30*(1-z),5,an+PI/2,n&1?P.gold:P.mind,1-S((z-.6)/.4),n,P.mind[0])}}
 lens(f,ex,cy,170,12,P.mind,a,.22);lens(f,ex,cy,190,12,P.gold,a,.2,PI/2);halo(b,ex,cy,150,P.mind,1-a/.42);wave(b,ex,ey+5,180,P.mind,a,.5);wave(b,ex,ey+5,130,P.gold,a-.06,.45);dust(f,ex,ey+10,80,24,a,112,.5);sparks(f,113,110,ex,cy,a,320,P.mind,70,.6);motes(f,114,36,ex,cy,90,50,a-.05,.75,P.gold,46);
}});

// ---- 九霄天幕：九道流光自天垂落，圍成天幕；破裂時織成飛虹反擊 ----
const NINE=[P.fate,P.gold,P.paper,P.spring,P.wind,P.soul,P.water,P.mind,P.air],BOW=[P.blood,P.gold,P.paper,P.spring,P.soul,P.mind];
function canopy(b,f,px,hy,t,k,R=60,H=126){ // 一整片連續的垂幕：褶影隨波移動，九色依序相接，上緣亮邊、往下漸透
 k=Math.round(clamp(k)*8)/8;if(k<=0)return;
 const wave=i=>3.5*sin(i*.075+t*1.5)+2*sin(i*.17-t*2.1),x0=floor(px-R),x1=floor(px+R),q=b.box(x0,hy-H-8,x1+1,hy+4);
 if(q)for(let i=q[0];i<q[2];i++){
  const u=(i-px)/R,top=hy-H+30*u*u+wave(i),hem=hy-3-9*u*u+2.5*sin(i*.16+t*2),n=(u+1)*4.5+.3*sin(t+i*.06),fold=sin(i*.42+2.2*sin(t*.8+i*.05)),p=NINE[max(0,min(8,floor(n)))];
  const tone=fold>.45?6:fold>-.35?5:4,col=p[tone]&0xffffff;
  for(let j=max(q[1],Math.round(top));j<=hem&&j<q[3];j++){
   const v=(j-top)/(hem-top),edge=j-top<2||hem-j<2,m=edge?235:Math.round((1-v)*4)/4*70+62+(fold>.45?26:0),z=j*b.w+i;if(!b.d[z]||edge)b.d[z]=(((edge?p[6]:col)&0xffffff)|Math.round(m*k)<<24)>>>0;
  }
 }
 for(let i=-R;i<=R;i++){const u=i/R,s=Math.sqrt(1-u*u),c=tint(NINE[max(0,min(8,floor((u+1)*4.5)))],k),Y=hy+3+s*10+1.5*sin(i*.2-t*2);if(s>.05){f.dot(px+i,Y,2,c[4]);f.dot(px+i,Y-1,1,c[6])}} // 幕腳前緣
}
F.ultimate('cloud_canopy',{tint:'14,20,44',self:true,live(b,f,A){
 const {time,raw,counter,px,hy,ex,ey}=A,cy=ey-42;if(!counter){canopy(b,f,px,hy+4,time,1);return}
 const h=raw-2.01,z=clamp((h-.1)/.2),tail=clamp((h-.38)/.3);if(h<.34){const q=h/.34;canopy(b,f,px,hy+4,time*2,1-q,60+q*46)}
 if(z>0&&tail<1)for(let n=0;n<6;n++){const o=(n-2.5)*5;ribbon(f,f,u=>[lerp(px+10,ex,u),lerp(hy-50,cy,u)-sin(u*PI)*64+o*(1-.35*u),true],tail,z,6,tint(BOW[n],(1-tail)*2),120)} // 天幕抽絲，織成飛虹
 const q=h-.3;if(q>=0){halo(b,ex,cy,130,P.soul,1-q/.36);rays(b,ex,cy,170,P.holy,1-q/.32,18,.2);lens(f,ex,cy,140,11,P.holy,q,.2);for(let n=0;n<6;n++)sparks(f,350+n,16,ex,cy,q,280,BOW[n],70,.42);wave(b,ex,ey+5,150,P.soul,q,.42)}
},paint(b,f,A){
 const {a,t,px,hy}=A,cy=hy-48,Y=hy+4,set=S((a-.12)/.3);
 for(let i=0;i<5;i++)cloud(b,px+(i-2)*52+sin(t+i)*4,max(A.h*.25,hy-255)+i%2*8,1,S((a+1.2)/.4)*(1-S((a-.25)/.35)),120+i);
 for(let n=0;n<9;n++){ // 九道流光依序垂落
  const at=-.98+n*.1,z=clamp((a-at)/.26),an=n/9*TAU+t*.35,s=sin(an),g=s>.25?f:b,x=px+cos(an)*54;if(z<=0)continue;const k=1-set;
  if(k>.08)ribbon(g,g,u=>[x+sin(u*7+t*3+n)*5*(1-u*.6)+(1-u)*(x-px)*.5,lerp(max(A.h*.25-7,hy-262),Y+s*13,u),true],0,z*z*(3-2*z),s>.25?5:8,tint(NINE[n],k),130);
  const q=a-at-.24;if(q>=0&&q<.4){ellipse(b,x,Y+s*13,8+q*70,3+q*20,tint(NINE[n],1-q/.4),1.6,1,0);sparks(f,121+n,12,x,Y+s*13,q,130,NINE[n],90,.3,-2.8,-.3)}
 }
 if(a<0)return;
 canopy(b,f,px,Y,t,set);
 for(let n=0;n<6;n++){const z=(a-n*.035)/.52;if(z>0&&z<1){const R=56+130*out(z);ellipse(b,px,cy,R,R*.94,tint(BOW[n],(1-z)*1.7),2+2*(1-z),1,0)}}
 rays(b,px,cy,200,P.holy,1-a/.44,27,a*.5);halo(b,px,cy,145,P.soul,1-a/.45);wave(b,px,Y,180,P.soul,a,.5);for(let n=0;n<3;n++)motes(f,131+n,18,px,cy,86,52,a-.04,.8,NINE[n*3+1],60);sparks(f,134,60,px,cy,a,240,P.holy,10,.5);
}});
Object.assign(F.kit,{shape,lit,chain,cloud,axe,talisman,greatsword});
})(window);
