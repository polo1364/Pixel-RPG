// 像素版特效 P15（一）：聖殿守護神、創世泰坦與五種元素精靈的 21 招技能與 7 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；護體、灼燒、潮濕與牽引狀態留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.prism)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,xtal,rock,peak,pike,plume,petal,leaf,drop,cloud,curl,crown,dust,surf,fist,fret,prism,embers}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.fane=pal('082820 145844 28886c 58b890 a0dcb4 dcf4d0 fffff0');
P.titan=pal('10183c 24407c 3c78b8 64b4dc a4e4f0 e4fcf8 ffffff');
P.cobalt=pal('0a1440 1c3c94 2c60c4 3c88e4 5cb4f4 a0e0fc f4ffff');
P.aqua=pal('08184c 1038a0 1c68dc 40a0f8 84d0fc c8f0ff ffffff');
P.gust=pal('103c3c 206460 409c8c 78c8ac b4e8cc e4fce8 ffffff');
P.loam=pal('20140c 48301c 78542c a88044 d0ac68 f0d8a0 fffae0');
P.ether=pal('241050 4824a0 7848e0 a884fc d0bcff f0e8ff ffffff');
const ELEM=[P.loam,P.aqua,P.blaze,P.gust];
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL['dungeon-'+id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
// 寬拖尾：沿行進方向拉出絲狀明暗，尾端碎散；bend 為側彎
const trail=(g,x,y,x1,y1,w,p,k,t,bend=0)=>{const L=hypot(x1-x,y1-y);if(L<8||k<.08)return;shape(g,x,y,[-w-abs(bend)-2,0,w+abs(bend)+2,L],atan2(x-x1,y1-y),(u,v)=>{const e=v/L,W=w*(1-e)**.6*(.55+.45*S(e*7)),A=abs(u-bend*sin(PI*e))/W;if(A>1)return 0;const n=noise(u*2.2+60,v*.13-t*26+200);if(e>.3&&n<(e-.3)*1.05)return 0;const h=(1-A)*.62+n*.5-e*.55;return p[h>.66?6:h>.46?5:h>.24?4:h>.06?3:2]},p[1],k)};
const orbit=(px,hy,i,n,rot,R,Y=0,sq=.28)=>{const m=i/n*TAU+rot;return [px+cos(m)*R,hy+Y+sin(m)*R*sq,sin(m)>=0,cos(m),sin(m)]};
// 水花冠：一圈向外翻的水舌
const splash=(b,f,x,y,h,R,H,k=1)=>{const e=out(h/.2),z=k*(1-S((h-.22)/.3));if(h<0||z<.08)return;for(let i=0;i<11;i++){const m=i/11*TAU+.2,q=sin(m)>0;tube(q?f:b,u=>[x+cos(m)*(R*.45+u*R*.6*e),y+sin(m)*R*.24-sin(u*PI*.62)*H*e*(1-h*.9)+u*u*H*.25],u=>max(.8,6*(1-u*.75)),P.aqua,z);drop(q?f:b,x+cos(m)*R*(1+h*.9),y-H*e*.72+260*h*h-i%3*8,.55+i%3*.16,P.aqua,z)}};

// ======== 聖殿守護神 ========
const temple=(g,x,y,s,k,lit)=>shape(g,x,y,[-66*s,-118*s,66*s,4],0,(u,v)=>{u/=s;v/=s;const A=abs(u),h=-v;if(h<0)return 0;if(h<12)return A<64-floor(h/4)*5?P.aur[mod(h,4)>2.6?6:u<0?4:3]:0;if(h<74){const c=mod(u+48,24)-12;if(A>48)return 0;if(abs(c)<(h<17||h>69?8:6))return h<17||h>69?P.aur[c<0?5:3]:P.fane[abs(mod(c+6,4)-2)<.8?3:c<-2?6:c<3?5:4];return lit&&A<12?P.cream[h>60-A?0:5]:0}if(h<84)return A<54?(h>81||h<76?P.aur[5]:mod(u,10)<5?P.fane[2]:P.fane[4]):0;const w=58*(1-(h-84)/30);if(A>w)return 0;if(A>w-5||h<87)return P.aur[u<0?6:4];return hypot(u,(h-94))<6?P.aur[6]:P.fane[2]},P.fane[0],k);
add('14-01','32,34,14',(b,f,{a,t,px,hy})=>{ // 聖殿裁決：殿影在身後成形，巨大金矛自殿頂直落
 const g=S((a+1.05)/.45),k=g*fade(a,.36,.28),q=S((a+.2)/.2)**2;if(k>.08){halo(b,px,hy-60,96,P.aur,k*.8);temple(b,px,hy+4,1.08,k*.92,a>-.3);const y=a<0?lerp(hy-138+3*sin(t*8),hy-8,q):hy-8,z=S((a+.6)/.2)*fade(a,.26,.2);if(z>.08){for(const s of [-1,0,1])if(q>.02&&a<.05)ribbon(b,b,u=>[px+s*13,y-26-u*90*q,true],0,1,s?6:15,tint(s?P.fane:P.aur,z),30);pike(f,px,y,118,PI,z,P.aur,1.75,P.fane);for(const s of [-1,1])shard(f,px+s*8,y-60,20,6,s*2.3,P.aur,z,3+s,P.aur[0])}for(const s of [-1,1])for(let i=0;i<2;i++)star(f,px+s*(56-i*8),hy-86+i*62,(14+5*sin(t*9+i))*k,P.aur,3)}
 if(a>=0){hit(b,f,px,hy-26,a,P.aur,84,8001,36);wave(b,px,hy+8,122,P.aur,a,.48,.26);for(let i=0;i<8;i++){const s=(i-3.5)/3.5;lens(b,px+s*46,hy-32,54,5,P.cream,a-abs(s)*.08,.26,PI/2+s*.2)}cracks(b,px,hy+8,84,out(a/.1),fade(a,.4,.25),8002,P.bronze);motes(f,8003,18,px,hy-40,54,40,a,.78,P.aur,60)}
});
const dome=(b,f,px,hy,g,k,t,on)=>{const R=62*g,Y=hy-44;for(const z of [0,1])shape(z?f:b,px,Y,[-R-2,-66*g-2,R+2,56*g+2],0,(u,v)=>{const e=hypot(u/R,v/(v<0?66*g:54*g));if(e>1)return 0;const A=abs(u);if(e>.93)return (v>10*g)===!!z||!z?P.aur[u<-R*.3?6:u<R*.4?4:3]:0;if(z)return e>.86&&v>0&&mod(atan2(v,u)*18/PI,1)<.55?P.aur[5]:0;const lx=u/sqrt(max(.05,1-(v/(68*g))**2)),c=mod(lx+R*2,R*.5)-R*.25,r=mod(v+t*0+80,26)-13,q=hypot(c,r*.9);if(abs(c)>R*.25-1.2||abs(r)>12)return P.aur[4];if(abs(q-8)<1.4||q<2.6)return P.fane[on?6:5];return P.fane[e>.7?2:1]},z?P.aur[0]:P.fane[0],z?k:k*.8)};
add('14-02','14,38,30',(b,f,{a,t,px,hy,held})=>{ // 神聖屏障：花窗光罩從四方金瓣合攏，罩住本體
 const k=held?1:fade(a,.52,.24);if(k<.08)return;const g=held?1:out((a+.34)/.34);if(!held&&a<.02)for(let i=0;i<6;i++){const m=i/6*TAU+.5,q=S((a+.85-i*.05)/.6),x=px+cos(m)*lerp(118,50,q),y=hy-46+sin(m)*lerp(80,42,q);petal(sin(m)>0?f:b,x,y,34,13,aim(cos(m),sin(m)),i%2?P.fane:P.aur,S(q*4)*(1-S((a+.06)/.08)))}halo(b,px,hy-44,82*g,P.fane,k*(held?.4:.8));if(g>.05)dome(b,f,px,hy,g,k,t,held?sin(t*2.4)>.5:a<.3);if(held){for(let i=0;i<3;i++){const [x,y,z]=orbit(px,hy,i,3,t*1.1,63,-44,.3);star(z?f:b,x,y,12,P.aur,3)}}
 else if(a>=0){hit(b,f,px,hy-100,a,P.aur,58,8011,22);wave(b,px,hy+7,118,P.fane,a,.46,.27);ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*64,hy-104+out(a/.35)*100+sin(m)*15,sin(m)>0]},0,1,6,tint(P.aur,1-S((a-.24)/.14)),56)}
},'shield');
// 神殿方盾：回紋盾面、金框鉚釘
const aegis=(g,x,y,s,sq,k,lit,part=0,off=0)=>shape(g,x,y+off,[-27*s*sq-1,-41*s,27*s*sq+1,43*s],0,(u,v)=>{const U=u/s/sq,V=v/s,A=abs(U);if(part&&V*part<0||A>26||V<-39+A*.12||V>(A<17?41:41-(A-17)*1.1))return 0;if(A>21||V<-33||V>34||part&&abs(V)<4)return hypot(A-23,abs(V)-31)<3?P.fane[4]:P.aur[U+V<-30?6:U+V<6?5:3];const e=hypot(U,V);if(e<6)return P.aur[lit?6:5];if(e<9)return P.fane[0];if(mod(atan2(V,U)*8/TAU,1)<.4&&e<13)return P.aur[4];return fret(U,abs(V)-22,10)?P.aur[lit?6:4]:P.fane[U<-6?3:2]},P.aur[0],k);
add('14-03','12,34,30',(b,f,{a,t,px,hy,m,vx,vy,held})=>{ // 守護反擊：方盾架在身前擋下來勢，長矛自盾後貫出
 const k=held?1:fade(a,.4,.24);if(k<.08)return;const g=held?1:out((a+.85)/.2),push=held?0:S((a+.06)/.08)*(1-S((a-.1)/.2)),x=px+m*(34+push*12),y=hy-44,B=a+.41;halo(b,x,y,50,P.fane,k*g*(held?.5:.8));aegis(f,x,y,1.08*g,.86,k*g,held?sin(t*3)>.4:abs(B)<.14);
 if(held){const u=mod(t*.7,1);lens(f,x-10+u*20,y-36+u*70,14,3,P.aur,.02,.2,.8);return}
 if(B>=0&&B<.4){hit(b,f,x+m*18,y,B,P.aur,52,8021,20);for(let i=0;i<5;i++)lens(f,x+m*20,y,40,4,P.fane,B-i*.015,.18,(i-2)*.55+PI/2)}
 const q=S((a+.12)/.12)**1.3,z=S((a+.14)/.03)*(1-S((a-.14)/.16));if(z>.08){const X=lerp(x,vx-m*2,q),Y=lerp(y,vy-48,q);for(let i=-1;i<2;i++)i?ribbon(b,b,u=>[lerp(X,x,u),lerp(Y,y,u)+i*9,true],0,1,5,tint(P.fane,z),40):trail(b,X,Y,x,y,13,P.aur,z,t);pike(f,X,Y,96,aim(vx-x,vy-48-y),z,P.aur,1.5,P.fane)}
 if(a>=0){hit(b,f,vx,vy-48,a,P.aur,74,8022,32);lens(f,vx-m*18,vy-48,92,8,P.aur,a,.2);wave(b,vx,vy+7,92,P.fane,a,.42,.27)}
},'counter');
basic('聖殿守護神',(b,f,{a,px,hy,d})=>{ // 聖槍穿盾：方盾沿中線分開，金槍自門縫疾刺
 const o=S((a+.14)/.09),q=S((a+.08)/.08),k=vis(a,.14),x=px+d*62,y=hy-50;if(k>.08){for(const s of [-1,1])aegis(b,x,y,.86,.8,k,o>.5,s,s*o*17);const X=lerp(x,px-d*4,q);if(q>.03){for(const s of [-1,0,1])ribbon(b,b,u=>[X+d*(8+u*52*q),y+s*8,true],0,1,s?4:9,tint(s?P.fane:P.aur,k),24);pike(f,X,y,86,-d*PI/2,k,P.aur,1.3,P.fane)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.aur,46,8031,18);lens(f,px-d*16,hy-50,60,5,P.aur,a,.18);for(let i=0;i<4;i++)gem(i%2?f:b,px+cos(i*1.6+.4)*(14+90*a),hy-50+sin(i*1.6+.4)*(14+70*a),.42,i%2?P.fane:P.aur,1-S((a-.24)/.13))}
});

