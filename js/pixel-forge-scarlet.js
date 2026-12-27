// 像素版特效 P09：赤霞古林 13 種敵人的 22 招技能與 13 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；翎盾、護徽與天火封域留在場上直到狀態解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.slam)return;
const {tint,P,S,clamp,hex,seeded,noise,halo,shard,line,sparks,gather,star,dust,lerp,lens,wave,motes,chips,ribbon,ellipse,arc,shape,talisman,flare,tube,gem,ball,cone,crescent,scute,cracks,spear,slam}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,exp,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,env=(a,i,o,d=.2)=>S((a-i)/.14)*(1-S((a-o)/d)),beat=(a,at,w=.2)=>a<at?0:exp(-(a-at)/w*2.2),frac=v=>(v%1+1)%1;
const pal=s=>s.split(' ').map(hex);
P.maple=pal('2a0610 5c0c18 a01c1c d8381c f46a30 ffb060 fff0c0');
P.plume=pal('300616 6c0e1c a81c18 d43c1c ee6826 fa9838 ffd868');
P.crim=pal('26040f 560a18 86141c b42420 d03c28 e86038 ffac58');
P.blaze=pal('30101a 701818 b42c18 e4521c f88a2c ffc450 fff0a8'); // 比 P.fire 深一階，大片火焰不會泛白
P.char=pal('120a0c 241418 3c2420 5c3a2c 84583c b08454 dcb880');
P.tox=pal('1c0824 401050 742088 ac40c0 dc7ce8 f4bcf8 ffffff');
P.sap=pal('1c1c08 3c4410 6c7c14 a4b420 d4dc3c f4f48c fffee0');
P.dawn=pal('3c0c24 84203c d04448 f87c50 ffb868 ffe8a0 ffffff');
P.sun=pal('421806 80340c b85c14 e08820 f4ac34 fcd05c fff0a0');
const soft=p=>[p[0],p[1],p[2],p[3],p[3],p[4],p[4]]; // 等寬弧線用：不衝到全白
const aim=(dx,dy)=>atan2(dx,-dy); // 羽片、晶體尖端朝向（0＝向上）
// px,hy 被作用者腳底；sx,sy 施術者腳底；d 施術者在哪一側；m 玩家在哪一側
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,vx:A.px,vy:A.py,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1});return art};

// ======== 這一批的共用圖形 ========
// 火舌：根部圓、尖端隨時間擺動，內焰亮外焰深
const lick=(g,x,y,H,w,an,t,p=P.blaze,k=1)=>{if(H<5||w<1.5||k<.08)return;const side=sin(x*1.7+H)>0?1:-1;shape(g,x,y,[-w*2.1,-H-1,w*2.1,w*.6],an,(u,v)=>{let h=-1;for(const [L,o,z] of H>17?[[1,0,1],[.66,.62,.62]]:[[1,0,1]]){const e=-v/(H*L);if(e>=1)continue;const E=max(0,e),c=side*o*w*(1+E*.5)+sin(e*4.4-t*12+x*.3+o*4)*w*.5*E,W=(e<0?w*.8*sqrt(max(0,1-(v/(w*.55))**2)):w*(.8+.9*e)*(1-e)**.95)*z*(.9+.2*noise(v*3+x*9,t*70)),q=abs(u-c)/(W+.01);if(q<1)h=max(h,1-q*.74-E*.6+(noise(u*3+x,v*2+t*160)-.5)*.22,.01)}return h<0?0:p[h>.76?6:h>.54?5:h>.3?4:h>.1?3:2]},p[1],k)};
// 長翎：尖端收成一點、羽身微彎、根部露出羽軸
const feather=(g,x,y,s,an,p,k=1)=>{if(s<.12||k<.08)return;shape(g,x,y,[-9*s,-28*s,9*s,21*s],an,(u,v)=>{u/=s;v/=s;const e=(v+27)/38,c=2.6*sin(PI*clamp(e))-1.2;u-=c;if(e<0)return 0;if(e>1)return v<20&&abs(u)<.95?p[4]:0;const w=7*e**.62*(1-e)**.3;if(abs(u)>w)return 0;if(abs(u)<.75)return p[5];const n=(v+abs(u)*1.5+60)%8;if(n<1&&abs(u)>w*.35)return p[1];return p[u<0?(abs(u)>w*.7?5:4):abs(u)>w*.6?2:3]},p[0],k)};
// 五裂楓葉
const LOBE=[[0,1],[.92,.86],[-.92,.86],[1.95,.6],[-1.95,.6]];
const maple=(g,x,y,s,an,k=1,p=P.maple)=>{if(s<2.5||k<.08)return;shape(g,x,y,[-s-1,-s-1,s+1,s+1],an,(u,v)=>{const r=hypot(u,v)/s,m=atan2(u,-v);if(abs(u)<.8&&v>0&&v<s*.95)return p[2];for(const [c,L] of LOBE){const n=abs(atan2(sin(m-c),cos(m-c)));if(r<L*(1-n/.62)+.12)return n*r*s<.7&&r<L*.8?p[5]:p[sin(m-c)*(c<0?-1:1)>0?3:4]}return r<.34?p[4]:0},p[0],k)};
// 花瓣、火葉：由根部長出的尖葉
const brush=(g,x,y,H,w,an,t,p,k=1)=>shape(g,x,y,[-w*2,-H-1,w*2,2],an,(u,v)=>{const e=-v/H;if(e<0||e>1)return 0;const c=sin(e*3.6-t*7)*w*.45*e,W=w*sin(PI*e**1.25)**.85*(1+.34*(noise(v*2.2+(u>c?90:0),t*50)-.5)),q=abs(u-c)/(W+.01),z=abs(frac((u-c)/w*2.6+.5)-.5);if(q>=1)return 0;if(e>.78-z*.3)return p[q<.55?6:5];return p[z<.1?2:q<.3?5:q<.72?4:3]},p[0],k); // 蓬尾：兩頭收、尾尖亮、順毛走向
const petal=(g,x,y,L,w,an,p,k=1)=>{if(L<4)return;shape(g,x,y,[-w-1,-L-1,w+1,1],an,(u,v)=>{const e=-v/L;if(e<0||e>1)return 0;const W=w*sin(PI*e**.75)**.8;if(abs(u)>W)return 0;if(abs(u)<.8&&e<.85)return p[5];return p[abs(u)>W-1.4?(u<0?5:2):e<.3?3:u<0?4:3]},p[0],k)};
// 燒焦枝幹：深色木身，裂縫透出餘火
const bough=(g,c,w,k=1,glow=1,p=P.char)=>{tube(g,c,w,p,k);if(glow>.1)for(let i=0;i<4;i++){const u0=.1+i*.21;tube(g,e=>{const u=u0+e*.13,[x,y]=c(u);return [x+sin(e*7+i)*w(u)*.35,y+cos(e*5+i*2)*w(u)*.25]},e=>max(.5,1.4*sin(PI*e)),P.blaze,k*min(1,glow))}};
// 蛇首：面朝 +u，o 為張口，m 決定上下是否鏡射
const viper=(g,x,y,s,an,o,m,p,k=1)=>{shape(g,x,y,[-18*s,-24*s,36*s,26*s],an,(u,v)=>{u/=s;v=v*m/s;const J=o*max(0,u+6),top=-9.5+max(0,u)*.18-J*.34,mid=1-J*.34,low=1+J*.62,E=u<0?sqrt(max(0,1-(u/15)**2)):1;
  if(u>28||u<-15)return 0;if(hypot(u-6,v-top-4.4)<2.5)return u>6?P.sap[6]:p[0];
  if(v>top*E-(u<0?0:0)&&v<mid)return v>mid-1.2?p[1]:p[v<top+2.4?5:v<top+5.6?4:3];
  if(u>-2&&u<24&&v>=low&&v<low+6.4-max(0,u)*.16)return p[v<low+1.4?1:v<low+4?4:2];
  if(o>.2){if((u>19&&u<23.5&&v>=mid&&v<mid+9*(1-abs(u-21)/3))||(u>16&&u<20&&v<low&&v>low-6*(1-abs(u-18)/2.4)))return P.ivory[6];if(u<14&&v>=mid&&v<low)return P.gore[u<4?2:4]}
  return u<0&&abs(v)<9.5*E?p[3]:0},p[0],k)};
// 火禽：雙翼由一根根長翎組成，cos(an)<0 時朝左
const bird=(b,f,x,y,s,an,flap,p,k=1)=>{const c=cos(an),q=sin(an),n=c<0?-1:1,T=(u,v)=>[x+(c*u-q*v*n)*s,y+(q*u+c*v*n)*s];
 for(let i=0;i<3;i++)tube(b,u=>T(-8-u*(38-i*4),(i-1)*u*13+sin(u*5+i)*3),u=>s*(2.4+3.2*sin(PI*min(1,u*.9)))*(1-u*.6),p,k);
 for(const w of [-1,1]){const G=w<0?b:f;for(let i=5;i>=0;i--){const m=(w<0?-1:1)*(1.15+i*.2)*lerp(.55,1,flap)*n,L=(1.34-i*.12)*s,R=T(5-i*3.2,w*3),z=an+m;feather(G,R[0]+cos(z)*24*L,R[1]+sin(z)*24*L,L*1.15,aim(cos(z),sin(z)),i%2?P.crim:P.plume,k)}for(let i=3;i>=0;i--){const m=(w<0?-1:1)*(1.3+i*.22)*lerp(.55,1,flap)*n,R=T(5-i*3,w*2),z=an+m;feather(G,R[0]+cos(z)*13*s,R[1]+sin(z)*13*s,.62*s,aim(cos(z),sin(z)),P.sun,k)}}
 for(let i=0;i<3;i++)lick(b,...T(9-i*4,-4),(19-i*2)*s,4*s,aim(-c-q*n*.0,-q)+n*(.5-i*.25),flap*9+i,P.sun,k);
 shape(f,x,y,[-14*s,-10*s,24*s,10*s],an,(u,v)=>{u/=s;v=v*n/s;if(u>14&&u<22&&abs(v+1)<(22-u)*.42)return P.gold[v<-1?5:3];if(hypot(u-10,v+1.5)<5.6)return hypot(u-12,v+2.6)<1.3?p[0]:p[v<-2?6:5];return hypot((u+1)/12,v/6.6)<1?p[v<-2?5:v<2?4:3]:0},p[0],k)};
