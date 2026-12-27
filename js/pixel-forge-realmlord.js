// 像素版特效 P20（三）：通用怪物與舊名錄的秘境之主，8 招技能與 1 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；護盾、增益、減益與控制留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.warboot)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,drop,trail,sweep,gash,curl,chain,burst,bluff,peak,xtal,rift,pike,jian,beam,eye,horn,jaws,ghostly,shade,wraithHand,scythe,trident,scimitar,broad,comber,talisman,scute,pillar,banner,dart,splash,plume,arcz,strike,spark,leaf,petal}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),ang=(x,y)=>atan2(y,x),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL[id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
P.cosm=pal('0c1040 1c2c80 3c5cd0 78a0f8 b4d0ff e8f4ff ffffff');
P.dan=pal('4c2004 984808 dc8414 fcb82c fcdc68 fff4b0 fffff0');
P.cinn=pal('08303c 0c5c6c 1c94a0 58ccc8 a8f0dc e4fff0 ffffff');

// 金丹：圓潤丹珠帶一道雲紋
const pill=(b,f,x,y,r,k,t,c=0)=>{halo(b,x,y,r*2.8,P.dan,k*(.6+.4*c));shape(f,x,y,[-r-1,-r-1,r+1,r+1],0,(u,v)=>{const e=hypot(u,v)/r;if(e>1)return 0;if(hypot(u+r*.36,v+r*.4)<r*.2)return P.dan[6];const n=mod(atan2(v,u)/TAU*2+e*1.1-t*.9,1);return e>.86?P.dan[2]:n<.24?P.dan[c>.5?6:5]:u+v<0?P.dan[4]:P.dan[3]},P.dan[0],k)};
// 星痕：主星加長尾
const comet=(b,f,x,y,x0,y0,r,k,t,p=P.cosm)=>{trail(b,x,y,x0,y0,r*1.5,p,k,t);halo(b,x,y,r*3,p,k);ball(f,x,y,r,p,k);star(f,x,y,r*2.7,p,3)};
add('boss-realm-01','8,12,44',(b,f,{a,t,px,hy,d})=>{ // 秘境星落：星幕開裂，七星斜墜，主星最後落地
 const g=out((a+1.1)/.35),k=S((a+1.1)/.12)*fade(a,.2,.28),T=hy-140;if(k>.08){shape(b,px+d*14,T,[-86,-21,86,21],-.06*d,(u,v)=>{const e=u/84;if(abs(e)>=1)return 0;const W=18*g*(1-e*e)*(.75+.5*noise(u*.3+80,3)),c=v-3*sin(u*.08);if(abs(c)>W)return 0;return abs(c)>W-2?P.cosm[6]:abs(c)>W-4?P.cosm[3]:noise(u*2.3+40,v*2.3+90)>.86?P.cosm[6]:noise(u*.4+t*3,v*.8)>.6?P.cosm[1]:P.cosm[0]},P.cosm[2],k);halo(b,px+d*14,T,84,P.cosm,k*.8)}
 for(let i=0;i<7;i++){const M=i===6,at=-.48+i*.08,h=a-at,q=S((h+.26)/.26)**1.5,z=S((h+.7)/.16)*(1-S(h/.03)),X0=px+d*(14+(i-3)*21),Y0=T+(i%2?4:-4),X=px+[-34,28,-16,40,-44,14,0][i],Y=hy-(M?40:[4,8,30,2,22,46][i]);if(z>.08){if(q<.02)star(f,X0,Y0,(M?20:12)*S((h+.7)/.2)+2*sin(t*20+i),P.cosm,3);else comet(b,f,lerp(X0+d*24,X,q),lerp(Y0,Y,q),lerp(X0+d*24,X,q*.45),lerp(Y0,Y,q*.45),M?11:6,z,t+i,M?P.dan:P.cosm)}if(h>=0&&h<.6){hit(b,f,X,Y,h,M?P.dan:P.cosm,M?98:36,9701+i,M?38:9);if(!M)wave(b,X,hy+7,34,P.cosm,h,.3,.27)}}
 if(a>=0){for(let i=0;i<10;i++){const m=i/10*TAU+.2,e=out(a/.4);spark(i%2?f:b,px+cos(m)*(20+70*e),hy-42+sin(m)*(18+46*e),15*fade(a,.24,.28),i%2?P.dan:P.cosm)}cracks(b,px,hy+8,78,out(a/.1),fade(a,.36,.24),9708,P.cosm);for(let i=0;i<2;i++)wave(b,px,hy+8,126-i*36,i?P.dan:P.cosm,a-i*.07,.46,.27)}
});
add('boss-realm-02','42,26,4',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 金丹震爆：單顆金丹飛抵後壓縮，震爆成環形衝擊
 const g=S((a+.95)/.3),q=S((a+.6)/.32),c=S((a+.28)/.26),k=S((a+.95)/.12)*(1-S(a/.03)),X=lerp(sx-d*52,px+d*2,q),Y=lerp(sy-62,hy-50,q)-sin(q*PI)*30;if(k>.08){if(q>.03&&q<.98)trail(b,X,Y,lerp(sx-d*52,X,.4),lerp(sy-62,Y,.4)-8,15,P.dan,k,t);pill(b,f,X,Y,lerp(17*g,9,c)+c*sin(t*60)*1.6,k,t*(1+c*3),c);if(c>.02)for(let j=0;j<3;j++){const h=mod(t*2.4+j/3,1),R=62*(1-h)+9;ribbon(b,f,u=>{const m=u*TAU;return [X+cos(m)*R,Y+sin(m)*R*.4,sin(m)>0]},0,1,3.6,tint(P.dan,k*c*sin(h*PI)),44)}else for(let i=0;i<7;i++){const h=mod(t*1.3+i/7,1),m=i*2.4;spark(b,X+cos(m)*46*(1-h),Y+sin(m)*40*(1-h),9,P.dan,k*g*sin(h*PI))}}
 if(a>=0){const Z=1-S((a-.12)/.26);hit(b,f,px,hy-50,a,P.dan,104,9711,42);for(let j=0;j<3;j++){const h=a-j*.06;if(h>0&&h<.42){const R=24+118*out(h/.36);ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*R,hy-46+j*16+sin(m)*R*.24,sin(m)>0]},0,1,(11-j*2)*(1-h/.42),tint(j%2?P.wick:P.dan,1-S((h-.22)/.2)),70)}}for(let i=0;i<14;i++){const m=i/14*TAU+.1,e=out(a/.3);tube(i%2?f:b,u=>[px+cos(m)*(16+84*e*(1-u*.4)),hy-50+sin(m)*(14+58*e*(1-u*.4))],u=>max(.6,4*(1-u)),i%2?P.wick:P.dan,Z)}dust(b,px,hy+8,80,17,a,9712,.55);wave(b,px,hy+8,132,P.dan,a,.48,.27)}
});
const PTS=[[-8,-61],[7,-41],[-5,-20]];
const sealed=(b,f,px,hy,t,k,n=3)=>{const C=u=>[px+7*sin(u*8.4+.6),hy-4-u*68];for(let j=0;j<2;j++)tube(f,u=>{const [x,y]=C(u);return [x+(j?2:0),y]},()=>j?1.1:2.3,j?P.yu||P.cosm:P.cosm,k*.8);PTS.forEach(([x,y],i)=>{if(i>=n)return;const w=.9+.1*sin(t*3+i*2);gem(f,px+x,hy+y,.42*w,P.dan,k);for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*TAU*.8+t*(j?-1.4:1.1)+i;return [px+x*.4+cos(m)*(25-i*0+j*6),hy+y+3+sin(m)*6,sin(m)>0]},0,1,2.8,tint(j?P.dan:P.cosm,k*(j?.7:1)),30)});ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*42,hy+8+sin(m)*11,sin(m)>0]},0,1,4,tint(P.cosm,k),50);for(let i=0;i<6;i++){const m=i/6*TAU+floor(t*2)*.18;gem(sin(m)>0?f:b,px+cos(m)*42,hy+8+sin(m)*11,.32,P.dan,k)}};
add('boss-realm-03','10,18,34',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 靈脈封鎖：指光沿經脈封住三穴，靈流停滯
 if(held){halo(b,px,hy-36,42,P.cosm,.3);sealed(b,f,px,hy,t,1);return}
 const k=S((a+.8)/.14)*fade(a,.68,.2);if(k>.08){const C=u=>[px+7*sin(u*8.4+.6),hy-4-u*68],g=S((a+.8)/.3);if(a<0){tube(f,u=>C(u*g),()=>2.3,P.cosm,k*.8);for(let i=0;i<5;i++){const u=mod(t*(1.2-S((a+.4)/.4))+i/5,1);if(u<g)ball(f,...C(u),2.8,P.cosm,k)}}else sealed(b,f,px,hy,t,k);PTS.forEach(([x,y],i)=>{const at=-.36+i*.18,h=a-at,q=S((h+.16)/.16)**1.7,z=S((h+.3)/.1)*(1-S((h-.04)/.12)),X=px+x,Y=hy+y;if(z>.08){const x1=lerp(sx-d*50,X+d*7,q),y1=lerp(sy-66+i*9,Y,q);trail(b,x1,y1,x1+d*(20+60*q),y1-9*q,9,P.dan,z,t+i);tube(f,u=>[x1-d*8+d*u*34,y1-u*2],u=>.8+3*sin(u*PI)**.8,P.dan,z);spark(f,x1,y1,17,P.dan,z)}if(h>=0){if(h<.5)hit(b,f,X,Y,h,P.dan,i===2?78:36,9721+i,i===2?24:8);if(a<0)gem(f,X,Y,.42*lerp(1.8,1,S(h/.1)),P.dan,k)}})}
 if(a>=0)for(let i=0;i<2;i++)wave(b,px,hy+8,112-i*32,i?P.dan:P.cosm,a-i*.08,.46,.27)
});
add('boss-realm-04','36,26,10',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 秘法剝離：金色護紋從身上一層層揭起，化成碎符散去
 const k=S((a+.85)/.16)*fade(a,.4,.26);if(k>.08)for(let i=0;i<4;i++){const at=-.42+i*.14,h=a-at,q=S(h/.34),Y=hy-10-i*21,R=34-abs(i-1.5)*2;if(q<1){const lift=q*q;ribbon(b,f,u=>{const m=u*TAU*.94+i*1.7+t*.7,w=S((u-(1-q*1.3))/.3);return [px+cos(m)*R*(1+.1*w)+d*w*lift*(46+u*20),Y+sin(m)*8-w*lift*46-w*sin(u*9+t*7)*5,sin(m)>0]},0,1-S((q-.75)/.25)*.9,8.4*(1-q*.4),tint(P.dan,k),60);if(h<0)for(let j=0;j<5;j++){const m=j/5*TAU+i*1.7+t*.7;gem(sin(m)>0?f:b,px+cos(m)*R,Y+sin(m)*8,.28,P.dan,k)}}if(h>=0&&h<.7){if(h<.3)star(f,px-d*R,Y,24*(1-h/.3),P.dan,3);for(let j=0;j<6;j++){const n=j*2.4+i,e=out(h/.6);shape(j%2?f:b,px+d*(20+e*(52+j*9)),Y-e*(30+j%3*18)+sin(n+h*9)*6,[-6,-5,6,5],n+h*7,(u,v)=>abs(u)<5-abs(v)*.4&&abs(v)<3.6?P.dan[abs(v)<1?6:u<0?5:3]:0,P.dan[0],(1-S((h-.36)/.24)))}}}
 const c=S((a+.8)/.2)*(1-S((a-.05)/.2));if(c>.08)for(let j=0;j<3;j++)tube(b,u=>[lerp(px+d*30,sx-d*34,u),lerp(hy-30-j*20,sy-62,u)-sin(u*PI)*(12+j*8)+sin(u*9+t*9+j)*3],()=>1.6,P.dan,c*.9);
 if(a>=0){hit(b,f,px,hy-46,a,P.dan,86,9731,28);for(let i=0;i<8;i++){const m=i/8*TAU+.3;lens(f,px+cos(m)*20,hy-46+sin(m)*20,30,3,P.dan,a,.2,m)}wave(b,px,hy+7,106,P.dan,a,.44,.27);motes(f,9732,16,px,hy-46,46,40,a,.7,P.dan,-50)}
});
const smoulder=(b,f,px,hy,t,k,g=1)=>{for(const s of [-1,1])for(let i=0;i<7;i++){const u=i/6;if(u>g+.05)break;const x=px+s*(28-u*7+3*sin(u*9+t*.8+s)),y=hy+5-u*64,o=.75+.25*sin(t*4+i*1.9);lick(i%3===1?f:b,x,y,(17+i%2*6)*o,5,s*(.42-u*.2),t+i,P.cinn,k);if(i%2)ball(f,x-s*4,y+1,1.9,P.dan,k*o)}for(const s of [-1,1])tube(f,u=>[px+s*(23-u*g*8+3*sin(u*9*g+t*.8+s)),hy+3-u*g*60],u=>1.7,P.cinn,k);for(let i=0;i<7;i++){const m=i/7*TAU+.2,z=sin(m)>0;lick(z?f:b,px+cos(m)*33,hy+7+sin(m)*9,z?12:19,5,cos(m)*.3,t+i+3,i%2?P.cinn:P.jadef,k)}for(let i=0;i<5;i++){const h=mod(t*.5+i/5,1);ball(b,px+[-26,17,29,-11,4][i]+sin(h*8)*4,hy-30-h*50,2.6,P.smog,k*sin(h*PI))}};
add('boss-realm-05','6,28,30',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 丹火侵蝕：青白丹火貼身蔓延，由外往內燒蝕
 if(held){halo(b,px,hy-30,46,P.cinn,.32);smoulder(b,f,px,hy,t,1);return}
 const g=S((a+.85)/.25),q=S((a+.36)/.36)**1.4,k=S((a+.85)/.12)*(1-S((a-.02)/.06)),X=lerp(sx-d*48,px,q),Y=lerp(sy-64,hy-44,q)-sin(q*PI)*34;if(k>.08){halo(b,X,Y,42,P.cinn,k);for(let i=0;i<5;i++)lick(b,X+(i-2)*4,Y,(40-abs(i-2)*7)*g,9,q>.02?d*(1.1+(i-2)*.14):(i-2)*.3,t+i,i%2?P.jadef:P.cinn,k);pill(b,f,X,Y,9*g,k,t);if(q>.03)for(let i=1;i<6;i++){const u=max(0,q-i*.09);lick(b,lerp(sx-d*48,px,u),lerp(sy-64,hy-44,u)-sin(u*PI)*34,17-i*2,5,d*.9,t+i,P.cinn,k)}}
 if(a>=0){hit(b,f,px,hy-44,a,P.cinn,80,9741,26);for(let i=0;i<9;i++){const m=i/9*TAU,e=out(a/.16);lick(sin(m)>0?f:b,px+cos(m)*48*e,hy-40+sin(m)*40*e,26*(1-S((a-.1)/.3)),7,aim(-cos(m),-sin(m)),t+i,i%2?P.cinn:P.jadef,fade(a,.2,.24))}wave(b,px,hy+7,98,P.cinn,a,.44,.27);smoulder(b,f,px,hy,t,S((a-.03)/.1)*fade(a,.66,.22),out((a-.03)/.4))}
});
const NODE=[[-1.2,0],[-.72,.62],[-.66,1.9],[-.7,3.2],[-.62,4.5],[-.7,5.6],[.02,.1],[-.02,1.2],[.06,2.4],[-.04,3.6],[.03,4.8],[.72,.8],[.66,2.2],[.7,3.4],[.64,4.7],[.7,5.9]],EDGE=[[0,1],[0,3],[0,5],[1,6],[2,7],[3,9],[4,10],[6,11],[7,12],[8,12],[9,13],[10,14],[5,6],[2,8],[13,14],[11,15]];
const sidereal=(b,f,px,hy,t,k,g=1,lit=16)=>{const R=64*g,Y=hy-46,at=i=>{const [la,lo]=NODE[i],m=lo+t*.35;return [px+cos(la)*cos(m)*R,Y+sin(la)*R*.98,cos(la)*sin(m)]};shape(b,px,Y,[-R-2,-R-2,R+2,R+2],0,(u,v)=>{const e=hypot(u,v)/R;return e>1?0:e>.965?P.cosm[5]:e>.93?P.cosm[2]:0},0,k);for(const [i,j] of EDGE){if(max(i,j)>=lit)continue;const p=at(i),q=at(j),z=p[2]+q[2]>.5;tube(z?f:b,u=>[lerp(p[0],q[0],u),lerp(p[1],q[1],u)],()=>z?.8:1.3,P.cosm,k,z?P.cosm[3]:P.cosm[1])}for(let i=0;i<min(lit,16);i++){const [x,y,z]=at(i);star(z>0?f:b,x,y,(i%3?8:12)*(.85+.15*sin(t*5+i)),i%5?P.cosm:P.dan,2.4)}for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*TAU+t*(j?-1:1.3);return [px+cos(m)*(R+7+j*5),Y+16+sin(m)*17+cos(m)*(j?13:-13),sin(m)>0]},0,.86,j?3:4.4,tint(j?P.dan:P.cosm,k),66)};
add('boss-realm-06','8,14,44',(b,f,{a,t,px,hy,held})=>{ // 星界屏障：星點相連織成球形護幕，星軌環繞
 if(held){halo(b,px,hy-46,60,P.cosm,.3);sidereal(b,f,px,hy,t,1);return}
 const n=(a+1.05)/.062,k=S((a+1.05)/.12)*fade(a,.68,.2);if(k>.08){halo(b,px,hy-46,80,P.cosm,k*.8);sidereal(b,f,px,hy,t,k,.8+.2*S((a+.3)/.3),n);if(a<0)for(let i=0;i<8;i++){const h=mod(t*1.1+i/8,1),m=i*2.4;spark(i%2?f:b,px+cos(m)*(96-h*34),hy-46+sin(m)*(74-h*26),11,i%3?P.cosm:P.dan,k*sin(h*PI))}}
 if(a>=0){hit(b,f,px,hy-46,a,P.cosm,64,9751,14);for(let i=0;i<10;i++){const m=i/10*TAU;star(b,px+cos(m)*66,hy-46+sin(m)*65,(19-i%3*4)*(1-S((a-.12)/.26)),i%2?P.cosm:P.dan,3)}for(let i=0;i<2;i++)wave(b,px,hy+8,122-i*32,i?P.dan:P.cosm,a-i*.08,.48,.27)}
},'shield');
// 秘門：日門金框、月門銀框，門內是另一片天
const portal=(g,x,y,s,sun,sq,k,t)=>{const p=sun?P.dan:P.cosm;shape(g,x,y,[-37*s*sq-2,-47*s,37*s*sq+2,47*s],0,(u,v)=>{u/=s*max(.12,sq);v/=s;const e=hypot(u/35,v/45);if(e>1)return 0;if(e>.9)return p[u+v<0?6:4];if(e>.82)return p[2];if(e>.77)return p[5];if(sun){const r=hypot(u,v),m=mod(atan2(v,u)/TAU*10+t*.4,1);return r<11?P.dan[r<8?6:5]:r<22-abs(m-.5)*13?P.dan[4]:P.sha?.[2]||P.dan[1]}const r=hypot(u,v),j=hypot(u-7,v-3);return r<14&&j>11.4?P.cosm[6]:noise(u*2.1+60,v*2.1+20)>.88?P.cosm[5]:P.cosm[0]},p[0],k)};
add('boss-realm-07','20,18,38',(b,f,{a,t,px,hy})=>{ // 秘境置換：日月秘門交錯換位，刻度逆行倒退
 const g=out((a+.95)/.3),q=S((a+.36)/.36),k=S((a+.95)/.12)*fade(a,.2,.24),m=q*PI,cl=S((a-.1)/.26);if(k>.08){for(const s of [-1,1]){const n=m+(s>0?0:PI),x=px+cos(n)*62,z=sin(n)*(q>0&&q<1?1:0),y=hy-46+z*9;halo(b,x,y,56,s>0?P.dan:P.cosm,k*.8);portal(z>.25&&abs(x-px)>30?f:b,x,y,(.92+z*.12)*g,s>0,.5*(1-cl*.9),k,t);if(q>.03&&q<.97)for(let j=1;j<4;j++){const w=n-j*.2;tube(b,u=>[px+cos(w-u*.16)*62,hy-46-30+j*16+sin(w)*9],u=>max(.7,4*(1-u)),s>0?P.dan:P.cosm,k)}}}
 const z=S((a+.85)/.2)*fade(a,.4,.26),rot=-(S((a+.5)/.4)*.5+S((a+.1)/.3)*3.4);if(z>.08){shape(b,px,hy+8,[-66,-19,66,19],0,(u,v)=>{const V=v*3.6,e=hypot(u,V)/64;if(e>1)return 0;const n=mod(atan2(V,u)/TAU*24-rot*3,1),j=floor(mod(atan2(V,u)/TAU*24-rot*3,24));return e>.94?P.cosm[5]:e>.72&&n<.3&&(j%3===0||e>.82)?P.dan[j%3===0?6:4]:e>.62&&e<.66?P.cosm[3]:0},0,z);const n=rot*1.2-PI/2;tube(b,u=>[px+cos(n)*u*48,hy+8+sin(n)*u*13],u=>max(.8,3*(1-u*.6)),P.dan,z);for(let j=0;j<3;j++)ribbon(b,f,u=>{const w=-t*4-u*2+j*TAU/3;return [px+cos(w)*(52-j*3),hy-4-j*22+sin(w)*13,sin(w)>0]},0,1,4.6,tint(j%2?P.dan:P.cosm,z*(1-S((a-.24)/.2))),30)}
 if(a>=0){hit(b,f,px,hy-44,a,P.cosm,86,9761,26);for(let i=0;i<9;i++){const w=i/9*TAU-a*7,R=30+60*out(a/.4);spark(sin(w)>0?f:b,px+cos(w)*R,hy-42+sin(w)*R*.5,14,i%2?P.dan:P.cosm,fade(a,.26,.24))}for(let i=0;i<2;i++)wave(b,px,hy+8,122-i*34,i?P.dan:P.cosm,a-i*.07,.46,.27)}
});
add('boss-realm-08','44,24,4',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 金丹裂變：一丹分二再裂成四，由四方錯時引爆
 const A0=a+.88,A1=a+.6,k=S((a+1.25)/.14);if(k>.08&&A1<0){const u=S(A0/.2),X=lerp(sx-d*54,px,S((a+1.1)/.36)),Y=lerp(sy-66,hy-104,S((a+1.1)/.36));if(A0<0)pill(b,f,X+sin(t*60)*S((A0+.2)/.2)*2,Y,17*S((a+1.25)/.2),k,t,S((A0+.2)/.2));else for(const s of [-1,1])pill(b,f,px+s*46*u,hy-104+6*u,14,1,t+s,.4)}
 if(A0>=0&&A0<.4){hit(b,f,px,hy-104,A0,P.dan,46,9771,12);gash(f,px,hy-104,40,4,PI/2,0,out(A0/.06),P.dan,1-S((A0-.1)/.16),false)}
 if(A1>=0){for(let i=0;i<4;i++){const at=-.27+i*.09,h=a-at,s=i%2?1:-1,up=i<2,u=out(A1/.2),c=S((h+.16)/.16),x=px+s*lerp(46,up?52:50,u)*(1-.42*c),y=lerp(hy-98,up?hy-84:hy-14,u)+(up?16:-9)*c,X=px+s*24,Y=hy-(up?64:26);if(h<0){if(u<.9)trail(b,x,y,px+s*46,hy-98,8,P.dan,1-u,t+i);pill(b,f,x,y,10*(1-c*.25)+c*sin(t*60)*1.4,1,t+i,c)}else if(h<.62){hit(b,f,X,Y,h,P.dan,i===3?92:58,9772+i,i===3?32:16);burst(b,f,X,Y,26,h,1-S((h-.16)/.2),9776+i,P.dan,P.wick,7)}}if(A1<.3)for(const s of [-1,1])gash(f,px+s*46,hy-98,30,3.6,0,0,out(A1/.06),P.dan,1-S((A1-.08)/.14),false)}
 if(a>=0){for(let i=0;i<12;i++){const m=i/12*TAU,e=out(a/.35);ball(i%2?f:b,px+cos(m)*(24+66*e),hy-46+sin(m)*(20+46*e)+60*a*a,4.4*(1-a),P.dan,fade(a,.3,.24))}for(let i=0;i<3;i++)wave(b,px,hy+8,134-i*32,i%2?P.wick:P.dan,a-i*.07,.48,.27);dust(b,px,hy+8,72,16,a,9779,.55)}
});
basic('秘境之主',(b,f,{a,t,px,hy,d})=>{ // 秘境丹引：御劍引動金丹，丹珠循曲線穿過秘境之門
 const g=S((a+.28)/.08),q=S((a+.16)/.16)**1.3,k=vis(a,.12),C=u=>[px+d*lerp(94,2,u),hy-50-sin(u*PI)*36];if(k>.08){const X=px+d*50;portal(b,X,hy-84,.52*g,true,.42,k,t);for(let i=1;i<6;i++){const u=max(0,q-i*.07);ball(b,...C(u),6.4-i*.8,P.dan,k*S(q*5))}const [x,y]=C(q);pill(b,f,x,y,8.4*g,k,t);const w=max(0,q-.12);jian(f,b,px+d*lerp(76,4,q),hy-lerp(38,48,q),50,-d*PI/2,k,P.cosm,t,0,6)}
 if(a>=0){hit(b,f,px,hy-50,a,P.dan,48,9781,18);gash(f,px,hy-50,40,5,d>0?PI:0,0,out(a/.07),P.cosm,1-S((a-.15)/.17),false);for(let i=0;i<7;i++){const m=i/7*TAU;spark(i%2?f:b,px+cos(m)*(14+80*a),hy-50+sin(m)*(12+70*a),10,P.dan,1-S((a-.18)/.16))}wave(b,px,hy+6,58,P.dan,a,.34,.28)}
});

const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 護盾與架勢本身就有畫面，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{pill,comet,portal,sidereal});
})(window);
