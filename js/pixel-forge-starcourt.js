// 像素版特效 P12：星河古道 13 種與太虛仙庭 13 種敵人的普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.sweep)return;
const {tint,P,S,clamp,hex,seeded,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,cloud,jaws,blade,curl,plume,xtal,rock,gear,sweep}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.astral=pal('0a0c28 181c4c 2c3478 4a54a8 8088d4 bcc4f4 f4f6ff');
P.neb=pal('180c38 34186c 5c30a8 8c5cdc bc94f8 e0ccff ffffff');
P.xing=pal('062844 0c5088 1c88c8 48c4ec 94e8fc d4faff ffffff');
P.yu=pal('0c2c24 1c5440 3c8464 74b48c a8d8ac d8f4d0 fbfff4');
P.iron=pal('1c2430 38485c 64788c 98acb8 c8d8dc ecf6f4 ffffff');
P.rust=pal('20140c 443020 74583c a08860 c8b48c e8dcb8 fffbe8');
P.zhu=pal('2c0810 5c1018 9c2028 d03c38 f06c54 ffac88 ffe8d8');
P.moon=pal('40300c 806420 c8a040 ecd070 f8e8a4 fdf6d0 ffffff');
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,d:A.sx<A.ex?-1:1});return art};
const ART={},road=(id,paint)=>ART['normal/monster/stellar-'+id]=wrap({nodim:true,paint}),court=(id,paint)=>ART['normal/monster/void-court-'+id]=wrap({nodim:true,paint});

// ======== 這一批的共用圖形（d＝施術者在哪一側，角度 0 朝上、正值偏向施術者）========
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14));
const hit=(b,f,x,y,h,p,r,seed,n=14)=>slam(b,f,x,y,h,p,r,seed,n);
// 星點：固定散布，不閃爍
const spot=(u,v,n=41)=>((Math.imul(floor(u/2)+97,73856093)^Math.imul(floor(v/2)+53,19349663))>>>0)%n===0;
// 星河：沿橢圓流動的星雲帶，m 為由施術者側（0）越過頂端到目標側（PI）的角度
const river=(g,x,y,rx,ry,m0,m1,d,W,t,p,k)=>{if(m1-m0<.03||k<.08)return;const R=1+W*1.3;shape(g,x,y,[-rx*R-2,-ry*R-2,rx*R+2,ry*R+2],0,(u,v)=>{let m=atan2(-v/ry,u*d/rx);if(m<m0-.02)m+=TAU;if(m<m0||m>m1)return 0;const T=(m-m0)/(m1-m0),w=W*min(1,T*5+.12,(1-T)*5+.12)*(.8+.45*noise(m*40+t*120,20)),i=(hypot(u/rx,v/ry)-1)/w;if(abs(i)>1)return 0;if(spot(u+t*40,v,29))return p[6];const z=noise(m*30+t*150+500,i*22+60);return abs(i)>.84?p[4]:z>.62?p[5]:z>.44?p[3]:p[2]},p[0],k)};
// 空間裂隙：黑色狹口鑲亮邊
const rift=(g,x,y,H,W,an,k,p=P.neb)=>{if(H<4||W<1||k<.08)return;shape(g,x,y,[-W*1.5-2,-H-1,W*1.5+2,H+1],an,(u,v)=>{const e=v/H,w=W*(1-e*e)*(.8+.4*noise(v*5+200,70)),c=u-sin(v*.21)*W*.22;if(abs(e)>=1||abs(c)>w)return 0;const i=abs(c)/w;return i>.86?p[6]:i>.68?p[4]:i>.5?p[2]:spot(u,v,23)?p[5]:P.astral[0]},p[1],k)};
// 長兵：刃尖在原點，金箍深色長柄
const pike=(g,x,y,L,an,k,p,z=1,shaft=P.astral)=>shape(g,x,y,[-10*z,-1,10*z,L],an,(u,v)=>{const A=abs(u)/z,V=v/z;if(V<0)return 0;if(V<34){const w=V<14?V*.5:7-(V-14)*.18;return A>w?0:A<.8?p[6]:u<0?p[A>w-1.8?6:4]:p[A>w-1.8?3:2]}if(V<43)return A<(V<37?8:4.4)?P.aur[u<-1?6:u<2?4:3]:0;return v<L-1&&A<2.3?(mod(V,17)<2.4?P.aur[4]:shaft[u<-.4?4:2]):0},p[0],k);
const token=(g,x,y,s,an,sq,k)=>shape(g,x,y,[-17*s,-27*s*sq-2,17*s,27*s*sq+2],an,(u,v)=>{u/=s;v/=s*sq;const A=abs(u),w=v<-15?15.5-(-15-v)*.9:15.5;if(abs(v)>26||A>w)return 0;if(A>w-2.6||abs(v)>23.4)return P.aur[u+v<0?6:3];const e=hypot(u,v+2);if(e<4||e>7&&e<9.4)return P.aur[e<4?6:5];return abs(v-15)<1.2&&A<8?P.aur[4]:P.zhu[u+v<-10?4:u+v<9?3:2]},P.zhu[0],k);

