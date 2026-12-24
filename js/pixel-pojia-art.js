(function(root){
'use strict';
const cues=[["護法真君","shatterstamp",1.22],["狂戰真君","rendingmaul",1.09],["影殺真君","voidpins",0.93],["道法真君","cinnabarfracture",1.43],["鐵壁真君","siegebreak",1.25],["劍仙真君","sunderline",1.16],["鏈甲真君","hooktear",1.34],["靈智真君","resonantfault",1.45],["雲霄真君","cycloneshear",1.13]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-9.6, -12.7, -10.5, -9.3, -10.1, -11.6, -10.0, -8.6, -9.6];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const dx=[34,119,97,12,92,116,29,17,49][id]*unit*S((a+.47)/.45)*(1-S((a-.16)/.49));
 const lift=[3,32,11,19,0,12,4,23,41][id]*unit*Math.sin(Math.PI*S((a+.64)/1.23));
 const frame=[0,3,7,8].includes(id)?(a<-.6||a>.43?0:a<-.1?4:5):a<-.45||a>.42?0:a<-.08?2:a<.22?3:2;
 const sword=a<-.3?(a>-.46?3:0):a<-.09?4:a<.12?5:a<.31?6:0;
 return {dx,lift,flip:1,frame,sword};
}
const palette=[
 ['#fff4b6','#65f1d1','#144450'],['#fff1ac','#ff6638','#771d22'],['#fcdfff','#bb74ff','#341851'],
 ['#fff0a3','#ff6335','#7d141d'],['#fff3c0','#ffad56','#512d25'],['#f7ffff','#6aceff','#1f3972'],
 ['#fff5c3','#f49c47','#5b2732'],['#ffe9ff','#e2a2ff','#4c247e'],['#edffff','#68eeda','#164655']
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
  c.fillStyle=wash(0,arena.height,'#241527df','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(tx,ty-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const cast=S((a+.58)/.58),split=S((a+.035)/.24),fall=S(a/.61);
 const burst=1-S((a-.14)/.43),mark=S((a-.12)/.33);
 const steel='#515576',black='#171526',gold='#ffe29b';
 const metal=wash(-41,81,'#d6e6ff',steel,black,steel);
 c.translate(0,-49);
 function shard(x,y,r,k){
  at(x,y,r,k,()=>{
   path('M-8 -5L3 -14L10 2L0 10L-9 6Z',wash(-11,22,light,deep,black),ink,1.1);
   path('M3 -14L0 1L-8 -5Z',white);
  });
 }
 function crack(d,k=1){
  path(d,null,black,5*k);path(d,null,ink,3*k);path(d,null,white,1.1*k);
 }
 function link(x,y,r,k){
  oval(x,y,10*k,5*k,null,black,6*k,r);
  oval(x,y,10*k,5*k,null,ink,3.4*k,r);
  oval(x,y,9*k,4*k,null,light,1.2*k,r);
 }
 function sigil(x,y,k){
  at(x,y,0,k,()=>{
   path('M-19 -32H19V34L0 27L-19 34Z',wash(-32,66,'#fff6bd',gold,'#d37748'),light,1.5);
   path('M-15 -26H15V20H-15Z M-10 -21H10 M-9 15H9',null,'#9d1b12',1.5);
   c.fillStyle='#99131a';c.font='bold 26px serif';c.textAlign='center';c.fillText('破',0,9);
  });
 }
 function blade(x,y,b,k){
  at(x,y,b,k,()=>{
   path('M0 -63L7 -37L4 8L16 3L12 13H3V33H-3V13H-12L-16 3L-4 8L-7 -37Z',wash(-62,96,white,ink,deep),light,1.4);
   path('M0 -58L-4 6H0Z',white);
  });
 }
 function shell(side){
  const push=[22,37,19,24,38,32,58,42,36][id]*split;
  const twist=[.2,.58,.24,.33,.48,.05,.4,.67,.95][id]*split;
  at(push,fall*39+(id===5?side*26*split:0),twist,1,()=>{
   path('M0 -26L19 -35L41 -23L32 -8L31 18L7 37L0 32L7 8L0 1L9 -11L0 -10Z',metal,light,1.65);
   path('M5 -22L20 -29L32 -22L26 -11L16 -13 M9 28L26 14L27 -3L17 4L10 1',null,ink,2);
   path('M12 -18L21 -23L25 -19L18 -16Z',light);
   if(a>=0)crack('M3 1L16 -6L14 -1L29 -9 M13 17L21 8L15 9L19 0',.69);
  });
 }
 fade(burst,()=>{
  if(!front){
   mist(0,0,105,ink+'74');
   fade(cast,()=>ripple(0,48,71+18*split,1.6));
   if(id===7){
    for(let j=0;j<7;j++){
     const b=j*T/7+t*1.7;
     at(75*cos(b),49*sin(b),b+PI/2,.68+.2*cast,()=>{
      path('M0 -24L13 0L0 26L-13 0Z',wash(-24,47,white,ink,deep),light);
      path('M0 -24V25L-13 0Z',deep,light);
      silk(u=>[0,20+63*u],1.7,0,cast);
     });
    }
   }
   if(id===0||id===3){
    at(0,-4,t*.66,.66+.33*cast,()=>{
     oval(0,0,68,68,null,ink,2);
     for(let j=0;j<12;j++)at(0,0,T*j/12,1,()=>path('M-8 -61L0 -72L8 -61M0 -61V-53',null,light,1.7));
    });
   }
  }else{
   fade(S(t/.68)*(1-S((a-.06)/.31))*[.83,.78,.52,.55,.8,.7,.94,.49,.6][id],()=>pair(shell));
   if(id===0){
    at(0,-103+55*cast-18*split,0,.56+.44*cast,()=>{
     path('M-39 -13H39V17H-39Z M-19 -14V-22L-10 -32H10L19 -22V-14Z',wash(-33,50,light,ink,deep),gold,2);
     path('M-39 10H39M-33 -6H33M-10 -16L0 -28L10 -16Z',null,gold,2);
     for(let j=-2;j<=2;j++)path('M'+(j*13-4)+' -3l4 7l4 -7',null,light,1.7);
    });
    if(a>=0)crack('M0 -28L-7 -9L7 -12L-4 14L7 9L-2 39');
   }else if(id===1){
    at(-84+64*cast,-62+51*cast,-1.44+1.79*cast,.68+.32*cast,()=>{
     path('M-96 4L34 -7L37 1L-96 12Z',deep,gold,2);
     path('M-4 -6L-16 -35L31 -55Q61 -3 30 41L-14 24L-1 8Z',wash(-51,95,ink,black,ink),light,2);
     path('M31 -55Q61 -3 30 41L20 36Q43 -2 22 -51Z',light);
    });
    if(a>=0)crack('M16 -53L-2 -12L9 -16L-21 49',1.5);
   }else if(id===2){
    for(let j=-1;j<=1;j++){
     const k=S((a+.55-j*.14)/.44);
     at(-147*(1-k)+6*j,-41*(1-k)+22*j,.18+j*.44,k,()=>{
      path('M10 0L-58 -4L-76 -11L-68 0L-76 11L-58 4Z',wash(-9,18,light,deep,ink),light);
      path('M-56 0H9',null,ink,2);spark(8,0,.3,1.3);
     });
    }
    if(a>=0)crack('M-6 -23L22 -11L14 -9L32 8L11 4L22 22L5 19',.81);
   }else if(id===3){
    at(-129*(1-cast),-59*(1-cast),-.26+.39*cast,1,()=>{
     sigil(0,-6,1.19);
     for(let j=-2;j<=2;j++)brush(u=>[j*10+6*sin(t*18+u*7),21-63*u],3.6,ink,0,S((a-.055)/.25));
     if(a>=.16)crack('M-19 -12L-3 -4L-9 4L22 14',.78);
    });
   }else if(id===4){
    at(-129*(1-cast),6,0,.82+.18*cast,()=>{
     path('M-90 -14H-31L15 0L-31 14H-90Z',wash(-14,28,light,steel,black,ink),gold,2);
     for(let j=0;j<3;j++)path('M'+(-79+17*j)+' -16l8 16l-8 16',null,ink,5);
     path('M-32 -14L15 0L-30 0Z',white);
    });
    if(a>=0)for(let j=0;j<8;j++){
     const b=T*j/8,r=25+128*fall;
     oval(cos(b)*r,sin(b)*r,4,4,steel,gold,1.7);
    }
   }else if(id===5){
    at(0,0,-.76,1,()=>{
     silk(u=>[-109+217*u,0],4.6,0,cast);
     blade(-97+149*cast,0,1.57,.88);
     if(a>=0)crack('M-89 1H86',.78);
    });
   }else if(id===6){
    pair(()=>{
     at(22+46*split,0,-.24,1,()=>{
      for(let j=0;j<4;j++)link(9+j*14,0,0,1);
      path('M21 -7Q-23 -34 -20 5L-7 -7Q-3 -11 13 4Z',ink,light,2);
     });
    });
   }else if(id===7){
    if(a>=0)for(let j=0;j<6;j++)at(0,0,T*j/6,1,()=>crack('M0 0L24 -7L20 -1L55 -4',.74));
   }else{
    for(let j=0;j<4;j++)at(0,0,t*6+j*PI/2,1,()=>{
     silk(u=>[72*cos(u*1.92),48*sin(u*1.92)],4,0,cast);
     for(let m=0;m<3;m++)shard(47+13*m,12*m-9,t*14+m,.6);
    });
   }
   fade(.53*flash,()=>mist(0,0,71,light));
   spray(0,0,132,22,a+.095);
   if(a>=0)for(let j=0;j<11;j++){
    const b=j*2.4,r=(29+fall*109)*(.63+.37*abs(sin(j)));
    shard(r*cos(b),Math.min(59,r*sin(b)*.73+19*fall*fall),b+fall*6,(.31+j%3*.21)*(1-fall));
   }
  }
 });
 if(front)fade(mark,()=>{
  // Keep the broken breastplate off the face after the opening burst.
  at(0,6,0,1,()=>{
   const slope=[0,.3,-.55,.42,1.49,.79,.08,-.16,-.34][id];
   at(0,0,slope,1,()=>crack('M0 -23L-6 -6L5 -8L-4 9L5 6L0 22',.75));
   if(id===2)for(let j=-1;j<=1;j++)spark(14,j*12,.23,.51,ink);
   if(id===7)for(let j=0;j<5;j++)at(0,0,j*T/5,1,()=>crack('M0 0L16 -6',.5));
  });
  at(45,-36+2*sin(5*t),0,.88,()=>{
   path('M0 -17L17 -10L14 8L0 19L-14 8L-17 -10Z',black,ink,2);
   crack('M2 -17L-5 -1L4 -4L-1 17',.73);
   path('M-8 20L0 27L8 20',null,'#ff7859',3);
  });
 });
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/po-jia-zhou/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelPojiaArt={route:key=>routes.get(key)};
})(window);
