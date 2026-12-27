// 像素版特效 P16（二）：五行秘境木行四怪、水行妖獸與妖王的 18 招技能與 6 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；纏繞、結霜與護體狀態留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.dart)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,petal,leaf,curl,drop,splash,trail,orbit,dragon,horn}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.sprig=pal('10280c 24541c 3f8c2c 6cbc3c a4e058 dcf898 fcffe0');
P.bark=pal('1c120a 3c2814 604424 88663a b08c54 d8bc84 f8ecc4');
P.toxin=pal('200c2c 44185c 702c94 a04cc4 cc84e4 ecc0f8 fff4ff');
P.lumen=pal('1c300c 44701c 7cac24 b8dc3c e8f868 fcffb0 fffff0');
P.brine=pal('081c40 10407c 1c70b8 3ca4e0 7cd4f8 c4f0ff ffffff');
P.frost=pal('1c3054 3c6090 6c9cc4 a0cce4 ccecf8 f0fcff ffffff');
P.shell=pal('0c2c30 184c4c 2c746c 4ca48c 84ccac c8ecd0 f8fff4');
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL['element-'+id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
// 吸取類招式的目標是怪物自己：把來源換成對面的玩家，歸處換成怪物
const drain=paint=>(b,f,A)=>paint(b,f,abs(A.sx-A.px)<24?{...A,sx:A.px,sy:A.hy,px:A.vx,hy:A.vy,d:-A.m}:A);
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
// 帶刺藤：沿曲線的實心藤身，兩側交錯長刺
const thorny=(g,c,w,k,n=8,p=P.sprig)=>{if(k<.08)return;for(let i=0;i<n;i++){const u=(i+.6)/n,[x,y]=c(u),[x1,y1]=c(min(1,u+.02)),[x0,y0]=c(max(0,u-.02)),s=i%2?1:-1,an=aim((x1-x0),(y1-y0))+s*1.15;shard(g,x,y,w(u)+8,3,an,P.bark,k,i,P.bark[0])}tube(g,c,w,p,k)};
const VINE=pal('0c200c 1c4018 2f6622 4c8c2e 74b440 a8dc64 e4f8a8'),THORN=pal('200c10 481a1c 78302c a85040 d08058 ecb880 fce8c0');
// 落葉群：從一點散開後飄落
const shed=(b,f,x,y,a,n,seed,k,R=60)=>{for(let i=0;i<n;i++){const m=i*2.4+seed,e=out(a/.35),q=.35+((i*7)%11)/11*.95;leaf(i%2?f:b,x+cos(m)*(12+R*q*e),y+sin(m)*(8+R*.7*q*e)+a*a*70,.9+i%3*.25,m+a*(i%2?7:-7),k)}};
// 粗根：根粗尖細、有木紋
const root_=(g,c,w,k)=>{tube(g,c,w,P.bark,k);if(k>.3)tube(g,u=>{const [x,y]=c(u);return [x-w(u)*.3,y-w(u)*.25]},u=>w(u)*.16,P.bark.map((v,i)=>P.bark[min(6,i+1)]),k)};

// ======== 木行妖獸 ========
add('2-1-01','14,32,12',(b,f,{a,t,px,hy,d})=>{ // 藤蔓抽擊：帶刺長藤一上一下抽過，葉片旋散
 for(const [i,at] of [-.12,.04].entries()){const h=a-at,q=S((h+.16)/.2)**1.2,k=S((h+.26)/.08)*(1-S((h-.08)/.14));if(k>.08){const X=px+d*112,Y=hy-(i?22:66),n0=i?1.0:-1.35,n=lerp(n0,i?-.25:.42,q),C=u=>{const A=lerp(n0,n,u**.5);const L=136*u;return [X-d*cos(A*(1-u*.35))*L,Y+sin(A)*L*.62+sin(u*7-t*16)*6*(1-u)]};if(q>.05){tube(b,u=>{const A=lerp(n0,n,u);return [X-d*cos(A*.65)*128,Y+sin(A)*82]},u=>.6+9*u**2*(1-u)**.5*2,P.lumen,k*.8)}thorny(f,C,u=>7-u*4.6,k,9);const [x,y]=C(1);leaf(f,x,y,1.5,i,k)}
  if(h>=0){hit(b,f,px,hy-(i?42:54),h,P.sprig,i?68:46,9201+i,i?28:14);lens(f,px,hy-(i?42:54),58,5,P.lumen,h,.18,d*(i?.5:-.5))}}
 if(a>=-.1)shed(b,f,px,hy-50,a+.1,18,1,fade(a,.36,.26));if(a>=0)wave(b,px,hy+6,80,P.sprig,a,.4,.27)
});
const barb=(g,x,y,L,an,k)=>shape(g,x,y,[-9,-1,9,L],an,(u,v)=>{const A=abs(u);if(v<0)return 0;const w=v<9?v*.42:3.8-(v-9)/L*2.4;if(v>7&&v<15&&A<8-(v-7)*.3&&A>w-1)return P.toxin[2];return A>w?0:v<7?P.toxin[u<0?6:4]:P.sprig[u<0?5:3]},P.toxin[0],k);
add('2-1-02','28,12,36',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 毒刺：背脊彈出一排倒鉤毒刺，釘住處暈開紫斑
 for(let i=0;i<7;i++){const at=(i-3)*.028-.02,h=a-at,q=S((h+.2)/.2)**1.3,g=out((a+.72-i*.035)/.12),k=g*fade(a,.3,.24),X=sx+(i-3)*9,Y=sy-62+abs(i-3)*5,x1=px+((i*5)%7-3)*9,y1=hy-20-((i*3)%7)*11;if(k<.08)continue;const x=lerp(X,x1,q),y=lerp(Y,y1,q)-sin(q*PI)*(24+i*4),an=q<.02?(i-3)*.2:q>.98?aim(x1-X,y1-Y+30):aim(x1-X,(y1-Y)-cos(q*PI)*70);if(q>.04&&q<1)trail(b,x,y,lerp(x,X,.4),lerp(y,Y,.4)-6,7,P.toxin,k,t+i);barb(i%2?f:b,x,y,28*(q<.02?g:1),an,k);
  if(h>=0){hit(b,f,x1,y1,h,P.toxin,24,9211+i,5);const e=out(h/.25),z=fade(a,.36,.28);for(let j=0;j<3;j++){const m=j*2.1+i;ball(f,x1+cos(m)*8*e,y1+sin(m)*7*e,(4.6-j)*e,P.toxin,z)}}}
 if(a>=0){halo(b,px,hy-46,66,P.toxin,fade(a,.3,.3));motes(f,9219,18,px,hy-42,38,40,a,.8,P.toxin,34);wave(b,px,hy+6,80,P.toxin,a,.42,.27)}
});
add('2-1-03','18,36,14',drain((b,f,{a,t,px,hy,sx,sy,d})=>{ // 吸生藤：數根細藤扎進身軀，綠色生氣一節節往回送
 const g=S((a+.72)/.62),K=S((a+.75)/.08)*fade(a,.42,.26);if(K<.08)return;const sw=S(a/.5);halo(b,px,hy-46,56,P.lumen,K*g*(1-sw*.6));halo(b,sx,sy-46,64,P.lumen,K*sw);
 for(let i=0;i<4;i++){const y0=sy-22-i*15,y1=hy-24-i*16,C=u=>[lerp(sx-d*14,px+d*3,u),lerp(y0,y1,u)+sin(u*PI)*(i-1.5)*24+sin(u*9+t*4+i)*4],q=clamp(g*1.15-i*.05);tube(i%2?f:b,u=>C(u*q),u=>3.7-u*1.8,VINE,K);const [hx,Y]=C(q);shard(f,hx+d*9,Y,15,4,-d*PI/2,P.lumen,K,i,P.sprig[0]);if(q>=.98)for(let j=0;j<3;j++){const u=mod(-t*1.25+j/3+i*.13,1),[x,y]=C(u);ball(f,x,y,6.4-abs(u-.5)*3,P.lumen,K)}for(let j=1;j<4;j++)if(q>j/4){const [x,y]=C(j/4);leaf(j%2?f:b,x,y-5,.85,j*2+i,K)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.lumen,64,9221,24);for(let i=0;i<14;i++){const h=mod(t*.9+i*.17,1);shard(i%2?f:b,sx+((i*29)%60-30),sy-8-h*78,9,3,0,P.lumen,sw*K*sin(h*PI),i,P.sprig[1])}wave(b,sx,sy+5,72,P.lumen,a-.15,.45,.27)}
}));
basic('木行妖獸',(b,f,{a,px,hy,d})=>{ // 木角生枝：鹿角向前抽枝，嫩葉沿分岔綻開
 const q=S((a+.24)/.24),k=vis(a,.16),X=px+d*96,Y=hy-66;if(k>.08){for(const s of [0,1]){const C=u=>[X-d*u*96*q,Y+s*20-6+sin(u*PI)*(s?14:-16)*q+u*8];const g=s?f:b;for(let i=1;i<5;i++){const u=i/5.2,z=S((q-u*.8)/.2),[x,y]=C(u),m=i%2?-1:1;if(z>.1){horn(g,x,y,(26-i*2)*z,(d>0?PI:0)+m*d*.85,m*5,4.4,P.bark,k);leaf(f,x-d*(13+i)*z,y+m*15*z,1.35*z,i*1.4+s,k)}}root_(g,C,u=>max(1,6.6*(1-u*.82)),k);const [x,y]=C(1);shard(f,x+d*3,y,17*q,4.6,-d*PI/2,P.sprig,k,s,P.sprig[0])}}
 if(a>=0){hit(b,f,px,hy-52,a,P.sprig,46,9231,16);shed(b,f,px,hy-50,a,9,2,1-S((a-.24)/.14),36);wave(b,px,hy+6,56,P.sprig,a,.34,.28)}
});

