// 像素版特效 P18（一）：通用怪物與舊名錄的野獸、蟲、蝠與石怪，12 招技能與 12 種普攻。畫面設計見 docs/pixel-vfx-batches.csv。
// 怪物走位、命中時間、音效鍵沿用各招原有路由；護體、反擊架勢、撕裂傷與回音留在場上直到解除。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.bluff)return;
const {tint,P,S,clamp,hex,noise,halo,shard,star,lerp,lens,wave,motes,chips,ribbon,shape,tube,ball,cracks,slam,lick,gem,rock,dust,drop,trail,sweep,gash,horn,scute,xtal,bluff,stoneFist,claw}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,sqrt}=Math,TAU=PI*2,hypot=(x,y)=>sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,aim=(dx,dy)=>atan2(dx,-dy),mod=(v,n)=>(v%n+n)%n,pal=s=>s.split(' ').map(hex);
const wrap=art=>{const paint=art.paint;art.paint=(b,f,A)=>paint(b,f,{...A,px:A.ex,hy:A.ey,sx:A.sx,sy:A.hy,d:A.sx<A.ex?-1:1,m:A.px>A.ex?1:-1,vx:A.px,vy:A.py});return art};
const SKILL={},NORMAL={},add=(id,tone,paint,ward)=>SKILL[/^\d/.test(id)?'region-normal-'+id+'-skill':id]=wrap({tint:tone,paint,ward}),basic=(id,paint)=>NORMAL['normal/monster/'+id]=wrap({nodim:true,paint});
const vis=(a,e=.15)=>S((a+.25)/.03)*(1-S((a-e)/.14)),fade=(a,e=.4,w=.26)=>1-S((a-e)/w),hit=slam;
P.fae=pal('04201c 0c4038 147064 28a88c 60dcb4 acf8d8 f0fff8');
P.fur=pal('141218 2a2630 46404c 6a6270 948c98 c4bcc4 f0ecf0');
P.ratty=pal('1c0e06 40220e 6c401c 9c6830 cc9850 ecc888 fcf0d0');
P.shellgr=pal('0c1810 1c3420 305838 4c8450 78b070 b4d8a0 ecfcdc');
P.night=pal('08060e 14101c 241c30 3a2e4a 5c4c70 8c7ca0 c8bcd4');
P.redeye=pal('2c0408 680810 b41420 f03c34 fc8464 fcc8a8 fff4e8');
P.carap=pal('120c0c 2c201c 4c3a30 705844 987c5c c4a47c f0dcb0');
P.chert=pal('100e14 24222c 3e3c4a 5e5c6c 868494 b4b4c0 e8e8f0');
// 狼首側面：耳、長吻、可張合的下顎與鬃毛；m 為面向
const wolf=(g,x,y,s,m,open,p,eye,k,an=0)=>{if(k<.08||s<.15)return;const F2=[p[0],p[1],p[1],p[2],p[3],p[4],p[5]],W=(U,V)=>{const c=cos(an),n=sin(an);U*=m;return [x+(c*U*1-n*m*V*1)*s,y+(n*m*U+c*V)*s]};for(let R=0;R<2;R++)for(let i=0;i<8;i++){const h=lerp(-1.32,1.3,(i+R*.5)/7.5),L=(R?25:39)-abs(h)*(R?3:7)+(i*5%3)*4;tube(g,u=>{const q=6+u*L,n=h-u*.3;return W(-3-cos(n)*q,-3+sin(n)*q)},u=>max(.7,8.6*(1-u)**.72)*s,R?p:F2,k)}const O=open*.62,co=cos(O),so=sin(O);shape(g,x,y,[-48*s,-42*s,48*s,42*s],an*m,(u,v)=>{u=u*m/s;v/=s;
 for(const c of [-16,-6]){const e=(v+37)/21,z=u-c-(1-e)*-5;if(e>0&&e<1&&abs(z)<6.4*e)return p[abs(z)<2.6*e&&e>.35?1:z<0?3:5]}
 const top=u<5?-17+(u+7)**2*.018:-13.5+(u-5)*.34,bot=3-max(0,u-27)*.9;
 if(u>-13&&u<33&&v>top&&v<bot){if(hypot(u-29.6,v+3)<3)return p[0];if(abs(u-7)<4&&abs(v+8.4+(u-7)*.28)<1.7)return eye[u>7?6:5];if(v<top+2.4)return p[6];return p[v>-1&&u>8?5:u>12?4:3]}
 if(v>=bot-1&&v<bot+8&&u>7&&u<30){const c=mod(u-8,5.6)-2.8,L=(u>22&&u<28)?8:4.4;if(abs(c)<2.4*(1-(v-bot)/L))return P.stone[6]}
 const X=co*u+so*(v-5),Y=-so*u+co*(v-5);if(X>-5&&X<27&&Y>-1.6&&Y<7-X*.12)return Y<1.4&&X>5?P.gore?P.gore[4]:p[2]:p[Y>4.6?2:3];if(X>8&&X<26&&Y>-6.5&&Y<=-1.6){const c=mod(X-9,5.6)-2.8;if(abs(c)<2.2*(1+(Y+1.6)/4.9))return P.stone[6]}
 if(open>.2&&u>-2&&u<8&&v>0&&v<8)return P.redeye[1];
 if(hypot((u+3)/15,(v+3)/15)<1)return p[v<-9?4:3];
 return 0},p[0],k)};
// 皮翼：指骨三道、下緣扇貝形；fold 1 為全開
const leather=(g,x,y,s,m,fold,p,rib,k,an=0)=>{if(k<.08||fold<.06)return;shape(g,x,y,[-58*s,-46*s,58*s,46*s],an,(u,v)=>{u=u*m/s/fold;v/=s;if(u<0||u>54)return 0;const e=u/54,top=-6-30*sin(min(1,e*1.25)*PI*.62)+e*e*18,n=mod(e*4,1);let low=lerp(26,-12,e**1.25)-10*sin(n*PI)*(1-e*.7);low=max(low,top+3);if(v<top||v>low)return 0;if(v<top+3)return rib[5];if(n<.09||n>.93)return rib[3];return p[v>low-2.4?5:v<top+8?2:n<.5?3:4]},p[0],k)};
// 巨螯：圓掌加兩支彎指，open 為張開程度；an 為指尖朝向
const pincer=(g,x,y,s,an,open,p,k,flip=1)=>{if(k<.08||s<.15)return;const c=cos(an),n=sin(an),T=(u,v)=>[x+(c*u-n*v*flip)*s,y+(n*u+c*v*flip)*s];
 tube(g,u=>T(-34+u*20,-4+u*3),()=>6.6*s,p,k);
 for(const z of [-1,1]){const o=z*(.1+open*.62),a=cos(o),q=sin(o),C=u=>{const X=u*44,Y=z*(5+sin(u*PI*.92)*12*(z<0?1.05:.8))*(1-u*.72);return T(a*X-q*Y,q*X+a*Y)};tube(g,C,u=>max(.9,(z<0?10.4:8)*(1-u)**.62)*s,p,k);for(let i=1;i<5;i++){const [X,Y]=C(.22+i*.14),[X1,Y1]=C(.22+i*.14+.02);const m=atan2(Y1-Y,X1-X)+(z*flip<0?PI/2:-PI/2);shard(g,X+cos(m)*5.5*s*(1-i*.12),Y+sin(m)*5.5*s*(1-i*.12),4.6*s,2.6*s,m+PI/2,P.ochre,k,i,p[0])}}
 const [X,Y]=T(-8,0);rock(g,X,Y,17*s,.4,3,p,k);for(let i=0;i<3;i++){const [a,b]=T(-17+i*7,-7+i%2*9);ball(g,a,b,2.6*s,P.fae,k)}};