// ======== 創世泰坦 ========
// 正握拳：四指圓柱、橫過的拇指與護腕；seam 為指縫顏色
const knuckle=(g,x,y,s,an,m,p,k,cuff=P.aur,seam=1)=>shape(g,x,y,[-27*s,-29*s,27*s,27*s],an,(u,v)=>{u=u*m/s;v/=s;const cap=(x0,y0,x1,y1,r)=>{const X=x1-x0,Y=y1-y0,h=clamp(((u-x0)*X+(v-y0)*Y)/(X*X+Y*Y)),X2=u-x0-X*h,Y2=v-y0-Y*h,D=hypot(X2,Y2);return D>r?0:D>r-1.3?p[seam]:p[(X2+Y2)/r<-.75?6:(X2+Y2)/r<-.1?5:(X2+Y2)/r<.65?4:3]};
 const T=cap(-19,8,9,5,6.6);if(T)return T;for(let i=0;i<4;i++){const X=-16.5+i*11,q=cap(X,[-17,-20,-19,-15][i],X,0,6.1);if(q)return q}if(v>17&&v<25&&abs(u)<17)return cuff[v<19||v>23?3:u<-4?6:5];const r=hypot(max(0,abs(u)-13),max(0,abs(v-6)-7));return r<8.5?p[u<-8?4:u<10?3:2]:0},p[0],k);
