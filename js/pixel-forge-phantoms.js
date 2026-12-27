// 像素版特效 P19（一）：通用怪物與舊名錄的亡靈、幻影、星界與暗影，11 招技能與 11 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；冥火、冰牢、墨潮、夜幕、還魂與空鞘架勢留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.bulwark)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,drop,trail,sweep,gash,curl,skull,bone,boneHand,ghostly,arrow,xtal,bow,jian,trident,dagger}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),ang=(x,y)=>atan2(y,x),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL['region-'+id+'-skill']=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
P.spect=pal('041c28 083c50 106c80 24a8b0 64dcd4 b4f8ec f4fffc');
P.murk=pal('04040c 0c0a1c 1a1434 342458 5c3c8c 9468c4 d4b4f0');
P.rime=pal('142c50 28588c 4c90c4 84c4ec b8e8fc e4faff ffffff');
P.mirage=pal('1c1448 3c2c88 6c54cc a088f4 ccbcff ece4ff ffffff');
P.bloodm=pal('1c0410 480c1c 781420 a82028 d03c34 f07050 fcc0a0');
// 四芒小星
const spark=(g,x,y,r,p,k=1)=>{if(r*k>2)star(g,x,y,r*k,p,2)};

// ======== 亡靈射手 ========
const soulfire=(b,f,px,hy,t,k)=>{halo(b,px,hy-30,40,P.spect,.4*k);for(let i=0;i<7;i++){const m=i/7*TAU+.4,z=sin(m)>0;lick(z?f:b,px+cos(m)*25,hy+5+sin(m)*7,(z?25:46)+8*sin(t*5+i*2),z?6:8,cos(m)*.2,t+i,P.spect,k)}for(const s of [-1,1])lick(b,px+s*17,hy-58,26+5*sin(t*7+s),6,s*.34,t+s,P.spect,k);for(let i=0;i<4;i++){const h=mod(t*.6+i/4,1);lick(i%2?f:b,px+[-20,14,24,-9][i]+sin(h*6+i)*4,hy-34-h*48,10*(1-h)+4,3,0,t+i,P.spect,k*sin(h*PI))}};
add('normal-24','4,18,30',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 冥火箭：引魂火矢高拋入夜，拖著冥焰墜下，青焰附身不散
 if(held){soulfire(b,f,px,hy,t,1);return}
 const X=sx-d*30,Y=sy-58,g=S((a+1.15)/.4)*(1-S((a+.6)/.1));if(g>.08){halo(b,X,Y,40,P.spect,g);for(let i=0;i<6;i++){const h=mod(t*1.6+i/6,1),m=i*2.4+h*3;lick(b,X+cos(m)*46*(1-h),Y+sin(m)*36*(1-h),16,5,m+PI/2,t+i,P.spect,g*S(h*4))}for(let i=0;i<4;i++)lick(b,X+(i-1.5)*6,Y+8,30-abs(i-1.5)*8,6,(i-1.5)*.15,t+i,P.spect,g);arrow(f,X-d*18,Y,56,d>0?PI:0,P.legn,P.spect,g,1.5)}
 const C=u=>[lerp(X,px,u),lerp(Y,hy-50,u)-sin(u*PI)*118],q=clamp((a+.62)/.62)**1.12;if(a>-.62&&a<.3){const [x,y]=C(q),[x0,y0]=C(max(0,q-.03)),n=ang(x-x0||-d*.1,y-y0||-.1),z=fade(a,.06,.2),w=1-S(a/.12);for(let i=1;i<9;i++){const u=q-i*.034;if(u>0&&w>.08){const [X1,Y1]=C(u);lick(i%2?f:b,X1,Y1+4,30-i*2.2,9-i*.6,sin(i+t*9)*.3,t+i,P.spect,w)}}tube(b,u=>C(max(0,q-u*.34)),u=>max(.8,10*(1-u)),P.spect,w);halo(b,x,y,34,P.spect,w);arrow(f,x,y,56,n,P.legn,P.spect,z,1.6);lick(f,x,y+3,22,7,n-PI/2,t,P.spect,w)}
 if(a>=0){hit(b,f,px,hy-48,a,P.spect,78,9601,30);for(let i=0;i<9;i++){const s=(i-4)/4;lick(abs(s)>.5?f:b,px+s*44,hy+7-abs(s)*2,(92-abs(s)*48)*out(a/.14)*(1+.1*sin(t*13+i)),13-abs(s)*4,s*.28,t+i,P.spect,fade(a,.22,.26))}wave(b,px,hy+7,98,P.spect,a,.44,.27);soulfire(b,f,px,hy,t,S((a-.12)/.2)*fade(a,.66,.22))}
});
basic('亡靈射手',(b,f,{a,t,px,hy,d})=>{ // 魂弓骨矢：幽青骨弓彎曲蓄力，骨箭離弦留下飄散魂尾
 const k=vis(a,.1),pull=S((a+.25)/.1)*(1-S((a+.12)/.02)),X=px+d*74,Y=hy-50,R=36,sp=1.25;if(k>.08){halo(b,X,Y,44,P.spect,k*.7);bow(b,X,Y,R,-d,sp,P.spect,8,k);for(const c of [-1,1]){tube(b,u=>[lerp(X-d*cos(sp)*R,X+d*pull*20-d*4,u),Y+c*lerp(sin(sp)*R,0,u)],()=>1.3,P.stone,k);bone(b,X-d*cos(.75)*R,Y+c*sin(.75)*R,13,2.6,c*d*.75,k,P.legn);lick(b,X-d*cos(sp)*R,Y+c*sin(sp)*R,18,5,c>0?PI+d*.4:-d*.4,t+c,P.spect,k)}}
 const q=clamp((a+.12)/.12),z=S((a+.25)/.03)*(1-S((a-.18)/.14));if(z>.08){const x=a<-.12?X-d*(30-pull*20):lerp(X-d*30,px-d*4,q);if(q>0&&a<.1)for(let i=0;i<3;i++)tube(b,u=>[x+d*(34+u*64*q),Y+sin(u*7+t*20+i*2)*8*u+(i-1)*4],u=>max(.8,5*(1-u)),P.spect,z*(1-S(a/.1)));bone(f,x+d*24,Y,36,3,PI/2,z,P.legn);shape(f,x,Y,[-1,-8,17,8],d>0?0:PI,(u,v)=>{const A=abs(v);if(u<0||u>15)return 0;return A>(u<11?u*.6:(15-u)*1.5)?0:P.legn[A<1?6:v<0?5:3]},P.legn[0],z)}
 if(a>=0){hit(b,f,px,Y,a,P.spect,44,9611,15);for(let i=0;i<5;i++){const m=i*2.4;lick(i%2?f:b,px+cos(m)*(8+44*a),Y+sin(m)*12-a*54,16,4.6,sin(t*6+i)*.4,t+i,P.spect,1-S((a-.18)/.18))}wave(b,px,hy+6,54,P.spect,a,.34,.28)}
});

