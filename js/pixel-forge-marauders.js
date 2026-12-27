// 像素版特效 P18（二）：通用怪物與舊名錄的盜匪、刺客、箭手、術士與骸骨，11 招技能與 11 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；毒箭、減速印與骨枷留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.pincer)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,drop,trail,sweep,gash,cloud,curl,skull,bone,bird,burst,arrow,rampart,smog}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL[/^\d/.test(id)?'region-normal-'+id+'-skill':id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
P.fogs=pal('142028 2c4450 4c6c78 7c9ca4 a8c4c8 d0e4e4 f4fcfc');
P.hexv=pal('0c0818 241440 442870 7048a8 a47cd8 d4b8f4 f8f0ff');
P.bile=pal('0c1c04 20400c 3c7014 68a420 a0d438 d4f47c f8ffdc');
P.scrap=pal('100c0c 2c2628 504848 80787c b0a8ac d8d4d8 fcfcfc');
P.brut=pal('1c1004 442808 7c4c14 b47c28 e0ac4c f8d88c fffae0');
P.jet=pal('04040a 0c0c18 181828 2a2a40 44445e 70708c b4b4cc');
P.wick=pal('3c0c04 801c04 c84408 f48018 fcb83c fce488 fffce8');
P.legn=pal('1c1814 4c4438 847860 b4a888 d8d0b0 f0ecd8 fffff4');
// 厚背砍刀：刀背鐵環、刃口白線；原點在握把
const machete=(g,x,y,L,an,m,k)=>shape(g,x,y,[-L*.34,-L-2,L*.34,20],an,(u,v)=>{u*=m;if(v>4)return abs(u)<2.8&&v<18?P.ratty[mod(v,5)<2?2:4]:0;if(v>0)return abs(u)<8?P.brut[v<2?5:3]:0;const e=-v/L;if(e>1)return 0;const bk=-L*.075-L*.03*sin(e*3),ed=L*(.055+.17*sin(min(1,e*1.08)*PI*.62)),tip=e>.86?(e-.86)/.14*(ed-bk):0;if(u<bk+tip*.9||u>ed)return 0;for(let i=1;i<4;i++)if(hypot(u-bk-3.6,v+L*(.22+i*.17))<2.3)return P.scrap[0];if(u>ed-2.6)return P.scrap[6];if(u>ed-L*.06)return P.scrap[5];return P.scrap[u<bk+2.4?5:mod(v*1.1+u*.6,23)<1.6?2:3]},P.scrap[0],k);
// 短匕：尖在原點
const dagger=(g,x,y,L,an,k,p=P.scrap,z=1)=>shape(g,x,y,[-8*z,-1,8*z,L],an,(u,v)=>{const A=abs(u)/z,B=L*.62;if(v<0||v>L)return 0;if(v<B){const w=min(4.8,v/z*.42);return A>w?0:A<.8?p[6]:p[u<0?5:3]}if(v<B+4)return A<7?P.brut[u<0?5:3]:0;return v>L-4?A<3.4?P.brut[4]:0:A<2.2?P.ratty[mod(v,5)<2?2:3]:0},p[0],k);
// 霧團：貼地分層的橢圓霧，邊緣是雲朵弧
const fogbank=(g,x,y,W,H,k,t,seed,p=P.fogs)=>{if(k<.08)return;const n=max(2,Math.round(H/9));for(let i=n-1;i>=0;i--){const e=(i+.5)/n,L=W*(.62+.34*noise(i*7+seed*13,31))*(1-e*e*.55),X=x+(noise(i*11+seed*5,17)-.5)*W*.55+sin(t*1.6+i*1.9+seed)*6,Y=y-e*H+4;shape(g,X,Y,[-L-8,-8,L+8,8],0,(u,v)=>{const A=abs(u),c=(sin(u*.16+i*2+t*2)+sin(u*.07-i))*1.3,w=5.8*sqrt(max(0,1-(A/L)**4));if(A>L||v<-w+c||v>w*.75)return 0;return p[v<-w+c+2?6:v<0?5:v<w*.4?4:3]},p[2],k)}};

// ======== 山賊嘍囉 ========
add('05','34,24,10',(b,f,{a,t,px,hy,d})=>{ // 兇狠劈砍：厚背砍刀高舉過頂，順弧重重劈落
 const q=S((a+.15)/.17)**1.7,k=S((a+.62)/.12)*(1-S((a-.1)/.14)),X=px+d*64,Y=hy-42,w=S((a+.6)/.3),n=lerp(lerp(.2,-.62,w),1.78,q);if(k>.08){if(q>.03){sweep(b,X,Y,102,30,-.62,n,-d,P.brut,k,1,3);sweep(b,X,Y,88,12,-.5,n,-d,P.scrap,k,1,8)}machete(f,X,Y,92,-d*n,-d,k);if(q<.02&&w>.8)star(f,X+d*sin(.62)*70,Y-cos(.62)*70,18+5*sin(t*20),P.scrap,3)}
 if(a>=0){hit(b,f,px,hy-46,a,P.brut,82,9301,30);gash(f,px-d*4,hy-46,62,14,d>0?PI-.95:.95,0,out(a/.1),P.scrap,fade(a,.22,.24),false);gash(f,px-d*8,hy-42,46,7,d>0?PI-.95:.95,0,out(a/.12),P.crim,fade(a,.26,.24),false);cracks(b,px-d*12,hy+8,62,out(a/.1),fade(a,.36,.24),9302,P.terra);chips(f,px,hy-30,a,14,9303,P.scrap,P.scrap[0],1.4);dust(b,px,hy+8,56,12,a,9304,.5);wave(b,px,hy+7,98,P.brut,a,.42,.27)}
});
basic('山賊嘍囉',(b,f,{a,t,px,hy,d})=>{ // 山賊柄撞：反握短刀，刀柄銅環向前重重一頓
 const q=S((a+.13)/.13)**1.8,r=S((a-.05)/.16),k=vis(a,.13),x=px+d*(lerp(88,18,q)+r*16),y=hy-52;if(k>.08){for(let i=0;i<3;i++)tube(b,u=>[x+d*(34+u*(18+26*q)),y+(i-1)*9],u=>max(.7,2.8*(1-u)*S(q*4)),P.brut,k);shape(f,x+d*30,y,[-66,-13,66,13],0,(u,v)=>{const L=u*d;if(L<-4||L>62)return 0;if(L<0)return abs(v)<12?P.brut[v<0?5:3]:0;const lo=-7+max(0,L-44)*.75,hi=7.6-(L/62)**3*4;return v<lo||v>hi?0:P.scrap[v<lo+2.4?6:v>hi-2?2:v<0?5:4]},P.scrap[0],k);const R=6.6,w=.5*sin(t*30)*(1-q);tube(f,u=>{const m=u*TAU;return [x+d*4+cos(m)*R,y+sin(m)*R+w*4]},()=>3,P.brut,k);ball(f,x-d*6,y+w*4,3.6,P.brut,k);for(let i=0;i<3;i++)tube(f,u=>[x+d*(14+i*5.4),y-6+u*12],()=>2.8,P.ratty,k)}
 if(a>=0){hit(b,f,px,y,a,P.brut,44,9311,14);for(let i=0;i<2;i++){const e=out((a-i*.05)/.24);if(a>i*.05)tube(i?b:f,u=>{const m=(u-.5)*2.3;return [px-d*(4+cos(m)*(12+26*e)),y+sin(m)*(14+22*e)]},u=>max(.7,4.4*sin(u*PI)),P.brut,1-S((a-.14)/.22))}wave(b,px,hy+6,54,P.brut,a,.34,.28)}
});

