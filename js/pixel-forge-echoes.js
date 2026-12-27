// 像素版特效 P14（一）：修煉之地五種殘影的 15 招技能與 5 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.surf)return;
const {tint,P,S,clamp,hex,seeded,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,chain,gather,flare,skull,ghostly,boneHand,eye,curl,rays}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.linen=pal('1c2018 3c4030 6c6c4c a09c74 ccc8a0 ece8cc fffef0');
P.grudge=pal('04161c 08303c 0c5460 148c90 3cc8c0 98f0e0 f0fffa');
P.wrath=pal('200810 5c0c18 a01c1c dc3c20 f87c30 fcc060 fff4c8');
P.dread=pal('080c14 101c28 1c3440 2c5458 4c8884 90c8bc e0f8f0');
P.gloom=pal('100a1c 241834 40285c 68448c 9470bc c8a8e4 f4e8ff');
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1});return art};
const SKILL={},NORMAL={},add=(id,tone,paint)=>SKILL['dungeon-'+id]=wrap({tint:tone,paint}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});

// ======== 共用圖形 ========
const soft=p=>[p[0],p[1],p[2],p[2],p[3],p[3],p[4]];
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w);
const hit=(b,f,x,y,h,p,r,seed,n=22)=>slam(b,f,x,y,h,p,r,seed,n);
// 兜帽魂：斗篷上身、幽火雙眼，下襬散成布條；op 為雙臂張開
const shade=(g,x,y,s,k,p,e,t,lean=0,cl=P.linen)=>shape(g,x,y,[-34*s,-46*s,34*s,50*s],lean,(u,v)=>{u/=s;v/=s;const q=clamp((v+6)/54);u-=sin(v*.12-t*8)*q*7;const A=abs(u),h=hypot(u/15,(v+24)/19);
 if(v<-14&&h<1){const c=hypot(u/9.6,(v+21)/12.6);if(c<1)return hypot((A-4)/2.6,(v+22-A*.2)/1.7)<1?e[6]:hypot((A-4)/3.8,(v+22)/2.8)<1?e[4]:cl[0];return cl[h>.9?2:u<-5?5:u<6?4:3]}
 if(v<-14)return 0;const w=v<4?13+(v+14)*.55:23-(v-4)*.12;if(A>w)return 0;const tail=mod(u+30,11),L=30+sin(floor((u+30)/11)*2.3)*13;if(v>L-abs(tail-5.5)*2.4)return v<L+6-abs(tail-5.5)*2.6?e[3]:0;if(tail<1.4&&v>4)return cl[1];return A<2.2&&v>-10?e[4]:cl[tail<5?(u<0?5:4):(u<4?3:2)]},cl[0],k);
// 鎖環手銬
const cuff=(b,f,x,y,r,sq,k)=>{for(const z of [0,1])shape(z?f:b,x,y,[-r-4,-r*sq-6,r+4,r*sq+6],0,(u,v)=>{if(z?v<0:v>=0)return 0;const e=hypot(u,v/sq);return abs(e-r)<4.6?P.aur[abs(e-r)<1.3?6:u<-r*.3?4:u<r*.4?3:2]:0},P.aur[0],k)};
// 拳頭：指節朝 an 方向，四節指背加拇指
const fist=(g,x,y,s,an,p,k,fl=1)=>shape(g,x,y,[-19*s,-19*s,19*s,22*s],an,(u,v)=>{u=u*fl/s;v/=s;if(abs(u)>17)return 0;if(v>8)return abs(u)<9.5-(v-8)*.1&&v<21?p[u<-3?4:u<4?3:2]:0;const i=floor((u+16)/8),c=(u+16)-i*8-4,top=-14+[1.6,0,.4,2.4][clamp(i/3)*3]+c*c*.2;if(v<top||abs(u)>16)return 0;{const q=clamp((u+4)/17),e=abs(v-(1+q*7))/(4.6-q*.4);if(u>-7&&u<14&&hypot(max(0,-4-u)/4,e)<1)return e>.76?p[1]:u<0?p[6]:p[5]}if(abs(c)>3.2)return p[1];return p[v<top+3?6:v<-4?5:v<-2.6?2:u<4?4:3]},p[0],k);
// 細長鬼爪：掌心黑、五指尖
const wraithHand=(g,x,y,s,an,cl,k,p)=>{const c=cos(an),n=sin(an),T=(u,v)=>[x+(c*u-n*v)*s,y+(n*u+c*v)*s];shape(g,x,y,[-11*s,-9*s,11*s,24*s],an,(u,v)=>{u/=s;v/=s;const w=v<4?10:10-(v-4)*.28;if(abs(u)>w||v<-8||v>23||v>12&&noise(u*9+50,v*5)<(v-12)/13)return 0;return p[u<-3?4:u<4?3:2]},p[0],k);
 for(let i=0;i<5;i++){const b0=[-10,-6,-1.4,3.4,8][i],L=[19,30,34,31,24][i],m0=(i-2)*.17-(i?0:.45);tube(g,u=>{const m=m0*(1-cl*u*1.5),r=L*u*(1-.3*cl*u);return T(b0+sin(m)*r+sin(u*PI)*(i-2)*3*cl,(i?-6:2)-cos(m)*r)},u=>s*max(.5,3.1*(1-u*.85)),p,k)}};

