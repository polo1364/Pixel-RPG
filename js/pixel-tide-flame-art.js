(function(root){
'use strict';
const cues=[
 ['深海重壓','leviathan',1.07],['怒濤連擊','carp',1.17],['海潮吞噬','abyss',1.21],
 ['烈焰連爪','rake',.94],['爆炎','furnace',.82],['火焰護身','lantern',.91],
 ['煉獄魔火','inferno',1.06],['焚天斬','saber',.94],['浴火狂暴','rush',1.14],
 ['火神降臨','deity',1.28],['天火流星','meteor',1.11],['焚世炎爆','eclipse',1.24],
 ['岩爪','basalt',.79],['厚土皮甲','strata',1.04],['碎石衝撞','ram',.92]
];
const pigments=[
 ['#9bfbff','#084b99'],['#e5ffff','#1989b0'],['#b9c7ff','#473795'],
 ['#ffda79','#b5321b'],['#fff7ac','#fd541b'],['#ffe699','#d6451a'],
 ['#ff9fce','#8f167d'],['#ffda82','#cd3923'],['#ff9758','#a9171b'],
 ['#ffe499','#ce4525'],['#ffdf9f','#83347b'],['#fff1bd','#ed4317'],
 ['#ffc97e','#804229'],['#ffe6aa','#946032'],['#ffde76','#a35731']
];
function paint(c,id,t,front,arena){
 const [gold,shade]=pigments[id],age=t-cues[id][2];
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {array,glow,stroke,point}=PixelSpiritArt.tools(c,gold,shade);
 const grow=S(t/.42),alpha=grow*(1-S((age-.32)/.94));
 const hit=exp(-abs(age)*11),hold=S((age-.14)/.31)*(arena?.persistent?1:1-S((t-2.43)/.38));
 const self=[5,13].includes(id),x=arena?.tx??(self?353:114),y=arena?.ty??184;
 const sx=arena?.sx??353,sy=arena?.sy??184,gap=sx-x,dy=sy-y;
 const ivory='#fff9da';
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
 function line(x,y,u,v,w=1,col){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);if(col)stroke(col,w);else glow(w);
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
 function pair(fn){
  for(const side of [-1,1]){c.save();c.scale(side,1);fn(side);c.restore()}
 }

 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=alpha;
 if(!front&&alpha>0){
  const g=c.createLinearGradient(0,0,0,arena?.height??240);
  g.addColorStop(0,'#050c27ee');g.addColorStop(.7,'#111632b2');g.addColorStop(1,'#210f2855');
  c.fillStyle=g;c.fillRect(0,0,arena?.width??480,arena?.height??240);
  halo(sx,sy-46,96,gold+'50');halo(x,y-82,128,shade+'be');
  array(sx,sy,60*grow,.24,t*.52);
  if(!self&&![6,9,12].includes(id))array(x,y,65+9*hit,.22,-t*.53);
 }
 c.translate(x,y);
 
 function flame(X,Y,a,s,col){
  at(X,Y,a,s,()=>{
   path('M0 3Q-20 -5 -8 -31L-6 -19Q4 -29 0 -51Q19 -28 10 -14L17 -21Q16 0 0 3',col,gold,1.2);
   path('M0 1Q-9 -6 2 -24Q1 -15 6 -10Q8 -2 0 1',ivory);
  });
 }
 function stone(X,Y,a,s){
  at(X,Y,a,s,()=>{
   path('M-18 -5L-6 -20L12 -17L22 4L6 20L-16 13Z','#71402c',gold,1.5);
   path('M-18 -5L-6 -20L12 -17L3 -3Z','#dd9151');
   path('M3 -3L12 -17L22 4L6 20Z','#aa5728');
   path('M-17 12L3 -3L14 0',null,gold);
  });
 }
 if(id===0){
  // A descending whale shadow compresses successive rings.
  const f=S((t-.19)/.88);
  if(!front)at(0,-162+65*f,0,grow,()=>{
   halo(0,0,117,'#23aaff97');
   pair(()=>{
    path('M0 17Q41 14 52 -13Q81 -6 108 -42Q72 -22 46 -40Q35 -60 0 -59','#164d87',gold,1.8);
    path('M0 16Q44 14 50 -18Q34 -6 0 -7','#6edfee',ivory);
    for(let j=1;j<6;j++)path('M'+j*7+' -7 q0 10 -5 '+(23-j*2),null,'#146093');
    path('M10 -26Q23 -32 39 -24Q24 -23 18 -19Z',gold);
    point(24,-25,6);
   });
   path('M0 -50L10 -32L0 -20L-10 -32Z','#30c5ff',ivory);
  });else for(let i=0;i<3;i++){
   const q=S((t-.17-i*.11)/.72);
   ellipse(0,-111+q*(119-i*13),87-i*7,13,0,gold,1.7);
   point((87-i*7)*cos(t*6+i*2),-111+q*(119-i*13)+13*sin(t*6+i*2),6);
  }
 }else if(id===1){
  for(let j=0;j<3;j++){
   const f=S((t-.07-j*.3)/.56),d=1-j;
   if(f===0||front!==(j!==1))continue;
   const swim=u=>[gap-4-(gap+9)*u,dy*(1-u)-46+d*74*sin(u*PI)-22*u];
   const [X,Y]=swim(f);
   sweep(swim,max(0,f-.87),f,7,j===1?'#ffba5caa':'#2dcdecaa');
   at(X,Y,Math.atan2(22+dy-d*74*PI*cos(f*PI),gap+9),1-S((t-.62-j*.3)/.44),()=>{
    path('M-16 0 Q-8 -25 38 0L64 -17L57 0L64 17L38 2Q-10 22 -16 0',j===1?'#db7328':'#2aaec7',gold,1.5);
    path('M20 -4Q25 -22 40 -19L28 -2M6 5Q16 25 29 18L19 3',gold);
    orb(-6,-3,3,ivory);point(1,-7,5);
   });
   burst(14,0,-61,68,t-.57-j*.3);
  }
 }else if(id===2){
  const f=S(t/1.21);
  if(!front)at(0,-74,-t*1.9,1.1*grow-.27*f,()=>{
   orb(0,0,72,'#10133b');halo(0,0,104,'#372184ac');
   for(let i=0;i<7;i++)at(0,0,i*T/7,1,()=>{
    path('M0 -26Q-74 -56 4 -114Q-31 -68 36 -52L13 -50L32 -39Q-9 -53 0 -26','#3365ae',gold,1.3);
    path('M-12 -35Q-50 -57 -10 -97Q-35 -61 -12 -35','#a0fbef');
   });
   ellipse(0,0,30,30,0,'#84fffe',3);
  });else for(let i=0;i<26;i++){
   const u=(t*.83+i*.13)%1,a=i*2.4+u*6;
   orb(95*(1-u)*cos(a),-68+81*(1-u)*sin(a),1+i%4,gold);
  }
 }else if(id===3){
  if(front)for(let j=0;j<3;j++){
   const f=S((t-.1-j*.26)/.31);
   if(!f)continue;
   at(0,-62,j===1?-1.02:.65+j*.23,1,()=>{
    for(let k=-1;k<=1;k++){
     const claw=u=>[k*17+24*sin(u*PI)-13,-112+210*u];
     const [X,Y]=claw(f);
     sweep(claw,S((t-.42-j*.26)/.43),f,6,k?'#fa4325':'#ffac19');
     flame(X,Y,.22,.64*(1-S((t-.46-j*.26)/.3)),'#e02c10');
    }
   });
   burst(15,0,-53,102,t-.42-j*.26);
  }
 }else if(id===4){
  // The bronze pill furnace splits at its seam, with a jet through the lid.
  const f=S((age+.1)/.47);
  if(!front)at(0,-62,0,grow,()=>{
   halo(0,0,108,'#ff7019');
   for(let j=-2;j<=2;j++)flame(15*j,14,j*.26,(1.94-.26*abs(j))*(.25+.75*S((age+.21)/.26)),'#fa5117');
   pair(()=>at(37*f,23*f,f*.69,1,()=>{
    path('M0 -24H41Q83 22 25 44L34 61L16 57L12 45H0Z','#8d3521',gold,2);
    path('M0 -15H46L53 5H0ZM0 29H45L30 38H0Z','#dd852f',gold);
    path('M45 -12Q90 -38 58 16L52 8Q71 -16 47 -4Z','#cb641b',gold,2);
    for(let k=0;k<3;k++)orb(9+15*k,-5,3,ivory);
   }));
   at(17*f,-29-69*f,f*.5,1,()=>{
    path('M-50 0L-26 -13H26L50 0Z','#bf5224',gold,2);
    orb(0,-18,8,gold);
   });
  });else{
   ellipse(0,-14,26+77*f,8+10*f,0,gold,2);
   burst(30,0,-80,121,age+.13);
  }
 }else if(id===5){
  c.globalAlpha=max(alpha,hold*.78);
  for(let j=0;j<3;j++){
   const a=t*2+j*T/3;
   if(front!==(sin(a)>0))continue;
   at(69*cos(a),-70+43*sin(a),.12*cos(a),grow*.86,()=>{
    halo(0,0,47,'#ff6715d1');
    path('M-20 -16 L-11 -25H11L20 -16L15 17H-15Z','#b91c0c',gold,2);
    path('M-14 -14H14L9 14H-9Z','#ff7c1f',gold);
    flame(0,11,0,.58,'#ffdc36');
    line(-17,-23,17,-23,2);line(-19,18,19,18,2);
    for(let k=-1;k<=1;k++)line(k*7,20,k*7+3*sin(t*4),36,2,gold);
   });
  }
  if(!front)ellipse(0,-70,69,43,0,gold,1.4);
 }else if(id===6){
  const f=S(t/.94);
  if(!front)at(0,-81,0,grow,()=>{
   pair(()=>{
    path('M0 -48Q-32 -39 -69 -88Q-69 -43 -39 -24L-49 3L-19 38L0 50','#641d60',gold,1.7);
    path('M-4 -8L-40 -28Q-29 0 -4 -8','#fe97c7',ivory);
    path('M-28 15L-16 45L-12 18Z',ivory);
    flame(-54,64,-.3,1.5*f,'#bd1c80');
   });
   flame(0,-41,0,.84,'#ee248a');
  });else{
   for(let k=-2;k<=2;k++)flame(33*k,8,k*.14,(.62+abs(k)*.24)*f*(.97+.13*sin(19*t+k)),'#8d125c');
   burst(22,0,-22,96);
  }
 }else if(id===7){
  const f=S((t-.37)/.62);
  if(!front)at(0,-60,-1.4+2.64*f,grow,()=>{
   path('M-7 43L-10 -84L0 -113L10 -83L6 43Z','#db421b',gold,2);
   path('M0 40L0 -107L7 -70Z',ivory);
   path('M-33 30L0 41L33 30L11 48L0 84L-11 48Z','#ac5524',gold,2);
  });else{
   const cut=u=>[104-210*u,-152+48*u+125*u*u];
   sweep(cut,S((age-.03)/.52),f,14,'#ff591a');
   sweep(u=>[117-210*u,-149+48*u+125*u*u],S(age/.47),f,3,gold);
   burst(24,0,-67,94);
  }
 }else if(id===8){
  const f=S((t-.46)/.68);
  if(!front)at(gap*(1-f),dy*(1-f)-75,0,grow,()=>{
   pair(()=>{
    for(let j=0;j<6;j++)flame(24,12-j*7,.91-j*.24,1.73-.11*j,'#c01c14');
    path('M0 -39 L51 -62 L34 -21 L46 8 L17 36 L0 25','#7c1b12',gold,2);
    path('M8 -13L39 -27L18 -6Z',ivory);
    path('M12 10L26 8L20 42Z','#ffbd61',ivory);
   });
   path('M-12 2H12L0 15Z','#260e19',gold);
  });else for(let j=0;j<7;j++)sweep(u=>[gap+6-(gap+14)*u,dy*(1-u)-112+17*j+10*sin(8*u+j)],max(0,f-.64),f,1.75,'#fb3d14b8');
 }else if(id===9){
  const f=S((t-.32)/.96);
  if(!front)at(0,-116+12*f,0,grow,()=>{
   array(0,0,67,1,t*.37);
   pair(()=>{
    path('M0 -25Q35 -29 20 8L0 28','#b74e27',gold,1.5);
    path('M0 25L48 7L88 33L67 73L0 86','#b43119',gold,2);
    path('M21 21L66 7L94 0L76 34L37 43Z','#894327',gold,2);
    path('M8 65L51 25L71 22L22 71Z','#f4b74d');
    path('M4 -3L18 -8L10 1Z',ivory);
    flame(46,13,.46,1.1,'#eb4713');
    for(let k=0;k<3;k++)line(9+k*6,11,2+k*4,44-k*5,3,gold);
   });
   path('M-21 -15L-34 -48L-10 -35L0 -61L10 -35L34 -48L21 -15Z','#a84021',gold,2);
   point(0,-26,9);
  });else pair(()=>at(75,-112+102*f,0,grow,()=>{
   line(0,16,0,-99,4);path('M-17 -94L0 -82L17 -94L0 -54Z','#e57a1c',gold);
   burst(15,0,9,52);
  }));
 }else if(id===10){
  for(let i=0;i<5;i++){
   const u=S((t-.08-i*.156)/.43),d=i===4?0:71*sin(i*4+1);
   if(!u||front!==(i%2===0))continue;
   const X=d+142*(1-u),Y=-197+153*u;
   at(X,Y,.72,(i===4?1.24:.75)*(1-S((t-.54-i*.156)/.39)),()=>{
    path('M-22 0L-18 -87L-9 -54L0 -144L7 -78L19 -97L22 1Z','#e9441c',gold);
    path('M-15 0L2 -92L17 0Z','#ffc34c');
    stone(0,0,t*7,1);halo(0,0,44,'#ff952794');
   });
   burst(15,d,-42,84,t-.49-i*.156);
  }
 }else if(id===11){
  const f=S((age+.12)/.56),r=47-23*S(t/1.18)+50*f;
  if(!front)at(0,-77,t*.49,grow,()=>{
   halo(0,0,127,'#ff5621d9');
   orb(0,0,r,'#320f22');ellipse(0,0,r,r,0,gold,4);
   for(let i=0;i<12;i++)at(0,0,i*T/12,1,()=>{
    path('M0 -'+r+' q-33 -21 -12 -57 q-9 36 32 42Z','#bd270c',gold,1.3);
    point(0,-r-6,6);
   });
  });else{
   for(let j=0;j<3;j++)ellipse(0,-66,r+42*f,12+j*6,j*PI/3+t*.55,gold,2);
   burst(40,0,-59,140,age+.08);
   halo(0,-64,126,'#ffedac'+Math.round(220*hit).toString(16).padStart(2,'0'));
  }
 }else if(id===12){
  const f=S((t-.16)/.63);
  if(!front)pair(()=>at(97-42*f,6,.12*f,grow,()=>{
   for(let k=0;k<3;k++)at(k*14,-17-k*14,-k*.19,1,()=>{
    path('M-29 0L-26 -48L-58 -103L-14 -79L9 -34L4 0Z','#804023',gold,2);
    path('M-58 -103L-14 -79L-25 -55Z','#ffd082');
    path('M-25 -55L9 -34L-12 -16Z','#bb6632',gold);
   });
  }));else pair(()=>{
   for(let k=0;k<3;k++)stone(79-23*k,3-6*k,k*.79,grow*.84);
   burst(12,34,0,60);
  });
 }else if(id===13){
  c.globalAlpha=max(alpha,hold*(front ? .68:.44));
  if(!front)pair(()=>{
   for(let k=0;k<5;k++)at(46,-8-26*k,-.16,S((t-.13*k)/.5),()=>{
    path('M-46 14L-11 10L32 0L49 -36L6 -19L-46 -17Z','#89532f',gold,2);
    path('M-46 -14L6 -17L41 -29L19 -9L-46 2Z','#d18d50');
    line(-36,0,29,-13,1,ivory);
   });
  });else pair(()=>at(0,0,0,S(t/1.04),()=>{
   path('M0 5L38 -9L74 -49L64 -4L29 13Z','#854630',gold,2);
   path('M12 5L42 -6L59 -26L42 0Z',gold);
   point(48,-16,7);
  }));
 }else{
  const f=S((t-.19)/.79);
  if(!front)for(let j=-2;j<=2;j++)sweep(u=>[gap-(gap-1)*u,dy*(1-u)-41+23*j+sin(u*8+j)*6],max(0,f-.8),f,3,gold);
  else{
   at(gap-4-(gap+18)*f,dy*(1-f)-46-45*sin(f*PI),-7*f,1.48*grow*(1-S((age+.03)/.29)),()=>{
    stone(0,0,0,1.42);
    for(let j=0;j<6;j++)stone(23*cos(j*PI/3),23*sin(j*PI/3),j,.58);
    path('M-10 -22L6 -11L-3 0L10 19',null,ivory,3);
   });
   for(let i=0;i<16;i++){
    const q=S((age+.05)/.69);
    stone(97*sin(i*2.4)*q,-46+56*q-93*sin(q*PI)*abs(cos(i)),q*8+i,(.35+i%4*.08)*sin(q*PI));
   }
  }
 }
 if(front){c.globalAlpha=hit*.6;halo(0,-48,53,gold+'eb');point(0,-48,hit*18)}
 c.restore();
}

const trimDb=[-1.7, -4.7, -2.6, -9.8, -7.3, -5.8, -6.9, -7.3, -6.0, -4.5, -7.6, -5.1, -6.3, -6.1, -3.4];
const ids=['element-3-3','element-4-2','element-4-3','element-4-4','element-5-1'];
const routes=new Map(cues.map(([,sound,hit],index)=>[
 ids[Math.floor(index/3)]+'-0'+(index%3+1),
 {index,sound:'dungeon_'+sound,hit,trim:10**(trimDb[index]/20),paint}
]));
root.PixelTideFlameArt={paint,cues,trimDb,route:id=>routes.get(id)};
})(window);
