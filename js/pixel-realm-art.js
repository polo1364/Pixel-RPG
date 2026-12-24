(function(root){
'use strict';
const ids=["boss-realm-01","boss-realm-02","boss-realm-03","boss-realm-04","boss-realm-05","boss-realm-06","boss-realm-07","boss-realm-08"];
const cues=[
 ["秘境星落","astralfall",1.26],
 ["金丹震爆","elixirshock",1.15],
 ["靈脈封鎖","meridianbind",1.32],
 ["秘法剝離","unweave",1.19],
 ["丹火侵蝕","cinnabarblight",1.09],
 ["星界屏障","siderealveil",1.39],
 ["秘境置換","realmshift",1.29],
 ["金丹裂變","elixircascade",1.51]
];
const trimDb=[-4.4,-7.8,-9,-7.1,-7.1,-5.6,-9.7,-9.4];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);

 if(id===0)y=-34*advance(1.19,.67,-.12,.59);
 if(id===1){x=22*advance(.22,.21,.09,.44);angle=.16*advance(.98,.53,-.23,.27)}
 if(id===2)x=-21*advance(1.19,.41,.01,.52);
 if(id===3){x=-58*advance(.95,.46,-.23,.3);angle=-.15*advance(.83,.47,-.28,.4)}
 if(id===4)y=-14*advance(.89,.52,-.24,.31);
 if(id===5)y=-23*advance(1.31,.93,.19,.48);
 if(id===6){alpha=1-.68*advance(.76,.62,-.01,.38);y=-17*advance(.9,.56,.02,.42)}
 if(id===7)x=13*Math.sin(t*19)*advance(.48,.29,.06,.28);
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.79,.36,.92,.51,.48,.76,.62,1.01][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#fff7d6','#7db4ff','#211b61'],['#ffffc1','#ffb320','#832532'],['#ccfffd','#49ccef','#1a315e'],
 ['#fff4bf','#e3a5ff','#552074'],['#fff09e','#ff541b','#71132d'],['#edfaff','#8bd9ff','#212568'],
 ['#fff5bd','#bb97ff','#352056'],['#fff5b6','#ff8134','#791529']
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
 const p=movement(id,t,D,Y);
 function pill(x,y,r,spin){
  at(x,y,spin,r,()=>{
   mist(0,0,2.1,'#ffae317e');
   const g=c.createRadialGradient(-.35,-.43,.03,0,0,1);
   g.addColorStop(0,white);g.addColorStop(.44,'#ffdc4d');g.addColorStop(.78,'#ec7e12');g.addColorStop(1,'#862127');
   oval(0,0,1,1,g,light,.068);
   path('M-.94 -.1Q-.52 .58 .01 .03Q.52 -.46 .97 .13M-.32 .32Q.32 .95 .86 .19',null,'#942716',.077);
   spark(-.46,-.46,.23,.045);
  });
 }
 if(id===0){
  const stars=[[-74,-141],[-47,-111],[-12,-142],[23,-122],[51,-153],[82,-138],[128,-154]];
  if(!front){
   fade(live,()=>at(23,-135,-.12,open,()=>{
    oval(0,0,129,26,'#191651e8',ink,1.6);
    oval(0,0,113,18,null,gold);
    for(let j=0;j<36;j++)spark(117*cos(j*13+t*.4),15*sin(j*7),j,.32,white);
   }));
   fade(1-S((t-.36)/.35),()=>path('M'+stars.join('L'),null,light,1.3));
  }else stars.forEach(([x,y],j)=>{
   const age=a+.071*(6-j),k=S((age+.55)/.55),tail=S((age-.04)/.41);
   const line=u=>[x*(1-u)+(j===6?0:32*sin(j*4))*u+22*sin(PI*u),y+(j===6? -39-y:-12-y)*u*u];
   const size=j===6?1.85:1;
   fade(1-tail,()=>{
    silk(line,3.6*size,max(tail,k-.63),k);
    at(...line(k),t*2.1+j,open*size,()=>{
     mist(0,0,28,'#95c5ffdc');spark(0,0,0,1.36);spark(0,0,PI/2,1.36);spark(0,0,PI/4,.81,gold);
    });
   });
   spray(...line(1),47*size,7,age+.03);
  });
 }else if(id===1){
  const k=S((a+.68)/.64),press=S((a+.28)/.26),blast=S((a+.15)/.37);
  const cx=(D-52)*(1-k),cy=-56-51*sin(k*PI);
  if(!front){
   for(let j=0;j<3;j++)fade(1-blast,()=>oval(cx,cy,(64+9*j)*(1-.79*press),17,null,j?ink:light,1.6,t*3+j*1.05));
   fade(blast*live,()=>ripple(0,-4,117*blast,3));
  }else{
   pill(cx,cy,open*(34-18*press)*(1-S(a/.12)),t*3.1);
   if(blast>0)fade(live,()=>{
    for(let j=0;j<3;j++){
     const u=S((a+.15-.041*j)/.35);
     oval(0,-53,u*108,u*93,null,j===0?gold:light,5-1.5*j);
    }
    mist(0,-53,75,'#ffd651c2');spark(0,-53,1.57,5*live);
    for(let j=0;j<19;j++){
     const b=T*j/19;
     silk(u=>[(13+u*111)*cos(b),-53+(13+u*79)*sin(b)],1.9,q,min(1,blast*2));
    }
   });
   spray(0,-53,130,28,a+.04,gold);
  }
 }else if(id===2){
  const points=[[-6,-77],[9,-49],[-6,-23]];
  if(!front){
   for(let j=0;j<3;j++){
    const k=S((a+1.02-.26*j)/.49),[x,y]=points[j];
    const flow=u=>[(D+p.x-41)*(1-u)+x*u,-64+(y+64)*u+(j-1)*41*sin(PI*u)];
    silk(flow,1.9,max(q,k-.47),k);
    spark(...flow(k),1.32,open*live*1.4);
   }
  }else{
   fade(S((t-.29)/.42),()=>{
    const vein='M-7 -89L-6 -77L9 -49L-6 -23L-11 -5M9 -49L-19 -55L-33 -38M-6 -77L21 -66L33 -39M-6 -23L17 -8';
    path(vein,null,deep,5);path(vein,null,ink,1.7);
   });
   points.forEach(([x,y],j)=>{
    const age=a+.26*(2-j),k=S((age+.14)/.14);
    at(x,y,(1-k)*2,k*(1+.37*exp(-abs(age)*11)),()=>{
     path('M0 -12L12 0L0 12L-12 0Z',deep,gold,1.5);
     path('M-6 -3H6M-6 3H6',null,light,2);
    });
    spray(x,y,36,6,age+.04);
   });
   fade(S(a/.17),()=>at(-43,-59,0,.85,()=>{
    path('M-13 -18H13V12L0 21L-13 12Z',deep,gold);glyph('緩',0,0,19,light);
   }));
  }
 }else if(id===3){
  const k=S((a+.51)/.57);
  if(!front){
   fade(1-k,()=>oval(0,-51,49,59,'#ffd47221',gold,2));
  }else{
   for(let j=0;j<3;j++){
    const age=a+.51-.105*j,v=S(age/.48),fray=S((age-.4)/.43);
    const strip=u=>[46*cos(u*PI)+v*(91+32*u),-83+31*j+16*sin(u*PI)-52*v*u+9*v*sin(9*u+t*8)];
    fade(1-fray,()=>{
     brush(strip,10,deep,fray,1);brush(strip,8,gold,fray,1);brush(strip,6,'#78366d',fray,1);
     for(let n=1;n<=5;n++)at(...strip(n/6),-.19,.67,()=>path('M0 -7L7 0L0 7L-7 0Z',light));
    });
    for(let n=0;n<10;n++){
     const [x,y]=strip(n*.1);
     at(x+fray*48*sin(n*4),y+fray*(56*cos(n*2)+34),n+fray*8,sin(PI*fray),()=>path('M-5 -6L7 -3L2 7L-6 4Z',n%2?gold:ink));
    }
   }
   fade(k*live,()=>pair(()=>at(38+q*29,-56+q*17,q*.58,1,()=>{
    path('M-11 -31L14 -19L11 9L-12 32L-4 3L-14 -5Z','#f9a34a46',light,1.6);
   })));
  }
 }else if(id===4){
  const k=S((a+.48)/.48);
  if(!front){
   fade(live,()=>at(D-66,-67,0,open,()=>{
    pair(()=>path('M15 -1Q47 -23 33 6L18 15L15 27H8Z',deep,gold,2));
    path('M-23 -8H23Q38 21 0 22Q-38 21 -23 -8',wash(-8,31,ink,deep),gold,2);
    oval(0,-9,23,7,deep,light);oval(0,-9,18,4,ink);
    glyph('丹',0,7,18,gold);
   }));
  }else{
   const fire=u=>[(D-66)*(1-u),-76+32*u-58*sin(PI*u)];
   fade(live,()=>{
    silk(fire,5,max(q,k-.39),k);
    pill(...fire(k),9*open,2*t);
   });
   fade(S((a+.11)/.2),()=>{
    for(let j=-2;j<=2;j++){
     const v=(t*1.43+j*.23)%1;
     const x=j*13+3*sin(t*8+j),y=-14-17*cos(j*3+t*4)-29*v;
     at(x,y,.2*sin(t*11+j),(.59+.56*live)*(.79+.45*sin(t*13+j*7)),()=>{
      path('M0 6Q-22 0 -11 -28L-6 -16Q5 -28 -2 -48Q16 -33 9 -15L16 -23Q17 0 0 6',wash(-48,54,'#ae1427',ink,light),ink);
      path('M0 4Q-8 0 2 -22Q3 -6 7 -9Q10 1 0 4',white);
     });
     spark(x,y-36*v,t,.49,ink);
    }
   });
  }
 }else if(id===5){
  const k=S((a+1.14)/1.1),cy=-56;
  if(!front){
   mist(0,cy,102,'#374fe3ad');
   oval(0,cy,84*k,84*k,'#3957a93a',ink,2);
   for(let j=0;j<31;j++)spark(73*cos(j*5+t*.2),cy+65*sin(j*7)*sin(j*5+t*.2),t,k*(.15+.25*sin(t*5+j)**2));
  }
  for(let j=0;j<3;j++){
   const ring=u=>{
    const b=T*u+j*2.2+t*.63,r=b+.29;
    return [84*cos(r)*k,cy+30*sin(r)*k,sin(r)>0];
   };
   at(0,cy,j*PI/3-.37,1,()=>{
    for(let n=0;n<48;n++){
     const [x,y,near]=ring(n/48),[h,v]=ring((n+1)/48);
     if(near!==front||n/48>k)continue;
     path('M'+x+' '+(y-cy)+'L'+h+' '+(v-cy),null,j===0?gold:'#a2faffca',1.4);
     if(n%8===0)spark(x,y-cy,t,.88*k,j?white:gold);
    }
   });
  }
  if(front){
   fade(k,()=>pair(()=>at(67,-57,.19,.88,()=>{
    path('M0 -33L12 -6L4 25L-6 12L-9 -9Z','#364792cb',gold,1.5);
    spark(0,-6,t,1.2);
   })));
   spray(0,cy,99,14,a+.12);
  }
 }else if(id===6){
  const k=S((a+.67)/.68),close=S((a-.08)/.54);
  for(const side of [-1,1]){
   const x=side*71*cos(PI*k),y=-54+side*42*sin(PI*k);
   if((side===1)!==front)continue;
   at(x,y,side*.14,open*(1-close),()=>{
    c.scale(.88-.27*sin(PI*k),1);
    oval(0,0,32,65,side>0?'#482c6ae6':'#154c72ed',side>0?gold:ink,3);
    oval(0,0,26,57,null,light,1.4);
    if(side>0){
     oval(0,-9,12,12,gold);
     for(let j=0;j<8;j++)at(0,-9,j*PI/4,1,()=>path('M-2 -15L0 -23L2 -15Z',light));
    }else path('M5 -29Q-12 -9 13 3Q-16 8 -15 -11Q-14 -26 5 -29',light);
    for(let j=-1;j<=1;j++)brush(u=>[38*u-19,24+j*7+3*sin(u*7+t*7)],1.2,light);
   });
  }
  if(front)at(0,-54,0,open*live,()=>{
   for(let j=0;j<24;j++)at(0,0,T*j/24,1,()=>path('M0 -61V-54',null,j<24-4*k?light:'#776487',j%3?1.5:3));
   at(0,0,2.5-2.8*k,1,()=>path('M-3 6L0 -49L3 6Z',gold,light));
   oval(0,0,5,5,deep,gold,2);
   for(let j=0;j<3;j++)at(-21+21*j,-33,0,k,()=>path('M7 -7L0 0L7 7L-3 7L-11 0L-3 -7Z',light));
  });
 }else if(id===7){
  const split=S((t-.37)/.29),fork=S((t-.71)/.26);
  if(!front){
   for(let j=0;j<4;j++){
    const age=a+.099*(3-j),v=S((age+.06)/.29);
    const x=33*cos(j*PI/2+.48),y=-51+34*sin(j*PI/2+.48);
    fade(v*(1-S((age-.02)/.35)),()=>{
     mist(x,y,55,'#ff6221df');
     for(let n=0;n<7;n++)at(x,y,n*T/7+j,1,()=>path('M-4 0L0 -'+(49*v)+'L4 0Z',n%2?gold:ink));
    });
   }
  }else{
   const start=D-54;
   if(t<.37)pill(start,-67,24*open,t*3);
   for(let j=0;j<4;j++){
    if(t<.37||t<.71&&j%2)continue;
    const side=j<2?-1:1,age=a+.099*(3-j),k=S((age+.26)/.26);
    const line=u=>[start-74*split-37*fork+(33*cos(j*PI/2+.48)-start+74*split+37*fork)*u,
     -67+side*(38*split+(j%2?26:-26)*fork)*(1-u)+u*(16+34*sin(j*PI/2+.48))];
    silk(line,2.8,max(0,k-.57),k);
    if(t>.71)fade(1-k,()=>brush(u=>[start-74-37*fork*u,-67+side*(38+(j%2?26:-26)*fork*u)],1.4,gold));
    if(age<.05)pill(...line(k),(24-6*split-7*fork)*(1-S((age+.06)/.11)),j+t*5);
    spray(...line(1),60,10,age+.03);
   }
  }
 }
 if(front)mist(0,-51,40,light+Math.round(flash*124).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelRealmArt={ids,cues,route:id=>routes.get(id)};
})(window);