// ======== 山野小妖 ========
add('04','20,8,36',(b,f,{a,t,px,hy,d})=>{ // 妖氣飛石：紫色妖氣托起四塊飛石，錯落砸下
 const T=[-.36,-.24,-.12,0],X1=[-30,28,-10,4],Y1=[-24,-32,-58,-40],v=S((a+1)/.25)*(1-S((a+.05)/.2));if(v>.08)for(let j=0;j<3;j++)ribbon(b,f,u=>{const m=u*5.4+t*3+j*TAU/3,r=58-u*18;return [px+cos(m)*r,hy+2-u*112+sin(m)*r*.36,sin(m)>0]},0,S((a+1)/.4),3.6,tint(P.hexv,v),72);
 for(let i=0;i<4;i++){const h=a-T[i],g=S((a+1-i*.08)/.34),q=S((h+.17)/.17)**1.8,n=i/4*TAU+t*1.7,R=[13,15,12,20][i],x0=px+cos(n)*50,y0=lerp(hy+4,hy-122+i%2*12,g)+sin(n)*11,x=lerp(x0,px+X1[i],q),y=lerp(y0,hy+Y1[i],q);if(g>.04&&h<0){halo(b,x,y,R*2,P.hexv,g);for(let j=0;j<2;j++)curl(b,x+(j?-1:1)*R*.8,y+R*.7,.7*g,j?-1:1,P.hexv,g);if(q>.05)trail(b,x,y,lerp(x,x0,.6),lerp(y,y0,.6)-20,R*.8,P.hexv,1,t+i);rock(f,x,y,R*g,t*3+i,i+2,P.chert,1,P.hexv)}
  if(h>=0){const x1=px+X1[i],y1=hy+Y1[i];hit(b,f,x1,y1,h,P.hexv,i===3?72:36,9321+i,i===3?24:9);for(let j=0;j<5+(i===3)*4;j++){const c=(j-2-(i===3)*2)*28;rock(j%2?f:b,x1+c*(h+.1)*1.5,y1-(80+j%3*42)*h+470*h*h,4.4+j%2*2,h*9+j,j,j%3?P.chert:P.granite,1-S((h-.3)/.18))}wave(b,x1,hy+7,i===3?100:44,P.hexv,h,.42,.27)}}
});
basic('山野小妖',(b,f,{a,t,px,hy,d})=>{ // 野妖戲火：妖氣盤成鬼臉，張口吐出一串碧色火星
 const g=S((a+.25)/.08),k=vis(a,.14),X=px+d*82,Y=hy-56+sin(t*7)*2;if(k>.08){for(let i=0;i<8;i++)lick(b,X+d*(i*5-12),Y+10-i%3*7,(46-abs(i-3)*3)*g,11,d*(.25+i*.11),t+i,i%3===1?P.fae:P.hexv,k);shape(f,X,Y,[-25,-27,25,26],0,(u,v)=>{const e=hypot(u/(20+2*sin(v*.4+t*9)),v/21);if(e>1)return 0;const A=abs(u);if(hypot(A-8,(v+5+A*.3)*1.4)<5)return hypot(A-7,v+3)<2?P.fae[6]:P.hexv[0];const m=hypot(u/10,(v-10)/(5.4+2*sin(t*24)));if(m<1)return v<8&&abs(A-5)<1.8?P.stone[6]:P.hexv[0];return P.hexv[e>.86?5:v<-8?4:u<-5?4:3]},P.hexv[0],k)}
 for(let i=0;i<5;i++){const h=a+.02-i*.02+(i===4?.06:0),q=clamp((h+.15)/.15),z=S((h+.15)/.02)*(1-S((h-.01)/.03));if(z>.08){const y1=hy-52+[8,-12,14,-6,0][i],x=lerp(X-d*14,px,q),y=lerp(Y+10,y1,q)-sin(q*PI)*(9+i%2*10);lick(b,x,y+2,20+i%2*6,6,d*1.35,t+i,P.fae,z);ball(f,x,y,4.4+i%2,P.fae,z)}if(h>=0){const y1=hy-52+[8,-12,14,-6,0][i];star(f,px+[-6,7,3,-9,0][i],y1,(i===4?26:17)*(1-S((h-.08)/.2)),P.fae,2.6)}}
 if(a>=0){hit(b,f,px,hy-52,a,P.fae,44,9331,16);for(let i=0;i<6;i++){const m=i*2.4;lick(i%2?f:b,px+cos(m)*(12+34*a),hy-46+sin(m)*17-a*50,14,4,0,t+i,P.fae,1-S((a-.2)/.17))}wave(b,px,hy+6,54,P.fae,a,.34,.28)}
});

