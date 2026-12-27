// 像素版特效 P03：九職業機制與職業普攻。畫面設計見 docs/pixel-vfx-batches.csv。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.shape)return;
const {TEXEL}=F,{tint,P,INK,S,clamp,hex,Layer,veil,halo,ring,slash,shard,line,sparks,gather,star,dust,lerp,rays,lens,wave,motes,square,ribbon,ellipse,arc,hexring,shape,lit,chain,cloud,axe,talisman,greatsword}=F.kit;
const {PI,sin,cos,min,max,abs,floor,ceil,atan2,exp}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const pal=s=>s.split(' ').map(hex);
P.jade=pal('06281e 0e4a36 1c7a56 3cae7c 7cdca8 c4f8d8 f8fff4');
P.dusk=pal('0a0616 1c0e34 3c1e68 6c3cac a878ec dcc4ff ffffff');
P.brass=pal('2c1408 58300e 8a5418 bc8428 e4b850 fce898 fffce0');
const out=v=>1-(1-clamp(v))**3;
const leaf=(g,x,y,s,an,k)=>shape(g,x,y,[-9*s,-5*s,9*s,5*s],an,(u,v)=>{const e=u/(8*s);if(abs(e)>=1)return 0;const w=3.8*s*(1-e*e);return abs(v)>w?0:abs(v)<.7&&e<.8?P.wood[2]:P.wood[v<0?5:4]},P.wood[0],k);
// 連續的火舌：寬 x0–x1、底 y、最高 H；k 控制整體高低與淡出
const flames=(g,x0,x1,y,H,t,k,p=P.fire)=>{if(k<.08)return;const c=(x0+x1)/2,W=(x1-x0)/2;g.shade(x0,y-H*1.5,x1,y+2,tint(p,min(1,k*2)),(i,j)=>{const u=abs(i-c)/W;if(u>=1)return 0;const T=.62+.26*sin(i*.36+t*7)+.2*sin(i*.83-t*11),L=H*T*(1-u*u)*k,v=(y+1-j+3*u*u)/max(1,L);return v>1||j>y+1-u*u*4?0:.82-v*.58},.04,.04)};
// 一團心火：下圓上尖，內焰明亮
const heartfire=(g,x,y,s,t,k)=>shape(g,x,y,[-10*s,-19*s,10*s,9*s],0,(u,v)=>{u=u/s-(v<0?sin(v*.24/s+t*9)*1.7*min(1,-v/(8*s)):0);v/=s;const w=v>0?Math.sqrt(max(0,49-v*v)):7*(1-(-v/18)**1.15),d=abs(u)/max(.1,w);return v>7||v<-18||d>1?0:v>-7&&hypot(u,(v-2)*.8)<3?P.fire[6]:P.blood[d<.45&&v>-10?5:d<.78?4:3]},P.blood[0],k);

// ======== 職業機制 ========
// ---- 護體真訣：四片玉甲逐次飛來扣合，貼身懸護 ----
function jade(g,x,y,s,an,q,k){ // 圭形玉甲：倒角邊、雲紋與亮面
 const W=11*s*max(.3,q),H=17*s;
 shape(g,x,y,[-W-1,-H-1,W+1,H+1],an,(u,v)=>{const a=u/W,b=v/H,e=max(abs(a),abs(b),(abs(a)+abs(b))*.72);if(e>1)return 0;if(e>.84)return P.jade[a+b<0?6:3];if(e>.74)return P.jade[1];const d=hypot(a*.9,b);if(abs(d-.4)<.075&&!(a>0&&b>-.1&&b<.2)||d<.12)return P.gold[a<0?5:4];return P.jade[b<-.25-a*.6?5:b<.3-a*.5?4:3]},P.jade[0],k);
}
const PLATES=[[-29,-60,0,.62],[29,-62,0,.62],[-33,-24,1,.8],[33,-26,1,.8]];
F.ultimate('guardian_aegis',{live(b,f,A){
 const {raw:t,time,px,hy}=A;
 for(const [i,[x,y,front,q]] of PLATES.entries()){
  const at=.16+i*.17,z=clamp((t-at+.16)/.16);if(z<=0)continue;const far=(1-z*z)*70,g=front?f:b,X=px+x+Math.sign(x)*far,Y=hy+y-far*.35+(z>=1?sin(time*1.7+i*1.6)*1.4:0);
  jade(g,X,Y,front?1:.92,Math.sign(x)*(front?-.1:.12)+(1-z)*2.2,q+(1-z)*.3,S(z*2));
  const h=t-at;if(h>=0&&h<.3){halo(b,px+x,hy+y,34,P.jade,1-h/.3);hexring(f,px+x,hy+y,12+h*70,tint(P.jade,1.3-h*4),2);sparks(f,400+i,14,px+x,hy+y,h,130,P.jade,60,.28)}
 }
 const h=t-.85;if(h>=0&&h<.5){halo(b,px,hy-42,80,P.jade,1-h/.45);ellipse(b,px,hy-42,46+h*90,52+h*90,tint(P.jade,1.4-h*2.9),3,1,0);sparks(f,410,36,px,hy-42,h,190,P.gold,40,.4)}
 if(t>.85)arc(b,f,px,hy+2,36,.28,0,TAU,2,P.jade,.8);
}});

