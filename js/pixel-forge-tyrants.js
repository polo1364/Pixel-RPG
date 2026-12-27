// 像素版特效 P19（二）：通用怪物與舊名錄的火、岩、雷、風與虛空，12 招技能與 12 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；火靈、獄火、鎮石、雷鎖與晶壁留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.pawmark)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,drop,trail,sweep,gash,curl,cloud,chain,burst,bluff,rampart,stoneFist,block,rift,pike,prism,xtal,wisp,spark}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),ang=(x,y)=>atan2(y,x),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL['region-'+id+'-skill']=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
P.volt=pal('141a50 2c44b0 4c80f0 7cc0fc b8e8ff ecfcff ffffff');
P.purge=pal('4c2408 9c5410 d89420 f8c840 fce87c fff8c4 ffffff');
P.zap=pal('240c4c 4c1c94 803cdc b070fc d8b0ff f4e4ff ffffff');
P.gale2=pal('0c3440 1c6470 40a0a0 80d0c4 bcf0dc ecfff4 ffffff');
P.voidr=pal('0c0418 240c40 501c7c 8c34b8 cc64e4 f0b0fc fff0ff');
// 折線電光：外層藍、內芯白，每秒換形十八次
const arcz=(g,x0,y0,x1,y1,w,p,k,s,t,amp=9)=>{const L=hypot(x1-x0,y1-y0);if(L<4||k<.08)return;const n=max(3,Math.round(L/13)),q=floor(t*18),nx=-(y1-y0)/L,ny=(x1-x0)/L,J=j=>j<=0||j>=n?0:(j%2?1:-1)*amp*(.25+.85*noise(j*37+s*13+q*7,s*29+q*3+j)),C=u=>{const v=u*n,i=min(n-1,floor(v)),o=lerp(J(i),J(i+1),v-i);return [lerp(x0,x1,u)+nx*o,lerp(y0,y1,u)+ny*o]};tube(g,C,u=>max(.8,w*.62*(1-u*.35)),[p[2],p[2],p[3],p[3],p[4],p[4],p[5]],k,p[1]);if(w>2.8)tube(g,C,u=>max(.6,w*.24*(1-u*.35)),[p[6],p[6],p[6],p[6],p[6],p[6],p[6]],k,p[5])};
// 落雷：自上劈下，帶兩道分岔
const strike=(b,f,x,y0,y1,w,p,k,s,t)=>{arcz(f,x+sin(s*2.1)*9,y0,x,y1,w,p,k,s,t,11);for(const c of [-1,1]){const u=c<0?.38:.62,X=x+sin(s*2.1)*9*(1-u),Y=lerp(y0,y1,u);arcz(b,X,Y,X+c*(16+w*2),Y+20+w*2,w*.42,p,k,s+c+3,t,6)}};

// ======== 火靈君主 ========
const kindle=(b,f,x,y,s,t,k,dx=0)=>{for(const [o,L,q] of [[-.3,.72,P.redsun],[.3,.72,P.redsun],[0,1,P.wick]])lick(b,x,y+4*s,44*s*L,11*s,o+dx,t+o*3,q,k);ball(f,x,y,10*s,P.wick,k);shape(f,x,y,[-8*s,-6*s,8*s,8*s],0,(u,v)=>{u/=s;v/=s;return hypot((abs(u)-3.6)/1.5,(v+.6)/2.3)<1?P.wick[0]:hypot(u/1.9,(v-4.4)/1.3)<1?P.wick[1]:0},0,k);for(const c of [-1,1])lick(f,x+c*9*s,y+5*s,12*s,3.6*s,c*1.1,t+c,P.wick,k)};
const kin=(b,f,px,hy,t,k,g=1)=>{for(let i=0;i<3;i++){const m=i/3*TAU+t*1.5,z=sin(m)>0;kindle(z?f:b,z?f:b,px+cos(m)*52*g,hy-(z?24:58)+sin(m)*10+sin(t*4+i*2)*4,.74*g,t+i,k,-cos(m+PI/2)*.3)}for(let i=0;i<5;i++){const h=mod(t*.7+i/5,1),m=i*2.4+t;lick(i%2?f:b,px+cos(m)*46,hy-h*64,10*(1-h)+3,3,0,t+i,P.wick,k*sin(h*PI))}};
add('elite-06','44,18,4',(b,f,{a,t,px,hy,held})=>{ // 火靈召來：三顆火種脹裂，孵出三隻火靈環繞護主
 if(held){halo(b,px,hy-42,52,P.wick,.3);kin(b,f,px,hy,t,1);return}
 const g=S((a+1.25)/.3);for(let i=0;i<3;i++){const at=-.5+i*.22,h=a-at,m=i/3*TAU+t*1.5,z=sin(m)>0,X=px+cos(m)*52,Y=hy-(z?24:58)+sin(m)*10,k=fade(a,.66,.22);if(h<0&&g>.05){const w=1+.16*sin(t*30)*S((h+.3)/.3);halo(b,X,Y,26,P.wick,g);shape(z?f:b,X,Y,[-15,-18,15,18],sin(t*26)*.14*S((h+.3)/.3),(u,v)=>{const e=hypot(u/(11.5*w*g),v/(15*w*g)+u*0);if(e>1)return 0;const c=abs(noise(u*1.6+i*40,v*1.6+9)-.5);return c<.03+.09*S((h+.5)/.5)?P.wick[5]:P.lava[e>.84?1:u+v<-6?3:2]},P.lava[0],1);lick(b,X,Y-9,20*g,6,0,t+i,P.wick,g)}else if(h>=0){const e=out(h/.2);kindle(z?f:b,z?f:b,X,Y-(1-e)*4,.74*lerp(1.7,1,S(h/.24))*e,t+i,k);if(h<.5){hit(b,f,X,Y,h,P.wick,44,9801+i,12);for(let j=0;j<6;j++){const n=j*2.4;shard(f,X+cos(n)*(9+92*h),Y+sin(n)*(9+70*h)+190*h*h,8,4.4,n+h*8,P.lava,1-S((h-.24)/.2),j,P.lava[0])}}}}
 if(a>=0){halo(b,px,hy-46,92,P.wick,1-S(a/.34));for(let i=0;i<10;i++){const m=i/10*TAU;lick(sin(m)>0?f:b,px+cos(m)*58,hy+7+sin(m)*14,(sin(m)>0?26:56)*out(a/.12),9,cos(m)*.2,t+i,i%2?P.wick:P.redsun,fade(a,.16,.26))}for(let i=0;i<2;i++)wave(b,px,hy+7,104-i*32,P.wick,a-i*.08,.44,.27)}
});
basic('火靈君主',(b,f,{a,t,px,hy,d})=>{ // 炎君擲槍：冠焰聚成金紅長槍，自高處直落刺入
 const g=S((a+.3)/.09),q=S((a+.12)/.12)**1.5,k=vis(a,.17),X=px+d*70,Y=hy-118,x=lerp(X,px-d*3,q),y=lerp(Y,hy-36,q),n=aim(px-X,hy-36-Y);if(k>.08){halo(b,x+d*20,y-30,44,P.wick,k*g);if(q<.2)for(let i=0;i<5;i++)lick(b,X+(i-2)*9+d*14,Y-10,(32-abs(i-2)*7)*g,7,(i-2)*.22,t+i,i%2?P.redsun:P.wick,k);if(q>.03&&a<.1)trail(b,x-sin(n)*46,y+cos(n)*46,x-sin(n)*46+d*60,y+cos(n)*46-70,11,P.wick,k*(1-S(a/.1)),t);pike(f,x,y,92*g+6,n,k,P.wick,1.05,P.redsun);for(let i=0;i<2;i++){const u=80+i*8,X1=x-sin(n)*u,Y1=y+cos(n)*u;lick(b,X1,Y1,28,8,n+PI+(i%2?.35:-.35),t+i,P.wick,k*g)}}
 if(a>=0){hit(b,f,px,hy-40,a,P.wick,46,9811,16);for(let i=0;i<5;i++)lick(i%2?f:b,px+(i-2)*12,hy+7,(36-abs(i-2)*8)*out(a/.08),7,(i-2)*.2,t+i,P.redsun,1-S((a-.18)/.18));wave(b,px,hy+6,56,P.wick,a,.34,.28)}
});

