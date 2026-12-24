(function(root){
'use strict';
const ids=["special-immortal-01","special-immortal-02","special-immortal-03","special-immortal-04","special-immortal-05","special-immortal-06","special-immortal-07","special-immortal-08","special-immortal-09","special-immortal-10","special-immortal-11","special-immortal-12"];
const cues=[
 ["不滅魔刃","undyingedge",1.13],
 ["死滅連斬","dirgeflurry",1.46],
 ["奪魂一擊","spiritrend",1.04],
 ["魔魂吸噬","mawritual",1.43],
 ["不滅復生","ashwing",1.37],
 ["星界魔威","astraldominion",1.36],
 ["致命魔眼","fataliris",1.19],
 ["鋼鐵魔軀","ironram",1.12],
 ["靈魂封鎖","soulstitch",1.33],
 ["時空追擊","chronohunt",1.42],
 ["終焉魔域","eclipsecourt",1.56],
 ["不滅終式","twinfinale",1.74]
];
const trimDb=[-16,-13.1,-8.8,-11.8,-10.7,-10.5,-16.7,-17.6,-9.7,-13.7,-13.1,-17];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);

 if(id===0){
  const v=advance(.62,.55,.14,.5);
  x=-(gap-114)*v;y=-dy*v;angle=.21*advance(.82,.45,-.27,.27)-.15*v;
 }
 if(id===1){
  const v=advance(1.23,.43,.09,.52);
  x=-(gap-88)*v+13*v*Math.cos(a*16);y=-dy*v-13*v*Math.abs(Math.sin(a*8));
  angle=.16*v*Math.sin(a*16);
 }
 if(id===2){
  const v=advance(.36,.34,.11,.47);
  x=21*advance(.93,.51,-.4,.16)-(gap-55)*v;y=-dy*v;angle=-.27*v;
 }
 if(id===3)x=-26*advance(1.07,.54,.11,.45);
 if(id===4){y=-24*advance(.82,.68,.11,.53);alpha=1-.81*advance(1.25,.39,-.79,.65)}
 if(id===5)y=-31*advance(1.27,.68,-.22,.31);
 if(id===6){
  y=-17*advance(.88,.58,-.1,.22);
  angle=.19*advance(.66,.39,-.12,.19);
 }
 if(id===7){
  const v=advance(.45,.43,.13,.58);
  x=18*advance(.94,.41,-.48,.22)-(gap-51)*v;
  y=-dy*v-9*Math.sin(v*Math.PI);
  angle=-.22*v;
 }
 if(id===8)angle=.15*advance(.82,.57,-.23,.24);
 if(id===9){
  const first=advance(1.13,.37,-.61,.19),second=advance(.42,.3,.1,.37);
  x=(64-gap)*first-(gap+34)*second;
  y=-dy*(first+second)-51*first-11*second;
  if(second>.55)flip=-1;
  alpha=1-advance(1.29,.14,-.77,.14)-advance(.62,.14,-.15,.14)-advance(-.08,.13,.44,.15);
 }
 if(id===10)y=-16*advance(.87,.51,-.2,.36);
 if(id===11){y=-36*advance(1.56,.62,-.29,.36);angle=.13*Math.sin(7*a)*advance(1.47,.67,.02,.23)}
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.5,1.04,.32,.91,.56,.69,.23,.38,.72,.95,.66,.54][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);
 if(id===7){
  const size=1+.32*steelProgress(t);
  c.scale(size,size);c.translate(0,48*unit*(1/size-1));
 }
 c.translate(-ex,48*unit-my);
}
function steelProgress(t){
 const S=PixelSpiritArt.smoothStep;
 return S((t-.12)/.57)*(1-S((t-cues[7][2]-.15)/.49));
}
function finishSteel(c,t,ex,my,height,draw){
 const steel=steelProgress(t);
 if(steel<=0)return;
 const k=height/102;
 c.save();
 c.beginPath();c.rect(ex-80*k,my+(2-129*steel)*k,160*k,142*k);c.clip();
 c.filter='grayscale(.85) brightness(1.21) drop-shadow(0px 0px 1.5px #82deff)';
 draw();
 const gleam=my+(-27-126*((t*1.6)%1))*k;
 c.beginPath();c.moveTo(ex-80*k,gleam+32*k);c.lineTo(ex+80*k,gleam-15*k);
 c.lineTo(ex+80*k,gleam-3*k);c.lineTo(ex-80*k,gleam+44*k);c.clip();
 c.filter='grayscale(.8) brightness(2.2)';
 draw();
 c.restore();
}
const palette=[
 ['#fff4ba','#55dfff','#141d3c'],['#daeaff','#9091ff','#160c32'],['#f1fffd','#52fadb','#10304c'],
 ['#ffe5fc','#dd64ff','#280c38'],['#fff2a5','#ff683e','#601432'],['#fff8cf','#8eb6ff','#1b124e'],
 ['#ffedb1','#ff374d','#4c1033'],['#fff3cd','#a6ccec','#1b213b'],['#ffe8a1','#fb3759','#361834'],
 ['#d3fff8','#33ccec','#173055'],['#ffdbb3','#dc5061','#270d28'],['#ffffcb','#ffa632','#192353']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const linger=arena.persistent?1:0;
 const alpha=open*(1-S((a-.21)/.78));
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
 // The boss carries a matched pair of gold-edged, blue-inlaid sabres.
 function sabre(cx,cy,r,size,glow=ink,split=0){
  at(cx,cy,r,size,()=>{
   path('M-6 -5H28L34 0L28 5H-6Z',deep,gold,1.8);
   path('M-6 -5L-17 -20L-11 0L-17 20L-6 6L4 9V-9Z',deep,gold,2);
   for(let j=0;j<4;j++)at(-j*5*split,(j%2?1:-1)*23*split,.04*j*split,1,()=>{
    c.save();c.beginPath();c.rect(-103+24*j,-55,24.4,86);c.clip();
    path('M-6 -9Q-63 3 -100 -39Q-96 0 -64 10L-66 17L-43 12L-32 8L-15 14L-6 8Z',wash(-34,52,gold,'#343455','#0d142c'),gold,2);
    path('M-100 -39Q-74 6 -11 1Q-73 17 -100 -39',light);
    path('M-19 0L-52 -6L-32 3Z',glow);
    c.restore();
   });
   path('M-14 0L-3 -8L6 0L-3 8Z',glow,white,1.4);
  });
 }
 if(id===0){
  const forge=S((a+.89)/.47),swipe=S((a+.31)/.4);
  const cx=x-32,cy=y-53;
  const edge=u=>[cx-115*cos(1.12-1.48*u),cy-114*sin(1.12-1.48*u)];
  if(!front){
   brush(edge,17,deep,q,swipe);silk(edge,5,q,swipe);
  }else fade(live,()=>{
   sabre(cx,cy,.78-1.48*swipe,open*1.14,ink,1-forge);
   spark(cx,cy,t,1.47*forge);
   spray(0,-48,81,16,a+.05);
  });
 }else if(id===1){
  for(let j=0;j<3;j++){
   const age=a+.39*(2-j),head=S((age+.22)/.29),tail=S((age-.06)/.38);
   const arc=u=>[78*cos(PI*u),-84+107*u+25*sin(PI*u)];
   at(0,-46,[.25,-.45,1.64][j],1,()=>{
    if(j===1)c.scale(-1,1);
    if(!front)brush(arc,17,'#141032',tail,head);
    else{
     brush(arc,11,deep,tail,head);
     silk(arc,5,tail,head);
     for(let m=1;m<=6;m++){
      const u=head-.08*m;
      if(u>tail)at(...arc(u),u*2.6,.95-u*.44,()=>path('M-3 2Q-9 -8 1 -31Q0 -14 6 -18L3 2Z',ink,light));
     }
     spark(...arc(head),1.2,head*(1-tail)*2);
    }
   });
  }
 }else if(id===2){
  const hit=S((a+.05)/.23);
  if(!front){
   for(let j=-1;j<=1;j++)silk(u=>[x+30+136*u,y-55+j*17+7*sin(PI*u)],2.5,S((a+.03)/.22),S((a+.33)/.26));
  }else{
   at(-64*hit,-44-41*hit-23*q,-.33*hit,hit*live,()=>{
    mist(0,0,41,'#2effddaa');
    path('M0 -30Q19 -29 13 -8L32 7L10 1L14 18L29 31L6 21L2 38L-12 9L-29 13L-10 -9Q-18 -27 0 -30Z',wash(-30,68,white,ink,'#27888540'),light,1.4);
    pair(()=>path('M4 -14L11 -18L6 -10Z',deep));
    path('M-2 -28Q-23 -42 -20 -13L-10 -22Z',light);
   });
   fade(live,()=>at(1,-53,.21,hit,()=>{
    oval(0,0,10+17*q,29+34*q,null,ink,2.6);
    spark(0,0,1.5,3.1);spark(0,0,.02,1.6);
   }));
  }
 }else if(id===3){
  const jaw=S((a+1.22)/.46)*(1-S((a+.17)/.2)),mouth=x-71;
  if(!front){
   fade(live,()=>at(mouth,-62,0,open,()=>{
    oval(0,0,26,5+38*jaw,'#120822',ink,2);
    for(const side of [-1,1]){
     c.save();c.scale(1,side);
     at(0,-32*jaw,.27*jaw,.94,()=>{
      path('M-41 -15L-21 -23L6 -11L33 -25L20 -7L37 2L2 6L-11 0L-38 8Z',wash(-26,32,ink,deep),ink,2);
      path('M-36 -9L-21 -17L0 -8L-15 -6Z',light);
      path('M16 -8L35 -25L23 -5Z',gold);
      for(let j=0;j<4;j++)at(-32+j*13,1,0,j===0?1:.58,()=>path('M-4 -1L0 23L7 1Z',light,gold));
     });c.restore();
    }
   }));
  }else{
   for(let j=0;j<5;j++){
    const v=S((t-.12*j)/.94);
    const stream=u=>[mouth*u,-57+(1-u)*(48*sin(j*2.5+u*6))-5*u];
    silk(stream,3,max(0,v-.39+.39*S((v-.88)/.12)),v);
    fade(sin(PI*v),()=>at(...stream(v),1.2,1,()=>{
     path('M0 -12Q13 -10 8 3L0 18L-4 7Q-15 -5 0 -12Z',light,ink);
     pair(()=>oval(4,-3,2,3,deep));
    }));
   }
   spray(mouth,-62,73,14,a+.03);
  }
 }else if(id===4){
  const rise=S((t-.28)/.97);
  if(!front){
   pair(()=>at(0,y-48,-.7*(1-rise),(.54+.46*live)*rise,()=>{
    for(let j=0;j<6;j++)at(8,6,j*.25-.34,1-.065*j,()=>{
     path('M0 0Q52 -9 94 -58Q74 -10 32 5L6 11Z',wash(-55,62,white,ink,deep),gold,1.4);
     path('M7 6Q59 -12 92 -54Q63 -10 7 6Z',light);
    });
   }));
   for(let j=0;j<17;j++){
    const v=(t*.77+.39*j)%1;
    spark(cos(j*8+t)*75,-130*v,.22,.62*sin(PI*v),gold);
   }
  }else{
   fade(1-rise,()=>ripple(0,-1,54+21*rise,2));
   at(0,y-97+9*q,0,rise,()=>{
    path('M0 -23L11 -4L23 -14L13 6L0 16L-13 6L-23 -14L-11 -4Z',deep,gold,1.5);
    glyph('生',0,-1,17,light);
   });
  }
 }else if(id===5){
  const stars=[[-92,-124],[-67,-154],[-32,-143],[-42,-115],[1,-101],[37,-120],[78,-107]];
  const fall=S((a+.26)/.32);
  for(let j=0;j<7;j++){
   const [xx,yy]=stars[j],k=S((t-.123*j)/.28);
   if(!front){
    if(j){
     const [ax,ay]=stars[j-1];
     silk(u=>[ax+(xx-ax)*u,ay+(yy-ay)*u],1.4,0,k);
    }
    silk(u=>[xx*(1-.53*u),yy*(1-u)-9*u],2.8,q,fall);
   }else{
    spark(xx,yy,.2,1.28*k*live);
    mist(xx,yy,22*k,'#b7e2ff8b');
   }
  }
  if(front)fade(live,()=>at(0,-127+45*fall,0,S((a+.69)/.62),()=>{
   pair(()=>{
    path('M0 -17L16 -4L27 -22L34 -3L54 -15L39 11L0 19Z',deep,gold,2);
    path('M10 5L29 1L22 8Z',ink);
   });
   path('M0 -21L10 1L0 17L-10 1Z',ink,white);
  }));
 }else if(id===6){
  const awaken=S((t-.21)/.52),focus=S((a+.51)/.4);
  const strike=S((a+.085)/.14),shut=S((a-.18)/.32);
  const eyeY=-129+7*focus;
  if(!front){
   mist(0,eyeY,101,'#d014457c');
   fade(awaken*(1-shut),()=>pair(()=>{
    for(let j=0;j<3;j++)at(0,eyeY,.21*j,1,()=>{
     const r=66+8*j;
     const vein=u=>[r*cos(1.16-1.89*u),36*sin(1.16-1.89*u)];
     brush(vein,5-j,deep);brush(vein,1.2,j===1?gold:ink);
    });
   }));
  }else{
   fade(1-shut,()=>at(0,eyeY,0,open,()=>{
    pair(()=>{
     path('M0 -30L26 -29Q64 -24 83 -48Q78 -22 60 -17L89 -20L56 0L21 13L0 3Z',wash(-46,59,'#731940','#140d26','#550c25'),gold,1.5);
     path('M13 -24L42 -23L69 -34L48 -18L23 -9Z',ink);
     path('M0 10L66 -1L44 18L53 16L24 32L0 28Z',deep,gold,1.3);
    });
    c.scale(1,.04+.96*awaken);
    path('M-66 -5Q-5 -51 66 -5Q0 60 -66 -5Z',wash(-33,69,'#08031a','#4c0719','#18051b'),ink,2);
    at(18*(1-focus),0,0,.91+.09*focus,()=>{
     oval(0,0,26,26,wash(-26,52,'#931032',ink,'#ffb128'),gold,1.6);
     for(let j=0;j<24;j++)at(0,0,T*j/24+t*.96,1,()=>{
      path('M-1 -24L1 -24L0 -13Z',j%3?deep:light);
     });
     oval(0,0,16,16,null,light,1.4);
     c.scale(1-.8*focus,1);
     path('M0 -26Q-26 0 0 26Q26 0 0 -26Z','#080516',white,1.4);
    });
    oval(-8,-9,4,3,white);
    spark(0,0,PI/2,flash*3);
   }));
   const cleave=u=>[0,eyeY+146*u];
   const tail=S((a-.1)/.46);
   brush(cleave,11,deep,tail,strike);
   silk(cleave,6,tail,strike);
   pair(()=>{
    for(let j=0;j<3;j++){
     const crack=u=>[u*(38+9*j),-65+j*23+u*(j-1)*30+6*(2*abs(2*(u*2.7%1)-1)-1)];
     brush(crack,2.1,ink,tail,strike);
    }
    fade(1-strike,()=>at(70-61*focus,-51,0,awaken,()=>path('M13 -13L0 0L13 13L8 0Z',ink,light)));
   });
   spark(0,-51,0,3.1*flash);
  }
 }else if(id===7){
  const temper=S((t-.12)/.57),rush=S((a+.46)/.43);
  const hit=S((a+.055)/.18),spread=S((a+.03)/.5);
  if(!front){
   fade(temper*live,()=>at(x,y-66,0,1,()=>{
    mist(0,0,86,'#81deff80');
    for(let j=-2;j<=2;j++){
     const speed=u=>[18+(D-x)*(1-.14*abs(j))*u,19*j*(1+.31*u)+4*sin(PI*u)];
     brush(speed,5,deep,q,rush);silk(speed,1.7,q,rush);
    }
   }));
   if(rush>0)fade(live,()=>ripple(x,0,57*rush,1.6,ink));
  }else{
   const sheen=S((t-.16)/.51);
   fade(sin(PI*sheen),()=>{
    const sweep=u=>[x-48+96*u,y-9-112*sheen+19*u];
    silk(sweep,3);spark(...sweep(.31),0,1.6);
   });
   fade(rush*live,()=>{
    for(let j=0;j<3;j++){
     const shock=u=>[6-54*spread-j*6+35*(2*u-1)**2,-49+(u-.5)*(106+j*11)];
     brush(shock,1.65,j===1?white:ink);
    }
   });
   if(hit>0)for(let j=0;j<14;j++){
    const b=j*2.4;
    at(-8-(31+56*abs(cos(13*j)))*spread,-49+76*sin(b)*spread+13*q,b+4*q,hit*live,()=>{
     path('M-9 6L2 -13L6 1Z',wash(-13,19,white,ink,deep),ink);
    });
   }
   spray(0,-53,107,23,a+.08,gold);
  }
 }else if(id===8){
  const seal=S((a+.32)/.31);
  if(!front)fade(live,()=>mist(0,-82,73,'#f92844a1'));
  else{
   fade(1-.53*seal,()=>at(0,-54-51*f,0,f,()=>{
    path('M-19 4Q-19 -25 0 -24Q25 -22 17 4L26 22L6 14L0 28L-10 11L-21 17Z',light,deep);
    pair(()=>path('M4 -2L14 -9L10 4Z',deep));
   }));
   const pins=[[-43,-97],[39,-72],[-38,-32],[41,-12]];
   for(let j=0;j<4;j++){
    const [xx,yy]=pins[j],k=S((t-.22*j)/.36);
    at(xx,yy,-.23+(.5*(j%2)),k,()=>{
     path('M-5 -17H5L3 3L0 16L-3 3Z',deep,gold,1.5);
     path('M-9 -18H9L4 -11H-4Z',gold);
    });
    const [ax,ay]=pins[(j+1)%4];
    silk(u=>[xx+(ax-xx)*u,yy+(ay-yy)*u+6*(1-seal)*sin(PI*u)],1.85,0,S((t-.24-.21*j)/.41));
   }
   at(0,-56,0,seal,()=>{
    path('M0 -22L17 -6L12 13L0 21L-12 13L-17 -6Z',deep,gold,2);
    glyph('鎖',0,0,20,light);
   });
  }
 }else if(id===9){
  for(let j=0;j<2;j++){
   const age=a+(j===0 ? .62 : 0),v=S((age+.23)/.27),end=S((age-.03)/.38);
   const cx=j?-34:67,cy=j?-57:-103;
   if(!front)fade(S((age+.48)/.25)*(1-end),()=>at(cx,cy,j?-.32:.47,1,()=>{
    oval(0,0,21,68,'#100928',ink,2);
    for(let n=0;n<14;n++){
     const b=T*n/14+t*4;
     at(25*cos(b),73*sin(b),b,.74,()=>path('M-5 0H6',null,light,2));
    }
   }));
   else{
    const trail=u=>[cx*(1-2.3*u),cy+(j?22:111)*u-14*sin(PI*u)];
    brush(trail,11,deep,end,v);silk(trail,4.6,end,v);
    spray(0,-45,82,11,age+.08);
   }
  }
 }else if(id===10){
  const rise=S((t-.14)/.81),eclipse=S((a+1.24)/1.12);
  if(!front){
   at(0,-4,0,rise,()=>{
    oval(0,0,105,26,'#140818',ink,2);
    mist(0,-127,65,'#fe4148bd');
    oval(0,-128,36,36,light,ink,2);
    oval(22*(1-eclipse),-133+5*eclipse,34,34,'#150921',ink,1.7);
    pair(()=>{
     path('M37 0L44 -82H59L67 0Z',deep,gold,1.5);
     path('M32 -76H71L60 -89H44Z',ink,gold);
     path('M24 -85Q45 -100 51 -115Q70 -87 91 -102L73 -81Z',deep,gold,2);
     path('M39 -59L55 -71L64 -53L52 -42Z',ink);
     for(let n=0;n<4;n++)path('M42 '+(-8-n*9)+'h19',null,gold);
    });
    path('M-51 -78Q0 -104 51 -78L38 -70Q0 -84 -38 -70Z',deep,gold,1.6);
   });
  }else fade(live,()=>pair(()=>{
   for(let j=0;j<4;j++){
    const b=.76+.42*j;
    const tide=u=>[101-93*u,-5-13*j+23*sin(PI*u*b+t*3)];
    brush(tide,10,'#22081ae0',q,eclipse);
    brush(tide,2.2,ink,q,eclipse);
   }
  }));
 }else if(id===11){
  const orbit=S((a+1.41)/1.09),close=S((a+.37)/.44),returning=S((a-.12)/.49);
  const r=89-39*close+36*returning;
  for(let j=0;j<2;j++){
   const col=j?'#60e7ff':ink,angle=j*PI+.84+T*orbit-1.47*close+1.98*returning;
   const pos=u=>[r*cos(u),-79+r*.73*sin(u)];
   if(!front){
    const arc=u=>pos(angle-3*(1-u));
    silk(arc,4.6,q,S(t/.64),col);
   }else fade(1-returning,()=>{
    const [bx,by]=pos(angle);
    const dx=(1-returning)*bx+(x-24)*returning,dy=by+(y-55-by)*returning;
    at(dx,dy,angle,1,()=>{
     sabre(0,0,.99*(1-close),open*(.69+.32*close),col);
    });
    const cut=u=>[-98+196*u,-66+(j?-1:1)*(u-.5)*131];
    silk(cut,5.6,q,S((a+.13)/.24),col);
   });
  }
  if(front){spark(0,-66,.08,4.1*flash);spray(0,-66,104,19,a+.04)}
 }
 if(front&&![3,4,6,8,11].includes(id))mist(0,-48,46,light+Math.round(flash*116).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,finishCaster:index===7?finishSteel:undefined,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelImmortalArt={ids,cues,route:id=>routes.get(id)};
})(window);
