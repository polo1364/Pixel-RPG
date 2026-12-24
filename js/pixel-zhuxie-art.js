(function(root){
'use strict';
const cues=[["護法真君","vajrabreak",1.33],["狂戰真君","solarclaw",1.14],["影殺真君","crimsonsever",0.96],["道法真君","banishseal",1.53],["鐵壁真君","templeknell",1.44],["劍仙真君","dawnbrand",1.37],["鏈甲真君","wardlock",1.49],["靈智真君","demonmirror",1.62],["雲霄真君","lotusascend",1.29]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-7.5, -13.2, -7.8, -7.6, -8.5, -8.1, -7.4, -7.8, -9.6];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.56)/.55)*(1-S((a-.19)/.63));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(63*unit,gap*.27):Math.max(0,gap-[180,133,0,233,187,125,213,236,198][id]*unit);
 const lift=[6,14,2,14,0,28,0,19,53][id]*unit*Math.sin(Math.PI*S((a+.74)/(id===1 ? .73 : 1.34)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.29?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap+4*unit?-1:1,frame,sword};
}
const palette=[
 ['#e3ffdd','#39f4be','#074752'],['#fff0ac','#ff463a','#68152a'],['#ffe1e5','#ff405b','#241138'],
 ['#f6ffdf','#ffa566','#751938'],['#fff3b6','#ebb44d','#462d26'],['#f3fbff','#ffcd54','#6c3320'],
 ['#e4fffb','#45dcfa','#173560'],['#fff6cd','#caa0ff','#391457'],['#ffffff','#a0edff','#285583']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);

 const alpha=open*(1-S((a-.16)/.71));if(!alpha)return;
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
  c.fillStyle=wash(0,arena.height,'#160e24e3','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const gold='#ffd27a',wine='#861832';
 const charge=S(t/(duration-.24)),strike=S((a+.29)/.29),burst=S((a+.01)/.22),clear=S((a-.08)/.46);

 c.translate(0,-56);
 function disc(x,y,r,fill,col,w){oval(x,y,r,r,fill,col,w)}
 function text(mark,x,y,size,color){
  c.fillStyle=color;c.font='bold '+size+'px serif';c.textAlign='center';c.fillText(mark,x,y+size*.34);
 }
 // A temporary evil mask separates from the enemy and splits at contact.
 if(front){
  fade((1-clear)*(.9-.52*burst),()=>at(0,-9*sin(PI*charge),id===2?-.32:0,.44+.43*charge,()=>{
   pair(side=>at((id===2?59:43)*burst,side*burst*17-19*clear,.56*burst,1,()=>{
    path('M0 -29L14 -23Q30 -32 32 -47Q40 -21 27 -10L31 5L22 14L19 28L0 38L4 15L0 7L5 -7Z','#210f35','#bc6387',1.7);
    path('M14 -17L26 -25L20 -12L9 -5L2 -13L9 -10Z','#854465');
    path('M4 1L23 -10Q19 5 7 6Z','#f33262','#ffada8');
    path('M8 16L18 12L13 29Z','#e6bbac');
    path('M1 -26L10 -20L5 -15Z','#f55668');
   }));
  }));
 }else{
  fade(1-burst,()=>{
   mist(0,0,83,'#250f42ed');
   for(let i=0;i<5;i++){
    const b=i*T/5+1.9*t;
    brush(u=>[(29+49*u)*cos(b+u),.82*(29+59*u)*sin(b+u)],6,'#562342bb');
   }
  });
 }
 switch(id){
 case 0:{
  if(!front){
   at(0,0,f*.8,charge,()=>{
    for(const radius of [62,69])disc(0,0,radius,null,ink,1.4);
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
     path('M-9 -66L0 -79L9 -66L0 -54Z',deep,gold,1.6);
     disc(0,-66,3,light);
    });
   });
  }else{
   const y=-59+59*strike+28*burst;
   at(0,y,.33*(1-strike),.22+.51*charge+.27*strike,()=>{
    path('M0 0L-9 -41L0 -86L9 -41Z',wash(-86,86,light,ink,white),gold,2);
    pair(()=>{
     path('M0 -5Q49 -29 18 -48Q31 -26 0 -17ZM0 -79Q45 -56 17 -45Q30 -59 0 -70Z',ink,light,1.6);
     path('M6 -44L32 -50L24 -37Z',gold);
    });
    disc(0,-44,13,deep,gold,2);path('M0 -55L8 -44L0 -33L-8 -44Z',light,ink);
   });
  }break;
 }
 case 1:{
  const x=-116+112*strike+28*burst;
  if(!front){
   for(let j=-2;j<=2;j++)silk(u=>[x-131*(1-u),j*(21-10*u)+11*sin(u*6+t*11+j)],10,0,charge,j%2?ink:gold);
  }else at(x,-7*sin(PI*strike),0,(.23+.48*charge+.29*strike)*(.91+.18*burst),()=>{
   mist(0,0,71,'#ff6219bf');
   path('M-66 -47L-56 -13L-83 6L-48 5L-67 40L-29 27L-11 43L20 32L30 12L9 15L12 0L33 -8L7 -24L-12 -43L-24 -35Z',wash(-47,90,gold,ink,deep),gold,2);
   path('M-60 -39L-22 -24L-31 -4L-39 -20ZM-36 -34L-8 -21L-12 -9ZM-48 23L-23 4L-28 18Z',deep);
   path('M-19 -18L2 -15L-4 -7Z',white,deep,2);
   path('M-12 0L24 -6L14 20L10 3L-4 7L-7 13Z',white);
   path('M-12 23L21 11L7 27Z',gold);
   path('M18 -9L32 -8L24 -2Z',deep);
  });break;
 }
 case 2:{
  if(!front){
   fade(charge,()=>{
    for(let j=0;j<3;j++){
     const b=j*T/3+.36;
     at(0,0,b,1,()=>path('M-59 -34H59L0 -50Z',null,ink,1));
    }
   });
  }else{
   const thread=u=>[-244+353*u,64-105*u+28*(1-charge)*sin(PI*u)];
   brush(thread,1.25,ink,0,charge);
   const draw=S((a+.078)/.143);
   silk(thread,5,0,draw);
   if(a>-.085)at(-207+279*draw,53-83*draw,-.29,.8,()=>{
    path('M0 0Q-37 17 -102 7L-99 0Z',light,ink,1.7);
    path('M-98 -13L-106 0L-130 1L-130 7L-105 6L-95 18Z',deep,gold);
   });
   fade(burst,()=>pair(()=>brush(u=>[13+69*u,4-49*u+15*sin(PI*u)],1.6,ink)));
  }break;
 }
 case 3:{
  if(!front){
   for(let j=0;j<8;j++){
    const b=j*T/8+f*.8;
    at(76*cos(b),65*sin(b),b+1.57,charge,()=>{
     path('M-8 -19H8V19L0 14L-8 19Z',gold,wine);
     text('乾坤震巽坎離艮兌'[j],0,-4,13,wine);
    });
   }
  }else{
   at(-129*(1-strike),-45*(1-strike),-.5+.37*strike,(.5+.5*strike)*charge,()=>{
    c.scale(.15+.85*abs(cos((1-strike)*PI*2)),1);
    path('M-47 -36H47V36H-47Z',wash(-36,72,'#c42b16','#71132b'),gold,3);
    path('M-41 -30H41V30H-41Z M0 -30V30',null,light,1.6);
    text('誅',-21,0,36,white);text('邪',21,0,36,white);
    for(const y of [-25,25])path('M-35 '+y+'h23m24 0h23',null,gold,2);
   });
  }break;
 }
 case 4:{
  if(!front){
   for(let j=0;j<3;j++)fade(S((a+.04)/.11),()=>ripple(0,41-j*16,47+60*S((a-.05*j)/.49),2-j*.45,gold));
  }else at(0,-48*(1-strike)+6*burst,0,charge,()=>{
   disc(0,-62,12,null,gold,5);
   path('M-54 36Q-40 19 -40 -22Q-38 -55 0 -56Q38 -55 40 -22Q40 19 54 36Z',wash(-56,92,gold,'#533530b9','#a06831c9',deep),gold,2);
   for(const y of [-32,-23,17,28,36])oval(0,y,y>20?51:40,6,null,light,1.6);
   for(let j=-2;j<=2;j++)disc(j*15,-13,3,gold,deep);
   text('鎮',0,2,26,white);
  });break;
 }
 case 5:{
  if(!front){
   const y=22-60*charge;
   disc(0,y,48*charge,wash(-90,110,white,gold,'#f07131'));
   for(let j=0;j<16;j++)at(0,y,j*T/16,.91*charge,()=>path('M-2 -59L0 -83L2 -59Z',gold));
   for(let j=0;j<4;j++)brush(u=>[-145+230*u,1+j*8-7*sin(7*u+j)],3,light);
  }else{
   const tip=-119+119*strike+99*burst;
   at(tip,0,-.055,.75+.25*strike,()=>{
    silk(u=>[-245+245*u,0],13,0,1,gold);
    path('M0 0L-30 -8H-163V8H-30Z',wash(-8,16,white,gold,deep),light);
    path('M0 0L-162 2L-162 -3Z',white);
    path('M-140 -30L-163 -5H-208V5H-163L-140 30L-156 0Z',deep,gold,2);
    disc(-161,0,5,light,gold);
   });
  }break;
 }
 case 6:{
  for(const side of [-1,1]){
   const x=side*(76-46*strike-4*burst);
   if(!front){
    for(const dir of [-1,1]){
     const X=side===1?118:-210,Y=dir===1?90:-128;
     for(let j=0;j<15;j++){
      const u=j/15,b=(1-strike)*sin(PI*u)*31;
      oval(X+(x-X)*u,Y*(1-u)+b,7,j%2?2:4,deep,j%2?ink:white,1.5,Math.atan2(-Y,x-X));
     }
    }
   }else at(x,0,0,charge,()=>{
    c.scale(side,1);
    path('M-24 -24L-41 -44L13 -32L27 0L14 30L-36 41L-17 17L-4 0Z',wash(-42,84,ink,deep,ink),light,2);
    path('M-20 -26L3 -18L-2 -9Z',gold,white);
    path('M-36 -32L-22 -16L-30 5L-14 -13Z M-31 34L-15 18L-31 7L-23 19Z',white);
    disc(11,0,8,deep,gold,2);
   });
  }break;
 }
 case 7:{
  const x=-131,y=-52;
  if(!front){
   for(let j=0;j<4;j++)disc(47*cos(j*1.57+t),47*sin(j*1.57+t),3,light);
   fade(strike,()=>disc(0,0,46+27*burst,null,gold,1.5));
  }else{
   at(x,y,.31,charge,()=>{
    c.scale(.19+.81*charge,1);
    disc(0,0,48,deep,gold,2);
    disc(0,0,38,wash(-36,72,white,ink,deep),light,2);
    for(let i=0;i<12;i++)at(0,0,i*PI/6+t*.5,1,()=>path('M-5 -43L0 -51L5 -43L0 -37Z',ink,gold));
    spark(0,0,t,1.4+charge);
   });
   for(const k of [-1,1])brush(u=>[x*(1-u),y*(1-u)+k*(7+u*18)],2,gold,0,strike);
   silk(u=>[x*(1-u),y*(1-u)],19,0,strike);
  }break;
 }
 case 8:{
  if(!front){
   for(let j=0;j<5;j++)brush(u=>[-255+369*u,39-7*j+9*cos(11*u+j+t*3)],5,ink+'9b',0,charge);
   ripple(0,43,83*charge,1.7);
  }else{
   for(let i=-3;i<=3;i++){
    const open=S((a+.65-abs(i)*.05)/.55);
    at(0,43,i*(.14+.34*open),(.45+.31*charge+.24*strike)*(1-.055*abs(i)),()=>{
     path('M0 0Q-45 -29 0 -85Q45 -29 0 0Z',wash(-85,85,white,ink+'ca',deep+'b8'),light,1.5);
     path('M0 0Q3 -44 0 -76',null,white,1.3);
    });
   }
   silk(u=>[0,43-162*u],11,0,.27*strike+.73*burst);
   for(let j=0;j<6;j++)spark(57*cos(j*9),32-115*burst*(.6+.4*abs(sin(8*j))),j,.72,gold);
  }break;
 }
 }
 if(front){
  mist(0,0,62*flash,white+'ee');
  spark(0,0,.16,flash*3.5);
  spray(0,0,95,13,a+.04,gold);
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/zhu-xie-yi-ji/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelZhuxieArt={route:key=>routes.get(key)};
})(window);