// ======== 地獄魔犬 ========
const maw=(b,f,x,y,gap,s,k,t,tilt)=>{for(const c of [-1,1]){const T=(u,v)=>{const X=u*48*s,Y=c*(gap+(1-u*u)*20*s+v);return [x+X*cos(tilt)-Y*sin(tilt),y+X*sin(tilt)+Y*cos(tilt)]};for(let i=0;i<7;i++){const u=(i-3)/3.3,[X,Y]=T(u,4);lick(b,X,Y,(38-abs(i-3)*5)*s,10*s,(c<0?0:PI)+tilt+u*.5*-c,t+i,P.hellf,k)}tube(f,u=>T(u*2-1,2),u=>(3+5.5*sin(u*PI))*s,P.lava,k);tube(f,u=>T(u*1.7-.85,1),u=>1.8*s,P.wick,k);for(let i=0;i<6;i++){const u=(i-2.5)/3,L=(i===1||i===4?27:15)*s;tube(f,e=>{const [X,Y]=T(u*(1-e*.06),-e*L);return [X,Y]},e=>max(.7,(i===1||i===4?6:4.4)*s*(1-e)),P.ivory,k)}}};
add('normal-25','46,12,4',(b,f,{a,t,px,hy,d})=>{ // 煉獄撕咬：火獄獸顎上下合攏，咬住後斜向猛力撕扯
 const o=S((a+.8)/.34),c=S((a+.13)/.13)**1.8,r=out((a-.06)/.2),k=S((a+.82)/.14)*(1-S((a-.2)/.16)),x=px+d*(24*(1-c)+r*34),y=hy-48+r*22,gap=lerp(lerp(12,46,o),7,c)+(a<-.13?2*sin(t*17):0);if(k>.08){halo(b,x,y,74,P.hellf,k*.7);maw(b,f,x,y,gap,lerp(.5,1.06,o),k,t,-d*r*.5);for(let i=0;i<7;i++){const h=mod(t*1.5+i/7,1);lick(i%2?f:b,x+(i-3)*17,y-34-h*52,12*(1-h)+3,3.6,0,t+i,P.wick,k*sin(h*PI))}}
 if(a>=0){hit(b,f,px,hy-48,a,P.lava,84,9621,32);const h=a-.06;if(h>0){for(let i=0;i<4;i++)gash(f,px+(i-1.5)*13,hy-48+(i-1.5)*-9*d,50-abs(i-1.5)*9,7,d*(-.72),0,out(h/.12),P.lava,fade(h,.2,.24),false);for(let i=0;i<8;i++){const v=60+i%4*36;lick(i%2?f:b,px+d*(8+v*h),hy-52+(i-3)*9*(1+h*3)+130*h*h,15,4.4,d*1.1,t+i,P.hellf,1-S((h-.22)/.2))}}wave(b,px,hy+7,100,P.lava,a,.42,.27)}
});
const pawmark=(g,x,y,s,sq,an,k,p)=>shape(g,x,y,[-24*s,-26*s*sq,24*s,20*s*sq],0,(U,V)=>{V/=sq;const u=(U*cos(an)+V*sin(an))/s,v=(-U*sin(an)+V*cos(an))/s,A=abs(u);let e=hypot(u/11,(v-6-A*.22)/8.4);if(e<1)return p[e>.8?3:e>.45?5:6];for(const [X,Y] of [[-5,-9],[5,-9],[-14,-1.5],[14,-1.5]]){e=hypot((u-X)/4.1,(v-Y)/5.8);if(e<1)return p[e>.75?3:e>.4?5:6];if(abs(u-X*1.08)<1.9-(Y-7-v)*.22&&v<Y-6&&v>Y-15)return p[6]}return 0},p[0],k);
basic('地獄魔犬',(b,f,{a,t,px,hy,d})=>{ // 獄犬焰足：魔犬奔過，熔火爪印一枚枚燃起，最後一爪印在身上
 for(let i=0;i<3;i++){const h=a+.24-i*.075,g=out(h/.05),k=S(h/.02)*(1-S((a-.12-i*.03)/.18)),x=px+d*(88-i*28),y=hy+8+(i%2?-5:4);if(k<.08||h<0)continue;pawmark(b,x,y,.92*g,.5,-d*PI/2,k,P.lava);for(let j=0;j<4;j++)lick(j%2?f:b,x+(j-1.5)*8,y+2,(32-abs(j-1.5)*7)*g*(1-S((h-.1)/.3)*.5),6,d*.35,t+j+i,P.hellf,k);dust(b,x+d*8,y+2,14,5,h,9630+i,.35)}
 const q=S((a+.07)/.07)**1.4,k=S((a+.08)/.03)*(1-S((a-.24)/.14));if(k>.08){pawmark(f,px+d*lerp(38,0,q),hy-50-lerp(20,0,q),lerp(1.7,1.32,q),1,-d*.3,k,P.lava)}
 if(a>=0){hit(b,f,px,hy-50,a,P.lava,46,9634,16);for(let i=0;i<4;i++)lick(b,px+[-15,-5,5,15][i],hy-60,(26+i%2*8)*(1-S((a-.16)/.2)),6,(i-1.5)*.2,t+i,P.hellf,1);wave(b,px,hy+6,54,P.lava,a,.34,.28)}
});