// ======== 木行妖王 ========
const briars=(b,f,px,hy,t,g,k,tight=1)=>{for(let j=0;j<3;j++){const q=clamp(g*1.7-j*.3);if(q<.06)continue;const R=(33-j*2)*tight,Y=hy-5-j*23,C=u=>{const m=u*TAU*1.04*q+j*1.7;return [px+cos(m)*R,Y+sin(m)*R*.27-u*9,sin(m)>0]};for(let i=0;i<9;i++){const [x,y,z]=C(i/9),s=i%2?1:-1;shard(z?f:b,x,y+(s<0?2:-1),11+(sin(t*3+i+j)>.7?2:0),3.2,(x-px)/R*.9+(s<0?PI-(x-px)/R*1.8:0),THORN,k*min(1,q*2),i,THORN[0])}const back=[],n=36;for(let i=0;i<n;i++){const z=C((i+.5)/n)[2],u0=i/n;if(!i||back.at(-1)[2]!==z)back.push([u0,u0+1/n,z]);else back.at(-1)[1]=u0+1/n}for(const [u0,u1,z] of back)tube(z?f:b,u=>C(lerp(u0,u1,u)),()=>3.8,VINE,k)}};
add('2-2-01','16,30,14',(b,f,{a,t,px,hy,held})=>{ // 荊棘纏繞：藤圈由腳邊攀升，收緊時留刺咬住身軀
 if(held){halo(b,px,hy-40,46,P.sprig,.4);briars(b,f,px,hy,t,1,1,.98+.03*sin(t*3));for(let i=0;i<4;i++){const h=mod(t*.4+i/4,1);leaf(i%2?f:b,px+sin(h*5+i*2)*30,hy-78+h*82,.85,h*6+i,sin(h*PI))}return}
 const k=S((a+.85)/.1)*fade(a,.56,.24),g=S((a+.85)/.75),tight=lerp(1.45,1,S((a+.1)/.12));if(k<.08)return;halo(b,px,hy-40,66,P.sprig,k*g);for(let i=0;i<6;i++){const s=i%2?1:-1,e=S((a+.86-i*.03)/.3);root_(i>2?f:b,u=>[px+s*(66-u*46+floor(i/2)*7)*1,hy+9+(i>2?4:-4)-sin(u*PI)*13*e],u=>max(1,4.6*(1-u*.6))*e,k*(1-S((a-.1)/.3)))}briars(b,f,px,hy,t,g,k,tight);
 if(a>=0){hit(b,f,px,hy-44,a,P.sprig,72,9241,28);chips(f,px,hy-44,a,16,9242,P.bark,P.bark[0],1.2);shed(b,f,px,hy-46,a,12,3,fade(a,.3,.26));wave(b,px,hy+7,90,P.sprig,a,.42,.27)}
});
// 葉脈：主脈與兩側支脈，nerve 為脈中亮光位置
const veinLeaf=(g,x,y,L,W,an,k,nerve)=>shape(g,x,y,[-W-1,-L-1,W+1,3],an,(u,v)=>{const e=-v/L;if(e<0||e>1)return 0;const w=W*sin(PI*e**.72)**.85,A=abs(u);if(A>w)return 0;const lit=abs(e-nerve)<.12;if(A<1.7)return P.lumen[lit?6:4];if(mod(-v-A*.85,13)<2)return P.lumen[lit?5:3];return A>w-1.8?P.sprig[u<0?5:2]:P.sprig[u<0?4:3]},P.sprig[0],k);
add('2-2-02','18,34,12',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 生機回流：巨葉張開罩住目標，光點沿葉脈抽出再折返
 const k=S((a+.95)/.12)*fade(a,.44,.26),g=out((a+.95)/.4),sh=S((a+.16)/.16)*(1-S((a-.16)/.3));if(k<.08)return;halo(b,px,hy-42,76,P.lumen,k*.7);for(const [i,n] of [-1.12,-.58,0,.58,1.12].entries())veinLeaf(b,px+n*9,hy+7,(i%2?96:112-abs(n)*26)*g,17+i%2*2,n*(1-sh*.42),k,mod(t*1.3+i*.2,1));for(const s of [-1,1])veinLeaf(f,px+s*20,hy+12,44*g,12,s*(.95-sh*.3),k,mod(t*1.3+.4,1));
 const r=S((a+.5)/.4);for(let i=0;i<14;i++){const u=mod(t*.85+i/14,1),leg=u<.5?u*2:2-u*2,x=lerp(sx-d*10,px,leg),y=lerp(sy-44,hy-46,leg)-sin(leg*PI)*(u<.5?46:-18)+sin(i*3)*5;if(a<.42)ball(f,x,y,4.4+(u>.5?2:0),P.lumen,k*r*S(sin(u*PI)*3))}
 if(a>=0){hit(b,f,px,hy-46,a,P.lumen,76,9251,32);shed(b,f,px,hy-46,a,12,4,fade(a,.34,.26),52);motes(f,9252,16,px,hy-40,46,40,a,.8,P.lumen,50);wave(b,px,hy+7,98,P.lumen,a,.44,.27)}
});
const poisonBloom=(b,f,x,y,s,op,k,t)=>{for(let i=0;i<9;i++){const n=(i-4)*.36*op,L=(54-abs(i-4)*3.4)*s;petal(b,x,y,L,(13+op*3)*s,n,P.toxin,k)}for(let i=0;i<6;i++){const n=(i-2.5)*.5*op;petal(f,x,y+3*s,(33-abs(i-2.5)*3)*s,10*s,n,i%2?P.toxin:P.rose,k)}ball(f,x,y-9*s,9*s*op+1,P.lumen,k);for(let i=0;i<5;i++)ball(f,x+(i-2)*5*s*op,y-(17+3*sin(t*7+i)-abs(i-2)*2)*s*op,2.5*s,P.lumen,k)};
add('2-2-03','32,12,34',(b,f,{a,t,px,hy})=>{ // 毒花綻放：花苞自腳下抽起，花冠翻開後連爆螢色孢子
 const g=out((a+.76)/.3),op=lerp(.12,1,S((a+.2)/.22)),k=S((a+.76)/.08)*fade(a,.38,.26);if(k>.08){halo(b,px,hy-24,72*op+20,P.toxin,k);for(let i=0;i<4;i++)leaf(b,px+(i-1.5)*21,hy+5,2.1*g,(i-1.5)*.3+(i<2?PI:0),k);tube(b,u=>[px+sin(u*4)*4,hy+8-u*22*g],()=>5,P.sprig,k);poisonBloom(b,f,px,hy-12*g,1.24*g+.08*sin(max(0,a)*30)*(a<.2?1:0),op,k,t)}
 if(a>=0){hit(b,f,px,hy-46,a,P.toxin,74,9261,28);for(let i=0;i<9;i++){const h=a-.04-i*.028,m=i*2.4,R=24+i%3*17,x=px+cos(m)*R,y=hy-52+sin(m)*R*.78;if(h>0&&h<.34){{const e=out(h/.2),z=1-S((h-.14)/.18);for(let j=0;j<6;j++){const n=j/6*TAU+i;ball(j%2?f:b,x+cos(n)*17*e,y+sin(n)*15*e,(4.6-j%2*1.2)*(1-e*.35),j%2?P.lumen:P.toxin,z)}}}}motes(f,9262,30,px,hy-44,58,46,a,.85,P.lumen,40);wave(b,px,hy+7,102,P.toxin,a,.44,.27)}
});
basic('木行妖王',(b,f,{a,px,hy,d})=>{ // 老根翻掌：五根盤根從腳邊翻起成掌，往中心一扣
 const g=out((a+.24)/.14),c=S((a+.09)/.1),k=vis(a,.17);if(k>.08){dust(b,px,hy+8,46,16,a+.24,9270,.4);for(const i of [0,4,1,3,2]){const s=i-2,H=(i===2?112:i%4?102:78)*g,bend=u=>S((u-.45)/.55)*c;root_(i%4?b:f,u=>[px+s*(9+20*S(u*2.2))-s*30*bend(u)+(i===2?d*22*bend(u):0),hy+10-u*H+bend(u)*12],u=>max(1.1,9.4*(1-u*.9)+(abs(u-.45)<.05?1.6:0)),k)}for(let i=0;i<5;i++)ball(f,px+(i-2)*13,hy+12-(i%2)*3,7*g+.5,P.stone,k)}
 if(a>=0){hit(b,f,px,hy-46,a,P.lumen,46,9271,14);chips(f,px,hy-24,a,14,9272,P.bark,P.bark[0],1.1);wave(b,px,hy+7,62,P.bark,a,.34,.28)}
});

