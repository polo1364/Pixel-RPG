(function(root){
'use strict';
const cues=[["護法真君","jadepeal",1.19],["狂戰真君","thunderheel",1.33],["影殺真君","flashstep",0.91],["道法真君","skywarrant",1.46],["鐵壁真君","stormanvil",1.32],["劍仙真君","voltblade",1.24],["鏈甲真君","coilstrike",1.41],["靈智真君","astralpeal",1.56],["雲霄真君","cloudsplit",1.28]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-10.9, -14.5, -13.1, -11.1, -10.9, -11.6, -9.4, -11.8, -12.6];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.56)/.55)*(1-S((a-.19)/.63));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(66*unit,gap*.28):Math.max(0,gap-[215,115,0,232,195,148,229,229,171][id]*unit);
 const lift=[7,64,6,15,0,21,0,25,58][id]*unit*Math.sin(Math.PI*S((a+.74)/(id===1 ? .73 : 1.34)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.29?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap+4*unit?-1:1,frame,sword};
}
const palette=[
 ['#ecffdf','#57ffce','#09383e'],['#fff7b3','#ff9734','#5f1930'],['#fff1ff','#ca76ff','#2f155d'],
 ['#fffbd9','#ffda49','#652045'],['#edfcff','#7ecaff','#18325d'],['#fffde2','#ffc753','#623532'],
 ['#daffff','#4ee3ff','#203f7b'],['#fff6da','#bc9aff','#302460'],['#eaffff','#7df4fa','#234f92']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,extra=arena.bonusLightning;
 const open=S(t/.29),flash=exp(-abs(a)*12);

 const alpha=open*(1-S((a-(extra?.58:.2))/.49));if(!alpha)return;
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
  c.globalAlpha*=1-S((a-(extra?.47:.14))/.48);
  c.fillStyle=wash(0,arena.height,'#061532df','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const gold='#ffda87',charge=S(t/(duration-.32)),hit=S((a+.24)/.24);
 const echo=extra?a-.51:-5;
 const main=1-S((a-.1)/.35),tail=extra?1-S((echo-.07)/.33):main;
 const surge=max(exp(-abs(a)*14),exp(-abs(echo)*19));
 const now=Math.floor(t*26);
 c.translate(0,-51);
 function disc(x,y,r,fill,col,w=1){oval(x,y,r,r,fill,col,w)}
 function rand(n){const x=sin(n*87.43+now*13.63)*1973;return x-Math.floor(x)}
 // A stable endpoint with fast-changing branches and a tapered, luminous core.
 function bolt(x,y,X,H,seed,width=1,spread=13){
  const dx=X-x,dy=H-y,len=Math.hypot(dx,dy);
  if(len<2)return;
  const count=max(5,Math.ceil(len/11)),pts=[];
  for(let j=0;j<=count;j++){
   const u=j/count,k=(rand(seed+j)-.5)*2*spread*sin(PI*u)**.57;
   pts.push([x+dx*u-dy*k/len,y+dy*u+dx*k/len]);
  }
  const wire=new Path2D();
  pts.forEach(([l,h])=>wire.lineTo(l,h));
  for(const [w,col] of [[12,ink+'25'],[5,ink],[2,white]]){
   c.strokeStyle=col;c.lineWidth=w*width;c.stroke(wire);
  }
  if(width>.66)for(let j=2;j<count-1;j+=4){
   const [l,h]=pts[j],d=rand(j+seed*2)>.5?1:-1;
   const b=Math.atan2(dy,dx)+d*.85;
   const L=(14+rand(j+9)*23)*width;
   brush(v=>[l+L*v*cos(b)+4*sin(v*11),h+L*v*sin(b)],1.05,light);
  }
 }
 function hitBolt(x,y,X,H,k,at=a,size=1){
  fade(S((at+.076)/.07)*(1-S((at-.068)/.152)),()=>bolt(x,y,X,H,k,size));
 }
 function rune(x,y,size,mark,col){
  c.fillStyle=col;c.font='bold '+size+'px serif';c.textAlign='center';c.fillText(mark,x,y+size*.34);
 }
 if(!front){
  mist(0,-5,91+23*surge,ink+'68');
  for(let i=0;i<10;i++)spark(85*cos(i*27+t),71*sin(i*27+t),t,.23+.41*surge,light);
 }
 fade(tail,()=>{
  switch(id){
  case 0:{
   const x=-124;
   if(!front){
    at(x,-4,0,charge,()=>{
     disc(0,0,54,deep,gold,3);disc(0,0,46,null,ink,2);
     for(let j=0;j<12;j++)disc(50*cos(j*PI/6),50*sin(j*PI/6),2.3,gold);
     for(let j=0;j<3;j++)at(0,0,j*T/3+t,1,()=>{
      path('M0 -36Q28 -39 34 -8Q19 -26 11 -13Q-4 0 -11 -16Q-16 -31 0 -36Z',ink,light);
     });
     disc(0,0,10,gold,white);
    });
   }else{
    fade(main*hit,()=>bolt(x,-4,x*(1-hit),0,5,1.3));
    for(const d of [-1,1])hitBolt(x,36*d,0,0,d+8,echo,.84);
    if(a>0)fade(main,()=>oval(0,0,26+31*hit,56,null,light,1.7));
   }break;
  }
  case 1:{
   if(!front){
    for(let j=0;j<9;j++){
     const u=S((a+.31-.035*j)/.21);
     at(-127+j*26,39-36*sin(PI*u),j*.67+u,.31+u,()=>path('M-10 -4L-1 -11L10 -3L6 7L-7 6Z',deep,gold));
    }
    fade(hit,()=>ripple(0,41,82,2,ink));
   }else{
    fade(hit,()=>bolt(-112,46,41,43,8,.7,9));
    for(let j=-1;j<=1;j++)hitBolt(j*16,45,j*56,-97,j+13,a,j? .79:1.49);
    hitBolt(57,38,-31,-74,12,echo,1.26);
   }break;
  }
  case 2:{
   if(!front)fade(main,()=>{
    for(let j=0;j<3;j++)brush(v=>[-241+323*v,j*16-22+17*sin(v*7+j)],4,ink,0,hit);
   });
   else{
    const x=-218+292*hit;
    fade(main,()=>bolt(-212,23,x,-29,1,1.11,9));
    hitBolt(74,-29,-45,32,8,a,1.06);
    hitBolt(73,42,-58,-61,4,echo,1.04);
    fade(hit,()=>at(0,-4,.65,.68,()=>path('M0 -89L-8 -4L-58 1L-6 7L0 92L6 7L60 0L7 -4Z',light)));
   }break;
  }
  case 3:{
   const y=-77;
   if(!front){
    oval(0,y,85,23,deep+'9b',ink,2);
    for(let j=0;j<8;j++){
     const b=T*j/8+t*.68;
     at(76*cos(b),y+20*sin(b),.22*cos(b),charge*.7,()=>path('M-9 -22H9V20L0 13L-9 20Z',gold,deep));
    }
   }else{
    at(-138*(1-hit),y+18*hit,-.19+.19*hit,charge,()=>{
     path('M-19 -32H19V29L0 21L-19 29Z',gold,white,2);
     path('M-15 -26H15V17H-15Z',null,deep);rune(0,-4,26,'雷',deep);
    });
    hitBolt(0,-42,0,38,3,a,1.46);
    hitBolt(57,-76,-6,29,16,echo,1.13);
    hitBolt(-56,-76,-6,29,14,echo,.68);
   }break;
  }
  case 4:{
   const r=92-28*hit;
   if(!front){
    for(const d of [-1,1])at(r*d,43-43*charge,0,charge,()=>{
     path('M-13 45L-7 -42L0 -76L7 -42L13 45Z',wash(-71,113,white,ink,deep),light,2);
     for(let j=0;j<4;j++)oval(0,-37+j*17,16,5,deep,gold,1.8);
     disc(0,-57,6,light);
    });
    fade(charge,()=>bolt(-r,-59,r,-59,9,.51,7));
   }else{
    for(let j=-1;j<=1;j++)hitBolt(-r,j*19,r,j*19,13+j,a,j?.65:1.25);
    hitBolt(-r,17,r,-37,23,echo);hitBolt(r,17,-r,-37,54,echo);
   }break;
  }
  case 5:{
   const x=-139+163*hit;
   if(!front){
    fade(charge*main,()=>bolt(-92,-123,x,-8,11,.8));
    for(let j=0;j<4;j++)brush(v=>[-194+278*v,j*8+14-70*v],2,ink,0,hit);
   }else{
    at(x,1,-.33,.48+.52*charge,()=>{
     path('M35 0L8 -8H-109V8H8Z',wash(-8,16,white,ink,deep),light);
     path('M30 0H-108V3Z',white);
     path('M-93 -22L-105 -4H-141V4H-105L-93 22L-117 0Z',deep,gold,2);
    });
    hitBolt(-127,40,77,-35,8,a,1.35);
    hitBolt(38,-105,-10,27,2,echo,1.28);
   }break;
  }
  case 6:{
   const b=-2.7+3.4*hit;
   const arc=v=>[68*cos(b-4.7*(1-v)),57*sin(b-4.7*(1-v))];
   if(!front){
    for(let j=0;j<27;j++){
     const [x,y]=arc(j/26),[l,h]=arc((j+1)/26);
     oval(x,y,10,j%2?3:6,deep,j%2?light:ink,1.5,Math.atan2(h-y,l-x));
    }
    const [x,y]=arc(0);silk(v=>[-166+(x+166)*v,v*y+26*sin(PI*v)],2.3);
   }else{
    for(let j=0;j<6;j++)if(charge>j/6)bolt(...arc(j/6),...arc((j+1)/6),j*23,.65,6);
    const [x,y]=arc(1);
    at(x,y,b,.72,()=>path('M-12 -26Q46 -45 38 19Q24 -20 -12 -8Z',ink,white));
    hitBolt(x,y,-37,-31,6,a,1.36);
    hitBolt(...arc(.42),38,19,42,echo,1.11);
   }break;
  }
  case 7:{
   const nodes=[[-123,-72],[-95,-42],[-53,-52],[-37,-88],[4,-96],[46,-69],[74,-75]];
   if(!front)at(0,-12,.25*t,charge,()=>{
    disc(0,0,69,null,ink,1.1);
    for(let j=0;j<24;j++)at(0,0,j*T/24,1,()=>path('M0 -67V-74',null,gold));
   });
   else for(const [j,[x,y]] of nodes.entries()){
    fade(S((t-.11-j*.123)/.24),()=>{
     if(j)bolt(...nodes[j-1],x,y,13*j,.48,4);
     disc(x,y,6,ink,light);spark(x,y,.19,1.48);
     if([1,4,6].includes(j))hitBolt(x,y,0,4,j+3,a,j===4?1.36:.78);
     if(j===2||j===5)hitBolt(x,y,-2,14,j+8,echo,.92);
    });
   }break;
  }
  case 8:{
   if(!front){
    for(let j=0;j<5;j++){
     const b=5*t+j*.69;
     brush(v=>[(88-j*9)*cos(b+5*v),-86+j*11+16*sin(b+5*v)],7, j%2?ink:light,0,charge);
    }
    mist(0,-69,58,ink+'da');
   }else{
    for(let j=0;j<3;j++)silk(v=>[(55-37*v)*sin(v*6+4*t+j*2.09),-63+97*v],3,0,hit);
    hitBolt(-16,-86,5,41,30,a,1.51,18);
    hitBolt(48,-81,-23,41,52,echo,1.07);
   }break;
  }
  }
 });
 if(front){
  mist(0,0,57*surge,light+'e0');
  spark(0,0,.32,3.6*surge);
  spray(0,0,83,12,a+.04);
  if(extra)spray(0,0,63,8,echo+.03,gold);
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/jing-lei-jue/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1]+'-single',echo:'dungeon_'+cues[index][1]+'-echo',hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelJingleiArt={route:key=>routes.get(key)};
})(window);