// ======== 土石巨人 ========
add('23','40,26,10',(b,f,{a,t,px,hy})=>{ // 巨岩震擊：巨岩墜地，兩翼石筍一根接一根頂起
 const q=S((a+.42)/.42)**2,k=S((a+.62)/.12);if(k>.08&&a<.02){shape(b,px,hy+7,[-62,-15,62,15],0,(u,v)=>hypot(u/(58*(.3+q*.7)),v/(13*(.3+q*.7)))<1?P.terra[0]:0,0,k*.8);const y=lerp(hy-190,hy-38,q);for(let i=0;i<6;i++){const h=mod(t*3+i/6,1);rock(b,px+[-26,17,-9,29,-18,6][i],y-34-h*44*S(q*5),3+i%3,h*8+i,i,P.terra,k*S(q*5)*(1-h))}bluff(f,px,y+34,38,76,.08,5,k,P.granite,9)}
 if(a>=0){const o=1-S((a-.42)/.26);for(let i=0;i<8;i++){const s=i%2?1:-1,n=(i>>1)+1,h=a-n*.045,g=out(h/.1);if(h>0){bluff(n%2?b:f,px+s*(24+n*20),hy+(n%2?3:12),9.5-n*.6,(74-n*11)*g,s*(.12+n*.07),i+2,o,n%2?P.terra:P.granite,5);dust(b,px+s*(24+n*20),hy+8,15,7,h,9000+i,.45)}}
  hit(b,f,px,hy-34,a,P.ochre,96,9001,34);for(let i=0;i<9;i++){const m=i/9*TAU+.2,v=70+i%3*46;rock(i%2?f:b,px+cos(m)*(16+v*a),hy-40+sin(m)*24-110*a+460*a*a,(12-i%3*2.4)*(1-a*.5),a*7+i,i,i%3?P.granite:P.terra,1-S((a-.34)/.22))}cracks(b,px,hy+8,98,out(a/.1),o,9002,P.terra);for(let i=0;i<2;i++)wave(b,px,hy+8,138-i*36,P.terra,a-i*.08,.48,.27)}
});
basic('土石巨人',(b,f,{a,t,px,hy,d})=>{ // 巨人掀土：石掌自下翻起，把一整片帶草皮的土層掀向目標
 const q=S((a+.2)/.21)**1.2,k=vis(a,.16);if(k>.08){const X=px+d*66,Y=hy+7,n=d*q*1.05;stoneFist(b,X-d*(2+q*8),Y+10-q*20,1.02,-d*(.3+q*.5),k,.6,P.granite,-d);shape(f,X-d*8*q,Y-q*7,[-68,-30,68,30],n,(u,v)=>{const U=-u*d,e=U/60;if(U<-4||U>60)return 0;const top=-15-3*sin(U*.31)-(noise(floor(U/3)*31,40)*3),low=9-e*e*8+3*sin(U*.5);if(v<top||v>low)return 0;if(v<top+5)return P.turf[v<top+2?5:3];if(v<-4)return P.terra[mod(U+v*2,9)<2?2:3];if(abs(v+3)<1.4)return P.terra[5];return P.granite[mod(U*1.1-v*1.7,13)<1.6?1:v>low-3?2:4]},P.terra[0],k);for(let i=0;i<7;i++){const h=a+.12-i*.02;if(h>0)rock(i%2?f:b,px+d*(56-i*9)-d*h*60,hy-6-150*h+i*3-(i%3)*60*h+520*h*h,4.6+i%3*1.5,h*9+i,i,i%2?P.terra:P.granite,1-S((h-.32)/.16))}}
 if(a>=0){hit(b,f,px,hy-44,a,P.ochre,46,9011,15);dust(b,px,hy+7,52,13,a,9012,.42);wave(b,px,hy+6,62,P.terra,a,.36,.28)}
});

// ======== 石傀儡 ========
add('13','20,28,30',(b,f,{a,t,px,hy,held})=>{ // 岩甲護體：岩石自地面升起，在兩側疊成一對翼狀岩鎧
 const k=held?1:fade(a,.52,.25);if(k<.08)return;halo(b,px,hy-46,70,P.fae,k*(.26+.12*sin(t*2.4)));
 for(const s of [-1,1])for(let i=4;i>=0;i--){const g=held?1:out((a+.8-i*.13)/.2);if(g<.05)continue;const n=i/4,x=px+s*(37+sin(n*PI*.8)*17),y=hy-2-i*19+(1-g)*36,an=s*(.12+n*.62),lit=held?max(0,sin(t*2-i*.7)):0;scute(i<2?f:b,x,y,17-n*3,21,an,i%2?P.chert:P.granite,P.brass,lit>.7?P.fae[6]:P.fae[4],k*g,lit*.4);if(i>1)xtal(b,x+s*(9+i*2),y-12,17-i,5,s*(.5+n*.5),i%2?P.ochre:P.fae,k*g);if(!held&&g<.96)dust(b,x,hy+8,13,6,.12+g*.2,9020+i,.5)}
 const c=held?1:S((a+.16)/.16);if(c>.05){for(const s of [-1,1])scute(f,px+s*15,hy+3+(1-c)*16,14,12,s*.12,P.chert,P.brass,P.fae[4],k*c,0);gem(f,px,hy+1,.8*c,P.fae,k)}
 if(!held&&a>=0){hit(b,f,px,hy-46,a,P.fae,62,9026,16);chips(f,px,hy-40,a,12,9027,P.granite,P.granite[0],1.1);wave(b,px,hy+7,112,P.terra,a,.46,.27)}
},'shield');
basic('石傀儡',(b,f,{a,t,px,hy,d})=>{ // 石傀擂臂：三段方岩沿臂滑出，拳面岩紋亮起
 const q=S((a+.17)/.17)**1.4,k=vis(a,.14),y=hy-48;if(k>.08){const X=px+d*lerp(92,26,q);for(let i=3;i>=0;i--){const g=clamp(q*1.5-i*.16),x=X+d*(25+i*15*(.5+.5*g)),j=(i%2?-1:1)*3;rock(f,x,y+j,15.5-i*1.5,i*1.3+.4,i+2,P.granite,k);if(i<3)ball(f,x+d*8,y,3.4,P.fae,k*(q>.6?1:.6))}stoneFist(f,X,y,1.12,-d*PI/2,k,q>.7?1:.2,P.granite,d);if(q>.6)halo(b,X-d*12,y,30,P.fae,k*q)}
 if(a>=0){hit(b,f,px,y,a,P.fae,48,9031,15);chips(f,px,y,a,12,9032,P.chert,P.chert[0],1.2);for(let i=0;i<5;i++){const m=(i/4-.5)*2.2,e=out(a/.16);tube(f,u=>[px-d*cos(m)*(9+u*30*e),y+sin(m)*(9+u*30*e)+sin(u*8+i)*2],u=>max(.7,2.8*(1-u)),P.fae,1-S((a-.18)/.18))}wave(b,px,hy+6,56,P.terra,a,.34,.28)}
});