// 環身翎片：翎尖向上，依前後分層
const quills=(b,f,x,y,n,R,H,rot,lean,p,k,g)=>{for(let i=0;i<n;i++){const m=rot+i/n*TAU,z=sin(m)>0,q=typeof g==='function'?g(i):g;if(q<.05)continue;feather(z?f:b,x+cos(m)*R*(2-q),y+sin(m)*R*.26-H*.5-(1-q)*30,H/46,cos(m)*lean,i%2?p:P.crim,k*min(1,q*1.5))}};
const mush=(g,x,y,s,q,k=1)=>{if(q<.1)return;s*=q;shape(g,x,y,[-9*s,-17*s,9*s,1],0,(u,v)=>{u/=s;v/=s;if(v>-8&&abs(u)<2.2+v*v*.01)return P.ivory[u<0?4:2];if(v<-6&&v>-16*sqrt(max(0,1-(u/8.6)**2))+(-1))return hypot(u+3,v+10)<1.5||hypot(u-3.4,v+9)<1.3||hypot(u,v+13)<1.2?P.ivory[6]:P.maple[v<-11?4:u<2?3:2];return 0},P.maple[0],k)};
const fall=(b,seed,n,x,y,a,sp,span=.6,p=P.maple)=>{if(a<0||a>span)return;const r=seeded(seed);for(let i=0;i<n;i++){const m=r()*TAU,v=sp*(.4+r()*.7),e=1-exp(-4*a),z=5+r()*5;maple(b,x+cos(m)*v*e*.32,y+sin(m)*v*e*.24-30*a+110*a*a,z,m+a*8*(i&1?1:-1),1-S((a/span-.6)/.4),p)}};
const bub=(g,x,y,r,p,k=1)=>shape(g,x,y,[-r-1,-r-1,r+1,r+1],0,(u,v)=>{const e=hypot(u,v);return e<r?e>r-1.3?p[5]:hypot(u+r*.35,v+r*.35)<r*.3?p[6]:p[3]:0},p[1],k);
const embers=(f,seed,n,x,y,rx,ry,a,k=1)=>{const r=seeded(seed);for(let i=0;i<n;i++){const u=r(),v=r(),q=frac(a*(.8+v*.7)+u);lick(f,x+(u-.5)*2*rx+sin(q*6+i)*5,y-q*ry,7*(1-q)+3,2.4*(1-q)+.8,0,a+i,P.blaze,k*sin(q*PI))}};
const pyre=(b,f,x,y,n,R,H,a,at,k,p=P.blaze)=>{for(let i=0;i<n;i++){const m=i/n*TAU+.3,z=sin(m)>0,g=out((a-at-(i*3%n)/n*.08)/.12);lick(z?f:b,x+cos(m)*R,y+sin(m)*R*.27,(H*(.72+.4*noise(i*37,5)))*g,H*.17,cos(m)*.22,a+i*.7,p,k)}};
const hit=(b,f,x,y,h,p,r,seed,n=30)=>slam(b,f,x,y,h,p,r,seed,n);
const SKILL={},NORMAL={},add=(id,art)=>SKILL['scarlet-'+id]=wrap(art),hitting=(id,art)=>NORMAL['normal/monster/scarlet-'+id]=wrap({nodim:true,...art});

// ======== 赤焰狐 ========
// 赤焰撲殺：狐影拖著火尾躍過林地，落下時三道爪焰左右交錯
add('flame-fox-pounce',{tint:'44,16,8',foe:a=>[1,2,3].map(i=>({dx:i*.36,k:(.6-i*.15)*env(a,-.44,.02,.16),color:['','rgba(255,170,60,.7)','rgba(224,70,30,.75)','rgba(120,20,40,.8)'][i]})),paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-46,q=clamp((a+.46)/.46),K=1-S((a-.34)/.26),c=u=>[lerp(sx,px+d*36,u),lerp(sy-34,hy-40,u)-sin(u*PI)*58];
 if(a>-.44&&a<.14)for(let i=0;i<9;i++){const e=q-i*.055;if(e<=0)continue;const [x,Y]=c(e),[X,Z]=c(max(0,e-.05));lick(i%2?f:b,x,Y,26-i*1.2,8-i*.5,aim(X-x||d,Z-Y),t+i*.3,P.blaze,1-S((a-.02)/.12))}
 for(let i=0;i<6;i++){const u=i/6,h=a+.4-i*.06;if(h>0)lick(b,lerp(sx,px+d*30,u),lerp(sy,hy,u)+4,(16+i*2)*out(h/.1),5.5,0,t+i,P.blaze,K)}
 if(a>=-.04){for(const [i,m] of [-1,1,-1].entries()){const z=a+.04-i*.05,e=out(z/.1),k=1-S((z-.22)/.2);if(z<=0||k<.08)continue;for(let j=0;j<3;j++){const C=u=>[px+m*(-44+u*88)+(j-1)*9*m,y-42+i*8+u*70+(j-1)*-9-sin(u*PI)*10*m];tube(i%2?b:f,u=>C(u*e),u=>max(.7,5.4*sin(PI*min(1,u*.93+.04))**.8),P.blaze,k);if(j===1&&z>.03)for(let n=1;n<5;n++){const [x,Y]=C(n/5*e);lick(b,x,Y,20*k,5,-.3*m,t+n+i,P.plume,k)}}}}
 if(a>=0){hit(b,f,px,y,a,P.blaze,74,1700,34);pyre(b,f,px,hy+4,9,46,34,a,0,K);wave(b,px,hy+5,104,P.blaze,a,.42,.26)}
}});
hitting('flame-fox',{paint(b,f,{a,t,px,hy,d}){ // 狐尾拂火：蓬鬆火尾反卷橫掃，尾尖白焰撒出火星
 const q=S((a+.24)/.34),k=S((a+.25)/.03)*(1-S((a-.17)/.15)),n=lerp(-1.25,.95,q),X=px+d*66,Y=hy-20,c=u=>{const m=n*u*1.15-.18;return [X-d*cos(m)*u*84,Y-26*u+sin(m)*u*62-sin(u*PI)*12]};
 if(k>.08){const [x,y]=c(.9),m=aim(x-X,y-Y);for(const [G,H,w,o,p] of [[b,92,12,.34,P.crim],[b,96,12,-.3,P.plume],[f,112,19,0,P.blaze]])brush(G,X,Y,H,w,m+o*d+.1*sin(t*9),t,p,k);halo(b,x,y,26,P.blaze,k)}
 if(a>=0){hit(b,f,px,hy-48,a,P.blaze,42,1710,14);embers(f,1711,9,px,hy-26,40,46,a,1-S((a-.22)/.2))}
}});

// ======== 毒藤蛇 ========
// 毒藤絞纏：帶刺青藤貼地竄來，六圈往上纏，收緊時棘刺外翻、蛇首花苞咬落
add('vine-serpent-coil',{tint:'14,30,14',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const k=1-S((a-.42)/.24),sq=S((a+.08)/.1),R=lerp(43,28,sq),g0=clamp((a+1.1)/.4),n=S((a+.74)/.6);if(k<.08)return;
 if(g0>0){for(const o of [-6,7])ribbon(b,b,u=>[lerp(sx-d*18,px+d*R,u),lerp(sy,hy,u)+4+sin(u*13+o)*6+o*.5,true],0,g0,8,tint(P.wood,k),60);for(let i=0;i<7;i++){const u=(i+.5)/7.5;if(u<g0){const x=lerp(sx-d*18,px+d*R,u);shard(b,x,lerp(sy,hy,u)+2,11,3,(i%2?.5:-.5),P.wood,k,i,P.wood[0])}}}
 const C=(u,s)=>{const m=u*TAU*3.05+(d>0?0:PI)+s;return [px+cos(m)*R*(1-u*.2),hy+7-u*88+sin(m)*R*.25,sin(m)>0]};
 ribbon(b,f,u=>C(u,0),0,n,9,tint(P.wood,k),120);ribbon(b,f,u=>C(u,.42),0,n*.96,5,tint(P.venom,k),110);
 for(let i=0;i<20;i++){const u=(i+.6)/20.5;if(u>n)break;const [x,y,z]=C(u,0),m=cos(u*TAU*3.05+(d>0?0:PI));shard(z?f:b,x,y-1,9+sq*6,3.2,m*1.25+(i%2?.3:-.3),i%2?P.venom:P.wood,k,i+20,P.wood[0]);if(i%5===2)maple(z?f:b,x,y-3,7.5,i,k,P.maple)}
 for(let i=0;i<6;i++){const h=a+.74-(i+1)/6*.42;if(h>0&&h<.14){const [x,y,z]=C((i+1)/6,0);star(z?f:b,x,y,17*(1-h/.14),P.venom,2.4)}}
 if(n>.96){const o=S((a+.16)/.1)*(1-S((a+.01)/.05)),x=px+d*lerp(38,17,sq),y=hy-lerp(104,86,sq);for(let i=0;i<5;i++)petal(b,x+d*9,y-2,29,8.5,d*(-.35+i*.56),P.maple,k);viper(f,x,y,1.05,d>0?PI-.4:.4,.15+.9*o,d>0?-1:1,P.wood,k)}
 if(a>=0){hit(b,f,px,hy-44,a,P.venom,72,1720,32);wave(b,px,hy+5,100,P.venom,a,.42,.26);motes(f,1721,12,px,hy-40,44,40,a,.8,P.venom,30);fall(f,1722,8,px,hy-50,a,250)}
}});
hitting('vine-serpent',{paint(b,f,{a,t,px,hy,d}){ // 藤牙滴毒：花萼在頭上綻開，雙牙直直刺下，毒液順著牙尖滴落
 const q=S((a+.2)/.18),k=S((a+.25)/.05)*(1-S((a-.17)/.15)),x=px+d*9,y=lerp(hy-112,hy-88,q);if(k>.08){for(let i=0;i<7;i++)petal(b,x,y+6,34*out((a+.25)/.14),9.5,(i-3)*.56,i%2?P.maple:P.blood,k);for(const s of [-1,1])tube(f,u=>[x+s*(13-u*5),y-2+u*(26+18*q)],u=>5.6*(1-u*.9)+.4,P.ivory,k);shape(f,x,y,[-21,-9,21,9],0,(u,v)=>{const e=hypot(u/20,v/8);return e<1?(v>1?P.gore[v>5?4:2]:P.wood[v<-4?5:v<-1?4:3]):0},P.gore[0],k)}
 for(const s of [-1,1])for(let i=0;i<2;i++){const h=a+.02-i*.09-(s>0?.04:0);if(h>0&&h<.3)ball(f,x+s*8,y+44+260*h*h+h*40,3.6-h*4,P.venom)}
 if(a>=0){hit(b,f,px+d*6,hy-46,a,P.venom,42,1730,14);for(let i=0;i<4;i++)bub(f,px-20+i*13,hy+3-i%2*4,(4+i%2*2)*out((a-.1-i*.03)/.1),P.venom,1-S((a-.3)/.12))}
}});

