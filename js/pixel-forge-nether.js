// 像素版特效 P10：幽冥深淵 13 種敵人的 22 招技能與 13 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；軍令、冥障與裁決五刃留在場上直到狀態解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.lick)return;
const {tint,P,S,clamp,hex,seeded,noise,halo,shard,line,sparks,gather,star,lerp,lens,wave,motes,chips,ribbon,arc,shape,flare,tube,gem,ball,cracks,spear,slam,lick,chain,crescent,jaws,cloud,drop}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,exp,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,env=(a,i,o,d=.2)=>S((a-i)/.14)*(1-S((a-o)/d)),beat=(a,at,w=.2)=>a<at?0:exp(-(a-at)/w*2.2),frac=v=>(v%1+1)%1;
const pal=s=>s.split(' ').map(hex);
P.bone=pal('241a2c 54444c 8c7868 bca88c e0d0b0 f4ecd0 fffcf0');
P.rib=pal('1e1626 3c3040 6c5a58 9c866c c2ac88 dccaa4 f2e6c8');
P.ghost=pal('06202c 0a4450 0e7478 1cac9c 50e0c0 a4fce0 f0fffa');
P.wraith=pal('140a2e 301466 5828a4 8646dc b080f8 dcc0ff faf4ff');
P.grave=pal('140e18 2c1e2c 463444 68505c 90747a b89c98 e0ccb8');
P.raven=pal('0c0a1c 1c1836 322a5c 4c4288 6e64b4 a098dc d8d4fc');
P.styx=pal('081430 103060 1c5898 2c8cc4 60c4e4 b0ecfc f8ffff');
P.rot=pal('141c0c 2c3c14 506420 80942c b4c84c dcec8c f8ffd8');
P.inkk=pal('08080e 12141e 20242f 38404e 5c6878 98a4b0 e0e8ec');
P.lacq=pal('1c0610 480c1c 841828 bc3034 e45c48 fca078 ffe4c4');
P.regal=pal('0e0a24 201644 382870 5844a0 806cd0 b4a4f0 ece4ff');
P.aur=pal('341a0c 6c3c10 a86c1c d8a030 f0c850 fce890 fffbe0');
const soft=p=>[p[0],p[1],p[2],p[3],p[3],p[4],p[4]],aim=(dx,dy)=>atan2(dx,-dy);
// px,hy 被作用者腳底；sx,sy 施術者腳底；d 施術者在哪一側；m 玩家在哪一側
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,vx:A.px,vy:A.py,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1});return art};

// ======== 這一批的共用圖形 ========
// 墳塵：灰紫色的土煙團，邊緣不規則
const dust=(g,x,y,rx,ry,t,seed,life)=>{if(t<0||t>life)return;const q=seeded(seed),e=t/life,k=1-S((e-.45)/.55);for(let n=0;n<8;n++){const m=n/3.5-1,X=x+m*rx*(.5+.6*S(e*1.5)),Y=y-(1-m*m)*ry*S(e)*.8-q()*4,R=(6+q()*6)*(1+.5*e),z=q()*99;shape(g,X,Y,[-R-2,-R-2,R+2,R+2],0,(u,v)=>{const d=hypot(u,v*1.15)/(R*(.72+.5*noise(atan2(v,u)*22+140,z)));return d>1?0:P.grave[u+v*1.4<-R*.45?4:v>R*.25?2:3]},0,k*.9)}};
// 骷髏頭：正面，o 為張口，e 為眼火色階
const skull=(g,x,y,s,o,e,k=1,p=P.rib,an=0)=>shape(g,x,y,[-13*s,-16*s,13*s,(16+o*9)*s],an,(u,v)=>{u/=s;v/=s;const A=abs(u),J=o*8,E=hypot((A-4.8)/3.9,(v+.6)/3.9);
 if(E<1&&v>-4.6+max(0,8.2-A)*.42)return hypot((A-4.5)/1.7,(v-.6)/1.5)<1?e[6]:hypot((A-4.6)/2.7,(v-.5)/2.4)<1?e[4]:p[0];
 if(v>3&&v<7&&A<(v-2.4)*.6&&A>.5)return p[0];
 if(hypot(u/11.6,(v+4)/11.4)<1){if(E<1.35&&v<0)return p[5];if(abs(u-3-sin(v*1.3)*1.2)<.6&&v<-7)return p[1];const c=u+v*.5+(noise(u*4+50,v*4)-.5)*5;return p[c<-10?6:c<-3?5:c<3?4:c<6?3:2]}
 if(v>0&&v<8&&A<8.8-max(0,v-3)*.62)return p[A>6?2:u<1?4:3];
 if(v>=8&&v<11.6&&A<6.2)return (A+.2)%2.7<.7?p[0]:p[u<0?6:5];
 if(v>=4&&v<13+J&&A>=5.8&&A<8.4-(v-4)*.07)return p[u<0?3:2];
 if(o>.1&&v>=11.6&&v<10.6+J&&A<6)return v>12&&A<3.6?e[1]:p[0];
 if(v>=10.6+J&&v<13+J&&A<6)return (A+.2)%2.7<.7?p[0]:p[5];
 return v>=12+J&&v<16+J&&A<7.4-(v-12-J)*1.1?p[u<-1?4:u<3?3:2]:0},p[0],k);
// 長骨：兩端雙節、中段收細；an=0 時直立
const bone=(g,x,y,L,w,an,k=1,p=P.bone)=>shape(g,x,y,[-w*2.2,-L/2-w*1.6,w*2.2,L/2+w*1.6],an,(u,v)=>{const A=abs(u),V=abs(v),H=L/2;if(hypot(A-w*.85,V-H)<w*1.05)return p[u<-w*.4?6:u<w?5:3];if(V>H||A>w*(.62+.38*(V/H)**3))return 0;return p[u<-w*.2?6:u<w*.35?4:3]},p[0],k);
// 骨手：掌心在 (x,y)，五指朝 an，cl=1 時指節收攏成抓握
const boneHand=(g,x,y,s,an,cl,k=1,p=P.rib,part=0)=>{const c=cos(an),n=sin(an),T=(u,v)=>[x+(c*u-n*v)*s,y+(n*u+c*v)*s];
 if(part!==2)shape(g,x,y,[-12*s,-10*s,12*s,16*s],an,(u,v)=>{u/=s;v/=s;const W=v<4?10.5:6.5;if(abs(u)>W||v<-8||v>(part?6:15))return 0;if(v<5&&v>-6&&abs(((u+12)%5.2)-2.6)>1.9)return p[1];return p[u<-4?5:u<4?4:3]},p[0],k);
 for(let i=0;i<5;i++){if(part&&(part===1?i%2:!(i%2)))continue;const th=i===0,b0=[-11,-7.5,-2.6,2.6,7.6][i],L=[17,27,31,29,22][i],o=(i-2)*.16-(th?.5:0);
  tube(g,u=>{const m=o+(i<2?1:i>2?-1:0)*0-(o*1.6)*cl*u,r=L*u*(1-.28*cl*u);return T(b0+sin(m)*r+sin(u*PI)*(i-2)*3.4*cl,(th?2:-7)-cos(m)*r)},u=>s*(1.5+1.15*abs(cos(u*PI*2.9))**3)*(u>.86?max(.35,(1-u)*7):1),p,k)}};
// 魂影：被抽離的人形，下襬散成煙
const ghostly=(g,x,y,s,k,p,t,lean=0)=>shape(g,x,y,[-17*s,-40*s,17*s,34*s],lean,(u,v)=>{u/=s;v/=s;const e=clamp((v+24)/54);u-=sin(v*.17-t*7)*e*6;if(hypot((abs(u)-2.7)/1.7,(v+29)/2.5)<1||hypot(u/1.5,(v+22.5)/2.6)<1)return p[0];if(v<-38||v>31)return 0;const w=v<-14?7.4*sqrt(max(0,1-((v+29)/9)**2))**.8*(v<-29?1:0)+(v>=-29?7.4+max(0,v+24)*.46:0):12*(1-((v+14)/48)**1.5),n=noise(u*4+40,v*3-t*90);if(abs(u)>w||n<e*e*.5)return 0;return p[abs(u)>w-1.6?5:n>.62?5:u<0?4:3]},p[2],k);
// 直劍：劍尖朝 an 方向，(x,y) 為劍尖
const blade=(g,x,y,L,an,p,k=1,z=1)=>shape(g,x,y,[-13*z,-1,13*z,L+20*z],an,(u,v)=>{const A=abs(u)/z;if(v<0)return 0;if(v<L){const w=min(5.6,v/z*.42);return A>w?0:A<.8?p[2]:A>w-1.3?p[u<0?6:4]:p[u<0?5:3]}const t=(v-L)/z;if(t<4)return A<12-abs(t-2)*1.5?P.aur[u<0?5:3]:0;if(t<15)return A<2.1?(floor(t/2)%2?p[1]:p[2]):0;return hypot(A,t-16.5)<3?P.aur[4]:0},p[0],k);
// 鐮刀：刀弧在上、刃口朝內，m 鏡射
const scythe=(g,x,y,s,an,m,p,k=1)=>shape(g,x,y,[-52*s,-52*s,52*s,84*s],an,(u,v)=>{u*=m/s;v/=s;const d=hypot(u,v),n=atan2(v,u),q=(n+2.75)/2.85;
 if(q>0&&q<1){const w=14.5*q**.55*(1-max(0,q-.9)*5),i=46-w;if(d<46&&d>i){const e=(d-i)/w;return p[e<.2?6:e<.45?5:e<.74?4:e<.9?2:5]}}
 if(v>-9&&v<8&&abs(u-39)<7)return P.aur[u<38?5:3];if(v>=8&&v<82&&abs(u-39-sin(v*.05)*2)<2.2)return ((v+u*.6)%13+13)%13<2?P.aur[4]:P.char[u<39?4:2];return 0},p[0],k);
// 三叉戟：尖端 (x,y)，柄向後
const trident=(g,x,y,L,an,p,k=1,z=1)=>shape(g,x,y,[-L,-16*z,1,16*z],an,(u,v)=>{const A=abs(v)/z,t=-u/z;if(t<0)return 0;
 if(t<40&&A<(t<12?t*.32:2.4+(t>30?1:0)))return p[A<.8?6:v<0?5:3];
 if(t>8&&t<37){const c=11.5-max(0,t-28)**2*.05,e=t-8;if(abs(A-c)<(e<9?e*.28:2.5))return p[A<c?6:v<0?5:3]}
 if(t>=33&&t<39&&A<10)return P.aur[v<0?5:3];if(t>=39&&t<44&&A<4.4)return P.aur[v<0?6:3];return t>=44&&A<2?P.char[v<-.4?5:v<.8?4:2]:0},p[0],k);
// 判筆：筆尖 (x,y)
const pen=(g,x,y,s,an,k=1)=>shape(g,x,y,[-86*s,-7*s,1,7*s],an,(u,v)=>{const t=-u/s,A=abs(v)/s;if(t<0)return 0;if(t<21){const w=t<13?t*.42:5.5-(t-13)*.12;return A<w?P.inkk[v<-1?4:v<1?2:1]:0}if(t<27)return A<4.6?P.aur[v<0?5:3]:0;if(t<78)return A<3.4?(t>70&&t<73?P.aur[4]:P.lacq[v<-1?5:v<1?3:2]):0;return t<84&&A<2.6?P.aur[v<0?5:3]:0},P.lacq[0],k);
// 重槌：槌面朝下，柄往 m 側
const gavel=(g,x,y,s,an,m,k=1)=>shape(g,x,y,[-88*s,-25*s,88*s,25*s],an,(u,v)=>{u*=m/s;v/=s;const V=abs(v),W=V>14?17:V>11?14.5:13;if(abs(u)<W&&V<23){if(V>14)return P.aur[V>21?5:u<-6?5:u<5?4:2];if(V>11)return P.aur[1];return abs(u)<1||hypot(u,v)<6?P.aur[hypot(u,v)<3?6:4]:P.lacq[u<-6?4:u<5?3:2]}if(u>=13&&u<86&&V<3.4)return u<19||u>80?P.aur[v<0?5:3]:P.lacq[v<-1?4:v<1?3:1];return 0},P.lacq[0],k);
// 卷軸：由中間往兩端展開；vert 為直幅，文字以墨跡短劃表示，written 為已寫好的比例
const scroll=(g,x,y,W,H,open,written,k,p=P.paper,ink=P.inkk[1],vert=true)=>{if(open<.04)return;const h=H*open;shape(g,x,y,vert?[-W-7,-6,W+7,h+8]:[-h-8,-W-7,h+8,W+7],0,(a0,b0)=>{const u=vert?a0:b0,v=vert?b0:abs(a0),A=abs(u);
 if((vert&&v<4&&v>-5)||(v>=h&&v<h+7))return A>W+6?0:A>W?P.aur[u<0?5:3]:p[(vert&&v<4?v:v-h-5)<-1?5:2];
 if(v<0||v>h||A>W)return 0;if(A>W-3)return P.aur[A>W-1.4?3:4];const c=(u+W)/9,i=floor(c),e=c-i,w=(v*(vert?1:.5)+400)/H;const q=vert?(W*2/9-i+v/H)/(W*2/9+1):v/H;
 {const V=vert?v:a0+400,C=floor((e-.2)*9),R=floor(V%10),n=noise(i*41+floor(V/10)*67,i*23+floor(V/10)*11);if(q<written&&C>=0&&C<6&&R<7&&(R===(n>.5?1:0)&&C>0||R===3&&(n<.62||C>1)||R===6&&n>.38||C===(n>.55?2:3)&&R>0||n>.45&&C===5&&R>3))return ink}return p[noise(u*2+50,v*2)>.6?3:4]},p[0],k)};