// ---- 浴血狂意：血氣沿雙臂逆湧，心火隨傷勢愈跳愈烈 ----
F.ultimate('berserker_blood',{live(b,f,A){
 const {n:v,time:t,px,hy}=A;if(v<.03)return;
 const w=clamp(v*1.5),rate=lerp(1.1,2.6,w),q=(t*rate)%1,beat=exp(-q*7)+.55*exp(-abs(q-.24)*16),x=px+2,y=hy-46;
 halo(b,x,y,lerp(34,66,w)*(1+.16*beat),P.blood,.45+.4*w*beat);
 for(const s of [-1,1])for(let i=0;i<(w>.55?3:2);i++){ // 由指掌逆湧回心口
  const c=u=>{const e=u*1.15;return [px+s*(35-25*u*u+4*sin(u*7-t*5+i*2)),hy-14-u*42+sin(u*5+t*4+i)*3-i*5,i%2===0]},z=(t*rate*.55+i*.37+(s>0?.18:0))%1;
  ribbon(b,f,c,max(0,z*1.5-.55),min(1,z*1.5),lerp(4,7.5,w)-i,tint(P.blood,.55+.45*w),46);
 }
 if(w>.45)flames(b,px-40,px+40,hy+5,(w-.25)*46,t,1);
 heartfire(f,x,y,.62+.22*beat*(.5+w)+.2*w,t,1);
 if(q<.34){const R=8+q*lerp(50,110,w);ellipse(b,x,y,R,R,tint(P.blood,(1-q/.34)*1.3),2,1,0)}
}});

// ---- 追影步：足下生影，三道分身踏步追前 ----
F.ultimate('assassin_step',{tint:'10,4,26',nodim:true,self:true,under(c,index,t,arena){
 const a=t-.71,x=arena.px??arena.sx,y=arena.py??arena.sy,sx=arena.sx,M=root.PixelBattleMotion;if(!M||a<-.5||a>.62)return;
 for(let i=3;i>0;i--){const z=S((a+.42-i*.03)/.16)*(1-S((a-.1-(3-i)*.09)/.24));if(z<.06)continue;c.save();c.globalAlpha*=z*(.62-i*.12);M.sprite(c,'shadow',4,x-i*19-(x-sx)*.18*i,y+i,96);c.restore()}
},paint(b,f,A){
 const {a,px,hy,sx}=A;
 for(let i=0;i<3;i++){ // 三步踏影：每一步在地上綻開一圈墨影
  const at=-.36+i*.16,h=a-at,x=lerp(sx-22,px+6,(i+.4)/2.4);if(h<0||h>.55)continue;const k=1-S((h-.25)/.3);
  shape(b,x,hy+4,[-28,-9,28,9],0,(u,v)=>{const d=hypot(u/(12+14*out(h/.2)),v/(3+4*out(h/.2)));return d<1?P.dusk[d<.55?0:d<.8?1:2]:0},0,k);ellipse(b,x,hy+4,16+h*70,5+h*20,tint(P.dusk,1.3-h*2.8),2,1,0);
  for(let j=0;j<4;j++)ribbon(b,f,u=>[x+(j-1.5)*9-u*18+sin(u*6+j)*3,hy+3-u*(26+j%2*12)*out(h/.2),j&1],0,1,5*(1-h/.55),tint([P.dusk[0],P.dusk[0],P.dusk[1],P.dusk[2],P.dusk[2],P.dusk[3],P.dusk[4]],k),24);
 }
 const go=clamp((a+.3)/.3),end=S((a-.05)/.3);
 if(go>0&&end<1)for(let i=0;i<5;i++)ribbon(b,f,u=>[lerp(px-118,px-8,u),hy-10-i*15+sin(u*4+i)*3,i%2===0],clamp(go-.9+end),go,(i%2?4:6)*(1-end*.6),tint(P.dusk,(1-end)*1.6),60);
 if(a>=0){lens(f,px+14,hy-38,74,6,P.dusk,a,.22);sparks(f,430,40,px+8,hy-30,a,210,P.dusk,60,.4,-.9,.9);wave(b,px,hy+5,90,P.dusk,a,.34)}
}});