add('15-01','12,18,48',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 創世之拳：星光匯於胸口凝成星拳，拖著雙星軌轟出
 const g=S((a+1.15)/.7),q=S((a+.26)/.26)**1.7,k=S((a+1.15)/.2)*(1-S((a-.14)/.22)),X=lerp(sx-d*18,px+d*16,q),Y=lerp(sy-62,hy-50,q);if(k>.08){halo(b,X,Y,40+34*g,P.titan,k);for(let i=0;i<18;i++){const h=clamp((a+1.15-i*.035)/.4);if(h<=0||h>=1)continue;const m=i*2.4,R=(1-h)*(92+i%4*10);star(i%2?f:b,X+cos(m+h*2)*R,Y+sin(m+h*2)*R*.7,8+i%3*4,i%3?P.titan:P.aur,3)}
  if(q>.02)trail(b,X+d*6,Y,lerp(X,sx,min(1,q*1.2)),lerp(Y,sy-62,min(1,q*1.2)),24,P.titan,k,t);if(q>.02)for(const s of [-1,1])ribbon(b,b,u=>[lerp(X+d*8,sx-d*10,u),lerp(Y,sy-62,u)+s*sin(u*PI*2+t*6)*17,true],0,min(1,q*1.2),6,tint(P.aur,k),54);knuckle(f,X,Y,lerp(.4,1.28,g),-d*PI/2,d,P.cobalt,k);for(const j of [0])ribbon(b,f,u=>{const m=u*TAU+t*(j?-5:4),c=cos(m)*42*g,s=sin(m)*13*g,A=j?.75:-.75;return [X+c*cos(A)-s*sin(A),Y+c*sin(A)+s*cos(A),sin(m)>0]},0,1,4,tint(j?P.aur:P.titan,k),50)}
 if(a>=0){hit(b,f,px,hy-50,a,P.titan,88,8041,38);for(let i=0;i<10;i++){const m=i/10*TAU+.2,e=out(a/.34);star(i%2?f:b,px+cos(m)*(18+60*e),hy-50+sin(m)*(16+44*e),17*fade(a,.26,.3),i%2?P.aur:P.titan,3)}lens(f,px-d*22,hy-50,102,9,P.aur,a,.22);wave(b,px,hy+7,112,P.titan,a,.46,.27)}
});
// 大地塊：草頂、斷層與石紋；m 為鏡射
const turf=(g,x,y,W,H,m,k,lit)=>shape(g,x,y,[-W-2,-H-6,W+2,H*.55],0,(u,v)=>{u*=m;const n=noise(v*7+60,u*2+30)*9,w=W-(v>0?v*1.1:0)-n*.6;if(u<-W+(u<0?n*.2:0)||u>w||v<-H-2+noise(u*6+90,8)*5||v>H*.5-abs(u)*.4)return 0;if(v<-H+7+noise(u*8,20)*5)return P.moss[v<-H+3?5:u<0?3:4];if(u<-W+4)return lit?P.jade[6]:P.loam[1];const s=mod(v+u*.22+n*.5,15);return s<1.6?P.loam[1]:P.loam[s<6?4:s<11?3:2]},P.loam[0],k);
add('15-02','28,30,18',(b,f,{a,t,px,hy})=>{ // 大地重構：兩塊大地掀離地面，合攏夾住玩家，接縫迸光
 const up=out((a+1)/.4),c=S((a+.16)/.16)**1.8,k=S((a+1)/.12)*fade(a,.32,.26),lit=a>-.03;if(k>.08){const X=lerp(88,37,c),Y=hy+lerp(34,-28-8*(1-c),up);for(const s of [-1,1]){shape(b,px+s*88,hy+9,[-42,-12,42,12],0,(u,v)=>hypot(u/40,v/10)<up?P.loam[hypot(u/40,v/10)<.8?0:1]:0,0,k);turf(s>0?b:f,px+s*(X+(c<1?sin(t*26)*1.4:0)),Y,33,44,s,k,lit)}for(let i=0;i<8;i++){const s=i%2?1:-1,h=mod(t*1.3+i*.27,1);rock(i%3?b:f,px+s*(X+(i-4)*8),lerp(hy+6,Y+36,h),4+i%3*2,t*3+i,i+3,P.loam,k*(1-h)*(1-c))}}
 if(a>=0){hit(b,f,px,hy-44,a,P.jade,78,8051,32);const z=fade(a,.3,.25);if(z>.08){tube(f,u=>[px+sin(u*13)*4,hy+6-u*106],u=>max(1,7*sin(PI*clamp(u*.92+.05))**.6*z),P.jade,z);for(let i=0;i<6;i++){const s=i%2?1:-1,y=hy-12-i*15;tube(f,u=>[px+s*u*(18+i%3*7),y-u*9+sin(u*7+i)*3],u=>2.6*(1-u*.8),P.jade,z)}}chips(f,px,hy-34,a,22,8052,P.loam,P.loam[0],1.4);wave(b,px,hy+8,122,P.moss,a,.46,.26);for(const s of [-1,1])dust(b,px+s*48,hy+9,44,20,a,8053+s,.65)}
});
add('15-03','34,16,34',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 滅世震波：胸前星核急縮，三道拱形震波挾碎岩推過全場
 const c=S((a+.95)/.5),k=S((a+1.05)/.15)*(1-S((a+.12)/.14)),L=abs(px-sx);if(k>.08){const R=lerp(44,10,c);halo(b,sx,sy-58,64,P.titan,k);ball(f,sx-d*6,sy-58,R*.42+5,P.titan,k);for(let j=0;j<3;j++)ribbon(b,f,u=>{const m=u*TAU+t*5+j,A=j*PI/3;return [sx-d*6+cos(m)*R*cos(A)-sin(m)*R*.3*sin(A),sy-58+cos(m)*R*sin(A)+sin(m)*R*.3*cos(A),sin(m)>0]},0,1,4,tint(j===1?P.aur:P.titan,k),44)}
 for(let i=0;i<3;i++){const h=a+.44-i*.2,q=h/.44;if(q<=0||q>1.3)continue;const R=L*q,z=S(q*6)*(1-S((q-1.02)/.26)),H=66+i*16,x=sx-d*R,y=lerp(sy,hy,min(1,q))+7,p=i===1?P.titan:P.aur;shape(i%2?f:b,x,y,[-48,-H-2,48,3],0,(u,v)=>{const U=-u*d,V=-v/H;if(V<0||V>1)return 0;const e=36*sqrt(1-V*V)-12,w=(27+4*sin(V*17+t*20))*(1-V*.8)+1.5,j=(e-U)/w;return j<0||j>1?0:p[j<.22?6:j<.48?5:j<.75?3:2]},p[0],z);for(let j=0;j<4;j++)rock(j%2?f:b,x+d*(j*9-4),y-6-abs(sin(q*9+j))*24-j*3,5+j%3*2,q*8+j,j+i*4,P.stone,z);dust(b,x+d*8,y+2,24,13,mod(h,.3),8060+i,.34)}
 if(a>=0){hit(b,f,px,hy-40,a,P.aur,80,8061,34);cracks(b,px,hy+8,112,out(a/.1),fade(a,.44,.25),8062,P.titan);chips(f,px,hy-14,a,20,8063,P.stone,P.stone[0],1.4);wave(b,px,hy+8,124,P.titan,a,.48,.26);hit(b,f,px,hy-46,a-.2,P.titan,58,8064,20)}
});
basic('創世泰坦',(b,f,{a,t,px,hy})=>{ // 創世開天：上弧雲天、下弧山河分開，初陽在中間迸光
 const o=out((a+.24)/.2),k=vis(a,.16),Y=hy-54;if(k>.08){halo(b,px,Y,58,P.sun,k);ball(b,px,Y,6+17*o,P.sun,k);for(let i=0;i<10;i++){const m=i/10*TAU+t*1.5;shard(b,px+cos(m)*(18+8*o),Y+sin(m)*(18+8*o),(10+i%2*8)*o,3.4,m+PI/2,P.sun,k,i,P.sun[0])}const g=lerp(6,31,o);shape(f,px,Y-g,[-50,-26,50,18],0,(u,v)=>{const e=(u/48)**2;if(e>1)return 0;const c=-14+e*22,w=15*(1-e)+2;return v<c-abs(sin(u*.19))*5||v>c+w?0:P.titan[v<c+3?6:v<c+w*.6?4:3]},P.titan[0],k);shape(f,px,Y+g+6,[-50,-24,50,24],0,(u,v)=>{const e=(u/48)**2;if(e>1)return 0;const c=7-e*18,top=c-9-9*abs(sin(u*.13+1.2))*(1-e);return v<top||v>c+6*(1-e)?0:P.moss[v<top+3?5:v<c-3?3:2]},P.moss[0],k)}
 if(a>=0){hit(b,f,px,Y,a,P.sun,50,8071,18);wave(b,px,hy+6,66,P.titan,a,.36,.28);for(let i=0;i<6;i++)star(f,px+cos(i*1.05)*(20+130*a),Y+sin(i*1.05)*(16+90*a),11*(1-S((a-.2)/.17)),i%2?P.titan:P.sun,3)}
});