// ======== 妖狼 ========
const gust=(b,f,x,y,R,n,t,k,p,w=5,h=60)=>{for(let j=0;j<n;j++)ribbon(b,f,u=>{const m=u*5+t*6+j*TAU/n,r=R*(.35+u*.75);return [x+cos(m)*r,y-u*h+sin(m)*r*.26,sin(m)>0]},0,1,w,tint(j%2?P.night:p,k),30)};
add('10','8,34,32',(b,f,{a,t,px,hy,d})=>{ // 妖風連爪：妖風盤住目標，三輪爪刃左右交替掃過
 const w=S((a+.75)/.25)*fade(a,.24,.26);if(w>.08)gust(b,f,px,hy+7,58,3,t,w,P.fae,5.4,74);
 for(const [i,at] of [-.36,-.18,0].entries()){const h=a-at,s=i%2?-1:1,z=S((h+.08)/.03)*fade(h,i===2?.22:.1,.2),o=out((h+.08)/.13);if(z>.08){for(let j=0;j<3;j++){const C=u=>{const m=lerp(-1.25,1.25,u)*s,R=40+j*11+i*4;return [px-s*18+s*cos(m*s)*R*.95,hy-50+sin(m)*R*.92]};tube(j%2?b:f,u=>C(u*o),u=>max(.7,(5.8-j*.9)*sin(u*PI)**.7),j===1?P.stone:P.fae,z)}}if(h>=0){hit(b,f,px,hy-50,h,P.fae,42+i*16,9041+i,12+i*9);for(let j=0;j<6+i*3;j++){const m=j*2.4;shard(j%2?f:b,px+cos(m)*(18+170*h),hy-50+sin(m)*(14+120*h),11,3,m+PI/2,P.fae,1-S((h-.1)/.2),j,P.fae[0])}}}
 if(a>=0)wave(b,px,hy+7,104,P.fae,a,.44,.27)
});
basic('妖狼',(b,f,{a,t,px,hy,d})=>{ // 妖狼疾影：青焰狼影貼地疾奔，躍起撞上目標
 const q=S((a+.24)/.24),k=vis(a,.05),x=px+d*lerp(112,8,q),y=lerp(hy-18,hy-56,S((a+.1)/.1))-sin(q*PI)*5;if(k>.08){for(let i=0;i<11;i++){const u=i/10,X=x+d*(12+u*58),Y=y+4+u*17+sin(u*7+t*14)*4;lick(i%2?f:b,X,Y+9,(31-u*13)*(.9+.2*sin(t*17+i)),9-u*4,d*(1+u*.25),t+i,i%3?P.fae:P.night,k)}for(const s of [-1,1])tube(s>0?f:b,u=>[x+d*(16-u*28),y+10+s*5+sin(u*PI)*8+u*7],u=>max(.9,5.4*(1-u*.7)),P.fae,k);wolf(f,x,y,.86,-d,.75,[P.fae[0],P.fae[1],P.fae[2],P.fae[2],P.fae[3],P.fae[4],P.fae[5]],P.stone,k)}
 if(a>=0){hit(b,f,px,hy-52,a,P.fae,48,9051,16);for(let i=0;i<7;i++){const m=i/7*TAU+.3,e=out(a/.22);lick(i%2?f:b,px+cos(m)*(10+26*e),hy-50+sin(m)*(9+22*e),22-6*e,6,m+PI/2+.3,t+i,P.fae,1-S((a-.2)/.18))}wave(b,px,hy+6,58,P.fae,a,.34,.28)}
});

// ======== 黑風妖狼 ========
add('17','6,4,14',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 黑風獵殺：黑風捲著狼影穿身而過，暗處留下一雙赤瞳
 const q=S((a+.4)/.46),x=lerp(sx-d*20,px-d*58,q),y=lerp(sy-46,hy-52,min(1,q*1.2)),k=S((a+.5)/.1)*(1-S((a-.06)/.12));if(k>.08){for(let i=0;i<13;i++){const u=i/12;lick(b,x+d*(4+u*62),y+22-(i%3)*15+u*6,(58-u*22)*(.9+.15*sin(t*15+i)),15-u*5,d*(1.25+.1*sin(i*2)),t*2+i,i%4===1?P.chert:P.night,k)}wolf(f,x,y,1.12,-d,.8,P.night,P.redeye,k)}
 const e=S((a+.02)/.12)*fade(a,.5,.24);if(e>.08){gust(b,f,px,hy+8,46*(1+a*.4),3,t*1.2,e*.9,P.chert,6,58);const o=S((a-.06)/.1)*(1-(a>.34&&a<.4?1:0));for(const s of [-1,1]){const X=px-d*40+s*11,Y=hy-88;shape(b,X,Y,[-10,-9,10,9],s*.42,(u,v)=>{const q=1-(u/9)**2,top=-2.2*o*q,bot=5.6*o*q;return abs(u)>9||v<top||v>bot?0:abs(u-s*-1)<1.3&&v>-1?P.night[0]:P.redeye[v<top+1.6?3:hypot(u,v-1.5)<4?6:5]},P.night[0],e);halo(b,X,Y,13,P.redeye,e*o)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.redeye,82,9061,28);for(let i=0;i<4;i++)gash(i%2?b:f,px+(i-1.5)*9,hy-50+(i-1.5)*13,52,9,d*-.32,0,out(a/.1),i%2?P.night:P.redeye,fade(a,.2,.24),i%2===0);wave(b,px,hy+8,108,P.night,a,.46,.27)}
});
basic('黑風妖狼',(b,f,{a,t,px,hy,d})=>{ // 黑風疾踏：狼足踏下，墨黑旋風貼地捲向目標
 const k=vis(a,.2),s=S((a+.25)/.08)**2,q=S((a+.15)/.15),X=px+d*76;if(k>.08){const y=lerp(hy-56,hy+3,s),z=k*(1-S((a-.02)/.1));if(z>.08){shape(f,X,y,[-30,-78,30,10],0,(u,v)=>{u*=-d;const h=-v;if(h<-6)return 0;if(h<17){for(let i=0;i<3;i++){const c=13-i*8.6,q=hypot((u-c)/6.4,(h-6)/8);if(q<1)return P.night[h>9?5:u-c<-2?3:4];if(h<4&&u>c&&u<c+9&&h>-5+(u-c)*.55&&h<4-(u-c)*.3)return P.stone[u>c+5?6:5]}if(hypot((u+4)/13,(h-10)/9)<1)return P.night[h>13?4:3]}const m=-4-(h-12)*.24,w=8+(h-12)*.1+2.6*abs(mod(h*.13,1)-.5)*2;if(h>10&&h<74-abs(u-m)*1.3&&abs(u-m)<w)return P.night[mod(h*.8+u*1.3,9)<1.6?1:u-m>w-3?5:u<m-2?2:3];return 0},P.night[0],z)}
  if(q>.02){const x=lerp(X,px,q);for(let j=0;j<4;j++)ribbon(b,f,u=>{const m=u*6.4-d*t*13+j*TAU/4,r=(9+u*32)*(.55+.45*q);return [x+cos(m)*r,hy+9-u*50*(.4+.6*q)+sin(m)*r*.27,sin(m)>0]},0,1,5.6,tint(j%2?P.chert:P.night,k),30);dust(b,x,hy+8,28,8,.08+q*.12,9071,.42)}}
 if(a>=0){hit(b,f,px,hy-36,a,P.chert,46,9072,14);wave(b,px,hy+6,60,P.night,a,.36,.28)}
});

