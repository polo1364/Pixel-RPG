(function(root){
'use strict';
const ids=["special-rage-01","special-rage-02","special-rage-03","special-rage-04","special-rage-05","special-rage-06","special-rage-07","special-rage-08","special-rage-09","special-rage-10","special-rage-11","special-rage-12"];
const cues=[
 ["魔焰重斬","pyregauntlet",1.08],
 ["煉獄連斬","infernalcombo",1.36],
 ["血焰爆發","bloodnova",1.17],
 ["嗜血魔刃","thirstfang",1.02],
 ["狂怒戰吼","wrathbellow",1.12],
 ["魔火纏身","hellcoil",1.28],
 ["破魂威壓","soulcrush",1.33],
 ["暴虐踐踏","brutalstamp",1.14],
 ["焚盡護體","cinderbulwark",1.34],
 ["魔血再生","bloodmend",1.41],
 ["末路狂暴","lastfrenzy",1.28],
 ["毀滅蓄勢","ruinseed",1.78]
];
const trimDb=[-6.9,-9.9,-6.8,-10.3,-8.9,-6.9,-4.1,-7.6,-6.1,-2.2,-9.9,-7];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);

 if([0,1,3,7,10].includes(id)){
  const reach={0:82,1:97,3:112,7:37,10:-51}[id];
  const k=id===1?advance(1.21,.46,.15,.48):advance(.66,.63,.11,.61);
  x=-(gap-reach)*k;y=-dy*k;
  if(id===0)angle=.32*advance(.96,.54,-.25,.31)-.21*k;
  if(id===1){angle=.23*Math.sin(10*a)*k;x+=23*Math.sin(11*a)*k}
  if(id===3)x+=22*advance(.94,.38,-.49,.39);
  if(id===7){
   y+=14*advance(.97,.19,-.78,.13)-70*Math.sin(Math.PI*S((a+.69)/.69))+9*advance(.035,.1,.07,.17);
   angle=-.24*advance(.71,.33,-.23,.22);
   x+=32*S((a+.69)/.5)*(1-S((a+.19)/.19));
  }
  if(id===10){y-=11*Math.abs(Math.sin(3*Math.PI*k));angle=-.24*k}
 }
 if(id===4)angle=.25*advance(.78,.32,-.12,.32);
 if(id===2||id===5)x=-24*advance(.76,.5,.07,.49);
 if(id===6)y=-25*advance(.92,.56,-.18,.3);
 if(id===8)y=-14*advance(.98,.71,.06,.36);
 if(id===9)y=-8*advance(.81,.52,.14,.48);
 if(id===11){y=-27*advance(1.58,1.02,-.36,.46);x=22*advance(.35,.16,.04,.41)}
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.32,.8,.46,.34,.61,.92,.57,.31,.63,.57,.55,.36][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#fff6be','#ff732d','#63132a'],['#fff2bb','#ff3b24','#4a0e26'],['#fff1bf','#ff1c54','#680e29'],
 ['#ffcfc2','#ec274d','#3d0d26'],['#fff9cc','#f8a547','#53203c'],['#ffdaff','#c850ff','#491447'],
 ['#ffedf7','#aa80ff','#271339'],['#ffdfa5','#f58439','#592323'],['#fff5b7','#ff8420','#591720'],
 ['#ffdebf','#ff3655','#5e0d25'],['#fff5bf','#fc433a','#37142e'],['#ffe1ba','#ff3753','#290b40']
];
function paint(c,id,t,front,arena){
 if(id===11&&arena.persistent)t=Math.min(t,1.32);
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const linger=arena.persistent?1:0;
 const alpha=open*(1-S((a-.21)/(id===11 ? .58 : .78)));
 const [light,ink,deep]=palette[id];
 
 const white='#fff9db';
 function at(x,y,r,s,fn){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();
 }
 function fade(k,fn){
  if(k<=0)return;
  c.save();c.globalAlpha*=min(1,k);fn();c.restore();
 }
 function pair(fn){
  for(const side of [-1,1]){c.save();c.scale(side,1);fn(side);c.restore()}
 }
 function path(d,fill,col,w=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
 }
 function oval(x,y,w,h,fill,col,l=1,r=0){
  c.beginPath();c.ellipse(x,y,w,h,r,0,T);
  if(fill){c.fillStyle=fill;c.fill()}
  if(col){c.lineWidth=l;c.strokeStyle=col;c.stroke()}
 }
 function mist(x,y,r,color){
  if(r<.1)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function wash(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
 }
 // Trace the outer edge twice in opposite directions with a tapered width.
 function brush(curve,w,color,from=0,to=1,n=23){
  if(to-from<.001||w<.03)return;
  c.beginPath();
  for(const sign of [-1,1])for(let i=0;i<=n;i++){
   const u=sign<0?i/n:1-i/n,v=from+(to-from)*u;
   const [x,y]=curve(v),[X,H]=curve(v+.001);
   const k=sign*w*sin(PI*u)**.8/(Math.hypot(X-x,H-y)||1);
   c.lineTo(x-(H-y)*k,y+(X-x)*k);
  }
  c.fillStyle=color;c.fill();
 }
 function silk(curve,w,from=0,to=1,col=ink){
  brush(curve,w*1.8,col+'46',from,to);
  brush(curve,w,col,from,to);
  brush(curve,w*.42,light,from,to);
  brush(curve,w*.16,white,from,to);
 }
 function spark(x,y,r,s,color=white){
  at(x,y,r,s,()=>path('M0 -10L1 -1L5 0L1 1L0 10L-1 1L-5 0L-1 -1Z',color));
 }
 function spray(x,y,r,n,clock=a+.15,col=light){
  const v=S(clock/.65);
  if(v<=0||v>=1)return;
  fade(1-v,()=>{
   for(let j=0;j<n;j++){
    const b=j*2.4,L=r*(.5+.48*sin(7.51*j))*v;
    spark(x+L*cos(b),y+L*sin(b)*.76+26*v*v,b+1.57,.23+j%4*.19,j%3?col:white);
   }
  });
 }
 function ripple(x,y,r,w=1,col=light){
  oval(x,y,r,r*.21,null,col,w);
  brush(u=>[x+r*cos(PI*u),y+r*.21*sin(PI*u)],w*1.45,white);
 }
 c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=alpha;
 if(!front){
  c.fillStyle=wash(0,arena.height,'#070c24ec','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=max(alpha,linger*f*(front ? .61:.72));
 const live=1-q;

 const gold='#ffc97c';
 function glyph(mark,x,y,size,col){
  c.font='bold '+size+'px serif';c.textAlign='center';c.fillStyle=col;
  c.fillText(mark,x,y+size*.34);
 }
 const p=movement(id,t,D,Y),x=D+p.x,y=Y+p.y;
 function flame(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M0 2Q-16 0 -11 -25L-6 -17Q4 -31 -2 -46Q18 -31 9 -14L15 -21Q18 -1 0 2',wash(-46,48,deep,ink,light),ink);
   path('M0 0Q-10 -4 2 -25Q0 -8 6 -12Q10 -4 0 0',white);
  });
 }
 function drop(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M0 -15Q16 6 0 9Q-15 6 0 -15',wash(-15,24,deep,ink,'#9f1533'),ink);
   oval(-2,1,1.3,3,light);
  });
 }
 if(id===0){
  const k=S((a+.31)/.34),h=y-54;
  if(!front){
   for(let j=-1;j<=1;j++)silk(u=>[19-96*u,-4+u*(j*21+7*sin(u*28))],3,q,S((a+.04)/.19));
  }else fade(live,()=>{
   const arc=u=>[x-32-114*cos(1.69-2.16*u),h-114*sin(1.69-2.16*u)];
   brush(arc,18,'#ff410a88',q,k);silk(arc,5,q,k);
   at(x-32,h,1.69-2.16*k,open,()=>{
    for(let j=0;j<7;j++)flame(-40-j*12,-12,.35+sin(t*9+j)*.18,.72+.32*sin(j+t*12));
    path('M-16 -9L-86 -22L-120 -11L-99 15L-24 12Z',wash(-22,37,ink,deep,light),gold,2);
    path('M-119 -10L-90 6L-24 8L-99 15Z',white);
    path('M-19 -21V19M-19 0H22',null,gold,6);
    path('M-27 0L-72 -11L-87 -4L-73 1Z',ink);
   });
   spray(-28,-7,107,24,a+.05);
  });
 }else if(id===1){
  for(let j=0;j<3;j++){
   const age=a+.31*(2-j),k=S((age+.21)/.25),tail=S((age-.06)/.36);
   if(front)at(0,-54,[.91,-.91,.04][j],1,()=>{
    const slash=u=>[(j===1?1:-1)*(104-208*u),-25+42*sin(PI*u)];
    brush(slash,11,deep,tail,k);silk(slash,7,tail,k);
    for(let n=0;n<5;n++){
     const u=k-.09*n;
     if(u>tail)flame(...slash(u),j===1?1.2:-1.2,.62*(1-tail));
    }
    spark(...slash(k),1.5,k*(1-tail)*1.51);
   });
   else spray(0,-49,93,12,age+.05);
  }
 }else if(id===2){
  const pool=S(t/.83),blast=S((a+.07)/.19),heat=blast*(1-S((a-.23)/.57));
  if(!front){
   oval(0,-2,72*pool,13*pool,'#740421',ink,1.5);
   for(let j=0;j<3;j++){
    const b=t*4+j*T/3;
    silk(u=>[67*pool*cos(b+u*1.8),-3+11*pool*sin(b+u*1.8)],2);
   }
   // Split the plume at the waist and curl the outer tongues back in.
   for(let j=-3;j<=3;j++){
    const h=(166-28*abs(j)+12*sin(j*21+t*17))*heat;
    const jet=u=>[j*(12+10*u)+u*(9*sin(7*u+t*14+j)+4*sin(u*15-t*9)),-h*u];
    for(const [w,col] of [[22,'#790722'],[16,'#ec1236'],[10,'#ff6924'],[5,light]])
     brush(jet,w*heat,col,0,.74+w/85);
   }
  }else{
   const fall=S((a+.94)/.94);
   fade(1-blast,()=>drop(0,-149+141*fall*fall,0,1.55-.44*fall));
   pair(()=>{
    const flare=u=>[9+82*u-34*u**4+5*u*sin(t*13+u*7),6-15*u-98*u**3];
    brush(flare,14*heat,deep,q,blast);silk(flare,8*heat,q,blast);
   });
   for(let j=0;j<21;j++){
    const v=S((a+.06-j%4*.022)/.74),dx=104*sin(9*j);
    if(v>0)drop(dx*v,-(54+109*abs(cos(4*j)))*sin(PI*v),dx*.012+v*3,(1-v)*(.26+j%5*.1));
   }
   mist(0,-13,77*heat,'#ff5716b9');
  }
 }else if(id===3){
  const cut=S((a+.23)/.48),feed=S((a+.02)/.39);
  const pivot=x-37,h=y-55;
  const sweep=u=>[pivot-119*cos(.54-1.45*u),h+116*sin(.54-1.45*u)];
  if(!front){
   brush(sweep,19,deep,q,cut);silk(sweep,8,q,cut);
  }else fade(1-S((a-.4)/.35),()=>{
   at(pivot,h,-.54+1.45*cut-.18*feed,open*(.64+.36*S((a+.56)/.35)),()=>{
    path('M-24 -10Q-80 -44 -152 17Q-107 -3 -85 13L-88 4L-64 14L-65 6L-25 11Z',wash(-26,42,'#ed3555','#300e28','#06091a'),gold,1.5);
    path('M-25 -10Q-80 -44 -152 17Q-92 -24 -25 -6Z',white);
    path('M-24 -6H14V6H-24L-45 26L-39 7L-57 0L-40 -7L-44 -27Z',deep,gold,2);
    path('M-47 0Q-33 -16 -22 0Q-35 14 -47 0',ink,light);
    oval(-34,0,2,6,white);
    const vein=u=>[-132+95*u,6-21*sin(u*PI*.91)-u];
    silk(vein,3.5,0,feed);
    mist(-34,0,32*feed,'#ff1344cf');
    for(let j=0;j<5;j++){
     const v=S((a-.038*j)/.33);
     if(v>0&&v<1)drop(-104+69*v,(j-2)*24*(1-v),1.57,.65*(1-v));
    }
   });
   spark(0,-46,-.8,flash*3);
  });
 }else if(id===4){
  const k=S((a+.6)/.6);
  if(!front){
   for(let n=0;n<4;n++){
    const u=S((a+.69-n*.117)/.72);
    fade(sin(PI*u),()=>at((D-38)*(1-u)-68*u,-54,0,1,()=>{
     oval(0,0,9+17*u,16+65*u,null,ink,3);
     brush(v=>[-(12+16*u)*sin(PI*v),(-1+2*v)*(16+65*u)],4,white);
    }));
   }
  }else{
   fade(live,()=>at(x-47,y-64,0,S((a+.91)/.38),()=>{
    pair(()=>{
     path('M0 -34L15 -26Q35 -29 43 -55Q50 -21 28 -11L42 -6L30 -2L39 18L18 8L11 21H0Z',deep,gold,1.7);
     path('M17 -24Q37 -27 43 -47Q38 -21 22 -16L8 -17ZM0 -29L9 -18L0 -9Z',ink);
     path('M4 -10L24 -16L13 -5Z',light);
     path('M22 0L30 17L27 2L38 7Z',gold);
     path('M10 1L21 -2L13 19Z',white);
    });
    oval(0,14,12,16*k,'#1c0e1e',ink,2);flame(-3,20,-.25,.46*k);
   }));
   fade(k,()=>at(-41,-57,0,.9,()=>{
    path('M-16 -22H16V11L0 25L-16 11Z',deep,gold,2);
    glyph('攻',0,-6,22,white);path('M-8 7L0 14L8 7',null,ink,3);
   }));
  }
 }else if(id===5){
  for(let j=0;j<2;j++){
   const k=S((t-.22*j)/1.02);
   const coil=u=>[44*cos(3.3*PI*u+t*4+j*PI),-4-89*u+8*sin(3.3*PI*u+t*4+j*PI)];
   for(let n=0;n<11;n++){
    const u=n/11,b=3.3*PI*u+t*4+j*PI;
    if((sin(b)>0)!==front||u>=k)continue;
    const end=min(k,u+.115);
    brush(coil,3.6,ink,u,end);
    if(n%2===0)flame(...coil(u),.47*cos(b),.51+.16*sin(t*10+n));
   }
  }
 }else if(id===6){
  const lift=S((a+1.17)/.72),press=S((a+.43)/.43),split=S((a+.05)/.36);
  const crown=-157+65*press;
  if(!front){
   for(let j=-3;j<=3;j++){
    const v=(t*1.5+.33*j+1)%1;
    brush(u=>[j*23,crown+78*u],3*live,ink+'ae',v*.72,v);
   }
   fade(lift*live,()=>oval(0,-1,58,9,'#230d44ad',ink,2));
  }else{
   fade(live,()=>at(0,crown,0,open,()=>{
    oval(0,0,83,15,'#24113fca',light,1.7);
    oval(0,0,68,10,null,ink,2);
    for(let j=0;j<10;j++){
     const b=j*T/10+t;
     spark(75*cos(b),12*sin(b),0,.63);
    }
    pair(()=>path('M16 -3L52 -9L39 0L65 -3L46 5H16Z',ink,light));
    path('M0 -21L19 0L0 21L-19 0Z',deep,gold,1.7);
    glyph('鎮',0,0,20,white);
   }));
   // Two halves of the same spirit separate along a jagged fracture.
   fade(lift*live,()=>pair(side=>at(42*split,-56-57*lift+58*press+side*12*split,.52*split,1,()=>{
    c.scale(1,.98-.29*press);
    path('M0 -27Q20 -27 15 -3L10 7Q33 9 39 36L18 23L27 52L8 37L0 64L0 30L0 16L0 8L0 -4L0 -11Z',wash(-27,89,light,'#a292ff','#5130b749'),light,1.5);
    path('M4 -7L13 -11L9 0L5 -1Z',deep);
   })));
   for(let j=0;j<17;j++)at(79*split*cos(j*8),-59+51*split*sin(j*8),j+t,split*live,()=>path('M-4 0L0 -14L4 2L1 7Z',ink,light));
   fade(press,()=>at(-44,-57,0,.87,()=>{
    path('M0 -25L18 -7L13 16L0 25L-15 11L-18 -9Z',deep,ink,2);
    glyph('封',0,0,22,white);
   }));
  }
 }else if(id===7){
  const land=S((a+.035)/.12),wave=1-(1-min(1,max(0,a+.02)/.64))**3;
  if(!front){
   oval(x,0,44,8,'#160b18ac');
   for(let j=0;j<11;j++){
    const b=j*T/11;
    const fault=u=>[18+(9+96*u)*cos(b)+5*sin(21*u+j),-4+(5+30*u)*sin(b)+4*sin(27*u)];
    brush(fault,7,deep,0,wave);silk(fault,2,0,wave);
   }
   fade(land*live,()=>ripple(18,-4,16+101*wave,3));
  }else{
   fade(S((a+.31)/.12)*(1-land),()=>{
    for(let j=-2;j<=2;j++)silk(u=>[x+j*16+24*u,y-5-87*u],2.1);
   });
   // A side-on greave follows the caster's leading leg through the landing.
   fade(S((a+.56)/.23)*(1-S((a-.12)/.24)),()=>at(x-3,min(y,1),-.5*(1-S((a+.31)/.31)),1,()=>{
    path('M-13 -48L13 -52L8 -15L14 -3L8 1H-43L-49 -11L-27 -13L-13 -24Z',wash(-50,49,'#961d16','#291423','#591c1a'),gold,1.6);
    path('M-19 -42L-8 -58L16 -47L6 -23L-9 -16Z',deep,gold,1.6);
    path('M-14 -42L-6 -50L10 -44L-7 -26ZM-46 -9L-23 -11L-29 -4Z',ink);
    path('M-45 -3H9M-21 -14L-14 -5M-13 -20L-5 -9',null,light,2);
   }));
   pair(()=>{
    for(let j=0;j<8;j++){
     const v=S((a+.025-.012*(j%3))/.69);
     const dx=26+(57+6*j)*v,dy=-(27+63*abs(sin(j*13)))*sin(PI*v);
     at(dx,dy,7*v+j,land*live*(.45+.18*(j%4)),()=>{
      path('M-13 4L-8 -11L6 -14L11 1L3 11Z','#472632',gold);
      path('M-13 4L-8 -11L6 -14L-3 -2Z',ink);
     });
    }
    silk(u=>[15+u*97,-2-34*u**4],5*land,q,wave);
   });
  }
 }else if(id===8){
  const lock=S((a+.56)/.56);
  for(let j=0;j<8;j++){
   const b=j*T/8+t*.7;
   if((sin(b)>0)!==front)continue;
   const k=S((t-.071*j)/.65);
   at((81-17*lock)*cos(b),-50+39*sin(b),.29*cos(b),k,()=>{
    fade(1-lock,()=>{path('M-10 -28H10V19L0 27L-10 19Z',deep,gold);glyph('焚',0,-9,16,light)});
    flame(0,16,.2*sin(j+t*9),.45+.86*live);
   });
  }
  if(front)fade(lock,()=>at(0,-39,0,.83,()=>{
   path('M0 -29L34 -38L29 9L0 39L-28 10L-34 -38Z',wash(-38,77,'#ba4525',deep,'#d98424'),light,2);
   pair(()=>path('M0 31L22 6L28 -27L8 -12L18 -10Z',gold));
   flame(0,12,0,.9);
  }));
 }else if(id===9){
  const k=S((a+.94)/.94),heart=y-48;
  if(!front)fade(k,()=>oval(0,-1,61,12,'#65062397',ink,1.5));
  else{
   for(let j=0;j<9;j++){
    const b=T*j/9;
    const flow=u=>[(82*cos(b)+17*sin(5*u+j))*(1-u),heart*u+(-28+46*sin(b)-51*sin(PI*u))*(1-u)];
    const v=S((t-.066*j)/.91);
    silk(flow,2.3,max(q,v-.49),v);
    drop(...flow(v),b,open*(1-v));
   }
   fade(live,()=>at(0,heart,0,.84*k*(1+.14*sin(t*16)),()=>{
    mist(0,0,54,'#ff265c88');
    path('M0 28L-22 7L-28 -14L-12 -21L0 -13L17 -22L26 -8L21 9Z',wash(-22,47,ink,deep),light,1.8);
    path('M-19 -7L-8 3L3 -9L7 2L17 -3M0 6L-5 10L1 18',null,gold,2);
    for(let j=0;j<5;j++)at(-12+6*j,1-abs(j-2),-.22,S((a+.32-j*.058)/.13),()=>path('M0 -6V5',null,light,1.5));
   }));
   spray(0,heart,88,19,a+.03);
  }
 }else if(id===10){
  const burst=S((a+.69)/.24),dash=S((a+.66)/.63);
  if(!front){
   for(let j=0;j<4;j++){
    const m=movement(id,t-.055*(j+1),D,Y);
    fade(dash*live*(.55-.1*j),()=>root.PixelBattleMotion?.sprite(c,arena.actors?.foe?.[0]?.id,2,D+m.x,Y+m.y,102));
   }
  }else fade(live,()=>{
   for(let j=-6;j<=6;j++){
    const r=abs(j)*.22;
    at(D+10*j+burst*65*sin(j*2),-48+29*cos(r)+burst*61*cos(j*4),-.17*j+4*burst,open*(1-burst*.65),()=>{
     oval(0,0,9,j%2?5:3,null,deep,6);oval(0,0,9,j%2?5:3,null,gold,2);
    });
   }
   for(let j=-1;j<=1;j++){
    const streak=u=>[x-12+(D-x+35)*u,y-49+18*j+19*sin(PI*u+j*.61)];
    brush(streak,8*dash,deep);silk(streak,3.7*dash,q,1);
   }
   spray(0,-49,118,29,a+.08);
  });
 }else if(id===11){
  const grow=S(t/1.32),release=S((a+.36)/.36);
  const flight=u=>[(D-11)*(1-u),-135+90*u*u];
  const [cx,cy]=flight(release);
  if(!front){
   for(let j=0;j<10;j++){
    const b=j*T/10;
    const pull=u=>[D-11+97*(1-u)*cos(b+u*2),-135+87*(1-u)*sin(b+u*2)+41*(1-u)];
    const v=(t*1.34+j*.31)%1;
    fade(1-release,()=>silk(pull,2,max(0,v-.42),v,j%2?ink:gold));
   }
   silk(flight,13,q,release);
  }else{
   at(cx,cy,t*3,grow*live,()=>{
    mist(0,0,64,'#fc164aa9');
    oval(0,0,30,30,'#130918',ink,3);
    for(let j=0;j<6;j++)at(0,0,j*PI/3,1,()=>{
     path('M0 -20L-3 -38L11 -30L25 -27L9 -32L6 -22Z',ink,light);
     path('M0 -26L7 -13L1 -5',null,gold,1.4);
    });
    spark(0,0,-t*3,1.65);
   });
   fade(S(a/.13)*live,()=>{mist(0,-45,108,'#ff3753bb');oval(0,-45,104*q,93*q,null,white,2.4)});
   spray(0,-45,134,34,a+.04);
  }
 }
 if(front)mist(0,id===7?-9:-47,44,light+Math.round(flash*139).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelRageArt={ids,cues,route:id=>routes.get(id)};
})(window);
