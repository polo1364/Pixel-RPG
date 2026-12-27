// 像素版特效 P21（一）：通用怪物與舊名錄的不滅魔尊。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；護盾、增益、減益與控制留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.sidereal)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,drop,trail,sweep,gash,curl,chain,burst,bluff,peak,xtal,rift,pike,jian,beam,eye,horn,jaws,ghostly,shade,wraithHand,scythe,trident,scimitar,broad,comber,talisman,scute,pillar,banner,dart,splash,plume,arcz,strike,spark,leaf,petal}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),ang=(x,y)=>atan2(y,x),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL[id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
const {knuckle,stoneFist,moonblade,crescent,wisp,smog,portal,wolf,crown,flare}=F.kit;
P.undy=pal('1c0c04 5c2c0c a8601c e8a838 fcd878 fff4c0 ffffff');
P.coldf=pal('08143c 143c84 2878c8 58b8f0 a0e4fc e0f8ff ffffff');
P.scar=pal('581410 a82418 d83c24 f0583c fc8868 fcb8a0 ffe0d0');
P.phas0=pal('180c34 3c2070 6c3cb4 a06ce8 cca4fc f0e0ff ffffff');
P.nmoon=pal('020106 0a0616 180e30 2c1c54 4c3890 8c74dc f0e8ff');
P.hunh=pal('04241c 0c5440 1c9870 54d8a8 a4f8d0 e0fff0 ffffff');
P.embr=pal('200808 581410 a83018 e86c28 fcb454 ffe8a0 fffff0');
P.ashy=pal('14100e 302824 544840 807064 b0a090 dcd0c0 fff8ec');