// 引魂燈：上下金蓋、紫焰玻璃與燈穗
const lamp=(g,x,y,s,an,t,k=1,p=P.wraith)=>shape(g,x,y,[-13*s,-20*s,13*s,34*s],an,(u,v)=>{u/=s;v/=s;const A=abs(u);if(v<-10&&v>-15)return A<9+(v+10)*1.2?P.aur[u<-2?5:3]:0;if(v<=-15&&v>-19)return A<2.4?P.aur[4]:0;if(v>9&&v<14)return A<9-(v-9)*.9?P.aur[u<-2?5:3]:0;if(v>=14&&v<32)return A<2.6-abs(v-23)*.06&&((v+u)%3+3)%3>.6?P.lacq[u<0?4:3]:0;if(v<-10||v>9)return 0;const w=8+2.6*cos(v*.16);if(A>w)return 0;if(A>w-1.3||abs(A-3.6)<.5&&abs(v)>6)return P.aur[u<0?5:3];const f=hypot(u/(3.8-v*.16),(v-1+sin(t*13)*.8)/8);return f<.55?p[6]:f<1?p[5]:p[v<0?3:2]},P.aur[0],k);
// 帝冠：五峰金冠嵌青玉
const crown=(g,x,y,s,k=1)=>shape(g,x,y,[-25*s,-31*s,25*s,8*s],0,(u,v)=>{u/=s;v/=s;const A=abs(u);if(hypot(A-0,(v+9)*.8)<4.2)return P.ghost[u<0?6:4];if(v>-3&&v<6)return A<20?(v<-1?P.aur[6]:v>3.6?P.aur[2]:A%7<2.4?P.ghost[4]:P.aur[u<0?5:3]):0;if(v>=6||A>23)return 0;let h=0;for(const [c,H,w] of [[0,28,7.5],[11.5,19,6.6],[20.5,15,5]]){const e=abs(A-c)/w;if(e<1)h=max(h,H*(1-e)**.72);if(hypot(A-c,v+3+H)<2.3)return P.ghost[u<c?6:4]}const V=-v-3;if(V>max(h,5))return 0;return P.aur[V>h-2.2&&h>5?6:V<2?2:u<-8?5:u<6?4:3]},P.aur[0],k);
// 令牌：圭首金牌，中嵌深紫玉
const tablet=(g,x,y,s,an,k=1,lit=0)=>shape(g,x,y,[-13*s,-29*s,13*s,25*s],an,(u,v)=>{u/=s;v/=s;const A=abs(u),top=-28+A*.75;if(A>12||v<top||v>24)return 0;if(A>9.6||v<top+3.4||v>21)return P.aur[u+v<-8?6:u+v<6?4:2];if(A>8.2||v<top+5||v>19.6)return P.regal[0];const D=A/6+abs(v+1)/10;if(D<1)return P.ghost[D<.4?6:u<0?5:3];if(D<1.24)return P.aur[u<0?5:3];if(abs(v+17)<.9&&A<5||abs(v-14)<.9&&A<6||abs(v-17)<.9&&A<6)return P.aur[4];return P.regal[u<-3?4:u<4?3:2]},P.aur[0],k);
// 鬼角面甲：將領肩甲與軍徽
const oni=(g,x,y,s,k=1,e=P.wraith,m=1,an=0)=>shape(g,x,y,[-25*s,-28*s,25*s,22*s],an,(u,v)=>{u*=m/s;v/=s;const A=abs(u);{const q=clamp((-v-2)/24),c=11+10*sin(q*PI*.72),w=4.6*(1-q);if(v<-2&&v>-27&&abs(A-c)<w)return P.bone[A<c?5:3]}
 if(hypot((A-6)/4,(v-A*-.34+1)/2.5)<1)return e[hypot((A-5.6)/2,(v+A*.34+1)/1.4)<1?6:3];if(A<1.9&&v>2&&v<6)return P.aur[1];
 if(v>8&&v<15&&A<9){if(abs(A-6.2)<1.8&&v<15-abs(A-6.2)*2)return P.bone[6];return v<11.4?P.gore[2]:v>12.6&&A<7?P.aur[2]:P.gore[1]}
 const W=v<0?15.5-max(0,-v-6)*.5:15.5-(v/20)**1.4*10;if(A>W||v<-15+A*A*.03||v>20)return 0;if(A>W-1.8||v<-13+A*A*.03)return P.aur[u<0?5:3];if(abs(v+8-A*.55)<1.3&&A>1)return P.aur[5];if(A<1.6&&v<2)return P.lacq[u<0?5:4];if(abs(v-5-A*.3)<.8&&A>4&&A<11)return P.lacq[1];return P.lacq[u<-5?4:u<4?3:2]},P.aur[0],k);
const embers=(f,seed,n,x,y,rx,ry,a,k=1,p=P.ghost)=>{const r=seeded(seed);for(let i=0;i<n;i++){const u=r(),v=r(),q=frac(a*(.8+v*.7)+u);lick(f,x+(u-.5)*2*rx+sin(q*6+i)*5,y-q*ry,7*(1-q)+3,2.4*(1-q)+.8,0,a+i,p,k*sin(q*PI))}};
const ring=(b,f,x,y,n,R,H,a,at,k,p)=>{for(let i=0;i<n;i++){const m=i/n*TAU+.3,z=sin(m)>0,g=out((a-at-(i*3%n)/n*.08)/.12);lick(z?f:b,x+cos(m)*R,y+sin(m)*R*.27,H*(.72+.4*noise(i*37,5))*g,H*.17,cos(m)*.22,a+i*.7,p,k)}};
// 幽魂火頭：火舌裡帶一對空眼
const wisp=(b,f,x,y,s,dx,dy,t,p,k=1)=>{const an=aim(-dx,-dy);for(const [o,L] of [[-.34,.8],[.34,.8],[0,1.1]])lick(o?b:f,x,y,46*s*L,10.5*s,an+o,t+o*3,p,k);shape(f,x,y,[-9*s,-9*s,9*s,9*s],0,(u,v)=>{u/=s;v/=s;const e=hypot(u,v);if(hypot(abs(u)-3,v+.5)<1.9)return p[0];if(hypot(u/2,(v-4.6)/1.5)<1)return p[1];return e<8?p[e<5?6:5]:0},0,k)};
// 骨箭：脊骨為桿、肋片為羽
const boneArrow=(g,x,y,L,an,k=1,z=1)=>shape(g,x,y,[-L,-11*z,1,11*z],an,(u,v)=>{const A=abs(v)/z,t=-u/z,E=L/z;if(t<0||t>E)return 0;if(t<24){const w=t<18?t*.44:(24-t)*1.2;return A<w?P.bone[A<.8?6:v<0?6:3]:0}if(t>E-20&&A>1.5&&A<9&&abs(((t-A*.9)%6+6)%6-3)<1.2&&A<(t-E+22)*.8)return P.bone[v<0?5:3];return A<((t%7)<4?3.2:1.7)?P.bone[v<-1?6:v<1?4:2]:0},P.bone[0],k);
const hit=(b,f,x,y,h,p,r,seed,n=30)=>slam(b,f,x,y,h,p,r,seed,n);
const splash=(f,b,x,y,a,n,R,H,p,seed)=>{if(a<0||a>.5)return;const r=seeded(seed),k=1-S((a-.3)/.18);for(let i=0;i<n;i++){const m=r()*TAU,v=.5+r()*.6,h=sin(min(1,a/.46)*PI)*H*v;drop(sin(m)>0?f:b,x+cos(m)*R*v*out(a/.3),y+sin(m)*R*.25*v-h,.5+r()*.55,p,k)}};
const SKILL={},NORMAL={},add=(id,art)=>SKILL['nether-'+id]=wrap(art),hitting=(id,art)=>NORMAL['normal/monster/nether-'+id]=wrap({nodim:true,...art});

// ======== 亡骨巫師 ========
// 骨粉冥矢：骨粉與碎骨旋聚成一支脊骨長箭，命中時整支炸回骨粉
add('bone-mage-bolt',{tint:'26,20,30',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-46,X0=sx-d*40,Y0=sy-86,g=out((a+.56)/.28),q=clamp((a+.2)/.2)**1.5,tx=lerp(X0,px-d*4,q),ty=lerp(Y0,y,q),an=atan2(y-Y0,px-X0);
 if(a<-.18){const r=seeded(3001);halo(b,X0,Y0,40*S((a+.95)/.4),P.wraith,.8);for(let i=0;i<26;i++){const u=r(),h=clamp((a+.98-u*.42)/.4),m=r()*TAU+h*5.5,R=(1-h)**1.2*(58+r()*34);if(h<=0||h>=1)continue;if(i%3===0)bone(f,X0+cos(m)*R,Y0+sin(m)*R*.75,9+r()*7,2.1,m*2);else ball(i%2?f:b,X0+cos(m)*R,Y0+sin(m)*R*.75,1.6+r()*1.6,P.bone)}}
 if(g>.05&&a<.03){if(q>0)for(let i=0;i<3;i++)ribbon(b,b,u=>[lerp(tx-cos(an)*110,tx,u),lerp(ty-sin(an)*110,ty,u)+(i-1)*8*(1-u)+sin(u*9+t*30+i*2)*3,true],1-min(1,q*2.2),1,i===1?7:4,i===1?P.wraith:P.bone,40);boneArrow(f,tx+cos(an)*22,ty+sin(an)*22,74*g,an,1,1.25);if(a<-.2)star(f,tx+cos(an)*22,ty+sin(an)*22,20*beat(a,-.3,.12),P.bone,2.6)}
 if(a>=0){const r=seeded(3002),k=1-S((a-.34)/.24);hit(b,f,px,y,a,P.bone,78,3003,40);lens(f,px-d*22,y+8,86,7,P.wraith,a,.18,an);dust(f,px,hy+9,54,18,a,3004,.42);for(let i=0;i<13;i++){const m=r()*TAU,v=70+r()*130,e=1-exp(-4*a);bone(i%2?f:b,px+cos(m)*v*e*.42,y+sin(m)*v*e*.3+150*a*a,8+r()*10,2.3,m+a*11*(i&1?1:-1),k)}motes(f,3005,20,px,hy-30,52,34,a,.7,P.bone,30);wave(b,px,hy+5,100,P.wraith,a,.42,.26)}
}});
// 亡骨護壁：鬼角骷髏鎮在脊骨中央，肋骨一對對扣成一面牆，再整面撞來
add('bone-mage-ward',{tint:'30,22,34',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const p=S((a+.26)/.26)**1.4,k=1-S((a-.24)/.22),X=lerp(sx-d*62,px+d*20,p)+d*30*S((a-.05)/.3),Y=lerp(sy+8,hy+10,p),br=S((a-.02)/.3);if(k<.08||a<-1.2)return;
 const kr=k*(1-S((a-.05)/.1));if(a>.05){const r=seeded(3014);for(let i=0;i<14;i++){const m=r()*TAU,v=110+r()*150,h=a-.05,e=(1-exp(-4*h))/4;bone(i%2?f:b,X+(i%2?1:-1)*(14+r()*24)+cos(m)*v*e,Y-18-r()*58+sin(m)*v*e*.8+190*h*h,15+r()*13,3.4,m+h*(6+r()*7)*(i&1?1:-1),k,P.rib)}}const sp=S((a+1.15)/.3);dust(b,X,Y,46,20,a+1.1,3010,.6);if(p>.05&&a<.1)for(let i=0;i<4;i++)ribbon(b,b,u=>[X+d*(110-u*96),Y-18-i*24+sin(u*7+i)*3,true],1-p,1,6,i%2?P.wraith:P.bone,36);
 for(let i=0;i<9;i++){const u=i/8;if(u<sp)shape(b,X,Y-6-i*11,[-7,-6,7,6],0,(q,v)=>abs(q)<6-abs(v)*.6&&abs(v)<4.6?P.rib[q<-2?6:q<2?5:3]:0,P.rib[0],kr)}
 for(let i=0;i<4;i++)for(const s of [-1,1]){const g=out((a+.92-i*.1-(s>0?.04:0))/.16);if(g<.05)continue;const y0=Y-20-i*18,W=(40-abs(i-1.4)*5),r=br*(20+i*9);tube(s*d>0?b:f,u=>{const e=u*g;return [X+s*(4+sin(e*PI*.86)*W+r),y0+e*24-sin(e*PI)*13+br*br*40*(i%2)]},u=>max(1,4.7*(1-u*.72)),P.rib,kr)}
 const h=out((a+.58)/.2);if(h>.05){const Z=Y-88;for(const s of [-1,1])tube(f,u=>[X+s*(9+sin(u*2.1)*20)*h,Z-7-u*34*h+sin(u*PI)*5],u=>max(.8,6*(1-u*.88)),P.rib,k);skull(f,X,Z,1.4*h,.25+.5*S((a+.12)/.1),P.wraith,k);halo(b,X,Z,38,P.wraith,k*.8)}
 if(a>=0){hit(b,f,px+d*8,hy-44,a,P.bone,78,3011,36);cracks(b,px,hy+7,78,out(a/.12),k,3012,P.grave);wave(b,px,hy+5,112,P.bone,a,.42,.26);chips(f,px,hy-34,a,22,3013,P.bone,P.bone[0],1.2)}
}});
hitting('bone-mage',{paint(b,f,{a,t,px,hy,d}){ // 巫骨探手：白骨大手破土而出，五指逐節合攏
 const up=out((a+.25)/.17),cl=S((a+.07)/.1),k=S((a+.26)/.03)*(1-S((a-.16)/.14)),Y=hy-2+(1-up)*52;if(k>.08){for(const [i,x] of [-30,-16,0,16,30].entries())shard(b,px+x,hy+11,13+i%2*8,6,x*.022,P.grave,up,i,P.grave[0]);halo(b,px,hy-4,48,P.wraith,k*.7);boneHand(b,px,Y,2.05,0,cl,k,P.rib,1);boneHand(f,px,Y,2.05,0,cl,k,P.rib,2);for(const [i,x] of [-19,-7,5,17].entries())shard(f,px+x,hy+19,12+i%2*5,8,x*.02,P.grave,up*k,i+9,P.grave[0])}
 dust(f,px,hy+10,40,16,a+.22,3020,.4);if(a>=0){hit(b,f,px,hy-44,a,P.bone,42,3021,14);chips(f,px,hy-20,a,8,3022,P.grave,P.grave[0],.8)}
}});

