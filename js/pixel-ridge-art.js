(function(root){
'use strict';
const ids=["region-elite-14-skill","region-elite-15-skill","region-elite-16-skill","boss-mountain-01","boss-mountain-02","boss-mountain-03","boss-mountain-04","boss-mountain-05","boss-mountain-06","boss-mountain-07","boss-mountain-08"];
const cues=[
 ["九霄雷獄","stormcell",1.27],
 ["死亡刻印","mortbrand",1.19],
 ["永凍領域","permafrost",1.38],
 ["山靈震地","hoofquake",1.11],
 ["靈角衝鋒","antlerrush",0.92],
 ["護山靈障","peakward",1.28],
 ["大地咆哮","earthbellow",1.04],
 ["碎岩飛射","shardvolley",1.24],
 ["山脈回響","ridgeecho",1.48],
 ["地脈復甦","springwell",1.37],
 ["守山威壓","wardenweight",1.32]
];
const trimDb=[-6.8,-3.7,-3.5,-8.3,-10.2,-6,-9.9,-10.5,-8.1,-4.3,-7.8];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);

 if(id===0)y=-29*advance(1.19,.54,-.11,.48);
 if(id===1){x=-51*advance(.67,.45,.11,.49);angle=.18*advance(.91,.41,-.32,.27)}
 if(id===2)y=-12*advance(1.03,.55,-.26,.29);
 if(id===3){
  const leap=S((a+.87)/.72);
  y=-60*Math.sin(Math.PI*leap);angle=.31*Math.sin(2*Math.PI*leap);
  x=-45*advance(.87,.72,.16,.53);
 }
 if(id===4){
  const k=advance(.41,.41,.11,.61);
  x=28*advance(.91,.38,-.53,.27)-(gap-64)*k;
  y=-dy*k-9*Math.abs(Math.sin(k*3*Math.PI));
  angle=-.41*advance(.73,.36,.05,.41);
 }
 if(id===6)angle=.24*advance(.74,.42,.04,.34);
 if(id===7)x=-19*advance(.43,.28,.08,.34);
 if(id===8)y=-7*Math.abs(Math.sin(7*t))*advance(1.39,.38,.02,.45);
 if(id===9)y=-21*advance(.76,.66,.08,.49);
 if(id===10)angle=-.21*advance(.41,.35,.06,.44);
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.89,.43,1.03,.26,.4,.76,.53,.61,.96,.71,.46][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#ffffe3','#938aff','#271755'],['#ffdfc4','#fa416b','#361232'],['#ffffff','#87edff','#12437b'],
 ['#fff5be','#f4ac50','#582936'],['#fffddf','#ffce59','#6d3b28'],['#fff3bf','#4cd9b4','#163d49'],
 ['#fff2c9','#ffa144','#492334'],['#ffedb8','#ff9456','#513042'],['#f6faba','#a9e291','#215158'],
 ['#edffdf','#3ff5d1','#103f61'],['#fff4ad','#dc8f42','#502441']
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

 const gold='#ffc97c',ivory='#fff1d0';
 function glyph(mark,x,y,size,col){
  c.font='bold '+size+'px serif';c.textAlign='center';c.fillStyle=col;
  c.fillText(mark,x,y+size*.34);
 }
 const p=movement(id,t,D,Y),x=D+p.x,y=Y+p.y;
 function rock(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M-25 0L-5 -14L15 -9L19 5L4 13Z',wash(-14,27,'#ffe2a5','#8b5941','#301c28'),light,1.3);
   path('M-25 0L-5 -14L15 -9L1 -4Z','#f0ca8a');
   path('M1 -4L4 13L19 5L15 -9Z','#51333c');
   path('M-9 -7L1 -4L-4 2L5 7',null,ink,1.5);
  });
 }
 function summit(x,y,s){
  at(x,y,0,s,()=>{
   path('M-47 0L-26 -38L-19 -31L-3 -74L10 -54L14 -57L44 0Z',wash(-74,74,light,deep,'#132838'),ink,1.3);
   path('M-20 -29L-3 -74L10 -54L3 -57L-1 -44L-5 -55Z',light);
   path('M-3 -56L-18 0L0 -23L12 0Z',ink+'66');
  });
 }
 function broken(stat){
  fade(S((a-.04)/.25),()=>at(-44,-63+3*sin(4*t),0,.84,()=>{
   path('M-15 -23H15V15L0 28L-15 15Z',deep,light,1.6);
   glyph(stat,0,-5,21,light);
   path('M-9 6L0 15L9 6',null,ink,3);
  }));
 }
 if(id===0){
  const k=S((a+.39)/.39);
  if(!front){
   oval(0,-127,67,16,'#180b43c9',ink,3);
   for(let j=0;j<9;j++)spark(67*cos(T*j/9),-127+16*sin(T*j/9),t,.93,light);
   mist(0,-126,63,'#aca3ff88');
  }
  for(let j=0;j<9;j++){
   const b=T*(j+.25)/9;
   if((sin(b)>0)!==front)continue;
   const v=S((t-.165-.091*j)/.31);
   if(v<=0)continue;
   const lx=67*cos(b),ly=-127+16*sin(b);
   const bolt='M'+Array.from({length:15},(_,i)=>{
    const u=i/14;
    return [lx+sin(u*PI)*(sin(i*4.13+j*10.13+Math.floor(t*16))*7-13*cos(b)),ly+126*u*v];
   }).join('L');
   fade(.56+.44*live,()=>{
    path(bolt,null,'#854fff8c',6);path(bolt,null,ink,2.9);path(bolt,null,white,1);
    spark(lx,ly+126*v,b,.83,light);
   });
  }
  if(front){
   fade(k,()=>ripple(0,0,67,2));
   spray(0,-3,89,14,a+.08);
  }
 }else if(id===1){
  const k=S((a+.44)/.44);
  if(!front){
   for(let j=0;j<8;j++){
    const u=S((t-.06*j)/.78);
    at((D-48)*(1-u)-57*u*cos(j*2.4),-52-70*sin(PI*u)+48*u*sin(j*2.4),j+u*4,open*live,()=>{
     path('M0 -33Q22 -17 0 19L0 7L-7 14L-6 3L-11 5Z','#1f0c22',ink);
     path('M0 -22V29',null,gold);
    });
   }
  }else{
   at(0,-54,-.23+2.1*(1-k),open*(1-.65*q),()=>{
    const z=1+.55*(1-k);
    c.scale(z,z);
    path('M-29 -34L20 -34L32 -23L32 35H-31Z','#340822ce',ink,4);
    path('M-25 -28H18L25 -20V29H-25Z',null,light,1.2);
    glyph('死',0,0,43,light);
    path('M24 -32L15 -12L21 -9L8 31L14 -6L8 -9Z',ink);
   });
   fade(k*live,()=>pair(()=>at(36*k+14*q,-49+q*32,.22+q*.61,1,()=>{
    path('M0 -24L29 -16L22 14L0 33L9 2L1 -3Z','#2018309a',gold,2);
   })));
   broken('防');
  }
 }else if(id===2){
  const k=S((a+1.03)/1.05);
  if(!front){
   const r=109*k;
   oval(0,-3,r,r*.28,'#71ddff72',light,1.7);
   at(0,-3,0,.77*k,()=>{
    c.scale(1,.28);
    for(let j=0;j<6;j++)at(0,0,j*PI/3+.22,1,()=>{
     path('M0 0V-140M-32 -114L0 -85L32 -114M-20 -86L0 -64L20 -86',null,light,4);
    });
   });
   for(let j=0;j<29;j++){
    const u=(t*.64+j*.618)%1;
    spark(124*sin(j*5)-32*u,-155+160*u,j+t,.44*k,white);
   }
  }else{
   for(let j=-4;j<=4;j++){
    const v=S((a+.49-.08*(4-abs(j)))/.39);
    at(j*14,4+8*cos(j*.7),j*.14,v*(.7+.28*cos(j*3)),()=>{
     path('M-12 0L-7 -31L2 -52L11 -21L13 0Z',wash(-52,52,light,'#56d7f9a1','#2370bcde'),light);
     path('M2 -52L7 -21L-4 -8Z',white);
    });
   }
   fade(k,()=>pair(()=>at(41,-7,.38,1,()=>path('M0 0L-9 -30L4 -49L0 -34L13 -41L-3 -25L5 -18Z',light,ink))));
  }
 }else if(id===3){
  const k=S((a+.15)/.19);
  if(!front){
   const land=x-26;
   fade(S((a+.24)/.09),()=>ripple(land,-3,19+k*53,3));
   for(let j=-2;j<=2;j++){
    const fault=u=>[land-(land+69)*u,-3+u*(j*17+9*sin(27*u+j)+5*sin(63*u+j*4))];
    brush(fault,4.7,'#1b111a',0,k);silk(fault,2.2,0,k);
   }
  }else{
   for(let j=0;j<13;j++)rock(94*cos(j*5),-3-(32+j*5)*sin(PI*S((a+.08)/.71)),q*7+j,k*live*.51);
   for(const side of [-1,1])fade(S((a+.31)/.14)*live,()=>at(x-30+side*16,y-7,0,1,()=>{
    path('M-12 1L-15 -34L0 -20L15 -34L12 1Z',wash(-34,35,'#ffce4a00',ink,white));
   }));
   spray(0,-8,122,22,a+.04);
  }
 }else if(id===4){
  const charge=S((a+.73)/.37),k=S((a+.41)/.41);
  if(!front){
   for(let j=0;j<5;j++){
    const streak=u=>[x+3+(D+59-x)*u,y-21-12*j+8*sin(5*u+j)];
    brush(streak,(1.9-.25*j)*k,j%2?ink:light,q,1);
   }
  }else fade(live,()=>at(x-30,y-56,-.13,charge,()=>{
   for(const side of [-1,1])at(0,0,side*.21,1,()=>{
    path('M12 8Q-17 7 -67 -8L-32 -6L-57 -24L-18 -9L-29 -32L-7 -10L11 -4Z',wash(-30,37,white,gold,'#a25d1d'),light,1.6);
    path('M8 1L-52 -6L-17 -5L-38 -16',null,white,2);
   });
   spark(-57,-5,1.47,2.1*k);
   spray(-40,0,94,18,a+.07);
  }));
 }else if(id===5){
  const k=S((a+.91)/.9);
  if(!front){
   for(let j=-2;j<=2;j++)summit(j*31,-7,open*(1.66-.29*abs(j)));
   oval(0,-50,83*k,76*k,'#53ffdc34');
  }else{
   pair(()=>{
    const dome=u=>[83*cos(PI*u/2),-5-123*sin(PI*u/2)];
    silk(dome,3.1,0,k,gold);
    for(let j=0;j<6;j++)if(j/6<k)at(...dome(j/6),j*.19,.8,()=>{
     path('M0 -10L6 0L0 10L-6 0Z',deep,gold,1.3);
     oval(0,0,2,2,light);
    });
    brush(u=>[83*u,-6+20*cos(PI*u/2)],4*k,ink);
   });
   at(0,-127,0,k,()=>{oval(0,0,16,16,deep,gold,2);glyph('山',0,0,21,light)});
  }
 }else if(id===6){
  const mouth=D-36;
  if(!front){
   for(let j=0;j<3;j++){
    const k=S((a+.57-.14*j)/.64);
    fade(live*sin(PI*k)*.62,()=>mist(mouth*(1-k),-55,97,'#ff773995'));
   }
  }else{
   for(let j=0;j<4;j++){
    const u=S((a+.57-.123*j)/.68);
    fade(live*sin(PI*u)**.4,()=>at(mouth-(mouth+73)*u,-59,.04,1,()=>{
     const roar=v=>[38*u*(1-sin(PI*v)),(v-.5)*(42+139*u)];
     brush(roar,8,ink+'88');silk(roar,4);
     brush(v=>[roar(v)[0]+10,roar(v)[1]],1.4,light);
    }));
   }
   for(let j=-2;j<=2;j++)silk(u=>[mouth*(1-u),-57+j*26*u+3*sin(24*u+18*t)],1.3,q,S((a+.5)/.52));
   fade(S((a+.14)/.14)*live,()=>at(0,-49,.46,1,()=>{
    path('M-6 4V31H6V1L-2 8Z M-16 29H16V33H-16Z',light,deep);
    at(-21*q,-16*q,-q,1,()=>path('M-6 -3V-29L0 -41L6 -29V-7L-2 0Z',light,deep));
   }));
   broken('攻');
  }
 }else if(id===7){
  if(!front)fade(1-S((a+.63)/.15),()=>rock(D-66,-14-69*open,2*t,1.65*open));
  else{
   spray(D-66,-82,66,12,a+.63);
   for(let j=-2;j<=2;j++){
    const age=a-j*.078,u=S((age+.42)/.42),s=S((age-.014)/.29);
    const fan=S((a+.79)/.24);
    const flight=v=>[(D-66+8*abs(j)*fan)*(1-v)-38*s,-82+j*31*fan+v*(33-18*j)-17*sin(PI*v)];
    brush(flight,2.4,ink,max(0,u-.34),u);
    fade(1-s,()=>rock(...flight(u),.42*j-.15+4*s,fan*(.99-.08*abs(j))));
    spray(0,-49+j*13,56,6,age+.04);
   }
  }
 }else if(id===8){
  if(!front){
   for(let j=-1;j<=1;j++){
    const v=S((t-.37*(j+1))/.68);
    at(j*54,-55+8*cos(6*t+j),0,v,()=>{
     summit(0,0,j===0?1.28:.94);
     for(let n=0;n<3;n++)brush(u=>[76*u-38,-9-12*n+3*sin(8*u+t*5)],1.7,light+'a4');
     const u=(t*.83+j*.33+1)%1;
     fade(1-u,()=>ripple(0,j===0?-95:-70,6+44*u,1.8));
    });
   }
  }else{
   for(let j=0;j<3;j++){
    const age=t-.33*j;
    const k=S(age/.82),b=T*j/3+t*1.8;
    const flow=u=>[68*cos(b+u*2.8),-35+18*sin(b+u*2.8)-69*(1-k)];
    silk(flow,1.8,0,k,j===1?gold:ink);
    at(...flow(k),.1,k,()=>{
     path('M-9 2L-6 -9Q0 -15 6 -9L9 2L12 6H-12Z',deep,gold,1.7);
     oval(0,9,2.7,2.7,light);
    });
   }
  }
 }else if(id===9){
  const v=S((a+1.22)/.72),rise=S((a+.59)/.59);
  if(!front){
   for(let j=0;j<8;j++){
    const b=j*T/8;
    const vein=u=>[(1-u)*104*cos(b+u*.8),-5+(1-u)*37*sin(b+u*.8)];
    silk(vein,3.4,q,v);
   }
   ripple(0,-4,v*63,2);
  }else{
   pair(()=>{
    const jet=u=>[(17+39*sin(PI*u))*(1-u)+13*sin(7*u),-2-115*u];
    silk(jet,6,q,rise);
    for(let j=0;j<10;j++){
     const u=(t*1.29+j*.21)%1;
     if(u<rise)oval(...jet(u),2,4,white);
    }
   });
   at(0,-7-rise*112+22*q,0,v*live,()=>{
    mist(0,0,51,'#62ffd7bb');oval(0,0,17,17,wash(-17,34,white,ink,deep),gold,2);
    spark(-6,-7,.26,1.21);path('M-13 3Q0 14 14 0',null,white,1.6);
   });
   spray(0,-116,94,20,a+.03);
  }
 }else if(id===10){
  const descend=S((a+.63)/.63);
  if(!front){
   for(let j=-3;j<=3;j++)brush(u=>[j*28,-161+154*u],3*descend*live,gold+'a3');
  }else{
   fade(live,()=>at(0,-126+32*descend,0,open,()=>{
    pair(()=>{
     path('M11 -8L38 -36L32 -69L46 -48L68 -69L58 -43L78 -47L42 -26L37 -13L19 1Z',wash(-70,70,light,ink,deep),gold,1.7);
     path('M16 -9L58 -22L44 -3L22 3L13 28L0 35V-20Z',deep,gold,2);
     path('M6 8L23 -1L16 12Z',light);
     path('M6 21L14 13L10 24Z',ink);
    });
    glyph('山',0,-5,17,light);
   }));
   for(let j=0;j<3;j++){
    const u=S((a+.45-j*.1)/.51);
    fade(live,()=>pair(()=>at(48,-119+u*109,0,u,()=>{
     path('M-11 -14L0 -6L11 -14L0 6Z',gold,light);
    })));
   }
   fade(descend,()=>{ripple(0,-6,42,2.5,gold);ripple(0,-12,36,1.4,ink)});
   broken('緩');
  }
 }
 if(front)mist(0,id===3?-8:-48,41,light+Math.round(flash*138).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelRidgeArt={ids,cues,route:id=>routes.get(id)};
})(window);