// ======== 野狼 ========
const WOUND=[[-13,-66,.5],[8,-58,.46],[-7,-42,.52],[13,-33,.44]];
add('07','44,30,4',(b,f,{a,t,px,hy,d,held})=>{ // 撕裂爪擊：金色靈爪撕開四道裂痕，收束成留在身上的傷
 const wound=(k,o)=>{for(const [i,[u,v,n]] of WOUND.entries()){const g=.8+.2*sin(t*5+i*1.7);gash(f,px+u,hy+v,15*o,5.4,d>0?PI-n*1.5:n*1.5,0,1,P.aur,k*g,false);const h=mod(t*.75+i*.27,1);drop(f,px+u-d*5,hy+v+7+h*20,.46,P.crim,k*S(h*6)*(1-S((h-.7)/.3)))}};
 if(held){halo(b,px,hy-46,40,P.aur,.35+.12*sin(t*5));wound(1,1);return}
 const k=S((a+.42)/.1)*(1-S((a-.06)/.12)),q=S((a+.2)/.24)**1.3;if(k>.08){const X=px+d*lerp(64,-20,q),Y=hy-lerp(116,40,q);halo(b,X,Y,48,P.aur,k);for(let i=0;i<4;i++){const c=i-1.5,bx=X+d*22+c*12,by=Y-22+c*8;tube(b,u=>[bx+d*u*34,by-u*30],u=>max(.6,2.4*(1-u)),P.aur,k);tube(f,u=>[bx-d*(u*30+sin(u*PI)*9),by+u*46-sin(u*PI)*4],u=>max(.5,5.2*(1-u)**1.15),P.aur,k)}}
 const o=S((a+.1)/.13),z=fade(a,.24,.24);if(o>.25&&z>.08)for(let i=0;i<4;i++){const C=u=>[px+d*(42+(i-1.5)*13-u*66)+d*sin(u*PI)*8,hy-94+(i-1.5)*4+u*78];tube(f,u=>C(u*o),u=>max(.8,6.6*sin(u*PI)**.8),P.crim,z);tube(f,u=>C(.05+u*o*.9),u=>max(.7,3.4*sin(u*PI)**.8),P.aur,z)}
 if(a>=.1)wound(S((a-.1)/.2)*fade(a,.62,.24),S((a-.1)/.2));if(a>=0){hit(b,f,px,hy-50,a,P.aur,78,9081,30);wave(b,px,hy+7,96,P.aur,a,.42,.27);motes(f,9082,14,px,hy-46,40,38,a,.6,P.aur,36)}
});
basic('野狼',(b,f,{a,t,px,hy,d})=>{ // 野狼側咬：狼首自側面探出，長吻一口咬下再後撤
 const k=vis(a,.18),q=S((a+.16)/.16)**1.3,r=S((a-.05)/.18),x=px+d*(lerp(82,34,q)+r*26),y=hy-52+sin(q*PI)*-7,open=a<0?S((a+.25)/.12)*(1-S((a+.05)/.05)):S((a-.08)/.1)*.4;if(k>.08){for(let i=0;i<3;i++)tube(b,u=>[x+d*(30+u*(20+i*9)),y-12+i*12],u=>max(.7,2.8*(1-u)*S(q*3)),P.fur,k);wolf(f,x,y,1.16,-d,open*1.1,P.fur,P.aur,k,.08)}
 if(a>=0){hit(b,f,px,y,a,P.stone,44,9091,14);for(const s of [-1,1])for(let i=0;i<2;i++)gash(f,px-d*(4-i*11),hy-50+s*11,13,2.4,d*.5+PI/2,0,out(a/.08),P.crim,1-S((a-.18)/.18),false);wave(b,px,hy+6,54,P.fur,a,.34,.28)}
});