// ======== 烈焰狂徒 ========
const emberglaive=(g,b,x,y,L,an,m,t,k)=>{const c=cos(an),s=sin(an);for(let i=0;i<7;i++){const v=L*(.12+i*.13),u=-m*L*.03;lick(b,x+c*u+s*v,y+s*u-c*v,38+i%2*9,10,an-m*(.42+.12*sin(t*9+i)),t+i,i%2?P.redsun:P.wick,k)}shape(g,x,y,[-L*.3,-L-2,L*.3,24],an,(u,v)=>{u*=m;if(v>4)return abs(u)<2.8&&v<22?P.lacq[mod(v+u,6)<2?2:4]:0;if(v>0)return abs(u)<10?P.jin[v<2?5:3]:0;const e=-v/L;if(e>1)return 0;const bk=-L*.07-(e>.5?L*.02:0),ed=L*(.09+.06*e)-(e>.82?(e-.82)*L*1.05:0);if(u<bk||u>ed)return 0;if(u>ed-2.4)return P.wick[6];if(u>ed-L*.05)return P.wick[4];if(abs(u-bk-L*.075-2.4*sin(v*.24))<1.5)return P.wick[4];return P.basalt[u<bk+2.6?4:mod(v+u*.7,19)<1.8?1:2]},P.basalt[0],k)};
add('elite-03','44,14,4',(b,f,{a,t,px,hy,d})=>{ // 狂焰斬：持焰大刀踏前斜劈，餘火沿刃迸開
 const w=S((a+.62)/.28),q=S((a+.14)/.16)**1.7,n=lerp(lerp(.5,-.85,w),2.05,q),k=S((a+.68)/.12)*(1-S((a-.12)/.15)),X=px+d*58,Y=hy-48,an=-d*n;if(k>.08){if(q>.03){sweep(b,X,Y,116,44,-.85,n,-d,P.wick,k,1,4);sweep(b,X,Y,94,17,-.7,n,-d,P.redsun,k,1,9)}emberglaive(f,b,X,Y,98,an,-d,t,k);if(q<.03)dust(b,X+d*10,hy+7,28,9,a+.56,9821,.45)}
 if(a>=0){hit(b,f,px,hy-46,a,P.wick,90,9822,36);gash(f,px-d*5,hy-46,68,15,d>0?PI-.82:.82,0,out(a/.09),P.lava,fade(a,.24,.26),false);for(let i=0;i<9;i++){const u=(i/8-.5)*2,X1=px-d*5+u*54*-d*-1*(d>0?-1:1)*0+u*46,Y1=hy-46+u*-d*-44*-1*(d>0?1:1);lick(i%2?f:b,X1,lerp(hy-12,hy-80,(d>0?u:-u)*.5+.5),(34+i%3*9)*(1-S((a-.1)/.36)),8,u*.3,t+i,i%2?P.wick:P.redsun,fade(a,.28,.24))}cracks(b,px-d*10,hy+8,64,out(a/.1),fade(a,.38,.24),9823,P.lava);wave(b,px,hy+7,106,P.wick,a,.44,.27)}
});
basic('烈焰狂徒',(b,f,{a,t,px,hy,d})=>{ // 狂焰撩刀：厚背彎刀從下往上撩起，刃背拖出火舌
 const q=S((a+.14)/.18)**1.3,n=lerp(2.5,.02,q),k=vis(a,.12),X=px+d*50,Y=hy-46;if(k>.08){if(q>.04){sweep(b,X,Y,82,24,n,2.5,-d,P.redsun,k,1,5)}emberglaive(f,b,X,Y,70,-d*n,d,t,k)}
 if(a>=0){hit(b,f,px,hy-52,a,P.wick,46,9831,18);gash(f,px-d*2,hy-52,44,7,d>0?1.05:PI-1.05,0,out(a/.08),P.wick,1-S((a-.16)/.18),false);for(let i=0;i<4;i++)lick(i%2?f:b,px+(i-1.5)*11,hy-52-a*90,26,6,-d*.3,t+i,P.redsun,1-S((a-.16)/.2));wave(b,px,hy+6,54,P.wick,a,.34,.28)}
});

// ======== 煉獄魔君 ========
const perdition=(b,f,px,hy,t,k,g=1)=>{shape(b,px,hy+8,[-54,-13,54,13],0,(u,v)=>{const e=hypot(u/50,v/11)+.08*sin(atan2(v*4,u)*7);return e>1?0:abs(noise(u*.9+40,v*2+t*3)-.5)<.1?P.lava[5]:P.lava[e>.8?3:1]},P.lava[0],k*g);for(let i=0;i<11;i++){const m=i/11*TAU+.15,z=sin(m)>.05;lick(z?f:b,px+cos(m)*44,hy+8+sin(m)*10,(z?21:47)*g*(.85+.25*sin(t*5+i*1.9)),z?7:10,cos(m)*.16,t+i,i%3===1?P.wick:P.hellf,k)}for(let i=0;i<5;i++){const h=mod(t*.65+i/5,1);ball(i%2?f:b,px+[-30,18,34,-14,4][i]+sin(h*6+i)*5,hy-8-h*76,2.7,P.wick,k*sin(h*PI))}};
add('elite-13','46,10,4',(b,f,{a,t,px,hy,d,held})=>{ // 煉獄焚城：烽火沿三座城樓逐一點燃，城樓崩落後遍地獄火
 if(held){halo(b,px,hy-20,54,P.hellf,.35);perdition(b,f,px,hy,t,1);return}
 for(let i=0;i<3;i++){const X=px+d*[64,0,-58][i],W=[16,21,16][i],H=[72,100,76][i],g=out((a+1.4-i*.08)/.34),on=S((a+.95-i*.24)/.2),h=a+.12-i*.05,z=1-S(h/.3);if(g<.05||z<.08)continue;const sink=h>0?h*h*330:0,Y=hy+2+(i===1?-6:4);if(h<.02){rampart(b,X,Y,W,H*g,1,i+2);for(let j=0;j<2;j++)shape(b,X,Y-H*g*(.42+j*.3),[-5,-8,5,7],0,(u,v)=>abs(u)<3.6&&v<6&&v>-3-sqrt(max(0,14-u*u))?(on>.3?P.wick[v<0?4:5]:P.granite[0]):0,P.granite[0],1);if(g<.97)dust(b,X,Y+4,28,9,.08+g*.24,9841+i,.5)}else for(let j=0;j<12;j++){const c=(j%3-1)*W*.7,r=j/3|0;rock(j%2?f:b,X+c*(1+h*3.4),Y-H*(.16+r*.26)+sink-(26+j%4*16)*h*3,7+j%3*2.4,h*7+j,j,P.granite,z,P.wick)}
  if(on>.05)for(let j=0;j<5;j++){const u=(j-2)/2;lick(b,X+u*W,Y-H*g*(h>0?max(.1,1-h*5):1)+5,(56-abs(u)*20)*on,11,u*.25+.12*sin(t*3),t+i+j,j%2?P.hellf:P.wick,z);if(j<3)lick(b,X+(j-1)*W*.9,Y-H*.35*g,30*on,7,(j-1)*.3,t+j+i,P.hellf,z*(h>0?0:1))}}
 if(a>=0){hit(b,f,px,hy-40,a,P.lava,92,9845,38);burst(b,f,px,hy-34,34,a,fade(a,.2,.24),9,P.lava,P.hellf,9);dust(b,px,hy+9,74,20,a,9846,.6);for(let i=0;i<2;i++)wave(b,px,hy+8,118-i*36,P.lava,a-i*.08,.46,.27);perdition(b,f,px,hy,t,S(a/.14)*fade(a,.66,.22),out(a/.2))}
});
basic('煉獄魔君',(b,f,{a,t,px,hy,d})=>{ // 獄焰飛輪：帶鋸齒的赤焰環刃翻滾飛來，削過目標迸出火星
 const q=S((a+.2)/.2)**1.2,r=S((a-.02)/.2),k=vis(a,.12),x=px+d*lerp(92,6,q)-d*r*34,y=hy-52-sin(q*PI)*16-r*14,R=25,n=-d*t*22;if(k>.08){for(let i=0;i<5;i++){const m=-d*.5+(i-2)*.5;lick(b,x+d*R*.7,y+(i-2)*9,(44-abs(i-2)*8)*S(q*4),9,d*1.45+(i-2)*.1,t+i,i%2?P.hellf:P.wick,k)}halo(b,x,y,40,P.hellf,k);shape(f,x,y,[-36,-36,36,36],n,(u,v)=>{const e=hypot(u,v),m=mod(atan2(v,u)/TAU*7,1),E=R+9*(1-m)**1.5;if(e>E||e<13)return 0;if(e>R)return m<.2?P.wick[6]:P.basalt[m<.5?4:3];if(e>R-3)return P.wick[5];if(e<15.4)return P.jin[u+v<0?5:3];return P.lava[mod(atan2(v,u)*3+e*.3,2)<.7?4:2]},P.lava[0],k)}
 if(a>=0){hit(b,f,px,hy-52,a,P.lava,46,9851,18);gash(f,px,hy-52,42,6,.16*d,0,out(a/.07),P.wick,1-S((a-.16)/.18),false);for(let i=0;i<10;i++){const m=(i/9-.5)*2.2,v=120+i%3*60;tube(i%2?f:b,u=>[px+d*cos(m)*(v*a-u*13),hy-52+sin(m)*(v*a-u*13)+170*a*a],u=>max(.6,2.3*(1-u)),P.wick,1-S((a-.16)/.2))}wave(b,px,hy+6,54,P.lava,a,.34,.28)}
});

