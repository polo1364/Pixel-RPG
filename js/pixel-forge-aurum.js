// 像素版特效 P16（一）：五行秘境金行妖獸、妖王、魔尊、守護者的 12 招技能與 4 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；蓄勢、碎甲、反光與領域狀態留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.trail)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,fret,broad,hexa,chain,sweep,trail,gash,orbit,scute}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.jin=pal('38200c 74480c b8801c e8b430 fcdc68 fff4b0 fffff0');
P.silver=pal('20242c 48505c 78808c a4acb4 c8ccd0 ecece4 ffffff');
P.sha=pal('24080c 5c1018 a02420 dc4c28 fc9048 fcd090 fff8e0');
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL['element-1-'+id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
// 金砂：細小的方粒，沿路徑飛
const grain=(g,x,y,s,k)=>{if(k>.08&&s>.6)shape(g,x,y,[-s,-s*1.6,s,s*1.6],0,(u,v)=>abs(u)/s+abs(v)/s/1.6<1?P.jin[u+v<-s*.5?5:u<s*.2?4:3]:0,P.jin[1],k)};
// 細長飛劍：尖端在原點，朝 an 飛
const dart=(g,x,y,L,an,k,p=P.silver,z=1)=>shape(g,x,y,[-8*z,-1,8*z,L+13*z],an,(u,v)=>{const A=abs(u)/z;if(v<0)return 0;if(v<L){const w=min(4.4,v/z*.45);return A>w?0:A<.8?p[6]:p[u<0?5:3]}const V=(v-L)/z;return V<3?(A<7?P.jin[u<0?5:3]:0):V<11&&A<1.8?P.sha[2]:V<13&&A<2.6?P.jin[4]:0},p[0],k);

// ======== 金行妖獸 ========
// 金屬薄刃爪：根粗尖細、內側開鋒
const talon=(g,x,y,L,an,m,k)=>shape(g,x,y,[-L*.45,-L-1,L*.45,6],an,(u,v)=>{u*=m;const e=-v/L;if(e<0)return v<5&&abs(u)<5?P.jin[3]:0;if(e>1)return 0;const c=sin(e*PI*.55)*L*.22-L*.05,w=(1-e)**.75*L*.13+.6,q=(u-c)/w;return abs(q)>1?0:q<-.45?P.silver[6]:q<.1?P.silver[5]:q<.5?P.jin[5]:P.jin[3]},P.jin[0],k);
add('1-01','36,28,10',(b,f,{a,t,px,hy,d})=>{ // 金刃爪：兩爪金屬薄刃一左一右交叉撕過，留下四道切口
 for(const [i,at] of [-.09,.03].entries()){const h=a-at,s=i?-d:d,q=S((h+.2)/.2)**1.4,k=S((h+.24)/.06)*(1-S((h-.07)/.1));if(k>.08)for(let j=0;j<4;j++){const o=(j-1.5)*13,x=px+s*lerp(62,-34,q)+o*.7,y=hy-lerp(108,20,q)+o*s*.35;talon(j%2?b:f,x,y,40-abs(j-1.5)*4,s>0?-2.35:2.35,s,k)}
  if(h>-.05){const o=out((h+.05)/.1),z=fade(h,.2,.22);if(z>.08)for(let j=0;j<2;j++)gash(i?f:b,px+(j-.5)*26*-s,hy-50+(j-.5)*20,58,13,s>0?-.86:.86+PI,s>0?1-o:0,s>0?1:o,P.jin,z,false)}
  if(h>=0){hit(b,f,px+s*4,hy-50,h,i?P.jin:P.silver,i?70:48,9001+i,i?28:14)}}
 if(a>=0){chips(f,px,hy-50,a,20,9003,P.jin,P.jin[0],1.4);wave(b,px,hy+6,82,P.jin,a,.4,.27)}
});
add('1-02','34,28,12',(b,f,{a,t,px,hy,d})=>{ // 銳金穿刺：地面金砂旋聚成錐，斜斜拔高貫穿身軀
 const X=px+d*76,Y=hy+9,g=S((a+.9)/.6),k=S((a+.9)/.12)*fade(a,.34,.24),q=out((a+.09)/.1),an=aim(-d*92,-78);if(k<.08)return;halo(b,X,Y-8,54,P.jin,k*g);
 if(a<0)for(let i=0;i<26;i++){const h=mod(t*1.2+i*.137,1),m=i*2.4+h*4,R=(1-h)*70+6;grain(sin(m)>0?f:b,X+cos(m)*R,Y-h*18+sin(m)*R*.26,2.2+i%3*.5,k*S(h*5))}
 for(let i=0;i<5;i++)shard(i%2?f:b,X+(i-2)*11,Y+2-abs(i-2)*2,(26-abs(i-2)*6)*g,6,(i-2)*.3,P.jin,k,i,P.jin[0]);
 const L=lerp(26*g,150,q);shape(f,X,Y,[-15,-L-1,15,3],an,(u,v)=>{const e=-v/L;if(e<0||e>1)return 0;const w=12.5*(1-e)**.8+.6,c=mod(v*.9+u*1.4+(a<0?t*90:0),15);if(abs(u)>w)return 0;return c<2?P.jin[1]:u<-w*.45?P.jin[6]:u<w*.1?P.jin[5]:u<w*.6?P.jin[4]:P.jin[2]},P.jin[0],k);
 if(a>=0){const x=px-d*8,y=hy-60;hit(b,f,x,y,a,P.jin,72,9011,30);for(let i=0;i<3;i++){const h=a-i*.05,R=14+out(h/.3)*(34+i*9);if(h>0)ribbon(b,f,u=>{const m=u*TAU,c=cos(m)*R*.34,s=sin(m)*R,A=an-PI/2;return [x+c*cos(A)-s*sin(A),y+c*sin(A)+s*cos(A),cos(m)*d<0]},0,1,4.5,tint(P.jin,fade(h,.2,.2)),40)}cracks(b,X,Y,56,out(a/.1),k,9012,P.jin);chips(f,x,y,a,16,9013,P.silver,P.silver[0],1.3)}
});
add('1-03','40,32,8',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 金光蓄勢：金砂自地面旋吸上身，越聚越亮；放招時整團金光奔出炸開
 if(held||a<-.24){const X=held?px:sx,Y=held?hy:sy,g=held?1:S((a+1.3)/.9),k=held?1:S((a+1.3)/.15);halo(b,X,Y-40,(66+7*sin(t*6))*lerp(.6,1,g),P.jin,k*(.45+.45*g));
  for(let j=0;j<3;j++)ribbon(b,f,u=>{const m=u*4.6+t*3.4+j*TAU/3,R=lerp(76,34,u)*lerp(1.2,1,g);return [X+cos(m)*R,Y+6-u*86*g,sin(m)>0]},0,1,3.6,tint(P.jin,k*(.6+.4*g)),44);
  for(let i=0;i<34;i++){const h=mod(t*.8+i*.173,1),m=i*2.4+h*5,R=lerp(84,26,h);grain(sin(m)>0?f:b,X+cos(m)*R,Y+8-h*h*(40+i%5*13)+sin(m)*R*.24,1.8+i%3*.6,k*S(h*6)*S((1-h)*6))}
  for(let i=0;i<5;i++){const h=mod(t*.9+i/5,1);star(f,X+((i*37)%70-35),Y-16-(i*23)%58,15*sin(h*PI)*g,P.jin,3)}return}
 const q=S((a+.24)/.24)**1.4,X=lerp(sx-d*10,px,q),Y=lerp(sy-42,hy-46,q),k=1-S((a-.02)/.1);if(k>.08){halo(b,X,Y,62,P.jin,k);trail(b,X,Y,lerp(X,sx,min(1,q*1.1)),lerp(Y,sy-42,min(1,q*1.1)),30,P.jin,k,t);for(let i=0;i<18;i++){const h=mod(t*3+i*.21,1),x=lerp(X,sx,h*q),y=lerp(Y,sy-42,h*q)+sin(i*3+t*9)*24*(1-h*.5);grain(f,x,y,2.6,k*(1-h))}for(let i=0;i<9;i++){const m=i/9*TAU+t*9;shard(i%2?f:b,X+cos(m)*17,Y+sin(m)*17,20,6,m+PI/2,P.jin,k,i,P.jin[0])}ball(f,X,Y,17,P.jin,k)}
 if(a>=0){hit(b,f,px,hy-46,a,P.jin,98,9021,48);const z=fade(a,.36,.28);for(let i=0;i<12;i++){const m=i/12*TAU+.13,e=out(a/.3);shard(i%2?f:b,px+cos(m)*(18+(i%2?64:42)*e),hy-46+sin(m)*(16+(i%2?48:32)*e),30*z,7,m+PI/2,P.jin,z,i,P.jin[0])}lens(f,px,hy-46,124,10,P.jin,a,.24);for(let i=0;i<2;i++)wave(b,px,hy+7,132-i*36,P.jin,a-i*.07,.48,.26);motes(f,9022,22,px,hy-40,62,44,a,.82,P.jin,46)}
});
// 金鱗：尖端在原點的菱形鱗片，中脊隆起
const quill=(g,x,y,s,an,k)=>shape(g,x,y,[-8*s,0,8*s,31*s],an,(u,v)=>{const V=v/s,w=(V<13?V*.52:6.8*(1-(V-13)/18)**.6)*s;if(V<0||V>31||abs(u)>w)return 0;return abs(u)<1?P.jin[6]:V>25?P.jin[2]:u<0?P.silver[5]:abs(u)>w*.55?P.jin[3]:P.jin[4]},P.jin[0],k);
basic('金行妖獸',(b,f,{a,px,hy,d})=>{ // 金鱗飛刺：五枚尖鱗依次豎起，交錯射向目標
 for(let i=0;i<5;i++){const at=(i-2)*.035,h=a-at,q=S((h+.13)/.13)**1.3,k=S((a+.25+i*-.012)/.04)*(1-S((h-.05)/.1)),X=px+d*(94-i*5),Y=hy-34-i*12,y1=hy-26-((i*2)%5)*13,x=lerp(X,px-d*3,q),y=lerp(Y,y1,q)-sin(q*PI)*(i%2?-10:16),an=q<.03?d*(.5-i*.22)*-1:aim(px-X,y1-Y);if(k<.08)continue;if(q>.05)trail(b,x+d*12,y,lerp(x,X,.62)+d*12,lerp(y,Y,.62),6,P.jin,k,a+i);quill(i%2?f:b,x,y,1,an,k);if(h>=0&&h<.3)hit(b,f,px,y1,h,P.jin,26,9031+i,6)}
 if(a>=0){hit(b,f,px,hy-50,a,P.jin,44,9037,14);chips(f,px,hy-50,a,10,9038,P.jin,P.jin[0],1);wave(b,px,hy+6,56,P.jin,a,.34,.28)}
});