// ======== 尋寶鼠 ========
const buck=(g,x,y,s,dir,k)=>shape(g,x,y,[-21*s,-30*s,21*s,12*s],dir>0?PI:0,(u,v)=>{u/=s;v/=s;const A=abs(u),c=A-8.2,e=(v+28)/34;if(e<0||A<.9)return 0;const w=(4+3.6*e)*0+7.4*sin(min(1,(7-v)/19)*PI/2)**.7*(1-.12*clamp((-14-v)/14)),q=v+27-abs(c)*.3;return v>6||abs(c)>w||q<0?0:P.ivory[q<2.4?6:c<-w+2?6:c>w-2?3:v>-9?4:5]},P.ratty[0],k);
add('02','34,24,8',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 迅影撲咬：貼地連跳留下殘影，門牙上下合咬
 const J=[0,.34,.66,1];for(let i=0;i<3;i++){const h=a+.44-i*.13;if(h<=0)continue;const x0=lerp(sx-d*16,px+d*26,J[i]),x1=lerp(sx-d*16,px+d*26,J[i+1]),y0=lerp(sy,hy,J[i]),y1=lerp(sy,hy,J[i+1]),q=S(h/.12),z=1-S((h-.14)/.2),C=u=>[lerp(x0,x1,u),lerp(y0,y1,u)-4-sin(u*PI)*30];dust(b,x0,y0+5,17,7,h,9100+i,.4);if(z>.08){tube(b,u=>C(u*q),u=>max(.8,9*u**.6),P.ratty,z);tube(f,u=>C(q*(.35+u*.65)),u=>max(.7,3.6*u**.7),P.aur,z);const [X,Y]=C(q);shape(f,X,Y-4,[-17,-15,17,12],0,(u,v)=>{u*=-d;if(hypot(u+4,(v+8)*1)<5.4)return P.ratty[hypot(u+4,v+8)<3?5:3];return hypot(u/14,(v-1)/8.4)<1?hypot(u-7,v+1.4)<1.8?P.ratty[0]:P.ratty[v<-3?5:v<3?4:3]:0},P.ratty[1],z*.9)}}
 const k=S((a+.24)/.08)*(1-S((a-.14)/.2)),c=S((a+.09)/.09)**1.8,G=lerp(46,2,c)+S((a-.08)/.14)*9;if(k>.08){halo(b,px,hy-48,50,P.aur,k);buck(b,px,hy-50-G-24,1.24,1,k);buck(f,px,hy-46+G+24,1.24,-1,k)}
 if(a>=0){hit(b,f,px,hy-48,a,P.aur,74,9105,26);for(let i=0;i<2;i++)gash(f,px,hy-54+i*13,34,6,0,0,out(a/.08),P.crim,fade(a,.2,.22),false);chips(f,px,hy-48,a,10,9106,P.stone,P.ratty[1],1.1);wave(b,px,hy+7,88,P.ratty,a,.42,.27)}
});
basic('尋寶鼠',(b,f,{a,t,px,hy,d})=>{ // 寶鼠彈玉：碧玉珠彈出，觸地跳起再撞上目標
 const u0=clamp((a+.25)/.25),B=u0<.55?0:1,C=u=>u<.55?[lerp(px+d*92,px+d*38,u/.55),lerp(hy-44,hy+4,(u/.55)**1.7)-sin(u/.55*PI)*12]:[lerp(px+d*38,px+d*2,(u-.55)/.45),lerp(hy+4,hy-54,sin((u-.55)/.45*PI/2))],k=vis(a,-.01);const bead=(g,x,y,r,k)=>{ball(g,x,y,r,P.fae,k);star(g,x-r*.35,y-r*.4,r*.9,P.fae,1.6)};
 if(k>.08){const [x,y]=C(u0);tube(b,e=>C(max(0,u0-e*.3)),e=>max(.6,3.4*(1-e)),P.fae,k);halo(b,x,y,24,P.fae,k);bead(f,x,y,10,k)}
 const g=a+.11;if(g>0&&g<.4){star(f,px+d*38,hy+5,22*(1-g/.3),P.fae,3);wave(b,px+d*38,hy+7,36,P.fae,g,.3,.27);chips(f,px+d*38,hy+4,g,5,9111,P.jade,P.jade[0],.6)}
 if(a>=0){hit(b,f,px,hy-54,a,P.fae,46,9112,16);const h=a,z=1-S((a-.28)/.1);bead(f,px+d*(4+110*h),hy-56-90*h+430*h*h,9,z);for(let i=0;i<5;i++){const m=i/5*TAU-.6;lens(f,px+cos(m)*(12+110*a),hy-54+sin(m)*(12+100*a),11,3,P.fae,a,.34,m)}wave(b,px,hy+6,54,P.fae,a,.34,.28)}
});

// ======== 小靈蟲 ========
add('spirit-slime-spit','10,36,18',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 靈液噴吐：翠色靈液分五股噴出，落在身上濺開
 const X=sx-d*30,Y=sy-38;for(let i=0;i<5;i++){const at=-.24+i*.06,h=a-at,q=clamp((h+.34)/.34),x1=px+[-20,16,-6,24,0][i],y1=hy-[30,58,14,34,52][i],C=u=>[lerp(X,x1,u),lerp(Y,y1,u)-sin(u*PI)*(44+i%3*17)];if(q>0&&h<.12){const e0=max(0,h/.12),z=1-e0;tube(i%2?f:b,u=>C(lerp(max(e0,q-.62),q,u)),u=>max(1,(3+4.6*u)*(1+.18*sin(u*17-t*20))),P.fae,z);const [x,y]=C(q);if(h<0){drop(f,x,y,1.15,P.shellgr,1);halo(b,x,y,20,P.fae,.9)}}
  if(h>=0&&h<.7){hit(b,f,x1,y1,h,P.fae,i===4?58:30,9121+i,i===4?16:6);for(let j=0;j<7;j++){const v=(j-3)*24;drop(j%2?f:b,x1+v*h*1.5,y1-(74+j%3*30)*h+430*h*h,.62,P.fae,1-S((h-.28)/.16))}wave(b,x1,hy+7,i===4?84:40,P.fae,h,.4,.27)}}
 const m=S((a+.6)/.1)*(1-S((a-.02)/.1));if(m>.08){halo(b,X,Y,26,P.fae,m);ball(f,X,Y,7+2*sin(t*22),P.fae,m)}
 if(a>0){const k=fade(a,.42,.26);shape(b,px,hy+7,[-56,-13,56,13],0,(u,v)=>{const g=out(a/.2),e=hypot(u/(48*g),v/(11*g))+.16*sin(atan2(v*4,u)*5);return e>1?0:e>.84?P.fae[5]:mod(e*4-t,1)<.18?P.fae[4]:P.fae[3]},P.fae[0],k);for(let i=0;i<4;i++){const h=mod(t*.9+i/4,1);drop(f,px+[-14,9,-3,17][i],hy-60+h*46,.5,P.fae,k*sin(h*PI))}}
});
basic('小靈蟲',(b,f,{a,t,px,hy,d})=>{ // 靈蟲牽絲：靈絲彈出，絲梢繞成環套住目標再抽回
 const k=vis(a,.2),q=S((a+.22)/.18),r=S((a-.04)/.2),X=px+d*88,Y=hy-46,x=lerp(X,px,q)+d*r*34,R=20*S((a+.1)/.1)*(1-r*.5);if(k>.08){for(let j=0;j<3;j++)tube(j%2?b:f,u=>[lerp(X,x+d*R,u),Y+sin(u*PI*(2+r*5)+t*(10+r*30)+j*2)*(11-j*2)*sin(u*PI)*(1-r*.5)],u=>j?1.2:2.2,j?P.stone:P.fae,k);if(R>2)for(let j=0;j<2;j++)ribbon(b,f,u=>{const m=u*TAU+t*8;return [x+cos(m)*R*(1.1+j*.2),Y+j*9-4+sin(m)*R*.34,sin(m)>0]},0,1,j?2.4:4.2,tint(j?P.stone:P.fae,k),36);ball(f,X,Y,5,P.fae,k);if(q<1)star(f,x,Y,16,P.fae,2)}
 if(a>=0){hit(b,f,px,Y,a,P.fae,42,9131,12);for(let i=0;i<6;i++){const m=i*2.4,e=out(a/.3);tube(i%2?f:b,u=>[px+cos(m)*(16+u*22*e),Y+sin(m)*(12+u*18*e)+u*u*8],u=>max(.6,1.8*(1-u)),P.stone,1-S((a-.2)/.17))}wave(b,px,hy+6,50,P.fae,a,.34,.28)}
});

