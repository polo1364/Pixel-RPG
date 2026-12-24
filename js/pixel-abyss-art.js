(function(root){
'use strict';
const ids=["boss-abyss-01","boss-abyss-02","boss-abyss-03","boss-abyss-04","boss-abyss-05","boss-abyss-06","boss-abyss-07","boss-abyss-08"];
const cues=[
 ["深淵魔斬","abyssreaver",1.08],
 ["幽冥連襲","wraithrush",1.34],
 ["深淵凝視","dreadgaze",1.21],
 ["魔魂吞噬","souldevour",1.44],
 ["幽界封脈","ghostbind",1.29],
 ["深淵護體","abyssplate",1.35],
 ["魔氣爆發","fiendflare",1.06],
 ["終末黑潮","doomcurrent",1.63]
];
const trimDb=[-9.8,-5.4,-9.6,-2.7,-5.1,-5.3,-8,-1.7];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);

 if(id===0){
  const k=advance(.59,.52,.15,.49);
  x=-(gap-96)*k;y=-dy*k-18*Math.sin(Math.PI*k);
  angle=-.31*advance(.92,.43,-.27,.31)+.18*advance(.21,.28,.13,.34);
 }
 if(id===1){
  const k=advance(.47,.43,.14,.41);
  x=-(gap-47)*k;y=-dy*k-61*Math.sin(Math.PI*k);
  alpha=1-.8*advance(1.19,.26,-.34,.24);
 }
 if(id===2)y=-19*advance(1.02,.44,-.07,.55);
 if(id===3)y=-26*advance(1.31,.77,.04,.45);
 if(id===4)x=-33*advance(.81,.53,.07,.46);
 if(id===5)y=-11*advance(.84,.58,-.17,.42);
 if(id===6){y=-28*advance(.44,.46,.1,.51);x=3*Math.sin(t*52)*advance(.84,.36,-.18,.26)}
 if(id===7){y=-34*advance(1.51,.75,-.29,.47);angle=-.16*advance(.83,.52,.03,.39)}
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.34,.27,.64,.92,.72,.6,.29,.88][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#ffebba','#ff3941','#330c28'],['#defffb','#4ddfd1','#14214a'],['#ffe3bd','#ed3373','#320d39'],
 ['#d7ffce','#43efaa','#1f1444'],['#ffe5ff','#ba70ff','#321651'],['#ffdfb2','#c24e64','#241733'],
 ['#fff199','#ff5115','#670d2b'],['#e0faff','#45b8e4','#110e37']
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
 function mask(x,y,r,z){
  at(x,y,r,z,()=>pair(()=>{
   path('M0 -14L13 -9L28 -27L23 -4L15 1L11 14L0 22Z',wash(-21,42,'#795572',deep,'#100e24'),gold,1.5);
   path('M2 0L16 -6L9 4L4 5Z',light);
   path('M4 9L9 8L5 18Z',ink);
  }));
 }
 if(id===0){
  const k=S((a+.3)/.4),hand=x-22,H=y-49;
  if(!front){
   const crack=u=>[96-187*u,-4+9*sin(23*u)+3*sin(61*u)];
   brush(crack,11,'#0e0716',q,k);silk(crack,2.3,q,k);
   for(let j=0;j<9;j++){
    const u=S((a+.1)/.49);
    at(73*cos(j*8)*u,-5-87*sin(PI*u)*abs(sin(j*9)),j+u*5,k*live,()=>path('M0 -14L7 0L-5 6Z',deep,ink));
   }
  }else fade(live,()=>{
   const swing=u=>[hand-118*cos(1.72*u-.89),H-104*sin(1.72*u-.89)];
   brush(swing,18,'#18091ff2',q,k);brush(swing,11,ink+'9a',q,k);
   silk(swing,4.1,q,k);
   at(hand,H,1.72*k-.89,open,()=>{
    path('M23 0L-76 0',null,deep,8);path('M23 -1L-76 -1',null,gold,2);
    path('M-55 -8L-80 -27L-79 -15Q-138 -8 -114 85Q-109 23 -78 14L-62 21L-65 8L-43 0Z',wash(-18,92,'#78264d','#1b102b',ink),gold,1.7);
    path('M-84 1Q-122 11 -114 85Q-110 18 -76 12L-92 10Z',ink,light);
    path('M-58 0L-74 -11L-84 0L-74 10Z',deep,gold,2);
    spark(-74,0,.5,1.08);
   });
   spray(-7,-45,106,20,a+.06);
  });
 }else if(id===1){
  for(let j=0;j<3;j++){
   const age=a+.31*(2-j),k=S((age+.31)/.31),tail=S((age-.045)/.28);
   const route=u=>[[128-175*u,-95+68*u],[-95+145*u,-24-67*u],[13-17*u,-158+145*u]][j];
   const [rx,ry]=route(k);
   if(!front){
    fade(k*(1-tail)*.81,()=>at(rx,ry,[-.39,.48,1.52][j],1,()=>{
     c.scale(j===1?-1:1,1);
     path('M-21 -9Q-7 -50 31 -24L71 -12L43 -10L94 4Q70 21 13 12L30 28L-20 10Z',wash(-27,55,ink,deep,'#040724'),ink);
     mask(0,-13,0,.97);
    }));
   }else{
    silk(route,4.4,tail,k);
    fade(k*(1-tail),()=>at(rx,ry,[-.39,2.7,1.54][j],1,()=>{
     path('M-45 0L4 -8L19 0L4 8Z',ink,white);path('M-44 0L3 -7L1 0Z',white);
    }));
    spray(...route(.8),58,9,age+.05);
   }
  }
 }else if(id===2){
  const focus=S((a+.75)/.68);
  if(!front){
   for(let j=0;j<17;j++){
    const b=j*T/17;
    at(78*cos(b),-60+64*sin(b),b,focus*live,()=>path('M-16 0L9 -5L22 0L9 5Z','#11091f',ink));
   }
  }else{
   at(0,-124+15*q,0,open*(1-.46*q),()=>{
    const lid=.05+.95*S((t-.28)/.5);
    c.scale(1,lid);
    path('M-91 0Q0 -68 91 0Q0 65 -91 0Z','#0d071d',gold,2);
    path('M-75 0Q0 -43 75 0Q0 44 -75 0Z',wash(-24,48,deep,ink,deep));
    at(22*(1-focus)*sin(8*t),0,0,1,()=>{
     oval(0,0,22,22,deep,light,1.7);
     for(let j=0;j<18;j++)at(0,0,T*j/18+t,1,()=>path('M0 -19V-13',null,ink,1.8));
     oval(0,0,12-8*focus,18,light);oval(0,0,2,16,'#2b071c');
    });
    pair(()=>path('M22 -23L61 -38L51 -20L80 -26L66 -10Z',deep,ink,1.4));
   });
   fade(focus,()=>{
    pair(()=>{path('M9 -103Q52 -77 37 -39L47 -46L32 -20',null,ink,1.7);
     path('M31 -14L25 -36L39 -26Z',gold);
    });
    fade(live,()=>mist(0,-71,65,'#ff215a8b'));
   });
  }
 }else if(id===3){
  const hunger=S((a+1.14)/.56)-S((a+.04)/.36);
  if(!front)mist(0,y-54,88,'#271343ed');
  else{
   at(0,y-41,0,hunger,()=>{
    oval(0,0,29,23,'#09051a',ink,2);
    pair(()=>path('M3 -19L11 -18L10 -7ZM14 -16L23 -13L17 0ZM5 20L14 17L9 10Z',light));
   });
   for(let j=0;j<3;j++){
    const u=S((a+1.14-j*.15)/.84),b=j*2.094+.2;
    const soul=v=>[(1-v)*99*cos(b+v*2.7),y-41+(1-v)*71*sin(b+v*2.7)];
    const [rx,ry]=soul(u);
    silk(soul,3.2,max(0,u-.31),u);
    at(rx,ry,.32*sin(b+t*7),open*(1-S((u-.76)/.24)),()=>{
     path('M-12 0Q-7 -24 9 -12Q16 -4 14 10L27 29L11 24L9 30L0 17L-10 12Z',wash(-12,39,white,ink,deep),light);
     pair(()=>oval(5,-3,2,4,deep));
    });
   }
   fade(S((a+.06)/.21),()=>{
    for(let j=0;j<12;j++){
     const b=j*T/12;
     spark(58*cos(b)*q,y-47+q*(55*sin(b)-25),b,1.18*live,light);
    }
    mist(0,y-47,55,'#49ffada0');spark(0,y-47,0,2.7*live);
   });
  }
 }else if(id===4){
  if(!front)oval(0,-1,67,15,'#14091dd9',ink,1.5);
  for(let j=0;j<5;j++){
   const b=T*j/5+.42,age=a+.135*(4-j),k=S((age+.33)/.33);
   const x=60*cos(b),y=13*sin(b);
   if((y>0)!==front)continue;
   at(x+33*(1-k),y-147*(1-k),.26*cos(b)+.21*(1-k),open*(1-.32*q),()=>{
    path('M0 6L-4 -47L0 -70L4 -47Z',deep,light,1.4);
    path('M0 -8V-61',null,ink,1.7);spark(0,-52,b,.83);
    path('M-8 -46L0 -54L8 -46L0 -39Z',ink,light);
   });
   spray(x,y,38,6,age+.026);
  }
  if(front){
   for(let j=0;j<3;j++){
    const cord=u=>[56*cos(u*T+j*2),-5-25*u+9*sin(u*T+j*2)];
    silk(cord,1.8,0,S((a+.49-.09*j)/.41));
   }
   fade(S((a+.13)/.14),()=>at(-42,-53,0,.84,()=>{
    path('M0 -21L14 -9L11 12L0 21L-11 12L-14 -9Z',deep,ink,1.8);
    glyph('緩',0,0,19,light);
   }));
  }
 }else if(id===5){
  if(!front){
   for(let j=0;j<9;j++){
    const b=j*PI/8;
    at(74*cos(b),-21-79*sin(b),1.57-b,open*.77,()=>path('M0 -32L14 0L0 18L-14 0Z','#200e28',ink));
   }
  }else{
   pair(()=>{
    for(let j=0;j<3;j++){
     const k=S((t-.12-.18*j)/.65);
     at(53-j*4+(1-k)*44,-51+14*j-28*(1-k),-.24+.15*j,open*.83,()=>{
      path('M-22 -8L-7 -17L29 -30L19 -10L29 4L14 3L9 21L-9 14Z',wash(-27,48,'#a05e68','#452438','#130f25'),gold,1.6);
      path('M-15 -5L17 -18L3 -4L14 -4L4 8Z',ink);
      path('M-17 -8L-5 -13L20 -24',null,light,1.4);
     });
    }
    fade(f,()=>path('M2 -38L29 -51L24 -19L4 -8Z',deep,ink,2));
   });
   mask(0,-32,0,S((a+.4)/.4)*.81);
   spray(0,-44,67,14,a+.02,gold);
  }
 }else if(id===6){
  const compress=S((a+.95)/.76),flare=S((a+.19)/.25);
  if(!front){
   pair(()=>{
    for(let j=0;j<5;j++){
     const h=.86+.11*sin(t*11+j);
     at(9,y-45,-.29+j*.29,flare*h*(1-.29*q),()=>{
      path('M0 0Q38 -33 97 -64Q94 -48 71 -29L93 -35Q68 4 0 12Z',wash(-64,70,light,ink,deep),ink);
      path('M0 4L80 -48L41 -8L68 -21L22 5Z','#45112b');
      path('M8 1Q46 -30 91 -59',null,light,1.5);
     });
    }
   });
   fade(flare*live,()=>ripple(0,-5,105*flare,3));
  }else{
   for(let j=0;j<15;j++){
    const b=T*j/15+compress*2.4;
    const r=80-72*compress+flare*62;
    const line=u=>[r*u*cos(b),y-49+r*u*sin(b)];
    brush(line,2.9,ink,.38+.32*q,1);
    spark(...line(1),b,.58,light);
   }
   mist(0,y-47,58,'#ff350378');
   fade(flare,()=>pair(()=>brush(u=>[31+13*sin(u*6+t*7)+16*u,y-6-82*u],5,ink)));
  }
 }else if(id===7){
  const surge=S((a+1.31)/1.47),sink=S((a-.08)/.61);
  for(let j=0;j<3;j++){
   if((j===2)!==front)continue;
   const k=S((a+1.33-.15*j)/1.32),h=(1-sink)*k;
   const head=D-44-(D+39)*k;
   at(head,18+26*sink,0,1,()=>{
    c.scale(1,h*(1-.23*j));
    const length=D-head+95;
    const water=c.createLinearGradient(0,0,length,0);
    water.addColorStop(0,'#14214c');water.addColorStop(.37,'#070e23');water.addColorStop(.7,'#0e1436ab');water.addColorStop(1,'#12173500');
    const wave='M0 0Q61 -39 48 -95Q35 -133 8 -91Q12 -161 77 -148Q113 -140 139 -93Q178 -28 '+length+' 0Z';
    path(wave,water);
    path('M0 0Q61 -39 48 -95Q35 -133 8 -91Q12 -161 77 -148Q113 -140 139 -93',null,ink,1.7);
    path('M8 -91Q8 -158 78 -148Q113 -140 145 -84L115 -111L122 -90L91 -121L96 -104Q62 -143 43 -116Q28 -127 8 -91Z',ink,light,1.3);
    path('M19 -15Q118 -102 56 -126Q95 -125 95 -93Q90 -44 19 -15',ink+'88');
    for(let i=0;i<5;i++){
     const r=i*8;
     brush(u=>[28+(length-47-i*9)*u,-2-r-26*sin(PI*u)+6*sin(12*u+t*6+i)],1.4,i%2?ink:'#6476b9');
    }
    for(let i=0;i<13;i++){
     const u=(t*1.31+i*.61)%1;
     oval(67-86*u,-133-28*sin(PI*u)+34*u,1+i%3,2+i%4,light);
    }
   });
  }
  if(front){
   fade(surge*live,()=>mist(0,-52,78,'#09152b8c'));
   spray(-21,-62,114,24,a+.065);
  }
 }
 if(front&&id!==2)mist(0,-46,42,light+Math.round(flash*128).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelAbyssArt={ids,cues,route:id=>routes.get(id)};
})(window);