// ======== 金行妖王 ========
add('2-01','34,28,14',(b,f,{a,t,px,hy,d})=>{ // 萬刃斬：九片闊刃逐片展成刀扇，三道刀光接連橫掃
 const X=px+d*66,Y=hy-26,k=S((a+1.1)/.12)*(1-S((a-.06)/.16)),turn=S((a+.36)/.4);if(k>.08){halo(b,X,Y-26,84,P.jin,k);for(let i=0;i<9;i++){const g=out((a+1.08-i*.07)/.16),A=((i-4)*.33)*g-d*turn*.9,R=(82+i%2*7)*g;if(g<.05)continue;const x=X+sin(A)*R,y=Y-cos(A)*R;shape(i%2?f:b,x,y,[-11,-1,11,R*.72],A,(u,v)=>{const w=min(9.5,v*.55+1)*(v>R*.6?1-(v-R*.6)/(R*.3):1);if(v<0||abs(u)>w)return 0;return u<-w+2.4?P.silver[6]:abs(u)<1.2?P.jin[3]:u<0?P.silver[5]:u>w-2?P.jin[4]:P.silver[4]},P.jin[0],k)}ball(f,X,Y,9,P.jin,k);for(let i=0;i<6;i++)grain(f,X+cos(i+t*5)*14,Y+sin(i+t*5)*14,2,k)}
 for(let i=0;i<3;i++){const h=a+.24-i*.12,o=out((h+.06)/.11),z=fade(h,.13,.18);if(h<-.05||z<.08)continue;gash(i===1?b:f,px+d*6,hy-30-i*21,82+i*5,16,(i%2?-.2:.16)*d+(d>0?0:PI),i%2?0:1-o,i%2?o:1,i===1?P.silver:P.jin,z,false);if(h>=0)hit(b,f,px,hy-34-i*18,h,i===1?P.silver:P.jin,i===2?74:42,9041+i,i===2?30:11)}
 if(a>=0){chips(f,px,hy-52,a,18,9044,P.silver,P.silver[0],1.5);wave(b,px,hy+7,104,P.jin,a,.44,.27)}
});
// 方印：印鈕、印身，底面刻回紋；q 為印面朝上的亮度
const stamp=(g,x,y,s,k,lit)=>shape(g,x,y,[-28*s,-52*s,28*s,3],0,(u,v)=>{u/=s;v/=s;const A=abs(u);if(v>1||v<-50)return 0;if(v<-31){const e=(v+50)/19,w=e<.45?7+e*8:17-(e-.45)*6;if(v>-34)return A<20?P.jin[3]:0;return A<w&&!(e<.16&&A<3)?P.jin[abs(A-4)<1.3&&abs(e-.4)<.08?0:u+v<-46?6:u<4?4:3]:0}if(v<-26)return A<26-(v+31<2?4:0)?P.jin[6]:0;if(A>26)return 0;if(v>-4)return P.sha[lit?5:3];if(A>23||v<-23||v>-7)return P.jin[u<0?5:3];return fret(mod(u+25,17)-8.5,v+15,7.4)?P.sha[lit?5:2]:P.jin[u<-8?5:u<10?4:3]},P.jin[0],k);
// 碎甲：肩、胸、腰三片甲各自翻開；o 為裂開程度
const cuirass=(g,x,y,m,o,k)=>{for(const [i,[u,v,w,h]] of [[14,18,13,12],[12,-2,13,17],[21,-24,12,11]].entries())scute(g,x+m*(u+o*(30+i*13)),y+v+o*(8+(2-i)*7)+o*o*18,w,h,m*(.1+o*(.5+i*.35)),P.silver,P.jin,P.sha,k,o>0&&o<.3?1:0)};
const hexSeal=(g,x,y,s,k,lit)=>shape(g,x,y,[-15*s,-15*s,15*s,15*s],.785,(u,v)=>{const m=max(abs(u),abs(v))/s;return m>14?0:m>11.4?P.sha[5]:fret(u/s,v/s,9)?P.sha[lit?6:4]:P.sha[1]},P.sha[0],k);
add('2-02','40,16,10',(b,f,{a,t,px,hy,held})=>{ // 破甲金印：金印連敲三記，胸甲從中裂成兩半，赤印釘在肩側
 const mark=(k)=>{const s=.86+.06*sin(t*5);halo(b,px+36,hy-74,24,P.sha,k*.7);hexSeal(f,px+36,hy-74,s,k,sin(t*4)>0);for(let i=0;i<4;i++){const u=mod(t*.6+i/4,1),q=i%2?1:-1;shard(i%2?f:b,px+q*(22+u*12),hy-54+u*52,8,4,u*7+i,P.silver,k*sin(u*PI),i,P.silver[0])}};
 if(held){mark(1);return}
 for(let i=0;i<3;i++){const h=a+.36-i*.18,q=S((h+.13)/.13)**1.8,k=S((h+.17)/.05)*(1-S((h-.05)/.07));if(k>.08){const y=hy-lerp(150,74,q);halo(b,px,y-20,54,P.jin,k*.7);stamp(f,px,y,1+i*.14,k,h>-.02)}if(h>=0){hit(b,f,px,hy-74,h,i===2?P.sha:P.jin,i===2?74:44,9051+i,i===2?30:12);wave(b,px,hy+6,60+i*22,i===2?P.sha:P.jin,h,.34,.27)}}
 const g=S((a+.7)/.25),o=out(a/.45),k=g*fade(a,.42,.24);if(k>.08)for(const s of [-1,1])cuirass(b,px,hy-46,s,o,a<0?k*.75:k);
 if(a>=0){chips(f,px,hy-46,a,24,9054,P.silver,P.silver[0],1.5);mark(S((a-.12)/.2)*fade(a,.66,.2))}
});
// 弧面金甲：中央隆起、邊緣鑲銀，亮帶可掃過
const facet=(g,x,y,s,m,k,gl)=>shape(g,x,y,[-24*s,-46*s,24*s,46*s],0,(u,v)=>{u=u*m/s;v/=s;const w=21*(1-(abs(v)/45)**2.6),c=-7+abs(v)**2*.006;if(abs(v)>44||u<c-w*.35||u>c+w*.75)return 0;const e=(u-c+w*.35)/(w*1.1);if(e<.1||abs(v)>41)return P.silver[v<0?6:4];if(e>.92)return P.jin[1];const z=u*.6+v-gl;if(z>-5&&z<5)return P.jin[6];if(z>8&&z<11)return P.jin[5];return mod(abs(v)+u*.7,14)<1.5?P.jin[2]:P.jin[e<.35?5:e<.7?4:3]},P.jin[0],k);
add('2-03','42,34,14',(b,f,{a,t,px,hy,m,vx,vy,held})=>{ // 金甲反光：弧面金甲立在身前，把射來的光斜斜彈開，光斑掃過地面
 const k=held?1:fade(a,.4,.24);if(k<.08)return;const g=held?1:out((a+.6)/.22),x=px+m*36,y=hy-46,h=a+.02;halo(b,x,y,56,P.jin,k*g*.7);for(const [i,o] of [[0,-15],[1,0]])facet(i?f:b,x+m*o,y+(i?0:-5),(i?1.02:.86)*g,m,k,held?mod(t*62+i*30,190)-95:lerp(-90,90,S((a+.3)/.5)));
 const spot=(u,z)=>{const X=px+m*lerp(48,150,u),Y=hy+9+sin(u*3)*4;shape(b,X,Y,[-22,-6,22,6],0,(i,j)=>{const e=hypot(i/20,j/5);return e>1?0:e<.5?P.jin[6]:P.jin[5]},0,z);lens(f,X,Y-2,26,3,P.jin,.02,.2)};
 if(held){const u=mod(t*.45,1);if(sin(u*PI)>.2)spot(u,.8*sin(u*PI));star(f,x+m*12,y-28+u*44,14*sin(u*PI),P.jin,3);return}
 const q=S((a+.2)/.2);if(a>-.2&&a<.24){const z=1-S((a-.06)/.16);if(z>.08){const X=lerp(px+m*130,x+m*10,q),Y=lerp(hy-22,y,q);tube(b,u=>[lerp(px+m*130,X,u),lerp(hy-22,Y,u)],u=>1+4*u,P.silver,z)}}
 if(h>0){const z=fade(a,.18,.24),e=out(h/.12);for(let i=0;i<3;i++){const A=-1.05-i*.3,L=(104-i*20)*e;tube(i===1?f:b,u=>[x+m*(10+cos(A)*L*u),y+sin(A)*L*u],u=>max(.8,(6-i)*(1-u*.8)),P.jin,z)}hit(b,f,x+m*10,y,h,P.jin,66,9061,26);spot(S(h/.5),z);wave(b,px,hy+7,96,P.jin,h,.42,.27)}
},'counter');
basic('金行妖王',(b,f,{a,t,px,hy,d})=>{ // 金虎甩尾：黑白虎紋長尾橫掃過身，尾端金焰拖出弧光
 const q=S((a+.2)/.24)**1.2,k=vis(a,.15),X=px+d*104,Y=hy-26,n=lerp(-1.25,.42,q),L=104,C=u=>{const A=n-(1-u)*.9*(1-q)+sin(u*3)*.3*(.5-q);return [X-d*cos(A)*L*u,Y+sin(A)*L*u*.62-sin(u*PI)*22]};if(k>.08){const [ex,ey]=C(1),pr=u=>{const A=lerp(n,-1.25,u);return [X-d*cos(A)*L,Y+sin(A)*L*.62]};if(q>.05){const [a1,b1]=pr(.75);trail(b,ex,ey,a1,b1,15,P.jin,k,t,d*12)}tube(f,u=>C(u*.96),u=>7.4-u*2.2,P.silver,k);for(let i=0;i<8;i++){const u0=.07+i*.11,[x,y]=C(u0),[x1,y1]=C(u0+.03),l=hypot(x1-x,y1-y)||1,r=6.6-u0*2.2;tube(f,u=>[x-(y1-y)/l*r*(1-u*2),y+(x1-x)/l*r*(1-u*2)],()=>1.7,P.char,k)}for(let i=0;i<6;i++){const [x0,y0]=C(.8);lick(i%2?f:b,ex,ey,30-abs(i-2.5)*5,7,aim(ex-x0,ey-y0)+(i-2.5)*.28,t+i,P.jin,k)}}
 if(a>=0){hit(b,f,px,hy-44,a,P.jin,46,9071,16);const e=out(a/.12),z=1-S((a-.2)/.17);gash(f,px,hy-44,50,10,d>0?PI-.2:.2,0,e,P.jin,z,false);wave(b,px,hy+6,58,P.jin,a,.34,.28)}
});

