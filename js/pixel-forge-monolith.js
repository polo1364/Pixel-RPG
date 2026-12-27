// 像素版特效 P21（二）：通用怪物與舊名錄的永恆石靈。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；護盾、增益、減益與控制留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.crownstar)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,drop,trail,sweep,gash,curl,chain,burst,bluff,peak,xtal,rift,pike,jian,beam,eye,horn,jaws,ghostly,shade,wraithHand,scythe,trident,scimitar,broad,comber,talisman,scute,pillar,banner,dart,splash,plume,arcz,strike,spark,leaf,petal}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),ang=(x,y)=>atan2(y,x),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL[id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
const {knuckle,stoneFist,moonblade,crescent,wisp,smog,portal,wolf,crown,flare}=F.kit;
P.quar=pal('281848 54348c 8c5cc8 c08cf0 e0bcfc f8e8ff ffffff');
P.geod=pal('062838 0c5464 1c8c98 50c8cc a0f0e8 e0fff8 ffffff');
P.aeon=pal('2c1c10 60401c a07434 d8ac54 f4d888 fff4c8 ffffff');
P.lime=pal('2c2824 585048 8c8478 b8b0a0 dcd4c4 f4f0e4 ffffff');
P.tidal=pal('0c2030 1c4458 3c7488 6ca8b4 a4d4d4 dcf4ec ffffff');
P.sprt=pal('142c10 2c5c1c 4c9430 88c850 c0ec88 f0ffc8 ffffff');