// ======== 熔岩巨魔 ========
const lavafist=(g,x,y,s,an,k,t,p)=>shape(g,x,y,[-25*s,-26*s,25*s,30*s],an,(u,v)=>{u/=s;v/=s;let h=0,e=9;for(let i=0;i<4;i++){const c=hypot((u+15.5-i*10.2)/6.4,(v+11+abs(i-1.4)*1.6)/9.6);if(c<e){e=c;h=1}}const body=hypot(u/20,(v-4)/16.5),th=hypot((u-6-(v-3)*.35)/13,(v-3)/5.6);if(th<1)return th>.84?p[1]:p[v<1?4:3];if(e<1)return e>.84?(v>-14?P.wick[4+(v+t*16|0)%2]:p[1]):p[v<-15?4:v<-9?3:2];if(v>13&&v<28&&abs(u)<13-(v-13)*.12)return abs(noise(u*.8+50,v*.8+20)-.5)<.07?P.wick[5]:p[u<-4?4:u<5?3:2];if(body>1)return 0;return abs(noise(u*.7+90,v*.7+40)-.5)<.075?P.wick[5+(v+t*20|0)%2]:p[body>.88?2:u+v<-6?4:3]},p[0],k);
const magmaarm=(b,f,x,y,s,an,t,k,p=P.char)=>{const c=cos(an),n=sin(an),T=(u,v)=>[x+c*u*s-n*v*s,y+n*u*s+c*v*s];for(let i=0;i<7;i++){const [X,Y]=T((i-3)*7,10+abs(i-3)*-3);lick(b,X,Y,(78-abs(i-3)*11)*s,12*s,an+PI+(i-3)*.12,t+i,i%2?P.lava:P.wick,k)}lavafist(f,x,y,s,an,k,t,p)};
add('normal-28','44,16,4',(b,f,{a,t,px,hy,d})=>{ // 熔核重擊：熔核裹住巨拳，平平一記橫擊，岩漿四濺
 const c=S((a+.9)/.45),q=S((a+.2)/.2)**1.8,r=S((a-.06)/.2),k=S((a+.95)/.14)*(1-S((a-.16)/.16)),x=px+d*(lerp(98+10*S((a+.4)/.2),20,q)+r*20),y=hy-48,s=lerp(.6,1.36,c);if(k>.08){halo(b,x,y,64*c,P.lava,k);if(q<.05)for(let i=0;i<9;i++){const h=mod(t*1.5+i/9,1),m=i*2.4;drop(i%2?f:b,x+cos(m)*62*(1-h),y+sin(m)*50*(1-h),.8,P.lava,k*S(h*5)*(1-S((h-.8)/.2)))}magmaarm(b,f,x,y,s,aim(-d,0),t,k);if(q>.05)for(let i=0;i<4;i++)trail(b,x+d*10,y+(i-1.5)*15,x+d*(40+52*q),y+(i-1.5)*21,10,i%2?P.lava:P.wick,k*(1-r),t+i)}
 if(a>=0){hit(b,f,px+d*2,hy-48,a,P.lava,96,9861,40);for(let i=0;i<13;i++){const m=(i/12-.5)*2.5,v=150+i%4*46,X=px-d*cos(m)*(14+v*a),Y=hy-48+sin(m)*(12+v*a)+300*a*a;ball(i%2?f:b,X,Y,5.6-i%3,P.lava,fade(a,.3,.22));if(i%2)lick(b,X,Y,16,4.4,aim(d*cos(m),-sin(m)-a*2),t+i,P.wick,fade(a,.26,.2))}cracks(b,px,hy+8,66,out(a/.1),fade(a,.4,.24),9862,P.lava);chips(f,px,hy-46,a,12,9863,P.basalt,P.basalt[0],1.5);wave(b,px,hy+7,112,P.lava,a,.44,.27)}
});
basic('熔岩巨魔',(b,f,{a,t,px,hy,d})=>{ // 熔岩墜拳：岩漿裹拳自斜上方墜落，拳縫濺出赤金岩漿
 const q=S((a+.17)/.17)**1.8,k=vis(a,.14),x=lerp(px+d*66,px+d*4,q),y=lerp(hy-124,hy-60,q)-S((a-.05)/.15)*9;if(k>.08){if(q>.05)trail(b,x,y,px+d*74,hy-136,17,P.lava,k*(1-S(a/.12)),t);magmaarm(b,f,x,y,.92,aim(-d*62,64),t,k,P.basalt)}
 if(a>=0){hit(b,f,px,hy-46,a,P.lava,48,9871,18);for(let i=0;i<8;i++){const v=(i-3.5)*44;drop(i%2?f:b,px+v*a,hy-44-(94+i%3*34)*a+440*a*a,.8,P.lava,1-S((a-.24)/.14))}dust(b,px,hy+7,34,9,a,9872,.4);wave(b,px,hy+6,58,P.lava,a,.34,.28)}
});

