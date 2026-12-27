// 像素版特效 P17（二）：五行秘境土行四怪的 12 招技能與 4 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；岩甲、城牆與鎮壓的山留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.comber)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,gem,rock,dust,trail,orbit,sweep,horn,scute,peak,paw}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
P.terra=pal('1c1008 3c2414 684020 98683c c49458 e4c48c fcecc8');
P.granite=pal('14120e 2e2a22 524a3c 7c705a a89a7c d0c4a4 f4ecd4');
P.pelt=pal('120804 28140a 442412 643a1e 885430 b07c4c dcb080');
P.ochre=pal('2c1404 6c3408 b4640c e89c20 fcc84c fce894 fffce0');
P.turf=pal('0e1c08 1c3810 34601c 548c28 84b83c b8dc68 e8f8b0');
P.geist=pal('102424 1c4844 2c7c70 50b49c 8ce0c4 c8f8e0 f8fff8');
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL['element-'+id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
// 岩壁：參差頂緣、層理與左亮右暗；moss 為頂端青苔厚度
const bluff=(g,x,y,W,H,an,seed,k,p=P.granite,moss=0)=>{if(H<4||W<3||k<.08)return;shape(g,x,y,[-W-5,-H-4,W+5,6],an,(u,v)=>{const e=clamp(-v/H),w=W*(1-.3*e)*(1+.08*sin(v*.19+seed*3)+.05*sin(v*.47+seed)),q=u/W,top=H*(.86-.2*abs(q-.3*sin(seed*2))+.09*sin(u*.23+seed*4)+.05*sin(u*.61+seed)),low=2.5*sqrt(max(0,1-q*q))+1.4*sin(u*.5+seed);if(abs(u)>w||-v>top||v>low)return 0;const z=-v-top+moss*(.7+.5*sin(u*.7+seed));if(moss&&z>0)return P.turf[z>moss*.5?5:3];if(-v>top-2)return p[6];const c=u+v*.34+5*sin(v*.11+seed),l=v+3*sin(u*.13+seed)+u*.16,f=mod(c+seed*7,W*.92);if(f<1.5&&noise(floor(v/9)*37+seed*20,90)>.28)return p[1];if(f<3.2)return p[5];const n=mod(l+seed*5,15);if(n<1.3&&noise(floor(u/8)*41+seed*30,floor(l/15)*17+60)>.45)return p[1];if(u<-w+3)return p[5];if(u>w-4)return p[2];return f<W*.42?p[4]:p[u>w*.35?2:3]},p[0],k)};
// 土浪：地面翻起的碎土
const spoil=(b,f,x,y,h,n,sp,seed,p=P.terra)=>{if(h<0||h>.6)return;for(let i=0;i<n;i++){const v=((i+.5)/n-.5+(noise(i*37+seed*90,20)-.5)*.12)*2*sp,w=.4+noise(i*53+seed*70,60);if(i%2)rock(b,x+v*(h+.2),y-w*sp*1.25*h+470*h*h,3+w*5,h*9+i,i+seed,i%3?p:P.granite,1-S((h-.36)/.2));else shard(i%4?b:f,x+v*(h+.2),y-w*sp*1.25*h+470*h*h,10+w*9,5+w*3,h*8+i,i%3?p:P.granite,1-S((h-.36)/.2),i+seed,P.granite[0])}};

// ======== 土行妖獸 ========
add('5-1-01','34,20,8',(b,f,{a,t,px,hy})=>{ // 岩爪：兩側石指破土而起，向內扣合抓緊
 const k=S((a+.62)/.1)*fade(a,.28,.26),g=S((a+.62)/.32),c=S((a+.15)/.15)**2,open=S((a-.18)/.2);if(k>.08)for(const s of [-1,1]){for(let i=0;i<4;i++){const z=i%2,L=(82-abs(i-1.5)*9)*g,x=px+s*(44+i*7-c*7),bend=lerp(.42,1.42,c*(1-open*.5)),y=hy+(z?12:2)-i;const C=u=>{const n=-s*bend*u*1.25+s*.42;return [x+sin(n)*u*L*.86,y-cos(n*.62)*u*L*(1-.12*c*u)]};for(let j=3;j>=0;j--){const [X0,Y0]=C(j*.24),[X1,Y1]=C(j*.24+.3);shard(z?f:b,X0,Y0,hypot(X1-X0,Y1-Y0)*(j===3?1.5:1.25),14.5-j*2.6-i*.6,aim(X1-X0,Y1-Y0),(i+j)%2?P.granite:P.terra,k,i*4+j,P.granite[0])}}dust(b,px+s*52,hy+7,26,9,a+.6,9801+s,.5);cracks(b,px+s*48,hy+8,26*g,1,k,9803+s,P.terra)}
 if(a>=0){hit(b,f,px,hy-46,a,P.ochre,72,9805,26);chips(f,px,hy-46,a,16,9806,P.granite,P.granite[0],1.4);spoil(b,f,px,hy-20,a,10,110,1);wave(b,px,hy+7,86,P.terra,a,.42,.27)}
});
const PLATE=[[0,-8,46,13],[0,-24,43,13],[0,-41,40,13],[0,-58,37,12.5],[0,-74,31,12]];
add('5-1-02','36,26,10',(b,f,{a,t,px,hy,held})=>{ // 厚土皮甲：五層厚岩自下而上披覆，最後一層壓上才算完成
 const k=held?1:fade(a,.5,.25);if(k<.08)return;halo(b,px,hy-40,64,P.ochre,k*.4*(held?1:S((a+.5)/.5)));
 for(let i=0;i<5;i++){const h=held?9:a+.64-i*.16,q=S(h/.15);if(q<.05)continue;const [,y,W,H]=PLATE[i],Y=hy+y*.92-(1-q)*46;for(const g of [b,f])for(let j=0;j<4;j++){const m=(j+.5)/4*PI+(g===b?PI:0)+i*.4*(g===b?1:.0),x=px+cos(m)*W*1.02,yy=Y+sin(m)*W*.2;if(g===f&&abs(cos(m))<.5&&i>1&&i<5)continue;scute(g,x,yy,W*.34,H,cos(m)*-.16,i%2?P.granite:P.terra,P.granite[5],P.ochre[3],k*q,h<.3?1-h/.3:0)}
  if(h<.4&&h>.12)chips(f,px,Y,h-.12,7,9811+i,P.granite,P.granite[0],1);if(h>.1&&h<.5)wave(b,px,hy+7,50+i*11,P.terra,h-.1,.38,.27)}
 for(const s of [-1,1])for(let i=0;i<3;i++)if(held||a>-.1+i*.03)shard(b,px+s*(27+i*8),hy-66+i*17,25-i*3,9,s*(.5+i*.2),i%2?P.granite:P.terra,k,i+3,P.granite[0]);
 if(!held&&a>=0){hit(b,f,px,hy-46,a,P.ochre,64,9817,18);dust(b,px,hy+8,64,12,a,9818,.55)}
},'shield');
add('5-1-03','38,22,8',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 碎石衝撞：岩球一路翻滾撞上目標，崩成滿地石塊
 const q=S((a+.6)/.6)**1.35,k=S((a+.66)/.08),X=lerp(sx-d*34,px+d*20,q),Y=lerp(sy,hy,q)-29-abs(sin(q*PI*3))*13*(1-q);if(a<.015&&k>.08){for(let i=1;i<6;i++){const u=max(0,q-i*.06),x=lerp(sx-d*34,px+d*20,u);dust(b,x,hy+6,17,8,.08+i*.06,9821+i,.5)}trail(b,X,Y,X+d*66*S(q*3),Y+4,42,P.terra,k*.9,t);rock(f,X,Y,29,-d*q*13,5,P.terra,k);for(let i=0;i<8;i++){const m=i/8*TAU-d*q*13,r=i%2?20:17;rock(f,X+cos(m)*r,Y+sin(m)*r,11+i%3*2,m,i+3,i%3?P.granite:P.terra,k)}rock(f,X-3,Y-3,13,-d*q*13,9,P.granite,k);for(let i=0;i<5;i++){const h=mod(t*4+i/5,1);rock(b,X+d*(20+h*46),hy+4-sin(h*PI)*22,3.4,h*9,i,P.terra,k*(1-h))}}
 if(a>=0){hit(b,f,px,hy-44,a,P.ochre,86,9827,34);spoil(b,f,px,hy-34,a,22,190,2,P.granite);chips(f,px,hy-40,a,20,9828,P.granite,P.granite[0],1.8);dust(b,px,hy+8,72,15,a,9829,.6);cracks(b,px,hy+8,68,out(a/.1),fade(a,.4,.25),9830,P.terra);wave(b,px,hy+7,108,P.terra,a,.44,.27)}
});
basic('土行妖獸',(b,f,{a,t,px,hy,d})=>{ // 岩牙犁地：雙牙自低處鏟起，犁出兩列翻飛的土塊
 const q=S((a+.15)/.17)**1.2,k=vis(a,.14);if(k>.08){for(const z of [0,1]){const x=px+d*(lerp(80,14,q)+z*30),y=hy+3+z*8-q*q*26;horn(z?f:b,x,y,48,d>0?PI*1.12:-PI*.12,d*24,7,P.ivory||P.stone,k);tube(z?f:b,u=>[x+d*(u*8-2),y+u*5-1],()=>6.4,P.terra,k);tube(b,u=>[lerp(px+d*98,x,u),hy+6+z*8],u=>max(.8,5*sin(u*PI)**.5),P.terra,k)}}
 for(let z=0;z<2;z++)for(let i=0;i<6;i++){const x=px+d*(80-i*17),h=a+.13-i*.024;if(h>0&&h<.5)rock(z?f:b,x+d*(10+i*3)*h*3,hy+4+z*8-(170+i%3*46)*h+560*h*h,5.6+i%3*1.6,h*11+i,i+z*7,i%3?P.terra:P.granite,1-S((h-.36)/.13))}
 if(a>=0){hit(b,f,px,hy-34,a,P.ochre,42,9831,14);dust(b,px,hy+7,44,10,a,9832,.45);wave(b,px,hy+6,56,P.terra,a,.34,.28)}
});

