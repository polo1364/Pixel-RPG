// 像素版特效 P11：蒼穹天域 13 種與萬劫仙墟 13 種敵人的普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.skull)return;
const {tint,P,S,clamp,hex,seeded,noise,halo,shard,bolt,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,cloud,drop,blade}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,exp,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.cel=pal('10204c 1c4088 2c6cc4 5ca4ec a4d4f8 e0f4ff ffffff');
P.cream=pal('3a2c28 78604c b49c7c dcc8a0 f0e4c4 fcf6e0 ffffff');
P.mist=pal('24406c 3c6498 6c98c8 a0c8e8 cce8f8 f0fcff ffffff');
P.storm=pal('141830 242c54 384680 5468a8 8098cc b8ccec f0f8ff');
P.sand=pal('2a1810 54341c 8a5c30 b88848 dcb470 f4dca0 fff6d4');
P.magma=pal('240c0c 541410 a02810 e0580c fc9420 ffd45c fff8c8');
P.bronze=pal('1a100c 3a2418 644028 94683c c49858 e8c888 fff0c8');
P.vio=pal('1c0c34 3c1c70 6c38b0 9c68e0 c8a0fc e8d4ff ffffff');
P.shroud=pal('1c1828 3c3450 6c6484 9c94ac c4bccc e4e0e8 ffffff');
P.stele=pal('1c1418 40302c 6c5448 98806c c0a88c e0d0b0 f8f0d8');
P.jadef=pal('04241c 0c4c38 148058 38bc80 80e8ac c4fcd4 f8fff4');
P.squall=pal('0c1024 182040 283460 3c4c80 5468a0 7890c4 a8bce0');
P.basalt=pal('1c1418 2c2028 4c3c3c 745c50 9c8068 c4a888 e4d0b0');
P.fallen=pal('10060c 2c0a14 5c101c a4201c e8582c ffb050 fff0b0');
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1});return art};
const ART={},sky=(id,paint)=>ART['normal/monster/celestial-'+id]=wrap({nodim:true,paint}),ruin=(id,paint)=>ART['normal/monster/tribulation-'+id]=wrap({nodim:true,paint});

// ======== 這一批的共用圖形（d＝施術者在哪一側，角度 0 朝上、正值偏向施術者）========
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14));
const hit=(b,f,x,y,h,p,r,seed,n=14)=>slam(b,f,x,y,h,p,r,seed,n);
const zap=(g,pts,seed,k,w=2)=>{if(k>.35)bolt(g,pts,seed,w)};
// 掃過的刀光：由 A0 掃到 A1，尾端漸細並帶碎口
const sweep=(g,x,y,R,w,A0,A1,d,p,k,sq=1,seed=1)=>{if(abs(A1-A0)<.05||k<.08)return;const M=(A0+A1)/2;shape(g,x,y,[-R-2,-R*sq-2,R+2,R*sq+2],0,(u,v)=>{v/=sq;const e=hypot(u,v),A=mod(atan2(u*d,-v)-M+PI,TAU)-PI+M,T=(A-A0)/(A1-A0);if(T<0||T>1)return 0;const i=(R-e)/(w*T**.75*(1-max(0,T-.93)*5)+.4);if(i<0||i>1||i>.25&&noise(A*50+seed*31+300,e*3)<(1-T)*.5+i*.32)return 0;return p[i<.15?6:i<.4?5:i<.7?4:2]},p[0],k)};
// 如意雲頭：往內捲的渦紋帶一條尾巴
const curl=(g,x,y,s,m,p,k=1,turn=1.35)=>{if(s<.15||k<.08)return;tube(g,u=>{if(u<.3){const e=u/.3;return [x+m*s*(-30+30*e),y+s*(15-4*(1-e)**2*3)]}const e=(u-.3)/.7,n=PI/2-e*TAU*turn,r=s*lerp(15,3.2,e);return [x+m*cos(n)*r,y+sin(n)*r]},u=>s*(u<.3?1.2+u*12:4.8-(u-.3)*3),p,k)};
// 長翎：羽尖朝 an，(x,y) 為羽幹中央
const plume=(g,x,y,s,an,k,p,tip)=>{if(s<.12||k<.08)return;shape(g,x,y,[-9*s,-28*s,9*s,21*s],an,(u,v)=>{u/=s;v/=s;const e=(v+27)/38;u-=2.6*sin(PI*clamp(e))-1.2;if(e<0)return 0;if(e>1)return v<20&&abs(u)<.95?p[4]:0;const w=7*e**.62*(1-e)**.3,c=tip&&e<.3?tip:p;if(abs(u)>w)return 0;if(abs(u)<.75)return c[6];const n=(v+abs(u)*1.5+60)%8;return n<1&&abs(u)>w*.35?c[1]:c[u<0?(abs(u)>w*.7?5:4):abs(u)>w*.6?2:3]},p[0],k)};
// 灰燼／砂石煙塵
const puff=(g,x,y,rx,t,seed,life,p)=>{if(t<0||t>life)return;const q=seeded(seed),e=t/life,k=1-S((e-.4)/.6);for(let n=0;n<7;n++){const m=n/3-1,X=x+m*rx*(.5+.6*S(e*1.5)),Y=y-(1-m*m)*9*S(e)-q()*4,R=(5+q()*5)*(1+.5*e),z=q()*99;shape(g,X,Y,[-R-2,-R-2,R+2,R+2],0,(u,v)=>{const w=hypot(u,v*1.15)/(R*(.72+.5*noise(atan2(v,u)*22+140,z)));return w>1?0:p[u+v*1.4<-R*.45?4:v>R*.25?2:3]},0,k*.85)}};
// 雙頭晶柱
const xtal=(g,x,y,L,w,an,p,k=1)=>shape(g,x,y,[-w-1,-L-1,w+1,L+1],an,(u,v)=>{const V=abs(v)/L,H=w*(V<.45?.8+V*.45:(1-V)/.55);if(abs(u)>H||V>1)return 0;const e=u/H;return abs(e+.2)<.13?p[6]:p[e<-.2?(v<0?5:4):e<.45?(v<-L*.45?4:3):2]},p[0],k);
// 岩塊：不規則多邊形，三面受光
const rock=(g,x,y,r,an,seed,p,k=1,glow)=>shape(g,x,y,[-r*1.15,-r*1.1,r*1.15,r*1.1],an,(u,v)=>{const m=floor((atan2(v,u)+PI)/TAU*8),R=r*(.84+.2*noise(m*37+seed*11,seed*7)),n=(atan2(v,u)+PI)/TAU*8-m;if(hypot(u,v)*cos((n-.5)*TAU/8)>R*.96)return 0;if(glow&&abs(noise(u*2+seed*40+90,v*2+50)-.5)<.06)return glow[abs(noise(u*2+seed*40+90,v*2+50)-.5)<.03?5:3];const c=u*.6+v+(noise(u*5+seed*9+99,v*5+60)-.5)*r*.7;return p[c<-r*.55?6:c<-r*.1?5:c<r*.4?4:c<r*.75?3:2]},p[0],k);

