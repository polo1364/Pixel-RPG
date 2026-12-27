// 像素版特效 P13：九霄神域 13 種與混沌界海 13 種敵人的普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.paw)return;
const {tint,P,S,clamp,hex,seeded,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cloud,cracks,slam,lick,eye,lamp,trident,curl,plume,xtal,sweep,pike,paw,rift,spot}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.shen=pal('04282c 0a4c50 14807c 30b4a4 84e0c8 d0f8e8 ffffff');
P.abyss=pal('0c0818 241440 442470 70409c a470cc d8b0f0 f8ecff');
P.tide=pal('04141c 0a3440 14606c 249494 5cc8bc b4f0e0 f8fffc');
P.miat=pal('04141c 08242c 0c3c44 14585c 1c7470 3c9c90 70c4b0');
P.miav=pal('0c0818 1c1034 30184c 4a2870 683c94 8c5cb8 b48cd8');
P.arcs=pal('2c44b0 3c6ce0 64a8fc a8dcff e8fbff ffffff ffffff');
P.fossil=pal('1c1420 4c3c44 847060 b8a07c e0cca0 f4e8c8 fffcf0');
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,d:A.sx<A.ex?-1:1});return art};
const ART={},heaven=(id,paint)=>ART['normal/monster/nine-heavens-'+id]=wrap({nodim:true,paint}),chaos=(id,paint)=>ART['normal/monster/chaos-'+id]=wrap({nodim:true,paint});

// ======== 這一批的共用圖形（d＝施術者在哪一側，角度 0 朝上、正值偏向施術者）========
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14));
const hit=(b,f,x,y,h,p,r,seed,n=14)=>slam(b,f,x,y,h,p,r,seed,n);
const zap=(g,pts,seed,k,w=2)=>{if(k<.35)return;const N=pts.length-1,C=u=>{const i=min(N-1,floor(u*N)),e=u*N-i;return [lerp(pts[i][0],pts[i+1][0],e),lerp(pts[i][1],pts[i+1][1],e)]};tube(g,C,u=>max(.6,w*.8*(1-u*.72)),P.arcs,k)};
// 折線雷：由起點到終點，中間固定抖動
const jag=(x0,y0,x1,y1,seed,n=6,w=9)=>{const r=seeded(seed),o=[];n=min(n,max(2,floor(hypot(x1-x0,y1-y0)/11)));for(let i=0;i<=n;i++){const u=i/n,j=i&&i<n?(i%2?1:-1)*(.45+r()*.55)*w:0,L=hypot(x1-x0,y1-y0)||1;o.push([lerp(x0,x1,u)-(y1-y0)/L*j,lerp(y0,y1,u)+(x1-x0)/L*j])}return o};
// 龍首側面：原點在嘴角，鼻尖朝目標；an>0 為低頭，op 為張口角度
const dragon=(b,g,x,y,s,d,an,op,k,p,hp,mane,t)=>{const f=-d,R=an*f,T=(U,v)=>{const X=U*f*s,Y=v*s;return [x+cos(R)*X-sin(R)*Y,y+sin(R)*X+cos(R)*Y]};
 for(let i=0;i<6;i++){const [X,Y]=T(-13-i%2*4,-12+i*4.6),[X2,Y2]=T(-34,-20+i*9);lick(b,X,Y,(27-i*1.6)*s,8*s,aim(X2-X,Y2-Y),i*2+t*.6,mane,k)}
 for(const o of [1,0])tube(o?b:g,u=>T(-5-u*27-o*7,-11-sin(u*2.1)*15-u*4+o*2),u=>max(.9,4.8*(1-u*.86))*s,hp,k);
 shape(g,x,y,[-18*s,-5*s,28*s,12*s].map((v,i)=>f<0&&i%2===0?(i?18*s:-28*s):v),R+op*f,(u,v)=>{const U=u*f/s,V=v/s;if(U<-15||U>25)return 0;if(V<0)return U>5&&U<23&&V>-4+abs(mod(U,6)-3)*1.7?P.cream[6]:0;return V<8.5-max(0,U)*.14-(U<-8?(-8-U)*.5:0)?(V>5?p[2]:p[U<4?3:4]):0},p[0],k);
 shape(g,x,y,[-36*s,-20*s,36*s,9*s],R,(u,v)=>{const U=u*f/s,V=v/s;if(U<-19||U>33)return 0;const top=U<-4?-14-(U+4)*.12:U<10?-15+(U+4)*.5:U<23?-8+(U-10)*.08:-10+max(0,U-28)*1.2,bot=2-max(0,U-27)*.9;if(V>bot)return U>6&&U<29&&V<bot+(3.6-abs(mod(U,6)-3)*1.5)?P.cream[6]:0;if(V<top)return 0;
  if(hypot((U-3)/4,(V+6)/2)<1)return U>2&&U<4.6?P.astral[0]:P.sun[5];if(V+6<-1.6&&V+6>-3.8&&U>-3&&U<9)return p[0];if(hypot(U-28,V+5)<1.5)return p[0];if(U<-6&&hypot(mod(U+V,7)-3.5,mod(V,6)-3)>3.2)return p[2];return p[V<top+2.6?5:V<-3?4:3]},p[0],k);
 for(const o of [0,1])tube(g,u=>T(27-u*(10+o*6),-1+o*3+u*17+sin(u*6+t*13+o)*3),u=>max(.7,1.9*(1-u*.7)),hp,k);return T};
// 重兵：開山闊劍，劍身有鏤紋
const broad=(g,x,y,L,W,an,k,p,core)=>shape(g,x,y,[-20,-1,20,L+34],an,(u,v)=>{const A=abs(u);if(v<0)return 0;if(v<L){const w=v<18?v*W/18:W-(v>L*.62&&v<L*.74?2.6:0);if(A>w)return 0;if(A<1.5)return core[6];if(A<3.2)return core[3];if(A>w-2)return p[u<0?6:5];return mod(v+A*1.5,15)<2?core[4]:p[u<0?4:3]}const z=v-L;if(z<8)return A<19-abs(z-3)*1.8?P.aur[u<-5?6:u<7?4:3]:0;return z<27&&A<2.9?P.shen[floor(z/3)%2?2:1]:hypot(u,z-29)<4.2?P.aur[u<0?6:4]:0},p[0],k);

