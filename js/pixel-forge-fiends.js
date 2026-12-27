// 像素版特效 P15（二）：暗影、死亡、墮天、毀滅、終焉五位魔尊的 15 招技能與 5 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；護體與蓄能狀態留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.gale)return;
const {tint,P,S,clamp,hex,seeded,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,rock,pike,plume,cloud,dust,chain,skull,scythe,ghostly,wing,sweep,rift,talisman,horn,fist,embers,saber,orbit,knuckle,trail}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.umbra=pal('0a0616 1c1034 3a1c60 6c30a4 a858e0 dca4fc fbeeff');
P.gloam=pal('08040f 180c2c 2a1548 45207a 6830a8 9048d4 c084f4');
P.miasma=pal('0a140c 18281c 28402c 3c5c38 587c44 80a058 b4cc84');
P.fume=pal('080a10 141a20 20302e 2e463e 44645a 688c7c 9cbca8');
P.pall=pal('0c0610 1a0a16 2c1024 40182e 542038 6c2c46 844054');
P.wane=pal('24283c 4c5470 7c88a4 a8b4c8 ccd8e4 ecf4fc ffffff');
P.mortis=pal('04140f 0c3428 1c6450 34a47c 74dcac c0f8d8 f8fff8');
P.soot=pal('0c0a14 1c1826 342c40 544860 807094 b4a4c4 ece4f4');
P.lava=pal('1c0808 501010 a02410 e85414 fc9c2c ffd868 fff8d0');
P.gorge=pal('180408 480a18 8c1424 d02c34 f8685c fcb8a0 fff4ec');
P.omen=pal('0c0818 281440 54246c 98388c e06098 fcb0bc fff4f0');
P.nihil=pal('060614 141438 2c2c70 5450b4 9088e8 ccc8fc ffffff');
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL['dungeon-'+id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
// 斬痕：外緣銳亮、內側拖出破碎暗影的弧形刀光
const gash=(g,x,y,L,W,an,q0,q1,p,k,dark)=>shape(g,x,y,[-L,-W*1.2-2,L,W*1.5],an,(u,v)=>{const e=(u/L+1)/2;if(e<q0||e>q1)return 0;const z=1-(u/L)**2,v0=-z*W*1.05,w=W*1.25*z**1.25+.8,i=(v-v0)/w;if(i<0||i>1||i>.4&&noise(e*34+W*7,i*5+30)<i*.85-.22)return 0;return p[i<.16?6:i<.34?5:i<.54?4:i<.76?(dark?2:3):dark?1:2]},p[0],k);
const pool=(b,x,y,R,k,p,t)=>shape(b,x,y,[-R-2,-R*.3-2,R+2,R*.3+2],0,(u,v)=>{const e=hypot(u/R,v/(R*.28))+(noise(u*3+80,v*9+40)-.5)*.24;if(e>1)return 0;return e>.84?p[3]:mod(e*3+atan2(v*3,u)/TAU*2-t*1.4,1)<.2?p[2]:p[0]},p[0],k);

// ======== 暗影魔尊 ========
add('21-01','18,8,34',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 暗影斬：黑紫巨刃蓄在空中，一道斜斬劈開影幕
 const g=S((a+.7)/.3),k=g*(1-S((a+.02)/.05)),q=S((a+.12)/.12),x=px+d*lerp(74,30,q),y=hy-lerp(108,64,q);if(k>.08){halo(b,x,y,64,P.umbra,k);for(let i=0;i<6;i++)lick(b,x+d*(4+i*7),y-20+i*8,30+i%2*14,8,d*(.5+i*.1),t+i,P.gloam,k);saber(f,x+d*18,y+26,112*g,-d*lerp(.12,1.3,q),P.umbra,k)}
 const s=out((a+.05)/.1),e=S((a-.16)/.24),z=fade(a,.24,.24);if(a>-.05&&z>.08){for(const [o,L,W] of [[1,104,30],[0,84,15]])gash(o?b:f,px,hy-50,L,W,d>0?-.72:.72+PI,d>0?1-s:0+e*.0,d>0?1:s,P.umbra,o?z*.75:z,true);for(let i=0;i<7;i++){const u=(i-3)/3.4;lick(i%2?f:b,px+u*62,hy-50-u*d*54,34*z,8,(i%2?1:-1)*1+(d>0?.4:-.4),t+i,P.gloam,z)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.umbra,72,8301,26);wave(b,px,hy+6,92,P.umbra,a,.42,.27);chips(f,px,hy-50,a,14,8302,P.umbra,P.umbra[0],1.3)}
});
add('21-02','14,8,30',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 影遁：本體化入地影，黑影竄過腳下，自背後破影突刺
 const k0=S((a+.9)/.15)*(1-S((a+.3)/.2));if(k0>.08){pool(b,sx,sy+6,54*S((a+.95)/.3),k0,P.umbra,t);for(let i=0;i<9;i++)lick(i%2?f:b,sx+(i-4)*11,sy+7,(34+i%3*14)*sin(PI*clamp((a+.92)/.62)),8,(i-4)*.05,t+i,P.gloam,k0)}
 const r=S((a+.62)/.32),B=px-d*52,x=lerp(sx,B,r),k1=S((a+.62)/.08)*fade(a,.3,.25);if(k1>.08){pool(b,x,lerp(sy,hy,r)+7,lerp(26,50,r),k1,P.umbra,t);if(r<1)for(let i=0;i<4;i++)ribbon(b,b,u=>[lerp(x,sx,u*.7*r),lerp(lerp(sy,hy,r),sy,u*.7*r)+4+i*3,true],0,1,8-i,tint(P.gloam.slice(0,3).concat(P.gloam.slice(1,5)),k1),26)}
 const u=S((a+.34)/.2),k2=u*fade(a,.26,.24);if(k2>.08)for(let i=0;i<7;i++){const s=(i-3)/3;tube(i%2?f:b,e=>[B+s*36+sin(e*4+i)*7*s,hy+8-e*(86-abs(s)*36)*u],e=>max(.8,8*(1-e)**.8),P.gloam,k2)}
 const q=S((a+.1)/.1)**1.3,z=S((a+.12)/.03)*(1-S((a-.18)/.16));if(z>.08){for(let i=-1;i<2;i++){const X=lerp(B-d*14,px+d*28,q);ribbon(b,b,e=>[X-d*e*70,hy-56+i*12,true],0,1,i?6:14,tint(P.umbra,z),30)}gash(f,lerp(B,px+d*12,q),hy-56,62,11,d>0?0:PI,0,1,P.gorge,z,true)}
 if(a>=0){hit(b,f,px-d*6,hy-54,a,P.umbra,76,8311,32);lens(f,px+d*22,hy-54,96,8,P.gorge,a,.2);wave(b,px,hy+7,92,P.umbra,a,.42,.27);for(let i=0;i<7;i++){const m=(i/6-.5)*2+(d>0?0:PI),e=out(a/.3);lick(f,px+cos(m)*(22+44*e),hy-54+sin(m)*(20+30*e),28*fade(a,.26,.24),7,aim(cos(m),sin(m)),t+i,P.gloam,fade(a,.26,.24))}}
});
add('21-03','16,10,28',(b,f,{a,t,px,hy})=>{ // 暗蝕：黑輪蝕去月光，垂下黑絲鑽進身軀
 const g=out((a+1.05)/.3),c=S((a+.85)/.6),k=S((a+1.05)/.12)*fade(a,.34,.28),Y=hy-126,R=32*g;if(k>.08){halo(b,px,Y,84,P.umbra,k);for(let i=0;i<14;i++){const m=i/14*TAU+t*.6;lick(b,px+cos(m)*R*.92,Y+sin(m)*R*.92,(16+i%3*9)*c,6,aim(cos(m),sin(m)),t+i,P.gloam,k)}shape(f,px,Y,[-R-1,-R-1,R+1,R+1],0,(u,v)=>{const e=hypot(u,v)/R;if(e>1)return 0;const D=hypot(u+lerp(R*1.9,0,c),v+lerp(R*.4,0,c))/R;if(D<.93)return D>.86?P.umbra[4]:noise(u*4+60,v*4+t*30)>.62?P.umbra[1]:P.umbra[0];return e>.9?P.moon[3]:hypot(u-9,v-6)<5||hypot(u+4,v+11)<4?P.moon[4]:P.moon[u<0?6:5]},P.umbra[0],k)
  for(let i=0;i<9;i++){const s=(i-4)/4,q=S((a+.45-i%3*.07)/.42);if(q>.03)tube(i%3?f:b,u=>{const e=u*q;return [px+s*lerp(20,31,sin(e*PI*.8))+sin(e*9-t*6+i)*4,Y+R*.8+e*(hy-Y-R*.8-6-i%4*13)]},u=>max(.8,3.6*(1-u*.72)),P.umbra,k)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.umbra,66,8321,20);const z=fade(a,.36,.28);for(let i=0;i<9;i++){const x=px+(i*17%53)-26,y=hy-12-(i*23)%68,r=(3+i%3*2)*out((a-i*.02)/.2);if(r>1)shape(i%3?f:b,x,y,[-r-2,-r-2,r+2,r+2],0,(u,v)=>{const e=hypot(u,v)+(noise(u*9+i*30,v*9)-.5)*4;return e<r?(e>r*.7?P.umbra[4]:P.umbra[0]):0},P.umbra[1],z)}wave(b,px,hy+6,86,P.umbra,a,.42,.27);motes(f,8322,18,px,hy-42,46,36,a,.76,P.umbra,-46)}
});
basic('暗影魔尊',(b,f,{a,t,px,hy,d})=>{ // 影刃錯身：赤刃自背後掠過，墨色殘影反向補上一斬
 const k=vis(a,.16);for(const [i,at] of [-.05,.06].entries()){const h=a-at,s=i?-1:1,q=S((h+.16)/.2),z=S((h+.17)/.03)*(1-S((h-.12)/.12));if(z<.08)continue;const x0=px-s*d*78,x1=px+s*d*78,x=lerp(x0,x1,q),y=hy-(i?44:62)+s*(q-.5)*16;gash(i?b:f,(x0+x)/2,y,max(8,abs(x-x0)/2+12),i?10:12,s*d>0?0:PI,0,1,i?P.soot:P.gorge,z,true);for(let j=0;j<4;j++)lick(b,x-s*d*(8+j*13),y,24-j*3,7,-s*d*1.2,t+j,i?P.umbra:P.gorge,z)}
 if(k>.3&&a<.02)pool(b,px-d*40,hy+6,26,k,P.umbra,t);if(a>=0){hit(b,f,px,hy-56,a,P.gorge,44,8331,14);hit(b,f,px,hy-46,a-.07,P.umbra,40,8332,12)}
});