// ======== 星河古道 ========
road('sand-beast',(b,f,{a,t,px,hy,d})=>{ // 星砂拂尾：蓬鬆星尾掃過，金砂在身後連成彎月
 const q=S((a+.2)/.24),k=vis(a),X=px+d*58,Y=hy-26,n=lerp(.5,-1.5,q);if(k>.08){sweep(b,X,Y,88,26,.6,n,d,P.gold,k,.92,71);const C=u=>{const m=d*(n+.55*sin(q*PI)*(1-u)+sin(u*3.6)*.34);return [X+sin(m)*u*94,Y-cos(m)*u*86]},N=15;for(let i=0;i<N;i++){const u=.14+i*.058,[x,y]=C(u),[x2,y2]=C(u+.03),m=aim(x2-x,y2-y),w=4+9*sin(min(1,u*1.05)*PI*.86),c=u>.72;for(const o of i%2?[-1,1]:[1,-1])lick(b,x+cos(m)*o*w*.75,y+sin(m)*o*w*.75,c?24:18,c?8:7,m+o*(c?.3:.5),i*1.7,c?P.cream:i%3?P.astral:P.neb,k)}tube(f,u=>C(.04+u*.72),u=>4+8*sin(min(1,u*.8+.05)*PI*.9),P.astral,k);for(let i=0;i<5;i++){const [x,y]=C(1.02-i*.055),[x2,y2]=C(1.06-i*.055);lick(f,x+(i%2?5:-5),y,26,9,aim(x2-x,y2-y)+(i%2?.2:-.2),i*2.3,P.cream,k)}for(let i=0;i<4;i++){const [x,y]=C(.26+i*.13);star(f,x+(i%2?3:-3),y,6+i%2*3,tint(P.moon,k),2)}}
 for(let i=0;i<5;i++){const h=a+.12-i*.035;if(h>0&&a<.26){const m=d*(.2-i*.38);star(f,X+sin(m)*86,Y-cos(m)*80,(7+i%2*4)*S(h/.05)*(1-S((a-.12)/.13)),P.gold,2)}}
 if(a>=0){hit(b,f,px,hy-54,a,P.gold,44,5001);motes(f,5002,18,px-d*6,hy-48,46,34,a,.42,P.moon,-26)}
});
road('void-worm',(b,f,{a,t,px,hy,d})=>{ // 虛隙穿行：星甲蟲身鑽進一道裂隙，從目標身側另一道探出晶角
 const k=vis(a),g=out((a+.25)/.1)*(1-S((a-.14)/.14)),q=S((a+.13)/.13)**1.4,A=[px+d*96,hy-34],B=[px+d*50,hy-92];if(k>.08){rift(b,A[0],A[1],38*g,12*g,d*.12,k);rift(b,B[0],B[1],36*g,14*g,-d*.75,k);const tail=S((a+.25)/.2);if(tail<1){const T=u=>[A[0]+d*(1-tail)*52*u,A[1]+sin(u*3+t*14)*5];tube(f,T,u=>10-u*4,P.astral,k);for(let i=1;i<5;i++){const [x,y]=T(i/5);shape(f,x,y,[-1.6,-11,1.6,11],0,(u,v)=>abs(v)<10.4-i*.8&&abs(u)<1.4?P.aur[v<0?5:3]:0,0,k)}const [x,y]=T(1);for(const o of [-.5,0,.5])shard(f,x,y,17,4.6,d*(PI/2+o),tint(P.xing,k),1,3,P.xing[0])};
  const hx=lerp(B[0],px+d*6,q),yy=lerp(B[1],hy-50,q);if(q>.05){const C=u=>[lerp(B[0],hx,u)+d*sin(u*PI)*10,lerp(B[1],yy,u)-sin(u*PI)*8],L=hypot(hx-B[0],yy-B[1]),N=max(1,floor(L/9));tube(f,C,u=>7+u*3.4,P.astral,k);for(let i=0;i<N;i++){const u=(i+.5)/N,[x,y]=C(u),[x2,y2]=C(u+.05),m=aim(x2-x,y2-y);shape(f,x,y,[-11,-1.5,11,1.5],m,(U,V)=>abs(V)<1.3&&abs(U)<7+u*3.4?P.aur[U<0?5:3]:0,0,k);if(i%2)shard(f,x+cos(m)*d*6,y+sin(m)*d*6,12,4,m+d*2,tint(P.xing,k),1,i,P.xing[0])}
   for(const o of [-.7,0,.7])shard(f,hx+sin(o)*5,yy+2,o?17:25,o?5:6.5,aim(px-d*14-B[0],hy-34-B[1])+o,tint(P.xing,k),1,3+o,P.xing[0]);ball(f,hx,yy,10,P.astral,k);shape(f,hx-d*4,yy+1,[-5,-3,5,3],d*.5,(u,v)=>abs(u)/4.6+abs(v)/2<1?P.gold[5]:0,P.astral[0],k)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.xing,44,5011,16);chips(f,px,hy-46,a,8,5012,P.xing,P.xing[0],.9)}
});
road('orbit-guard',(b,f,{a,t,px,hy,d})=>{ // 星軌引槍：三道星軌繞著藍晶長槍旋轉，槍尖沿軌心刺出
 const q=S((a+.15)/.15)**1.5,k=vis(a),X=px+d*(lerp(72,-10,q)+22*S((a-.04)/.15)),Y=hy-54;if(k>.08){pike(f,X,Y,118,-d*PI/2,k,P.xing,1.05);for(let i=0;i<3;i++){const c=X+d*(30+i*25),r=31-i*6,s=t*(13-i*2)*(i%2?-1:1)+i*2;ribbon(b,f,u=>{const n=s+u*TAU*.86;return [c+cos(n)*r*.34,Y+sin(n)*r,cos(n)*d<0]},0,1,5,tint(i===1?P.xing:P.gold,k),54);const n=s+TAU*.86;star(f,c+cos(n)*r*.34,Y+sin(n)*r,8,tint(P.moon,k),2)}}
 if(a>=0){hit(b,f,px,Y,a,P.xing,46,5021,18);lens(f,px-d*14,Y,64,5,P.xing,a,.18,0);for(let i=0;i<4;i++){const m=i*PI/2+.78,g=out(a/.16);star(f,px+cos(m)*40*g,Y+sin(m)*34*g,9*(1-S((a-.08)/.18)),P.gold,2)}}
});
// 星鯨：頭朝 -u（再乘 d），腹面淡紫
const whale=(g,x,y,s,d,an,k,wear)=>shape(g,x,y,[-46*s,-30*s,46*s,30*s],an,(u,v)=>{u*=d/s;v/=s;const n=noise(u*4+90,v*4+40);if(n<wear)return 0;
 if(u>20){const e=(u-20)/24,c=-e*e*17,w=6*(1-e)+1.6;if(e<.72&&abs(v-c)<w)return spot(u,v)?P.neb[6]:P.astral[v<c?3:2];for(const m of [-1,1]){const U=u-33,z=(v+9)*m-3;if(z>-5&&z<17&&U>z*.25-3&&U<z*.62+6-max(0,z-9)*.7)return U>z*.5+3?P.neb[5]:P.neb[U<z*.4?2:3]}return 0}
 const e=(u+8)/33,w=17*sqrt(max(0,1-abs(e)**2.4));if(abs(e)>=1||v>w||v<-w*.86)return hypot((u-4)/5,(v+17)/6)<1&&v<-10?P.astral[2]:0;
 if(hypot(u+22,v-1)<1.9)return P.astral[0];if(hypot(u+22,v-1)<3)return P.gold[5];if(v>4+u*.1&&u<12)return mod(v+u*.16,3.4)<1?P.neb[3]:P.neb[5];if(abs(u-9)<1.6)return P.aur[v<0?5:4];if(hypot((u+2)/11,(v-9)/4)<1)return P.neb[2];return spot(u,v,23)?P.gold[6]:P.astral[v<-8?4:v<-1?3:2]},P.astral[0],k);