// ======== 金行魔尊 ========
add('3-01','38,32,14',(b,f,{a,t,px,hy})=>{ // 天金裁決：天平在頭頂搖擺校平，律劍自樑心筆直落下
 const g=out((a+.98)/.25),lv=S((a+.95)/.7),w=(1-lv)*sin((a+1)*9)*.34,k=g*fade(a,.32,.26),Y=hy-126,q=S((a+.13)/.13)**1.8;if(k>.08){halo(b,px,Y,78,P.jin,k);const W=66*g,ends=[-1,1].map(s=>[px+s*cos(w)*W,Y+s*sin(w)*W]);tube(f,u=>[lerp(ends[0][0],ends[1][0],u),lerp(ends[0][1],ends[1][1],u)-sin(u*PI)*5],u=>3+2.6*sin(u*PI),P.jin,k);gem(f,px,Y-9,1.05,P.sha,k);
  for(const [i,[x,y]] of ends.entries()){ball(f,x,y,4.6,P.jin,k);const H=34+4*sin(t*5+i);for(const o of [-1,1])tube(f,u=>[x+o*u*18,y+u*H],()=>1.1,P.silver,k);shape(f,x,y+H,[-23,-3,23,13],0,(u,v)=>{const e=abs(u)/21;if(e>1||v<-2)return 0;if(v<1.4)return P.jin[6];return v<11*sqrt(1-e*e)?P.jin[u<-5?5:u<8?4:2]:0},P.jin[0],k)}
  if(a>-.45){const z=S((a+.45)/.15)*fade(a,.26,.2),y=lerp(Y+16,hy-4,q);if(q>.03&&a<.06)for(const s of [-1,1])tube(b,u=>[px+s*12,y-30-u*70*q],u=>4*(1-u*.8),P.jin,z);shape(f,px,y,[-20,-104,20,1],0,(u,v)=>{const V=-v,A=abs(u);if(V<0)return 0;if(V<72){const W=min(9.5,V*.6);return A>W?0:A<1.4?P.jin[6]:A<3?P.jin[3]:A>W-2?P.silver[u<0?6:4]:P.silver[u<0?5:3]}const j=V-72;return j<7?(A<18-j*.8?P.jin[u<-4?6:u<7?4:3]:0):j<25?(A<2.8?P.sha[floor(j/3)%2?3:1]:0):hypot(u,j-27)<4.4?P.jin[5]:0},P.jin[0],z)}}
 if(a>=0){hit(b,f,px,hy-30,a,P.jin,82,9081,34);cracks(b,px,hy+8,84,out(a/.1),fade(a,.4,.25),9082,P.jin);for(let i=0;i<8;i++){const s=(i-3.5)/3.5;lens(b,px+s*52,hy-34,46,4,P.jin,a-abs(s)*.07,.24,PI/2+s*.16)}wave(b,px,hy+8,118,P.jin,a,.46,.27)}
});
// 煞針：針尖亮、針身暗紅、針尾小環
const needle=(g,x,y,L,an,k)=>shape(g,x,y,[-5,-1,5,L+7],an,(u,v)=>{const A=abs(u);if(v<0)return 0;if(v<L){const w=min(2.1,v*.17+.4);return A>w?0:v<11?P.sha[6]:P.sha[u<-.6?4:u<.8?3:2]}const e=hypot(u,v-L-2.5);return e<4&&e>1.4?P.jin[4]:0},P.sha[0],k);
add('3-02','44,14,8',(b,f,{a,t,px,hy})=>{ // 金煞入體：七根煞針先後釘進心口，赤金煞氣沿經脈盤行
 const Y=hy-52;for(let i=0;i<7;i++){const at=-.42+i*.07,h=a-at,q=S((h+.12)/.12)**1.6,g=S((a+1-i*.04)/.2),m=i/7*TAU-PI/2,k=g*(1-S((h-.06)/.08)),R=lerp(74+4*sin(t*7+i),6,q),x=px+cos(m)*R,y=Y+sin(m)*R*.82;if(k>.08){if(q>.05)trail(b,x,y,px+cos(m)*78,Y+sin(m)*64,6,P.sha,k,t+i);needle(sin(m)>0?f:b,x,y,46,aim(-cos(m),-sin(m)*.82),k);halo(b,x,y,14,P.sha,k*.6)}if(h>=0&&h<.2)hit(b,f,px+cos(m)*5,Y+sin(m)*5,h,P.sha,22,9091+i,4)}
 const z=S((a+.1)/.12)*fade(a,.42,.28);if(z>.08){const o=out((a+.08)/.36);halo(b,px,Y,60,P.sha,z);for(const [i,L] of [[[0,0],[-8,-14],[-2,-30],[0,-40]],[[0,0],[-16,6],[-24,20],[-22,34]],[[0,0],[16,6],[24,20],[22,34]],[[0,0],[-6,20],[-12,38],[-10,56]],[[0,0],[7,20],[12,38],[11,56]]].entries())tube(f,u=>{const e=u*o*2.99,j=min(2,floor(e)),r=e-j;return [px+lerp(L[j][0],L[j+1][0],r)+sin(u*13-t*12+i)*2.4,Y+lerp(L[j][1],L[j+1][1],r)]},u=>2.7*(1-u*.55),P.sha,z);for(let i=0;i<3;i++)ribbon(b,f,u=>{const m=u*4.4+t*(i%2?-7:7)+i*2,R=26+i*7;return [px+cos(m)*R,Y-20+i*27+sin(m)*R*.26,sin(m)>0]},0,1,4,tint(i%2?P.jin:P.sha,z),36)}
 if(a>=0){hit(b,f,px,Y,a,P.sha,70,9099,24);wave(b,px,hy+6,86,P.sha,a,.42,.27)}
});
const post=(g,x,y,W,H,grow,lit,k)=>{const h=H*grow;if(h<4)return;shape(g,x,y,[-W-3,-h-17,W+3,3],0,(u,v)=>{const V=v+h,A=abs(u);if(V<0)return V>-15&&A<(V+15)*.55*(V>-5?.0:1)+.6?P.jin[u<0?6:4]:0;if(v>2)return 0;const cap=V<6||v>-5;if(A>(cap?W+2:W))return 0;if(cap)return P.jin[V<2||v<-3&&v>-5?6:u<0?5:3];if(A<W*.5&&mod(V,19)>4){const j=mod(V,19)-11.5;return abs(u)+abs(j)*.62<W*.46?P.sha[lit?5:3]:P.jin[2]}return P.jin[u<-W*.5?6:u<W*.4?4:2]},P.jin[0],k)};
add('3-03','40,32,10',(b,f,{a,t,px,hy,held})=>{ // 金行領域：五根金柱由左向右拔起，金環收攏繞在腳邊
 const k=held?1:fade(a,.54,.24);if(k<.08)return;halo(b,px,hy-34,86,P.jin,k*(held?.4:.75));const n=held?floor(t*2.4)%7:-1;for(const i of [0,4,1,3,2]){const g=held?1:out((a+.95-i*.16)/.2),x=px+(i-2)*31,back=i>0&&i<4,y=hy+(back?-3-(i===2?4:0):8);post(b,x,y,7,(i===2?104:back?90:70),g,held?n===i:a+.95-i*.16<.34&&a+.95-i*.16>.1,k);const h=a+.8-i*.16;if(!held&&h>0&&h<.4){dust(f,x,y+3,18,11,h,9100+i,.34);star(f,x,y-(back?100:80),18*(1-h/.4),P.jin,3)}}
 const q=held?1:S((a+.1)/.2),R=lerp(104,62,q);if(held||a>-.12)for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*TAU+t*(j?-1:1.2);return [px+cos(m)*(R+j*9),hy+3-j*7+sin(m)*(R+j*9)*.25,sin(m)>0]},0,1,j?3.4:6.4,tint(j?P.silver:P.jin,k),64);if(held||a>0)for(let i=0;i<5;i++){const [x,y,z]=orbit(px,hy,i,5,t*1.1,62,3,.25);gem(z?f:b,x,y-3,.62,i%2?P.sha:P.jin,k)}
 if(!held&&a>=0){hit(b,f,px,hy-44,a,P.jin,72,9111,26);wave(b,px,hy+7,122,P.jin,a,.46,.27)}
},'shield');
basic('金行魔尊',(b,f,{a,t,px,hy,d})=>{ // 金鋒劈岳：重劍高舉直劈，劍脊翻過一道亮光，腳下裂出金縫
 const q=S((a+.1)/.12)**1.5,k=vis(a,.15),X=px+d*74,Y=hy-34,n=lerp(-.35,1.42,q),L=92,x=X-d*sin(n)*L,y=Y-cos(n)*L;if(k>.08){if(q>.05)sweep(b,X,Y,L+4,30,-.35,n,-d,P.jin,k*(1-S((a-.07)/.12)),1,4);broad(f,x,y,64,10,-d*n,k,P.silver,P.jin);if(a<-.06)lens(f,X-d*sin(n)*60,Y-cos(n)*60,44,5,P.jin,a+.2,.16,PI/2-d*n)}
 if(a>=0){hit(b,f,px,hy-42,a,P.jin,48,9121,18);cracks(b,px,hy+8,70,out(a/.08),1-S((a-.24)/.13),9122,P.jin);chips(f,px,hy-10,a,12,9123,P.stone,P.stone[0],1.1);wave(b,px,hy+7,64,P.jin,a,.34,.28)}
});