// ======== 靈魂殘影 ========
add('01-01','8,34,40',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 靈體衝擊：魂體脫離原身，沿弧線俯衝撞上玩家
 const g=S((a+.8)/.2),q=S((a+.46)/.46)**1.6,k=g*(1-S((a-.02)/.16)),C=u=>[lerp(sx-d*6,px,u),lerp(sy-52,hy-50,u)-sin(u*PI)*46];
 if(k>.08){if(q>.02)for(let i=-1;i<2;i++)ribbon(b,b,u=>{const [x,y]=C(lerp(max(0,q-.55),q,u));return [x,y+i*17*u,true]},0,1,i?9:20,tint(i?P.ghost:P.soul,k),44);const [x,y]=C(q),[x1,y1]=C(min(1,q+.03)),n=q>.02&&q<.98?clamp((y1-y)/abs(x1-x+.01)*.2)*-d:0;halo(b,x,y,58,P.ghost,k);for(let i=0;i<5;i++)lick(b,x+d*(10+i*5),y-22+i*11,34+i%2*10,8,d*1.35,t+i,P.ghost,k);shade(f,x,y,1+.18*q,k,P.ghost,P.ghost,t,-d*(.12+.5*q)+n)}
 if(a>=0){hit(b,f,px,hy-50,a,P.ghost,70,7001,30);const z=fade(a,.34),e=out(a/.32);if(z>.08)for(let i=0;i<5;i++){const m=i/5*TAU+.4;ghostly(i%2?f:b,px+cos(m)*(14+46*e),hy-46+sin(m)*(12+30*e)-14*e,.62,z,P.ghost,t+i,cos(m)*.7)}wave(b,px,hy+6,96,P.ghost,a,.44,.27);motes(f,7002,18,px,hy-44,50,34,a,.7,P.ghost,46)}
});
add('01-02','10,24,44',(b,f,{a,t,px,hy})=>{ // 殘念干擾：頭側浮起六片錯位殘念，靈識斷波逐段切入
 const g=S((a+.76)/.2),k=g*fade(a,.42),y=hy-74;if(k>.08){for(let i=0;i<6;i++){const at=-.62+i*.12,h=a-at;if(h<0)continue;const s=i%2?1:-1,j=(floor(t*16)+i)%3-1,x=px+s*(30+i*4+j*3),Y=y-20+i*11,L=30-i*2;shape(i%2?f:b,x,Y,[-L,-8,L,8],0,(u,v)=>{const c=sin(u*.42+t*22+i*2)*5.4*(1-(u/L)**2);return abs(v-c)<1.9?P.soul[6]:abs(v-c)<3.8?P.xing[3]:0},P.xing[0],k*out(h/.05));if(h<.1)star(f,x,Y,17*(1-h/.1),P.soul,3)}
  for(let i=0;i<3;i++){const s=[-1,1,0][i],j=((floor(t*14)+i*2)%4-1.5)*3,z=out((a+.7-i*.1)/.12);if(z>.05)for(const o of [1,0])ghostly(b,px+s*(27+4*sin(t*5+i))+j*(o?-2.4:1),y+(i===2?4:22)+o*3,.95,k*z*(o?.45:.9),o?P.vio:P.xing,t+i,s*.12)}
  halo(b,px,y,58,P.soul,k*.9)}
 if(a>=0){hit(b,f,px,y,a,P.soul,60,7011,26);for(let i=0;i<3;i++)lens(f,px+(i-1)*8,y-14+i*14,72-i*8,5,P.xing,a-i*.045,.2,(i-1)*.12);chips(f,px,y,a,12,7012,P.xing,P.xing[0],1.1);motes(f,7013,14,px,y+8,44,28,a,.62,P.soul,26)}
});
add('01-03','8,28,34',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 虛影閃避：原處留下三層淡影，殘像掠身而過劃出三道魂爪
 const q=S((a+.32)/.4),k=S((a+.75)/.12)*(1-S((a-.16)/.2));if(k>.08){for(let i=0;i<3;i++){const z=S((a+.72-i*.08)/.1)*(1-S((a+.24-i*.07)/.22));if(z>.08)shade(b,sx+d*(8+i*17),sy-46-i*3,.92,z*(.8-i*.16),P.ghost,P.ghost,t+i,d*.12,i?P.ghost:P.linen)}
  if(a>-.34){const x=lerp(px+d*108,px-d*70,q);for(let i=2;i>=0;i--)shade(i?b:f,x+d*i*24,hy-50,1,k*(1-i*.3),P.ghost,P.ghost,t-i*.05,-d*.42,i?P.ghost:P.linen);for(let i=0;i<4;i++)ribbon(b,b,u=>[lerp(px+d*112,x,u),hy-84+i*22+sin(u*6+i)*4,true],0,1,i%2?7:12,tint(i%2?P.soul:P.ghost,k),40)}}
 for(let i=0;i<3;i++){const h=a-i*.07,g=out(h/.09),z=fade(h,.26,.2);if(h>=0&&z>.08){tube(f,u=>{const e=u*g;return [px+d*(44-e*88),hy-92+i*18+e*46+sin(e*PI)*-9]},u=>max(.7,6.6*sin(PI*min(1,u*.94+.03))**.8),i===1?P.soul:P.ghost,z);if(h<.3)hit(b,f,px+d*(10-i*10),hy-62+i*14,h,P.ghost,38,7021+i,12)}}
 if(a>=0)motes(f,7024,18,px,hy-46,54,34,a,.72,P.ghost,36)
});
basic('靈魂殘影',(b,f,{a,t,px,hy,d})=>{ // 游魂撲面：兜帽幽影拖著薄紗尾焰迎面掠過
 const q=S((a+.25)/.36),k=vis(a,.12),x=px+d*lerp(92,-34,q),y=hy-lerp(84,60,S(q*1.6))-sin(q*PI)*6;if(k>.08){halo(b,x,y,44,P.ghost,k);for(let i=0;i<5;i++)ribbon(i%2?f:b,b,u=>[x+d*(6+u*(40+i*9)),y-14+i*8+sin(u*7+t*13+i)*6*u,true],0,1,8-i%2*3,tint(i%2?P.soul:P.ghost,k),26);shade(f,x,y+4,.74,k,P.ghost,P.ghost,t*1.3,-d*.5)}
 if(a>=0){hit(b,f,px,hy-58,a,P.ghost,44,7031,16);motes(f,7032,12,px,hy-50,38,28,a,.42,P.ghost,30)}
});

