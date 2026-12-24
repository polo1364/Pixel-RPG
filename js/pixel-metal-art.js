(function(root){
'use strict';
const cues=[
 ['金刃爪','talon',.76],['銳金穿刺','lance',.91],['金光蓄勢','sun',1.32],
 ['萬刃斬','fan',1.14],['破甲金印','fracture',.94],['金甲反光','mirror',.67],
 ['天金裁決','verdict',1.02],['金煞入體','bane',1.03],['金行領域','domain',1.1],
 ['萬劍歸宗','swords',1.21],['不破金身','palm',.97],['庚金神罰','thunder',1.135],
 ['藤蔓抽擊','whip',.96],['毒刺','venom',.8],['吸生藤','sap',1.15]
];
const pigments=[
 ['#ffd460','#bf5422'],['#fef4be','#bc7830'],['#ffcc46','#d56418'],
 ['#ffae53','#91271e'],['#ffde74','#ae3124'],['#fff2ac','#3e8c8a'],
 ['#ffdf7b','#a04415'],['#ff9760','#791f51'],['#ffdb6b','#9b6027'],
 ['#fff1bb','#4c829c'],['#ffd669','#bf5822'],['#ffe580','#7941ad'],
 ['#baff6b','#21855c'],['#d8ff55','#624599'],['#89ffbf','#167966']
];
function paint(c,id,t,front,arena){
 const charging=id===2&&arena?.persistent;
 const spin=t;
 if(charging)t=Math.min(t,1.06);
 const [gold,shade]=pigments[id],age=t-cues[id][2];
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {array,glow,stroke,point,blade,petal}=PixelSpiritArt.tools(c,gold,shade);
 const grow=S((t-.04)/.45),alpha=grow*(1-S((age-.26)/.85));
 const hit=exp(-abs(age)*12),hold=S((age-.14)/.31)*(arena?.persistent?1:1-S((t-2.43)/.38));
 const self=[5,8,14].includes(id),x=arena?.tx??(self?353:114),y=arena?.ty??184;
 const sx=arena?.sx??353,sy=arena?.sy??184,gap=sx-x,dy=sy-y;
 const ivory='#fff7d4',ink='#251b32',brass='#ac5b21';
 function at(x,y,a,s,fn){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore();
 }
 function path(d,fill,line,w=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
 }
 function orb(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill();
 }
 function halo(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function ellipse(x,y,r,h,a,col,w=1){
  c.beginPath();c.ellipse(x,y,r,h,a,0,T);stroke(col,w);
 }
 function glyph(text,x,y,size,col=ivory){
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px KaiTi,DFKai-SB,serif';
  c.fillStyle=col;c.fillText(text,x,y);
 }
 function line(x,y,u,v,w=1,col){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);if(col)stroke(col,w);else glow(w);
 }
 function foil(y0,y1){
  const g=c.createLinearGradient(0,y0,0,y1);
  for(const [f,k] of [[0,ivory],[.25,gold],[.55,brass],[.78,gold],[1,'#fff3ac']])g.addColorStop(f,k);
  return g;
 }
 function leaf(x,y,a,s){
  at(x,y,a,s,()=>{
   path('M0 0 Q-13 -20 8 -35 Q16 -10 0 0','#248862',gold,1.1);
   path('M0 0 Q4 -21 8 -35 Q-9 -15 0 0',gold+'ab');
  });
 }
 function burst(n,dx,dy,r,start=age){
  const f=S(start/.58);
  if(f<=0||f>=1)return;
  c.save();c.globalAlpha*=1-f;
  for(let i=0;i<n;i++){
   const a=i*2.4,R=(.4+.6*(i%7)/6)*r*f;
   const x=dx+cos(a)*R,y=dy+sin(a)*R*.67+f*f*19;
   if(i%4===0)point(x,y,5);else line(x,y,x+6*cos(a),y+6*sin(a),1.35,i%2?ivory:gold);
  }
  c.restore();
 }
 // Tapered paths are sampled along a moving curve, so each trail follows its tip.
 function sweep(curve,begin,end,w,col){
  if(end<=begin)return;
  c.beginPath();
  for(let k=0;k<2;k++)for(let j=0;j<=32;j++){
   const f=k?1-j/32:j/32,a=begin+(end-begin)*f,[x,y]=curve(a),[u,v]=curve(a+.001);
   const d=Math.hypot(u-x,v-y)||1,b=(k?1:-1)*sin(PI*f)*w/d;
   c.lineTo(x-(v-y)*b,y+(u-x)*b);
  }
  c.fillStyle=col;c.fill();stroke(ivory,.72);
 }
 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=alpha;
 if(!front&&alpha>0){
  const g=c.createLinearGradient(0,0,0,arena?.height??240);
  g.addColorStop(0,'#050c27f0');g.addColorStop(.7,'#111632ac');g.addColorStop(1,'#210f2855');
  c.fillStyle=g;c.fillRect(0,0,arena?.width??480,arena?.height??240);
  halo(sx,sy-46,97,gold+'64');halo(x,y-85,133,shade+'ba');
  array(sx,sy,60*grow,.24,t*.52);
  if(!self&&!charging&&id!==13&&id!==7)array(x,y,62+11*hit,.22,-t*.53);
 }
 c.translate(x,y);
 if(id===0){
  // A raptor closes paired hooked talons across the impact, then retracts.
  const grip=S((t-.42)/.34)-S((age-.16)/.44);
  if(!front){
   at(0,-114,-.09,.83,()=>{
    for(const side of [-1,1]){
     c.save();c.scale(side,1);
     path('M0 7 L-7 -40 21 -23 58 -42 41 -20 94 -27 59 -5 78 -3 26 15 10 29Z','#74371fc9',gold,1.5);
     path('M10 -6 L45 -15 24 -4 46 -10 19 5Z',ivory);c.restore();
    }
    path('M-13 4 Q10 -8 15 10 L-4 36 2 15Z',foil(0,32),ivory);
   });
  }
  for(const side of [-1,1]){
   c.save();c.scale(side,1);c.translate(74-25*grip,-70);
   c.rotate(.64-grip*1.19);
   for(let i=0;i<3;i++)at(0,i*16-9,i*.09,1-i*.09,()=>{
    if(front){
     path('M5 3 Q-12 23 -58 13 Q-18 15 0 -6Z',foil(-6,19),ivory);
    }else path('M-5 7 L0 -15 22 -22 42 1 14 -4 6 10Z',brass,gold);
   });
   c.restore();
  }
  if(front)burst(22,0,-57,85);
 }
 if(id===1){
  const f=S((t-.61)/.3);
  if(!front){
   for(let i=0;i<3;i++)ellipse(gap-68-i*22,dy-59,10+i*4,40+i*6,-.15,gold,1.2);
   for(let i=-2;i<=2;i++)line(34,-53,gap-52,dy-53+i*14,1,gold+'77');
  }else{
   at(gap-45-(gap+8)*f,dy*(1-f)-68+22*f,Math.atan2(dy-22,gap+8),1,()=>{
    const g=c.createLinearGradient(0,0,238,0);g.addColorStop(0,ivory);g.addColorStop(.28,gold);g.addColorStop(1,gold+'00');
    path('M0 0 L54 -10 45 -4 225 -2 235 1 45 4 54 10Z',g);
    path('M0 0 L50 -2 24 3Z',ivory);
    path('M52 0 L75 -15 67 -3 96 0 67 3 75 15Z',foil(-13,13),ivory);
    line(60,0,161,0,1);point(54,0,9);
   });
   burst(13,-32,-54,66);
  }
 }
 if(id===2){
  const fill=S(t/1.19),cast=S((t-1.09)/.23);
  if(!front){
   at(gap,dy-108,0,1,()=>{
    halo(0,0,88,'#ff8820c7');
    for(let i=0;i<12;i++)at(0,0,i*T/12+spin*.56,1,()=>{
     path('M-6 -25 Q-1 -43 0 -64 Q13 -38 6 -24Z','#ffa62a97',gold);
    });
    orb(0,0,13+23*fill,'#ff9b1d');orb(0,0,10+20*fill,'#fff7b3');
    for(let j=0;j<18;j++){
     const a=j*2.4+spin*2,r=(1-(spin*1.3+j*.17)%1)*75;
     point(cos(a)*r,sin(a)*r,4);
    }
   });
  }else if(cast>0){
   c.globalAlpha*=1-S((age-.09)/.39);
   const reach=Math.hypot(gap,dy-59)+9;
   at(gap,dy-108,Math.atan2(dy-59,gap),1,()=>{
    path('M0 -6 L-'+(reach*cast)+' -17 L-'+(reach*cast)+' 17 L0 6Z','#ffb72a98');
    line(0,0,-reach*cast,0,4);point(-reach*cast,0,17);
   });
   burst(28,0,-49,105);
  }
 }
 if(id===3){
  if(!front){
   at(0,-34,0,.81,()=>{
    for(let i=-5;i<=5;i++){
     const f=S((t-.13-abs(i)*.054)/.32);
     at(0,0,i*.222*f+t*.08-.07,f,()=>{
      path('M-5 0 Q-11 -85 14 -134 Q9 -88 18 -59 L8 -68 4 -7Z',foil(-126,0),ivory,1.1);
      path('M0 -18 Q-2 -73 10 -113 L4 -51Z','#983926');
      path('M-13 -20 L0 -12 13 -20 7 -8 H-7Z',gold,ivory);
     });
    }
   });
  }else{
   for(let j=0;j<3;j++){
    const f=S((t-.8-j*.085)/.25);
    sweep(a=>[122-223*a,-29-j*21-34*sin(a*PI)+a*16],max(0,f-.87),f,5-j,gold+'c9');
   }
   burst(30,-27,-47,98);
  }
 }
 if(id===4){
  if(!front){
   array(0,-88,69,.99,t*.3);
   for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(S(age/.48)*51,-82+S(age/.51)*38);c.rotate(.51*S(age/.4));
    path('M0 -56 L44 -36 38 6 0 43 8 4 -2 -8 10 -23Z','#522c36df',gold,2);
    path('M10 -39 L34 -31 27 5 13 20 22 -20Z',foil(-36,24));
    c.restore();
   }
  }else{
   c.globalAlpha=max(alpha,hold*.88);
   at(-45*S(age/.35),-111+32*S(age/.35),-.14,1.2-.56*S(age/.35),()=>{
    path('M-19 -20 H19 V20 H-19Z','#a12620eb',ivory,1.5);
    path('M-16 -17 H16 V17 H-16Z',null,gold);glyph('破',0,1,28);
   });burst(30,0,-75,118);
  }
 }
 if(id===5){
  c.globalAlpha=max(alpha,hold*(front ? .68 : .27));
  if(!front){
   at(0,-67,0,1,()=>{
    halo(0,0,108,'#93fff4bf');
    orb(0,0,77,'#955926');orb(0,0,71,'#275469');array(0,0,77,1,t*.24);
    const mirror=c.createLinearGradient(-35,-60,42,56);
    mirror.addColorStop(0,'#225563');mirror.addColorStop(.48,'#c5fff7');mirror.addColorStop(.59,'#68b9bb');mirror.addColorStop(1,'#214e69');
    orb(0,0,50,mirror);ellipse(0,0,52,52,0,gold,2);
    for(let j=0;j<8;j++)at(0,0,j*PI/4+t*.24,1,()=>{orb(0,-72,6,brass);point(0,-72,6)});
   });
  }else{
   const v=S((age+.2)/.35);
   if(t<1.55&&v>0){
    c.save();c.globalAlpha*=1-S((age-.34)/.33);
    sweep(a=>[-40+102*a,-11-119*a],max(0,v-.54),v,4,'#ffffffc5');c.restore();
   }
   for(const side of [-1,1])point(side*63,-30+sin(t*4)*7,6);
  }
 }
 if(id===6){
  const drop=S((t-.64)/.38);
  if(!front){
   // Two scales tilt, the central blade drops.
   at(0,-137,-.19*cos(t*5)*(1-drop),1,()=>{
    path('M-97 -6 Q0 -19 97 -6 L82 0 Q0 -8 -82 0Z',foil(-13,0),gold);
    for(const side of [-1,1]){
     c.save();c.scale(side,1);
     line(77,-6,55,40,.85,gold);line(77,-6,99,40,.85,gold);
     path('M52 39 Q77 74 102 39Z',foil(37,53),ivory);point(77,-5,6);c.restore();
    }
   });
   at(0,-57+drop*55,0,.85,()=>{
    path('M0 0 L-13 -39 -8 -49 -9 -109 0 -144 9 -109 8 -49 13 -39Z',foil(-104,0),ivory,1.7);
    path('M0 0 L0 -122 7 -39Z',ivory);
    path('M-49 -125 L-20 -112 0 -122 20 -112 49 -125 38 -100 0 -91 -38 -100Z',brass,gold,2);
    glyph('律',0,-107,19);
   });
  }else{
   for(const j of [-1,1])line(24*j,-112+drop*95,85*j,-98+drop*90,1,gold);
   burst(26,0,0,106);
  }
 }
 if(id===7){
  const f=S((t-.57)/.46);
  if(!front){
   for(let i=0;i<7;i++)at(0,-55,t*.44+i*T/7,1,()=>{
    const r=86-81*f;
    halo(0,-r,23,'#ff4a2fa3');
    path('M-7 -'+(r+29)+' L0 -'+r+' L7 -'+(r+29)+' 0 -'+(r+22)+'Z',foil(-r-30,-r),ivory);
    line(0,-r,0,-r-41,.9);
   });
  }else{
   c.globalAlpha*=S((t-.64)/.44);
   for(let j=0;j<5;j++){
    const a=j*2.4+t*1.5;
    sweep(u=>[cos(a+u*2.5)*u*54,-55+sin(a+u*2.5)*u*60],0,1,2.3,'#ff6356ae');
   }
   for(let i=0;i<7;i++)point(12*sin(i*2),-85+11*i,4+3*sin(11*t+i));
  }
 }
 if(id===8){
  c.globalAlpha=max(alpha,hold*(front ? .53 : .32));
  if(!front){
   for(let i=-2;i<=2;i++){
    const r=S((t-.1-(i+2)*.156)/.27),h=131-abs(i)*23;
    at(i*43,0,0,1,()=>{
     c.scale(1,r);
     path('M-8 0 V-'+h+' L0 -'+(h+18)+' 8 -'+h+' V0Z','#66391fc9',gold,1.4);
     for(let j=0;j<3;j++)line(-11,-h+7+j*5,11,-h+7+j*5,1.7,gold);
     glyph('庚辛金乾兌'[i+2],0,-h+32,14);
     point(0,-h-13,7);
    });
   }
   array(0,0,106,.24,t*.15);
  }else{
   for(let j=0;j<3;j++){
    const a=t+j*T/3;
    c.beginPath();c.ellipse(0,-8,99,17,0,a,a+1.62);glow(1.05);
   }
  }
 }
 if(id===9){
  const f=S((t-.7)/.51);
  if(!front){
   halo(124,-83,116,'#95eaff9e');
   array(gap-58,dy-83,73,.91,t*.63);
   for(let i=-6;i<=6;i++){
    const u=S((t-.11-abs(i)*.07)/.28),a=i*.216;
    at(gap-58,dy-83,a,1,()=>blade(-19-38*u,0,PI,u*(68-abs(i)*2)));
   }
   for(let j=0;j<10;j++)point(71+sin(j*7+t)*112,-96+cos(j*9+t)*53,4);
  }else{
   for(let j=-2;j<=2;j++){
    const q=S((t-.72-abs(j)*.07)/.48);
    if(q>0&&age<.29){
     c.save();c.globalAlpha*=1-S((age-.06)/.22);
     const curve=a=>[gap-68-(gap-40)*a,dy*(1-a)-82+42*a+j*31*sin(a*PI)];
     sweep(curve,max(0,q-.66),q,j?2:5,j?'#dafffc9e':gold);
     const [x,y]=curve(q);
     blade(x,y,PI-Math.atan2(42-dy+j*31*PI*cos(q*PI),gap-40),j?48:83);c.restore();
    }
   }
   burst(28,0,-45,110);
  }
 }
 if(id===10){
  const f=S((t-.68)/.29);
  if(!front){
   at(gap,dy-115,0,.93,()=>{
    halo(0,0,98,'#ffac35da');
    for(let j=0;j<18;j++)at(0,0,j*T/18,1,()=>path('M0 -66 Q-17 -47 0 -15 Q17 -47 0 -66','#e8973b5a',gold));
    orb(0,0,40,'#9e5125');ellipse(0,0,43,43,0,ivory,2);
    path('M-35 0 Q-41 -16 -19 -32 Q-13 -50 0 -43 Q13 -50 19 -32 Q41 -16 35 0 L27 22 -27 22Z',foil(-42,12),gold);
    path('M-22 -13 Q0 -25 22 -13 Q29 30 0 35 Q-29 30 -22 -13','#8e4b25',ivory);
    path('M-20 -8 Q-11 -12 -4 -6 M20 -8 Q11 -12 4 -6 M-17 -3 L-8 0 -4 -2 M17 -3 L8 0 4 -2 M0 -3 L-2 7 2 7 M-6 13 L0 12 6 13 M-3 16 H3',null,gold,1.6);point(0,-9,4);
   });
   at((gap-49)*(1-f)+43*f,dy*(1-f)-41,.17*f,.39+.62*f,()=>{
    path('M-23 19 L-48 -19 Q-55 -38 -43 -37 L-27 -22 -32 -69 Q-30 -86 -18 -74 L-13 -45 -15 -92 Q-9 -106 -3 -91 L2 -49 5 -101 Q15 -112 18 -98 L17 -48 26 -82 Q37 -90 39 -75 L29 -12 Q30 5 15 19Z','#d98723cc',ivory,2);
    for(let i=0;i<5;i++)line(-28+i*14,-48,-28+i*14,-56,1,'#ffe69d');
    ellipse(2,-14,13,13,0,ivory);glyph('罡',2,-14,17);
    path('M-23 -18 Q-1 -50 29 -28 M1 -3 Q-10 -34 -1 -45',null,gold,2.2);
   });
  }else if(age>=0){
   for(let j=0;j<2;j++)ellipse(0,-41,39+age*99+j*8,42+age*74,0,gold,2-j);
   burst(17,0,-39,100);
  }
 }
 if(id===11){
  if(!front){
   at(0,-139,0,1,()=>{
    halo(0,0,89,'#bb86ffb3');
    path('M-101 6 Q-76 8 -65 -15 L-42 -13 Q0 -20 0 -34 Q0 -20 42 -13 L65 -15 Q76 8 101 6 L66 17 -66 17Z',foil(-20,20),ivory);
    path('M-70 14 H70 V23 H-70Z M-63 23 V78 H-52 V23 M52 23 V78 H63 V23','#56305a',gold,2);
    for(let side of [-1,1]){
     c.save();c.scale(side,1);
     path('M33 -8 Q69 -1 87 0 L71 7 H35 M60 23 L69 29 V73 L60 78 M66 5 V13 H34',null,'#fffbd5');
     path('M73 12 V47 L83 43 91 47 V12Z','#b14b39',gold);
     glyph('敕',82,30,13);
     c.restore();
    }
    path('M-27 -8 H27 V22 H-27Z',ink,gold,1.5);glyph('庚金',0,8,19);
   });
  }else{
   for(const [i,b] of [[-1,.76],[1,.827],[0,1.135]]){
    const u=t-b;
    if(u<-.08||u>.38)continue;
    c.save();c.globalAlpha*=1-S((u-.02)/.33);
    const a=i*42;
    const r=k=>Math.sin(27*k+31*i+Math.floor(t*19))*9;
    halo(a,-68,i?32:60,'#a97fffbd');
    c.beginPath();c.moveTo(a,-117);
    for(let k=1;k<=13;k++)c.lineTo(a+r(k)+i*k,-117+k*8.6);
    stroke('#a17afaaa',8);stroke('#fff2b5',i?2.3:3.8);stroke('#ffffff',1);
    for(let k of [3,6,9]){
     const d=k%2?1:-1,b=a+r(k)+i*k,y=-117+k*8.6;
     c.beginPath();c.moveTo(b,y);c.lineTo(b+d*14,y+8);c.lineTo(b+d*9,y+12);c.lineTo(b+d*24,y+22);stroke('#fceaff',1);
    }
    point(a+i*13,-11,15);c.restore();
   }
   burst(29,0,-10,115);
  }
 }
 if(id===12){
  const f=S((t-.14)/.37),q=S((t-.59)/.37);
  const curve=u=>[gap-15-((gap-14)*f+25*q)*u,dy*(1-u*f)-52+38*u*sin(8*u-9*t)-56*sin(PI*u)*(1-q)+15*q];
  if(!front){
   for(let i=0;i<3;i++){
    const a=i*2.1+.36*sin(t*5);
    at(0,-42,a,grow,()=>{
     path('M0 53 Q-89 20 -57 -49 Q-67 3 0 48','#307b4bd4',gold);
     for(let j=0;j<4;j++)leaf(-43-j*5,19-j*16,-.9+.19*j,.65);
    });
   }
  }
  if(front===(t>.68)){
   c.globalAlpha*=1-S((t-1.05)/.39);
   sweep(curve,0,1,5,'#21684a');
   for(let j=0;j<14;j++){
    const [x,y]=curve((j+1)/15);
    leaf(x,y,j%2 ? .83 : -2.5,.44+.23*sin(j));
   }
   const [x,y]=curve(1);point(x,y,7);
  }
  if(front)for(let j=0;j<2;j++)burst(13,0,-47,68,t-[.51,.96][j]);
 }
 if(id===13){
  const f=S((t-.48)/.32);
  if(!front){
   at(gap-73,dy-69,0,1,()=>{
    for(let j=0;j<7;j++)leaf(0,0,j*T/7+t,1.4);
    for(let j=0;j<6;j++)petal(0,0,j*T/6-t,2,'#b87afd');
    orb(0,0,11,'#38124a');point(0,0,9);
   });
   if(age>0)for(let j=0;j<14;j++){
    const v=(age*1.22+j*.61)%1;
    const x=51*sin(j*9+t),y=-14-77*v;
    halo(x,y,18,'#be4aff86');ellipse(x,y,2+v*4,2+v*4,0,gold);
   }
  }else if(f>0&&age<.2){
   sweep(u=>[gap-73-(gap-64)*u,dy*(1-u)-69-45*sin(u*PI)+u*17],max(0,f-.51),f,2,'#cb78ffb0');
   at(gap-73-(gap-64)*f,dy*(1-f)-69-45*sin(f*PI)+f*17,.71*cos(f*PI),1,()=>{
    path('M-26 0 L20 -7 10 0 20 7Z','#edff6f','#f8ffdd');
    path('M6 0 L32 -13 26 0 32 13Z','#b454ef',gold);point(-23,0,6);
   });
  }
 }
 if(id===14){
  if(!front){
   at(0,-102,0,1,()=>{
    halo(0,0,100,'#64ffc389');
    for(let j=0;j<10;j++)leaf(0,0,j*T/10+t*.44,2*grow);
    for(let j=0;j<8;j++)petal(0,0,j*T/8-t*.41,3.4,'#72fbcbb5');
   });
  }
  for(const side of [-1,1]){
   if(front!==(side===1))continue;
   const vine=u=>[((arena?.px??115)-x)*(1-u),((arena?.py??184)-y)*(1-u)-45+side*23*sin(u*PI*3+t)+11*cos(PI*u)];
   const h=S(t/.43);
   sweep(vine,0,h,2.3,'#4bdca3');
   for(let j=0;j<5;j++){
    const f=S((t-.16-j*.126)/.79);
    if(f===0||f===1)continue;
    const [x,y]=vine(f);halo(x,y,17,'#8afce0ee');point(x,y,6);
   }
  }
  if(front){
   for(let j=0;j<9;j++){
    const u=(t*.8+j*.6)%1;
    point(46*sin(j*6.8),-101*u,6*sin(PI*u));
   }
  }
 }
 if(front&&![5,8,14].includes(id)){
  c.globalAlpha=hit*.62;halo(0,-48,55,gold+'ed');point(0,-47,hit*18);
 }
 c.restore();
}
const trimDb=[-10.0, -9.5, -6.3, -9.5, -11.0, -6.3, -5.2, -7.0, -2.9, -8.2, -7.7, -6.0, -4.4, -2.8, -2.0];
const ids=['element-1-1','element-1-2','element-1-3','element-1-4','element-2-1'];
const routes=new Map(cues.map(([,sound,hit],index)=>[
 ids[Math.floor(index/3)]+'-0'+(index%3+1),
 {index,sound:'dungeon_'+sound,hit,trim:10**(trimDb[index]/20),paint}
]));
root.PixelMetalArt={paint,cues,trimDb,route:id=>routes.get(id)};
})(window);