// ======== 霞林火靈 ========
// 霞火飛矢：身前霞光彎成長弓，弦滿後金焰矢破空穿出
add('forest-fire-spirit-bolt',{tint:'46,18,30',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const X=sx-d*36,Y=sy-50,y=hy-47,an=atan2(y-Y,px-X),g=out((a+.94)/.3),pull=S((a+.62)/.36)*(1-S((a+.22)/.03)),k=1-S((a+.06)/.14),ca=cos(an),sa=sin(an),T=(u,v)=>[X+ca*u-sa*v,Y+sa*u+ca*v];
 if(k>.08&&g>.05){halo(b,X,Y,64,P.dawn,k*(.4+.5*pull));const bw=v=>T(16-(v/50)**2*(26+pull*9),v*g);for(const s of [-1,1]){tube(f,u=>bw(s*u*50),u=>5.6*(1-u*.72),P.dawn,k);tube(f,u=>{const [x,Z]=bw(s*(46+u*8));return [x-ca*u*-9,Z-sa*u*-9]},u=>3*(1-u*.9),P.gold,k);const e=bw(s*51),n=T(-19-pull*24,0);line(f,[e,n],2,tint(P.dawn,k)[5]);for(let i=1;i<4;i++){const [x,Z]=bw(s*i*13);lick(b,x,Z,15*g,4.5,aim(ca,sa)+s*1.2,t+i,P.dawn,k)}}}
 const q=clamp((a+.22)/.22),B=a<-.22?[...T(26-pull*24,0)]:[lerp(X,px-d*8,q),lerp(Y,y,q)],K=S((a+.7)/.16)*(1-S((a-.05)/.1));
 if(K>.08){for(let i=0;i<7;i++)lick(b,B[0]-ca*(20+i*11),B[1]-sa*(20+i*11)+sin(t*30+i)*3,(a<-.22?12:30)-i*1.6,7-i*.6,aim(-ca,-sa),t+i*.4,i%2?P.dawn:P.blaze,K*(a<-.22?.8:1));tube(f,u=>[B[0]-ca*u*54,B[1]-sa*u*54],()=>2,P.gold,K);shard(f,B[0]-ca*4,B[1]-sa*4,27,7,aim(ca,sa),P.gold,K,3,P.gold[0]);for(const s of [-1,1])feather(f,B[0]-ca*48+sa*5*s,B[1]-sa*48-ca*5*s,.4,aim(ca,sa)+s*.5,P.dawn,K)}
 if(a>=0){hit(b,f,px,y,a,P.dawn,82,1740,40);lens(f,px-d*20,y,118,9,P.gold,a,.24,an);for(let i=0;i<6;i++){const h=a-i*.02,m=an+(i-2.5)*.3;if(h>0)lick(f,px+cos(m)*out(h/.2)*40,y+sin(m)*out(h/.2)*40,34*(1-h/.4),8,aim(cos(m),sin(m)),t+i,P.dawn,1-S((h-.2)/.18))}wave(b,px,hy+5,98,P.dawn,a,.42,.26)}
}});
hitting('forest-fire-spirit',{paint(b,f,{a,t,px,hy}){ // 霞心火湧：腳下燃起火芯，霞色火舌一層層往上湧
 const g=out((a+.24)/.24),k=1-S((a-.2)/.15);for(let i=0;i<5;i++){const s=i-2,h=out((a+.12-abs(s)*.04)/.12);lick(abs(s)>1?f:b,px+s*15,hy+5+abs(s)*2,(76-abs(s)*19)*h,14-abs(s)*2,s*.2,t+i,i%2?P.dawn:P.rose,k)}
 lick(f,px,hy+8,30*g,12,0,t*1.3,P.holy,k);halo(b,px,hy-10,52,P.dawn,k*g);if(a>=0){hit(b,f,px,hy-34,a,P.dawn,42,1750,14);embers(f,1751,8,px,hy-40,32,44,a,1-S((a-.24)/.16))}
}});

// ======== 赤紋毒蛛 ========
// 赤紋毒絲：七股紅絲從蛛腹射出，在背後張成蛛網；毒珠沿絲滑到身上一顆顆爆開
add('striped-spider-venom',{tint:'34,8,26',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-46,k=1-S((a-.42)/.24),w=out((a+.62)/.3),X=sx-d*30,Y=sy-26,red=tint(P.blood,k);if(k<.08)return;
 const E=i=>{const m=i/9*TAU+.2,R=i%2?62:54;return [px+cos(m)*R*w,y+sin(m)*R*w*.98]};
 if(a>-.62)for(let i=0;i<9;i++){const p=E(i),n=E((i+1)%9);line(b,[[px,y],p],2,red[4]);for(const z of [.34,.62,.92])ribbon(b,b,u=>{const q=z*(1-sin(u*PI)*.13);return [px+(lerp(p[0],n[0],u)-px)*q,y+(lerp(p[1],n[1],u)-y)*q,true]},0,1,2.6,red,10)}
 const pull=1-S((a-.02)/.16),thread=i=>u=>{const e=E(i);return [lerp(X,e[0],u),lerp(Y,e[1],u)-sin(u*PI)*(24-i*5)*(1-.4*S((a+.2)/.2)),true]};
 for(let i=0;i<7;i++){const q=clamp((a+.98-i*.045)/.24);if(q>0&&pull>.08)ribbon(b,b,thread(i),0,q,3.4,tint(P.blood,k*pull),40)}
 for(let i=0;i<7;i++){const at=-.12+i*.035,u=clamp((a-at+.42)/.42),h=a-at;if(u>0&&u<1){const [x,Z]=thread(i)(u*u);ball(f,x,Z+4,4+u*3.4,P.tox);ball(f,x-1,Z-3,2.2,P.tox)}else if(h>=0&&h<.36){const e=E(i),x=lerp(px,e[0],.56),Z=lerp(y,e[1],.56);flare(f,x,Z,25,P.tox,h,i,.2);for(let j=0;j<4;j++){const m=j/4*TAU+i,v=out(h/.3)*22;ball(j%2?f:b,x+cos(m)*v,Z+sin(m)*v+h*h*200,4.4*(1-h/.36)+.6,P.tox,1-S((h-.2)/.16))}}}
 if(a>=.04){const h=a-.04;hit(b,f,px,y,h,P.tox,74,1760,34);wave(b,px,hy+5,98,P.tox,h,.42,.26)}
}});
hitting('striped-spider',{paint(b,f,{a,t,px,hy,d}){ // 赤紋毒彈：赤絲裹著毒珠彈來，炸開時絲線四散
 const q=clamp((a+.24)/.24),y=hy-44;if(q<1){const x=lerp(px+d*104,px,q),Y=lerp(hy-58,y,q)-sin(q*PI)*18;for(let i=0;i<3;i++)ball(b,x+d*(15+i*10),Y-i*3,6-i*1.6,P.tox,.9-i*.2);ball(f,x,Y,12.5,P.tox);for(let i=0;i<3;i++){const m=t*13+i*1.05;ribbon(f,f,u=>{const n=u*TAU;return [x+cos(n)*12*cos(m)-sin(n)*5*sin(m),Y+cos(n)*12*sin(m)+sin(n)*5*cos(m),true]},0,1,2.8,P.blood,22)}}
 if(a>=0){const K=1-S((a-.2)/.17);hit(b,f,px,y,a,P.tox,46,1770,14);for(let i=0;i<9;i++){const m=i/9*TAU+.3,v=out(a/.22)*(30+i%3*9),x=px+cos(m)*v,Y=y+sin(m)*v+a*a*150;ribbon(b,f,u=>[lerp(px+cos(m)*v*.35,x,u),lerp(y+sin(m)*v*.35,Y,u)+sin(u*8+i)*4,i%2],0,1,3,tint(P.blood,K),12);ball(i%2?f:b,x,Y,(5.4-i%3)*K+.5,P.tox,K)}}
}});

// ======== 燼羽妖禽 ========
// 燼羽俯衝：高處焦羽旋落成漏斗，妖禽沿著火線俯衝，翼刃斜斜剪過
add('ember-bird-dive',{tint:'34,20,18',foe:a=>[1,2,3].map(i=>({dx:i*.3,dy:-i*.22,k:(.6-i*.15)*env(a,-.44,0,.14),color:['','rgba(255,140,50,.7)','rgba(140,40,40,.8)','rgba(50,34,52,.85)'][i]})),paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-46,K=1-S((a-.36)/.26),q=clamp((a+.44)/.44),X=sx+d*20,Y=sy-128;
 for(let i=0;i<13;i++){const h=a+1.05-i*.035,u=clamp(h/1.1),m=i*2.4+u*8,R=lerp(16,64,u)*(i%2?1:.72);if(h>0&&a<.5)feather(sin(m)>0?f:b,px+cos(m)*R,lerp(hy-150,hy-8,u)+sin(m)*R*.2,.62+i%3*.13,m+PI*.6,i%3?P.char:P.plume,S(h/.12)*K)}
 if(a>-.44&&a<.2)for(let i=0;i<3;i++){const k=1-S((a-.02)/.16);ribbon(b,f,u=>[lerp(X,px,u)+(i-1)*13*u,lerp(Y,y,u)+(i-1)*11*(1-u)+sin(u*5+i)*3,i===1],max(0,q-.6),q,i===1?13:7,tint(i===1?P.blaze:P.char,k),50)}
 if(a>=-.03){for(const s of [-1,1]){const h=a+.03-(s>0?.06:0),e=out(h/.11),k=1-S((h-.2)/.2);if(h<=0||k<.08)continue;const c=u=>[px+s*(-58+u*116),y-36+u*74-sin(u*PI)*15];tube(s>0?f:b,u=>c(u*e),u=>max(.8,9*sin(PI*min(1,u*.94+.03))**.75),P.blaze,k);for(let i=1;i<8;i++)if(i/8<e){const [x,Z]=c(i/8);feather(b,x-s*5,Z-9,.62,-s*.6-s*i*.05,P.char,k)}}}
 if(a>=0){hit(b,f,px,y,a,P.blaze,76,1780,32);wave(b,px,hy+5,106,P.blaze,a,.42,.26);dust(b,px,hy+7,54,18,a,280,.5);pyre(b,f,px,hy+5,7,42,24,a,.04,K)}
}});
hitting('ember-bird',{paint(b,f,{a,t,px,hy,d}){ // 燼羽側斬：半邊火翼張滿橫劈過來，羽尖燒成灰燼
 const q=S((a+.22)/.3),k=S((a+.25)/.03)*(1-S((a-.13)/.15)),X=px+d*50,Y=hy-34,n=(d>0?-PI/2:-PI/2)+d*lerp(1.0,-1.75,q);
 if(k>.08){for(let i=8;i>=0;i--){const m=n+d*i*.13,L=1.7-i*.115,x=X+cos(m)*(24*L+9),y=Y+sin(m)*(24*L+9)*.92;feather(i<4?f:b,x,y,L*1.02,aim(cos(m),sin(m)),i%3===0?P.blaze:i%3===1?P.plume:P.char,k);if(i<5)lick(b,X+cos(m)*49*L,Y+sin(m)*45*L,15,4.5,aim(cos(m),sin(m)),t+i,P.blaze,k)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.blaze,42,1790,14);const r=seeded(1791);for(let i=0;i<8;i++){const x=px-d*r()*50+(r()-.5)*24,h=a*(60+r()*70);feather(f,x-d*a*60,hy-64+r()*44+h*.5,.34,r()*6+a*8,P.char,1-S((a-.24)/.16))}}
}});

