// 像素版特效 P21（三）：通用怪物與舊名錄的虛空魔靈。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；護盾、增益、減益與控制留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.gatetower)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,drop,trail,sweep,gash,curl,chain,burst,bluff,peak,xtal,rift,pike,jian,beam,eye,horn,jaws,ghostly,shade,wraithHand,scythe,trident,scimitar,broad,comber,talisman,scute,pillar,banner,dart,splash,plume,arcz,strike,spark,leaf,petal}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),ang=(x,y)=>atan2(y,x),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL[id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
const {knuckle,stoneFist,moonblade,crescent,wisp,smog,portal,wolf,crown,flare}=F.kit;
P.phas=pal('180c34 3c2070 6c3cb4 a06ce8 cca4fc f0e0ff ffffff');
P.verd=pal('04201c 0c4838 1c8060 44bc8c 90ecb8 d8ffe0 ffffff');
P.echo=pal('042830 0c5058 1c8488 50c0b4 9ce8d4 e0fff4 ffffff');
P.hourg=pal('2c1404 6c3408 b46814 eca434 fcd47c fff4cc ffffff');
P.inkv=pal('020308 080e1a 101c2c 1a3042 2a4c5c 4c8490 b0f0e4');
P.wisph=pal('102040 24508c 4490d0 80c8f4 c0ecfc f0fcff ffffff');