// ======== 強弩盜匪 ========
const xbow=(g,x,y,d,s,pull,k)=>{if(k<.08)return;tube(g,u=>[x+d*(-22+u*70)*s,y+u*5*s],u=>(5-u*1.4)*s,P.ratty,k);tube(g,u=>[x+d*(-20+u*50)*s,y-3*s+u*3],()=>1.5*s,P.brut,k);for(const c of [-1,1]){tube(g,u=>[x+d*(-17+u*u*(11+pull*8))*s,y+c*u*(37-pull*5)*s],u=>(5.4-u*2.6)*s,P.chert,k);tube(g,u=>[x+d*lerp(-6+pull*8,-14+pull*30,u)*s,y+c*lerp((37-pull*5),0,u)*s],()=>1.2,P.legn,k)}ball(g,x+d*24*s,y+7*s,7.4*s,P.brut,k);shape(g,x+d*24*s,y+7*s,[-8*s,-8*s,8*s,8*s],pull*5,(u,v)=>{const e=hypot(u,v)/s;return e<2.2?P.brut[0]:e<5.4&&mod(atan2(v,u)*4/TAU,1)<.3?P.brut[1]:0},0,k)};
const heavybolt=(g,x,y,L,an,z,k)=>shape(g,x,y,[-9*z,-1,9*z,L],an,(u,v)=>{const A=abs(u)/z,V=v/z;if(v<0||v>L)return 0;if(V<13){const w=V<7?1.2+V*.86:7.2;return A>w?0:P.scrap[A<1?6:u<0?5:3]}if(V<17)return A<4.4?P.brut[u<0?5:3]:0;if(v>L-15*z)return A<7.4-(v<L-11*z?(L-11*z-v)/z*1.4:0)&&A>1.4?P.crim[mod(v+A*2,5)<1.5?2:u<0?5:4]:A<=1.4?P.ratty[4]:0;return A<2.4?P.ratty[u<-.6?5:u<.8?3:2]:0},P.scrap[0],k);
add('22','28,24,20',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 破城弩矢：棘輪張弩，重矢貫穿城磚後釘中目標
 const pull=S((a+.9)/.5)*(1-S((a+.2)/.03)),k=S((a+.98)/.12)*(1-S((a+.06)/.14)),X=sx-d*44,Y=sy-46;xbow(f,X,Y,d,1.15,pull,k);if(k>.08&&a<-.22)heavybolt(f,X-d*(26-pull*22),Y,60,-d*PI/2,1,k);if(a>-.9&&a<-.35&&mod(a,.1)<.04)star(f,X+d*28,Y+8,13,P.brut,2);
 const W=px+d*48,g=S((a+.85)/.3),wk=1-S((a-.02)/.03),br=a+.055;if(g>.05&&wk>.08&&br<0)rampart(b,W,hy+9,15,96*g,1,4);if(g>.05&&g<.98)dust(b,W,hy+9,27,8,.1+g*.2,9341,.5);
 const q=clamp((a+.2)/.2),z=S((a+.2)/.02)*fade(a,.42,.2);if(z>.08){const x=lerp(X-d*20,px-d*2,q),y=lerp(Y,hy-48,q),n=aim(px-X,hy-48-Y);if(a<.12)for(let i=0;i<3;i++)trail(b,x,y+(i-1)*5,lerp(x,X,.72*(1-S(a/.12))+.02),lerp(y,Y,.72)+(i-1)*12,8,i===1?P.brut:P.fogs,z*(1-S(a/.12)),t+i);heavybolt(f,x,y,72,n,1.25,z)}
 if(br>=0&&br<.7)for(let i=0;i<15;i++){const c=(i%5-2)*13,r=(i/5|0),vx=-d*(60+i%4*44),y=hy-22-r*28+c*.2;shape(i%2?f:b,W+vx*br+c*br*3,y-(70+i%3*50)*br+430*br*br,[-9,-6,9,6],br*(6+i%4*2)*(i%2?1:-1),(u,v)=>abs(u)>7.4||abs(v)>4.4?0:v<-2.8?P.granite[6]:u>5?P.granite[2]:P[i%3?'granite':'terra'][4],P.granite[0],1-S((br-.4)/.2))}
 if(a>=0){hit(b,f,px,hy-48,a,P.scrap,88,9342,32);for(let i=0;i<3;i++)lens(f,px+d*(10+i*17),hy-48,(40-i*8),5,P.brut,a-i*.03,.24,PI/2);dust(b,W,hy+9,56,17,a,9343,.6);wave(b,px,hy+7,98,P.brut,a,.42,.27)}
});
basic('強弩盜匪',(b,f,{a,t,px,hy,d})=>{ // 勁弩機發：棘輪拉緊弩臂，方頭重矢直貫而出
 const k=vis(a,.12),pull=S((a+.25)/.08)*(1-S((a+.12)/.02)),X=px+d*86,Y=hy-48;xbow(b,X,Y,d,.86,pull,k);const q=clamp((a+.12)/.12),z=S((a+.25)/.04)*(1-S((a-.22)/.14));if(z>.08){const x=a<-.12?X-d*(18-pull*17):lerp(X-d*18,px-d*3,q),y=Y;if(q>0&&a<.06)for(const s of [-1,0,1])tube(b,u=>[x+d*(30+u*46*q),y+s*6],u=>max(.7,(s?1.8:3.4)*(1-u)),P.fogs,z);heavybolt(f,x,y,52,-d*PI/2,1,z)}
 if(a>=0){hit(b,f,px,Y,a,P.scrap,46,9351,16);for(let i=0;i<2;i++)lens(f,px+d*(8+i*12),Y,26-i*6,4,P.brut,a-i*.03,.2,PI/2);chips(f,px,Y,a,8,9352,P.ratty,P.ratty[0],1);wave(b,px,hy+6,54,P.brut,a,.34,.28)}
});

// ======== 影殺刺客 ========
add('11','6,4,18',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 暗影突襲：刺客化影消失，背後裂開一隻暗影之眼，利刃自眼中斜刺
 const v=S((a+.92)/.1)*(1-S((a+.4)/.2));if(v>.08){for(let i=0;i<11;i++){const s=(i-5)/5,e=S((a+.92)/.3);lick(i%2?f:b,sx+s*38,sy+7+(1-abs(s))*5,(98-abs(s)*56+i%3*12)*e*(1-S((a+.55)/.35)*.6),15,s*.12,t+i,i%3?P.jet:P.hexv,v)}}
 const o=S((a+.42)/.2)*(1-S((a-.24)/.16)),X=px-d*44,Y=hy-66;if(o>.05){halo(b,X,Y,46,P.hexv,o*.8);shape(b,X,Y,[-40,-26,40,26],-d*.2,(u,v)=>{const e=abs(u)/38,h=23*o*(1-e**1.7);if(e>=1||abs(v)>h)return 0;const r=hypot(u,v);if(r<11*o)return abs(u)<2.6*(1-abs(v)/12)?P.stone[6]:r<8*o?P.hexv[4]:P.hexv[5];return abs(v)>h-2.6?P.hexv[5]:r<16?P.hexv[2]:P.jet[1]},P.jet[0],1);}
 const q=S((a+.1)/.1)**1.6,z=S((a+.13)/.03)*(1-S((a-.16)/.16));if(z>.08){const x=lerp(X,px+d*14,q),y=lerp(Y,hy-36,q),n=aim(px+d*14-X,hy-36-Y);trail(b,x,y,X,Y,12,P.hexv,z,t);dagger(f,x,y,66,n,z,P.scrap,1.5)}
 if(a>=0){hit(b,f,px,hy-46,a,P.hexv,78,9361,28);gash(f,px,hy-46,58,11,d>0?.52:PI-.52,0,out(a/.09),P.hexv,fade(a,.22,.22),true);for(let i=0;i<7;i++){const m=i*2.4,e=out(a/.4);tube(i%2?f:b,u=>[px+cos(m)*(12+44*e+u*16),hy-46+sin(m)*(10+34*e+u*9)+u*u*8],u=>max(.7,3.8*(1-u)),P.jet,fade(a,.24,.26))}wave(b,px,hy+7,92,P.hexv,a,.42,.27)}
});
basic('影殺刺客',(b,f,{a,t,px,hy,d})=>{ // 影殺擲匕：短匕翻轉穿過暗影，落點留下一縷黑綢
 const q=clamp((a+.2)/.2),k=vis(a,.02),X=px+d*92,Y=hy-62,x=lerp(X,px+d*4,q),y=lerp(Y,hy-50,q)-sin(q*PI)*15;if(k>.08){trail(b,x,y,lerp(x,X,.6),lerp(y,Y,.6)-8,13,P.jet,k,t);const n=-d*(t*28);dagger(f,x-sin(n)*-20*0+sin(n)*21,y-cos(n)*21,42,a>-.03?-d*PI/2:n,k,P.scrap,1.2)}
 const s=S(a/.08)*(1-S((a-.27)/.12));if(s>.08){dagger(f,px-d*5,hy-49,40,-d*(PI/2-.2),s,P.scrap,1.15);shape(b,px+d*30,hy-50,[-58,-26,58,34],0,(u,v)=>{const L=u*d;if(L<0||L>54)return 0;const e=L/54,c=sin(L*.13-t*11)*(1+e*7)+e*e*13,w=3+e*8;if(L>47-abs(v-c)*-.9+0&&abs(v-c)<w*.5)return 0;return abs(v-c)>w?0:P.jet[v-c<-w+2?6:mod(L*.5+(v-c),11)<2?4:v>c?2:3]},P.jet[0],s)}
 if(a>=0){hit(b,f,px,hy-50,a,P.hexv,44,9371,14);wave(b,px,hy+6,54,P.hexv,a,.34,.28)}
});

