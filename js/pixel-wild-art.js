(function(root){
'use strict';
const ids=["spirit-slime-spit","region-normal-02-skill","region-normal-03-skill","region-normal-04-skill","region-normal-05-skill","region-normal-06-skill","region-normal-07-skill","region-normal-08-skill","region-normal-09-skill","region-normal-10-skill","region-normal-11-skill","region-normal-12-skill","region-normal-13-skill","region-normal-14-skill","region-normal-15-skill"];
const cues=[
 ["靈液噴吐","jadejet",0.87],
 ["迅影撲咬","ratdash",0.74],
 ["回音擾亂","echomaze",1.13],
 ["妖氣飛石","hexstone",1.04],
 ["兇狠劈砍","roughchop",0.95],
 ["穿雲箭","mistarch",1.15],
 ["撕裂爪擊","gildedrend",0.91],
 ["硬殼衝撞","shellroll",1.06],
 ["玄鐵反震","ironpulse",1.28],
 ["妖風連爪","galeclaws",1.23],
 ["暗影突襲","duskstep",0.93],
 ["聚火術","firegather",1.32],
 ["岩甲護體","cragmantle",1.24],
 ["亡骨斬","bonedusk",1.09],
 ["盾擊","shieldbash",1.02]
];
const trimDb=[-11.6,-6.7,-10.1,-9.8,-10.1,-5,-10.6,-9.6,-6.4,-11.1,-5.1,-6.7,-5.7,-5.7,-7.9];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);
 const Sine=Math.sin;
 if(id===6){
  const coil=S(t/.3)-S((t-.32)/.22);
  const leap=S((t-.32)/.51),returning=S((a-.19)/.59);
  x=19*coil-(gap-85)*(leap-returning);
  y=-dy*(leap-returning)-43*Math.sin(Math.PI*leap)-16*Math.sin(Math.PI*returning);
  angle=-.09*coil+.31*Math.sin(Math.PI*leap)-.12*(leap-returning);
 }else if(id===1){
  const k=advance(.55,.54,.055,.5);
  x=-(gap-32)*k;y=-dy*k-11*Math.abs(Sine(3*Math.PI*k))-22*Sine(Math.PI*S((a+.19)/.19));
 }else if(id===2)y=-22+10*Sine(t*16);
 else if(id===3)y=-16*advance(.83,.39,-.34,.46);
 else if([4,7,9,14].includes(id)){
  const reach={4:66,7:45,9:81,14:58}[id];
  const k=id===9?advance(.98,.4,.08,.56):advance(.56,.54,.09,.57);
  x=-(gap-reach)*k;y=-dy*k;
  if(id===4){angle=.33*advance(.94,.35,-.28,.26);y-=26*Sine(Math.PI*k)}
  if(id===7){angle=-Math.PI*4*k;y-=12*Math.abs(Sine(Math.PI*k*2))}
  if(id===9)x+=19*Sine(20*t)*k;
  if(id===14)x+=23*advance(.98,.46,-.49,.38);
 }else if(id===8)x=15*advance(.27,.12,-.12,.17);
 else if(id===10){
  const k=advance(.54,.19,.29,.23);
  flip=1-2*k;x=-(gap+34)*k;y=-dy*k;
  alpha=1-advance(.78,.24,-.35,.21)-advance(.07,.21,.55,.22);
 }else if(id===11)y=-15*advance(1.12,.56,-.21,.24);
 else if(id===13)x=-46*advance(.59,.34,.08,.43);
 return {x,y,angle,alpha,flip};
}