// ======== 石靈守衛 ========
const tally=(g,x,y,s,k,lit=0)=>shape(g,x,y,[-8*s,-14*s,8*s,14*s],0,(u,v)=>{u/=s;v/=s;const A=abs(u);if(A>6.4||abs(v)>12.4)return 0;if(A>5||abs(v)>11)return P.jin[4];return A<1.1&&v>-9&&v<8||abs(v+5)<1&&A<3.6||abs(v)<1&&A<3||hypot(u,v-7)<2?P.redeye[lit?3:2]:P.paper?P.paper[5]:P.jin[5]},P.jin[0],k);
const pinned=(b,f,px,hy,t,k,g=1)=>{shape(b,px,hy+8,[-50,-13,50,13],0,(u,v)=>{const e=hypot(u/47,v/11.4),m=mod(atan2(v*4,u)*6/TAU+t*.06,1);return e>1?0:e>.88?P.jin[4]:e>.66&&m<.5?P.jin[m<.12?5:3]:0},P.jin[0],k*(.65+.35*sin(t*3)));for(let i=0;i<8;i++){const m=i/8*TAU+.39,z=sin(m)>0;bluff(z?f:b,px+cos(m)*38,hy+11+sin(m)*9,z?9:12,(z?15:36+i%2*9)*g,cos(m)*.14,i+3,k,P.granite)}if(g>.8)for(const s of [-1,1])tally(f,px+s*29,hy-3+sin(t*2+s)*1,.82,k,1)};
add('elite-08','24,22,12',(b,f,{a,t,px,hy,d,held})=>{ // 磐石鎮壓：山形巨印自高空沉降，落地後鎮石合圍鎖住身形
 if(held){pinned(b,f,px,hy,t,1);return}
 const g=S((a+1.05)/.35),q=S((a+.2)/.2)**2,k=g*(1-S((a-.08)/.1)),y=lerp(hy-128-4*sin(t*3),hy-30,q);if(k>.08){shape(b,px,hy+8,[-62,-15,62,15],0,(u,v)=>hypot(u/(lerp(24,56,q)),v/(lerp(6,13,q)))<1?P.basalt[0]:0,0,k);halo(b,px,y-26,66,P.jin,k*.8);bluff(f,px-25,y-14,19,37*g,-.05,5,k,P.granite,1);bluff(f,px+25,y-14,20,43*g,.04,8,k,P.granite,1);bluff(f,px,y-13,27,64*g,0,2,k,P.granite,1);block(f,px,y+9,47*g,20,7,k,P.granite,(u,v)=>{const A=abs(u);return A<33&&abs(v)<5.4&&(mod(A+2,11)<2.4||abs(abs(v)-3.6)<1.1&&mod(A,11)<8)?P.jin[a>-.24?6:4]:0});if(q>.03)for(let i=0;i<4;i++)tube(b,u=>[px+(i-1.5)*26,y-52-u*66*q],u=>max(.7,4*(1-u)),P.jin,k)}
 if(a>=0){hit(b,f,px,hy-30,a,P.jin,94,9881,34);for(let i=0;i<14;i++){const s=(i-6.5)/6.5,v=150+i%4*34;rock(i%2?f:b,px+s*(38+v*a),hy-10-(90+i%3*46)*a+440*a*a,5+i%3*2.4,a*9+i,i,P.granite,fade(a,.32,.2))}cracks(b,px,hy+8,76,out(a/.09),fade(a,.44,.24),9882,P.jin);dust(b,px,hy+8,78,20,a,9883,.6);for(let i=0;i<2;i++)wave(b,px,hy+8,116-i*36,P.terra,a-i*.07,.44,.27);pinned(b,f,px,hy,t,S((a-.06)/.08)*fade(a,.66,.22),out((a-.05)/.16))}
});
basic('石靈守衛',(b,f,{a,t,px,hy,d})=>{ // 石衛推壁：刻紋方盾從地面升起，整面往前一推
 const g=out((a+.25)/.09),q=S((a+.13)/.13)**1.7,r=S((a-.05)/.16),k=vis(a,.15),x=px+d*(lerp(78,31,q)+r*13);if(k>.08){for(let i=0;i<3;i++)if(q>.05)tube(b,u=>[x+d*(28+u*32*q),hy-18-i*24],u=>max(.7,3.4*(1-u)),P.fogs,k);shape(f,x,hy+8,[-26,-90,26,2],0,(u,v)=>{const H=84*g,V=-v,A=abs(u),W=24-1.4*noise(V*.4+30,9);if(V<-1||V>H-A*.55-2*noise(u*.6+60,3)||A>W)return 0;const D=H-A*.55-V;if(D<4||A>W-3)return P.granite[u<0||D<4?6:2];if(abs(noise(u*.5+20,V*.35+70)-.5)<.035)return P.granite[1];const z=mod(V-A*1.1+4,22);if(V>14&&D>12&&A<17&&z<3.4)return P.jin[a>-.04&&a<.14?6:4];return P.granite[u<-9?5:u<9?4:3]},P.granite[0],k);dust(b,x,hy+8,30,9,a+.25,9891,.42);for(let i=0;i<4;i++){const h=mod(t*3+i/4,1);rock(f,x+d*(8+h*16),hy+4-sin(h*PI)*13,2.8,h*8,i,P.granite,k*(1-h)*S(q*4))}}
 if(a>=0){hit(b,f,px+d*7,hy-44,a,P.jin,46,9892,14);chips(f,px+d*7,hy-44,a,11,9893,P.granite,P.granite[0],1.2);wave(b,px,hy+6,58,P.terra,a,.34,.28)}
});

// ======== 虛空行刑者 ========
const moonblade=(g,x,y,s,an,m,k,edge=P.voidr)=>shape(g,x,y,[-46*s,-62*s,46*s,62*s],an,(u,v)=>{u*=m/s;v/=s;const e=hypot(u+16,v),j=hypot(u+33,v*.93);if(e>54||j<55||u<-8&&0)return 0;return e>51.4?edge[6]:e>48?edge[5]:j<57.4?edge[4]:j<60?P.jet[4]:mod(v+u*.5,19)<2?edge[3]:P.jet[2]},P.jet[0],k);
add('elite-09','12,2,20',(b,f,{a,t,px,hy,d})=>{ // 虛空處決：空間直直撕開，兩輪異界刑刃自裂隙左右合剪
 const o=out((a+1)/.4)*(1-S((a-.2)/.24)),Y=hy-52;if(o>.06){halo(b,px,Y,72,P.voidr,o*.8);rift(b,px,Y,86*o,24*o*(1+.1*sin(t*13)),.05*sin(t*3),1,P.voidr);for(let i=0;i<10;i++){const h=mod(t*1.4+i/10,1),m=i*2.4,r=74*(1-h);if(a<0)tube(i%2?f:b,u=>[px+cos(m+u*.3)*(r+u*15),Y+sin(m+u*.3)*(r+u*15)],u=>max(.7,2.8*(1-u)),i%2?P.voidr:P.stone,o*S(h*5))}}
 const w=S((a+.62)/.24),c=S((a+.1)/.1)**1.7,r=S((a-.06)/.18),k=S((a+.62)/.12)*(1-S((a-.12)/.18));if(k>.08)for(const s of [-1,1]){const x=px+s*(lerp(lerp(12,66,w),-8,c)-r*22),y=Y+s*(c*6-r*9);for(let i=1;i<3;i++)if(c>.03&&c<1)moonblade(b,x+s*i*15,y,1,s*-.2,-s,k*(.5-i*.15));moonblade(s>0?f:b,x,y,1.06,s*lerp(-.5,.14,c),-s,k)}
 if(a>=0){hit(b,f,px,Y,a,P.voidr,90,9901,34);const z=fade(a,.18,.24);tube(f,u=>[px+sin(u*9)*2,Y-88+u*150*out(a/.06)],u=>max(.8,8*sin(u*PI)**.7),P.voidr,z);tube(f,u=>[px+sin(u*9)*2,Y-80+u*134*out(a/.06)],u=>max(.6,3*sin(u*PI)),P.stone,z);for(let i=0;i<12;i++){const m=i*2.4,e=out(a/.4);shard(i%2?f:b,px+cos(m)*(20+62*e),Y+sin(m)*(18+48*e),12+i%3*4,5,m+a*6,i%3?P.voidr:P.jet,fade(a,.22,.26),i,P.voidr[0])}wave(b,px,hy+7,104,P.voidr,a,.42,.27)}
});
basic('虛空行刑者',(b,f,{a,t,px,hy,d})=>{ // 虛空斷刑：黑紫裂隙張開，新月巨斧自裂隙中劈落
 const o=S((a+.25)/.07)*(1-S((a-.08)/.14)),X=px+d*60,Y=hy-94;if(o>.06)rift(b,X,Y,46*o,13*o,.12*d,1,P.voidr);
 const q=S((a+.13)/.14)**1.8,n=lerp(-.5,1.72,q),k=vis(a,.13),hx=px+d*66,y=hy-42,an=-d*n;if(k>.08){if(q>.04)sweep(b,hx,y,80,26,-.5,n,-d,P.voidr,k,1,7);shape(f,hx,y,[-40,-86,40,17],an,(u,v)=>{u*=-d;const A=abs(u);const e=hypot(u-2,v+62),j=hypot(u+15,v+62);if(u>1.8&&e<31&&j>27)return e>28?P.voidr[6]:e>25.4?P.voidr[5]:j<29?P.voidr[3]:P.jet[mod(v+90,13)<2?4:2];if(u<0&&u>-13&&abs(v+62)<(13+u)*.62)return P.jet[u<-7?5:3];if(hypot(u,v+62)<5)return P.voidr[u+v<-62?6:4];return A<2.7&&v>-74&&v<16?P.legn[mod(v+u,11)<2?2:u<0?4:3]:0},P.jet[0],k)}
 if(a>=0){hit(b,f,px,hy-44,a,P.voidr,46,9911,16);gash(f,px-d*3,hy-46,46,7,PI/2-d*.18,0,out(a/.08),P.voidr,1-S((a-.16)/.18),true);for(let i=0;i<5;i++)shard(f,px+(i-2)*(9+42*a),hy-38-(60+i%2*40)*a+250*a*a,10,4,a*8+i,P.voidr,1-S((a-.2)/.17),i,P.voidr[0]);wave(b,px,hy+6,56,P.voidr,a,.34,.28)}
});