// ---- 道法自然：山風、水脈、青葉三氣循環相生 ----
F.ultimate('tao_balance',{live(b,f,A){
 const {raw:t0,time:t,px,hy}=A,k=S(t0/.6);if(k<.1)return;
 const y=hy-34,R=lerp(64,45,k),at=an=>[px+cos(an)*R,y+sin(an)*13+cos(an*1.0+.6)*7,sin(an)>0];
 for(let i=0;i<3;i++){
  const h=t*1.15+i*TAU/3,p=[P.air,P.water,P.wood][i];
  ribbon(b,f,u=>at(h-1.75*(1-u)),0,1,[4,5.5,4][i],tint(p,k),44);
  const [x,Y,front]=at(h),g=front?f:b;
  if(i===2)leaf(g,x,Y,1.05,h+PI/2+.3*sin(t*5),k);
  else if(i===1){shape(g,x,Y,[-6,-6,6,6],0,(u,v)=>{const d=hypot(u,v);return d<5?P.water[d<2&&u<1?6:u+v<0?5:3]:0},P.water[0],k)}
  else for(let j=0;j<10;j++){const e=j*.62,r=1+j*.62;g.dot(x+cos(e-h)*r,Y+sin(e-h)*r,2,P.air[5])} // 風渦
 }
 for(let i=0;i<3;i++){const z=(t*.42+i/3)%1,[x,Y,front]=at(t*.7+i*2.4);leaf(front?f:b,x*.9+px*.1+sin(z*9)*4,Y+16-z*34,.6,z*7+i,k*sin(PI*z))}
}});

// ---- 不動如山：層巒自足下升起，山泉淌落化為回復靈光 ----
const PEAKS=[[-46,60,40,0],[44,66,42,1],[0,96,56,2],[-24,46,34,3],[30,40,32,4]];
F.ultimate('bulwark_stillness',{tint:'14,26,22',nodim:true,self:true,paint(b,f,A){
 const {a,t,px,hy}=A,k=1-S((a-.48)/.34);
 halo(b,px,hy-46,104,P.jade,.7*S((a+.7)/.5)*k);
 for(const [i,[x,H,W]] of [[2],[0],[1],[3],[4]].map(q=>[q[0],PEAKS[q[0]]])){
  const z=out((a+.62-i*.05)/.42);if(z<=0)continue;const h=H*z,X=px+x,Y=hy+5,far=i===2?1:0;
  shape(b,X,Y,[-W,-h-1,W,2],0,(u,v)=>{ // 層岩：受光面、背光面、岩層與山頭青翠
   const e=-v/h,r=(1-e)*W*(.92+.09*sin(e*13+i*2));if(e<0||e>1||abs(u)>r)return v>=0&&v<2&&abs(u)<W*.9?P.earth[1]:0;const side=u-3*sin(e*9+i)+W*.08;
   if(e>.72&&e>.8+.05*sin(u*.8))return P.wood[side<0?5:3];if(((e*H*.34+sin(u*.16+i)*1.4)%5+5)%5<.9)return P.earth[side<0?2:1];return side<-r*.45?P.earth[5]:side<0?P.earth[4]:side<r*.5?P.earth[far?2:3]:P.earth[2]},INK.earth,k);
 }
 for(let i=0;i<3;i++){const h=a+.62-i*.1;if(h>0&&h<.6)dust(f,px+[-44,44,0][i],hy+9,40,14,h,440+i,.5)}
 const fall=clamp((a+.26)/.26);if(fall>0&&k>.08)for(const [x0,x1,wd] of [[-8,-34,6],[14,36,5]]){ // 山泉
  ribbon(b,b,u=>[px+lerp(x0,x1,u*u)+sin(u*8+t*9)*1.6,hy-74+u*78,true],0,fall,wd,tint(P.water,k),70);if(a>-.05)for(let j=0;j<3;j++){const z=(t*2+j/3)%1;ellipse(f,px+x1,hy+5,6+z*18,2+z*5,tint(P.water,(1-z)*k*1.3),1.4,1,0)}}
 if(a<0)return;
 halo(b,px,hy-40,96,P.spring,1-a/.5);wave(b,px,hy+6,140,P.jade,a,.5);ellipse(b,px,hy-42,40+a*150,44+a*140,tint(P.spring,1.4-a*2.8),3,1,0);
 for(let i=0;i<16;i++){const z=(a-i%5*.05)/.62;if(z<=0||z>=1)continue;const x=px+(i*37%80-40)+sin(z*6+i)*4,y=hy+2-z*(60+i%4*12);shape(f,x,y,[-4,-6,4,5],0,(u,v)=>{const w=v<0?3*(1+v/6):Math.sqrt(max(0,9-v*v*.8));return abs(u)<w&&v<3.6?P.spring[u<0&&v<1?6:4]:0},P.spring[1],1-S((z-.6)/.4))}
}});

