(function(root){
'use strict';
const cues=[["護法真君","aegisrebound",1.19],["狂戰真君","axereversal",1.31],["影殺真君","ricochetshade",1.04],["道法真君","yieldingpalm",1.42],["鐵壁真君","recoilknuckle",1.25],["劍仙真君","ripostemoon",1.12],["鏈甲真君","pendulumstar",1.39],["靈智真君","astralbow",1.46],["雲霄真君","galeunwind",1.27]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-12.5, -12.4, -10.3, -11.1, -11.1, -12.4, -11.7, -11.5, -12.5];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const dx=step(id,a)*unit;
 const lift=[0,19,14,6,0,9,11,16,29][id]*unit*Math.sin(Math.PI*S((a+.64)/1.23));
 const frame=[3,7,8].includes(id)?(a<-.6||a>.43?0:a<-.1?4:5):a<-.45||a>.42?0:a<-.08?2:a<.22?3:2;
 const sword=a<-.3?(a>-.46?3:0):a<-.09?4:a<.12?5:a<.31?6:0;
 return {dx,lift,flip:1,frame,sword};
}
const palette=[
 ['#fff4b6','#6ff7cd','#175267'],['#fff1ac','#ff5b31','#771d22'],['#fcdfff','#bb74ff','#341851'],
 ['#fff0a3','#ff724b','#145164'],['#fff3c0','#ff9758','#512d25'],['#f7ffff','#6aceff','#1f3972'],
 ['#fff5c3','#e98864','#5b2732'],['#ffe9ff','#e2a2ff','#4c247e'],['#edffff','#80f8ad','#164655']
];

function step(id,a){
 const S=PixelSpiritArt.smoothStep;
 return -16*S((a+.91)/.35)*(1-S((a+.48)/.29))+[8,128,85,18,127,124,26,0,38][id]*S((a+.44)/.43)*(1-S((a-.12)/.53));
}
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration;
 const open=S(t/.29),flash=exp(-abs(a)*12);

 const alpha=open*(1-S((t-2.74)/.06));if(!alpha)return;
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
  c.globalAlpha*=1-S((a-.14)/.48);
  c.fillStyle=wash(0,arena.height,'#151326db','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist(sx,sy-51,97,ink+'8e');
  mist(tx,ty-48,86,ink+'43');
 }
 c.translate(sx,sy-52);
 c.globalAlpha=alpha;
const gap=-D,dy=-Y,load=S((a+.94)/.48),launch=S((a+.42)/.42),out=S(a/.43);
 const x=step(id,a),y=-[0,19,14,6,0,9,11,16,29][id]*sin(PI*S((a+.64)/1.23));
 const dark='#161628',gold='#ffdb8a',metal=wash(-40,80,light,ink,deep,dark);
 const power=arena.counterCapped?1.18:1;
 const travel=38+(gap-38)*launch;
 function streak(X,H,r,k){
  at(X,H,r,k,()=>{
   path('M-96 0L-40 -6L-46 -14L0 0L-46 14L-40 6Z',metal,light,1.4);
   path('M-80 0L-26 -2L0 0L-26 3Z',light);
  });
 }
 fade((1-S((a+.22)/.39))*S(t/.2),()=>{
  if(!front){
   mist(x,y,79,'#ed5e4499');
   for(let j=-1;j<=1;j++)silk(u=>[x+12+(1-u)*74,y+j*18+10*sin(u*3.14+j)],3,0,1,'#e05f46');
  }else{
   for(let j=0;j<3;j++){
    const b=t*6+j*T/3;
    silk(u=>[x+38+(1-load)*34*cos(b+u*2),y+7+44*(1-load)*sin(b+u*2)],2.7,0,1,'#ff9161');
   }
  }
 });
 fade(S((a+.91)/.34)*(1-S((a-.13)/.47)),()=>{
  if(!front){
   mist(travel,dy*launch,97,ink+'85');
   if(id===1||id===4||id===5){
    for(let j=-1;j<2;j++)silk(u=>[x+27-127*u*launch,y+j*13+18*u*sin(u*4+j)],3.3);
   }
  }
  if(id===0&&front){
   at(x+42,y,-.14+.23*launch,1,()=>{
    path('M0 -54L30 -36L26 13L0 52L-27 14L-31 -35Z',metal,light,2);
    path('M0 -44L21 -29L18 11L0 39L-18 11L-21 -29Z',deep,gold,1.6);
    path('M0 -24L14 -6L0 18L-14 -6Z',ink,light,1.4);
    spark(0,-5,0,1.31);
   });
   for(let j=-1;j<=1;j++){
    const v=S((a+.46-j*.066)/.46);
    const end=50+(gap-50)*v+out*38;
    fade(v*4,()=>{silk(u=>[49+(end-49)*u,j*(11+34*sin(u*2.8))+dy*v*u],2.6);
     streak(end,j*20+dy*v,-j*.23,.84)});
   }
  }else if(id===1){
   if(!front){
    for(let j=0;j<3;j++)silk(u=>[x+35+110*cos(-2.87+u*3.43),y+9+(78-j*13)*sin(-2.87+u*3.43)],6-j,0,launch);
   }else{
    at(x+26,y+12,-2.49+2.33*launch+.22*out,.86+.11*launch,()=>{
     path('M-19 -4H92V5H-19Z',deep,gold,2);
     path('M66 -33L82 -58L97 -24L121 -32Q156 12 112 56Q98 29 56 34L75 6Z',metal,light,2);
     path('M120 -29Q138 9 108 46L112 56Q156 12 120 -29Z',light);
     path('M76 -8L90 -18L105 -5L94 12L78 9Z',deep,gold,2);
    });
   }
  }else if(id===2&&front){
   for(let j=-1;j<=1;j++){
    const v=S((a+.43-j*.08)/.43);
    const bend=j*50;
    const curve=u=>[28+(gap-28)*u,dy*u+bend*(1-abs(2*u-1))];
    silk(curve,3.1,0,v);
    const [X,H]=curve(v);
    at(X+out*31,H+j*11,-j*.59,1,()=>{
     path('M-74 0L-45 -7L-54 -19L10 0L-54 14L-43 5Z',metal,light,1.6);
     path('M-45 0H9L-29 6Z',white);
     oval(-68,0,6,6,null,ink,2);
    });
   }
  }else if(id===3&&front){
   at(x+44,y,-T*load+launch*PI,1,()=>{
    oval(0,0,36,36,dark,gold,2);
    path('M0 -35A35 35 0 0 0 0 35A17.5 17.5 0 0 0 0 0A17.5 17.5 0 0 1 0 -35Z',ink);
    oval(0,17,5,5,dark);oval(0,-17,5,5,light);
   });
   for(const sign of [-1,1])silk(u=>[x+76+(travel-x-76)*u,dy*u+sign*29*sin(5.6*u+t*3)],5,0,launch);
   at(travel,dy*launch,-.19,.32+.74*launch,()=>{
    path('M-24 43L-28 22L-47 -4Q-47 -17 -36 -12L-22 -1L-26 -40Q-22 -51 -14 -42L-9 -15L-11 -55Q-4 -65 2 -54L4 -16L7 -48Q14 -59 19 -46L17 -11L24 -33Q32 -39 34 -28L29 13L18 42Z',metal,light,2);
    for(let j=0;j<8;j++)at(0,10,j*PI/4,1,()=>path('M-6 -17H6M-6 -21H6',null,gold,1.6));
    spark(0,10,.1,1.05);
   });
  }else if(id===4&&front){
   const tip=travel-19+out*20;
   for(let j=0;j<5;j++)at(x+26+(tip-x-26)*j/5,4,0,1,()=>path('M-13 -24L4 -19L9 0L4 19L-13 24L-8 0Z',metal,light,1.3));
   at(tip,dy*launch,0,1,()=>{
    path('M-27 -28L10 -34L39 -20L42 17L14 34L-27 25Z',deep,gold,2);
    for(let j=0;j<4;j++)at(26,-22+j*15,0,1,()=>path('M-16 -7H7L15 -1L10 6H-14Z',metal,light,1.4));
    path('M-21 -16L12 -11L2 4L-22 1Z',ink,light,1.7);
   });
   if(a>=0)oval(gap+23*out,dy,12+20*out,49+16*out,null,ink,2);
  }else if(id===5&&front){
   const v=S((a+.29)/.29);
   at(x+23,y+11,0.32-.77*v-.43*out,1,()=>{
    path('M-14 -4H18V4H-14Z',deep,gold,2);
    path('M17 -21L24 -5L151 0L24 6L17 21Z',metal,light,1.5);
    path('M24 0H148L23 5Z',white);
   });
   for(let j=0;j<2;j++)silk(u=>[x+29+126*sin(u*2.48)-16*j,y+53-140*u],j?2:9,0,v);
  }else if(id===6&&front){
   const end=34+(gap-34)*launch+out*19;
   const H=dy*launch-63*sin(launch*PI)+out*24;
   const curve=u=>[x+17+(end-x-17)*u,5+(H-5)*u-25*sin(PI*u)];
   for(let j=0;j<13;j++){
    const u=j/13,[X,V]=curve(u),[Q,W]=curve(u+.01);
    oval(X,V,11,4.4,dark,light,2,Math.atan2(W-V,Q-X));
   }
   at(end,H,t*5,1,()=>{
    for(let j=0;j<9;j++)at(0,0,j*T/9,1,()=>path('M-7 -25L0 -47L7 -25Z',ink,light));
    oval(0,0,31,31,metal,gold,2);
    oval(0,0,19,19,deep,light,2);
    path('M0 -16L13 0L0 16L-13 0Z',ink,gold);
   });
  }else if(id===7&&front){
   at(57,y,0,1,()=>{
    const notch=-49*load*(1-launch);
    silk(u=>[-23+53*sin(u*PI),-66+132*u],4);
    path('M-23 -66L'+notch+' 0L-23 66',null,light,1.6);
    for(let j=0;j<7;j++)spark(-23+53*sin(j*PI/6),-66+22*j,0,.78);
   });
   const end=134-31*load+(gap-103)*launch+out*43;
   silk(u=>[16+(end-16)*u,y+(dy-y)*launch*u],2.7);
   at(end,dy*launch+y*(1-launch),0,1,()=>{
    for(let j=0;j<5;j++)spark(-24*j,6*sin(j*4+t*11),0,.8);
    path('M-76 0L-28 -6L-44 -21L13 0L-44 21L-28 6Z',metal,light,2);
    spark(-15,0,.17,2);
   });
  }else if(id===8&&front){
   for(let j=0;j<5;j++){
    const v=j/5;
    oval(34+v*(travel-34),y*(1-v),14,47-31*v,null,ink,1.8,-.22);
   }
   for(const sign of [-1,1])silk(u=>[18+(travel+25-18)*u,y*(1-u)+dy*u+sign*(51-43*u)*sin(u*11+t*13)],5.7);
   streak(travel+28,dy*launch,0,.87);
  }
  if(front&&a>=0){
   fade(flash*.74,()=>mist(gap,dy,78*power,light));
   spray(gap,dy,109*power,17,a+.076);
   at(gap,dy,id*.61,power*(1-out),()=>spark(0,0,.41,3.6));
  }
 });
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/jie-shi-fan-ji/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelJieshiArt={route:key=>routes.get(key)};
})(window);