// ======== 木行魔尊 ========
add('2-3-01','30,16,10',(b,f,{a,t,px,hy})=>{ // 萬木噬心：兩排木牙左右咬合兩次，紅心在中間迸裂
 const Y=hy-52,g=S((a+.95)/.3),k=S((a+.95)/.1)*fade(a,.3,.26),c1=S((a+.42)/.14)**2*(1-S((a+.26)/.14)),c2=S((a+.14)/.14)**2,G=lerp(70,8,max(c1*.72,c2));if(k<.08)return;const beat=1+.12*max(0,sin(t*10));
 halo(b,px,Y,54,P.rose,k);if(a<.02)shape(f,px,Y,[-19,-19,19,19],0,(u,v)=>{const s=14*beat,x=abs(u)/s,y=-v/s,q=x*x+y*y-1+.12;return q*q*q-x*x*y*y*y>0?0:P.rose[u<-3&&v<-2?6:u+v<2?4:3]},P.rose[0],k*g);
 for(const s of [-1,1]){const g0=s<0?b:f,X=px+s*G;for(let i=0;i<7;i++){const y=Y+(i-3)*18,L=(i%2?34:48)-abs(i-3)*2;shape(g0,X+s*L,y,[-L-1,-10,L*.3,10],s>0?0:PI,(u,v)=>{const e=(u+L)/L;if(e<0)return 0;const w=min(8.6,e*9);if(abs(v)>w)return 0;return e<.24?P.bark[6]:mod(v+u*.12+20,5)<1.1?P.bark[2]:P.bark[v*s<-w*.3?5:v*s<w*.4?4:3]},P.bark[0],k*g)}root_(g0,u=>[X+s*(44+sin(u*PI)*12),Y-68+u*136],u=>9+3*sin(u*9),k*g);for(let i=0;i<4;i++)leaf(g0,X+s*(52+i%2*9),Y-50+i*33,1.5,i*2,k*g)}
 for(const [i,at] of [-.28,0].entries()){const h=a-at;if(h>=0)hit(b,f,px,Y,h,i?P.rose:P.bark,i?82:42,9281+i,i?34:12)}
 if(a>=0){for(let i=0;i<9;i++){const m=i/9*TAU,e=out(a/.3);shard(i%2?f:b,px+cos(m)*(8+50*e),Y+sin(m)*(8+40*e)+a*a*60,16,6,m+a*5,P.rose,fade(a,.24,.28),i,P.rose[0])}chips(f,px,Y,a,16,9283,P.bark,P.bark[0],1.3);wave(b,px,hy+7,92,P.rose,a,.42,.27)}
});
add('2-3-02','16,32,16',(b,f,{a,t,px,hy,m,held})=>{ // 古木護體：樹冠在身後撐開，垂鬚落成簾，光弧罩住身前
 const k=held?1:fade(a,.5,.25),g=held?1:out((a+.9)/.5);if(k<.08)return;halo(b,px,hy-44,72,P.lumen,k*.45);
 for(const s of [-1,1])root_(b,u=>[px+s*(30-u*10+sin(u*3)*5),hy+7-u*88*g],u=>9.5-u*3.6,k);
 for(const [i,[x,y,r]] of [[-46,-88,20],[46,-88,20],[-25,-101,23],[25,-101,23],[0,-108,25]].entries()){const G=out((g*1.6-.4-i*.06)/.8);if(G<.1)continue;shape(b,px+x*G,hy+y*lerp(.8,1,G),[-r-4,-r*.8-4,r+4,r*.72+4],0,(u,v)=>{const e=hypot(u/r,v/(r*.72)),n=noise(u*5+x*7+90,v*6+80);if(e>.86+n*.24)return 0;return P.sprig[max(1,min(6,floor(3.6-v/r*2.4-u/r*.7+(n-.5)*3.4)))]},P.sprig[0],k)}
 for(let i=0;i<8;i++){const x=(i-3.5)*14.5,L=(26+(i*7)%22)*S((g-.45)/.5),y=hy-84+abs(i-3.5)*-1;if(L>3){tube(b,u=>[px+x+sin(u*3+t*2+i)*3*u,y+u*L],()=>1.5,P.lumen,k);leaf(b,px+x+sin(3+t*2+i)*3,y+L,.7,PI/2,k)}}
 const z=held?1:out((a+.2)/.24);if(z>.06){const X=px+m*4;for(let j=0;j<2;j++)tube(f,u=>{const n=(u-.5)*2.5;return [X+m*cos(n)*(42+j*8)*z,hy-44+sin(n)*(48+j*6)]},u=>max(.8,(j?2.2:4.6)*sin(u*PI)**.6),j?P.lumen:P.sprig,k);for(let i=0;i<5;i++){const n=(i-2)*.46+sin(t*1.4)*.08;leaf(f,X+m*cos(n)*46*z,hy-44+sin(n)*51,1.2,n+(m>0?0:PI),k)}}
 if(!held&&a>=0){hit(b,f,px,hy-46,a,P.lumen,66,9291,22);wave(b,px,hy+7,108,P.sprig,a,.46,.27);shed(b,f,px,hy-60,a,12,5,fade(a,.4,.26))}
},'shield');
add('2-3-03','14,36,18',drain((b,f,{a,t,px,hy,sx,sy,d})=>{ // 生命汲取：綠光從身上一縷縷剝離，匯進施術者胸口
 const k=S((a+1)/.12)*fade(a,.44,.26),g=S((a+.95)/.7),hr=1+.2*max(0,sin(t*(8+6*g)));if(k<.08)return;halo(b,px,hy-46,62,P.sprig,k*(1-.5*g));halo(b,sx-d*8,sy-50,(34+30*g)*hr,P.lumen,k*g);
 for(let i=0;i<9;i++){const u=mod(t*.75+i/9,1),h=clamp(a+1-i*.06),y0=hy-12-((i*37)%78),x0=px+((i*23)%34-17),C=v=>[lerp(x0,sx-d*8,v),lerp(y0,sy-50,v)-sin(v*PI)*((i%3-1)*34+6)+sin(v*8+i)*4];if(h<=0)continue;const e=u,w=min(.34,e);const [x,y]=C(e);tube(i%2?f:b,v=>C(e-w+v*w),v=>.8+4.6*v,i%3?P.lumen:P.sprig,k*sin(clamp(u*1.05)*PI)**.5);ball(f,x,y,5.4,P.lumen,k*sin(u*PI)**.4)}
 shape(f,sx-d*8,sy-50,[-14,-14,14,14],0,(u,v)=>{const e=hypot(u,v)/(8.5*hr*max(.2,g));return e>1?0:P.lumen[e<.45?6:e<.75?5:3]},P.sprig[0],k*g);
 if(a>=0){hit(b,f,px,hy-46,a,P.sprig,70,9301,28);for(let i=0;i<6;i++){const h=mod(a*1.8+i/6,1),n=i*2.4;star(f,sx-d*8+cos(n)*34*h,sy-50+sin(n)*30*h,12*sin(h*PI),P.lumen,3)}motes(f,9302,18,sx,sy-34,40,40,a,.8,P.lumen,48);wave(b,px,hy+7,84,P.sprig,a,.42,.27)}
}));
const PEARL=P.cream;
basic('木行魔尊',(b,f,{a,t,px,hy,d})=>{ // 杖花散瓣：枝杖點開一朵白花，五瓣沿不同弧線割過
 const k=vis(a,.17),X=px+d*70,Y=hy-72,op=S((a+.24)/.1);if(k>.08){root_(b,u=>[X+d*(26-u*26),Y+60-u*60+sin(u*5)*3],u=>4.6-u*1.4,k);if(a<.02)for(let i=0;i<5;i++)petal(f,X,Y,17*op,7.6,i/5*TAU+t*2,PEARL,k*(1-S((a+.09)/.1)));ball(f,X,Y,4.6*op+.5,P.lumen,k);leaf(b,X+d*12,Y+22,1.2,1,k)}
 for(let i=0;i<5;i++){const at=(i-2)*.034,h=a-at,q=S((h+.15)/.17),z=S((h+.16)/.03)*(1-S((h-.12)/.14));if(z<.08)continue;const y1=hy-22-i*14,B=(i-2)*22,L=u=>[lerp(X,px-d*30,u),lerp(Y,y1,u)-sin(u*PI)*B],[x,y]=L(q),[x0,y0]=L(max(0,q-.34));if(q>.06)trail(b,x,y,x0,y0,7,P.lumen,z,t+i,B*.12);petal(i%2?f:b,x,y,25,9.4,aim(-d,sin(q*6+i)*.9)+q*2.4,PEARL,z)}
 if(a>=0){hit(b,f,px,hy-50,a,P.lumen,46,9311,14);for(let i=0;i<4;i++)lens(f,px,hy-28-i*15,38,3,PEARL,a-i*.03,.18,(i-1.5)*.32*d);wave(b,px,hy+6,54,P.lumen,a,.34,.28)}
});

