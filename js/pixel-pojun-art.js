(function(root){
'use strict';
const cues=[["護法真君","jadephalanx",1.11],["狂戰真君","emberbreaker",1.24],["影殺真君","nightpin",0.93],["道法真君","dualscript",1.31],["鐵壁真君","bastionedge",1.18],["劍仙真君","swordcascade",1.36],["鏈甲真君","chaintalon",1.27],["靈智真君","dipperpoint",1.41],["雲霄真君","cloudcrescent",1.22]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-14.7, -16.1, -16.2, -13.7, -16.0, -14.5, -15.4, -13.5, -15.2];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.42)/.41)*(1-S((a-.13)/.48));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(63*unit,gap*.23):Math.max(0,gap-[121,102,0,227,172,215,198,234,130][id]*unit);
 const lift=[0,62,0,8,0,18,0,14,56][id]*unit*Math.sin(Math.PI*S((a+.69)/(id===1 ? .68 : 1.12)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.355?0:cast?(a<-.15?4:5):a<-.075?2:a<.185?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap?-1:1,frame,sword};
}
const palette=[
 ['#e3ffdd','#44f8d3','#074752'],['#fff0ac','#ff6922','#68152a'],['#ffddff','#cf78ff','#241138'],
 ['#f6ffdf','#77e3c8','#103c42'],['#fff3b6','#ebb44d','#462d26'],['#f3fbff','#79caff','#1e3262'],
 ['#e4fffb','#4ee3ff','#173560'],['#fff6cd','#9aaaff','#20205a'],['#ffffff','#a0edff','#285583']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);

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
 c.globalAlpha=alpha;
 const live=1-q;

 const gold='#ffc97c';
 function glyph(mark,x,y,size,col){
  c.font='bold '+size+'px serif';c.textAlign='center';c.fillStyle=col;
  c.fillText(mark,x,y+size*.34);
 }
 // Local origin at the target's feet. All variants resolve one strike.
 function blade(cx,cy,r,size,w=1){
  at(cx,cy,r,size,()=>{
   c.scale(1,w);
   path('M-25 -3H-2V3H-25L-32 0Z',deep,gold,1.6);
   path('M0 -7L72 -6L100 0L72 6L0 7Z',wash(-7,14,light,ink,deep),white,1.3);
   path('M4 0L97 0L13 4Z',light);
   path('M9 -17L-4 -7L-7 0L-4 7L9 17L4 6L16 0L4 -6Z',deep,gold,1.8);
   path('M-3 0L4 -4L12 0L4 4Z',white);
  });
 }
 if(id===0){
  const rush=S((a+.39)/.38),cx=-182+106*rush;
  if(!front){
   for(let j=0;j<6;j++){
    const b=T*j/6;
    at(cx+17*cos(b),-53+42*sin(b),0,open*live,()=>{
     c.scale(.53,1);
     path('M0 -25L22 -13V13L0 25L-22 13V-13Z','#0b736ea6',ink,2);
     path('M0 -16L13 -8V8L0 16L-13 8V-8Z',null,light);
    });
   }
  }else fade(live,()=>{
   for(let j=-1;j<=1;j++)silk(u=>[cx-109*u,-53+j*16*u],2,0,rush);
   blade(cx,-52,-.05,open*1.13);
   spark(5,-56,0,flash*2.7);
   spray(-9,-54,83,18,a+.06);
  });
 }else if(id===1){
  const fall=S((a+.36)/.47),cut=S((a+.11)/.34);
  const edge=u=>[-78+112*cos(-.95+1.57*u),-57+112*sin(-.95+1.57*u)];
  if(!front){
   brush(edge,23,'#c5291677',q,fall);silk(edge,9,q,fall);
   for(let n=-1;n<=1;n++)silk(u=>[-12+120*u,3+u*n*19+3*sin(31*u)],3,q,cut);
  }else fade(live,()=>{
   at(-78,-57,-.95+1.57*fall,open,()=>{
    for(let j=0;j<7;j++)at(17+j*12,-9,.53,.63+.14*sin(j+t*17),()=>{
     path('M-8 1Q-12 -12 -4 -19L-3 -10Q7 -29 3 -43Q24 -11 7 1Z',wash(-43,44,deep,ink,light));
    });
    blade(0,0,0,1.12,1.9);
   });
   spray(8,-6,124,27,a+.08);
  });
 }else if(id===2){
  const blink=S((a+.21)/.21);
  if(!front){
   for(let j=-1;j<=1;j++){
    const ribbon=u=>[D+(70-D)*u,-40+16*j+19*sin(u*PI*1.4+j*.55)];
    brush(ribbon,10,deep,q,blink);silk(ribbon,1.7,q,blink);
   }
  }else{
   fade(blink*live,()=>at(0,-52,-.91,1,()=>{
    const scar=u=>[172*u-86,5*sin(PI*u)];
    brush(scar,10,deep);silk(scar,4);
    for(let j=-2;j<=2;j++)at(j*25,1,0,1,()=>{
     path('M-13 -27L5 0L14 23L2 9Z',ink,light);
    });
    spark(0,0,t,flash*2.7);
   }));
  }
 }else if(id===3){
  const drop=S((a+.48)/.53);
  if(!front){
   at(0,-5,0,open,()=>{
    c.scale(1,.27);
    for(let n=0;n<8;n++)at(0,0,t+n*PI/4,1,()=>{
     for(let j=0;j<3;j++)path('M-13 '+(-68-7*j)+'h'+((n>>j)&1?'10m6 0h10':'26'),null,light,4);
    });
    oval(0,0,58,58,null,ink,2);
   });
  }else fade(live,()=>{
   for(const side of [-1,1]){
    const k=S((t-.13)/.72);
    at(side*(33+55*(1-k))-32*drop,-121+23*(1-k)+24*drop,side*((1-k)*1.32+.31),open*(1-.42*drop),()=>{
     path('M-11 -29H11V26L0 20L-11 28Z',side===1?deep:light,gold,1.7);
     glyph(side===1?'陰':'陽',0,0,18,side===1?white:deep);
    });
   }
   at(-74+62*drop,-127+52*drop,1.07,S((t-.63)/.28),()=>{
    blade(0,0,0,1.11,1.44);
    for(let n=0;n<4;n++)path('M'+(21+15*n)+' -5l5 5l-5 5',null,deep,1.8);
   });
   spray(2,-37,86,18,a+.08);
  });
 }else if(id===4){
  const shove=S((a+.6)/.62),split=S((a+.09)/.4);
  if(!front)for(let j=0;j<7;j++){
   const k=S((a+.61-.07*j)/.24);
   at(-170+27*j,-1,-.4,k*live,()=>{
    path('M-10 0L-6 -23L1 -39L10 -15L9 0Z',wash(-39,39,light,ink,deep),gold);
   });
  }
  else fade(live,()=>{
   pair(()=>at(14+43*split,-3,split*.9,1,()=>{
    for(let j=0;j<2;j++)at(18*j,0,0,open,()=>{
     path('M-6 0V-74L0 -89L6 -74V0Z',wash(-89,89,gold,'#302239',deep),gold,1.5);
    });
    path('M-10 -25H28M-10 -58H28',null,ink,5);
   }));
   blade(-165+96*shove,-26,-.16,open*1.15,1.48);
   spray(0,-32,84,21,a+.08);
  });
 }else if(id===5){
  const merge=S((a+.42)/.45);
  if(!front){
   for(let j=-3;j<=3;j++){
    const v=S((a+.7-.053*abs(j))/.71),bend=(1-v)*j;
    const flight=u=>[-236+236*u,-83+31*u+(21+11*sin(PI*u))*j*(1-u)];
    silk(flight,2.4,max(0,v-.58)+.58*q,v);
    fade(1-merge,()=>blade(-198+91*v,-77+25*v+22*bend,-.18*bend,.61*open));
   }
  }else fade(live,()=>{
   blade(-150+103*merge,-52,0,merge*1.19);
   spark(0,-52,0,2.4*flash);
   spray(0,-52,94,19,a+.05);
  });
 }else if(id===6){
  const cast=S((a+.9)/.68),pull=S((a+.19)/.37);
  const cx=-159+226*cast-117*pull,cy=-58-56*sin(PI*cast)+28*pull;
  const chain=u=>[-156+(cx+156)*u,-54+(cy+54)*u-61*sin(PI*u)*(1-.55*pull)];
  if(!front){
   for(let n=0;n<24;n++){
    const u=n/24,[xx,yy]=chain(u),[X,H]=chain(u+.02);
    at(xx,yy,Math.atan2(H-yy,X-xx),open*live*cast,()=>{
     oval(0,0,7,n%2?2:4,null,deep,4);oval(0,0,7,n%2?2:4,null,light,1.75);
    });
   }
  }else fade(live,()=>{
   const slice=u=>[68-147*u,-78+54*u+11*sin(PI*u)];
   silk(slice,4,q,pull);
   blade(cx,cy,PI*.93*cast,open*.83);
   spray(-9,-51,79,15,a+.02);
  });
 }else if(id===7){
  const pulse=S((a+.44)/.45),form=S(t/.82);
  if(!front){
   for(let j=0;j<12;j++){
    const b=j*2.4;
    spark(-97+109*cos(b),-84+54*sin(b),b+t,.58*open*live);
   }
  }else fade(live,()=>at(-171+48*pulse,-115+32*pulse,.23,1,()=>{
   const nodes=[[-34,0],[0,0],[-8,-31],[29,0],[-8,31],[0,0],[61,-11],[122,-7],[164,0],[122,7],[61,11],[0,0]];
   for(let j=1;j<nodes.length;j++){
    const [xx,yy]=nodes[j-1],[X,H]=nodes[j];
    const k=S((form*12-j+1)/1.8);
    silk(u=>[xx+(X-xx)*u,yy+(H-yy)*u],1.7,0,k);
    spark(xx,yy,t*.45,k*(.68+.49*cos(t*8+j)),gold);
   }
   silk(u=>[-34+198*u,0],4,0,pulse);
   spark(-34+198*pulse,0,0,2);
  }));
 }else if(id===8){
  const sweep=S((a+.49)/.59);
  const arc=u=>[-140+223*u,-111+50*u+58*sin(PI*u)];
  if(!front){
   for(let j=0;j<4;j++)fade(live,()=>at(-165+58*j+51*q,-17-12*j,0,open,()=>{
    brush(u=>[77*u,10*sin(T*u)],6,'#d7ffff6a');
    silk(u=>[17*u*cos(T*u),13*u*sin(T*u)],1.8);
   }));
   fade(open*live,()=>at(0,-74,-.34,1,()=>{
    path('M-16 -76A76 76 0 1 1 -52 54A69 69 0 1 0 -16 -76',wash(-76,152,white,ink,'#639aaa42'));
   }));
  }else fade(live,()=>{
   brush(arc,13,'#92e7ff80',q,sweep);silk(arc,5,q,sweep);
   const v=.66*sweep;
   blade(...arc(v),.68-1.15*sweep,.75*open);
   spray(0,-38,88,15,a+.04);
  });
 }
 if(front)mist(0,-48,43,light+Math.round(flash*130).toString(16).padStart(2,'0'));
 c.restore();
}

const routes=new Map(classes.map((key,index)=>['shared/po-jun-jian-jue/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelPojunArt={route:key=>routes.get(key)};
})(window);