// ======== 烈焰精靈 ========
add('16-01','48,20,6',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 火花飛射：掌心連珠射出火星，沿短弧亂竄到身上爆開
 const g=S((a+.7)/.2)*(1-S((a-.02)/.16));if(g>.08){halo(b,sx-d*26,sy-40,40,P.blaze,g);for(let i=0;i<5;i++)lick(b,sx-d*26+(i-2)*6,sy-32,26*g,6,(i-2)*.24,t+i,P.blaze,g)}
 for(let i=0;i<22;i++){const at=i*.024-.42,h=a-at,q=(h+.24)/.24;if(q<=0)continue;const y1=hy-22-(i*19)%62,x1=px+((i*7)%11-5)*4,H=(i%3-1)*30-8,C=u=>[lerp(sx-d*28,x1,u),lerp(sy-40,y1,u)+sin(u*PI)*H];if(q<1){const [x,y]=C(q);ribbon(b,b,u=>{const [X,Y]=C(max(0,q-u*.32));return [X,Y,true]},0,1,4.6,P.blaze,16);ball(f,x,y,4.4+i%3,P.sun)}else if(h<.22){const z=1-S((h-.08)/.14);star(f,x1,y1,(13+i%3*6)*z,i%2?P.sun:P.blaze,4)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.blaze,62,8081,34);embers(f,8082,16,px,hy-10,46,82,a,fade(a,.42,.3));wave(b,px,hy+6,84,P.blaze,a,.4,.27);for(let i=0;i<7;i++){const m=i/7*TAU+.3,e=out(a/.22);lick(i%2?f:b,px+cos(m)*(14+28*e),hy-46+sin(m)*(12+24*e),24*fade(a,.24,.24),6,aim(cos(m),sin(m)),t+i,P.sun,fade(a,.24,.24))}}
});
const brand=(g,x,y,s,k,lit)=>shape(g,x,y,[-13*s,-17*s,13*s,12*s],0,(u,v)=>{u/=s;v/=s;const w=v>-1?11*sqrt(max(0,1-((v+1)/11.5)**2)):11*(1-(-1-v)/15)**.7+sin(v*.8)*1.2,A=abs(u);if(v<-16||A>w)return 0;const W=v>3?5*sqrt(max(0,1-((v-3)/6)**2)):5*(1-(3-v)/12);return v>-9&&A<W?P.blaze[lit?6:5]:P.blaze[A>w-2?2:u<0?4:3]},P.blaze[0],k);
add('16-02','50,16,6',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 灼熱附體：火種鑽進胸口化成烙印，火舌自肩、腰、足邊竄出
 if(held){halo(b,px,hy-34,48,P.blaze,.5+.12*sin(t*7));for(let i=0;i<9;i++){const s=(i-4)/4,H=(i%2?30:20)+7*sin(t*5+i*2);lick(i%2?b:f,px+s*31,hy+5-abs(s)*3,H,6,s*.16,t+i,P.blaze,1)}for(const s of [-1,1])lick(b,px+s*22,hy-56,24+5*sin(t*6+s),6,s*.3,t+s,P.blaze,1);brand(f,px,hy-38,.62,1,sin(t*8)>0);embers(f,8091,7,px,hy-8,30,70,mod(t,4),.9);return}
 const q=S((a+.62)/.5),k=fade(a,.4,.3),g=S((a+.95)/.2);if(a<-.1){const x=lerp(sx-d*24,px,q),y=lerp(sy-44,hy-40,q)-sin(q*PI)*52;halo(b,x,y,42,P.blaze,g);for(let j=4;j>0;j--){const e=max(0,q-j*.05),X=lerp(sx-d*24,px,e),Y=lerp(sy-44,hy-40,e)-sin(e*PI)*52;lick(b,X,Y+6,30-j*4,8-j,d*1.1,t+j,P.blaze,g*(1-j*.15))}brand(f,x,y,1.05,g,true)}
 else{const z=S((a+.14)/.2);halo(b,px,hy-40,74,P.blaze,k);for(let i=0;i<11;i++){const s=(i-5)/5,at=(i*3%5)*.05;lick(i%2?b:f,px+s*37,hy+7-abs(s)*4,(i%2?78:36)*S((a+.12-at)/.16)*(1-abs(s)*.4),i%2?12:8,s*.2,t+i*1.3,i%4===1?P.sun:P.blaze,k)}brand(f,px,hy-40,lerp(1.05,.75,z),k,sin(t*20)>0)}
 for(const [i,at] of [0,.14,.28].entries()){const h=a-at;if(h>=0)hit(b,f,px+[0,-18,16][i],hy-[42,60,24][i],h,P.blaze,[66,40,40][i],8092+i,[26,12,12][i])}if(a>=0){wave(b,px,hy+6,90,P.blaze,a,.42,.27);embers(f,8095,14,px,hy-8,44,88,a,k)}
});
add('16-03','50,22,6',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 火焰躍動：每次落腳都燃起一叢焰花，第三躍在身前綻開
 const x2=px+d*36;for(const [i,at] of [-.81,-.51,0].entries()){const h=a-at,u=(i+1)/3,x=lerp(sx,x2,u),y=lerp(sy,hy,u)+5,k=S(h/.05)*(i<2?1-S((h-.42)/.24):fade(a,.4,.28));if(h<0||k<.08)continue;const n=i===2?9:7,H=i===2?74:42+i*8;ribbon(b,f,v=>{const m=v*TAU;return [x+cos(m)*(18+n*2.4*out(h/.2)),y+sin(m)*(6+n*.6),sin(m)>0]},0,1,5,tint(P.sun,k),40);for(let j=0;j<n;j++){const s=(j-(n-1)/2)/((n-1)/2);lick(j%2?b:f,x+s*(i===2?42:26),y-abs(s)*2,H*(1-abs(s)*.52)*(.7+.3*sin(t*13+j)**2)*S(h/.1),i===2?12:8.5,s*.52,t+j,j%3===1?P.sun:P.blaze,k)}if(h<.3){lens(f,x,y-10,46+i*8,6,P.sun,h,.2);star(f,x,y-22,24*(1-h/.3),P.sun,4)}}
 for(const [a0,a1,u0,u1] of [[-1.15,-.81,0,1/3],[-.81,-.51,1/3,2/3],[-.51,0,2/3,1]]){const q=clamp((a-a0)/(a1-a0)),k=S(q*5)*(1-S((a-a1)/.12));if(k>.08)for(const o of [0,1])ribbon(b,b,v=>{const e=v*q,u=lerp(u0,u1,e);return [lerp(sx,x2,u),lerp(sy,hy,u)-24-o*18-sin(e*PI)*46,true]},max(0,.0),1,o?6:11,tint(o?P.sun:P.blaze,k*.9),30)}
 if(a>=0){hit(b,f,px,hy-44,a,P.blaze,78,8101,34);wave(b,px,hy+7,108,P.sun,a,.46,.27);embers(f,8102,20,px,hy-8,58,96,a,fade(a,.5,.25))}
});
basic('烈焰精靈',(b,f,{a,t,px,hy,d})=>{ // 焰心開蓮：貼地火線奔來，命中時翻開三層金紅火瓣
 const q=S((a+.25)/.23),k=vis(a,.17),x=px+d*lerp(106,0,q);if(a<0&&k>.08){for(let i=0;i<8;i++){const X=x+d*i*11;if((X-px)*d<110)lick(i%2?b:f,X,hy+6,(26-i*2.4)*(.8+.2*sin(t*30+i)),7,d*.5,t+i,i%2?P.blaze:P.sun,k)}ball(f,x,hy-6,6,P.sun,k)}
 const o=out((a+.07)/.13);if(o>.04&&k>.08){halo(b,px,hy-26,52,P.blaze,k);for(const [L,n,sp,g,p] of [[54,7,1.35,b,P.blaze],[42,6,1.02,b,P.sun],[31,5,.72,f,P.blaze]])for(let i=0;i<n;i++){const s=(i-(n-1)/2)/((n-1)/2);petal(g,px+s*8,hy+6,L*o*(1-abs(s)*.12),11,s*sp*o,p,k)}ball(f,px,hy-1,6*o,P.sun,k)}
 if(a>=0){hit(b,f,px,hy-34,a,P.blaze,46,8111,16);embers(f,8112,9,px,hy-10,32,60,a,1-S((a-.24)/.14));wave(b,px,hy+7,62,P.sun,a,.36,.28)}
});