// ======== 寒冰魔靈 ========
const icejail=(b,f,px,hy,t,k,g=1)=>{halo(b,px,hy-34,46,P.rime,.4*k);for(let i=0;i<6;i++){const m=i/6*TAU+.52,z=sin(m)>.1,H=(z?17:34)*g,x=px+cos(m)*36,y=hy+7+sin(m)*10;xtal(z?f:b,x,y-H*.72,H,z?8:9.5,cos(m)*.26,P.rime,k);if(!z)xtal(b,x+cos(m)*9,y-H*.3,H*.5,5.4,cos(m)*.62,P.frost,k)}ribbon(b,f,u=>{const m=u*TAU+t*.7;return [px+cos(m)*27,hy-33+sin(m)*7,sin(m)>0]},0,g,4.6,tint(P.rime,k),50);for(let i=0;i<4;i++){const m=i/4*TAU+t*.7;spark(sin(m)>0?f:b,px+cos(m)*27,hy-33+sin(m)*7,9,P.rime,k)}};
add('normal-32','10,28,48',(b,f,{a,t,px,hy,d,held})=>{ // 冰魂禁錮：六稜霜晶在空中列陣，逐一刺落合成冰牢，霜環扣住魂魄
 if(held){icejail(b,f,px,hy,t,1);return}
 const v=S((a+1.1)/.3)*(1-S((a+.02)/.05));if(v>.08){halo(b,px,hy-70,64,P.rime,v*.6);for(let i=0;i<10;i++){const h=mod(t*.8+i/10,1);spark(i%2?f:b,px+sin(i*2.4+h*3)*62,hy-128+h*128,8,P.rime,v*sin(h*PI))}}
 for(let i=0;i<6;i++){const at=-.36+i*.072,h=a-at,q=S((h+.14)/.14)**1.7,g=S((a+1.05-i*.06)/.3),m=i/6*TAU+.52,n=m+(1-S((a+1)/.7))*2.4,z=sin(m)>.1,x0=px+cos(n)*62,y0=hy-104+sin(n)*22,x1=px+cos(m)*36,y1=hy-20+sin(m)*10,k=1-S((a-.06)/.12);if(g>.05&&k>.08){const x=lerp(x0,x1,q),y=lerp(y0,y1,q);if(q>.03&&h<.06)trail(b,x,y-16,lerp(x,x0,.7),lerp(y,y0,.7)-20,9,P.rime,1-S(h/.06),t+i);xtal(z?f:b,x,y,30*g,9*g,q>0?lerp(PI,PI+cos(m)*.2,q):cos(n)*.3,P.rime,k)}if(h>=0){hit(b,f,x1,y1+22,h,P.rime,28,9640+i,7);dust(b,x1,y1+26,17,7,h,9646+i,.4)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.rime,84,9652,30);for(let i=0;i<12;i++){const m=i/12*TAU,e=out(a/.34);shard(i%2?f:b,px+cos(m)*(18+56*e),hy-44+sin(m)*(14+42*e),15,4.6,m+PI/2,P.rime,1-S((a-.2)/.24),i,P.rime[0])}wave(b,px,hy+7,104,P.rime,a,.44,.27);icejail(b,f,px,hy,t,S((a-.02)/.08)*fade(a,.66,.22),out((a+.02)/.16))}
});
basic('寒冰魔靈',(b,f,{a,t,px,hy,d})=>{ // 寒晶綻雪：一點霜光長成六出冰晶，枝稜向外綻裂
 const g=out((a+.29)/.24),k=vis(a,.06),e=out(a/.3),X=px,Y=hy-50,rot=.26+a*1.2;if(k>.08||a<.42){const K=a<0?S((a+.25)/.03):1-S((a-.14)/.2),R=48*g+e*16;halo(b,X,Y,R*1.1,P.rime,K*.7);for(let i=0;i<6;i++){const m=rot+i/6*TAU,c=cos(m),s=sin(m),o=e*13;tube(i%2?f:b,u=>[X+c*(o+u*R),Y+s*(o+u*R)],u=>max(.8,3.8*(1-u*.6)),P.rime,K);for(const [at,L] of [[.42,.36],[.7,.24]])for(const z of [-1,1]){const x=X+c*(o+R*at),y=Y+s*(o+R*at),n=m+z*.95;tube(i%2?f:b,u=>[x+cos(n)*u*R*L,y+sin(n)*u*R*L],u=>max(.7,2.8*(1-u*.7)),P.rime,K)}if(g>.8)spark(f,X+c*(o+R),Y+s*(o+R),10,P.rime,K)}if(e<.2)ball(f,X,Y,5*g,P.rime,K)}
 if(a>=0){hit(b,f,X,Y,a,P.rime,46,9661,16);for(let i=0;i<6;i++)shard(f,X+sin(i*2.4)*(12+80*a),Y+cos(i*2.4)*(10+40*a)+150*a*a,10,3.4,i+a*7,P.rime,1-S((a-.2)/.17),i,P.rime[0]);wave(b,px,hy+6,54,P.rime,a,.34,.28)}
});

// ======== 幻影弓手 ========
const glass=(g,x,y,H,q,t,k)=>{if(q<.1||k<.08)return;const W=H*.42*q;shape(g,x,y,[-W-2,-H-2,W+2,H+2],0,(u,v)=>{const e=abs(u)/W*.8+max(0,abs(v)/H-.55)*1.4+abs(v)/H*.2;if(e>1)return 0;if(e>.86)return P.mirage[u+v<0?6:4];const s=mod(u*1.1+v*.55-t*46,46);return s<5?P.mirage[6]:s<9?P.mirage[5]:u+v*.3<0?P.mirage[3]:P.mirage[2]},P.mirage[0],k)};
add('normal-30','18,12,44',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 幻矢散射：一矢射入幻鏡，鏡光碎開分作七支幻矢扇形齊發
 const X=sx-d*24,Y=sy-52,M=lerp(sx,px,.42),N=lerp(sy,hy,.42)-58,k=S((a+1)/.16)*(1-S((a+.32)/.05)),g=S((a+1)/.3);glass(b,M,N,46,g,t,k);if(k>.08)halo(b,M,N,56,P.mirage,k*.7);
 const q0=clamp((a+.62)/.26);if(a>-1&&a<-.36){const x=lerp(X,M,q0),y=lerp(Y,N,q0);trail(b,x,y,lerp(x,X,.8),lerp(y,Y,.8),8,P.mirage,S(q0*4),t);arrow(f,x,y,46,ang(M-X,N-Y),P.legn,P.mirage,S((a+1)/.12),1.35)}
 const c=a+.36;if(c>0&&c<.5){hit(b,f,M,N,c,P.mirage,52,9671,12);for(let i=0;i<9;i++){const m=i*2.4;shard(i%2?f:b,M+cos(m)*(12+120*c),N+sin(m)*(18+90*c)+160*c*c,13+i%3*4,5,m+c*8,P.mirage,1-S((c-.22)/.24),i,P.mirage[0])}}
 for(let i=0;i<7;i++){const s=i-3,at=-.09+abs(s)*.03,h=a-at,q=clamp((h+.27)/.27),y1=hy-50+s*17,x1=px+(abs(s)-1.5)*-d*7,C=u=>[lerp(M,x1,u),lerp(N,y1,u)+s*sin(u*PI)*15],z=S((h+.27)/.03)*(1-S((h-.12)/.14)),p=i===3?P.wick:i%2?P.xing:P.mirage;if(z<.08||h<-.27)continue;const [x,y]=C(q),[x0,y0]=C(max(0,q-.06));if(h<.05)tube(i%2?b:f,u=>C(max(0,q-u*.5)),u=>max(.7,5.4*(1-u)),p,z*(1-S(h/.05)));arrow(f,x,y,40,ang(x-x0||-d,y-y0),p,p,z,1.35);if(h>=0)hit(b,f,x1,y1,h,p,24,9674+i,5)}
 if(a>=0){hit(b,f,px,hy-50,a,P.mirage,80,9682,26);for(let i=0;i<7;i++){const n=(i-3)*.24;tube(i%2?f:b,u=>{const r=26+u*42*out(a/.2);return [px-d*cos(n)*r,hy-50+sin(n)*r]},u=>max(.7,3.8*(1-u)),i%2?P.xing:P.mirage,1-S((a-.12)/.22))}wave(b,px,hy+7,96,P.mirage,a,.42,.27)}
});
basic('幻影弓手',(b,f,{a,t,px,hy,d})=>{ // 幻影疊射：三道箭影自高低處飛來，半途疊成一矢貫入
 const k=vis(a,.16),q=S((a+.24)/.24)**1.15,m=S((a+.12)/.09);if(k>.08){for(const s of [-1,1,0]){const C=u=>[lerp(px+d*98,px-d*3,u),hy-50+s*46*(1-S((u-.1)/.6))],[x,y]=C(q),[x0,y0]=C(max(0,q-.05)),z=k*(s?1-m*.9:1),p=s?P.mirage:P.xing;if(z<.1)continue;if(a<.05)tube(b,u=>C(max(0,q-u*.6)),u=>max(.7,(s?4:6)*(1-u)),p,z*(1-S(a/.05)));arrow(f,x,y,s?54:62,ang(x-x0||-d,y-y0),p,p,z,s?1.6:1.6+m*.45)}if(m>0&&m<1)star(f,px+d*42,hy-50,30*sin(m*PI),P.mirage,3)}
 if(a>=0){hit(b,f,px,hy-50,a,P.mirage,44,9691,14);for(const s of [-1,0,1])lens(f,px+d*8,hy-50+s*13,32-abs(s)*9,3,s?P.mirage:P.xing,a-abs(s)*.03,.24,s*d*-.3);wave(b,px,hy+6,54,P.mirage,a,.34,.28)}
});