// ======== 死亡魔尊 ========
add('22-01','10,28,24',(b,f,{a,t,px,hy,d})=>{ // 死亡鐮斬：巨鐮高舉，青色鉤刃朝身前掃過半圈收魂
 const g=out((a+.75)/.25),q=S((a+.22)/.27)**1.3,k=S((a+.75)/.12)*(1-S((a-.16)/.2)),n=lerp(.85+.06*sin(t*9),-1.15,q),X=px+d*48,Y=hy-52;if(k>.08){halo(b,px+d*20,hy-60,82,P.mortis,k);if(q>.03){sweep(b,X,Y,76,34,.25,1.2-n,-d,P.mortis,k*(1-S((a-.08)/.14)),1,3);sweep(b,X,Y,92,10,.4,1.05-n,-d,P.wane,k*(1-S((a-.06)/.12)),1,5)}scythe(f,X,Y,1.5*g,n*d,d,P.mortis,k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.mortis,78,8341,32);lens(f,px,hy-52,98,8,P.mortis,a,.22,d*.7);wave(b,px,hy+7,98,P.mortis,a,.44,.27);for(let i=0;i<3;i++)ghostly(i%2?f:b,px+(i-1)*34,hy-58-out(a/.6)*44,.58,fade(a,.34,.26),P.ghost,t+i,(i-1)*.25)}
});
add('22-02','18,30,14',(b,f,{a,t,px,hy})=>{ // 死氣侵蝕：灰綠死霧由腳底翻湧而上，黑斑一塊塊爬滿身軀
 const g=S((a+1)/.95),k=S((a+1)/.15)*fade(a,.4,.3);if(k>.08){halo(b,px,hy-28,80,P.rot,k);for(let i=0;i<6;i++)cloud(b,px+(i-2.5)*23+sin(t*1.6+i)*4,hy+6,.5*g,k,8350+i,P.fume);for(let i=0;i<13;i++){const s=(i-6)/6,h=S((a+1-i%4*.1)/.7);if(h>.08)lick(i%3===0?f:b,px+s*50,hy+8-abs(s)*3,(i%3===0?30:88-abs(s)*34+i%2*14)*h,i%3===0?10:13,s*.3+sin(t*2+i)*.14,t*.5+i,i%2?P.miasma:P.fume,k)}
  for(let i=0;i<4;i++){const u=mod(t*.5+i/4,1),s=i%2?1:-1,z=k*sin(u*PI)*g;skull(i%2?f:b,px+s*(34+sin(u*6+i)*7),hy-6-u*88,.56+.16*sin(u*PI),.7,P.mortis,z,P.rot,s*.15)}
  for(let i=0;i<10;i++){const at=-.72+i*.07,q=out((a-at)/.16);if(q<.06)continue;const y=hy-8-i*6.2,x=px+((i*29)%41-20)*.86,r=(4+i%3*1.8)*q;shape(i%4?f:b,x,y,[-r-3,-r-3,r+3,r+3],0,(u,v)=>{const m=atan2(v,u),e=hypot(u,v)/(r*(1+.16*sin(m*2+i)+.13*sin(m*5+i*2)));return e>1?0:e>.68?P.rot[4]:P.inkk[0]},P.rot[1],k)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.rot,66,8361,22);for(let i=0;i<8;i++){const m=i/8*TAU+.2,e=out(a/.4),z=fade(a,.26,.3);lick(i%2?f:b,px+cos(m)*(22+42*e),hy-42+sin(m)*(16+28*e),38*z,10,aim(cos(m),sin(m)),t*.6+i,i%2?P.miasma:P.fume,z)}wave(b,px,hy+7,100,P.rot,a,.46,.27);motes(f,8362,18,px,hy-36,50,40,a,.76,P.mortis,48)}
});
add('22-03','8,22,38',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 亡魂索命：三道亡魂拖著鐵鏈撲來，繞身一圈猛然收緊
 const c=S((a+.12)/.14),z=fade(a,.3,.26);for(let i=0;i<3;i++){const h=a+1.05-i*.1,q=S(h/.72),k=S(h/.12)*z;if(k<.08)continue;const y1=hy-24-i*25,s=i%2?1:-1,C=u=>[lerp(sx-d*12,px-d*4,u),lerp(sy-30-i*20,y1,u)+s*sin(u*PI)*30],[x,y]=C(q);chain(b,sx-d*8,sy-34-i*17,x+d*12,y,(1-c)*20*s,P.iron,k*(1-S((a-.08)/.2)),1.15);if(q>.7){const w=S((q-.7)/.3),R=lerp(46,25,c);for(const o of [0,1])chain(o?f:b,px-R,y1+(o?3:-3),px+R,y1+(o?3:-3),(o?1:-1)*R*.34*w,P.iron,k*w,1.15)}if(a<.05){ghostly(i%2?f:b,x,y+10,.96,k,i===1?P.mortis:P.styx,t+i,-d*.5*(1-q*.6));for(let j=0;j<3;j++)lick(b,x+d*(8+j*9),y+4,24-j*4,7,d*1.25,t+i+j,P.styx,k)}}
 if(a>=0){hit(b,f,px,hy-49,a,P.styx,72,8381,28);for(let i=0;i<3;i++){lens(f,px,hy-24-i*25,60,5,P.mortis,a-i*.03,.2);const u=out(a/.55);ghostly(b,px+(i-1)*(20+34*u),hy-66-u*46,.7,fade(a,.42,.24),i===1?P.mortis:P.styx,t+i,(i-1)*.3)}wave(b,px,hy+6,82,P.styx,a,.42,.27);chips(f,px,hy-49,a,12,8382,P.iron,P.iron[0],1.2)}
});
basic('死亡魔尊',(b,f,{a,t,px,hy,d})=>{ // 死鐮渡魂：骷髏柄血鐮由下往上勾，挑出一縷灰白魂火
 const q=S((a+.17)/.2)**1.3,k=vis(a,.15),n=lerp(-1.75,.2,q),X=px+d*42,Y=hy-46,an=n*d;if(k>.08){sweep(b,X,Y,58,20,2.9,1.2-n,-d,P.gorge,k,1,5);scythe(f,X,Y,1.08,an,d,P.gorge,k);const u=39*d*1.08,v=86*1.08;skull(f,X+u*cos(an)-v*sin(an),Y+u*sin(an)+v*cos(an),.6,.4+.4*sin(t*22),P.wrath,k,P.rib,an+PI)}
 if(a>=0){hit(b,f,px,hy-50,a,P.gorge,42,8391,14);const u=out(a/.4),z=1-S((a-.24)/.14);for(let i=0;i<5;i++)lick(b,px+(i-2)*7,hy-58-u*40,34-abs(i-2)*8,7,(i-2)*.12,t+i,P.wane,z);skull(f,px,hy-62-u*40,.62,.8,P.ghost,z,P.wane)}
});