// ======== 古樹寄生妖 ========
// 寄生蝕液：三團黏液高高拋來，落地蝕出冒泡液窪，紅傘菌立刻從窪裡鑽出
add('tree-parasite-sap',{tint:'30,30,8',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-44,K=1-S((a-.42)/.24),X=sx-d*22,Y=sy-66;
 for(let i=0;i<3;i++){const at=(i-1)*.1,q=clamp((a-at+.52)/.52),gx=[24,0,-26][i],gy=[8,-44,4][i],tx=px+d*gx,ty=hy+gy,c=u=>[lerp(X,tx,u),lerp(Y,ty,u)-sin(u*PI)*(66+i*9)],w=a-at+.8;
  if(q<=0&&w>0)ball(f,X+(i-1)*11,Y-i%2*7,(4+i%2*2+7*w/.28),P.sap);else if(q<1&&q>0){tube(f,u=>c(max(0,q-.12*(1-u))),u=>1.5+u*(8.5+i%2*2),P.sap);const [x,Z]=c(q);ball(f,x,Z,10.5+i%2*2+sin(t*20+i),P.sap);for(let j=1;j<4;j++){const [u,v]=c(max(0,q-.13-j*.045));ball(b,u+sin(j*4)*4,v+j*4,4.4-j,P.sap)}}
  const h=a-at;if(h>=0&&h<.44){flare(f,tx,ty-6,34,P.sap,h,i,.18);for(let j=0;j<7;j++){const m=-PI*(j+.5)/7,v=70+j*3%4*28;ball(j%2?f:b,tx+cos(m)*v*h*1.3,ty-6+sin(m)*v*h*1.7+320*h*h,(5.6-j%3)*(1-h/.44)+.6,P.sap)}}}
 const p=out((a+.08)/.26);if(a>-.08&&K>.08){shape(b,px,hy+6,[-70,-20,70,20],0,(u,v)=>{const m=atan2(v*3.4,u),e=hypot(u/(62*p+.1),v/(17*p+.1))+(noise(m*20+90,40)-.5)*.34;return e<1?P.sap[e>.9?5:e>.76?2:noise(u*3+a*60,v*6)>.6?4:3]:0},P.sap[0],K);
  for(let i=0;i<9;i++){const u=frac(a*2.1+i*.37),x=px-48+i*12;bub(i%2?f:b,x,hy+4+i%3*4-u*13,(2.5+i%3*1.7)*sin(u*PI)+.6,P.sap,K)}
  for(const [i,[x,Z,s]] of [[-47,8,1.15],[-29,15,.85],[33,14,1],[50,7,1.3],[14,18,.7]].entries())mush(f,px+x,hy+Z,s,out((a-.08-i*.045)/.16)*(1+.12*sin(a*22+i)*(1-S(a/.4))),K)}
 if(a>=0){hit(b,f,px,y,a,P.sap,70,1800,28);motes(f,1801,14,px,hy-20,50,20,a,.8,P.sap,60)}
}});
hitting('tree-parasite',{paint(b,f,{a,t,px,hy}){ // 寄根噬合：兩排鬚根從腳下破土，像木顎一樣往中間咬攏
 const g=out((a+.24)/.16),cl=S((a+.08)/.1),k=1-S((a-.18)/.16);for(const s of [-1,1])for(let i=0;i<4;i++){const w=[0,.55,1,1.35][i],H=(62-i*9)*g;bough(i%2?b:f,u=>[px+s*(lerp(58,46,cl)-i*4-lerp(-6,42-i*3,cl)*u**1.7),hy+9-i*3-H*sin(u*PI*.56)*1.05],u=>6.6*(1-u*.86)-w*.7,k,i===1?1:0,P.char)}
 for(const s of [-1,1])for(let i=0;i<3;i++)tube(f,u=>[px+s*(56-i*7)+sin(u*7+i+t*5)*4*u,hy+8-u*(24+i*7)*g],u=>1.9*(1-u*.7),P.maple,k);if(a>-.24&&a<.2)dust(b,px,hy+8,56,14,a+.24,290,.44);if(a>=0){hit(b,f,px,hy-42,a,P.maple,42,1810,14);chips(f,px,hy-40,a,9,1811,P.char,P.char[0],1.1)}
}});

// ======== 火葉花妖 ========
const flower=(b,f,x,y,R,o,rot,p,k)=>{if(R<4)return;for(let i=0;i<8;i++){const m=rot+i*TAU/8;petal(b,x,y,R,R*.25*lerp(.5,1,o),m,i%2?p:P.maple,k)}for(let i=0;i<5;i++){const m=rot*-1.4+i*TAU/5;petal(f,x,y,R*.6,R*.17,m,P.dawn,k)}ball(f,x,y,R*.17,P.gold,k)};
// 火葉花粉：八瓣火花在妖身前綻放，金粉如河流湧來，沾身後點點爆燃
add('fireleaf-sprite-pollen',{tint:'46,28,8',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const X=sx-d*34,Y=sy-62,y=hy-46,o=out((a+1.26)/.5),k=1-S((a-.1)/.24),K=1-S((a-.46)/.22),pop=1+.18*beat(a,-.6,.16);if(k>.08){halo(b,X,Y,62*o,P.gold,k*.8);flower(b,f,X,Y,40*o*pop,o,a*1.1,P.scale,k);for(let i=0;i<8;i++){const m=i/8*TAU+a*2,r=out((a+.8-i*.03)/.2);ball(f,X+cos(m)*18*r,Y+sin(m)*18*r,2.4,P.gold,k*r)}}
 const r=seeded(1820);for(let i=0;i<58;i++){const s=r(),z=r(),w=r(),q=(a+.62-s*.5)/.5;if(q<=0)continue;if(q<1){const e=q*q*(3-2*q),n=z*TAU+q*5,A=(10+24*sin(q*PI))*w;ball(sin(n)>0?f:b,lerp(X,px,e)+cos(n)*A*.5,lerp(Y,y,e)-sin(q*PI)*22+sin(n)*A,1.6+z*2.2,i%5?P.gold:P.dawn)}else{const n=z*TAU+a*1.6,R=20+w*32;ball(sin(n)>0?f:b,px+cos(n)*R,y+(s-.5)*82+sin(n)*8,1.5+z*2,i%5?P.gold:P.dawn,K)}}
 if(a>-.5&&a<.16)ribbon(b,b,u=>[lerp(X,px,u),lerp(Y,y,u)-sin(u*PI)*22+sin(u*9-t*7)*5,true],S((a+.06)/.2),S((a+.6)/.4),15,tint(P.gold,.5),50);
 for(let i=0;i<9;i++){const h=a-i*.032,x=px+[0,-30,28,-14,34,-36,14,-2,22][i],Z=hy-[46,68,54,22,24,38,82,92,10][i];if(h>0&&h<.3){flare(i%2?f:b,x,Z,(i?26:44),i%3?P.gold:P.dawn,h,i,.2);lick(f,x,Z+6,22*(1-h/.3),6,0,t+i,P.blaze,1-S((h-.14)/.14))}}
 if(a>=0){hit(b,f,px,y,a,P.sun,70,1821,30);wave(b,px,hy+5,98,P.gold,a,.42,.26);for(let i=0;i<8;i++){const m=i/8*TAU+.2,v=out(a/.4)*66;petal(i%2?f:b,px+cos(m)*v,y+sin(m)*v*.8+a*a*90,17,5.4,m+PI/2+a*4,i%2?P.maple:P.scale,K)}}
}});
hitting('fireleaf-sprite',{paint(b,f,{a,t,px,hy,d}){ // 火葉旋花：六片火葉合成風車轉上身來，花心一亮、葉片甩散
 const q=clamp((a+.24)/.24),y=hy-46,k=1-S((a-.13)/.2),x=lerp(px+d*74,px,q),R=lerp(20,46,q),sp=out(a/.3)*22*(a>0);for(let i=0;i<6;i++){const m=i*TAU/6+a*15*(a<0?1:.4),X=x+sin(m)*sp,Y=lerp(hy-56,y,q)-cos(m)*sp;petal(i%2?f:b,X,Y,R,R*.27,m+.35,i%2?P.maple:P.scale,k);lick(b,X+sin(m)*R*.8,Y-cos(m)*R*.8,16,4.6,m-1.1,t+i,P.blaze,k)}
 ball(f,x,lerp(hy-56,y,q),6*k+1,P.sun,k);if(a>=0){hit(b,f,px,y,a,P.gold,42,1830,14);star(f,px,y,40*(1-a/.24),P.gold,4)}
}});

// ======== 炎甲蜥 ========
// 炎甲吐息：蜥口蓄起熔光，扇形火浪貼著地面捲到面前
add('lava-lizard-breath',{tint:'50,14,6',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const X=sx-d*40,Y=sy-30,y=hy-38,ch=S((a+1)/.5)*(1-S((a-.26)/.12)),head=clamp((a+.36)/.34),tail=S((a-.22)/.24),K=1-S((a-.4)/.24);
 if(ch>.08){halo(b,X,Y,30+26*ch,P.blaze,ch);ball(f,X,Y,4+6*ch*(a<-.36?1:.7),P.blaze,ch);if(a<-.32)gather(f,X,Y,a+1,.66,P.blaze,1840,34,56)}
 if(a>-.36&&tail<.98)for(const [i,o] of [-30,26,0].entries())cone(i===2?f:b,X,Y,px-d*20,y+o,i===2?23:19,i===2?P.blaze:P.plume,head,tail,t+i);
 for(let i=0;i<11;i++){const u=(i+.5)/11,h=a+.34-u*.32,s=i%2?1:-1,x=lerp(X,px-d*26,u),Z=lerp(sy,hy,u)+6+s*(5+u*13);if(h>0)lick(s>0?f:b,x,Z,(18+u*28)*out(h/.12)*(.85+.2*sin(t*9+i)),6+u*4,-d*.35,t+i*.6,P.blaze,1-S((a-.24-u*.14)/.22))}
 if(a>=0){hit(b,f,px,y-6,a,P.blaze,82,1841,40);pyre(b,f,px,hy+5,10,52,46,a,0,K,P.plume);wave(b,px,hy+5,112,P.blaze,a,.44,.26);embers(f,1842,12,px,hy-20,58,76,a,K);cracks(b,px,hy+6,66,out(a/.1),K,1843,P.blaze)}
}});
const lava=(g,x,y,s,an,seed,k=1)=>shape(g,x,y,[-11*s,-12*s,11*s,12*s],an,(u,v)=>{u/=s;v/=s;const e=abs(u)/9.5+(v>0?v/11:-v/8.5)*.82;if(e>1)return 0;const z=abs(u-1.6*(2*abs(frac(v/9+seed*.3)-.5)-.5)*2-v*.12);return z<.9?P.blaze[5]:z<1.8?P.blaze[3]:e>.84?P.blaze[2]:P.char[u+v<-2?4:u<2?3:2]},P.char[0],k);
hitting('lava-lizard',{paint(b,f,{a,t,px,hy,d}){ // 炎甲崩鱗：熔岩甲片由身側崩飛過來，縫裡的火還亮著
 const r=seeded(1850),k=1-S((a-.2)/.17);for(let i=0;i<9;i++){const o=(i-4)*.17,s=r(),q=(a+.25-(i*4%9)*.012)/.2,z=.85+r()*.55,x=px+d*(lerp(92,10,clamp(q))-abs(o)*18-26*clamp((q-1)/1.2)*(.4+s)+(i*5%3-1)*13),Y=hy-44+o*lerp(30,108,clamp(q*.62))+a*a*(a>0?160:0);if(q<=0)continue;lick(b,x+d*5,Y,24*z,5.5*z,d*1.5,t+i,P.blaze,k*.95);lava(i%2?f:b,x,Y,z,a*13+i*2,i,k)}
 if(a>=0){hit(b,f,px,hy-44,a,P.blaze,46,1851,14);chips(f,px,hy-40,a,9,1852,P.blaze,P.char[0],1.2)}
}});