// ======== 洪流精靈 ========
add('17-01','8,22,54',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 水流衝擊：雙掌噴出滾捲水柱，撞上後掀起浪冠
 const q=S((a+.3)/.3),e=S((a-.1)/.22),k=S((a+.6)/.1)*(1-S((a-.24)/.16)),X=sx-d*24,Y=sy-42,C=(u,o=0,ph=0)=>[lerp(X,px+d*6,u),lerp(Y,hy-46,u)+sin(u*11-t*17+ph)*o,true];if(k>.08){for(let i=0;i<6;i++){const m=i/6*TAU+t*6;curl(b,X+cos(m)*15,Y+sin(m)*15,.5,i%2?1:-1,P.aqua,k*(1-S((a+.02)/.1)))}if(q>.03&&q>e){shape(b,0,0,[min(X,px)-10,min(Y,hy-46)-34,max(X,px)+10,max(Y,hy-46)+34],0,(x,y)=>{const u=(x-X)/(px+d*6-X);if(u<e||u>q)return 0;const w=(13+u*9)*(q<1?sqrt(clamp((q-u)/.13)):1)+sin(x*.22+t*30*d)*2,v=(y-lerp(Y,hy-46,u))/w;if(abs(v)>1)return 0;const c=sin(x*.13+v*2.4+t*34*d);return abs(v)>.8?P.aqua[5]:c>.72?P.aqua[6]:c>.1?P.aqua[4]:v<0?P.aqua[3]:P.aqua[2]},P.aqua[0],k);for(const s of [-1,1])ribbon(f,b,u=>{const [x,y]=C(u,24*(q<1?clamp((q-u)/.2):1),s*PI/2);return [x,y,cos(u*11-t*17+s*PI/2)>0]},e,q,5,tint(P.aqua,k),60)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.aqua,74,8121,30);splash(b,f,px,hy+4,a,52,66);for(let i=0;i<9;i++){const m=(i/8-.5)*2.6+(d>0?PI:0),h=out(a/.3);drop(i%2?f:b,px+cos(m)*(18+62*h),hy-46+sin(m)*44*h+70*a*a,.8+i%3*.2,P.aqua,fade(a,.36,.22))}wave(b,px,hy+7,106,P.aqua,a,.46,.27)}
});
const puddle=(b,f,px,y,R,k,t)=>{shape(b,px,y,[-R-1,-R*.3-1,R+1,R*.3+1],0,(u,v)=>{const e=hypot(u/R,v/(R*.28))+(noise(u*3+40,v*8+90)-.5)*.2;if(e>1)return 0;return mod(e*3-t*.9,1)<.16?P.aqua[5]:P.aqua[e>.85?4:e>.5?2:1]},P.aqua[0],k)};
add('17-02','8,26,40',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 潮濕侵蝕：水團當頭澆下，濕痕沿身滴落並聚成泥濘水窪
 const wet=(k,q)=>{puddle(b,f,px,hy+6,48*q,k,t);for(let i=0;i<7;i++){const x=px+(i-3)*9.5,y0=hy-82+abs(i-3)*9,L=(17+i*13%22)*q;tube(i%3?f:b,u=>[x+sin(u*4+i)*1.6,y0+u*L],u=>1.4+2.6*u*u,P.aqua,k);const u=mod(t*.9+i*.37,1);drop(i%2?f:b,x,lerp(y0+L,hy+4,u*u),.6,P.aqua,k*S((1-u)*6)*S(q*2-1))}for(let i=0;i<6;i++){const s=i%2?1:-1,x=px+s*(20+i%3*6),y=hy-18-i*10;shape(i%2?f:b,x,y,[-5,-5,5,5],0,(u,v)=>{const e=hypot(u,v)/(2.6+1.4*q);return e>1?0:e>.62?P.sap[4]:P.sap[1]},P.sap[0],k*S(q*2-.6))}};
 if(held){halo(b,px,hy-30,46,P.aqua,.35);wet(1,1);return}
 const g=out((a+.95)/.3),q=S((a+.18)/.18)**1.7,k=S((a+.95)/.1),Y=lerp(hy-138,hy-84,q);if(a<.02){halo(b,px,Y,54,P.aqua,k);shape(f,px,Y+3*sin(t*9),[-44*g,-27*g,44*g,30*g],0,(u,v)=>{const w=1+.1*sin(atan2(v,u)*5+t*11),e=hypot(u/(40*g),v/((v>0?25:21)*g))/w;if(e>1)return 0;return hypot(u+14*g,v+8*g)<6*g?P.aqua[6]:e>.86?P.aqua[5]:mod(v+sin(u*.16+t*8)*5+60,12)<2.6?P.aqua[4]:P.aqua[v<0?3:2]},P.aqua[0],k);for(let i=0;i<9;i++){const h=clamp((a+.95-i*.05)/.32),m=i*2.4;if(h<1)drop(i%2?f:b,px+cos(m)*(1-h)*84,Y+sin(m)*(1-h)*58,.85,P.aqua,S(h*4))}}
 if(a>=0){splash(b,f,px,hy-62,a,40,34);hit(b,f,px,hy-66,a,P.aqua,56,8131,20);wet(fade(a,.62,.2),out(a/.34));wave(b,px,hy+6,88,P.aqua,a-.08,.42,.27)}
});
add('17-03','6,20,50',(b,f,{a,t,px,hy})=>{ // 水幕：寬瀑自天傾落罩住玩家，落地向兩側捲開
 const q=S((a+.34)/.34)**1.5,e=S((a-.12)/.24),k=S((a+.6)/.1)*(1-S((a-.3)/.2)),T=hy-168,B=lerp(T+16,hy+6,q),Z=lerp(T,hy-6,e);if(k>.08){for(let i=0;i<5;i++)cloud(b,px+(i-2)*28,T+8+i%2*5,.62,k*(1-e),8140+i,P.aqua);if(q>.04)for(const z of [0,1])shape(z?f:b,px,Z,[-58,0,58,max(2,B-Z)],0,(u,v)=>{const A=abs(u),w=48+v*.05+sin(v*.16-t*20)*2;if(A>w||v>B-Z-noise(u*6+60,30)*14*(1-q))return 0;const c=noise(u*3.4+200,v*.8-t*300)*.75+(.5+.5*sin(u*.5+sin(v*.045-t*9)*1.6))*.3;if(z)return A>w-12&&c>.42||c>.7?P.aqua[c>.76?6:5]:0;return c>.6?P.aqua[5]:c>.45?P.aqua[3]:P.aqua[A>w-8?3:1]},z?0:P.aqua[0],z?k:k*.9)}
 if(a>=0){hit(b,f,px,hy-18,a,P.aqua,78,8141,30);for(const s of [-1,1]){surf(s>0?b:f,px+s*(26+42*out(a/.4)),hy+9,.78*S(a/.1)*fade(a,.34,.26),s,fade(a,.36,.24),t)}splash(b,f,px,hy+5,a-.03,58,50);wave(b,px,hy+8,126,P.aqua,a,.48,.26)}
});
// 錦鯉：頭朝 an，尾鰭擺動
const koi=(g,x,y,s,an,m,k,t)=>shape(g,x,y,[-24*s,-34*s,24*s,46*s],an,(u,v)=>{u=u*m/s;v/=s;const bend=sin(v*.07+t*14)*5*clamp((v+10)/40);u-=bend;const A=abs(u);if(v>18){const e=(v-18)/26,w=4+17*e;return e<1&&A<w&&A>w*.55*max(0,e-.45)?P.aqua[mod(atan2(u,v)*14+9,2)<.6?6:u<0?4:3]:0}const w=12.5*sqrt(max(0,1-((v+6)/26)**2));if(v>-14&&v<3&&A>w-1&&A<w+11*(1-abs(v+6)/9))return P.aqua[mod(v,3)<1?2:5];if(A>w)return 0;if(v<-17)return hypot(A-6,v+20)<2.3?P.aqua[0]:P.aqua[u<0?6:5];if(noise(u*7+44,v*5+80)>.58)return P.aqua[6];const c=hypot(mod(u+20,6)-3,mod(v+(floor((u+20)/6)%2)*3+40,6)-1);return c>2.7&&c<3.7?P.aqua[2]:P.aqua[u<-2?5:u<5?4:3]},P.aqua[0],k);
basic('洪流精靈',(b,f,{a,t,px,hy,d})=>{ // 洪流躍鯉：藍鯉自水帶躍起，翻身以尾拍下浪花
 const q=S((a+.25)/.27),k=vis(a,.14),C=u=>[px+d*lerp(98,2,u),hy-28-sin(u*PI*.86)*58],[x,y]=C(q),[x1,y1]=C(min(1.05,q+.05));if(k>.08){tube(b,u=>C(u*q),u=>2+7*u,P.aqua,k);ribbon(b,b,u=>{const [X,Y]=C(u*q);return [X,Y+sin(u*14-t*12)*11,true]},0,1,5,tint(P.titan,k),50);puddle(b,f,px+d*98,hy+4,24,k,t);koi(f,x,y,1.02,aim(x1-x,y1-y),-d,k,t);for(let i=0;i<5;i++)drop(i%2?f:b,x+d*(16+i*7),y-10+i*8,.55,P.aqua,k)}
 if(a>=0){hit(b,f,px,hy-46,a,P.aqua,46,8151,16);const g=out(a/.12),z=1-S((a-.18)/.16);if(z>.08)tube(f,u=>{const m=-1.4+u*3*g;return [px-d*cos(m)*34+d*8,hy-44+sin(m)*40]},u=>max(.8,8*sin(PI*clamp(u*.94+.03))**.7),P.aqua,z);splash(b,f,px,hy+4,a,34,34,1-S((a-.2)/.16))}
});

