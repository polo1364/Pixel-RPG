(function(root){
'use strict';
const cues=[["護法真君","heartcompass",1.23],["狂戰真君","tigerbreath",1.05],["影殺真君","eclipsesight",0.94],["道法真君","celestalscript",1.39],["鐵壁真君","silentpeak",1.28],["劍仙真君","swordmind",1.18],["鏈甲真君","beadfocus",1.31],["靈智真君","stardipper",1.46],["雲霄真君","stillplume",1.16]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-3.2, -4.8, -7.6, -4.8, -5.6, -5.7, -6.7, -8.0, -6.5];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const lift=[6,0,7,11,0,6,3,17,14][id]*unit*Math.sin(Math.PI*S((a+.64)/1.23));
 const frame=a<-.6||a>.43?0:a<-.1?4:5;
 const sword=a>-.46&&a<.42?3:0;
 return {dx:0,lift,flip:1,frame,sword};
}
const palette=[
 ['#fff0af','#4de4c6','#0e4543'],['#fff0a5','#f9803f','#502131'],['#f9e2ff','#c391ff','#2b1146'],
 ['#fff0b2','#ffc564','#713326'],['#fff1c2','#80cbbc','#183448'],['#f1ffff','#89cfff','#1d3875'],
 ['#fff6bf','#ffc878','#654135'],['#fff3cd','#acacff','#342367'],['#fffbe2','#91faff','#1b4e76']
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
  c.fillStyle=wash(0,arena.height,'#130e29ed','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist(sx,sy-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(sx,sy);
 c.globalAlpha=alpha;
 const dt=arena.counterAge??-1;
 const lift=sy-arena.py;
 const x=arena.px-sx;
 const gather=S(t/duration),lock=S((a+.38)/.41),fadeOut=S((a-.15)/.58);
 const gold='#ffe598',dark='#171333',rx=tx-sx,ry=ty-sy-53;
 const focus=S((a+.13)/.15)*(1-S(dt/.12));
 function jewel(X,Y,k,b=0){
  at(X,Y,b,k,()=>{
   path('M0 -14L9 0L0 14L-9 0Z',deep,light,1.2);
   path('M0 -12L6 0L0 10Z',ink);
   spark(0,0,0,.68);
  });
 }
 function sphere(X,Y,r,col=ink){
  mist(X,Y,r*2.6,col+'aa');
  oval(X,Y,r,r,wash(Y-r,2*r,light,col,deep),light,.96);
  oval(X-.3*r,Y-.39*r,r*.22,r*.16,white);
 }
 function iris(X,Y,r,h){
  at(X,Y,0,r,()=>{
   c.scale(1,.06+.94*h);
   path('M-42 0Q0 -39 42 0Q0 39 -42 0Z',dark,light,1.8);
   oval(0,0,16,16,wash(-16,32,light,ink,deep),ink);
   path('M0 -15Q-10 0 0 15Q10 0 0 -15Z',dark);
   spark(5,-6,0,.62,white);
  });
 }
 function sword(X,Y,b,k){
  at(X,Y,b,k,()=>{
   path('M0 -66L6 -43L4 7L17 0L13 10L3 13L3 37H-3L-3 13L-13 10L-17 0L-4 7L-6 -43Z',wash(-66,99,white,ink,deep),light,1.4);
   path('M0 -58L0 5L-4 -10Z',white);
   jewel(0,8,.43);spark(0,-56,0,.91);
  });
 }
 function plume(X,Y,b,k){
  at(X,Y,b,k,()=>{
   path('M0 22Q-21 3 -16 -19L-9 -12L-16 -28Q-15 -50 3 -69Q21 -42 14 -21L6 -12L14 -15Q14 11 0 22Z',wash(-69,91,white,ink,deep),light,1.42);
   path('M-3 40Q-1 13 3 -61',null,white,2);
   for(let j=0;j<5;j++)path('M0 '+(14-j*12)+'l-11 -16M1 '+(9-j*12)+'l11 -13',null,light,.76);
  });
 }
 // Gathering phase. Each emblem settles into a small mark before the next attack.
 fade(1-fadeOut,()=>{
  at(0,-55-lift,0,.6+.4*gather,()=>{
   if(!front){
    mist(0,-12,108,ink+'73');
    for(let j=0;j<11;j++){
     const b=j*2.4+id,v=(t*.79+j*.72)%1,r=95-78*v;
     spark(r*cos(b),r*.68*sin(b)-13,b,.61*sin(PI*v),light);
    }
   }
   if(id===0){
    if(!front)at(0,-4,3.2*(1-gather),1,()=>{
     oval(0,0,78,78,deep+'88',gold,2);
     for(const r of [72,53,47])oval(0,0,r,r,null,ink,1.3);
     for(let j=0;j<32;j++)at(0,0,j*T/32,1,()=>{
      if(j%4===0)jewel(0,-62,.91);
      else path('M0 -70V-60',null,light,1.3);
     });
    });
    if(front)at(0,-3,1.57-3.8*(1-lock),1,()=>{
     path('M0 -96L8 -42L0 -52L-8 -42Z',ink,gold,1.36);
     spark(0,-88,0,1.3);
    });
   }else if(id===1&&!front){
    at(0,-36,0,1,()=>{
     path('M-73 -20Q-94 -67 -44 -43Q0 -58 44 -43Q94 -67 73 -20L89 -2L68 1L81 18L52 17L35 38L0 55L-35 38L-52 17L-81 18L-68 1L-89 -2L-73 -20Z',wash(-55,100,deep,dark,ink),ink,2);
     pair(()=>{
      path('M69 -45L50 -36L65 -25Z M20 -37L43 -22L35 -19Z M83 -1L52 8L65 10L35 24L58 2Z',ink);
      at(50,-13,-.23,1,()=>iris(0,0,.63,lock));
      path('M0 -43H21L3 -38V-34H16L3 -30V-26H21L0 -22Z',gold);
     });
    });
   }else if(id===2){
    if(!front){
     oval(0,-13,66,66,dark,ink,2);
     path('M-50 -55A66 66 0 1 0 59 16Q-56 58 -50 -55Z',ink+'9e');
     for(let j=0;j<3;j++)at(0,-13,j*T/3+t*.83,1,()=>silk(u=>[74*cos(u*1.67),74*sin(u*1.67)],1.9));
    }else iris(0,-63,1.06,lock);
   }else if(id===3){
    if(!front)pair(()=>at(30+34*gather,0,.11,1,()=>{
     for(let j=-2;j<=2;j++){
      const k=S((t-.07*(j+2))/.52);
      at(j*12,abs(j)*3,0,k,()=>{
       path('M-5 -59H5V52H-5Z',wash(-59,111,ink,deep,dark,ink),gold);
       for(let m=0;m<6;m++)path('M-3 '+(m*12-39)+'h6l-4 5v3',null,gold,.93);
      });
     }
     for(const y of [-46,39])path('M-30 '+y+'h60',null,light,2);
    }));
    if(front)at(0,-66,0,lock,()=>{
     oval(0,0,25,25,deep,gold,1.7);
     c.font='bold 33px serif';c.fillStyle=light;c.textAlign='center';c.fillText('神',0,11);
    });
   }else if(id===4){
    if(!front){
     for(let j=-3;j<=3;j++)at(j*25,19,0,(1.19-.21*abs(j))*gather,()=>{
      path('M-55 0L-26 -46L-24 -39L0 -92L19 -56L21 -60L49 0Z',wash(-92,92,light,ink,deep),light);
      path('M0 -91L-10 -46L0 -54L-14 -17L6 -41L30 -2H48L19 -54Z',deep);
      path('M0 -90L-7 -66L0 -71L12 -62Z',white);
     });
     spark(0,-88,0,1.76*lock,gold);
    }else{
     for(let j=0;j<4;j++)brush(u=>[-93+186*u,21+j*8+sin(13*u+t*6)*(1-lock)*7],1.7,ink);
     pair(()=>path('M27 25L46 43L70 25L52 28L42 35Z',ink+'67'));
    }
   }else if(id===5){
    if(!front)for(let j=-2;j<=2;j++){
     if(j)fade(1-.72*lock,()=>sword(j*(46-27*lock),-13,j*.32*(1-lock),.87));
    }
    if(front)sword(57-9*lock,-8,-.16+.21*lock,1.18);
   }else if(id===6){
    for(let j=0;j<2;j++)for(let m=0;m<15;m++){
     const b=m*T/15+(j?1:-1)*t*1.3;
     if(front!==(sin(b)>.73))continue;
     at(0,0,j?.65:-.65,1,()=>sphere(74*cos(b),40*sin(b),m%3===0?7:4,m%3===0?gold:ink));
    }
    if(front)jewel(0,-63,1.18*lock);
   }else if(id===7&&!front){
    const stars=[[-81,-19],[-67,-53],[-32,-60],[0,-82],[22,-46],[65,-44],[80,-78]];
    oval(0,-10,88,64,deep+'59',ink+'8a',1);
    stars.forEach(([X,Y],j)=>{
     const k=S((t-.14*j)/.37);
     if(j){const [U,V]=stars[j-1];silk(u=>[U+(X-U)*u,V+(Y-V)*u],1.36,0,k)}
     mist(X,Y,21*k,ink);spark(X,Y,.1,k*(j===6?1.94:1.06),gold);
    });
   }else if(id===8){
    if(!front)for(let j=0;j<5;j++)silk(u=>[-96+191*u,27-23*j+(1-lock)*13*sin(10*u+t*4)],1.3);
    if(front){
     plume(58,-11,1.36*(1-lock)+.28,.98);
     spark(44,26,0,1.15*lock,gold);
    }
   }
  });
 });
 if(front)fade(focus,()=>{
  const radius=66-17*lock-17*S((dt+.3)/.3);
  at(rx,ry,0,1,()=>{
   for(let j=0;j<4;j++)at(0,0,j*PI/2+.71*(1-lock),1,()=>{
    path('M-9 -'+radius+'l9 6l9 -6',null,light,2);
    silk(u=>[radius*sin(u*.71+.4),-radius*cos(u*.71+.4)],1.08);
   });
  });
  fade(fadeOut,()=>{
   const h=-119-lift+2*sin(t*5);
   jewel(x,h,.75,0);
   at(x,h,0,1,()=>pair(()=>silk(u=>[22*u,-7*u*u],1.3)));
  });
 });
 if(front&&dt>=0&&dt<.41){
  const crit=arena.critical;
  fade(1-S(dt/.35),()=>{
   mist(rx,ry,crit?89:50,crit?'#ffb453':ink);
   for(let j=0;j<(crit?8:4);j++)at(rx,ry,j*T/(crit?8:4)+.43,1,()=>brush(u=>[0,-9-u*(crit?72:42)],2.4,crit?gold:light));
  });
  spray(rx,ry,108,crit?25:11,dt+.06,crit?gold:ink);
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/ning-shen-jue/'+key,{
 index,paint,heroPose,aim:true,sound:'dungeon_'+cues[index][1]+'-cast',strike:'dungeon_'+cues[index][1]+'-strike',hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelNingshenArt={route:key=>routes.get(key)};
})(window);