// ======== 焚林蟒妖 ========
// 焚林噬咬：巨蟒貼地蜿蜒竄來，沿途草木起火，火焰蛇首當頭咬下
add('burning-python-strike',{tint:'48,14,10',foe:a=>[1,2].map(i=>({dx:i*.4,k:(.6-i*.2)*env(a,-.36,.02,.16),color:i===1?'rgba(255,130,40,.7)':'rgba(120,20,40,.8)'})),paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-46,K=1-S((a-.36)/.26),q=clamp((a+.42)/.42);for(let i=0;i<12;i++){const u=(i+.4)/12,h=a+.42-u*.38,x=lerp(sx-d*10,px+d*34,u),Y=lerp(sy,hy,u)+5+sin(u*11)*12;if(h>0){lick(sin(u*11)>0?f:b,x,Y,(24+i%3*9)*out(h/.1),8,-d*.25,t+i*.5,i%2?P.blaze:P.plume,K);if(i%4===1)maple(f,x,Y-20-h*70,6.5,h*9+i,1-S((h-.3)/.3),P.maple)}}
 const s=S((a+.2)/.14),bite=S((a+.04)/.06),k=S((a+.24)/.1)*(1-S((a-.14)/.18));if(k>.08){const X=px+d*lerp(66,34,s),Y=lerp(hy-122,hy-62,bite);tube(b,u=>[X+d*(4+u*42),Y+4-sin(u*PI)*30+u*44],u=>19-u*7,P.scale,k);for(let i=0;i<6;i++){const u=(i+.5)/6;lick(b,X+d*(4+u*42),Y-6-sin(u*PI)*36+u*44,30,8,d*.6,t+i,P.blaze,k)}viper(f,X,Y,1.72,d>0?PI-.35:.35,lerp(1.05,.12,bite),d>0?-1:1,P.scale,k);for(let i=0;i<4;i++)lick(b,X+d*(i*8-4),Y-13,28-i*2,7,d*.7,t+i*2,P.blaze,k)}
 if(a>=0){hit(b,f,px,y,a,P.blaze,80,1860,36);wave(b,px,hy+5,108,P.blaze,a,.42,.26);pyre(b,f,px,hy+5,8,48,36,a,.02,K);}
}});
// 焦木盤鎖：五條焦根由兩側破土拱起，在胸前交錯扣死，裂縫裡的餘火同時燃旺
add('burning-python-coil',{tint:'34,14,8',paint(b,f,{a,t,px,hy}){
 const k=1-S((a-.44)/.24),sq=S((a+.07)/.09),heat=.35+S((a+.1)/.12);if(k<.08)return;
 const R=[[-1,60,92,-.9,0],[1,63,78,-.76,1],[-1,56,60,-.6,1],[1,60,44,-.44,1],[-1,66,28,-.3,1]];
 for(const [i,[s,W,H,at,z]] of R.entries()){const q=S((a-at)/.34),w=lerp(W,W-13,sq);if(q<=0)continue;const c=u=>{const e=u*q;return [px+s*(-w*cos(e*PI*.93)*(1+.1*sin(e*7+i))),hy+9+(z?4:-6)*sin(e*PI)-sin(e*PI*.97)**.8*H+sin(e*13+i*2)*3.4]};bough(z?f:b,c,u=>1.5+7*min(1,u*6)**.6*(1-u*.62),k,heat);if(a-at<.4)dust(b,px-s*w,hy+8,20,10,a-at,300+i,.4);for(let j=1;j<4;j++){const u=j/4,[x,Y]=c(u);if(q>.5)shard(z?f:b,x,Y-4,12,3.4,s*(.6-j*.5),P.char,k*S((q-.5)/.3),i*4+j,P.char[0])}
  if(sq>.5)for(let j=0;j<3;j++){const [x,Y]=c(.3+j*.24);lick(z?f:b,x,Y-3,23*sq,6.4,s*.2,t+i+j,P.blaze,k)}}
 if(a>-.14)for(const s of [-1,1])ribbon(b,f,u=>{const m=u*TAU;return [px+cos(m)*lerp(44,31,sq),hy-(s<0?56:28)+sin(m)*8+s*cos(m)*5,sin(m)>0]},0,S((a+.14)/.12),7,tint(P.char,k),50);
 if(a>=0){hit(b,f,px,hy-44,a,P.blaze,72,1870,32);wave(b,px,hy+5,104,P.blaze,a,.42,.26);chips(f,px,hy-40,a,14,1871,P.char,P.char[0],1.2);embers(f,1872,10,px,hy-34,48,66,a,k)}
}});
hitting('burning-python',{paint(b,f,{a,t,px,hy,d}){ // 焚尾甩火：鱗尾從側面甩來，尾尖拉出一線火鞭
 const q=S((a+.24)/.27),k=S((a+.25)/.03)*(1-S((a-.14)/.16)),X=px+d*82,Y=hy-6,n=lerp(-1.5,.32,q),c=u=>{const m=n*(.35+.65*u);return [X-d*cos(m)*u*92,Y-20*sin(u*PI*.8)+sin(m)*u*78-10*u]};if(k>.08){for(let i=0;i<9;i++)tube(f,u=>c(min(1,(i+u*1.1)/9*.86)),u=>(4+7*min(1,(i+u)/2.4)**.7)*(1-(i+u)/12)*(.92+.14*sin(u*PI)),i%3===1?P.crim:P.char,k);tube(f,u=>c(.84+u*.2),u=>3.6*(1-u*.8),P.blaze,k);for(let i=0;i<6;i++){const [x,y]=c(.62+i*.08);lick(b,x,y,25-i,6.5,d*(1.3-q),t+i,P.blaze,k)}}
 if(a>-.1){const h=a+.1,e=out(h/.12),K=1-S((h-.26)/.18);ribbon(b,f,u=>{const m=-.9+u*2.2;return [px+d*24-d*cos(m)*56,hy-44+sin(m)*52,u>.4]},max(0,e-.8),e,8*K+1,tint(P.blaze,K),50)}if(a>=0)hit(b,f,px,hy-46,a,P.blaze,44,1880,16)
}});

// ======== 赤霞樹妖 ========
const branch=(g,x,y,L,an,k,t)=>{const c=cos(an),s=sin(an),T=(u,v)=>[x+c*u-s*v,y+s*u+c*v],B=u=>T(u*L,sin(u*4)*6);for(const [u,v,z] of [[.42,-26,.3],[.6,24,.25],[.76,-22,.22],[.9,19,.18]]){const [X,Y]=B(u);tube(g,e=>{const p=T(u*L+e*z*L*.8,sin(u*4)*6+v*e);return p},e=>4.6*(1-e*.75),P.char,k)}
 bough(g,B,u=>(1+9.5*min(1,u*3)**.7)*(1-u*.55),k,.4);for(let i=0;i<13;i++){const u=.4+i/13*.66,v=[0,-25,20,-14,28,-30,9,-20,23,-9,15,-14,4][i],[X,Y]=T(u*L+(i%3)*5,sin(u*4)*6+v);maple(g,X,Y,11+i%3*2.4,an+i*1.3+sin(t*6+i)*.12,k,i%4?P.maple:P.dawn)}};
// 赤霞重枝：滿掛紅楓的粗枝高舉過頂，連枝帶葉重重砸下
add('redmist-treant-smash',{tint:'46,16,14',paint(b,f,{a,t,px,hy,d}){
 const up=out((a+1.1)/.5),q=S((a+.2)/.2),k=S((a+1.1)/.16)*(1-S((a-.3)/.24)),X=px+d*94,Y=lerp(hy-4,hy-20,q),n=lerp(1.98,.06,q*q)-.16*S((a+.5)/.2)*(1-q)*-1+.07*beat(a,0,.12)*sin(a*50),an=d>0?PI+n:-n;
 if(k>.08)branch(f,X,Y,120*up,an,k,t);if(a>-.18&&a<.16)for(let i=0;i<4;i++){const R=112-i*21,K=1-S((a-.02)/.13);ribbon(b,b,u=>{const m=lerp(max(.1,n),min(1.98,n+1.1),u);return [X-d*cos(m)*R,Y-sin(m)*R,true]},0,1,8-i,tint(i%2?P.maple:P.dawn,K),36)}
 fall(f,1890,9,px+d*30,hy-120,a+.7,190,1.1);if(a>=0){const K=1-S((a-.42)/.22);slam(b,f,px,hy-34,a,P.maple,88,1891,40);cracks(b,px,hy+6,84,out(a/.1),K,1892);wave(b,px,hy+6,130,P.earth,a,.46,.26);wave(b,px,hy+6,96,P.maple,a-.05,.42,.26);dust(b,px,hy+8,88,28,a,310,.7);fall(f,1893,20,px,hy-40,a,420,.72);chips(f,px,hy-10,a,14,1894,P.char,P.char[0],1.3)}
}});
// 焦木護皮：焦黑樹皮一片片裹上樹身，猛然一震，三道赤弧接連飛斬
add('redmist-treant-bark',{tint:'40,18,8',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-46,k=1-S((a-.24)/.22),puls=beat(a,-.34,.12)+beat(a,-.22,.12)+beat(a,-.1,.12);
 if(k>.08)for(let i=0;i<7;i++){const g=out((a+1.02-i*.075)/.18),m=(i-3)*.42,x=sx+sin(m)*56*(1+.12*puls),Y=sy-12-(1-cos(m))*78+(i%2)*5;if(g<.05)continue;const s=1.05+i%2*.2;shape(f,x+sin(m)*(1-g)*60,Y-(1-g)*20,[-12*s,-20*s,12*s,20*s],m*.35,(u,v)=>{u/=s;v/=s;const e=abs(u)/10+max(0,abs(v)-9-3*sin(u*1.3+i))/8;if(e>1)return 0;const c=abs(u-sin(v*.33+i)*3.4);return c<.8?P.blaze[puls>.3?6:4]:c<1.6?P.blaze[2]:abs((v+u*.4+60)%7)<.8?P.char[1]:P.char[e>.8?(u<0?5:2):u<-2?4:3]},P.char[0],k*min(1,g*1.4));const h=a+.86-i*.075;if(h>0&&h<.12)star(f,x,Y,16*(1-h/.12),P.blaze,2.4)}
 if(puls>.1&&a<0)halo(b,sx,sy-46,70,P.blaze,puls*.7);for(let i=0;i<3;i++){const at=(i-2)*.09,q=clamp((a-at+.26)/.26),h=a-at,an=atan2(hy-sy,px-sx)+(i-1)*.22,Y=y+(i-1)*17;if(q>0&&h<.1){const x=lerp(sx-d*44,px,q),Z=lerp(sy-46,Y,q),K=1-S(h/.1);crescent(f,x,Z,27+i*4,an,P.blaze,K);crescent(b,x-cos(an)*12,Z-sin(an)*12,25+i*4,an,P.maple,K);for(let j=-1;j<2;j++)lick(b,x-cos(an)*14,Z+j*15,27,6,aim(-cos(an),-sin(an)),t+i+j,P.blaze,K)}
  if(h>=0&&h<.4){const e=out(h/.09),K=1-S((h-.15)/.2);tube(i%2?b:f,u=>[px+(u*e-.5)*112*-d,Y+(i-1)*(u-.5)*40-sin(u*PI)*13],u=>max(.8,6.6*sin(PI*min(1,u*.94+.03))),P.blaze,K)}}
 if(a>=0){hit(b,f,px,y,a,P.blaze,76,1900,34);wave(b,px,hy+5,100,P.blaze,a,.42,.26);chips(f,px,y,a,14,1901,P.char,P.char[0],1.2)}
}});
hitting('redmist-treant',{paint(b,f,{a,t,px,hy,d}){ // 赤霞楓扇：七片紅楓在枝頭排成扇面，一揮拂過、葉片飄散
 const q=S((a+.2)/.28),k=S((a+.25)/.04)*(1-S((a-.15)/.16)),X=px+d*52,Y=hy-10,c=lerp(.95,-.55,q);if(k>.08){for(let i=0;i<7;i++){const m=-PI/2-d*(c*-1+.55)+(i-3)*.24,R=68;tube(b,u=>[X+cos(m)*R*u,Y+sin(m)*R*u],u=>3*(1-u*.6),P.char,k);maple(f,X+cos(m)*(R+4),Y+sin(m)*(R+4),17,m+PI/2,k,i%2?P.maple:P.dawn)}ball(f,X,Y,5.5,P.char,k)}
 for(let i=0;i<3;i++)if(a>-.14)ribbon(b,b,u=>[px+d*(40-u*100),hy-72+i*24-sin(u*PI)*12,true],max(0,S((a+.14)/.2)-.5),S((a+.14)/.2),5,tint(P.dawn,1-S((a-.08)/.16)),30);if(a>=0){hit(b,f,px,hy-46,a,P.maple,42,1910,14);fall(f,1911,9,px,hy-46,a,260,.42)}
}});