// ======== 怨念殘影 ========
add('02-01','6,30,32',(b,f,{a,t,px,hy})=>{ // 怨氣侵蝕：怨氣自腳底攀上輪廓，邊緣燃著陰火啃蝕
 const g=S((a+1)/1),k=S((a+1)/.12)*fade(a,.38,.3);if(k>.08){halo(b,px,hy-30,72,P.grudge,k);shape(b,px,hy+6,[-58,-17,58,17],0,(u,v)=>{const e=hypot(u/56,v/15)+(noise(u*3+80,v*6+t*30)-.5)*.35;return e<out((a+1)/.3)?P.grudge[e<.4?1:e<.72?2:4]:0},P.grudge[0],k);
  for(let i=0;i<7;i++){const s=i%2?1:-1,h=clamp(g*1.35-i*.055);if(h<.06)continue;const w=30-i*2.6;tube(i%3?b:f,u=>{const e=u*h;return [px+s*(w*sin(e*2.5+.5+i)*(.75+.25*cos(e*4))+sin(e*9-t*5+i)*3),hy+6-e*(98-i*4)]},u=>max(1,(5.6-i*.3)*(1-u*.8)),soft(i%2?P.grudge:P.dread),k);const e=h;lick(f,px+s*(w*sin(e*2.5+.5+i)*(.75+.25*cos(e*4))),hy+8-e*(98-i*4),22,6,s*.3,t+i,P.ghost,k)}
  for(let i=0;i<10;i++){const u=mod(i*.37+t*.6,1),s=i%2?1:-1;if(u<g)lick(i%3?f:b,px+s*(33-u*14+sin(i*5)*4),hy-u*82,17*(1-u*.4),5,s*.45,t+i*1.3,i%3?P.grudge:P.ghost,k*sin(u*PI))}}
 if(a>=0){hit(b,f,px,hy-48,a,P.grudge,66,7041,28);for(let i=0;i<8;i++){const m=i/8*TAU,e=out(a/.3),z=fade(a,.3,.25);lick(i%2?f:b,px+cos(m)*(20+34*e),hy-46+sin(m)*(18+26*e),30*z,8,aim(cos(m),sin(m)),t+i,i%2?P.ghost:P.grudge,z)}wave(b,px,hy+6,92,P.grudge,a,.44,.27);motes(f,7042,18,px,hy-36,46,40,a,.74,P.ghost,50)}
});
add('02-02','10,26,38',(b,f,{a,t,px,hy})=>{ // 怨魂纏身：三道怨魂繞身盤旋，靈絲一圈圈收緊
 const g=S((a+.92)/.2),c=S((a+.5)/.5),k=g*fade(a,.36,.28),R=lerp(74,27,c);if(k>.08){halo(b,px,hy-46,64,P.grudge,k);const T=t*4.6;for(let i=0;i<3;i++){const y=u=>hy-20-i*25+sin(u*TAU+i)*5;ribbon(b,f,u=>{const m=u*TAU+T;return [px+cos(m)*R,y(u)+sin(m)*R*.24,sin(m)>0]},0,1,5.5,tint(i===1?P.ghost:P.grudge,k),60)}
  for(let i=0;i<3;i++){const m=T*(1+0*i)+i*TAU/3,z=sin(m)>0,x=px+cos(m)*(R+6),y=hy-32-i*21+sin(m)*R*.24;for(let j=1;j<6;j++){const e=m-j*.17;lick(sin(e)>0?f:b,px+cos(e)*(R+6),y+(sin(e)-sin(m))*R*.24+6,21-j*2.6,7-j*.7,sin(e)*1.2,t+j,P.grudge,k)}skull(z?f:b,x,y,.98,.6+.4*sin(t*12+i),P.ghost,k,P.grudge,-sin(m)*.2)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.ghost,66,7051,28);for(let i=0;i<3;i++)lens(f,px,hy-24-i*25,66,6,P.ghost,a-i*.04,.22);wave(b,px,hy+6,84,P.grudge,a,.42,.27);motes(f,7052,16,px,hy-46,48,34,a,.7,P.ghost,40)}
});
add('02-03','6,28,36',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 怨念回流：怨氣洪流撲中玩家，光點再循原路倒灌回殘影
 const go=S((a+.5)/.5),k=S((a+.9)/.15)*(1-S((a-.08)/.2)),Y=sy-50,C=(u,i)=>[lerp(sx-d*20,px,u),lerp(Y,hy-50,u)-sin(u*PI)*(18+i*17)+sin(u*8-t*9+i*2)*5];
 if(k>.08){const g=S((a+.9)/.35);halo(b,sx-d*20,Y,46*g,P.grudge,k);for(let i=0;i<6;i++)curl(b,sx-d*20+cos(i*TAU/6+t*3)*20*g,Y+sin(i*TAU/6+t*3)*17*g,.55*g,i%2?1:-1,i%2?P.grudge:P.ghost,k);if(go>.02)for(let i=-1;i<2;i++){ribbon(i?b:f,b,u=>[...C(u*go,i),true],0,1,i?11:19,tint(i?P.dread:P.grudge,k),60)}if(go>.05&&go<1){const [x,y]=C(go,0);skull(f,x,y,1.15,.9,P.ghost,k,P.grudge,-d*.25)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.grudge,68,7061,28);const z=fade(a,.52,.2);for(let i=0;i<16;i++){const q=(a-.1-i*.017)/.38;if(q<=0||q>=1)continue;const u=1-S(q),[x,y]=C(u,(i%3)-1);for(let j=3;j>=0;j--){const [X,YY]=C(min(1,u+j*.03),(i%3)-1);ball(f,X,YY,(5.4-j*1.1)*(i%3?.8:1),i%2?P.ghost:P.styx,z*(1-j*.2))}}const e=S((a-.3)/.2)*fade(a,.6,.15);if(e>.08){halo(b,sx,Y,62,P.ghost,e);for(let i=0;i<6;i++)lick(b,sx+(i-2.5)*13,sy+4,46*e,8,(i-2.5)*.06,t+i,P.ghost,e)}}
});
basic('怨念殘影',(b,f,{a,t,px,hy,d})=>{ // 怨鎖纏腕：銅鏈甩出，鎖銬在身前扣合
 const q=S((a+.24)/.17),c=S((a+.06)/.06),k=vis(a,.17),x=px+d*lerp(84,0,q),y=hy-50;if(k>.08){for(const s of [-1,1])chain(s>0?f:b,px+d*102,hy-58+s*9,x+d*20,y+s*4,(1-q)*24+4,P.aur,k,1.15);for(let i=0;i<4;i++)lick(b,lerp(px+d*96,x,i/4),y-3,22,6,d*.8,t+i,P.grudge,k);cuff(b,f,x,y,lerp(33,22,c),.42,k);shape(f,x+d*3,y+11,[-10,-9,10,12],0,(u,v)=>abs(u)>8.5||v<-8||v>10.5?0:hypot(u,v)<2.6||abs(u)<1.2&&v>0&&v<6?P.bronze[0]:P.aur[u+v<-5?6:u+v<5?4:3],P.bronze[0],k*S(c*2-.8))}
 if(a>=0){hit(b,f,px,y,a,P.aur,42,7071,16);wave(b,px,y+4,48,P.grudge,a,.32,.34);motes(f,7072,12,px,hy-44,36,28,a,.42,P.ghost,26)}
});