// ======== 鐵甲蟲 ========
const carapace=(g,x,y,r,an,k)=>shape(g,x,y,[-r-1,-r-1,r+1,r+1],an,(u,v)=>{const e=hypot(u,v)/r;if(e>1)return 0;const q=v/r+.5*(u/r)**2,n=mod(q*2.3+.2,1),i=floor(q*2.3+.2);if(e>.9)return P.jin[u+v<0?4:2];if(n<.13)return P.jin[u<0?5:3];if(hypot(u-(i%2?-7:8),(n-.56)*14)<4.6)return P.fae[u<0?6:4];return P.shellgr[n<.3?3:n<.7?2:1]},P.shellgr[0],k);
add('08','24,30,12',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 硬殼衝撞：甲殼蜷成圓輪高速旋轉，一路犁地撞上目標
 const q=S((a+.46)/.46)**1.5,k=S((a+.7)/.12)*(1-S((a-.12)/.14)),r=33,x=a<0?lerp(sx,px+d*26,q):px+d*(26+90*a),y=(a<0?lerp(sy,hy,q):hy)-r+5-(a>0?60*a-200*a*a:0),n=-d*(S((a+.7)/.3)*5+q*17+max(0,a)*8);if(k>.08){for(let i=0;i<4;i++)trail(b,x+d*8,y-20+i*13,x+d*(28+74*S(q*3)),y-21+i*13,9,i%2?P.jin:P.shellgr,k*S(q*5),t+i);carapace(f,x,y,r,n,k);for(let i=0;i<3;i++){const m=n+i*TAU/3;tube(f,u=>{const M=m+u*.8;return [x+cos(M)*(r+4),y+sin(M)*(r+4)]},u=>max(.7,3.2*sin(u*PI)),P.jin,k*S(q*4))}for(let i=0;i<5;i++){const u=max(0,q-i*.07);if(q>.04)dust(b,lerp(sx,px+d*26,u),lerp(sy,hy,u)+7,18,8,.07+i*.06,9141+i,.45)}for(let i=0;i<6;i++){const h=mod(t*4+i/6,1);if(q>.05&&a<0)shard(f,x+d*(18+h*44),lerp(sy,hy,q)+4-sin(h*PI)*20,8,2.6,d*(1+h),P.jin,k*(1-h),i,P.jin[0])}}
 if(a>=0){hit(b,f,px,hy-42,a,P.jin,84,9147,32);chips(f,px,hy-42,a,14,9148,P.shellgr,P.shellgr[0],1.5);cracks(b,px,hy+8,58,out(a/.1),fade(a,.36,.24),9149,P.terra);wave(b,px,hy+7,104,P.jin,a,.44,.27)}
});
basic('鐵甲蟲',(b,f,{a,t,px,hy,d})=>{ // 鐵足連點：三對甲足輪流探出，足尖敲出鐵星
 const K=vis(a,.14);for(let i=0;i<3;i++){const h=a+.14-i*.07,q=S((h+.08)/.08)**1.4,k=K*S((h+.11)/.03)*(1-S((h-.09)/.1)),Y=hy-68+i*21;if(k>.08)for(const s of [-1,1]){const x1=px+d*(lerp(38,5,q)+s*5),y1=Y+s*6,x0=px+d*90,y0=hy-46+i*8+s*8;tube(s<0?b:f,u=>{const e=u;return [lerp(x0,x1,e),lerp(y0,y1,e)-sin(e*PI)*(30-i*17)]},u=>max(.9,u>.5&&u<.56?7:6.4*(1-u)**.7+.6),P.carap,k);const jx=lerp(x0,x1,.5),jy=lerp(y0,y1,.5)-(30-i*17);ball(s<0?b:f,jx,jy,3.8,P.jin,k)}if(h>=0){const z=1-S((h-.1)/.2);star(f,px+d*4,Y,(26+i*5)*z,P.steel,4);hit(b,f,px+d*4,Y,h,P.steel,i===2?40:22,9151+i,i===2?10:4);chips(f,px+d*4,Y,h,4,9155+i,P.jin,P.jin[0],.8)}}
 if(a>=0)wave(b,px,hy+6,54,P.chert,a,.34,.28)
});

// ======== 玄鐵甲蟲 ========
add('09','14,22,34',(b,f,{a,t,px,hy,vx,vy,m,held})=>{ // 玄鐵反震：六片玄鐵甲環身合攏，接擊後震成三路反彈回去
 const k=held?1:fade(a,.3,.26);if(k<.08)return;const B=a+.59,g=held?1:out((a+1.2)/.34),pulse=held?max(0,sin(t*2.6)):max(0,1-abs(B)/.16),j=held?0:pulse*2.6*sin(t*80);halo(b,px,hy-44,66,P.fae,k*(.25+.5*pulse));
 for(const i of [0,1,2,3,4,5,6,7]){const n=i/8*TAU+PI/8,z=sin(n)>0,R=lerp(104,56,g);scute(z?f:b,px+cos(n)*R+j,(z?hy-16:hy-58)+sin(n)*9+(held?sin(t*2.2+i)*1.5:0),15,z?17:23,cos(n)*(z?-.3:.42),i%2?P.chert:P.xuan||P.chert,P.jin,pulse>.5?P.fae[6]:P.fae[3],k*g,pulse*.6)}
 
 if(held)return;if(B>=0&&B<.4){hit(b,f,px+m*50,hy-44,B,P.jin,48,9161,18);for(let i=0;i<3;i++)lens(f,px+m*54,hy-44,36-i*7,4,P.fae,B-i*.05,.2,PI/2)}
 for(let i=0;i<3;i++){const h=a-(i-2)*.055,q=clamp((h+.28)/.28)**1.2,Y=hy-44,y1=vy-[72,46,22][i],C=u=>[lerp(px+m*44,vx-m*2,u),lerp(Y,y1,u)-sin(u*PI)*[46,0,-20][i]];if(q>0&&h<0){tube(b,u=>C(max(0,q-u*.42)),u=>max(.8,8*(1-u)),P.fae,1);const [x,y]=C(q),[x0,y0]=C(max(0,q-.06));scute(f,x,y,11,17,aim(x-x0,y-y0),P.chert,P.jin,P.fae[5],1,.4)}if(h>=0){hit(b,f,vx,y1,h,P.fae,i===2?68:36,9165+i,i===2?22:8);for(let e=0;e<2;e++)chips(f,vx,y1,h,5,9170+i*2+e,P.chert,P.chert[0],1.1)}}
 if(a>=0)wave(b,vx,vy+7,92,P.fae,a,.42,.27)
},'counter');
basic('玄鐵甲蟲',(b,f,{a,t,px,hy,d})=>{ // 玄甲飛稜：背殼張開，三枚墨青甲稜扇形飛出
 const k=vis(a,.12),g=out((a+.25)/.1),X=px+d*86,Y=hy-46;if(k>.08&&a<.02){halo(b,X,Y,34,P.fae,k*g);star(b,X,Y,30*g,P.fae,3);for(let i=0;i<3;i++)if(a<-.16+i*.025){const n=-d*(PI/2+(i-1)*-.62*g);shape(f,X+sin(n)*17,Y-cos(n)*17,[-9,-23,9,23],n,(u,v)=>{const w=7.6*(1-abs(v+3)/(v<-3?18:24));return abs(u)>w?0:abs(u)<1?P.fae[6]:abs(u)>w-1.6?P.jin[u<0?5:3]:P.chert[u<0?4:2]},P.chert[0],k)}}
 for(let i=0;i<3;i++){const h=a+.05-i*.025,q=S((h+.13)/.13),y1=hy-[78,52,26][i],z=S((h+.13)/.02)*(1-S((h-.02)/.03));if(z>.08){const x=lerp(X-d*10,px+d*2,q),y=lerp(Y,y1,q),n=aim(px-X,y1-Y);trail(b,x,y,x+d*44*S(q*3),lerp(y,Y,.45),8,P.fae,z,t+i);shape(f,x,y,[-9,-23,9,23],n,(u,v)=>{const w=7.6*(1-abs(v+3)/(v<-3?18:24));return abs(u)>w?0:abs(u)<1?P.fae[6]:abs(u)>w-1.6?P.jin[u<0?5:3]:P.chert[u<0?4:2]},P.chert[0],z)}if(h>=.0){hit(b,f,px,y1,h,P.fae,i===2?40:26,9181+i,i===2?10:5);chips(f,px,y1,h,4,9185+i,P.chert,P.chert[0],.9)}}
 if(a>=0)wave(b,px,hy+6,54,P.fae,a,.34,.28)
});