// ======== 蒼穹天域 ========
sky('cloud-wind-spirit',(b,f,{a,t,px,hy})=>{ // 流雲捲風：三層風旋由下往上捲起，邊緣掛著如意雲頭
 const k=vis(a),g=out((a+.25)/.2);if(k>.08){halo(b,px,hy-46,58,P.wind,k*.6);for(let i=0;i<3;i++){const q=clamp(g*1.5-i*.25),y=hy-8-i*34*g,R=24+i*13,s=t*15+i*2;if(q>.05){ribbon(b,f,u=>{const n=s+u*TAU*.9;return [px+cos(n)*R*(1+u*.12),y+sin(n)*R*.3-u*13,sin(n)>0]},0,q,9,tint(i===1?P.air:P.wind,k),70);const n=s+TAU*.9*q,X=px+cos(n)*R*1.1,Y=y+sin(n)*R*.3-13*q;curl(sin(n)>0?f:b,X,Y,.62+i*.14,cos(n)>0?1:-1,P.mist,k)}}}
 if(a>=0){hit(b,f,px,hy-46,a,P.wind,44,4001);wave(b,px,hy+5,64,P.air,a,.34,.28);motes(f,4002,12,px,hy-40,40,34,a,.4,P.air,34)}
});
// 隼首：喙尖在原點，頭朝 +u（再乘 d）
const falcon=(g,x,y,s,d,an,k)=>shape(g,x,y,[-4*s-(d<0?74*s:0),-40*s,(d>0?74*s:0)+4*s,26*s],an,(u,v)=>{u*=d/s;v/=s;const z=(u*.9-v*.35+300)%9,e=hypot((u-37)/26,(v+9)/(19+z*.35));
 if(u<18&&u>-2){const c=-13+(18-u)**2*.045,q=u<5?7+u*1.6:14;if(v>c&&v<c+q)return abs(v-c-q*.62)<.9&&u>4?P.bronze[1]:P.aur[v<c+q*.3?6:v<c+q*.6?5:3]}
 if(e>1||u<13)return 0;if(hypot(u-27,v+13)<4.4)return hypot(u-26,v+13.6)<2?P.char[0]:P.aur[5];if(v+13<-3-(u-27)*.35&&v+13>-7.5-(u-27)*.35&&u<38&&u>17)return P.cel[1];
 if(u>40&&z<1.6)return P.cel[1];return u>42?P.cel[v<-18?5:v<-4?4:2]:P.cream[v<-14?6:v<-2?5:v<4?4:3]},P.cel[0],k);
sky('thunder-falcon',(b,f,{a,t,px,hy,d})=>{ // 雷隼閃喙：隼首斜衝而下，喙尖拖著折線電芒
 const q=S((a+.21)/.21)**1.4,k=vis(a),X=px+d*lerp(84,2,q)+d*22*S((a-.03)/.16),Y=hy-lerp(122,52,q);if(k>.08){for(let i=4;i>=0;i--)plume(b,X+d*(52+i*8),Y-40-i*9,1.15-i*.08,d*(1.05+i*.16),k,P.cel,P.aur);falcon(f,X,Y,.95,d,-d*.42,k)}
 if(q>.1&&a<.12){const z=X+d*30,w=Y-46;zap(b,[[px+d*112,hy-150],[z+d*26,w-14],[z+d*2,w+2],[X,Y]],4011+floor(t*24),1,2);if(a>-.05)zap(f,[[X,Y],[px-d*18,hy-30],[px-d*8,hy-18],[px-d*34,hy+4]],4014+floor(t*24),1,2)}
 if(a>=0){hit(b,f,px,hy-50,a,P.gold,46,4012,18);lens(f,px-d*6,hy-46,58,5,P.gold,a,.16,d*-.6)}
});
// 鹿蹄：蹄尖在原點，前肢往 an 反向延伸
const hoof=(g,x,y,s,d,k)=>{const K=[x+d*17*s,y-30*s],T=[x+d*46*s,y-50*s];tube(g,u=>[lerp(K[0],T[0],u),lerp(K[1],T[1],u)-sin(u*PI)*3],u=>(4.4+u*3)*s,P.cream,k);for(const u of [.3,.62])shape(g,lerp(K[0],T[0],u),lerp(K[1],T[1],u)-sin(u*PI)*3,[-5*s,-2,5*s,2],d*.9,(q,v)=>abs(v-sin(q*.6))<1?P.teal[3]:0,0,k);cloud(g,T[0]+d*3,T[1]+3,.3*s,k,4024,P.mist);tube(g,u=>[lerp(x+d*3*s,K[0],u),lerp(y-10*s,K[1],u)],u=>(3.9+abs(u-.55)*2.6)*s,P.cream,k);
 for(const [o,q,z] of [[-5,-13,6.4],[6,-14,6.8],[1,-18,6]])ball(g,x+d*(o+4)*s,y+q*s,z*s,P.mist,k);
 shape(g,x,y,[-12*s,-11*s,12*s,4*s],d*.42,(u,v)=>{u/=s;v/=s;const w=9.6+v*.3;if(v>2.5||v<-9||abs(u)>w)return 0;return abs(u+d*2)<.9&&v>-5?P.bronze[0]:P.aur[v<-6.5?6:u*d<-3?5:u*d<4?4:2]},P.bronze[0],k)};