// ======== 憤怒殘影 ========
add('03-01','46,12,8',(b,f,{a,t,px,hy,d})=>{ // 怒魂重擊：燃燒的巨大魂拳自上方重砸，地面震裂
 const g=S((a+.7)/.18),q=S((a+.2)/.2)**2,k=g*(1-S((a-.18)/.2)),x=px+d*lerp(30,2,q),y=lerp(hy-150+5*sin(t*30)*(1-q),hy-66,q);if(k>.08){halo(b,x,y,74,P.wrath,k);for(let i=0;i<9;i++){const n=(i-4)/4;lick(b,x+n*27,y+2-abs(n)*4,(76-abs(n)*30)*(.7+.3*q)*g,13,n*.28,t+i*1.3,i%3===1?P.blaze:P.wrath,k)}fist(f,x,y,2.15*g,PI+d*.1,P.wrath,k,d);if(a<.03)for(const s of [-1,1])ribbon(b,b,u=>[x+s*36,y-16-u*70*q,true],0,1,8,tint(P.blaze,k*q),24)}
 if(a>=0){hit(b,f,px,hy-42,a,P.wrath,80,7081,36);const z=fade(a,.44,.24);cracks(b,px,hy+7,98,out(a/.12),z,7082,P.magma);wave(b,px,hy+7,122,P.blaze,a,.48,.27);for(let i=0;i<10;i++){const s=i%2?1:-1,h=a-i*.02,X=px+s*(22+i*8);lick(i%3?b:f,X,hy+9,(54-i*3)*S(h/.08)*z,9,s*.18,t+i,i%2?P.wrath:P.blaze,z)}chips(f,px,hy-6,a,16,7083,P.basalt,P.basalt[0],1.3)}
});
add('03-02','50,10,10',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 怒意累積：赤焰一層層聚入怪物體內，再化成怒濤轟出
 const n=clamp((a+1.1)/.9),k=S((a+1.15)/.15)*(1-S((a+.02)/.14)),Y=sy-44;if(k>.08){for(let i=0;i<3;i++){const h=a+1.05-i*.27,z=S(h/.16)*(1-S((h-.62)/.3));if(z>.05){const R=lerp(82,24,S(h/.8));for(let j=0;j<12;j++){const m=j/12*TAU+i*.5+t*2.2*(i%2?-1:1);lick(sin(m)>0?f:b,sx+cos(m)*R,Y+22+sin(m)*R*.34,(26+i*8)*z,7.5,-cos(m)*.7,t+j,i===1?P.blaze:P.wrath,k*z)}}}
  for(let i=0;i<7;i++){const s=(i-3)/3;lick(b,sx+s*26,sy+3,(34+58*n)*(1-abs(s)*.4),11,s*.16,t+i,i%2?P.wrath:P.blaze,k*S(n*2))}halo(b,sx,Y,50+34*n,P.wrath,k*(.6+.4*sin(t*(14+n*22))))}
 if(a>-.2){const q=S((a+.2)/.2),z=1-S((a-.14)/.22);if(z>.08)for(let i=0;i<5;i++){const o=(i-2)*17,e=max(0,q-.62);ribbon(i%2?f:b,b,u=>{const v=lerp(e,q,u);return [lerp(sx-d*18,px-d*18,v),lerp(Y,hy-46,v)+o*sin(v*PI*.8+.3)+sin(v*9-t*18+i)*5,true]},0,1,i===2?21:13,tint(i===2?P.blaze:P.wrath,z),44)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.wrath,78,7091,38);const z=fade(a,.36,.28),e=out(a/.26);for(let i=0;i<10;i++){const m=i/10*TAU+.2;lick(i%2?f:b,px+cos(m)*(18+44*e),hy-46+sin(m)*(16+34*e),46*z,11,aim(cos(m),sin(m)),t+i,i%2?P.wrath:P.blaze,z)}wave(b,px,hy+6,116,P.wrath,a,.46,.27);motes(f,7092,20,px,hy-40,56,34,a,.76,P.blaze,66)}
});
add('03-03','48,14,8',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 暴怒衝擊：怪物挾著焰狀殘像橫衝，前方頂出一道火牆
 const q=S((a+.5)/.5),k=S((a+.6)/.12)*(1-S((a-.1)/.2)),x=lerp(sx,px+d*34,q),y=lerp(sy,hy,q);if(k>.08){for(let i=0;i<4;i++){const u=q-.13*(i+1);if(u<=0)continue;const X=lerp(sx,px+d*34,u),Y=lerp(sy,hy,u);for(let j=0;j<5;j++)lick(b,X+(j-2)*11,Y+3,(74-abs(j-2)*15)*(1-i*.13),11,d*.42,t+i+j,i%2?P.blaze:P.wrath,k*(.85-i*.15))}
  halo(b,x,y-42,60,P.wrath,k);for(let i=0;i<9;i++){const n=(i-4)/4,X=x-d*(30-n*n*16),Yy=y-44+n*44;for(const o of [1,0])lick(o?b:f,X+d*o*9,Yy+6,(44-abs(n)*13)*S(q*3)*(o?1.25:1),10,-d*(1.25-n*.55),t+i*1.3+o,o?P.wrath:P.blaze,k)}for(let i=0;i<5;i++)ribbon(b,b,u=>[x+d*(16+u*80*q),y-10-i*18+sin(u*6+i+t*9)*3,true],0,1,i%2?6:10,tint(i%2?P.sun:P.wrath,k*q),30)}
 if(a>=0){hit(b,f,px,hy-46,a,P.wrath,78,7101,36);lens(f,px-d*20,hy-48,92,9,P.blaze,a,.22);const z=fade(a,.36,.26),e=out(a/.24);for(let i=0;i<8;i++){const m=(i/7-.5)*2.5+(d>0?PI:0);lick(i%2?f:b,px+cos(m)*(16+40*e),hy-46+sin(m)*(20+30*e),44*z,10.5,aim(cos(m),sin(m)),t+i,i%2?P.blaze:P.wrath,z)};chips(f,px,hy-20,a,14,7102,P.basalt,P.basalt[0],1.25);wave(b,px,hy+7,104,P.wrath,a,.44,.27)}
});
basic('憤怒殘影',(b,f,{a,t,px,hy,d})=>{ // 怒魂崩拳：碧焰沿臂翻湧，拳鋒筆直轟出
 const q=S((a+.13)/.13)**1.5,c=S((a+.25)/.1),k=vis(a),x=px+d*(lerp(74,14,q)+12*S((a-.04)/.14)),y=hy-54;if(k>.08){halo(b,x,y,46,P.ghost,k);tube(b,u=>[x+d*(10+u*52),y+sin(u*3)*4],u=>8+u*2,P.linen,k);for(let i=0;i<6;i++)lick(f,x+d*(52+i%3*7),y-11+i*4.6,44*c,9,d*(1.2+i*.12),t+i,P.ghost,k);for(let i=0;i<3;i++)shape(b,x+d*(28+i*9),y,[-4,-11,4,11],0,(u,v)=>hypot(u/3.4,v/10.5)<1?P.aur[v<-3?6:v<4?4:2]:0,P.aur[0],k);for(let i=0;i<5;i++)lick(b,x+d*(10+i*11),y-7,(36-i*2)*c,9,d*.95,t+i,P.ghost,k);fist(f,x,y,1.05,-d*PI/2,P.linen,k,d);for(const s of [-1,1])lick(f,x-d*2,y+s*12,26*c,6.5,d*(1.57-s*.35),t+s,P.ghost,k)}
 if(a>=0){hit(b,f,px,y,a,P.ghost,48,7111,18);lens(f,px-d*22,y,62,7,P.ghost,a,.18);wave(b,px,hy+6,58,P.ghost,a,.34,.28);motes(f,7112,10,px,hy-46,34,26,a,.4,P.ghost,30)}
});