// ======== 岩甲魔蟹 ========
add('21','24,26,24',(b,f,{a,t,px,hy,vx,vy,m,held})=>{ // 鉗甲反擊：雙鉗在身前交疊成盾，接下一擊後撲向對手交剪
 const B=a+.64,z=held?1:1-S((a+.32)/.1),g=held?1:out((a+1.25)/.26),hitB=held?0:max(0,1-abs(B)/.14);const an=m>0?0:PI;
 if(z>.08){halo(b,px+m*34,hy-46,52,P.fae,z*g*(.3+.5*hitB));for(const s of [-1,1])pincer(f,px+m*(24-hitB*7),hy-46+s*(25-g*4),1.2*g,s*-1.12*(m>0?1:-1)*.92+an,held?.12+.08*sin(t*2.4+s):.1,P.carap,z,s*(m>0?1:-1));if(B>=0&&B<.35){hit(b,f,px+m*42,hy-46,B,P.jin,54,9191,18);chips(f,px+m*42,hy-46,B,9,9192,P.carap,P.carap[0],1)}}
 if(held)return;const q=S((a+.26)/.22),k=S((a+.3)/.06)*fade(a,.2,.24),c=S((a+.08)/.08)**1.6;if(k>.08){for(const s of [-1,1]){const x=lerp(px+m*30,vx-m*26,q),y=lerp(hy-46,vy-48,q)+s*lerp(34,10,c);for(let i=0;i<2;i++)tube(b,u=>[x-m*(38+u*46),y+s*(i*11-4)],u=>max(.7,3*(1-u)*(1-c)),P.fae,k);pincer(s>0?f:b,x,y,1.26,an-s*(m>0?1:-1)*lerp(.05,.3,c),1-c*.94,P.carap,k,s*(m>0?1:-1))}}
 if(a>=0){hit(b,f,vx,vy-48,a,P.jin,76,9195,30);for(const s of [-1,1])gash(f,vx,vy-48,50,8,s*.6,0,out(a/.09),P.fae,fade(a,.2,.22),false);chips(f,vx,vy-48,a,12,9196,P.carap,P.carap[0],1.4);wave(b,vx,vy+7,94,P.terra,a,.42,.27)}
},'counter');
basic('岩甲魔蟹',(b,f,{a,t,px,hy,d})=>{ // 岩鉗夾擊：單側巨螯橫探，鋸齒岩鉗猛然閉合
 const q=S((a+.24)/.17),c=S((a+.07)/.07)**1.7,k=vis(a,.15),r=S((a-.07)/.16);if(k>.08){const x=px+d*(lerp(96,30,q)+r*12);pincer(f,x,hy-48,1.5,d>0?PI:0,1-c*.92+r*.2,P.carap,k,d>0?-1:1);for(let i=0;i<5;i++){const h=mod(t*3+i/5,1);rock(b,x+d*(20+h*30),hy-20+h*24,2.6,h*9,i,P.terra,k*(1-h))}}
 if(a>=0){hit(b,f,px,hy-48,a,P.jin,46,9201,14);for(const s of [-1,1])for(let i=0;i<3;i++)shard(f,px+(i-1)*13,hy-48+s*(12+70*a),13,4,s>0?PI:0,P.stone,1-S((a-.16)/.18),i,P.carap[0]);chips(f,px,hy-48,a,8,9202,P.carap,P.carap[0],1);wave(b,px,hy+6,54,P.terra,a,.34,.28)}
});

// ======== 洞中蝙蝠 ========
const arcw=(g,x,y,R,n,sp,w,p,k)=>tube(g,u=>{const m=n+(u-.5)*sp;return [x+cos(m)*R*.62,y+sin(m)*R]},u=>max(.7,w*sin(u*PI)**.7),p,k);
add('03','10,24,34',(b,f,{a,t,px,hy,sx,sy,d,held})=>{ // 回音擾亂：回音一圈圈撲來，耳邊留下擾亂的殘響
 const ears=k=>{for(const s of [-1,1])for(let i=0;i<3;i++){const h=mod(t*1.1+i/3,1),R=9+h*19,j=2*sin(t*23+i);arcw(i%2?f:b,px+s*(15+h*9),hy-72+j,R,s>0?0:PI,1.9-h*.3,3.6,i%2?P.fae:P.dusk||P.fae,k*S(h*5)*(1-S((h-.62)/.38)))}};
 if(held){ears(1);return}
 for(let i=0;i<5;i++){const h=a+.6-i*.12,q=clamp(h/.5),z=S(h/.06)*(1-S((h-.48)/.12));if(z<.08||h<=0)continue;const x=lerp(sx-d*34,px+d*8,q),y=lerp(sy-46,hy-54,q),R=16+q*34;for(const [o,q1,w,p] of [[0,1,4.6,P.fae],[8,.8,3,P.fae],[15,.6,2,P.stone]])arcw(i%2?f:b,x+d*o,y,R*q1,d>0?PI:0,2.3,w,p,z)}
 if(a>=0){hit(b,f,px,hy-60,a,P.fae,70,9211,20);for(const s of [-1,1])for(let i=0;i<3;i++){const h=a-i*.07,e=out(h/.34);if(h>0)arcw(i%2?b:f,px+s*(10+30*e),hy-56,20+32*e,s>0?0:PI,1.9,5,P.fae,1-S((h-.14)/.24))}wave(b,px,hy+7,86,P.fae,a,.42,.27);ears(S((a-.16)/.2)*fade(a,.66,.22))}
});
basic('洞中蝙蝠',(b,f,{a,t,px,hy,d})=>{ // 蝠翼剪風：倒掛的雙翼先收後張，剪出兩片交叉風痕
 const k=vis(a,.06),o=S((a+.16)/.12),X=px+d*70,Y=hy-74;if(k>.08){for(const s of [-1,1])leather(f,X+s*3,Y,.92,s,lerp(.28,1,o),P.fae,P.ratty,k,s*lerp(1.2,.12,o));shape(f,X,Y+3,[-11,-17,11,21],0,(u,v)=>{const A=abs(u);if(v>9&&v<19-A*.3&&abs(A-6)<3.4-(v-9)*.32)return P.fae[2];if(hypot(u/8.4,(v-4)/8.6)<1)return abs(A-3.4)<1.6&&abs(v-5)<1.6?P.aur[6]:P.fur[v<0?3:4];return hypot(u/6.6,(v+8)/8)<1?P.fur[u<0?4:3]:0},P.fur[0],k)}
 for(const s of [-1,1]){const h=a+(s>0?.03:0),q=S((h+.12)/.13),z=S((h+.12)/.03)*(1-S((h-.16)/.18));if(z>.08){const x=lerp(px+d*54,px-d*6,q),y=hy-50;tube(s>0?f:b,u=>{const m=(u-.5)*2.3;return [x-d*(cos(m)*26-14)+d*0,y+sin(m)*39+s*d*(u-.5)*0+s*(u-.5)*0+(s*(cos(m)-.5)*13)]},u=>max(.8,8*sin(u*PI)),P.fae,z);gash(s>0?f:b,px-d*4,y,44*S((h+.02)/.06),8,s*.68,0,1,P.fae,z,false)}}
 if(a>=0){hit(b,f,px,hy-50,a,P.fae,44,9221,14);wave(b,px,hy+6,54,P.fae,a,.34,.28)}
});

