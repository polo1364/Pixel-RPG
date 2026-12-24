(function(root){
'use strict';
const cues=[["護法真君","sunmirror",1.28],["狂戰真君","lionedict",1.12],["影殺真君","nightthief",1.03],["道法真君","silkwhisk",1.42],["鐵壁真君","runechisel",1.24],["劍仙真君","crosscut",1.17],["鏈甲真君","jadecastnet",1.36],["靈智真君","voidgourd",1.48],["雲霄真君","skysweeper",1.31]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const purgeDb=[-6.4, -7.7, -8.9, -5.0, -5.6, -6.9, -7.6, -6.5, -8.1],hitDb=[-4.8, -6.7, -5.1, -3.6, -5.0, -4.6, -4.8, -4.4, -4.5];

function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const dx=[7,47,68,21,76,105,28,4,16][id]*unit*S((a+.47)/.45)*(1-S((a-.16)/.49));
 const lift=[7,0,28,15,2,11,8,21,32][id]*unit*Math.sin(Math.PI*S((a+.64)/1.23));
 const frame=[0,3,7,8].includes(id)?(a<-.6||a>.43?0:a<-.1?4:5):a<-.45||a>.42?0:a<-.08?2:a<.22?3:2;
 const sword=a<-.3?(a>-.46?3:0):a<-.09?4:a<.12?5:a<.31?6:0;
 return {dx,lift,flip:1,frame,sword};
}
const palette=[
 ['#fff4b6','#6ff7cd','#175267'],['#fff1ac','#ff9137','#771d22'],['#fcdfff','#bb74ff','#341851'],
 ['#fff0a3','#fcab72','#145164'],['#fff3c0','#ff9758','#512d25'],['#f7ffff','#6aceff','#1f3972'],
 ['#fff5c3','#f1c16a','#5b2732'],['#ffe9ff','#e2a2ff','#4c247e'],['#edffff','#68eeda','#164655']
];

function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration;
 const open=S(t/.29),flash=exp(-abs(a)*12);

 const alpha=open;if(!alpha)return;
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
  c.fillStyle=wash(0,arena.height,'#141f34e6','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(tx,ty-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const ready=S((a+.86)/.45),strike=S((a+.36)/.36),pull=S(a/.57);
 const purge=arena.purge,black='#111327',gold='#ffdb82',jade='#8effda';
 const metal=wash(-48,96,light,ink,deep,black);
 c.translate(0,-53);
 function gem(x,y,k,color){
  at(x,y,0,k,()=>{
   mist(0,0,30,color+'9f');
   path('M0 -17L13 0L0 17L-13 0Z',black,color,2);
   path('M0 -12L8 0L0 11L-8 0Z',color);
   path('M0 -12V4L-8 0Z',white);
  });
 }
 
 fade(ready*(1-S((a-.18)/.54)),()=>{
  if(!front){
   mist(0,-7,115,ink+'52');
   for(let j=0;j<12;j++){
    const b=T*j/12+t*.78;
    spark(82*cos(b),65*sin(b)-9,b,.47+.25*sin(t*9+j),light);
   }
  }
  if(id===0&&front){
   at(-71,-21,-.28,1,()=>{
    path('M-5 28L-3 66L3 66L5 28Z',deep,gold,2);
    oval(0,0,36,41,deep,gold,3);
    oval(0,0,29,34,wash(-35,68,white,ink,deep),light,2);
    for(let j=0;j<12;j++){
     const b=T*j/12;oval(32*cos(b),37*sin(b),2,2,gold);
    }
    path('M-19 4L5 -30L15 -24L-13 17Z','#ffffffa1');
   });
   fade(strike,()=>{
    path('M-70 -21L65 -43L69 23Z',ink+'62');
    silk(u=>[-71+155*u,-21+15*u],5);
    for(let j=-1;j<=1;j++)spark(39+16*j,-9+18*j,.18,1.1);
   });
  }else if(id===1&&front){
   at(-72+strike*15,-9,0,1,()=>{
    for(let j=0;j<13;j++)at(0,0,T*j/13,1,()=>path('M-16 -22Q-20 -46 7 -60L5 -44L18 -25Z',metal,ink,1.3));
    pair(()=>{
     oval(27,-25,12,12,deep,gold,2);
     path('M0 -33L29 -21L22 10L10 30H0',deep,gold,2);
     path('M3 -9L24 -17L15 -4L7 -4Z',light);
     path('M16 8L12 26L7 9Z',white);
     oval(8,3,10,6,ink,light);
    });
    path('M-8 -1H8L0 7Z',black);
   });
   for(let j=0;j<3;j++)at(-34+strike*(38+26*j)+pull*33,0,0,1,()=>silk(u=>[21*sin(u*PI),(u-.5)*(61+23*j)],4-j*.6));
  }else if(id===2&&front){
   at(-92*(1-strike)+83*pull,-19-23*(1-strike)-32*pull,.28-.59*pull,.83,()=>{
    for(let j=0;j<6;j++)at(-26,-13,j*.16-.23+.33*sin(a*9),1-j*.059,()=>{
     path('M22 10Q-34 -15 -78 -61Q-85 -14 16 26Z',deep,ink,1.6);
    });
    path('M-81 28L-40 -1Q-22 -24 -10 -18Q8 -37 23 -17L43 -8L17 -5Q-15 23 -40 10Z',black,light,1.6);
    path('M22 -17L43 -8L18 -7Z',gold);
    spark(10,-18,0,.55);
    for(let j=0;j<4;j++)at(-20,3,j*.16+.1,1,()=>path('M17 -5Q-20 39 -64 40Q-60 20 -4 -7Z',deep,ink));
   });
  }else if(id===3&&front){
   at(-80,26,-1.16*(1-strike)+.34*pull,1,()=>{
    path('M-45 25L9 -9L17 1L-40 32Z',deep,gold,2);
    for(let j=0;j<19;j++){
     const h=j/18;
     silk(u=>[12+u*(127+19*h),-5-55*sin(u*2.87)+h*58*u-46*u*u+14*sin(6*u+t*6)*u],1.88,0,1,j%3?light:ink);
    }
    path('M4 -10L19 -17L28 0L13 6Z',gold,light,2);
   });
  }else if(id===4&&front){
   at(0,-6,.22,1,()=>{
    path('M0 44L-10 17V-37H10V17Z',metal,light,2);
    path('M-14 -34H14V-25H-14Z',gold);
    at(0,-50-16*(1-strike)+20*pull,0,1,()=>{
     path('M-104 -6H0V6H-104Z',deep,gold,2);
     path('M-35 -19L-26 -26H27L36 -17V12L26 19H-26L-35 12Z',metal,light,2);
     pair(()=>path('M17 -25V17M22 -25V17',null,gold,2));
     path('M0 -17L11 -5L0 8L-11 -5Z',deep,gold,2);
    });
   });
   if(a>=0)for(let j=0;j<7;j++)at(0,26,j*.49-1.47,1,()=>silk(u=>[0,-(16+54*pull)*u],2));
  }else if(id===5&&front){
   pair(()=>{
    silk(u=>[u*89+pull*39,-13+22*sin(u*4+t*8)*pull],1.8,0,1,'#ff684f');
    at(0,-11,.38+1.04*(1-strike)+.56*pull,1,()=>{
     path('M0 -91L8 -66V41H-8V-66Z',metal,light,1.8);
     path('M0 -91L8 -66V41H0Z',white);
     path('M-21 49L-18 37L0 41L18 37L21 49L4 47V74H-4V47Z',deep,gold,2);
    });
   });
  }else if(id===6&&front){
   at(-93*pull,-10-27*pull,.25-.9*pull,1-.65*pull,()=>{
    const r=71-30*strike;
    for(let j=0;j<8;j++){
     const b=j*T/8,x=r*cos(b),y=r*sin(b);
     for(let m=2;m<=3;m++)path('M'+x+' '+y+'L'+r*cos(b+m*T/8)+' '+r*sin(b+m*T/8),null,ink,1.45);
     at(x,y,b,1,()=>{oval(0,0,9,6,black,gold,2);oval(7,0,7,4,null,light,2)});
    }
    pair(()=>silk(u=>[-r*.72-69*u,-r*.69+72*u],1.8));
   });
  }else if(id===7&&front){
   at(-78,0,.86*strike-.24*pull,1,()=>{
    path('M-10 -54Q-9 -46 -19 -36Q-30 -22 -14 -9C-57 19 -22 50 0 47C29 48 49 11 14 -9Q31 -22 19 -36L10 -54Z',metal,gold,2);
    path('M-16 -14H16V-5H-16ZM-14 -57H14V-51H-14Z',gold);
    oval(0,16,17,17,deep,gold,2);
    path('M0 -1Q12 7 0 16T0 33A17 17 0 0 1 0 -1Z',light);
    at(26*strike,-61-25*strike,strike*1.7,1,()=>path('M-9 -8H9V7H-9Z',deep,gold,2));
   });
   for(let j=0;j<3;j++)silk(u=>[-30+112*u,-28+u*(21+48*sin(7*u+5*t+j*2.09))],2.7,0,strike);
  }else if(id===8&&front){
   at(-74,39,-.64+strike*.72,1,()=>{
    for(let j=-4;j<=4;j++)at(0,0,j*.23*ready,1,()=>{
     path('M0 0Q-26 -71 0 -121Q25 -69 0 0Z',wash(-116,114,white,ink,deep),light,1.3);
     path('M0 0V-108M0 -63L9 -78M0 -49L-9 -64',null,deep,1.3);
    });
    oval(0,0,9,9,gold,light,2);
   });
   for(let j=0;j<3;j++)silk(u=>[-66+172*u,-39+28*j+16*sin(6*u-t*7+j)],3,0,strike);
  }
  if(front){
   fade(flash*.64,()=>mist(0,-8,84,light));
   if(purge){
    const x=[67,96,83,85,0,0,-93,-36,103][id]*pull;
    const y=[-63,-22,-32,-60,22,-42,-27,-23,-39][id]*pull;
    const lift=(1-strike)*42;
    const dx=id===2?34*strike:0;
    fade(1-pull,()=>gem(x+dx,-10-lift+y,1.09-.65*pull,gold));
    spray(x+dx,y-10,78,16,a+.015,gold);
   }else if(a>=0){
    at(0,-7,id*.37,1,()=>{
     for(let j=0;j<9;j++)at(0,0,j*T/9,1,()=>silk(u=>[0,(7+u*(j%2?68:41))*(.69+pull)],3.6*(1-pull)));
    });
    mist(0,-7,47,light);
    spray(0,-7,108,21,a+.13);
   }
  }
 });
 if(front&&purge)fade(S(t/.24)*(1-S((a-.86)/.32)),()=>gem(86,-68,.74,jade));
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/qu-san-jue/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(purgeDb[index]/20),impactSound:'dungeon_'+cues[index][1]+'-hit',impactTrim:10**(hitDb[index]/20)
}]));
root.PixelQusanArt={route:key=>routes.get(key)};
})(window);