// ======== 暗影殺手 ========
add('18','4,2,14',(b,f,{a,t,px,hy,d})=>{ // 影蝕刃：彎刃劃出一輪月蝕，暗影向刃心塌縮後爆開
 const Y=hy-52,w=S((a+.8)/.42),c=S((a+.24)/.24)**1.6,k=S((a+.82)/.1)*(1-S((a-.02)/.06)),R=lerp(50,9,c);if(k>.08){halo(b,px,Y,R*1.9,P.hexv,k);shape(b,px,Y,[-R*1.5,-R*1.5,R*1.5,R*1.5],0,(u,v)=>{const e=hypot(u,v)/R,m=mod(atan2(v,u)+PI/2+(d>0?0:0),TAU)/TAU,on=d>0?1-m:m;if(e<.95)return hypot(u/R-d*(1-w)*2,v/R+(1-w)*.5)<.97?P.jet[e>.86?2:1]:e<.95&&w>.05?P.hexv[mod(u*.5+v*.8,17)<4?4:5]:0;if(on>w)return 0;const z=1.1+.22*noise(floor(atan2(v,u)*13)+90,floor(t*12)*9);return e<1.04?P.hexv[6]:e<z?P.hexv[e<1.12?5:3]:0},P.hexv[1],k);for(let i=0;i<8;i++){const h=mod(t*1.3+i/8,1),m=i/8*TAU+h*2.6;if(c>0||w>.9)tube(i%2?f:b,u=>{const r=R*(2.1-h*1.2)*(1-u*.16),n=m+u*.7;return [px+cos(n)*r,Y+sin(n)*r]},u=>max(.7,5*sin(u*PI)),i%2?P.hexv:P.jet,k*sin(h*PI))}
  const n=(d>0?-1:1)*w*TAU;if(w<1){const X=px+sin(n)*R*1.06,W=Y-cos(n)*R*1.06;shape(f,X,W,[-26,-26,26,26],n,(u,v)=>{u*=d>0?-1:1;const e=hypot(u,v),j=hypot(u-7,v-5);return e<24&&j>20.5?P.scrap[j<22.5?6:e>21?3:5]:0},P.scrap[0],k)}}
 if(a>=0){hit(b,f,px,Y,a,P.hexv,86,9381,32);const e=out(a/.26),z=fade(a,.2,.26);for(let i=0;i<3;i++)shape(i%2?f:b,px,Y,[-80,-80,80,80],i*2.1+a*4,(u,v)=>{const r=hypot(u,v),R=26+(42+i*5)*e,m=atan2(v,u);if(abs(m)>.95)return 0;const wd=9*(1-(m/.95)**2);return r<R&&r>R-wd?P[i===1?'jet':'hexv'][r>R-2?6:r>R-wd*.5?4:2]:0},P.jet[0],z);wave(b,px,hy+7,100,P.hexv,a,.44,.27)}
});
basic('暗影殺手',(b,f,{a,t,px,hy,d})=>{ // 暗影剪殺：兩把黑刃自上下交剪，刃口收出一線紫光
 const c=S((a+.1)/.1)**1.7,k=vis(a,.13),X=px+d*58,Y=hy-50;if(k>.08)for(const s of [-1,1]){const n=s*lerp(.98,.07,c);shape(s>0?f:b,X+d*4,Y+s*lerp(13,3,c),[-88,-30,88,30],d>0?n:-n,(u,v)=>{u*=d;v*=s*(d>0?1:1);const L=-u/84;if(u>0){if(u<4)return abs(v+3)<9?P.brut[u<2?5:3]:0;return u<30&&abs(v+3)<3.4?P.hexv[mod(u+v,6)<2?1:v<-3?4:3]:0}if(L>1)return 0;const w=10.5*(1-L)**.6,e=v;if(e>1.6||e<-w)return 0;return e>-1.6?P.hexv[c>.6?6:5]:e>-3.6?P.jet[5]:e<-w+2?P.jet[4]:P.jet[2]},P.jet[0],k);}
 const z=S((a+.02)/.04)*(1-S((a-.2)/.16));if(z>.08){tube(f,u=>[px+d*(50-u*104),Y+1],u=>max(.8,5*sin(u*PI)**.8),P.hexv,z);tube(f,u=>[px+d*(44-u*92),Y+1],u=>max(.6,1.8*sin(u*PI)),P.stone,z)}
 if(a>=0){hit(b,f,px,Y,a,P.hexv,46,9391,16);for(const s of [-1,1])for(let i=0;i<3;i++)shard(f,px+(i-1)*17,Y+s*(6+80*a),13,3.4,s>0?PI:0,P.hexv,1-S((a-.14)/.18),i,P.jet[0]);wave(b,px,hy+6,54,P.hexv,a,.34,.28)}
});