// ======== 深淵巨蝠 ========
add('20','24,2,18',(b,f,{a,t,px,hy,sx,sy,d})=>{ // 深淵吸髓：一對獠牙刺入，髓光沿血絲倒流回巨蝠
 const k=S((a+.62)/.12)*fade(a,.44,.26),q=S((a+.16)/.16)**2,Y=hy-62;if(k>.08){halo(b,px,Y,52,P.crim,k*.7);const y=lerp(hy-128,Y-15,q);for(const s of [-1,1])shape(f,px+s*14,y,[-9,-32,9,20],s*-.1,(u,v)=>{const e=(v+31)/50;if(e<0||e>1)return 0;const w=6.8*(1-e**2.2),c=s*-3*sin(e*PI);const x=u-c;if(abs(x)>w)return 0;if(e<.16)return P.crim[x<0?4:2];return v>8&&q>.9?P.crim[x<0?5:3]:P.stone[x<-w*.4?6:x<w*.3?5:3]},P.night[0],k)}
 const o=S((a+.0)/.24),z=S(a/.06)*fade(a,.44,.26),X=sx-d*20,W=sy-48;if(z>.08){for(let j=0;j<4;j++){const C=u=>[lerp(px+(j%2?13:-13),X,u),lerp(Y,W,u)-sin(u*PI)*(16+j*13)+sin(u*11-t*10+j*2)*4*sin(u*PI)];tube(j%2?f:b,u=>C(u*o),u=>max(.9,(j<2?4.2:2.6)*(1-u*.35)),P.crim,z);for(let i=0;i<3;i++){const u=mod(t*1.4+i/3+j*.11,1);if(u<o){const [x,y]=C(u);ball(j%2?f:b,x,y,j<2?4.6:3.2,i%2?P.stone:P.crim,z)}}}if(o>.85){halo(b,X,W,44,P.crim,z);ball(f,X,W,7+2*sin(t*15),P.crim,z);star(f,X,W,20,P.crim,2.6)}}
 if(a>=0){hit(b,f,px,Y,a,P.crim,76,9231,28);for(let i=0;i<9;i++){const v=(i-4)*26;drop(i%2?f:b,px+v*a,Y-(70+i%3*36)*a+400*a*a,.7,P.crim,1-S((a-.32)/.16))}wave(b,px,hy+7,90,P.crim,a,.42,.27)}
});
basic('深淵巨蝠',(b,f,{a,t,px,hy,d})=>{ // 深蝠尖嘯：倒懸巨蝠張口，紫色聲錐一節節向外展開
 const k=vis(a,.16),o=S((a+.25)/.09),X=px+d*88,Y=hy-54;if(k>.08){for(const s of [-1,1])leather(b,X,Y-12,.8,s,lerp(.4,.86,o),P.night,P.dusk||P.fur,k,s*.36);shape(f,X,Y,[-22,-24,22,27],0,(u,v)=>{const A=abs(u);if(v>8&&v<25&&abs(A-11)<5*(1-(v-8)/17))return P.night[abs(A-11)<1.6?4:2];const e=hypot(u/16,(v-2)/14.5);if(e>1)return 0;if(abs(A-7)<2.6&&abs(v-7+A*.3)<2)return P.redeye[5];const M=hypot(u/8.6,(v+5)/(7.4*o+.5));if(M<1){if(abs(A-4.4)<1.7&&v>-3.4-0&&v<1.4)return P.stone[6];if(abs(A-4)<1.4&&v<-9)return P.stone[5];return P.night[0]}return P.night[e>.8?2:u<-4?4:3]},P.night[0],k)}
 for(let i=0;i<5;i++){const h=a+.17-i*.032,q=clamp(h/.17),z=S(h/.02)*(1-S((h-.2)/.14));if(z<.08||h<=0)continue;const x=lerp(X-d*18,px-d*6+d*i*3,q),R=8+q*30;arcw(i%2?b:f,x,Y+3*q,R,d>0?PI:0,2.1,5.4,i%2?P.vio||P.night:P.ame||P.fae,z);if(i%2===0)arcw(f,x+d*4,Y+3*q,R*.86,d>0?PI:0,1.7,1.8,P.stone,z)}
 if(a>=0){hit(b,f,px,Y,a,P.ame||P.fae,46,9241,14);wave(b,px,hy+6,54,P.ame||P.fae,a,.34,.28)}
});

// ---- 接回怪物路由 ----
const warded={shield:-1e9,counter:-1e9};
function mount(id,route,art){if(!route)return;const paint=art.paint;if(art.ward)art.paint=(b,f,A)=>{warded[art.ward]=performance.now();paint(b,f,A)};F.register(id,'',art);route.paint=F.painter(id,route.hit);route.forge=id}
for(const id in SKILL)mount(id,root.PixelDungeonArt?.route(id),SKILL[id]);
for(const id in NORMAL)mount(id,root.PixelNormalArt?.route(id),NORMAL[id]);
F.monsters.push(...Object.keys(SKILL),...Object.keys(NORMAL));
// 岩翼、鐵甲與雙鉗本身就是防護，不再疊一層通用圖示
const owns=F.owns;F.owns=(id,key)=>id===1&&performance.now()-(warded[key]??-1e9)<120||owns.call(F,id,key);
Object.assign(F.kit,{wolf,leather,pincer,arcw});
})(window);