// 石闕：收分塔身加兩重飛簷，金線勾邊
const gatetower=(g,x,y,W,H,grow,k)=>{const h=H*grow;if(h<4)return;shape(g,x,y,[-W*1.7,-h-14,W*1.7,4],0,(u,v)=>{const V=v+h,A=abs(u);if(v>3)return 0;if(V<0){const e=-V/13;return A<W*1.45*(1-e)**.7+1?P.aeon[e>.6?5:V<-3?4:2]:0}for(const o of [0,24]){const z=V-o;if(z>=0&&z<7){const w=W*(1.2+.42*((z)/7)**2);return A>w?0:z>5?P.aeon[1]:z<1.6?P.aeon[5]:P.slate[u<0?4:3]}}const w=W*(.78+.24*V/H);if(A>w)return 0;if(A>w-1.8)return P.aeon[u<0?4:2];const n=noise(u*2+90,V*2+x);if(V>12&&V<20&&A<w*.45)return P.aeon[A<w*.2?5:3];return P.granite[n>.82?5:n<.14?2:u<-w*.3?4:3]},P.granite[0],k)};
// 岩殼：帶水紋層理的弧形石片
const stratum=(g,x,y,w,h,an,k,p)=>shape(g,x,y,[-w-1,-h-1,w+1,h+1],an,(u,v)=>{const e=(u/w)**2+(v/h)**2;if(e>1)return 0;if(e>.82)return p[u+v<0?6:3];const z=mod(v+3*sin(u*.32),7);return z<1.3?p[1]:z<2.6?p[5]:p[u<-w*.2?4:3]},p[0],k);
add('special-eternal-01','44,30,10',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 永恆重拳：巨岩拳套蓄力直轟，金紋自拳鋒震開
 const g=S((a+.95)/.4),q=S((a+.2)/.2)**1.6,k=S((a+.95)/.1)*(1-S((a-.2)/.16)),X=lerp(sx-d*34+d*16*g,px+d*30,q)-(a>0?0:0),Y=lerp(sy-60,hy-50,q);if(k>.08){halo(b,X,Y,64*g,P.aeon,k);if(q<.02)for(let i=0;i<12;i++){const h=mod(t*1.6+i/12,1),m=i*2.4;rock(i%2?f:b,X+cos(m)*72*(1-h),Y+sin(m)*56*(1-h),5*(1-h*.4),t*4+i,i,P.granite,k*S(h*5)*(1-S((h-.8)/.2)),P.aeon)}else for(let i=0;i<4;i++)trail(b,X+d*2,Y+(i-1.5)*13,X+d*(14+110*q),Y+(i-1.5)*19,15,i%2?P.granite:P.aeon,k*(1-S(a/.06)),t+i);knuckle(f,X,Y,1.12*g,0,-d,P.granite,k,P.aeon,1)}
 if(a>=0){hit(b,f,px,hy-50,a,P.aeon,102,10301,36);for(let i=0;i<3;i++)lens(b,px-d*(8+i*22),hy-50,13+i*6,42+i*15,i%2?P.granite:P.aeon,a-i*.045,.3);for(let i=0;i<13;i++){const v=(i-6)*34;rock(i%2?f:b,px-d*14+v*a,hy-46-(150+i%4*44)*a+470*a*a,5+i%3*2.4,a*9+i,i,P.granite,fade(a,.34,.2),P.aeon)}cracks(b,px,hy+8,82,out(a/.1),fade(a,.4,.24),10302,P.aeon);wave(b,px,hy+7,118,P.aeon,a,.46,.27)}
});
add('special-eternal-02','30,16,44',(b,f,{a,t,px,hy,d})=>{ // 晶岩連擊：三枚晶岩依次由斜上、側面、地底撞來
 for(const [i,[l,ox,oy,n]] of [[.78,d*96,-112,-d*2.42],[.39,-d*112,-14,d*1.62],[0,0,86,0]].entries()){const h=a+l,p=i===1?P.geod:i?P.aeon:P.quar;if(h<-.34||h>.5)continue;const q=S((h+.24)/.24)**1.6,g=S((h+.34)/.14),X=lerp(px+ox,px+d*(i?0:12)-(i===1?d*14:0),q),Y=i===2?hy+12:lerp(hy-46+oy,hy-48,q),k=1-S((h-.12)/.22);
  if(i<2){if(h<.1){trail(b,X+ox*.06,Y+oy*.06,lerp(px+ox,X,.2),lerp(hy-46+oy,Y,.2),17,p,q*k,t+i);halo(b,X,Y,40,p,g*k);for(let j=0;j<4;j++)xtal(j?b:f,X+(j-1.5)*4,Y+(j%2)*5,(44-j*6)*g,10-j,n+(j-1.5)*.24,p,k)}}
  else if(h>-.1){const G=out((h+.08)/.12)*(1-S((h-.28)/.22));for(let j=0;j<9;j++){const s=(j-4)/4;xtal(j%2?b:f,px+s*46,hy+(j%2?4:13),(j%2?92-abs(s)*40:26)*G,9,s*.55,j%3?p:P.quar,1)}}
  if(h>=0){hit(b,f,px,hy-46,h,p,i===2?96:54,10311+i,i===2?34:17);for(let j=0;j<(i===2?12:7);j++){const m=j*2.4+i,e=out(h/.4);shard(j%2?f:b,px+cos(m)*(12+(i===2?76:46)*e),hy-46+sin(m)*(10+44*e)+60*h*h,12,5,m+h*8,j%3?p:P.quar,1-S((h-.2)/.22),j,p[0])}wave(b,px,hy+7,i===2?112:66,p,h,.4,.27)}}
});
add('special-eternal-03','6,32,36',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 地晶突刺：地脈一路裂開，長短晶簇斜向破土
 const q=S((a+.62)/.6),X0=sx-d*44,k=S((a+.7)/.08)*fade(a,.36,.22);if(k>.08){for(let i=0;i<9;i++){const u=(i+.5)/9,r=S((q-u)/.14)*(1-S((a-u*.12-.02)/.24));if(r<.06)continue;const x=lerp(X0,px+d*30,u)+sin(i*2.4)*6,y=lerp(sy,hy,u)+7+sin(i*3.7)*5;tube(b,v=>[x+(v-.5)*lerp(X0,px,.2)*0+(v-.5)*30,y+sin(v*8+i)*3],()=>2.2,P.geod,k*r);xtal(b,x-8,y,(16+u*22+i*5%3*8)*r,6+i%2*2,-d*(.2+i*5%4*.2),i%3?P.geod:P.quar,k);xtal(f,x+7,y+5,(13+u*13)*r,5,-d*.25,P.geod,k)}halo(b,lerp(X0,px,q),lerp(sy,hy,q),40,P.geod,k*(1-S(a/.1)))}
 if(a>=-.04){const G=out((a+.04)/.1)*(1-S((a-.36)/.24));for(let i=0;i<13;i++){const s=(i-6)/6,z=i%2;xtal(z?f:b,px+s*62,hy+(z?15:5),(z?34:112-abs(s)*52-(i%4)*7)*G,z?7:11,-d*.34+s*.42,i%4===1?P.quar:P.geod,1)}}
 if(a>=0){hit(b,f,px,hy-44,a,P.geod,96,10321,36);cracks(b,px,hy+8,92,out(a/.1),fade(a,.4,.24),10322,P.geod);for(let i=0;i<10;i++)spark(f,px+sin(i*2.4)*(20+100*a),hy-30-(i%5)*17-60*a,13*(1-a*1.8),i%2?P.quar:P.geod,fade(a,.24,.2));wave(b,px,hy+7,114,P.geod,a,.46,.27)}
});
add('special-eternal-04','40,30,12',(b,f,{a,t,px,hy,held})=>{ // 永恆壁壘：石城雙闕拔地而起，金紋城環合攏護身
 const k=held?1:S((a+1)/.1)*fade(a,.44,.24);if(k<.08)return;const g=held?1:out((a+.95)/.42),r=held?1:S((a+.4)/.38);halo(b,px,hy-40,72,P.aeon,k*(held?.35:.7));for(const s of [-1,1]){gatetower(b,px+s*54,hy+5,13,108,g*(1+(held?0:.05*S((a+.03)/.05)*(1-S(a/.15)))),k);if(!held&&g<.98)dust(b,px+s*54,hy+7,24,9,mod(a*2.4,.36),10331+s,.44)}
 for(let i=0;i<2;i++)ribbon(b,f,u=>{const n=(i?0:PI)+u*PI*r+(held?t*.5:0);return [px+cos(n)*60,hy+8+sin(n)*15,sin(n)>0]},0,1,6,tint(P.aeon,k),50);
 for(let i=0;i<7;i++){const s=(i-3)/3,h=held?1:S((a+.42-abs(s)*.12)/.2),y=hy+14-abs(s)*8;if(h>.06)bluff(f,px+s*(48+50*(1-h)),y+5,11,(19+i*5%3*5)*h,s*.22,i+41,k,P.granite,0)}
 if(held){for(let i=0;i<4;i++){const h=mod(t*.4+i/4,1);spark(f,px+(i%2?1:-1)*(44+i*4),hy-96*h,7*sin(h*PI),P.aeon,.9)}return}
 if(a>=0){hit(b,f,px,hy-20,a,P.aeon,90,10333,26);for(const o of [0,.11])wave(b,px,hy+7,122,o?P.granite:P.aeon,a-o,.46,.27);for(const s of [-1,1])for(let i=0;i<5;i++)spark(f,px+s*(54+sin(i*2)*12),hy-12-i*22,14*(1-S(a/.4)),P.aeon,k)}
},'shield');
// 稜鏡：直立六面晶，左右兩面明暗分明
const facet=(g,x,y,W,H,an,k,lit)=>shape(g,x,y,[-W-1,-H-1,W+1,H+1],an,(u,v)=>{const w=min(W,(H-abs(v))*.8);if(w<=0||abs(u)>w)return 0;if(abs(u)>w-1.7)return P.dia?.[6]||P.geod[6];const s=u/W;if(abs(s+.28)<.05||abs(s-.4)<.05)return P.geod[6];const z=mod(u*1.2+v*.55-lit*80,58);if(lit>0&&z<8)return P.geod[6];return abs(v)>H*.68?P.geod[v<0?5:2]:s<-.28?P.geod[4]:s<.4?(mod(floor(u)+floor(v),2)?0:P.geod[3]):P.geod[2]},P.geod[0],k);
add('special-eternal-05','12,28,40',(b,f,{a,t,px,hy,vx,vy,m,held})=>{ // 水晶反射：稜鏡接住來光，折成三色穿回攻擊者
 const B=a+.74,g=held?1:out((a+1.38)/.3),k=held?1:g*(1-S((a-.18)/.18)),X=px+m*46,Y=hy-48;if(k>.08){halo(b,X,Y,50,P.geod,k*.7);facet(f,X,Y+sin(t*2)*1.5,19*g,46*g,m*.1,k,held?mod(t*.35,1)*.7:B>0?mod(B*1.8,1):0);for(let i=0;i<4;i++){const n=t*1.1+i*TAU/4,z=sin(n)>0;F.kit.crownstar(z?f:b,px+cos(n)*48,hy-34+sin(n)*13,8*g,i%2?P.quar:P.geod,k)}}
 if(held)return;if(B>-.12&&B<.4){const q=S((B+.12)/.12),z=1-S((B-.08)/.12);if(z>.08&&q<1)beam(f,lerp(vx,X,max(0,q-.5)),lerp(vy-50,Y,max(0,q-.5)),lerp(vx,X,q),lerp(vy-50,Y,q),8,P.dia||P.geod,z);if(B>=0){hit(b,f,X+m*6,Y,B,P.geod,50,10341,15);for(let i=0;i<6;i++)spark(f,X+cos(i*1.05)*(12+70*B),Y+sin(i*1.05)*(14+80*B),12*(1-B*2.4),i%2?P.quar:P.geod,1)}}
 const c=S((a+.4)/.3)*(1-S(a/.05));if(c>.08)for(let i=0;i<8;i++){const h=mod(t*2+i/8,1),n=i*2.4;ball(f,X+m*14+cos(n)*36*(1-h),Y+sin(n)*36*(1-h),2.4,[P.quar,P.geod,P.aeon][i%3],c*h)}
 const q=S((a+.1)/.1),z=S((a+.1)/.02)*(1-S((a-.14)/.18));if(z>.08)for(let i=0;i<3;i++){const p=[P.quar,P.geod,P.aeon][i],s=i-1;tube(i===1?f:b,u=>[lerp(X+m*12,vx-m*4,u*q),lerp(Y,vy-48,u*q)+s*sin(u*q*PI)*34],u=>max(1,(i===1?6.5:5)*(.6+.4*sin(u*PI))),p,z)}
 if(a>=0){hit(b,f,vx,vy-48,a,P.geod,92,10342,34);for(let i=0;i<12;i++){const n=i*2.4,e=out(a/.4);shard(i%2?f:b,vx+cos(n)*(16+66*e),vy-48+sin(n)*(12+46*e),14,5,n+a*6,[P.quar,P.geod,P.aeon][i%3],fade(a,.26,.24),i,P.geod[0])}wave(b,vx,vy+7,106,P.geod,a,.44,.27)}
},'counter');
add('special-eternal-06','14,36,12',(b,f,{a,t,px,hy})=>{ // 石靈再生：碎石回填，裂紋癒合，嫩葉抽芽
 const k=S((a+1.2)/.16)*fade(a,.5,.28);if(k<.08)return;halo(b,px,hy-42,56+22*S((a+.3)/.3),P.sprt,k*.8);for(let i=0;i<20;i++){const h=clamp((a+1.2-i*.032)/.5);if(h<=0||h>=1)continue;const m=i*2.4,R=96*(1-h)**1.3;rock(i%2?f:b,px+cos(m)*(14+R),hy-10-i%6*14*h+sin(m)*R*.2-sin(h*PI)*18,3.6+i%3*1.6,(1-h)*7+i,i,P.granite,k*S(h*7)*(1-S((h-.86)/.14)),P.sprt)}
 for(let i=0;i<5;i++){const h=S((a+.72-i*.06)/.2)*(1-S((a+.02)/.2));if(h>.08)tube(f,u=>[px+(i-2)*9+sin(u*11+i*3)*5,hy-20-(i%3)*18-u*24],u=>max(.7,2*sin(u*PI)),P.sprt,k*h)}
 const g=S((a+.4)/.6);for(const s of [-1,1]){const T=u=>[px+s*(38+13*sin(u*4.2)),hy+9-u*84*g];if(g>.04){tube(s>0?f:b,T,u=>max(.8,3.6*(1-u*.7)),P.sprt,k);for(let i=0;i<5;i++){const u=.2+i*.19,h=S((g-u*.8)/.18),[x,y]=T(min(1,u));if(h>.1)petal(i%2?f:b,x+(i%2?1:-1)*8*h,y-4*h,17*h,6,(i%2?1.1:-1.1)+sin(t*2+i)*.08,P.sprt,k)}}}
 for(let i=0;i<9;i++){const h=mod(t*.7+i/9,1),m=i*2.4;spark(f,px+sin(m)*40,hy+4-104*h,9*sin(h*PI),i%3?P.sprt:P.geod,k*S((a+.3)/.2))}
 if(a>=0){for(const o of [0,.12])wave(b,px,hy+7,114,o?P.geod:P.sprt,a-o,.5,.27);flare(b,px,hy-46,70,P.sprt,a,4,.3)}
});
add('special-eternal-07','8,28,36',(b,f,{a,t,px,hy,held})=>{ // 潮汐硬化：兩側潮頭捲起合攏，水紋凝成層狀岩殼
 const k=held?1:fade(a,.44,.24),q=S((a+.62)/.5),w=held?0:S((a+1.05)/.3)*(1-S((a+.04)/.14));if(!held&&a<-1.05)return;if(w>.08){halo(b,px,hy-30,80,P.tidal,w*.6);for(const s of [-1,1]){comber(s>0?f:b,px+s*lerp(98,34,q),hy+9,lerp(46,76,q)*S((a+1.05)/.3),46,-s,w,t,P.brine);splash(f,b,px+s*lerp(84,28,q),hy-lerp(30,62,q),mod(a*2,.4),10351+s,5,60,P.brine)}}
 const g=held?1:S((a+.16)/.2);if(g>.06){halo(b,px,hy-40,60,P.tidal,k*(held?.35:.7));for(let i=0;i<7;i++){const m=(i+.5)/7*TAU+.2,z=sin(m)>0,x=cos(m)*47,y=z?hy-6+(i%2)*4:hy-54-(i%2)*18;bluff(z?f:b,px+x,z?hy+13:hy+4,z?11:13,(z?26+i*5%3*6:82+i*5%3*13)*g,cos(m)*.3,i+61,k,P.tidal,0)}ribbon(b,f,u=>{const n=u*TAU-t*1.6;return [px+cos(n)*56,hy+9+sin(n)*14+sin(n*6)*1.8,sin(n)>0]},0,.9*g,4.6,tint(P.brine,k),60)}
 if(held){for(let i=0;i<4;i++){const h=mod(t*.5+i/4,1);drop(f,px+(i-1.5)*30,hy-10-50*h,.45,P.brine,sin(h*PI))}return}
 if(a>=0){hit(b,f,px,hy-30,a,P.tidal,88,10352,26);splash(f,b,px,hy-8,a,10353,16,170,P.brine);for(const o of [0,.11])wave(b,px,hy+7,120,o?P.tidal:P.brine,a-o,.46,.27)}
},'shield');
// 晶棺：六面透明長晶，只亮稜線，人在其中仍看得清楚
const coffin=(g,x,y,W,H,k,t,back)=>shape(g,x,y,[-W-1,-H-1,W+1,H+1],0,(u,v)=>{const c=H-W*.95,A=abs(u),w=abs(v)>c?W*(1-(abs(v)-c)/(H-c)*.72):W;if(A>w||abs(v)>H)return 0;const e=w-A,p=P.coldf||P.geod;if(back)return mod(floor(u)+floor(v)*3,5)<2?P.xing?.[2]||p[2]:p[1];if(e<2)return p[6];if(abs(v)>H-2)return p[6];if(abs(abs(v)-c)<1&&A<w)return p[5];if(abs(A-W*.52)<.9&&abs(v)<c)return p[4];const z=mod(u+v*.6-t*30,86);return z<3?p[5]:z>7&&z<9?p[4]:0},(P.coldf||P.geod)[1],k);
add('special-eternal-08','20,22,48',(b,f,{a,t,px,hy,held})=>{ // 晶化封印：晶體自足下蔓延，合成六面晶棺，朱砂符鎮住
 const k=held?1:S((a+.95)/.12)*fade(a,.42,.24);if(k<.08)return;const g=held?1:S((a+.9)/.62),c=held?1:S((a+.32)/.26);halo(b,px,hy-46,62,P.coldf||P.geod,k*(held?.35:.7));for(let i=0;i<11;i++){const s=(i-5)/5,z=i%2,h=held?1:S((g-abs(s)*.35)/.4);xtal(z?f:b,px+s*46,hy+(z?14:6),(z?17+i%3*4:36+i%4*9)*h,z?6:8,s*.6,i%3?P.xing||P.geod:P.quar,k)}
 if(c>.06){coffin(b,px,hy-46,36*c,64*c,k*.9,t,1);coffin(f,px,hy-46,36*c,64*c,k,t,0)}
 const r=held?1:S((a+.1)/.1);if(r>.06)talisman(f,px,lerp(hy-120,hy-12,r),.62,held?0:(1-r)*.5,1,k*r,1);
 if(held){for(let i=0;i<4;i++)spark(f,px+(i%2?1:-1)*(30+i),hy-14-i*24,10*max(0,sin(t*2.2+i*1.7)),P.quar,1);return}
 if(a>=0){hit(b,f,px,hy-46,a,P.quar,88,10361,28);for(let i=0;i<10;i++){const m=i/10*TAU;shard(i%2?f:b,px+cos(m)*(40+90*a),hy-46+sin(m)*(50+60*a),12,4.6,m+a*5,i%2?P.quar:P.coldf||P.geod,fade(a,.2,.22),i,P.quar[0])}wave(b,px,hy+7,108,P.quar,a,.44,.27)}
});
add('special-eternal-09','40,22,14',(b,f,{a,t,px,hy})=>{ // 大地引力：巨岩先浮起，重力驟增後一齊扯向地面
 const u=S((a+.98)/.5),q=S((a+.17)/.17)**2,k=S((a+.98)/.1)*(1-S((a-.06)/.1));if(k>.08){for(let i=0;i<9;i++){const s=(i-4)/4,z=i%2,big=i===4,H=(big?150:104-abs(s)*30+z*14)*u*(1-q),x=px+s*78*(big?0:1)*(1-q*.25);if(q>.05)trail(b,x,hy-H-12,x,hy-H-22-86*q,big?22:11,P.aeon,k*(1-S((a+.03)/.05)),t+i);rock(z||big?f:b,x,hy-H-(big?12:4)+sin(t*4+i)*2*(1-q),big?23:9+i%3*2,t*(1-q)*.8+i,i+3,P.granite,k,P.aeon)}for(let i=0;i<4;i++){const h=mod(t*1.5+i/4,1);if(q<.05)wave(b,px,hy+8-h*30,70,P.aeon,.3*(1-h),.42,.24)}
  if(a>-.3)for(let i=0;i<7;i++){const h=mod(t*3+i/7,1),s=(i-3)*21;tube(b,v=>[px+s,hy-130+h*90+v*26],v=>max(.7,2.2*sin(v*PI)),P.aeon,k*sin(h*PI))}}
 if(a>=0){hit(b,f,px,hy-34,a,P.aeon,102,10371,38);cracks(b,px,hy+8,108,out(a/.09),fade(a,.42,.24),10372,P.aeon);for(let i=0;i<9;i++){const s=(i-4)/4,G=out(a/.1)*(1-S((a-.28)/.24));if(i!==4)bluff(i%2?f:b,px+s*82,hy+(i%2?13:4),11,(i%2?20:38)*G,s*.75,i+21,1,P.granite,0)}for(let i=0;i<12;i++){const v=(i-5.5)*40;rock(i%2?f:b,px+v*a,hy-10-(150+i%4*36)*a+480*a*a,4.5+i%3*2,a*9+i,i,P.granite,fade(a,.32,.2))}dust(b,px,hy+8,88,20,a,10373,.6);for(const o of [0,.1])wave(b,px,hy+8,130,P.aeon,a-o,.46,.26)}
});
add('special-eternal-10','28,16,46',(b,f,{a,t,px,hy})=>{ // 碎晶風暴：多層晶片捲成旋風，風眼過境後飛散
 const g=S((a+1.05)/.5),x=out(a/.42),k=S((a+1.05)/.12)*fade(a,.26,.28);if(k<.08)return;halo(b,px,hy-52,82*g,P.quar,k*.7);for(let j=0;j<5;j++){const R=(20+j*13)*g,Y=hy+4-j*29*g;for(let i=0;i<2;i++)ribbon(b,f,u=>{const n=u*3.4+t*(9-j)+i*PI+j;return [px+sin(t*3+j)*3+cos(n)*R*(1+x*.7),Y+sin(n)*R*.24,sin(n)>0]},0,1,5.4-j*.3,tint(j%2?P.geod:P.quar,k*(1-x*.7)),40);for(let i=0;i<4+(j>2?1:0);i++){const n=i/(j>2?5:4)*TAU+t*(8-j)+j*1.3,z=sin(n)>0,r=R*(1+x*1.5);shard(z?f:b,px+cos(n)*r,Y+sin(n)*r*.26-x*12,13+j,5,n*1.2+t*5,(i+j)%3?P.quar:P.geod,k,i+j,P.quar[0])}}
 for(const l of [.6,.3])if(a+l>=0&&a+l<.3)hit(b,f,px+(l>.5?12:-12),hy-48,a+l,P.geod,38,10381,10);
 if(a>=0){hit(b,f,px,hy-50,a,P.quar,94,10382,36);for(let i=0;i<14;i++){const m=i/14*TAU,e=out(a/.45);shard(i%2?f:b,px+cos(m)*(24+92*e),hy-52+sin(m)*(18+58*e),16,5.4,m+PI/2+a*5,i%2?P.quar:P.geod,fade(a,.28,.24),i,P.quar[0])}wave(b,px,hy+7,118,P.quar,a,.46,.27)}
});
add('special-eternal-11','44,16,12',(b,f,{a,t,px,hy,held})=>{ // 不滅核心：石殼向兩側剝開，露出雙脈動靈核，餘火在環中復燃
 const k=held?1:S((a+1.35)/.2)*fade(a,.42,.26);if(k<.08)return;const Y=hy-54,pu=held?max(0,sin(t*3))**6*.5:max(1-abs(a+.72)/.12,1-abs(a+.46)/.12,1-abs(a)/.16,0),o=held?0:S((a+1)/.4)*(1-S((a-.2)/.2));
 if(held){halo(b,px,Y,30+10*pu,P.embr,.45+.3*pu);ribbon(b,f,u=>{const n=u*TAU+t;return [px+cos(n)*45,hy+8+sin(n)*12,sin(n)>0]},0,.9,3.2,P.aeon,50);for(let i=0;i<6;i++){const m=i/6*TAU+t;lick(sin(m)>0?f:b,px+cos(m)*45,hy+9+sin(m)*12,15+5*pu,5,0,t+i,P.embr,.9)}for(let i=0;i<2;i++){const m=t*1.4+i*PI;F.kit.crownstar(sin(m)>0?f:b,px+cos(m)*44,hy-52+sin(m)*10,8,P.embr,1)}return}
 halo(b,px,Y,50+34*pu,P.embr,k);for(let i=0;i<8;i++){const s=i%2?1:-1,j=i>>1,X=px+s*lerp(15,46,o),y=hy-22-j*21;j<3&&bluff(b,px+s*lerp(9+j*5,30+j*13,o),hy+5+j*2,15,(104-j*24)*S((a+1.35)/.25),s*(o*(.3+j*.16)),i+71,k*(1-S((a-.2)/.2)),P.granite,0)}
 if(o>.06){ball(b,px,Y,(13+5*pu)*o,P.embr,k);for(const s of [-1,1])for(let i=0;i<3;i++)tube(b,u=>[px+s*u*(24+i*7),Y+(i-1)*17*u+sin(u*9+t*4)*2.5],u=>max(.8,3.4*(1-u*.7)*(.7+.5*pu)),P.embr,k*o)}
 for(let i=0;i<10;i++){const m=i/10*TAU+t*.8,z=sin(m)>0,h=S((a+.7-i*.03)/.4);lick(z?f:b,px+cos(m)*52,hy+9+sin(m)*13,(z?16:34)*h*(1+pu*.5),z?5:7.5,cos(m)*.15,t+i,i%3?P.embr:P.aeon,k)}
 for(const l of [.72,.46])if(a+l>=0)wave(b,px,Y,58,P.embr,a+l,.32,1);
 if(a>=0){hit(b,f,px,Y,a,P.embr,96,10391,34);for(let i=0;i<7;i++){const x=(i-3)*16;lick(b,px+x,hy+8,(120-abs(x))*out(a/.13)*(1-S((a-.24)/.3)*.7),14,x*.006,t+i,i%2?P.aeon:P.embr,k)}for(const o of [0,.11])wave(b,px,hy+7,126,o?P.aeon:P.embr,a-o,.48,.27)}
});
add('special-eternal-12','30,28,24',(b,f,{a,t,px,hy})=>{ // 永恆崩解：腳下地面與身形輪廓逐塊剝落成石灰，最後塌陷
 const k=S((a+1.2)/.2)*fade(a,.4,.26);if(k<.08)return;const g=S((a+1.2)/1.2);halo(b,px,hy-46,58,P.lime,k*.6);
 for(let i=0;i<14;i++){const m=i*2.4,r=sqrt((i+.7)/14)*86,h=a+1.05-i*.07,q=clamp(h/.5),x=px+cos(m)*r,y=hy+9+sin(m)*r*.26;if(h<0)continue;stratum(y>hy+9?f:b,x,y+q*q*7-(q<.3?q*12:0),11*(1-q*.4),5.4*(1-q*.35),sin(i)*.4*q,k*(1-S((q-.8)/.2)*.6),P.lime)}
 for(let i=0;i<26;i++){const h=a+1.1-i*.043;if(h<0||h>.75)continue;const s=i%2?1:-1,y=hy-94+(i*37%86),w=y<hy-74?13:y<hy-34?24:18;const X=px+s*(w+24*h+60*h*h),Yy=y-14*h+150*h*h;if(Yy<hy+12)shard(i%3?f:b,X,Yy,13+i%3*4,7,h*6+i,P.lime,k*(1-S((h-.5)/.2)),i,P.lime[0])}
 for(let i=0;i<10;i++){const h=mod(t*.8+i/10,1),m=i*2.4;spark(b,px+sin(m)*42*(1+h),hy-10-80*h,7*sin(h*PI),P.lime,k*g)}
 if(a>=0){hit(b,f,px,hy-40,a,P.lime,100,10401,34);cracks(b,px,hy+8,108,out(a/.1),fade(a,.4,.24),10402,P.aeon);for(let i=0;i<16;i++){const v=(i-7.5)*30;rock(i%2?f:b,px+v*a*1.3,hy-30-i%5*14-(90+i%4*30)*a+430*a*a,5+i%3*2.4,a*8+i,i,P.lime,fade(a,.32,.2),i%4?null:P.aeon)}dust(b,px,hy+8,96,26,a,10403,.62);dust(f,px,hy+12,70,8,a,10404,.4);for(const o of [0,.12])wave(b,px,hy+7,124,o?P.aeon:P.lime,a-o,.48,.27)}
});
basic('永恆石靈',(b,f,{a,t,px,hy,d})=>{ // 永恆晶核：石環繞著藍晶核心旋轉，晶片飛出擊中後回歸
 const k=vis(a,.2),X=px+d*60,Y=hy-64;if(k>.08){halo(b,X,Y,26,P.coldf||P.geod,k);for(let i=0;i<6;i++){const m=i/6*TAU+t*6,z=sin(m)>0;rock(z?f:b,X+cos(m)*21,Y+sin(m)*9,4.6,t*4+i,i,P.granite,k)}gem(f,X,Y,.85,P.coldf||P.geod,k);const q=a<0?S((a+.18)/.18):1-S((a-.05)/.16);if(a>-.18)for(let i=0;i<3;i++){const s=i-1,x=lerp(X,px,q),y=lerp(Y,hy-48,q)+s*20*sin(q*PI*.8);trail(b,x,y,lerp(x,a<0?X:px,.36),lerp(y,a<0?Y:hy-48,.36),6,P.geod,k,t+i);shard(f,x,y,15,5.4,aim(px-X,16)+s*.3,i===1?P.quar:P.geod,k,i,P.geod[0])}}
 if(a>=0){hit(b,f,px,hy-48,a,P.geod,48,10411,17);for(let i=0;i<6;i++){const m=i/6*TAU;spark(f,px+cos(m)*(10+90*a),hy-48+sin(m)*(10+70*a),10*(1-a*3),i%2?P.quar:P.geod,1)}wave(b,px,hy+6,60,P.geod,a,.34,.28)}
});

const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 護盾與架勢本身就有畫面，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{gatetower,stratum});
})(window);
