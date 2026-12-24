(function(root){
'use strict';
const ids=["special-eternal-01","special-eternal-02","special-eternal-03","special-eternal-04","special-eternal-05","special-eternal-06","special-eternal-07","special-eternal-08","special-eternal-09","special-eternal-10","special-eternal-11","special-eternal-12"];
const cues=[
 ["永恆重拳","aeonknuckle",1.07],
 ["晶岩連擊","quartztrio",1.41],
 ["地晶突刺","geodepike",1.15],
 ["永恆壁壘","jadecitadel",1.36],
 ["水晶反射","mirrorturn",1.44],
 ["石靈再生","mossrenewal",1.38],
 ["潮汐硬化","tideshell",1.32],
 ["晶化封印","crystaledict",1.24],
 ["大地引力","gravitaswell",1.26],
 ["碎晶風暴","shardgale",1.46],
 ["不滅核心","everheart",1.51],
 ["永恆崩解","monolithfall",1.66]
];
const trimDb=[-15,-17.2,-16.9,-12.8,-12.8,-10.5,-15.4,-14.4,-15.4,-17.2,-10,-16.3];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);

 if(id===0){
  const k=advance(.45,.43,.09,.51);
  x=26*advance(.98,.4,-.55,.25)-(gap-100)*k;
  y=-dy*k;angle=.24*advance(.82,.3,-.37,.21)-.24*k;
 }
 if(id===1){
  for(let j=0;j<3;j++)angle+=.19*(j===1?-1:1)*advance(1.04-.39*j,.22,-.78+.39*j,.19);
  x=-44*advance(1.04,.67,.08,.41);
 }
 if(id===2)y=-32*advance(.97,.51,-.28,.17);
 if(id===3)y=8*advance(.92,.4,-.17,.22);
 if(id===4)x=14*advance(.46,.23,-.18,.28);
 if(id===5)y=-14*advance(.96,.7,.02,.42);
 if(id===6)angle=.12*advance(.82,.46,-.24,.31);
 if(id===7)x=-28*advance(.54,.44,.06,.34);
 if(id===8)y=-39*advance(.98,.49,-.31,.22);
 if(id===9){x=-19*advance(.71,.52,.14,.33);angle=.13*Math.sin(9*t)*advance(1.22,.36,.04,.24)}
 if(id===10)y=-23*advance(1.29,.8,.12,.48);
 if(id===11){x=18*advance(.43,.21,-.05,.38);y=-17*advance(1.37,.81,-.39,.29)}
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.43,1.02,.32,.56,.64,.89,.74,.52,.34,1.01,.95,.42][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my,persistent){
 if(persistent&&id===4)return;
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#fff1ba','#f59539','#542d28'],['#fff2cf','#dc82ff','#301b56'],['#e7ffff','#40cbdc','#123653'],
 ['#fff3bf','#d0904a','#353041'],['#efffff','#71deff','#192c65'],['#edffb9','#75e38f','#183e34'],
 ['#ddfffc','#32bdd7','#173654'],['#fff5ec','#90adff','#2c305e'],['#ffecb6','#eca64e','#422638'],
 ['#f9edff','#cfa0ff','#3c2967'],['#fff6b1','#ff7051','#631e36'],['#ffffe1','#ffba49','#482330']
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
 function rock(cx,cy,r,size){
  at(cx,cy,r,size,()=>{
   path('M-12 -3L-5 -12L6 -10L13 -2L8 10L-6 11Z',deep,ink,1.2);
   path('M-12 -3L-5 -12L6 -10L2 -3L-5 2Z','#968182');
   path('M2 -3L6 -10L13 -2L7 4Z',ink);
   path('M-12 -3L-5 -12L6 -10',null,light,1.3);
  });
 }
 function gem(cx,cy,r,w,h){
  at(cx,cy,r,1,()=>{
   c.scale(w/12,h/48);
   path('M0 -48L12 -32L10 0H-9L-12 -32Z',wash(-48,48,light,ink,deep),light,1.2);
   path('M0 -48L-4 -26L-3 0L-9 0L-12 -32Z',ink);
   path('M0 -48L12 -32L-4 -26Z',white);
   path('M-4 -26L12 -32L-2 -20L-3 0Z',light);
  });
 }
 if(id===0){
  const push=S((a+.34)/.35),cx=x-48-64*push,cy=y-53;
  if(!front){
   for(let j=-1;j<=1;j++)silk(u=>[cx+140*u,cy+23*j+6*sin(PI*u)],3,q,push);
  }else fade(live,()=>{
   at(cx,cy,-.16+.25*push,open,()=>{
    path('M-6 -29L42 -31L65 -17L64 22L37 33L-8 25Z',wash(-32,65,'#af8055',deep,'#372634'),gold,2);
    path('M43 -34L59 -31L67 23L46 31Z',deep,ink,3);
    for(let j=0;j<4;j++)at(4*abs(j-1.5),-25+j*16,.07*(j-1),1,()=>{
     path('M-18 -8L8 -10L17 -3L12 7L-14 8L-22 1Z',wash(-10,18,'#e4b677','#895133',deep),gold,1.6);
     path('M-17 -6L-12 -1L-17 5',null,light,2);
    });
    path('M13 27L8 9L30 -4L39 9L29 25Z','#af6d3a',gold,2);
    path('M30 -21L39 -14L30 -6L21 -14Z',ink,white);
   });
   fade(push,()=>oval(-23,-50,11+q*23,37+q*51,null,gold,3));
   spray(-17,-53,106,22,a+.06);
  });
 }else if(id===1){
  for(let j=0;j<3;j++){
   const age=a+.39*(2-j),k=S((age+.43)/.42),out=S(age/.43);
   const angle=[-.61,.04,.55][j];
   at(0,-52,angle,1,()=>{
    const reach=[158,177,88][j];
    const dx=reach*(1-k)-40*out,dy=5*(1-k);
    if(!front)silk(u=>[dx+(reach-dx)*u,dy-6*sin(PI*u)],5,out,k);
    else fade(k*(1-out),()=>{
     rock(dx,dy,age*5,1.96);
     for(let n=-1;n<=1;n++)gem(dx+4,dy+n*10,-1.54+n*.47,9,40+7*cos(n*3));
     spark(dx-22,dy,.5,1.4);
    });
   });
   if(front)spray(0,-52,90,13,age+.05);
  }
 }else if(id===2){
  const grow=S((a+.18)/.22);
  if(!front){
   const seam=u=>[92-184*u,4*sin(u*24)+3*cos(u*39)];
   brush(seam,6,deep,0,f);silk(seam,2,0,f);
  }
  for(let j=-3;j<=3;j++){
   if(front!==(abs(j)%2===1))continue;
   const k=S((a+.19-abs(j)*.035)/.2)*(1-q);
   gem(j*19,4,-.23+j*.16,14*k,(153-30*abs(j))*k);
  }
  if(front)for(let j=0;j<13;j++)rock(92*cos(5*j)*grow,-(19+j*5)*sin(PI*S((a+.13)/.67)),j+5*q,.55*grow*live);
 }else if(id===3){
  const close=S((a+.52)/.49);
  if(!front)fade(live,()=>ripple(0,1,89*f,2));
  else pair(()=>{
   at(58,-1,0,1,()=>{
    c.scale(1,S((t-.14)/.72));
    path('M-18 0L-13 -81H14L19 0Z',wash(-81,81,'#907260',deep),gold,1.6);
    path('M-12 -72H12V-95H-12Z',deep,gold);
    for(let j=-1;j<=1;j++)path('M'+j*7+' -74v-17',null,ink,3);
    path('M-28 -97Q-11 -96 0 -113Q12 -96 28 -97L17 -91H-17Z',deep,gold,1.8);
    path('M-23 -75H23L15 -69H-15Z',ink,light);
    for(let j=0;j<3;j++)path('M-15 '+(-15*j-9)+'h30',null,ink,1.5);
    glyph('守',0,-48,19,light);
   });
   for(let j=0;j<3;j++)at(47-18.5*j*close,-4,0,close,()=>{
    path('M-13 0V-35H-6V-29H5V-35H13V0Z',deep,gold);
    path('M-12 -17H12M0 -17V0',null,ink);
   });
  });
 }else if(id===4){
  // First .70 s form the mirror. Counter playback resumes from that point.
  const X=arena.px-tx,H=arena.py-ty-51,k=S(t/.66);
  const guarding=arena.persistent;
  if(front){
   at(-54,-54,-.09,k*(guarding?1:1-q*.7),()=>{
    c.scale(guarding?1:1+.21*exp(-abs(t-1.07)*12),1);
    path('M0 -61L21 -35L24 29L0 62L-22 32L-20 -36Z',wash(-60,120,white,ink,deep,ink),gold,2);
    path('M0 -54L14 -29L15 23L0 48L-13 26L-14 -27Z',deep,light,1.5);
    path('M-13 -14L14 -29V-13L-13 3ZM-13 9L14 -6V0L-13 14Z',ink);
    spark(-11,-31,.25,1.35);
   });
   if(!guarding){
    const send=S((t-.73)/.34),back=S((t-1.07)/.37);
    const incoming=u=>[X+29+(-83-X)*u,H-27+24*u];
    const reflected=u=>[-54+(X+54)*u,-54+(H+54)*u+22*sin(PI*u)];
    silk(incoming,3,back,send,gold);
    silk(reflected,5,q,back);
    spark(...reflected(back),1.3,send*live*2);
    spray(X,H,82,15,a+.06);
   }
  }
 }else if(id===5){
  const knit=S((a+.72)/.62);
  if(!front){
   for(let j=0;j<14;j++){
    const v=S((t-.035*j)/.98),b=2.4*j;
    rock(92*cos(b)*(1-v),-4-42*v-abs(sin(8*j))*87*sin(PI*v),b+5*v,(.48+.32*cos(j))*sin(PI*v));
   }
  }else{
   fade(1-q,()=>at(0,y-36,0,open,()=>{
    rock(0,0,0,2.24);
    const crack=u=>[6*sin(u*15),-22+44*u];
    silk(crack,2.3,knit,1);
    pair(()=>at(0,-15,.17*sin(t*5),knit,()=>{
     path('M0 0Q-3 -32 32 -32Q29 -5 0 0Z',wash(-32,32,light,ink,deep),gold);
     path('M0 0Q10 -17 26 -27',null,light,1.5);
    }));
   }));
   for(let j=-1;j<=1;j++){
    const v=S((a+.29-.1*j)/.69);
    at(j*35,-55-72*v,0,sin(PI*v),()=>path('M-3 -11H3V-3H11V3H3V11H-3V3H-11V-3H-3Z',light,ink));
   }
  }
 }else if(id===6){
  const crest=S(t/.98),harden=S((a+.54)/.58);
  if(!front)fade(1-harden,()=>oval(0,0,82*crest,16*crest,'#2abbe8a9',light));
  else pair(()=>{
   fade(1-harden,()=>at(0,3,0,crest,()=>{
    path('M0 0Q60 -8 63 -73Q60 -105 22 -77Q40 -111 68 -95Q98 -74 80 -34Q64 9 0 0Z',wash(-100,102,light,ink,deep),light,1.7);
    silk(u=>[20+57*sin(2.6*u),-86*u],2);
    for(let j=0;j<7;j++)oval(51+18*sin(t*6+j),-76-27*cos(6*t+j*2),2,4,light);
   }));
   for(let j=0;j<5;j++){
    const b=.29+j*.49;
    at(64*sin(b),-52+54*cos(b),-b,harden,()=>{
     path('M-22 1L-11 -13L14 -12L24 -3L14 10L-9 12Z',wash(-13,25,ink,deep),light,1.4);
     path('M-15 0Q-6 -9 0 -3T15 -2',null,ink,2);
    });
   }
  });
 }else if(id===7){
  const close=S((a+.91)/.66),stamp=S((a+.28)/.27);
  if(!front)gem(0,6,0,57*close,154*close);
  else{
   pair(()=>at(0,-53,0,close,()=>{
    path('M0 -96L53 -56L47 34L0 61Z','#718df235',light,1.4);
    path('M0 -96L32 -47L47 34L22 14L31 -42Z',ink+'8c',light);
    gem(41,49,.27,10,73);
   }));
   at(0,-51+58*(stamp-1),.08,stamp,()=>{
    path('M-14 -38H14V37L0 30L-14 37Z','#9f2435',gold,2);
    path('M-10 -22H10M-10 19H10M-6 -28H6M-6 25H6',null,gold,1.7);
    glyph('封',0,-1,23,white);
   });
   spray(0,-51,83,15,a+.06);
  }
 }else if(id===8){
  const lift=S(t/.84),fall=S((a+.3)/.31)**2;
  if(!front){
   for(let j=0;j<3;j++)ripple(0,-3-(1-fall)*(34*j+12)*lift,80-12*j,2);
  }else{
   for(let j=0;j<9;j++){
    const dx=cos(j*2.4)*78,h=-lift*(75+72*abs(sin(j*7))),cy=h*(1-fall)-6;
    fade(fall*live,()=>silk(u=>[dx,h+(cy-h)*u],2));
    rock(dx,cy,j+2*lift+q,live*(.67+.47*abs(sin(j*5))));
   }
   fade(lift*live,()=>pair(()=>at(52,-119+76*fall,0,1,()=>{
    path('M-12 -19L0 -6L12 -19L0 5ZM-12 -4L0 9L12 -4L0 19Z',gold,light);
   })));
   spray(0,-4,98,18,a+.03);
  }
 }else if(id===9){
  const spin=S(t/.77),cx=85*(1-f)+q*32;
  for(let j=0;j<3;j++){
   const R=spin*(39+23*j),b=t*(8-j)+2*j;
   const arc=u=>[cx+(R+7*sin(17*u+t*5))*cos(T*u+b),-8-39*j+R*.23*sin(T*u+b)-39*u];
   for(let n=0;n<10;n++){
    const u=(n+.27*sin(n*19+j))/10,r=T*u+b;
    if((sin(r)>0)!==front)continue;
    const [xx,yy]=arc(u);
    at(xx+24*q*cos(r),yy-32*q,r*2+t,spin*live*(.74+.39*sin(7*n+4*j)),()=>{
     path('M-4 0L0 -14L5 3L0 9Z',ink,light);
     path('M0 -13L4 2L0 4Z',white);
    });
    brush(arc,1.3,ink,u,u+.09);
    brush(arc,.8,white,u,u+.06);
    spark(xx+12*sin(13*n),yy+14*cos(n*7),r,.45);
   }
  }
 }else if(id===10){
  const pulse=exp(-abs(a+.44)*15)+flash,flare=S((a+.61)/.6);
  if(!front)fade(live,()=>mist(0,-68,116*flare,'#ff4e349f'));
  else at(0,-64+y+19*q,0,open*(1-.42*q),()=>{
   for(let j=0;j<6;j++)at(0,0,T*j/6+t*.34,1,()=>{
    at(0,-30-17*flare+14*q,0,1,()=>{
     path('M0 -22L13 -1L8 13L0 7L-8 13L-13 -1Z',wash(-22,35,gold,deep),gold,1.4);
     path('M0 -15L4 -3L0 3L-4 -3Z',ink,light);
    });
   });
   mist(0,0,41+32*pulse,'#ff913bdb');
   oval(0,0,24+5*pulse,24+5*pulse,deep,gold,2);
   at(0,0,0,.9+.25*pulse+.07*sin(6*t),()=>{
    path('M0 21Q-23 14 -13 -10L-8 -1Q4 -13 0 -23Q23 -3 12 13Z',wash(-23,44,light,ink,gold));
    path('M0 15Q-9 10 1 -6Q0 3 6 4Q11 9 0 15Z',white);
   });
  });
 }else if(id===11){
  const rise=S(t/.87),split=S((a+.19)/.51);
  if(!front)fade(rise*(1-split),()=>mist(0,-76,122,'#ffae34db'));
  else{
   at(0,-81-88*(1-rise),0,open,()=>{
    // Separate pieces meet along matching fractures until the seal breaks.
    const pieces=['M-36 -55L0 -77L36 -55L16 -27L-3 -35L-21 -19L-36 -29Z',
     'M-36 -29L-21 -19L-3 -35L-10 1L-36 22Z',
     'M-3 -35L16 -27L36 -55V-3L11 14L-10 1Z',
     'M-36 22L-10 1L11 14L2 40L-36 58Z',
     'M11 14L36 -3V58L2 40Z','M-36 58L2 40L36 58V69H-36Z'];
    pieces.forEach((d,j)=>{
     const b=[-1.6,-2.8,-.4,2.6,.6,1.6][j];
     at(73*cos(b)*split,44*sin(b)*split+36*split*split,(j%2?1:-1)*split,1-.69*split,()=>{
      path(d,wash(-70,142,'#946441',deep,'#322335'),gold,1+2*flash);
     });
    });
    fade(1-split,()=>{glyph('永',0,-22,29,light);glyph('恆',0,17,29,light)});
    mist(0,0,79*flash,'#fff0bdfd');
   });
   for(let j=0;j<22;j++)rock(99*cos(7*j)*split,-68+63*sin(9*j)*split+35*q,6*q+j,split*live*.82);
   spray(0,-71,119,21,a+.04);
  }
 }
 if(front&&![3,4,6,7,10,11].includes(id))mist(0,id===8?-5:-49,51,light+Math.round(flash*137).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20),counterAt:index===4 ? .70 : undefined
}]));
root.PixelEternalArt={ids,cues,route:id=>routes.get(id)};
})(window);