// ======== 恐懼殘影 ========
const terror=(g,x,y,s,o,nar,k,t)=>eye(g,x,y,s,o,P.dread,k,(u,v,e)=>e>7.7?P.dread[1]:abs(u)<lerp(3.4,1.2,nar)*(1-(v/9)**2)?P.dread[0]:mod(atan2(v,u)*18/TAU+t,2)<.5?P.wrath[3]:P.wrath[e<4.4?5:4]);
add('04-01','6,14,22',(b,f,{a,t,px,hy,d,held})=>{ // 恐懼凝視：巨大邪眼在頭上睜開鎖定，縮小後持續盯著
 const low=held?1:S((a-.36)/.3),k=held?1:S((a+.8)/.1),o=held?(mod(t,2.6)<.12?.15:1):out((a+.7)/.16),z=lerp(2.05,.92,low),Y=hy-lerp(112,122,low),X=px;if(k>.08){halo(b,X,Y,lerp(84,34,low),P.wrath,k*(held?.45:.8));for(let i=0;i<11;i++){const n=(i-5)/5;lick(b,X+n*24*z,Y-3*z+n*n*4*z,(30-abs(n)*8)*z*.8,6*z,n*.75,t+i*1.3,i%2?P.dread:P.grudge,k)}for(const s of [-1,1])for(let i=0;i<2;i++)lick(b,X+s*(10+i*9)*z,Y+7*z,(19-i*4)*z*.8,4.4*z,PI-s*.3,t+i,P.dread,k);terror(f,X,Y,z,max(.1,o),held?.5+.5*sin(t*3):S((a+.4)/.35),k,t)}
 if(!held){const q=S((a+.3)/.3),z1=1-S((a-.2)/.2);if(q>.03&&z1>.08){for(const s of [-1,1])ribbon(b,b,u=>[X+s*u*34,Y+12+u*(hy-Y-6),true],0,q,6,tint(P.wrath,z1),30);shape(b,px,Y+12,[-42,0,42,hy-Y],0,(u,v)=>abs(u)<34*v/(hy-Y-6)&&v<(hy-Y-6)*q?P.wrath[2]:0,0,.34*z1)}if(a>=0){hit(b,f,px,hy-52,a,P.wrath,62,7121,24);for(let i=0;i<2;i++)wave(b,px,hy+6,96-i*30,P.dread,a-i*.08,.4,.27);motes(f,7122,14,px,hy-46,44,34,a,.66,P.wrath,-20)}}
 else for(let i=0;i<3;i++){const u=mod(t*.5+i/3,1);lick(i%2?f:b,px+(i-1)*24,hy+4-u*20,15*sin(u*PI),4.5,(i-1)*.2,t+i,P.dread,sin(u*PI))}
});
add('04-02','8,22,28',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 驚魂尖嘯：巨大鬼面張口，月牙聲浪一道接一道逼來
 const g=out((a+.75)/.2),k=S((a+.75)/.1)*(1-S((a-.26)/.2)),X=sx-d*22,Y=sy-60,op=S((a+.5)/.2),sh=op*sin(t*90)*1.8;if(k>.08){halo(b,X,Y,62,P.grudge,k);for(let i=0;i<9;i++){const n=(i-4)/4;lick(b,X+n*21+d*9,Y-16+abs(n)*14,(48-abs(n)*13)*g,9,n*.75+d*.55,t+i,i%2?P.dread:P.grudge,k)}
  shape(f,X+sh,Y,[-28,-37,28,46],0,(u,v)=>{const A=abs(u),J=op*15,w=v<-6?22*sqrt(max(0,1-((v+6)/30)**2)):22-(v+6)*.3+(v>12?-(v-12)*.12:0);if(A>w||v>30+J*.8)return 0;if(hypot((A-9)/6,(v+7+A*.12)/(7+op*2))<1)return hypot((A-9)/2.4,(v+6)/2.4)<1?P.grudge[6]:P.dread[0];if(hypot(u/(7+op*3),(v-17-J*.2)/(3+J*.72))<1)return v<11&&mod(u+30,5)<3?P.cream[5]:P.dread[0];if(abs(A-3)<.9&&v>0&&v<5)return P.fossil[1];return P.fossil[A>w-2.4?2:u<-7?6:u<7?5:3]},P.dread[0],k*g)}
 for(let i=0;i<6;i++){const h=a+.42-i*.1,q=h/.42;if(q<=0||q>=1.12)continue;const e=q*(1-.0),x=lerp(X-d*16,px-d*10,e),y=lerp(Y+12,hy-50,e),R=20+44*min(1,e),z=S(q*6)*(1-S((q-.92)/.2));shape(i%2?f:b,x+d*R*.55,y,[-R-4,-R-4,R+4,R+4],0,(u,v)=>{const D=hypot(u,v),A=atan2(v,-u*d);if(abs(A)>1.02)return 0;const w=(7+5*e)*(1-(A/1.02)**2)+1,j=(R-D)/w+sin(A*22+t*40)*.12;return j<0||j>1?0:j<.3?P.ghost[6]:j<.6?P.ghost[4]:P.grudge[2]},P.grudge[0],z)}
 if(a>=0){hit(b,f,px,hy-54,a,P.ghost,64,7131,26);chips(f,px,hy-54,a,12,7132,P.dread,P.dread[0],1.2);wave(b,px,hy+6,92,P.grudge,a,.42,.27);motes(f,7133,14,px-d*14,hy-46,48,32,a,.66,P.ghost,22)}
});
add('04-03','10,10,24',(b,f,{a,t,px,hy})=>{ // 噩夢侵襲：夢魘自背後浮出，利指往兩側太陽穴合攏
 const g=S((a+1)/.35),c=S((a+.24)/.24)**1.5,k=g*fade(a,.32,.26),Y=hy-106-8*g;if(k>.08){halo(b,px,Y+14,86,P.gloom,k);for(let i=0;i<11;i++){const n=(i-5)/5;lick(b,px+n*48,hy-54+abs(n)*30,(92-abs(n)*40)*g,16,n*.3,t*.8+i*1.4,i%2?P.dread:P.gloom,k)}
  shape(b,px,Y+8*(1-g),[-36,-34,36,42],0,(u,v)=>{const A=abs(u),w=v<0?31*sqrt(max(0,1-(v/33)**2)):31-v*.5;if(A>w||v>38)return 0;const e=hypot((A-12)/8.6,(v-1-A*-.26+3)/5.4);if(e<1)return hypot((A-12)/3,(v-1)/2.8)<1?P.wrath[6]:e<.7?P.wrath[4]:P.wrath[2];const m=13+A*A*.02,M=v-m-6;if(A<20&&abs(M)<6.5*(1-(A/21)**2)+1)return mod(u+40,6)<abs(M)*.9+1.2?P.gloom[0]:P.cream[5];return P.gloom[A>w-3?4:noise(u*4+90,v*4+50)>.6?2:1]},P.gloom[0],k)
  for(const s of [-1,1]){const x=px+s*lerp(76,30,c),y=hy-lerp(64,68,c);tube(b,u=>[lerp(x+s*8,px+s*50,u),lerp(y+18,hy+2,u)+sin(u*PI)*-6],u=>9*(1-u*.75),P.gloom,k);for(let i=0;i<3;i++)lick(f,lerp(x+s*8,px+s*50,.5+i*.2),lerp(y+18,hy+2,.5+i*.2)+6,28,8,s*(.5-i*.2),t+i,P.gloom,k);wraithHand(f,x,y,1.18,-s*lerp(.35,1.12,c),.25+c*.5,k,P.gloom)}}
 if(a>=0){for(const s of [-1,1])hit(b,f,px+s*14,hy-74,a,P.wrath,44,7141+s,14);hit(b,f,px,hy-62,a,P.gloom,66,7143,20);for(const s of [-1,1])lens(f,px+s*26,hy-72,52,6,P.gloom,a,.22,s*.2);motes(f,7144,20,px,hy-50,54,38,a,.72,P.vio,28);wave(b,px,hy+6,86,P.gloom,a,.42,.27)}
});
basic('恐懼殘影',(b,f,{a,t,px,hy,d})=>{ // 驚懼掩目：兩隻鬼手自兩側探出，黑指交疊遮眼
 const c=S((a+.22)/.2)**1.3,k=vis(a,.16);if(k>.08){for(const s of [-1,1]){const x=px+s*lerp(70,20,c),y=hy-lerp(50,66,c);tube(b,u=>[x+s*(6+u*32),y+12+u*u*30],u=>7*(1-u*.4),P.dread,k);for(let i=0;i<3;i++)lick(b,x+s*(14+i*10),y+14+i*7,28,7,s*.5,t+i,i%2?P.dread:P.grudge,k);wraithHand(s*d>0?f:f,x,y,.86,-s*lerp(.5,1.25,c),.3+.3*c,k,P.dread)}halo(b,px,hy-64,40,P.grudge,k)}
 if(a>=0){hit(b,f,px,hy-64,a,P.grudge,44,7151,14);for(let i=0;i<8;i++){const m=i/8*TAU,e=out(a/.2);lick(i%2?f:b,px+cos(m)*(12+24*e),hy-60+sin(m)*(10+20*e),20*(1-S((a-.1)/.2)),5.5,aim(cos(m),sin(m)),t+i,P.dread,1-S((a-.16)/.14))}motes(f,7152,12,px,hy-54,36,26,a,.42,P.grudge,-24)}
});