// ======== 毒火祭司 ========
const bone=(g,x,y,s,an,k=1)=>{const c=cos(an),n=sin(an),T=(u,v)=>[x+c*u-n*v,y+n*u+c*v];tube(g,u=>T(0,10*s+u*66*s),()=>2.6*s,P.char,k);for(const w of [-1,1])tube(g,u=>T(w*(5+sin(u*2.6)*10)*s,(-4-u*22)*s),u=>3.4*s*(1-u*.85),P.ivory,k);
 shape(g,x,y,[-13*s,-14*s,13*s,17*s],an,(u,v)=>{u/=s;v/=s;const w=v<0?10*sqrt(max(0,1-(v/12)**2)):10-v*.42;if(v<-12||v>14||abs(u)>w)return 0;if(hypot((abs(u)-4.4)/2.9,(v-1)/3.3)<1)return hypot(abs(u)-4.4,v-1)<1.4?P.venom[6]:P.char[0];if(abs(u)<1.2&&v>5&&v<9)return P.char[1];return v>11&&abs(u)%3<1?P.char[2]:P.ivory[u<-3?6:u<4?5:3]},P.ivory[0],k);maple(g,...T(-14*s,-2*s),8*s,an-1.2,k);maple(g,...T(14*s,-2*s),8*s,an+1.2,k)};
// 毒焰咒矢：符紙先燒出箭形，紫綠雙焰纏著箭身貫穿目標
add('venomfire-priest-bolt',{tint:'28,10,36',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const X=sx-d*40,Y=sy-68,y=hy-47,an=atan2(y-Y,px-X),ca=cos(an),sa=sin(an),q=clamp((a+.24)/.24),g=out((a+.98)/.28),K=S((a+.72)/.2)*(1-S((a-.07)/.12)),x=a<-.24?X+d*8*S((a+.44)/.18):lerp(X+d*8,px-d*12,q),Z=a<-.24?Y:lerp(Y,y,q);
 if(a<-.2){halo(b,X,Y,48*g,P.tox,.9);for(let i=0;i<3;i++){const m=t*4+i*TAU/3,z=sin(m)>0;talisman(z?f:b,X+cos(m)*34*g,Y+sin(m)*10,.46,0,i,g*(1-S((a+.34)/.12)),max(.25,abs(sin(m))))}for(let i=0;i<5;i++)lick(b,X+(i-2)*7,Y+12,(22+i%2*10)*g,6,(i-2)*.2,t+i,i%2?P.venom:P.tox,1-S((a+.3)/.1))}
 if(K>.08){const L=a<-.24?.5:1;for(const s of [-1,1])tube(b,u=>[x-ca*(18+u*104*L)-sa*s*sin(u*11-t*26)*(4+u*11),Z-sa*(18+u*104*L)+ca*s*sin(u*11-t*26)*(4+u*11)],u=>6.4*(1-u)+.6,s<0?P.tox:P.venom,K);tube(f,u=>[x-ca*u*62,Z-sa*u*62],()=>2.3,P.char,K);shard(f,x+ca*4,Z+sa*4,27,8,aim(ca,sa),P.venom,K,5,P.venom[0]);for(const s of [-1,1])feather(f,x-ca*56+sa*6*s,Z-sa*56-ca*6*s,.46,aim(ca,sa)+s*.55,P.tox,K);talisman(f,x-ca*27,Z-sa*27+5,.52,an+(d>0?PI:0)+PI/2+.2*sin(t*20),0,K,.8)}
 if(a>=0){hit(b,f,px,y,a,P.tox,80,1920,36);lens(f,px-d*24,y,120,9,P.venom,a,.24,an);wave(b,px,hy+5,100,P.venom,a,.42,.26);const k=1-S((a-.36)/.24);for(let i=0;i<7;i++){const m=i/7*TAU+.4;lick(sin(m)>0?f:b,px+cos(m)*32,hy-30+sin(m)*24,(34+i%2*12)*out(a/.1),8.5,cos(m)*.5,t+i,i%2?P.venom:P.tox,k)}motes(f,1921,12,px,y,46,34,a,.8,P.venom,40)}
}});
// 毒火咒印：八方毒焰依序點起，往腳下咒印收攏，一口氣引爆成紫綠火柱
add('venomfire-priest-hex',{tint:'22,8,34',paint(b,f,{a,t,px,hy}){
 const K=1-S((a-.42)/.24),q=S((a+.2)/.2),g=S((a+1.1)/.5),R=lerp(76,10,q),boom=a>=0;if(K>.08&&g>.05){const Z=64*g;shape(b,px,hy+5,[-68,-20,68,20],0,(u,v)=>{const V=v/.27,e=hypot(u,V)/Z,m=atan2(V,u)+a*.9;if(e>1)return 0;if(e>.93||e>.6&&e<.66)return P.tox[4];if(e>.66)return abs(frac(m/TAU*8)-.5)<.12?P.venom[5]:P.tox[1];const z=hypot(u,V)*cos(frac(m/TAU*4)*TAU/4-PI/4);return abs(z-Z*.42)<2.4?P.venom[4]:P.tox[z<Z*.42?2:1]},0,K*.85)}
 if(a<.05)for(let i=0;i<8;i++){const m=i/8*TAU-PI/2+q*1.5,h=a+1.16-i*.105,z=sin(m)>0,x=px+cos(m)*R*1.06,Y=hy+5+sin(m)*R*.29;if(h<=0)continue;const s=out(h/.14)*(1+.7*beat(h,0,.1));halo(b,x,Y-14,24,i%2?P.venom:P.tox,.7);lick(z?f:b,x,Y,(38+4*sin(t*8+i))*s,10,q*cos(m)*-.7,t+i*.6,i%2?P.venom:P.tox,1);if(q>.05&&q<1)ribbon(b,b,u=>{const n=m-u*.8;return [px+cos(n)*R*(1+u*.7),hy+3+sin(n)*R*(1+u*.7)*.29,true]},0,1,6,tint(i%2?P.venom:P.tox,1-q*.5),18)}
 if(boom){const e=out(a/.12);for(let i=0;i<7;i++){const s=i-3;lick(abs(s)%2?f:b,px+s*13,hy+8+abs(s)%2*4,(128-abs(s)*24)*e*(1-.35*S((a-.2)/.3)),17-abs(s)*2,s*.09,t+i*.8,abs(s)%2?P.venom:P.tox,K*(abs(s)<2?.86:1))}hit(b,f,px,hy-44,a,P.tox,94,1930,46);wave(b,px,hy+6,128,P.tox,a,.46,.26);wave(b,px,hy+6,92,P.venom,a-.06,.4,.26);embers(f,1931,8,px,hy-30,56,80,a,0)}
}});
hitting('venomfire-priest',{paint(b,f,{a,t,px,hy,d}){ // 毒火杖擊：獸骨杖重重頓地，綠焰沿著地面竄到腳下
 const q=S((a+.24)/.1),k=S((a+.25)/.03)*(1-S((a-.16)/.15)),X=px+d*70;if(k>.08){bone(f,X,lerp(hy-104,hy-78,q),1,d*.1,k);halo(b,X,hy-78,30,P.venom,k)}
 for(let i=0;i<7;i++){const h=a+.14-i*.022,x=px+d*(62-i*12.5),K=1-S((h-.24-i*.012)/.16);if(h>0)lick(i%2?f:b,x,hy+4+(i%2?6:0),(22+i*5.5)*out(h/.07),7+i*.4,-d*.2,t+i*.7,i%3===1?P.sap:P.venom,K)}if(a>-.14&&a<.2)dust(b,X,hy+7,26,9,a+.14,320,.34);if(a>=0)hit(b,f,px,hy-38,a,P.venom,44,1940,16)
}});