// ======== 幽冥骷髏 ========
const relic=(b,f,px,hy,t,k,g)=>{for(let i=0;i<6;i++){const m=i/6*TAU+t*.8,z=sin(m)>0;bone(z?f:b,px+cos(m)*46*g,hy-(z?10:20)+sin(m)*9+sin(t*2+i)*2,17,3.2,m+t*.6,k,P.legn);lick(z?f:b,px+cos(m)*46*g,hy-(z?12:22)+sin(m)*9,18,4.6,-.3,t+i,P.mortis,k)}halo(b,px,hy-30,48,P.mortis,.38*k)};
const ribs=(g,x,y,s,o,k)=>{tube(g,u=>[x,y-4*s+u*50*s],()=>3.6*s,P.legn,k);for(let i=0;i<4;i++)for(const c of [-1,1])tube(g,u=>{const m=u*2.5;return [x+c*sin(m)*(35-i*4.4)*s*o,y+(i*11+6-cos(m)*4+u*8)*s]},u=>max(.8,(4.4-u*2.4)*s),P.legn,k);for(const c of [-1,1])tube(g,u=>[x+c*u*32*s*o,y-(3+sin(u*PI)*5)*s],u=>(4-u)*s,P.legn,k)};
add('normal-27','6,24,18',(b,f,{a,t,px,hy,held})=>{ // 冥骨復起：散骨自冥土浮起一節節歸位，骨架成形，魂火點亮眼窩
 if(held){relic(b,f,px,hy,t,1,1);return}
 const g=S((a+1.3)/.4),k=g*fade(a,.44,.26);if(k<.08)return;shape(b,px,hy+7,[-64,-15,64,15],0,(u,v)=>{const e=hypot(u/(60*g),v/(14*g));return e>1?0:e>.88?P.mortis[5]:e>.78?P.mortis[2]:noise(u*.4+t*7,v*.8+90)>.62?P.mortis[3]:P.murk[1]},P.mortis[0],k);
 for(let i=0;i<7;i++){const m=i/7*TAU;lick(sin(m)>0?f:b,px+cos(m)*54*g,hy+7+sin(m)*13,24+8*sin(t*6+i),6,cos(m)*.2,t+i,P.mortis,k)}
 for(let i=0;i<12;i++){const h=clamp((a+1.1-i*.05)/.6),m=i*2.4,q=S(h),x0=px+cos(m)*(40+i%4*13),z=S(h*7)*(1-S((h-.86)/.14)),x1=px+(i%2?1:-1)*(8+i%5*4),y1=hy-52-i%4*9;if(z>.08)bone(i%2?f:b,lerp(x0,x1,q)+sin(q*PI)*sin(m)*22,lerp(hy+6+sin(m)*9,y1,q),13+i%3*5,3,m+q*7,z*k,P.legn)}
 const o=S((a+.52)/.4),z=S((a+.55)/.14)*fade(a,.32,.28);if(z>.08){halo(b,px,hy-72,68,P.mortis,z*.7);ribs(b,px,hy-72,1.32,o,z);const e=S((a+.06)/.08);skull(b,px,hy-98,1.24,.12+.45*e,e>.3?P.mortis:P.legn,z,P.legn);if(e>.1)for(const c of [-1,1]){lick(b,px+c*7,hy-98,24*e,5,c*.3,t+c,P.mortis,z)}}
 if(a>=0){halo(b,px,hy-54,96,P.mortis,1-S(a/.3));for(let i=0;i<10;i++){const m=i/10*TAU,e=out(a/.4);lick(i%2?f:b,px+cos(m)*(26+44*e),hy-30+sin(m)*12-e*34,24*(1-e*.5),6,cos(m)*.4,t+i,P.mortis,fade(a,.2,.26))}for(let i=0;i<2;i++)wave(b,px,hy+7,104-i*34,P.mortis,a-i*.08,.44,.27);relic(b,f,px,hy,t,S((a-.1)/.2)*fade(a,.66,.22),out((a-.1)/.25))}
});
basic('幽冥骷髏',(b,f,{a,t,px,hy,d})=>{ // 冥骨探爪：幽綠骨手自地底翻出，五指逐節向內扣住
 const g=out((a+.25)/.14),c=S((a+.09)/.1)**1.4,k=vis(a,.17),x=px+d*lerp(48,30,c),y=hy-lerp(-34,20,g);if(k>.08){shape(b,px+d*34,hy+7,[-34,-9,34,9],0,(u,v)=>{const e=hypot(u/32,v/8);return e>1?0:e>.8?P.mortis[4]:P.murk[1]},P.mortis[0],k);boneHand(f,x,y,1.62,-d*lerp(.12,.62,c),c,k,P.mortis);for(const s of [-1,1])bone(b,x+d*8+s*5,y+22,34,3.2,-d*.12,k,P.mortis);for(let i=0;i<5;i++)lick(i%2?f:b,px+d*34+(i-2)*13,hy+8,(24-abs(i-2)*5)*g,5.4,0,t+i,P.mortis,k);chips(f,px+d*34,hy+4,a+.24,6,9701,P.terra,P.terra[0],.8)}
 if(a>=0){hit(b,f,px,hy-50,a,P.mortis,44,9702,14);for(let i=0;i<4;i++)gash(f,px-d*2,hy-68+i*11,24,4,d*.24,0,out((a-i*.012)/.09),P.mortis,1-S((a-.18)/.18),false);wave(b,px,hy+6,54,P.mortis,a,.34,.28)}
});

