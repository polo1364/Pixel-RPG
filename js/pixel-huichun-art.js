(function(root){
'use strict';
const cues=[["護法真君","dewcarapace",1.24],["狂戰真君","emberpeony",1.11],["影殺真君","mothreturn",1.02],["道法真君","springvase",1.48],["鐵壁真君","bamboorenew",1.38],["劍仙真君","plumblossom",1.29],["鏈甲真君","jadepulse",1.41],["靈智真君","dawnlotus",1.56],["雲霄真君","swallowrain",1.32]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-8.7, -9.4, -9.2, -9.4, -7.3, -8.7, -7.7, -8.1, -8.5];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const lift=[3,0,8,10,0,4,2,19,14][id]*unit*Math.sin(Math.PI*S((a+.61)/1.15));
 const frame=a<-.65||a>.54?0:a<-.15?4:5;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:0,lift,flip:1,frame,sword};
}
const palette=[
 ['#fff8bd','#63efca','#164e49'],['#ffec99','#ff7867','#8c2542'],['#ecffb5','#70f8d4','#16606b'],
 ['#dffff6','#73eaff','#165368'],['#fffbb8','#a7e766','#24533a'],['#fff1e3','#ff96bc','#8f365e'],
 ['#fff5b1','#66f5ae','#165446'],['#fff2ab','#ffb1e6','#733474'],['#f7ffd1','#6ae6ef','#164e73']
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
  c.fillStyle=wash(0,arena.height,'#0e2428dc','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist(sx,sy-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(sx,sy);
 c.globalAlpha=alpha;
const bloom=S((a+.61)/.72),pulse=S((a+.09)/.24),ease=S((a-.1)/.68);
 const breath=1-ease,rise=S(t/(duration-.12)),life=1-S((a-.19)/.57);
 const lift=[3,0,8,10,0,4,2,19,14][id]*sin(PI*S((a+.61)/1.15));
 const mint='#9bffbc',gold='#ffe797';
 function leaf(x,y,b,k,col=mint){
  at(x,y,b,k,()=>{
   path('M0 0Q-17 -15 0 -39Q15 -17 0 0Z',wash(-39,39,col,'#359c72','#12504a'),col,.8);
   path('M0 0L-1 -15L0 -31M-1 -13L5 -22M-1 -18L-6 -23',null,light,.7);
  });
 }
 function flower(x,y,b,k,n=5){
  at(x,y,b,k,()=>{
   for(let j=0;j<n;j++)at(0,0,T*j/n,1,()=>{
    path('M0 0C-15 -9 -11 -26 0 -20C10 -26 14 -9 0 0Z',wash(-21,21,white,ink,deep),light,.85);
    path('M0 -2L0 -12',null,light,.86);
   });
   oval(0,0,4,4,gold,white);spark(0,0,-b,.79);
  });
 }
 function bead(x,y,k){
  mist(x,y,k*2.1,ink+'9a');
  oval(x,y,k,k,wash(y-k,k*2,light,ink,deep),white,1);
  oval(x-.3*k,y-.37*k,.26*k,.21*k,white);
 }
 function butterfly(x,y,b,k){
  at(x,y,b,k,()=>{
   c.scale(.68+.3*sin(t*19+b),1);
   pair(()=>{
    path('M0 1Q6 -15 26 -20Q25 -2 13 1Q22 7 11 19Q6 19 0 3Z',wash(-21,40,light,ink,deep),white);
    path('M0 1L19 -13L10 0Z M1 3L13 6L10 13Z',deep);
    oval(15,-7,2,2,gold);
    path('M0 0Q1 -10 6 -11',null,light);
   });
   spark(0,0,0,1);
  });
 }
 function petal(x,y,b,k){
  at(x,y,b,k,()=>{
   path('M0 0Q-27 -19 0 -57Q25 -18 0 0Z',wash(-57,57,white,ink,deep),light,1.3);
   path('M0 -2Q-6 -17 0 -42Q4 -21 0 -2',null,light,1);
  });
 }
 fade(life,()=>{
  if(!front){
   mist(0,-52,109,ink+'6c');
   fade(rise,()=>ripple(0,2,51+22*pulse,1.6,mint));
  }
  if(id===0){
   if(!front)at(0,-58,-.52*(1-rise),rise,()=>{
    path('M0 -64L56 -32V32L0 64L-56 32V-32Z',deep+'88',ink,3);
    path('M0 -54L47 -27V27L0 54L-47 27V-27Z',null,light);
    for(let j=0;j<6;j++){
     const b=j*T/6;
     flower(64*sin(b),-64*cos(b),b,.23+.46*bloom,6);
    }
   });
   if(front)bead(0,-155+99*S((a+.56)/.56),8*open*breath);
  }else if(id===1){
   if(!front)pair(()=>{for(let j=0;j<3;j++)leaf(13,2,.36+j*.36,(1.8-j*.19)*rise)});
   for(let j=-3;j<=3;j++)if(front===(j%2===0)){
    const k=S((a+.58-.075*abs(j))/.58);
    flower(j*26,-8-j*j*4-j%2*8-29*ease,.7*j+k,.95*k,7);
   }
   if(front)for(let j=0;j<9;j++){
    const k=(t+j*.371)%1;
    petal(70*cos(j*3.85+k),-95*k,1.1*sin(j+t*5),.19*sin(PI*k));
   }
  }else if(id===2){
   pair(side=>{
    const v=S((a+.72)/.86),p=u=>[96-89*u,-15-48*u-56*sin(u*PI)+12*side];
    if(!front)silk(p,2.4,max(0,v-.73),v);
    else{
     butterfly(...p(v),-.32+side*.17,.94*open);
     butterfly(...p(v*.56),-.77,.44*bloom);
    }
   });
  }else if(id===3){
   if(!front){
    at(65,-124,-1.08*rise,.95*open,()=>{
     path('M-7 -27H7L6 -12Q30 12 10 22H-10Q-29 10 -6 -12Z',wash(-27,49,white,ink,deep),light,1.8);
     path('M-9 -26H9M-12 19H12M-14 -5Q0 0 14 -5',null,gold,3);
     flower(0,6,0,.4);
    });
    silk(u=>[42-44*sin(u*1.7),-136+129*u*u],3.3,0,rise);
    for(let j=0;j<12;j++){
     const v=(t*1.74+j/12)%1;
     bead(36-64*v+32*sin(j*1.92)*v,-130+122*v*v,1+j%3);
    }
   }else pair(()=>{for(let j=0;j<4;j++)leaf(32+j*11,3,j*.39-.5,bloom*(.6+j*.18))});
  }else if(id===4){
   if(!front)pair(side=>{
    for(let j=0;j<2;j++)at(43+j*20,0,.08+j*.14,1,()=>{
     for(let m=0;m<(j?3:5);m++){
      const k=S((t-.16*m-.21*j)/.41);
      if(!k)continue;
      at(0,-28*m,0,k,()=>{
       path('M-5 0Q-3 -12 -5 -27H5Q3 -12 5 0Z',wash(-27,27,ink,deep),mint);
       path('M-6 -26H6',null,light,2);
       leaf(0,-25,m%2?-.97:1.03,.84*bloom);
       leaf(0,-25,m%2?-1.55:1.53,.64*bloom);
      });
     }
    });
   });
   else pair(()=>silk(u=>[59*(1-u),-104+64*u+16*sin(PI*u)],2.2,0,bloom));
  }else if(id===5){
   if(!front){
    const branch=u=>[-85+161*u,-4-111*u-28*sin(u*PI)];
    brush(branch,5,'#673349',0,rise);brush(branch,1.2,light,0,rise);
    fade(rise,()=>path('M-54 -42L-73 -83L-71 -117M-31 -65L-11 -132L26 -142M44 -108L70 -88L88 -90',null,'#854b55',3));
    [[-71,-114],[-60,-67],[-32,-91],[-11,-132],[22,-142],[38,-119],[72,-89],[76,-115]].forEach(([x,y ],j)=>flower(x,y,j,.58*S((t-.28-j*.09)/.35)));
   }else for(let j=0;j<8;j++){
    const v=(t*.88+j*.314)%1;
    petal((j%2?1:-1)*(73-57*v),-129+99*v,t*4+j,.21*sin(PI*v));
   }
  }else if(id===6){
   pair(()=>{
    const arc=u=>[78*sin(u*PI),-129+104*u+18*sin(u*T)];
    if(!front)silk(arc,2,0,rise);
    for(let j=0;j<10;j++)if(front===(j>=6)){
     const v=min(1,(j+.98*bloom)*.1);
     bead(...arc(v),(3+4*v)*S((t-.073*j)/.34));
    }
   });
   if(front)at(0,-44,0,bloom*(1+.24*flash),()=>path('M0 18C-40 -9 -12 -24 0 -10C12 -24 40 -9 0 18Z',wash(-19,37,white,ink,deep),light,2));
  }else if(id===7){
   if(!front){
    ripple(0,0,91*rise,1.5,ink);
    for(let j=-4;j<=4;j++)petal(0,0,j*.34*bloom,(1.8-.09*abs(j))*rise);
   }else for(let j=-3;j<=3;j++)petal(j*8,4,j*.46*bloom,(.63+.13*abs(j))*bloom);
  }else{
   if(!front){
    for(let j=0;j<4;j++)silk(u=>[-85+178*u,-133+j*6+6*sin(12*u+j*.5+t*4)],2,0,rise);
    for(let j=0;j<21;j++){
     const v=(t*1.6+.371*j)%1;
     brush(u=>[-80+8*j-10*v,-117+108*v+u*13],1.15,light);
    }
   }else pair(side=>{
    const v=(t/duration)*PI*.78,b=side*.4;
    at(39+31*sin(v+.57),-109+38*cos(v+b),b,.93,()=>{
     path('M-26 -14Q-8 -10 1 -3Q17 -22 31 -17Q18 -11 10 1L17 3L9 6L-4 5L-19 14L-10 3L-22 4L-10 -1Z',deep,light,1.7);
     path('M-10 -1Q2 1 12 -10L5 3Z',white);
    });
   });
  }
  if(front){
   fade(.62*flash,()=>mist(0,-50-lift,56,light));
   spray(0,-50-lift,105,22,a+.075,mint);
   for(let j=0;j<13;j++){
    const v=(t*.67+j*.41)%1;
    spark((45+24*cos(j*5))*sin(j*2.4+t),-130*v,j,.54*sin(PI*v),j%2?mint:gold);
   }
  }
 });
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/hui-chun-shu/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelHuichunArt={route:key=>routes.get(key)};
})(window);
