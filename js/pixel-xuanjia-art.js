(function(root){
'use strict';
const cues=[["護法真君","basaltreturn",1.21],["狂戰真君","hornback",1.07],["影殺真君","obsidianquills",0.96],["道法真君","thunderdrum",1.31],["鐵壁真君","ramplate",1.24],["劍仙真君","scabbardecho",1.19],["鏈甲真君","reboundcoil",1.29],["靈智真君","prismrecoil",1.35],["雲霄真君","squallscale",1.16]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-5.7, -9.5, -3.5, -7.7, -4.8, -9.3, -5.6, -9.3, -8.2];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const lift=[0,0,6,9,0,4,0,12,11][id]*unit*Math.sin(Math.PI*S((a+.61)/1.15));
 const frame=a<-.65||a>.54?0:a<-.15?4:5;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:0,lift,flip:1,frame,sword};
}
const palette=[
 ['#ffe6ac','#62d9ce','#122f39'],['#ffebb1','#ff7748','#391f2b'],['#eadbff','#af94fc','#201d3d'],
 ['#fff3bc','#8facff','#24213c'],['#ffde97','#cf9e64','#282433'],['#ecfcff','#7acbff','#1a2645'],
 ['#fff4ce','#f4955f','#36243a'],['#fef1ff','#c893ff','#211b42'],['#f6ffeb','#6ce3f4','#102d43']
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
  c.fillStyle=wash(0,arena.height,'#11142adc','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist(sx,sy-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(arena.px,sy);
 c.globalAlpha=alpha;
 const lift=sy-arena.py;
 const charge=S(t/(duration-.13)),fit=S((a+.46)/.46),settle=S((a-.14)/.46);
 const age=arena.counterAge??-1;
 const strike=age<0?0:exp(-age*14),spent=arena.lastCounter?S(age/.31):0;
 const size=(.49+.51*charge)*(1-.21*settle-.095*strike);
 const charcoal='#141326',steel='#424560',gold='#ffe4a1';
 function plate(d,h=48){
  path(d,wash(-h,h*2,ink,deep,charcoal,steel,deep),light,1.6);
 }
 function facet(x,y,b,k){
  at(x,y,b,k,()=>{
   plate('M0 -26L13 -5L10 13L0 23L-12 5L-10 -9Z',27);
   path('M0 -25L3 2L-11 5Z',ink);
   path('M0 -25L3 2L10 13L0 23Z',null,light,1);
  });
 }
 function hex(x,y,k){
  at(x,y,0,k,()=>{
   plate('M0 -22L19 -11V11L0 22L-19 11V-11Z',22);
   path('M0 -15L12 -8V8L0 15L-12 8V-8Z',null,ink,1.5);
   spark(0,0,0,.68,gold);
  });
 }
 function rim(x,y,r){
  oval(x,y,r,r,deep,light,2);
  oval(x,y,r-5,r-5,charcoal,ink,2);
  for(let j=0;j<8;j++)oval(x+(r-3)*cos(j*T/8),y+(r-3)*sin(j*T/8),1.7,1.7,gold);
 }
 function horn(x,y,b,k){
  at(x,y,b,k,()=>{
   path('M-13 13Q-13 -10 34 -34Q12 -15 9 11Z',wash(-34,47,white,ink,deep),light,1.6);
   path('M-5 3L13 -4M-2 -4L16 -9',null,deep,2);
  });
 }
 function quill(x,y,b,k){
  at(x,y,b,k,()=>{
   plate('M0 11L-10 -7L-4 -5L-12 -21L-6 -17L-7 -32L0 -57L9 -18L4 -23L11 -6L5 -9Z',48);
   path('M0 -52L0 8L3 -15Z',ink);
  });
 }
 function coil(x,y,k,b){
  oval(x,y,8*k,19*k,null,charcoal,6*k,b);
  oval(x,y,8*k,19*k,null,ink,3*k,b);
  oval(x,y,7*k,18*k,null,light,1*k,b);
 }
 c.translate(0,-51-lift);
 fade(1-spent,()=>{
  if(!front){
   mist(0,-3,101,ink+'66');
   fade(1-settle,()=>ripple(0,52+lift,76*charge,1.4,ink));
   fade(settle,()=>oval(0,0,52,58,deep+'30',ink+'67',1.4));
  }
  at(-strike*9,0,0,size,()=>{
   pair(side=>{
    const x=48+24*(1-fit)+spent*34;
    if(id===0){
     if(!front){
      for(let j=-1;j<=1;j+=2)hex(x-22,31*j,.79);
      hex(x+20,0,.86);
     }else{
      for(let j=-1;j<=1;j++)hex(x-5*j*j,31*j,.78);
     }
    }else if(id===1){
     if(front)at(x,-13,.17,1,()=>{
      for(let j=2;j>=0;j--)at(j,22*j,0,1,()=>{
       plate('M-17 -16L4 -26L24 -11L18 14L1 22L-17 8Z',24);
       path('M-16 -6L3 6L22 -3L3 12Z',ink);
      });
      horn(7,-19,.18,1.06);horn(16,-1,.57,.71);
      spark(2,-6,0,1,gold);
     });
    }else if(id===2){
     if(!front)for(let j=0;j<5;j++)quill(x-24,j*10-3,.18+j*.39,.8+.32*sin(j*.72));
     else for(let j=0;j<3;j++)quill(x-13,23+j*7,.98+j*.53,.64);
    }else if(id===3){
     if(front)at(x+9,1,0,1,()=>{
      rim(0,0,29);
      for(let j=0;j<3;j++)at(0,0,t+j*T/3,1,()=>path('M0 -19L8 -7L3 -8L6 0L-7 -12L-1 -11Z',ink,light));
      spark(0,0,0,.77,gold);
     });
     else for(let j=-1;j<=1;j+=2)at(x-10,j*42,0,1,()=>{rim(0,0,17);spark(0,0,.5,.91)});
    }else if(id===4){
     if(front)at(x,0,0,1,()=>{
      plate('M-15 -54L17 -45L26 -30V29L17 46L-15 54Z',54);
      for(let j=-1;j<=1;j++){
       at(6,j*28,0,1,()=>{
        plate('M-16 -12H16L22 0L16 12H-16Z',13);
        path('M-7 -9L4 0L-7 9M4 -9L15 0L4 9',null,ink,2.6);
        oval(-12,0,2,2,gold);
       });
      }
     });
    }else if(id===5){
     if(!front)for(let j=0;j<3;j++)at(x-31+j*14,13+j*7,.21+j*.34,.96-j*.065,()=>{
      plate('M-6 -58H6V39L0 51L-6 39Z',58);
      path('M-2 -48V38L2 28V-48Z',ink);
      path('M-3 -84H3V-57H-3Z M-14 -58H14L9 -52H-9Z',deep,gold,1.6);
     });
     else facet(x,15,.34,.88);
    }else if(id===6){
     if(front)at(x-4,0,0,1,()=>{
      for(let j=-3;j<=3;j++)coil(11*cos(j*.8),j*14,.96,1.5-j*.26);
      hex(12,0,.78);
     });
    }else if(id===7){
     if(!front)for(let j=-2;j<=2;j++)facet(x+15-7*j*j,25*j,PI/2+j*.73,1.24-abs(j)*.19);
     else facet(x,2,.24,1.4);
    }else{
     if(front)at(x,-23,0,1,()=>{
      for(let j=3;j>=0;j--)at(8*sin(j),j*16,.32,1,()=>{
       plate('M-14 -15L22 -20L17 1L-4 19L-16 10Z',18);
       path('M-14 -9L17 -13L-3 11Z',ink);
      });
     });
     else for(let j=0;j<3;j++)silk(u=>[x+21*sin(u*PI),-64+103*u+12*j],2);
    }
   });
  });
  if(front)fade(1-settle,()=>spray(0,-4,117,22,a+.1));
 });
 if(front&&arena.reflected&&age>=0&&age<.54){
  const p=S(age/.265),end=tx-arena.px,x=44+(end-44)*p,dir=arena.lastCounter?-1:1;
  fade(1-S((age-.22)/.29),()=>{
   mist(49,0,64*strike,light);
   spray(48,0,78,17,age+.043);
   if(id===0){
    for(let j=2;j>=0;j--)at(x-j*22,0,0,1,()=>{
     c.scale(.52,1);
     const r=1.91-j*.4;
     path('M0 -25L22 -12V12L0 25L-22 12V-12Z',ink+'35',light,2.7);
     oval(0,0,r*24,r*24,null,ink,2);
    });
   }else if(id===1){
    for(const s of [-1,1])horn(x-13,19*s,.66+.38*s,1.08);
    silk(u=>[42+u*(x-42),8*dir*sin(PI*u)],6);
   }else if(id===2){
    for(let j=-2;j<=2;j++)quill(x-21*abs(j),j*16,PI/2+j*.17,.69);
   }else if(id===3){
    for(let j=-1;j<=1;j+=2){
     const bolt=u=>[51+(x-51)*u,j*17*sin(PI*u)+12*sin(u*31+j*2)*sin(u*11+age*20)];
     brush(bolt,6,ink,0,1,65);brush(bolt,2.1,white,0,1,65);
    }
   }else if(id===4){
    for(let j=-1;j<=1;j+=2)silk(u=>[52+(x-52)*u,j*10],4);
    at(x,0,0,1,()=>{
     plate('M-26 -21H4L17 -12V12L4 21H-26L-13 0Z',21);
     path('M-12 -17L4 0L-12 17',null,ink,4);
    });
   }else if(id===5){
    for(let j=-1;j<=1;j++){
     silk(u=>[x-36+59*u-12*sin(PI*u)+j*16,dir*(61-120*u)],j?2:6);
    }
   }else if(id===6){
    for(let j=0;j<9;j++)coil(45+(x-45)*j/9,19*sin(j*PI/9)*dir,.68,1.4);
    at(x,0,0,1,()=>path('M-18 -9L23 0L-18 20L-7 2Z',deep,light,2));
   }else if(id===7){
    for(let j=-1;j<=1;j++){
     silk(u=>[45+(x-45)*u,41*j*sin(u*PI)],3.6);
     facet(x-12*abs(j),23*j,1.57,.66);
    }
   }else{
    for(let j=0;j<4;j++)silk(u=>[x-103*u,39*u*sin(11*u+j*PI/2+t*13)],3.8);
   }
   if(age>.19){mist(end,0,52,ink+'cd');spark(end,0,dir*.5,2.7)}
  });
  spray(end,0,114,22,age-.18);
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/xuan-jia-fan-zhen/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1]+'-cast',responses:['first','last'].map(part=>'dungeon_'+cues[index][1]+'-'+part),hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelXuanjiaArt={route:key=>routes.get(key)};
})(window);