// ======== 赤羽妖侯 ========
// 赤羽穿雲：一根丈長赤翎破開雲環直貫而來，雲霧被撕成兩半
add('crimson-feather-marquis-lance',{tint:'34,18,40',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const X=sx-d*30,Y=sy-84,y=hy-47,an=atan2(y-Y,px-X),ca=cos(an),sa=sin(an),q=clamp((a+.22)/.22),e=q*q,g=out((a+.86)/.34),K=S((a+.86)/.12)*(1-S((a-.08)/.12)),x=lerp(X+d*6*S((a+.4)/.16),px+d*4,e),Z=lerp(Y,y,e);
 const cx=lerp(X,px,.56),cy=lerp(Y,y,.56),open=S((a+.12)/.16),ck=S((a+.74)/.24)*(1-S((a-.02)/.2));if(ck>.08)for(let i=0;i<14;i++){const m=i/14*TAU+a*.5,R=lerp(17,40,open)*(1+i%3*.12);ball(i%2?f:b,cx+cos(m)*R*.55+ca*open*12,cy+sin(m)*R,(15-i%3*3.4)*(1-.2*open),P.air,ck)}
 if(a>-.72&&a<-.2)for(let i=0;i<8;i++){const m=i/8*TAU+a*7,R=54*(1-S((a+.72)/.46));feather(f,X+cos(m)*R,Y+sin(m)*R*.7,.5,m-PI/2,P.plume,1-S((a+.3)/.08))}
 if(K>.08){halo(b,x,Z,52,P.plume,K);if(a>-.22)for(let i=0;i<5;i++)ribbon(b,b,u=>[x-ca*(40+u*120)-sa*(i-2)*(8+u*7),Z-sa*(40+u*120)+ca*(i-2)*(8+u*7),true],0,min(1,q*1.4),i===2?11:5,tint(i%2?P.air:P.plume,K),30);const s=2.5*g;feather(f,x-ca*25*s*.4,Z-sa*25*s*.4,s,aim(ca,sa),P.plume,K);shard(f,x+ca*s*15,Z+sa*s*15,22,7,aim(ca,sa),P.gold,K*g,3,P.gold[0])}
 if(a>=0){hit(b,f,px,y,a,P.plume,84,1950,40);lens(f,px-d*28,y,132,10,P.gold,a,.25,an);wave(b,px,hy+5,104,P.plume,a,.42,.26);const r=seeded(1951);for(let i=0;i<10;i++){const m=r()*TAU,v=60+r()*70,z=out(a/.45);feather(i%2?f:b,px+cos(m)*v*z,y+sin(m)*v*z*.8+a*a*90,.45+r()*.3,m+a*7,i%3?P.plume:P.sun,1-S((a-.36)/.24))}}
}});
// 焰翎風暴：翎羽繞身越捲越高，中央火柱被旋風扯直
add('crimson-feather-marquis-storm',{tint:'50,16,8',paint(b,f,{a,t,px,hy}){
 const g=S((a+.95)/.6),k=1-S((a-.4)/.26),spin=t*5+max(0,a+.9)**2*5,H=150*g;if(k<.08||g<.03)return;const W=v=>15+v*v*46+v*10;
 for(let i=0;i<5;i++){const s=i-2;lick(i%2?f:b,px+s*9,hy+7,(112-abs(s)*22)*g*(a>=0?1.12:.72),13-abs(s)*1.5,sin(t*7+i)*.1,t+i,s%2?P.blaze:P.plume,k*(i%2?.84:1))}
 for(let i=0;i<5;i++){const v=(i+.5)/5,m=spin*(1.25-v*.4)+i*2.1;ribbon(b,f,u=>{const n=m-u*3.4,R=W(v+u*.06);return [px+cos(n)*R,hy+4-(v+u*.07)*H+sin(n)*R*.24,sin(n)>0]},0,1,8-v*2,tint(i%2?P.blaze:P.gold,k),44)}
 for(let i=0;i<13;i++){const v=frac(i/13+a*.55),m=spin*(1.25-v*.4)+i*2.39,R=W(v)*1.13,z=sin(m)>0;feather(z?f:b,px+cos(m)*R,hy+2-v*H+sin(m)*R*.24,(.74+v*.3),(z?-1:1)*(.95+.25*cos(m*2)),i%3?P.plume:P.crim,k*S(v*7)*(1-S((v-.86)/.14)))}
 dust(b,px,hy+8,60,16,max(0,frac((a+1)*1.4)*.5),330,.5);if(a>=0){hit(b,f,px,hy-50,a,P.blaze,90,1960,46);wave(b,px,hy+6,126,P.blaze,a,.46,.26);pyre(b,f,px,hy+6,9,58,38,a,0,k)}
}});
const small=(g,x,y,s,flap,n,p,k=1)=>{if(k<.1)return;const w=sin(flap)*9;for(const z of [-1,1])tube(g,u=>[x+n*(1-u*4)*s+z*u*13*s,y-(w*u+sin(u*PI)*4)*s],u=>s*3.6*(1-u*.82),p,k);tube(g,u=>[x+n*(9-u*19)*s,y+u*3*s],u=>s*(1+2.8*sin(PI*min(1,u+.12))),p,k);shard(g,x+n*11*s,y,5*s,1.8*s,n*PI/2,P.gold,k,1,P.gold[0])};
// 羽族戰吼：群鳥應聲從兩側飛來，羽光在身前凝成展翼護徽；護盾期間護徽與三隻飛鳥仍在
add('crimson-feather-marquis-rally',{tint:'50,24,10',ward:'shield',paint(b,f,{a,t,px,hy,m,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0,X=px+m*lerp(34,42,low),Y=hy-48,g=held?1:out((a+.34)/.34),z=lerp(1,.76,low);if(k<.08)return;
 if(!held)for(let i=0;i<3;i++){const h=a+.94-i*.2;if(h>0&&h<.5)arc(b,f,px+m*18,hy-62,16+h*120,.9,0,TAU,4,soft(P.gold),1-h/.5)}
 for(let i=0;i<12;i++){const q=(a+.98-i*.05)/.62,s=i%2?1:-1;if(held||q<=0||q>=1)continue;const e=q*q;small(i%3?f:b,lerp(px+s*(120+i*6),X,e),lerp(hy-120+i*17%86,Y,e)-sin(q*PI)*22,1.05-e*.45,t*17+i,-s,i%3?P.plume:P.gold,S(q*6)*(1-S((q-.86)/.14)))}
 if(held)for(let i=0;i<3;i++){const n=t*1.5+i*TAU/3,s=sin(n)>0;small(s?f:b,px+cos(n)*62,hy-70+sin(n)*16-i*5,.62,t*11+i,sin(n)>0?-1:1,i?P.plume:P.gold)}
 if(g>.05){halo(b,X,Y,58*g,P.gold,k*(held?.35:.6+.5*beat(a,0,.3)));for(let i=0;i<4;i++)for(const s of [-1,1]){const n=s*(.62+i*.36),L=(1.12-i*.13)*z*g;feather(i%2?b:f,X+sin(n)*27*L,Y+6*z-cos(n)*27*L,L,n,i%2?P.crim:P.plume,k)}feather(f,X,Y-24*z*g,1.05*z*g,0,P.sun,k);shape(f,X,Y+6*z,[-15*z,-17*z,15*z,22*z],0,(u,v)=>{u/=z*g;v/=z*g;const w=v<0?13:13*sqrt(max(0,1-(v/20)**2));if(abs(u)>w||v<-14||v>20)return 0;if(abs(u)>w-2||v<-12)return P.gold[u+v<0?5:3];const e=abs(u)/6+abs(v-1)/9;return e<1?P.teal[u<0?5:4]:P.maple[u<0?4:3]},P.gold[0],k)}
 if(a>=0&&a<.6){flare(f,X,Y,58,P.gold,a,5,.24);wave(b,px,hy+6,116,P.gold,a,.44,.26);sparks(f,1970,28,X,Y,a,190,P.plume,80,.42)}
}});
hitting('crimson-feather-marquis',{paint(b,f,{a,t,px,hy,d}){ // 赤羽短刺：翎穗短刃繞半圈反握刺出，紅穗隨後甩直
 const y=hy-46,q=S((a+.1)/.11),sp=S((a+.24)/.14),k=S((a+.25)/.03)*(1-S((a-.15)/.14)),X=px+d*lerp(64,-8,q)-d*0,an=(d>0?PI:0)+(1-sp)*-d*PI*1.1;if(k>.08){const c=cos(an),s=sin(an);for(let i=0;i<3;i++)tube(b,u=>[X-c*(30+u*34)+sin(u*6+t*18+i)*3,y-s*(30+u*34)+(i-1)*u*11+u*u*8],u=>3.6*(1-u*.6),P.maple,k);spear(f,X,y,62,an,P.scale,P.gold,k,1.25);feather(f,X-c*36,y-s*36-8,.62,aim(-c,-s)+d*.35,P.plume,k)}
 if(a>=0){hit(b,f,px,y,a,P.plume,42,1980,14);lens(f,px-d*20,y,72,6,P.gold,a,.2)}
}});

// ======== 焚天朱雀 ========
// 朱雀焚空：火凰自高處掠過長空，尾焰拖成天幕，天火一路砸在腳下
add('burning-sky-vermilion-plunge',{tint:'56,14,8',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-48,q=clamp((a+.62)/.62),K=1-S((a-.4)/.26),go=S((a-.02)/.36),c=u=>u<1?[lerp(sx+d*8,px+d*12,u),lerp(sy-96,hy-58,u)-sin(u*PI)*26]:[px+d*12-d*(u-1)*150,hy-58-(u-1)*66],e=q*q*.55+q*.45+go*.9,k=S((a+.66)/.16)*(1-S((a-.16)/.2));
 if(a>-.62){for(let i=0;i<5;i++)ribbon(b,b,u=>{const [x,Y]=c(u*max(.01,e));return [x,Y+(i-2)*(8+(1-u)*9)+sin(u*9-t*9+i)*5*(1-u),true]},max(0,.25*S((a+.1)/.3)),1,i===2?17:10,tint(i%2?P.blaze:P.plume,K*(1-S((a-.1)/.3))),60)}
 if(k>.08){const [x,Y]=c(e),[X,Z]=c(e+.03);halo(b,x,Y,74,P.blaze,k);bird(b,f,x,Y,1.2,atan2(Z-Y,X-x),.62+.38*sin(t*13),P.blaze,k)}
 for(let i=0;i<9;i++){const u=(i+.5)/9,at=-.34+u*.4,x=lerp(sx-d*50,px-d*30,u),Y=lerp(sy,hy,u)+(i%2?10:2),h=a-at;if(h>-.2&&h<0){const z=1+h/.2;lick(f,x+d*(1-z)*26,Y-(1-z)*110,27,7.5,d*.24,t+i,P.blaze)}else if(h>=0)lick(i%2?f:b,x,Y,(38+i%3*10)*out(h/.08),9.5,0,t+i*.6,i%3?P.blaze:P.plume,K)}
 if(a>=0){hit(b,f,px,y,a,P.blaze,96,1990,54);wave(b,px,hy+6,132,P.blaze,a,.46,.26);pyre(b,f,px,hy+6,10,56,50,a,0,K,P.plume);for(let i=0;i<9;i++){const m=-PI*(i+.5)/9,v=out(a/.5)*(46+i*5%4*18);feather(i%2?f:b,px+cos(m)*v,y+sin(m)*v*.8+a*a*110,.7,m+a*6,i%2?P.plume:P.sun,K)}}
}});
// 焚天蓄墜：翎羽在高空聚成一輪烈日，朱雀裹著日火垂直墜下，火浪向外翻開
add('burning-sky-vermilion-charge',{tint:'58,18,6',paint(b,f,{a,t,px,hy,sx,sy,d}){
 const y=hy-44,mv=S((a+.72)/.59),li=S((a+1.45)/.68)-S((a+.28)/.28),X=lerp(sx,px+d*15,mv),Y=lerp(sy,hy,mv)-50-54*li,K=1-S((a-.44)/.26),q=S((a+.3)/.28),g=S((a+1.3)/.8);
 if(a<-.02){const x=X,Z=Y,R=(9+25*g)*(1+.05*sin(t*22));halo(b,x,Z,R*3.4,P.blaze,.9*g);for(let i=0;i<12;i++){const m=i/12*TAU+t*1.6;lick(b,x+cos(m)*R*.82,Z+sin(m)*R*.82,R*(.7+.3*(i%2)),R*.24,q>.05?aim(d*.5,-1)+sin(m)*.5:m+PI/2,t+i,P.blaze,g)}ball(b,x,Z,R,P.blaze,g);
  for(let i=0;i<14;i++){const h=clamp((a+1.36-i*.05)/.5),m=i*2.4+h*3,r=lerp(96,R,h*h);if(h>0&&h<1)feather(sin(m)>0?f:b,X+cos(m)*r,Y+sin(m)*r*.62,.72,aim(-cos(m),-sin(m)*.62),i%3?P.plume:P.sun,S(h*5)*(1-S((h-.86)/.14)))}
  if(q>.04)for(let i=0;i<5;i++)ribbon(b,b,u=>[x+(i-2)*(9+u*3)+d*u*34,Z-u*92*q,true],0,1,i===2?15:8,tint(i%2?P.plume:P.blaze,q),36)}
 if(a>=0){hit(b,f,px,y,a,P.blaze,112,2000,64);cracks(b,px,hy+6,96,out(a/.1),K,2001,P.blaze);for(const [n,R,H,at] of [[12,1,58,0],[14,1.7,38,.07]])for(let i=0;i<n;i++){const m=i/n*TAU+.2,h=a-at,r=(26+out(h/.34)*36)*R;if(h>0)lick(sin(m)>0?f:b,px+cos(m)*r,hy+6+sin(m)*r*.27,H*out(h/.09)*(1-.4*S((h-.2)/.3)),H*.19,cos(m)*.55,t+i*.7,i%2?P.blaze:P.plume,K)}wave(b,px,hy+6,150,P.blaze,a,.5,.26);wave(b,px,hy+6,112,P.gold,a-.06,.44,.26);dust(b,px,hy+8,96,28,a,340,.7);for(let i=0;i<10;i++){const m=-PI*(i+.5)/10,v=out(a/.5)*(58+i*7%5*15);feather(i%2?f:b,px+cos(m)*v,y+sin(m)*v*.9+a*a*130,.75,m+PI/2+a*5,i%2?P.plume:P.sun,K)}}
}});
// 不滅翎盾：十二枚赤金長翎由外合攏成火苞；護盾期間翎片降到半身高，邊緣不停燃著
add('burning-sky-vermilion-shield',{tint:'54,22,6',ward:'shield',paint(b,f,{a,t,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0;if(k<.08)return;const cl=held?1:S((a+.3)/.3),rot=t*(held?.32:.5),R=lerp(72,58,cl);halo(b,px,hy-44,84,P.blaze,k*(held?.28:.3+.5*beat(a,0,.35)));
 quills(b,f,px,hy+10,12,R,lerp(78,48,low),rot,lerp(.95,.3,cl)*lerp(1,1.35,low),P.plume,k,i=>held?1:out((a+1.08-i*.055)/.22));
 for(let i=0;i<12;i++){const m=rot+(i+.5)/12*TAU,z=sin(m)>0,g=held?1:out((a+.3-i%4*.05)/.2);lick(z?f:b,px+cos(m)*R,hy+10+sin(m)*R*.26,lerp(26,17,low)*g,6,cos(m)*.2,t+i*.8,i%3?P.blaze:P.sun,k)}
 if(!held)for(let i=0;i<12;i+=2){const h=a+.86-i*.055,m=rot+i/12*TAU;if(h>0&&h<.12)star(f,px+cos(m)*R,hy-34+sin(m)*R*.26,18*(1-h/.12),P.gold,2.4)}
 if(a>=0&&a<.6){flare(b,px,hy-52,72,P.gold,a,4,.24);wave(b,px,hy+6,124,P.blaze,a,.44,.26);sparks(f,2010,30,px,hy-46,a,190,P.gold,60,.45)}
}});
// 天火禁域：七道天火依序從天而降，圍成火域；降攻期間七簇矮火與火線守住四周
add('burning-sky-vermilion-prison',{tint:'50,10,14',ward:'zone',paint(b,f,{a,t,px,hy,held}){
 const k=held?1:1-S((a-.5)/.25),low=held?S((a-.45)/.35):0;if(k<.08)return;const R=lerp(66,56,low),V=i=>{const m=i/7*TAU-PI/2+.24;return [px+cos(m)*R,hy+5+sin(m)*R*.28,sin(m)>0]},lit=held?1:S((a+.1)/.12);
 shape(b,px,hy+5,[-R-3,-R*.29,R+3,R*.29],0,(u,v)=>{const e=hypot(u,v/.28)/R;return e<1?P.maple[e>.94?4:noise(u*2+t*9,v*7)>.62?2:1]:0},0,k*lit*(held?.4:.6));
 for(let i=0;i<7;i++){const j=i*3%7,at=-.92+i*.13,h=a-at,[x,y,z]=V(j),G=z?f:b;if(h<-.16)continue;if(h<0&&!held){const q=1+h/.16;lick(f,x,y-(1-q*q)*170,50,9,0,t+i,P.blaze);continue}
  const H=held?lerp(44,30,low):lerp(94,44,S((h-.12)/.3));for(const o of [-1,1])lick(G,x+o*5,y+2,H*.62,6,o*.22,t+i+o,P.plume,k);lick(G,x,y+3,H*(.94+.08*sin(t*9+i)),lerp(10.5,8,low),0,t+i*.9,P.blaze,k);if(!held&&h<.34){flare(f,x,y-8,36,P.blaze,h,i,.2);dust(b,x,y+2,19,8,h,350+i,.34)}}
 if(lit>.05)for(let i=0;i<7;i++){const p=V(i),q=V((i+1)%7),z=p[2]||q[2];ribbon(b,f,u=>[lerp(p[0],q[0],u),lerp(p[1],q[1],u)-8-sin(u*PI)*(z?5:11)+sin(u*9+t*7)*1.5,z],0,lit,4.5,tint(P.maple,k),20)}
 if(a>=0&&!held){hit(b,f,px,hy-40,a,P.blaze,72,2020,34);wave(b,px,hy+6,118,P.maple,a,.44,.26)}
}});
// 浴火回生：翎羽結成火繭，繭殼燒裂後一對火翼向上展開，金焰升騰
add('burning-sky-vermilion-renewal',{tint:'58,26,6',paint(b,f,{a,t,px,hy}){
 const y=hy-50,g=out((a+1.34)/.4),br=S((a+.02)/.05),k=1-S((a-.52)/.24),puls=max(beat(a,-.66,.16),beat(a,-.34,.16));if(k<.08)return;halo(b,px,y,(66+18*puls)*g,P.blaze,.6+.4*puls);
 if(br<1){const s=g*(1+.05*puls),cr=S((a+.6)/.55);shape(f,px,y,[-42*s,-56*s,42*s,56*s],0,(u,v)=>{u/=s;v/=s;const e=hypot(u/(38+v*.1),v/54);if(e>1)return 0;const j=floor((v+60)/12),c=frac((u+(j%2)*7+70)/14)-.5,w=(v+60)%12;if(cr>.05&&e<.2+cr*.9&&abs(noise(u*2.3+9,v*2.1)-.5)<.03+cr*.045)return P.gold[6];if(w>11.4-abs(c)*abs(c)*34)return P.plume[2];return P.plume[abs(c)<.06?5:e>.86?2:u<-8?5:u<9?4:3]},P.plume[0],S((a+1.34)/.2)*.94)}
 for(let i=0;i<9;i++){const m=i/9*TAU+t*.9,z=sin(m)>0;lick(z?f:b,px+cos(m)*44,hy+7+sin(m)*12,(34+i%3*9)*g*(a>0?1.25:1),8.5,cos(m)*-.18,t+i*.7,i%2?P.blaze:P.sun,k)}
 if(a>=0){const o=out(a/.24);for(const s of [-1,1])for(let i=7;i>=0;i--){const n=s*(.12+i*.215)*o,L=(2.0-i*.13)*lerp(.4,1,o);feather(i%2?b:b,px+s*13+sin(n)*25*L,y+12-cos(n)*25*L,L,n,i%3===0?P.sun:i%3===1?P.plume:P.crim,k)}
  const r=seeded(2030);for(let i=0;i<14;i++){const m=r()*TAU,v=90+r()*90,x=px+cos(m)*(30+v*a),Y=y+sin(m)*(40+v*a)+220*a*a;feather(i%2?f:b,x,Y,.42+r()*.2,m+a*9,P.plume,1-S((a-.34)/.2))}flare(f,px,y,74,P.sun,a,6,.24);wave(b,px,hy+6,126,P.gold,a,.46,.26);motes(f,2031,20,px,hy-34,54,30,a,.86,P.gold,72)}
}});
hitting('burning-sky-vermilion',{paint(b,f,{a,t,px,hy,d}){ // 朱雀擒日：四根金爪由上扣下，爪心燃起一輪小日
 const q=S((a+.2)/.2),k=S((a+.25)/.04)*(1-S((a-.14)/.15)),y=hy-40,X=px+d*5,Y=lerp(hy-134,hy-90,q),cl=q;if(k>.08){const R=9+10*S((a+.12)/.14);halo(b,X,y,R*2.6,P.blaze,k);for(let i=0;i<9;i++){const m=i/9*TAU+t*3;lick(b,X+cos(m)*R*.8,y+sin(m)*R*.8,R*.95,R*.27,m+PI/2,t+i,P.blaze,k)}ball(b,X,y,R,P.blaze,k);for(let i=0;i<5;i++)feather(i%2?f:b,X+d*8+(i-2)*8,Y-20-i%2*7,.86,PI+(i-2)*-.24,i%2?P.plume:P.crim,k);for(const [i,s] of [-1,-.38,.38,1].entries()){const w=lerp(42,27,cl);tube(abs(s)<.5?f:b,u=>[X+s*(5+sin(u*2.5)*w),Y+u*lerp(58,66,cl)],u=>u<.6?5.4:max(.6,5.4*(1-(u-.6)/.41)),P.sun,k)}ball(f,X,Y,7,P.sun,k)}
 if(a>=0){hit(b,f,X,y,a,P.blaze,50,2040,18);embers(f,2041,7,px,hy-20,36,48,a,1-S((a-.24)/.16))}
}});

// ---- 接回怪物路由 ----
const host=id=>root.PixelScarletArt?.route(id)||root.PixelVermilionArt?.route(id);
let warded=-1e9;
function mount(id,route,art){
 if(!route)return;const paint=art.paint;if(art.ward==='shield')art.paint=(b,f,A)=>{warded=performance.now();paint(b,f,A)};
 F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id;
}
for(const id in SKILL)mount(id,host(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 翎盾與護徽本身就是護盾，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&key==='shield'&&performance.now()-warded<120||owns.call(F,id,key);
Object.assign(F.kit,{lick,maple,petal,bough,viper,bird,mush,pyre,embers,fall});
})(window);