// ======== 星光劍客 ========
add('elite-04','12,18,44',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 星芒破：滿天星點聚入劍尖，平刺而出，八角星芒炸裂
 const X=sx-d*66,Y=sy-50,c=S((a+1)/.6),q=S((a+.17)/.17)**1.7,k=S((a+1)/.14)*(1-S((a-.12)/.16)),x=lerp(X,px-d*8,q),y=lerp(Y,hy-50,q);if(k>.08){if(q<.05)for(let i=0;i<14;i++){const h=mod(t*1.2+i*.38,1),m=i*2.4,R=96*(1-h)**1.3;spark(i%2?f:b,X+cos(m+h)*R,Y+sin(m+h)*R*.8,10+i%3*3,i%3?P.xing:P.jin,k*S(h*5));if(h>.3)tube(b,u=>[X+cos(m+h)*R*(1+u*.35),Y+sin(m+h)*R*.8*(1+u*.35)],u=>max(.6,2*(1-u)),P.xing,k)}
  if(q>.03)for(const s of [-1,0,1])trail(b,x+d*4,y+s*7,lerp(x,X,.9),lerp(y,Y,.9)+s*14,s?6:12,s?P.jin:P.xing,k*(1-S(a/.14)),t+s);halo(b,x,y,18+24*c,P.xing,k);jian(f,b,x,y,62,aim(px-X,hy-50-Y),k,P.xing,t,1,7.4);star(f,x,y,(12+22*c)*(1+.15*sin(t*24)),P.xing,4)}
 if(a>=0){hit(b,f,px,hy-50,a,P.xing,86,9711,30);const e=out(a/.16),z=fade(a,.2,.26);for(let i=0;i<8;i++){const m=i/8*TAU+PI/8*0,L=(i%2?54:88)*e,w=i%2?7:9;shape(i%2?b:f,px,hy-50,[-w-1,-L-2,w+1,1],m,(u,v)=>{const g=-v/max(1,L);if(g<.14||g>1)return 0;const W=w*(g<.3?(g-.14)/.16:(1-g)/.7);return abs(u)>W?0:abs(u)<1?P.xing[6]:(i%2?P.jin:P.xing)[u<0?5:3]},P.xing[0],z)}for(let i=0;i<12;i++){const m=i*2.4,r=24+i%4*13+120*a;spark(i%2?f:b,px+cos(m)*r,hy-50+sin(m)*r*.75+60*a*a,12,i%3?P.xing:P.jin,1-S((a-.32)/.24))}wave(b,px,hy+7,100,P.xing,a,.42,.27)}
});
basic('星光劍客',(b,f,{a,t,px,hy,d})=>{ // 星芒點劍：七顆星依次亮起連成北斗，一線劍光循星刺到
 const D=[[96,-88],[76,-96],[62,-78],[46,-68],[34,-44],[12,-40],[0,-52]],q=clamp((a+.22)/.22)*6,k=vis(a,.14);if(k>.08){for(let i=0;i<7;i++){const g=S((q-i+.6)/.6),[X,Y]=D[i];if(i<6&&q>i){const [X1,Y1]=D[i+1],e=clamp(q-i);tube(b,u=>[px+d*lerp(X,X1,u*e),hy+lerp(Y,Y1,u*e)],()=>2.4,P.xing,k)}if(g>.1){halo(b,px+d*X,hy+Y,15,P.xing,k*g);star(f,px+d*X,hy+Y,(i===6?22:14)*g,i%3?P.xing:P.jin,3)}}
  const i=min(5,floor(q)),e=q-i,x=px+d*lerp(D[i][0],D[i+1][0],e),y=hy+lerp(D[i][1],D[i+1][1],e);jian(f,b,x-d*3,y,36,-d*1.36,k,P.xing,t,0,5.4)}
 if(a>=0){hit(b,f,px,hy-52,a,P.xing,44,9721,14);for(let i=0;i<7;i++){const m=i/7*TAU+.3;spark(f,px+cos(m)*(14+100*a),hy-52+sin(m)*(14+90*a),10,i%2?P.xing:P.jin,1-S((a-.2)/.17))}wave(b,px,hy+6,54,P.xing,a,.34,.28)}
});

// ======== 星界法師 ========
add('elite-11','14,12,40',(b,f,{a,t,px,hy})=>{ // 星界轉化：身影化作星空輪廓，星光自腳底一點點填回傷處
 const k=S((a+1.2)/.25)*fade(a,.42,.28);if(k<.08)return;const g=S((a+1.1)/.95),N=[[0,-108],[15,-98],[13,-82],[33,-68],[23,-42],[31,-16],[40,4],[16,8]],Q=[...N,...N.slice(1).reverse().map(([x,y])=>[-x,y])],top=lerp(8,-108,g);
 shape(b,px,hy-48,[-47,-64,47,58],0,(u,v)=>{const Y=v-48;if(Y<top)return 0;const w=max(16*sqrt(max(0,1-((Y+91)/17)**2)),Y<-78?0:Y<-66?12+(Y+78)*1.75:Y<-42?33-(Y+66)*.42:23+(Y+42)*.36);if(abs(u)>w||Y>7)return 0;if(Y<top+3)return P.xing[6];const h=noise(u*2.7+200,Y*2.7+90);return h>.93?P.stone[6]:h>.88?P.neb[5]:sin(u*.08+Y*.05+t*2)>.5?P.neb[2]:P.astral[1]},P.neb[0],k*.95);
 for(let i=0;i<Q.length;i++){const [x,y]=Q[i],[x1,y1]=Q[(i+1)%Q.length],on=y>top;if(on&&y1>top)tube(b,u=>[px+lerp(x,x1,u),hy+lerp(y,y1,u)],()=>2,P.xing,k);if(on)star(i%2?f:b,px+x,hy+y,11+4*sin(t*7+i*2),i%3?P.xing:P.jin,2.6)}
 for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*7+t*3+j*PI,r=62-u*16;return [px+cos(m)*r,hy+6-u*lerp(10,104,g)+sin(m)*r*.24,sin(m)>0]},0,1,j?4:6,tint(j?P.neb:P.xing,k),90);
 for(let i=0;i<12;i++){const h=mod(t*.9+i/12,1),m=i*2.4;spark(i%2?f:b,px+cos(m)*(78*(1-h)+14),hy-40-sin(m)*42*(1-h)-h*16,11,i%3?P.xing:P.jin,k*sin(h*PI))}
 if(a>=0){halo(b,px,hy-52,96,P.xing,1-S(a/.34));star(f,px,hy-56,64*(1-S((a-.06)/.24)),P.xing,6);for(let i=0;i<12;i++){const m=i/12*TAU,e=out(a/.5);spark(i%2?f:b,px+cos(m)*(24+52*e),hy-50+sin(m)*(20+44*e)-e*18,13,i%3?P.xing:P.jin,1-S((a-.3)/.3))}for(let i=0;i<2;i++)wave(b,px,hy+7,96-i*32,P.xing,a-i*.09,.44,.27)}
});
basic('星界法師',(b,f,{a,t,px,hy,d})=>{ // 星軌流光：兩道星軌交旋環抱紫金星核，飛撞目標後散軌
 const q=S((a+.2)/.2)**1.3,k=vis(a,.02),x=lerp(px+d*88,px,q),y=lerp(hy-70,hy-52,q)-sin(q*PI)*8,e=out(a/.3);if(k>.08){trail(b,x,y,lerp(x,px+d*96,.8),y-6,12,P.neb,k*S(q*4),t);halo(b,x,y,32,P.neb,k);ball(f,x,y,9.5,P.jin,k);star(f,x,y,17,P.stone,2.4)}
 const z=a<0?k:1-S((a-.12)/.2);if(z>.08)for(let j=0;j<2;j++){const T=-d*.36,R=21+e*28;ribbon(b,f,u=>{const m=u*TAU,X=cos(m)*(R+j*11),Y=sin(m)*(R+j*11)*.3;return [x+X*cos(T)-Y*sin(T),y+X*sin(T)+Y*cos(T),sin(m)>0]},0,1,4,tint(j?P.neb:P.xing,z),54);for(let i=0;i<2;i++){const m=t*13+i*PI+j,X=cos(m)*(R+j*11),Y=sin(m)*(R+j*11)*.3;ball(sin(m)>0?f:b,x+X*cos(T)-Y*sin(T),y+X*sin(T)+Y*cos(T),4,j?P.jin:P.xing,z)}}
 if(a>=0){hit(b,f,px,hy-52,a,P.neb,46,9731,16);wave(b,px,hy+6,54,P.neb,a,.34,.28)}
});

