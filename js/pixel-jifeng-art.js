(function(root){
'use strict';
const cues=[["護法真君","windsealstep",1.06],["狂戰真君","galecharge",0.91],["影殺真君","nightflicker",0.76],["道法真君","talismansail",1.17],["鐵壁真君","rampartstride",1.04],["劍仙真君","swordskate",1.09],["鏈甲真君","gustswing",1.13],["靈智真君","astralpace",1.21],["雲霄真君","cloudtread",0.99]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-7.2, -8.4, -9.3, -8.6, -8.4, -9.5, -5.9, -8.0, -7.2];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const step=S((a+.4)/.42)*(1-S((a-.12)/.54));
 const hop=Math.sin(Math.PI*S((a+.45)/.85));
 const x=[79,119,142,76,83,86,94,83,101][id]*step;
 const lift=[11,4,8,33,3,22,39,27,59][id]*hop*unit;
 const dx=Math.min(gap*.65,(x+(id===2?-31*Math.sin(2*Math.PI*step):0))*unit);
 const frame=a>-.43&&a<.31?2:0;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx,lift,flip:1,frame,sword};
}
const palette=[
 ['#edffcc','#52f2c5','#15453a'],['#fff2b0','#ff764b','#712336'],['#ffedff','#c693ff','#422776'],
 ['#fff2c9','#59e8db','#196465'],['#fff2bc','#f7b65f','#5e3642'],['#f1ffff','#68ceff','#233572'],
 ['#ffefcd','#ff9c5c','#532642'],['#fff5be','#a7aaff','#443792'],['#fffce9','#84eeff','#1c5889']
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
  c.fillStyle=wash(0,arena.height,'#0b1e32de','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist(sx,sy-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(sx,sy);
 c.globalAlpha=alpha;
 const x=arena.px-sx,feet=arena.py-sy;
 const lift=S((a+.53)/.54),flow=1-S((a-.11)/.56),gold='#ffe7a4';
 const dt=arena.counterAge??-1,dodged=arena.dodged;
 function feather(X,Y,r,k){
  at(X,Y,r,k,()=>{
   path('M0 1Q-10 -12 -5 -21L-1 -17L-4 -26L0 -43Q13 -27 4 -15L2 -13L8 -15Q8 -5 0 1Z',wash(-43,44,white,ink,deep),light,.9);
   path('M0 7V-35',null,white);
  });
 }
 function edict(X,Y,r,k){
  at(X,Y,r,k,()=>{
   path('M-11 -22H11V23L0 19L-11 23Z',wash(-22,45,light,gold,'#f09547'),white);
   path('M-7 -16H7M0 -19V-12L6 -8H-5L0 -4V12L6 6M-6 3L-3 9M-6 15H6',null,'#993541',1.9);
  });
 }
 function puff(X,Y,r,k){
  at(X,Y,r,k,()=>{
   path('M-55 6Q-27 5 -26 -5Q-24 -17 -11 -12C-6 -35 27 -25 19 -9Q34 -18 39 -1L56 3Q7 16 -55 6Z',wash(-26,36,white,ink,deep),light,1.3);
   path('M-23 1Q-6 3 -4 -9Q3 -23 12 -10Q15 -1 6 -3M18 -3Q28 -8 34 0',null,white,1.6);
  });
 }
 function ring(X,Y,k){
  at(X,Y,0,k,()=>{
   c.scale(1,.41);oval(0,0,33,33,deep+'b5',ink,3);
   for(let j=0;j<6;j++)at(0,0,j*PI/3+t*2,1,()=>{
    path('M-10 -21L0 -29L10 -21M-6 -17H6',null,light,2);
   });
   spark(0,0,0,1.44);
  });
 }
 function gust(curve,w,col=ink){
  brush(curve,w*1.9,col+'48');brush(curve,w,col);brush(curve,w*.39,light);
 }
 fade(flow*S((a+.58)/.33),()=>{
  if(!front){
   mist(x,feet-43,78,ink+'6b');
   for(let j=0;j<7;j++){
    const v=(t*1.72+j*.19)%1;
    brush(u=>[x-43+106*v-115*u,feet-7-11*j+6*sin(u*3+j)],.85,ink+'b0');
   }
  }
  if(id===0){
   if(!front)for(let j=0;j<3;j++){
    const k=S((t-.14-j*.22)/.32);
    ring(-46+59*j,8-5*j,k*(.77+j*.15));
    silk(u=>[-48+j*59+27*sin(PI*u),4-j*5-u*(61-9*j)],1.5,0,k);
   }
   else pairTrail();
  }else if(id===1){
   if(!front){
    for(let j=0;j<4;j++){
     const curve=u=>[x-12-(71+j*19)*u,feet-63+17*j+15*sin(u*5+t*8+j*.6)-u*15];
     gust(curve,8-j*1.24);
    }
    for(let j=0;j<12;j++){
     const v=(t*1.81+j*.23)%1;
     at(x-16-137*v,2-39*sin(v*PI)*(j%3+1)/3,t*5+j,1-v,()=>path('M-8 3L-2 -6L7 -2L4 5Z',deep,ink));
    }
   }else gust(u=>[x+29-136*u,7-28*(1-u)**4],3);
  }else if(id===2){
   if(!front){

    for(let j=3;j>=1;j--){
     const X=x-j*51*lift,Y=feet+12*sin(j*3.86);
     fade(.58-.115*j,()=>{
      c.globalCompositeOperation='lighter';
      root.PixelBattleMotion.sprite(c,'shadow',2,X,Y,100);
     });
     gust(u=>[X-36+59*u,Y-1-77*u],2);
    }
   }else{
    gust(u=>[x-165+191*u,12-85*u],2.3);
    gust(u=>[x-162+181*u,-76+70*u],1.2);
   }
  }else if(id===3){
   if(!front)for(let j=0;j<5;j++){
    const v=(j/5+t*.41)%1;
    edict(x+16-169*v,feet+3-95*v*v+18*sin(v*6),1.57-2.7*v,.97-.48*v);
    gust(u=>[x+10-152*u,feet+11-97*u*u+17*sin(6*u+j*.15)],1.2);
   }
   else silk(u=>[x+5+61*sin(4*u),feet+8-63*u],2);
  }else if(id===4){
   if(!front){
    for(let j=0;j<3;j++)at(x-23-32*j,-41,0,1,()=>{
     path('M-38 -52L10 0L-38 52L-8 2Z',ink+'83',light,1.2);
     path('M-26 -48L21 0L-26 48',null,ink,3);
    });
   }else at(x+34,-46,-.17,1,()=>{
    path('M-10 -44Q39 -1 -8 47Q10 -6 -10 -44Z',wash(-43,84,light,ink,deep),light,2);
    silk(u=>[-6+31*sin(PI*u),-57+111*u],2.2);
   });
  }else if(id===5){
   if(!front)for(let j=0;j<3;j++)gust(u=>[x-29-(100+16*j)*u,feet+4+18*sin(PI*u+j*.41)-43*u*u],3-j*.68);
   else at(x,feet+3,-.1,1,()=>{
    path('M-49 -4H43L90 0L43 6H-49V14L-58 4H-88V-4H-58L-49 -14Z',wash(-8,16,white,ink,deep),gold,1.6);
    path('M-46 0L82 0L44 4H-46Z',white);
    path('M-56 -8V9M-87 0H-61',null,gold,3);spark(71,0,1.57,1.6);
   });
  }else if(id===6){
   if(!front){
    const rope=u=>[x+19-(85+77*lift)*u,feet-50-48*u+44*sin(PI*u)];
    gust(rope,3.6);
    for(let j=0;j<15;j++){
     const v=j/15,[X,Y]=rope(v);
     oval(X,Y,8,4,null,deep,4,.4-1.12*cos(v*PI));
     oval(X,Y,8,4,null,light,1.65,.4-1.12*cos(v*PI));
    }
    at(...rope(1),-.42,1,()=>path('M9 7Q-26 7 -11 -21Q-10 -7 15 -11Z',ink,gold));
   }else for(let j=0;j<2;j++)silk(u=>[x-127+163*u,feet+4+19*sin(u*6+t*5+j*.62)],2.3);
  }else if(id===7){
   if(!front){
    const points=[[-74,-72],[-44,-31],[-4,-52],[13,0],[48,-7],[78,-28],[124,-42]];
    points.forEach(([X,Y],j)=>{
     const k=S((t-.12-j*.126)/.234);
     if(j){const [U,V]=points[j-1];silk(u=>[U+(X-U)*u,V+(Y-V)*u],1.4,0,k)}
     mist(X,Y,18*k,ink);spark(X,Y,.14,k*(1+j%2*.68),gold);
    });
    oval(19,-26,117,27,null,ink+'be',1.3,-.33);
   }else spark(x,feet,.2,1.67,gold);
  }else{
   if(!front){
    for(let j=0;j<3;j++)puff(-49+67*j,-2-25*j,-.13,.72+.18*j);
    for(let j=0;j<6;j++){
     const v=(j/6+t*.52)%1;feather(x-12-158*v,feet-18-52*sin(v*PI),-1.3+2*v,.88-.47*v);
    }
   }else gust(u=>[x+34-201*u,feet+3+61*u-12*sin(u*10)],2);
  }
  if(front)spray(x,feet,85,17,a+.051,light);
 });
 function pairTrail(){
  for(let j=0;j<2;j++)gust(u=>[x+24-132*u,feet-3+16*sin(5*u+j*.65)-35*u],2.2);
 }
 if(front&&a>=0&&dt<0)fade(S(a/.15),()=>{
  for(let j=0;j<2;j++){
   const b=t*5+j*PI;
   silk(u=>[x+39*cos(b+u*2.67),feet+9*sin(b+u*2.67)-u*12],1.64);
  }
  feather(x-33,feet-4,-1.06,.45);
 });
 if(front&&dt>=0&&dt<.47)fade(1-S(dt/.47),()=>{
  if(dodged){
   for(let j=0;j<4;j++)gust(u=>[x+11+92*u,feet-17*j-23*sin(PI*u+j)],2);
   spray(0,-31,89,21,dt+.066);
  }else{
   mist(0,-42,61,'#ff6036');spark(0,-42,.42,2.65);
  }
 });
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/ji-feng-bu/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelJifengArt={route:key=>routes.get(key)};
})(window);