road('galaxy-whale',(b,f,{a,t,px,hy,d})=>{ // 星鯨躍河：星鯨沿銀河躍起俯衝，落下時碎成滿身星砂
 const q=clamp((a+.25)/.27),k=vis(a),m=lerp(.55,2.75,q**1.25),cx=px+d*46,cy=hy-34,w=S((a-.0)/.16);if(k>.08){river(b,cx,cy,50,74,.1,min(3.1,m+.12),d,.17,t,P.neb,k);const x=cx+d*cos(m)*50,y=cy-sin(m)*74;whale(f,x,y,1.02,d,d*(PI/2-m)*-1*.9,k,w)}
 if(a>=0){hit(b,f,px,hy-50,a,P.neb,46,5031);const g=out(a/.2);for(const s of [-1,1])curl(f,px+s*40*g,hy-4,.8*g,s,P.neb,1-S((a-.16)/.16));motes(f,5032,20,px,hy-44,46,40,a,.42,P.moon,-22)}
});
// 獸掌：掌心在原點，爪朝 an
const paw=(g,x,y,s,an,k,p)=>shape(g,x,y,[-25*s,-34*s,25*s,34*s],an,(u,v)=>{u/=s;v/=s;for(let i=0;i<4;i++){const c=(i-1.5)*10.6,o=abs(i-1.5)*3.4,z=v+15-o;if(z<-3&&z>-18&&abs(u-c-(c*.02)*(z+3)*-1)<(18+z)*.27)return P.aur[u<c?6:3];const e=hypot((u-c)/6.6,(v+8-o)/9);if(e<1)return e>.86?p[1]:p[v<-10+o?5:u<c?4:3]}if(hypot(u/19,(v-7)/14)<1)return spot(u,v,31)?P.gold[5]:p[v<0?4:u<4?3:2];return v>8&&v<33&&abs(u)<13+sin(v*1.3)*1.3?(v>24&&noise(u*9+50,v*3)<(v-24)/10?0:v>13&&v<17?P.aur[u<0?5:3]:p[u<-4?4:u<6?3:2]):0},p[0],k);
road('meteor-hound',(b,f,{a,t,px,hy,d})=>{ // 流星追獵：帶著彗尾的獵犬金爪撲落，留下三道燃燒爪痕
 const q=S((a+.21)/.21)**1.5,k=vis(a,.08),X=px+d*lerp(88,4,q),Y=hy-lerp(126,52,q),m=aim(-d*84,74);if(k>.08){for(let i=0;i<9;i++){const u=i/8,x=X+d*(14+u*62),y=Y-(12+u*55);lick(i%2?f:b,x+(i%3-1)*8,y+(i%2?-7:7),30-u*10,10-u*4,m+PI+(i%3-1)*.22,t+i,i%3?P.magma:P.neb,k)}halo(b,X,Y,44,P.magma,k*.7);paw(f,X,Y,1.02,m,k,P.astral)}
 if(a>=0){hit(b,f,px,hy-50,a,P.magma,46,5041,18);const z=1-S((a-.16)/.16),g=out(a/.09);for(let i=0;i<3;i++)tube(f,u=>[px+d*(32-u*62*g+(i-1)*7),hy-84+(i-1)*13+u*58*g+sin(u*PI)*6],u=>max(.6,3.6*sin(PI*min(1,u*.93+.04))),P.magma,z);wave(b,px,hy+5,60,P.gold,a,.32,.28);star(f,px+d*34,hy-92,12*(1-S(a/.22)),P.gold,2)}
});
road('rift-walker',(b,f,{a,t,px,hy,d})=>{ // 斷界開隙：杖珠牽出一線，把空間縱向撕開、錯位，再合攏
 const g=out((a+.2)/.15),c=1-S((a-.04)/.15),k=S((a+.25)/.03)*(1-S((a-.18)/.12)),X=px+d*70,Y=hy-86;if(k>.08){ball(f,X,Y,9,P.neb,k);halo(b,X,Y,26,P.neb,k);tube(f,u=>[X+d*(4+sin(u*4)*3),Y+10+u*74],u=>2.7,P.rust,k);for(const s of [-1,1])tube(f,u=>[X+s*(4+sin(u*2.7)*11),Y+9-u*24],u=>2.8*(1-u*.7),P.aur,k);ribbon(f,f,u=>[lerp(X,px,u),lerp(Y,hy-108,u)+sin(u*PI)*13,true],0,S((a+.24)/.1),4,tint(P.neb,k*c),30);
  rift(b,px,hy-50,64*g,21*g*c+1,0,k);for(const s of [-1,1]){const o=10*g*c;shape(f,px+s*(17*c+4),hy-50+s*o,[-13,-54,13,54],0,(u,v)=>{const e=abs(v)/(52*g+1),w=8*(1-e*e);if(e>=1)return 0;const z=u*s+sin(v*.3)*1.5;return z<0||z>w?0:z<1.6?P.neb[6]:noise(u*6+90,v*3+s*40+99)>.56?0:P.neb[z<w*.6?4:2]},P.neb[0],k*c)}}
 if(a>=0){hit(b,f,px,hy-54,a,P.neb,44,5051);lens(f,px,hy-50,72,5,P.neb,a-.03,.2,PI/2);for(let i=0;i<6;i++){const s=i%2?1:-1,e=out(a/.22);shard(f,px+s*(18+i*6*e),hy-88+i*15,11-i%3*2,4,a*7+i,tint(P.neb,1-S((a-.16)/.15)),1,i,P.astral[0])}}
});
road('stardust-puppet',(b,f,{a,t,px,hy,d})=>{ // 星塵機關：肩輪帶動節節伸長的機臂，把發光星核彈射出去
 const e=S((a+.23)/.13),q=clamp((a+.1)/.1)**1.3,k=vis(a),X=px+d*92,Y=hy-52,L=28+e*22-14*S((a+.09)/.06);if(k>.08){gear(b,X+d*2,Y,23,t*9*d,k);gear(b,X-d*17,Y+21,13,-t*16*d,k);for(let i=0;i<3;i++){const x=X-d*L*(i+.5)/3;shape(f,x,Y,[-L/6-3,-9+i,L/6+3,9-i],0,(u,v)=>{const E=abs(u)>L/6-.5;return abs(v)>(E?8.4:6.4)-i?0:E?P.aur[v<-3?6:v<3?4:3]:P.astral[v<-2.5?5:v<2?3:2]},P.astral[0],k)}gear(f,X,Y,11,t*9*d,k);
  const x=lerp(X-d*(L+7),px+d*4,q),y=Y-sin(q*PI)*9;if(a<.03){if(q>0)for(let i=0;i<3;i++)ribbon(b,b,u=>[lerp(X-d*L,x,u),lerp(Y,y,u)+(i-1)*7*(1-u),true],0,1,i===1?9:4,i===1?P.xing:P.gold,30);halo(b,x,y,28,P.xing,1);ball(f,x,y,9.5,P.xing);ribbon(b,f,u=>{const n=t*16+u*TAU*.9;return [x+cos(n)*16,y+sin(n)*6,sin(n)>0]},0,1,4,P.gold,34)}}
 if(a>=0){hit(b,f,px,Y,a,P.xing,48,5061,20);for(let i=0;i<5;i++){const m=i/5*TAU+.3,g=out(a/.18);star(f,px+cos(m)*42*g,Y+sin(m)*36*g,8*(1-S((a-.08)/.2)),i%2?P.xing:P.gold,2)}}
});
road('void-raven',(b,f,{a,t,px,hy,d})=>{ // 渡鴉掩月：彎月升在身後，黑羽由兩側合攏遮住月光，再散成羽影
 const k=vis(a),g=out((a+.25)/.13),q=S((a+.16)/.16),X=px,Y=hy-62;if(k>.08){halo(b,X,Y,62,P.moon,k*(1-q*.6));shape(b,X,Y,[-46,-46,46,46],0,(u,v)=>{const e=hypot(u,v)/(43*g);if(e>1)return 0;const c=hypot(u-d*15,v+4)<33*g;if(c)return 0;return P.moon[e>.93?6:noise(u*3+60,v*3+30)>.62?3:5]},P.moon[1],k);for(const s of [-1,1])for(let i=6;i>=0;i--){const n=s*(lerp(1.9,.18,q)+i*.23),L=1.55-abs(i-3)*.08,x=X+s*lerp(48,20,q)-sin(n)*4,y=hy-26;plume(i>4?f:b,x+sin(n)*30*L*.6,y-cos(n)*30*L*.8,L,n*.9,k,i%3===2?P.neb:P.raven)}}
 if(a>=0){hit(b,f,px,hy-54,a,P.neb,42,5071,12);const r=seeded(5072);for(let i=0;i<12;i++){const m=r()*TAU,v=70+r()*110,h=r()*6;plume(i%2?f:b,px+cos(m)*v*a+sin(h+a*12)*6,hy-58+sin(m)*v*a*.8+60*a*a,.42+r()*.2,m+a*7*(i%2?1:-1),1-S((a-.2)/.16),i%4?P.raven:P.neb)}}
});
road('gate-general',(b,f,{a,t,px,hy,d})=>{ // 星門鎮關：兩扇星門轟然閉合，金槍從門縫間刺出
 const c=S((a+.22)/.12)**1.5,q=S((a+.1)/.1)**1.4,k=vis(a),X=px+d*74,Y=hy+6;if(k>.08){halo(b,X,Y-50,54,P.xing,k*(1-c*.6));for(const s of [-1,1])shape(b,X+s*lerp(38,15.5,c),Y,[-16,-104,16,2],0,(u,v)=>{const A=abs(u),V=v+100,z=u*s;if(v>0||V<max(0,z+15)**1.5*.09)return 0;if(A>13||V<max(0,z+15)**1.5*.09+3.4||v>-4)return P.aur[u<0?5:3];const m=mod(V,19)-9.5,n=mod(u+13,13)-6.5;if(hypot(m,n)<2.9)return P.aur[m+n<0?6:4];if(abs(m)>8.6)return P.astral[1];return spot(u,v,31)?P.xing[5]:P.astral[u<-4?3:2]},P.astral[0],k);if(q>.02)pike(f,px+d*lerp(56,-10,q)+d*18*S((a-.05)/.14),hy-56,58*q+30,-d*PI/2,k,P.moon,1.05)}
 if(a>-.1&&a<.1){lens(f,X,hy-50,56,4,P.xing,a+.1,.18,PI/2)}
 if(a>=0){hit(b,f,px,hy-56,a,P.gold,46,5081,18);lens(f,px-d*12,hy-56,60,5,P.gold,a,.18,0)}
});
// 彎鉤刀：鉤背弧心在原點
const hook=(g,x,y,s,an,m,k)=>shape(g,x,y,[-28*s,-28*s,28*s,56*s],an,(u,v)=>{u*=m/s;v/=s;const e=hypot(u,v),A=atan2(v,u),T=(A+PI*.98)/(PI*1.05);if(T>0&&T<1){const w=11*T**.7+.4,i=(24-e)/w;if(i>0&&i<1)return i<.2?P.neb[6]:i<.45?P.iron[5]:i<.75?P.iron[3]:P.iron[2]}if(u>12&&u<25&&v>=0&&v<5)return P.aur[u<18?5:3];return abs(u-18)<3&&v>=5&&v<50?(mod(v,7)<2?P.aur[4]:P.neb[u<18?2:1]):0},P.astral[0],k);
road('void-raider',(b,f,{a,px,hy,d})=>{ // 掠影雙鉤：上鉤往回拉、下鉤往前撩，兩道紫痕交錯
 for(const [i,at,y,s] of [[0,-.06,78,1],[1,0,30,-1]]){const h=a-at,q=S((h+.16)/.2),k=S((a+.25-i*.02)/.03)*(1-S((h-.12)/.13)),x=px+d*(s>0?lerp(-44,44,q):lerp(74,-34,q)),Y=hy-y+s*sin(q*PI)*-14;if(k<.08)continue;ribbon(i?f:b,i?f:b,u=>[lerp(px+d*(s>0?-52:78),x,u),hy-y+s*sin(u*q*PI)*-14+2,true],0,1,13,tint(P.neb,k),44);hook(f,x,Y,.92,s>0?-d*.35:PI+d*.3,-d,k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.neb,44,5091,18);lens(f,px,hy-68,56,5,P.neb,a+.03,.2,-d*.28);lens(f,px,hy-38,56,5,P.iron,a,.18,d*.24)}
});
road('xuanji-beast',(b,f,{a,t,px,hy,d})=>{ // 璇璣列宿：北斗七星依序點亮，斗柄橫掃落在目標身上
 const k=vis(a),sw=S((a+.09)/.09)**1.3,O=[px+d*58,hy-100],Q=[[34,-14],[30,14],[4,16],[2,-8],[-20,-14],[-42,-8],[-62,8]].map(([x,y],i)=>{const n=i>2?-d*sw*.75:0,X=d*(x-2),Y=y+8;return [O[0]+d*2+cos(n)*X-sin(n)*Y,O[1]-8+sin(n)*X+cos(n)*Y]});if(k>.08){for(let i=0;i<7;i++){const h=S((a+.25-i*.02)/.03);if(h<=0)continue;if(i<6){const e=S((a+.235-i*.02)/.03);if(e>.05)ribbon(b,f,u=>[lerp(Q[i][0],Q[i+1][0],u),lerp(Q[i][1],Q[i+1][1],u),true],0,e,5,tint(P.xing,k),24)}if(i===2){const e=S((a+.17)/.03);if(e>.05)ribbon(b,b,u=>[lerp(Q[3][0],Q[0][0],u),lerp(Q[3][1],Q[0][1],u),true],0,e,5,tint(P.xing,k),24)}halo(b,Q[i][0],Q[i][1],17,P.moon,h*k);star(f,Q[i][0],Q[i][1],(i===6?17:12)*h+sin(t*20+i)*1.5,tint(P.moon,k),2.6)}if(sw>.05)ribbon(b,b,u=>[Q[6][0]+d*u*20*sw,Q[6][1]-u*52*sw,true],0,1,10,tint(P.gold,k*(1-S((a-.05)/.1))),30)}
 if(a>=0){hit(b,f,px,hy-54,a,P.moon,46,5101,18);motes(f,5102,14,px,hy-48,42,32,a,.4,P.xing,18)}
});
road('ferryman',(b,f,{a,t,px,hy,d})=>{ // 星河撐渡：長槳貼地一撥，槳葉後拖出一彎星河
 const q=S((a+.21)/.24),k=vis(a),X=px+d*50,Y=hy-76,n=lerp(1.95,3.9,q),m=d*n;if(k>.08){shape(b,X,Y+4,[-88,0,88,92],0,(u,v)=>{const A=mod(atan2(u*d,-v),TAU),T=(A-1.85)/(n-1.85);if(n-1.85<.05||T<0||T>1)return 0;const e=hypot(u,v),w=15*min(1,T*3+.1)*(.8+.45*noise(A*44-t*130,30)),i=(e-71)/w;if(abs(i)>1)return 0;if(spot(u,v,21))return P.moon[6];const z=noise(A*34-t*150+300,i*20+80);return abs(i)>.82?P.xing[5]:z>.6?P.neb[4]:z>.42?P.xing[3]:P.xing[2]},P.astral[1],k);
  shape(f,X+sin(m)*82,Y-cos(m)*82,[-12,-1,12,132],m,(u,v)=>{const A=abs(u);if(v<0)return 0;if(v<34){const w=v<4?6+v*.9:v>26?9.6-(v-26)*.8:9.6;return A>w?0:A>w-1.8||abs(v-28)<1?P.aur[u<0?5:3]:hypot(u,(v-15)*.7)<2.6?P.moon[6]:P.rust[u<-2?4:u<4?3:2]}return v<131&&A<2.5?(mod(v,31)<3?P.aur[4]:P.rust[u<-.4?4:2]):0},P.rust[0],k)}
 if(a>=0){hit(b,f,px,hy-38,a,P.xing,44,5111);const w=out(a/.14),z=1-S((a-.14)/.17);for(const s of [-1,1])curl(s===-d?f:b,px+s*34*w,hy-10,.85*w,s,P.xing,z);motes(f,5112,14,px,hy-26,44,26,a,.4,P.moon,34)}
});
road('star-devourer',(b,f,{a,t,px,hy,d})=>{ // 吞星噬日：金牙巨口咬住日輪，日光往裡塌縮成一點
 const q=S((a+.16)/.16)**1.7,k=vis(a,.08),X=px+d*lerp(44,6,S((a+.22)/.2)),Y=hy-54,s=1-S((a+.02)/.14);if(k>.08){if(s>.05){halo(b,X,Y,58*s+8,P.sun,k);for(let i=0;i<9;i++){const m=i/9*TAU+t*2;lick(b,X+cos(m)*15*s,Y+sin(m)*15*s,30*s,7,m+PI/2+q*.9,t+i,P.magma,k)}ball(f,X,Y,21*s*(1-q*.35)+1,P.sun,k)}const O=lerp(33,2,q);for(const v of [-1,1])tube(b,u=>[X+d*(18+u*30)+v*9,Y-O-24-sin(u*2.1)*34-(v<0?4:0)],u=>max(.8,7*(1-u)),P.aur,k);for(let i=0;i<7;i++)lick(b,X+d*(30+i%2*8),Y-O-26+i*(O*2+44)/6,30,9,d*(1.1+i*.13),i*2,i%2?P.neb:P.astral,k);for(const v of [-1,1])shape(b,X,Y+v*(O+(v<0?17:12)),[-44,-26,44,26],0,(u,w)=>{const U=u*d,H=v<0?25-(U<-14?(-14-U)*.42:0):16;const e=hypot(u/41,w/H);if(e>1)return 0;if(v<0){if(hypot((U-8)/8,(w+4+U*.12)/3.6)<1)return hypot((U-7)/2.4,(w+4)/3.4)<1?P.astral[0]:P.sun[5];if(abs(w+10+(U-8)*.25)<1.8&&U>-6&&U<24)return P.aur[5];if(hypot((U+34)/4,(w+1)/2.6)<1)return P.astral[0]}return spot(u,w,37)?P.gold[5]:e>.86?P.neb[4]:P.astral[w<-8?4:w<5?3:2]},P.astral[0],k);jaws(f,X,Y,38,O,17,7,P.cream,k,0,P.astral[2])}
 if(a>=0){hit(b,f,px,Y,a,P.sun,50,5121,20);for(let i=0;i<8;i++){const m=i/8*TAU,e=1-S(a/.2);if(e>.05)shard(i%2?f:b,px+cos(m)*(14+48*e),Y+sin(m)*(12+42*e),16*e+3,4,m-PI/2,tint(P.sun,e),1,i,P.sun[1])}}
});

