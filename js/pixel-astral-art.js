(function(root){
'use strict';
const ids=["region-normal-31-skill","region-normal-32-skill","region-elite-01-skill","region-elite-02-skill","region-elite-03-skill","region-elite-04-skill","region-elite-05-skill","region-elite-06-skill","region-elite-07-skill","region-elite-08-skill","region-elite-09-skill","region-elite-10-skill","region-elite-11-skill","region-elite-12-skill","region-elite-13-skill"];
const cues=[
 ["黑暗侵蝕","inkblight",1.16],
 ["冰魂禁錮","frostprison",1.27],
 ["追魂雷鏈","soulcircuit",1.07],
 ["靈晶壁壘","jadebastion",1.31],
 ["狂焰斬","blazecleave",0.97],
 ["星芒破","starpuncture",1.12],
 ["疾風迴刃","zephyrwheel",1.01],
 ["火靈召來","emberkin",1.38],
 ["無影反劍","veilriposte",1.34],
 ["磐石鎮壓","mountainseal",1.21],
 ["虛空處決","riftverdict",1.29],
 ["天律雷罰","skydecree",1.43],
 ["星界轉化","starkoi",1.36],
 ["夜幕獵場","moonhunt",1.52],
 ["煉獄焚城","infernosiege",1.57]
];
const trimDb=[-3.1,-4.7,-8,-5.2,-7.9,-9.8,-10,-6.5,-5.6,-7.4,-6,-4.6,-3.8,-7.2,-4.9];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);

 if([0,2,6,11,12].includes(id))y=-(15+id)*advance(.96,.57,-.06,.53);
 if(id===4||id===5){
  const k=advance(id===4 ? .54:.32,id===4 ? .5:.31,.07,.53);
  x=-(gap-(id===4 ? 89:125))*k;
  y=-dy*k-(id===4 ? 33:9)*Math.sin(Math.PI*k);
  angle=id===4 ? .4*advance(.77,.36,-.27,.3)-.18*k:0;
 }
 if(id===6)angle=.23*advance(.87,.38,-.48,.32);
 if(id===8)alpha=1-.78*advance(.34,.23,.1,.39);
 if(id===9)y=8*advance(.12,.11,.04,.19);
 if(id===10){alpha=1-.68*advance(1,.7,-.1,.36);x=-34*advance(.4,.34,.02,.44)}
 if(id===13)y=-14*advance(1.3,.86,.21,.5);
 if(id===14)angle=.19*advance(1.28,.57,-.72,.38);
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.82,.72,.76,.83,.28,.31,.54,.69,.29,.53,.48,.39,.71,.98,1.04][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my,persistent){
 if(persistent&&id===8)return;
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#f6cbff','#b451ef','#21102f'],['#ebffff','#6ee6ff','#153878'],['#fff9bb','#c396ff','#392364'],
 ['#d9fff2','#4df5bb','#0f4458'],['#fff8a3','#ff5a11','#80182a'],['#ffffda','#ffe086','#39276d'],
 ['#e9fff5','#41efc7','#0d465d'],['#fff6b8','#ff882f','#77304c'],['#edecff','#aaa8ff','#221846'],
 ['#fff6c2','#d7a05a','#4f3438'],['#ffaee8','#ea359f','#210d39'],['#ffffee','#ffc437','#2a2265'],
 ['#f4ffe0','#5cfcc6','#15366a'],['#fff1be','#fa594d','#231135'],['#ffed92','#ff581c','#681428']
];
function paint(c,id,t,front,arena){
 const guarding=id===8&&arena.persistent;
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const linger=arena.persistent?1:0;
 const alpha=open*(1-S((a-.21)/.78));
 const [light,ink,deep]=palette[id];
 const {array}=PixelSpiritArt.tools(c,light,deep);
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
  if(id===7)fade(.64,()=>array(sx,sy,57*open,.21,t*.51));
 }
 c.translate(tx,ty);
 c.globalAlpha=max(alpha,linger*f*(front ? .61:.72));
 const live=1-q;

 const gold='#ffc97c',ivory='#fff1d0';
 function glyph(mark,x,y,size,col){
  c.font='bold '+size+'px serif';c.textAlign='center';c.fillStyle=col;
  c.fillText(mark,x,y+size*.34);
 }

 const p=movement(id,t,D,Y),X=arena.px-tx;
 function ember(x,y,r,s){
  at(x,y,r,s,()=>{
   path('M0 2Q-19 0 -11 -28L-6 -17Q4 -28 -1 -46Q15 -32 9 -13L14 -19Q16 0 0 2',wash(-42,44,deep,ink,light),ink);
   path('M0 1Q-10 -4 3 -23Q1 -11 6 -12Q10 -2 0 1',light);
  });
 }
 function arc(x,y,X,H,n,spread,w,col){
  const d=Math.hypot(X-x,H-y)||1;
  const nodes=Array.from({length:n+1},(_,j)=>{
   const u=j/n,r=sin(PI*u)*spread*sin(j*14.7+Math.floor(24*t)*2.4+x);
   return [x+(X-x)*u-r*(H-y)/d,y+(H-y)*u+r*(X-x)/d];
  });
  const line='M'+nodes.join('L');
  path(line,null,deep,w*2.9);path(line,null,col,w*1.8);path(line,null,white,w*.62);
 }
 if(id===0){
  const rise=S((a+.88)/.88);
  if(!front){
   oval(0,-2,69*rise,12*rise,'#120913',ink,1.6);
   for(let j=0;j<8;j++){
    const v=S((t-.07*j)/.65);
    const vein=u=>[(D-29)*(1-u)+23*sin(j*5)*u,-52*(1-u)-6*u+sin(PI*u)*(37*cos(j)+9*sin(9*u+t*6))];
    brush(vein,6,'#0f081c',q,v);brush(vein,.8,ink,q,v);
   }
  }else{
   for(let j=0;j<6;j++){
    const u=j/5,h=rise*(39+49*abs(cos(j*3.8)))*(.66+.34*live);
    const thorn=v=>[(u-.5)*(89-41*v)+8*sin(8*v+t*3+j),-h*v-5];
    brush(thorn,6+3*live,'#170b24ee');brush(thorn,1.2,ink);
    const z=(t*.66+j*.43)%1;
    at(...thorn(z),.7,rise*sin(PI*z),()=>path('M0 -9L4 0L0 8L-4 0Z','#1c0b28',ink));
   }
  }
 }else if(id===1){
  const lock=S((a+.31)/.31);
  for(let j=0;j<6;j++){
   const b=T*(j+.5)/6,h=S((t-.16-j*.094)/.6);
   if((sin(b)>0)!==front)continue;
   at(49*cos(b),10*sin(b),-.21*cos(b),h,()=>{
    path('M-14 0L-11 -84L0 -113L11 -84L14 0Z',wash(-113,113,'#f4ffffed','#59ddff73','#228dea98'),light,1.6);
    path('M0 -113L7 -84L0 -13L-6 -68Z','#cfffff85');
   });
  }
  if(front){
   pair(()=>brush(u=>[u*63,-46-18*u+7*u*u],4*lock,light));
   at(0,-46,.4*(1-lock),lock,()=>{
    oval(0,0,19,19,deep,light,2);
    for(let j=0;j<6;j++)at(0,0,j*PI/3,1,()=>path('M0 -13V-34M-6 -28L0 -22L6 -28',null,light,2));
    path('M-7 0V-4Q0 -18 7 -4V0M-9 0H9V10H-9Z',ink,white,2);
   });
   spray(0,-41,86,16,a+.06);
  }
 }else if(id===2){
  const k=S((a+.76)/.76);
  if(front){
   const wire=u=>[(D-32)*(1-u)-23*u,Y*(1-u)-73+56*u-37*sin(2*PI*u)];
   fade(live,()=>{
    for(let j=0;j<18;j++){
     const u=j/18;if(u>k)break;
     const [x,y]=wire(u),[r,h]=wire(u+.04);
     oval(x,y,11,j%2?3:6,null,deep,5,Math.atan2(h-y,r-x));
     oval(x,y,11,j%2?3:6,null,j%2?gold:light,2,Math.atan2(h-y,r-x));
    }
    for(let j=0;j<4;j++)arc(...wire(k*j/4),...wire(k*(j+1)/4),6,12,1.8,ink);
    spark(...wire(k),.28,2);
   });
   fade(S((a+.12)/.19),()=>{
    for(let j=0;j<14;j++){
     const b=j*T/14;
     oval(39*cos(b),-16+10*sin(b),9,4,deep,gold,2,.4*sin(b));
    }
    arc(-39,-15,-25,-52,7,10,1.6,ink);arc(39,-14,32,-39,5,9,1.4,ink);
   });
  }
 }else if(id===3){
  for(let j=-3;j<=3;j++){
   if((abs(j)<2)!==front)continue;
   const v=S((t-.13*(3-abs(j)))/.82);
   at(j*21,6-abs(j)*5, .085*j,v,()=>{
    const h=65+abs(j)*17;
    c.scale(1,h/100);
    path('M-13 -6L-14 -76L0 -103L14 -76L13 -6L0 2Z',wash(-102,104,'#eaffffde','#1fcca478','#0e474adc'),light,1.4);
    path('M0 -103L0 -22L-14 -76ZM0 -22L13 -6L0 2Z','#b7fff88f');
    path('M-14 -76L0 -62L14 -76M-13 -19L0 -10L13 -19',null,gold,1.5);
    spark(0,-101,0,.65+.42*cos(t*5+j));
   });
  }
  if(front){
   const join=S((a+.31)/.31);
   at(0,-31,0,join,()=>{
    path('M0 -19L18 -6L12 9L0 22L-12 9L-18 -6Z',deep,gold,2);
    glyph('壁',0,-1,18,light);
   });
   spray(0,-39,77,13,a+.08);
  }
 }else if(id===4){
  const k=S((a+.28)/.32),x=D+p.x-31,y=Y+p.y-52;
  if(front)fade(live,()=>{
   const sweep=u=>[x-98*cos(-1.8+2.29*u),y+98*sin(-1.8+2.29*u)];
   brush(sweep,14,'#fd4c1a96',q,k);
   silk(sweep,5.4,q,k);
   for(let j=0;j<16;j++){
    const b=-1.8+2.29*k*j/15;
    ember(...sweep(k*j/15),b-1.18,open*k*(.68+.32*cos(j*7+t*19)));
   }
   at(x,y,1.8-2.29*k,open,()=>{
    path('M-8 -7L-90 -14L-121 -32Q-105 17 -9 8Z',wash(-24,36,ink,deep,light),gold,2);
    path('M-119 -30Q-89 -1 -13 1L-9 8Q-95 14 -119 -30',white);
    path('M-7 0H23M-4 -17L-9 0L-3 17',null,gold,5);
    for(let j=0;j<3;j++)at(-29-j*16,-4,PI/4,1,()=>path('M-3 -3H3V3H-3Z',ink));
   });
   spray(-23,-38,109,23,a+.085,gold);
  });
 }else if(id===5){
  const k=S((a+.31)/.31),x=D+p.x-29,y=Y+p.y-55;
  if(!front){
   for(let j=0;j<8;j++){
    const b=j*T/8+.21,ray=u=>[u*116*cos(b),-55+u*104*sin(b)];
    silk(ray,j%2?2.4:5,q,S((a+.1)/.15),j%2?'#ac85ff':gold);
   }
  }else fade(live,()=>{
   at(x,y,0,open,()=>{
    path('M-110 0L-79 -6H-8L-3 0L-8 6H-79Z','#8968c6',light,1.8);
    path('M-110 0L-7 -5L-9 0Z',white);
    path('M-8 -15L-2 0L-8 15M-3 0H21',null,gold,4);
   });
   for(let j=0;j<7;j++){
    const u=S((t-j*.058)/.65);
    spark(x-101+(1-u)*73*cos(j*4),y+58*(1-u)*sin(j*4),j+t,.91*open);
   }
   spark(x-102,y,.21,1+4*k);
   spark(x-102,y,1.78,1+4*k);
   spray(0,-52,127,22,a+.08);
  });
 }else if(id===6){
  const v=S((a+.57)/.57),back=S(a/.64);
  const loop=u=>[(D-34)*(1-u)+9*u,-57+(Y+p.y)*(1-u)+(a<0?-49:43)*sin(PI*u)];
  const k=v-back;
  if(front){
   fade(1-back,()=>{
    for(let j=-1;j<=1;j++)brush(u=>{const [x,y]=loop(u);return [x,y+13*j]},2.7,j?ink:light,a<0?max(0,k-.65):k,a<0?k:min(1,k+.62));
   });
   at(...loop(k),t*17,open*(1-back),()=>{
    for(const side of [0,PI])at(0,0,side,1,()=>{
     path('M-5 2Q9 -44 57 -27Q29 -24 20 6L13 -1L0 14Z',wash(-33,39,white,ink,deep),light,1.5);
     path('M0 0Q14 -40 57 -27Q12 -36 0 8',white);
     brush(u=>[64*cos(PI*u+.4),52*sin(PI*u+.4)],1.9,light);
    });
    oval(0,0,9,9,deep,gold,2);spark(0,0,t,.77);
   });
  }
 }else if(id===7){
  for(let j=0;j<3;j++){
   const v=S((t-.24*j)/.87),b=t*2.25+T*j/3;
   if((sin(b)>0)!==front)continue;
   const x=68*cos(b)*v,y=-5-(58+26*sin(b))*v;
   at(x,y,.13*sin(t*10+j),v,()=>{
    mist(0,0,33,'#ff7627d2');
    path('M-14 0Q-22 -10 -10 -23L-7 -13Q8 -21 3 -37Q21 -23 16 -6Q28 8 4 16Q-15 19 -14 0',wash(-37,54,deep,ink,light),gold,1.6);
    path('M-13 -8L0 -2L13 -8L10 8L0 14L-10 8Z','#57253c');
    pair(()=>{path('M3 3L11 -2L7 5Z',white);path('M9 4L20 0L25 -8L21 6L11 10Z',light)});
    spark(0,-12,.18,.69);
   });
   if(front)for(let n=0;n<4;n++)spark(x+8*sin(n*3+b),y+20+6*n,0,v*(.5-.11*n),gold);
  }
 }else if(id===8){
  const catchHit=S((a+.63)/.29),vanish=S((a+.34)/.22),thrust=S((a+.22)/.22);
  if(front){
   at(-56,-50,-.49,open*(guarding?1:1-vanish),()=>{
    path('M-6 -37L6 -37L5 41L0 51L-5 41Z',deep,light,1.8);
    path('M-5 -26H5M-6 30H6M-16 -39H16M0 -38V-62',null,gold,4);
    path('M0 -14L4 0L0 14L-4 0Z',ink);
   });
   if(!guarding)fade(live,()=>{
    silk(u=>[X+(-54-X)*u,-60-30*sin(PI*u)],3,vanish,catchHit,gold);
    spray(-55,-58,53,12,a+.34,gold);
    fade(vanish,()=>{
     const x=X+92-118*thrust;
     at(x,-53,-.22,1,()=>{
      path('M0 0L25 -5L96 -7L103 0L96 7L25 5Z','#3d347996',light,2);
      path('M0 0L96 -7V-2Z',white);
      path('M111 -18L97 0L111 18M102 0H132',null,gold,4);
      silk(u=>[-22+182*u,0],2.3,0,1);
     });
     for(let j=0;j<6;j++)brush(u=>[X-60+175*u,-82+10*j-25*u],.82,light);
    });
    spray(X,-54,66,12,a+.05);
   });
  }
 }else if(id===9){
  const k=S((a+.53)/.53),land=S((a+.14)/.21);
  if(!front){
   for(let j=-2;j<=2;j++){
    const h=78-18*abs(j);
    at(j*27,-7,0,land,()=>{
     path('M-25 0L-9 -54L0 -'+h+'L18 -29L26 0Z',wash(-78,78,'#d8b179','#64514f',deep),gold);
    });
   }
   ripple(0,0,87*land,2);
  }else{
   at(0,-144+55*k*k,0,open*(1-.36*q),()=>{
    path('M-51 0L-38 -29L-23 -19L-5 -45L17 -17L35 -28L49 0Z',wash(-42,42,light,'#8a6146',deep),gold,2);
    path('M-51 -2H51V23H-51Z',deep,gold,2.4);
    path('M-47 4H47V17H-47Z',null,ink);
    pair(()=>path('M0 10H12L16 6L22 14L28 10H42',null,light,1.8));
   });
   fade(land,()=>{
    pair(()=>at(35,-19,.26,1,()=>path('M-14 13L-9 -22L0 -33L14 -14L19 11Z',deep,ink,2)));
    at(0,-25,0,1,()=>{
     path('M-12 -26H12V22L0 15L-12 22Z','#d49a48',light);
     glyph('鎮',0,-5,21,'#731e1c');
    });
   });
   spray(0,-6,94,15,a+.07);
  }
 }else if(id===10){
  const v=S((a+.97)/.53),cut=S((a+.31)/.34);
  if(!front){
   at(0,-56,-.24,v*live,()=>{
    path('M0 -110L26 -58L17 -53L55 -31L44 -21L68 0L28 48L34 53L0 98L-29 50L-25 38L-70 2L-49 -17L-59 -22L-24 -56Z','#080415',ink,2.5);
    for(let j=0;j<21;j++)spark(47*cos(j*7+t),64*sin(j*3+t),j,.16+.21*sin(j)**2,light);
   });
  }else fade(v*live,()=>at(0,-55,-.24,1,()=>{
   for(const b of [0,PI])at(0,0,b,1,()=>{
    const x=83-93*cut;
    at(x,0,0,1,()=>{
     path('M-4 -73L27 -46L13 -33L37 -24L14 3L29 28L13 26L-4 73Z',wash(-70,140,ink,deep,'#090618',ink),ink,1.8);
     path('M-4 -73L4 -34L1 4L7 32L-4 73Z',light);
    });
    for(let j=0;j<7;j++)at(x+18+j*9+q*26,52*sin(j*14),j*7+q,live,()=>path('M0 -13L7 1L0 10L-6 3Z',deep,ink));
   });
   silk(u=>[0,-99+189*u],4,0,cut);
  }));
 }else if(id===11){
  const v=S((a+.99)/.57),strike=S((a+.15)/.15);
  if(!front){
   fade(strike,()=>ripple(0,-4,31+73*q,2.5));
   for(let j=-3;j<=3;j++)mist(j*32,-149+6*sin(j+t*6),43,'#221748e9');
  }else{
   at(0,-133,0,v,()=>{
    pair(()=>{
     path('M8 1L37 -8L47 -4L83 -15L73 -1L27 9H7Z',deep,gold,2);
     path('M19 0L68 -8L45 0Z',light);
     for(let j=0;j<3;j++)path('M'+(33+14*j)+' 2v'+(17-4*j),null,gold,1.6);
    });
    path('M0 -28L21 -8L15 13L0 27L-15 13L-21 -8Z',deep,ink,2);
    glyph('律',0,0,23,white);
   });
   if(strike>0)fade(1-S((a-.09)/.32),()=>{
    arc(0,-111,0,-111+112*strike,12,24,6,ink);
    for(const side of [-1,1])arc(3,-69,side*64*strike,-5,9,19,2,ink);
    mist(0,-53,83,'#ffea7c82');
   });
   spray(0,-6,126,26,a+.055);
  }
 }else if(id===12){
  const blue='#89acff',jade='#5bfad0',sun='#ffdb86';
  const bloom=S((a+.09)/.4);
  const cx=-111,cy=-90,heart=-50+p.y;
  if(!front){
   fade(1-S((t-.81)/.54),()=>at(cx,cy,-.28,open,()=>{
    mist(0,0,102,'#3932c4ed');
    oval(0,0,76,73,'#0c1649c9','#93abff91',1);
    for(let j=0;j<96;j++){
     const b=j*2.4+t*.24,r=70*Math.sqrt((j+.5)/96);
     spark(r*cos(b),r*sin(b),.28,.07+.17*sin(j+t*3)**2,j%3?white:blue);
    }
    // Opposite arms of the galaxy wind towards the same luminous core.
    for(let side=0;side<2;side++){
     const color=side?sun:blue;
     const arm=u=>{
      const b=u*5.8+side*PI+t*2.5,r=79*(1-u);
      return [r*cos(b),r*sin(b)*.72];
     };
     brush(arm,15,color+'2d');brush(arm,6,color+'77');silk(arm,1.6,0,1,color);
     for(let j=0;j<26;j++){
      const u=(j/26+t*.44)%1,[x,y]=arm(u);
      spark(x+6*sin(j*17),y+8*cos(j*6.1),.28,.22+.36*sin(j)**6,color);
     }
    }
    oval(0,0,94,37,null,'#c4e7ff98',1.1);
    for(let i=0;i<4;i++){
     const b=i*PI/2+t*2.1;
     spark(94*cos(b),37*sin(b),.3,.8,sun);
    }
    mist(0,0,37,'#f7fafffe');spark(0,0,.28,2.5);
   }));
  }
  function koi(x,y,angle,z,side,col){
   at(x,y,angle,z,()=>{
    const wave=sin(t*17+side);
    const spine=u=>[-42*u,8*u*u*sin(u*5-17*t+side)];
    const [tx,ty]=spine(1);
    at(tx,ty,wave*.27,1,()=>{
     path('M4 0Q-5 -13 -24 -12Q-12 -6 -13 0Q-12 6 -24 12Q-5 13 4 0',col+'bb',light,1.1);
    });
    for(const dir of [-1,1])at(-12,0,dir*.42,1,()=>{
     c.scale(1,dir);
     path('M5 3Q1 16 -18 17L-11 12L-15 5Z',col+'bd',white,1);
    });
    brush(spine,10.4,white);brush(spine,9.3,col);
    oval(-6,0,9,7.4,col,white,1.2);
    for(const dir of [-1,1])oval(-3,dir*4,1.45,1.45,deep);
    path('M-9 -5L-16 0L-9 5L-12 0ZM-17 -5L-28 0L-17 5L-21 0Z',white);
   });
  }
  if(front){
   for(const side of [-1,1]){
    const col=side>0?sun:jade;
    const swim=u=>{
     const b=u*PI*1.23,r=sin(PI*u);
     return [cx*(1-u)+r*(49+side*33*sin(b)),cy+(heart-cy)*u+side*61*r+16*r*cos(b)];
    };
    const u=S((t-.49)/.87),[x,y]=swim(u),[x0,y0]=swim(max(0,u-.025));
    fade(1-S(a/.22),()=>{
     silk(swim,3.7,max(0,u-.61),u,col);
     for(let j=1;j<13;j++){
      const v=u-j*.038;
      if(v>0){const [rx,ry]=swim(v);spark(rx+5*sin(j*18),ry+7*cos(j*9),.27,.6-j*.041,col)}
     }
     koi(x,y,Math.atan2(y-y0,x-x0),S((t-.51)/.29)*(1-S((t-1.14)/.24)),side,col);
    });
   }
   fade(S((a+.15)/.16)*(1-q),()=>{
    mist(0,heart,66,'#60ffc4b6');
    spark(0,heart,0,2.56,white);spark(0,heart,PI/2,2.3,white);
    for(let i=0;i<8;i++){
     const b=T*i/8;
     silk(u=>[(29+46*u)*cos(b+u),heart+(25+36*u)*sin(b+u)],1.6,q,bloom,jade);
    }
   });
  }
  // Open the rear petals behind the feet and the lower tier in front.
  fade(bloom,()=>{
   if(!front)ripple(0,2,84*bloom,1.7,jade);
   for(let j=-3;j<=3;j++){
    const r=j*(.24+.22*bloom);
    at(0,2,r,(front ? .65 : .99)*bloom,()=>{
     path('M0 0Q-26 -16 0 -58Q26 -16 0 0',wash(-58,58,light,front?'#21ddae':'#459fdc','#133d69'),light,1.3);
     path('M0 -53Q-8 -16 0 -2Q8 -16 0 -53',jade);
     path('M0 -48V-7',null,white,.9);
    });
   }
   if(front){
    mist(0,-5,45,'#fff8c9cd');
    for(let j=0;j<15;j++){
     const u=(q*1.4+j*.618)%1;
     spark(66*sin(7*j+u),-112*u,0,sin(PI*u)*.81,j%2?jade:sun);
    }
   }
  });
 }else if(id===13){
  const k=S((t-.2)/1.16);
  if(!front){
   mist(0,-62,137,'#0b0623fa');
   at(0,-84-29*k,0,k,()=>{
    oval(0,0,51,51,wash(-51,102,'#fdd89a','#ff553a','#930f25'),gold,1.6);
    oval(16,-10,43,43,'#190e29');
    for(let j=0;j<4;j++)brush(u=>[-88+161*u,10*j-27+4*sin(u*7+j+t)],3,'#24152ee6');
   });
   for(const j of [-2,-1,1,2])at(j*39,-62+26*cos(j*2),-.11*j,k,()=>pair(()=>{
    path('M3 0L17 -8L12 3Z',ink,light);
   }));
  }else{
   for(let j=0;j<9;j++){
    const b=PI*j/8;
    at(85*cos(b),-6+16*sin(b),.67*cos(b),k,()=>{
     path('M-9 0Q-4 -18 -8 -35Q12 -21 9 0Z',wash(-35,35,light,ink,deep),gold);
    });
   }
   brush(u=>[86*cos(PI*u),16*sin(PI*u)-5],2.3*k,ink);
  }
 }else if(id===14){
  const fall=S((a-.06)/.59);
  if(!front){
   for(let j=-2;j<=2;j++){
    const v=S((t-.12*(j+2))/.5);
    at(37*j,26*fall,0,v*(1-fall),()=>{
     const h=j===0?108:abs(j)===2?82:52;
     path('M-20 0V-'+h+'H20V0Z',wash(-h,h,'#692827','#2b1228'),gold,1.6);
     for(let i=0;i<3;i++)path('M'+(-14+i*11)+' -'+(h-10)+'v13',null,ink,4);
     if(j%2===0)at(0,-h,0,1,()=>{
      path('M-33 0Q-8 -6 0 -23Q8 -6 33 0L23 7H-23Z',deep,gold,2);
      path('M0 -18V-32',null,gold,2);
     });
    });
   }
   for(let j=0;j<11;j++){
    const u=S((t-.55-j*.086)/.38);
    ember(-86+17*j,-42-30*cos(j*PI/5),.34*sin(t*7+j),u*(1-fall)*(1.07+.45*sin(t*9+j)));
   }
  }else{
   for(let j=0;j<9;j++){
    const v=S((a+.6-j*.066)/.24),x=j*20-80;
    ember(x*(1-.59*fall),5-7*cos(t*8+j),.4*sin(j+t*8),v*(1.04+.42*sin(j*5+t*8))*(1-.63*fall));
   }
   fade(1-fall,()=>{for(let j=0;j<18;j++)spark(84*cos(7*j+t),-138*((t*.92+j*.61)%1),.43,.49,ink)});
  }
 }
 if(front&&!guarding&&id!==12)mist(id===8?X:0,-50,42,light+Math.round(flash*131).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20),counterAt:index===8 ? .68 : undefined
}]));
root.PixelAstralArt={ids,cues,route:id=>routes.get(id)};
})(window);