// ======== 土行妖王 ========
add('5-2-01','40,24,6',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 地裂擊：地縫自怪物腳下一路裂到目標，金色地氣向上迸發
 const q=S((a+.55)/.55),k=S((a+.6)/.08)*fade(a,.42,.27);if(k>.08){const C=u=>[lerp(sx-d*18,px-d*46,u),lerp(sy,hy,u)+8+sin(u*21)*5+sin(u*47)*2],o=q;tube(b,u=>C(u*o),u=>max(1,(10+3*sin(u*31))*(1-u**6)*S(u*9)),P.terra,k);tube(b,u=>C(.02+u*o*.95),u=>max(.7,4.6*(1-u**6)*S(u*9)),P.ochre,k);for(let i=0;i<9;i++){const u=.08+i*.105,h=(o-u)*.55;if(h<=0)continue;const [x,y]=C(u),g=out(h/.1);for(const s of [-1,1])shard(s>0?f:b,x+s*8,y+s*3,(17+i%3*6)*g,8,s*.55,i%2?P.granite:P.terra,k,i+s,P.terra[0]);const z=S(h/.05)*(1-S((h-.18)/.18));if(z>.08)tube(b,w=>[x+sin(w*7+t*9)*2,y-w*(40+i*5)*g],w=>max(.7,4.6*(1-w)),P.ochre,z)}}
 if(a>=0){hit(b,f,px,hy-40,a,P.ochre,80,9841,30);const e=out(a/.16),z=fade(a,.22,.26);for(let i=0;i<7;i++){const s=(i-3)/3;tube(i%2?f:b,u=>[px+s*(24+u*24),hy+8-u*(118-abs(s)*46)*e],u=>max(.8,(9-abs(s)*3)*(1-u)**.7),P.ochre,z);shard(i%2?b:f,px+s*44,hy+10,(38-abs(s)*8)*e,11,s*.6,i%2?P.granite:P.terra,fade(a,.36,.26),i,P.terra[0])}spoil(b,f,px,hy,a,12,140,3);wave(b,px,hy+8,112,P.ochre,a,.44,.27)}
});
add('5-2-02','36,24,8',(b,f,{a,t,px,hy,m,held})=>{ // 岩甲反震：整片岩甲震動，岩屑朝來襲的方向彈射回去
 const k=held?1:fade(a,.5,.25),g=held?1:S((a+.6)/.42);if(k<.08)return;const beat=held?max(0,1-mod(t,1.3)/.32):a>=0?max(0,1-a/.32):0,j=beat*3.4*sin(t*74);halo(b,px,hy-42,68,P.ochre,k*(.28+.6*beat));
 for(let i=0;i<9;i++){const n=-.35+i/8*(PI+.7),R=lerp(100,55,g),x=px-cos(n)*R*.98+j,y=hy-31-sin(n)*R*.94+j*.4,z=i===0||i===8;scute(z?f:b,x,y,16,20,n-PI/2,i%2?P.terra:P.granite,P.granite[5],P.ochre[beat>.2?5:3],k*g,beat)}
 for(const s of [-1,1])for(let i=0;i<2;i++)scute(f,px+s*(39+i*9)+j,hy+2-i*21,13,16,s*(.22+i*.12),i?P.granite:P.terra,P.granite[5],P.ochre[beat>.2?5:3],k*g,beat);
 const h=held?mod(t,1.3):a;if(h>=0&&h<.5){for(let i=0;i<11;i++){const v=(noise(i*37+90,40)-.5)*1.7,L=52+out(h/.42)*(58+i%3*12);shard(i%2?f:b,px+m*cos(v)*L,hy-44+sin(v)*L*.8+h*h*60,13-i%3*2,5.4,m*(PI/2+v*m)+(m<0?0:0),i%2?P.granite:P.ochre,k*(1-S((h-.26)/.2)),i,P.terra[0])}for(let i=0;i<2;i++){const w=h-i*.08,e=out(w/.36);if(w>0)tube(f,u=>{const n=(u-.5)*1.7;return [px+m*cos(n)*(50+42*e),hy-42+sin(n)*(50+30*e)]},u=>max(.7,4.4*sin(u*PI)),P.ochre,k*(1-S((w-.14)/.22)))}}
 if(!held&&a>=0){hit(b,f,px,hy-44,a,P.ochre,58,9851,14);wave(b,px,hy+7,104,P.terra,a,.44,.27)}
},'shield');
add('5-2-03','30,22,12',(b,f,{a,t,px,hy,held})=>{ // 山嶽鎮壓：山影先罩下，整座山落地把目標壓在山腳
 const q=held?1:S((a+.3)/.3)**2.2,k=held?1:S((a+.75)/.2)*fade(a,.6,.24);if(k<.08)return;const sh=held?1:S((a+.8)/.6),y=hy+7-(1-q)*150;shape(b,px,hy+7,[-88,-21,88,21],0,(u,v)=>hypot(u/(84*sh),v/(19*sh))<1?P.terra[0]:0,0,k*.8);
 peak(b,px-45,y+1,33,76,3,P.granite,k);peak(b,px+46,y+2,31,68,5,P.terra,k);peak(b,px,y-3,57,140,7,P.granite,k);
 for(const [s,x,w,h] of [[-1,-52,20,33],[1,53,20,30],[-1,-28,17,20],[1,27,18,22],[1,0,19,13]])bluff(f,px+x,y+9,w,h,s*.04,w+h+s,k,x%2?P.granite:P.terra,4);
 if(held){const h=mod(t,1.6);if(h<.5){wave(b,px,hy+9,96,P.terra,h,.45,.25);dust(b,px,hy+9,72,8,h,9861,.5)}for(let i=0;i<4;i++){const e=mod(t*.8+i/4,1);rock(f,px+((i*47)%110-55),hy-30+e*38,2.8,e*7,i,P.granite,sin(e*PI))}}
 if(!held&&a>=0){hit(b,f,px,hy-24,a,P.ochre,88,9862,26);spoil(b,f,px,hy+4,a,20,170,4);dust(b,px,hy+9,98,17,a,9863,.62);cracks(b,px,hy+9,104,out(a/.1),fade(a,.5,.25),9864,P.terra);for(let i=0;i<2;i++)wave(b,px,hy+9,146-i*36,P.terra,a-i*.09,.5,.26)}
},'bind');
basic('土行妖王',(b,f,{a,t,px,hy,d})=>{ // 山熊拍地：寬掌高舉拍落，五枚爪印陷進地面
 const q=S((a+.14)/.14)**2,k=vis(a,.05),x=px+d*lerp(38,4,q),y=lerp(hy-128,hy-26,q);if(k>.08){for(let i=0;i<3;i++)tube(b,u=>[x+(i-1)*17+d*u*12,y-20-u*(34+i%2*14)],u=>max(.7,3.4*(1-u)*S(q*4)),P.stone,k*S(q*4));tube(f,u=>[x+d*u*62,y-6-u*50+sin(u*PI)*-7],u=>14.5+3.5*u,P.pelt,k);for(let i=0;i<13;i++){const u=.3+i*.055,w=(i%3-1)*10.5;tube(f,e=>[x+d*u*62+w*.62-d*e*9,y-6-u*50+w*d*.77+e*8-4],e=>max(.6,2.9*(1-e)),i%2?P.pelt:[P.pelt[0],P.pelt[1],P.pelt[1],P.pelt[2],P.pelt[2],P.pelt[3],P.pelt[4]],k)}tube(f,u=>[x+d*13+(u-.5)*25*.9,y-20+d*(u-.5)*24],()=>4.6,P.jin,k);shape(f,x,y,[-31,-46,31,30],-d*.14,(u,v)=>{if(hypot(u/26,(v-1)/17)<1){if(v>10-abs(u)*.1)return P.pelt[1];return P.pelt[u<-13?4:v<-9?4:noise(u*.6+90,v*.35+60)>.7?2:3]}return 0},P.pelt[0],k);for(let i=0;i<5;i++)horn(f,x+(i-2)*10.4,y+12-abs(i-2)*3,17,PI/2+(i-2)*-.12,-d*3,5,P.stone,k)}
 if(a>=0){const z=1-S((a-.26)/.13);hit(b,f,px,hy-24,a,P.ochre,50,9871,15);for(let i=0;i<5;i++)shape(b,px+(i-2)*19,hy+8-abs(i-2)*3,[-7,-9,7,9],(i-2)*.16,(u,v)=>{const w=5.4*(1-abs(v)/9);return abs(u)>w?0:P.terra[u<-w*.3?0:1]},P.ochre[3],z);dust(b,px,hy+8,60,12,a,9872,.42);spoil(b,f,px,hy,a,9,120,5);wave(b,px,hy+7,72,P.terra,a,.36,.28)}
});