sky('cloud-deer',(b,f,{a,px,hy,d})=>{ // 踏雲雙蹄：雙蹄先後踏落，踩出金色雲紋
 const k=vis(a);if(k>.08)for(const [i,at,x,y] of [[0,-.09,-15,42],[1,.0,13,54]]){const q=S((a-at+.13)/.13)**1.5,bk=S((a-at-.05)/.14);if(a-at<-.14&&i)continue;const X=px+d*(x+lerp(56,0,q)+bk*18),Y=hy-y-lerp(58,0,q)-bk*20;hoof(i?f:b,X,Y,1.05,d,k)}
 for(const [i,at,x] of [[0,-.09,-22],[1,0,20]]){const h=a-at;if(h<0)continue;const g=out(h/.12),z=1-S((h-.18)/.16);for(const m of [-1,1])curl(f,px+d*x+m*13*g,hy+2-3*g,.55*g,m,P.aur,z);cloud(b,px+d*x,hy+5,.42*g+.05,z,4021+i,P.mist)}
 if(a>=0){hit(b,f,px,hy-50,a,P.gold,42,4022);motes(f,4023,10,px,hy-20,40,20,a,.4,P.gold,30)}else if(a>-.09&&a<.05)star(f,px-d*15,hy-42,16*(1-(a+.09)/.09),P.gold,2)
});
// 飛刃：外緣朝 -u 的弧形風刃
const gale=(g,x,y,R,an,w,p,k)=>shape(g,x,y,[-R-2,-R-2,R*.5,R+2],an,(u,v)=>{const n=v/R,e=hypot(u,v);if(abs(n)>.97||u>0&&abs(n)<.8||e>R)return 0;const i=(R-e)/(w*(1-n*n)**.8+.3);if(i>1||i>.45&&noise(v*4+90,u*3+77)<i*.62-.12)return 0;return p[i<.16?6:i<.42?5:i<.7?4:3]},p[0],k);
sky('windblade-eagle',(b,f,{a,px,hy,d})=>{ // 巡鷹風刃：一高一低兩道弧刃先後掠過，翎尖隨風帶出
 for(const [i,at,y0,y1,p] of [[0,-.05,118,70,P.wind],[1,.0,22,30,P.gold]]){const h=a-at,q=clamp((h+.17)/.17)**1.3,k=S((a+.25-i*.02)/.03)*(1-S((h-.11)/.12));if(k<.08)continue;const X=px+d*lerp(86,-12-20*out(h/.2),q),Y=hy-lerp(y0,y1,q),n=atan2((y0-y1),-d*98);gale(f,X,Y,31,d>0?n-PI:n,15,p,k);gale(b,X+d*13,Y-(i?-5:7),25,d>0?n-PI:n,8,P.air,k*.7);for(let j=0;j<3;j++)ribbon(b,b,u=>[X+d*(84-u*66),Y+(j-1)*15-(1-u)*(y0-y1)*.6+sin(u*5+j)*3,true],0,1,j===1?6:3,tint(p,k),30);plume(b,X+d*46,Y-(i?8:16),.62,-d*(PI/2-.3),k,P.cel,P.aur)}
 if(a>=0){hit(b,f,px,hy-50,a,P.wind,44,4031);lens(f,px,hy-58,54,4,P.wind,a+.02,.18,-d*.3);lens(f,px,hy-32,54,4,P.gold,a,.18,d*.14)}
});
sky('thunderhorn-beast',(b,f,{a,t,px,hy,d})=>{ // 霆角引電：一對彎角由下往前頂，角尖之間電弧跳接
 const q=S((a+.2)/.2)**1.4,k=vis(a),X=px+d*(lerp(82,24,q)+20*S((a-.04)/.15)),Y=hy-lerp(20,34,q),T=[];if(k>.08){halo(b,X-d*10,Y-30,48,P.gold,k*.7);for(const s of [-1,1]){const C=u=>[X+d*(30-u*58+sin(u*PI)*16),Y-6+s*(4+sin(u*PI*.78)*31)-u*6];T.push(C(1));tube(s<0?b:f,C,u=>max(.8,9*(1-u)**.8),P.aur,k);for(let i=0;i<3;i++){const u=.2+i*.13,[x,y]=C(u),[x2,y2]=C(u+.02);shape(s<0?b:f,x,y,[-8+i,-1,8-i,1],aim(x2-x,y2-y),(q,v)=>abs(v)<.9?P.bronze[2]:0,0,k)}}
 shape(f,X+d*32,Y-6,[-20,-22,20,22],0,(u,v)=>{u*=d;const e=hypot(u/17,v/19)+(noise(atan2(v,u)*26+140,33)-.5)*.34;if(e>1)return 0;if(hypot(u+5,v)<4.6)return P.soul[hypot(u+6,v+1.4)<1.8?6:4];if(hypot(u+5,v)<6)return P.aur[4];return e>.74?P.cream[v<0?6:4]:P.cel[v<-6?4:v<6?3:2]},P.cel[0],k)}
 if(a>-.18&&a<.2&&k>.4){const m=floor(t*26);zap(f,[T[0],[(T[0][0]+T[1][0])/2-d*7,(T[0][1]+T[1][1])/2],T[1]],4040+m,1,2);if(a>-.04)for(const [i,e] of T.entries())zap(f,[e,[px+d*4,hy-58+i*12],[px-d*(26+i*8),hy-76+i*52]],4050+m+i,1,i?1:2)}
 if(a>=0){hit(b,f,px,hy-52,a,P.gold,48,4041,18);wave(b,px,hy+5,58,P.gold,a,.3,.28)}
});
// 圓盾：正面略側，雲紋由盾心旋出
const shield=(g,x,y,s,sq,d,k,t)=>shape(g,x,y,[-32*s*sq-6,-33*s,32*s*sq+6,33*s],0,(u,v)=>{const U=u/s/sq,V=v/s,e=hypot(U,V),m=atan2(V,U);if(e>31)return u*d>0&&hypot((u-d*4)/s/sq,V)<31?P.bronze[2]:0;if(e>25.5)return mod(m*16/TAU,1)<.28&&abs(e-28.4)<1.7?P.aur[6]:P.aur[U+V<-18?5:U+V<14?4:3];if(e>23.8)return P.bronze[1];if(e<8.4)return P.aur[hypot(U+2.5,V+2.8)<2.8?6:U+V<0?5:3];if(e<10)return P.bronze[1];const n=mod(m*3/TAU+e*.052,1);return n<.34?P.cream[U+V<0?6:4]:n<.4||n>.94?P.teal[1]:P.teal[U+V<-6?4:U+V<12?3:2]},P.bronze[0],k);
sky('cloudstep-guard',(b,f,{a,px,hy,d,t})=>{ // 雲盾推擊：圓盾迎面推出，盾心雲紋隨撞擊震開
 const q=S((a+.2)/.2)**1.5,k=vis(a),X=px+d*(lerp(88,24,q)+26*S((a-.04)/.15)),Y=hy-50;if(k>.08){for(let i=0;i<4;i++)ribbon(b,b,u=>[X+d*(72-u*58),Y-24+i*16+sin(u*4+i)*2,true],0,1,i%2?7:4,tint(i%2?P.wind:P.aur,k),24);shield(f,X,Y,1.05,.8,d,k,t)}
 if(a>=0){hit(b,f,px,Y,a,P.gold,44,4061);const g=out(a/.2),z=1-S((a-.14)/.18);for(let i=0;i<4;i++){const m=[-2.5,-.7,.7,2.5][i];curl(i%2?f:b,px+cos(m)*(24+30*g),Y+sin(m)*(20+22*g),.62*g,cos(m)>0?1:-1,P.mist,z)}wave(b,px,hy+5,64,P.wind,a,.34,.28)}
});
sky('skywhale',(b,f,{a,t,px,hy,d})=>{ // 靈鯨噴潮：水柱成拱，落在目標腳邊再濺起一圈高浪
 const q=out((a+.24)/.24),k=S((a+.25)/.03)*(1-S((a-.13)/.16)),C=u=>[px+d*(88-u*84),hy-28-sin(u*PI*.94+.1)*92+u*u*4];if(k>.08){const n=S((a-.05)/.18),cx=px+d*46,cy=hy-26;shape(b,cx,cy,[-66,-112,66,8],0,(u,v)=>{const m=atan2(-v/92,u*d/46);if(m<-.05||m>3.3)return 0;const T=m/3.2,e=hypot(u/46,v/92);if(T>q||T<n)return 0;const W=(.13+.13*T)*(1+.35*(noise(m*46+t*150,20)-.5)),i=(e-1)/W;if(abs(i)>1)return 0;const z=noise(m*30-t*190+500,i*20+60);return abs(i)>.8?P.water[6]:z>.66?P.water[5]:z>.46?P.water[4]:i>0?P.water[3]:P.water[2]},P.water[0],k);for(let i=0;i<8;i++){const u=(i+.5)/8;if(u<q&&u>n){const m=u*3.2,R=1.24+i%3*.07;drop(f,cx+d*cos(m)*46*R,cy-sin(m)*92*R+5,.5+i%3*.16,P.water,k)}}cloud(b,px+d*88,hy-28,.42,k,4071,P.mist)}
 if(a>-.03){const w=out((a+.03)/.13),z=1-S((a-.16)/.18);for(const m of [-1,1]){curl(b,px+m*30*w,hy-28*w,1.35*w,m,P.water,z);curl(f,px+m*44*w,hy-9*w,.95*w,m,P.styx,z)}for(let i=0;i<9;i++){const m=(i-4)/4;drop(i%2?f:b,px+m*50*w,hy-16-(1-m*m*.6)*74*sin(clamp((a+.03)/.3)*PI),.7+i%3*.2,P.water,z)}cloud(f,px-d*28,hy+8,.34,z*.9,4072,P.air);cloud(f,px+d*28,hy+8,.34,z*.9,4073,P.air)}
 if(a>=0){hit(b,f,px,hy-34,a,P.water,46,4074);const r=seeded(4075);for(let i=0;i<12;i++){const m=r()*TAU,v=60+r()*90;drop(f,px+cos(m)*v*a,hy-24-(90+r()*70)*a+330*a*a,.5+r()*.5,P.water,1-S((a-.22)/.14))}}
});
// 飛梭：梭尖在原點，尾翼在後
const skiff=(g,x,y,s,an,k,t)=>shape(g,x,y,[-17*s,-1,17*s,54*s],an,(u,v)=>{u/=s;v/=s;const A=abs(u);if(v>30&&v<53){const w=4+(v-30)*.62;if(A<w&&A>max(1.5,(v-41)*.9))return A>w-1.6?P.aur[5]:P.cream[u<0?5:3]}const w=9.6*sin(PI*min(1,(v+1)/42))**.75;if(v<0||v>41||A>w)return 0;if(hypot(u,v-17)<4.6)return P.soul[hypot(u+1.4,v-15.6)<1.8?6:4];if(hypot(u,v-17)<6)return P.bronze[1];if(v<8)return P.aur[u<0?6:4];if(abs(v-27)<1||abs(v-32)<1)return P.bronze[2];return v>8&&v<26?P.aur[u<-3?6:u<3?4:3]:P.teal[u<-2?4:3]},P.bronze[0],k);
sky('starwind-skiff',(b,f,{a,t,px,hy,d})=>{ // 星梭穿隙：飛梭繞著星點折轉三次，最後一段從胸前穿過
 const k=vis(a,.17),Q=[[d*92,-96],[d*34,-22],[-d*36,-94],[d*46,-74],[-d*62,-36]],u=(clamp((a+.24)/.24)*.86+clamp(a/.12)*.14)*4,i=min(3,floor(u)),e=u-i,X=px+lerp(Q[i][0],Q[i+1][0],e),Y=hy+lerp(Q[i][1],Q[i+1][1],e);
 if(k>.08){const p=tint(P.gold,k);for(let j=0;j<=i;j++){const E=j<i?1:e;if(E>.02)ribbon(b,j===i&&j>2?f:b,v=>[px+lerp(Q[j][0],Q[j+1][0],v),hy+lerp(Q[j][1],Q[j+1][1],v),true],0,E,j===i?7:5,p,30)}for(let j=1;j<=min(3,i);j++)star(f,px+Q[j][0],hy+Q[j][1],13+3*sin(t*30+j),p,2.4);skiff(f,X,Y,1.02,aim(Q[i+1][0]-Q[i][0],Q[i+1][1]-Q[i][1]),k,t)}
 if(a>=0){hit(b,f,px,hy-56,a,P.gold,44,4081,18);motes(f,4082,14,px,hy-54,44,30,a,.4,P.soul,16)}
});
// 摺扇：扇釘在原點，g 為張開程度，扇面朝 an
const fan=(g,x,y,R,an,open,k)=>{const W=1.12*open;if(W<.06)return;shape(g,x,y,[-R*.95,-R-3,R*.95,10],an,(u,v)=>{const e=hypot(u,v),m=atan2(u,-v);if(e<4)return P.aur[u+v<0?6:3];if(abs(m)>W)return 0;const n=mod((m/W+1)*5.5,1),z=abs(n-.5)*2,rib=z<max(.1,2.2/(e*W/5.5+1));if(e<R*.4)return rib?P.bronze[u<0?4:3]:0;if(e>R*(1-.045*z))return 0;if(e>R*.91)return P.aur[z<.5?5:3];if(e<R*.45)return P.aur[3];const c=e/R,q=m/W,h1=.66+.075*sin(q*7+1)+.03*sin(q*17),h2=.57+.05*sin(q*9-1.2);if(c<h2)return P.teal[z<.4?3:2];if(c<h1)return P.teal[z<.4?5:4];if(abs(c-.79-.02*sin(q*13))<.018&&sin(q*8+.6)>-.2)return P.teal[4];return P.cream[z<.35?6:n<.5?5:4]},P.bronze[0],k)};
sky('wind-elder',(b,f,{a,t,px,hy,d})=>{ // 風伯開扇：摺扇逐骨展開，朝目標一搧送出清風
 const o=out((a+.25)/.17),k=vis(a),sw=S((a+.07)/.12),X=px+d*56,Y=hy-24,n=-d*lerp(.1,.98,sw);if(k>.08){fan(f,X,Y,68,n,o,k);if(a>-.06)for(let i=0;i<5;i++){const e=clamp((a+.06-i*.008)/.2);ribbon(i%2?f:b,i%2?f:b,u=>[X-d*(26+u*104*e),Y-54+i*15+sin(u*6+i*1.7-t*9)*6-u*8,true],max(0,e-.55),1,i%2?8:5,tint(i%2?P.air:P.wind,k),50)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.wind,42,4091);const g=out(a/.18),z=1-S((a-.15)/.16);curl(f,px-d*36*g,hy-72,.75*g,-d,P.mist,z);curl(f,px-d*42*g,hy-24,.62*g,-d,P.mist,z)}
});
// 月牙戟：槍尖在原點，單側月刃
const halberd=(g,x,y,s,an,m,k)=>shape(g,x,y,[-27*s,-2,27*s,112*s],an,(u,v)=>{u*=m/s;v/=s;const A=abs(u);if(v<22){const w=v<12?v*.42:(22-v)*.44+1.4;if(v>=0&&A<w)return A<.8?P.steel[2]:P.steel[u<0?6:4]}const r=hypot(u+3,v-31),q=hypot(u-5,v-31);if(r<22&&q>18.5&&u<1)return r>20?P.steel[6]:r>18?P.steel[5]:P.aur[u+v<20?5:3];if(u<0&&u>-12&&abs(v-31)<2.2)return P.aur[4];if(v>21&&v<42&&A<4)return P.aur[v%7<1.5?2:u<0?6:4];if(v>42&&v<50&&A<3+(v-42)*.5)return P.cel[u<0?4:3];return v>=42&&v<111&&A<2.2?(v>100?P.aur[u<0?5:3]:P.bronze[u<-.4?4:2]):0},P.bronze[0],k);
sky('golden-patrol',(b,f,{a,px,hy,d})=>{ // 金戟勾月：長戟由下反勾而上，月刃帶出金色弧光
 const q=S((a+.17)/.21),k=vis(a),X=px+d*62,Y=hy-46,n=lerp(-2.45,-.75,q);if(k>.08){sweep(f,X,Y,78,24,-2.5,n,d,P.gold,k*(1-S((a-.08)/.14)),1,41);const m=d*n;halberd(f,X+sin(m)*80,Y-cos(m)*80,.98,m,-d,k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.gold,46,4101,18);lens(f,px-d*4,hy-54,56,5,P.gold,a,.18,d*.95)}
});
// 鷹爪：足踝在原點，三趾向下張開，cl 為收攏
const talons=(g,b,x,y,s,cl,k)=>{tube(g,u=>[x,y-34*s+u*36*s],u=>(5.4+u*1.4)*s,P.aur,k);for(const m of [-1,1,0]){const w=m*lerp(15,8,cl);tube(m?g:g,u=>[x+(w*sin(u*2.1)*1.15)*s,y+(u*25+(m?0:3))*s],u=>(u<.62?5.2-u*1.6:max(.7,4.2*(1-(u-.62)/.38)))*s,P.aur,k);const e=.66;tube(g,u=>{const v=e+u*(1-e);return [x+(w*sin(v*2.1)*1.15)*s,y+(v*25+(m?0:3))*s]},u=>max(.6,3.8*(1-u))*s,P.storm,k)}};
sky('storm-warbird',(b,f,{a,t,px,hy,d})=>{ // 雷雲爪落：雷雲壓頂，雙爪從雲底探下，短雷垂落
 const q=S((a+.16)/.16)**1.5,k=vis(a),g=out((a+.25)/.12),Y=hy-lerp(116,82,q)-14*S((a-.05)/.14),cl=S((a+.03)/.06);if(k>.08){for(const s of [-1,1])talons(f,b,px+s*20,Y,1,cl,k);cloud(b,px-d*26,hy-124,.62*g+.1,k,4116,P.storm);cloud(f,px,hy-120,.86*g+.1,k,4111,P.squall);cloud(f,px+d*34,hy-112,.5*g+.1,k,4112,P.squall)}
 if(a>-.1&&a<.18){const m=floor(t*22);for(let i=0;i<3;i++)if((m+i)%3)zap(i===1?f:b,[[px+(i-1)*34,hy-108],[px+(i-1)*40+5,hy-54],[px+(i-1)*36,hy+4]],4113+m+i*7,1,i===1?1:2)}
 if(a>=0){hit(b,f,px,hy-52,a,P.gold,44,4115,16);wave(b,px,hy+5,62,P.steel,a,.32,.28)}
});
// 三尖槍：中鋒在原點，左右副鋒外撇
const trifork=(g,x,y,L,an,k,z=1)=>shape(g,x,y,[-21*z,-1,21*z,L],an,(u,v)=>{const A=abs(u)/z,V=v/z;if(V<0)return 0;if(V<30){const w=V<11?V*.46:5-(V-11)*.15;if(A<w)return A<.8?P.steel[2]:P.steel[u<0?6:4]}if(V>8&&V<38){const e=(38-V)/30,c=3+15*sin(min(1,e*1.25)*PI/2)-e*e*1.5,w=min(2.9,(V-8)*.3)+(1-e)*1.2;if(abs(A-c)<w)return P.steel[A>c?6:3]}if(V>=29&&V<40&&A<5)return P.aur[V%5<1.3?2:u<0?6:4];return V>=40&&v<L-1&&A<2.2?P.bronze[u<-.4?4:2]:0},P.steel[0],k);
sky('thunder-patrol-general',(b,f,{a,t,px,hy,d})=>{ // 雷鋒三疊：三尖槍連送三記，每一記都放出一道電
 const m=floor(t*24);for(const [i,at,y] of [[0,-.12,72],[1,-.06,36],[2,0,54]]){const h=a-at,q=S((h+.1)/.1)**1.4,k=S((a+.25-i*.05)/.03)*(1-S((h-(i===2?.14:.05))/(i===2?.14:.08)));if(k<.08)continue;const X=px+d*(lerp(76,-6,q)+(i===2?24*S((h-.04)/.14):0)),Y=hy-y;trifork(i===2?f:b,X,Y,92,-d*PI/2,k,i===2?1.12:.9);if(h>=-.02&&h<.12){lens(f,X-d*10,Y,42,4,P.steel,h,.14,0);zap(f,[[X,Y],[X-d*20,Y+(i-1)*14],[X-d*42,Y-(i-1)*10+6]],4120+m+i*9,1,i===2?2:1)}}
 if(a>=0)hit(b,f,px,hy-54,a,P.steel,48,4121,18)
});
sky('sky-kunpeng',(b,f,{a,t,px,hy})=>{ // 鯤鵬垂天：一對巨翼由天幕兩側合攏蓋下，翼尖掀起雲浪
 const q=S((a+.2)/.22),k=vis(a),g=out((a+.25)/.1);if(k>.08)for(const m of [-1,1]){const X=px+m*lerp(30,22,q),Y=hy-lerp(98,84,q);for(let i=7;i>=0;i--){const n=lerp(.35+i*.16,1.35+i*.235,q),L=(1.75-abs(i-2.5)*.1)*g,x=X+m*sin(n)*(24*L+6),y=Y-cos(n)*(24*L+6);plume(b,x,y,L,m*n,k,i%3===2?P.cream:P.cel,P.aur)}tube(b,u=>[X+m*u*30,Y-4+u*lerp(-24,10,q)-sin(u*PI)*9],u=>8-u*4,P.cel,k);curl(b,X+m*9,Y,.55,m,P.aur,k)}
 if(a>-.05){const w=out((a+.05)/.16),z=1-S((a-.15)/.17);for(const m of [-1,1]){curl(f,px+m*46*w,hy-4,.95*w,m,P.mist,z);curl(b,px+m*70*w,hy-2,.7*w,m,P.air,z);cloud(b,px+m*34*w,hy+8,.5,z,4131+m,P.air)}}
 if(a>=0){hit(b,f,px,hy-54,a,P.cel,50,4133,18);wave(b,px,hy+5,82,P.air,a,.36,.28)}
});