// ======== 九霄神域 ========
heaven('divine-soldier',(b,f,{a,px,hy,d})=>{ // 九霄迴槍：短槍從側面旋一圈，挑起雲氣後直刺
 const w=clamp((a+.25)/.17),q=S((a+.08)/.08)**1.3,k=vis(a),L=84,n=-d*(PI/2+(1-out(w))*TAU*1.05),bk=20*S((a-.04)/.15),cx=px+d*(lerp(74,34,q)+bk),cy=hy-54;if(k>.08){for(let i=0;i<2;i++)ribbon(b,b,u=>{const m=n+d*(.25+u*1.7*(1-w*.6))+i*PI;return [cx+sin(m)*L*.47,cy-cos(m)*L*.47,true]},0,1,8,tint(i?P.shen:P.air,k*(1-q)),40);for(const [i,x,y,s,m] of [[0,34,-14,.95,1],[1,64,-30,.8,-1],[2,12,-22,.85,-1]]){const g=out((w-.2-i*.22)/.3);if(g>.1)curl(i===1?b:f,px+d*x,hy+y-g*10,s*g,m*d,P.air,k)}pike(f,cx+sin(n)*L/2,cy-cos(n)*L/2,L,n,k,P.shen,.95,P.shen);for(let i=0;i<3;i++)tube(b,u=>[cx+sin(n)*(L/2-42)-sin(n)*u*8,cy-cos(n)*(L/2-42)+u*15+sin(u*5+i+a*30)*2],u=>2.4*(1-u*.6),P.shen,k)}
 if(a>=0){hit(b,f,px,cy,a,P.air,44,6001,16);lens(f,px-d*14,cy,58,5,P.shen,a,.18,0);const g=out(a/.17),z=1-S((a-.13)/.16);for(const s of [-1,1])curl(f,px-d*16*g,cy+s*26*g,.65*g,s*-d,P.air,z)}
});
heaven('thunder-drake',(b,f,{a,t,px,hy,d})=>{ // 龍角吐雷：龍首雙角蓄電，張口吐出三道分岔雷息
 const c=S((a+.25)/.14),q=S((a+.1)/.09),k=vis(a,.17),X=px+d*84,Y=hy-60-6*(1-c);if(k>.08){const T=dragon(b,f,X,Y,1.25,d,lerp(-.22,.06,q),.1+.5*q,k,P.cel,P.aur,P.cel,t);for(let i=0;i<4;i++){const [x,y]=T(-32+i%2*6,-26+i*2);if((floor(t*24)+i)%2)zap(f,jag(x,y,x+(i-1.5)*13,y-16-i%2*9,6010+i+floor(t*24),4,6),i,k*c,1.6);else star(f,x,y,7*c,tint(P.fire,k),2)}
  const [mx,my]=T(24,7);halo(b,mx,my,20+16*q,P.cel,k*c);ball(f,mx,my,2+5*c*(1-S((a-.02)/.1)),P.cel,k);if(q>.3&&a<.19){const F0=floor(t*22);for(let i=0;i<3;i++){const y1=hy-(30+i*26);zap(i===1?f:b,jag(mx,my,px-d*8,y1,6020+i+F0,8,8),6020+i+F0,k,i===1?4:2.6);if(i!==1)zap(f,jag(lerp(mx,px,.5),lerp(my,y1,.5),px+d*(16-i*6),y1+(i-1)*20,6030+i+F0,4,6),6030+i+F0,k,1.6)}}}
 if(a>=0){hit(b,f,px,hy-54,a,P.cel,48,6011,20);for(let i=0;i<3;i++){const m=i/3*TAU+.5,g=out(a/.15);if(a<.24)zap(i%2?f:b,jag(px+cos(m)*16,hy-50+sin(m)*14,px+cos(m)*(24+26*g),hy-50+sin(m)*(20+22*g),6040+i+floor(t*20),4,6),i,1-S((a-.16)/.1),2)}}
});
heaven('law-light',(b,f,{a,t,px,hy,d})=>{ // 法光折射：三面菱鏡懸在四周，折光匯到胸口一點
 const g=out((a+.25)/.1),k=vis(a),Y=hy-52,M=[[d*58,-46,.9],[-d*46,-52,-.7],[d*50,40,2.2]];if(k>.08){const src=[px+d*104,Y-8],pts=M.map(([x,y])=>[px+x,Y+y]);for(let i=0;i<3;i++){const [x,y]=pts[i],e0=S((a+.2-i*.03)/.04),e1=S((a+.1-i*.012)/.07),p=[P.aur,P.shen,P.cel][i],from=i?pts[i-1]:src;if(e0>.05)ribbon(b,b,u=>[lerp(from[0],x,u),lerp(from[1],y,u),true],0,e0,4,tint(P.cream,k),24);if(e1>.05)ribbon(f,f,u=>[lerp(x,px,u),lerp(y,Y,u),true],0,e1,9,tint(p,k),30);halo(b,x,y,30,p,k);xtal(f,x,y,26*g,11*g,M[i][2]*.35+sin(t*5+i)*.1,p,k);for(const s of [-1,1])shard(f,x+s*16*g,y+sin(t*7+i)*3,9,3.4,0,tint(p,k),g,i,p[0]);star(f,x,y-14*g,8*g,tint(P.cream,k),2)}ball(f,px,Y,7*S((a+.05)/.05),P.cream,k)}
 if(a>=0){hit(b,f,px,Y,a,P.shen,48,6051,16);for(let i=0;i<9;i++){const m=i/9*TAU+.2,e=out(a/.16);shard(i%2?f:b,px+cos(m)*(18+30*e),Y+sin(m)*(16+26*e),17*(1-S((a-.08)/.2))+2,4,m+PI/2,[P.aur,P.shen,P.cel][i%3],1,i,P.shen[0])}}
});
// 六角甲片
const hexa=(g,x,y,r,sq,lit,k,p=P.shen)=>shape(g,x,y,[-r-1,-r*sq-1,r+1,r*sq+1],0,(u,v)=>{v/=sq;const e=max(abs(v)*.866+abs(u)*.5,abs(u));if(e>r*.9)return 0;return e>r*.9-3?P.aur[u+v<0?6:3]:e>r*.9-4.4?p[0]:abs(e-r*.42)<1.1?P.aur[lit?6:4]:p[(lit?4:2)+(u+v<-r*.2?1:0)]},p[0],k);
heaven('divine-tortoise',(b,f,{a,t,px,hy,d})=>{ // 玄甲震地：龜甲六角紋依次亮起，甲浪沿地推到腳下掀翻
 const k=vis(a,.17),X=px+d*92,sh=a>-.12&&a<.06?sin(t*80)*1.6:0,g=out((a+.25)/.08),lit=mod((a+.25)/.02,10)-1;if(k>.08){shape(b,X+sh,hy+8,[-44,-54,44,2],0,(u,v)=>{const e=hypot(u/42,v/(48*g));if(v>0||e>1)return 0;if(v>-7||e>.93)return P.aur[u<-12?6:u<14?4:3];if(v>-9.5)return P.shen[0];const R=9,q0=mod(floor(v/(R*1.6)),2)*R*.95,cu=mod(u+q0+R*.95,R*1.9)-R*.95,cv=mod(v,R*1.6)-R*.8,E=max(abs(cv)*.866+abs(cu)*.5,abs(cu)),i=floor((u+q0+60)/(R*1.9))+floor(-v/(R*1.6))*5;if(E>R*.82)return P.aur[u<0?4:2];const on=abs(i%9-lit)<1.4;return on?P.shen[E<4?6:5]:abs(E-3.6)<.9?P.aur[4]:P.shen[u+v*.4<-22?4:u<16?3:2]},P.shen[0],k);
  for(const [x,y,z] of [[0,-47,1],[-24,-38,.7],[24,-38,.7]])xtal(b,X+x+sh,hy+8+y*g-5*z,10*z,5*z,x*.018,P.aur,k*g);
  for(let i=0;i<4;i++){const h=a+.13-i*.043;if(h<0)continue;const x=px+d*(54-i*20),up=out(h/.05)*(1-S((h-.13)/.14)),r=15+i*2.4;for(const s of i===3?[0]:[0,1])hexa(s?f:b,x+s*d*7,hy+4-up*(r*.9+4)+s*8,r*(s?.62:1),.98,h<.09,k*min(1,up*2));if(h<.24)wave(b,x,hy+7,30+i*7,P.gold,h,.24,.28)}}
 if(a>=0){hit(b,f,px,hy-34,a,P.shen,46,6061);wave(b,px,hy+7,84,P.shen,a,.36,.28);for(let i=0;i<6;i++){const s=i%2?1:-1,e=out(a/.22);hexa(i%3?f:b,px+s*(14+i*7*e),hy-14-sin(min(1,a/.3)*PI)*(34+i*5),7+i%3*2,1,true,1-S((a-.18)/.14))}cracks(b,px,hy+7,58,out(a/.1),1-S((a-.18)/.16),6062,P.bronze)}
});
heaven('punishment-spear',(b,f,{a,t,px,hy,d})=>{ // 天罰貫霆：纓槍自高空直落貫地，雷絲沿槍桿迸散
 const q=S((a+.17)/.17)**2,k=vis(a,.18),x=px+d*lerp(34,8,q),y=lerp(hy-128,hy+2,q),n=PI-d*lerp(.3,.1,q),L=122;if(k>.08){const D=[-sin(n),cos(n)];if(a<.02)for(let i=0;i<3;i++)ribbon(b,b,u=>[x+D[0]*(30+u*96)+(i-1)*9,y+D[1]*(30+u*96),true],0,1,i===1?11:5,tint(i===1?P.cel:P.shen,k*q),30);pike(f,x,y,L,n,k,P.cel,1.2,P.shen);for(const s of [-1,1])for(let i=0;i<2;i++)tube(i?b:f,u=>[x+D[0]*(46+u*6)+s*(3+u*20)+sin(u*5+t*14+i)*3,y+D[1]*(46+u*(16-i*22))],u=>3.6*(1-u*.65),i?P.cream:P.shen,k);const n0=floor(t*22);for(let i=0;i<5;i++){const u=16+i*20,s=i%2?1:-1,X=x+D[0]*u,Y=y+D[1]*u;if((n0+i)%3)zap(i%2?f:b,jag(X,Y,X+s*(18+i%3*9),Y+(i%2?-12:10),6070+i+n0,4,6),i,k*S((a+.2)/.06),1.8)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.cel,46,6071,18);cracks(b,px,hy+7,62,out(a/.08),1-S((a-.18)/.16),6072,P.storm);for(let i=0;i<6;i++){const s=i%2?1:-1,g=out(a/.13);if(a<.26)zap(i%3?f:b,jag(px,hy+4,px+s*(26+i*8)*g,hy-4-(i%3)*15*g,6080+i+floor(t*18),5,6),i,1-S((a-.18)/.1),2.2)}wave(b,px,hy+7,70,P.cel,a,.34,.28)}
});
// 羽翼：由翼根張開的一排翎羽
const wing=(b,f,x,y,m,open,s,k,p,tip,n=8)=>{for(let i=n-1;i>=0;i--){const u=i/(n-1),A=m*lerp(.1,lerp(.5,1.85,u),open),L=s*(1.75-u*.75),r=30*L;plume(i>n*.6?b:f,x+m*(4+u*3)*s+sin(A)*r*.82,y-cos(A)*r*.82,L,A,k,p,tip)}tube(f,u=>[x+m*u*30*s*open,y-sin(u*1.7)*15*s-u*7*s],u=>(5.6-u*3)*s,P.aur,k)};
heaven('feather-guard',(b,f,{a,px,hy,d})=>{ // 羽衛穿翎：白羽雙翼展開，六枚金翎斜射穿身
 const o=out((a+.25)/.11),k=vis(a,.1),X=px+d*84,Y=hy-54;if(k>.08){halo(b,X,Y-20,56,P.gold,k*.7);for(const s of [-1,1])wing(b,b,X,Y,s,o,.86,k,P.cream,P.gold,7)}
 for(let i=0;i<6;i++){const at=(i-5)*.021,q=clamp((a-at+.12)/.12);if(q<=0||a-at>.02)continue;const x0=X-d*(8+i%3*5),y0=Y-44+i*11,x1=px+d*2+((i*7)%5-2)*3,y1=hy-76+i*10,x=lerp(x0,x1,q),y=lerp(y0,y1,q),m=aim(x1-x0,y1-y0);ribbon(b,b,u=>[lerp(x0,x,max(0,1-(1-u)*.7)),lerp(y0,y,max(0,1-(1-u)*.7)),true],0,1,5,P.gold,20);plume(f,x-sin(m)*12,y+cos(m)*12,.72,m,1,P.gold,P.cream)}
 if(a>=0){hit(b,f,px,hy-54,a,P.gold,46,6091,18);const r=seeded(6092);for(let i=0;i<9;i++){const m=r()*TAU,v=70+r()*100;plume(i%2?f:b,px+cos(m)*v*a,hy-56+sin(m)*v*a*.8+70*a*a,.38+r()*.16,m+a*8*(i%2?1:-1),1-S((a-.19)/.16),i%3?P.cream:P.gold,P.gold)}}
});
heaven('cloud-dragon-envoy',(b,f,{a,t,px,hy,d})=>{ // 雲龍探首：杖頭雲氣盤繞成帶角靈龍，探首咬向目標
 const g=out((a+.25)/.13),q=S((a+.13)/.13)**1.5,k=vis(a),hx=px+d*lerp(82,24,q)+d*14*S((a-.05)/.14),y=hy-lerp(104,60,q);if(k>.08){const C=u=>[lerp(px+d*108,hx+d*14,u)+sin(u*5.2+1+q*1.5)*d*15*(1-u*.5),lerp(hy-22,y-2,u)+sin(u*7.4+t*4)*17*(1-u*.7)];halo(b,hx,y,44,P.shen,k*.8);tube(b,u=>C(u*g),u=>3.5+u*8.5,P.air,k);for(let i=1;i<9;i++){const [x,Y]=C(i/9*g);if(i/9<g)lick(b,x,Y-5,15,5.4,d*.6,t+i,P.shen,k)}for(const [i,u] of [[0,.12],[1,.42],[2,.72]]){const [x,Y]=C(u*g);curl(i===1?f:b,x,Y+12,.62*g,i%2?d:-d,P.air,k)}dragon(b,f,hx,y,1.12,d,lerp(-.2,.3,q),lerp(.5,.12,S((a+.02)/.05)),k,P.yu,P.aur,P.air,t)}
 if(a>=0){hit(b,f,px,hy-54,a,P.shen,46,6101,16);const e=out(a/.18),z=1-S((a-.14)/.16);for(let i=0;i<4;i++){const m=i/4*TAU+.6;curl(i%2?f:b,px+cos(m)*36*e,hy-48+sin(m)*30*e,.68*e,cos(m)>0?1:-1,P.air,z)}}
});
heaven('rune-puppet',(b,f,{a,t,px,hy,d})=>{ // 神紋旋鎚：棘鎚自側面甩進來，鎚心螺旋神紋亮起
 const q=S((a+.23)/.23)**1.6,k=vis(a),X=px+d*56,Y=hy-88,n=lerp(1.75,-1.0,q),m=d*n,R=66,bk=S((a-.03)/.14)*.35,M=m+d*bk,x=X+sin(M)*R,y=Y+cos(M)*R*.62;if(k>.08){const C=u=>{const e=d*lerp(1.75,n+bk,u);return [X+sin(e)*R,Y+cos(e)*R*.62]};ribbon(b,b,u=>{const [i,j]=C(max(0,1-(1-u)*.75));return [i,j,true]},0,1,20,tint(P.gold,k*(1-S((a-.02)/.1))),50);const hx=X+d*26,hh=Y-20;for(let i=0;i<5;i++){const u=(i+.6)/5.4,cx=lerp(hx,x,u),cy=lerp(hh,y,u)+sin(u*PI)*7;shape(f,cx,cy,[-6,-4,6,4],aim(x-hx,y-hh)-PI/2+(i%2?.5:-.3),(u,v)=>{const e=hypot(u/5.6,v/3.4);return e<1&&e>.45?P.aur[v<0?5:3]:0},P.bronze[0],k)}shape(f,x,y,[-36,-36,36,36],a*9,(u,v)=>{const e=hypot(u,v),A=mod(atan2(v,u)*8/TAU+.5,1)-.5;return e>17&&e<35&&abs(A)*TAU/8*e<(35-e)*.3?P.aur[A<0?6:3]:0},P.bronze[0],k);halo(b,x,y,38,P.shen,k);shape(f,x,y,[-23,-23,23,23],0,(u,v)=>{const e=hypot(u,v),A=atan2(v,u);if(e>22)return 0;if(e>18.6)return P.aur[u+v<-8?6:u+v<10?4:3];if(e>17.2)return P.shen[0];const s=mod(e/5.4-(A+PI)/TAU*2+t*3,1);return s<.36?P.aur[a>-.1?6:4]:P.shen[u+v<-10?4:u+v<9?3:2]},P.shen[0],k)}
 if(a>=0){hit(b,f,px,hy-50,a,P.gold,48,6111,20);chips(f,px,hy-48,a,8,6112,P.aur,P.aur[0],1);wave(b,px,hy+5,62,P.shen,a,.32,.28)}
});
heaven('law-executor',(b,f,{a,t,px,hy,d})=>{ // 神律衡裁：天秤左右傾斜，金砝碼落進玉盤，整盤壓在目標身上
 const g=out((a+.25)/.07),q=S((a+.1)/.1)**1.7,k=vis(a,.17),X=px+d*46,Y=hy-134+(1-g)*-12,tl=a<-.1?sin((a+.25)*26)*.16*g:lerp(sin(3.9)*.16,-.42,q)+.05*sin(a*60)*(1-S(a/.2))*(a>0),R=46;if(k>.08){halo(b,X,Y,34,P.gold,k);tube(b,u=>[X,Y+u*140],u=>3.2,P.aur,k);shape(b,X,Y+146,[-21,-13,21,3],0,(u,v)=>abs(u)<(v<-7?7:v<-2?13:19)&&v<2?P.aur[v>-9&&v<-7||v>-3.4&&v<-2?2:u<-4?6:u<6?4:3]:0,P.aur[0],k);const E=s=>[X-d*s*cos(tl)*R,Y-s*sin(tl)*R*1.0],w=clamp((a+.2)/.1)**2;
  for(const s of [1,-1]){const [x,y]=E(s),L=s>0?46:38,py=y+L;for(const o of [-1,1])tube(b,u=>[x+o*u*19,y+u*L],u=>1.4,P.aur,k);if(s>0){const wy=lerp(py-74,py-15,w);if(a>-.2)shape(f,x,wy,[-14,-20,14,14],0,(u,v)=>{const A=abs(u);if(v<-10)return hypot(u,v+13.5)<5?hypot(u,v+13.5)<2.2?0:P.aur[5]:0;return A<9+(v+10)*.15&&v<13?abs(v+6)<1||abs(v-9)<1?P.bronze[2]:P.aur[u<-4?6:u<4?4:3]:0},P.aur[0],k)}shape(s>0?f:b,x,py,[-25,-5,25,12],0,(u,v)=>{const e=hypot(u/24,v/(v<0?4:10));return e>1?0:v<0?P.yu[v<-1.6?3:5]:v<2.4?P.aur[u<0?6:4]:P.yu[u<-8?5:u<8?4:3]},P.yu[0],k)}
  shape(f,X,Y,[-50,-5,50,5],-d*tl,(u,v)=>abs(u)<R+2&&abs(v)<3.4-abs(u)*.03?P.aur[v<-.6?6:v<1.4?4:3]:0,P.aur[0],k);ball(f,X,Y,7,P.shen,k);xtal(f,X,Y-15,11,5,0,P.aur,k)}
 if(a>=0){hit(b,f,px,hy-56,a,P.gold,46,6121,16);wave(b,px,hy+6,74,P.gold,a,.34,.28);for(const y of [-30,-52])wave(b,px,hy+y,52,P.shen,a-.02,.26,.3);chips(f,px,hy-52,a,7,6122,P.yu,P.yu[0],.9)}
});
// 偃月刀：刀頭朝 an，刃口在 m 側
const guandao=(g,x,y,L,an,m,k)=>shape(g,x,y,[-26,-2,26,L],an,(u,v)=>{u*=m;if(v<0)return 0;if(v<64){const c=v/64,back=-3-17*(1-c)**2,w=19*min(1,c*2.1)**.75*(1-.5*max(0,(c-.6)/.4)),z=back+w-u;if(u<back)return c>.45&&c<.92&&u>back-7+abs(mod(v,14)-7)?P.aur[5]:0;if(z<0)return 0;return z<1.8?P.shen[6]:z<5?P.shen[5]:u<back+2.2?P.aur[5]:abs(u-back-w*.45-sin(v*.32)*1.6)<.9&&c>.25?P.aur[4]:P.shen[u<back+w*.4?2:3]}if(v<76)return abs(u)<10-abs(v-69)*.8?P.aur[u<-2?6:u<3?4:3]:0;return abs(u)<2.6?(mod(v,16)<2.4?P.aur[5]:P.shen[u<0?2:1]):0},P.shen[0],k);
heaven('golden-dragon-general',(b,f,{a,t,px,hy,d})=>{ // 龍鱗偃月：長刀由低處挑起，金鱗沿刀路逐片展開
 const q=S((a+.2)/.22),k=vis(a),X=px+d*66,Y=hy-34,n=lerp(-2.35,-.55,q),m=d*n,R=84;if(k>.08){sweep(b,X,Y,R,24,-2.4,n,d,P.shen,k,1,111);for(let i=0;i<30;i++){const u=i/29,at=lerp(-2.3,-.62,u),h=(n-at)/.25;if(h<=0)continue;const e=out(h/2),A=d*at,r=R+2+(i%3)*7;shape(b,X+sin(A)*r,Y-cos(A)*r,[-7,-8,7,8],A,(U,V)=>{const y=V/7/e,x=U/5.6/e;if(abs(y)>1||abs(x)>(y<0?sqrt(1-y*y):1-y*.5))return 0;return y<-.45?P.aur[6]:abs(x)<.18?P.aur[2]:P.aur[x<0?4:3]},P.bronze[1],k*(1-S((h-7)/3)))}guandao(f,X+sin(m)*R,Y-cos(m)*R,126,m,d,k)}
 if(a>=0){hit(b,f,px,hy-56,a,P.gold,46,6131,18);lens(f,px,hy-58,62,5.5,P.shen,a,.18,-d*1.05);const r=seeded(6132);for(let i=0;i<9;i++){const e=r()*TAU,v=60+r()*100;shape(f,px+cos(e)*v*a,hy-56+sin(e)*v*a*.8+80*a*a,[-5,-6,5,6],e+a*9,(u,w)=>hypot(u/4.4,w/5.4)<1?P.aur[u+w<0?6:4]:0,P.aur[1],1-S((a-.2)/.15))}}
});
heaven('punishment-avatar',(b,f,{a,t,px,hy,d})=>{ // 天罰雷裁：闊劍斜劈而下，金色雷紋從劍身裂出
 const q=S((a+.15)/.15)**1.9,c=S((a+.25)/.12),k=vis(a),X=px+d*58,Y=hy-26,n=lerp(.5,-1.02,q),m=d*n,x=X+sin(m)*92,y=Y-cos(m)*92;if(k>.08){sweep(b,X,Y,95,34,.5,n,d,P.fire,k*(1-S((a-.05)/.12)),1,121);const n0=floor(t*22);for(let i=0;i<5;i++){const u=18+i*15,s=i%2?1:-1,bx=x-sin(m)*u,by=y+cos(m)*u;zap(s>0?f:b,jag(bx,by,bx+cos(m)*s*(22+i*3),by+sin(m)*s*(22+i*3)-9,6140+i+n0,4,6),i,k*c,2)}broad(f,x,y,84,13,m,k,P.cream,P.shen);for(let i=0;i<4;i++)lick(b,x-sin(m)*(6+i*18),y+cos(m)*(6+i*18),20*c,6,m+d*.7,t+i,P.sun,k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.sun,50,6141,20);lens(f,px,hy-54,70,6,P.gold,a,.18,-d*.62);for(let i=0;i<5;i++){const s=i%2?1:-1,g=out(a/.12);if(a<.24)zap(f,jag(px,hy-54,px+s*(24+i*7)*g,hy-54+(i-2)*22*g,6150+i+floor(t*18),5,7),i,1-S((a-.16)/.1),2.4)}}
});
heaven('divine-guard',(b,f,{a,t,px,hy,d})=>{ // 神衛擲盾：金龍圓盾旋飛撞上目標，再折返施術者手邊
 const go=S((a+.2)/.2)**1.3,bk=S((a-.03)/.2),k=S((a+.25)/.03)*(1-S((a-.2)/.12)),x=px+d*(lerp(96,8,go)+bk*84),y=hy-54-sin((a<0?go:bk)*PI)*(a<0?16:-14),n=t*15*d;if(k>.08){for(let i=0;i<3;i++)ribbon(b,b,u=>[x+(a<.03?d:-d)*(16+u*(a<.03?64*go:60*bk)),y-22+i*22,true],0,1,i===1?9:5,tint(i===1?P.shen:P.gold,k*(1-S((a-.16)/.1))),24);halo(b,x,y,44,P.gold,k*.7);const sq=.82;shape(f,x,y,[-34,-34,34,34],0,(U,V)=>{const u=(U/sq*cos(n)+V*sin(n)),v=-U/sq*sin(n)+V*cos(n),e=hypot(u,v),A=atan2(v,u);if(e>32.5)return 0;if(e>26.5)return mod(A*14/TAU,1)<.26&&abs(e-29.5)<1.8?P.shen[5]:P.aur[U+V<-16?6:U+V<16?5:3];if(e>25)return P.shen[0];const g=8+(A+PI)/TAU*13,w=4.6-(A+PI)/TAU*2.6,i=abs(e-g);if(i<w||hypot(u+21,v-1)<4.6)return hypot(u+22,v)<1.4?P.zhu[3]:i>w-1.3&&i<w?P.aur[3]:P.aur[mod(A*9,1)<.3?4:6];if(e<4.6)return P.aur[u+v<0?6:4];return P.shen[U+V<-12?4:U+V<14?3:2]},P.bronze[0],k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.gold,46,6161,18);for(let i=0;i<7;i++){const m=(i/7-.5)*2.6+(d>0?PI:0),g=out(a/.14);shard(f,px+cos(m)*(18+26*g),hy-54+sin(m)*(18+26*g),15*(1-S((a-.08)/.18))+2,3.6,m+PI/2,P.gold,1,i,P.aur[1])}}
});
heaven('responsive-dragon',(b,f,{a,t,px,hy,d})=>{ // 應龍行雨：金青雙翼在上空張開，青雨從羽隙斜落
 const o=out((a+.25)/.12),fl=sin(clamp((a+.13)/.2)*PI)*.18,k=vis(a,.17),X=px+d*18,Y=hy-100;if(k>.08){halo(b,X,Y-6,66,P.shen,k*.8);for(const s of [-1,1])wing(b,b,X,Y,s,o*(1-fl),1.18,k,P.gold,P.shen,8);const r=seeded(6171);for(let i=0;i<40;i++){const x0=(r()-.5)*112,sp=r(),h=(a+.17-sp*.2);if(h<0||h>.15)continue;const u=h/.13,x=px+x0-d*u*16+d*14,y=lerp(Y-4+sp*8,hy+6,min(1,u));if(u<1){shape(i%3?f:b,x,y,[-3,-19,3,8],d*.17,(U,V)=>abs(U)<(V<0?1.9*(V+19)/19:2.3*(1-(V/8)**2))?P.shen[V<-6?3:V<2?5:6]:0,P.shen[1],k)}else wave(b,x,hy+6+(i%3)*2,11,P.shen,h-.13,.1,.35)}}
 if(a>=0){hit(b,f,px,hy-54,a,P.shen,48,6172,18);wave(b,px,hy+7,78,P.shen,a,.36,.28);motes(f,6173,14,px,hy-40,44,34,a,.4,P.water,-30)}
});