// ======== 流寇箭手 ========
const ang=(x,y)=>atan2(y,x);
add('06','14,26,44',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 穿雲箭：箭矢拋射鑽入雲層，破雲而下釘中目標
 const X=sx-d*26,Y=sy-52,T=hy-166,k=S((a+.95)/.2)*fade(a,.2,.3),mx=lerp(X,px,.5),hole=S((a+.3)/.1);if(k>.08){for(let i=0;i<5;i++){const s=(i-2),o=s===0?0:Math.sign(s)*hole*13;cloud(i%2?f:b,px+s*31+o+sin(t+i)*2,T+14+abs(s)*5+i%2*4,1.05-abs(s)*.13,k,i+3,P.fogs)}if(hole>0&&a<.3)for(let i=0;i<2;i++)tube(b,u=>{const m=u*TAU;return [px+cos(m)*(12+i*9)*hole,T+20+i*7+sin(m)*5]},()=>1.8,P.stone,k*(1-S((a-.05)/.2)))}
 const q0=clamp((a+.78)/.3);if(a>-.78&&a<-.44){const C=u=>[lerp(X,mx+d*20,u),lerp(Y,T-12,1-(1-u)**2)],[x,y]=C(q0),[x0,y0]=C(max(0,q0-.05));tube(b,u=>C(max(0,q0-u*.5)),u=>max(.7,5*(1-u)),P.fogs,1);arrow(f,x,y,50,ang(x-x0,y-y0||-.1),P.ratty,P.fae,1,1.35)}
 const q=S((a+.26)/.26)**1.3,z=S((a+.3)/.04)*fade(a,.4,.22);if(z>.08){const x=lerp(px+d*26,px,q),y=lerp(T+8,hy-44,q),n=ang(-d*26,hy-52-T);if(a<.1){trail(b,x,y,lerp(x,px+d*26,.94),T+10,17,P.fogs,z*(1-S(a/.1)),t);for(const s of [-1,1])ribbon(b,f,u=>{const m=u*9+t*20+(s>0?PI:0);return [lerp(x,px+d*26,u)+cos(m)*(6+u*8),lerp(y,T+10,u)+sin(m)*3,sin(m)>0]},0,1,3,tint(P.stone,z*(1-S(a/.1))),30)}arrow(f,x,y,62,n,P.ratty,P.fae,z,1.7)}
 if(a>=0){hit(b,f,px,hy-44,a,P.fogs,82,9401,30);for(let i=0;i<6;i++){const m=i/6*TAU+.4,e=out(a/.36);cloud(i%2?f:b,px+cos(m)*(18+46*e),hy+2+sin(m)*12,.42*(1-a*.8),fade(a,.24,.24),i+11,P.fogs)}for(let i=0;i<2;i++)wave(b,px,hy+7,106-i*32,P.fogs,a-i*.08,.44,.27)}
});
basic('流寇箭手',(b,f,{a,t,px,hy,d})=>{ // 流寇拋射：兩支羽箭高低錯開，自上方斜斜落下
 for(let i=0;i<2;i++){const h=a+(i?0:.07),q=clamp((h+.18)/.18)**1.2,k=S((h+.18)/.03)*(1-S((h-.3)/.1)),x1=px+(i?2:-13)*d,y1=hy-(i?56:30),x0=px+d*96,y0=hy-(i?152:122);if(k>.08){const x=lerp(x0,x1,q),y=lerp(y0,y1,q);if(h<.08)trail(b,x,y,lerp(x,x0,.55),lerp(y,y0,.55),8,P.fogs,k*(1-S(h/.08)),t+i);arrow(f,x,y,48,ang(x1-x0,y1-y0)+(h>0?sin(h*60)*.07*(1-S(h/.2)):0),P.ratty,i?P.fae:P.crim,k,1.3)}if(h>=0){hit(b,f,x1,y1,h,P.stone,i?42:26,9411+i,i?12:6);if(!i)dust(b,x1,hy+7,18,6,h,9413,.35)}}
 if(a>=0)wave(b,px,hy+6,54,P.fogs,a,.34,.28)
});

// ======== 迷霧箭手 ========
const venom=(b,f,px,hy,t,k)=>{for(let i=0;i<5;i++){const h=mod(t*.55+i*.21,1),x=px+[-15,9,-5,18,2][i],y=hy-70+h*56;tube(f,u=>[x+sin(u*5+i)*1.4,lerp(hy-72+i%2*8,y,u)],u=>1.1+.8*u,P.bile,k*(1-S((h-.75)/.25)));drop(f,x,y,.66,P.bile,k*(1-S((h-.8)/.2)))}for(let i=0;i<4;i++){const h=mod(t*.8+i/4,1);ball(i%2?f:b,px+[-22,16,-9,25][i]+sin(h*7+i)*3,hy-20-h*52,3.4*(1-h*.4),P.bile,k*sin(h*PI))}};
add('16','12,24,18',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 霧隱毒箭：毒箭自霧中現形，毒液順著衣襟往下滑
 if(held){halo(b,px,hy-40,42,P.bile,.35+.1*sin(t*4));venom(b,f,px,hy,t,1);return}
 const g=S((a+1)/.3),k=g*(1-S((a-.1)/.3));if(k>.08){for(let i=0;i<3;i++)fogbank(i%2?f:b,lerp(sx,px,i*.42)+sin(t+i)*5,lerp(sy,hy,i*.42)+9,62-i*6,(50-i*9)*g,k*.9,t,i*2);for(let i=0;i<4;i++)curl(b,lerp(sx-d*20,px+d*20,i/3),lerp(sy,hy,i/3)-34,.8*g,i%2?1:-1,P.fogs,k)}
 const q=S((a+.34)/.34)**1.2,z=S((a+.36)/.1)*fade(a,.3,.2);if(z>.08){const X=sx-d*34,Y=sy-48,x=lerp(X,px-d*2,q),y=lerp(Y,hy-52,q),n=ang(px-X,hy-52-Y);if(a<.08){const w=z*(1-S(a/.08));trail(b,x,y,lerp(x,X,.5),lerp(y,Y,.5),12,P.bile,w,t);for(let i=0;i<5;i++){const u=mod(t*3+i/5,1);drop(i%2?f:b,x+d*(14+u*44),y+u*u*26,.55,P.bile,w*(1-u))}for(let i=0;i<2;i++)tube(b,e=>{const m=e*TAU;return [x+d*(18+i*18)+cos(m)*4,y+sin(m)*(9+i*5)]},()=>1.9,P.fogs,w)}arrow(f,x,y,54,n,P.jet,P.bile,z,1.5);ball(f,x+d*4,y,4.6,P.bile,z)}
 if(a>=0){hit(b,f,px,hy-52,a,P.bile,68,9421,24);for(let i=0;i<9;i++){const v=(i-4)*30;drop(i%2?f:b,px+v*a,hy-52-(80+i%3*40)*a+420*a*a,.75,P.bile,1-S((a-.3)/.16))}wave(b,px,hy+7,86,P.bile,a,.42,.27);venom(b,f,px,hy,t,S((a-.12)/.2)*fade(a,.66,.22))}
});
basic('迷霧箭手',(b,f,{a,t,px,hy,d})=>{ // 霧中一矢：霧幕向兩側分開，白羽箭貼霧掠出
 const k=vis(a,.14),o=S((a+.18)/.12);for(const s of [-1,1]){fogbank(b,px+d*62+s*(5+o*32),hy+7,40-o*7,52,k,t,s+3);curl(b,px+d*62+s*(14+o*30),hy-44,.75,s,P.fogs,k)}
 const q=clamp((a+.13)/.13),z=S((a+.13)/.02)*(1-S((a-.24)/.13));if(z>.08){const x=lerp(px+d*98,px-d*2,q),y=hy-50;if(a<.06){trail(b,x,y,x+d*62*S(q*2),y,9,P.fogs,z*(1-S(a/.06)),t);for(let i=0;i<3;i++)curl(b,x+d*(22+i*17),y+(i%2?9:-9),.55,i%2?1:-1,P.fogs,z*(1-S(a/.06)))}arrow(f,x,y,52,d>0?PI:0,P.legn,P.stone,z,1.45)}
 if(a>=0){hit(b,f,px,hy-50,a,P.fogs,44,9431,14);for(let i=0;i<5;i++){const m=i*2.4;curl(i%2?f:b,px+cos(m)*(14+70*a),hy-48+sin(m)*(12+50*a),.6,i%2?1:-1,P.fogs,1-S((a-.18)/.18))}wave(b,px,hy+6,54,P.fogs,a,.34,.28)}
});