// ======== 颶風精靈 ========
// 月牙風刃：厚背薄刃，內緣帶渦線
const gale=(g,x,y,R,an,k,p=P.gust)=>shape(g,x,y,[-R-1,-R-1,R+1,R+1],an,(u,v)=>{const e=hypot(u,v),n=hypot(u,v-R*.5);if(e>R||n<R*.94)return 0;const j=(R-e)/max(1,R*.5);return p[e>R-2.4?6:j<.35?5:j<.62?4:mod(u,7)<2?2:3]},p[0],k);
add('18-01','10,34,32',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 風刃連射：五道月牙風刃一上一下交錯飛斬
 for(let i=0;i<5;i++){const at=(i-4)*.13,h=a-at,q=(h+.3)/.3;if(q<=0)continue;const s=i%2?1:-1,y1=hy-48+s*(i===4?0:13),C=u=>[lerp(sx-d*20,px,u),lerp(sy-48,y1,u)+s*sin(u*PI)*36],R=i===4?33:24;if(q<1.12){const [x,y]=C(q),[x1,y1]=C(q+.04),k=S(q*6)*(1-S((q-1)/.12));for(let j=1;j<3;j++){const [X,Y]=C(max(0,q-j*.09));gale(b,X,Y,R*(1-j*.13),aim(x1-x,y1-y),k*(.5-j*.13))}for(const o of [-1,1])ribbon(b,b,u=>{const [X,Y]=C(max(0,q-u*.35));return [X,Y+o*R*.72,true]},0,1,4,tint(P.gust,k),22);gale(i%2?f:b,x,y,R,aim(x1-x,y1-y),k)}if(h>=0&&h<.34){hit(b,f,px,y1,h,P.gust,i===4?66:36,8161+i,i===4?26:9);lens(f,px,y1,i===4?86:56,5,P.gust,h,.2,s*d*.6)}}
 if(a>=0){for(let i=0;i<5;i++){const m=i*1.26,e=out(a/.35);curl(i%2?f:b,px+cos(m)*(20+42*e),hy-44+sin(m)*(18+30*e),.62,i%2?1:-1,P.gust,fade(a,.32,.26))}wave(b,px,hy+6,96,P.gust,a,.44,.27)}
});
add('18-02','10,36,32',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 疾風加速：風帶越拉越長，本體裹成風錐撞入
 const u0=clamp((a+.92)/.92)**2.55,k=S((a+.7)/.2)*(1-S((a-.08)/.2)),x=lerp(sx,px+d*30,u0),y=lerp(sy,hy,u0)-46-10*sin(PI*u0);if(k>.08){halo(b,x,y,62,P.gust,k);for(let i=0;i<7;i++)ribbon(b,b,u=>[lerp(x+d*6,x+d*(40+110*u0),u),y-40+i*13+sin(u*8+t*14+i)*4*u,true],0,1,i%2?5:9,tint(i%3===1?P.wind:P.gust,k),36);for(let j=0;j<5;j++){const X=x+d*(j*14-24),R=10+j*9;ribbon(b,f,u=>{const m=u*TAU*.82+t*22+j;return [X+cos(m)*R*.3,y+sin(m)*R,cos(m)*d<0]},0,1,6,tint(P.gust,k*S(u0*3)),40)}for(let i=0;i<3;i++){const e=u0-.16*(i+1);if(e>.02){const X=lerp(sx,px+d*30,e),Y=lerp(sy,hy,e)-44;for(let j=0;j<3;j++)curl(b,X+d*(j-1)*8,Y-22+j*24,.82-i*.13,j%2?d:-d,P.gust,k*(.75-i*.2))}}shard(f,x-d*36,y,36*S(u0*2.4),11,-d*PI/2,P.gust,k,4,P.gust[0])}
 if(a>=0){hit(b,f,px,hy-46,a,P.gust,80,8171,34);lens(f,px-d*28,hy-46,108,9,P.gust,a,.22);const z=fade(a,.32,.26);for(let i=0;i<4;i++){const e=out((a-i*.03)/.3);if(e>0)ribbon(b,f,u=>{const m=u*TAU;return [px-d*(6+e*(20+i*15))+cos(m)*6,hy-46+sin(m)*(12+e*(34-i*5)),cos(m)*d>0]},0,1,5.5-i,tint(P.gust,z),44)}wave(b,px,hy+7,94,P.gust,a,.42,.27)}
});
// 漏斗風柱：上寬下窄的旋帶，前後分層
const funnel=(b,f,px,hy,H,R0,R1,n,t,k,p=P.gust)=>{for(let j=0;j<n;j++){const e=j/(n-1),R=lerp(R0,R1,e**1.3),Y=hy+3-e*H,X=px+sin(t*3+e*3)*5*e;ribbon(b,f,u=>{const m=u*TAU*.88+t*(10-e*4)+j*1.3;return [X+cos(m)*R,Y+sin(m)*R*.26-u*5,sin(m)>0]},0,1,6.5+e*3,tint(j%3===2?P.wind:p,k),46)}};
add('18-03','10,34,34',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 旋風牽引：風柱捲著飛葉吸附在身上，拖住腳步
 const leaves=(n,R,H,k)=>{for(let i=0;i<n;i++){const u=mod(i*.31+t*.45,1),m=i*2.4+t*7,r=lerp(R*.5,R,u);leaf(sin(m)>0?f:b,px+cos(m)*r,hy-6-u*H+sin(m)*r*.25,1.05,m*1.7,k*S(sin(u*PI)*2))}};
 if(held){funnel(b,f,px,hy,74,20,42,5,t,.85);leaves(7,46,72,1);return}
 const q=S((a+.55)/.5),g=S((a+1)/.4),k=S((a+1)/.12)*fade(a,.5,.25),X=lerp(sx-d*30,px,q),Y=lerp(sy,hy,q);if(k>.08){halo(b,X,Y-50,70,P.gust,k);funnel(b,f,X,Y,112*g,12,58*g,8,t,k);if(a>-.3)leaves(12,62,104,k*S((a+.3)/.2));for(let i=0;i<8;i++){const h=mod(t*1.2+i*.37,1),m=i*.8+h*2.4,R=(1-h)*108+18;if(a<.1)ribbon(b,f,u=>{const M=m-u*.5,r=R+u*16;return [X+cos(M)*r,Y-40+sin(M)*r*.5,sin(M)>0]},0,1,4,tint(P.wind,k*S(h*4)*q),16)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.gust,68,8181,26);for(let i=0;i<3;i++)wave(b,px,hy+4-i*30,104-i*14,P.gust,.42-min(.42,a+i*.03)+.02,.44,.27);motes(f,8182,14,px,hy-50,50,36,a,.74,P.gust,30)}
});
basic('颶風精靈',(b,f,{a,t,px,hy,d})=>{ // 颶眼旋切：風帶由寬收窄，中空風眼橫向鑽入
 const q=S((a+.24)/.22),k=vis(a,.15),x=px+d*lerp(80,14,q),y=hy-52;if(k>.08){halo(b,x,y,44,P.gust,k);for(let j=0;j<7;j++){const e=j/6,R=lerp(4,37,e)*(1-.2*q),X=x-d*18+d*e*58;ribbon(b,f,u=>{const m=u*TAU*.9+t*24-e*3;return [X+cos(m)*R*.32,y+sin(m)*R,cos(m)*d<0]},0,1,6,tint(j%3===1?P.wind:P.gust,k),42)}ball(f,x-d*21,y,3.4,P.gust,k)}
 if(a>=0){hit(b,f,px,y,a,P.gust,46,8191,18);const z=1-S((a-.2)/.16),e=out(a/.2);for(let i=0;i<4;i++){const m=i*PI/2+.6;gale(i%2?f:b,px+cos(m)*(14+26*e),y+sin(m)*(12+22*e),15,aim(cos(m),sin(m)),z)}wave(b,px,hy+6,56,P.gust,a,.34,.28)}
});

