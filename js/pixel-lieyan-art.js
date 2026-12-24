(function(root){
'use strict';
const cues=[["護法真君","cinnabarguard",1.19],["狂戰真君","riftflame",1.26],["影殺真君","violetwick",0.94],["道法真君","litanyfire",1.42],["鐵壁真君","forgefront",1.34],["劍仙真君","wyrmedge",1.47],["鏈甲真君","coilblaze",1.38],["靈智真君","fallinghelios",1.52],["雲霄真君","sunwing",1.23]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-10.9, -10.6, -8.6, -10.5, -11.5, -11.0, -10.9, -11.0, -10.5];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.56)/.55)*(1-S((a-.19)/.63));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(53*unit,gap*.23):Math.max(0,gap-[207,150,0,230,191,186,206,227,167][id]*unit);
 const lift=[0,19,6,20,0,13,0,29,63][id]*unit*Math.sin(Math.PI*S((a+.74)/(id===1 ? .73 : 1.34)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.29?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap+4*unit?-1:1,frame,sword};
}
const palette=[
 ['#fff6b2','#ff8026','#7c2d11'],['#ffdd77','#ff4812','#731320'],['#ffd8fc','#cf48fc','#471259'],
 ['#fff1a6','#ff5322','#7d1914'],['#ffdb8b','#ff6c28','#4e1915'],['#fff9c1','#ff9e1c','#7b1f09'],
 ['#ffec98','#ff5621','#701120'],['#fff5d2','#ff7b36','#541543'],['#fff5b0','#ff7140','#831a2f']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration;
 const open=S(t/.29),flash=exp(-abs(a)*12);

 const burning=arena.burnHeat!=null;
 const alpha=burning?1:open*(1-S((a-.21)/.32));if(!alpha)return;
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
 if(!burning&&!front){
  c.fillStyle=wash(0,arena.height,'#150d1def','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const gold='#ffd06a',ember=id===2?'#f32592':'#ef3417';
 const rise=S(t/(duration-.29)),strike=S((a+.39)/.39),past=S(a/.27);
 const release=1-S((a-.09)/.39),speed=S((a+.175)/.31);
 const phase=t*15;
 c.translate(0,-56);
 function disc(x,y,r,fill,col,w=1){oval(x,y,r,r,fill,col,w)}
 // Taper a hot core inside a wind-blown tongue of flame.
 function flame(x,y,h,b=0,seed=0){
  if(h<1)return;
  const wave=phase+seed;
  at(x,y,b,h/60,()=>{
   const edge=v=>[v*(12*sin(6*v+wave)+8*sin(wave*.72)), -62*v];
   brush(edge,15,ember+'ae');
   brush(edge,10,ink,0,.9);
   brush(edge,5,light,0,.71);
   brush(edge,2.3,white,.08,.5);
  });
 }
 function blade(x,y,b,len,w){
  at(x,y,b,1,()=>{
   c.scale(len/135,w/9);
   path('M0 0L-28 -9H-105L-120 0L-105 9H-28Z',wash(-9,18,white,ink,deep),light,1.5);
   path('M0 0L-107 -2V2Z',white);
   path('M-92 -21L-116 -6H-135V6H-116L-92 21L-104 0Z',deep,gold,1.7);
   disc(-110,0,4,light);
  });
 }
 function fireTrail(curve,width,limit){
  for(let i=0;i<9;i++){
   const u=limit*(i+1)/10,[x,y]=curve(u),[l,h]=curve(u+.01);
   flame(x,y,width*(2.5+sin(i*8+phase))*rise,Math.atan2(h-y,l-x)-1.19,i);
  }
  silk(curve,width,0,limit);
 }
 const heat=arena.burnHeat;
 if(burning){
  if(!front){
   mist(0,-9,50+30*heat,ink+'89');
   for(let j=-2;j<=2;j++){
    const k=j+2;
    const h=[[26,48,72,48,26],[78,49,90,55,75],[27,68,38,67,33],[31,36,93,36,31],[65,51,49,52,64],[37,55,76,65,47],[74,36,29,38,78],[38,63,50,81,54],[76,61,23,61,76]][id][k];
    flame(j*18,43,14+heat*h+6*cos(phase+j),[.04,.17,-.35,0,.01,.2,-.1,.12,.26][id]*(id===2?1:j),j+id);
   }
   fade(heat,()=>{
    switch(id){
     case 0:oval(0,3,48,60,null,'#87f4d0',1.8);break;
     case 1:ripple(0,44,60+21*heat,3,ink);break;
     case 2:brush(v=>[-62+124*v,17-54*v],2.5,light);break;
     case 3:at(0,-64,0,.9,()=>path('M-20 -9H20M-20 0H-6M6 0H20M-20 9H20',null,gold,4));break;
     case 4:pair(()=>path('M41 29V-21L51 -8V36Z',deep,gold));break;
     case 5:brush(v=>[54*cos(5*v+t),54*sin(5*v+t)],5,gold);break;
     case 6:for(let j=0;j<16;j++)oval(52*cos(j*PI/8),22+14*sin(j*PI/8),10,4,deep,gold);break;
     case 7:for(let j=0;j<6;j++)spark(59*cos(j*PI/3+t),53*sin(j*PI/3+t),t,1.24);break;
     case 8:pair(()=>{for(let j=0;j<3;j++)brush(v=>[30+44*v,25-j*13-46*v*v],4,light)});break;
    }
   });
  }else{
   for(const j of [-1,1])flame(j*27,43,14+heat*39,-.19*j,5*j);
   for(let j=0;j<12;j++){
    const k=((a-.06)*1.93+j*.39)%1;
    spark(37*sin(j*71+k),38-118*k,.24,(.1+.61*heat)*sin(PI*k),j%2?ink:light);
   }
  }
 }
 if(!burning)fade(release,()=>{
  switch(id){
  case 0:{
   const x=-109+109*strike+63*past;
   if(!front){
    at(-134,0,0,rise,()=>{
     path('M-30 -51L0 -74L30 -51V27L0 51L-30 27Z','#073e44ad','#83ffe2',2);
     for(let j=0;j<3;j++)path('M-22 '+(j*19-24)+'l22 -14l22 14',null,gold,3);
    });
   }else{
    const size=.51+.49*strike;
    const arc=v=>[x+size*(-43+43*sin(PI*v)),size*(-83+153*v)];
    for(let j=0;j<10;j++){
     const [l,h]=arc(j/10);flame(l,h,(32+25*sin(j*.32))*rise,-1.08,j);
    }
    silk(arc,13,0,rise);
    blade(x+7,0,0,107*rise*size,5);
   }break;
  }
  case 1:{
   if(!front){
    for(let j=0;j<9;j++){
     const k=S((a+.43-.047*j)/.22);
     flame(-152+27*j,52,k*(j<5?47:114),.16,j);
    }
   }else{
    const line=u=>[-169+241*u,38+28*sin(PI*u)-130*u**4];
    fireTrail(line,12,S((a+.43)/.52));
    at(-53+88*speed,24-78*speed,-.56-.65*speed,rise*(.74+.26*speed),()=>{
     path('M59 0L14 -14H-92L-108 0L-92 14H14Z',wash(-14,28,white,ink,deep),light,2);
     path('M59 0H-96L-8 6Z',white);
    });
    spray(0,43,91,13,a+.1,gold);
   }break;
  }
  case 2:{
   const line=u=>[-244+337*u,55-89*u];
   if(!front)fade(rise,()=>{for(let j=0;j<4;j++)brush(v=>[-224+282*v,21*j-38+13*sin(v*6+t)],3,ink,0,speed)});
   else{
    const u=S((a+.22)/.28);
    for(let j=0;j<14;j++){
     const [l,h]=line(j/14);
     flame(l,h,(23+29*abs(sin(3.7*j)))*S((u-j/14)*4),-.43-.35*cos(j),j*2.4);
    }
    silk(line,5,0,u);
    const [x,y]=line(.19+.79*u);
    blade(x,y,-.26,118*rise,5);
   }break;
  }
  case 3:{
   if(!front){
    at(0,-26,.28*(1-strike),rise,()=>{
     for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
      path('M-11 -76H11V-53H-11Z',deep,ink);
      path('M-8 -71H8M-8 -65H-2M2 -65H8M-8 -59H8',null,light,2);
     });
     disc(0,0,49,null,gold,1.7);
    });
   }else{
    const y=-63+71*strike+34*past;
    fade(1-strike,()=>at(-137*(1-rise),-36,-.28,1,()=>{
     path('M-15 -36H15V36L0 29L-15 36Z',gold,deep);
     c.fillStyle=deep;c.font='bold 23px serif';c.textAlign='center';c.fillText('離',0,5);
    }));
    fade(strike,()=>{
     for(const j of [-1,1])flame(10*j,y,75*strike,.2*j,j);
     blade(0,y,PI/2,52+66*strike,12);
    });
   }break;
  }
  case 4:{
   const x=-97+110*strike+50*past;
   if(!front){
    for(const j of [-1,1])at(-127,j*(9+25*rise),0,rise,()=>{
     c.scale(1,j);
     path('M-39 0H38L24 19H-23Z',deep,gold,2);
     for(let k=0;k<4;k++)path('M'+(-30+k*15)+' 4l9 11',null,ink,4);
    });
   }else{
    for(let j=-3;j<=3;j++)flame(x-34,10*j,(83+22*cos(j))*rise,-1.5+.08*j,j);
    at(x,0,0,rise,()=>{
     path('M19 0L-29 -27H-87L-60 0L-87 27H-29Z',wash(-27,54,gold,ink,deep),light,2);
     path('M14 0L-67 -8L-51 0L-67 8Z',white);
    });
   }break;
  }
  case 5:{
   const x=-74+78*strike+42*past;
   const coil=v=>[x-(81+67*strike)*(1-v),-8-34*sin(10*v+phase*.28)*(1-v*.8)];
   if(!front){
    fireTrail(coil,11,rise);
    for(let j=0;j<12;j++){
     const [l,h]=coil(j/12);disc(l,h,4.1,deep,gold);
    }
   }else{
    blade(x+31,4,-.06,(95+68*strike)*rise,8);
    at(x,-13,0,rise*(.61+.39*strike),()=>{
     path('M-7 -20L-36 -54L-31 -31L-62 -40L-39 -14L-76 -9L-49 0L-60 22L-22 13L8 22L26 14L5 7L35 3L23 -11L5 -11Z',wash(-40,65,light,ink,deep),gold,1.8);
     path('M-23 -11L6 -8L-6 -1Z',deep);
     disc(-6,-7,2,white);
     path('M15 1L10 11L8 2Z',white);
     brush(v=>[24-109*v,12*sin(7*v)+29*v],1.4,light);
    });
   }break;
  }
  case 6:{
   const r=77-44*past,b=-3.2+3.48*strike+1.78*past;
   const arc=v=>[r*cos(b-4.83*(1-v)),r*.83*sin(b-4.83*(1-v))];
   if(!front)fireTrail(arc,8,rise);
   else{
    const [x,y]=arc(1);
    const curve=v=>[-166+(x+166)*v,y*v+31*sin(v*PI)];
    for(let j=0;j<21;j++){
     const [l,h]=curve(j/21),[m,n]=curve((j+1)/21);
     oval(l,h,Math.hypot(m-l,n-h)*.6+1,j%2?1.5:3.6,deep,j%2?light:gold,1.3,Math.atan2(n-h,m-l));
    }
    blade(x-89*cos(b),y-89*sin(b),b+PI,103*rise,8);
   }break;
  }
  case 7:{
   const x=-126+127*strike+43*past,y=-52+54*strike+30*past;
   if(!front)at(-62,-27,-.43,rise,()=>{
    for(let j=0;j<2;j++)oval(0,0,99,33,null,j?gold:'#ebbfff',1.5,j*.91);
    for(let j=0;j<8;j++)spark(99*cos(j*2+t),33*sin(j*2+t),0,.83);
   });
   else{
    const flare=k=>[x-(69+47*strike)*(1-k),y-(39+26*strike)*(1-k)];
    fireTrail(flare,13,rise);
    blade(x+18,y+10,.53,(83+47*strike)*rise,10);
    for(let j=0;j<6;j++)spark(x-23*j,y-10*j+20*sin(13*j+t),.54,.85,gold);
   }break;
  }
  case 8:{
   const x=-79+83*strike+44*past,y=-41+43*strike+21*past;
   if(!front){
    for(let j=0;j<4;j++)brush(v=>[-241+324*v,-48+17*j+31*sin(v*5+t*3)],5,light+'99',0,rise);
   }else at(x,y,.24,rise*(.57+.43*strike),()=>{
    for(let j of [-1,1]){
     c.save();c.scale(1,j);
     for(let k=0;k<6;k++){
      at(-8-9*k,4,.24+.16*k,1-.09*k,()=>{
       flame(-40,-9,53,-1.04,k);
       path('M0 0Q-62 17 -105 -27Q-42 -21 0 0Z',wash(-26,36,light,ink,deep),gold);
      });
     }
     c.restore();
    }
    blade(30,0,0,123,7);
   });break;
  }
  }
 });
 if(!burning&&front){
  mist(0,0,53*flash,light+'e6');
  spark(0,0,.32,flash*3.4);
  spray(0,0,95,13,a+.043,gold);
 }
 c.restore();
}
// Only draw the layer created by this cast. The battle owns its lifetime.
function drawBurn(c,state,x,y,height,time,front){
 const {index,started}=state;
 const unit=height/102;
 if(!(unit>0))return;
 const age=Math.max(0,(time-started)/1000);
 const heat=.30+.12*Math.sin(5*age)+.58*Math.exp(-Math.max(0,time-state.pulse)/230);
 c.save();
 c.translate(x,y);
 c.scale(unit,unit);
 paint(c,index,cues[index][2]+age,front,{tx:0,ty:0,burnHeat:heat});
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/lie-yan-jian-qi/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelLieyanArt={drawBurn,route:key=>routes.get(key)};
})(window);
