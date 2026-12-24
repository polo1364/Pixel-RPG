(function(root){
'use strict';
const cues=[["護法真君","jadebreach",1.27],["狂戰真君","magmarift",1.36],["影殺真君","silentfault",1.02],["道法真君","edictpeak",1.49],["鐵壁真君","bedrocklift",1.32],["劍仙真君","skydivide",1.43],["鏈甲真君","chainravine",1.51],["靈智真君","starquarry",1.56],["雲霄真君","mistcrest",1.28]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-15.2, -18.9, -15.7, -16.1, -16.2, -15.8, -14.6, -13.6, -16.2];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.56)/.55)*(1-S((a-.19)/.63));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(60*unit,gap*.26):Math.max(0,gap-[138,114,0,221,132,225,215,228,102][id]*unit);
 const lift=[5,66,0,27,0,29,0,21,68][id]*unit*Math.sin(Math.PI*S((a+.74)/(id===1 ? .73 : 1.34)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.29?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap+4*unit?-1:1,frame,sword};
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
 // The break opens at contact, then gravity takes over.
 const grow=S(t/.81),impact=S((a+.055)/.17),fall=S((a+.04)/.67);
 const gap=18*impact+19*fall;
 function debris(n,base,reach){
  if(a<-.03||fall===1)return;
  for(let j=0;j<n;j++){
   const r=j*2.4,u=S((a+.03-j%4*.016)/.63);
   at(sin(r)*(9+reach*u),base-abs(cos(j*8))*69*sin(PI*u)+43*u*u,r+5*u,(1-u)*(.46+j%4*.18),()=>{
    path('M-9 0L-3 -10L8 -7L6 4L-4 7Z',deep,ink,1.2);
    path('M-9 0L-3 -10L8 -7L1 -2Z',light);
   });
  }
 }
 function cliff(side,dx,dy,angle,size){
  at(dx,dy,angle,size,()=>{
   c.scale(side,1);
   path('M0 0L-5 -36L7 -65L0 -89L9 -143L31 -112L34 -83L50 -95L63 -49L88 -24L95 0Z',wash(-143,144,ink,deep,'#11152b'),ink,1.5);
   path('M9 -143L31 -112L34 -83L23 -109L19 -104L12 -122L0 -89Z',light);
   path('M50 -95L63 -49L56 -57L52 -78L45 -67L34 -83Z',light);
   path('M10 -97L19 -71L13 -31L23 -45L29 -10L4 -17L0 -49ZM37 -69L46 -57L51 -23L63 -14L47 -12Z',deep);
   for(let j=0;j<4;j++)brush(u=>[20+j*12+u*12,-85+j*17+59*u],1,ink+'a9');
   fade(impact,()=>silk(u=>[4*sin(13*u),-125*u],2));
  });
 }
 function ridge(){
  for(const side of [-1,1])cliff(side,side*gap,9*fall,side*.1*fall,grow*(1-.35*fall));
 }
 if(id===0){
  const down=S((a+.38)/.43);
  if(!front){
   pair(()=>at(gap+9,0,0,grow,()=>{
    path('M0 0V-116L8 -132H37L51 -111V0Z',wash(-126,126,ink,deep,'#132331'),light);
    path('M5 -99H44V-19H5ZM1 -106H48M0 -12H49',null,ink,2);
    for(let j=0;j<3;j++)at(25,-81+j*22,0,1,()=>path('M0 -12L11 -6V6L0 12L-11 6V-6Z',deep,gold));
   }));
  }else fade(live,()=>{
   at(-118,-47,-.85+1.12*down,open,()=>{
    path('M-20 -4H131V4H-20Z',deep,gold,2);
    path('M88 -23L118 -13L150 -24L128 0L141 29Q110 54 67 32L93 12Z',wash(-23,68,ink,deep,ink),gold,2);
    path('M67 32Q112 42 141 29Q108 57 67 32',white);
    path('M99 -8L119 -9L128 4L117 21L99 18L90 3Z',deep,light,2);
    glyph('武',109,5,18,white);
   });
   debris(16,-22,96);
  });
 }else if(id===1){
  const chop=S((a+.37)/.42),heat=impact*live;
  if(!front){
   ridge();
   for(let j=-3;j<=3;j++){
    const jet=u=>[j*(8+14*u)+u*7*sin(t*16+u*9+j),2-u*(122-24*abs(j))*heat];
    brush(jet,13*heat,ink);brush(jet,5*heat,light);
   }
  }else fade(live,()=>{
   const strike=u=>[-104+134*cos(-.96+1.41*u),-51+134*sin(-.96+1.41*u)];
   brush(strike,17,'#ef43077f',q,chop);silk(strike,6,q,chop);
   at(-104,-51,-.96+1.41*chop,open,()=>{
    path('M-26 -5H116V5H-26Z',deep,gold,2);
    pairAxe();
    function pairAxe(){
     for(const side of [-1,1]){
      c.save();c.scale(1,side);
      path('M80 0L96 24L73 43Q121 51 143 18L134 21L119 0Z',wash(0,45,deep,ink,light),gold,1.8);
      path('M76 43Q118 36 143 18Q121 52 76 43',white);c.restore();
     }
    }
   });
   spray(0,-5,119,32,a+.06,ink);
  });
 }else if(id===2){
  const dash=S((a+.25)/.27),slip=impact+fall;
  if(!front)at(0,0,0,grow,()=>{
   path('M-90 0L-71 -49L-35 -68L59 -56L82 0Z',wash(-68,68,ink,deep),light);
   at(29*slip,15*fall,.18*slip,1,()=>{
    path('M-35 -68L-24 -96L5 -148L24 -99L37 -108L59 -56Z',wash(-148,92,light,deep),ink,1.5);
    path('M-24 -96L5 -148L24 -99L5 -126L-1 -113L-5 -118Z',light);
   });
  });
  else{
   const line=u=>[D+335*u,-88+38*u];
   brush(line,9,deep,q,dash);silk(line,2.6,q,dash);
   fade(impact*live,()=>{spark(0,-60,.11,3);debris(13,-56,81)});
  }
 }else if(id===3){
  if(!front)ridge();
  else fade(live,()=>{
   const strike=S((a+.26)/.33);
   at(-47+33*strike,-115+44*strike,-.19+.31*strike,open,()=>{
    path('M-19 -53H19V48L0 39L-19 48Z','#ffdb82','#ffefa4',2);
    path('M-14 28V-48H14V28M-8 -39L8 -39L-6 -31H10M-10 27L0 34L11 24',null,'#bc3621',1.7);
    glyph('開',0,-15,23,'#9c1822');glyph('山',0,9,23,'#9c1822');
   });
   const bolt=u=>[9*sin(25*u)+5*sin(63*u),-177+193*u];
   silk(bolt,4.3,0,strike);
   pair(()=>silk(u=>[65*u,-83+85*u+7*sin(25*u)],2,0,impact));
   debris(17,-4,101);
  });
 }else if(id===4){
  const heave=S((a+.24)/.33);
  if(!front){
   for(let j=0;j<5;j++){
    const v=S((a+.16-j*.034)/.29);
    at(-81+38*j,-4-abs(sin(j*2.1))*v*37,-v*(.35+.16*j),grow,()=>{
     path('M-19 7L-22 -28L-6 -39L18 -27L22 4Z',wash(-36,44,ink,deep),gold);
     path('M-18 -14L16 -19M-16 -7L20 -11',null,ink,1.5);
    });
   }
  }else fade(live,()=>{
   const arc=u=>[-125+152*u,6-122*u*u];
   brush(arc,13,deep,q,heave);silk(arc,6,q,heave);
   at(-79,-44,-.85*heave,open,()=>{
    path('M-19 -42L13 -37L29 -16V23L2 49L-22 20Z',wash(-42,88,ink,deep),gold,2);
    path('M-10 -31L17 -20L21 15L3 33L-12 16Z',deep,light);
    path('M0 -22L13 -7L3 23L-7 -6Z',gold);
    path('M17 -19L61 -51L31 19Z',light,gold);
   });
   debris(20,-12,91);
  });
 }else if(id===5){
  const descent=S((a+.47)/.53);
  if(!front){
   ridge();
   for(let n=0;n<3;n++){
    const R=47+14*n;
    fade(1-fall,()=>oval(0,-145+n*10,R,R*.19,null,n===1?gold:ink,1.6));
   }
  }else fade(live,()=>{
   at(0,-153+49*descent,0,open,()=>{
    path('M-4 -38H4V4H-4Z',deep,gold,2);
    path('M-12 3L0 116L12 3Z',wash(0,117,deep,ink,light),light,1.9);
    path('M0 12V113L8 15Z',white);
    pair(()=>{
     path('M0 -6L21 -9L43 -23L34 -4L15 5L0 15Z',deep,gold,1.8);
     path('M9 2L31 -9L17 1Z',light);
    });
    oval(0,0,7,7,ink,white,2);
   });
   silk(u=>[0,-162+183*u],3*impact);
   spray(0,-9,108,23,a+.07);
  });
 }else if(id===6){
  const hook=S((t-.24)/.65),pull=S((a+.21)/.38);
  if(!front)for(const side of [-1,1])cliff(side,side*(8+43*pull),0,side*pull*.16,grow);
  else fade(live,()=>{
   for(const side of [-1,1]){
    const dx=-144+hook*(144+side*(35+39*pull)),dy=-63+side*23-47*sin(PI*hook);
    const chain=u=>[-144+(dx+144)*u,-46+(dy+46)*u+side*(37-30*pull)*sin(PI*u)];
    for(let j=0;j<20;j++){
     const v=j/20,[xx,yy]=chain(v),[X,H]=chain(v+.01);
     at(xx,yy,Math.atan2(H-yy,X-xx),hook,()=>{
      oval(0,0,7,j%2?2.6:4,null,deep,4);
      oval(0,0,7,j%2?2.6:4,null,light,1.4);
     });
    }
    at(dx,dy,side*.5,hook,()=>{
     c.scale(side,1);
     path('M-5 0L23 -24L20 5L3 18L10 2Z',ink,light,1.8);
    });
   }
   silk(u=>[-36+72*u,-13-122*u],4,q,pull);
   debris(20,-44,95);
  });
 }else if(id===7){
  const align=S((t-.33)/.79),slice=S((a+.23)/.28);
  if(!front)at(0,-75,0,grow,()=>{
   for(let j=0;j<2;j++)oval(0,0,77-12*j,77-12*j,null,j?ink:gold,1.4);
   for(let j=0;j<24;j++)at(0,0,j*T/24+t*.33,1,()=>path('M0 -70V-78',null,j%3?light:gold,1.6));
   for(let j=0;j<7;j++){
    const b=j*T/6,dx=j?45*cos(b):0,dy=j?45*sin(b):0;
    at(dx*(1+impact)+12*fall,dy*(1+impact)+37*fall,j+fall*2,1-.48*impact,()=>{
     path('M-25 -1L-11 -21L13 -23L23 3L8 24L-17 15Z',deep,ink,1.5);
     path('M-25 -1L-11 -21L13 -23L0 -5Z',ink);
     spark(0,-5,t,align);
    });
   }
  });
  else fade(live,()=>{
   const beam=u=>[-97+169*u,-148+142*u];
   silk(beam,6,q,slice);
   for(let j=0;j<5;j++)spark(...beam(.12+j*.19),.69,S((t-.2-j*.18)/.34)*1.28);
   spark(...beam(slice),.69,2.7*slice);
  });
 }else if(id===8){
  const wind=S((a+.4)/.47);
  if(!front)at(0,0,0,grow,()=>{
   path('M-86 0L-39 -50L-29 -76L47 -39L90 0Z',wash(-82,82,ink,deep),light);
   at(53*impact,-26*impact+38*fall,.39*impact,1,()=>{
    path('M-29 -76L-5 -149L14 -113L23 -116L47 -39Z',wash(-149,113,white,ink,deep),light);
    path('M-29 -76L-5 -149L12 -112L-3 -120L-7 -110L-9 -117Z',white);
   });
  });
  else fade(live,()=>{
   for(let j=0;j<4;j++){
    const curl=u=>[-124+202*u,(-101+96*u)+9*sin(T*u+2*j)-8*j];
    brush(curl,8,'#bbffff56',q,wind);silk(curl,2.8,q,wind);
    at(...curl(wind),.16,wind,()=>silk(u=>[14*u*cos(8*u),14*u*sin(8*u)],2));
   }
   spray(0,-54,104,17,a+.07);
  });
 }
 if(front)mist(0,-42,52,light+Math.round(flash*117).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/kai-shan-zhan/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelKaishanArt={route:key=>routes.get(key)};
})(window);