// ======== 混沌界海 ========
chaos('young-beast',(b,f,{a,px,hy,d})=>{ // 幼獸撲爪：左右前爪先後踩下，各留下一枚紫色獸印
 for(const [i,at,x,y] of [[0,-.07,16,66],[1,0,-6,44]]){const h=a-at,q=S((h+.16)/.16)**1.7,k=S((a+.25)/.03)*(1-S((h-.08)/.12));if(h>-.18&&k>.08){const X=px+d*lerp(58+i*14,x,q),Y=hy-lerp(126,y,q),m=aim(-d*44,60);for(let j=0;j<3;j++)lick(b,X+d*(14+j*6),Y-20-j*8,26-j*4,7,m+PI,j+a*9,j%2?P.tide:P.vio,k);paw(f,X,Y,.86,m,k,P.abyss)}
  if(h>=0){const z=1-S((h-.2)/.14),X=px+d*x,Y=hy-y,g=out(h/.06);if(z>.08){halo(b,X,Y,34,P.vio,z);shape(h<.1?b:f,X,Y,[-24,-24,24,24],-d*.4,(u,v)=>{u/=g;v/=g;if(hypot(u/12,(v-7)/9)<1)return P.vio[hypot(u/8,(v-7)/5.6)<1?5:3];for(let n=0;n<4;n++){const c=(n-1.5)*8.6,o=abs(n-1.5)*4;if(hypot((u-c)/4,(v+9-o)/5.6)<1)return P.vio[v+9-o<0?5:4]}return 0},P.vio[0],z)}if(h<(i?.6:.3))hit(b,f,X,Y,h,P.vio,i?42:26,6201+i,i?14:7)}}
 if(a>=0){wave(b,px,hy+5,58,P.vio,a,.36,.28);motes(f,6203,16,px,hy-46,42,32,a,.42,P.vio,28)}
});
chaos('outer-spirit',(b,f,{a,t,px,hy,d})=>{ // 邪眸凝視：豎瞳收成一線射出紫光，兩枚骨鉤從左右夾住目標
 const o=out((a+.25)/.09)*(1-S((a-.13)/.12)),nr=S((a+.14)/.12),c=S((a+.11)/.11)**1.5,k=vis(a),X=px+d*82,Y=hy-74;if(k>.08){halo(b,X,Y,46,P.vio,k);for(let i=0;i<7;i++){const m=-1.5+i*.5;lick(b,X+sin(m)*20,Y-cos(m)*11,24+i%2*8,6,m,t+i,i%2?P.abyss:P.tide,k)}eye(f,X,Y,1.12,max(.06,o),P.abyss,k,(u,v,e)=>e>7.8?P.abyss[1]:abs(u)<lerp(4,1.1,nr)*(1-(v/8)**2)?P.astral[0]:P.vio[e<4?5:e<6?4:3]);if(nr>.4&&a<.17){for(let i=0;i<3;i++)ribbon(i?b:f,b,u=>[lerp(X-d*16,px,u),lerp(Y,hy-54,u)+(i?(i-1.5)*18*sin(u*PI):0),true],0,S((nr-.4)/.4),i?5:11,tint(i?P.abyss:P.vio,k),34)}
  for(const s of [-1,1]){const R=lerp(64,25,c);tube(s*d>0?b:f,u=>[px+s*(R*sin(.25+u*2.2)+6*(1-c)),hy-6-u*84+(1-c)*10],u=>max(.9,8*(1-u)**.75),P.fossil,k)}}
 if(a>=0){hit(b,f,px,hy-54,a,P.vio,46,6211,16);motes(f,6213,14,px,hy-50,40,32,a,.4,P.vio,22);chips(f,px,hy-50,a,6,6212,P.fossil,P.fossil[0],.8)}
});
// 古神面甲：左右不對稱的裂面，part 決定只畫某一塊
const mask=(g,x,y,s,an,k,part)=>shape(g,x,y,[-32*s,-44*s,32*s,44*s],an,(u,v)=>{u/=s;v/=s;const A=abs(u),id=(v<-9+u*.35?0:2)+(u<sin(v*.3)*3?0:1);if(part>=0&&id!==part)return 0;const w=v<-22?24-(-22-v)*.95:v<6?25-abs(v+8)*.1:24-(v-6)*.62;const sp=[-20,-7,7,20].some(c=>v<-20&&v>-43+abs(c)*.6&&abs(u-c)<(v+43-abs(c)*.6)*.24);if(v>39||A>w&&!sp)return 0;if(v<-40&&!sp)return 0;const ex=A-11,ey=v+3+ex*.35;if(hypot(ex/7.6,ey/4)<1)return hypot(ex/3,ey/2.6)<1?P.tide[6]:P.tide[0];if(A<2.6&&v>-14&&v<14)return P.fossil[u<0?6:4];if(v>18&&v<27&&A<11&&mod(u,5.5)<3.6)return P.astral[0];if(A>w-2.6)return P.fossil[2];if(abs(A-17-sin(v*.2)*2)<1)return P.tide[3];return P.fossil[u+v*.4<-13?5:u<9?4:3]},P.fossil[0],k);
chaos('ancient-shadow',(b,f,{a,t,px,hy,d})=>{ // 古神裂面：巨大面甲從暗影浮現壓上前，碎成四塊錯開
 const g=S((a+.25)/.12),q=S((a+.1)/.1)**1.5,k=S((a+.25)/.05)*(1-S((a-.2)/.14)),X=px+d*lerp(44,20,q),Y=hy-64,br=out((a-.0)/.18);if(k>.08){halo(b,X,Y,62,P.abyss,k);for(let i=0;i<9;i++){const m=i/9*TAU+.3;lick(b,X+sin(m)*24,Y-cos(m)*30,(28+i%3*8)*g,9,m*.6,t+i*1.7,i%3?P.abyss:P.tide,k*(1-br))}const horns=(G,s,ox,oy,z)=>{for(const [o,L,w] of [[8,30,6.5],[20,40,7.5]])tube(G,u=>[X+ox+s*(o+u*u*14+sin(u*PI)*6)*z,Y+oy-(26-o*.5+u*L)*z],u=>max(.9,w*(1-u*.9)),P.fossil,k)};if(a<0){const z=lerp(.7,1.08,g);for(const s of [-1,1])horns(b,s,0,0,z);mask(b,X,Y,z,0,k*g,-1)}if(a>=0)for(let i=0;i<4;i++){const sx=i%2?1:-1,sy=i<2?-1:1;if(i<2)horns(b,sx,sx*(4+br*26),sy*(2+br*12)+br*br*10,1.08);mask(i<2?b:f,X+sx*(4+br*26),Y+sy*(2+br*12)+br*br*10,1.08,sx*sy*br*.4,k,i)}if(a<0&&a>-.06)for(let i=0;i<3;i++)zap(b,jag(X,Y,X+(i-1)*24,Y+(i%2?-40:36),6220+i,5,5),i,1,1.8)}
 if(a>=0){hit(b,f,px,hy-56,a,P.tide,46,6221,14);chips(f,px,hy-56,a,10,6222,P.fossil,P.fossil[0],1.1)}
});
// 觸腕：沿曲線的肉腕，內側一排吸盤
const tentacle=(g,C,w,k,side,p=P.abyss)=>{tube(g,C,w,p,k);for(let i=1;i<11;i++){const u=i/11,[x,y]=C(u),[x2,y2]=C(u+.02),m=aim(x2-x,y2-y),r=w(u)*.42;if(r<1)continue;const X=x+cos(m)*side*w(u)*.55,Y=y+sin(m)*side*w(u)*.55;shape(g,X,Y,[-r-1,-r-1,r+1,r+1],0,(U,V)=>{const e=hypot(U,V)/r;return e>1?0:e>.5?P.gold[4]:P.gold[1]},0,k)}};
chaos('seaeye-squid',(b,f,{a,t,px,hy,d})=>{ // 海眼捲鬚：腳下轉出海眼，兩條觸腕翻出，逐圈捲緊
 const o=out((a+.25)/.1),r0=S((a+.2)/.16),c=S((a+.1)/.12),k=vis(a,.17);if(k>.08){shape(b,px,hy+6,[-62,-20,62,20],0,(u,v)=>{const e=hypot(u/60,v/18)/o;if(e>1)return 0;const s=mod(e*2.6-(atan2(v*3.3,u)+PI)/TAU*2+t*2.4,1);return e<.2?P.tide[0]:e>.93?P.tide[5]:s<.22?P.tide[5]:s<.5?P.tide[3]:P.tide[e<.55?1:2]},P.tide[0],k);
  tentacle(b,u=>{const e=u*r0;return [px-d*(46-e*18*c)+sin(e*3.1)*-d*16+d*e*e*lerp(4,54,c),hy+4-sin(min(1,e*1.15)*PI*.62)*lerp(112,96,c)]},u=>max(1.2,9.5*(1-u*.82)),k,d);{const W=lerp(50,27,c),C=e=>[px+d*cos(e*TAU*1.4)*lerp(W+6,W-3,e),hy+5-e*66+sin(e*TAU*1.4)*8];for(let i=0;i<3;i++){const e0=i/2.8,e1=min(r0,(i+1)/2.8+.012);if(e1<=e0+.03)continue;tentacle(i%2?b:f,u=>C(lerp(e0,e1,u)),u=>max(1.2,9.5*(1-lerp(e0,e1,u)*.8)),k,i%2?d:-d)}}}
 if(a>=0){hit(b,f,px,hy-42,a,P.tide,46,6231);motes(f,6232,18,px,hy-30,50,30,a,.42,P.tide,44);wave(b,px,hy+7,74,P.tide,a,.34,.28)}
});
const cloak=(g,x,y,s,d,k,t,p=P.abyss,face=true)=>shape(g,x,y,[-40*s,-96*s,40*s,4*s],0,(u,v)=>{const U=u*d/s,V=v/s,h=-V;if(h<0||h>94)return 0;const lean=(h-40)*-.16,c=U-lean,w=h>62?19*sqrt(max(0,1-((h-68)/25)**2)):15+(62-h)*.2+(U>0?(62-h)*.16:0);if(abs(c)>w)return 0;if(h<14&&noise(U*5+60,20+t*3)>h/14+.12)return 0;if(face&&hypot((c+4)/11,(h-68)/14)<1)return hypot((c+4)/9,(h-68)/12)<1?P.cream[c<-8?6:c<1?5:4]:p[0];if(h>58&&h<63)return P.aur[c<-3?6:4];if(abs(h-7-abs(sin(U*.5))*3)<1.2)return P.aur[4];return p[mod(U*1.3+sin(h*.12)*5,13)<2?1:c<-w*.4?4:c<w*.3?3:2]},p[0],k);
chaos('faceless-traveler',(b,f,{a,t,px,hy,d})=>{ // 無面掠影：空白兜帽沿地滑過目標身後，衣襬在身前拖出暗痕
 const q=S((a+.2)/.3),k=S((a+.25)/.03)*(1-S((a-.14)/.14)),x=px+d*lerp(94,-52,q);if(k>.08){for(let i=2;i>0;i--)if(q>.05)cloak(b,x+d*i*17,hy+7,.94,d,k*(.62-i*.17),t,P.abyss,false);cloak(b,x,hy+7,.94,d,k,t);for(let i=0;i<4;i++)ribbon(i%2?b:f,b,u=>[lerp(px+d*98,x+d*8,u),hy-10-i*15+sin(u*7+i*2+t*5)*4,true],0,1,i%2?7:11,tint(i===2?P.tide:P.abyss,k*(1-S((a-.04)/.14))),46)}
 if(a>=0){hit(b,f,px,hy-50,a,P.abyss,44,6241,14);lens(f,px,hy-54,64,6,P.vio,a,.2,-d*.18);const r=seeded(6242);for(let i=0;i<8;i++){const m=r()*TAU,v=50+r()*80;shape(f,px+cos(m)*v*a-d*50*a,hy-50+sin(m)*v*a*.7+30*a*a,[-4,-9,4,9],m+a*7,(u,w)=>abs(u)<3.4*(1-(w/9)**2)?P.abyss[u<0?4:2]:0,P.abyss[0],1-S((a-.2)/.15))}}
});
chaos('mist-demon',(b,f,{a,t,px,hy})=>{ // 霧妖迴瘴：青紫兩股瘴氣交錯盤身，頭頂凝出一對獸瞳
 const g=out((a+.25)/.14),e=S((a+.12)/.07),k=vis(a,.18);if(k>.08){for(const [i,p] of [[0,P.miat],[1,P.miav]]){const C=u=>{const m=i*PI+t*5+u*TAU*1.05,R=lerp(62,34,g)*(1-u*.12);return [px+cos(m)*R,hy-6-u*88*g+sin(m)*10,sin(m)>0]};ribbon(b,f,C,0,1,9,tint(p,k),80);for(let j=0;j<5;j++){const [x,y,fr]=C(.05+j*.2);cloud(fr&&j<2?f:b,x,y+4,j%2?.42:.34,k*g,6260+j+i*7,p)}}const Y=hy-112;cloud(b,px-14,Y+10,.7,k*g,6275,P.miat);cloud(b,px+16,Y+8,.7,k*g,6276,P.miav);cloud(b,px,Y+6,.8,k*g,6277,P.miav);if(e>.1)for(const s of [-1,1])halo(b,px+s*17,Y-2,20,P.sun,k*e);for(let i=0;i<5;i++)lick(b,px+(i-2)*17,Y-4,(26-abs(i-2)*5)*g,8,(i-2)*.32,t+i*1.7,i%2?P.miat:P.miav,k);for(const s of [-1,1])shape(f,px+s*17,Y-2,[-15,-9,15,9],s*.42,(u,v)=>{const w=5.4*e*(1-(u/14)**2);if(abs(v)>w)return 0;return abs(u)<1.5?P.astral[0]:abs(v)>w-1.4?P.sun[4]:P.sun[6]},P.abyss[0],k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.vio,46,6251,14);const q=out(a/.2),z=1-S((a-.14)/.16);for(let i=0;i<5;i++){const m=i/5*TAU+.2;curl(i%2?f:b,px+cos(m)*38*q,hy-46+sin(m)*30*q,.66*q,cos(m)>0?1:-1,i%2?P.tide:P.vio,z)}}
});
chaos('rift-parasite',(b,f,{a,t,px,hy,d})=>{ // 寄生尾刺：甲節長尾從高處拱過來，倒鉤突刺後抽離
 const c=S((a+.24)/.14),q=S((a+.09)/.09)**1.5,bk=S((a-.05)/.15),k=vis(a),tx=px+d*(lerp(48,4,q)+bk*30),ty=hy-lerp(102,56,q)-bk*22,B=[px+d*96,hy+2],M=[px+d*lerp(104,86,q),hy-150];if(k>.08){const C=u=>{const v=1-u;return [v*v*B[0]+2*v*u*M[0]+u*u*tx,v*v*B[1]+2*v*u*M[1]+u*u*ty]},N=22,G=c;tube(f,u=>C(u*G),u=>10-u*4,P.abyss,k);for(let i=0;i<N;i++){const u=i/(N-1)*G*.94,[x,y]=C(u),[x2,y2]=C(u+.02),m=aim(x2-x,y2-y),r=13.5-i*.32;shape(f,x,y,[-r-6,-8,r+6,8],m,(U,V)=>{const A=abs(U);if(A>r)return A<r+5.5-abs(V-2)*1.6&&i%2?P.fossil[U<0?5:3]:0;if(abs(V)>6.6-(A/r)**2*2.6)return 0;if(V<-3.4+(A/r)**2*2)return P.tide[U<0?4:2];return P.abyss[U<-r*.4?5:U<r*.35?3:2]},P.abyss[0],k)}const [x,y]=C(G),[x2,y2]=C(G-.03),m=aim(x-x2,y-y2);shape(f,x,y,[-17,-32,17,8],m,(u,v)=>{const A=abs(u);if(v>7)return 0;if(v>-7)return hypot(u/10,v/7.4)<1?P.abyss[u<-2?4:2]:0;const w=(v+32)*.3;if(A<w)return P.fossil[u<-1?6:u<2?4:3];for(const s of [-1,1]){const U=u*s;if(v>-20&&v<-8&&U>=w-.5&&U<w+7-(-8-v)*.0-abs(v+10)*.7)return P.fossil[s<0?5:3]}return 0},P.fossil[0],k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.vio,44,6261,18);lens(f,px-d*6,hy-48,54,5,P.vio,a,.18,-d*.75);motes(f,6262,12,px,hy-44,34,26,a,.4,P.tide,-30)}
});
chaos('ancient-remains',(b,f,{a,px,hy,d})=>{ // 殘骨合肋：巨獸脊骨破土拱起，兩列肋骨由外往內扣合
 const up=out((a+.25)/.13),c=S((a+.11)/.11)**1.6,k=vis(a,.17);if(k>.08){for(let i=0;i<9;i++){const h=clamp(up*1.35-i*.045),y=hy+8-i*12.5*h,x=px+d*20-d*sin(i/8*PI)*9*h;if(h<.1)continue;shape(b,x,y,[-16,-10,16,10],0,(u,v)=>{const A=abs(u);if(hypot(u/7.4,v/6)<1)return P.fossil[v<-2?6:u<0?5:4];if(A<14-abs(v)*2.4&&abs(v)<4)return P.fossil[u<0?5:3];return A<2.4&&v<-3&&v>-9.6?P.fossil[6]:0},P.fossil[0],k)}
  for(let i=0;i<4;i++)for(const s of [-1,1]){const y=hy-16-i*21,g=clamp(up*1.4-.25-i*.06),R=lerp(58,33,c)-abs(i-1.5)*2.4;if(g<.1)continue;const C=u=>{const m=lerp(-.35,lerp(.7,2.55,c),u*g);return [px+d*8*(1-u)+s*(R*sin(m+.45)),y-12*cos(m)+u*13]};tube(b,u=>C(u*.55),u=>5-u*.6,P.fossil,k);tube(f,u=>C(.5+u*.5),u=>max(.9,4.7*(1-u*.85)),P.fossil,k)}for(let i=0;i<4;i++)tube(b,u=>[px+d*20+(i-1.5)*9,hy-92+i*9+u*20+sin(u*5+i+a*20)*2],u=>2.2*(1-u*.6),P.tide,k*up)}
 if(a<.0&&a>-.24)chips(f,px+d*14,hy+4,a+.24,7,6271,P.fossil,P.fossil[0],.9);if(a>=0){hit(b,f,px,hy-50,a,P.fossil,46,6272,14);wave(b,px,hy+6,64,P.tide,a,.32,.28);chips(f,px,hy-50,a,8,6273,P.fossil,P.fossil[0],.9)}
});
chaos('evil-god-scion',(b,f,{a,t,px,hy,d})=>{ // 邪角咒珠：一對彎角間聚出暗紫咒珠，打中後沿金紋迸裂
 const c=S((a+.25)/.14),q=clamp((a+.1)/.1)**1.4,k=vis(a),X=px+d*80,Y=hy-50;if(k>.08){for(const s of [-1,1])tube(s*d>0?b:f,u=>[X+s*(9+sin(u*2.5)*23),Y+30-u*78+sin(u*3)*4],u=>max(1,9.5*(1-u)**.8),P.abyss,k);for(const s of [-1,1])for(let i=1;i<5;i++){const u=i*.16,w=9.5*(1-u)**.8;shape(s*d>0?b:f,X+s*(9+sin(u*2.5)*23),Y+30-u*78+sin(u*3)*4,[-w-1,-1.6,w+1,1.6],s*(.5-u*.9),(U,V)=>abs(U)<w&&abs(V)<1.3?P.aur[U<0?5:3]:0,0,k)}tube(f,u=>[X-15+u*30,Y+30+sin(u*PI)*4],u=>4.6,P.aur,k);
  const x=lerp(X,px+d*2,q),y=lerp(Y-24,hy-54,q)-sin(q*PI)*14,r=14*c;if(a<.02){if(q<=0)for(let i=0;i<6;i++){const e=mod(t*3+i/6,1),m=i/6*TAU+t*3;ball(f,x+cos(m)*(1-e)*34,y+sin(m)*(1-e)*30,2.6*e+.6,P.vio,k)}else for(let i=0;i<3;i++)ribbon(b,b,u=>[lerp(X,x,u),lerp(Y-24,y,u)-sin(u*q*PI)*5+(i-1)*9*(1-u),true],0,1,i===1?14:6,tint(i===1?P.vio:P.gold,k),34);halo(b,x,y,r*2.7,P.vio,k);shape(f,x,y,[-r-1,-r-1,r+1,r+1],t*6,(u,v)=>{const e=hypot(u,v)/r;if(e>1)return 0;const A=atan2(v,u);return abs(sin(A*1.5+e*3.4))<.17?P.aur[6]:P.abyss[u+v<-r*.5?5:e>.82?4:e>.5?2:1]},P.abyss[0],k)}}
 if(a>=0){hit(b,f,px,hy-54,a,P.vio,50,6281,18);const z=1-S((a-.15)/.15),g=out(a/.13);for(let i=0;i<6;i++){const m=i/6*TAU+.4;if(z>.35)tube(i%2?f:b,u=>[px+cos(m+sin(u*4)*.22)*u*48*g,hy-54+sin(m+sin(u*4)*.22)*u*42*g],u=>max(.7,3*(1-u)),P.gold,z)}chips(f,px,hy-54,a,9,6282,P.abyss,P.abyss[0],1.1)}
});
// 浪頭：翻捲的浪，向 m 側倒
const surf=(g,x,y,s,m,k,t)=>{if(s<.15||k<.08)return;shape(g,x,y,[-52*s,-66*s,52*s,4],0,(u,v)=>{const U=u*m/s,V=-v/s;if(V<0)return 0;const e=hypot(U-20,(V-27)*1.05),A=atan2(V-27,U-20);if(e<17)return U<14&&e>13?P.tide[1]:V<6&&U<40?P.tide[4]:0;if(e<25&&A>-.35-noise(e*20,40)*.3&&A<2.4)return e>21.5||A<.25?P.tide[noise(U*9+90,V*9+60)>.45?6:5]:P.tide[4];const H=52*clamp((U+46)/62)**1.7;if(U>-46&&U<26&&V<H||V<6-max(0,U-30)*.4&&U<44&&U>-46){if(V>H-4&&U<8)return P.tide[noise(U*8+90,V*8)>.5?6:5];const n=mod(e*.62-t*9,8);return n<1.4?P.tide[4]:n<4.4?P.tide[2]:P.abyss[2]}return 0},P.tide[0],k)};
chaos('tide-lord',(b,f,{a,t,px,hy,d})=>{ // 潮主分浪：三叉戟平推，墨青浪頭向左右兩側翻捲
 const q=S((a+.15)/.15)**1.5,k=vis(a,.13),x=px+d*(lerp(74,-6,q)+20*S((a-.04)/.15)),Y=hy-54;if(k>.08){for(let i=0;i<3;i++)ribbon(b,b,u=>[x+d*(26+u*66),Y-15+i*15+sin(u*8+t*14+i)*3,true],0,1,i===1?9:5,tint(i===1?P.tide:P.vio,k),30);trident(f,x,Y,112,d>0?PI:0,P.abyss,k,1.25)}
 const g=S((a+.17)/.15),z=S((a+.17)/.03)*(1-S((a-.2)/.13));for(const s of [-1,1])surf(s===-d?f:b,px+s*lerp(8,46,out((a+.05)/.25)),hy+8,1.02*g,s,z,t);
 if(a>=0){hit(b,f,px,Y,a,P.tide,46,6291,16);wave(b,px,hy+7,86,P.tide,a,.36,.28);motes(f,6292,18,px,hy-40,54,30,a,.42,P.tide,40)}
});
chaos('ancient-warframe',(b,f,{a,t,px,hy,d})=>{ // 戰骸旋錐：臂甲逐節鎖緊，螺旋骨錐鑽進目標
 const l=S((a+.25)/.11),q=S((a+.12)/.12)**1.3,k=vis(a),x=px+d*(lerp(46,-8,q)+24*S((a-.07)/.13)),Y=hy-54,L=58;if(k>.08){for(let i=2;i>=0;i--){const g=clamp(l*1.6-i*.3),X=x+d*(L+10+i*19+(1-g)*16);shape(f,X,Y,[-12,-27,12,27],0,(u,v)=>{const A=abs(v),w=24-i*2.4-abs(u)*.12;if(abs(u)>9.6||A>w)return 0;if(abs(u)>7.2)return P.aur[v<-6?6:v<8?4:3];if(hypot(u,v)<4.4)return P.tide[u+v<0?6:4];return P.abyss[v<-9?5:v<6?3:2]},P.abyss[0],k*g)}
  shape(f,x,Y,[-L-3,-27,L+3,27],0,(u,v)=>{const U=u*d;if(U<0||U>L)return 0;const w=2+U*.37+(mod(U-v*.35-t*170,13)<3?1.8:0);if(abs(v)>w)return 0;const n=mod(U-v*.35-t*170,13);return n<3?P.fossil[v<0?6:5]:n<5?P.fossil[1]:P.fossil[v<-w*.4?5:v<w*.3?4:3]},P.fossil[0],k);for(let i=0;i<3;i++)ribbon(b,f,u=>{const n=t*24+i*2.1+u*4;return [x+d*(6+u*46),Y+sin(n)*(8+u*22),cos(n)>0]},0,1,4.5,tint(i%2?P.tide:P.gold,k*q),40)}
 if(a>=0){hit(b,f,px,Y,a,P.gold,46,6301,20);for(let i=0;i<9;i++){const m=i/9*TAU+a*9,g=out(a/.18);shard(i%2?f:b,px+cos(m)*(16+30*g),Y+sin(m)*(14+27*g),14*(1-S((a-.1)/.2))+2,4,m+PI*.8,i%3?P.fossil:P.gold,1,i,P.fossil[0])}}
});
chaos('sea-tombkeeper',(b,f,{a,t,px,hy,d})=>{ // 墓燈引魂：提燈升起，三縷幽火沿燈光一一撲向目標
 const g=out((a+.25)/.11),k=vis(a,.17),X=px+d*70,Y=hy-34-g*56;if(k>.08){shape(b,X,Y,[-90,-6,90,104],d*lerp(.1,.62,g),(u,v)=>v>6&&v<98&&abs(u)<5+v*.3?(noise(u*3+90,v*2+40)>.36?P.vio:P.abyss)[abs(u)<2+v*.12?4:3]:0,0,k*.3*g);tube(f,u=>[X+d*(2+u*24),Y-22-sin(u*2)*13+u*u*24],u=>2.8,P.rust,k);halo(b,X,Y,46,P.vio,k);lamp(f,X,Y,1.45,sin(t*7)*.12,t,k,P.vio)}
 for(let i=0;i<3;i++){const at=-.07+i*.035,q=clamp((a-at+.13)/.13);if(q<=0)continue;const C=e=>[lerp(X,px+(i-1)*5,e)+sin(e*PI)*(i-1)*-d*6,lerp(Y,hy-54+(i-1)*13,e)+sin(e*PI)*(i-1)*36+sin(e*7+i)*4];if(q<1){const [x,y]=C(q),[x0,y0]=C(max(0,q-.12)),m=aim(x0-x,y0-y);ribbon(b,b,u=>[...C(q*u),true],0,1,5,P.vio,30);lick(b,x,y,36,9,m,t*1.4+i,P.vio,1);lick(f,x,y,22,6,m,t+i,i===1?P.tide:P.vio,1);ball(f,x,y,6.6,i===1?P.tide:P.vio)}else if(i<2&&a-at<.25)hit(b,f,px+(i-1)*5,hy-54+(i-1)*13,a-at,P.vio,22,6310+i,6)}
 if(a>=0){hit(b,f,px,hy-54,a,P.vio,46,6313,14);const z=1-S((a-.16)/.15);for(let i=0;i<5;i++)lick(i%2?f:b,px+(i-2)*15,hy+4-out(a/.3)*(26+i%2*14),30*z+4,8,sin(t*4+i)*.2,t+i,i%2?P.tide:P.vio,z)}
});
// 膜翼：指骨撐開的龍翼，m 為朝向
const membrane=(g,x,y,R,m,open,k)=>{if(open<.1)return;shape(g,x,y,[m>0?-6:-R*1.05,-R*1.05,m>0?R*1.05:6,R*.62],0,(u,v)=>{const U=u*m,A=(atan2(-v,U)+.5)/(1.75*open),e=hypot(u,v)/R;if(A<0||A>1||e>1)return 0;const n=A*4,fr=abs(n-floor(n+.5)),lim=1-.24*sin(mod(n,1)*PI);if(e>lim)return 0;if(fr<.045/max(.16,e)*.55||A>.955)return P.fossil[v<-R*.3?5:4];if(e>lim-.05)return P.vio[4];return P.vio[noise(n*30+70,e*60+40)>.6?3:e<.35?1:2]},P.vio[0],k)};
chaos('progenitor-dragon',(b,f,{a,t,px,hy,d})=>{ // 祖龍裂空：紫翼壓下，巨爪撕出三道黑紫裂空
 const o=out((a+.25)/.1),fl=S((a+.12)/.12),k=vis(a,.17),q=S((a+.1)/.12),X=px+d*36,Y=hy-88+fl*20;if(k>.08){halo(b,X,Y,72,P.vio,k*.8);for(const s of [-1,1])membrane(b,X+s*4,Y,86,s,o*(1-fl*.3),k)}
 const T=(i,u)=>[px+d*(38-u*84)+(i-1)*15*d,hy-104+u*92+(i-1)*-9],z=S((a+.11)/.03)*(1-S((a-.2)/.14));if(z>.08&&q>.05)for(let i=0;i<3;i++){const [x0,y0]=T(i,0),[x1,y1]=T(i,q),L=hypot(x1-x0,y1-y0);rift(i===1?f:b,(x0+x1)/2,(y0+y1)/2,L/2,(i===1?9.5:7.5)*(1-S((a-.12)/.2)*.7),aim(x1-x0,y1-y0),z)}
 if(a>-.2&&a<.13&&k>.08){const e=q,x=px+d*(50-e*84),y=hy-114+e*94,m=aim(-d*84,92);paw(f,x+d*6,y-8,1.12,m,k*(1-S((a-.02)/.08)),P.abyss)}
 if(a>=0){hit(b,f,px,hy-56,a,P.vio,52,6321,20);wave(b,px,hy+7,86,P.vio,a,.36,.28);for(let i=0;i<8;i++){const m=i/8*TAU+.3,g=out(a/.2);shard(i%2?f:b,px+cos(m)*(20+38*g),hy-54+sin(m)*(18+32*g),15*(1-S((a-.12)/.2))+2,4.6,m+a*5,i%3?P.vio:P.astral,1,i,P.vio[0])}}
});

for(const id in ART){const route=root.PixelNormalArt?.route(id),art=ART[id];if(!route)continue;F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
F.monsters.push(...Object.keys(ART));
Object.assign(F.kit,{dragon,broad,wing,guandao,hexa,tentacle,surf,membrane,mask});
})(window);