// ---- 劍意連環：劍意逐柄入列，環環相扣；失手則盡散 ----
function qi(g,x,y,an,s,k,hot=0){ // 劍意凝成的光劍，尖端朝上
 shape(g,x,y,[-7*s,-29*s,7*s,13*s],an,(u,v)=>{u/=s;v/=s;const A=abs(u);if(v<1&&v>-28){const w=min(3.7,(v+28)*.5);return A<w?hot?P.steel[6]:A<.8?P.gold[5]:P.steel[u<0?6:4]:0}if(v>=0&&v<3&&A<6.2)return P.gold[u<0?5:3];if(v>=3&&v<10&&A<1.7)return P.steel[1];return v>=10&&v<12.5&&A<2.2?P.gold[4]:0},INK.steel,k);
}
F.ultimate('sword_chain',{live(b,f,A){
 const {n,recent:r,time:t,px,hy}=A,cy=hy-46,c=max(4,n),pos=i=>{const an=-PI/2+(i-(c-1)/2)*min(.62,2.6/c);return [px-4+cos(an)*50,cy+sin(an)*47+6+sin(t*2+i)*1.5,an+PI/2]};
 if(!n){if(r>0&&r<.31)for(let i=0;i<4;i++){const [x,y,an]=pos(i),z=r/.31;qi(b,x+cos(an-PI/2)*z*34,y+sin(an-PI/2)*z*20+z*z*46,an+z*(i<2?-2.4:2.4),1,1-S((z-.25)/.7));sparks(f,450+i,10,x,y,r,120,P.steel,140,.3)}return}
 for(let i=0;i<n-1;i++){ // 兩劍之間的扣環
  const [x0,y0]=pos(i),[x1,y1]=pos(i+1),x=(x0+x1)/2,y=(y0+y1)/2+4,z=i===n-2?clamp((r-.2)/.12):1;if(z>0){ellipse(b,x-3.5,y,7*z,5*z,P.gold,1.5,1,0);ellipse(b,x+3.5,y,7*z,5*z,P.steel,1.5,1,0)}}
 for(let i=0;i<n;i++){const [x,y,an]=pos(i),z=i===n-1?clamp(r/.24):1,e=1-out(z);qi(b,x+e*70,y-e*44,an+e*3,1,S(z*2),i===n-1&&r<.32)}
 if(r>.2&&r<.6){const [x,y]=pos(n-1),h=r-.2;halo(b,x,y,40,P.steel,1-h/.35);star(f,x,y-14,20*(1-h/.4),P.steel,2);if(n>=4){ellipse(b,px,cy,48+h*110,48+h*110,tint(P.gold,1.4-h*3.6),3,1,0);sparks(f,455,40,px,cy-20,h,200,P.gold,40,.36)}}
}});

// ---- 鏈式防禦：受擊處展開鎖子甲，受力沿環化為護盾 ----
F.ultimate('chain_guard',{live(b,f,A){
 const {raw:t,time,px,hy}=A,open=out((t-.1)/.5);if(open<=0)return;
 const mail=(g,x,y,W,H,k,dir)=>{ // 一片鎖子甲：交錯鐵環，光紋由受擊點往外傳
  const hot=t<1.2?t*95-8:((time*46)%150)-10;
  shape(g,x,y,[-W,-H,W,H],0,(u,v)=>{const e=hypot(u/W,v/H);if(e>1)return 0;if(e>.95)return P.brass[u*dir>0?5:4];
   const near=abs(hypot(u-dir*W*.7,v+6)-hot)<10,p=near?P.gold:P.steel; // 橫環一列壓一列，豎向小環相扣
   for(const q of [0,1]){const V=v+400+q*5,row=floor(V/10),m=((u+400+q*6)%12)-6,n=V%10-5,d=hypot(m/6.4,n/4.6);if(d>.62&&d<1)return p[n<-1.5?6:n<1.5?4:2]}return 0},0,k)};
 mail(b,px,hy-40,47*open,51*open,S(open*2),1); // 甲幕在身後，不遮住人物
 arc(b,f,px,hy-14,46*open,.26,0,PI,3,P.brass,1);arc(b,f,px,hy-8,43*open,.26,0,PI,2,P.steel,1);
 const h=t-.1;if(h>=0&&h<.4){lens(f,px+32,hy-46,52,7,P.steel,h,.2,-.5);halo(b,px+30,hy-46,52,P.gold,1-h/.35);sparks(f,460,44,px+32,hy-46,h,210,P.gold,110,.36)}
 const q=t-.91;if(q>=0&&q<.45){ellipse(b,px,hy-40,48+q*80,52+q*80,tint(P.brass,1.4-q*3.2),3,1,0);halo(b,px,hy-40,80,P.gold,1-q/.4)}
}});