// ======== 墮天魔尊 ========
add('23-01','34,10,22',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 墮天之翼：振翅升空，雙翼收攏俯衝，落下漫天黑羽
 const up=S(clamp((a+1.05)/.57)),dv=S((a+.47)/.47),k=S((a+.95)/.15)*(1-S((a-.06)/.2)),x=lerp(sx,px+d*37,dv),y=lerp(sy,hy,dv)-46-46*(up-S((a+.44)/.44)),fl=.62+.38*sin((a+1)*13);if(k>.08){halo(b,x,y-8,72,P.gorge,k);for(const s of [-1,1])wing(b,b,x+s*8,y-6,s,dv>.05?lerp(fl,.32,S(dv*2)):fl,1.16,k,P.soot,P.gorge,9);if(dv>.05)for(let i=0;i<6;i++)ribbon(b,b,u=>[lerp(x,sx,u*.55*dv)+d*6,y-24+i*11-u*52*dv,true],0,1,i%2?5:10,tint(i%2?P.gorge:P.soot,k*dv),36)}
 if(a>-.05)shard(f,px+d*36,hy-72,58*S((a+.05)/.05),12,-d*2.1,P.gorge,1-S((a-.08)/.12),3,P.gorge[0]);
 if(a>=0){hit(b,f,px,hy-48,a,P.gorge,82,8401,34);wave(b,px,hy+7,112,P.soot,a,.46,.27);lens(f,px,hy-48,98,9,P.gorge,a,.22,d*-.55)}
 for(let i=0;i<22;i++){const at=i%11*.05-.36,h=a-at;if(h<0)continue;const m=i*2.4,e=out(h/.5),X=px+cos(m)*(12+(30+i%5*13)*e)+sin(h*7+i)*5,Y=hy-74+sin(m)*30*e+h*h*40+h*22,z=fade(a,.52,.24)*S(h/.08);plume(i%2?f:b,X,min(hy+2,Y),.5+i%3*.14,m+sin(h*6+i)*.7,z,i%4?P.soot:P.gorge,P.gorge)}
});
add('23-02','18,12,26',(b,f,{a,t,px,hy,held})=>{ // 黑羽護體：黑羽由下而上逐片疊起，像收攏的雙翼裹住本體
 const k=held?1:fade(a,.52,.24);if(k<.08)return;halo(b,px,hy-46,74,P.gorge,k*(held?.35:.6*S((a+.85)/.3)));for(let r=0;r<4;r++)for(let i=0;i<5;i++)for(const s of [-1,1]){const at=-.85+r*.16+i*.035,h=held?1:a-at,q=held?1:S(h/.2);if(h<=0)continue;const u=(i+.5)/5,back=i>2,R=lerp(47,36,r/3),m=s*lerp(.35,2.5,u),br=held?sin(t*2+r*.6)*1.6:0,X=px+sin(m)*(R+br)*lerp(2,1,q),Y=hy-13-r*22+cos(m)*R*.2-lerp(40,0,q);if(!back&&i===0&&r>0)continue;plume(back?b:f,X,Y,1.32+r*.06,s*lerp(.2,.42,u)+(1-q)*s*2,k*S(q*3),(r+i)%4===0?P.gorge:P.soot,P.gorge)}
 if(held){for(let i=0;i<2;i++){const u=mod(t*.35+i/2,1);plume(f,px+(i?46:-46)+sin(u*7)*8,hy-86+u*86,.42,sin(u*9)*1.2,sin(u*PI),P.soot,P.gorge)}}
 else if(a>=0){hit(b,f,px,hy-50,a,P.gorge,72,8411,26);for(let i=0;i<10;i++){const m=i/10*TAU,e=out(a/.35);plume(i%2?f:b,px+cos(m)*(46+34*e),hy-48+sin(m)*(34+24*e),.5,m+PI/2,fade(a,.3,.25),P.soot,P.gorge)}wave(b,px,hy+6,106,P.soot,a,.46,.27)}
},'shield');
const halfHalo=(g,x,y,R,s,k,lit)=>shape(g,x,y,[-R-7,-R*.42-6,R+7,R*.42+6],s*.16,(u,v)=>{const e=hypot(u,v/.36),m=atan2(v/.36,u);if(e>R+4.5||e<R-4.5||u*s<3+sin(v*1.7)*3)return 0;if(abs(mod(m*9/PI,1)-.5)<.14&&e>R)return P.gorge[4];return e>R+2.4?P.aur[2]:e<R-2.6?P.aur[lit?6:3]:P.aur[u<0?5:4]},P.aur[0],k);
add('23-03','36,26,14',(b,f,{a,t,px,hy})=>{ // 墮落聖光：頭頂光環斷成兩半，降下黑金光束把護符剝落
 const g=out((a+.95)/.25),br=S((a+.42)/.16),k=S((a+.95)/.12)*fade(a,.36,.28),Y=hy-126,q=S((a+.14)/.14),w=1-S((a-.14)/.26);if(k>.08){halo(b,px,Y,58,br>.5?P.gorge:P.aur,k);if(q>.02&&w>.08){const H=(hy+4-Y)*q;shape(b,px,Y,[-40,0,40,H],0,(u,v)=>{const W=(20+v*.1)*w,A=abs(u);if(A>W)return 0;const c=mod(v*.9+abs(u)*1.2-t*190,34);return A>W-3?P.aur[5]:A>W-7?P.aur[3]:c<8?P.gorge[2]:P.soot[A<W*.35?0:1]},P.aur[1],k)}for(const s of [-1,1])halfHalo(f,px+s*br*11,Y+br*(s>0?7:-3),33*g,s,k,br<.5);if(br>.02&&br<1)star(f,px,Y,34*sin(br*PI),P.aur,4);for(let i=0;i<6;i++){const h=a+.4-i*.05;if(h>0&&h<.6)shard(f,px+(i-2.5)*9,Y+12+h*h*230,9,3,h*9+i,P.aur,1-S((h-.4)/.2),i,P.aur[0])}}
 for(let i=0;i<4;i++){const m=i*PI/2+.6+(a<0?t*1.4:0),h=max(0,a),R=40+out(h/.5)*44,x=px+cos(m)*R,y=hy-50+sin(m)*R*.42+h*h*110,z=S((a+.75)/.2)*fade(a,.4,.25);talisman(sin(m)>0?f:b,x,y,.72,(a<0?0:h*8*(i%2?1:-1)),i,z,1);if(a>-.1)for(let j=0;j<2;j++)lick(f,x+(j?5:-5),y+9,20*z,5,0,t+i+j,P.gorge,z)}
 if(a>=0){hit(b,f,px,hy-34,a,P.aur,74,8421,28);cracks(b,px,hy+8,80,out(a/.1),fade(a,.38,.25),8422,P.gorge);wave(b,px,hy+7,104,P.gorge,a,.44,.27);motes(f,8423,16,px,hy-50,46,36,a,.76,P.aur,-54)}
});
basic('墮天魔尊',(b,f,{a,px,hy,d})=>{ // 墮翼穿心：斷環之下暗紅雙翼一張，長矛斜落穿心
 const o=out((a+.25)/.12),q=S((a+.1)/.1)**1.4,k=vis(a,.15),X=px+d*70,Y=hy-88;if(k>.08){for(const s of [-1,1]){wing(b,b,X+s*4,Y+8,s,o*(1-.3*q),.86,k,P.gorge,P.soot,7);halfHalo(b,X+s*3,Y-26,15,s,k,true)}const x=lerp(X,px-d*3,q),y=lerp(Y,hy-46,q),an=aim(px-X,42);for(const s of [-1,0,1])if(q>.03)ribbon(b,b,u=>[lerp(x,X,u)+s*4,lerp(y,Y,u)-s*7,true],0,1,s?4:9,tint(s?P.soot:P.gorge,k),24);pike(f,x,y,82,an,k,P.gorge,1.35,P.soot)}
 if(a>=0){hit(b,f,px,hy-46,a,P.gorge,46,8431,18);lens(f,px,hy-46,62,5,P.gorge,a,.18,-d*.55);for(let i=0;i<6;i++){const m=i*1.05;plume(i%2?f:b,px+cos(m)*(12+100*a),hy-52+sin(m)*(12+60*a)+60*a*a,.4,m+a*7,1-S((a-.24)/.13),i%2?P.gorge:P.soot,P.gorge)}}
});