// 星芒：四尖細長的一顆星
const crownstar=(g,x,y,r,p,k)=>shape(g,x,y,[-r-1,-r*1.4-1,r+1,r*1.4+1],0,(u,v)=>{const e=sqrt(abs(u)/r)+sqrt(abs(v)/(r*1.4));return e>1?0:e<.55?p[6]:e<.8?p[5]:p[4]},p[1],k);
// 走位：施術者由原地逼近目標前 z 像素
const near=(sx,sy,px,hy,d,a,l,w,z)=>{const q=S((a+l)/w);return [lerp(sx,px+d*z,q),lerp(sy,hy,q),q]};
add('special-immortal-01','40,24,6',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 不滅魔刃：碎片聚回斷刃，重鑄成金邊彎刀後橫掃
 const [X0,Y0]=near(sx,sy,px,hy,d,a,.62,.55,74),X=X0-d*26,Y=Y0-52,g=S((a+1)/.45),k=S((a+1)/.1)*(1-S((a-.2)/.16)),q=S((a+.12)/.16),n=-d*lerp(-.5,2.5,q);
 if(k>.08){halo(b,X,Y-30,54*g,P.undy,k*.9);if(g<1)for(let i=0;i<12;i++){const h=clamp(g*1.5-i*.04),m=i*2.4+t*2,R=78*(1-h)**1.3;shard(i%2?f:b,X-d*20+cos(m)*R,Y-14-i*5+sin(m)*R*.7,12,4,m+t*5,i%3?P.undy:P.coldf,k,i,P.undy[0])}
  if(g>.45){const K=k*S((g-.45)/.2);scimitar(f,X,Y+(g<1?sin(t*40)*1:0),88,n,-d,K,P.undy);if(q<.05)for(let i=0;i<4;i++)spark(f,X+sin(n)*(24+i*20),Y-cos(n)*(24+i*20),8*abs(sin(t*9+i)),P.undy,K)}}
 if(q>.05&&a<.3)sweep(b,X,Y,92,26,d>0?-2.1:-1.04,d>0?-3.9:.76,q,P.undy,1-S((a-.08)/.18),.8,3);
 if(a>=0){hit(b,f,px,hy-48,a,P.undy,92,10101,36);gash(f,px,hy-50,86,13,d*.12,0,out(a/.07),P.undy,fade(a,.2,.2),false);for(let i=0;i<14;i++){const m=i*2.4,e=out(a/.45);shard(i%2?f:b,px+cos(m)*(14+74*e),hy-48+sin(m)*(10+52*e)+60*a*a,13,4.4,m+a*8,i%3?P.undy:P.coldf,fade(a,.28,.26),i,P.undy[0])}wave(b,px,hy+7,110,P.undy,a,.44,.27)}
});
add('special-immortal-02','8,14,40',(b,f,{a,t,px,hy,d})=>{ // 死滅連斬：冷焰左右各切一刀，第三斬收成黑月
 for(let i=0;i<2;i++){const h=a+(i?.38:.78),s=i?-1:1;if(h<-.1||h>.42)continue;const q=out((h+.08)/.12),k=1-S((h-.14)/.24);sweep(f,px+s*8,hy-50,64+i*6,17,s>0?-2.7:-.44,s>0?.7:-3.84,q,P.coldf,k,.8,i+5);for(let j=0;j<8;j++){const u=j/7,m=s>0?lerp(-2.7,.7,u):lerp(-.44,-3.84,u);if(u<q&&u>.1&&u<.9)lick(b,px+s*8+cos(m)*58,hy-50+sin(m)*47,(12+30*sin(u*PI))*k,8*sin(u*PI)+2,atan2(cos(m),-sin(m))-s*.8,t+j,P.coldf,k)}if(h>=0){hit(b,f,px,hy-48,h,P.coldf,52,10111+i,16);wave(b,px,hy+7,66,P.coldf,h,.34,.27)}}
 const g=S((a+.3)/.24),k=g*(1-S((a-.2)/.2)),R=74;if(k>.08){const y=hy-54-(1-S((a+.08)/.08))*44;halo(b,px,y,92,P.nmoon,k);crescent(b,px+d*6,y,R*g,-d*.5+(a<0?-d*(1-g)*2:0),P.nmoon,k);for(let i=0;i<6;i++){const m=-2.75+i*.4;lick(b,px+cos(m)*R*g*.88,y+sin(m)*R*g*.88,34-abs(i-2.5)*5,9,atan2(cos(m),-sin(m))-.5,t+i,i%2?P.coldf:P.nmoon,k)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.nmoon,94,10113,38);sweep(f,px,hy-52,72,24,-2.6,.9,out(a/.1),P.nmoon,fade(a,.2,.22),.9,9);for(let i=0;i<10;i++){const m=i*2.4,e=out(a/.42);wisp(b,f,px+cos(m)*(22+66*e),hy-48+sin(m)*(14+40*e)-20*a,.42*(1-e*.4),cos(m),sin(m)*.6,t+i,i%2?P.coldf:P.nmoon,fade(a,.24,.26))}wave(b,px,hy+7,112,P.nmoon,a,.46,.27)}
});
add('special-immortal-03','6,34,26',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 奪魂一擊：近身寸擊，魂魄自背後被震離身
 const [X0,Y0,q]=near(sx,sy,px,hy,d,a,.36,.34,46),k=S((a+.8)/.2)*(1-S((a-.14)/.14)),X=X0-d*(q>.9?14:20),Y=Y0-50;if(k>.08){halo(b,X,Y,40,P.hunh,k);for(let i=0;i<7;i++){const h=mod(t*2.2+i/7,1),m=i*2.4;ball(f,X+cos(m)*34*(1-h),Y+sin(m)*28*(1-h),2.4,P.hunh,k*h*(1-q))}if(q>.05&&q<.98)trail(b,X+d*8,Y,X+d*92*q,Y-4,18,P.hunh,k,t);knuckle(f,X,Y,.72,0,-d,P.hunh,k,P.undy)}
 if(a>=0){hit(b,f,px,hy-48,a,P.hunh,84,10121,32);for(let i=0;i<3;i++)lens(b,px-d*(16+i*20+80*a),hy-48,8+i*4,30+i*9,P.hunh,a-i*.04,.26);const e=out(a/.34),z=S(a/.05)*fade(a,.34,.24),gx=px-d*(10+58*e),gy=hy-6-26*e;halo(b,gx,gy-40,54,P.hunh,z);ghostly(f,gx,gy-34,1.05,z,P.hunh,t,-d*.35);for(let i=0;i<4;i++)tube(b,u=>[lerp(px,gx,u),hy-34-i*10+lerp(0,gy-hy+4,u)+sin(u*7+t*9+i)*4*sin(u*PI)],u=>max(.7,2.2*(1-u*.5)),P.hunh,z*(1-S((a-.16)/.16)));wave(b,px,hy+7,100,P.hunh,a,.42,.27)}
});
add('special-immortal-04','30,8,36',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 魔魂吸噬：魔口在身前張開，把魂火一縷縷捲進獠牙間
 const g=S((a+1.05)/.4),r=S((a-.12)/.2),k=g*(1-r),X=px+d*88,Y=hy-54,o=lerp(3,25,g)*(1-S((a+.06)/.07));if(k>.08){halo(b,X,Y,72*g,P.phase||P.voidr,k);for(let i=0;i<7;i++){const s=(i-3)/3;lick(b,X+s*31*g,Y-(o+13)*sqrt(1-s*s*.7)+5,(34-abs(s)*14)*g,8,s*.35,t+i,P.voidr,k)}shape(b,X,Y,[-42,-42,42,42],0,(u,v)=>{const e=hypot(u/(37*g),v/(o+15)),n=atan2(v,u);return e>1?0:e>.88?P.voidr[4]:e>.76?P.voidr[2]:mod(n/TAU*4+e*2.4+t*1.1,1)<.16?P.voidr[2]:P.voidr[0]},P.voidr[1],k);jaws(b,X,Y,37*g,o,15,9,P.ivory,k,0,P.voidr[1]);
  if(a<.02)for(let i=0;i<8;i++){const h=mod(t*1.25+i/8,1),e=h*h,y=hy-22-i%4*18;if(a<-.85+h*.3)continue;const x=lerp(px,X,e),yy=lerp(y,Y,e)-sin(h*PI)*(i%2?26:-14);wisp(b,f,x,yy,.5*(1-h*.4),d,.1,t+i,i%3?P.hunh:P.voidr,k*S(h*6)*(1-S((h-.88)/.12)))}}
 if(a>=0){hit(b,f,px,hy-46,a,P.voidr,84,10131,30);for(let i=0;i<8;i++){const m=(i-3.5)*.42,e=out(a/.36);spark(f,X-d*cos(m)*(14+48*e),Y+sin(m)*(14+48*e),13*(1-a*1.6),i%2?P.hunh:P.voidr,fade(a,.2,.2))}for(let i=0;i<5;i++)lick(b,px+(i-2)*17,hy+2-a*40,40,9,0,t+i,P.hunh,fade(a,.2,.24));wave(b,px,hy+7,104,P.voidr,a,.42,.27)}
});
add('special-immortal-05','44,14,8',(b,f,{a,t,px,hy,held})=>{ // 不滅復生：灰燼倒流聚回，先凝骨再覆甲，心火重燃
 if(held){halo(b,px,hy-8,42,P.embr,.35);for(let i=0;i<10;i++){const m=i/10*TAU+t*.8,z=sin(m)>0,h=mod(t*.4+i*.37,1);ball(z?f:b,px+cos(m)*46*(1-h*.4),hy+7+sin(m)*12-h*52,2.6*(1-h*.6),i%3?P.embr:P.ashy,S(h*6)*(1-S((h-.7)/.3)))}for(let i=0;i<5;i++){const m=i/5*TAU+t*.5;lick(sin(m)>0?f:b,px+cos(m)*44,hy+9+sin(m)*12,15+4*sin(t*4+i),5,0,t+i,P.embr,.85)}return}
 const k=S((a+1.25)/.2)*fade(a,.36,.26);if(k<.08)return;halo(b,px,hy-46,(46+34*S((a+.7)/.7)),P.embr,k*.9);
 for(let i=0;i<26;i++){const h=clamp((a+1.3-i*.028)/.62);if(h<=0||h>=1)continue;const m=i*2.4,R=112*(1-h)**1.4,x=px+cos(m+h*2.6)*R,y=lerp(hy+6,hy-14-i%6*14,h)+sin(m)*R*.22;if(i%2)rock(i%4>1?f:b,x,y,3.2+i%3,h*7+i,i,P.ashy,k*S(h*7));else trail(f,x,y,px+cos(m+h*2.6-.4)*R*1.22,y+5,4,P.embr,k*S(h*7),t+i)}
 for(let j=0;j<4;j++){const g=S((a+.95-j*.12)/.4),Y=hy+8-j*27*g;if(g>.05&&a<.2)ribbon(b,f,u=>{const n=u*4.4+t*(7-j)+j*1.7;return [px+cos(n)*(46-j*6)*(1.5-g*.5),Y+sin(n)*11-u*13,sin(n)>0]},0,g,6.4-j*.6,tint(j%2?P.ashy:P.embr,k*(1-S((a-.04)/.14))),46)}
 for(let i=0;i<9;i++){const h=mod(t*1.3+i/9,1),m=i*2.4;lick(i%2?f:b,px+cos(m)*34*(1-h*.5),hy+4-86*h,26*sin(h*PI)+4,7,0,t+i,P.embr,k*S((a+.7)/.3)*sin(h*PI)*(1-S(a/.1)))}
 if(a>=0){hit(b,f,px,hy-46,a,P.embr,96,10141,36);for(let i=0;i<9;i++){const x=(i-4)*13;lick(i%2?b:f,px+x*(1.1+a),hy+8,(98-abs(x)*1.1)*(i%2?1:.42)*out(a/.13)*(1-S((a-.26)/.3)*.7),i%2?12:5.5,x*.007,t+i,P.embr,k)}for(const o of [0,.11])wave(b,px,hy+7,126,o?P.undy:P.embr,a-o,.46,.27);motes(f,10142,18,px,hy-30,52,30,a,.6,P.embr,70)}
});
add('special-immortal-06','12,10,44',(b,f,{a,t,px,hy,d})=>{ // 星界魔威：北斗七星連線，七道星芒依次壓落
 const D=[[-76,-6],[-50,-20],[-26,-14],[-2,-6],[8,18],[44,22],[52,-6]],k=S((a+1.25)/.2)*fade(a,.26,.24),y0=hy-140+10*S((a+.2)/.2);if(k>.08){const at=i=>[px-d*D[i][0],y0+D[i][1]];halo(b,px,y0,86,P.cosm,k*.8);for(let i=0;i<6;i++){const g=S((a+1.15-i*.09)/.1);if(g>.05)tube(b,u=>{const [x,y]=at(i),[X,Y]=at(i+1);return [lerp(x,X,u*g),lerp(y,Y,u*g)]},()=>1.5,P.cosm,k)}for(let i=0;i<7;i++){const g=S((a+1.22-i*.09)/.1),[x,y]=at(i);if(g>.05)crownstar(f,x,y,(9+2*sin(t*6+i))*g,i%2?P.cosm:P.jin,k)}}
 for(let i=0;i<7;i++){const h=a+(6-i)*.075,s=(i%2?1:-1)*(3-(i>>1))*17*(i===6?0:1);if(h<-.09||h>.4)continue;const q=S((h+.09)/.09),X=px+s,Y=hy+(i%2?10:0),x=lerp(px-d*D[i][0],X,q),y=lerp(y0,Y-24,q);if(h<.05){trail(b,x,y,lerp(px-d*D[i][0],X,max(0,q-.55)),lerp(y0,Y-24,max(0,q-.55)),i===6?17:11,P.cosm,1,t+i);crownstar(f,x,y,i===6?17:11,P.jin,1)}if(h>=0){hit(b,f,X,Y-24,h,i%2?P.jin:P.cosm,i===6?84:40,10151+i,i===6?30:9);for(let j=0;j<3;j++)crownstar(j?b:f,X+(j-1)*(14+90*h),Y-26-j%2*18-60*h,8*(1-h*2),P.cosm,1-S((h-.1)/.2))}}
 if(a>=0)for(const o of [0,.1])wave(b,px,hy+7,118,o?P.jin:P.cosm,a-o,.46,.27);
});
add('special-immortal-07','44,6,10',(b,f,{a,t,px,hy,d})=>{ // 致命魔眼：赤金魔眼俯視，縮瞳鎖定後垂直劈裂
 const o=S((a+.95)/.3)*(1-S((a-.16)/.14)),k=S((a+1)/.12)*(1-S((a-.2)/.16)),Y=hy-128;if(k>.08){halo(b,px,Y,74,P.gore||P.embr,k);for(let i=0;i<10;i++){const s=(i-4.5)/4.5;lick(b,px+s*46,Y-12+abs(s)*9,26-abs(s)*9,6,s*.5,t+i,i%2?P.embr:P.undy,k*o)}eye(f,px,Y,1.35,o,P.embr,k,(u,v,e)=>abs(u)<lerp(5,1.3,S((a+.55)/.35))*(1-(v/9)**2)?P.embr[0]:P.jin[e<5?5:3]);for(let i=0;i<3;i++){const h=S((a+.5-i*.13)/.1)*(1-S((a+.02)/.05));if(h>.08)for(const s of [-1,1])tube(b,u=>[px+s*(64-i*17)*(1-u*.12),hy-92+i*8+u*(82-i*8)],()=>1.4,P.embr,h*.8)}}
 if(a>-.05&&a<.34){const q=out((a+.05)/.08);gash(f,px,Y+62,82,14,PI/2,0,q,P.embr,1-S((a-.14)/.18),true)}
 if(a>=0){hit(b,f,px,hy-46,a,P.embr,90,10161,34);for(let i=0;i<14;i++){const s=i%2?1:-1,e=out(a/.36);shard(i%3?f:b,px+s*(6+(34+i%4*13)*e),hy-90+i*6.4+70*a*a,15,4.6,s*(1.3+a*3),i%3?P.embr:P.undy,fade(a,.22,.24),i,P.embr[0])}cracks(b,px,hy+8,70,out(a/.1),fade(a,.36,.24),10162,P.embr);wave(b,px,hy+7,106,P.embr,a,.44,.27)}
});
add('special-immortal-08','18,26,38',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 鋼鐵魔軀：鋼化逐層覆身，全身撞破氣壁
 const [X,Y,q]=near(sx,sy,px,hy,d,a,.45,.43,46),g=S((a+1)/.5),k=S((a+1)/.1)*(1-S((a-.12)/.14));
 if(k>.08&&q<.03){for(let i=0;i<5;i++){const h=clamp(g*1.7-i*.17);if(h<=0||h>=1)continue;ribbon(b,f,u=>{const n=u*TAU+t*2;return [sx+cos(n)*(44-i*3),sy-6-i*22+sin(n)*11,sin(n)>0]},0,1,4.6,tint(P.steel,k*sin(h*PI)),50)}for(let i=0;i<8;i++)spark(f,sx+sin(i*2.4)*32,sy-10-100*mod(g+i/8,1),9*abs(sin(t*8+i)),P.coldf,k)}
 if(q>.03&&a<.12){halo(b,X-d*18,Y-48,64,P.steel,k*q);for(let i=0;i<3;i++){const R=50+i*17;tube(i?b:f,u=>{const n=(u-.5)*2.3;return [X-d*(cos(n)*R*.62-6-i*2-(i?14:0)),Y-48+sin(n)*R]},u=>max(.8,(6-i*1.4)*sin(u*PI)**.7),i%2?P.coldf:P.steel,k*q)}for(let i=0;i<5;i++)trail(b,X+d*22,Y-16-i*17,X+d*(40+80*q),Y-16-i*17,9,P.coldf,k*q*(1-S(a/.05)),t+i);dust(b,X+d*30,Y+7,30,9,mod(a*3,.3),10171,.4)}
 if(a>=0){hit(b,f,px,hy-48,a,P.steel,98,10172,36);for(let i=0;i<13;i++){const m=i*2.4,e=out(a/.42);shard(i%2?f:b,px+cos(m)*(20+76*e),hy-48+sin(m)*(14+48*e)+90*a*a,17,6.5,m+a*9,i%3?P.steel:P.coldf,fade(a,.26,.24),i,P.steel[0])}for(let i=0;i<3;i++)lens(b,px-d*i*16,hy-48,14+i*5,46+i*10,i%2?P.coldf:P.steel,a-i*.05,.28);cracks(b,px,hy+8,74,out(a/.1),fade(a,.36,.24),10173,P.coldf);wave(b,px,hy+7,116,P.steel,a,.46,.27)}
});
// 鎮魂釘：方頭細身，釘尖朝 an 指的方向
const soulnail=(g,x,y,L,an,k)=>shape(g,x,y,[-7,-L-7,7,2],an,(u,v)=>{const A=abs(u),e=-v/L;if(e>1)return A<6.6&&v>-L-4.5?P.undy[v<-L-2?5:u<0?4:3]:0;const w=2.4*(1-e*.1)*min(1,(1-e)*.6+e*.6+.4)*min(1,-v*.22+.2);return v>0||A>w?0:P.char[u<-.4?5:3]},P.char[0],k);
add('special-immortal-09','36,8,16',(b,f,{a,t,px,hy,held})=>{ // 靈魂封鎖：魂魄被扯離頭頂，四枚鎮魂釘釘住，紅線縫合
 const k=held?1:S((a+1)/.25)*fade(a,.4,.24);if(k<.08)return;const e=held?1:S((a+1)/.4),Y=hy-88-24*e+sin(t*2)*1.6;halo(b,px,Y,46,P.hunh,k*.8);ghostly(b,px+(a<0&&!held?sin(t*34)*1.6:0),Y,.62,k*e,P.hunh,t,0);
 for(let i=0;i<4;i++){const s=i%2?1:-1,j=i>1?1:0,h=held?1:S((a+.36-i*.12+(i===3?.0:0))/.08),R=lerp(76,20,h),n=s*(j?2.3:.85),K=held?1:S((a+.5-i*.12)/.08);if(K<.06)continue;const x=px+s*R,y=Y+(j?1:-1)*R*.72;soulnail(f,x-s*0,y,24,n,k*K);if(!held&&h>=1&&a+.28-i*.12<.2&&a+.28-i*.12>0)spark(f,x,y,16*(1-(a+.28-i*.12)*5),P.undy,k)}
 const r=held?1:S((a+.02)/.14);if(r>.05){const C=[[-20,-14],[20,14],[-20,14],[20,-14]];for(let i=0;i<3;i++){const [x0,y0]=C[i],[x1,y1]=C[i+1];tube(f,u=>[px+lerp(x0,x1,u*r),Y+lerp(y0,y1,u*r)+sin(u*PI)*2],()=>1.1,P.scar,k,P.embr[2])}tube(b,u=>[px+sin(u*9+t*2)*3*sin(u*PI),lerp(Y+12,hy-70,u*r)],()=>1.1,P.scar,k,P.embr[2]);ribbon(b,f,u=>{const n=u*TAU+t*1.2;return [px+cos(n)*40,hy+8+sin(n)*11,sin(n)>0]},0,.9*r,2,tint(P.gore||P.embr,k),50)}
 if(!held&&a>=0){hit(b,f,px,hy-56,a,P.hunh,82,10181,28);wave(b,px,hy+7,98,P.embr,a,.44,.27);for(let i=0;i<8;i++){const m=i/8*TAU;spark(f,px+cos(m)*(30+80*a),Y+sin(m)*(22+60*a),12*(1-a*2),i%2?P.undy:P.hunh,fade(a,.2,.2))}}
});
add('special-immortal-10','10,18,44',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 時空追擊：遁入時隙，先由空中後由背後追斬
 const R=[[sx,sy-50,-1.32,-.92],[px+d*70,hy-104,-.98,-.5],[px-d*66,hy-52,-.5,.26]];for(const [i,[x,y,t0,t1]] of R.entries()){const k=S((a-t0)/.12)*(1-S((a-t1)/.14));if(k<=.08)continue;halo(b,x,y,56,P.cosm,k);rift(b,x,y,50*k,15*k,d*(i===1?.5:-.12),k,P.cosm);for(let j=0;j<7;j++){const h=mod(t*1.6+j/7,1),m=j*2.4;crownstar(f,x+cos(m)*(8+34*h),y+sin(m)*(10+44*h),5*(1-h)+1,j%2?P.jin:P.cosm,k*(1-h))}}
 const u=a+.5;if(u>-.1&&u<.4){const q=out((u+.08)/.12);gash(f,px+d*6,hy-54,80,12,d>0?2.35:.79,0,q,P.cosm,1-S((u-.14)/.2),false);if(u>=0){hit(b,f,px,hy-52,u,P.cosm,56,10191,18);wave(b,px,hy+7,70,P.cosm,u,.36,.27)}}
 if(a>-.1&&a<.4){const q=out((a+.08)/.12),k=1-S((a-.16)/.2);gash(f,px,hy-50,92,16,d>0?.16:PI-.16,0,q,P.jin,k,false);gash(b,px,hy-40,84,9,d>0?-.2:PI+.2,0,q,P.cosm,k,false)}
 if(a>=0){hit(b,f,px,hy-50,a,P.jin,92,10192,34);for(let i=0;i<9;i++){const m=(i/8-.5)*1.7,v=(170+i%3*50)*a;shard(i%2?f:b,px+d*cos(m)*(20+v),hy-50+sin(m)*(18+v),14,4,(d>0?PI/2:-PI/2)+m*d,i%2?P.cosm:P.jin,fade(a,.24,.24),i,P.cosm[0])}wave(b,px,hy+7,110,P.cosm,a,.44,.27)}
});
add('special-immortal-11','0,0,0',(b,f,{a,t,px,hy})=>{ // 終焉魔域：光色由外向內褪盡，腳下化為無光黑土，黑日懸頂
 const g=S((a+1.25)/1.1),k=S((a+1.3)/.25)*fade(a,.34,.28);if(k<.08)return;const R=130*S((a+1.3)/.5),Y=hy-134,p=P.nmoon;
 shape(b,px,hy+8,[-R,-R*.3,R,R*.3],0,(u,v)=>{const e=hypot(u/R,v/(R*.3)),n=noise(u*.5+60,v*1.2+30);if(e>1-.16*n)return 0;return e>.9-.16*n?p[3]:n>.8?p[2]:n>.45?p[1]:p[0]},p[1],k);
 const I=lerp(128,46,g*g);for(let i=0;i<16;i++){const m=i/16*TAU+t*.35,z=sin(m)>0,H=(z?24:62)*(.6+.4*noise(i*31,7))*S((a+1.2)/.4);lick(z?f:b,px+cos(m)*I,hy+9+sin(m)*I*.26,H,10,-cos(m)*.35,t*.7+i,p,k)}
 const s=S((a+1)/.4),r=24*s;if(r>3){halo(b,px,Y,56*s,P.ashy,k);shape(b,px,Y,[-r*2,-r*2,r*2,r*2],0,(u,v)=>{const e=hypot(u,v)/r,n=atan2(v,u),h=1.18+.34*noise(cos(n)*7+40,sin(n)*7+t*2)+.18*max(0,sin(n*6+t*.6))**3;return e<.95||e>h?0:e<1.08?P.phas0[6]:e<1.2?P.phas0[5]:e<1.34?P.phas0[4]:P.phas0[3]},P.phas0[1],k);shape(b,px,Y,[-r-1,-r-1,r+1,r+1],0,(u,v)=>{const e=hypot(u,v)/r;return e>1?0:e>.88?P.ashy[6]:e>.78?p[2]:p[0]},p[0],k)}
 if(a<0)for(let i=0;i<14;i++){const h=mod(t*.7+i/14,1),m=i*2.4;ball(f,px+cos(m)*lerp(120,20,h),hy-46+sin(m)*lerp(70,14,h),2.6*(1-h*.5),i%2?P.ashy:p,k*S(h*5)*(1-S((h-.8)/.2)))}
 if(a>=0){hit(b,f,px,hy-46,a,p,98,10201,36);for(let i=0;i<8;i++){const x=(i-3.5)*18;lick(i%2?b:f,px+x*(1+a*.6),hy+10,(118-abs(x))*(i%2?1:.4)*out(a/.12)*(1-S((a-.24)/.3)*.7),14,x*.005,t+i,p,k)}cracks(b,px,hy+8,104,out(a/.12),k,10202,P.ashy);wave(b,px,hy+7,126,P.ashy,a,.5,.27)}
});
add('special-immortal-12','30,24,20',(b,f,{a,t,px,hy,d})=>{ // 不滅終式：金藍雙刃繞行合璧，交剪斬落後逆旋歸位
 const c=S((a+.24)/.22),r=S((a-.16)/.34),k=S((a+1.4)/.25)*fade(a,.44,.24),n0=(a+1.4)*4.6;if(k>.08){halo(b,px,hy-56,84,P.undy,k*.6);for(let i=0;i<2;i++){const p=i?P.coldf:P.undy,m=n0+i*PI,s=i?1:-1,z=sin(m)>0,ox=px+cos(m)*86,oy=hy-58+sin(m)*30,rx=px+cos(-n0*1.2-r*5+i*PI)*lerp(50,98,r),ry=hy-60+sin(-r*5+i*PI)*34;
   if(a<.02){const x=lerp(ox,px+s*lerp(74,6,S((a+.09)/.09)),c),y=lerp(oy,hy-lerp(108,48,S((a+.09)/.09)),c);if(c<.3)ribbon(b,f,u=>{const q=m-(1-u)*2.2;return [px+cos(q)*86,hy-58+sin(q)*30,sin(q)>0]},0,1,7,tint(p,k*(1-c)),40);else trail(b,x,y,x+s*46,y-52,13,p,k,t+i);moonblade(z||c>.3?f:b,x,y,.95,lerp(t*13*s,s*.7,c),s,k,p)}
   else if(a>.1){ribbon(b,f,u=>{const q=-r*5+i*PI+(1-u)*1.8;return [px+cos(q)*lerp(50,98,r),hy-60+sin(q)*34,sin(q)>0]},0,1,6,tint(p,k),40);moonblade(f,px+cos(-r*5+i*PI)*lerp(50,98,r),hy-60+sin(-r*5+i*PI)*34,.8,-t*13*s,s,k,p)}}}
 if(a>-.04&&a<.4){const q=out((a+.04)/.08),z=1-S((a-.16)/.22);gash(f,px,hy-50,92,16,.72,0,q,P.undy,z,false);gash(f,px,hy-50,92,16,PI-.72,0,q,P.coldf,z,false)}
 if(a>=0){hit(b,f,px,hy-50,a,P.undy,102,10211,40);for(let i=0;i<12;i++){const m=i/12*TAU,e=out(a/.4);spark(i%2?f:b,px+cos(m)*(20+82*e),hy-50+sin(m)*(16+56*e),16*(1-a*1.5),i%2?P.coldf:P.undy,fade(a,.26,.22))}for(const o of [0,.1])wave(b,px,hy+7,124,o?P.coldf:P.undy,a-o,.46,.27)}
});
basic('不滅魔尊',(b,f,{a,t,px,hy})=>{ // 不滅雙刃：兩輪月刃相向迴旋，交會後沿雙環回返
 const q=S((a+.28)/.28),r=S((a-.03)/.24),k=vis(a,.2);if(k>.08)for(let i=0;i<2;i++){const s=i?1:-1,p=i?P.coldf:P.undy,x=px+s*(a<0?lerp(78,4,q):lerp(-4,-56,r)),y=hy-50+s*(a<0?-20*sin(q*PI):18*sin(r*PI));if(a<0)trail(b,x+s*8,y,x+s*(12+44*q),y-s*14*(1-q),9,p,k,t+i);else ribbon(b,f,u=>{const n=(i?0:PI)+s*u*PI*r;return [px+cos(n)*46,hy-50+sin(n)*20,sin(n)>0]},0,1,3.6,tint(p,k),40);moonblade(f,x,y,.55,t*16*s,s,k,p)}
 if(a>=0){hit(b,f,px,hy-50,a,P.undy,48,10221,16);for(const s of [-1,1])gash(f,px,hy-50,40,7,PI/2+s*.75,0,out(a/.06),s>0?P.coldf:P.undy,1-S((a-.1)/.14),false);wave(b,px,hy+6,60,P.undy,a,.34,.28)}
});

const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 護盾與架勢本身就有畫面，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{crownstar});
})(window);