// ---- 靈智推演：算籌與星珠撥出卦象，最長的冷卻退一格 ----
F.ultimate('sage_deduction',{live(b,f,A){
 const {raw:t,px,hy}=A,k=S(t/.2)*(1-S((t-1.5)/.4)),x=px+2,y=hy-116;if(k<.08)return;
 halo(b,x,y,72,P.mind,.7*k);
 shape(f,x,y,[-48,-26,48,26],0,(u,v)=>{const A0=abs(u),B=abs(v);if(A0<46&&B<24&&(A0>41||B>19.5))return P.brass[v<-19||u<-41?5:3];if(A0<=41&&B<=19.5){for(let r=0;r<3;r++)if(abs(v-(r-1)*12)<.8)return P.brass[2];return P.mind[0]}return 0},P.brass[0],k);
 const best=1;for(let r=0;r<3;r++)for(let i=0;i<6;i++){ // 珠子逐列撥動；中列在定音時整列退一格
  const s=S((t-.18-r*.22-i*.028)/.1),back=r===best?S((t-1.02)/.1):0,X=x-34+i*7.4+(i>2-r%2?s*27:0)-(i===3-r%2?back*8:0),Y=y+(r-1)*12,hot=r===best&&t>1.02&&t<1.4;
  shape(f,X,Y,[-5,-5.5,5,5.5],0,(u,v)=>{const d=hypot(u/3.8,v/4.8);return d<1?(hot?P.gold:P.mind)[d<.45&&u<1?6:u+v<0?5:3]:0},0,k);
 }
 for(let i=0;i<6;i++){ // 算籌落下排成一卦
  const z=clamp((t-.62-i*.06)/.12);if(z<=0)continue;const row=i,split=0b010110>>i&1,q=hy-70+row*6-(1-z)*30;for(const [a,b0] of split?[[-13,-3],[3,13]]:[[-13,13]])line(f,[[x+48+a,q],[x+48+b0,q]],3,tint(t>1.02&&t<1.35?P.gold:P.mind,k*z)[5]);
 }
 const h=t-1.02;if(h>=0&&h<.5){lens(f,x,y,86,7,P.gold,h,.24);ellipse(b,x,y,50+h*110,28+h*90,tint(P.gold,1.4-h*3),3,1,0);sparks(f,470,50,x,y,h,190,P.gold,60,.45);ribbon(f,f,u=>[x+sin(u*7)*10,lerp(y+30,hy-40,u),true],clamp(h*4-.5),clamp(h*4),5,P.gold,40);halo(b,px,hy-42,60,P.mind,h>.2?1-(h-.2)/.3:0)}
}});

// ---- 雲霄護體：三縷雲紗織成盾；盾破後每次行動聚回一縷 ----
function gauze(b,f,px,hy,t,k,z,n){
 for(let i=0;i<n;i++){const y=hy-14-i*(n>2?25:34),R=[46,50,43][i],h=t*(i&1?-.9:1.05)+i*2.1;
  ribbon(b,f,u=>{const an=h+u*TAU*.86;return [px+cos(an)*R,y+sin(an)*12+sin(an*3+t*2)*2,sin(an)>0]},0,z,[7,8,6][i],tint(P.air,k),80);
  if(z>.95){const an=h+TAU*.86,g=sin(an)>0?f:b,X=px+cos(an)*R,Y=y+sin(an)*12;for(let j=0;j<16;j++){const e=j*.5,r=1.5+j*.42;g.dot(X+cos(e+h)*r,Y+sin(e+h)*r*.8,2,tint(P.air,k)[j>10?4:6])}}} // 帶尾捲成雲頭
}
F.ultimate('cloud_aegis',{live(b,f,A){
 const {raw:t,time,px,hy}=A,{shield,regen,actions=0,recovering}=A.arena,cy=hy-42;
 if(shield){
  const n=regen?2:3,z=S(t/.7);gauze(b,f,px,hy,time,1,z,n);veil(b,px-46,hy-88,px+46,hy+2,P.air,(i,j)=>{const d=hypot((i-px)/46,(j-cy)/46);return d<1?(.12+.42*d*d*d)*z:0});
  const h=t-.72;if(h>=0&&h<.45){ellipse(b,px,cy,48+h*80,48+h*80,tint(P.air,1.4-h*3.2),3,1,0);halo(b,px,cy,76,P.soul,1-h/.4);sparks(f,480,30,px,cy,h,170,P.soul,30,.36)}return;
 }
 const h=t-1.26;if(h<.5){gauze(b,f,px,hy,time,1-h/.4,1,3);for(let i=0;i<14;i++){const an=i/14*TAU,D=34+out(h/.45)*60;shard(i&1?f:b,px+cos(an)*D,cy+sin(an)*D*.9+h*h*90,13*(1-h/.5),5,an,P.soul,1-S((h-.25)/.25),i,P.sky[1])}ellipse(b,px,cy,46+h*140,46+h*140,tint(P.soul,1.3-h*3),2.5,1,0)}
 if(recovering)for(let i=0;i<6;i++){const an=PI*(.08+.84*i/5),x=px-cos(an)*44,y=hy+1+sin(an)*12,on=i<actions;for(let j=0;j<12;j++){const e=j*.55,r=1+j*.55;f.dot(x+cos(e)*r,y+sin(e)*r*.7-(on?2+sin(time*3+i):0),2,on?P.soul[j>7?4:6]:tint(P.air,.5)[2])}} // 六縷未聚之雲，逐次亮起
}});