// ======== 毀滅魔尊 ========
// 熔岩鐵拳：黑岩指節、指縫透出熔光，護腕帶三根尖角
const maulFist=(g,x,y,s,an,m,k)=>{for(const i of [-1,0,1])shard(g,x-sin(an+i*.5)*21*s,y+cos(an+i*.5)*21*s,30*s,8*s,an+PI+i*.5,P.aur,k,i+5,P.lava[0]);knuckle(g,x,y,s,an,m,P.obsi,k,P.aur,0)};
P.obsi=pal('f08020 3c1c1c 54302c 74443c 98604c c08864 f0c890');
add('24-01','50,16,6',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 毀滅重擊：熔岩鐵拳自高處斜砸，地面炸出熔縫與岩柱
 const g=S((a+.8)/.25),q=S((a+.2)/.2)**2,k=g*(1-S((a-.2)/.2)),x=lerp(px+d*64,px+d*4,q),y=lerp(hy-146+4*sin(t*26)*(1-q),hy-38,q),an=PI+d*lerp(.75,.3,q);if(k>.08){halo(b,x,y,78,P.lava,k);if(q>.03)for(const i of [-1,1,0])trail(b,x+i*17,y+i*d*8,lerp(x,px+d*84,q)+i*13,lerp(y,hy-176,q)+i*d*7,i?13:27,i?P.lava:P.blaze,k,t+i);for(let i=0;i<6;i++)lick(b,x+(i-2.5)*13,y-10,46+i%2*18,11,d*.42,t+i,P.lava,k);maulFist(f,x,y,1.4,an,d,k)}
 if(a>=0){hit(b,f,px,hy-24,a,P.lava,90,8441,40);const z=fade(a,.44,.26);cracks(b,px,hy+8,122,out(a/.1),z,8442,P.lava);for(let i=0;i<7;i++){const s=(i-3)/3,h=a-abs(s)*.07;if(h>0&&i!==3)shard(i%2?f:b,px+s*68,hy+8,(48-abs(s)*14)*S(h/.09)*z,11,s*.42,i%2?P.basalt:P.lava,z,i,P.lava[0])}chips(f,px,hy-8,a,28,8443,P.basalt,P.lava[1],1.6);wave(b,px,hy+8,132,P.lava,a,.48,.26);embers(f,8444,14,px,hy-6,66,84,a,z)}
});
add('24-02','48,8,14',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 破滅波動：鋸齒狀赤紅波鋒一道比一道高，連續碾過
 const L=abs(px-sx),g=S((a+.95)/.3)*(1-S((a+.1)/.2));if(g>.08){halo(b,sx,sy-46,70*g,P.gorge,g);for(let i=0;i<8;i++){const m=i/8*TAU-t*3;shard(sin(m)>0?f:b,sx+cos(m)*44,sy-40+sin(m)*18,24*g,6,-cos(m)*.7,P.gorge,g,i,P.gorge[0])}}
 for(let i=0;i<4;i++){const at=(i-3)*.17,h=a-at,q=(h+.4)/.4;if(q<=0||q>1.24)continue;const H=52+i*15,x=sx-d*L*q,y=lerp(sy,hy,min(1,q))+7,z=S(q*5)*(1-S((q-1)/.24)),p=i%2?P.lava:P.gorge;for(const [j,h,w,n] of [[3,.42,8,.1],[2,.62,9,.3],[1,.85,11,.5],[0,1,13,.68],[4,.4,8,1.15]])shard(j%2?b:f,x+d*(j===4?-7:j*9-2),y+2,H*h,w,-d*n,p,z,i*5+j,p[0]);for(let j=0;j<3;j++)lick(b,x+d*(16+j*12),y,(H*.6-j*8),9,d*.6,t+i+j,p,z);if(h>-.2)cracks(b,x,y,26,1,z*.8,8450+i,P.gorge);if(h>=0&&h<.4)hit(b,f,px,hy-46,h,p,i===3?80:44,8451+i,i===3?30:10)}
 if(a>=0){wave(b,px,hy+8,122,P.gorge,a,.48,.26);for(let i=0;i<8;i++){const m=i/8*TAU+.2,e=out(a/.3),z=fade(a,.32,.26);shard(i%2?f:b,px+cos(m)*(20+48*e),hy-46+sin(m)*(18+34*e),22*z,6.5,m+PI/2,i%2?P.lava:P.gorge,z,i,P.gorge[0])}}
});
const doom=(b,f,x,y,R,k,t,n)=>{halo(b,x,y,R*2.3,P.lava,k);for(let i=0;i<12;i++){const m=i/12*TAU+t*1.4;lick(b,x+cos(m)*R*.8,y+sin(m)*R*.8,R*(.7+.3*sin(t*9+i*2)),R*.26,aim(cos(m),sin(m)),t+i,i%3?P.lava:P.blaze,k)}shape(f,x,y,[-R-1,-R-1,R+1,R+1],0,(u,v)=>{const e=hypot(u,v)/R;if(e>1)return 0;const z=sqrt(1-e*e),c=noise(u/R*26/(.6+z)+t*16+90,v/R*26/(.6+z)+50),q=abs(c-.5);return q<.03+n*.035?P.lava[6]:q<.07+n*.05?P.lava[4]:e>.86?P.lava[3]:P.lava[u+v<-R*.3?2:1]},P.lava[0],k);for(let j=0;j<1;j++)ribbon(b,f,u=>{const m=u*TAU+t*4,A=-.32,X=cos(m)*R*1.55,Y=sin(m)*R*.42;return [x+X*cos(A)-Y*sin(A),y+X*sin(A)+Y*cos(A),sin(m)>0]},0,1,3.6,tint(P.aur,k),50)};
add('24-03','52,18,4',(b,f,{a,t,px,hy,sx,sy,d,m,held})=>{ // 末日蓄能：末日火核浮在頭側前方越聚越大（避開血條面板），最後拋射墜落
 if(held){px+=m*60;const y=hy-88+sin(t*2)*2,R=20+1.5*sin(t*6);doom(b,f,px,y,R,1,t,.5+.5*sin(t*4));for(let i=0;i<10;i++){const h=mod(t*.9+i*.31,1),m=i*2.4;lick(i%2?f:b,px+cos(m)*(1-h)*74,y+sin(m)*(1-h)*48,14*(1-h)+5,4.5,aim(cos(m),sin(m)),t+i,P.blaze,S(h*4))}return}
 sx-=d*60;const c=S((a+2.05)/1.7),q=S((a+.26)/.26)**1.6,k=S((a+2.05)/.2)*(1-S(a/.04)),X=lerp(sx,px,q),Y=lerp(sy-88,hy-48,q)-sin(q*PI)*22,R=lerp(8,21,c)*(1+.45*q);if(k>.08){doom(b,f,X,Y,R,k,t,c);if(q<.03)for(let i=0;i<14;i++){const h=mod(t*(.8+c)+i*.31,1),m=i*2.4;lick(i%2?f:b,X+cos(m)*(1-h)*88,Y+sin(m)*(1-h)*56,(16*(1-h)+5),5,aim(cos(m),sin(m)),t+i,P.blaze,k*S(h*4))}else for(const i of [-1,1,0])trail(b,X+i*6,Y+i*13,lerp(X,sx,q),lerp(Y,sy-88,q)+i*8,i?14:28,i?P.lava:P.blaze,k,t+i,i*5)}
 if(a>=0){hit(b,f,px,hy-44,a,P.lava,104,8461,48);const z=fade(a,.44,.28),e=out(a/.3);for(let i=0;i<11;i++){const s=(i-5)/5;lick(i%2?f:b,px+s*62*e,hy+9-abs(s)*3,(96-abs(s)*52)*S(a/.1)*z,15,s*.3,t+i,i%3===1?P.blaze:P.lava,z)}cracks(b,px,hy+8,128,out(a/.1),z,8462,P.lava);for(let i=0;i<2;i++)wave(b,px,hy+8,146-i*36,i?P.aur:P.lava,a-i*.07,.52,.26);chips(f,px,hy-20,a,26,8463,P.basalt,P.lava[1],1.7);embers(f,8464,18,px,hy-10,70,100,a,z)}
});
basic('毀滅魔尊',(b,f,{a,t,px,hy,d})=>{ // 毀滅碎星：帶焰棘球隨鏈甩落，震出放射熔痕
 const q=S((a+.21)/.21)**1.6,k=vis(a,.16),X=px+d*88,Y=hy-58,n=lerp(-.25,1.73,q),L=lerp(62,89,q),x=X-d*sin(n)*L,y=Y-cos(n)*L;if(k>.08){if(q>.1){const e=lerp(n,-.25,.6),l=lerp(L,68,.6);trail(b,x,y,X-d*sin(e)*l,Y-cos(e)*l,16,P.lava,k,t,d*13)}chain(b,X,Y,x,y,8*(1-q),P.iron,k,1.3);for(let i=0;i<5;i++)lick(b,x+d*(i-1)*6,y-6,30,8,d*.6,t+i,P.blaze,k);for(let i=0;i<9;i++){const m=i/9*TAU-d*n*1.4;shard(i%2?b:f,x+cos(m)*13,y+sin(m)*13,17,5.4,m+PI/2,P.aur,k,i,P.lava[0])}ball(f,x,y,18,P.basalt,k);for(let i=0;i<4;i++){const m=i*1.6+n;tube(f,u=>[x+cos(m)*u*15,y+sin(m)*u*15+sin(u*6+i)*2],u=>2.2*(1-u*.6),P.lava,k)}}
 if(a>=0){hit(b,f,px,hy-42,a,P.lava,48,8471,20);cracks(b,px,hy+8,74,out(a/.08),1-S((a-.24)/.13),8472,P.lava);chips(f,px,hy-20,a,10,8473,P.basalt,P.lava[1],1.1);wave(b,px,hy+8,70,P.lava,a,.36,.27)}
});

