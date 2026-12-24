(function(root){
'use strict';
const cues=[["護法真君","sixfoldvault",1.49],["狂戰真君","eclipsecleaver",1.28],["影殺真君","voidfeathers",1.19],["道法真君","scrollcosmos",1.63],["鐵壁真君","heavenfold",1.54],["劍仙真君","myriadone",1.41],["鏈甲真君","cosmicshackle",1.52],["靈智真君","singularstar",1.69],["雲霄真君","cloudconflux",1.46]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-9.2, -9.5, -6.5, -6.4, -8.6, -9.0, -6.2, -9.3, -9.5];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const dx=step(id,a)*unit;
 const lift=[10,26,13,18,0,24,7,28,35][id]*unit*Math.sin(Math.PI*S((a+.64)/1.23));
 const frame=[0,2,3,4,6,7,8].includes(id)?(a<-.6||a>.43?0:a<-.1?4:5):a<-.45||a>.42?0:a<-.08?2:a<.22?3:2;
 const sword=a<-.3?(a>-.46?3:0):a<-.09?4:a<.12?5:a<.31?6:0;
 return {dx,lift,flip:1,frame,sword};
}
const palette=[
 ['#fff4b6','#6ff7cd','#175267'],['#fff1ac','#ff5b31','#771d22'],['#fcdfff','#bb74ff','#341851'],
 ['#fff0a3','#63e6d1','#145164'],['#fff3c0','#f5b75a','#512d25'],['#f7ffff','#6aceff','#1f3972'],
 ['#fff5c3','#ee88ad','#5b2732'],['#ffe9ff','#e2a2ff','#4c247e'],['#edffff','#75ecff','#164655']
];

function step(id,a){
 const S=PixelSpiritArt.smoothStep;
 return [0,76,42,0,16,27,18,0,9][id]*S((a+.51)/.5)*(1-S((a-.12)/.45));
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
  c.fillStyle=wash(0,arena.height,'#0f0a29ed','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(tx,ty-48,86,ink+'43');
 }
 c.translate(tx,ty-57);
 c.globalAlpha=alpha;
const count=min(3,arena.unityCount??0),power=1+count*.055;
 const rise=S((a+1.06)/.48),fold=S((a+.42)/.45),snap=S((a+.12)/.15),release=S(a/.61);
 const night='#0d0b23',gold='#ffdf94',metal=wash(-40,76,light,ink,deep,night);
 function star(x,y,k){
  mist(x,y,19*k,ink+'ba');spark(x,y,.19,k,light);spark(x,y,.97,k*.53);
 }
 function voidEye(r){
  oval(0,0,r,r,night,ink,2);
  oval(0,0,r*.87,r*.87,null,light,1.1);
 }
 function sword(n){
  path('M0 0L-7 -22L-5 -68L0 -74L5 -68L7 -22Z',metal,light,1.3);
  path('M0 0L0 -70L6 -22Z',light);
  path('M-17 -77L-4 -73V-90H4V-73L17 -77L9 -66H-9Z',deep,gold,1.6);
  star(0,-89,n);
 }
 if(!front){
  fade(S(t/.29)*(1-release),()=>{
   for(let j=0;j<34;j++){
    const b=j*2.4+.55*t,r=(28+(j*91%128))*(1-.92*fold);
    spark(r*cos(b),r*.52*sin(b)-8,b+1.57,.16+.34*(j%5)/4,light);
   }
  });
 }
 if(front){
  for(let j=0;j<count;j++){
   const v=S((a+1.08-j*.116)/.76),b=j*T/3+2*t;
   fade(S(t/.2)*(1-S((a+.15)/.17)),()=>{
    const curve=u=>[(D+step(id,a)+46*cos(b))*(1-u),Y*(1-u)+40*sin(b)*(1-u)-48*sin(u*PI+j*.51)];
    const [x,y]=curve(v);
    silk(curve,2.7,max(0,v-.32),v);
    star(x,y,1.17);
   });
  }
 }
 fade(rise*(1-release),()=>{
  if(!front)mist(0,-8,109,ink+'64');
  if(!front&&id!==3&&id!==4)voidEye(48*(1-fold)+9);
  if(!front)return;
  if(id===0){
   for(let j=0;j<6;j++)at(0,-7,T*j/6-1.27*(1-fold),1,()=>{
    at(0,-39-13*(1-fold)+33*snap,0,1-.61*snap,()=>{
     path('M0 -25L23 -13L20 7L0 27L-20 7L-23 -13Z',metal,light,1.6);
     path('M0 -17L15 -9L10 6L0 15L-10 6L-15 -9Z',deep,gold,1.5);
     star(0,-1,.72);
    });
   });
  }else if(id===1){
   pair(()=>{
    at(55*(1-fold),-12,0,1,()=>oval(0,0,43,43,'#220f24',ink,2));
    at(0,0,1.28*(1-fold),1-snap*.58,()=>{
     path('M-2 -55L28 -52L34 -31L65 -45Q90 4 49 38Q44 12 16 11L0 24Z',metal,light,1.8);
     path('M63 -40Q76 -4 47 29L49 38Q90 4 65 -45Z',light);
     path('M18 -33L31 -14L13 -3Z',deep,gold);
    });
   });
   path('M-4 -36H4V56H-4Z',deep,gold,2);
   star(0,-54,.96);
  }else if(id===2){
   for(let j=0;j<11;j++)at(0,0,T*j/11+t*3,1,()=>{
    at(0,-17-31*(1-fold),-.74,1-.9*snap,()=>{
     path('M0 13Q-22 -8 5 -51L9 -28L5 -21L11 -23Q11 -5 0 13Z',metal,ink,1.6);
     path('M0 13L4 -37',null,light,1.1);
    });
   });
  }else if(id===3){
   const w=86-16*fold-66*snap;
   at(0,-6,.06-.16*fold,1,()=>{
    c.save();c.beginPath();c.rect(-w,-47,2*w,94);c.clip();
    c.fillStyle=wash(-47,94,'#dca670','#fff1bf','#93c9b7');c.fillRect(-w,-47,w*2,94);
    oval(28,-23,13,13,'#c34e33');
    for(let j=0;j<3;j++)at((1-fold)*(j%2?39:-42),j*13,0,1,()=>{
     path('M-140 19L-96 -11L-87 2L-66 -24L-56 -16L-38 -39L-10 -6L8 -14L26 9L71 -19L89 -6L140 -19V48H-140Z',['#77a899','#3b7776','#163d4a'][j]);
    });
    for(let j=0;j<4;j++)silk(u=>[-84+166*u,21+6*j+2*sin(11*u+t*4)],1.18);
    c.restore();
    pair(()=>at(w,0,0,1,()=>{
     path('M0 -59V59',null,deep,11);path('M-1 -47V47',null,gold,5);
    }));
   });
  }else if(id===4){
   pair(()=>at(58*(1-fold),0,0,1,()=>{
    path('M0 -66H51V52H0Z',metal,gold,2);
    path('M7 -57H44V43H7Z',night,ink,2);
    for(let k=0;k<4;k++)path('M10 '+(-49+k*26)+'h31',null,ink,2);
    oval(18,-7,10,10,deep,gold,2);oval(18,4,8,11,null,gold,3);
    path('M-5 -72H58L52 -63H0Z',deep,light,2);
   }));
   silk(u=>[0,-73+123*u],3+3*fold);
  }else if(id===5){
   for(let j=-4;j<=4;j++)at(0,14,j*(.44-.416*snap),.92,()=>{
    at(0,-23*(1-fold),0,1,()=>sword(.57));
   });
  }else if(id===6){
   for(let j=0;j<4;j++)at(0,-9,j*PI/2+.73,1,()=>{
    for(let m=0;m<6;m++)at(17+13*m+15*(1-fold),0,0,1,()=>{
     oval(0,0,11,5.4,night,ink,2.7);path('M-6 0H6',null,light,1.6);
    });
    at(18+26*(1-fold),0,0,1,()=>path('M-7 -15Q-19 0 -7 15L10 18L5 7Q0 0 5 -7L10 -18Z',deep,gold,2));
   });
   voidEye(17+19*(1-fold));
  }else if(id===7){
   at(0,-7,-.41,1,()=>{
    c.scale(1,.61);
    for(let j=0;j<5;j++){
     const spiral=u=>{
      const r=(12+95*u)*(1-.9*snap),b=4.35*u+t*3.7+T*j/5;
      return [r*cos(b),r*sin(b)];
     };
     silk(spiral,5.3);
     for(let m=1;m<12;m++){
      const [x,y]=spiral(m/12);
      star(x,y,m%3 ? .37 : .91);
     }
    }
    voidEye(23-16*snap);
   });
  }else{
   for(let sign of [-1,1])at(0,-8,sign<0?PI:0,1,()=>{
    const bottom=43-40*snap;
    for(let j=0;j<5;j++){
     const r=79-j*12;
     const yy=bottom*(1-j*.18);
     silk(u=>[r*cos(u*4.4+t*6+j),yy+10*sin(u*4.4+t*6+j)],3.6);
    }
    for(let j=0;j<6;j++){
     const b=j*T/6+t*3;
     at(59*cos(b),bottom+6*sin(b),.08*sin(b),.73+.24*sin(b),()=>{
      path('M-33 4Q-44 -6 -26 -7Q-18 -24 -4 -11C4 -29 28 -14 22 -4Q35 -7 39 4Q20 12 -33 4Z',deep,light,1.3);
      path('M-24 1Q-18 -10 -9 -4C2 3 10 -7 4 -9Q-3 -11 -1 -6M6 3Q14 -5 25 1',null,ink,2);
     });
    }
   });
  }
 });
 if(front){
  fade(S((a+.3)/.29)*(1-release),()=>{
   mist(0,0,68*power,light+'ad');
   at(0,0,0,power*(1-release),()=>{
    if(id===0){voidEye(27);for(let j=0;j<6;j++)at(0,0,T*j/6,1,()=>path("M-9 -20L0 -30L9 -20Z",deep,gold,1.3));path('M-20 0H20',null,gold,5)}
    if(id===1)silk(u=>[-56+109*u,44-131*u],9);
    if(id===2)at(47,24,-1,1.31,()=>sword(.88));
    if(id===3)silk(u=>[-73+146*u,11-18*u+4*sin(6*u)],7,0,1,'#162433');
    if(id===4)path('M0 -82L-7 -26L2 -11L-8 12L5 31L0 54',null,light,5);
    if(id===5)at(0,39,0,1.41,()=>sword(.86));
    if(id===6){oval(0,0,27,27,null,gold,5);star(0,0,1.83)}
    if(id===7){star(0,0,4.6);silk(u=>[165*u-83,0],3)}
    if(id===8)path('M4 -82L-18 -29L5 -31L-16 12L4 9L-6 50L27 -10L8 -7L29 -56L12 -46Z',white,ink,2);
   });
  });
  spray(0,0,106*power,17,a+.023);
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/tai-xu-gui-yi/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelTaixuArt={route:key=>routes.get(key)};
})(window);