// ======== 木行守護者 ========
add('2-4-01','24,20,10',(b,f,{a,t,px,hy})=>{ // 世界樹根：地裂奔來，兩側巨根破土交纏，土石拋飛
 const k=S((a+.7)/.1)*fade(a,.38,.26);if(k<.08)return;cracks(b,px,hy+8,lerp(20,112,S((a+.7)/.65)),1,k,9321,P.bark);for(let i=0;i<6;i++){const s=i%2?1:-1,j=floor(i/2),at=-.17+j*.05,q=out((a-at)/.17),H=134-j*30,X=px+s*(66-j*15);if(q<.03)continue;{const C=u=>{const e=u*q;return [X-s*(e*e*(58-j*8))+sin(e*8+j*2)*5,hy+13-sin(e*1.75)*H]};root_(j===1?f:b,C,u=>max(1.2,(10.5-j*1.6)*(1-u*q*.84)),k);for(let n=0;n<3;n++){const [x,y]=C(.35+n*.2);if(q>.5)tube(j===1?f:b,u=>[x-s*(n%2?-1:1)*u*17,y-u*13-sin(u*3)*4],u=>3-u*2,P.bark,k)}ball(f,X,hy+13,7,P.stone,k);ball(f,X+s*9,hy+15,5,P.stone,k)};if(q>.6)for(let n=1;n<4;n++)leaf(j===1?f:b,X-s*(n*n*.045*(58-j*8))+s*9,hy+10-sin(n*.42)*H,1.1+n%2*.3,n*2+i,k)}
 for(let i=0;i<14;i++){const h=a+.12-i%4*.025,v=((i*5)%13-6)*17;if(h>0)rock(i%2?f:b,px+v*.35+v*h*1.3,hy+4-(190+i%5*32)*h+430*h*h,5+i%3*2,h*9+i,i,P.stone,1-S((h-.42)/.16))}
 if(a>=0){hit(b,f,px,hy-34,a,P.lumen,80,9322,30);dust(f,px,hy+9,78,26,a,9323,.6);wave(b,px,hy+8,122,P.bark,a,.46,.27)}
});
add('2-4-02','18,32,12',(b,f,{a,t,px,hy,held})=>{ // 青木重生：焦枯樹殼裂成兩半，嫩枝自內抽出，撐起一身新綠；待命時腳邊留著新苗
 if(held&&a>.42){const z=S((a-.42)/.3);halo(b,px,hy-20,54,P.lumen,z*(.45+.12*sin(t*3)));for(let i=0;i<6;i++){const s=i%2?1:-1,x=px+s*(20+floor(i/2)*13),g=i>3?f:b,H=(34-floor(i/2)*7)*z,w=sin(t*1.8+i)*3;tube(g,u=>[x+w*u*u,hy+6+(i>3?4:0)-u*H],u=>3-u*1.5,VINE,z);for(const e of [-1,1])leaf(g,x+w+e*8,hy+4-H,1.25*z,e>0?-.5:PI+.5,z);leaf(g,x+w*.4+s*7,hy+4-H*.5,1*z,s>0?-.4:PI+.4,z)}for(let i=0;i<5;i++){const h=mod(t*.45+i/5,1);star(f,px+((i*37)%70-35),hy-8-h*64,9*sin(h*PI),P.lumen,2)}if(a>.8)return}
 const w=S((a+1.1)/.3),o=out((a+.2)/.4),k=w*fade(a,.52,.26);if(k<.08)return;const g=out((a+.16)/.5);halo(b,px,hy-46,86*g+20,P.lumen,k*(.3+.7*g));
 for(const s of [-1,1])shape(s<0?b:f,px+s*(1+46*o),hy+6+o*o*10,[-34,-104,34,4],s*o*.62,(u,v)=>{const U=u*s,V=-v;if(V<0||V>100)return 0;const e=V/100,R=(29-e*7)*(1-S((e-.86)/.14)*.6),j=sin(V*.42)*3.4+sin(V*1.1)*1.6;if(U<j-1||U>R+sin(V*.3)*2)return 0;if(U<j+2)return o>.03||a>-.5?P.lumen[a>-.5?5:3]:P.char[3];return mod(U*1.4+sin(V*.13)*4+30,8)<1.6?P.char[1]:P.char[U>R-4?2:noise(u*3+60,V*2)>.6?4:3]},P.char[0],a<0?k:k*(1-S((a-.24)/.24)));
 if(a>-.6&&a<0)for(let i=0;i<5;i++){const h=mod(t*1.4+i/5,1);lens(f,px+sin(i*3)*6,hy-10-i*17,16,3,P.lumen,h*.2,.2,1.3)}
 if(g>.03){tube(b,u=>[px+sin(u*3)*7,hy+8-u*98*g],u=>8.4-u*5.6,P.sprig,k);for(let i=0;i<8;i++){const s=i%2?1:-1,u0=.2+i*.1,G=out((g-u0*.55)/.45),x0=px+sin(u0*3)*7,y0=hy+8-u0*98*g;if(G<.06)continue;const L=(44-i*2.4)*G;tube(i%3?b:f,u=>[x0+s*u*L,y0-u*(17+i)*G-sin(u*PI)*8],u=>3.6-u*2,P.sprig,k);leaf(i%3?b:f,x0+s*L,y0-(17+i)*G,2*G,s>0?-.5:PI+.5,k);leaf(f,x0+s*L*.55,y0-14*G,1.4*G,s>0?.7:PI-.7,k)}for(const s of [-1,1])petal(b,px+7,hy-88*g,26*g,10,s*.55,P.sprig,k);petal(b,px+7,hy-88*g,32*g,10,0,P.lumen,k)}
 if(a>=0){hit(b,f,px,hy-46,a,P.lumen,86,9331,30);chips(f,px,hy-44,a,22,9332,P.char,P.char[0],1.4);for(let i=0;i<2;i++)wave(b,px,hy+7,128-i*40,P.lumen,a-i*.1,.5,.27);motes(f,9333,26,px,hy-36,56,50,a,.9,P.lumen,54)}
});
add('2-4-03','16,34,14',(b,f,{a,t,px,hy,d})=>{ // 萬葉風暴：葉群捲成拔高的旋風，三道風刃接連切過
 const g=S((a+.95)/.6),k=S((a+.95)/.12)*fade(a,.4,.28);if(k<.08)return;halo(b,px,hy-50,80,P.sprig,k*.6);for(let j=0;j<3;j++)ribbon(b,f,u=>{const m=u*6.4+t*7+j*TAU/3,R=16+u*50*g;return [px+cos(m)*R,hy+8-u*124*g,sin(m)>0]},0,1,5,tint(j===1?P.lumen:P.sprig,k),52);
 for(let i=0;i<44;i++){const u=mod(i*.618+t*.42,1),m=i*2.4+t*(8-u*2),R=(16+u*54)*(.75+.4*g)+i%3*5;if(i/44>g*1.3)continue;leaf(sin(m)>0?f:b,px+cos(m)*R,hy+6-u*126*g+sin(m)*R*.24,1.05+i%4*.24,m+PI/2+i,k*S(u*8)*S((1-u)*8))}
 for(let i=0;i<3;i++){const h=a+.2-i*.1,o=out((h+.05)/.1),z=fade(h,.12,.18);if(h<-.05||z<.08)continue;const s=i%2?-1:1,Y=hy-28-i*24;shape(i===1?b:f,px,Y,[-86,-26,86,26],s*d*.2,(u,v)=>{const e=(u*s*d+82)/164;if(e<0||e>o)return 0;const c=sin(e*PI)*15-8,w=sin(e*PI)*8.5,q=v+c;return abs(q)>w?0:q<-w*.4?P.lumen[6]:q<w*.3?P.lumen[5]:P.sprig[4]},P.sprig[1],z);if(h>=0)hit(b,f,px,Y,h,i===2?P.lumen:P.sprig,i===2?74:40,9341+i,i===2?28:10)}
 if(a>=0)wave(b,px,hy+8,124,P.sprig,a,.46,.27)
});
// 年輪木盾：側轉的圓木切面，lit 為亮起的圈
const ringShield=(g,x,y,r,sq,m,k,lit)=>shape(g,x,y,[-r*sq-9,-r-1,r*sq+9,r+1],0,(u,v)=>{const e=hypot(u/sq,v)/r;if(e>1)return hypot((u+m*7)/sq,v)<r?P.bark[mod(v,6)<1.4?1:2]:0;if(e>.86)return P.bark[u+v<0?3:2];const n=floor(e*7.2+noise(atan2(v,u)*30+99,7)*.35);if(n===lit)return P.lumen[5];return P.bark[n%2?5:4]},P.bark[0],k);
basic('木行守護者',(b,f,{a,px,hy,d})=>{ // 年輪震盾：圓木盾側身頂出，金綠年輪自盾心逐圈震開
 const q=S((a+.13)/.13)**1.4,k=vis(a,.15),x=px+d*(lerp(86,36,q)+10*S((a-.04)/.1)),y=hy-48;if(k>.08)ringShield(f,x,y,33,.62,-d,k,a<-.05?0:floor((a+.05)/.032));for(let i=0;i<3;i++){const h=a-i*.055,R=16+out(h/.26)*(36+i*4),z=1-S((h-.13)/.15);if(h>0&&z>.08)ribbon(b,f,u=>{const m=u*TAU;return [px+d*18-d*out(h/.26)*30+cos(m)*R*.5,y+sin(m)*R,cos(m)*d<0]},0,1,5.4-i,tint(i%2?P.sprig:P.lumen,z),40)}
 if(a>=0){hit(b,f,px+d*8,y,a,P.lumen,44,9351,14);chips(f,px,y,a,10,9352,P.bark,P.bark[0],1);wave(b,px,hy+6,56,P.lumen,a,.34,.28)}
});

