(function(root){
'use strict';
// Front and back passes share the same hit clock. Coordinates are in arena units.
const cues=[
 ['火爪','claw',.62],['火星附著','ember',.93],['燃血','blood',1.08],
 ['滄海領域','moon',.89],['玄水天幕','rain',1],['海嘯天災','tide',1.12],
 ['黃金重壓','stamp',.968],['金甲護身','armor',1.19],['財寶誘惑','coin',1.41]
];
const hues=[['#ffac47','#ac2428'],['#ffdc7c','#e54a1e'],['#ff5267','#7a0c37'],
 ['#a8faff','#296dbc'],['#81e6ff','#3358b5'],['#69fff1','#1261a5'],
 ['#ffcc62','#a44f13'],['#ffe490','#a87425'],['#ffdf72','#c16223']];
const tau=2*Math.PI, ease=PixelSpiritArt.smoothStep;
// The comparison scene uses fixed feet. Battle supplies the moving anchors instead.
function paint(c,id,t,front,arena){
 const sx=arena?.sx??353,sy=arena?.sy??184;
 const tx=arena?.tx??(id===3||id===7?353:114),ty=arena?.ty??184;
 const gap=sx-tx;
 const [light,dark]=hues[id],{array,point,glow,stroke,petal}=PixelSpiritArt.tools(c,light,dark);
 const age=t-cues[id][2],hit=Math.exp(-Math.abs(age)*11);
 const grow=ease((t-.06)/.53),out=1-ease((age-.26)/.64);
 const alpha=grow*out,hold=ease(age/.23)*(arena?.persistent?1:1-ease((t-2.43)/.4));

 const {cos,sin,PI}=Math;
 function path(d,fill,line,w=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
 }
 function disc(x,y,r,ink){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=ink;c.fill();
 }
 function mist(x,y,r,ink){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function ink(x,y,r,rot,fn){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(r,r);fn();c.restore();
 }
 function embers(n,dx,dy,col){
  for(let j=0;j<n;j++){
   const a=j*2.4,f=(j*.618+t*.68)%1;
   const u=dx+cos(a)*(28+61*f),v=dy-107*f+8*sin(a);
   if(j%4===0)point(u,v,4*sin(PI*f));else disc(u,v,(1+j%2)*sin(PI*f),col);
  }
 }
 function script(x,y,text,r){
  c.font='bold '+r+'px KaiTi, DFKai-SB, serif';c.fillStyle='#fff3b1';
  c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y);
 }
 function flame(x,y,r,a){
  ink(x,y,r,a,()=>{
   path('M0 0 C-29 -7 -9 -30 -15 -41 Q-4 -35 -6 -26 C7 -39 -4 -45 8 -62 Q6 -38 17 -30 L18 -41 Q31 -10 0 0',dark+'d5',light,1.2);
   path('M0 0 Q-14 -8 -6 -24 L-3 -16 Q6 -20 6 -38 Q26 -11 0 0',light);
   path('M0 0 Q-5 -7 6 -19 Q13 -6 0 0','#fffbd6');
  });
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 if(!front&&!alpha){c.restore();return}
 if(!front){
  const sky=c.createLinearGradient(0,0,0,arena?.height??239);
  sky.addColorStop(0,'#070b2eec');sky.addColorStop(.7,'#101432a3');sky.addColorStop(1,'#15112a55');
  c.globalAlpha=alpha;c.fillStyle=sky;c.fillRect(0,0,arena?.width??480,arena?.height??240);
  mist(sx,sy-31,94,light+'88');mist(tx,ty-52,120,dark+'c9');
  array(sx,sy,66*grow,.24,t*.44);
  if(gap&&id!==1&&id!==8)array(tx,ty,73+hit*13,.25,-t*.44);
 }
 c.translate(tx,ty);c.globalAlpha=alpha;
 if(id===0){
  if(!front){
   // A tiger's brow, ears and striped muzzle emerge through the heat.
   ink(5,-102,1+hit*.14,0,()=>{
    mist(0,0,99,'#ff6416bd');
    for(const side of [-1,1]){
     c.save();c.scale(side,1);
     path('M0 -38 Q29 -45 45 -30 Q57 -47 75 -44 L67 -13 83 14 63 7 75 32 54 25 58 51 22 64 0 58','#63112ba9','#ffb548',1.5);
     path('M9 -24 L41 -14 25 -24 52 -13 41 -6 M17 17 Q49 -4 64 2 L51 9 65 10 33 26 47 13 M58 -28 L67 -39 63 -19',light);
     path('M10 7 L49 -6 Q30 16 10 7','#fffbd1',light,2);
     path('M3 30 Q31 41 35 21 M14 32 L24 48 27 33',null,light,2);
     c.restore();
    }
    script(0,-19,'王',24);
   });
  }else{
   for(let j=0;j<3;j++){
    const u=age-j*.094;
    if(u<-.12||u>.5)continue;
    c.save();c.globalAlpha*=1-ease((u-.04)/.46);
    const f=ease((u+.12)/.22);
    c.translate(66-20*j,-141+j*5);c.rotate(.22);
    const g=c.createLinearGradient(0,0,-91,140);
    g.addColorStop(0,'#ed330100');g.addColorStop(.6,'#ff7725');g.addColorStop(1,'#fff3ae');
    c.scale(f,f);path('M0 0 Q-20 86 -102 147 Q-39 81 0 0',g);
    path('M0 0 Q-23 84 -102 147 M-12 12 Q-32 70 -68 102',null,'#fff6cb',1.7);
    point(-96,141,7);c.restore();
   }
   if(age>0)embers(23,-9,8,'#ff9828');
  }
 }
 if(id===1){
  if(!front){
   const f=ease((t-.16)/.77);
   c.globalAlpha*=1-ease(age/.17);
   for(let j=0;j<21;j++){
    const u=Math.max(0,f-j*.015);
    const a=(gap-25)*(1-u)-34*u,b=(sy-ty)*(1-u)-62-65*sin(u*PI)-21*u;
    mist(a,b,20-j*.83,'#ff842ec7');
    if(j%3===0)point(a,b,6-j*.25);
    if(j===0)flame(a,b,.52,sin(t*7)*.39);
   }
  }else if(age>-.15){
   c.globalAlpha=Math.max(hold,alpha*ease((age+.15)/.16));
   ink(-40,-84,1.65-.72*ease(age/.45)+.06*sin(t*7),-.12,()=>{
    mist(0,0,36+hit*26,'#ff7523dd');
    path('M0 -26 L17 -12 14 16 0 28 -14 16 -17 -12Z','#822120df','#ffe999',1.4);
    path('M-10 -8 H10 M0 -22 V-5 M-9 -17 L8 -7 M9 -17 L-8 -7 M-10 13 L0 20 10 13',null,light);
    script(0,5,'焚',19);
   });
   for(let j=0;j<5;j++)flame(33*cos(j*1.4),-6+6*sin(j*1.4),.28+.09*sin(t*9+j),.21*cos(j));
  }
 }
 if(id===2){
  if(!front){
   const f=ease((t-.31)/.93);
   mist(0,-98,95,'#ff1038aa');
   for(let j=0;j<10;j++){
    const a=j*tau/10+t*2,r=(1-f)*91+22+hit*18+Math.max(age,0)*192;
    ink(r*cos(a),-97+r*sin(a)*.73,.72+.23*cos(j),a-PI/2,()=>{
     path('M0 -44 C-3 -21 -16 -2 0 2 Q15 1 0 -44','#ab0d35','#ff7385');
     point(0,-6,5);
    });
   }
   for(const side of [-1,1]){
    ink(side*28,-49,.86,-side*.43,()=>flame(0,0,1.34,0));
   }
   flame(0,-72,1.46+hit*.26,.11*sin(t*7));
   mist(0,-112,33,'#ff5059db');point(0,-110,11);
  }else if(age>=0){
   c.globalAlpha*=1-ease(age/.6);
   for(let i=0;i<2;i++){
    c.beginPath();c.ellipse(0,-45,23+age*238,8+age*55,i?.32:-.32,0,tau);glow(1.6);
   }
   embers(26,0,-2,'#ff5064');
  }
 }
 if(id===3){
  if(!front){
   mist(0,-94,104,'#8ceefadc');
   ink(0,-99,.68+.32*grow,0,()=>{
    disc(0,0,51,'#f1ffff');disc(-12,-8,47,'#254e82');
    array(0,0,63,1,-t*.27);
   });
   for(let j=0;j<4;j++)ink(0,0,1,0,()=>{
    c.beginPath();c.ellipse(0,0,57+15*j,12+4*j,0,0,tau);stroke('#9ceeffa4',1.1);
   });
  }else{
   c.globalAlpha=Math.max(alpha,.7*hold);
   for(let j=0;j<3;j++){
    const a=t*2+j*2.09;
    c.beginPath();c.ellipse(0,-7-j*6,75-j*7,12+j,0,a,a+1.95);glow(1);
    point((75-j*7)*cos(a),-7-j*6+(12+j)*sin(a),4);
   }
  }
 }
 if(id===4){
  if(!front){
   const f=ease((t-.18)/.5);
   c.save();c.translate(0,-133);c.scale(f,1);
   path('M-89 -13 Q0 -4 89 -13 V14 Q0 26 -89 14Z','#21559dce','#d6ffff',1);
   for(let i of [-1,1])ink(i*87,0,1,0,()=>path('M-4 -22 H4 V22 H-4Z M-6 -17 H6 V-12 H-6Z M-6 17 H6 V12 H-6Z','#ffdc88','#fff0ce'));
   for(let j=-2;j<=2;j++)script(j*26,3,'玄水渡天河'[j+2],18);
   c.restore();
   for(let i=-12;i<=12;i++){
    const y=114*ease((t-.49-Math.abs(i)*.012)/.5);
    const g=c.createLinearGradient(0,-114,0,6);g.addColorStop(0,'#a3ffff2d');g.addColorStop(.72,'#51d9ffc9');g.addColorStop(1,'#eeffff');
    c.fillStyle=g;c.fillRect(i*6.5,-114,3+i%3,y);
   }
  }else{
   for(let j=0;j<29;j++){
    const y=-111+111*((t*1.9+j*.62)%1),a=sin(j*4)*83;
    if(t>.59&&Math.abs(a)>34){c.beginPath();c.moveTo(a,y-10);c.lineTo(a,y);stroke('#efffffce',1.3)}
    if(age>0)mist(a,-2-9*sin(j+t*6),22,'#bcfaff6c');
   }
  }
 }
 if(id===5){
  const f=ease((t-.21)/1.28),dx=(gap-20)*(1-f)-39*f;
  if(!front){
   c.translate(0,9+(sy-ty)*(1-f));
   for(let i=2;i>=0;i--)ink(dx+i*39,0,1-i*.15,.02*sin(t*6),()=>{
    path('M-56 0 Q-14 -5 -3 -50 C16 -127 -51 -130 -46 -89 C-60 -97 -64 -128 -26 -144 Q34 -173 87 -88 T282 0Z','#0a5e9fcf','#80fffc',2);
    path('M-44 -87 Q-50 -114 -26 -113 C34 -108 -24 -18 -14 -25 Q52 -81 66 -41 Q28 -106 60 -108 Q-10 -181 -53 -109Z','#4ed4d2c9');
    for(let j=0;j<6;j++)path('M'+(8+j*7)+' -100 Q'+(28+j*11)+' -11 '+(68+j*23)+' -4',null,'#a4fff0b9',1.25);
   });
   ink(dx-10,-110+22*sin(t*5),1,-.21,()=>{
    path('M-57 -3 L-40 -8 -32 -26 -11 -31 8 -50 5 -32 46 -44 25 -27 60 -22 29 -12 54 1 21 -4 33 16 0 4 -19 20 -44 21 -51 12 -21 9 -34 3 -56 7Z','#147996','#c7ffff',2);
    path('M-35 -21 L-21 -14 -6 -22 -19 -10Z M-45 4 L-41 13 -36 3Z','#fffba6');
    path('M-44 1 Q-96 36 -75 -17 M-29 -27 Q-14 -56 34 -58 L11 -47',null,'#edffdc',1.5);
    for(let j=0;j<6;j++)ink(3+j*5,-12+j*1.8,.91,j*.06,()=>{
     path('M0 0 Q40 -8 56 -39 Q43 -4 4 10','#1394ad99','#bcffff',1);
    });
    path('M-17 -23 Q3 -37 20 -27 L-5 -21 6 -12 -4 -6',null,'#fff4ac',1.5);
    point(-19,-16,6);
   });
  }else if(age>-.32){
   for(let j=0;j<39;j++){
    const a=t*2+j*2.4;
    disc(dx+cos(a)*(62+j%6*5),-5-Math.abs(sin(a))*26,1+j%3,'#e3ffffce');
   }
  }
 }
 if(id===6){
  if(!front){
   const y=-128+44*ease((t-.65)/.318);
   ink(0,y,.84+.16*grow,0,()=>{
    mist(0,-19,99,'#ffaa24bd');
    path('M-53 -36 H53 L69 2 H-69Z','#ffbf42','#ffe795',2);
    path('M-69 2 H69 V20 H-69Z','#85451a','#fff2a8',2);
    path('M-37 -39 L-19 -53 Q-17 -92 0 -89 Q17 -92 19 -53 L37 -39Z','#ce801e','#fff4ad',2);
    disc(0,-68,9,'#60351f');
    for(let j=-4;j<=4;j++)ink(j*15,11,1,0,()=>path('M-6 5 V-5 H6 V3 H-2 V-1 H2',null,'#ffdb75',1.4));
    c.fillStyle='#9b4818';c.fillRect(-46,-35,92,34);
    script(0,-17,'鎮 山',29);
   });
  }else if(age>=0){
   for(let j=0;j<11;j++){
    const a=j*2.4,r=105*ease(age/.28);
    c.save();c.scale(1,.31);c.rotate(a);
    c.beginPath();c.moveTo(17,0);c.lineTo(.6*r,5);c.lineTo(.55*r,-6);c.lineTo(r,1);glow(1.6);c.restore();
   }
   embers(16,0,15,'#ffc349');
  }
 }
 if(id===7){
  c.globalAlpha=Math.max(alpha,hold*(arena&&!front ? .22 : .72));
  for(let j=0;j<6;j++){
   const a=j*PI/3+PI/6,f=ease((t-.14-.133*j)/.25);
   if(!f)continue;
   c.save();c.translate(0,-51);c.rotate(a+.68*(1-f));c.translate(0,-57-49*(1-f));c.scale(f,f);
   if(!front){
    path('M-34 3 L-29 -13 0 -28 29 -13 34 3 0 24Z','#604429e8','#ffe977',1.7);
    path('M-29 -3 L0 -21 29 -3 0 16Z','#d78d1d','#fff6b7');
    path('M-28 -3 L0 -21 0 16Z','#ffe287');
    path('M-10 -3 L0 -11 10 -3 0 7Z','#884018','#fff9ce');
   }else{
    path('M-34 3 L-29 -13 0 -28 29 -13 34 3',null,'#ffe98a',1.25);
    point(0,-28,4+hit*6);
   }
   c.restore();
  }
 }
 if(id===8){
  const coins=12;
  for(let j=0;j<coins;j++){
   const u=ease((t-.11-j*.058)/.58),a=j*tau/coins+3*t;
   if(!u||(sin(a)>0)!==front)continue;
   const dx=(1-u)*(gap-17)+u*cos(a)*83,dy=(1-u)*(sy-ty)-46-74*sin(u*PI)+u*sin(a)*33+u*19*cos(a);
   c.save();c.translate(dx,dy);c.rotate(.28*sin(j+t*7));c.scale(.36+.64*Math.abs(cos(a+4*t)),1);
   mist(0,0,27,'#ffd55bb8');disc(0,0,12,'#ffeb92');disc(0,0,10,'#a95c1a');disc(0,0,9,'#ffc752');
   c.fillStyle='#703622';c.fillRect(-3,-3,6,6);
   for(let k=0;k<4;k++){c.rotate(PI/2);c.fillRect(-2,-7,4,1.4)}
   point(-6,-8,5);c.restore();
  }
  if(!front&&age>-.25){
   ink(0,-89,.6+ease((age+.22)/.32)*.4,0,()=>{
    mist(0,0,73,'#ffdf83dc');
    path('M-72 0 Q0 -69 72 0 Q0 59 -72 0Z','#62285dba','#ffe887',2);
    disc(0,0,21,light);disc(0,0,14,'#542254');point(0,0,12);
   });
  }
 }
 if(front&&id!==1&&id!==7&&id!==3){
  c.globalAlpha=hit*.76;mist(0,-38,62,light+'e3');point(0,-39,hit*22);
 }
 c.restore();
}

const trimDb=[-6.7,-5.5,-3.6,-3.8,-1.9,-1.6,-6.4,-5,-8.9];
const ids=['element-4-1','element-3-4','dungeon-07'];
const routes=new Map(cues.map(([,sound,hit],index)=>[
 ids[Math.floor(index/3)]+'-0'+(index%3+1),
 {index,sound:'dungeon_'+sound,hit,trim:10**(trimDb[index]/20)}
]));
function draw(c,clip,front,time,source,target,height,w,h,still,player){
 const {index,hit}=clip.dungeon;
 const t=still?(clip.persistent?2.4:hit):Math.max(0,(time-clip.start)/1000);
 if(t>hit+.9&&!clip.persistent)return;
 // 怪物的狀態招先演完出招與命中，再接持續畫面；反擊架勢只演到擺好架勢，蓄力招維持蓄力姿態
 const enter=!still&&clip.persistent&&!clip.mark&&clip.dungeon.forge&&clip.effect?.category==='monster'&&clip.effect.template!=='charge'&&t<(clip.dungeon.counterAt?clip.dungeon.counterAt-.2:hit+.5);
 // Leave space for the tiger ears and the outer plates on portrait screens.
 const edge=Math.min(target.x,w-target.x);
 const unit=Math.min(height/102,w/350,target.y/178,(edge-5)/94);
 if(!(unit>0))return;
 c.save();
 c.scale(unit,unit);
 if(!front)clip.unit=unit;
 const painter=clip.dungeon.paint||paint;
 painter(c,index,t,front,{px:player&&player.x/unit,py:player&&player.y/unit,sx:source.x/unit,sy:source.y/unit,tx:target.x/unit,ty:target.y/unit,
  counterAge:clip.mark?.hitAt==null?-1:Math.max(0,(time-clip.mark.hitAt)/1000),
  critical:clip.mark?.critical,dodged:clip.mark?.dodged,reflected:clip.mark?.reflected,lastCounter:clip.mark?.lastCounter,
  unityCount:clip.command?.unityCount,counterCapped:clip.command?.counterCapped,purge:clip.command?.purge,gaugeCut:clip.command?.gaugeCut,execute:clip.command?.execute,bonusLightning:clip.command?.bonusLightning,actors:clip.actors,width:w/unit,height:h/unit,persistent:clip.persistent&&!enter,recoil:clip.recoil});
 c.restore();
}
root.PixelDungeonArt={cues,paint,trimDb,draw,route:id=>root.PixelRefinedArt?.route(id)||routes.get(id)||root.PixelMetalArt?.route(id)||root.PixelWoodWaterArt?.route(id)||root.PixelTideFlameArt?.route(id)||root.PixelEarthArt?.route(id)||root.PixelPhantomArt?.route(id)||root.PixelTreasureArt?.route(id)||root.PixelRuneArt?.route(id)||root.PixelElementalArt?.route(id)||root.PixelAzureArt?.route(id)||root.PixelMountainArt?.route(id)||root.PixelCavernArt?.route(id)||root.PixelScarletArt?.route(id)||root.PixelVermilionArt?.route(id)||root.PixelNetherArt?.route(id)||root.PixelWildArt?.route(id)||root.PixelShadowArt?.route(id)||root.PixelAstralArt?.route(id)||root.PixelRidgeArt?.route(id)||root.PixelSanctumArt?.route(id)||root.PixelRealmArt?.route(id)||root.PixelAbyssArt?.route(id)||root.PixelRageArt?.route(id)||root.PixelVoidArt?.route(id)||root.PixelEternalArt?.route(id)||root.PixelImmortalArt?.route(id)||root.PixelFinalityArt?.route(id)};
})(window);
