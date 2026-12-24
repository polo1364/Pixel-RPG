(function(root){
'use strict';
const cues=[["護法真君","jaderingvine",1.26],["狂戰真君","wildbriar",1.29],["影殺真君","ivywire",0.96],["道法真君","springedict",1.41],["鐵壁真君","bamboocuff",1.37],["劍仙真君","orchidbind",1.28],["鏈甲真君","woodenlinks",1.43],["靈智真君","lotusnode",1.51],["雲霄真君","willowgale",1.21]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-5.9, -8.5, -7.8, -7.8, -8.6, -8.5, -7.5, -8.3, -8.8];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.56)/.55)*(1-S((a-.19)/.63));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(54*unit,gap*.24):Math.max(0,gap-[201,143,0,234,185,138,209,231,174][id]*unit);
 const lift=[0,45,5,19,0,14,0,24,55][id]*unit*Math.sin(Math.PI*S((a+.74)/(id===1 ? .73 : 1.34)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.29?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap+4*unit?-1:1,frame,sword};
}
const palette=[
 ['#efffcd','#55f0af','#0a473f'],['#fff399','#9bcf40','#3c2a15'],['#ddfffc','#5ee8bc','#163c4a'],
 ['#fff2ae','#82eb84','#174637'],['#ffefad','#b5dc4b','#244c24'],['#fff8e6','#85f0af','#164541'],
 ['#fff2ad','#b1df58','#344620'],['#fffacb','#64f6c7','#13424a'],['#f8ffcb','#a9f780','#235144']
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
  c.fillStyle=wash(0,arena.height,'#071e22e0','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const gold='#ffe399',grow=S(t/(duration-.35)),lock=S((a+.32)/.38);
 const settle=S((a-.15)/.49),power=1-settle,size=1-.42*settle;
 c.translate(0,-49);
 function disc(x,y,r,fill,col,w=1){oval(x,y,r,r,fill,col,w)}
 function leaf(x,y,b,k,tint=ink){
  if(k<.01)return;
  at(x,y,b+.075*sin(t*5+x),k,()=>{
   path('M0 0Q5 -15 31 -6Q20 8 0 0Z',wash(-9,13,light,tint,deep),deep,1.2);
   path('M0 0Q15 -5 27 -5',null,light,1.1);
  });
 }
 // Lay leaves along the tangent only after the shoot reaches each node.
 function vine(line,w,to,n=0,shade=ink){
  brush(line,w*1.2,deep,0,to);
  brush(line,w*.86,shade,0,to);
  brush(line,w*.26,light,0,to);
  for(let j=0;j<n;j++){
   const u=(j+.45)/n,[x,y]=line(u),[X,Y]=line(u+.01);
   leaf(x,y,Math.atan2(Y-y,X-x)+(j%2?1:-1)*.92,(.56+.21*sin(j*27))*S((to-u)*8),shade);
  }
 }
 function bloom(x,y,k,petal,b=0){
  at(x,y,b,k,()=>{
   for(let j=0;j<5;j++)at(0,0,j*T/5,1,()=>{
    path('M0 0Q-12 -12 0 -22Q12 -12 0 0Z',wash(-23,23,white,petal,deep),light,.8);
   });
   disc(0,0,5,gold,deep);
  });
 }
 function bind(x,y,w,h,turns,k){
  // Split the same helix at the actor silhouette.
  for(let j=0;j<2*turns;j++){
   if((j%2===0)!==front)continue;
   const line=u=>[x-w*cos(PI*(u+j)),y+h*((u+j)/turns-.92)+6*sin(PI*(u+j))];
   vine(line,4.8*size,min(1,max(0,k*2*turns-j)),front?2:0);
  }
 }
 if(!front){
  fade(power,()=>{
   for(let j=0;j<11;j++){
    const u=(t*.63+j*.731)%1;
    leaf(94*sin(j*2.41+t*.9),42-138*u,j*7+t*4,.46*sin(PI*u));
   }
   mist(0,5,94,ink+'69');
  });
 }
 fade(1-.24*settle,()=>{
  switch(id){
  case 0:{
   const r=69-28*settle;
   if(!front){
    fade(power,()=>silk(u=>[-162+166*u,9-38*sin(PI*u)],4,0,grow));
    at(0,0,.44*t,grow,()=>{
     disc(0,0,r,deep+'4c',ink,5);
     disc(0,0,r-6,null,gold,1.4);
     for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>at(0,-r,0,1,()=>path('M-7 0L0 -8L7 0L0 7Z',deep,gold)));
    });
   }else{
    pair(()=>vine(u=>[-r*cos(PI*.56*u),14-32*sin(PI*u)],6*size,lock,4));
    at(0,8,.78,lock*size,()=>{
     path('M-12 -12H12V12H-12Z',deep,gold,2);disc(0,0,7,ink,white);
    });
   }break;
  }
  case 1:{
   if(!front){
    for(let j=0;j<8;j++){
     const x=-148+32*j,k=S((a+.46-.048*j)/.34);
     vine(u=>[x+14*sin(u*4+j),50-u*(60+38*sin(j*8))],12,k*power,3,'#ac773e');
    }
   }else pair(()=>{
    const line=u=>[(65-18*settle)*(1-u)+17*u+11*sin(PI*1.7*u),43-39*u+8*sin(T*u)];
    vine(line,11*size,lock,4,'#a1733f');
    for(let j=0;j<4;j++)at(...line(.21+j*.19),j*.38,lock*size,()=>path('M-6 0L-12 -18L6 0Z',gold,deep));
    leaf(17,2,-.52,.81*lock*size);
   });break;
  }
  case 2:{
   if(!front){
    fade(power,()=>{for(let j=0;j<3;j++)brush(u=>[-242+321*u,25-j*18+14*sin(5*u+j)],2,ink,0,lock)});
   }else{
    pair(()=>{
     const line=u=>[(u-.5)*(211-129*settle),-31+72*u+9*sin(T*u)];
     vine(line,2.6,lock,6);
     vine(u=>[25+15*cos(T*u),8+7*sin(T*u)],2.7,lock);
    });
    bloom(0,1,.43*lock,'#c68cff');
   }break;
  }
  case 3:{
   if(!front)at(0,1,-t*.19,grow*power,()=>{
    for(let j=0;j<8;j++)at(0,0,j*T/8,1,()=>{
     path('M0 -17Q-37 -52 0 -80Q37 -52 0 -17Z',deep+'84',ink,1.8);
     path('M0 -32V-73',null,light);
    });
   });
   else{
    at(-133*(1-lock),19-46*(1-lock),-.43+.3*lock,grow*size*.78,()=>{
     path('M-17 -44H17V41L0 32L-17 41Z',wash(-44,86,light,gold,ink),deep,2);
     path('M-12 -38H12V28H-12Z M-7 -27H7M0 -33V-21',null,deep);
     c.font='bold 23px serif';c.fillStyle=deep;c.textAlign='center';c.fillText('木',0,9);
    });
    pair(()=>vine(u=>[14+32*sin(PI*u),24-42*u],4*size,lock,4));
   }break;
  }
  case 4:{
   if(!front)for(let j=-2;j<=2;j++){
    const k=S((a+.47-abs(j)*.075)/.27);
    at(j*34,47,j*.1,1,()=>{
     for(let n=0;n<4;n++){
      at(0,-n*32*k,0,k*power,()=>{
       path('M-9 0V-33H9V0Z',wash(-32,32,deep,ink,deep),light);
       path('M-12 -31H12',null,gold,3);
       leaf(1,-29,n%2?-.54:-2.6,.94);
      });
     }
    });
   }
   else{
    for(const side of [-1,1])at((1-lock)*92*side,6+7*side,.10*side,lock,()=>{
     for(let j=-3;j<=3;j++)at(12*j*(1-.22*settle),0,0,1-.22*settle,()=>path('M-6 -8H6V8H-6Z',wash(-8,16,light,ink,deep),deep));
    });
    leaf(15,-6,-.61,lock);leaf(-18,0,2.41,lock);
   }break;
  }
  case 5:{
   if(front){
    const line=u=>[(u-.5)*(168-85*settle),33-(50-12*settle)*u+8*sin(PI*3*u)];
    fade(power,()=>{
     const p=S((a+.26)/.34);
     silk(v=>[-153+235*v,42-83*v],4,0,p);
     at(-112+179*p,28-61*p,-.34,grow,()=>{
      path('M0 0L-19 -6H-93V6H-19Z',wash(-6,12,white,ink,deep),white);
      path('M-85 -17L-92 0L-85 17L-103 3H-126V-3H-103Z',deep,gold);
     });
    });
    vine(line,5*size,lock,9);
    for(let j=0;j<4;j++)bloom(...line(.19+j*.23),(.77+.22*sin(j*4))*size*S((a+.21-j*.07)/.23),'#f39bd3',j*.45);
   }break;
  }
  case 6:{
   const r=85-41*lock;
   for(let j=0;j<26;j++){
    const b=j*.49+2.4*lock;
    if((sin(b)>0)!==front)continue;
    const x=r*cos(b),y=-11+1.65*j+8*sin(b);
    at(x,y,Math.atan2(2+4.9*cos(b),-.49*r*sin(b)),grow*(1-.22*settle),()=>{
     oval(0,0,13,j%2?3:6,null,deep,6);
     oval(0,0,13,j%2?3:6,null,j%2?gold:'#b88244',3.6);
     if(j%3===0)leaf(0,0,-.76,.74);
    });
   }
   if(front){
    fade(power,()=>vine(v=>[-161+145*v,-10+39*sin(v*PI)],4,lock,6));
    at(-65+62*lock,7,.35,lock*size,()=>{
     path('M-14 -23Q32 -29 16 9Q5 28 -19 18Q13 13 4 -10Z',ink,gold,2);
    });
   }break;
  }
  case 7:{
   if(!front){
    at(0,0,t*.19,power*grow,()=>{
     for(let j=0;j<6;j++)at(0,0,j*PI/3,1,()=>{
      path('M0 -18Q-42 -57 0 -91Q42 -57 0 -18Z',deep+'69',ink,1.7);
      vine(u=>[0,-19-u*63],2,lock,4);
     });
    });
   }else{
    for(let j=0;j<6;j++){
     const b=j*PI/3+.4,k=S((t-.17-j*.105)/.37);
     const x=cos(b)*(69-40*lock),y=5+sin(b)*(53-32*lock);
     vine(v=>[x*v,y*v+9*sin(PI*v)],3,lock);
     disc(x,y,6*k,deep,gold,1.5);spark(x,y,b,k);
    }
    bloom(0,5,1.13*lock*size,'#7dfff7',.22*t);
   }break;
  }
  case 8:{
   if(!front)fade(power,()=>{
    for(let j=0;j<3;j++)brush(u=>[-195+284*u,-66+j*13+23*sin(T*u+t)],4,ink,0,grow);
    for(let j=0;j<6;j++)vine(u=>[(j-2.5)*27+14*sin(t*3+u*6+j),-91+128*u],2.7,lock,7);
   });
   bind(0,11,61-22*settle,21,2,lock);
   if(front)pair(()=>vine(v=>[27+v*19+6*sin(v*5+t*2),-3+40*v],2.6,lock,4));
   break;
  }
  }
 });
 if(front){
  mist(0,1,52*flash,light+'d8');
  spray(0,0,79,9,a+.055,gold);
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/qing-mu-chan-shen/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelQingmuArt={route:key=>routes.get(key)};
})(window);