// ======== 暗夜妖王 ========
const nightEyes=(g,x,y,s,o,k,p=P.redeye)=>{for(const c of [-1,1])shape(g,x+c*7.4*s,y,[-6.4*s,-5*s,6.4*s,5*s],c*.34,(u,v)=>{u/=s;v/=s;const h=3.8*o*(1-(u/6)**2);return abs(v)>h?0:abs(u)<1.1?p[0]:p[abs(v)<h*.5?6:4]},p[0],k)};
const redmoon=(b,x,y,g,k)=>shape(b,x,y,[-27,-27,27,27],-.5,(u,v)=>{const e=hypot(u,v)/(25*g),j=hypot(u-9*g,v)/(20*g);if(e>1||j<1)return 0;return P.bloodm[e>.93?6:j<1.1?3:noise(u*1.4+60,v*1.4+60)>.7?4:5]},P.bloodm[0],k);
const hunting=(b,f,px,hy,t,k,g=1)=>{const Y=hy-102;halo(b,px,Y,42*g,P.bloodm,.55*k);redmoon(b,px,Y,g,k);shape(b,px,hy+7,[-60,-16,60,16],0,(u,v)=>{const m=atan2(v*3.6,u),e=hypot(u/(55*g),v/(13.5*g))+.07*sin(m*6+t*1.6)+.05*sin(m*11-t*2);return e>1?0:e>.9?P.murk[3]:noise(u*1.3+30,v*2.6+t*2)>.8?P.murk[2]:P.murk[1]},P.murk[0],k*.95);for(let i=0;i<3;i++){const o=S((sin(t*1.7+i*2.1)+.86)*5);nightEyes(i===1?f:b,px+[-50,47,-28][i],hy-[34,20,64][i]*g,.9,o,k*g)}};
add('elite-12','18,4,16',(b,f,{a,t,px,hy,held})=>{ // 夜幕獵場：夜幕自天垂落，血月升起，暗處獸瞳逐一睜開守陣
 if(held){hunting(b,f,px,hy,t,1);return}
 const g=S((a+1.3)/.7),k=S((a+1.4)/.2)*(1-S((a-.12)/.3));if(k>.08){shape(b,px,hy-60,[-82,-86,82,72],0,(u,v)=>{const lo=lerp(-84,58,g)+8*sin(u*.16+t*3)+(noise(u*.9+90,7)-.5)*18,e=abs(u)/(78-(v+86)*-.0);if(v>lo||v<-82+26*(abs(u)/78)**2+noise(u*.5+20,31)*13||e>1-.1*sin(v*.09+t*2)-.14*noise(v*.5+70,floor(t*6)+(u>0?9:2)))return 0;const n=mod(u*.75+sin(v*.05+t)*5,17);if(v>lo-4)return P.murk[4];return noise(u*3+40,v*3+20)>.965?P.stone[6]:n<1.4?P.murk[2]:P.murk[1]},P.murk[0],k)}
 for(let i=0;i<5;i++){const h=a+.62-i*.12,o=S(h/.1)*(1-S((a-.1)/.16));if(o>.08)nightEyes(b,px+[-56,58,-34,40,0][i],hy-[42,54,86,96,122][i],[1,1.1,.84,.9,1.24][i],o*(1-S((sin(t*3+i*2)-.93)/.05)*.9),o)}
 const M=S((a+.9)/.6)*(1-S((a-.02)/.08));if(M>.08&&a<.1){redmoon(b,px,lerp(hy-40,hy-102,S((a+.9)/.6)),1,M)}
 if(a>=0){halo(b,px,hy-60,98,P.bloodm,1-S(a/.32));for(const s of [-1,1])for(let i=0;i<3;i++)tube(f,u=>[px+s*(20+i*13+u*4),hy-104+i*5+u*(28-i*3)*out(a/.12)],u=>max(.7,5.6*(1-u)),P.ivory,1-S((a-.14)/.2));for(let i=0;i<2;i++)wave(b,px,hy+7,108-i*34,P.bloodm,a-i*.08,.44,.27);hunting(b,f,px,hy,t,S((a-.02)/.14)*fade(a,.66,.22))}
});
basic('暗夜妖王',(b,f,{a,t,px,hy,d})=>{ // 夜叉破月：彎月升在身後，烏金三叉戟自月中直刺而出
 const g=S((a+.25)/.08),k=vis(a,.13),q=S((a+.13)/.13)**1.6,X=px+d*72,Y=hy-54;if(k>.08){halo(b,X,Y,40,P.moon,k*.7);shape(b,X,Y,[-34,-34,34,34],0,(u,v)=>{u*=d;const e=hypot(u,v),j=hypot(u+13,v);if(e>31*g||j<25*g)return 0;return P.moon[e>29*g?6:j<28*g?3:hypot(u-23,v-8)<3.4?3:5]},P.murk[0],k);for(let i=0;i<4;i++)curl(b,X+d*(i*9-14),Y+30-i%2*7,.6,-d,P.murk,k);const x=lerp(X-d*4,px-d*10,q);if(q>.05)for(const s of [-1,0,1])tube(b,u=>[x+d*(30+u*40*q),Y+s*12],u=>max(.7,3*(1-u)),P.murk,k);trident(f,x,Y,86,d>0?PI:0,P.jin,k,1.16)}
 if(a>=0){hit(b,f,px,Y,a,P.moon,44,9741,14);for(const s of [-1,0,1])lens(f,px-d*6,Y+s*13,26,4,s?P.moon:P.bloodm,a-abs(s)*.02,.22,0);wave(b,px,hy+6,54,P.murk,a,.34,.28)}
});

