(function(root){
'use strict';
const cues=[["護法真君","tortoisefault",1.31],["狂戰真君","terragauntlet",1.39],["影殺真君","shalesplit",0.97],["道法真君","kunpillar",1.53],["鐵壁真君","citadelrise",1.38],["劍仙真君","peakresonance",1.29],["鏈甲真君","boulderflail",1.42],["靈智真君","orbitcollapse",1.57],["雲霄真君","sandfall",1.24]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-7.5, -9.9, -7.2, -8.0, -7.8, -6.8, -9.6, -6.6, -8.6];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.56)/.55)*(1-S((a-.19)/.63));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(55*unit,gap*.24):Math.max(0,gap-[187,121,0,231,182,134,207,227,167][id]*unit);
 const lift=[4,61,7,21,0,12,0,26,57][id]*unit*Math.sin(Math.PI*S((a+.74)/(id===1 ? .73 : 1.34)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.29?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap+4*unit?-1:1,frame,sword};
}
const palette=[
 ['#fff8ba','#e7b054','#453322'],['#ffef9d','#ff8939','#59231c'],['#ffecca','#c49878','#39293e'],
 ['#fff5a6','#e8ab43','#622521'],['#fff8d5','#c69d68','#483336'],['#fff9c8','#edb76c','#493443'],
 ['#ffeecd','#eea94d','#442738'],['#ffefae','#dfa55e','#452c4f'],['#fff7cd','#f7c76e','#5a392b']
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
  c.fillStyle=wash(0,arena.height,'#231626e6','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const go=S((a+.56)/.55)*(1-S((a-.19)/.63)),dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const hx=arena.px-tx,hy=arena.py-ty;
 const rise=S((a+.055)/.15),drop=S((a+.43)/.43),fall=S((a-.17)/.41);
 function stone(x,y,r,s,d='M-12 -7L0 -14L12 -7V7L0 14L-12 7Z'){
  at(x,y,r,s,()=>{
   path(d,wash(-16,32,ink,deep,'#261829'),light,1.4);
   path('M-8 -5L0 -10L7 -5L0 -2Z',light);
   path('M0 -2L7 -5V4L0 9Z',ink);
  });
 }
 function kun(x,y,k){
  at(x,y,0,k,()=>pair(()=>{for(let i=-1;i<=1;i++)c.fillRect(2,i*8-2,14,4)}));
 }
 function link(x,y,r,k){
  oval(x,y,9*k,5*k,null,deep,6*k,r);
  oval(x,y,9*k,5*k,null,ink,3*k,r);
  oval(x,y,8*k,4*k,null,light,k,r);
 }
 function tower(x,y,k){
  at(x,y,0,k,()=>{
   path('M-18 0V-50H-10V-43H-4V-50H4V-43H10V-50H18V0Z',wash(-50,50,ink,deep),light,1.5);
   path('M-18 -37H18M-18 -25H18M-18 -13H18M0 -37V-25M-9 -25V-13M10 -25V-13',null,deep,2);
   path('M-18 -36H18M-18 -24H18M-18 -12H18',null,light);
  });
 }
 function peak(x,y,k,r){
  at(x,y,r,k,()=>{
   path('M-24 0L-12 -49L-9 -45L0 -98L12 -55L10 -50L23 0Z',wash(-93,94,light,ink,deep),light);
   path('M0 -92L4 -42L12 -52L8 -33L21 0H-8Z',deep);
   path('M0 -96L-4 -44L-8 -31L-1 -37L-5 0L3 -46L0 -40Z',white);
  });
 }
 fade(1-fall,()=>{
  if(!front){
   mist(0,-27,113,ink+'88');
   ripple(0,0,96-48*drop,1.2);
   fade(rise,()=>{
    ripple(0,1,56+88*S(a/.34),2.8);
    for(let j=0;j<11;j++){
     const b=j*2.4+id;
     at(0,0,0,1,()=>{
      c.scale(1,.31);c.rotate(b);
      const fissure='M0 0L48 -9L43 1L'+(78+j%4*13)+' -6L50 5L53 -4Z';
      path(fissure,light,ink,3);path(fissure,white);
     });
    }
   });
  }
  if(id===0){
   if(!front)at(0,0,0,1,()=>{c.scale(1,.32);stone(0,0,t,4.6)});
   for(let j=0;j<6;j++){
    const b=j*T/6+.23,x=71*cos(b),y=24*sin(b),h=(y<0?102:39)*rise*(1-fall);
    if((y>0)!==front)continue;
    at(x,y,0,1,()=>{
     path('M-18 0V-'+h+'h36V0L0 9Z',wash(-h,1+h,ink,deep),ink);
     path('M0 8V-'+h,null,light,2);stone(0,-h,0,1.52);
    });
   }
  }else if(id===1){
   if(!front&&rise)at(-42,27-89*rise,.32,.35+.73*rise,()=>{
    path('M-26 60L-44 -13L-33 -44H32L49 -4L26 54Z',wash(-50,110,ink,deep),light,2);
    for(let j=0;j<4;j++)stone(j*23-36,-43+4*(j-1)**2,0,1.05,'M-10 -15L7 -17L11 -9V19L-10 16Z');
    stone(21,-8,-.74,1.45,'M-11 -21H8L12 15L0 22L-11 15Z');
    path('M-30 -17L-19 -5L-24 4L-1 25L-12 6L-9 1Z',light);
   });
   else if(front)silk(u=>[hx+14+u*113,hy-50+58*u*u],6,0,drop);
  }else if(id===2){
   for(let j=0;j<5;j++)if(front===(j%2===1))at(-88+32*j,10,0,1,()=>{
    c.scale(1,.01+rise*(j%2?.46:1));
    path('M-16 0L69 -'+(96+j*7)+'L39 -35L46 -40L19 0Z',wash(-98,108,ink,deep),light);
    path('M-14 0L58 -93L3 -7Z',light);
   });
   if(front)silk(u=>[-244+352*u,4-77*u*u],3,fall,dash+.08);
  }else if(id===3){
   if(!front)at(0,-165+105*drop,0,.15+.85*drop,()=>{
    path('M-47 57V-54L-28 -84H28L47 -54V57Z',wash(-85,142,ink,deep),light,3);
    path('M-38 54V-51L-25 -74H25L38 -51V54Z',deep,ink,2);
    c.fillStyle=light;kun(0,-47,1.58);
    pair(()=>path('M33 -31H22V-20H29V-5H19V30H32',null,ink,3));
   });
   else fade(rise,()=>{c.fillStyle=light;kun(0,-25,1.1)});
  }else if(id===4){
   for(let j=0;j<7;j++)if(front===(j>4)){
    const k=S((a+.42-j*.073)/.12);
    if(k)tower(-159+j*40,j>4?16:-4,k*(j===4?2.36:j===5?.82:1.19));
   }
  }else if(id===5){
   if(!front){
    for(let j=-2;j<=2;j++)peak(j*34,1,(1.6-.39*abs(j))*rise,j*.13);
    silk(u=>[hx+u*128,hy-103+u*110],4,fall,drop);
   }else pair(()=>silk(u=>[u*95,7-32*u*u+4*sin(u*8)],2.2,0,rise));
  }else if(id===6){
   if(front){
    const b=-2.03+2.32*S((a+.78)/.8)+fall*1.6,x=hx+33+(123+54*go)*cos(b),y=hy-56+90*sin(b);
    for(let j=0;j<11;j++){const u=j/11;link(hx+33+(x-hx-33)*u,hy-56+(y-hy+56)*u-20*sin(PI*u),b*.4,1)}
    stone(x,y,b,2.48,'M-14 -6L-8 -14H7L14 -7V7L7 14H-7L-14 7Z');
    link(x,y,b,1.47);
   }
  }else if(id===7){
   for(let j=0;j<7;j++){
    const b=T*j/7+t*3,r=97-52*drop+41*rise;
    if(front!==(sin(b)>0))continue;
    silk(u=>[r*cos(b-u),-103+91*drop+r*.37*sin(b-u)],1.4);
    stone(r*cos(b),-103+91*drop+r*.37*sin(b),b,.77+.45*drop);
   }
  }else{
   for(let j=0;j<7;j++){
    const curve=u=>{const v=u+(front?0:1),b=v*PI,r=28+j*10-12*v;
     return [cos(b)*r+13*sin(j+t*9),-28-j*19-70*(1-drop)+v*19+sin(b)*13]};
    silk(curve,2+j*.56);
    for(let k=0;k<9;k++)stone(...curve((k/9+t*1.4)%1),j+k,.1+k%3*.12);
   }
  }
  if(front){
   fade(flash,()=>mist(0,-15,87,light));
   spray(0,-15,147,32,a+.059);
   if(a>0)for(let j=0;j<18;j++){
    const p=min(1,a*(1.65+j%4*.28));
    stone((j%2?-1:1)*(17+93*p)*(.5+.5*abs(cos(j))),8-(18+j%6*16)*4*p*(1-p),j+p*7,(1-p)*(.15+j%5*.11));
   }
  }
 });
 const guard=S(a/.38);
 if(guard&&arena.guardActive!==false)at(hx,hy-45,0,guard,()=>{
  if(!front){
   mist(0,0,76,ink+'66');ripple(0,45,48,1.3,ink);
   oval(0,-5,54,58,null,ink+'88',1.4);
  }
  pair(side=>{
   const y=5*sin(5*t+side);
   if(front){
    silk(u=>[53*cos(u*1.56),y+34*sin(u*1.56)],1.45);
    if(id===0)for(let j=-1;j<=1;j++)stone(46-5*j*j,y+j*21,j*.24,.86);
    if(id===1)stone(40,y-14,.38,1.37,'M-10 -6L2 -21L15 -8V12L-4 8Z');
    if(id===2)for(let j=0;j<3;j++)stone(48-j*6,y+j*10,.67,.8,'M-7 -5L3 -29L9 3L-8 18Z');
    if(id===3){
     at(44,y,0,1,()=>{path('M-16 -7L-7 -16H7L16 -7V7L7 16H-7L-16 7Z',deep,ink,2);c.fillStyle=light;kun(0,0,.65)});
    }
    if(id===4)tower(44,26,.92);
    if(id===5){peak(42,30,.72,.13);peak(54,26,.41,.3)}
    if(id===6)for(let j=0;j<5;j++)link(49*cos(j*.29),y+31*sin(j*.29),1.43-.36*j,.87);
    if(id===8)for(let j=0;j<3;j++)silk(u=>[54*cos(u*1.52)+j*3,y-33+j*11+61*sin(u*1.52)],2.2);
   }
   if(id===7)for(let j=0;j<3;j++){
    const b=t*2+j*T/3;
    if(front===(sin(b)>0))stone(55*cos(b),y+15*sin(b)+side*9,b,.61);
   }
  });
 });
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/hou-tu-zhen-ji/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelHoutuArt={route:key=>routes.get(key)};
})(window);
