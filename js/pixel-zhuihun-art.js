(function(root){
'use strict';
const cues=[["護法真君","jadewarden",1.19],["狂戰真君","cinderhorn",1.08],["影殺真君","ghoststep",0.91],["道法真君","vermilionpin",1.36],["鐵壁真君","ironpike",1.23],["劍仙真君","moonthread",1.32],["鏈甲真君","barbedspirit",1.24],["靈智真君","astralneedle",1.48],["雲霄真君","cranestrike",1.15]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-11.1, -13.0, -9.2, -9.3, -10.4, -10.4, -9.4, -10.2, -11.1];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.56)/.55)*(1-S((a-.19)/.63));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(71*unit,gap*.30):Math.max(0,gap-[123,92,0,231,109,227,210,235,144][id]*unit);
 const lift=[0,13,8,18,0,15,0,25,63][id]*unit*Math.sin(Math.PI*S((a+.74)/(id===1 ? .73 : 1.34)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.29?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap+4*unit?-1:1,frame,sword};
}
const palette=[
 ['#e3ffdd','#39f4be','#074752'],['#fff0ac','#ff463a','#68152a'],['#ffddff','#cf78ff','#241138'],
 ['#f6ffdf','#ffa566','#751938'],['#fff3b6','#ebb44d','#462d26'],['#f3fbff','#79caff','#1e3262'],
 ['#e4fffb','#45dcfa','#173560'],['#fff6cd','#caa0ff','#391457'],['#ffffff','#a0edff','#285583']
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
  c.fillStyle=wash(0,arena.height,'#0c0b23e3','#101934a9','#19142546');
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
// The spirit breaks free, then the weapon meets it at one contact point.
 const wind=S((a+.68)/.61),hit=S((a+.035)/.12),out=S((a-.12)/.47);
 const flight=[.38,.32,.19,.28,.16,.52,.46,.31,.41][id],chase=S((a+flight)/flight);
 const ex=[14,23,-7,10,3,10,21,20,18][id],ey=[-65,-88,-57,-57,-52,-82,-65,-72,-54][id];
 const drift=sin(PI*wind);
 const X=ex*wind+[-16,38,-60,42,-31,51,55,-44,34][id]*drift+(id===6?-101:24)*out,Y0=-48+(ey+48)*wind-[39,31,22,44,19,34,32,51,26][id]*drift-(id===6?0:33)*out;
 function spirit(){
  const u=t*7;
  fade((1-out)*S(t/.42),()=>at(X,Y0,.14*sin(u),1+.13*flash,()=>{
   mist(0,0,42,'#70f9fbb0');
   path('M-8 -13Q-19 -33 1 -42Q20 -34 9 -14Q28 -9 22 14L12 6Q12 34 -26 44Q-7 30 -12 9L-23 20Q-27 -4 -8 -13Z',wash(-42,87,'#eeffffed','#67e9f789','#85b6ff0a'),'#c2feff',1.2);
   path('M-9 -31Q-2 -21 9 -30Q5 -14 -2 -17Z','#204865');
   for(const j of [-1,1])brush(v=>[j*(14+6*sin(u+v*4))-v*15,2+v*42],2,'#d2faff');
  }));
 }
 if(front)fade(.84-.38*hit,spirit);
 function point(x,y,angle,k,kind){
  at(x,y,angle,k,()=>{
   mist(-25,0,40,ink+'77');
   const forms={
    lance:'M0 0L-44 -10L-37 -4L-62 0L-37 4L-44 10Z',
    dagger:'M0 0Q-22 -20 -53 -12L-45 -5L-47 6Q-22 10 0 0Z',
    barb:'M0 0L-49 -17L-36 -5L-67 -9L-45 0L-67 9L-36 5L-49 17Z',
    spike:'M0 0L-82 -17L-72 0L-82 17Z',
    needle:'M0 0L-93 -5L-99 0L-93 5Z'
   };
   path(forms[kind],wash(-11,22,light,ink,deep),light,1.5);
   path('M0 0L-35 -3L-40 0L-35 2Z',white);
  });
 }

 switch(id){
 case 0:{
  if(!front){
   at(ex,ey,0,.42+.58*wind,()=>{
    for(const r of [48,57])oval(0,0,r*.64,r,null,ink,2);
    for(let j=0;j<8;j++){
     const b=j*PI/4+2*f;
     at(34*cos(b),53*sin(b),b,.85,()=>path('M-6 0L0 -10L6 0L0 10Z',deep,gold,1.4));
    }
   });
  }else{
   const tip=ex-65*(1-chase)+43*hit-70*out;
   at(tip,ey,-.09,1,()=>{
    path('M-163 -3H-39V3H-163Z',deep,gold,1.4);
    path('M-44 0Q-62 -33 -88 -16Q-61 -16 -59 0ZM-44 0Q-62 33 -88 16Q-61 16 -59 0Z',ink,light);
    path('M-55 -4Q-74 14 -111 21Q-60 20 -53 6',ink);
    point(0,0,0,1.25,'lance');
   });
  }break;
 }
 case 1:{
  const b=-.69,x=ex-98*(1-chase)+39*hit,y=ey+46*(1-chase)-32*hit;
  if(!front){
   for(let j=0;j<8;j++){
    const l=S((a+.65-.055*j)/.37);
    at(-172+29*j,-2,.09,l*(1-.62*out),()=>{
     path('M-15 0Q-24 -25 -4 -48L-6 -26Q19 -49 8 -76Q34 -39 11 0Z',wash(-76,76,'#ff142100',ink,gold));
    });
   }
  }else at(x,y,b,.70+.3*chase,()=>{
   path('M-145 -5H-31V5H-145Z',deep,gold);
   for(const j of [-1,1]){
    c.save();c.scale(1,j);
    path('M-73 0Q-55 -46 -12 -34Q-47 -24 -48 0Z',wash(-36,36,gold,ink,deep),light);
    c.restore();
   }
   point(0,0,0,1.4,'dagger');
  });break;
 }
 case 2:{
  if(!front){
   for(let j=0;j<4;j++)silk(v=>[-211+282*v,-43-17*j+sin(v*5+j)*11],3.6,0,chase, j%2?ink:'#8533b4');
  }else{
   const x=ex+34*(1-chase)-24*hit+42*out;
   fade(S((a+.075)/.078),()=>at(x,ey,.22,.82+.18*hit,()=>{
    path('M35 -2L93 -4L93 4L35 2Z',deep,gold);
    path('M53 -24L65 0L53 18L57 0Z',gold);
    point(0,0,PI,1.22,'dagger');
    silk(v=>[90*v,14*sin(v*PI)],2.3);
   }));
  }break;
 }
 case 3:{
  const x=ex-178*(1-wind),y=ey-77*wind-18*sin(wind*PI)+77*chase+28*hit;
  if(!front){
   fade(wind,()=>{ripple(ex,-3,57+hit*25,2,gold);ripple(ex,-5,41+hit*22,1,ink)});
  }else{
   fade(1-chase,()=>at(x,y+.9*wind,-.4+wind*.5,1,()=>{
    path('M-16 -38H16V38H-16Z','#ffdf93',gold,2);
    path('M-12 -34H12V34H-12Z',null,deep);
    glyph('追',0,-15,21,deep);glyph('魂',0,11,21,deep);
   }));
   fade(chase,()=>{
    silk(v=>[ex+19*sin(13*v),-164+(y+164)*v],3.3);
    point(ex,y,PI/2,1,'needle');
    at(ex,y-77,0,1,()=>path('M-21 -6H21L14 5H-14Z',deep,gold,2));
   });
  }break;
 }
 case 4:{
  if(front){
   const x=-105+31*wind+8*hit;
   at(x,ey,-.08,1,()=>{
    path('M-24 -56L11 -39L22 0L9 37L-22 54L-43 20L-44 -26Z',wash(-56,110,gold,deep,'#766043'),light,2);
    path('M-22 -44L3 -30L8 0L1 29L-20 41L-35 16L-36 -23Z',deep,gold,2);
    for(let j=-1;j<=1;j++)path('M-31 '+j*20+'l15 -9l11 9l-11 9Z',ink,white);
    const len=25+52*chase+36*hit-64*out;
    c.save();c.scale(len/82,1);point(82,0,0,1,'spike');c.restore();
    oval(0,0,8,22,deep,gold,3);
   });
  }else fade(wind,()=>{for(let j=0;j<3;j++)oval(-77+j*20,-52,11,56-j*8,null,ink,1.5)});
  break;
 }
 case 5:{
  const moon=v=>[-54+115*cos(-PI+PI*v),-71+80*sin(-PI+PI*v)];
  const u=S((t-.06)/(duration-.39)),back=S((a+.33)/.33);
  if(!front){
   silk(moon,8,max(0,u-.84),u);
   fade(wind,()=>path('M-62 -122A37 37 0 1 0 0 -94A32 32 0 0 1 -62 -122',light));
  }else{
   const [x,y]=moon(u);
   at(x-51*back-41*hit,y-11*back-8*hit,PI*u+.17,.42+.4*back,()=>{
    path('M-120 -3H-83V3H-120Z',deep,gold);
    path('M-95 -22L-83 0L-95 22L-88 0Z',gold,light);
    point(0,0,0,1,'needle');
   });
  }break;
 }
 case 6:{
  if(front){
   const x=ex-144*(1-chase)+26*hit-126*out;
   const y=ey-70*sin(PI*chase);
   const link=v=>[-180+(x+134)*v,-54+(y+54)*v+sin(v*PI)*(41*(1-chase)-14*hit+23*out)];
   for(let j=0;j<19;j++){
    const [x0,y0]=link(j/18),[x1,y1]=link((j+1)/18);
    oval(x0,y0,3+Math.hypot(x1-x0,y1-y0)*.52,j%2?1.4:4,deep,j%2?light:ink,1.6,Math.atan2(y1-y0,x1-x0));
   }
   point(x,y,.36*sin(PI*chase),1.06,'barb');
  }break;
 }
 case 7:{
  const pull=S(t/.94)*(1-chase),x=-119-70*pull;
  const stars=[[-158,-150],[-117,-123],[-105,-72],[-117,-26],[-158,6]];
  if(!front){
   for(let j=1;j<5;j++)fade(S((t-j*.12)/.2),()=>{
    const [l,h]=stars[j-1],[r,b]=stars[j];
    path('M'+l+' '+h+'L'+r+' '+b,null,light,2);
    spark(r,b,.1,1.1);
   });
   spark(-158,-150,0,1.2);
   path('M-158 -150L'+x+' -72L-158 6',null,gold,1.3);
  }else{
   const tip=ex-106*(1-chase)+43*hit;
   fade(wind,()=>{
    silk(v=>[tip-103+v*103,ey],4);
    point(tip,ey,0,.82,'lance');
    for(let j=0;j<3;j++)spark(tip-52-j*19,ey,.14,.67+j*.24);
   });
  }break;
 }
 case 8:{
  const x=ex-126*(1-chase)+32*hit,y=ey-42*(1-chase)-21*sin(chase*PI)+24*hit;
  if(!front){
   for(let j=0;j<3;j++)silk(v=>[-204+226*v,-63-j*10-65*sin(v*PI)],4.5,0,.24+.76*chase);
  }else at(x,y,.15+.5*chase,.67+.19*chase,()=>{
   for(const side of [1,-1]){
    c.save();c.scale(1,side);c.translate(-74,0);c.rotate(-.16*hit+.33*sin(t*9)*(1-chase));
    for(let j=0;j<6;j++)at(-j*6,0,.14*j,1-j*.07,()=>{
     path('M0 0Q-9 -32 -72 -62Q-42 -18 0 0Z',wash(-62,62,light,ink,deep),light,1.2);
    });
    c.restore();
   }
   path('M-123 0Q-87 -17 -47 -8Q-28 -18 -25 -4Q-28 6 -48 1Q-68 17 -123 0Z',light,ink);
   path('M0 0L-33 -9L-30 -1Z',gold,white);
   oval(-38,-10,6,3,'#dc4851');oval(-33,-6,2,2,deep);
  });break;
 }
 }
 if(front){
  mist(ex,ey,40*flash,light+'df');
  spark(ex,ey,.42,flash*2.8);
  spray(ex,ey,84,10,a+.04);
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/zhui-hun-ci/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelZhuihunArt={route:key=>routes.get(key)};
})(window);