// ======== 火靈學徒 ========
add('12','44,18,4',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 聚火術：八縷火焰旋聚成火核，凝實後擲出爆開
 const X=sx-d*42,Y=sy-56,c=S((a+1.05)/.62),k=S((a+1.15)/.15)*(1-S((a+.02)/.03)),q=S((a+.28)/.28)**1.3,x=lerp(X,px,q),y=lerp(Y,hy-48,q)-sin(q*PI)*26,r=(4+15*c)*(1+.08*sin(t*21));
 if(k>.08){if(q<.05)for(let i=0;i<8;i++){const h=clamp(c*1.5-i*.06),R=62*(1-h),m=i/8*TAU+h*4+t*.6;if(h<1){const x0=X+cos(m)*R,y0=Y+sin(m)*R*.85;tube(i%2?f:b,u=>{const n=m-u*.8,Q=R+u*15;return [X+cos(n)*Q,Y+sin(n)*Q*.85]},u=>max(.8,6*(1-u)),i%2?P.wick:P.redsun,k);ball(f,x0,y0,4.6,P.wick,k)}}
  halo(b,x,y,r*2.6,P.wick,k);if(q>.03){for(const [o,L,w] of [[-.26,2.7,.8],[.26,2.7,.8],[0,4.2,1]])lick(b,x,y,r*L,r*w,aim(X-px,Y-(hy-48))+o,t+o*3,P.wick,k)}else for(let i=0;i<5;i++)lick(b,x+(i-2)*r*.42,y+r*.7,r*(3-abs(i-2)*.55)*c,r*.5,(i-2)*.16,t+i,i%2?P.redsun:P.wick,k);ball(f,x,y,r,P.wick,k)}
 if(a>=0){hit(b,f,px,hy-48,a,P.wick,94,9441,40);for(let i=0;i<13;i++){const s=(i-6)/6,g=out(a/.13);lick(abs(s)>.45&&i%2?f:b,px+s*62,hy+9+(i%2?5:-3),(104-abs(s)*58+noise(i*31,9)*32)*g,17-abs(s)*5,s*.34,t*1.3+i,i%3===1?P.redsun:P.wick,fade(a,.26,.28))}for(let i=0;i<8;i++){const m=i/8*TAU+.3,e=out(a/.46);ball(i%2?f:b,px+cos(m)*(20+72*e),hy-46+sin(m)*(16+50*e)+a*a*70,4.4*(1-a),P.wick,fade(a,.36,.24))}wave(b,px,hy+7,114,P.wick,a,.44,.27)}
});
basic('火靈學徒',(b,f,{a,t,px,hy,d})=>{ // 火靈彈燼：燈芯火旋成小火雀，擦過目標散成餘燼
 const g=S((a+.25)/.06),q=S((a+.18)/.22),k=vis(a,.02),X=px+d*88,Y=hy-52,C=u=>[lerp(X,px-d*24,u),lerp(Y,hy-58,u)+sin(u*PI)*16];if(k>.08){const [x,y]=C(q),[x0,y0]=C(max(0,q-.05));if(q<.12){for(let i=0;i<3;i++)lick(b,X+(i-1)*4,Y+9,(26-abs(i-1)*7)*g,6,(i-1)*.3,t+i,P.wick,k);tube(b,u=>[X,Y+9+u*17],()=>2,P.legn,k)}tube(b,u=>C(max(0,q-u*.42)),u=>max(.8,7*(1-u)),P.wick,k);for(let i=0;i<4;i++){const [X1,Y1]=C(max(0,q-.08-i*.08));lick(b,X1,Y1+3,15-i*2,4.4,d*.9,t+i,P.redsun,k)}halo(b,x,y,28,P.wick,k);bird(b,f,x,y,.62,atan2(y-y0,(x-x0)||-d*.01),sin(t*34),P.wick,k)}
 if(a>=0){hit(b,f,px,hy-54,a,P.wick,44,9451,18);const z=1-S((a-.24)/.14);for(let i=0;i<11;i++){const m=i*2.4,v=40+i%4*28;lick(i%2?f:b,px-d*8+cos(m)*(8+v*a),hy-54+sin(m)*(8+v*a*.8)+110*a*a,9+i%3*3,3,cos(m)*.5,t+i,i%3?P.wick:P.redsun,z)}wave(b,px,hy+6,54,P.wick,a,.34,.28)}
});