// ======== 職業普攻：短促一擊，命中點 a=0 ========
const burst=(b,x,y,a,p,r=52)=>{if(a<0)return;halo(b,x,y,r,p,.9*(1-a/.22));rays(b,x,y,r*1.5,p,.9*(1-a/.18),10,r)};
const NORMAL=[
 function(b,f,A){ // 玄錘叩甲：玉錘平送，六角震紋
  const {a,ex,cy}=A,go=clamp((a+.2)/.2),x=lerp(A.x0,ex-17,go**2.2)-S((a-.06)/.2)*26,k=S((a+.3)/.08)*(1-S((a-.12)/.16));
  if(a>-.16&&a<.06)ribbon(b,b,u=>[lerp(max(A.x0-10,x-90),x-10,u),cy-2+sin(u*3)*3,true],0,1,13,tint(P.jade,.7),50);
  shape(f,x,cy,[-74,-25,20,25],0,(u,v)=>{const B=abs(v);if(u>-15&&u<17&&B<23){if(u>12||u<-11)return P.gold[v<0?5:3];if(B>19)return P.jade[v<0?6:2];return hypot(u,v)<5?P.gold[5]:abs(hypot(u,v)-9)<1.2?P.gold[4]:P.jade[v<-7?5:v<7?4:3]}return u<=-15&&u>-72&&B<3.4?((u+80)%9<2?P.gold[4]:P.xuan[v<-1?5:v<1?3:2]):0},P.jade[0],k);
  if(a>=0){burst(b,ex,cy,a,P.jade);for(let i=0;i<3;i++){const h=a-i*.05;if(h>=0&&h<.32)hexring(f,ex,cy,14+h*(210-i*36),tint(i&1?P.gold:P.jade,1.4-h*4.2),4-i)}sparks(f,500,40,ex-8,cy,a,250,P.jade,90,.34,-1.2,1.2)}
 },
 function(b,f,A){ // 赤斧劈落：重斧斜劈，殘火貼地
  const {a,t,ex,ey,cy}=A,go=clamp((a+.2)/.2),an=lerp(-1.5,1.05,go**2),k=S((a+.3)/.08)*(1-S((a-.1)/.14)),ox=ex-62,oy=cy-4,L=58;
  if(a>-.12&&a<.2)slash(b,ox,oy,L+12,-1.9,-1.9+2.5*go**2,1,clamp(a/.2),13,3,1,P.blood,.15);
  axe(f,ox+cos(an-.35)*L,oy+sin(an-.35)*L,.5,an-1.0,k);
  if(a>=0){burst(b,ex,cy,a,P.fire);lens(f,ex,cy+6,92,12,P.fire,a,.18,.7);sparks(f,510,50,ex,cy+10,a,280,P.fire,140,.38);dust(f,ex,ey+8,44,12,a,511,.35);
   const d=1-S((a-.24)/.22);flames(f,ex-48,ex+48,ey+9,30,t,S(a/.06)*d)}
 },
 function(b,f,A){ // 影匕交錯：雙匕一前一後交剪
  const {a,ex,cy}=A;for(const [i,[at,an]] of [[-.05,.72],[.06,PI-.72]].entries()){
   const z=a-at,c0=cos(an),s0=sin(an),go=clamp((z+.1)/.1),L=62,k=1-S((z-.08)/.16);if(go<=0||k<.08)continue;
   shape(f,ex,cy,[-L,-10,L,10],an,(u,v)=>{const e=u/L;if(abs(e)>=1||e>go*2-1)return 0;const T=6.5*(1-e*e),d=abs(v-3*(1-e*e)*(i?-1:1))/T;return d>1?0:z<.05?P.dusk[d<.45?6:5]:P.dusk[d<.5?1:d<.8?3:5]},P.dusk[0],k);
   const D=(go*2-1)*L+z*40;if(z<.1)shape(f,ex+c0*D,cy+s0*D,[-22,-6,13,6],an,(u,v)=>{const B=abs(v);if(u>-6)return B<min(3.6,(13-u)*.4)?P.steel[v<0?6:4]:0;if(u>-9)return B<5.4?P.gold[4]:0;return u>-20&&B<2?P.dusk[2]:0},P.dusk[0],1-S((z-.03)/.07));
   if(z>=0)sparks(f,520+i,26,ex,cy,z,230,P.dusk,50,.28,an-.6,an+.6);
  }if(a>=0){burst(b,ex,cy,a,P.dusk,44);star(f,ex,cy,26*(1-a/.2),P.dusk,2)}
 },
 function(b,f,A){ // 青符破空：紙符貼近，迸出朱砂篆印
  const {a,ex,cy,x0}=A,go=clamp((a+.34)/.34),x=lerp(x0,ex-4,go**1.4),y=cy-6-sin(go*PI)*20,k=S((a+.38)/.06)*(1-S((a-.08)/.12));
  if(go>0&&a<.14)ribbon(b,f,u=>{const q=go*u;return [lerp(x0,ex-4,q**1.4),cy-6-sin(q*PI)*20+sin(q*14)*3,u*12%2>1]},max(0,go-.75),1,7,tint(P.wood,1-S(a/.14)),60);
  talisman(f,x,y,1.05,a<0?PI/2-.25+sin(a*30)*.15:0,1,k,1);
  if(a>=0){burst(b,ex,cy,a,P.wood);const q=out(a/.12),d=1-S((a-.2)/.18),R=30*lerp(1.5,1,q); // 朱砂方印
   shape(f,ex,cy,[-R,-R,R,R],0,(u,v)=>{const X=abs(u)/R,Y=abs(v)/R,m=max(X,Y);if(m>.98)return 0;if(m>.84)return P.blood[4];if(m>.76)return 0;const U=u/R*8,V=v/R*8;return abs(V+4)<.75&&X<.6||abs(V)<.75&&X<.6||abs(V-4)<.75&&X<.6||abs(U)<.75&&Y<.62||abs(abs(U)-4.6)<.7&&V>0&&V<4.6?P.blood[5]:0},P.blood[1],d);
   sparks(f,530,34,ex,cy,a,200,P.gold,60,.34);for(let i=0;i<5;i++){const h=a/.4;if(h<1)leaf(f,ex+cos(i*1.26)*h*62,cy+sin(i*1.26)*h*48+h*h*20,.75,i+h*6,1-S((h-.5)/.5))}}
 },
 function(b,f,A){ // 鐵拳寸勁：鐵拳直擊，方形氣浪
  const {a,ex,cy}=A,go=clamp((a+.13)/.13),x=lerp(A.x0,ex-14,go**2.4)-S((a-.06)/.16)*18,k=S((a+.26)/.07)*(1-S((a-.12)/.14));
  if(a>-.1&&a<.05)for(let i=0;i<3;i++)line(b,[[max(A.x0-12,x-96),cy-12+i*12],[x-14,cy-12+i*12]],i===1?4:2,P.brass[i===1?6:4]);
  shape(f,x,cy,[-46,-20,20,20],0,(u,v)=>{const B=abs(v);if(u>-14&&u<17&&B<17-max(0,u-11)*.8){if(u>9){const q=((v+17)%8.5);return q<1.2?P.brass[0]:P.brass[u>14?6:q<4?5:4]}if(u<-10)return P.gold[v<0?5:3];if(abs(v+3-u*.1)<1&&u>-6)return P.brass[1];return P.brass[v<-7?5:v<5?4:3]}if(u<=-14&&u>-44&&B<11+(-14-u)*.12)return ((u+60)%10)<2?P.brass[5]:P.xuan[v<-4?4:v<4?3:2];return 0},P.brass[0],k);
  if(a>=0){burst(b,ex,cy,a,P.brass);for(let i=0;i<3;i++){const h=a-i*.045;if(h<0||h>.28)continue;const R=16+h*(230-i*40),q=tint(i===1?P.xuan:P.brass,1.5-h*5.2);shape(f,ex,cy,[-R,-R,R,R],0,(u,v)=>{const m=max(abs(u),abs(v));return m>R-1||m<R-5+i?0:q[m>R-2.6?3:6]},0,1.4-h*4.6)}sparks(f,540,44,ex-6,cy,a,270,P.brass,90,.32,-1,1)}
 },
 function(b,f,A){ // 飛劍點星：飛劍直刺，劍尖迸星
  const {a,ex,cy}=A,go=clamp((a+.18)/.18),x=lerp(ex-128,ex-2,go**1.8)+S(a/.1)*30,k=S((a+.28)/.07)*(1-S((a-.05)/.13));
  if(a>-.14&&a<.12)ribbon(b,b,u=>[lerp(x-150,x-26,u),cy+sin(u*5)*1.5,true],.1,1,5*(1-S(a/.12)),P.steel,60);
  qi(f,x-26,cy,PI/2,1.5,k);
  if(a>=0){halo(b,ex,cy,50,P.steel,.9*(1-a/.24));star(f,ex,cy,48*(1-S(a/.26)),P.steel,3);lens(f,ex,cy,110,6,P.steel,a,.16);
   for(let i=0;i<7;i++){const h=a/.44,an=-1.5+i*.5;if(h<1)star(f,ex+cos(an)*out(h)*72,cy+sin(an)*out(h)*50+h*h*16,9*(1-h),i&1?P.gold:P.steel,2)}sparks(f,550,30,ex,cy,a,240,P.steel,40,.32,-1,1)}
 },
 function(b,f,A){ // 鎖槍直貫：鏈節逐段繃緊，再收回
  const {a,ex,cy}=A,x0=A.x0-10,go=clamp((a+.22)/.22),back=S((a-.12)/.24),x=lerp(lerp(x0,ex+6,go**1.7),x0,back),k=S((a+.28)/.06)*(1-S((a-.3)/.12)),slack=(1-go)*26*sin(a*40)+(a>0?sin(a*60)*5*(1-back):0);
  if(k>.1&&x>x0+16)chain(f,x0,cy+4,x-26,cy,slack,P.steel,k,1.1);
  shape(f,x,cy,[-32,-10,12,10],0,(u,v)=>{const B=abs(v);if(u>-16){const w=u<-10?(u+16)*1.35:(12-u)*.38;return B<w?B<1?P.gold[5]:P.steel[v<0?6:4]:0}if(u>-21)return B<6?P.brass[v<0?5:3]:0;return u>-31&&B<3.2?P.xuan[v<0?4:2]:0},P.steel[0],k);
  if(a>=0){burst(b,ex,cy,a,P.steel);lens(f,ex+8,cy,104,8,P.steel,a,.16);ellipse(b,ex,cy,12+a*110,20+a*170,tint(P.steel,1.4-a*4.4),3,1,0);sparks(f,560,40,ex+6,cy,a,260,P.brass,80,.32,-.8,.8)}
 },
 function(b,f,A){ // 靈珠彈指：靈目開合，光珠循弧命中
  const {a,t,ex,cy,x0}=A,go=clamp((a+.3)/.3),at=q=>[lerp(x0,ex,q),cy-8*(1-q)-sin(q*PI)*46],[x,y]=at(go**1.3);
  const e=sin(PI*clamp((a+.42)/.36));if(e>.06)shape(b,x0,cy-10,[-21,-11,21,11],0,(u,v)=>{const m=1-(u/20)**2,B=abs(v),H=9.5*m*e;if(m<=0||B>H)return 0;if(B>H-1.6)return P.gold[5];const d=hypot(u,v);return d<2.4?P.mind[0]:d<6.4?P.mind[u<0?4:2]:P.paper[6]},P.mind[0],1);
  if(a>-.3&&a<.04){ribbon(b,f,u=>[...at((go*u)**1.3),true],max(0,go-.7),1,6,P.mind,60);halo(b,x,y,26,P.mind,.9);shape(f,x,y,[-9,-9,9,9],0,(u,v)=>{const d=hypot(u,v);return d<7.6?hypot(u+2.4,v+2.6)<2?P.mind[6]:P.mind[d<4?5:u+v<0?4:3]:0},P.mind[0],1)}
  if(a>=0){burst(b,ex,cy,a,P.mind);if(a<.3)ellipse(f,ex,cy,12+a*190,12+a*190,tint(P.mind,1.4-a*4.6),3.5,1,0);star(f,ex,cy,30*(1-a/.24),P.mind,3);
   for(let i=0;i<8;i++){const h=a/.42,an=i/8*TAU+.3;if(h<1){const X=ex+cos(an)*out(h)*58,Y=cy+sin(an)*out(h)*46+h*h*26;shape(f,X,Y,[-4,-4,4,4],0,(u,v)=>hypot(u,v)<3.2*(1-h*.6)?P.mind[u+v<-1?6:4]:0,P.mind[0],1-S((h-.6)/.4))}}}
 },
 function(b,f,A){ // 流雲拂袖：袖風推著雲卷掃過
  const {a,t,ex,cy,x0}=A,go=clamp((a+.32)/.4),fade=1-S((a-.14)/.24),far=ex+46;
  for(let i=0;i<5;i++){const y0=cy-30+i*15;ribbon(b,f,u=>[lerp(x0-10,far,u),y0+sin(u*4.4+i*1.1)*(9-i)*(1-u*.4)+(1-u)*12,i%2===0],clamp(go*1.25-.62),clamp(go*1.15-i*.025),(i%2?5:8)*max(.3,fade),tint(i%2?P.wind:P.air,fade*1.3),80)}
  for(let i=0;i<4;i++){const q=clamp(go*1.1-i*.07);if(q>0&&fade>.08){const X=lerp(x0-4,far-6-i*13,q),Y=cy-22+i*15+sin(q*5+i)*5,g=i&1?b:f; // 雲卷
   shape(g,X,Y,[-15,-12,15,11],0,(u,v)=>{const d=hypot(u,v*1.15),an=atan2(v,u);if(d>12.5+1.6*sin(an*3+i))return 0;const s=((d*.42-an/TAU*2+t*2)%2+2)%2;return s<.5?P.air[2]:P.air[v<-3?6:v<4?5:4]},P.air[0],S(q*5)*fade)}}
  if(a>=0){halo(b,ex,cy,56,P.wind,.8*(1-a/.28));if(a<.32)ellipse(b,ex,cy,22+a*150,34+a*150,tint(P.air,1.3-a*4),3,1,0);sparks(f,580,30,ex,cy,a,220,P.wind,20,.36,-.9,.9)}
 }
];
const N=root.PixelNormalArt,B=new Layer(),T=new Layer();
if(N?.drawPlayer){
 N.route('normal/class/guardian').forge=true;
 N.drawPlayer=function(ctx,art,age,x,y,height,width,heroX=.23*width){
  const fn=NORMAL[art.index],unit=min(height/102,width/350,y/140)*TEXEL,a=age/1000;if(!fn||!(unit>0)||a<-.45||a>.5)return;
  const w=ceil(width/unit),h=ceil((y+height*.4)/unit),ex=x/unit,ey=y/unit;B.begin(w,h);T.begin(w,h);
  fn(B,T,{a,t:a+2,ex,ey,cy:ey-42,w,x0:min(heroX/unit+24,ex-46)});B.commit();T.commit();
  ctx.save();ctx.scale(unit/TEXEL,unit/TEXEL);B.blit(ctx);T.blit(ctx);ctx.restore();
 };
}
Object.assign(F.kit,{leaf,flames});
})(window);