// 三稜長槍：通透槍身，中稜最亮，尾端化霧
const voidlance=(g,x,y,L,W,an,k,p,t)=>shape(g,x,y,[-W-1,-1,W+1,L+1],an,(u,v)=>{const e=v/L,w=e<.24?W*(e/.24):W*(1-(e-.24)/.76*.72),A=abs(u);if(A>w||v<0||e>1)return 0;if(e>.5&&noise(u*3,v-t*160)<(e-.5)*1.5)return 0;if(A>w-1.4)return p[5];if(A<1.1)return p[6];return p[u<0?(e<.3?4:3):(e<.3?3:2)]},p[0],k);
const near=(sx,sy,px,hy,d,a,l,w,z)=>{const q=S((a+l)/w);return [lerp(sx,px+d*z,q),lerp(sy,hy,q),q]};
// 龍鱗：尖尾帶中稜的一片，蝕紋沿稜亮起
const dscale=(g,x,y,s,an,k,p,lit)=>shape(g,x,y,[-10*s,-15*s,10*s,13*s],an,(u,v)=>{u/=s;v/=s;const w=v<-2?9*sqrt(max(0,1-((v+2)/12)**2)):9*(1-((v+2)/14)**1.5),A=abs(u);if(!(A<w))return 0;return A<.8&&v<5?p[lit>.6?5:4]:A>w-1.4?p[4]:p[u<0?3:2]},p[0],k);
// 裂痕：折線閃痕，頭尾收尖
const zigcut=(g,x,y,L,an,q,k,p,w=3.4,n=9)=>{if(q<=0)return;const c=cos(an),s=sin(an);tube(g,u=>{const e=u*q,z=e*n,i=floor(z),o=lerp(i%2?1:-1,i%2?-1:1,z-i)*9*sin(e*PI),v=(e-.5)*L*2;return [x+c*v-s*o,y+s*v+c*o]},u=>max(.7,w*sin(clamp(u*q)*PI)**.6),[p[0],p[4],p[5],p[6],p[6],p[6],p[6]],k,p[2])};
add('special-void-01','20,10,44',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 虛空穿刺：墨縫裂開，吐出通透的三稜長槍貫穿對手
 const X=sx-d*46,Y=sy-62,g=S((a+.85)/.25),k=S((a+.85)/.1)*(1-S((a-.02)/.18)),q=S((a+.17)/.17)**1.5;if(k>.08){halo(b,X,Y,58*g,P.phas,k);rift(b,X,Y,54*g,17*g*(1+.1*sin(t*13)),d*.12,k,P.phas);for(let i=0;i<9;i++){const h=mod(t*1.7+i/9,1),m=i*2.4;ball(f,X+cos(m)*46*(1-h),Y+sin(m)*48*(1-h),2.6,i%2?P.phas:P.wisph,k*h)}}
 const z=S((a+.5)/.12)*(1-S((a-.2)/.16));if(z>.08){const n=aim(px-X,hy-50-Y),o=S((a+.5)/.3),tx=a<-.17?lerp(X+d*4,X-d*34,o):lerp(X-d*34,px-d*52,q),ty=a<-.17?Y:lerp(Y,hy-46,q),dx=cos(n-PI/2),dy=sin(n-PI/2);if(q>.05)for(let i=0;i<3;i++)trail(b,tx-dx*50,ty-dy*50+(i-1)*11,tx-dx*(60+96*q),ty-dy*(60+96*q)+(i-1)*17,i===1?17:9,i===1?P.phas:P.wisph,z*(1-S((a-.05)/.1)),t+i);voidlance(f,tx,ty,a<-.17?46*o+20:122,9,n,z,P.phas,t)}
 if(a>=0){hit(b,f,px,hy-48,a,P.phas,88,10501,34);for(let i=0;i<3;i++)lens(b,px-d*(6+i*24+70*a),hy-46,8+i*3,28+i*9,i%2?P.wisph:P.phas,a-i*.04,.28);for(let i=0;i<9;i++){const m=(i/8-.5)*1.5,v=(170+i%3*60)*a;shard(i%2?f:b,px-d*cos(m)*(18+v),hy-48+sin(m)*(12+v),13,4.4,-d*(PI/2)+m*-d,i%2?P.wisph:P.phas,fade(a,.24,.22),i,P.phas[0])}wave(b,px,hy+7,106,P.phas,a,.42,.27)}
});
add('special-void-02','12,14,44',(b,f,{a,t,px,hy})=>{ // 裂空連閃：三次換位，各留一道鋸齒裂痕
 for(const [i,[l,ox,oy,n,p]] of [[.78,74,-24,2.45,P.wisph],[.39,-62,0,.5,P.phas],[0,88,-12,-.12,P.volt||P.wisph]].entries()){const h=a+l,L=i===2;if(h<-.24||h>.5)continue;const g=S((h+.24)/.1)*(1-S((h-.1)/.14)),X=px+ox,Y=hy-50+oy;if(g>.08){halo(b,X,Y,46,P.phas,g);rift(b,X,Y,44*g,11*g,(i-1)*.3,g,P.phas);for(let j=0;j<6;j++)spark(b,X+sin(j*2.4)*24,Y+(j-2.5)*15,9*g,j%2?p:P.phas,g)}
  const q=out((h+.05)/.1),k=1-S((h-.18)/.2);if(h>-.05){zigcut(f,px,hy-48,L?98:70,n,q,k,p,L?5:3.6,L?13:9);if(L)zigcut(b,px,hy-40,84,-n+PI,q,k,P.phas,3.4,11)}
  if(h>=0){hit(b,f,px,hy-48,h,p,L?94:52,10511+i,L?34:15);for(let j=0;j<(L?10:5);j++){const v=(j-(L?4.5:2))*24;shard(j%2?f:b,px+cos(n)*v+sin(j)*40*h,hy-48+sin(n)*v-50*h+190*h*h,11,4,j+h*9,j%2?p:P.phas,1-S((h-.18)/.2),j,P.phas[0])}wave(b,px,hy+7,L?108:62,p,h,.38,.27)}}
});
add('special-void-03','6,34,24',(b,f,{a,t,px,hy,m,held})=>{ // 蝕甲幽光：幽綠鱗甲沿背脊扣上，蝕紋亮起成護弧
 const k=held?1:S((a+.95)/.12)*fade(a,.44,.24);if(k<.08)return;const g=held?1:S((a+.95)/.8),lit=held?.4+.3*sin(t*2.6):S((a+.12)/.12);halo(b,px,hy-46,60,P.verd,k*(held?.4:.8));
 for(let i=0;i<12;i++){const h=held?1:S((g*1.35-i*.08)/.18);if(h<.06)continue;const u=i/11,n=lerp(.4,2.75,u),X=px-m*(sin(n)*40+7+22*(1-h)),Y=hy-50+cos(n)*46;dscale(b,X,Y,.98,atan2(X-px,hy-50-Y),k*h,P.verd,lit)}
 const r=held?1:S((a+.2)/.24);if(r>.05){for(let i=0;i<2;i++)tube(i?b:f,u=>{const n=(u-.5)*2.5*r;return [px+m*(cos(n)*(50-i*8)+4),hy-46+sin(n)*(58-i*10)]},u=>max(.8,(4.6-i*1.6)*sin(clamp(u)*PI)**.6),i?P.echo:P.verd,k*(held?.9:1));for(let i=0;i<5;i++){const n=(i-2)*.5*r;spark(f,px+m*(cos(n)*50+4),hy-46+sin(n)*58,8+3*sin(t*3+i),P.echo,k)}}
 for(let i=0;i<7;i++){const h=mod(t*.6+i/7,1),n=i*2.4;ball(i%2?f:b,px+cos(n)*42+sin(t*2+i)*4,hy+6-92*h,2.8*sin(h*PI),i%2?P.verd:P.echo,k)}
 if(held)return;if(a>=0){hit(b,f,px+m*30,hy-46,a,P.verd,74,10521,22);for(const o of [0,.11])wave(b,px,hy+7,114,o?P.echo:P.verd,a-o,.46,.27)}
},'shield');
add('special-void-04','6,24,36',(b,f,{a,t,px,hy,vx,vy,m})=>{ // 靈魂汲取：三股靈流自對手身上牽出，流入魔靈體內
 const k=S((a+1.15)/.2)*fade(a,.42,.28);if(k<.08)return;const g=S((a+1.1)/.7),r=S((a-.05)/.3);halo(b,px,hy-46,46+24*S((a+.3)/.3),P.wisph,k*.8);if(r<.95)halo(b,vx,vy-44,48,P.echo,k*(1-r));
 for(let j=0;j<3;j++){const s=j-1,C=u=>[lerp(vx-m*8,px+m*10,u),lerp(vy-46+s*18,hy-48+s*9,u)-sin(u*PI)*(38-s*26)+sin(u*9-t*7+j*2)*6*sin(u*PI)],u0=r,u1=g;if(u1-u0>.04)tube(j===1?f:b,u=>C(lerp(u0,u1,u)),u=>max(.8,(4.8-abs(s))*sin(u*PI)**.45*(.8+.25*sin(u*14-t*12))),j===1?P.wisph:P.echo,k);for(let i=0;i<3;i++){const h=mod(t*.75+i/3+j*.13,1);if(h>u1||h<u0)continue;const [x,y]=C(h),[X,Y]=C(max(0,h-.05));wisp(b,f,x,y,.6-abs(s)*.08,X-x,Y-y,t+i,j===1?P.wisph:P.echo,k*S(h*8)*(1-S((h-.9)/.1)))}}
 for(let i=0;i<10;i++){const h=mod(t*.8+i/10,1),n=i*2.4;spark(i%2?f:b,px+cos(n)*36,hy+4-100*h,9*sin(h*PI),i%2?P.wisph:P.echo,k*S((a+.35)/.25))}
 if(a>=0){for(const o of [0,.12])wave(b,px,hy+7,112,o?P.echo:P.wisph,a-o,.5,.27);flare(b,px,hy-46,72,P.wisph,a,10531,.3);hit(b,f,vx,vy-46,a,P.echo,52,10532,16)}
});
add('special-void-05','22,12,40',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 虛化：魔靈散成流煙穿過對手，在身後重新聚攏
 const q=S((a+.75)/.85),k=S((a+.98)/.16)*(1-S((a-.36)/.26)),C=u=>[lerp(sx,px-d*62,u),lerp(sy,hy,u)-48-34*sin(u*PI)];if(k>.08){for(let j=0;j<4;j++){const s=j-1.5;tube(j%2?f:b,u=>{const e=clamp(q-(1-u)*.42),[x,y]=C(e);return [x+sin(u*7+t*5+j)*7,y+s*15*(.5+sin(e*PI)*.7)+sin(u*8-t*9+j*2)*6]},u=>max(.8,(10-abs(s)*2)*u**.7*(1-S((u-.86)/.14)*.7)),j%2?P.wisph:P.phas,k)}for(let i=0;i<12;i++){const e=clamp(q-i*.03),[x,y]=C(e);ball(i%3?b:f,x+sin(i*2.4+t*3)*18,y+cos(i*2.4+t*2)*22,(8-i*.4)*(.7+.3*sin(t*5+i)),i%2?P.phas:P.wisph,k*.95)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.phas,82,10541,28);for(let i=0;i<9;i++){const m=i/9*TAU+a*4,e=out(a/.42);wisp(b,f,px+cos(m)*(16+58*e),hy-48+sin(m)*(12+40*e),.55*(1-e*.4),cos(m+PI/2),sin(m+PI/2)*.6,t+i,i%2?P.wisph:P.phas,fade(a,.24,.26))}for(let i=0;i<2;i++)lens(b,px-d*i*22,hy-48,10+i*6,40+i*10,P.wisph,a-i*.05,.28);wave(b,px,hy+7,104,P.phas,a,.44,.27)}
});
add('special-void-06','36,12,36',(b,f,{a,t,px,hy,d})=>{ // 空間錯位：身影被切成三層左右錯開，增益符紙隨之剝落
 const k=S((a+.95)/.15)*fade(a,.24,.24),o=S((a+.5)/.42)*(1-S((a-.1)/.2)),h0=[ -84,-54,-24 ];if(k>.08){halo(b,px,hy-46,60,P.phas,k);for(let j=0;j<3;j++){const s=j%2?-1:1,y=hy+h0[j],X=px+s*o*30;for(let e=0;e<5;e++)tube(b,u=>[X+s*o*u*(58-e%2*16)-s*8,y-11+e*5.5],u=>max(.7,3*(1-u)),e%2?P.wisph:P.phas,k*o);}
  for(let j=0;j<2;j++){const y=hy-69+j*30,g=S((a+.62-j*.08)/.16);if(g>.05)tube(f,u=>[px+(u-.5)*132*g,y+(u-.5)*(j?-9:9)],u=>max(.7,3.2*sin(u*PI)**.7),j?P.wisph:P.phas,k)}}
 for(let i=0;i<6;i++){const h=a+.2-i*.035;if(h<0||h>.75)continue;const s=i%2?1:-1,x=px+s*(20+110*h+i*3),y=hy-34-(i%3)*26-46*h+130*h*h;talisman(i%2?f:b,x,y,.44,s*(h*5+i*.4),i%3,1-S((h-.42)/.26),1);ball(b,x-s*6,y+4,2.4,P.fire,1-S((h-.3)/.2))}
 if(a>=0){hit(b,f,px,hy-50,a,P.phas,82,10551,28);for(const y of [-70,-38])gash(f,px,hy+y,80,7,y<-50?.07:-.07,0,out(a/.07),P.phas,1-S((a-.14)/.18),false);wave(b,px,hy+7,104,P.phas,a,.44,.27)}
});
// 日晷：貼地的石盤，十二刻度；brk>0 時裂成兩半
const sundial=(g,x,y,R,k,brk,lit)=>shape(g,x,y,[-R-6,-R*.34-7,R+6,R*.34+9],0,(u,v)=>{const s=u+v*.8>0?1:-1;u-=s*brk*4;v-=s*brk*2;const V=v/.34,e=hypot(u,V)/R,n=atan2(V,u);if(e>1)return v>0&&hypot(u,(v-5)/.34)/R<1?P.hourg[1]:0;if(brk>0&&abs(u+v*.8)<2.2*brk)return 0;if(e>.93)return P.hourg[5];if(e>.72&&e<.88&&abs(mod(n/TAU*12+.5,1)-.5)<.09)return P.hourg[6];if(abs(e-.66)<.025)return P.hourg[4];return P.hourg[e<.2?3:noise(u*2+9,v*4)>.7?3:2]},P.hourg[0],k);
add('special-void-07','40,24,6',(b,f,{a,t,px,hy,held})=>{ // 時序斷裂：腳下日晷運轉，刻度與晷針同時折斷，時光停住
 const k=held?1:S((a+1.2)/.2)*fade(a,.42,.26);if(k<.08)return;const g=held?1:S((a+1.2)/.35),B=held?1:S((a+.03)/.05);halo(b,px,hy+2,66,P.hourg,k*(held?.35:.7));sundial(b,px,hy+8,(held?52:66)*g,k,B,1);
 const n=-1.2+(held?0:min(a,0)*(5+3*S((a+.5)/.4)));if(!held&&a<0){tube(b,u=>[px+cos(n)*58*u,hy+7+sin(n)*19*u],()=>2.2,P.char,k);for(let i=0;i<3;i++){const h=mod(t*.9+i/3,1);ribbon(b,f,u=>{const q=u*2.2+t*4+i*2.1;return [px+cos(q)*(48+h*8),hy+4-h*96+sin(q)*13,sin(q)>0]},0,1,3.2,tint(P.hourg,k*sin(h*PI)),40)}for(let i=0;i<12;i++){const m=i/12*TAU-PI/2,p=S((mod((a+1.2)*10,12)-i)/.5);spark(sin(m)>0?f:b,px+cos(m)*54,hy+7+sin(m)*17,p>.5?10:5,P.hourg,k*g)}}
 const N=held?1:clamp((a+.02)/.4);if(held){for(let i=0;i<6;i++){const m=i/6*TAU+.3;F.kit.crownstar(sin(m)>0?f:b,px+cos(m)*46,hy-20-(i%3)*26+sin(t*1.4+i)*1.5,7,P.hourg,1)}for(let i=0;i<2;i++)tube(f,u=>[px+(i?14:-22)+u*(i?20:18),hy+14-u*(i?5:-3)],u=>max(.8,3*(1-u*(i?.8:.1))),P.hourg,1);return}
 if(a>=0){hit(b,f,px,hy-44,a,P.hourg,88,10561,30);for(let i=0;i<2;i++)tube(f,u=>{const m=(i?1:-1)*(N*3+.4),c=[px+(i?1:-1)*(8+34*N),hy-64-30*sin(N*PI)+78*N*N];return [c[0]+cos(m)*(u-.5)*30,c[1]+sin(m)*(u-.5)*30]},u=>max(.8,4*(1-u*(i?.85:.1))),P.hourg,k);for(let i=0;i<12;i++){const m=i/12*TAU,e=out(a/.42);shard(i%2?f:b,px+cos(m)*(48+44*e),hy+4+sin(m)*(16+16*e)-70*a+170*a*a,11,4.4,m+a*7,P.hourg,fade(a,.3,.24),i,P.hourg[0])}for(const s of [-1,1])gash(f,px,hy-50,54,6,PI/2+s*.5,0,out(a/.07),P.hourg,1-S((a-.12)/.16),true);wave(b,px,hy+7,108,P.hourg,a,.44,.27)}
});
// 靈柱：細長的幽紫石柱，頂端托一點靈光
const obelisk=(g,x,y,W,H,grow,k,t)=>{const h=H*grow;if(h<4)return;shape(g,x,y,[-W-3,-h-10,W+3,4],0,(u,v)=>{const V=v+h,A=abs(u);if(V<0)return A<W*.8*(1+V/10)?P.phas[u<0?5:4]:0;if(v>-5)return v<3&&A<W+2?P.inkv[v<-3?4:2]:0;const w=W*(.72+.28*V/H);if(A>w)return 0;if(A<1.3&&V>8)return P.phas[mod(V-t*16,34)<17?5:3];return P.inkv[u<-w*.35?4:u<w*.4?3:2]},P.inkv[0],k);halo(g,x,y-h-8,14,P.phas,k*.8)};
add('special-void-08','18,8,40',(b,f,{a,t,px,hy,held})=>{ // 虛空禁錮：四角靈柱升起，靈鏈交叉收緊，落下菱形鎖印
 const k=held?1:S((a+.9)/.12)*fade(a,.42,.24);if(k<.08)return;const C=[[-50,-8],[50,-8],[-60,13],[60,13]],r=held?1:S((a+.32)/.3),w=held||a>0?0:sin(t*30)*1.5*r;halo(b,px,hy-20,68,P.phas,k*(held?.35:.7));for(let i=0;i<4;i++){const g=held?1:out((a+.86-i*.1)/.22);obelisk(i>1?f:b,px+C[i][0],hy+C[i][1],i>1?6:6.5,i>1?46:88,g,k,t);if(!held&&g<.98)dust(b,px+C[i][0],hy+C[i][1]+3,16,7,mod(a*2.6,.3),10571+i,.4)}
 if(r>.05)for(const s of [-1,1]){const bx=px+s*50,by=hy-78,ex=px-s*60,ey=hy-18;chain(f,bx,by+6,lerp(bx,ex,r)+w,lerp(by,ey,r)+w,held?3:14*(1-r)+2,P.phas,k,.9)}
 const l=held?1:S((a+.1)/.1);if(l>.05){const y=lerp(hy-110,hy-46,l);F.kit.crownstar(f,px,y,12+(held?sin(t*2.4)*1.5:0),P.phas,k*l)}
 ribbon(b,f,u=>{const n=u*TAU-t*.9;return [px+cos(n)*58,hy+7+sin(n)*15,sin(n)>0]},0,.86*r,3.4,tint(P.phas,k),50);if(held)return;
 if(a>=0){hit(b,f,px,hy-46,a,P.phas,84,10575,28);for(const o of [0,.1])wave(b,px,hy+7,112,o?P.wisph:P.phas,a-o,.44,.27)}
});
add('special-void-09','6,30,34',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 幽界回響：同一道幽波先後三次穿過對手，一次比一次淡
 const g=S((a+.85)/.35)*(1-S((a+.1)/.2));if(g>.08){halo(b,sx-d*30,sy-52,52,P.echo,g);for(let i=0;i<3;i++){const h=mod(t*1.6+i/3,1);lens(b,sx-d*30,sy-52,34*(1-h)+4,44*(1-h)+5,P.echo,.08,.3)}ball(f,sx-d*30,sy-52,8*g,P.echo,g)}
 for(let j=0;j<3;j++){const h=a-j*.17,u=(h+.3)/.6;if(u<0||u>1)continue;const x=lerp(sx-d*30,lerp(sx-d*30,px,2),u),y=lerp(sy-50,lerp(sy-50,hy-48,2),min(u,.5))+0,k=sin(min(1,u*1.05)*PI)**.4*(1-j*.2),w=[8.5,5.6,3.2][j],p=j===2?P.geod||P.echo:P.echo;for(let i=0;i<(3-j);i++){const R=58-i*13;tube(i?b:f,v=>{const n=(v-.5)*2.4;return [x-d*(cos(n)*R*.42-R*.3)+d*i*15,y+sin(n)*R+sin(n*6+t*9)*1.6]},v=>max(.7,(w-i*1.6)*sin(v*PI)**.6),p,k)}if(j<2)for(let i=0;i<4;i++){const n=(i-1.5)*.62;spark(b,x-d*(cos(n)*24-60-i%2*14),y+sin(n)*62,8-j*2,P.echo,k)}}
 for(let j=0;j<3;j++){const h=a-j*.17;if(h<0||h>.45)continue;hit(b,f,px,hy-48,h,P.echo,[84,54,36][j],10581+j,[28,14,8][j]);wave(b,px,hy+7,[112,88,66][j],P.echo,h,.4,.27);for(let i=0;i<4-j;i++)wisp(b,f,px-d*(14+110*h),hy-22-i*20-20*h,.42-j*.08,-d,-.2,t+i,P.echo,1-S((h-.14)/.2))}
});
add('special-void-10','28,8,36',(b,f,{a,t,px,hy,d})=>{ // 魔靈分身：兩具鏡身由上下夾攻，交會後合而為一
 const g=S((a+1)/.35),q=S((a+.16)/.16)**1.4,k=S((a+1)/.14)*(1-S((a-.05)/.1));if(k>.08)for(const s of [-1,1]){const p=s>0?P.phas:P.wisph,sw=sin(t*2.6+s)*10*(1-q),x=px+d*(s>0?-1:1)*lerp(56,4,q)+sw,y=lerp(s>0?hy+2:hy-104,hy-48,q);halo(b,x,y,46,p,k);if(q>.05)for(let i=0;i<3;i++)trail(b,x,y,x+d*(s>0?-1:1)*(12+34*q)+(i-1)*12,y+s*(20+42*q),11,p,k*(1-S((a+.03)/.05)),t+i);ghostly(s>0?b:f,x,y,.95*g,k,p,t+s,-d*s*.2);for(let i=0;i<3;i++){const n=(i-1)*.4;tube(f,u=>[x-d*(s>0?-1:1)*(12+u*18)*(1-q*.4),y+n*20-s*u*(10+6*q)],u=>max(.7,3*(1-u*.85)),P.ivory,k*S((a+.4)/.2))}}
 if(a>=0){hit(b,f,px,hy-50,a,P.phas,94,10591,36);for(const s of [-1,1])gash(f,px,hy-50,78,11,PI/2+s*.95,0,out(a/.07),s>0?P.phas:P.wisph,1-S((a-.16)/.18),false);const e=S(a/.14)*fade(a,.3,.22);ghostly(b,px,hy-64-26*a,1.35,e,P.phas,t,0);for(let i=0;i<8;i++){const m=i*2.4;F.kit.crownstar(i%2?f:b,px+cos(m)*(24+150*a),hy-48+sin(m)*(18+100*a),9*(1-a*1.4),i%2?P.wisph:P.phas,fade(a,.2,.24))}wave(b,px,hy+7,112,P.phas,a,.44,.27)}
});
add('special-void-11','8,6,28',(b,f,{a,t,px,hy})=>{ // 虛空坍縮：星軌碎岩往黑核內塌，壓成一線後驟然迸裂
 const g=S((a+1.3)/.4),c=S((a+.7)/.68)**1.5,k=S((a+1.3)/.2)*(1-S((a+.01)/.03)),Y=lerp(hy-122,hy-50,S((a+.17)/.15)),l=S((a+.13)/.11);if(k>.08){const r=lerp(21,9,c)*g;halo(b,px,Y,lerp(96,50,c),P.phas,k);for(let i=0;i<4;i++)ribbon(b,f,u=>{const n=u*3.6+t*(5+c*9)+i*PI/2,R=lerp(84-i*8,14,c)*(.55+.45*u)*g;return [px+cos(n)*R,Y+sin(n)*R*.34+cos(n)*R*(i%2?.3:-.3),sin(n)>0]},0,1,5*(1-c*.4),tint([P.phas,P.jin,P.wisph,P.phas][i],k*(1-l)),40);for(let i=0;i<15;i++){const h=mod(t*(.8+c)+i/15,1),m=i*2.4+h*3,R=(106*(1-h*h))*(1-c*.5);if(i%3)crownish(f,px+cos(m)*R,Y+sin(m)*R*.7,4.6*(1-h*.5),i%2?P.jin:P.wisph,k*S(h*5));else rock(i%2?f:b,px+cos(m)*R,Y+sin(m)*R*.7,6*(1-h*.5),h*8+i,i,P.basalt,k*S(h*5),P.phas)}
  shape(l>.4?f:b,px,Y,[-r-3,-r-3,r+3,r+3],0,(u,v)=>{const e=hypot(u,v/(1-l*.8))/r;return e>1.12?0:e>.98?P.phas[6]:e>.86?P.phas[4]:P.inkv[0]},P.phas[1],k)}
 if(l>.05&&a<.2){const z=1-S((a-.06)/.12);tube(f,u=>[px+(u-.5)*2*96*l,Y],u=>max(.7,(a<0?3.4:8)*sin(u*PI)**.8),P.phas,z)}
 if(a>=0){hit(b,f,px,Y,a,P.phas,106,10601,42);for(let i=0;i<14;i++){const m=i/14*TAU,e=out(a/.4);i%2?rock(i%4>1?f:b,px+cos(m)*(18+94*e),Y+sin(m)*(12+58*e)+70*a*a,6,a*9+i,i,P.basalt,fade(a,.28,.22),P.phas):shard(b,px+cos(m)*(22+92*e),Y+sin(m)*(16+62*e),30*(1-a),5,atan2(cos(m),-sin(m)*.7),i%4?P.jin:P.wisph,fade(a,.2,.2),i,P.phas[0])}for(const o of [0,.1])wave(b,px,hy+7,128,o?P.jin:P.phas,a-o,.46,.27)}
});
const crownish=(g,x,y,r,p,k)=>F.kit.crownstar(g,x,y,r,p,k);
add('special-void-12','8,20,26',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 無相遁界：化墨沉入界隙，自對手背後破界突襲
 const v=S((a+1.25)/.3)*(1-S((a+.62)/.24)),X=px-d*62,Y=hy-56;if(v>.08){halo(b,sx,sy-30,58,P.inkv,v);shape(b,sx,sy+8,[-60,-18,60,18],0,(u,w)=>{const e=hypot(u/(54*v),w/(15*v)),n=noise(u*.4+t*6,w+50)*.25;return e>1-n?0:e>.86-n?P.echo[4]:e>.7-n?P.inkv[3]:P.inkv[0]},P.inkv[1],v);for(let i=0;i<9;i++)lick(i%2?f:b,sx+(i-4)*11,sy+9,(26+i%3*18)*v,9,sin(t*3+i)*.3,t+i,P.inkv,v)}
 if(a>-.95&&a<-.3)for(let i=0;i<9;i++){const h=clamp((a+.95-i*.03)/.4),s=sin(h*PI);if(h>0&&h<1)ball(i%2?f:b,lerp(sx,X,h),lerp(sy,hy,h)-26-56*s+sin(i*2.4+t*4)*13,(8-i*.4)*S(s*3),i%3?P.inkv:P.echo,1)}
 const e=S((a+.56)/.24)*(1-S((a-.16)/.18));if(e>.08){halo(b,X,Y,64,P.echo,e);rift(b,X,Y,62*e,19*e,-d*.12,e,P.inkv);for(let i=0;i<6;i++)lick(b,X+sin(i*2.4)*15,Y+(i-2.5)*20,30,8,-d*.9*(i%2?1:.5),t+i,i%2?P.inkv:P.echo,e)}
 if(a>-.1&&a<.42){const q=out((a+.1)/.13),k=1-S((a-.16)/.22);sweep(f,px-d*8,hy-48,78,24,d>0?2.5:.64,d>0?-.7:3.84,q,P.inkv,k,.8,5);gash(f,px,hy-50,92,10,d>0?-.42:PI+.42,0,q,P.echo,k,false)}
 if(a>=0){hit(b,f,px,hy-50,a,P.echo,94,10611,34);splash(f,b,px,hy-44,a,10612,16,190,P.inkv);for(let i=0;i<7;i++){const m=(i/6-.5)*1.5,z=(160+i%3*50)*a;ball(i%2?f:b,px+d*cos(m)*(24+z),hy-50+sin(m)*(20+z)+150*a*a,5.5*(1-a),P.inkv,fade(a,.24,.22))}wave(b,px,hy+7,110,P.echo,a,.44,.27)}
});
basic('虛空魔靈',(b,f,{a,t,px,hy,d})=>{ // 虛空躍襲：紫獸由身前裂口躍出，利爪撲擊後竄入另一道裂口
 const k=vis(a,.17),q=S((a+.2)/.2),r=S((a-.02)/.18);if(k>.08){for(const [x,y,g] of [[px+d*66,hy-74,1-S((a+.02)/.08)],[px-d*56,hy-34,S((a+.02)/.08)]])if(g>.08){rift(b,x,y,32*g,10*g,d*.3,k*g,P.phas)}const x=a<0?lerp(px+d*60,px+d*14,q):lerp(px+d*14,px-d*50,r),y=a<0?lerp(hy-76,hy-52,q):lerp(hy-52,hy-36,r),z=.62*S((a+.24)/.08)*(1-S((a-.08)/.12));if(z>.1){for(let i=0;i<3;i++)trail(b,x+d*8,y+(i-1)*9,x+d*(30+22*q),y-8+(i-1)*13,12,i===1?P.phas:P.wisph,k,t+i);wolf(f,x,y,z,-d,S((a+.14)/.12),P.phas,P.jin,k)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.phas,48,10621,16);for(let i=0;i<3;i++){const s=(i-1)*13;tube(f,u=>[px+d*20+s-d*u*38,hy-70+u*46],u=>max(.7,3*sin(u*PI)**.7*S(a/.04)),i%2?P.phas:P.wisph,1-S((a-.14)/.16))}wave(b,px,hy+6,60,P.phas,a,.34,.28)}
});

const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 護盾與架勢本身就有畫面，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{voidlance});
})(window);