// ======== 絕望殘影 ========
add('05-01','14,8,26',(b,f,{a,t,px,hy,d})=>{ // 絕望降臨：戴冠巨影自天沉降，黑幕落到玩家身上
 const g=S((a+1.1)/.3),q=S((a+.8)/.8),k=g*fade(a,.3,.3),Y=lerp(hy-168,hy-108,q),z=1.35;if(k>.08){halo(b,px,Y+20,96,P.gloom,k);shape(b,px,Y,[-74,-42,74,122],0,(u,v)=>{const A=abs(u),h=hypot(u/20,(v+4)/24);if(v<14&&h<1){if(hypot((A-7.5)/5,(v-1+A*-.2+1)/2.8)<1)return hypot((A-7.5)/2.4,(v-1)/1.6)<1?P.gloom[6]:P.vio[4];return hypot(u/14,(v+1)/19)<1?P.gloom[0]:P.shroud[u<0?5:4]}if(v<-12&&v>-36&&A<22){const c=mod(u+27.5,11)-5.5,H=[14,20,24,20,14][floor((u+27.5)/11)]||0;return v>-16?P.aur[u<0?5:3]:v>-14-H+abs(c)*3.4?P.aur[c<0?5:3]:0}if(v<8)return 0;const w=20+(v-8)*.55+(v<30?(v-8)*.75:16);if(A>w)return 0;const L=86+sin(floor((u+80)/12)*1.9)*22,m=mod(u+80,12);if(v>L-abs(m-6)*2.2)return 0;return P.gloom[m<1.6?0:m<6?(u<0?3:2):1]},P.gloom[0],k);
  for(const s of [-1,1])wraithHand(f,px+s*lerp(62,42,q),Y+lerp(58,54,q),1.05,PI-s*lerp(.6,.25,q),.3*q,k,P.gloom);for(let i=0;i<8;i++){const x=px+(i-3.5)*15,L=(hy-Y-40)*S((q-.3-i%3*.08)*2);if(L>6)tube(i%2?b:f,u=>[x+sin(u*5+t*3+i)*4,Y+46+u*L],u=>max(.8,4*(1-u*.7)),i%2?P.gloom:P.shroud,k*.9)}}
 if(a>=0){hit(b,f,px,hy-52,a,P.gloom,76,7161,30);wave(b,px,hy+6,112,P.vio,a,.48,.27);for(let i=0;i<9;i++){const s=(i-4)/4,h=fade(a,.32,.26);lick(i%2?f:b,px+s*52*out(a/.2),hy+8,(52-abs(s)*22)*h,12,s*.4,t+i,i%2?P.gloom:P.vio,h)}motes(f,7162,20,px,hy-60,56,40,a,.76,P.vio,-50)}
});
add('05-02','16,10,34',(b,f,{a,t,px,hy})=>{ // 靈魂崩解：魂魄被扯離身體，拉緊後碎成魂片飄散
 const g=S((a+.8)/.25),up=S((a+.7)/.7),k=g*(1-S((a+.0)/.03)),sh=S((a+.3)/.3)*sin(t*70)*2,Y=hy-52-up*48;if(k>.08){halo(b,px,Y,56,P.vio,k);for(let i=0;i<6;i++)tube(b,u=>[px+(i-2.5)*7*(1-u*.2)+sin(u*7+t*8+i)*2.4,lerp(hy-30,Y+26,u)],u=>1.2+1.6*abs(u-.5)*2,P.vio,k);ghostly(b,px+sh,Y,1.28,k,P.vio,t);for(const s of [-1,1])ribbon(f,b,u=>[px+s*(56-u*36),Y-30+u*30+sin(u*6+t*6)*4,true],0,S((a+.6)/.3),5,tint(P.gloom,k),30);const c=S((a+.35)/.3);if(c>.05)for(let i=0;i<5;i++){const m=i*1.3+.3,L=22*c;tube(f,u=>[px+sh+cos(m)*u*L+sin(u*9+i)*3,Y-8+sin(m)*u*L*1.2],u=>1.6*(1-u)+.6,P.moon,k)}}
 if(a>=0){hit(b,f,px,hy-84,a,P.vio,70,7171,30);const r=seeded(7172),z=fade(a,.46,.24);for(let i=0;i<24;i++){const m=r()*TAU,v=(36+r()*96)*out(a/.5),x=px+cos(m)*v,y=hy-86+sin(m)*v*.72-a*26,s=5+r()*7;shape(i%2?f:b,x,y,[-s,-s,s,s],m+a*5*(i%2?1:-1),(u,w)=>w>-s*.8+abs(u)*1.5&&w<s*.6-abs(u)*.35?P.vio[u<-1?6:u<2?5:3]:0,P.gloom[1],z)}hit(b,f,px,hy-46,a-.05,P.gloom,46,7173,14);motes(f,7174,18,px,hy-70,58,38,a,.78,P.vio,42);wave(b,px,hy+6,80,P.vio,a,.4,.27)}
});
add('05-03','14,12,34',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 無盡哀嚎：七道遊魂遠近交替撲來，哀聲此起彼落
 for(let i=0;i<7;i++){const at=(i-6)*.13,h=a-at,q=S((h+.5)/.5),k=S((h+.52)/.1)*(1-S((h-.03)/.13));if(k>.08){const u=q,s=i%2?1:-1,x0=sx+s*(20+i*3),y0=sy-74+(i*23)%60,x=lerp(x0,px,u)+sin(u*PI)*s*24,y=lerp(y0,hy-34-(i*17)%42,u)-sin(u*PI)*(22+i%3*13),z=lerp(.6,1.05,u);ribbon(b,b,e=>{const v=max(0,u-.34*(1-e));return [lerp(x0,px,v)+sin(v*PI)*s*24,lerp(y0,hy-34-(i*17)%42,v)-sin(v*PI)*(22+i%3*13),true]},0,1,10*z,tint(i%2?P.gloom:P.vio,k),26);ghostly(i%2?f:b,x,y+8,z,k,i%3===1?P.shroud:i%3?P.vio:P.astral,t+i,-d*.55*(1-u*.5))}
  if(h>=0&&h<.4){hit(b,f,px+(i%3-1)*13,hy-34-(i*17)%42,h,i%2?P.vio:P.gloom,i===6?66:32,7181+i,i===6?26:8);if(i%2===0)wave(b,px,hy+6,60+i*7,P.vio,h,.36,.27)}}
 if(a>=0)motes(f,7189,20,px,hy-48,54,40,a,.76,P.vio,36)
});
basic('絕望殘影',(b,f,{a,t,px,hy})=>{ // 絕望凋零：倒懸紫蓮在頭頂綻開，花瓣逐片墜成黑淚
 const o=out((a+.25)/.1),k=vis(a,.17),Y=hy-122;if(k>.08){halo(b,px,Y+8,46,P.vio,k);tube(b,u=>[px+sin(u*4)*3,Y-6-u*26],u=>2.6,P.gloom,k);for(let i=0;i<9;i++){const j=[0,8,1,7,2,6,3,5,4][i],n=(j-4)/4*1.32*o;shape(i<5?b:f,px+sin(n)*4,Y,[-9,-3,9,34],-n,(u,v)=>{const e=(v+2)/33;if(e<0||e>1)return 0;const w=7.6*sin(PI*e**.75)**.8;return abs(u)>w?0:abs(u)<.8?P.vio[6]:P.vio[e>.75?5:u<0?4:3]},P.gloom[0],k)}ball(f,px,Y+3,5.4,P.moon,k)}
 for(let i=0;i<6;i++){const at=(i-5)*.032,q=clamp((a-at+.12)/.12)**1.6;if(a-at<-.12||a-at>.015)continue;const x=px+(i%3-1)*17+(i>2?6:-6),y=lerp(Y+22,hy-66+i*7,q);shape(f,x,y,[-6,-15,6,8],0,(u,v)=>{const w=v<1?5.2*((v+14)/15)**1.3:5.2*sqrt(max(0,1-((v-1)/6)**2));return v>-14&&abs(u)<w?P.gloom[u<-1.5&&v>-4?5:v<-5?3:1]:0},P.vio[4],1)}
 if(a>=0){hit(b,f,px,hy-54,a,P.vio,44,7191,14);for(let i=0;i<7;i++){const m=i/7*TAU,e=out(a/.2);shard(i%2?f:b,px+cos(m)*(12+30*e),hy-50+sin(m)*(10+24*e)+30*a*a,15,5,m+a*5,P.vio,1-S((a-.16)/.18),i,P.gloom[0])}motes(f,7192,12,px,hy-50,38,28,a,.42,P.vio,-34)}
});

// ---- 接回怪物路由 ----
function mount(id,route,art){if(!route)return;F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
Object.assign(F.kit,{fist,shade,wraithHand});
})(window);