// ======== 土行魔尊 ========
add('5-3-01','40,22,6',(b,f,{a,t,px,hy})=>{ // 大地崩裂：七道斷層依序隆起、外翻，碎石滑落
 const k=fade(a,.42,.28);if(k<.08)return;for(let i=0;i<7;i++){const s=[-3,3,-2,2,-1,1,0][i],h=a+.6-i*.1,q=out(h/.15);if(h<=0)continue;const x=px+s*24,z=abs(s)%2,H=(100-abs(s)*13)*q,y=hy+(z?13:3);bluff(s===0||!z?b:f,x,y,17,z?H*.42:H,s*(.06+.12*S((h-.1)/.4)),i+2,k,i%2?P.terra:P.granite,s===0||!z?6:4);shape(b,x,y+2,[-24,-5,24,5],0,(u,v)=>hypot(u/22,v/4)<1?P.ochre[v<0?1:3]:0,0,k*q);if(h<.45){dust(b,x,y+3,23,8,h,9881+i,.45);chips(f,x,y-H*.7,h,6,9891+i,P.granite,P.granite[0],1)}if(h>.2){const e=(h-.2)*1.4;rock(f,x+s*4+e*s*17,y-H*.6*max(0,1-e*e*3),4.6,e*9,i,P.granite,k)}}
 if(a>=0){hit(b,f,px,hy-38,a,P.ochre,86,9898,32);cracks(b,px,hy+9,106,out(a/.1),k,9899,P.ochre);spoil(b,f,px,hy-10,a,14,170,6);wave(b,px,hy+9,126,P.terra,a,.46,.27)}
});
const rampart=(g,x,y,W,H,k,seed,cren=1)=>{if(H<4||k<.08)return;shape(g,x,y,[-W-3,-H-9,W+3,3],0,(u,v)=>{const V=-v;if(V>H){return cren&&V<H+7&&abs(u)<W+2&&mod(u+W+2,12)<7.4?P.granite[V>H+5?6:mod(u+W+2,12)<2?5:4]:0}if(V<-2||abs(u)>W+(V>H-5?2:0))return 0;if(V>H-5)return P.granite[V>H-2?6:3];const r=floor(V/9),n=mod(u+(r%2)*8+90,16),m=mod(V,9);if(m<1.3||n<1.3)return P.granite[1];const c=noise(floor((u+(r%2)*8+90)/16)*37+seed*50,r*41+20);return m>7.4||n<2.6?P.granite[5]:c>.72?P.terra[4]:c<.24?P.granite[2]:P.granite[u>W*.5?3:4]},P.granite[0],k)};
add('5-3-02','34,28,14',(b,f,{a,t,px,hy,held})=>{ // 玄岩壁壘：城牆升起，左右雙塔合圍，玉閂扣上
 const k=held?1:fade(a,.5,.25),g=held?1:S((a+.9)/.5),c=held?1:S((a+.3)/.3)**1.5;if(k<.08)return;halo(b,px,hy-50,72,P.geist,k*.4*c);rampart(b,px,hy-3,54,66*g,k,1);const X=lerp(82,57,c);for(const s of [-1,1]){rampart(b,px+s*X,hy+3,15,94*g,k,3+s);if(g>.7){tube(b,u=>[px+s*X,hy+3-94*g-7-u*20],()=>1.7,P.jin,k);shape(b,px+s*X,hy-116*g,[-1,0,24,13],0,(u,v)=>{const y=v-2*sin(u*.35-t*5);return u<0||y<1||y>11-(u>15?abs(y-6)<(u-15)*.6?99:0:0)?0:P.geist[y<3?4:u<4?2:3]},P.geist[0],k);shape(f,px+s*X,hy-48,[-4,-8,4,8],0,(u,v)=>abs(u)<3&&v>-6+abs(u)*.8&&v<6?P.ochre[v<0?4:3]:0,P.granite[1],k)}}
 rampart(f,px,hy+15,52,20*g,k,7);if(c>.5){const L=26*S((c-.5)/.5);shape(f,px,hy+5,[-L-3,-6,L+3,6],0,(u,v)=>{const A=abs(u);if(A>L||abs(v)>4.4)return 0;return A>L-5?P.jin[v<0?5:3]:P.geist[v<-2?6:v<1?4:3]},P.geist[0],k)}
 if(!held){if(a<0)dust(b,px,hy+10,84,9,mod(a+.9,.3),9901,.4);if(a>=0){hit(b,f,px,hy-44,a,P.geist,62,9902,14);dust(b,px,hy+12,92,13,a,9903,.55);wave(b,px,hy+10,124,P.terra,a,.46,.27)}}
},'shield');
add('5-3-03','40,26,6',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 地脈吸收：目標腳下的地脈亮起，土黃靈氣沿地面流回怪物，自腳底吸入身體
 const g=S((a+1.15)/.4),k=S((a+1.15)/.14)*fade(a,.44,.28);if(k<.08)return;const X=sx,Y=sy,flow=S((a+.75)/.55);cracks(b,px,hy+8,86*g,1,k,9911,P.ochre);halo(b,px,hy+2,58,P.ochre,k*.5*g);
 for(let i=0;i<4;i++){const s=i-1.5,C=u=>[lerp(px,X,u),lerp(hy,Y,u)+8+s*6*sin(u*PI)+sin(u*11+i*2)*3];tube(i<2?b:f,u=>C(u*flow),u=>max(.8,3.3*sin(min(1,u*1.1+.06)*PI)**.4),P.terra,k);for(let j=0;j<5;j++){const u=mod(t*.9+j/5+i*.07,1);if(u<flow){const [x,y]=C(u);lens(i<2?b:f,x,y-1,9,2.8,P.ochre,t,6.3,0);ball(i<2?b:f,x,y-1,3.2,P.ochre,k)}}}
 for(let i=0;i<10;i++){const m=i*2.4,h=mod(t*1.1+i*.13,1);if(a<.1)ball(i%2?f:b,px+cos(m)*(34-h*8),hy-46+h*54,(4.4-i%3)*(1-h*.4),P.ochre,k*g*sin(h*PI))}
 const u0=S((a+.35)/.35);if(u0>.05){halo(b,X,Y-38,60*u0,P.ochre,k*.8);for(let j=0;j<4;j++)ribbon(b,f,u=>{const m=u*5+t*3.4+j*TAU/4,R=42*(1-u*.55);return [X+cos(m)*R,Y+7-u*78*u0+sin(m)*R*.25,sin(m)>0]},0,1,5,tint(j%2?P.ochre:P.terra,k),30);const p=1+.12*sin(t*12);ball(f,X,Y-44,8*u0*p,P.ochre,k);star(f,X,Y-44,20*u0*p,P.ochre,3)}
 if(a>=0){hit(b,f,px,hy-30,a,P.ochre,64,9912,24);wave(b,px,hy+8,100,P.ochre,a,.44,.27);wave(b,X,Y+8,92,P.ochre,a-.06,.44,.27);motes(f,9913,16,X,Y-40,44,40,a,.7,P.ochre,46)}
});
const mallet=(g,x,y,s,d,gap,k)=>{for(let i=3;i>=0;i--){const c=(i-1.5)*(12+gap),j=(i%2?-1:1)*gap*.9;shape(g,x+c*d*s,y+j,[-8*s,-28*s,8*s,28*s],0,(u,v)=>{u=u*d/s;v/=s;const A=abs(v),H=i===3?26:23.5;if(abs(u)>6.6||A>H-(abs(u)>5?1.6:0))return 0;if(i===3)return A>22?P.jin[v<0?6:3]:abs(A-8)<1.5||A<1.5?P.jin[4]:P.granite[u<-2?5:v>8?3:4];if(v<-H+4)return P.terra[6];if(i===0&&A<H-3&&A>H-6)return P.jin[v<0?5:3];const n=mod(v+2*sin(u*.6+i)+i*4,12);return n<1.4?P.terra[1]:u<-4.6?P.terra[5]:v>9?P.terra[2]:P.terra[n<5?4:3]},P.terra[0],k)}};
basic('土行魔尊',(b,f,{a,t,px,hy,d})=>{ // 層岩擂錘：方錘平推，錘面石層逐節錯開，命中時撞合
 const q=S((a+.17)/.17)**1.5,k=vis(a,.13),x=px+d*lerp(98,34,q),y=hy-46,gap=a<0?4.2*sin(clamp((a+.25)/.25)*PI)+.6:max(0,1.6-a*30);if(k>.08){tube(b,u=>[x+d*(20+u*46),y+u*9],()=>4,P.terra,k);mallet(f,x,y,1.1,-d,gap,k)}
 if(a>=0){hit(b,f,px+d*4,y,a,P.ochre,50,9921,16);chips(f,px,y,a,14,9922,P.granite,P.granite[0],1.3);for(let i=0;i<3;i++){const e=out(a/.2);tube(b,u=>[px-d*(6+i*13+32*e),y+(u-.5)*(58-i*13)],u=>max(.8,4.4*sin(u*PI)),i%2?P.terra:P.ochre,1-S((a-.14)/.2))}dust(b,px,hy+7,40,9,a,9923,.4);wave(b,px,hy+6,56,P.terra,a,.34,.28)}
});

