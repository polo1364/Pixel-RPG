(function(root){
'use strict';
const cues=[["護法真君","brahmabell",1.32],["狂戰真君","lionvambrace",1.13],["影殺真君","moonguards",1.01],["道法真君","trigramedict",1.47],["鐵壁真君","gildedgates",1.4],["劍仙真君","swordcanopy",1.27],["鏈甲真君","vajramail",1.36],["靈智真君","sunmudra",1.54],["雲霄真君","garudamantle",1.23]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-7.8, -8.8, -11.4, -8.5, -8.1, -9.5, -6.5, -8.7, -10.4];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const lift=[0,2,9,14,0,7,0,16,21][id]*unit*Math.sin(Math.PI*S((a+.61)/1.15));
 const frame=a<-.65||a>.54?0:a<-.15?4:5;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:0,lift,flip:1,frame,sword};
}
const palette=[
 ['#fff6bc','#ffbf4d','#814322'],['#ffeeb0','#ff9642','#8b2922'],['#fff7cc','#ffcf80','#50375c'],
 ['#fffac4','#febd4e','#8e2722'],['#fff0b2','#dca252','#61352c'],['#fff8dc','#ffdd7f','#455171'],
 ['#fff5ad','#f5a445','#613343'],['#fff5b6','#ffcc63','#95422d'],['#fffed6','#ffd37d','#854829']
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
  c.fillStyle=wash(0,arena.height,'#20132aed','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist(sx,sy-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(arena.px,sy);
 c.globalAlpha=alpha;

 const summon=S(t/(duration-.21)),lock=S((a+.37)/.39),rest=S((a-.15)/.55);
 const recoil=arena.recoil||0,power=1-rest;
 const glow=.6+.4*power+.23*recoil,scale=(.56+.44*summon)*(1-.22*rest+.035*recoil);
 const gold='#ffdf86',red='#ae3629',dark='#381d29';
 c.translate(0,-51+(arena.py-sy));
 function gem(x,y,r,col=ink){
  at(x,y,0,r,()=>{
   path('M0 -1.3L1 0L0 1.3L-1 0Z',col,light,.19);
   path('M0 -1L.73 0H0Z',white);
  });
 }
 function ring(x,y,r,w=2){
  oval(x,y,r,r,null,deep,w+2);
  oval(x,y,r,r,null,ink,w);
  oval(x,y,r-1,r-1,null,light,.8);
 }
 function metal(y,h){
  return wash(y,h,light,ink,deep,ink,light);
 }
 function crest(x,y,r){
  at(x,y,0,r,()=>{
   ring(0,0,10,3);
   pair(()=>path('M1 -5L8 -16L7 -8L13 -9L7 -2L4 -2',ink,light,.85));
   gem(0,0,6,red);
  });
 }
 if(!front){
  fade(power,()=>{
   mist(0,-4,103,ink+'66');
   ripple(0,52,84-24*lock,1.4,ink);
   if(a>=0)ripple(0,52,62+42*S(a/.49),2,light);
  });
  fade(.38+.41*recoil,()=>oval(0,2,51,57,ink+'15',light,1.1));
 }
 fade(glow,()=>{
  at(0,0,0,scale,()=>{
   if(id===0){
    at(0,-35*(1-lock),0,1,()=>{
     if(!front){
      ring(0,-83,9,4);
      path('M-79 52Q-57 34 -58 -16Q-58 -75 0 -75Q58 -75 58 -16Q57 34 79 52Z',ink+'30',ink,5);
      pair(()=>{
       path('M6 -72Q42 -65 44 -22Q44 30 64 51',null,light,1.5);
       for(let i=0;i<4;i++)gem(51,-17+i*14,4);
      });
      path('M-49 -45Q0 -61 49 -45M-52 -39Q0 -54 52 -39',null,light,2);
     }else{
      path('M-75 43Q0 60 75 43L80 55Q0 72 -80 55Z',metal(42,23),light,1.5);
      crest(0,-63,1.06);
      for(let j=-3;j<=3;j++)gem(j*20,58-j*j*.71,3.2,deep);
     }
    });
   }else if(id===1){
    if(front)pair(()=>{
     at(50+39*(1-lock),-16+rest*9,-.18,1,()=>{
      for(let j=3;j>0;j--)at(2+j*2,10+11*j,0,1,()=>{
       path('M-15 -9L10 -13L18 1L1 9L-13 4Z',metal(-12,23),light);
      });
      path('M0 -31L11 -23L25 -26L23 -12L31 -4L21 11L25 21L5 17L0 29L-6 18L-21 20L-18 6L-28 -4L-19 -14L-22 -26L-10 -20Z',metal(-31,60),light,1.4);
      path('M-16 -14L0 -21L16 -14L13 7L0 16L-13 7Z',dark,ink,2);
      pair(()=>{
       path('M2 -6L15 -11L10 -4L4 -3Z',light);
       path('M6 8L12 4L8 20Z',white);
      });
      path('M-7 1L0 -3L7 1L0 7Z',ink);
      gem(0,-15,5,red);
     });
    });
   }else if(id===2){
    pair(side=>{
     if(front!==(side===1))return;
     at(0,0,(1-lock)*PI*1.46+.13*sin(4*t),.89,()=>{
      path('M-19 -79C99 -70 101 51 4 80C71 41 65 -51 -19 -79Z',metal(-79,159),light,2);
      path('M15 -64Q96 -10 31 60',null,white,2);
      crest(64,-4,.81);
      fade(power,()=>silk(u=>[83*sin(PI*u),-89*cos(PI*u)],1.55));
     });
    });
   }else if(id===3){
    if(!front)at(0,0,(1-lock)*PI,1,()=>{
     ring(0,0,72);ring(0,0,49,1);
     for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
      c.fillStyle=light;
      for(let m=0;m<3;m++){
       const y=-68+6*m;
       if(j&(1<<m)){c.fillRect(-13,y,11,3);c.fillRect(2,y,11,3)}
       else c.fillRect(-13,y,26,3);
      }
     });
    });
    if(front)pair(()=>at(55,6-65*(1-lock),.14,1,()=>{
     path('M-12 -35H12V38L0 32L-12 38Z',wash(-35,73,light,ink,gold),white);
     path('M-8 -29H8M0 -33V-17M-7 -24L6 -14L-5 -8V2H7V-6L0 5V24L7 16M-8 9L-4 17M-7 28H7',null,red,2.4);
    }));
   }else if(id===4){
    if(front)pair(()=>at(54+46*(1-lock),0,0,1,()=>{
     path('M-18 -60L0 -73L22 -60V58L0 68L-18 59Z',metal(-73,141),light,2);
     path('M-12 -54H16V51H-12Z',dark,light);
     for(let j=-2;j<=2;j++)if(j)for(let k=-1;k<=1;k++)oval(2+k*9,21*j,2,2,ink,light,.75);
     path('M-15 -11H17V1H-15Z',ink,light);
     crest(1,-7,.79);
     ring(1,7+6*lock,10,4);
     gem(1,-58,5);gem(1,56,5);
    }));
   }else if(id===5){
    if(!front)for(let j=-3;j<=3;j++){
     const k=S((t-abs(j)*.13)/.73);
     at(0,7,j*.61,1,()=>at(0,-49-21*(1-lock),0,k,()=>{
      path('M0 -50L7 -28L4 0L16 -5L10 5H3V22H-3V5H-10L-16 -5L-4 0L-7 -28Z',wash(-50,72,white,ink,deep),light,1.4);
      path('M0 -45V-1H-4Z',deep);
      gem(0,2,4,red);
     }));
    }
    if(front)pair(()=>silk(u=>[77*cos(u*1.55),16+27*sin(u*1.55)],2));
   }else if(id===6){
    pair(side=>{
     for(let j=0;j<11;j++){
      const u=j/10,x=-61+122*u,y=-42+81*u+15*sin(PI*u)+25*(1-lock);
      if(front!==(abs(x)>28||y>2))continue;
      at(x,y,.38+.5*(1-u),S((t-j*.069)/.48),()=>{
       oval(0,0,10,5,null,dark,6);
       oval(0,0,10,5,null,ink,4);
       oval(0,-1,10,5,null,light,1);
      });
     }
    });
    if(front)at(0,13,PI/4,lock,()=>{
     path('M-14 -14H14V14H-14Z',deep,light,2);
     for(let j=0;j<4;j++)at(0,0,j*PI/2,1,()=>path('M-6 -1V-19H6V1',null,ink,3));
     gem(0,0,8,red);
    });
   }else if(id===7){
    if(!front){
     mist(0,-25,88,ink+'a8');ring(0,-21,60,4);
     for(let j=0;j<24;j++)at(0,-21,j*T/24+t*.23,1,()=>path('M-3 -66L0 -78L3 -66Z',j%2?ink:light));
    }else pair(()=>at(57+29*(1-lock),8+.9*sin(t*5),.24,.87,()=>{
     path('M-14 40L-17 20Q-24 9 -30 -7Q-32 -16 -25 -14L-13 -2V-36Q-10 -44 -5 -37V-15L-4 -49Q1 -57 5 -49V-16L7 -42Q12 -49 15 -41V-10L17 -30Q23 -37 25 -27L23 6Q22 20 13 28V40Z',metal(-52,92),light,2);
     crest(1,7,.79);
     path('M-17 32H15V44H-17Z',deep,light,2);
    }));
   }else{
    if(!front)pair(()=>{
     for(let j=0;j<7;j++)at(23,18+j*3,.23+j*.194+rest*.15,.96-.065*j,()=>{
      const h=112*summon;
      path('M0 0Q-18 -36 0 -'+h+'Q24 -28 0 0Z',metal(-h,h+1),light,1.1);
      path('M0 0L0 -'+h,null,white,1.4);
     });
    });
    if(front)pair(()=>at(45,-4,.31,1,()=>{
     for(let j=2;j>=0;j--)at(j*5,j*11,0,1,()=>path('M-14 -13L3 -20L22 -10L30 8L1 2L-12 9Z',metal(-20,30),light));
     gem(2,-7,6,deep);
    }));
   }
  });
 });
 if(front){
  fade(power,()=>{
   spray(0,-5,125,30,a+.093,gold);
   fade(.65*flash,()=>mist(0,-15,75,light));
  });
  fade(recoil,()=>spark(48,1,.14,2.6));
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/jin-gang-hu-ti/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelJingangArt={route:key=>routes.get(key)};
})(window);