// ======== 冥土屍將 ========
// 冥土斷斬：躍空長刀一斬到底，刀痕前方的冥土裂成深溝，兩側墳土翻起
add('earth-corpse-general-cleave',{tint:'30,16,30',foe:a=>[1,2,3].map(i=>({dx:i*.3,k:(.55-i*.13)*env(a,-.36,.02,.16),color:i%2?'rgba(150,90,220,.7)':'rgba(80,40,90,.8)'})),paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-46,k=1-S((a-.44)/.24),q=S((a+.13)/.16);if(a>-.55&&a<0)gather(f,px+d*90,hy-116,a+.55,.4,P.wraith,3030,24,60);
 if(q>0&&a<.24){const z=1-S((a-.06)/.17);for(const [G,R,w,p] of [[b,86,1,P.grave],[f,80,.74,P.wraith]])shape(G,px+d*26,y+8,[-R-2,-R-2,R+2,R+2],0,(u,v)=>{u*=d;const e=hypot(u,v),m=atan2(v,-u),n=(m+1.62)/2.7;if(n<0||n>q)return 0;const W=26*w*sin(PI*min(1,n*.86+.07))**.7*(.45+.55*n/q),i=(R-e)/W;return i<0||i>1||noise(n*230,e*5)<(1-n/q)*.52?0:p[i<.16?6:i<.42?5:i<.7?4:2]},p[0],z)}
 if(a>=0){const g=out(a/.2),C=u=>[px+d*(74-u*176*g),hy+9+sin(u*17)*4.5];for(const [w,c] of [[13,P.grave[1]],[9.5,P.inkk[0]]])tube(b,C,u=>max(.6,w*sin(PI*min(1,u+.02))**.6),[c,c,c,c,c,c,c],k,P.grave[0]);tube(b,C,u=>max(.5,4*sin(PI*u)),P.wraith,k*(1-S((a-.16)/.3)));
  for(let i=0;i<12;i++){const u=(i+.5)/12,z=i%2,[x,Y]=C(u),h=out((a-u*.1)/.12);shard(z?f:b,x,Y+(z?9:-6),(24+i*7%23)*(1-S((a-.36)/.3)*.5),8.5,(z?-1:1)*.34+(u-.5)*-.5*d,P.grave,h*k,i+3,P.grave[0]);if(h>.2&&!z)lick(b,x,Y,(32+i%3*10)*h,6.5,0,t+i,P.wraith,k)}
  hit(b,f,px,y,a,P.wraith,80,3031,36);wave(b,px,hy+7,120,P.grave,a,.44,.26);dust(f,px,hy+12,72,28,a,3032,.55);chips(f,px,hy-8,a,24,3033,P.grave,P.grave[0],1.3)}
}});
hitting('earth-corpse-general',{paint(b,f,{a,t,px,hy,d}){ // 屍將肩撞：鬼面肩甲橫撞，紫纓被慣性甩向前
 const q=S((a+.17)/.17)**1.4,k=S((a+.25)/.03)*(1-S((a-.15)/.14)),X=px+d*lerp(94,22,q)+d*20*S((a-.03)/.16),Y=hy-52;if(k>.08){for(let i=0;i<4;i++)ribbon(b,b,u=>[X+d*(78-u*66),Y-20+i*14,true],0,1,5,i%2?P.wraith:P.aur,24);const sw=lerp(1,-.7,S((a+.02)/.14));for(let i=0;i<7;i++)tube(b,u=>[X+d*(4+u*(30+i%3*9)*sw),Y-20-u*(30-i*7)+u*u*(10+i*2)+sin(u*5+t*16+i)*2],u=>3*(1-u*.85),i%3?P.wraith:P.regal,k);for(let i=3;i>=0;i--)shape(b,X+d*(13+i*8),Y-2+i*5,[-13,-24,13,24],d*(-.2-i*.13),(u,v)=>{const H=(20-i*2.6),W=10.5-max(0,abs(v)-H*.55)*.5,x=u*d;if(abs(v)>H||abs(u)>W)return 0;if(x>W-2.4)return P.aur[v<-H*.3?5:3];if(hypot(x-W+5.5,abs(v)-H*.45)<1.5)return P.aur[6];return P.regal[v<-H*.45?5:v<H*.2?3:2]},P.regal[0],k);oni(f,X,Y,1.25,k,P.wraith,d)}
 if(a>=0){hit(b,f,px+d*4,Y,a,P.aur,46,3040,16);dust(b,px+d*24,hy+8,34,13,a,3041,.3)}
}});

// ======== 冥河屍鴉 ========
const plumeR=(g,x,y,s,an,k,p=P.raven)=>{if(s<.12||k<.08)return;shape(g,x,y,[-9*s,-28*s,9*s,21*s],an,(u,v)=>{u/=s;v/=s;const e=(v+27)/38;u-=2.6*sin(PI*clamp(e))-1.2;if(e<0)return 0;if(e>1)return v<20&&abs(u)<.95?p[4]:0;const w=7*e**.62*(1-e)**.3;if(abs(u)>w)return 0;if(abs(u)<.75)return p[5];const n=(v+abs(u)*1.5+60)%8;return n<1&&abs(u)>w*.35?p[0]:p[u<0?(abs(u)>w*.7?5:4):abs(u)>w*.6?1:2]},p[0],k)};
// 冥河啄擊：冥河由屍鴉腳下漫到角色跟前，烏影貼水掠過，巨喙破浪啄下
add('river-crow-peck',{tint:'10,16,44',foe:a=>[1,2,3].map(i=>({dx:i*.34,k:(.6-i*.14)*env(a,-.4,.02,.16),color:i%2?'rgba(70,60,150,.75)':'rgba(40,150,200,.55)'})),paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-48,k=1-S((a-.42)/.24),r0=S((a+.84)/.5);if(k<.08)return;const C=u=>[lerp(sx+d*26,px-d*48,u),lerp(sy+4,hy+8,min(1,u*1.12))+sin(u*8)*4];
 if(r0>.02){const x0=C(0)[0],x1=C(r0)[0];shape(b,0,0,[min(x0,x1)-3,sy-24,max(x0,x1)+3,hy+36],0,(x,Y)=>{const u=(x-x0)/((C(1)[0]-x0)||1);if(u<0||u>r0)return 0;const c=lerp(sy+4,hy+8,min(1,u*1.12))+sin(u*8)*4,W=(9+u*11)*min(1,(r0-u)*9+.12)*min(1,u*7+.2),v=(Y-c)/W;if(abs(v)>1)return 0;if(abs(v)>.86)return P.styx[4];const n=noise(x*1.4*d+t*170,Y*7);return P.styx[n>.74?5:n>.56?3:n>.36?2:1]},P.styx[0],k)}
 for(let i=0;i<7;i++){const u=(i+.6)/7,h=(a+.44-u*.4);if(h>0&&h<.4){const [x,Y]=C(u);for(const s of [-1,1])lick(s>0?f:b,x+s*4,Y+s*8,(26+i%3*8)*sin(h/.4*PI),7,s*.34+d*.3,t+i,P.styx,k)}}
 for(let i=0;i<8;i++){const h=a+.4-i*.045;if(h>0&&h<.6){const u=i/8;plumeR(i%2?f:b,lerp(sx,px,u)+sin(h*9+i)*9,lerp(sy,hy,u)-70+h*66,.62,h*5+i,1-S((h-.4)/.2))}}
 const pk=S((a+.09)/.1),z=S((a+.17)/.05)*(1-S((a-.1)/.14));if(z>.08){const X=px+d*lerp(70,12,pk),Y=y+lerp(-26,0,pk);for(let i=0;i<8;i++){const n=d*(.35+i*.27);plumeR(b,X+d*52+sin(n)*21,Y-21-cos(n)*17,.82,n,z,i%2?P.regal:P.raven)}shape(f,X,Y,d>0?[-4,-46,78,22]:[-78,-46,4,22],0,(u,v)=>{u*=d;const c=-14+min(1,u/40)*-8,w=u<40?11*(max(0,u+3)/43)**.75:0,o=(1-pk)*5*min(1,u/22);if(u<36&&u>-3){const D=v-c-(u<9?(9-u)*1.4:0);if(D>-w-o&&D<-o)return P.char[D<-w*.55-o?6:D<-w*.2-o?5:4];if(D>o&&D<w*.72+o)return P.char[D<o+2?5:3]}const e=hypot((u-55)/25,(v+22-(u-50)*.12)/(15+((u*.8-v*.5+300)%8)*.35));if(hypot(u-43,v+27)<3.2)return P.ghost[hypot(u-42,v+28)<1.4?6:4];return e<1-(u>60&&(v+u*.4+90)%7<2.4?.22:0)?P.raven[u>46&&(u*.8-v*.5+300)%8<1.6?1:v<-31?5:v<-24?4:v<-15?3:2]:0},P.raven[0],z);ribbon(b,b,u=>[X+d*(100-u*70),Y-46+u*36,true],0,1,12,P.raven,30)}
 if(a>=0){hit(b,f,px,y,a,P.styx,74,3050,30);splash(f,b,px,hy+6,a,20,74,86,P.styx,3051);wave(b,px,hy+7,116,P.styx,a,.46,.27);wave(b,px,hy+7,80,P.styx,a-.09,.4,.27)}
}});
hitting('river-crow',{paint(b,f,{a,t,px,hy,d}){ // 冥羽拍浪：烏羽貼著水面掃過，掀起一扇幽藍水花
 const q=S((a+.22)/.28),k=S((a+.25)/.03)*(1-S((a-.13)/.15)),X=px+d*lerp(74,12,q),Y=hy-12;if(k>.08){for(let i=8;i>=0;i--){const m=-PI/2+d*(1.3-i*.17)-d*q*.7,L=1.7-i*.12;plumeR(i<4?f:b,X+cos(m)*(24*L+4),Y+sin(m)*(24*L+4)*.86,L,aim(cos(m),sin(m)),k,i%3===2?P.regal:P.raven)}}
 const w=out((a+.12)/.16),z=1-S((a-.14)/.18);if(w>.05&&z>.08){shape(b,px,hy+7,[-50,-13,50,13],0,(u,v)=>{const e=hypot(u/48,v/11)/w;return e>1?0:P.styx[e>.86?4:noise(u*2+t*90,v*8)>.6?3:1]},0,z*.9);for(let i=0;i<7;i++){const s=(i-3)/3;lick(abs(s)<.7?f:b,px+s*38-d*8,hy+8,(48-abs(s)*16)*w*(1-S((a-.08)/.22)*.6),8,s*.5-d*.24,t+i,P.styx,z)}}
 if(a>=0){hit(b,f,px,hy-40,a,P.styx,40,3060,12);splash(f,b,px,hy+4,a,9,44,54,P.styx,3061)}
}});