// ======== 金行守護者 ========
add('4-01','36,32,18',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 萬劍歸宗：飛劍在背後展成劍輪，流星般匯向一點，合成巨劍貫下
 const cx=px+d*44,cy=hy-118,g=S((a+1.15)/.4),kw=S((a+1.15)/.15);for(let i=0;i<18;i++){const r=i%2,m=i/18*TAU+t*.5,R=(r?64:46)*out(g),x0=sx+cos(m)*R,y0=sy-46+sin(m)*R*.9,at=-.62+i*.018,q=S((a-at)/.2)**1.4,k=kw*S((g*1.6-i*.03)*3)*(1-S((q-.9)/.1));if(k<.08)continue;const x=lerp(x0,cx,q),y=lerp(y0,cy,q)-sin(q*PI)*(i%3-1)*30,an=q<.02?m+PI/2:aim(cx-x0,cy-y0);if(q>.04)trail(b,x,y,lerp(x,x0,.5),lerp(y,y0,.5),6,P.jin,k,t+i);dart(sin(m)>0||q>0?f:b,x,y,30,an,k,P.silver,.86)}
 const c=S((a+.44)/.24),q=S((a+.13)/.13)**1.7,k=c*(1-S((a-.18)/.2)),x=lerp(cx,px-d*2,q),y=lerp(cy+44,hy-20,q),an=aim(px-cx,98);if(kw*S((a+.55)/.15)*(1-S((a+.12)/.1))>.08)halo(b,cx,cy,70,P.jin,S((a+.55)/.15)*(1-S((a+.12)/.1)));if(k>.08){if(q>.03)for(const s of [-1,1])trail(b,x+s*12+d*20,y-56,cx+s*14+d*30,cy-46,12,P.jin,k,t+s);broad(f,x,y,104,14,an,k,P.silver,P.jin);if(a<-.1)for(let i=0;i<5;i++)star(f,cx+cos(i*1.3+t*4)*28,cy+sin(i*1.3+t*4)*30,13,P.jin,3)}
 if(a>=0){hit(b,f,px,hy-42,a,P.jin,92,9131,42);for(let i=0;i<10;i++){const m=i/10*TAU,e=out(a/.32),z=fade(a,.24,.28);dart(i%2?f:b,px+cos(m)*(34+56*e),hy-44+sin(m)*(26+40*e),20,aim(cos(m),sin(m)),z,P.jin,.7)}cracks(b,px,hy+8,96,out(a/.1),fade(a,.4,.25),9132,P.jin);wave(b,px,hy+8,126,P.jin,a,.46,.27)}
});
add('4-02','42,34,8',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 不破金身：金殼自胸口一片片硬化全身，挺著金身撞來，落點只濺火花
 const g=S((a+.95)/.5),k=S((a+.95)/.1)*(1-S((a-.3)/.2)),X=sx-d*4,Y=sy-44;if(k>.08){halo(b,X,Y,66*g+14,P.jin,k);const N=[[0,0],[-1,-.5],[1,-.5],[-1,.5],[1,.5],[0,-1],[0,1],[-2,0],[2,0]];for(const [i,[u,v]] of N.entries()){const h=a+.92-i*.055,s=out(h/.14);if(h<=0)continue;hexa(f,X+u*21,Y+v*26,15.5*s,1,h<.2||sin(t*5+i)>.8,k*(a<-.3?.9:1-S((a+.3)/.3)*.35),P.jin)}for(let i=0;i<5;i++){const h=mod(t*1.6+i*.23,1);lens(f,X+((i*31)%62-31),Y+((i*47)%80-40),15,3,P.jin,h*.2,.2,i)}}
 const q=S((a+.24)/.24)**1.7,z=S((a+.28)/.05)*(1-S((a-.12)/.18)),x=lerp(X-d*24,px+d*18,q),y=lerp(Y,hy-46,q);if(z>.08){for(let i=-1;i<2;i++)trail(b,x+d*8,y+i*25,lerp(x,X,.85*q+.1),lerp(y,Y,.85*q)+i*22,13,P.jin,z,t+i);shape(f,x,y,[-30,-52,30,52],0,(u,v)=>{const U=-u*d,e=(v/50)**2;if(e>1)return 0;const F0=25*sqrt(1-e)-6,j=(F0-U)/(21*(1-e*.7));if(j<0||j>1)return 0;if(j<.16)return P.jin[6];const c=mod(v+(j>.5?9:0)+60,18);return c<2||abs(j-.5)<.05?P.jin[2]:P.jin[j<.5?5:j<.8?4:3]},P.jin[0],z)}
 if(a>=0){hit(b,f,px+d*8,hy-46,a,P.jin,80,9141,40);for(let i=0;i<9;i++){const m=(i/8-.5)*2.6+(d>0?PI:0),e=out(a/.26);lens(f,px+cos(m)*(24+44*e),hy-46+sin(m)*(20+38*e),20,3,P.jin,a-i%3*.03,.24,m)}wave(b,px,hy+7,104,P.jin,a,.44,.27);chips(f,px,hy-46,a,14,9142,P.jin,P.jin[0],1.5)}
});
// 巨戈：直柄、上刺、側出橫刃，刃根鑲赤玉；尖端朝下落
const dagger=(g,x,y,s,m,k,gl)=>shape(g,x,y,[-62*s,-150*s,40*s,2],0,(u,v)=>{const U=u*m/s,V=-v/s,A=abs(U);if(V<0)return 0;if(V<34){const w=V<20?V*.48:9.6-(V-20)*.4;return A>w?0:A<1.2?P.jin[6]:P.silver[U<0?6:4]}if(V<62){if(U>-3||V<34)if(A<6)return P.jin[U<-1?6:4];const e=-U/58,c=48+e*e*16,w=11*(1-e)**.7;if(U<-5&&e<1&&abs(V-c)<w)return V<c-w+2.4?P.silver[6]:V<c?P.silver[5]:V>c+w-2?P.jin[4]:P.silver[4];if(U>5&&U<30&&abs(V-48)<8-(U-5)*.3)return P.jin[V<48?5:3];return 0}if(hypot(U,V-66)<6.6)return P.sha[U+V<64?6:4];if(V<146&&A<3.1)return mod(V+U,13)<2?P.jin[5]:P.sha[U<0?2:1];return hypot(U,V-147)<4?P.jin[5]:0},P.jin[0],k);
add('4-03','34,30,18',(b,f,{a,t,px,hy,d})=>{ // 庚金神罰：斷刃殘鋒自四面飛上高空，拼成巨戈垂直落下
 const g=S((a+.42)/.22),q=S((a+.13)/.13)**1.8,Yt=hy-150,k0=S((a+1.05)/.15)*(1-S((a+.24)/.12));if(k0>.08){halo(b,px,Yt+46,82,P.jin,k0);for(let i=0;i<26;i++){const at=-1.05+i*.022,h=S((a-at)/.42),m=i*2.4,R=(1-h)*(104+i%4*12),x=px+cos(m)*R+sin(i*5)*9*h,y=lerp(hy-30,Yt+20+(i*17)%62,h)+sin(m)*R*.42;if(h<=0)continue;if(i%4===0)dart(i%2?f:b,x,y,22,m+t*5*(1-h)+h*PI,k0,P.silver,.8);else shard(i%2?f:b,x,y,17+i%3*5,5.4,m+t*7*(1-h),i%3?P.silver:P.jin,k0,i,P.silver[0])}}
 const k=g*(1-S((a-.24)/.22)),y=lerp(Yt+92,hy+4,q);if(k>.08){if(q>.03&&a<.1)for(const s of [-1,1])trail(b,px+s*16,y-30,px+s*20,y-150,13,P.jin,k,t+s);dagger(f,px,y,lerp(.86,1,g),-d,k)}
 if(a>=0){hit(b,f,px,hy-22,a,P.jin,96,9151,44);const z=fade(a,.42,.26);cracks(b,px,hy+8,124,out(a/.1),z,9152,P.jin);for(let i=0;i<9;i++){const s=(i-4)/4,h=a-abs(s)*.06;if(i!==4&&h>0)shard(i%2?f:b,px+s*68,hy+8,(52-abs(s)*18)*S(h/.09)*z,9,s*.45,i%2?P.silver:P.jin,z,i,P.jin[0])}chips(f,px,hy-10,a,22,9153,P.silver,P.silver[0],1.6);wave(b,px,hy+8,134,P.jin,a,.48,.26)}
});
basic('金行守護者',(b,f,{a,t,px,hy,d})=>{ // 金盾反挑：盾緣向前格開，短劍從盾側往上挑
 const e=S((a+.16)/.08),q=S((a+.08)/.1),k=vis(a,.15),x=px+d*lerp(70,44,e),y=hy-42;if(k>.08){halo(b,x,y,42,P.jin,k*.7);const n=lerp(2.2,.35,q),X=px+d*46,Y=hy-40;if(q>.04)sweep(b,X,Y,62,12,2.2,n,-d,P.jin,k,1,6);shape(f,x,y,[-17,-34,17,34],-d*.12,(u,v)=>{const U=u*d,E=(v/33)**2;if(E>1)return 0;const w=14*sqrt(1-E);if(U<-w||U>w*.7)return 0;if(U<-w+3)return P.jin[6];if(hypot(U+1,v)<6)return P.sha[v<0?5:3];return abs(mod(v+33,16)-8)<1?P.jin[2]:P.silver[U<0?5:3]},P.jin[0],k);dart(f,X-d*sin(n)*62,Y-cos(n)*62,38,-d*n,k,P.silver,1.3);if(a>-.1&&a<.02)star(f,x-d*14,y-10,24,P.jin,4)}
 if(a>=0){hit(b,f,px,hy-52,a,P.jin,46,9161,16);lens(f,px-d*2,hy-54,58,5,P.silver,a,.2,-PI/2+d*.3);wave(b,px,hy+6,56,P.jin,a,.34,.28)}
});

// ---- 接回怪物路由 ----
const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 金柱與弧甲本身就是防護，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{grain,dart});
})(window);