// ======== 土行守護者 ========
const FIVE=[[-66,1,30,82,P.granite],[66,2,30,74,P.terra],[-37,14,24,49,P.terra],[38,15,25,45,P.granite],[0,-7,41,116,P.granite]];
add('5-4-01','30,26,14',(b,f,{a,t,px,hy})=>{ // 五嶽鎮魂：五座形狀不同的山峰依序落在五方，中央魂影被壓住
 const k=fade(a,.46,.28);if(k<.08)return;const w=S((a+1)/.2)*(1-S((a+.02)/.22)),s=S((a+.5)/.5);if(w>.08){const Y=hy-112+s*46,H=56*(1-s*.45);for(let i=0;i<3;i++)tube(b,u=>[px+(i-1)*(12+u*9)+sin(u*7+t*6+i)*5,Y+8+u*H],u=>max(.7,8*(1-u)),P.geist,w);shape(b,px,Y,[-25,-24,25,46],0,(u,v)=>{const A=abs(u),head=hypot(u/12,(v+6)/14)<1,w=v<8?0:21-abs(v-14)*.3-max(0,v-14)*.35+3*sin(v*.5-t*7);if(!head&&(A>w||v>40+4*sin(u*.6+t*8)))return 0;if(head){if(A>2.4&&A<7.6&&abs(v+7-A*.3)<1.7)return P.geist[0];return P.geist[u<-4?5:v<-12?5:4]}return P.geist[A>w-2.4?5:v>26?2:u<-5?4:3]},P.geist[1],w)}
 for(let i=0;i<5;i++){const [x,y,W,H,p]=FIVE[i],h=a+.72-i*.18,q=S((h+.2)/.2)**2.2;if(h<-.2)continue;const Y=hy+y+4-(1-q)*140,g=y>10?f:b,z=k*S((h+.2)/.06);if(i===1){bluff(g,px+x,Y,W*.8,H,0,4,z,p,7)}else if(i===3){for(const e of [-1,1,0])bluff(g,px+x+e*13,Y+(e?0:2),11,H*(e?.72:1),e*.12,i+e+3,z,p,4)}else if(i===2){for(const e of [-1,1])peak(g,px+x+e*9,Y+(e>0?2:0),17,H*(e>0?.72:1.1),e+5,e>0?P.granite:p,z)}else{peak(g,px+x,Y,W,H,i*3+2,p,z);if(i===4)shape(g,px+x,Y-H,[-13,-2,13,21],0,(u,v)=>v>=0&&abs(u)<v*.44+1&&v<15+4*sin(u*1.3)?P.granite[u<0?6:5]:0,0,z)}if(h>=0){hit(b,f,px+x,hy+y-12,h,P.ochre,i===4?70:34,9931+i,i===4?22:8);dust(b,px+x,hy+y+5,W*1.2,10,h,9937+i,.5);wave(b,px+x,hy+y+4,i===4?132:52,P.terra,h,.42,.27)}}
 if(a>=0){cracks(b,px,hy+9,104,out(a/.1),k,9943,P.ochre);motes(f,9944,14,px,hy-30,46,24,a,.7,P.geist,54)}
});
add('5-4-02','32,28,14',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 不動神山：本體與山岩連成一體，衝擊撞上紋絲不動，山勢順地推向目標
 const g=S((a+1.15)/.7),k=S((a+1.15)/.12)*fade(a,.46,.28);if(k<.08)return;halo(b,sx,sy-58,92*g,P.ochre,k*.4);peak(b,sx-47,sy+2,30,83*g,4,P.terra,k);peak(b,sx+47,sy+2,30,76*g,6,P.granite,k);peak(b,sx,sy-3,57,134*g,9,P.granite,k);for(const [x,w,h] of [[-43,18,34],[42,19,38],[-20,15,17],[20,15,16]])bluff(f,sx+x,sy+10,w,h*g,0,w+h,k,x<0?P.terra:P.granite,5);
 for(const [i,at] of [-.42,-.24].entries()){const h=a-at,q=S((h+.2)/.2);if(h<-.2)continue;const X=sx-d*46,Y=sy-48-i*17;if(h<0){const x=lerp(sx-d*118,X,q);for(let j=0;j<3;j++)tube(f,u=>[x-d*(8+u*(30+j*7)),Y+(j-1)*7],u=>max(.7,2.4*(1-u)),P.stone,1);rock(f,x,Y,12,q*9,i+4,P.granite,1)}else if(h<.4){star(f,X,Y,23*(1-h/.4),P.stone,4);chips(f,X,Y,h,7,9951+i,P.granite,P.granite[0],.9);tube(f,u=>{const n=(u-.5)*2;return [X-d*(cos(n)*(8+44*h)),Y+sin(n)*(15+50*h)]},u=>max(.7,3.6*sin(u*PI)),P.ochre,1-S((h-.12)/.24))}}
 const q=S((a+.2)/.2);if(q>.03){for(let i=0;i<6;i++){const u=(i+1)/6,h=(q-u*.92)*.5+max(0,a);if(h<=0)continue;const x=lerp(sx-d*50,px,u);bluff(i%2?f:b,x,hy+(i%2?13:5),13,(28+i*9)*out(h/.1),-d*.16,i+3,k,i%2?P.terra:P.granite,4);dust(b,x,hy+9,18,7,h,9953+i,.45)}}
 if(a>=0){hit(b,f,px,hy-42,a,P.ochre,86,9960,30);const e=out(a/.13);for(const s of [-1,0,1])bluff(s?f:b,px+s*31,hy+(s?14:2),s?15:23,(s?36:96)*e,s*.16,s+6,k,s?P.terra:P.granite,6);spoil(b,f,px,hy-8,a,14,160,7);cracks(b,px,hy+9,92,e,k,9961,P.terra);wave(b,px,hy+9,122,P.terra,a,.46,.27)}
});
add('5-4-03','42,20,6',(b,f,{a,t,px,hy})=>{ // 天崩地裂：上下岩層對撞，裂光自接縫向四方迸發
 const q=S((a+.55)/.55)**2.1,k=S((a+.9)/.16)*(1-S((a-.05)/.14)),sh=a<0?sin(t*61)*2*S((a+.6)/.4):0,Y=hy-48;if(k>.08){const slab=(g,y,s,W,H,seed)=>shape(g,px+sh*s,y,[-W-2,-H-12,W+2,H+12],0,(u,v)=>{const V=v*s,edge=H*.62+9*noise(floor((u+W)/9)*37+seed*60,20)-4;if(abs(u)>W*(1-.16*abs(V/H))-4*noise(floor(V/5)*31+seed*40,50)||V<-H+7*noise(floor((u+W)/8)*29+seed*70,80)||V>edge)return 0;if(V>edge-2.4)return P.ochre[5];if(V>edge-5)return P.ochre[3];const l=V+4*sin(u*.07+seed)+u*.08+60,n=mod(l,12),r=floor(l/12),p=(r+(s>0?0:1))%2?P.granite:P.terra,c=u+V*.5+6*sin(V*.2+seed);if(n<1.3)return p[1];if(mod(c+seed*9,37)<1.6)return P.granite[1];return p[n<3?5:mod(c+seed*9,37)<14?4:n>9?2:3]},P.granite[0],k);const g0=lerp(108,21,q);slab(b,Y-g0,1,72,24,2);slab(b,Y+min(g0,62),-1,76,24,5);for(let i=0;i<8;i++){const h=mod(t*1.5+i/8,1);rock(i%2?f:b,px+((i*43)%120-60),Y-g0+24+h*52,4,h*8,i,P.granite,k*sin(h*PI)*(1-q))}for(let i=0;i<6;i++){const h=mod(t*1.3+i/6,1);rock(i%2?f:b,px+((i*37)%120-60),hy+6-h*42,3.6,h*8,i+9,P.terra,k*sin(h*PI))}}
 if(a>=0){hit(b,f,px,Y,a,P.ochre,112,9971,46);const e=out(a/.14),z=fade(a,.24,.28);for(let i=0;i<11;i++){const m=i/11*TAU+.14,L=(i%2?112:82)*e;tube(i%2?f:b,u=>{const j=(noise(floor(u*7)*53+i*70,30)-.5)*17*u;return [px+cos(m)*(9+u*L)-sin(m)*j,Y+sin(m)*(9+u*L*.74)+cos(m)*j]},u=>max(.8,6.8*(1-u)),i%3?P.ochre:P.terra,z)}spoil(b,f,px,Y,a,24,230,8,P.granite);for(let i=0;i<10;i++){const m=i/10*TAU,r=30+72*out(a/.4);shard(i%2?f:b,px+cos(m)*r,Y+sin(m)*r*.72+a*a*90,25-i%3*5,12,m+PI/2+a*5,i%2?P.granite:P.terra,fade(a,.3,.28),i,P.granite[0])}cracks(b,px,hy+9,116,out(a/.1),fade(a,.42,.26),9972,P.ochre);wave(b,px,hy+9,146,P.ochre,a,.5,.27);dust(b,px,hy+9,96,16,a,9973,.6)}
});
basic('土行守護者',(b,f,{a,t,px,hy,d})=>{ // 磐盾合嶺：石盾直插地面，兩片斜立岩壁從左右合擊
 const q=S((a+.25)/.12)**1.6,c=S((a+.13)/.13)**1.8,k=vis(a,.17);if(k>.08){const X=px+d*88,Y=lerp(hy-88,hy-33,q);shape(b,X,Y,[-27,-41,27,43],0,(u,v)=>{const w=24*(v>14?1-((v-14)/29)**1.6:v<-28?1-((-28-v)/14)**2*.4:1),A=abs(u);if(A>w||v>42||v<-39)return 0;if(A>w-3.4||v<-35)return P.granite[u+v<0?6:2];const e=max(A*1.25,abs(v)*.86);if(e>19)return P.granite[mod(v+u,12)<1.5?1:4];if(e>16)return P.jin[u+v<0?5:3];return mod(e,6)<2?P.terra[1]:P.terra[4]},P.granite[0],k);for(const s of [-1,1]){const x=px+s*lerp(76,24,c),L=lerp(.5,-.16,c)*s;bluff(s<0?b:f,x,hy+(s<0?5:12),18,83*S((a+.2)/.09),L,s+4,k,s<0?P.granite:P.terra,6);dust(b,x,hy+9,20,7,a+.2,9981+s,.4)}}
 if(a>=0){hit(b,f,px,hy-46,a,P.ochre,48,9983,16);chips(f,px,hy-50,a,14,9984,P.granite,P.granite[0],1.3);spoil(b,f,px,hy-44,a,7,120,9);wave(b,px,hy+6,58,P.terra,a,.34,.28)}
});

// ---- 接回怪物路由 ----
const warded={shield:-1e9,counter:-1e9,bind:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 岩甲與城牆本身就是護盾、壓住人的山本身就是束縛，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===(key==='bind'?0:1)&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{bluff,rampart});
})(window);