function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.56,.32,.74,.44,.32,.62,.45,.56,.24,.86,.3,.34,.56,.48,.42][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my,persistent){
 if(persistent&&id===8)return;
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#f1ffcf','#52ffc0','#0e5a53'],['#ffeab1','#ed973d','#552d44'],['#fbd7ff','#c597ff','#3c2062'],
 ['#defeb9','#a0db65','#2f3c31'],['#ffebbe','#ff7532','#802a26'],['#ecffff','#62dbff','#195894'],
 ['#ffe7be','#fb4a46','#751f36'],['#f6ffcc','#54df97','#163f4c'],['#f9fcff','#93bdea','#25304a'],
 ['#dafff7','#3ceace','#164965'],['#ffc6ff','#c239eb','#211235'],['#ffefa0','#ff5c18','#78182c'],
 ['#fff0ac','#df993e','#534039'],['#f6ffdd','#9af5b7','#234854'],['#fdf4ac','#f9ad3b','#533a32']
];
function paint(c,id,t,front,arena){
 const guarding=id===8&&arena.persistent;
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const linger=arena.persistent?1:0;
 const alpha=open*(1-S((a-.21)/.78));
 const [light,ink,deep]=palette[id];
 const {array,point}=PixelSpiritArt.tools(c,light,deep);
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
  c.fillStyle=wash(0,arena.height,'#070c24ec','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
  if([3,11,12].includes(id))fade(.64,()=>array(sx,sy,57*open,.21,t*.51));
 }
 c.translate(tx,ty);
 c.globalAlpha=max(alpha,linger*f*(front ? .61:.72));
 const v=S((a+.55)/.55),live=1-q;

 const gold='#ffc97c',ivory='#fff1d0',black='#21152f';
 function glyph(mark,x,y,size,col){
  c.font='bold '+size+'px serif';c.textAlign='center';c.fillStyle=col;
  c.fillText(mark,x,y+size*.34);
 }
 function bone(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M-4 -17Q-14 -23 -7 -27Q-3 -29 0 -24Q9 -32 10 -22L4 -17V17Q14 23 7 27Q3 29 0 24Q-11 32 -10 22L-4 17Z',wash(-27,54,ivory,'#928575',ivory),light,1);
  });
 }
 const p=movement(id,t,D,Y);
 function echo(delay,opacity){
  const z=movement(id,t-delay,D,Y),[art,img]=arena.actors.foe;
  if(!art||!img)return;
  fade(opacity,()=>{
   if(root.PixelBattleMotion.sprite(c,art.id,2,D+z.x,Y+z.y,102))return;
   const scale=102/art.bounds.height;
   c.drawImage(img,D+z.x-art.foot.x*scale,Y+z.y-art.foot.y*scale,img.width*scale,img.height*scale);
  });
 }
 function rock(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M-17 -8L-5 -19L12 -15L20 3L8 17L-13 12Z',wash(-19,36,'#c4ab81','#72584c','#382735'),light,1.4);
   path('M-17 -8L1 -4L12 -15L-5 -19Z','#eac993');
   path('M1 -4L8 17L20 3L12 -15Z','#493842');
   path('M-9 -11L1 -4L-2 4L7 12',null,ink,2);
  });
 }
 function slow(){
  fade(S((a+.06)/.18),()=>at(-46,-75+3*sin(t*5),0,.83,()=>{
   path('M0 -21L16 -6L12 12L0 23L-12 12L-16 -6Z',deep,light,1.6);
   glyph('緩',0,0,20,light);
  }));
 }
 if(id===0){
  if(!front)fade(v*live,()=>oval(0,-2,49,11,'#38ffc064',light));
  else{
   for(let j=-2;j<=2;j++){
    const k=S((a+.54-.051*(j+2))/.54);
    const stream=u=>[(D-44)*(1-u)+j*19*u,-42+28*u-(43+j*17)*sin(PI*u)];
    brush(stream,7,deep,max(0,k-.42+q),k);
    silk(stream,4,max(0,k-.42+q),k);
    const [x,y]=stream(k);
    oval(x,y,7,9,ink,light,1.2);oval(x-2,y-3,2,3,white);
   }
   for(let j=0;j<19;j++){
    const k=S((a+.09)/.6);
    oval(82*k*cos(j*7),-9-(33+29*sin(j*2))*sin(PI*k),3*live,5*live,ink,white);
   }
  }
 }else if(id===1){
  if(!front){
   fade(v*live,()=>{for(let j=1;j<=3;j++)echo(.081*j,.39-.08*j)});
   for(let j=0;j<3;j++)silk(u=>[D-(D-36)*u,-9-12*Math.abs(sin(3*PI*u))-7*j],1.7,q,v);
  }else{
   fade(S((a+.18)/.13)*(1-S(a/.29)),()=>at(D+p.x-32,Y+p.y-38,-.38,1,()=>{
    pair(()=>at(7,-16+12*flash,.07,.67,()=>{
     path('M-8 -10L7 -9L5 14Q-2 19 -7 14Z',white,gold,2);
     path('M-7 12H4',null,ink,2);
    }));
    spark(0,12,0,flash*1.76);
   }));
   spray(0,-33,78,13,a+.06);
  }
 }else if(id===2){
  if(!front){
   for(let j=0;j<5;j++){
    const k=S((t-.22-.115*j)/.77),r=16+43*k;
    fade(1-q,()=>at((D-47)*(1-k)-27*k,-62+14*sin(PI*k+j),-.12,1,()=>{
     oval(0,0,r*.47,r,null,ink,1.7);
     silk(u=>[r*.47*cos(PI*(u+.5)),r*sin(PI*(u+.5))],2.1);
    }));
   }
  }else{
   fade(f,()=>pair(()=>{
    for(let j=0;j<3;j++)silk(u=>[31+j*7+7*sin(PI*u),-94+33*u],1.8,0,1,j===1?light:ink);
   }));
   slow();
  }
 }else if(id===3){
  for(let j=0;j<4;j++){
   const k=S((a+.46-.078*j)/.46);
   const fly=u=>[(D-57)*(1-u)+16*(j-1)-54*q,-82+11*j+u*(39-5*j)-32*sin(u*PI)+24*q];
   if(!front)silk(fly,4,q,k);
   else at(...fly(k),0,open*live,()=>{
    mist(0,0,41,ink+'ca');
    rock(0,0,7*k+j,j===0?1.03:.63);
    for(let m=0;m<2;m++)silk(u=>[52*u,(m?1:-1)*(13+7*sin(u*5+t*13))],1.6);
   });
  }
 }else if(id===4){
  const k=S((a+.29)/.29);
  if(front){
   at(D+p.x-26,Y+p.y-52,1.48-2.08*k,open*live,()=>{
    path('M24 -4H-5L-14 -17L-92 -19L-71 8L-8 6L-5 3H24Z',wash(-19,28,'#5c3530','#b36a47',ivory),gold);
    path('M-91 -19L-65 -3L-13 -1L-18 7L-71 8Z',white);
    for(let j=0;j<3;j++)oval(-27-j*15,-12,3,3,deep);
   });
   const edge=u=>[73-137*sin(u*1.86),-139+134*u*u];
   brush(edge,15,'#a81529ab',q,k);silk(edge,6,q,k);
   spray(0,-17,112,23);
  }
 }else if(id===5){
  const k=S((a+.73)/.73);
  const flight=u=>[D-51-(D-49)*u,-57-98*sin(PI*u)+14*u];
  if(!front){
   for(let j=0;j<9;j++){
    const x=16+j*23,y=-118+17*sin(j*7)-18*k;
    mist(x,y,43,'#cedfff88');
    silk(u=>[x-30+64*u,y+6*sin(PI*u*2+j)],1.5,0,1,'#bddeff');
   }
   silk(flight,2.7,q,k);
  }else{
   at(...flight(k),Math.atan2(98*PI*cos(PI*k)-14,D-49),open*live,()=>{
    path('M-31 0L4 -11L-4 -2H63L83 -13L77 0L83 13L63 2H-4L4 11Z',deep,light,1.7);
    path('M-31 0H74M55 -2L72 -9M55 2L72 9',null,white,2);
   });
   spray(0,-34,104,16);
  }
 }else if(id===6){
  const gold='#ffc466',x=D+p.x,y=Y+p.y;
  const k=S((a+.09)/.205),lift=S((t-.52)/.3);
  if(!front){
   fade(S((t-.32)/.23)*(1-S((t-.74)/.19)),()=>{
    for(let i=0;i<3;i++){
     brush(u=>{
      const m=movement(id,t-u*.3,D,Y);
      return [D+m.x+19+u*37,Y+m.y-75+17*i+9*sin(u*4+i)];
     },1.6-i*.38,'#ffdc8cb5');
    }
   });
   spray(93,-6,85,10,a+.07,gold);
  }else{
   const rake=(u,j)=>[64-140*u+(j-1.5)*10-27*sin(PI*u),-111+122*u+(j-1.5)*13-7*sin(PI*u)];
   fade(1-S((a-.12)/.43),()=>{
    for(let j=0;j<4;j++){
     const cut=u=>rake(u,j),start=S((a-.08)/.43),w=j===1||j===2?5:3.3;
     brush(cut,w+3,'#fd3d2a62',start,k);
     brush(cut,w+1,'#ff9261',start,k);
     brush(cut,w,'#430e20',start,k);
     brush(cut,w*.55,'#ae1126',start,k);
     silk(cut,2.7,max(start,k-.35),k,gold);
    }
   });
   // The four hooks lead the cut. Anchor the base of the spirit paw at the foreleg.
   fade(lift*(1-S((a-.015)/.115)),()=>{
    const [X,H]=rake(k,1.5);
    const wrist=[x-23,y-32];
    const joint=[X+35,H-18+43*(1-k)];
    mist(joint[0],joint[1],44,'#ffb52c57');
    for(let j=3;j>=0;j--){
     const [rx,ry]=rake(k,j);
     const px=rx+x-85,py=ry+y+47*(1-lift);
     const r=.31-.67*k+(j-1.5)*.12;
     const toe=[px+33*cos(r)+14*sin(r),py+33*sin(r)-14*cos(r)];
     const finger=u=>[toe[0]+u*(wrist[0]-toe[0])+10*sin(PI*u),toe[1]+u*(wrist[1]-toe[1])-8*sin(PI*u)];
     brush(finger,6,'#ffc55c8c');brush(finger,4.6,'#39212bef');
     at(px,py,r,j===1||j===2?1:.89,()=>{
      path('M0 0Q10 -22 34 -24L45 -20L32 -8Q17 -11 0 0Z',wash(-23,23,'#fffae1','#f99c21','#fffce2'),white,1);
      path('M1 -1Q14 -16 33 -18L31 -11Q17 -11 1 -1','#fffde5');
      path('M28 -21L50 -26L41 -19L51 -17L32 -7Z','#39252a',gold,1.5);
      spark(28,-21,.4,.55);
     });
    }
   });
   fade(flash,()=>mist(0,-49,59,'#ffddb4a8'));
   fade(S(a/.13)*linger,()=>{
    for(let j=0;j<4;j++){
     const wound=u=>[-4+34*(.5-u)+(j-1.5)*5,-50+31*(u-.5)+(j-1.5)*5+2*sin(PI*u)];
     brush(wound,2.6,'#340f21');brush(wound,1.5,'#f33e32');
     brush(wound,.73,'#ffac79',0,.56+.23*cos(11*a+j));
    }
    const d=(a*1.9)%1;
    fade(1-d,()=>oval(-14,-35+27*d*d,1.7,2+2*d,'#cd1c23'));
   });
   fade(1-S(a/.53),()=>{
    for(let j=0;j<14;j++){
     const v=S((a-.008*j)/.51);
     if(v>0)spark(-v*(39+56*abs(sin(j*14))),-49+v*65*cos(j*4)+v*v*34,.55+j*.07,.3+.54*sin(j)**2,j%3?gold:ink);
    }
   });
  }

 }else if(id===7){
  if(!front){
   for(let j=0;j<3;j++)silk(u=>[D-(D-33)*u,-8-16*j-19*sin(PI*u)],2,q,v);
   for(let j=0;j<12;j++)rock(D+p.x+40+8*j,-sin(PI*v)*(19+j*4),j+t,.41*sin(PI*v));
  }else at(D+p.x,Y+p.y-47,p.angle,open*live,()=>{
   for(let j=0;j<6;j++)at(0,0,j*T/6,1,()=>{
    path('M-27 -48L0 -63L27 -48L19 -39L0 -48L-20 -39Z',deep,light,1.5);
   });
   spark(-48,4,.1,flash*2.7);
  });
 }else if(id===8){
  const X=arena.px-tx,catchHit=S((a+.51)/.29),back=S((a+.22)/.22);
  if(!front){
   for(let j=0;j<3;j++)oval(0,-43,76-9*j,60-6*j,'#293b551c',ink,1.1,t*.27+j);
  }else{
   for(let j=-2;j<=2;j++){
    at(-54-13*cos(j*.77),-49+j*21,-.39*j,open,()=>{
     path('M-11 -17L10 -11L15 9L0 18L-13 9Z',wash(-19,38,light,'#435473',deep),white);
     oval(-3,0,3,3,gold);
    });
   }
   if(!guarding)fade(S((a+.59)/.14)*(1-q),()=>{
    silk(u=>[X+(-74-X)*u,-44-27*sin(PI*u)],3,back,catchHit,'#ff8b4b');
    for(let j=-1;j<=1;j++){
     const recoil=u=>[-71+(X+71)*u,-48+j*32*sin(PI*u)];
     silk(recoil,2.8,q,back);
     at(...recoil(back),PI/4,1,()=>path('M-6 -6H6V6H-6Z',ink,light));
    }
    spray(-73,-46,66,18,a+.29);
    spray(X,-46,87,18,a+.08);
   });
  }
 }else if(id===9){
  for(let j=0;j<3;j++){
   const age=a+.28*(2-j),k=S((age+.24)/.24),tail=S((age-.04)/.31);
   if(!front){
    fade(k*(1-tail),()=>echo(.11,.42));
   }else at(0,-52,j*1.13-.93,1,()=>{
    for(let n=-1;n<=1;n++){
     const wind=u=>[88-164*u,n*11-36*sin(PI*u)];
     brush(wind,7,'#0b445eb3',tail,k);silk(wind,2.7,tail,k);
    }
    spray(-3,-28,71,10,age+.06);
   });
  }
 }else if(id===10){
  if(!front){
   for(let j=0;j<12;j++){
    const k=S((t-.04*j)/.81);
    const x=D-(D+51)*k;
    mist(x,-41+17*cos(j*4),52,'#3d094dab');
    spark(x,-43+42*sin(j*2.4),j,.74,ink);
   }
  }else{
   fade(S((a+.53)/.27)*live,()=>{
    const cut=u=>[-91+192*u,-13-89*u];
    brush(cut,10,black);silk(cut,3.5);
    at(0,-55,-.4,1,()=>{
     path('M-31 0Q0 -23 31 0Q0 22 -31 0Z',black,ink,1.3);
     oval(0,0,5,10,light);
    });
   });
   spray(0,-52,94,20,a+.03);
  }
 }else if(id===11){
  const cast=S((a+.36)/.36);
  const x=(D-65)*(1-cast),y=-54-48*sin(PI*cast);
  if(!front){
   for(let j=0;j<8;j++){
    const flow=u=>[x+81*(1-u)*cos(3*u+j*PI/4+t*3),y+67*(1-u)*sin(3*u+j*PI/4+t*3)];
    silk(flow,3,cast,open);
   }
  }else{
   fade(live,()=>{
    mist(x,y,86,'#ff4216ba');
    oval(x,y,29*f,29*f,ink,light,2);
    for(let j=0;j<9;j++){
     const b=j*T/9+3*t;
     silk(u=>[x+(12+34*u)*f*cos(b+u),y+(12+34*u)*f*sin(b+u)],4);
    }
    oval(x,y,18*f,18*f,white);
   });
   spray(0,-55,142,42,a+.05,ink);
  }
 }else if(id===12){
  if(!front){
   for(let j=0;j<9;j++){
    const b=j*PI/8;
    rock(73*cos(b),-12-98*f*sin(b),b,open*.84);
   }
   ripple(0,1,72*f,2);
  }else{
   pair(()=>{
    for(let j=0;j<3;j++){
     const k=S((t-.18*j)/.75);
     at(54+(1-k)*48-j*4,4-(72-22*j)*k,j*.21,k*.79,()=>{
      path('M-19 -13L7 -23L21 -6L14 16L-9 23L-20 7Z',wash(-23,46,'#f2c877','#966038','#382534'),gold);
      path('M-19 -13L-4 -6L7 -23L21 -6L-4 -6L-9 23Z','#693e24');
      path('M-14 -9L-2 2L11 -6',null,light,1.7);
     });
    }
   });
   fade(f,()=>at(0,-21,0,.87,()=>{
    path('M0 -24L22 -12L15 13L0 24L-15 13L-22 -12Z',deep,gold,2);glyph('岩',0,0,23,light);
   }));
  }
 }else if(id===13){
  if(!front){
   for(let j=0;j<7;j++){
    const k=S((a+.57-j*.046)/.42);
    bone((D-49)*(1-k)+9*j,-134+13*j,.57+3*(1-k),.61*open*live);
   }
  }else at(0,-48,-.85,open*live,()=>{
   const k=S((a+.31)/.31);
   silk(u=>[15*sin(PI*u),-113+208*u],8,q,k);
   at(0,-59+70*k+76*q,.02,1,()=>{
    path('M0 64L-14 28L-8 24L-16 11L-8 7L-16 -27H16L11 20Z',wash(-27,91,ivory,ink,deep),light,1.8);
    path('M0 64V-28',null,white,2);bone(0,-27,1.57,1.12);bone(0,-48,0,.85);
    oval(0,-28,11,12,ivory,deep);pair(()=>oval(4,-29,3,4,black));
   });
  });
 }else{
  const x=D+p.x-16;
  if(!front){
   for(let j=-1;j<=1;j++)silk(u=>[D-26-(D-47)*u,-48+j*29+11*sin(4*u+j)],2.4,q,v);
  }else{
   at(x,-50,-.17+.28*flash,open*live,()=>{
    c.scale(.62+.25*v,1);
    path('M0 -52L39 -34L38 10Q35 34 0 54Q-35 34 -38 10L-39 -34Z',wash(-52,106,'#596278','#20354f','#1c1723'),gold,4);
    pair(()=>{
     path('M0 -41L30 -26L23 7L13 -2L11 26L0 41Z','#724924',light,1.6);
     path('M0 -19L15 -29L10 -8L0 0Z',ink);
     for(let j=0;j<4;j++)oval(34,-27+14*j,2,2,ivory);
    });
    oval(0,0,16,16,deep,gold,3);glyph('鎮',0,0,21,light);
   });
   spray(-9,-51,91,23,a+.05,gold);
   slow();
  }
 }
 if(front&&!guarding&&id!==6)mist(id===8?arena.px-tx:0,-47,40,light+Math.round(flash*175).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20),counterAt:index===8 ? .69 : undefined
}]));
root.PixelWildArt={ids,cues,route:id=>routes.get(id)};
})(window);