// ======== 暗影劍仙 ========
const sheath=(g,x,y,L,an,k,p=P.jet)=>shape(g,x,y,[-9,-L/2-2,9,L/2+2],an,(u,v)=>{const A=abs(u),e=(v+L/2)/L,w=6.4-e*1.6;if(e<0||e>1||A>w)return 0;if(e<.07||e>.92||abs(e-.3)<.035||abs(e-.62)<.03)return P.jin[u<-1?5:u<3?4:2];return A<1?P.hexv[3]:u<-w+2?p[5]:p[u<1?3:1]},p[0],k);
add('elite-07','8,6,20',(b,f,{a,t,px,hy,vx,vy,m,held})=>{ // 無影反劍：空鞘橫身接下一擊，劍身隱去，劍尖自對手身側無聲反刺
 const B=a+.66,g=held?1:out((a+1.25)/.24),bk=held?0:max(0,1-abs(B)/.16),k=held?1:g*(1-S((a+.3)/.14));
 if(k>.08){const X=px+m*(36-bk*9),Y=hy-44;halo(b,X,Y,44,P.hexv,k*(.35+.5*bk));sheath(f,X,Y,82,m*(.24+.03*sin(t*2.2))+(held?0:bk*.12*sin(t*70)),k);for(let i=1;i<3;i++)sheath(b,X+m*i*9,Y-i*2,82,m*(.24+i*.1),k*(.5-i*.16),P.murk);for(let j=0;j<2;j++)ribbon(b,f,u=>{const n=u*TAU*.8+t*2+j*PI;return [px+cos(n)*(44-j*6),hy+4-j*9+sin(n)*10,sin(n)>0]},0,1,3.6,tint(j?P.hexv:P.murk,k),44);if(B>=0&&B<.4){hit(b,f,X+m*8,Y,B,P.hexv,56,9751,20);for(let i=0;i<3;i++)lens(f,X+m*8,Y,42-i*8,4,P.stone,B-i*.05,.2,PI/2+m*.24)}}
 if(held)return;const v=S((a+.3)/.1)*(1-S((a+.02)/.06)),X=vx+m*60,Y=vy-70;if(v>.08){for(let i=0;i<4;i++)tube(b,u=>{const n=u*TAU*.7+t*6+i*1.6;return [X+cos(n)*(7+i*5),Y+sin(n)*(6+i*4)]},u=>max(.7,3.4*sin(u*PI)),i%2?P.hexv:P.murk,v);star(f,X,Y,24*v,P.hexv,3)}
 const q=S((a+.09)/.09)**1.6,z=S((a+.14)/.05)*(1-S((a-.16)/.18));if(z>.08){const x=lerp(X,vx-m*12,q),y=lerp(Y,vy-42,q);trail(b,x,y,X+m*18,Y-10,10,P.hexv,z,t);jian(f,b,x,y,62,aim(-m*72,28),z,P.scrap,t,0,7)}
 if(a>=0){hit(b,f,vx,vy-46,a,P.hexv,80,9752,28);gash(f,vx,vy-46,66,7,-m*-.36,0,out(a/.07),P.scrap,fade(a,.2,.22),false);for(let i=0;i<2;i++)gash(i?f:b,vx+m*(i*18-8),vy-46+(i?13:-13),40,5,m*.36,0,out((a-.04-i*.04)/.07),P.hexv,fade(a,.24,.22),true);wave(b,vx,vy+7,92,P.hexv,a,.42,.27)}
},'counter');
basic('暗影劍仙',(b,f,{a,t,px,hy,d})=>{ // 墨影御劍：三柄墨劍懸空列陣，依次斜掠穿身而過
 const k0=S((a+.25)/.04);for(let i=0;i<3;i++){const h=a+.07-i*.045,q=S((h+.1)/.16)**1.3,k=k0*(1-S((h-.1)/.12)),X=px+d*(60+i*17),Y=hy-104+i*13,x1=px-d*(34-i*8),y1=hy-14-i*15,x=lerp(X,x1,q),y=lerp(Y,y1,q),n=aim(x1-X,y1-Y);if(k>.08){if(q>.05)trail(b,x,y,lerp(x,X,.75),lerp(y,Y,.75),9,P.inkk,k,t+i);jian(f,b,x,y,38,q>0?n:n+.2*sin(t*20+i),k,P.inkk,t,0,6);if(q<.05)halo(b,X+d*8,Y-18,24,P.hexv,k)}if(h>=-.02&&h<.4)gash(f,px-d*2,hy-60+i*12,40,5,d>0?PI-.72:.72,0,out((h+.02)/.07),P.inkk,1-S((h-.13)/.16),i===1)}
 if(a>=0){hit(b,f,px,hy-50,a,P.hexv,44,9761,14);for(let i=0;i<6;i++){const v=(i-2.5)*52;drop(i%2?f:b,px+v*a,hy-54-(70+i%3*24)*a+380*a*a,.62,P.inkk,1-S((a-.24)/.14))}wave(b,px,hy+6,54,P.inkk,a,.34,.28)}
});

// ======== 暗黑法師 ========
const blight=(b,f,px,hy,t,k,g=1)=>{shape(b,px,hy+7,[-52,-14,52,14],0,(u,v)=>{const m=atan2(v*3.6,u),e=hypot(u/(46*g),v/(12*g))+.09*sin(m*5+t*2)+.05*sin(m*3-t*3);return e>1?0:e>.88?P.hexv[4]:e>.76?P.murk[3]:mod(e*5-t*.6,1)<.12?P.murk[4]:P.murk[1]},P.murk[0],k);for(let i=0;i<6;i++){const s=i%2?1:-1,x=px+s*(9+(i>>1)*8),H=([62,44,28][i>>1]+5*sin(t*2+i))*g,z=i>2?f:b,C=u=>[x+s*sin(u*PI*1.6+i)*5-s*u*(i>>1)*3,hy+7-u*H];tube(z,C,u=>max(.8,4.4*(1-u*.8)),P.murk,k);tube(z,u=>C(u*.9),u=>max(.6,1.5*(1-u)),P.hexv,k*(.55+.45*sin(t*4-i)));for(const e of [.45,.7]){const [X,Y]=C(e);tube(z,u=>[X-s*u*9*(e>.5?-1:1),Y-u*8],u=>max(.6,2.2*(1-u)),P.murk,k)}const p=mod(t*.9+i*.17,1),[X,Y]=C(p);ball(z,X,Y,2.8,P.hexv,k*sin(p*PI))}};
add('normal-31','8,4,18',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 黑暗侵蝕：墨潮貼地漫來滲入腳下，暗脈沿身向上攀爬
 if(held){blight(b,f,px,hy,t,1);return}
 const q=S((a+.85)/.75),k=S((a+.95)/.12)*(1-S((a-.04)/.16));if(k>.08){for(let i=0;i<13;i++){const u=i/12;if(u>q)continue;const x=lerp(sx-d*8,px,u),y=lerp(sy,hy,u)+7,r=(17+7*sin(i*2.1+t*3))*S((q-u)*7+.25);shape(b,x,y,[-r*1.5,-r*.5,r*1.5,r*.5],0,(U,V)=>{const e=hypot(U/(r*1.4),V/(r*.42))+.12*sin(atan2(V*3,U)*4+i);return e>1?0:e>.82?P.hexv[3]:P.murk[e>.6?2:1]},P.murk[0],k)}for(let i=0;i<9;i++){const u=mod(i*.137+t*.5,1);if(u<q){const h=mod(t*1.3+i*.31,1);drop(i%2?f:b,lerp(sx,px,u)+sin(i)*8,lerp(sy,hy,u)+3-sin(h*PI)*26,.62,P.murk,k*sin(h*PI))}}const x=lerp(sx,px,q),y=lerp(sy,hy,q)+8;for(let i=0;i<3;i++)curl(f,x-d*(6-i*17),y-14-i%2*8,1.05-i*.2,-d,i===1?P.hexv:P.murk,k)}
 for(let i=0;i<5;i++){const h=a+.12-i*.02,g=S(h/.14)*(1-S((h-.2)/.22)),s=(i-2)/2;if(g>.05)tube(abs(s)>.6?f:b,u=>[px+s*44*(1-u*.62)+sin(u*6+t*5+i)*5,hy+8-u*(96-abs(s)*26)*g],u=>max(.8,(10-abs(s)*3)*(1-u)**.7),P.murk,1)}
 if(a>=0){hit(b,f,px,hy-46,a,P.hexv,74,9771,24);wave(b,px,hy+7,92,P.hexv,a,.42,.27);for(let i=0;i<9;i++){const v=(i-4)*26;drop(i%2?f:b,px+v*a*1.3,hy-40-(86+i%3*32)*a+410*a*a,.8,P.murk,1-S((a-.32)/.16))}blight(b,f,px,hy,t,S((a-.02)/.16)*fade(a,.66,.22),out((a+.02)/.3))}
});
basic('暗黑法師',(b,f,{a,t,px,hy,d})=>{ // 黑曜吞光：漆黑日核懸起，金色光紋一縷縷被吸入後爆開
 const q=S((a+.1)/.1)**1.5,k=vis(a,.0),X=lerp(px+d*68,px+d*2,q),Y=lerp(hy-70,hy-52,q),R=16*S((a+.25)/.08);if(k>.08){halo(b,X,Y,38,P.jin,k*.8);for(let i=0;i<9;i++){const h=mod(t*2.6+i/9,1),m=i/9*TAU+h*1.8,r=R+42*(1-h);tube(i%2?f:b,u=>{const n=m-u*.55,g=r+u*13;return [X+cos(n)*g,Y+sin(n)*g]},u=>max(.7,3.4*sin(u*PI)),P.jin,k*S(h*5))}shape(f,X,Y,[-R-7,-R-7,R+7,R+7],0,(u,v)=>{const e=hypot(u,v),n=noise(floor(atan2(v,u)*9)+60,floor(t*14)*5);return e<R-2.4?(hypot(u+R*.36,v+R*.36)<R*.2?P.murk[4]:P.murk[1]):e<R?P.jin[6]:e<R+1+n*5?P.jin[4]:0},P.murk[0],k);if(q>0)trail(b,X,Y,px+d*70,hy-72,13,P.murk,k*q,t)}
 if(a>=0){hit(b,f,px,hy-52,a,P.jin,46,9781,16);const e=out(a/.26),z=1-S((a-.14)/.2);for(let i=0;i<8;i++){const m=i/8*TAU+a*2;tube(i%2?f:b,u=>{const r=10+(30+i%2*13)*e*(1-u*.6);return [px+cos(m+u*.4)*r,hy-52+sin(m+u*.4)*r]},u=>max(.7,5*(1-u)*S(a/.05)),i%2?P.jin:P.murk,z*S(a/.04))}wave(b,px,hy+6,54,P.murk,a,.34,.28)}
});