// ======== 水行妖獸 ========
add('3-1-01','10,26,44',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 水箭：水流壓成細長箭形，射穿後濺成水花
 const X=sx-d*30,Y=sy-44,c=S((a+.6)/.34),q=S((a+.2)/.2)**1.5,k=S((a+.62)/.1)*(1-S((a-.06)/.12)),x=lerp(X,px-d*16,q),y=lerp(Y,hy-48,q),an=aim(px-X,hy-48-Y);if(k>.08){halo(b,x,y,34,P.brine,k);if(a<-.18)for(let i=0;i<4;i++){const u=mod(t*2.2+i/4,1),m=i*1.57+t*3;drop(f,X+cos(m)*48*(1-u),Y+sin(m)*36*(1-u),.7*(1-u*.4),P.brine,k*sin(u*PI))}
  const L=lerp(24,78,c);if(q>.04)for(const s of [-1,1])tube(b,u=>[lerp(x+d*8,X,u*.9),lerp(y,Y,u*.9)+s*(4+sin(u*9-t*22)*5+u*7)],u=>.8+4.4*u**.5*(1-u)**.6*1.6,P.brine,k);
  shape(f,x,y,[-14,-1,14,L],an,(u,v)=>{const A=abs(u);if(v<0||v>L)return 0;if(v<19){const w=v*.62;return A>w?0:A<1.6?P.brine[6]:P.brine[u<0?5:4]}const e=(v-19)/(L-19),w=(5.8+sin(v*.34-t*38)*1.7)*(1-e)**.6;return A>w?0:P.brine[A<w*.32?6:u<0?4:3]},P.brine[0],k);for(let i=0;i<3;i++)if(q>.1){const u=i*.17+.12;drop(f,lerp(x,X,u)+sin(i*4+t*20)*9,lerp(y,Y,u)+cos(i*3+t*17)*12,.6,P.brine,k)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.brine,64,9361,26);splash(b,f,px,hy+6,a,46,30,1);for(let i=0;i<14;i++){const m=(i/13-.5)*2.7,v=110+i%4*38;drop(i%2?f:b,px-d*cos(m)*v*a*1.1,hy-48+sin(m)*v*a+320*a*a,.75+i%3*.2,P.brine,1-S((a-.32)/.2))}for(let i=0;i<2;i++)wave(b,px,hy+7,88-i*28,P.brine,a-i*.08,.42,.27)}
});
const icefoot=(b,f,px,hy,g,k,t)=>{shape(b,px,hy+6,[-50,-12,50,12],0,(u,v)=>{const e=hypot(u/48,v/10.5)+.16*(noise(u*5+90,v*7+60)-.5);if(e>g)return 0;return P.frost[e>g-.1?6:noise(u*9+90,v*14+70)>.62?6:v<0?4:3]},P.frost[1],k);for(let i=0;i<10;i++){const s=(i-4.5)/4.5,z=i%2;shard(z?f:b,px+s*40,hy+(z?11:2),(12+(i*7)%5*4)*g,5,s*.55,P.frost,k,i,P.frost[0])}};
add('3-1-02','20,30,40',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 寒流：白色寒氣貼地捲來，經過處結霜，凍住雙腳
 if(held){icefoot(b,f,px,hy,1,1,t);for(let i=0;i<2;i++){const h=mod(t*.4+i*.5,1);ribbon(b,f,u=>{const m=u*3.6+t*1.8+i*PI;return [px+cos(m)*(36+i*5),hy-8-i*20-h*8+sin(m)*9,sin(m)>0]},0,1,4,tint(P.frost,sin(h*PI)),30)}for(let i=0;i<6;i++){const h=mod(t*.5+i/6,1);star(f,px+((i*29)%64-32),hy-6-h*56,8*sin(h*PI),P.frost,2)}return}
 const q=S((a+.75)/.75),k=S((a+.8)/.1)*fade(a,.5,.26);if(k<.08)return;const X=lerp(sx-d*14,px-d*8,q),Yb=u=>lerp(sy,hy,u)+8;for(let i=0;i<9;i++){const u=(i+.3)/8.4;if(u>q)continue;const h=q-u,x=lerp(sx-d*14,px-d*8,u);shard(i%2?f:b,x,Yb(u)+(i%2?5:-3),(13+i%3*7)*S(h/.12),5.6,-d*.4+(i%3-1)*.2,P.frost,k*(1-S((a-.24)/.3)),i,P.frost[0])}
 for(let i=0;i<4;i++){const u=max(0,q-i*.13),z=k*(1-S((a-.02)/.2));curl(i%2?f:b,lerp(sx,X,u/max(.01,q)),Yb(u)-2+i%2*4,(1.5-i*.22)*S(q*5),-d,P.frost,z)}for(let i=0;i<14;i++){const h=mod(t*1.6+i*.21,1),u=q*(1-h*.6);star(f,lerp(sx,X,u),Yb(u)-10-(i*13)%44,7*sin(h*PI),P.frost,2)}
 if(a>-.05)icefoot(b,f,px,hy,out((a+.05)/.2),k,t);if(a>=0){hit(b,f,px,hy-30,a,P.frost,72,9371,28);for(const s of [-1,1])curl(b,px+s*24,hy+2,1.7*out(a/.2),s,P.frost,fade(a,.2,.22));wave(b,px,hy+7,104,P.frost,a,.46,.27);motes(f,9372,16,px,hy-34,50,40,a,.7,P.frost,20)}
});
// 水膜：透明球面，只留厚邊、流動高光與水紋，不遮角色
const film=(b,f,x,y,R,k,t)=>{halo(b,x,y,R*1.15,P.brine,k*.5);shape(f,x,y,[-R-2,-R-2,R+2,R+2],0,(u,v)=>{const m=atan2(v,u),r=R*(1+.025*sin(m*4+t*6)),e=hypot(u,v);if(e>r)return 0;const z=r-e;if(z<2.2)return P.brine[5];if(z<5.4)return P.brine[m>-.3&&m<1.9?3:4];if(z<8&&noise(m*50+300,t*16)>.55)return P.brine[2];if(z>7&&z<12&&m<-1.9&&m>-2.75)return P.brine[6];if(z>7&&z<11&&m<-1.6&&m>-1.76)return P.brine[6];return z>8&&z<11&&m>.3&&m<1.3?P.brine[5]:0},P.brine[1],k)};
add('3-1-03','12,28,44',(b,f,{a,t,px,hy,d})=>{ // 水膜：水珠聚成球面裹住身軀，越繃越滿後破開
 const g=out((a+.8)/.45),k=S((a+.82)/.08);if(a<.03){const R=lerp(16,54,g)+3*sin(t*9)+S((a+.14)/.14)*7;for(let i=0;i<12;i++){const h=a+.86-i*.035,q=S(h/.3),m=i*2.4;if(q>0&&q<1)drop(i%2?f:b,px+cos(m)*lerp(92,R,q),hy-46+sin(m)*lerp(68,R*.8,q),.95,P.brine,k*S(q*5))}film(b,f,px,hy-46,R,k,t);for(let i=0;i<6;i++){const h=mod(t*.9+i/6,1);shape(b,px+((i*31)%60-30)*g,hy-10-h*70,[-6,-6,6,6],0,(u,v)=>{const e=hypot(u,v);return e>5?0:e>3.4?P.brine[5]:u+v<-3?P.brine[6]:P.brine[3]},P.brine[1],k*sin(h*PI))}}
 if(a>=0){hit(b,f,px,hy-46,a,P.brine,78,9381,28);const z=fade(a,.2,.28),R=61+out(a/.2)*24;for(let i=0;i<9;i++){const m=i/9*TAU+.2;tube(i%2?f:b,u=>{const n=m+(u-.5)*.46;return [px+cos(n)*R,hy-46+sin(n)*R*.92]},u=>max(.7,4.4*sin(u*PI)),P.brine,z)}for(let i=0;i<20;i++){const m=i*2.4,v=130+i%5*30;drop(i%2?f:b,px+cos(m)*(44+v*a),hy-46+sin(m)*(38+v*a*.8)+330*a*a,.75+i%3*.25,P.brine,1-S((a-.34)/.22))}splash(b,f,px,hy+6,a-.04,56,38,1);wave(b,px,hy+7,102,P.brine,a,.44,.27)}
});
const suds=(g,x,y,r,k)=>shape(g,x,y,[-r-1,-r-1,r+1,r+1],0,(u,v)=>{const e=hypot(u,v)/r;return e>1?0:hypot(u+r*.36,v+r*.38)<r*.26?P.brine[6]:e>.8?P.brine[u+v<0?5:3]:e>.62&&u+v>r*.3?P.brine[5]:P.brine[u+v<-r*.3?4:u+v<r*.5?3:2]},P.brine[0],k);
basic('水行妖獸',(b,f,{a,t,px,hy,d})=>{ // 沫珠連彈：大小水泡彈跳而來，最後一顆鼓脹破裂
 for(const [i,[at,r,y1]] of [[-.12,8,30],[-.06,11,66],[0,15,48]].entries()){const h=a-at,q=S((h+.16)/.16),X=px+d*92,Y=hy-50,x=lerp(X,px+d*4,q),y=lerp(Y,hy-y1,q)-abs(sin(q*PI*1.5))*13,k=S((a+.25)/.03);if(h<0)suds(i%2?b:f,x,y,r*lerp(.55,i===2?1.25:1,q),k);else{hit(b,f,px+d*4,hy-y1,h,P.brine,i===2?34:18,9391+i,i===2?14:5);const z=1-S((h-.2)/.16),n=i===2?11:5;for(let j=0;j<n;j++){const m=j/n*TAU+i,R=r+out(h/.2)*(i===2?38:17);suds(j%2?f:b,px+d*4+cos(m)*R,hy-y1+sin(m)*R*.85+h*h*90,(i===2?5.4:3.6)-j%3*.8,z)}}}
 if(a>=0)wave(b,px,hy+6,58,P.brine,a,.35,.28)
});