// ======== 大地精靈王 ========
add('19-01','34,28,14',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 地脈重擊：發光地脈奔到腳下，撐裂地面隆起岩叢
 const q=S((a+.62)/.56),k=S((a+.75)/.1)*fade(a,.42,.24),X=sx-d*14;if(k>.08){for(const s of [-1,0,1]){const C=u=>[lerp(X,px,u),lerp(sy,hy,u)+7+s*sin(u*PI)*9+sin(u*19+s*2)*3];tube(b,u=>C(u*q),u=>(s?3.4:5.6)*(1-.3*u),P.loam,k);tube(b,u=>C(u*q),u=>(s?1.2:2.4),P.moss,k)}const [x,y]=[lerp(X,px,q),lerp(sy,hy,q)+4];if(q<1&&q>.02){for(let i=0;i<4;i++)rock(i%2?f:b,x+d*i*9,y-6-abs(sin(t*13+i))*9,8-i,t*5+i,i+2,P.loam,k,P.moss);dust(b,x+d*12,y+4,26,14,mod(t,.3),8200,.34)}}
 if(a>-.06){const g=out((a+.05)/.13)*(1-S((a-.42)/.2));for(const [x,H,W,n,z] of [[-42,46,13,-.42,0],[40,52,14,.4,0],[-20,76,15,-.2,0],[19,88,16,.16,0],[-31,30,12,-.6,1],[30,34,12,.55,1],[2,26,15,.05,1]])if(g>.04){shard(z?f:b,px+x*.86,hy+(z?11:4),H*g,W,n,P.loam,1,x+60,P.loam[0]);if(!z)shard(b,px+x*.86+3,hy+3,H*g*.55,W*.4,n,P.moss,1,x+61,P.moss[0])}}
 if(a>=0){hit(b,f,px,hy-34,a,P.sun,78,8201,32);chips(f,px,hy-18,a,24,8202,P.loam,P.loam[0],1.5);cracks(b,px,hy+8,104,out(a/.1),k,8203,P.moss);wave(b,px,hy+8,116,P.loam,a,.46,.26);dust(f,px,hy+12,66,22,a,8204,.6)}
});
// 岩層肩甲：厚岩板，頂面長苔、下緣崩裂
const slab=(g,x,y,W,H,s,n,k,lit)=>shape(g,x,y,[-W-2,-H-8,W+2,H+4],s*.2,(u,v)=>{const U=u*s,top=-H+(U/W)**2*7-1+noise(u*5+n*30,8)*3,low=H*.55-abs(U)*.12+noise(u*7+n*50,40)*7-3,w=W-abs(v)*.25;if(abs(U)>w||v<top||v>low)return 0;if(v<top+2.6)return lit?P.sun[5]:P.moss[4];if(v>low-2.4)return P.loam[1];const c=abs(noise(u*2.6+n*20,v*3+30)-.5);return c<.03?P.loam[1]:P.loam[U<-W*.35?5:v<top+10?4:U>W*.5?2:3]},P.loam[0],k);
add('19-02','30,30,16',(b,f,{a,t,px,hy,held})=>{ // 岩層護甲：三層岩殼由外往內扣上雙肩，縫間生苔
 const k=held?1:fade(a,.52,.24);if(k<.08)return;halo(b,px,hy-50,70,P.moss,k*(held?.35:.6*S((a+.9)/.4)));for(let i=2;i>=0;i--){const h=held?1:a+.86-(2-i)*.29,q=held?1:S(h/.24);if(h<=0)continue;for(const s of [-1,1]){const x=px+s*lerp(96,33+i*6,q),y=hy-80+i*21-lerp(34,0,q),W=25-i*2;slab(i===2?b:f,x,y,W,13,s,i,k*S(q*3),held?floor(t*1.6)%3===i:h>.2&&h<.42);if(!held&&h>.22&&h<.5){star(f,x+s*W*.7,y-9,20*(1-(h-.22)/.28),P.sun,3);dust(b,x+s*8,hy+6,20,11,h-.22,8210+i,.3)}}}
 for(const s of [-1,1])for(let i=0;i<3;i++){const q=held?1:S((a+.1-i*.03)/.2);if(q>.05)leaf(f,px+s*(26+i*11),hy-97+i*13,1.1*q,s*(.6+i*.5)+(s<0?PI:0)+sin(t*2+i)*.1,k)}
 if(!held&&a>=0){hit(b,f,px,hy-50,a,P.sun,70,8211,26);wave(b,px,hy+7,110,P.moss,a,.46,.27);chips(f,px,hy-40,a,12,8212,P.loam,P.loam[0],1.1)}
},'shield');
const BRANCH=[[0,-24,0,-60,9],[0,-34,-38,-84,6.4],[0,-40,40,-92,6.4],[0,-58,-14,-116,6],[0,-58,20,-122,5.4],[-22,-64,-56,-66,4],[24,-70,60,-70,4]];
add('19-03','14,38,18',(b,f,{a,t,px,hy})=>{ // 地脈回春：綠光沿地脈匯回腳下，枝幹在背後抽高開滿綠葉
 const c=S((a+1.15)/.6),g=S((a+.72)/.72),k=S((a+1.15)/.15)*fade(a,.52,.22);if(k<.08)return;halo(b,px,hy-60,86,P.jade,k*(.3+.6*g));for(let i=0;i<6;i++){const m=i/6*TAU+.4,R=120,C=u=>[px+cos(m)*R*(1-u),hy+6+sin(m)*R*.24*(1-u)+sin(u*13+i)*3];tube(sin(m)>0?f:b,u=>C(lerp(max(0,c*1.3-.55),min(1,c*1.1),u)),u=>1.2+2.6*u,P.jade,k*(1-S((a+.1)/.3)))}
 for(const [i,[x0,y0,x1,y1,w]] of BRANCH.entries()){const q=S((g*1.7-(i?.35+i*.07:0))/.6);if(q>.04)tube(b,u=>{const e=u*q;return [px+lerp(x0,x1,e)+sin(e*5+i)*3,hy+4+lerp(y0,y1,e)]},u=>w*(1-u*.55),P.wood2,k)}
 for(let i=0;i<34;i++){const B=BRANCH[1+i%6],q=S((g*1.9-.75-(i%7)*.05)/.3);if(q<.05)continue;const m=i*2.4,r=7+i%4*7,x=px+B[2]+cos(m)*r,y=hy+4+B[3]+sin(m)*r*.72;leaf(b,x,y,(1.15+i%3*.2)*q,m+sin(t*2+i)*.15,k)}for(let i=0;i<6;i++){const q=S((a+.12-i*.03)/.16);if(q>.05){const B=BRANCH[i+1];gem(b,px+B[2]+(i%2?7:-7),hy+2+B[3],.6*q,P.jade,k)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.jade,72,8221,22);for(let i=0;i<3;i++)wave(b,px,hy+7-i*34,116-i*22,P.jade,a-i*.06,.46,.27);for(let i=0;i<10;i++){const u=mod(a*1.3+i*.21,1);leaf(i%2?f:b,px+(i-4.5)*13+sin(u*7+i)*8,hy-112+u*108,1,u*7+i,k*sin(u*PI))}motes(f,8222,18,px,hy-28,50,32,a,.85,P.jade,84)}
});
basic('大地精靈王',(b,f,{a,px,hy})=>{ // 地王起岳：三座青苔岩峰頂起，中央主峰戴金冠
 const k=vis(a,.18),g=i=>out((a+.24-i*.07)/.1);if(k>.08){for(const [i,x,H,W] of [[0,-31,48,20],[1,31,60,22],[2,0,86,27]]){const h=H*g(i);if(h>3){peak(b,px+x,hy+6,W,h,i+3,P.loam,k);peak(b,px+x-W*.2,hy+7,W*.6,h*.5,i+13,P.moss,k)}}if(g(2)>.2)crown(b,px,hy+4-86*g(2),.62,k);for(const x of [-42,-14,16,42])rock(f,px+x,hy+6,9*g(1),x,abs(x),P.loam,k,P.moss)}
 if(a>=0){hit(b,f,px,hy-46,a,P.sun,46,8231,16);chips(f,px,hy-14,a,11,8232,P.loam,P.loam[0],1.1);dust(f,px,hy+10,52,16,a,8233,.36);wave(b,px,hy+8,72,P.moss,a,.36,.27)}
});