// ======== 鬼影刺客 ========
add('normal-26','8,16,20',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 鬼影絕殺：兩道鬼影左右夾攻交錯而過，本體自上方瞬落刺下
 for(const s of [-1,1]){const at=s<0?-.42:-.28,h=a-at,q=S((h+.24)/.4),k=S((h+.36)/.1)*(1-S((h-.12)/.16)),x=px+s*lerp(92,-72,q),y=hy-34;if(k>.08){for(let i=1;i<4;i++)if(q>.02&&q<.98)ghostly(b,x+s*i*21,y+i,1.08-i*.1,k*(.7-i*.16),P.spect,t+i,s*.3);ghostly(s>0?f:b,x,y,1.18,k,P.spect,t,-s*.32);dagger(f,x-s*34,y-10,38,-s*PI/2,k,P.spect,1.2)}if(h>=0&&h<.4){gash(f,px,hy-50+s*7,58,8,s*.3,0,out(h/.08),P.spect,1-S((h-.16)/.2),false);hit(b,f,px,hy-50,h,P.spect,34,9791+s,8)}}
 const v=S((a+.24)/.1)*(1-S((a-.02)/.05)),T=hy-150;if(v>.08){halo(b,px,T,40,P.hexv,v);ghostly(b,px,T+10,1.1,v,P.murk,t,0)}
 const q=S((a+.09)/.09)**1.8,z=S((a+.18)/.06)*(1-S((a-.18)/.18));if(z>.08){const y=lerp(T+24,hy-34,q);if(q>.03)for(const s of [-1,0,1])trail(b,px+s*8,y-20,px+s*10,T,s?6:14,s?P.spect:P.hexv,z*(1-S(a/.16)),t+s);dagger(f,px,y,70,PI,z,P.scrap,1.6)}
 if(a>=0){hit(b,f,px,hy-42,a,P.spect,84,9795,30);for(let i=0;i<6;i++){const s=(i-2.5)/2.5;lick(i%2?f:b,px+s*46,hy+7,(54-abs(s)*22)*out(a/.12),9,s*.45,t+i,P.spect,fade(a,.2,.24))}cracks(b,px,hy+8,56,out(a/.1),fade(a,.34,.24),9796,P.hexv);wave(b,px,hy+7,100,P.spect,a,.42,.27)}
});
const visage=(g,x,y,s,k,t,p)=>shape(g,x,y,[-19*s,-22*s,19*s,30*s],0,(u,v)=>{u/=s;v/=s;const A=abs(u);if(v>9){const w=15-(v-9)*.5;return A>w||v>14+7*noise(u*.7+50,floor(t*10)*3)+(1-A/15)*9?0:p[v>18?3:4]}if(hypot(u/16,(v+3)/17)>1)return 0;if(abs(v+4+A*-.34)<3.4-(A-7)**2*.12&&A>2.6)return p[0];if(hypot(u/(6.4-(v-6)*.3),(v-6.4)/3.4)<1&&v>4.6)return p[0];return p[hypot(u/16,(v+3)/17)>.86?6:u+v<-6?5:4]},p[0],k);
basic('鬼影刺客',(b,f,{a,t,px,hy,d})=>{ // 鬼影折步：兩張鬼面錯位閃現，窄刃自背側無聲刺入
 for(let i=0;i<2;i++){const h=a+.23-i*.085,k=S(h/.03)*(1-S((h-.12)/.13)),x=px+d*(i?46:86)+d*-14*S(h/.2),y=hy-(i?74:46);if(h>0&&k>.08){for(let j=1;j<3;j++)visage(b,x+d*j*13,y+j*3,1-j*.12,k*(.62-j*.2),t+j,P.geist||P.spect);visage(f,x,y,1.06,k,t,P.spect)}}
 const q=S((a+.09)/.09)**1.7,r=S((a-.07)/.16),k=S((a+.12)/.04)*(1-S((a-.16)/.14)),X=px-d*(lerp(64,-10,q)+r*26),Y=hy-52;if(k>.08){for(const s of [-1,1])tube(b,u=>[X-d*(24+u*50*q),Y+s*(3+u*5)],u=>max(.7,2.8*(1-u)),P.spect,k);dagger(f,X,Y,60,d*PI/2,k,P.scrap,.96)}
 if(a>=0){hit(b,f,px+d*4,Y,a,P.spect,42,9797,14);lens(f,px,Y,50,4,P.stone,a,.2,0);for(let i=0;i<4;i++)curl(i%2?f:b,px+[-20,17,-9,24][i]*(1+a*2),Y+[12,-14,-24,9][i]-a*26,.6,i%2?1:-1,P.spect,1-S((a-.18)/.18));wave(b,px,hy+6,54,P.spect,a,.34,.28)}
});

// ---- 接回怪物路由 ----
const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 空鞘本身就是反擊架勢，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{spark,glass,pawmark,nightEyes});
})(window);