// ======== 水行妖王 ========
// 巨浪：前傾捲頂的浪牆，內部層層水線
const billow=(g,x,y,s,m,k,t)=>{if(k<.08||s<.12)return;shape(g,x,y,[-78*s,-122*s,78*s,6],0,(u,v)=>{const U=u*m/s,V=-v/s;if(V<-3)return 0;const X=U-22,Y=V-74,e=hypot(X,Y*1.1),A=atan2(Y,X);if(e<23)return X<2&&e>18?P.brine[1]:0;if(e<38&&A>-.62-noise(e*12+40,60)*.3&&A<2.7){if(e>33.5||A<-.2)return P.brine[noise(U*9+200,V*9+90)>.42?6:5];return P.brine[mod(e-t*22,7)<2?5:3]}const top=112*clamp((U+76)/86)**1.45,front=-6+30*(1-clamp(V/74))**1.8;if(U<-76||U>front||V>top)return V<(9+4*sin(U*.2+t*9))*clamp((60-U)/34)*clamp((U+76)/24)&&U>-76&&U<62?P.brine[noise(U*8+200,V*9+90)>.5?6:5]:0;if(V>top-5)return P.brine[noise(U*8+200,V*9+90)>.45?6:5];const n=mod(e*.8-t*26,17);return n<2.4?P.brine[5]:n<7?P.brine[3]:P.brine[2]},P.brine[0],k)};
add('3-2-01','8,22,44',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 巨浪衝擊：浪牆自怪物腳下拔起，壓過目標後層層拍散
 const q=S((a+.95)/1.02)**1.25,k=S((a+1)/.12)*(1-S((a-.06)/.22)),X=lerp(sx+d*10,px+d*18,q),g=S((a+1)/.5);if(k>.08){halo(b,X,hy-56,92,P.brine,k*.7);billow(b,X+d*34,lerp(sy,hy,q)-2,.84*g,-d,k,t+.3);billow(f,X,lerp(sy,hy,q)+9,1.02*g*(1-.25*S(a/.2)),-d,k,t);for(let i=0;i<10;i++){const h=mod(t*1.9+i*.17,1);drop(f,X-d*(24+h*46),hy-(100-i*4)*g+h*h*70,.8,P.brine,k*sin(h*PI))}}
 if(a>=0){hit(b,f,px,hy-44,a,P.brine,94,9401,38);splash(b,f,px,hy+9,a,86,88,1);for(const s of [-1,1])for(let i=0;i<3;i++){const h=a-i*.07;if(h>0)curl(i%2?f:b,px+s*(26+out(h/.35)*(56-i*12)),hy+8-i*3,(1.5-i*.3)*out(h/.12),s,P.brine,fade(h,.2,.24))}for(let i=0;i<18;i++){const v=((i*7)%19-9)*22;drop(i%2?f:b,px+v*a,hy-40-(170+i%5*36)*a+480*a*a,.9+i%3*.25,P.brine,1-S((a-.42)/.2))}for(let i=0;i<3;i++)wave(b,px,hy+8,140-i*34,P.brine,a-i*.08,.5,.26)}
});
add('3-2-02','10,28,40',(b,f,{a,t,px,hy,m,held})=>{ // 潮汐護體：兩道潮水一漲一落繞身，連成流動的水牆
 const k=held?1:fade(a,.5,.25),g=held?1:out((a+.85)/.6);if(k<.08)return;halo(b,px,hy-40,74,P.brine,k*.5);
 for(let j=0;j<2;j++){const ph=j*PI+t*2.1,lift=(sin(ph)*.5+.5);for(const back of [true,false]){const G=back?b:f,R=60+j*5,Y0=hy+7-j*2,H=(back?46:17)+lift*(back?26:9);shape(G,px,Y0,[-R-2,-H*g-18,R+2,R*.3+6],0,(u,v)=>{const e=u/R;if(abs(e)>=1)return 0;const c=sqrt(1-e*e)*R*.25*(back?-1:1),n=e*(back?-1:1)*4+ph*1.4,top=c-H*g*(.62+.38*sin(n*1.5))-3*sin(u*.35+t*8),low=c+3;if(v<top||v>low)return 0;if(v<top+3.4)return P.brine[noise(u*9+300,t*20)>.5?6:5];if(v<top+6)return P.brine[4];if(j)return mod(v-top+u*.2+300,13)<3.4?P.brine[4]:0;return mod(v-top-u*.15+300,12)<2.4?P.brine[4]:P.brine[back?2:3]},P.brine[0],k*(j?1:.94))}}
 for(let i=0;i<6;i++){const [x,y,z]=orbit(px,hy,i,6,t*1.5,64*g,-30-14*sin(t*2+i),.26);drop(z?f:b,x,y,.85,P.brine,k*g)}
 if(!held){if(a<0)for(const s of [-1,1])curl(f,px+s*lerp(90,54,g),hy+8,1.5*S((a+.85)/.2),-s,P.brine,k*(1-S((a+.3)/.3)));else{hit(b,f,px,hy-44,a,P.brine,66,9411,20);splash(b,f,px,hy+8,a,72,46,1);wave(b,px,hy+7,118,P.brine,a,.46,.27)}}
},'shield');
add('3-2-03','14,36,40',(b,f,{a,t,px,hy})=>{ // 水靈回復：水珠自水面浮起融進身軀，波紋一圈圈盪開
 const k=S((a+1.15)/.15)*fade(a,.5,.26),g=S((a+1.15)/.5);if(k<.08)return;halo(b,px,hy-42,74,P.shell,k*(.5+.5*S(a/.2)));shape(b,px,hy+6,[-66,-17,66,17],0,(u,v)=>{const e=hypot(u/64,v/15.5);if(e>g)return 0;const n=mod(e*4-t*1.5,1);return e>g-.06?P.brine[6]:n<.17?P.brine[5]:n<.32?P.brine[4]:P.brine[2]},P.brine[0],k);
 for(let i=0;i<20;i++){const at=-1.02+i*.056,q=(a-at)/.52;if(q<=0||q>=1)continue;const m=i*2.4,R=(26+(i*13)%34)*(1-S((q-.45)/.55)*.86),x=px+cos(m+q*1.4)*R,y=lerp(hy+6+sin(m)*9,hy-48-((i*7)%5-2)*11,S(q));drop(sin(m)>0?f:b,x,y,(1.05+i%3*.32)*(q<.8?1:1-(q-.8)*3.4),i%3?P.brine:P.shell,k*S(q*8));if(q>.84)halo(f,x,y,17*(1-abs(q-.92)*10),P.shell,.8)}
 for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*5.4+t*2.4+j*PI,R=46-u*20;return [px+cos(m)*R,hy+4-u*96*g,sin(m)>0]},0,1,5,tint(j?P.shell:P.brine,k*S((a+.7)/.3)),44);
 if(a>=0){hit(b,f,px,hy-46,a,P.shell,66,9421,18);for(let i=0;i<3;i++)wave(b,px,hy+7,124-i*30,i%2?P.shell:P.brine,a-i*.1,.5,.26);for(let i=0;i<6;i++){const h=clamp((a-i*.04)/.5);star(f,px+((i*37)%72-36),hy-20-(i*29)%66-h*16,15*sin(h*PI),P.shell,3)}motes(f,9422,18,px,hy-34,48,46,a,.8,P.shell,50)}
});
basic('水行妖王',(b,f,{a,t,px,hy,d})=>{ // 龍鬚引潮：龍首踏浪直撲，雙鬚曳出兩條潮線抽過
 const q=S((a+.16)/.17)**1.3,k=vis(a,.15),X=px+d*lerp(92,36,q),Y=hy-58;if(k>.08){for(const s of [-1,1]){const C=u=>[X-d*18-d*u*lerp(20,64,q),Y+4+s*u*(26+10*sin(t*12))+sin(u*6-t*14+s)*9*u];tube(f,C,u=>3.6-u*2.3,P.shell,k);const [x,y]=C(1);drop(f,x,y,.8,P.brine,k)}tube(b,u=>[X+d*(12+u*70),Y-4+sin(u*5+t*9)*11+u*16],u=>13-u*8,P.shell,k);for(let i=0;i<5;i++){const u=i/5;lick(b,X+d*(18+u*62),Y-14+sin(u*5+t*9)*11+u*18,20-i*2,6,d*.7,t+i,P.brine,k)}dragon(b,f,X,Y,1.06,d,.06,.12+.4*q,k,P.shell,P.jin,P.brine,t);curl(b,X-d*2,hy+8,1.35,-d,P.brine,k);curl(f,X+d*32,hy+11,1.05,-d,P.brine,k)}
 if(a>=0){hit(b,f,px,hy-46,a,P.brine,48,9431,16);splash(b,f,px,hy+7,a,48,46,1);wave(b,px,hy+7,64,P.brine,a,.36,.28)}
});

// ---- 接回怪物路由 ----
const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 樹冠與水牆本身就是護盾，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{barb,suds,billow,root_});
})(window);