// ======== 太虛仙庭 ========
court('remnant-soldier',(b,f,{a,t,px,hy,d})=>{ // 殘兵挑劍：缺口舊劍貼地拖行，到腳邊猛然上挑
 const s=S((a+.24)/.16),q=S((a+.09)/.13),k=vis(a),X=px+d*lerp(92,36,s),Y=hy-lerp(8,30,q),n=d*lerp(-1.72,-.35,q);if(k>.08){sweep(b,X,Y,80,17,-1.8,lerp(-1.81,-.35,q),d,P.rust,k*(1-S((a-.06)/.12)),1,91);const x=X+sin(n)*76,y=Y-cos(n)*76;shape(f,x,y,[-12,-1,12,92],n,(u,v)=>{const A=abs(u);if(v<0)return 0;if(v<66){const w=min(6.2,v*.5)-(noise(v*9+40,u>0?20:90)>.68?2.4:0);if(v<9&&u*d>v*.5-1)return 0;return A>w?0:A<.8?P.iron[1]:noise(u*8+30,v*5+60)>.66?P.rust[3]:P.iron[u<0?5:3]}if(v<71)return A<11-(v-66)?P.aur[u<0?4:2]:0;return v<89&&A<2.3?P.rust[floor(v/2.6)%2?2:4]:0},P.rust[0],k);for(let i=0;i<4;i++)tube(b,u=>[X+d*(4+u*(18+i*4)),Y+6+u*(10+i*5)+sin(u*7+t*16+i)*3],u=>2.4*(1-u*.7),i%2?P.zhu:P.yu,k)}
 if(a<0&&s>.1)for(let i=0;i<5;i++){const x=px+d*(30+i*13),h=a+.2-(4-i)*.03;if(h>0&&h<.14)lick(f,x,hy+7,17*(1-h/.14),4,d*.7,t+i,P.sun,1)}
 if(a>=0){hit(b,f,px,hy-52,a,P.iron,42,5201,18);lens(f,px-d*8,hy-60,58,4.5,P.iron,a,.18,-d*1.05);const r=seeded(5202);for(let i=0;i<9;i++){const m=r()*TAU,v=50+r()*80;shape(f,px+cos(m)*v*a*1.2,hy-60+sin(m)*v*a+120*a*a,[-2,-7,2,7],m+a*9,(u,w)=>abs(u)<1.5&&abs(w)<6?(i%2?P.zhu:P.rust)[w<0?4:3]:0,0,1-S((a-.2)/.15))}}
});
// 仙劍：雲紋玉刃，紅纓隨柄飄動
const jian=(g,b,x,y,L,an,k,p,t,tas,W=7.4)=>{const C=cos(an),N=sin(an),ex=x-N*(L+24),ey=y+C*(L+24);if(tas)for(let i=0;i<4;i++)tube(b,u=>[ex-N*u*8+sin(u*5+t*15+i)*3+(i-1.5)*u*4,ey+C*u*8+u*20],u=>2.7*(1-u*.5),P.zhu,k);shape(g,x,y,[-14,-1,14,L+27],an,(u,v)=>{const A=abs(u);if(v<0)return 0;if(v<L){const w=min(W,v*.44);if(A>w)return 0;if(A<1)return p[2];if(W>6&&v>16&&hypot(A-3,mod(v,17)-8)<1.7)return p[2];return A>w-1.6?p[6]:p[u<0?5:4]}const z=v-L;if(z<6)return A<13-abs(z-2.5)*2?P.aur[u<-2?6:u<4?4:3]:0;if(z<20)return A<2.6?(floor(z/2.6)%2?P.yu[2]:P.yu[1]):0;return hypot(u,z-22.5)<4?P.aur[u<0?6:4]:0},p[0],k)};
court('runaway-sword',(b,f,{a,t,px,hy,d})=>{ // 飛劍亂迴：紅纓飛劍急轉兩圈，逆折而下刺中目標
 const q=clamp((a+.25)/.25),k=vis(a),C=u=>u<.78?(e=>[px+d*(76-e*70)+cos(e*TAU*1.6+.4)*d*34*(1-e*.3),hy-92+sin(e*TAU*1.6+.4)*30])(u/.78):(e=>{const s=[px+d*6+cos(TAU*1.6+.4)*d*23.8,hy-92+sin(TAU*1.6+.4)*30];return [lerp(s[0],px-d*4,e*e),lerp(s[1]-sin(e*PI)*34,hy-46,e*e)]})((u-.78)/.22),u=q**1.1,[x,y]=C(u),[x0,y0]=C(max(0,u-.03)),bk=S((a-.04)/.15);if(k>.08){ribbon(b,b,e=>{const c=C(max(0,u-.62)+e*min(u,.62));return [c[0],c[1],false]},0,1,13,tint(P.yu,k),90);ribbon(b,f,e=>{const c=C(max(0,u-.4)+e*min(u,.4));return [c[0]+3,c[1]-9,true]},0,1,4,tint(P.moon,k),60);const m=a<0?aim(x-x0,y-y0):aim(C(1)[0]-C(.97)[0],C(1)[1]-C(.97)[1]);jian(f,b,x-sin(m)*bk*22,y+cos(m)*bk*22,54,m,k,P.yu,t,1)}
 if(a>=0){hit(b,f,px,hy-50,a,P.yu,44,5211,18);lens(f,px,hy-46,62,5,P.yu,a,.18,PI/2-d*.2)}
});
court('jade-puppet',(b,f,{a,t,px,hy,d})=>{ // 玉階連震：三級青玉石階由遠而近逐級拱起，把目標頂震起來
 const k=S((a+.25)/.03)*(1-S((a-.18)/.13));if(k>.08)for(const [i,at,x,H,g] of [[0,-.25,82,22,f],[1,-.15,48,38,f],[2,-.05,12,58,b]]){const h=a-at,q=out(h/.09)*(1+.12*sin(clamp(h/.2)*PI*2)*(1-clamp(h/.2)));if(h<=0)continue;const X=px+d*x,hh=H*q;shape(g,X,hy+9,[-25,-hh-14,25,2],0,(u,v)=>{const top=-hh,o=10;if(v>0)return 0;const e=abs(u)/22+abs(v-top+1)/o;if(v<top+o&&e<1)return e>.84?P.aur[5]:P.yu[u<0?6:5];if(abs(u)>22||v<top+(1-abs(u)/22)*o-1)return 0;const z=v-top-(1-abs(u)/22)*o;if(z<3)return P.aur[u<0?5:3];if(abs(z-9)<1||abs(z-26)<1)return P.yu[1];return noise(u*5+i*30+60,v*4+90)>.68?P.yu[u<0?5:3]:P.yu[u<0?4:2]},P.yu[0],k);if(h<.2)wave(b,X,hy+7,36,P.yu,h,.2,.28)}
 if(a>=0){hit(b,f,px,hy-34,a,P.yu,46,5221);wave(b,px,hy+7,78,P.yu,a,.34,.28);for(let i=0;i<7;i++){const s=(i-3)/3;shard(i%2?f:b,px+s*40,hy+8,(30-abs(s)*12)*(1-S((a-.12)/.18)*.6),6,s*.5,tint(P.yu,1-S((a-.16)/.15)),out(a/.1),i,P.yu[0])}}
});
court('heaven-patrol',(b,f,{a,t,px,hy,d})=>{ // 巡卒架盾：長方雲盾斜架，盾角向前猛頂
 const q=S((a+.18)/.18)**1.6,k=vis(a),X=px+d*(lerp(88,34,q)+24*S((a-.04)/.15)),Y=hy-lerp(38,50,q),n=-d*lerp(.1,.72,q);if(k>.08){for(let i=0;i<4;i++)ribbon(b,b,u=>[X+d*(76-u*54),Y-26+i*17,true],0,1,i%2?8:4,tint(i%2?P.yu:P.gold,k),24);shape(f,X,Y,[-24,-45,24,45],n,(u,v)=>{const A=abs(u),V=abs(v),z=max(A-22,V-42,(A+V)-58);if(z>0)return 0;if(z>-4.4)return hypot(A-16,V-36)<2?P.moon[6]:P.aur[u+v*.4<-9?6:u+v*.4<9?4:3];if(z>-5.6)return P.yu[0];for(const y of [-15,16]){const V2=v-y,X2=y<0?u:-u;if(V2<7&&(hypot(X2+2,V2+3)<8.5||hypot(X2-8,V2-2)<6||hypot(X2+10,V2-2)<5.5)){const e=hypot(X2+2,V2+2),A2=atan2(V2+2,X2+2);return e<7&&abs(e-3-(A2+PI)/TAU*3.4)<.7?P.yu[3]:P.cream[V2<-3?6:5]}}return P.yu[u<-7?3:u<8?2:1]},P.rust[0],k)}
 if(a>=0){hit(b,f,px,hy-56,a,P.gold,46,5231,18);const g=out(a/.17),z=1-S((a-.13)/.16);for(const s of [-1,1])curl(f,px-d*(20+22*g),hy-56+s*28*g,.6*g,-d,P.yu,z);wave(b,px,hy+5,58,P.gold,a,.3,.28)}
});
court('treasure-fragment',(b,f,{a,t,px,hy})=>{ // 靈寶迴璧：玉璧碎片逆旋歸位，璧孔透出一道玉光
 const q=S((a+.24)/.2),k=vis(a),br=S((a-.05)/.2),Y=hy-52,R=46;if(k>.08){halo(b,px,Y,62,P.yu,k*q);for(let i=0;i<6;i++){const m=i/6*TAU+(1-q)*-2.6+br*.35,o=(1-q)*(30+i%3*14)+br*14,cx=px+cos(m)*o,cy=Y+sin(m)*o*.86;shape(b,cx,cy,[-R-1,-R-1,R+1,R+1],0,(u,v)=>{const e=hypot(u,v),A=mod(atan2(v,u)-m+PI,TAU)-PI;if(e>R-(noise(A*20+i*40+90,50)-.5)*3||e<R*.42||abs(A)>TAU/12-.03+(noise(e*5+i*30,70)-.5)*.1)return 0;if(e>R-4||e<R*.42+3.4)return P.aur[u+v<0?5:3];const z=noise(A*18+i*50+70,e*2+20);return abs(sin(e*.5+A*6))<.16?P.yu[2]:P.yu[z>.6?5:u+v<-6?5:u+v<22?4:3]},P.yu[0],k)}
  const g=S((a+.08)/.08)*(1-S((a-.1)/.14));if(g>.05){ball(b,px,Y,17*g,P.yu,k);for(let i=0;i<8;i++)shard(i%2?f:b,px+cos(i*TAU/8)*20,Y+sin(i*TAU/8)*18,(i%2?22:34)*g,4.6,i*TAU/8+PI/2,tint(P.yu,k),1,i,P.yu[1])}}
 if(a>=0){hit(b,f,px,Y,a,P.yu,48,5241,16);motes(f,5242,12,px,hy-46,40,34,a,.4,P.moon,26)}
});
court('cloud-sword-attendant',(b,f,{a,t,px,hy,d})=>{ // 雲闕劍花：劍尖繞出三朵雲頭劍花，再從花心點刺
 const q=S((a+.09)/.09)**1.3,k=vis(a),w=clamp((a+.25)/.17),n=w*TAU*1.15,X=a<-.09?px+d*(34+cos(n)*20):px+d*(lerp(34+cos(TAU*1.15)*20,-8,q)+20*S((a-.04)/.15)),Y=a<-.09?hy-56-sin(n)*20:lerp(hy-56-sin(TAU*1.15)*20,hy-56,q);if(k>.08){for(const [i,x,y,s] of [[0,20,-84,.95],[1,48,-58,.85],[2,20,-30,.95]]){const g=out((w-i*.28)/.3);if(g>.1)curl(i===1?b:f,px+d*x,hy+y,s*g,i%2?d:-d,P.air,k*(1-S((a-.05)/.14)),1.5)}ribbon(b,f,u=>{const m=lerp(max(0,n-3.6),n,u);return [px+d*(34+cos(m)*20),hy-56-sin(m)*20,true]},0,1,5,tint(P.yu,k*(1-q)),50);jian(f,b,X,Y,72,-d*(PI/2+(a<-.09?sin(n)*.3:0)),k,P.iron,t,0,4.4)}
 if(a>=0){hit(b,f,px,hy-56,a,P.air,42,5251,16);lens(f,px-d*16,hy-56,66,4.5,P.iron,a,.18,0);const g=out(a/.16),z=1-S((a-.12)/.16);for(let i=0;i<5;i++){const m=i/5*TAU-PI/2;curl(b,px+cos(m)*32*g,hy-56+sin(m)*30*g,.5*g,cos(m)>0?1:-1,P.air,z)}}
});
court('law-guard',(b,f,{a,t,px,hy,d})=>{ // 法環鎮落：杖首法環懸在頭頂，三道金律環依次套落
 const k=vis(a,.17),Y=hy-122,g=out((a+.25)/.1);if(k>.08){halo(b,px,Y,36,P.gold,k);shape(f,px,Y,[-26,-26,26,30],0,(u,v)=>{u/=g+.01;v/=g+.01;const e=hypot(u,v),m=mod(atan2(v,u)/TAU*8,1);if(e<7)return P.yu[hypot(u+2,v+2)<2.6?6:u+v<0?5:3];if(e<9.4)return P.aur[u+v<0?6:3];if(e>16&&e<21)return P.aur[u+v<-9?6:u+v<9?5:3];if(e>=21&&e<25&&abs(m-.5)<.17)return P.aur[4];if(e<16&&abs(m-.5)*e<1.3)return P.aur[3];return v>20&&v<29&&abs(u)<3?P.rust[3]:0},P.aur[0],k);for(const s of [-1,1])tube(f,u=>[px+s*(20+sin(u*3+t*9)*2),Y+10+u*26],u=>2.8*(1-u*.4),P.cream,k);
  for(let i=0;i<3;i++){const h=a+.2-i*.1,q=S(h/.1)**1.6;if(h<=0)continue;const y=lerp(Y+12,hy-14-i*27,q),R=lerp(16,38-i*2,q),z=k*(1-S((a-.1)/.14));for(const [G,s] of [[b,-1],[f,1]])shape(G,px,y,[-R-2,-R*.34-6,R+2,R*.34+8],0,(u,v)=>{if(s>0?v<0:v>=0)return 0;const e=hypot(u/R,v/(R*.32)),e2=hypot(u/R,(v-5)/(R*.32)),m=mod(atan2(v*3,u)/TAU*18+t*2,1);if(s>0){if(e>=.9&&e2<=1||e<=1&&e>.86)return m<.24?P.aur[1]:P.aur[u<-R*.4?6:u<R*.4?5:4]}else if(e>.84&&e<=1)return P.aur[3];return 0},P.aur[0],z);if(q>.98&&h<.2)wave(b,px,hy+5,60,P.gold,h-.1,.24,.28)}}
 if(a>=0)hit(b,f,px,hy-50,a,P.gold,44,5261,16)
});
court('relic-attendant',(b,f,{a,t,px,hy,d})=>{ // 遺盤流光：金盤玉盞升起一縷玉煙，凝成流光彈出
 const k=vis(a),X=px+d*78,Y=hy-42,q=clamp((a+.11)/.11)**1.4,g=S((a+.25)/.14);if(k>.08){shape(f,X,Y,[-30,-20,30,14],0,(u,v)=>{if(v<0&&v>-14){const w=v<-10?9:9-(v+10)*.36;if(abs(u)<w)return v<-11?P.aur[5]:abs(v+6)<1?P.yu[2]:P.yu[u<-3?6:u<3?5:3];if(hypot(u-9.5,(v+7)*.9)<4&&hypot(u-9.5,(v+7)*.9)>2)return P.yu[4]}const e=hypot(u/28,(v-1)/6.5);if(e<1&&v<5)return e>.82?P.aur[u<0?6:4]:P.aur[v<1?3:2];return v>=3&&v<11&&abs(u)<22-(v-3)*1.9?P.aur[u<-6?5:u<8?3:2]:0},P.aur[0],k);tube(b,u=>[X+sin(u*7-t*12)*(4+u*9)-d*u*14,Y-14-u*46*g],u=>max(.8,(2+5*u)*(1-S((a+.08)/.14)*.7)),P.yu,k*.95);curl(b,X-d*18,Y-64*g,.6*g,-d,P.yu,k*(1-q));
  const x=lerp(X-d*14,px+d*2,q),y=lerp(Y-62,hy-56,q)-sin(q*PI)*12;if(a<.02&&g>.4){if(q>0)for(let i=0;i<3;i++)ribbon(b,b,u=>[lerp(X-d*14,x,u),lerp(Y-62,y,u)-sin(u*q*PI)*12+(i-1)*8*(1-u),true],0,1,i===1?11:5,i===1?P.yu:P.moon,36);halo(b,x,y,30,P.yu,1);ball(f,x,y,8.5*g+1,P.yu);star(f,x,y,15*g,P.moon,2)}}
 if(a>=0){hit(b,f,px,hy-56,a,P.yu,46,5271,18);const e=out(a/.18),z=1-S((a-.13)/.17);for(let i=0;i<3;i++){const m=i/3*TAU+.5;curl(f,px+cos(m)*34*e,hy-52+sin(m)*28*e,.55*e,cos(m)>0?1:-1,P.yu,z)}}
});
court('sky-general',(b,f,{a,t,px,hy,d})=>{ // 玄穹劈嶽：雙手巨劍由高處直劈，落地震出左右兩翼金芒
 const q=S((a+.16)/.16)**2.2,k=vis(a,.17),X=px+d*58,Y=hy-20,n=lerp(.42,-1.36,q),m=d*n;if(k>.08){sweep(b,X,Y,106,40,.42,n,d,P.gold,k*(1-S((a-.05)/.12)),1,101);shape(f,X+sin(m)*104,Y-cos(m)*104,[-21,-1,21,128],m,(u,v)=>{const A=abs(u);if(v<0)return 0;if(v<92){const w=v<15?3+v*.62:12.4;if(A>w)return 0;if(A<2.6)return P.aur[v%19<2?6:u<0?5:3];if(A<3.8)return P.teal[0];return A>w-2?P.iron[u<0?6:5]:v>54&&A<8.5&&mod(v,12)<2.2?P.aur[4]:P.teal[u<0?3:2]}if(v<101)return A<20-abs(v-96)*1.6?P.aur[u<-5?6:u<8?4:3]:0;return v<125&&A<3?P.rust[floor(v/3)%2?2:4]:hypot(u,v-124)<4.4?P.aur[4]:0},P.teal[0],k)}
 if(a>=0){const z=1-S((a-.16)/.16);hit(b,f,px,hy-42,a,P.gold,50,5281,20);cracks(b,px,hy+7,78,out(a/.09),z,5282,P.rust);for(const s of [-1,1])for(let i=0;i<5;i++){const g=out((a-i*.012)/.1);shard(i%2?f:b,px+s*(18+i*13),hy+8,(62-i*9)*g*(1-S((a-.12)/.2)*.5),8,s*(.32+i*.17),tint(P.gold,z),1,i,P.aur[1])}wave(b,px,hy+5,92,P.gold,a,.34,.28);chips(f,px,hy-6,a,10,5283,P.rust,P.rust[0],1)}
});
court('chaotic-furnace',(b,f,{a,t,px,hy,d})=>{ // 丹爐逆火：爐蓋被火氣震開，三粒火丹沿不同弧線飛出
 const k=vis(a),X=px+d*84,Y=hy+4,j=S((a+.24)/.07)*(1-S((a-.06)/.12)),sh=sin(t*70)*1.4*(1-S(a/.1));if(k>.08){for(let i=0;i<5;i++)lick(b,X+(i-2)*8,Y-44,(34+i%2*12)*j+6,8,(i-2)*.16,t+i,P.magma,k);shape(f,X+sh,Y,[-34,-50,34,2],0,(u,v)=>{const A=abs(u);if(v>-13){const c=17+(-v)*-.12;return abs(A-c)<4.4-(v+13)*.08&&v<1?P.yu[u%17<0?4:2]:0}if(A>25&&A<33&&v<-27&&v>-46&&!(A<29.5&&v>-42))return P.aur[u<0?5:3];const e=(v+28)/17,w=27*sqrt(max(0,1-e*e*.72));if(v<-45||A>w)return 0;if(v<-40)return P.aur[u<-8?6:u<8?4:3];if(hypot(u/13,(v+27)/5.5)<1)return hypot(u/13,(v+27)/5.5)>.76?P.aur[4]:P.magma[noise(u*6+t*70,v*7)>.5?5:4];return abs(v+17)<1.2||abs(v+36)<1?P.aur[u<0?5:3]:P.yu[u<-11?4:u<7?3:2]},P.yu[0],k);shape(f,X+sh+d*j*9,Y-46-j*24,[-26,-18,26,3],d*j*.42,(u,v)=>{const w=24*sqrt(max(0,1-(v/13)**2));if(v>1||v<-17)return 0;if(v<-11)return hypot(u,v+13)<4.4?P.aur[u<0?6:4]:0;return abs(u)>w?0:v>-2.6?P.aur[u<-6?6:4]:P.yu[u<-9?5:u<7?3:2]},P.yu[0],k)}
 for(const [i,at,H,o] of [[0,-.07,96,-16],[1,-.03,58,8],[2,0,128,-2]]){const h=a-at,q=clamp((h+.17)/.17);if(h>-.17&&h<0){const C=e=>[lerp(X,px+o*.6,e),lerp(Y-52,hy-54+o,e)-sin(e*PI)*H*.62],[x,y]=C(q),[x0,y0]=C(max(0,q-.08)),m=aim(x0-x,y0-y);lick(b,x,y,32,8,m,t+i,P.magma,1);lick(b,x,y,20,5,m,t*1.4+i,P.blaze,1);ball(f,x,y,6.8,P.magma)}if(h>=0&&h<.3)hit(b,f,px+o*.6,hy-54+o,h,P.magma,i===2?46:26,5291+i,i===2?16:7)}
 if(a>=0)motes(f,5294,16,px,hy-48,42,32,a,.42,P.magma,30);
 if(a>=0)for(let i=0;i<6;i++){const m=i/6*TAU+.4,e=out(a/.18);lick(sin(m)>0?f:b,px+cos(m)*30*e,hy-52+sin(m)*26*e,24*(1-S((a-.08)/.2)),7,m+PI/2,t+i,P.magma,1-S((a-.14)/.15))}
});
court('law-enforcer',(b,f,{a,t,px,hy,d})=>{ // 執法朱令：劍鋒平劃一道朱線，金邊令牌翻落壓在線上
 const l=S((a+.22)/.14),q=S((a+.13)/.13)**1.8,k=vis(a),x=lerp(px+d*84,px-d*50,l);if(k>.08){ribbon(b,f,u=>[lerp(px+d*88,x,u),hy-38+sin(u*l*7)*1.6,true],0,1,11,tint(P.zhu,k),60);if(l<1)jian(f,b,x-d*4,hy-38,62,-d*(PI/2-.1),k*(1-S((a+.09)/.05)),P.iron,t,0,4.8);const n=(1-q)*PI*2.5,sq=max(.16,abs(cos(n))),bk=S((a-.03)/.05)*(1-S((a-.08)/.08));if(a>-.2)token(f,px+d*(1-q)*26,lerp(hy-138,hy-38,q)-bk*7,.98,d*(1-q)*.4,q>.97?1:sq,k)}
 if(a>=0){hit(b,f,px,hy-46,a,P.zhu,46,5301,16);const g=out(a/.14),z=1-S((a-.14)/.16);for(const s of [-1,1])for(let i=0;i<3;i++)shard(f,px+s*(20+i*13*g),hy-38+(i-1)*7,20*g,4,s*PI/2+(i-1)*.25,tint(P.zhu,z),1,i,P.zhu[0]);wave(b,px,hy+5,60,P.gold,a,.3,.28)}
});
court('boundary-general',(b,f,{a,t,px,hy,d})=>{ // 鎮界金柵：巨盾頓地，金色界樁從兩側升起往中間收攏
 const s0=S((a+.25)/.08)**2,q=S((a+.13)/.13)**1.5,k=vis(a,.17),X=px+d*84;if(k>.08){const y=hy+8-(1-s0)*34;shape(b,X,y,[-29,-86,29,2],0,(u,v)=>{const A=abs(u),V=-v,w=V>66?26-(V-66)*.75:V<12?17+V*.75:26;if(v>0||V>83||A>w)return 0;if(A>w-3.6||V>78||V<4)return P.aur[u<-6?6:u<8?4:3];if(A>w-5)return P.yu[0];const e=hypot(u,(v+46)*.8);if(e<7)return P.moon[e<3?6:4];if(e<9.6)return P.aur[4];if(A<1.4||abs(v+46)<1.4)return P.aur[3];return P.yu[u<-8?4:u<8?3:2]},P.yu[0],k);
  for(const s of [-1,1])for(let i=0;i<4;i++){const up=out((a+.17-i*.02)/.09);if(up<.04)continue;const x=px+s*lerp(66+i*9,14+i*11,q),z=i<2?-7+i*4:6+i*2,G=i<2?b:f,H=(i<2?92:46-(i-2)*7)*up;shape(G,x,hy+z,[-7,-H-10,7,2],0,(u,v)=>{const A=abs(u),V=v+H;if(v>0)return 0;if(V<0)return A<(V+10)*.52?P.aur[u<0?6:4]:0;if(V<4||v>-4||abs(V-H*.55)<1.8)return A<6?P.aur[u<-1?6:u<2?4:2]:0;return A<4?P.moon[u<-1.4?5:u<1.4?3:2]:0},P.aur[0],k)}
  for(const [G,y] of [[b,-64],[b,-34],[f,-16]])if(q>.2)shape(G,px,hy+y,[-50,-2.4,50,2.4],0,(u,v)=>abs(u)<lerp(80,49,q)&&abs(u)>(1-q)*48&&abs(v)<2?P.aur[v<0?5:3]:0,P.aur[0],k)}
 if(a>-.17&&a<.1)wave(b,X,hy+7,54,P.gold,a+.17,.26,.28);if(a>=0){hit(b,f,px,hy-46,a,P.gold,46,5311,16);wave(b,px,hy+7,72,P.gold,a,.32,.28);chips(f,px,hy-8,a,8,5312,P.aur,P.aur[0],.8)}
});
court('relic-emperor',(b,f,{a,t,px,hy,d})=>{ // 遺皇冕旒：冕冠懸空、玉旒垂落，珠光匯到御劍劍尖刺出
 const k=vis(a,.16),g=out((a+.25)/.1),q=S((a+.09)/.09)**1.4,Y=hy-128+(1-g)*-14,sx=px+d*lerp(64,-6,q),sy=hy-lerp(98,50,q),bk=S((a-.04)/.15),m=aim(-d*70,48);if(k>.08){halo(b,px,Y+6,48,P.moon,k*.8);shape(b,px,Y,[-42,-20,42,16],0,(u,v)=>{const A=abs(u);if(v>-6&&v<1&&A<38+v*.4)return v<-4||v>-1.4?P.aur[u<-9?6:u<12?5:3]:P.astral[2];if(v>=1&&v<14&&A<19+v*.16)return abs(v-7.5)<1.2||v<2.6?P.aur[u<0?5:3]:hypot(u,v-7.5)<4.4?P.zhu[4]:P.astral[u<-6?3:2];return v<=-6&&v>-18&&A<6*(1+v/18)+1.6?P.aur[u<0?6:4]:0},P.aur[0],k);
  for(let i=0;i<8;i++){const x=(i-3.5)*10,L=clamp((a+.22-abs(i-3.5)*.008)/.1);for(let j=0;j<5;j++){const e=L*5-j;if(e<=0)continue;const y=Y+7+j*7.5*min(1,e+.3),w=sin(t*11+i*.7+j*.3)*j*.5;shape(b,px+x+w,y,[-3.4,-4,3.4,4],0,(u,v)=>abs(u)/3.2+abs(v)/3.8<1?(j===4?P.zhu:j%2?P.moon:P.yu)[u+v<0?6:4]:abs(u)<.6&&v<0?P.aur[4]:0,P.rust[0],k)}}
  if(a<0&&a>-.13)for(let i=0;i<6;i++){const e=clamp((a+.13-i*.008)/.08);if(e<1)star(f,lerp(px+(i-2.5)*12,sx,e),lerp(Y+40,sy,e),8,P.moon,2)}jian(f,b,sx-sin(m)*bk*22,sy+cos(m)*bk*22,66,m,k,P.moon,t,1);halo(b,sx,sy,26*(1-bk),P.moon,k)}
 if(a>=0){hit(b,f,px,hy-50,a,P.moon,48,5321,20);lens(f,px-d*10,hy-44,72,5.5,P.moon,a,.18,-d*.6);motes(f,5322,14,px,hy-46,42,36,a,.4,P.yu,20)}
});

for(const id in ART){const route=root.PixelNormalArt?.route(id),art=ART[id];if(!route)continue;F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
F.monsters.push(...Object.keys(ART));
Object.assign(F.kit,{river,rift,pike,token,whale,paw,jian,spot});
})(window);