// ======== 萬劫仙墟 ========
ruin('ember',(b,f,{a,t,px,hy,d})=>{ // 劫心迸燼：焦黑火核在胸前裂成兩半，殘焰往外迸散
 const q=S((a+.18)/.17),br=S((a+.03)/.12),k=vis(a),X=px+d*lerp(60,6,q),Y=hy-52;if(k>.08){for(let i=0;i<7;i++){const m=(i/7)*TAU+t*3;lick(b,X+cos(m)*12,Y+sin(m)*12,(24+i%3*8)*(1+br*.6),8,m+PI/2,t+i,P.magma,k)}ball(b,X,Y,15-br*5,P.magma,k);for(const m of [-1,1])shape(f,X+m*br*22,Y-br*8+br*br*18,[-22,-22,22,22],m*(.35+br*1.1),(u,v)=>{const e=hypot(u,v*1.04),z=u*m+sin(v*.75)*2.6;if(e>19.5-noise(atan2(v,u)*20+90,9)*3||z<0)return 0;if(z<2.4)return P.magma[z<1.2?6:4];const n=noise(u*3+60,v*3+m*30+90);return abs(n-.5)<.045?P.magma[4]:P.char[u+v<-9?4:u+v<5?3:2]},P.char[0],k)}
 if(a>=0){hit(b,f,px,Y,a,P.magma,46,4201,18);chips(f,px,Y,a,10,4202,P.char,P.char[0],1.1);for(let i=0;i<8;i++){const m=i/8*TAU+.3,e=out(a/.22);lick(sin(m)>0?f:b,px+cos(m)*42*e,Y+sin(m)*30*e+50*a*a,20*(1-S((a-.1)/.2)),6,m+PI/2,t+i,P.magma,1-S((a-.16)/.14))}}
});
// 石拳：拳面朝 -u，四指節在前，尾端化砂
const rockfist=(g,x,y,s,d,k,wear,t)=>shape(g,x,y,[-32*s-(d<0?42*s:0),-29*s,32*s+(d>0?42*s:0),29*s],0,(u,v)=>{u*=d/s;v/=s;const n=noise(u*4+90-t*30,v*4+70);if(n<wear*1.05)return 0;
 const T=hypot((u-1)/15,(v-13-u*.22)/6.6);if(T<1)return T>.84?P.sand[0]:P.sand[v<10+u*.2?6:v<15+u*.2?5:3];
 for(let i=0;i<4;i++){const c=i*12.4-20,e=hypot((u+15)/12.5,(v-c)/6.4);if(e<1)return P.sand[e>.88?1:v-c<-2.4&&u<-12?6:u<-15?5:v-c<2.6?4:2]}
 if(u>-15&&u<20&&abs(v)<25-max(0,u-6)*.6){for(let i=0;i<3;i++)if(abs(v-i*12.4+13.8)<1&&u<2)return P.sand[0];return P.sand[v<-12?5:v<6?4:3]}
 if(u>=20&&u<26&&abs(v)<17)return P.bronze[v<-6?5:v<6?4:2];return u>=26&&u<70-n*22&&abs(v)<12+(u-26)*.08?P.sand[v<-5?5:v<5?4:2]:0},P.sand[0],k);