// ======== 重甲妖兵 ========
const bulwark=(g,x,y,s,sq,k,lit)=>shape(g,x,y,[-32*s*sq,-46*s,32*s*sq,48*s],0,(u,v)=>{u/=s*sq;v/=s;const A=abs(u),w=v<-34?29-(-34-v)*1.1:v>18?30-(v-18)**1.5*.17:30;if(A>w||v>45||v<-44)return 0;if(A>w-5||v<-39)return hypot(A-26,mod(v+60,20)-10)<2.4?P.jin[6]:P.jin[u+v<-8?5:u+v<22?4:2];const e=hypot(u,v*.86);if(e<9)return P.fae[lit?6:u+v<-3?5:3];if(e<12.4)return P.jin[u+v<0?5:3];if(A<2.4||abs(v)<2.4)return P.jin[4];return P.chert[mod(u*.9+v*1.5+90,18)<1.6?1:u+v<-10?4:3]},P.chert[0],k);
const brand=(b,f,px,hy,t,k)=>{const Y=hy+7;shape(b,px,Y,[-48,-14,48,14],0,(u,v)=>{const e=hypot(u,v*3.6),m=mod(atan2(v*3.6,u)*8/TAU+t*.12,1);return e>45?0:e>41?P.jin[4]:e>31&&m<.5?P.chert[m<.12?5:3]:e>28&&e<31?P.jin[3]:0},P.chert[0],k);for(let i=0;i<5;i++){const h=mod(t*.7+i*.21,1);shape(i%2?f:b,px+[-33,31,-20,22,40][i],hy-46+h*46,[-6,-9,6,9],0,(u,v)=>abs(u)<5.6&&abs(v-3+abs(u)*.95)<2.1?P.jin[u<0?5:3]:0,P.chert[0],k*sin(h*PI))}};
add('15','20,28,30',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 盾擊：巨盾整面推撞過來，腳邊留下沉重的減速印
 if(held){brand(b,f,px,hy,t,1);return}
 const q=S((a+.36)/.36)**1.7,k=S((a+.75)/.12)*(1-S((a-.16)/.18)),r=S((a-.03)/.2),x=lerp(sx-d*34,px+d*24,q)+d*r*16,y=lerp(sy-46,hy-46,q);if(k>.08){for(let i=0;i<4;i++)tube(b,u=>[x+d*(16+u*(22+60*S(q*3)*(1-r))),y-34+i*22],u=>max(.7,4.4*(1-u)*S(q*4)),P.fogs,k);halo(b,x,y,52,P.jin,k*.7);bulwark(f,x,y,1.14,.8,k,a>-.1&&a<.12)}
 if(a>=0){hit(b,f,px+d*4,hy-46,a,P.jin,80,9461,26);for(let i=0;i<3;i++){const h=a-i*.05,e=out(h/.3);if(h>0)tube(i%2?b:f,u=>{const m=(u-.5)*2.1;return [px-d*(cos(m)*(14+46*e)-8),hy-46+sin(m)*(34+30*e)]},u=>max(.8,7*sin(u*PI)),i%2?P.chert:P.jin,1-S((h-.14)/.24))}dust(b,px,hy+8,58,12,a,9462,.5);cracks(b,px,hy+8,54,out(a/.1),fade(a,.36,.24),9463,P.terra);wave(b,px,hy+7,98,P.jin,a,.42,.27);brand(b,f,px,hy,t,S((a-.2)/.2)*fade(a,.68,.2))}
});
basic('重甲妖兵',(b,f,{a,t,px,hy,d})=>{ // 重甲迎撞：層疊肩鎧前傾猛撞，鉚釘迸出火星
 const q=S((a+.16)/.16)**1.6,r=S((a-.05)/.16),k=vis(a,.14),x=px+d*(lerp(88,24,q)+r*12),y=hy-46;if(k>.08){for(let i=0;i<3;i++)tube(b,u=>[x+d*(34+u*34*q),y-14+i*18],u=>max(.7,3.4*(1-u)*S(q*4)),P.fogs,k);for(let i=3;i>=0;i--)shape(f,x+d*i*10,y+(i-1)*3*(1-q)+i*3,[-22,-32,22,32],-d*(.34-i*.05),(u,v)=>{u*=-d;const w=17*(1-(v/31)**2);if(abs(v)>30||u>w||u<w-(i?13:24))return 0;if(u>w-3)return P.jin[v<0?6:3];if(hypot(u-w+7,mod(v+40,15)-7.5)<2.3)return P.jin[a>-.02&&a<.12?6:5];return P.chert[v<-12?5:v<6?4:u<w-15?2:3]},P.chert[0],k)}
 if(a>=0){hit(b,f,px+d*4,y,a,P.jin,46,9471,14);for(let i=0;i<11;i++){const m=(i/10-.5)*2.6,v=130+i%3*70;tube(i%2?f:b,u=>[px+d*8-d*cos(m)*(v*a-u*12),y+sin(m)*(v*a-u*12)+150*a*a],u=>max(.6,2.2*(1-u)),P.wick,1-S((a-.16)/.2))}wave(b,px,hy+6,56,P.jin,a,.34,.28)}
});

// ======== 骨靈法師 ========
const yoke=(b,f,px,hy,t,k,g)=>{for(const s of [-1,1]){for(let i=0;i<3;i++){const y=hy-55+i*10+(1-g)*0,x=px+s*(19+i*1.6);bone(i%2?b:f,x,y+sin(t*2+i)*.8,17,3.2,PI/2+s*(.24-i*.2),k,P.legn)}tube(f,u=>[px+s*(26+sin(u*PI)*5),hy-59+u*30],()=>2.4,P.legn,k);for(let i=0;i<2;i++){const h=mod(t*.7+i*.5+(s>0?.25:0),1);lick(b,px+s*24,hy-38-h*20,15*(1-h),4,s*.3,t+i,P.hexv,k*sin(h*PI))}}bone(b,px,hy-65,54,3.6,PI/2+.04*sin(t*2),k,P.legn);skull(b,px,hy-75,.62,.2+.2*max(0,sin(t*3)),P.hexv,k,P.legn)};
add('19','16,8,28',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 亡骨詛咒：碎骨飛來貼上雙臂，扣成一副骨枷讓招式變重
 if(held){halo(b,px,hy-52,42,P.hexv,.32+.1*sin(t*3));yoke(b,f,px,hy,t,1,1);return}
 const c=S((a+1.15)/.4)*(1-S((a+.45)/.2));if(c>.08){for(let j=0;j<3;j++)ribbon(b,f,u=>{const m=u*5+t*4+j*2.1;return [sx+cos(m)*(44-u*18),sy+6-u*88+sin(m)*11,sin(m)>0]},0,1,4.6,tint(P.hexv,c),30)}
 for(let i=0;i<8;i++){const s=i%2?1:-1,at=-.3+i*.038,h=a-at,q=S((h+.5)/.5)**1.4,m=i/8*TAU+t*1.6,x0=sx-d*18+cos(m)*40,y0=sy-54+sin(m)*30,x1=px+s*(20+i%3*3),y1=hy-60+(i>>1)*9,k=S((h+.75)/.2)*(1-S((a-.02)/.08));if(k>.08){const x=lerp(x0,x1,q),y=lerp(y0,y1,q)-sin(q*PI)*(26+i*4);if(q>.02&&q<.99)tube(b,u=>[lerp(x,x0,u*.32),lerp(y,y0,u*.32)-sin(q*PI)*u*6],u=>max(.7,4*(1-u)),P.hexv,k);bone(i%2?f:b,x,y,17+i%3*4,3.3,t*9*(1-q)+i+q*PI/2,k,P.legn);if(h>=0&&h<.16)star(f,x1,y1,16*(1-h/.16),P.hexv,2)}}
 if(a>=0){hit(b,f,px,hy-54,a,P.hexv,68,9481,22);wave(b,px,hy+7,90,P.hexv,a,.42,.27);chips(f,px,hy-54,a,9,9482,P.legn,P.legn[0],.9);yoke(b,f,px,hy,t,S(a/.08)*fade(a,.66,.22),1)}
});
basic('骨靈法師',(b,f,{a,t,px,hy,d})=>{ // 骨杖引靈：杖頭骷髏燃起魂火，眼窩射出兩縷靈光
 const k=vis(a,.17),o=S((a+.25)/.1),X=px+d*82,Y=hy-68;if(k>.08){tube(b,u=>[X+d*u*9,Y+10+u*66],u=>3.6+sin(u*22)*.7,P.legn,k);for(const s of [-1,1])tube(b,u=>[X+s*(9+sin(u*PI*.8)*12),Y+4-u*27],u=>max(.9,4.6*(1-u)),P.legn,k);for(let i=0;i<5;i++)lick(b,X+(i-2)*6,Y-7,(32-abs(i-2)*7)*o,7,(i-2)*.2,t+i,P.hexv,k);halo(b,X,Y,38,P.hexv,k*o);skull(f,X,Y,1.12,.35*o,P.hexv,k,P.legn)}
 for(const s of [-1,1]){const h=a+(s>0?.02:0),q=S((h+.16)/.16),z=S((h+.16)/.03)*(1-S((h-.06)/.12)),C=u=>[lerp(X-d*5+s*5,px,u),lerp(Y,hy-52,u)+s*sin(u*PI)*27];if(z>.08){tube(s>0?f:b,u=>C(max(0,q-u*.66)),u=>max(.8,6*(1-u)),P.hexv,z);tube(f,u=>C(max(0,q-u*.4)),u=>max(.6,2.2*(1-u)),P.stone,z);const [x,y]=C(q);ball(f,x,y,5.4,P.hexv,z)}}
 if(a>=0){hit(b,f,px,hy-52,a,P.hexv,46,9491,16);for(let i=0;i<5;i++){const m=i*2.4+a*3;lick(i%2?f:b,px+cos(m)*(14+40*a),hy-44+sin(m)*14-a*40,20,5,0,t+i,P.hexv,1-S((a-.2)/.17))}wave(b,px,hy+6,54,P.hexv,a,.34,.28)}
});