// ======== 雷電追蹤者 ========
const fetters=(b,f,px,hy,t,k)=>{for(let j=0;j<2;j++){const Y=hy-2-j*13,R=27-j*5,C=u=>{const m=u*TAU+t*(j?-2:1.6),e=R+(noise(floor(u*22)+j*30,floor(t*14)*3)-.5)*8;return [px+cos(m)*e,Y+sin(m)*e*.28,sin(m)>0]};ribbon(b,f,C,0,1,4.4,tint(P.volt,k),44);ribbon(b,f,u=>{const [x,y,z]=C(u);return [x,y,z]},0,1,1.6,tint([P.volt[4],P.volt[5],P.volt[5],P.volt[6],P.volt[6],P.volt[6],P.volt[6]],k),44)}for(const s of [-1,1])chain(s>0?f:b,px+s*22,hy-2,px+s*44,hy+11,5,P.iron,k,.8);for(let i=0;i<3;i++){const h=mod(t*1.6+i/3,1);if(h<.4)arcz(f,px+[-25,7,24][i],hy,px+[-34,12,33][i],hy-24,2.6,P.volt,k,i,t,5)}};
add('elite-01','10,16,44',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 追魂雷鏈：雷鏈折轉三次追上目標，在腳踝扣成電環
 if(held){halo(b,px,hy-8,36,P.volt,.45);fetters(b,f,px,hy,t,1);return}
 const N=[[sx-d*26,sy-54],[lerp(sx,px,.3),lerp(sy,hy,.3)-112],[lerp(sx,px,.55),lerp(sy,hy,.55)-8],[px+d*34,hy-96],[px,hy-8]],q=S((a+.62)/.62)*4,k=S((a+.8)/.14)*(1-S((a-.1)/.2));if(k>.08){for(let i=0;i<4;i++){const e=clamp(q-i);if(e<.03)continue;const [x0,y0]=N[i],[x1,y1]=N[i+1],x=lerp(x0,x1,e),y=lerp(y0,y1,e);chain(b,x0,y0,x,y,3,P.iron,k,1.05);arcz(f,x0,y0,x,y,4.4,P.volt,k,i+2,t,10);if(q>i+.98&&i<3){star(f,x1,y1,24+5*sin(t*30),P.volt,4);halo(b,x1,y1,30,P.volt,k)}if(e<1){halo(b,x,y,32,P.volt,k);ball(f,x,y,7,P.volt,k)}}const [X,Y]=N[0];ball(f,X,Y,7+2*sin(t*31),P.volt,k);halo(b,X,Y,34,P.volt,k)}
 if(a>=0){hit(b,f,px,hy-32,a,P.volt,80,9921,30);for(let i=0;i<7;i++){const m=i/7*TAU+.3,e=out(a/.12);arcz(i%2?f:b,px+cos(m)*8,hy-36+sin(m)*8,px+cos(m)*(24+42*e),hy-36+sin(m)*(20+34*e),3.4,P.volt,fade(a,.18,.22),i+9,t,9)}wave(b,px,hy+7,98,P.volt,a,.42,.27);fetters(b,f,px,hy,t,S((a-.04)/.12)*fade(a,.66,.22))}
});
basic('雷電追蹤者',(b,f,{a,t,px,hy,d})=>{ // 追雷鎖跡：三枚雷標逐一亮起，折線雷光循著標記追擊
 const N=[[92,-54],[70,-94],[42,-26],[0,-54]],q=S((a+.13)/.13)*3,k=vis(a,.1);if(k>.08){for(let i=1;i<4;i++){const g=S((a+.27-i*.035)/.05),[X,Y]=N[i],x=px+d*X,y=hy+Y,r=(i===3?17:12)*lerp(1.7,1,g);if(g<.05)continue;for(let j=0;j<4;j++){const m=j/4*TAU+PI/4+(1-g)*2;tube(f,u=>{const n=m+(u-.5)*.9;return [x+cos(n)*r,y+sin(n)*r]},()=>1.8,P.volt,k*g)}gem(b,x,y,.42,P.volt,k*g)}for(let i=0;i<3;i++){const e=clamp(q-i);if(e>.03)arcz(f,px+d*N[i][0],hy+N[i][1],px+d*lerp(N[i][0],N[i+1][0],e),hy+lerp(N[i][1],N[i+1][1],e),5,P.volt,k,i+4,t,8)}}
 if(a>=0){hit(b,f,px,hy-54,a,P.volt,44,9931,16);for(let i=0;i<4;i++){const m=i/4*TAU+.6;arcz(f,px,hy-54,px+cos(m)*34,hy-54+sin(m)*30,2.8,P.volt,1-S((a-.12)/.16),i+7,t,7)}wave(b,px,hy+6,54,P.volt,a,.34,.28)}
});