// ======== 乙太元素神 ========
// 單一元素彈體：0 岩、1 水、2 火、3 風
const orbE=(b,f,n,x,y,s,d,t,k)=>{if(n===0)rock(f,x,y,15*s,t*7,8,P.loam,k,P.sun);else if(n===1){ball(f,x,y,12*s,P.aqua,k);for(let i=0;i<3;i++)drop(b,x+d*(13+i*8)*s,y+sin(t*14+i*2)*5,(.95-i*.2)*s,P.aqua,k)}else if(n===2){for(let i=0;i<5;i++)lick(b,x+d*2,y+(i-2)*5*s,(36-abs(i-2)*7)*s,8*s,d*1.35,t+i,P.blaze,k);ball(f,x,y,9*s,P.sun,k)}else for(let i=0;i<3;i++)curl(f,x+cos(i*2.1+t*9)*7*s,y+sin(i*2.1+t*9)*7*s,.72*s,i%2?1:-1,P.gust,k)};
add('20-01','24,20,44',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 元素輪轉：岩、水、火、風在背後輪轉，依序脫輪轟擊
 const g=S((a+1.05)/.3),X=sx,Y=sy-56,rot=t*2.6,kw=g*(1-S((a-.04)/.16));if(kw>.08){halo(b,X,Y,62,P.ether,kw);ribbon(b,b,u=>{const m=u*TAU+rot;return [X+cos(m)*48*g,Y+sin(m)*48*g,true]},0,1,5,tint(P.aur,kw),60);for(let i=0;i<8;i++){const m=i/8*TAU+rot;gem(b,X+cos(m)*48*g,Y+sin(m)*48*g,.42,P.ether,kw,m)}}
 for(let i=0;i<4;i++){const at=(i-3)*.17,h=a-at,q=S((h+.26)/.26),m=i/4*TAU+rot,x0=X+cos(m)*48*g,y0=Y+sin(m)*48*g,y1=hy-[26,40,54,64][i],x1=px+[-8,9,-5,0][i],go=1-S(h/.03),k=g*go;if(k>.08){const x=lerp(x0,x1,q),y=lerp(y0,y1,q)-sin(q*PI)*(i%2?-24:28);if(q>.05)ribbon(b,b,u=>{const e=q*(1-u*.4);return [lerp(x0,x1,e),lerp(y0,y1,e)-sin(e*PI)*(i%2?-24:28),true]},0,1,9,tint(ELEM[i],k),22);orbE(b,f,i,x,y,1+q*.2,d,t,k)}
  if(h>=0&&h<.6){hit(b,f,x1,y1,h,ELEM[i],i===3?66:48,8241+i,i===3?24:13);const z=1-S((h-.2)/.24);if(i===0){chips(f,x1,y1,h,10,8245,P.loam,P.loam[0],1.1);for(let j=0;j<4;j++)shard(b,px+(j-1.5)*18,hy+6,30*S(h/.08)*z,8,(j-1.5)*.24,P.loam,z,j,P.loam[0])}else if(i===1)splash(b,f,x1,hy+3,h,38,40);else if(i===2)for(let j=0;j<6;j++){const n=j/6*TAU;lick(j%2?f:b,x1+cos(n)*(12+60*h),y1+sin(n)*(10+46*h),34*z,8,aim(cos(n),sin(n)),t+j,P.blaze,z)}else for(let j=0;j<3;j++)ribbon(b,f,u=>{const n=u*TAU*.9+t*14+j*2,R=28+j*11+50*h;return [x1+cos(n)*R,y1+(j-1)*17+sin(n)*R*.27,sin(n)>0]},0,1,6,tint(P.gust,z),44)}}
 if(a>=0)wave(b,px,hy+7,100,P.ether,a,.44,.27)
});
add('20-02','30,12,56',(b,f,{a,t,px,hy})=>{ // 乙太爆裂：紫晶核向內坍縮出裂紋，炸成放射晶片
 const c=S((a+.55)/.52),k=S((a+.9)/.15)*(1-S(a/.03)),Y=hy-56,R=lerp(40,17,c),j=c>.5?sin(t*80)*1.6:0;if(k>.08){halo(b,px,Y,78,P.ether,k);shape(f,px+j,Y,[-R-2,-R*1.3,R+2,R*1.3],sin(t*2)*.2,(u,v)=>{const x=u/R,y=v/(R*1.26),e=abs(x)+abs(y)*.92;if(e>1.12||abs(x)>.86)return 0;const m=floor(mod(atan2(y,x)*8/TAU,8)),q=mod(atan2(y,x)*8/TAU,1);if(q<.07||abs(e-.56)<.045)return P.ether[c>.45?6:5];return P.ether[e<.56?[5,4,5,3,2,3,4,5][m]:[4,3,5,2,1,2,3,4][m]]},P.ether[0],k);for(let i=0;i<12;i++){const h=mod(t*1.5+i*.29,1),m=i*2.4;xtal(i%2?f:b,px+cos(m)*(1-h)*92,Y+sin(m)*(1-h)*70,11*(1-h)+3,3.6,m+PI/2,P.ether,k*S(h*4))}for(let i=0;i<3;i++){const h=mod(t*1.7+i/3,1);ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*(74-46*h),Y+sin(m)*(58-36*h),sin(m)>0]},0,1,3.4,tint(P.vio,k*sin(h*PI)),50)}}
 if(a>=0){hit(b,f,px,Y,a,P.ether,90,8251,40);const z=fade(a,.36,.28);for(let i=0;i<18;i++){const m=i/18*TAU+i%2*.1,e=out(a/.32),r=(16+i%3*8)+(56+i%4*13)*e;xtal(i%2?f:b,px+cos(m)*r,Y+sin(m)*r*.82+22*a*a,19-i%3*4,5.6-i%3,m+PI/2,i%4===0?P.vio:P.ether,z)}for(let i=0;i<4;i++)lens(f,px,Y,96,6,P.ether,a-i*.012,.22,i*PI/4);wave(b,px,hy+7,116,P.ether,a,.46,.27)}
});
add('20-03','34,32,40',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 元素歸一：四股元素由四角旋進匯成白星，凝成一束射出
 const c=S((a+1.2)/.75),k=S((a+1.2)/.15)*(1-S((a-.16)/.2)),X=lerp(sx,px,.22),Y=min(sy,hy)-92,q=S((a+.12)/.12);if(k>.08){for(let i=0;i<4;i++){const m0=i*PI/2+PI/4,C=u=>{const R=104*(1-u),m=m0+u*3.4+t*.9;return [X+cos(m)*R,Y+sin(m)*R*.62]},z=k*(1-S((a+.1)/.12));if(z>.08){ribbon(i%2?f:b,b,u=>[...C(u*c),true],0,1,9,tint(ELEM[i],z),50);const [x,y]=C(max(.0,c*.96-.12));if(c<.94)orbE(b,f,i,x,y,.78,1,t,z)}}
  halo(b,X,Y,40+34*c,P.sun,k);const r=(5+13*c)*(1+.08*sin(t*40));ball(f,X,Y,r,P.cream,k);for(let i=0;i<4;i++)ribbon(b,f,u=>{const m=u*1.5+i*PI/2+t*7;return [X+cos(m)*(r+7),Y+sin(m)*(r+7),true]},0,c,4.4,tint(ELEM[i],k),20);for(let i=0;i<7;i++){const m=i/7*TAU+t*2;shard(b,X+cos(m)*(r+9),Y+sin(m)*(r+9),(16+i%2*9)*S((c-.6)/.4),5,m+PI/2,P.cream,k,i,P.loam[1])}
  if(q>.03){const x1=px-d*14,y1=hy-46,w=1-S((a-.1)/.24)*.85;for(let i=0;i<4;i++)ribbon(f,b,u=>[lerp(X,x1,u),lerp(Y,y1,u)+sin(u*12-t*22+i*PI/2)*20*w,cos(u*12-t*22+i*PI/2)>0],0,q,5.5,tint(ELEM[i],k),54);ribbon(f,f,u=>[lerp(X,x1,u),lerp(Y,y1,u),true],0,q,17*w,tint(P.cream,k),46)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.cream,84,8261,28);for(let i=0;i<4;i++){hit(b,f,px+cos(i*PI/2+.8)*26,hy-46+sin(i*PI/2+.8)*22,a-.04-i*.03,ELEM[i],36,8262+i,9);wave(b,px,hy+7,70+i*18,ELEM[i],a-i*.05,.42,.27)}}
});
basic('乙太元素神',(b,f,{a,t,px,hy})=>{ // 乙太織光：四色靈絲由四角編向中央，凝出白星
 const q=S((a+.25)/.22),k=vis(a,.15),Y=hy-54;if(k>.08){halo(b,px,Y,48,P.ether,k);for(let i=0;i<4;i++){const sx=i%2?1:-1,sy=i<2?-1:1;for(const o of [0,1])ribbon(o?f:b,b,u=>{const e=1-u;return [px+sx*62*e+sin(u*9+i)*8*e*(o?1:-1),Y+sy*42*e+cos(u*9+i)*8*e*(o?1:-1),true]},max(0,q-.8),q,o?3.4:6.4,tint(ELEM[[2,1,3,0][i]],k),34)}const s=S((a+.1)/.1);if(s>.05){star(f,px,Y,30*s,tint(P.cream,k),6);gem(f,px,Y,.7*s,P.ether,k)}}
 if(a>=0){hit(b,f,px,Y,a,P.cream,46,8271,12);for(let i=0;i<8;i++){const m=i/8*TAU+.2;ball(i%2?f:b,px+cos(m)*(12+150*a),Y+sin(m)*(12+110*a),4,ELEM[i%4],1-S((a-.24)/.13))}wave(b,px,hy+6,60,P.ether,a,.36,.28)}
});

// ---- 接回怪物路由 ----
const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 光罩、方盾與岩甲本身就是防護，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{knuckle,trail,gale,splash,orbit});
})(window);