// ======== 噬魂鬼火 ========
// 噬魂冥焰：冥焰圍身收攏後沖天燒起，把一道魂影抽離身體，吸回鬼火口中
add('soul-eater-flame-burn',{tint:'8,24,40',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-46,g=S((a+1.1)/.5),cl=S((a+.34)/.34),k=1-S((a-.5)/.24);if(k<.08)return;halo(b,px,y,78*g,P.ghost,k*(.4+.5*cl));
 for(let i=0;i<11;i++){const m=i/11*TAU+a*4.2,z=sin(m)>0,R=lerp(92,40,cl),h=out((a+1.1-i*.05)/.2);lick(z?f:b,px+cos(m)*R,hy+6+sin(m)*R*.27,(26+(i%3)*9+cl*(z?6:34))*h,8.5,cos(m)*-.25*cl,t+i*.7,i%3?P.ghost:P.wraith,k)}
 if(a>=0){for(const [x,H,p] of [[-19,96,P.wraith],[19,102,P.wraith],[0,132,P.ghost]])lick(b,px+x,hy+7,H*out(a/.12)*(1-S((a-.3)/.3)*.7),19,x*.006,t+x,p,k);hit(b,f,px,y,a,P.ghost,72,3070,30);wave(b,px,hy+6,112,P.ghost,a,.44,.26);embers(f,3071,12,px,hy-10,50,80,a,k)}
 const e=S((a-.02)/.46);if(a>0&&e<1){const X=lerp(px,sx-d*14,e),Y=lerp(hy-52,sy-46,e)-sin(e*PI)*48;for(let i=0;i<4;i++)ribbon(b,b,u=>{const v=u*e;return [lerp(px,sx-d*14,v)+sin(v*9+i*2)*5,lerp(hy-52,sy-46,v)-sin(v*PI)*48+(i-1.5)*8*(1-v),true]},max(0,1-.5/e*.7),1,5,i%2?P.wraith:P.ghost,40);ghostly(f,X,Y,1.35*(1-e*.55),1-S((e-.86)/.14),P.ghost,t,d*e*.9)}
}});
hitting('soul-eater-flame',{paint(b,f,{a,t,px,hy,d}){ // 鬼火吞光：骷髏鬼面逼近張口，把靈火一口吞下
 const q=S((a+.24)/.2),bt=S((a+.05)/.06),k=S((a+.26)/.04)*(1-S((a-.16)/.14)),X=px+d*lerp(70,40,q),Y=hy-58;if(k>.08){for(let i=0;i<7;i++){const n=(i-3)/3;lick(b,X+n*21,Y-6+abs(n)*8,58-abs(n)*18,12,n*.62+d*.3,t+i*.8,i%2?P.wraith:P.ghost,k)}for(let i=0;i<6;i++){const v=frac(a*4.2+i/6),e=v*v;lick(f,lerp(px-d*26,X,e),lerp(hy-22-i*12,Y+22,e),15*(1-e*.6),5,aim(-(X-px),20),t+i,P.ghost,k*sin(v*PI)*(1-bt))}skull(f,X,Y,1.95,lerp(1.0,.08,bt),P.ghost,k)}
 if(a>=0){hit(b,f,px+d*12,hy-44,a,P.ghost,42,3080,14);embers(f,3081,6,px,hy-20,34,44,a,1-S((a-.24)/.16))}
}});

// ======== 墓穴冥蟲 ========
// 墓穴噬咬：土壟一路拱到腳下，兩支鋸齒巨鉗破土合剪
add('tomb-beetle-bite',{tint:'26,22,24',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const k=1-S((a-.42)/.24),q=clamp((a+.76)/.62);if(k<.08)return;for(let i=0;i<14;i++){const u=i/13;if(u>q||a<-.76)continue;const x=lerp(sx-d*8,px,u),Y=lerp(sy+2,hy+6,u)+sin(u*13)*5,h=out((q-u)/.12),z=1-S((a+.5-u*.7)/.6)*.7;for(const s of [-1,1])shard(s>0?f:b,x+s*6,Y+s*4,(15+i*5%9)*z,8,s*.6,P.grave,h*k,i+(s>0?20:0),P.grave[0]);if(q-u<.1&&q<1)dust(f,x,Y,22,15,(q-u)*.9,3090+i,.3)}
 const up=out((a+.13)/.11),cl=S((a+.05)/.06),z=k*(1-S((a-.26)/.2));if(up>.04&&z>.08){const dn=S((a-.2)/.24)*46;shape(b,px,hy+8,[-52,-15,52,15],0,(u,v)=>{const e=hypot(u/50,v/13)/up;return e>1?0:e>.8?P.grave[v<0?4:3]:P.inkk[e>.6?1:0]},0,z);for(const s of [-1,1]){const C=u=>[px+s*(18+sin(u*2.75)*lerp(56,33,cl)-u*u*lerp(0,14,cl)),hy+14-u*104*up+dn];tube(s*d>0?f:f,C,u=>max(.8,10.5*(1-u*.72)*(u>.9?(1-u)*8+.2:1)),P.grave,z);for(let i=1;i<5;i++){const [x,Y]=C(.3+i*.13);shard(f,x-s*5,Y,13-i,4.6,-s*1.35,P.bone,z,i,P.bone[0])}const [x,Y]=C(.12);halo(b,x,Y,26,P.ghost,z*.6)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.bone,70,3095,28);cracks(b,px,hy+8,92,out(a/.12),k,3096,P.grave);chips(f,px,hy,a,28,3097,P.grave,P.grave[0],1.4);wave(b,px,hy+7,112,P.grave,a,.42,.26)}if(a>-.12)dust(f,px,hy+12,64,30,a+.12,3098,.6)
}});
hitting('tomb-beetle',{paint(b,f,{a,t,px,hy,d}){ // 冥蟲鑽土：綠紋甲背頂翻墳土，六足撥開砂石
 const up=out((a+.24)/.2)*(1-S((a-.1)/.2)),X=px+d*20,Y=hy+20,k=S((a+.26)/.03)*(1-S((a-.18)/.12));if(k>.08){for(let i=0;i<6;i++){const s=i%2?1:-1,n=floor(i/2),w=sin(t*26+i*2)*5;tube(s>0?f:b,u=>[X+(n-1)*22+(n-1||.4*s)*u*26,Y-10*up-sin(u*2.4)*(20+w)*up+u*8],u=>max(.8,3.6*(1-u*.7)),P.grave,k)}shape(f,X,Y,[-39,-54,39,2],0,(u,v)=>{const H=50*up;if(v>0||v<-H)return 0;const e=hypot(u/36,v/H);if(e>1)return 0;if(e>.93)return P.aur[u<0?5:3];if(abs(u)<1.2&&v>-H*.8)return P.rib[0];const q=(-v/H+u*u*.00022)*4.2,j=q%1;if(j<.13)return P.ghost[abs(u)<22?4:2];if(j<.24)return P.rib[1];const c=u+v*.5;return P.rib[c<-32?6:c<-16?5:c<2?4:c<14?3:2]},P.grave[0],k);for(let i=0;i<6;i++)shard(f,X+(i-2.5)*15,hy+14,14+i*7%9,7,(i-2.5)*.24,P.grave,up,i+6,P.grave[0])}
 if(a>=0){hit(b,f,px,hy-40,a,P.bone,40,3100,12);chips(f,X,hy-14,a,12,3101,P.grave,P.grave[0],1)}dust(f,X,hy+10,42,18,a+.2,3102,.42)
}});