// ======== 雷電魔王 ========
const stormcage=(b,f,px,hy,t,k,g=1)=>{for(let i=0;i<9;i++){const m=i/9*TAU+.18,z=sin(m)>.12,x=px+cos(m)*46,y=hy+8+sin(m)*11,H=(z?20:88)*g;arcz(z?f:b,x,y,px+cos(m)*(z?45:38),y-H,z?2.6:3.6,P.zap,k,i,t+i*.03,z?4:6);ball(z?f:b,x,y,3.4,P.jin,k)}ribbon(b,b,u=>{const m=PI+u*PI;return [px+cos(m)*39,hy-80+sin(m)*8,false]},0,g,3.6,tint(P.zap,k),40);ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*46,hy+8+sin(m)*11,sin(m)>0]},0,g,3,tint(P.zap,k*.9),50)};
add('elite-14','18,8,44',(b,f,{a,t,px,hy,held})=>{ // 九霄雷獄：九道雷柱自天頂依序垂落，電索相連鎖成牢籠
 if(held){halo(b,px,hy-40,54,P.zap,.35);stormcage(b,f,px,hy,t,1);return}
 const c=S((a+1.15)/.35)*(1-S((a-.14)/.24));if(c>.08)for(let i=0;i<5;i++)cloud(i%2?f:b,px+(i-2)*29+sin(t+i)*2,hy-158+abs(i-2)*5+i%2*5,.98*c,c,i+21,P.gloam||P.squall);
 for(let i=0;i<9;i++){const at=-.64+i*.07,h=a-at,m=(i*4%9)/9*TAU+.18,z=sin(m)>.12,x=px+cos(m)*46,y=hy+8+sin(m)*11,k=S(h/.015)*(1-S((h-.07)/.1));if(k>.08)strike(b,z?f:b,x,hy-150,y,5.6,P.zap,k,i,t);if(h>=0&&h<.45){hit(b,f,x,y-3,h,P.zap,30,9941+i,6);wave(b,x,y,28,P.zap,h,.3,.27)}if(h>.05&&a<.05)arcz(z?f:b,x,y,px+cos(m)*(z?45:38),y-(z?20:88)*S((h-.05)/.12),z?2.4:3.2,P.zap,1,i,t,5)}
 if(a>=0){const k=1-S((a-.08)/.12);if(k>.08)for(const o of [-9,0,9])arcz(f,px+o*2,hy-150,px+o*.4,hy-26,o?4:9,o?P.zap:P.purge,k,o+30,t,12);hit(b,f,px,hy-46,a,P.zap,92,9951,34);for(let i=0;i<2;i++)wave(b,px,hy+7,114-i*34,P.zap,a-i*.07,.44,.27);stormcage(b,f,px,hy,t,S((a-.02)/.08)*fade(a,.66,.22))}
});
basic('雷電魔王',(b,f,{a,t,px,hy,d})=>{ // 雷王貫鋒：金雷纏繞長鋒，螺旋電弧隨槍尖一齊突進
 const q=S((a+.14)/.14)**1.6,r=S((a-.06)/.16),k=vis(a,.14),x=px+d*(lerp(56,-13,q)+r*18),Y=hy-52;if(k>.08){halo(b,x+d*18,Y,36,P.purge,k*.8);pike(f,x,Y,92,-d*PI/2,k,P.purge,1.12,P.zap);for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*15+t*26+j*PI,R=(5+u*12)*(1+.2*sin(u*40+t*50));return [x+d*(4+u*70),Y+sin(m)*R,cos(m)>0]},0,1,j?2.6:4,tint(j?P.volt:P.purge,k),80);for(let i=0;i<3;i++)arcz(b,x+d*30*i,Y,x+d*(30*i+17),Y+(i%2?26:-26),2.4,P.purge,k,i+3,t,6)}
 if(a>=0){hit(b,f,px,Y,a,P.purge,46,9961,18);for(let i=0;i<5;i++){const m=(i-2)*.5;arcz(i%2?f:b,px-d*4,Y,px-d*cos(m)*48,Y+sin(m)*44,3,P.purge,1-S((a-.1)/.18),i+13,t,8)}wave(b,px,hy+6,56,P.purge,a,.34,.28)}
});

// ======== 雷電魔蜥 ========
const crackle=(b,f,px,hy,t,k)=>{for(let i=0;i<8;i++){const m=i/8*TAU+floor(t*5)*.7,z=sin(m)>0,h=mod(t*2.4+i*.37,1);if(h>.7)continue;arcz(z?f:b,px+cos(m)*18,hy+4+sin(m)*5,px+cos(m)*(33+i%3*5),hy-(z?5:22)+sin(m)*7,3,P.purge,k,i,t,6)}for(const s of [-1,1])tube(s>0?f:b,u=>{const m=u*PI*(s>0?1:-1);return [px+cos(m)*(24+2*sin(t*22+u*9)),hy+1+sin(m)*7]},()=>3.2,P.purge,k)};
add('normal-29','30,22,6',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 雷尾掃蕩：帶電節尾貼地橫掃，腳踝留下一圈電縛
 if(held){halo(b,px,hy-4,32,P.purge,.45);crackle(b,f,px,hy,t,1);return}
 const w=S((a+.75)/.35),q=S((a+.24)/.3)**1.2,k=S((a+.8)/.14)*(1-S((a-.18)/.18)),X=sx-d*36,Y=sy-24,Z=max(60,hypot(px-X,hy-Y)*1.04),T=atan2(hy-Y,abs(px-X))+lerp(-.42,.1,q)-(1-w)*.3;if(k>.08){const C=u=>{const n=T-.5*(1-u)*(1-q)+.12*sin(u*5-t*9)*(1-q),R=u*Z*(.35+.65*w);return [X-d*cos(n)*R,Y+sin(n)*R+sin(u*PI)*16*q]};for(let j=1;j<4;j++)if(q>.04&&q<.99)tube(b,u=>{const e=.55+u*.45,n=T-j*.075,R=e*Z;return [X-d*cos(n)*R,Y+sin(n)*R+sin(e*PI)*16*q]},u=>max(.7,(7-j*1.7)*sin(u*PI)),P.purge,k*(1-j*.22));tube(b,u=>C(u*.62),u=>9*(1-u*.4)*min(1,.3+u*5),P.chert,k);tube(f,u=>C(.6+u*.4),u=>5.6*(1-u)**.7+1.4,P.chert,k);for(let i=2;i<17;i++){const u=i/17.5,[x,y]=C(u),[x1,y1]=C(u+.03),n=aim(x1-x,y1-y),R=u<.6?9*(1-u*.645):5.6*(1-(u-.6)/.4)**.7+1.4;shape(u<.6?b:f,x,y,[-R-1,-3,R+1,3],n,(U,V)=>abs(U)<R*.92&&abs(V-abs(U)*.2)<1.5?P.purge[abs(U)<R*.4?6:4]:0,0,k);if(i<16)shard(b,x,y-R*.6,12-u*5,4,.2*d,P.purge,k,i,P.chert[0])}const [x,y]=C(1);halo(b,x,y,30,P.purge,k*w);star(f,x,y,(18+5*sin(t*28))*w,P.purge,3);for(let i=0;i<3;i++){const [x0,y0]=C(.35+i*.25);arcz(f,x0,y0,x0+sin(i*3+floor(t*9))*24,y0-26,2.6,P.purge,k*w,i,t,6)}if(q>.1)dust(b,x,y+8,24,7,.05+q*.2,9971,.45)}
 if(a>=0){hit(b,f,px,hy-14,a,P.purge,78,9972,28);for(let i=0;i<8;i++){const s=(i-3.5)/3.5;arcz(i%2?f:b,px+s*14,hy+2,px+s*(34+50*out(a/.14)),hy-(42-abs(s)*22),3.4,P.purge,fade(a,.16,.22),i+5,t,8)}cracks(b,px,hy+8,60,out(a/.1),fade(a,.34,.24),9973,P.purge);wave(b,px,hy+7,102,P.purge,a,.42,.27);crackle(b,f,px,hy,t,S((a-.06)/.12)*fade(a,.66,.22))}
});
basic('雷電魔蜥',(b,f,{a,t,px,hy,d})=>{ // 雷蜥吐信：長舌帶電彈出，末端分岔放出雙脈電擊
 const q=S((a+.18)/.15)**1.2,r=S((a-.06)/.16),e=q*(1-r),k=vis(a,.19)*S(e*5),X=px+d*92,Y=hy-46,C=u=>[X-d*u*72*e,Y-sin(u*PI)*13*(1-q)-sin(u*8-t*24)*3*u-u*4];if(k>.08){tube(f,C,u=>7-u*3,P.tongue,k);tube(f,u=>{const [x,y]=C(u);return [x,y-1]},u=>max(.7,2-u),[...P.tongue.slice(3),P.tongue[6],P.tongue[6],P.tongue[6]],k);const [x,y]=C(1);for(const s of [-1,1]){tube(f,u=>[x-d*u*24*S(e*2),y+s*sin(u*1.7)*15],u=>max(.8,3.9*(1-u*.8)),P.tongue,k);if(q>.6)arcz(f,x-d*22,y+s*15,px-d*8,Y+s*24,3.4,P.purge,k*(1-r),s+3,t,8)}for(let i=0;i<3;i++){const u=mod(t*4+i/3,1),[x1,y1]=C(u);star(f,x1,y1,13,P.purge,2)}halo(b,x,y,26,P.purge,k)}
 const c=S((a+.29)/.06)*(1-S((a+.1)/.05));if(c>.08){halo(b,X,Y,34,P.purge,c);for(let i=0;i<4;i++)arcz(f,X,Y,X+cos(i*1.6+t*9)*24,Y+sin(i*1.6+t*9)*22,3.2,P.purge,c,i+8,t,6);ball(f,X,Y,7,P.purge,c)}
 if(a>=0){for(const s of [-1,1])hit(b,f,px-d*2,Y+s*18,a,P.purge,30,9981+s,8);wave(b,px,hy+6,54,P.purge,a,.34,.28);arcz(f,px,Y-20,px,Y+22,3,P.purge,1-S((a-.12)/.18),4,t,9)}
});