ruin('sand-puppet',(b,f,{a,t,px,hy,d})=>{ // 砂傀聚拳：流砂逆捲凝成石拳，打中後從指節崩散
 const g=S((a+.24)/.1),q=S((a+.13)/.13)**1.6,k=S((a+.25)/.03)*(1-S((a-.2)/.12)),X=px+d*lerp(76,24,q),Y=hy-52,w=max((1-g)*.7,S((a-.03)/.2)*.95);if(k>.08){for(let i=0;i<4;i++){const h=1-S((a+.2)/.2)*.7;ribbon(b,f,u=>{const n=u*TAU*.8+i*1.6-t*9,R=(20+46*(1-u))*h+14;return [X+d*20+cos(n)*R,Y+sin(n)*R*.62,sin(n)>0]},0,1,6,tint(P.sand,k*(1-S((a-.02)/.1))),40)}rockfist(f,X,Y,1.02,d,k,w,t)}
 if(a>=0){hit(b,f,px,Y,a,P.sand,46,4211,18);const r=seeded(4212);for(let i=0;i<12;i++){const m=r()*TAU,v=60+r()*110;rock(f,X+cos(m)*v*a*1.1,Y+sin(m)*v*a+190*a*a,3+r()*4,m+a*9,i,P.sand,1-S((a-.22)/.14))}puff(f,px+d*12,hy+8,38,a,4213,.36,P.sand)}
});
// 殘碑：底邊在原點，頂端斷裂，碑文發光
const stele=(g,x,y,W,H,an,k,lit)=>shape(g,x,y,[-W-5,-H-3,W+5,2],an,(u,v)=>{const A=abs(u),h=H-9+noise(u*5+90,40)*13-(u>3?6:0);if(v>0||-v>h)return 0;if(v>-11)return A<W+4?P.stele[v>-9?3:5]:0;if(A>W)return 0;if(A>W-2.6)return P.stele[u<0?6:2];if(abs(u-(v+H*.5)*.24-sin(v*.4)*2)<.8)return P.stele[0];const V=floor((-v-14)/2),C=floor((u+W-6)/2.4),c=mod(C,5),R=mod(V,8),z=noise(floor(C/5)*61+20,floor(V/8)*43+30);if(-v>16&&-v<H-17&&A<W-5&&c<4&&R<6&&(R===5&&z<.7||R===2||c===(z>.5?1:2)&&R>1||c===3&&R<3&&z>.4||c===0&&R<3))return lit>.15?P.jadef[lit>.6?6:4]:P.stele[1];return P.stele[u+v*.12<-W*.4?5:u<W*.4?4:3]},P.stele[0],k);
ruin('stela-wisp',(b,f,{a,t,px,hy,d})=>{ // 殘碑拓印：斷碑朝目標傾倒，碑上古刻亮起青光拓在身上
 const q=S((a+.2)/.2)**2,k=vis(a,.17),X=px+d*50,L=S((a+.12)/.12);if(k>.08){for(let i=0;i<4;i++)lick(b,X+d*(i*10-14),hy+2,46+i%2*14,9,d*(.1+i*.12),t+i,P.jadef,k);halo(b,X,hy-46,50,P.jadef,k*L*.8);stele(f,X,hy+6,21,86,-d*lerp(.04,.82,q),k,L)}
 if(a>=0){hit(b,f,px,hy-50,a,P.jadef,44,4221);const g=out(a/.16),z=1-S((a-.12)/.18);for(let i=0;i<6;i++){const m=i/6*TAU+.5;xtal(sin(m)>0?f:b,px+cos(m)*(18+26*g),hy-46+sin(m)*(16+22*g)-a*20,7,2.6,m+PI/2,P.jadef,z)}rock(f,px+d*24,hy+2,6,a*5,3,P.stele,z);puff(b,px,hy+8,40,a,4222,.34,P.stele)}
});
ruin('lightning-shard',(b,f,{a,t,px,hy,d})=>{ // 碎晶接雷：三片紫晶圍住目標依次通電，最後一道貫穿
 const k=vis(a),m=floor(t*24),Q=[[d*46,-96],[-d*44,-74],[d*34,-10]].map(([x,y],i)=>{const g=out((a+.25-i*.03)/.12);return [px+x+d*(1-g)*60,hy+y-(1-g)*24,g]});if(k>.08)for(const [i,[x,y,g]] of Q.entries()){halo(b,x,y,24,P.vio,k*g*.9);xtal(f,x,y,23*g+1,9,[.4,-.35,-.75][i]*d+sin(t*7+i)*.08,P.vio,k);xtal(f,x+d*11,y+9,11*g+1,4.6,d*.9+i,P.vio,k)}
 for(let i=0;i<3;i++){const h=a+.13-i*.05;if(h>0&&a<.16){const A=Q[i],B=Q[(i+1)%3];zap(i===1?f:b,[[A[0],A[1]],[(A[0]+B[0])/2+(i-1)*9,(A[1]+B[1])/2-7],[B[0],B[1]]],4230+m*3+i,1,2)}}
 if(a>=0){if(a<.13)zap(f,[[Q[0][0],Q[0][1]],[px+d*8,hy-66],[px-d*6,hy-44],[px-d*20,hy+2]],4236+m,1,3);hit(b,f,px,hy-54,a,P.vio,48,4231,20);wave(b,px,hy+5,58,P.vio,a,.3,.28);chips(f,px,hy-50,a,8,4232,P.vio,P.vio[0],.9)}
});
ruin('broken-immortal-arm',(b,f,{a,t,px,hy,d})=>{ // 仙兵續鋒：五截碎刃邊飛邊拼回一柄古劍，劍尖點刺
 const j=S((a+.24)/.17),q=S((a+.13)/.13)**1.5,k=vis(a),X=px+d*(lerp(70,-8,q)+20*S((a-.04)/.16)),Y=hy-54;if(k>.08){for(let i=0;i<3;i++)ribbon(b,b,u=>[X+d*(104-u*78),Y-12+i*12+sin(u*5+i-t*9)*3,true],0,1,i===1?8:4,tint(P.jadef,k*j),30);for(let i=0;i<5;i++){const o=(1-j)*(i%2?1:-1),c=i*15,sh=(1-j)*i*5;shape(f,X+d*sh,Y+o*(14+i*6),[-12,-1,12,98],-d*PI/2+o*(.5+i*.16),(u,v)=>{const A=abs(u),sl=v+u*.5*(i%2?1:-1);if(i<4?(sl<c||sl>=c+15||v>=60):(sl<c&&v<60||v>97))return 0;if(v<0)return 0;if(v<60){const w=min(8.6,v*.5);if(A>w)return 0;if(abs(sl-c)<1||A<1.1)return P.jadef[5];return u<0?P.stele[A>w-2?6:5]:P.stele[A>w-2?3:4]}if(v<67)return A<11.5-abs(v-63)*.9?P.aur[u<0?5:3]:0;if(v<90)return A<2.8?(floor(v/3)%2?P.regal[2]:P.regal[3]):0;return hypot(u,v-93)<4?P.aur[4]:0},P.stele[0],k)}}
 if(a>=0){hit(b,f,px,Y,a,P.jadef,46,4241,18);lens(f,px-d*18,Y,66,5,P.jadef,a,.18,0)}
});
ruin('ash-golem',(b,f,{a,t,px,hy,d})=>{ // 燼土沉步：岩足重踏在目標跟前，地縫翻出餘燼
 const q=S((a+.2)/.2)**2,k=vis(a,.17),X=px+d*30,Y=hy+9-lerp(76,0,q)-12*S((a-.08)/.16);if(k>.08){for(const [i,x,y,z] of [[1,9,-50,14],[2,7,-34,15],[3,4,-15,17]])rock(f,X+d*x,Y+y,z,i,40+i,P.basalt,k,P.magma);shape(f,X+d*6,Y-27,[-17,-4,17,4],0,(u,v)=>hypot(u/17,v/3.6)<1?P.aur[u<-5?6:u<6?4:2]:0,P.bronze[0],k);for(const [i,x,z] of [[0,20,8],[1,-23,8.5],[2,-12,10],[3,1,10.5]])rock(f,X+d*x,Y-z*.72,z,i*.7,50+i,P.sand,k,i>1?P.magma:0)}
 const h=a+.02;if(h>=0){const z=1-S((a-.2)/.16);cracks(b,px+d*14,hy+7,70,out(h/.1),z,4251,P.magma);for(let i=0;i<8;i++){const x=(i-3.5)*15,g=out((h-abs(i-3.5)*.012)/.1);lick(i%2?f:b,px+d*14+x,hy+8+i%3*2,(30-abs(i-3.5)*4)*g*(1-S((a-.1)/.2)*.7),7,x*.012,t+i,P.magma,z)}for(let i=0;i<6;i++){const m=(i-2.5)*.42;rock(i%2?f:b,px+d*14+sin(m)*150*h,hy-130*h*cos(m)+330*h*h,4+i%3*2,h*9+i,i+9,P.bronze,z,P.magma)}puff(f,px+d*24,hy+9,44,h,4252,.38,P.stele);hit(b,f,px,hy-30,a,P.magma,42,4253);motes(f,4254,12,px,hy-16,46,16,h,.4,P.magma,46)}
});
ruin('fallen-immortal-wisp',(b,f,{a,t,px,hy,d})=>{ // 殘魂拂袖：破碎長袖沿弧拂過，袖口散成一縷縷魂絲
 const q=S((a+.2)/.24),k=vis(a),X=px+d*52,Y=hy-88,n=lerp(1.75,3.95,q);if(k>.08){for(const [g,o,z] of [[b,.2,1],[f,0,0]])shape(g,X,Y,[-96,-96,96,96],0,(u,v)=>{const e=hypot(u,v);if(e<6||e>94)return 0;const w=.16*sin(e*.085-t*11)*(e/60),A=mod(atan2(u*d,-v)-3+PI,TAU)-PI+3-w,T=(n-o-A)/(.62+.35*sin(q*PI));if(T<0||T>1)return 0;const L=90-T*10-noise(A*44+90,30+z*40)*36;if(e>L)return 0;if(e>36&&noise(A*34+200,e*2+50)<(e-36)/54*.42)return 0;if(e>L-3)return P.shroud[4];const c=sin(T*21+sin(e*.05)*1.4);return P.shroud[(c>.6?5:c>0?4:c>-.65?3:2)-z]},P.shroud[0],k);for(let i=0;i<6;i++){const m=d*(n-.12-i*.17),L=62+i%3*9;ribbon(b,f,u=>[X+sin(m-d*u*.5)*(L+u*26),Y-cos(m-d*u*.5)*(L+u*26)+sin(u*7+i+t*8)*4,i%2>0],0,1,4,tint(i%2?P.vio:P.shroud,k),26)}}
 if(a>=0){hit(b,f,px,hy-54,a,P.vio,40,4261,12);motes(f,4262,16,px-d*8,hy-54,48,32,a,.42,P.shroud,28)}
});
ruin('lightning-stone-beast',(b,f,{a,t,px,hy,d})=>{ // 雷尾擺錘：石節長尾由下往上甩，紫晶尾錘砸中迸雷
 const q=S((a+.22)/.22)**1.2,k=vis(a),bk=S((a-.03)/.15),X=px+d*(lerp(74,8,q)+bk*30),Y=hy-lerp(-2,54,q)+bk*8,sx=px+d*112,sy=hy-22;if(k>.08){const C=u=>[lerp(sx,X,u),lerp(sy,Y,u)+sin(u*PI)*lerp(8,46,q)*(1-u*.3)];tube(b,C,u=>10*sin(PI*(u*.72+.06))**.6,P.basalt,k);for(let i=0;i<8;i++){const u=i/8.5,c=C(u),e=C(u+.04),m=aim(e[0]-c[0],e[1]-c[1]),w=10*sin(PI*(u*.72+.06))**.6;shape(b,c[0],c[1],[-w,-1.3,w,1.3],m,(U,v)=>abs(v)<1.1&&abs(U)<w-.6?P.basalt[1]:0,0,k);if(i%2)shard(b,c[0]-sin(m+d*PI/2)*w*.7,c[1]+cos(m+d*PI/2)*w*.7,13-i*.6,4,m-d*PI/2,tint(P.vio,k),1,i,P.vio[0])}const m=t*3*d,Z=[[.2,34,8],[1.35,22,6],[2.3,30,7],[3.5,19,6],[4.4,32,8],[5.5,24,6]];for(const [i,[n,L,w]] of Z.entries())shard(b,X,Y,L,w,n+m,tint(P.vio,k),1,i,P.vio[0]);for(const [i,[n,L]] of Z.entries())if(i%2)shard(f,X+sin(n+m+.5)*6,Y-cos(n+m+.5)*6,L*.62,5,n+m+.5,tint(P.vio,k),1,i+9,P.vio[0]);rock(f,X,Y,11.5,m,31,P.basalt,k,P.vio)}
 if(a>=0){hit(b,f,px,hy-52,a,P.vio,48,4271,18);if(a<.15){const m=floor(t*24);for(let i=0;i<4;i++){const n=i*1.57+.6;zap(i%2?f:b,[[px,hy-52],[px+cos(n)*26,hy-52+sin(n)*20],[px+cos(n)*52,hy-52+sin(n)*46]],4272+m+i*5,1,i%2?2:1)}}chips(f,px,hy-50,a,9,4276,P.vio,P.vio[0],1)}
});
ruin('eternal-flame',(b,f,{a,t,px,hy,d})=>{ // 雙焰纏流：赤焰與金焰絞成一股，在前端匯成焰尖
 const q=out((a+.24)/.24),k=vis(a),X=px+d*lerp(76,-2,q),Y=hy-56,L=min(1,q*1.3)*96;if(k>.08){shape(f,X,Y,[d>0?-26:-122,-34,d>0?122:26,34],0,(x,v)=>{const u=(x*d+20)/(L+26);if(u<0||u>1)return 0;const A=17*S(u*2.2)*(1-u*.15),n=u*9.5+t*17,sh=clamp(min(u*5,(1-u)*3.2));let c=0,top=-9;for(const s of [-1,1]){const y=s*sin(n)*A,z=cos(n)*s,w=(.6+11.9*sh)*(.72+.75*noise(u*110-t*220+s*60+300,v*3.4+90)),i=abs(v-y)/w;if(i<1&&z>top){const p=s>0?P.blaze:P.magma;top=z;c=p[i<.24?6:i<.48?5:i<.74?4:i<.92?3:2]}}return c},P.crim[0],k)}
 if(a>=0){hit(b,f,px,Y,a,P.magma,48,4281,18);for(let i=0;i<6;i++){const m=i/6*TAU+.4,e=out(a/.16);lick(sin(m)>0?f:b,px+cos(m)*28*e,Y+sin(m)*24*e,34*(1-S((a-.08)/.2)*.7),9,m+PI/2,t+i,i%2?P.blaze:P.magma,1-S((a-.14)/.15))}}
});
// 齒輪：n 齒
const gear=(g,x,y,r,an,k)=>shape(g,x,y,[-r-1,-r-1,r+1,r+1],an,(u,v)=>{const e=hypot(u,v),m=mod(atan2(v,u)/TAU*10,1),R=m<.52?r:r*.82;if(e>R||e<r*.2)return 0;if(e>r*.66)return P.bronze[u+v<-r*.4?6:u+v<r*.4?4:3];const s=abs(mod(atan2(v,u)/TAU*5,1)-.5)*e;return e<r*.36?P.aur[u+v<0?5:3]:s<1.5?P.bronze[4]:0},P.bronze[0],k);
ruin('ruin-foreman',(b,f,{a,t,px,hy,d})=>{ // 監工落槌：機輪帶動方石巨槌翻落，槌面朱紋亮起
 const q=S((a+.18)/.18)**2,k=vis(a,.18),X=px+d*74,Y=hy-26,n=-d*lerp(-.35,1.12,q)+d*.16*S((a-.03)/.05)*(1-S((a-.08)/.1)),L=S((a+.1)/.1);if(k>.08){gear(b,X+d*4,Y-6,27,-d*q*2.6,k);gear(b,X-d*22,Y+12,16,d*q*4,k);shape(f,X,Y,[-32,-102,32,8],n,(u,v)=>{if(v>-62)return abs(u)<3.6&&v<7?((v+80)%13<2?P.aur[4]:P.bronze[u<-1?5:u<1.4?3:2]):0;const y=v+82;if(abs(y)>18||abs(u)>30)return 0;if(abs(u)>21&&abs(u)<25)return P.aur[y<-8?6:y<7?4:3];const A=abs(u),r=max(A*.8,abs(y+1));if(A<18&&(r>9&&r<11||r>4&&r<6&&u*(y+1)>-9||r<1.5))return L>.2?P.lacq[L>.7?5:4]:P.lacq[2];return P.stele[y<-12?6:y<5?(noise(u*3+80,y*3+90)>.62?5:4):y<13?3:2]},P.bronze[0],k);gear(f,X,Y,11,d*q*3,k)}
 if(a>=0){hit(b,f,px,hy-42,a,P.sand,48,4291,18);cracks(b,px,hy+7,58,out(a/.1),1-S((a-.18)/.15),4292,P.stele);chips(f,px,hy-30,a,12,4293,P.stele,P.stele[0],1);puff(f,px,hy+9,46,a,4294,.36,P.stele);wave(b,px,hy+5,70,P.lacq,a,.32,.28)}
});
ruin('fallen-immortal',(b,f,{a,t,px,hy,d})=>{ // 墮仙拔劍：赤黑長劍斜拔而起，在空中撕開一道金紅裂痕
 const q=S((a+.14)/.17),k=vis(a),X=px+d*50,Y=hy-34,n=lerp(-2.35,-.55,q),m=d*n,g=out((a+.05)/.09),z=1-S((a-.14)/.15);if(k>.08){sweep(b,X,Y,82,20,-2.3,n,d,P.fallen,k*(1-S((a-.05)/.12)),1,51);for(let i=0;i<4;i++){const r=26+i*15;lick(b,X+sin(m)*r,Y-cos(m)*r,22,6,m+d*1.4,t+i,P.blaze,k*(1-S(a/.12)))}blade(f,X+sin(m)*88,Y-cos(m)*88,72,m,P.fallen,k,1.1)}
 if(g>.05&&z>.08&&a>-.05)shape(f,px,hy-52,[-62,-13,62,13],d*.86,(u,v)=>{const e=abs(u)/(60*g),w=9.5*(1-e*e)*(1-S((a-.08)/.2)*.7);if(e>=1)return 0;const c=v+sin(u*.35)*1.6;if(abs(c)>w)return 0;const i=abs(c)/w;return i<.4?P.fallen[0]:i<.6?P.fallen[3]:P.fallen[i<.82?5:6]},P.fallen[2],z);
 if(a>=0)hit(b,f,px,hy-52,a,P.fallen,44,4301,18)
});
ruin('fire-war-puppet',(b,f,{a,t,px,hy,d})=>{ // 劫刃橫斷：熔紋寬刃貼低橫掃，刃後灑出一串火屑
 const q=S((a+.18)/.24),k=vis(a),X=px+d*46,Y=hy-34,sq=.42;if(k>.08){
  const N=lerp(1.7,4.55,q),M=d*N;sweep(f,X,Y,92,40,1.6,N,d,P.magma,k*(1-S((a-.07)/.13)),sq,61);const c=[X+sin(M)*92,Y-cos(M)*92*sq],o=[X+sin(M)*8,Y-cos(M)*8*sq],L=hypot(c[0]-o[0],c[1]-o[1]);
  shape(f,c[0],c[1],[-17,-1,17,L+1],aim(c[0]-o[0],c[1]-o[1]),(u,v)=>{const V=v/L,A=u*d;if(V>1||V<0)return 0;if(V>.8)return abs(u)<2.8?P.bronze[u<0?4:2]:0;if(V>.75)return abs(u)<10?P.aur[u<0?5:3]:0;const w=13-V*5;if(A<-w*.7||A>w||V<.12&&A<-w*.7+(.12-V)*110)return 0;if(A>w-2.4)return P.magma[6];const e=noise(u*3+90,v*2+140);return abs(e-.5)<.05?P.magma[5]:A>w-5?P.magma[4]:P.bronze[A<-3?4:A<4?3:2]},P.bronze[0],k)}
 if(a>-.05)for(let i=0;i<9;i++){const h=a+.05-i*.008;if(h<=0)continue;const s=1.9+i*.32,x0=X+sin(d*s)*84,y0=Y-cos(d*s)*84*sq;lick(f,x0-d*50*h,y0-60*h+260*h*h,14*(1-S((h-.12)/.16)),4.6,d*.5,t+i,P.magma,1-S((h-.16)/.12))}
 if(a>=0){hit(b,f,px,hy-40,a,P.magma,46,4311,20);lens(f,px-d*8,hy-36,70,6,P.magma,a,.18,0)}
});
// 金輪：八輻法輪
const dharma=(g,x,y,r,an,k)=>shape(g,x,y,[-r*1.2,-r*1.2,r*1.2,r*1.2],an,(u,v)=>{const e=hypot(u,v)/r,m=mod(atan2(v,u)/TAU*8,1),s=abs(m-.5);if(e>1.18)return 0;if(e>1)return s<.16*(1.2-e)*5.5?P.aur[5]:0;if(e>.76)return P.aur[u+v<-r*.5?6:u+v<r*.3?5:3];if(e<.24)return P.fallen[u+v<0?5:4];return s*e*r<1.15+(.7-e)*1.4?P.aur[4]:e<.32?P.aur[3]:0},P.aur[0],k);
ruin('ancient-venerable',(b,f,{a,t,px,hy,d})=>{ // 古尊叩杖：杖首金輪緩轉，杖底一叩，金波貼地震開
 const q=S((a+.14)/.14)**2,k=vis(a,.18),X=px+d*46,Y=hy+6-lerp(26,0,q)-16*S((a+.25)/.08)*(1-S((a+.14)/.12));if(k>.08){tube(f,u=>[X+sin(u*9)*2.4,Y-u*84],u=>3.6+(u>.9?1.6:0)+sin(u*22)*.6,P.bronze,k);halo(b,X,Y-104,46,P.gold,k*.9);dharma(f,X,Y-104,20,t*2.6*d,k);for(const s of [-1,1])tube(f,u=>[X+s*(3+sin(u*2.6)*24),Y-82-u*34],u=>3.4*(1-u*.8),P.bronze,k)}
 if(a>=0){const z=1-S((a-.16)/.18);for(let i=0;i<3;i++)wave(b,lerp(X,px,.6),hy+5,56+i*22,P.gold,a-i*.045,.32,.28);for(let i=0;i<9;i++){const m=i/9*TAU+.2,g=out((a-i%3*.02)/.11);shard(sin(m)>0?f:b,px+cos(m)*36,hy+6+sin(m)*10,(sin(m)>0?22:52)*(1-S((a-.12)/.2)*.5),7,cos(m)*.3,tint(P.gold,z),g,i,P.aur[1])}hit(b,f,px,hy-36,a,P.gold,48,4321,16);motes(f,4322,14,px,hy-24,44,24,a,.42,P.gold,44)}
});

for(const id in ART){const route=root.PixelNormalArt?.route(id),art=ART[id];if(!route)continue;F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
F.monsters.push(...Object.keys(ART));
Object.assign(F.kit,{curl,plume,xtal,rock,shield,gear,dharma,sweep});
})(window);