// ======== 奪魂鬼將 ========
// 奪魂鬼槍：紫焰長槍貫穿身軀，抽回時槍尖挑著一道魂影
add('soul-stealing-general-lance',{tint:'26,10,46',foe:a=>[1,2].map(i=>({dx:i*.36,k:(.55-i*.16)*env(a,-.3,.02,.16),color:'rgba(140,80,240,.7)'})),paint(b,f,{a,t,px,hy,d}){
 const y=hy-48,q=S((a+.1)/.1),pull=S((a-.12)/.26),k=S((a+.62)/.12)*(1-S((a-.4)/.2));if(k<.08)return;const X=px+d*(lerp(74,-46,q)+pull*112),an=d>0?PI:0;
 if(a<-.1)gather(f,X,y,a+.62,.48,P.wraith,3110,34,62);for(let i=0;i<7;i++)lick(b,X+d*(10+i*15),y,(17+i%2*8)*(a<0?1.2:1),6,d*1.1+(i%2?.4:-.4),t+i*.6,P.wraith,k);spear(f,X,y,150,an,P.char,P.bone,k,2);for(let i=0;i<6;i++)tube(i%2?f:b,u=>[X+d*(56+u*(i*5-6))+sin(u*6+t*14+i)*2.5,y+3+u*(20+i*7%11)],u=>2*(1-u*.55),P.lacq,k);
 if(q>.05&&a<.16)for(const s of [-1,1])ribbon(b,f,u=>[X+d*(120-u*122),y+s*(16*(1-u))+sin(u*12+t*20)*3,s>0],0,1,8,P.wraith,40);
 if(a>=0){hit(b,f,px,y,a,P.wraith,78,3111,34);lens(f,px-d*34,y,118,9,P.wraith,a,.2);wave(b,px,hy+6,104,P.wraith,a,.42,.26);const z=S((a-.08)/.08)*(1-S((a-.44)/.16));if(z>.08){for(let i=0;i<4;i++)ribbon(b,b,u=>[lerp(px,X,u)+sin(u*8+i)*4,y+(i-1.5)*9*(1-u)-8,true],0,1,4,P.ghost,30);ghostly(f,X+d*14,y+14,1.3,z,P.ghost,t,d*.35)}}
}});
// 鎖魂連擊：三條鉤鏈由上、中、下依序甩出，每一條都扣住再扯離
add('soul-stealing-general-chain',{tint:'34,10,34',foe:a=>[1,2].map(i=>({dx:i*.3,k:(.5-i*.15)*env(a,-.5,.04,.16),color:'rgba(150,70,220,.7)'})),paint(b,f,{a,t,px,hy,d}){
 const X0=px+d*122,Y0=hy-46,K=1-S((a-.4)/.22);if(K<.08)return;for(const [i,[at,ex,ey,sag]] of [[-.42,-4,-78,-34],[-.21,14,-20,30],[0,-8,-48,-8]].entries()){const h=a-at,q=S((h+.17)/.17),off=S((h-.2)/.2),k=K*(1-off);if(q<=0||k<.08)continue;const X=lerp(X0,px-d*ex,q)+d*off*66,Y=lerp(Y0,hy+ey,q)-off*18,an=atan2(Y-Y0,X-X0);chain(i===1?b:f,X0,Y0,X,Y,sag*(1-S((h+.02)/.05))*q+off*26,P.void,k,1.35);
   tube(f,u=>{const m=an+d*(-1.5+u*3.5)*(i%2?-1:1);return [X+cos(an)*8+cos(m)*13,Y+sin(an)*8+sin(m)*13]},u=>max(.7,4.8*(1-u*.8)),P.bone,k);ball(f,X-cos(an)*5,Y-sin(an)*5,5,P.aur,k);if(q<1)ribbon(b,b,u=>[lerp(X-cos(an)*70,X,u),lerp(Y-sin(an)*70,Y,u),true],0,1,9,P.wraith,30);
   if(h>=0){hit(b,f,px-d*ex*.5,hy+ey,h,i===2?P.wraith:P.lacq,i===2?80:52,3120+i,i===2?34:18);if(h<.3){const g=out(h/.09),z=1-S((h-.12)/.18),s=i%2?1:-1;tube(f,u=>[px+s*(-46+u*92*g),hy+ey+s*(-26+u*52*g)*(i===1?-1:1)],u=>max(.6,3.4*sin(PI*min(1,u*.94+.03))),P.lacq,z)}}}
 if(a>=0)wave(b,px,hy+6,112,P.wraith,a,.42,.26)
}});
// 鬼將軍令：兩面鬼旗插地展開，角面軍徽在陣前凝成護盾
const flag=(g,x,y,H,open,t,m,k)=>{if(k<.08)return;tube(g,u=>[x,y-u*H],()=>2.5,P.char,k);shard(g,x,y-H+2,17,5,0,P.aur,k,1,P.aur[0]);ball(g,x,y-H+2,3.8,P.aur,k);if(open<.06)return;const W=44*open;shape(g,x,y-H+7,m>0?[0,-7,W+2,48]:[-W-2,-7,0,48],0,(u,v)=>{u*=m;const e=u/W,s=sin(u*.17-t*6),V=v-s*u*.07;if(e<0||e>1||V<0||V>40-abs(((u+3)%14)-7)*1.3*(e>.1?1:0))return 0;if(V<3)return P.aur[4];const c=u-21,w=V-18,A=abs(c);if(hypot(A-4,w)<2.3)return P.ghost[5];if(hypot(c/9.5,(w+1)/8.5)<1||A<5&&w>4&&w<12)return w>8&&A%2.6<.8?P.wraith[1]:P.bone[c<0?5:4];return P.wraith[s>.35?3:s<-.4?1:2]},P.wraith[0],k)};
add('soul-stealing-general-command',{tint:'32,12,40',ward:'shield',paint(b,f,{a,t,px,hy,m,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0;if(k<.08)return;for(const [i,s] of [-1,1].entries()){const h=held?1:a+.86-i*.2,q=clamp(h/.16);if(h<=0)continue;const Y=hy+(s*m>0?6:-7)-(1-q*q)*110;flag(b,px+s*54,Y,lerp(112,94,low),held?1:out((h-.14)/.24),t+i,s,k);if(!held&&h>.15){dust(f,px+s*54,hy+6,26,12,h-.15,3130+i,.36);wave(b,px+s*54,hy+4,46,P.wraith,h-.15,.3,.27)}}
 const g=held?1:out((a+.34)/.3),X=px+m*lerp(38,46,low),Y=hy-44,z=lerp(1.5,1.05,low)*g;if(g>.05){halo(b,X,Y,62*g,P.wraith,k*(held?.4:.7));if(a<0)gather(f,X,Y,a+.42,.4,P.aur,3132,26,54);for(let i=0;i<5;i++){const n=(i-2)/2;lick(b,X+n*19*z,Y+5,(38-abs(n)*8)*z,7*z,n*.5,t+i,P.wraith,k)}oni(f,X,Y,z,k,P.ghost)}
 if(a>=0&&a<.6){flare(b,X,Y,70,P.aur,a,3,.24);wave(b,px,hy+6,122,P.wraith,a,.44,.26);sparks(f,3133,30,X,Y,a,190,P.aur,70,.42)}
}});
hitting('soul-stealing-general',{paint(b,f,{a,t,px,hy,d}){ // 鬼將戟鐏：長柄在手中倒轉半圈，鎏金尾鐏筆直撞出
 const y=hy-46,q=S((a+.09)/.1),sp=S((a+.25)/.16),k=S((a+.26)/.03)*(1-S((a-.15)/.14)),an=(d>0?PI:0)-d*(1-sp)*PI*.95,X=px+d*lerp(74,4,q),c=cos(an),s=sin(an),R=lerp(0,1,sp);if(k>.08){if(sp<.98)arc(b,f,X+d*40,y,56,1,an+d*.3,an+d*1.7,6,soft(P.aur),k);tube(f,u=>[X-c*(20+u*96),y-s*(20+u*96)],()=>3.7,P.char,k);for(const o of [34,60])ball(f,X-c*o,y-s*o,5,P.aur,k);shape(f,X,y,[-30,-13,2,13],an,(u,v)=>{const e=-u/28;if(e<0||e>1)return 0;const w=e<.34?4+e*20:e<.5?10.8:e<.6?7:8.6;return abs(v)>w?0:abs(e-.55)<.06?P.aur[1]:P.aur[v<-w*.35?6:v<w*.3?4:2]},P.aur[0],k)}
 if(a>=0){hit(b,f,px,y,a,P.aur,46,3140,18);lens(f,px-d*14,y,58,7,P.wraith,a,.18)}
}});

// ======== 幽冥判官 ========
// 幽冥判槌：鎏金重槌高舉斜落，一槌定音，地面震出金紋
add('underworld-judge-gavel',{tint:'44,24,8',paint(b,f,{a,t,px,hy,d}){
 const up=S((a+.95)/.4),q=S((a+.13)/.13)**1.5,k=S((a+.95)/.12)*(1-S((a-.36)/.22)),re=sin(clamp(a/.3)*PI)*9;if(k<.08)return;const n=lerp(-1.0,.1,q)*d*-1,X=px+d*lerp(44,3,q),Y=lerp(hy-124,hy-34,q)-re;
 if(a<0)halo(b,X,Y,54*up,P.aur,.6+.4*S((a+.4)/.3));if(a<-.12)gather(f,X,Y,a+.8,.6,P.aur,3150,34,70);if(q>.02&&a<.12)for(let i=0;i<4;i++)ribbon(b,b,u=>[lerp(px+d*(62+i*8),X+d*(i-1.5)*8,u),lerp(hy-150+i*8,Y-18,u),true],0,1,10-i,i%2?P.lacq:P.aur,34);
 gavel(f,X,Y,1.42,n,d,k);if(a>=0){hit(b,f,px,hy-14,a,P.aur,92,3151,40);cracks(b,px,hy+8,104,out(a/.12),k,3152,P.aur);for(const o of [0,.1])wave(b,px,hy+8,136,P.aur,a-o,.46,.27);for(let i=0;i<9;i++){const m=PI*(i+.5)/9;shard(i%2?f:b,px-cos(m)*62,hy+10+sin(m)*9,(20+i*5%14)*k,7,-cos(m)*.6,P.grave,out(a/.12),i,P.grave[0])}dust(f,px,hy+12,76,28,a,3153,.5)}
}});
// 冥律判決：判書在身後垂展，罪條逐行寫滿，巨大朱印當頭蓋下留下印記
const stamp=(g,x,y,R,k,p=P.lacq,sq=1)=>shape(g,x,y,[-R-1,-R*sq-1,R+1,R*sq+1],0,(u,v)=>{u/=R;v/=R*sq;const A=max(abs(u),abs(v));if(A>1)return 0;if(A>.86)return p[4];if(A>.76)return 0;const i=floor((u+.76)/.217),j=floor((v+.76)/.217);return ['1110111','1010101','1011101','0010100','1111111','1001001','1111111'][min(6,max(0,j))][min(6,max(0,i))]==='1'?p[u+v<0?5:4]:0},0,k);
add('underworld-judge-sentence',{tint:'34,18,22',paint(b,f,{a,t,px,hy,d}){
 const o=out((a+1.24)/.4),wr=clamp((a+.92)/.66),k=S((a+1.24)/.1)*(1-S((a-.44)/.22)),q=clamp((a+.15)/.15)**2,y=hy-124;if(k<.08)return;halo(b,px,hy-64,96*o,P.aur,k*.5);scroll(b,px,y,48,112,o,wr,k);
 if(wr>0&&wr<1){const c=wr*11.7,i=floor(c),e=frac(c);pen(f,px+43-i*9,y+8+e*100,.72,2.2,1)}
 if(a>-.42&&a<.3){const X=px,Y=lerp(hy-146,hy-56,q)-S((a-.06)/.2)*54,z=S((a+.42)/.14)*(1-S((a-.08)/.16)),W=30;if(z>.08){shape(f,X,Y,[-W-1,-52,W+1,13],0,(u,v)=>{const A=abs(u);if(v>4)return A<W?P.lacq[v>10?5:u<0?4:3]:0;if(v>-16)return A<W?(v>1||v<-13||A>W-3?P.aur[u<0?5:2]:P.lacq[u<-10?4:u<8?3:2]):0;if(v>-22)return A<W-7?P.aur[v<-19?5:3]:0;return hypot(u/15,(v+34)/13)<1?(hypot(u+5,v+39)<4?P.lacq[6]:P.lacq[u<-3?4:u<6?3:2]):0},P.lacq[0],z);if(q>0&&q<1)for(const s of [-1,1])ribbon(b,b,u=>[X+s*(W-6),Y-120+u*76,true],0,1,8,P.lacq,24)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.lacq,84,3160,36);stamp(b,px,hy+7,66*(1+.12*beat(a,0,.1)),k,P.lacq,.32);wave(b,px,hy+7,126,P.lacq,a,.46,.28);motes(f,3161,20,px,hy-28,56,36,a,.7,P.lacq,46)}
}});
hitting('underworld-judge',{paint(b,f,{a,t,px,hy,d}){ // 判筆點墨：判筆斜斜一捺，墨痕帶著飛白掃開
 const q=S((a+.2)/.24),k=S((a+.25)/.03)*(1-S((a-.16)/.14)),C=u=>[px+d*(50-u*92),hy-92+u*66+sin(u*TAU)*17];if(k>.08){const [x,y]=C(q);shape(f,px,hy-54,[-60,-54,60,50],0,(u,v)=>{const X=-u*d,e=(X+50)/92;if(e<0||e>q)return 0;const c=-38+e*66+sin(e*TAU)*17,W=(3+11*S(e*1.5)+5*sin(e*9))*(.7+.6*noise(e*170,30))*min(1,(1.06-e)*7),i=(v-c)/W;if(abs(i)>1)return 0;const n=noise(e*26+10,i*52+120);if(n<max(0,e-.15)*.85+max(0,a)*1.2)return 0;return P.inkk[abs(i)>.72?4:n>.66?3:n>.45?2:1]},P.inkk[5],k);for(let i=0;i<5;i++)if(q>i*.18+.1){const [X,Y]=C(i*.18+.1);drop(f,X+(i%2?9:-7),Y+(i%2?-15:17),.42+i%3*.16,P.inkk,k)}pen(f,x,y,1.05,atan2(.95,-d*.34),k)}
 if(a>=0){hit(b,f,px,hy-46,a,P.styx,40,3170,12);const r=seeded(3171);for(let i=0;i<9;i++){const m=r()*TAU,v=60+r()*90;drop(f,px+cos(m)*v*a*1.5,hy-46+sin(m)*v*a+170*a*a,.45+r()*.5,P.inkk,1-S((a-.2)/.16))}}
}});

// ======== 幽冥帝魄 ========
// 帝魄冥詔：金詔橫展於天，三道令牌先後落下，最後一面帝令重壓
add('emperor-wraith-edict',{tint:'34,24,60',paint(b,f,{a,t,px,hy,d}){
 const o=out((a+1.24)/.42),k=S((a+1.24)/.1)*(1-S((a-.46)/.22)),y=hy-126;if(k<.08)return;halo(b,px,y,92*o,P.aur,k*.6);scroll(b,px,y,17,84,o,clamp((a+1)/.5),k,P.paper,P.regal[1],false);for(let i=0;i<4;i++)lick(b,px+(i-1.5)*44*o,y-12,22,6,(i-1.5)*.2,t+i,P.ghost,k*o);
 for(const [i,[at,x,z]] of [[-.42,-50,0],[-.3,50,0],[-.18,-2,0],[0,0,1]].entries()){const h=a-at,L=z?.24:.2,q=clamp((h+L)/L)**2;if(h<-L||i===2)continue;const s=z?1.75:1.02,X=px+x,Y=lerp(y+14,hy-(z?32:16),q),K=k*(z?1-S((h-.2)/.2):1);if(q<1)for(const n of [-1,1])ribbon(b,b,u=>[X+n*9*s,Y-26*s-54*(1-u),true],0,1,7*s,i%2?P.aur:P.regal,22);tablet(z?f:x>0?f:b,X,Y,s,0,K,1-S(h/.3));if(h>=0){hit(b,f,X,Y+16,h,z?P.aur:P.regal,z?90:42,3180+i,z?40:12);dust(f,X,hy+8,z?60:24,z?24:11,h,3185+i,.4)}}
 if(a>=0){cracks(b,px,hy+8,98,out(a/.12),k,3189,P.aur);wave(b,px,hy+7,136,P.aur,a,.46,.27);wave(b,px,hy+7,104,P.regal,a-.08,.42,.27);motes(f,3190,20,px,hy-26,62,36,a,.7,P.aur,56)}
}});
// 幽冥帝臨：冥門在身後洞開，巨大的帝魄探身而出，雙掌合壓
add('emperor-wraith-charge',{tint:'6,14,34',paint(b,f,{a,t,px,hy,d}){
 const g=out((a+1.36)/.5),k=S((a+1.36)/.12)*(1-S((a-.5)/.24)),e=out((a+.78)/.5),q=S((a+.12)/.12)**1.4;if(k<.08)return;const H=132*g,W=62*g;
 shape(b,px,hy+4,[-W-13,-H-14,W+13,2],0,(u,v)=>{const A=abs(u),V=-v,R=W,top=H-W,o=(w)=>V<0?9:V<top?A/w:hypot(A,V-top)/w,E=o(R);if(V<0)return 0;if(E<.86){const n=noise(hypot(u,v+H*.5)*2.6-t*70+atan2(v+H*.5,u)*41,atan2(v+H*.5,u)/TAU*256+t*10);return n>.7?P.ghost[3]:n>.55?P.ghost[1]:P.regal[n>.35?1:0]}if(E>1.16)return 0;if(E<.91||E>1.11)return P.aur[u<0?5:3];const c=V<top?V/15:(atan2(V-top,A)*4.4+top/15);return frac(c)<.12?P.slate[0]:P.slate[u<0?4:3]},P.regal[0],k);halo(b,px,hy-60,104*g,P.ghost,k*.5);
 for(let i=0;i<6;i++){const s=i%2?1:-1;lick(b,px+s*(W+4),hy-8-i*17,24,6.5,s*.4,t+i,P.ghost,k*g)}
 if(e>.03){const Z=lerp(hy-66,hy-100,e)+q*10,z=lerp(.6,2.05,e),K=k*(1-S((a-.3)/.24));shape(b,px,Z+30*z,[-42*z,-20*z,42*z,30*z],0,(u,v)=>{u/=z;v/=z;const A=abs(u),w=(15+24*clamp((v+18)/26)**.55)*(1-.05*sin(v*.5+t*5));if(v<-17||v>27||A>w)return 0;if(A<4+v*.12)return P.aur[A<1.4?5:3];if(abs(A-w+3)<1.4)return P.aur[4];const c=sin(A*(.62-v*.006)+sin(v*.12)*.8);return v>21+sin(u*.6+t*8)*2?P.ghost[c>0?4:3]:c>.72?P.regal[4]:c>.1?P.regal[3]:c>-.6?P.regal[2]:P.regal[1]},P.regal[0],K);skull(b,px,Z,z*.98,.2+.7*S((a+.3)/.16),P.ghost,K);crown(b,px,Z-10.5*z,z*.64,K);
  for(const s of [-1,1]){const X=px+s*lerp(78,34,q),Y=lerp(hy-84,hy-22,q);boneHand(s*d>0?b:f,X,Y,1.55*e,s*-lerp(.2,1.15,q),.25+.5*q,K)}}
 if(a>=0){hit(b,f,px,hy-40,a,P.ghost,100,3200,46);cracks(b,px,hy+8,116,out(a/.12),k,3201,P.ghost);for(const o of [0,.1])wave(b,px,hy+7,150,o?P.regal:P.ghost,a-o,.5,.27);ring(b,f,px,hy+6,10,66,46,a,0,k,P.ghost);dust(f,px,hy+12,82,28,a,3202,.5)}
}});
// 帝意冥障：沉黑冥氣在帝魄身前立成一面高牆，牆面緩緩流動
add('emperor-wraith-barrier',{tint:'14,12,40',ward:'shield',paint(b,f,{a,t,px,hy,m,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0,g=held?1:out((a+.92)/.8);if(k<.08||g<.03)return;const X=px+m*lerp(50,56,low),H=lerp(108,96,low)*g,W=26,Y=hy+12;
 if(!held&&a<-.08)for(let i=0;i<10;i++){const u=frac(a*1.5+i/10),n=i*2.4;ribbon(b,f,v=>[lerp(px-m*70*cos(n),X,v),lerp(hy+10+sin(n)*18,hy-H*.6*u,v)-sin(v*PI)*30,sin(n)>0],max(0,u-.4),u,6,tint(i%2?P.regal:P.wraith,1-S((a+.3)/.22)),24)}
 halo(b,X,hy-46,72*g,P.ghost,k*(held?.35:.6));shape(f,X,Y,[-W-6,-H-14,W+6,5],0,(u,v)=>{const V=-v,e=V/H,s=(u*m)*.32,Q=V+s,top=H-7+8*(noise(u*3+t*26,40)-.5)+5*sin(u*.2+t*2),w=W*(1-.1*sin(e*PI))+2*sin(V*.09-t*2.2);if(Q<0||Q>top||abs(u)>w)return 0;const E=min(w-abs(u),top-Q);if(E<1.6)return P.ghost[5];if(E<3.6)return P.ghost[2];const n=noise(u*2.2+sin(V*.06+t)*12+60,V*1.25-t*22),z=noise(u*4+130,V*2.6-t*46);return z>.74&&n>.45?P.ghost[2]:n>.6?P.regal[3]:n>.42?P.regal[2]:P.regal[1]},P.regal[0],k*(held?.84:.95));
 const cy=hy-H*.5,z=held?.92:1.05*out((a+.12)/.16);if(z>.1)crown(f,X,Y-H+7,z,k);for(let i=0;i<5;i++)lick(f,X+(i-2)*11,Y+2+(2-abs(i-2)),lerp(26,17,low)*g,6,(i-2)*.1,t+i,P.ghost,k);
 if(a>=0&&a<.6){flare(b,X,cy,82,P.ghost,a,6,.24);wave(b,px,hy+7,128,P.regal,a,.46,.27);dust(b,X,Y,38,16,a,3210,.4);sparks(f,3211,28,X,cy,a,180,P.ghost,60,.42)}
}});
// 冥皇裁決：五柄帝刃依序插落四周，斬印烙在身上；降攻期間五刃留守腳邊
add('emperor-wraith-judgment',{tint:'40,10,34',ward:'zone',paint(b,f,{a,t,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0;if(k<.08)return;const R=60,V=[[-1,-.1],[1,-.1],[-.62,.9],[.62,.9],[0,-1]];if(held||a>0)shape(b,px,hy+6,[-R-14,-R*.33,R+14,R*.33],0,(u,v)=>{const e=hypot(u,v/.3)/(R+12);return e>1?0:e>.93?P.lacq[4]:noise(u*2+t*12,v*8)>.6?P.regal[2]:P.regal[1]},0,k*(held?.45:.65));
 for(const [i,[u,v]] of V.entries()){const at=-.6+i*.13,h=held?1:a-at,x=px+u*R,Y=hy+7+v*R*.27,G=v>0?f:b;if(h<-.3)continue;const q=clamp((h+.13)/.13)**2,L=lerp(74,40,low),y0=lerp(hy-86-(i===4?16:0),Y,q),K=k*S((h+.3)/.12);if(q<1&&h>-.13)ribbon(b,b,e=>[x,y0-L-50*(1-e),true],0,1,9,P.regal,20);blade(G,x,y0+(q>=1?7:0),L,PI+(q>=1?u*.13:0),i===4?P.aur:P.regal,K,held?1.02:1.15);if(q>=1)lick(G,x,Y+3,lerp(26,15,low),6.5,0,t+i,P.wraith,K);if(!held&&h>=0){flare(f,x,Y-6,38,P.wraith,h,i,.2);dust(b,x,Y,20,9,h,3220+i,.32)}}
 if(a>=0&&!held){hit(b,f,px,hy-46,a,P.lacq,82,3226,36);const z=1-S((a-.26)/.22);for(let i=0;i<5;i++){const g=out((a-i*.018)/.08),n=-1.15+i*.58;if(z>.08&&g>.05)tube(f,u=>[px+cos(n)*(u-.5)*108*g,hy-46+sin(n)*(u-.5)*76*g],u=>max(.6,2.9*sin(PI*min(1,u*.94+.03))),i%2?P.wraith:P.lacq,z)}wave(b,px,hy+7,128,P.lacq,a,.46,.27)}
}});
// 帝魄復生：九盞魂火盤旋歸體，帝冠自天落回，青焰沖天
add('emperor-wraith-revive',{tint:'8,30,40',paint(b,f,{a,t,px,hy}){
 const k=1-S((a-.52)/.24),puls=max(beat(a,-.62,.16),beat(a,-.3,.16));if(k<.08)return;halo(b,px,hy-50,(60+20*puls)*S((a+1.4)/.4),P.ghost,k*(.6+.4*puls));
 for(let i=0;i<9;i++){const q=clamp((a+1.4-i*.05)/(1.0)),e=S(q),m=i/9*TAU+e*6.6,R=lerp(118,5,e*e),x=px+cos(m)*R,y=lerp(hy-16-(i%3)*34,hy-52,e)+sin(m)*R*.3,z=sin(m)>0;if(q<=0||q>=1)continue;wisp(z?f:b,z?f:b,x,y,.72*(1-e*.45),-sin(m),cos(m)*.35-.35,t+i,i%3?P.ghost:P.wraith,S(q*7))}
 for(let i=0;i<10;i++){const m=i/10*TAU+t*.6,z=sin(m)>0,g=S((a+.9)/.6);lick(z?f:b,px+cos(m)*48,hy+7+sin(m)*13,(22+i%3*8)*g*(a>0?1.5:1),7.5,cos(m)*-.15,t+i*.7,i%2?P.ghost:P.wraith,k)}
 const c=S((a+.5)/.5);if(c>.02){const Y=lerp(hy-124,hy-86,c),K=k*(1-S((a-.12)/.2));halo(b,px,Y-8,40,P.aur,K*c);crown(f,px,Y,.95,K*S(c*3))}
 if(a>=0){for(const [x,H,p] of [[-30,92,P.wraith],[30,96,P.wraith],[-13,128,P.ghost],[14,134,P.ghost]])lick(b,px+x,hy+8,H*out(a/.14)*(1-S((a-.36)/.3)*.6),17,x*.005,t+x,p,k);flare(b,px,hy-54,88,P.ghost,a,4,.26);for(const o of [0,.12])wave(b,px,hy+7,140,o?P.aur:P.ghost,a-o,.5,.27);sparks(f,3230,40,px,hy-50,a,220,P.ghost,-30,.5);motes(f,3231,24,px,hy-30,56,34,a,.86,P.aur,78)}
}});
hitting('emperor-wraith',{paint(b,f,{a,t,px,hy,d}){ // 冥燈墜火：青銅燈盞傾翻，冥火沿弧線潑落
 const tp=S((a+.24)/.14),k=S((a+.26)/.04)*(1-S((a-.13)/.14)),X=px+d*46,Y=hy-108;if(k>.08){for(let i=0;i<5;i++){const q=clamp((a+.17-i*.022)/.15);if(q<=0||q>=1)continue;const x=lerp(X-d*14,px,q),y=lerp(Y,hy-44,q*q);lick(f,x,y,(30-i*2),9,aim(d*.75,-.8*q-.2),t+i,P.ghost,k);ball(f,x,y,6-i*.6,P.ghost,k)}for(let i=0;i<5;i++)lick(b,X-d*8+(i-2)*8,Y-3,24-abs(i-2)*4,6.5,(i-2)*.2-d*tp*.7,t+i,P.ghost,k);shape(f,X,Y,[-25,-10,25,27],-d*tp*.72,(u,v)=>{const A=abs(u);if(v<-5&&v>-9)return A<22?P.aur[u<0?6:4]:0;if(v>=-5&&v<11)return A<21*sqrt(1-((v+5)/17)**2)?(abs(v-1)<1?P.aur[1]:A<4&&v>1?P.ghost[4]:P.aur[u<-7?5:u<6?4:2]):0;if(v>=11&&v<20)return A<3.4?P.aur[3]:0;return v>=20&&v<25&&A<10?P.aur[u<0?4:2]:0},P.aur[0],k)}
 if(a>=0){hit(b,f,px,hy-44,a,P.ghost,46,3240,16);ring(b,f,px,hy+4,6,30,26,a,0,1-S((a-.16)/.16),P.ghost)}
}});

// ======== 幽火遊魂 ========
// 幽火飛襲：三團帶著空眼的幽火分走上、中、下三路，繞身合擊
add('ghostflame-wisp-bolt',{tint:'6,28,36',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-46,k=1-S((a-.4)/.22);for(let i=0;i<3;i++){const at=i*-.05,n=(i-1),C=u=>[lerp(sx-d*30,px+d*n*n*4,u)-d*sin(u*PI)*(i===1?-10:18)*0,lerp(sy-52+n*22,y,u)+sin(u*PI)*n*52+sin(u*TAU)*(i===1?20:0)],g=S((a+.84-i*.08)/.18),h=a-at,q=clamp((h+.44)/.44)**1.35;if(g<=0||h>.02)continue;const [x,Y]=C(q),[X,Z]=C(min(1,q+.03));if(q>0)for(const s of [0,1])ribbon(b,b,u=>{const c=C(u*q);return [c[0],c[1]+(s?5:-5)*sin(u*11+t*9),true]},max(0,1-.34/q),1,s?6:10,i===1?P.wraith:P.ghost,40);halo(b,x,Y,32,i===1?P.wraith:P.ghost,.8);wisp(b,f,x,Y,1.05*g,q>0?X-x-d*.01:0,q>0?Z-Y:1,t+i,i===1?P.wraith:P.ghost,1)}
 for(let i=0;i<3;i++){const h=a+i*.05;if(h>=0)hit(b,f,px+d*(i-1)*9,y+(i-1)*17,h,i===1?P.wraith:P.ghost,i?46:80,3250+i,i?16:34)}if(a>=0){ring(b,f,px,hy+5,9,44,44,a,0,k,P.ghost);wave(b,px,hy+6,106,P.ghost,a,.42,.26);embers(f,3254,10,px,hy-20,44,62,a,k)}
}});
hitting('ghostflame-wisp',{paint(b,f,{a,t,px,hy,d}){ // 幽掌拂魂：青焰凝成的五指由側面掠過
 const q=S((a+.24)/.36),k=S((a+.25)/.04)*(1-S((a-.13)/.16)),X=px+d*lerp(72,-34,q),Y=hy-50-sin(q*PI)*9,n=-d*lerp(.5,1.35,q);if(k>.08){halo(b,X,Y,46,P.ghost,k*.8);const c=cos(n),s=sin(n);for(let i=0;i<5;i++){const o=(i-2)*.17-(i===0?.42:0),u=(i-2)*7.2;lick(f,X+c*u-s*-5,Y+s*u+c*-5,[36,54,62,56,44][i],5.6,n+o,t+i*.6,P.ghost,k)}shape(f,X,Y,[-19,-13,19,17],n,(u,v)=>{const e=hypot(u/17,(v-1)/12.5)+(noise(u*4+t*60,v*4)-.5)*.3;return e<1?P.ghost[e<.35?6:e<.62?5:e<.85?4:3]:0},P.ghost[0],k);for(let i=0;i<3;i++)lick(b,X-s*-8,Y+c*8,44,9,n+PI+(i-1)*.4,t+i,P.wraith,k);for(let i=0;i<3;i++)ribbon(b,b,u=>[X+d*(70-u*60),Y-18+i*17+sin(u*6+i)*4,true],0,1,6,P.ghost,24)}
 if(a>=0){hit(b,f,px,hy-46,a,P.ghost,40,3260,12);embers(f,3261,7,px,hy-24,34,46,a,1-S((a-.24)/.16))}
}});

// ======== 斷魂無常 ========
// 斷魂鐮斬：紫月浮起，巨鐮由身後勾回，魂影隨刃扯出
add('soul-reaper-scythe',{tint:'24,10,50',foe:a=>[1,2].map(i=>({dx:i*.36,k:(.5-i*.15)*env(a,-.34,.04,.18),color:'rgba(150,90,250,.65)'})),paint(b,f,{a,t,px,hy,d}){
 const y=hy-48,m=S((a+1)/.4),k=S((a+1)/.12)*(1-S((a-.46)/.22)),q=S((a+.15)/.27);if(k<.08)return;halo(b,px,hy-72,86*m,P.wraith,k*.7);shape(b,px,hy-72,[-53,-53,53,53],0,(u,v)=>{u*=d;const e=hypot(u,v),i=hypot(u+20,v+7);if(e>50*m||i<43*m)return 0;return P.wraith[e>47*m?6:noise(u*2+70,v*2)>.6?4:5]},P.wraith[1],k*.9);
 const n=lerp(-2.35,.95,q)*d,z=S((a+.5)/.2)*(1-S((a-.24)/.18)),X=px+d*lerp(26,20,q),Y=y+4;if(z>.08){if(q>.03)for(const [R,w,p] of [[62,16,P.wraith],[48,9,P.raven]])shape(b,X,Y,[-R-2,-R-2,R+2,R+2],0,(u,v)=>{const e=hypot(u,v),A=(atan2(v,u*d)+PI*2.5)%TAU,c=(n*d+PI*2.5-.7+TAU)%TAU,D=(c-A+TAU)%TAU;const T=D/2.3;if(T>1)return 0;const i=(R-e)/(w*(1-T));return i<0||i>1?0:p[i<.2?6:i<.55?4:3]},p[0],z);scythe(f,X,Y,1.28,n,d,P.wraith,z)}
 if(a>=0){hit(b,f,px,y,a,P.wraith,82,3270,36);lens(f,px,y,104,10,P.wraith,a,.2,d*-.5);wave(b,px,hy+6,112,P.wraith,a,.44,.26);const e=S((a-.05)/.42),v=S((a-.03)/.08)*(1-S((a-.4)/.14));if(v>.08){const x=px+d*e*84,Y2=y+10-e*34;for(let i=0;i<4;i++)ribbon(b,b,u=>[lerp(px,x,u)+sin(u*8+i*2)*4,lerp(y+(i-1.5)*11,Y2,u),true],0,1,4,P.ghost,30);ghostly(f,x,Y2,1.35,v,P.ghost,t,d*.3)}}
}});
// 無常封魂：黑白兩道長符由左右飛來，在胸前交疊封住，小符繞身貼滿
const mourning=(g,x,y,s,an,dark,k)=>{const p=dark?P.inkk:P.bone,c=dark?P.bone[5]:P.inkk[1];shape(g,x,y,[-14*s,-41*s,14*s,41*s],an,(u,v)=>{u/=s;v/=s;const A=abs(u);if(A>12.5||abs(v)>39)return 0;if(A>10.6||abs(v)>37)return dark?P.wraith[4]:P.aur[3];if(A>9&&A<10||abs(abs(v)-35)<.6)return c;if(v<-19){const e=hypot(u,v+27);if(e<6.4&&e>4.8||e<1.8)return c}else if(v<22){if(abs(u-sin(v*.42)*5)<1.4||A<6.5&&abs(((v+40)%10)-5)<.8)return c}else if(hypot(u,v-28)<4.6&&hypot(u,v-28)>2.6||A<.9)return c;return p[dark?(u<0?2:1):(u<-3?6:u<5?5:4)]},p[0],k)};
add('soul-reaper-seal',{tint:'20,18,34',paint(b,f,{a,t,px,hy,d}){
 const y=hy-48,k=1-S((a-.42)/.22);if(k<.08||a<-1.15)return;for(let i=0;i<8;i++){const h=out((a+1.1-i*.06)/.2),cl=S((a+.24)/.24),m=i/8*TAU+a*3.4,z=sin(m)>0,R=lerp(84,44,cl);mourning(z?f:b,px+cos(m)*R,hy-30-(i%2)*34+sin(m)*R*.24,.36*h,cos(m)*.2,i%2,k)}
 for(const [i,s] of [-1,1].entries()){const q=S((a+.42-i*.06)/.36),g=S((a+.7)/.2),K=k*(a>0?1-S((a-.12)/.2):1);if(g>.05&&K>.08){const X=px+s*lerp(112,0,q),Y=y-lerp(22,0,q);if(q>.05&&q<.99)for(const o of [-20,20])ribbon(b,b,u=>[X+s*(66-u*66),Y+o,true],0,1,6,i?P.bone:P.wraith,20);mourning(f,X,Y,1.12*g,s*lerp(.1,.62,q)+(1-q)*s*2.2,i===0,K)}}
 if(a>=0){hit(b,f,px,y,a,P.bone,80,3280,34);wave(b,px,hy+6,116,P.wraith,a,.44,.26);const z=S((a-.12)/.08)*(1-S((a-.5)/.16));if(z>.08)ghostly(b,px,y-16,1.5,z*.8,P.ghost,t);for(const s of [-1,1])lens(f,px,y,92,8,s>0?P.bone:P.wraith,a,.22,s*.95);motes(f,3281,16,px,hy-30,48,34,a,.7,P.wraith,44)}
}});
hitting('soul-reaper',{paint(b,f,{a,t,px,hy,d}){ // 引魂燈擺：冥燈懸鏈盪出一道弧，燈穗拖著紫光
 const q=S((a+.24)/.3),k=S((a+.25)/.03)*(1-S((a-.14)/.15)),X=px+d*52,Y=hy-122,n=lerp(-1.0,.82,q)*d*1,R=82,T=m=>[X-sin(m)*R,Y+cos(m)*R];if(k>.08){const [x,y]=T(n);ribbon(b,f,u=>{const [x1,y1]=T(lerp(n-d*1.5*min(1,q*1.4),n,u));return [x1,y1,true]},0,1,13,P.wraith,40);chain(f,X,Y,x+sin(n)*20,y-cos(n)*20,0,P.aur,k);halo(b,x,y,42,P.wraith,k);lamp(f,x,y,1.22,n,t,k)}
 if(a>=0){hit(b,f,px,hy-48,a,P.wraith,44,3290,14);embers(f,3291,6,px,hy-24,34,44,a,1-S((a-.24)/.16),P.wraith)}
}});

// ======== 腐骨骷髏 ========
const boneSword=(g,x,y,L,an,k=1)=>shape(g,x,y,[-10,-L,10,20],an,(u,v)=>{const e=-v/L;if(v>0)return v<5?abs(u)<9-abs(v-2)?P.bone[u<0?5:3]:0:v<16&&abs(u)<2.4?(floor(v/2)%2?P.gore[3]:P.gore[2]):hypot(u,v-17)<3?P.bone[4]:0;if(e>1)return 0;const w=(6.6-e*1.2)*min(1,(1-e)*5)-(noise(v*5,u>0?20:70)>.66?2:0);if(abs(u)>w)return 0;if(noise(u*7+30,v*4)>.7)return P.rot[u<0?4:3];return P.bone[abs(u)<.8?2:u<-w*.4?6:u<w*.4?5:3]},P.bone[0],k);
// 腐骨斬：缺口骨刃斜劈而下，綠鏽般的腐氣沿刀痕滴落侵蝕
add('rotted-skeleton-slash',{tint:'20,30,14',foe:a=>[1,2].map(i=>({dx:i*.3,k:(.5-i*.15)*env(a,-.36,.02,.16),color:'rgba(150,180,70,.6)'})),paint(b,f,{a,t,px,hy,d}){
 const y=hy-46,q=S((a+.12)/.18),k=1-S((a-.42)/.22),z=S((a+.5)/.16)*(1-S((a-.14)/.18)),X=px+d*46,Y=hy-34,n=d*lerp(.72,-1.95,q);if(a<0)halo(b,X,Y-46,50*S((a+.6)/.3),P.rot,.7);
 if(q>.02&&a<.26)shape(f,X,Y,[-94,-94,94,94],0,(u,v)=>{const e=hypot(u,v),A=atan2(u*d,-v),T=(.72-A)/(.72-n*d);if(T<0||T>1)return 0;const w=30*T**.8*sin(PI*min(1,T*.5+.5))**.2,i=(92-e)/w;if(i<0||i>1||i>.2&&noise(A*70+300,e*3)<(1-T)*.45+i*.5+S((a-.06)/.2)*.7)return 0;return i<.2?P.rib[6]:P.rot[i<.42?4:i<.7?3:1]},P.rot[0],1-S((a-.1)/.16));if(z>.08)boneSword(f,X,Y,92,n,z);
 if(a>=0){hit(b,f,px,y,a,P.rot,74,3300,30);const g=out(a/.08);tube(f,u=>[px+d*(38-u*78*g),y-40+u*78*g],u=>max(.6,3.2*sin(PI*min(1,u*.94+.03))),P.rib,k);for(let i=0;i<7;i++){const u=(i+.7)/7.6,h=max(0,a-.08-i*.012);drop(f,px+d*(38-u*78),min(hy+4,y-40+u*78+8+h*h*330),.7*S(h/.06),P.rot,k)}shape(b,px,hy+7,[-50,-14,50,14],0,(u,v)=>{const m=atan2(v,u),e=hypot(u/46,v/12)/(S((a-.1)/.2)*(.82+.22*sin(m*5+2)));return e>1?0:P.rot[e>.86?5:noise(u*3+t*30,v*8)>.62?4:3]},P.rot[1],k);const r=seeded(3301);for(let i=0;i<9;i++){const m=r()*TAU,v=80+r()*110,e=1-exp(-4*a);bone(i%2?f:b,px+cos(m)*v*e*.4,y+sin(m)*v*e*.28+170*a*a,8+r()*8,2.2,m+a*10,k)}wave(b,px,hy+6,98,P.rot,a,.42,.26)}
}});
hitting('rotted-skeleton',{paint(b,f,{a,t,px,hy,d}){ // 腐骨肘擊：屈起的骨肘直頂過來，碎骨四濺
 const q=S((a+.14)/.14)**1.3,k=S((a+.25)/.03)*(1-S((a-.14)/.14)),X=px+d*(lerp(74,14,q)+22*S((a-.03)/.14)),Y=hy-48;if(k>.08){for(let i=0;i<3;i++)ribbon(b,b,u=>[X+d*(72-u*56),Y-13+i*13,true],0,1,6,i===1?P.bone:P.rot,24);bone(b,X+d*25,Y-19,52,5.6,d*1.02,k);bone(f,X+d*23,Y+21,50,5.2,-d*1.1+PI,k);bone(f,X+d*31,Y+13,42,3.6,-d*1.1+PI,k);shape(f,X,Y,[-13,-13,13,13],0,(u,v)=>{const x=u*d,e=min(hypot((x+3)/8.5,(v+4)/7.5),hypot((x+2)/8.5,(v-5)/7),hypot((x-5)/8,v/8));return e<1?P.rib[abs(v-.5)<.8&&x<0?1:u+v<-6?6:u+v<3?5:3]:0},P.rib[0],k)}
 if(a>=0){hit(b,f,px,Y,a,P.bone,44,3310,16);const r=seeded(3311);for(let i=0;i<7;i++){const m=r()*TAU,v=90+r()*90;bone(f,px+cos(m)*v*a*1.3,Y+sin(m)*v*a+170*a*a,7+r()*6,2,m+a*12,1-S((a-.2)/.16))}}
}});

// ======== 鎖魂骨犬 ========
// 犬首骨：側面，朝 -d；o 為張口
const houndSkull=(g,x,y,s,an,o,m,k=1)=>shape(g,x,y,[-40*s,-26*s,40*s,34*s],an,(u,v)=>{u=u*m/s;v/=s;const J=o*max(0,-u+8)*.52,E=(u+36)/50,p=P.rib,n=(noise(u*3+80,v*3)-.5)*5;
 if(hypot((u-3)/4.6,(v+6)/3.8)<1&&v>-9+max(0,u-1)*-.2)return hypot(u-2,v+5.6)<1.7?P.wraith[6]:hypot(u-2.4,v+5.6)<2.8?P.wraith[4]:p[0];
 if(u>9&&v<-8&&v>-26&&abs(u-13-(-v-8)*.42)<4.6*(1-(-v-8)/18))return p[u-v*.4<24?5:3];
 if(hypot((u-10)/13,(v+5)/12)<1)return abs(hypot(u-13,v+1)-6)<.9?p[2]:p[v+n<-11?6:v+n<-4?5:v+n<2?4:3];
 if(u<8&&u>-36){const top=-9+E*-3+(u<-28?(-28-u)*.8:0),bot=3-J*.2;if(v>top&&v<bot)return hypot((u+30)/2.6,(v+4)/1.6)<1?p[0]:u>-22&&abs(v-top-7-sin(u*.3))<.7?p[2]:p[v+n*.5<top+3?6:v+n*.5<top+7?5:3];const T=((u+36)%6)/6,H=(u<-26&&u>-32?13:6.5)*(1-abs(T-.5)*2);if(v>=bot&&v<bot+H)return P.bone[6];const l=6+J;if(v<l&&v>l-H*.85)return P.bone[6];if(v>=l&&v<l+6.6-max(0,-u-20)*.2)return p[v<l+2?5:3];if(o>.2&&v>=bot&&v<l&&u>-10)return P.gore[u>0?1:2]}
 return u>=6&&u<16&&v>=3&&v<12+J*.4?p[3]:0},P.rib[0],k);
// 鎖魂撕咬：巨犬骨首拖著斷鏈撲咬，咬住後往旁一扯，撕出三道魂痕
add('chain-bone-hound-rend',{tint:'24,14,44',foe:a=>[1,2,3].map(i=>({dx:i*.32,k:(.55-i*.13)*env(a,-.4,.02,.16),color:i%2?'rgba(140,90,250,.7)':'rgba(90,60,140,.7)'})),paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-48,q=S((a+.2)/.18),bt=S((a+.05)/.06),pl=S((a-.05)/.18),k=S((a+.42)/.12)*(1-S((a-.24)/.18)),X=px+d*(lerp(92,14,q)+pl*46),Y=y-lerp(24,0,q)-pl*8;if(k>.08){for(const s of [-1,1])chain(s>0?f:b,X+d*20,Y+8,lerp(sx,px+d*150,q),sy-22+s*12,s*18+sin(t*22+s)*7*(1-pl),P.void,k,1.25);for(let i=0;i<6;i++)lick(b,X+d*(8+i*8),Y-12+i*2,34-i*2,8,d*(.7+i*.1),t+i*.7,P.wraith,k);houndSkull(f,X,Y,1.5,-d*lerp(.3,0,bt)+d*pl*.35,lerp(1.15,.05,bt),d,k)}
 if(a>=0){const K=1-S((a-.4)/.22);hit(b,f,px,y,a,P.wraith,76,3320,32);for(let i=0;i<3;i++){const g=out((a-.05-i*.02)/.13);if(g>.05)tube(f,u=>[px+d*(-36+u*82*g),y-20+i*20-sin(u*PI)*9+u*12*g],u=>max(.6,2.7*sin(PI*min(1,u*.93+.04))),P.gore,K)}const r=seeded(3321);for(let i=0;i<7;i++){const m=r()*TAU,v=80+r()*90;chain(f,px+cos(m)*v*a,y+sin(m)*v*a*.7+180*a*a,px+cos(m)*v*a+9*cos(m+a*9),y+sin(m)*v*a*.7+180*a*a+9*sin(m+a*9),0,P.void,K,1.1)}wave(b,px,hy+6,102,P.wraith,a,.42,.26);dust(b,px+d*30,hy+8,44,16,a,3322,.4)}
}});
hitting('chain-bone-hound',{paint(b,f,{a,t,px,hy,d}){ // 骨犬甩鏈：頸鏈橫甩，末端鐵環打中後回扣
 const q=S((a+.2)/.2),k=S((a+.25)/.03)*(1-S((a-.15)/.14)),X0=px+d*98,Y0=hy-46,bk=S((a-.03)/.14),X=lerp(X0,px-d*4,q)+d*bk*34,Y=hy-lerp(104,48,q)-bk*12;if(k>.08){ribbon(b,b,u=>[lerp(X0,X,u),lerp(Y0-20,Y,u)-sin(u*PI)*44*(1-q*.6),true],0,1,13,P.wraith,36);chain(f,X0,Y0,X,Y,-44*(1-S((a+.05)/.06))+bk*26,P.void,k,1.5);shape(f,X,Y,[-20,-15,20,17],d*-.35,(u,v)=>{const x=u*d;if(x>11&&x<18&&abs(v)<4.5)return P.aur[v<-1?5:3];const o=hypot(u/15,v/12),n=hypot(u/9.5,(v+2.5)/5.6);if(o>1)return 0;if(n<1)return 0;return v>2.5?P.void[abs(u)>12?2:v<5?5:v<8?4:3]:P.void[n<1.3?1:v<-8?5:3]},P.void[0],k)}
 if(a>=0){hit(b,f,px,hy-48,a,P.wraith,42,3330,14)}
}});

// ======== 陰煞夜叉 ========
// 陰煞夜叉戟：三叉戟平刺貫身，三道陰煞戟影先後透出
add('yinsha-yaksha-strike',{tint:'16,16,52',foe:a=>[1,2].map(i=>({dx:i*.34,k:(.55-i*.16)*env(a,-.32,.02,.16),color:'rgba(80,110,230,.7)'})),paint(b,f,{a,t,px,hy,d}){
 const y=hy-48,q=S((a+.1)/.1),k=S((a+.6)/.14)*(1-S((a-.32)/.2)),an=d>0?PI:0,X=px+d*(lerp(84,-34,q)+S((a-.1)/.3)*30+(a<-.1?12*S((a+.4)/.28):0));if(k<.08)return;if(a<-.1){halo(b,X,y,46,P.raven,.8);gather(f,X,y,a+.6,.48,P.wraith,3340,30,60);for(let i=0;i<3;i++){const h=a+.52-i*.1;if(h>0)lick(b,X+d*8,y+(i-1)*17,28*S(h/.1),6.5,d*1.35,t+i,P.wraith,1)}}
 for(let i=0;i<3;i++){const h=a+.03-i*.05,z=S((h)/.07),K=(1-S((h-.1)/.2))*.75;if(i!==1&&h>0&&K>.08)trident(b,px-d*lerp(-50,72,z),y+(i?26:-26),104,an+(i?-1:1)*d*.12,P.wraith,K,1.35)}if(q>.05&&a<.2)for(let i=0;i<3;i++)ribbon(b,b,u=>[X+d*(130-u*118),y+(i-1)*17+sin(u*9+t*16)*2,true],0,1,8,i===1?P.raven:P.wraith,34);trident(f,X,y,160,an,P.aur,k,1.7);
 if(a>=0){for(let i=0;i<3;i++){hit(b,f,px-d*8,y+[0,-22,22][i],a-i*.05,i?P.wraith:P.raven,i?44:78,3341+i,i?14:32);lens(f,px-d*36,y+[0,-22,22][i],112-i*12,7,i?P.wraith:P.styx,a-i*.05,.2)}wave(b,px,hy+6,106,P.wraith,a,.42,.26);embers(f,3345,9,px,hy-22,44,56,a,1-S((a-.36)/.2),P.wraith)}
}});
hitting('yinsha-yaksha',{paint(b,f,{a,t,px,hy,d}){ // 夜叉踢煞：尖甲戰靴由下往上踢起，紫煞拖成一彎
 const q=S((a+.2)/.24),k=S((a+.25)/.03)*(1-S((a-.14)/.15)),PX=px+d*62,PY=hy-66,m=lerp(1.45,-.12,q),R=70,X=PX-d*cos(m)*R,Y=PY+sin(m)*R;if(k>.08){shape(b,PX,PY,[-R-14,-R-14,R+14,R+14],0,(u,v)=>{const e=hypot(u,v),A=atan2(v,-u*d),T=(1.5-A)/(1.5-m+.01);if(T<0||T>1)return 0;const w=23*T,i=(R+11-e)/w;return i<0||i>1||noise(A*150+200,e*4)<(1-T)*.5?0:P.wraith[i<.16?6:i<.5?5:i<.8?3:2]},P.wraith[0],k);tube(f,u=>[lerp(PX-d*6,X+d*7,u),lerp(PY,Y,u)],u=>(3+6.5*min(1,u*2.6))*(1-u*.24),P.raven,k);for(const u of [.42,.66])ball(f,lerp(PX-d*6,X+d*7,u),lerp(PY,Y,u),u<.5?7:4,P.aur,k);shape(f,X,Y,[-46,-12,46,26],d*(PI/2-m),(u,v)=>{u=u*d+13;v-=10;if(u>8&&u<18&&v<-4&&v>-18)return P.aur[v<-15?5:3];if(u<-10&&u>-30&&abs(v-3+(-u-10)*.42)<6*(1+(u+10)/20))return P.aur[v<0?6:4];if(u>-14&&u<17&&v>-6&&v<11){if(v>8)return P.char[2];if(abs(u+4)<1.2||abs(u-6)<1.2)return P.aur[5];return P.raven[v<-1?5:v<4?4:3]}return u>=17&&u<23&&abs(v-4)<3?P.aur[3]:0},P.raven[0],k)}
 if(a>=0){hit(b,f,px+d*4,hy-52,a,P.wraith,44,3350,16);embers(f,3351,6,px,hy-24,32,44,a,1-S((a-.24)/.16),P.wraith)}
}});

// ---- 接回怪物路由 ----
const host=id=>root.PixelNetherArt?.route(id)||root.PixelVermilionArt?.route(id);
let warded=-1e9;
function mount(id,route,art){
 if(!route)return;const paint=art.paint;if(art.ward==='shield')art.paint=(b,f,A)=>{warded=performance.now();paint(b,f,A)};
 F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id;
}
for(const id in SKILL)mount(id,host(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 軍令與冥障本身就是護盾，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&key==='shield'&&performance.now()-warded<120||owns.call(F,id,key);
Object.assign(F.kit,{skull,bone,boneHand,ghostly,blade,scythe,trident,scroll,lamp,crown,wisp});
})(window);