// ======== 雷霆執法者 ========
add('elite-10','34,28,10',(b,f,{a,t,px,hy})=>{ // 天律雷罰：天門在雲端推開，金色律令亮起，引落一道主雷
 const g=S((a+1.2)/.35),o=S((a+.8)/.42),k=g*(1-S((a-.2)/.28)),Y=hy-128;if(k>.08){for(let i=0;i<4;i++)cloud(b,px+(i-1.5)*41,Y+16+abs(i-1.5)*3,.92*g,k,i+31,P.sky);halo(b,px,Y-18,72,P.purge,k*o);shape(b,px,Y,[-52,-62,52,8],0,(u,v)=>{const A=abs(u);if(v>4)return 0;if(v<-44){const e=(v+58)/14;return e<0?0:A<34+e*12-(v<-50?0:0)?P.jin[v>-47?2:mod(u+60,8)<1.6?2:v<-54?6:4]:0}if(A>34)return A<42?P.jin[A<36||A>40?2:v<-38||v>-2?6:4]:0;const p=34*(1-o*.86),D=34-A;if(D<p){const w=34-p;const x=A-w;return x<1.6?P.jin[6]:hypot(mod(x,9)-4.5,mod(v+90,10)-5)<1.8?P.jin[5]:P.lacq[x<4?4:3]}return P.purge[A<13?6:A<24?5:4]},P.jin[0],k);const s=S((a+.5)/.18)*(1-S((a+.02)/.05));if(s>.08){halo(b,px,hy-108,34,P.purge,s);shape(f,px,hy-108,[-15*s,-24,15*s,24],0,(u,v)=>{u/=s;const A=abs(u);if(A>13||abs(v)>21)return 0;if(A>11||abs(v)>19)return P.jin[u+v<0?5:3];const L=mod(v+20,8);return L<2.2&&A<8-(floor((v+20)/8)%2)*3||A<1.2?P.purge[a>-.2?6:2]:P.jin[2]},P.jin[0],1)}}
 for(let i=0;i<4;i++){const h=a+.34-i*.08,z=S(h/.015)*(1-S((h-.05)/.08));if(z>.08)strike(b,b,px+[-52,50,-34,36][i],Y+6,hy+6,3.4,P.purge,z,i+3,t);if(h>=0)hit(b,f,px+[-52,50,-34,36][i],hy+3,h,P.purge,24,9991+i,5)}
 if(a>=-.03){const z=S((a+.03)/.02)*(1-S((a-.16)/.18));if(z>.08){shape(b,px,Y-4,[-26,0,26,hy+10-Y],0,(u,v)=>{const W=(13+5*S((v-70)/50)+3*(noise(floor(v/5)*7,floor(t*18)*5)-.5))*z,A=abs(u);return A>W?0:P.purge[A<W*.42?6:A<W*.68?5:A<W*.88?4:3]},P.purge[1],z);strike(b,f,px,Y,hy+4,9,P.purge,z,17,t)}}
 if(a>=0){hit(b,f,px,hy-40,a,P.purge,96,9996,38);cracks(b,px,hy+8,72,out(a/.08),fade(a,.4,.24),9997,P.purge);for(let i=0;i<8;i++){const m=i/8*TAU;arcz(i%2?f:b,px,hy+6,px+cos(m)*76*out(a/.12),hy+6+sin(m)*19,3,P.purge,fade(a,.16,.2),i+40,t,6)}for(let i=0;i<2;i++)wave(b,px,hy+7,118-i*36,P.purge,a-i*.07,.44,.27)}
});
basic('雷霆執法者',(b,f,{a,t,px,hy,d})=>{ // 雷律裁決：金秤往罪者一側傾落，秤盤引下一道青白刑雷
 const g=S((a+.25)/.05),q=S((a+.15)/.13),k=vis(a,.13),X=px+d*38,Y=hy-122,n=.34*q+(a>0?.05*sin(a*50)*(1-S(a/.3)):0),W=38;if(k>.08){halo(b,X,Y,34,P.jin,k*.7);tube(b,u=>[X,Y-9+u*24],()=>3,P.jin,k);gem(f,X,Y-8,.5,P.volt,k);tube(f,u=>{const v=(u-.5)*2*W;return [X-d*v,Y+v*sin(n)+abs(v)*-.03]},u=>3.8-abs(u-.5)*2,P.jin,k*g);for(const s of [-1,1]){const x=X-d*s*W,y=Y+s*W*sin(n);for(const c of [-1,1])tube(s>0?f:b,u=>[x+c*u*12,y+u*20],()=>1.4,P.jin,k);shape(s>0?f:b,x,y+20,[-16,-2,16,10],0,(u,v)=>{const e=abs(u)/15;return e>1||v<-1||v>8*sqrt(1-e*e)?0:v<1?P.jin[6]:P.jin[u<0?5:3]},P.jin[0],k);if(s>0)star(f,x,y+18,16*q,P.volt,3)}}
 const z=S((a+.03)/.02)*(1-S((a-.1)/.14));if(z>.08)strike(b,f,px,Y+36,hy-30,6.4,P.volt,z,5,t);
 if(a>=0){hit(b,f,px,hy-46,a,P.volt,46,10001,16);wave(b,px,hy+6,56,P.volt,a,.34,.28)}
});