// ======== 骷髏兵 ========
add('14','28,26,20',(b,f,{a,t,px,hy,d})=>{ // 亡骨斬：碎骨一節節接成白骨大劍，斜斜斬裂
 const X=px+d*66,Y=hy-44,q=S((a+.14)/.16)**1.6,n=lerp(-.52-.2*S((a+.4)/.2),1.8,q),k=S((a+1)/.1)*(1-S((a-.1)/.14)),c=cos(n),s=-d*sin(n);if(k>.08){if(q>.03)sweep(b,X,Y,112,28,-.72,n,-d,P.legn,k,1,6);for(let i=0;i<7;i++){const g=S((a+.95-i*.075)/.26),L=8+i*14.5,x1=X+s*L,y1=Y-c*L,m=i*2.4,x=lerp(X+cos(m)*76,x1,g),y=lerp(Y-34+sin(m)*56,y1,g),r=lerp(t*8+i,-d*n,g);if(i===0)bone(f,x,y,24,3.6,r,k,P.legn);else if(i<6){shape(f,x,y,[-12,-10,12,10],r,(u,v)=>{const A=abs(u),w=9.4-i*.7;if(A>w+(abs(v)>4?1.6:0)||abs(v)>8.6)return 0;if(A<1.8)return P.legn[abs(v)>6?2:5];if(A>w-1.8)return P.legn[u<0?6:4];return P.legn[mod(v*1.2+A*1.3,7)<1.4?2:u<0?5:3]},P.legn[0],k)}else shape(f,x,y,[-10,-28,10,10],r,(u,v)=>{const w=6.4*clamp((v+27)/30)**.8+(v>5?1.4:0);return abs(u)>w||v>8?0:abs(u)<1.2?P.legn[2]:P.legn[u<-w+2?6:u<0?5:3]},P.legn[0],k);if(g>.9&&g<1)star(f,x1,y1,13,P.hexv,2)}bone(f,X+s*4,Y-c*4,32,3.6,-d*n+PI/2,k*S((a+.7)/.2),P.legn)}
 if(a>=0){hit(b,f,px,hy-48,a,P.legn,82,9501,28);gash(f,px-d*3,hy-48,62,13,d>0?PI-.9:.9,0,out(a/.1),P.legn,fade(a,.22,.24),false);for(let i=0;i<9;i++){const m=i/9*TAU,v=80+i%3*40;bone(i%2?f:b,px+cos(m)*(14+v*a),hy-50+sin(m)*20-90*a+430*a*a,12+i%3*3,2.6,a*9+i,1-S((a-.32)/.2),P.legn)}cracks(b,px,hy+8,58,out(a/.1),fade(a,.34,.24),9502,P.hexv);wave(b,px,hy+7,96,P.legn,a,.42,.27)}
});
basic('骷髏兵',(b,f,{a,t,px,hy,d})=>{ // 骸兵突刺：枯骨手臂反腕送出一柄裂紋骨短劍
 const q=S((a+.14)/.14)**1.7,r=S((a-.06)/.16),k=vis(a,.14),x=px+d*(lerp(62,-7,q)+r*20),y=hy-50;if(k>.08){shape(f,x,y,[-62,-10,62,10],0,(u,v)=>{const L=u*d;if(L<0||L>44)return 0;const A=abs(v),w=L<9?L*.62:L<34?5.6-.6*sin(L*.5):0;if(L>=34)return A<8.4&&L<39?P.legn[v<0?5:3]:0;if(A>w)return 0;if(abs(v-sin(L*.8)*2)<.9&&L>8)return P.legn[1];return P.legn[A<1.2?6:v<0?5:3]},P.legn[0],k);bone(f,x+d*62,y+1,36,3.4,PI/2,k,P.legn);bone(b,x+d*64,y+7,34,2.6,PI/2+.06,k,P.legn);}
 if(a>=0){hit(b,f,px,y,a,P.legn,42,9511,14);lens(f,px-d*8,y,50,5,P.stone,a,.18,0);for(let i=0;i<6;i++)shard(i%2?f:b,px-d*(6+(70+i*22)*a),y+(i-2.5)*50*a+160*a*a,8+i%2*3,3,a*9+i,P.legn,1-S((a-.2)/.17),i,P.legn[0]);wave(b,px,hy+6,54,P.legn,a,.34,.28)}
});

// ---- 接回怪物路由 ----
const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
Object.assign(F.kit,{machete,dagger,fogbank,xbow,heavybolt,bulwark});
})(window);