// ======== 終焉魔尊 ========
add('25-01','30,8,22',(b,f,{a,t,px,hy,d,w})=>{ // 終焉斬：天地無聲，一線橫斷，空間上下錯開後崩成碎片
 const Y=hy-56,q=out((a+.05)/.07),k=S((a+.06)/.02)*fade(a,.36,.26),of=9*S(a/.12)*fade(a,.3,.3),pre=S((a+.6)/.35)*(1-S((a+.05)/.04));if(pre>.08){halo(b,px,Y,74*pre,P.omen,pre);shape(f,px,Y,[-92,-2,92,2],0,(u,v)=>abs(u)<92*pre&&abs(v)<1?P.omen[6]:0,0,pre);for(let i=0;i<8;i++){const h=mod(t*1.6+i*.31,1),s=i%2?1:-1;shard(b,px+s*(1-h)*108,Y+(i-3.5)*4*(1-h),16*(1-h)+3,3,s*PI/-2,P.omen,pre*S(h*4),i,P.omen[0])}}
 if(k>.08){for(const s of [-1,1])for(let i=0;i<7;i++){const x=(i-3)*27,H=20+(i*13)%22,W=12.5,e=out(max(0,a-.1)/.5),dx=s*of+e*(x*.22),dy=s*(6+of*.6+e*(16+i%3*9));shape(b,px+x+dx,Y+dy,[-W-6,-H-2,W+6,H+2],e*(i-3)*.09*s,(u,v)=>{const V=v*s;if(V<0||V>H-abs(u+(i%2?4:-5))*.75||abs(u)>W-1.2)return 0;return V<2?P.omen[6]:abs(u+V*.5-4)<1.5?P.omen[4]:P.omen[u<-4?3:u<5?2:1]},P.omen[4],k*.92)}
  const L=112*q;shape(f,px,Y,[-L,-7,L,7],0,(u,v)=>{const w=6.4*(1-(u/L)**2)*(1-S((a-.14)/.3)*.8),A=abs(v);return A>w?0:A<w*.42?P.omen[0]:A<w*.72?P.omen[4]:P.omen[6]},P.omen[1],k)}
 if(a>=0){hit(b,f,px,Y,a,P.omen,76,8481,30);lens(f,px,Y,136,8,P.omen,a,.24);chips(f,px,Y,a-.08,18,8482,P.omen,P.omen[0],1.4);wave(b,px,hy+7,96,P.omen,a,.42,.27)}
});
add('25-02','12,10,40',(b,f,{a,t,px,hy,held})=>{ // 虛無領域：暗星渦在背後鋪開，兩道星環繞身轉動
 const k=held?1:fade(a,.54,.24);if(k<.08)return;const g=held?1:out((a+1)/.8),Y=hy-52,R=62*g;halo(b,px,Y,86*g,P.nihil,k*.8);shape(b,px,Y,[-R-6,-R-6,R+6,R+6],0,(u,v)=>{const e=hypot(u,v)/R,m=atan2(v,u)/TAU;if(e>1+.06*sin(m*TAU*7+t*3))return 0;if(e<.2)return P.nihil[0];const c=mod(m*3+e*1.9-t*.42,1);if(noise(u*13+90,v*13+40)>.87)return P.nihil[6];return e>.93?P.nihil[4]:c<.16?P.nihil[4]:c<.38?P.nihil[3]:c<.62?P.nihil[2]:P.nihil[1]},P.nihil[0],k*.92);
 for(const j of [0,1]){const q=held?1:S((a+.6-j*.2)/.35);if(q<.05)continue;const A=j?-.34:.3,rr=(j?70:58)*g,C=m=>{const X=cos(m)*rr,V=sin(m)*rr*.24;return [px+X*cos(A)-V*sin(A),Y+6+X*sin(A)+V*cos(A),sin(m)>0]};ribbon(b,f,u=>C(u*TAU*q+t),0,1,j?3.4:5,tint(j?P.aur:P.nihil,k),60);for(let i=0;i<4;i++){const [x,y,z]=C(i*PI/2+t*(j?-1.3:1.5));star(z?f:b,x,y,(13+i%2*5)*q,j?P.aur:P.nihil,3)}}
 if(!held){for(let i=0;i<10;i++){const h=mod(t*1.1+i*.31,1),m=i*2.4+h*2;if(a<0)star(i%2?f:b,px+cos(m)*(1-h)*120,Y+sin(m)*(1-h)*84,9*S(h*4)*(1-h*.5),P.nihil,3)}if(a>=0){hit(b,f,px,Y,a,P.nihil,74,8491,26);for(let i=0;i<2;i++)wave(b,px,hy+7-i*50,116-i*20,P.nihil,a-i*.05,.46,.27)}}
},'shield');
const meteor=(b,f,x,y,r,dx,dy,k,t,seed,p)=>{const an=aim(-dx,-dy);for(const [o,L] of [[-.24,3.1],[.24,3.1],[0,4.4]])lick(b,x,y,r*L,r*.92,an+o,t+o*3,p,k);rock(f,x,y,r,t*5,seed,P.basalt,k,p)};
add('25-03','34,8,20',(b,f,{a,t,px,hy,w})=>{ // 末世降臨：天穹裂開大口，隕雨先至，主星隨後墜地
 const g=out((a+1.3)/.5),k=S((a+1.3)/.15)*fade(a,.3,.3),Y=hy-168;if(k>.08){for(let i=0;i<6;i++)cloud(b,px+(i-2.5)*36,Y-4+i%2*8,.7,k*g,8500+i,P.pall);rift(b,px+6,Y+6,88*g,17*g,PI/2-.06,k,P.gorge);for(let i=0;i<5;i++){const x=px+(i-2)*32;tube(b,u=>[x+sin(u*8+i)*6+u*(i-2)*7,Y+10+u*(18+i%2*14)*g],u=>2.6*(1-u*.8),P.gorge,k)}halo(b,px,Y+14,92,P.gorge,k*(.6+.3*sin(t*12)))}
 for(let i=0;i<8;i++){const at=-.6+i*.085,h=a-at,q=(h+.3)/.3,x1=px+((i*37)%100-50),y1=hy+4-(i%3)*3,x0=x1+46;if(q<=0)continue;if(q<1)meteor(b,f,lerp(x0,x1,q),lerp(Y,y1,q*q),6+i%3*1.6,-46,hy-Y,S(q*5),t,i+3,P.lava);else if(h<.36){hit(b,f,x1,y1-6,h,P.lava,30,8510+i,7);wave(b,x1,y1+3,34,P.lava,h,.3,.27)}}
 const q=clamp((a+.36)/.36)**1.7;if(a>-.36&&a<.03){const x=lerp(px+62,px,q),y=lerp(Y-10,hy-28,q);halo(b,x,y,70,P.omen,1);meteor(b,f,x,y,29,-62,hy-Y,1,t,9,P.gorge);}
 if(a>=0){hit(b,f,px,hy-30,a,P.gorge,108,8521,48);const z=fade(a,.46,.26);cracks(b,px,hy+8,136,out(a/.1),z,8522,P.gorge);for(let i=0;i<9;i++){const s=(i-4)/4;shard(i%2?f:b,px+s*66,hy+9,(66-abs(s)*26)*S((a-abs(s)*.05)/.1)*z,10,s*.6,i%2?P.basalt:P.gorge,z,i,P.gorge[0])}for(let i=0;i<3;i++)wave(b,px,hy+8,152-i*30,i===1?P.omen:P.gorge,a-i*.06,.54,.26);chips(f,px,hy-14,a,30,8523,P.basalt,P.gorge[1],1.8);dust(f,px,hy+12,88,30,a,8524,.75)}
});
basic('終焉魔尊',(b,f,{a,t,px,hy})=>{ // 終焉一線：黑日沉到地平線，血色細縫橫切後熄滅
 const q=S((a+.25)/.21),o=out((a+.04)/.06),k=vis(a,.17),Y=hy-50,y=lerp(Y-44,Y,q);if(k>.08){const R=26;for(let i=0;i<12;i++){const m=i/12*TAU+t;shard(b,px+cos(m)*R*.86,y+sin(m)*R*.86,13+i%2*8,4.6,m+PI/2,P.gorge,k,i,P.gorge[0])}shape(b,px,y,[-R-1,-R-1,R+1,R+1],0,(u,v)=>{const e=hypot(u,v)/R;return e>1?0:e>.9?P.gorge[5]:e>.8?P.gorge[2]:P.omen[0]},P.gorge[0],k);if(o>.03){const L=66*o,W=5.6*(1-S((a-.1)/.16)*.75);shape(f,px,Y,[-L,-7,L,7],0,(u,v)=>{const w=W*(1-(u/L)**2),A=abs(v);return A>w?0:A<w*.4?P.gorge[6]:P.gorge[A<w*.75?4:3]},P.gorge[0],k)}}
 if(a>=0){hit(b,f,px,Y,a,P.gorge,42,8531,14);lens(f,px,Y,78,5,P.gorge,a,.2);const e=out(a/.28);for(const s of [-1,1])for(let i=0;i<4;i++)shard(i%2?f:b,px+(i-1.5)*17,Y+s*(8+18*e),11,4,s>0?PI:0,P.omen,1-S((a-.24)/.13),i,P.omen[0])}
});

// ---- 接回怪物路由 ----
let warded=-1e9;
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 黑羽與星渦本身就是護盾，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&key==='shield'&&performance.now()-warded<120||owns.call(F,id,key);
Object.assign(F.kit,{gash,maulFist,meteor});
})(window);