// ======== 靈石守護者 ========
const bastion=(b,f,px,hy,t,k,G)=>{for(let i=0;i<9;i++){const m=i/9*TAU+PI/2+.35,z=sin(m)>.1,g=G(i),x=px+cos(m)*56,y=hy+9+sin(m)*12,H=(z?27+i%2*7:80+i%3*13)*g;if(H<5)continue;prism(z?f:b,x,y,H,z?9.5:12,k,i%3===1?P.ame:P.jadef);prism(z?f:b,x+(i%2?10:-10),y+2,H*.52,6.4,k,P.jadef);const s=mod(t*.6+i*.29,1);if(s<.3)spark(z?f:b,x-2,y-H*.7,16*sin(s/.3*PI),P.jadef,k)}};
add('elite-02','8,32,22',(b,f,{a,t,px,hy,held})=>{ // 靈晶壁壘：靈晶由低到高錯落升起，結成多面護牆
 if(held){halo(b,px,hy-40,62,P.jadef,.35+.1*sin(t*2.4));bastion(b,f,px,hy,t,1,()=>1);return}
 const k=fade(a,.66,.22);if(k<.08)return;const G=i=>{const h=a+1-(i*2%9)*.1;return h<=0?0:out(h/.16)*(1+.13*sin(min(1,h/.3)*PI))};halo(b,px,hy-40,70,P.jadef,k*S((a+1.1)/.4)*.7);bastion(b,f,px,hy,t,k,G);
 for(let i=0;i<9;i++){const h=a+1-(i*2%9)*.1,m=i/9*TAU+PI/2+.35;if(h>0&&h<.4){dust(b,px+cos(m)*56,hy+10+sin(m)*12,17,7,h,10010+i,.36);chips(f,px+cos(m)*56,hy+6+sin(m)*12,h,4,10020+i,P.jade,P.jade[0],.7)}}
 if(a>=0){for(let i=0;i<9;i++){const m=i/9*TAU+PI/2+.35,m1=(i+1)/9*TAU+PI/2+.35,z=sin((m+m1)/2)>.1;tube(z?f:b,u=>[px+lerp(cos(m),cos(m1),u)*56,hy+9+lerp(sin(m),sin(m1),u)*12-(z?20:62)],()=>2.8,P.jadef,1-S((a-.24)/.24))}halo(b,px,hy-46,104,P.jadef,1-S(a/.34));for(let i=0;i<2;i++)wave(b,px,hy+8,112-i*34,P.jadef,a-i*.09,.44,.27)}
},'shield');
basic('靈石守護者',(b,f,{a,t,px,hy,d})=>{ // 靈石鳴陣：三枚玉石懸成三角，玉心共鳴後射出一道青光
 const k=vis(a,.13),X=px+d*74,Y=hy-56,g=out((a+.25)/.08),n0=t*2.2,N=[0,1,2].map(i=>{const m=n0+i*TAU/3;return [X+cos(m)*29*g,Y+sin(m)*29*g]});if(k>.08){for(let i=0;i<3;i++){const [x,y]=N[i],[x1,y1]=N[(i+1)%3],on=S((a+.21-i*.025)/.03);tube(b,u=>[lerp(x,x1,u*on),lerp(y,y1,u*on)],()=>1.2,P.jadef,k,P.jadef[3]);halo(b,x,y,20,P.jadef,k*on);gem(f,x,y,1.05,P.jadef,k,sin(t*3+i)*.2)}ball(f,X,Y,7*S((a+.15)/.07),P.jadef,k)}
 const q=S((a+.07)/.07),z=S((a+.07)/.02)*(1-S((a-.12)/.13));if(z>.08){tube(f,u=>[lerp(X,px-d*4,u*q),lerp(Y,hy-50,u*q)],u=>7+1.6*sin(u*20-t*40),P.jadef,z);tube(f,u=>[lerp(X,px-d*4,u*q),lerp(Y,hy-50,u*q)],()=>2.6,P.stone.map(()=>P.jadef[6]),z,P.jadef[5])}
 if(a>=0){hit(b,f,px,hy-50,a,P.jadef,46,10031,16);for(let i=0;i<3;i++){const e=out((a-i*.05)/.3),m0=i*2.1;if(a>i*.05)tube(i%2?b:f,u=>{const m=m0+u*4.4;return [px+cos(m)*(10+30*e),hy-50+sin(m)*(9+26*e)]},u=>max(.7,3.4*sin(u*PI)),P.jadef,1-S((a-.16)/.2))}wave(b,px,hy+6,54,P.jadef,a,.34,.28)}
});

// ======== 風暴行者 ========
const windwheel=(g,x,y,s,an,k)=>shape(g,x,y,[-44*s,-44*s,44*s,44*s],an,(u,v)=>{u/=s;v/=s;const e=hypot(u,v);if(e>42)return 0;if(e<6.4)return P.jin[e<3?6:u+v<0?5:3];const m=mod(atan2(v,u)-e*.032,PI),w=.98*(1-(e/42))**.62+.03;if(m>w)return 0;return m<w*.2?P.gale2[6]:m<w*.45?P.gale2[5]:mod(e,11)<1.6?P.gale2[2]:m<w*.75?P.gale2[4]:P.gale2[3]},P.gale2[0],k);
add('elite-05','10,28,26',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 疾風迴刃：雙翼風刃旋切而出，斬過目標後繞弧回到手中
 const X=sx-d*24,Y=sy-52,go=clamp((a+.34)/.34),bk=clamp((a-.03)/.44),k=S((a+.85)/.14)*(1-S((a-.46)/.12)),C=u=>[lerp(X,px-d*30,u),lerp(Y,hy-46,u)-sin(u*PI)*34],R=u=>[lerp(px-d*30,X,u),lerp(hy-46,Y,u)+sin(u*PI)*(-78)],[x,y]=a<.03?C(S(go)):R(S(bk));if(k>.08){for(let i=1;i<10;i++){const u=a<.03?S(go)-i*.05:S(bk)-i*.05,[X1,Y1]=(a<.03?C:R)(max(0,u)),[X2,Y2]=(a<.03?C:R)(max(0,u-.05));if(u>0)tube(b,e=>[lerp(X1,X2,e),lerp(Y1,Y2,e)],()=>max(.8,11-i),i%2?P.gale2:P.fogs,k*(1-i*.09))}halo(b,x,y,48,P.gale2,k*.8);const s=lerp(.5,1.02,S((a+.8)/.35))*(1-.35*S(bk));windwheel(f,x,y,s,-d*t*27,k);for(let i=0;i<3;i++){const n=-d*t*20+i*TAU/3;tube(i%2?f:b,u=>{const m=n-d*-u*1.5;return [x+cos(m)*(48+i*3)*s,y+sin(m)*(48+i*3)*s*.9]},u=>max(.7,3.2*sin(u*PI)),P.gale2,k)}}
 if(a>=0){hit(b,f,px,hy-48,a,P.gale2,82,10041,28);for(let i=0;i<4;i++){const h=a-i*.035;if(h>0)gash(i%2?f:b,px,hy-66+i*13,56-i%2*12,8,(i%2?.22:-.22)*d,0,out(h/.08),P.gale2,1-S((h-.18)/.2),false)}for(let i=0;i<5;i++)curl(i%2?f:b,px+(i-2)*(22+40*a),hy-8-i%2*24-a*20,.95,i<2?-1:1,P.gale2,fade(a,.24,.24));wave(b,px,hy+7,98,P.gale2,a,.42,.27)}
});
basic('風暴行者',(b,f,{a,t,px,hy,d})=>{ // 風扇捲雲：摺扇急展一搧，三道白浪貼地翻捲過去
 const o=S((a+.25)/.09),w=S((a+.15)/.1),k=vis(a,.05),X=px+d*88,Y=hy-28,an=-d*lerp(-.12,.72,w);if(k>.08)shape(f,X,Y,[-60,-60,60,16],an,(u,v)=>{const e=hypot(u,v),m=atan2(u,-v),W=1.12*o;if(e<5)return P.jin[u+v<0?5:3];if(e>56||abs(m)>W)return 0;const n=mod(m/W*5+.5,1),i=floor(m/W*5+.5);if(e<22)return abs(n-.5)<.2?P.lacq[4]:0;if(e>53)return P.jin[5];if(abs(n-.5)<4/e/W*.35*5*.3)return P.lacq[3];const c=sin(m*9+e*.16);return abs(e-40-4*c)<1.6||abs(e-31-3*c)<1.3?P.gale2[3]:P.gale2[n<.5?6:5]},P.gale2[0],k);
 for(let i=0;i<3;i++){const h=a+.13-i*.035,q=S(h/.15),z=S(h/.03)*(1-S((h-.17)/.18));if(z>.08&&h>0){const x=px+d*lerp(72,-10+i*7,q),y=hy-8-i*24+4*sin(t*9+i);curl(i%2?b:f,x,y,1.25-i*.14,-d,i===1?P.gale2:P.fogs,z);tube(b,u=>[x+d*(12+u*50),y+17-u*4+sin(u*7+t*12+i)*3],u=>max(.7,6*(1-u)),i===1?P.gale2:P.fogs,z)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.gale2,44,10051,12);for(let i=0;i<4;i++)cloud(i%2?f:b,px+(i-1.5)*(17+70*a),hy-4-i%2*8,.42*(1-a),1-S((a-.16)/.2),i+41,P.fogs);wave(b,px,hy+6,56,P.gale2,a,.34,.28)}
});

// ---- 接回怪物路由 ----
const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 晶壁本身就是護盾，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{arcz,strike,kindle,emberglaive,magmaarm,moonblade,windwheel});
})(window);
