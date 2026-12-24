(function(root){
'use strict';
const ids=["nether-earth-corpse-general-cleave", "nether-soul-reaper-scythe", "nether-soul-reaper-seal", "nether-bone-mage-bolt", "nether-bone-mage-ward", "nether-underworld-judge-gavel", "nether-underworld-judge-sentence", "nether-soul-stealing-general-lance", "nether-soul-stealing-general-chain", "nether-soul-stealing-general-command", "nether-emperor-wraith-edict", "nether-emperor-wraith-charge", "nether-emperor-wraith-barrier", "nether-emperor-wraith-judgment", "nether-emperor-wraith-revive"];
const cues=[
 ["冥土斷斬", "earthsplit", 1.03],
 ["斷魂鐮斬", "soulhook", 1.12],
 ["無常封魂", "hushseal", 1.27],
 ["骨粉冥矢", "dustarrow", 0.98],
 ["亡骨護壁", "ossuary", 1.29],
 ["幽冥判槌", "judgehammer", 1.18],
 ["冥律判決", "lawscroll", 1.37],
 ["奪魂鬼槍", "specterlance", 0.96],
 ["鎖魂連擊", "hookstorm", 1.34],
 ["鬼將軍令", "warwrit", 1.19],
 ["帝魄冥詔", "darkedict", 1.38],
 ["幽冥帝臨", "nightsovereign", 1.51],
 ["帝意冥障", "veilgate", 1.26],
 ["冥皇裁決", "kingsdoom", 1.32],
 ["帝魄復生", "soulreturn", 1.49]];
const trimDb=[-3.8, -5.1, -4.9, -6.9, -4.5, -3.3, -4.1, -4.8, -5.2, -5.0, -2.8, -1.9, -5.6, -4.7, -2.7];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);
 if([0,1,7,8].includes(id)){
  const k=advance(id===8?1.09:.52,.45,.11,.58);
  const range={0:81,1:96,7:123,8:133}[id];
  x=-(gap-range)*k;y=-dy*k-18*Math.sin(Math.PI*k);
  if(id===1){
   y-=16*k;x+=52*advance(.02,.27,.32,.36);
  }
  if(id===0){
   x=-(gap-106)*advance(.38,.28,.12,.54);
   y=-dy*k-39*Math.sin(Math.PI*S((a+.65)/.59));
  }
  if(id===7)x+=22*advance(.91,.28,-.59,.24);
  if(id===8)x+=14*Math.sin(21*t)*k;
 }else if(id===5)angle=.21*advance(1.06,.53,-.32,.26);
 else if(id===11){y=-48*advance(1.42,.8,-.32,.32);alpha=1-.88*advance(1.34,.55,.16,.54)}
 else if(id===14){
  alpha=1-.85*advance(1.48,.39,-.6,.6);
  y=-17*advance(.65,.49,.05,.59);
 }
 return {x,y,angle,alpha,flip};
}

function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.32,.42,.71,.46,.35,.31,.29,.39,.82,.52,.73,.33,.63,.44,.51][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y,angle,alpha}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#ffefd6','#ff784e','#522335'],['#eee4ff','#ac74ff','#351654'],['#fcf1ba','#74f6d2','#112d46'],
 ['#fff9db','#d0c293','#433448'],['#fff0cb','#ad94b9','#3f324f'],['#ffeda0','#f09c32','#561828'],
 ['#fff0bd','#ff4737','#681b36'],['#c9fffa','#23e6da','#103761'],['#ffdcac','#eb585e','#471730'],
 ['#ffda8a','#eb4745','#4c1630'],['#ffedac','#fac759','#3c1d66'],['#b3ffff','#29c6dd','#152658'],
 ['#e4fcff','#48d0fa','#282564'],['#fff1cf','#e84b82','#4e163a'],['#eeffbc','#41fbc9','#184d5c']
];
function paint(c,id,t,front,arena){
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
  if([2,9,10,12,14].includes(id))fade(.64,()=>array(sx,sy,57*open,.21,t*.51));
 }
 c.translate(tx,ty);
 c.globalAlpha=max(alpha,linger*f*(front ? .61:.72));
 const v=S((a+.55)/.55),live=1-q;

 const gold='#ffc97c',ivory='#fff1d0',black='#21152f';
 function glyph(mark,x,y,size,col){
  c.font='bold '+size+'px serif';c.textAlign='center';c.fillStyle=col;
  c.fillText(mark,x,y+size*.34);
 }
 function soul(x,y,r,z){
  at(x,y,r,z,()=>{
   mist(0,0,40,ink+'c9');
   oval(0,-10,7,8,light);
   path('M-5 -3Q-14 1 -16 13L-8 8Q-10 20 8 29Q1 20 8 7L16 12Q15 -3 4 -3Z',wash(-3,33,light,ink,deep));
  });
 }
 function bone(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M-4 -17Q-14 -23 -7 -27Q-3 -29 0 -24Q9 -32 10 -22L4 -17V17Q14 23 7 27Q3 29 0 24Q-11 32 -10 22L-4 17Z',wash(-27,54,ivory,'#928575',ivory),light,1);
  });
 }
 function crown(x,y,z){
  at(x,y,0,z,()=>{
   path('M-23 -8L-27 -29L-13 -20L0 -36L13 -20L27 -29L23 -8Z',deep,gold,2);
   path('M-36 -11L-26 -15H26L36 -11L32 -6H-32Z',gold);
   for(let j=-3;j<=3;j++){
    const h=10+3*cos(j*2);
    path('M'+8*j+' -6V'+h,null,gold,1);
    oval(8*j,h,1.8,2.6,light);
   }
   oval(0,-19,4,6,ink,light);
  });
 }
 const p=movement(id,t,D,Y);
 function cloud(x,y,w,r,col){
  at(x,y,r,w,()=>{
   path('M-70 4Q-25 0 -23 -10C-17 -23 4 -19 1 -6C-1 3 -15 0 -10 -7Q-4 -11 -5 -4C6 -16 -19 -19 -17 -6Q-16 7 4 -3Q18 -12 22 -3L72 1L19 2Q-1 11 -24 3Z',col);
  });
 }
 if(id===0){
  const cut=S((a+.22)/.22),rip=S((a+.09)/.23);
  if(!front){
   for(let j=0;j<3;j++){
    const crack=u=>[78-176*u, -12+35*u+7*sin(16*u+j*4)+3*cos(38*u)+j*3];
    brush(crack,13,black,q,rip);
    silk(crack,2.4,q,rip);
   }
   for(let i=0;i<15;i++){
    const k=S((a+.13-.011*i)/.52);
    at(75-11*i+16*k*cos(3*i),-14+2*i-(20+34*sin(i*7)**2)*sin(k*PI),i+4*k,.84*sin(PI*k),()=>{
     path('M-8 -5L3 -15L9 -6L7 8L-7 5Z',black,ink);
     path('M-8 -5L3 -15L0 -3Z',gold);
    });
   }
  }else{
   const sweep=u=>[127-207*u,-151+162*u*u];
   fade(S((a+.32)/.18)*(1-S((a-.05)/.39)),()=>{
    brush(sweep,19,'#430f22db',0,cut);
    silk(sweep,10,0,cut,'#ff3a16');
    for(let j=1;j<=3;j++)silk(u=>[127-207*u,-151+162*u*u+j*6],1.5,0,cut);
   });
   for(let j=0;j<6;j++){
    const k=S((a+.14-j*.021)/.19);
    at(44-18*j,-4+j*2,-.64,k*live,()=>{
     path('M-10 0Q-17 -29 5 -53L1 -24L12 -35L5 0Z',wash(-54,54,'#932338','#ff6035',gold));
    });
   }
   spray(-21,-3,126,29,a+.08);
  }
 }else if(id===1){
  const turn=S((a+.41)/.41),pull=S((a+.02)/.38);
  if(!front){
   at(0,-60,0,open*live,()=>{
    oval(0,0,65,65,'#180e32e6',ink,1.5);
    path('M-33 -56A65 65 0 1 0 62 19A60 60 0 0 1 -33 -56',wash(-65,130,light,ink,white));
    for(let i=0;i<15;i++)spark(71*cos(i*2.4+t),71*sin(i*2.4+t),i,.47);
   });
  }else{
   const x=D+p.x-55;
   at(x,-70,-1.13*(1-turn)+.29*pull,.89*open*live,()=>{
    path('M-6 -6L92 -46L96 -40L1 1Z',black,gold,1.5);
    path('M12 4Q-10 -84 -92 -34Q-130 -4 -80 61C-109 1 -59 -51 -4 15L-7 31L14 16L28 20Z',wash(-56,120,'#a477ee','#211739','#5224ae'),light,1.6);
    path('M-80 61C-112 -6 -54 -57 -4 15Q-79 -35 -80 61',white);
    path('M-94 -26L-60 -43L-73 -28L-34 -42L-46 -29L-9 -28',null,gold,1.5);
    oval(4,4,11,11,black,gold,1.7);oval(4,4,5,6,ink,light);
   });
   fade(S((a+.21)/.23)*live,()=>{
    soul(-13+pull*92,-59-54*pull,.33+pull*.86,1.32);
    for(let j=0;j<3;j++)silk(u=>[(-13+92*pull)*u,-38-63*pull*u+8*sin(7*u+j)],1.6);
   });
  }
 }else if(id===2){
  if(!front){
   soul(0,-75-52*sin(PI*f),0,1.5*open*live);
   for(let j=0;j<6;j++){
    const b=T*j/6+t;
    silk(u=>[(85-44*v)*cos(b)*(1-u),-66+84*sin(b)*(1-u)],1.6,q,open);
   }
  }else{
   for(const sign of [-1,1])at(sign*76*(1-v),-52,sign*.62,open*live,()=>{
    path('M-10 -54H10V49L0 43L-10 49Z',sign>0?deep:ivory,gold,1.4);
    for(let j=0;j<4;j++)glyph((sign>0?'陰司拘魂':'無常敕令')[j],0,-34+j*19,14,sign>0?light:'#9b262d');
   });
   at(0,-52,0,v*live,()=>{
    oval(0,0,19,19,'#8c162c',gold,2);glyph('封',0,0,24,ivory);
   });
  }
 }else if(id===3){
  if(front){
   const k=S((a+.47)/.47),x=(D-58)*(1-k)-64*q;
   for(let j=0;j<72;j++){
    const b=2.4*j,u=(j*.618+t)%1,r=(1-v)*41+10+u*17;
    oval(x+95*u+r*cos(b),-57+r*sin(b),1+j%3*.43,1.2,j%2?light:ink);
   }
   at(x,-56,0,open*live,()=>{
    bone(23,0,PI/2,1);bone(63,0,PI/2,.73);
    path('M-44 0L6 -17L-2 -6L12 0L-2 6L6 17Z',deep,ivory,2);
    path('M-43 0L0 -10L-9 0L0 10Z',light);
    path('M67 0L96 -17L89 0L96 17Z',ink,ivory);
   });
   spray(0,-51,93,34,a+.02);
  }
 }else if(id===4){
  const ram=S((a+.34)/.34),x=D-47-(D-111)*ram;
  if(!front){
   for(let j=0;j<4;j++)silk(u=>[D-33-(D-104)*u,-17-j*29+7*sin(6*u+j)],1.7,q,ram);
   mist(x,Y*(1-ram)-60,94,'#5fffd89b');
  }else at(x+22*q,Y*(1-ram)-58,0,.88*live,()=>{
   for(let j=0;j<8;j++){
    const z=S((t-.058*j)/.46);
    at(4,52-j*14,0,z,()=>path('M-10 -8L0 -11L10 -8L18 -3L9 5L0 8L-8 4L-23 1Z',wash(-10,18,ivory,'#998e82'),black,1.5));
   }
   for(let j=0;j<6;j++){
    const z=S((t-.47-j*.052)/.41);
    at(1,-31+18*j,-.17+.045*j,z,()=>{
     c.scale(1.06-.014*(j-2)**2,1);
     path('M0 -6C-40 -32 -100 -19 -78 17C-76 -6 -34 -10 0 8L15 3Z',wash(-25,41,ivory,'#dbcaad','#645870'),black,1.5);
     path('M-79 14Q-80 -24 -6 -4',null,ivory,2);
    });
   }
   at(-12,-49,-.22,open,()=>{
    pair(()=>{
     path('M3 -12Q26 -7 36 -37Q45 -9 15 3Z',ivory,deep,1.4);
     path('M0 -19Q29 -23 20 9L11 10L9 23H-1Z',wash(-19,44,ivory,'#b3a791'),deep);
     path('M3 2L18 -5L14 6L6 7Z',black);
     oval(10,2,3,2,'#6afbe6');
     path('M2 13V23M6 13V21',null,deep);
    });
   });
   spray(-91,18,99,23,a+.1);
  });
 }else if(id===5){
  const fall=S((a+.28)/.28);
  if(!front){
   at(0,-3,0,open,()=>{
    oval(0,0,84,18,'#461120ef',gold,2);
    for(let i=0;i<12;i++)oval(74*cos(i*PI/6),15*sin(i*PI/6),2.5,2,gold);
   });
   for(let i=0;i<3;i++)fade(fall*live,()=>ripple(0,0,46+i*12+88*q,1.5));
  }else{
   const X=41+(D-147)*(1-fall)+48*q;
   for(let j=-1;j<=1;j++)silk(u=>[140-99*u+j*27,-165+131*u*u],2.4,q,fall);
   at(X,Y*(1-fall)-114+75*fall-39*q,.38-.68*fall,.92*open*live,()=>{
    path('M0 -7L117 -10L128 0L117 10L0 6Z',wash(-10,20,'#ffa74f','#89201a','#481424'),gold,1.4);
    for(let i=0;i<6;i++)oval(76+i*7,0,3,9,null,gold,1.3);
    path('M-34 -37L-20 -47H21L36 -35V32L23 43H-21L-34 32Z',wash(-44,87,'#fc9139','#6c1c19','#341425'),gold,2);
    for(const y of [-33,32])at(0,y,0,1,()=>{
     path('M-40 -7L-31 -12H30L40 -6V5L32 10H-31L-40 5Z',wash(-12,22,gold,'#b9571d','#fbc360'),ivory);
     path('M-39 0H39',null,deep,1.6);
     for(let j=-2;j<=2;j++)oval(j*13,0,2.5,2.5,ivory);
    });
    path('M-21 -19H21V19H-21Z','#880e13',gold,2);
    glyph('判',0,0,31,ivory);
   });
   spray(-12,-3,143,31,a+.09,gold);
  }
 }else if(id===6){
  if(!front){
   at(0,-81,0,open*live,()=>{
    path('M-85 -48H85V48H-85Z','#39152ce6',gold,2);
    for(let j=-4;j<=4;j++){
     const x=j*16,b=.19*cos(j*6+5*t);
     at(x,-48,b,1,()=>path('M0 0V-32L-4 -22L-1 -19',null,gold,1.5));
    }
    glyph('冥　律',0,-22,27,light);
    for(let j=0;j<4;j++)path('M-70 '+(j*8+5)+'h140',null,'#e9c592',1);
   });
  }else at(5,-52,-.19,S((a+.24)/.22)*live,()=>{
   path('M-30 -30H30V30H-30Z','#ab1223ec',gold,3);
   path('M-25 -25H25V25H-25Z',null,light,1);
   glyph('決',0,0,39,ivory);spray(0,0,109,18);
  });
 }else if(id===7){
  const k=S((a+.28)/.28);
  if(!front){
   for(let j=-1;j<=1;j++)silk(u=>[D-23-D*u,-52+j*26*sin(PI*u)+6*sin(12*u+t*11)],2.5,q,k);
   soul(75*q,-63-44*q,.72,S((a+.15)/.19)*live);
  }else at((D-51)*(1-k)-21+62*q,-49,-.09,open*live,()=>{
   path('M15 -3H163V3H15Z',black,gold,1.5);
   path('M-51 0L9 -13L31 0L9 13Z',deep,light,1.7);
   path('M-51 0L12 -6L4 0L12 6Z',ink);
   oval(14,0,6,7,black,gold);oval(14,0,2,5,light);
   for(let j=0;j<4;j++)silk(u=>[32+53*u,24*u+9*sin(5*u+j+16*t)],2.3,0,1,'#f34c42');
  });
 }else if(id===8){
  for(let j=0;j<3;j++){
   const age=a+.29*(2-j),k=S((age+.33)/.33),r=S((age-.04)/.39);
   fade(k*(1-r),()=>{
    const link=u=>[D-126-(D-112)*u,-46+(j-1)*59*u+24*sin(PI*u+j)*sin(t*12)];
    if(front){
     for(let n=0;n<=12;n++)oval(...link(n*k/12),7,n%2?2:5,deep,light,1.3,(j-1)*.49);
     at(...link(k),j-.8,.86,()=>path('M12 -7L-20 -8Q-35 17 -8 21L-13 10L-10 13L-10 0H12Z',ink,gold,1.6));
     spray(...link(1),71,12,age+.12);
    }else silk(link,5,0,k);
   });
  }
 }else if(id===9){
  if(!front)pair(side=>at(44,2,.21,open,()=>{
   path('M0 0V-144',null,gold,4);
   path('M-6 -136L0 -155L6 -136Z',light);
   const wave=6*sin(t*6);
   path('M4 -129L47 '+(-120+wave)+'L37 -88L49 '+(-61+wave)+'L4 -68Z',wash(-130,72,ink,deep),gold,1.8);
   at(22,-97,0,1,()=>{c.scale(side,1);glyph('令',0,0,27,light)});
  }));
  else at(0,-21,0,f,()=>{
   pair(()=>path('M0 16L-4 -16L35 -7L23 12Z',deep,gold,1.5));
   path('M0 -24L16 -12L12 11L0 24L-12 11L-16 -12Z',ink,light,1.5);
   glyph('將',0,0,21,light);
  });
 }else if(id===10){
  if(!front){
   const k=S(t/.72);
   at(D-104,Y-107,-.07,open*live,()=>{
    c.scale(k,1);
    path('M-94 -43H94V43H-94Z',wash(-44,88,'#936935','#ffe8a9','#c2995e'),gold,2);
    pair(()=>at(94,0,0,1,()=>{
     path('M-7 -54H7V54H-7Z',deep,gold,2);
     for(const h of [-45,45])oval(0,h,9,4,gold);
    }));
    for(let j=-2;j<=2;j++)glyph('奉冥帝之詔'[j+2],j*30,-5,25,deep);
    path('M-80 20H80M-80 -27H80',null,deep,1.5);
   });
  }else{
   for(let j=0;j<5;j++){
    const k=S((a+.61-j*.064)/.45);
    const trail=u=>[(D-104+30*(j-2))*(1-u),Y*(1-u)-86+43*u+16*sin(PI*u)];
    silk(trail,1.6,q,k);
    spark(...trail(k),-.27,open*live);
   }
   spray(0,-47,118,24);
  }
 }else if(id===11){
  const descend=S((a+.46)/.46),x=D-88,y=-20+50*descend;
  if(!front){
   at(x,-78,0,open*live,()=>{
    oval(0,0,93,93,'#091c3ede',gold,2);
    oval(0,0,86,86,null,ink,1);
    for(let j=0;j<24;j++){
     const b=T*j/24+t*.32;
     at(89*cos(b),89*sin(b),b,.83,()=>path('M-6 0L0 -3L7 0L0 3Z',gold));
    }
    pair(()=>{
     path('M85 91V-26L69 -38L128 -57L116 -31V91Z',wash(-55,146,'#317f9e','#09112c'),gold,1.6);
     path('M76 -35Q113 -36 143 -62L126 -39L135 -42L110 -24Z',deep,light);
     path('M90 -24V81M109 -29V84',null,ink,2);
    });
   });
   fade(S((t-.34)/.55)*live,()=>at(x,y,0,1.03+.82*descend,()=>{
    c.shadowColor='#42e8ff';c.shadowBlur=12;
    root.PixelBattleMotion.sprite(c,'nether-emperor-wraith',1,0,0,102);
   }));
   for(let j=0;j<5;j++)cloud(x-102+j*49,4+j%2*10,(j%2?.72:1)*live,0,'#79d7dba3');
  }else{
   fade(descend*live,()=>{
    for(let j=0;j<3;j++)silk(u=>[x+26-(x+99)*u,-13+12*j-23*sin(PI*u)+8*sin(11*u+j+t*8)],3.2);
    for(let j=0;j<15;j++){
     const k=S((a+.14-j*.01)/.52);
     spark(136-j*11-62*k,-5-sin(PI*k)*(23+j%4*16),.23,.77*live,gold);
    }
   });
  }
 }else if(id===12){
  if(!front){
   at(0,-55,0,open,()=>{
    path('M-76 55V-37L0 -83L76 -37V55Z',wash(-83,138,ink,deep,'#17142c'),light,2);
    pair(()=>{
     path('M0 -75Q48 -37 99 -60L81 -35L0 -48Z',deep,gold,2);
     path('M60 -36H77V54H60Z',deep,ink,2);
     for(let j=0;j<4;j++)oval(69,-23+j*21,4,4,gold);
    });
   });
  }else{
   pair(()=>{
    for(let j=0;j<3;j++)silk(u=>[43+18*j-8*sin(PI*u),-102+103*u],1.8,0,f);
   });
   at(0,-15,0,f,()=>{
    path('M-51 0L-39 -17H39L51 0L0 19Z',deep,gold,2);
    glyph('御',0,-1,24,light);
   });
  }
 }else if(id===13){
  if(!front){
   for(let j=-2;j<=2;j++){
    const k=S((a+.47-.067*abs(j))/.32);
    at(j*29,-115+78*k,.22*j,open*(1-.46*q),()=>{
     path('M0 36L-6 19V-28L-17 -34L-3 -32V-49H3V-32L17 -34L6 -28V19Z',deep,ink,1.7);
     path('M0 35L0 -26L5 -28V14Z',light);
    });
   }
  }else{
   fade(live,()=>pair(()=>silk(u=>[68-136*u,-115+122*u],4,q,v)));
   at(-43,-78+3*sin(t*5),0,f,()=>{
    path('M0 -24L18 -6L14 11L0 27L-14 11L-18 -6Z',deep,ink,2);
    glyph('斬',0,-4,20,light);
    path('M-9 8L0 13L9 8L0 19Z',gold);
   });
  }
 }else if(id===14){
  if(!front){
   for(let j=0;j<9;j++){
    const k=S((t-.048*j)/1.07),b=T*j/9;
    const flow=u=>[(103-91*u)*cos(b+2*u),-50+(66-56*u)*sin(b+2*u)];
    silk(flow,1.5,max(0,k-.35+q),k);
    soul(...flow(k),b,open*.6*(1-k));
   }
   mist(0,-61,97,'#69ffbc96');
  }else{
   fade(live,()=>at(0,-48,0,f,()=>{
    oval(0,0,26,29,deep,light,2);
    soul(0,-3,0,.86);
   }));
   crown(0,-111+3*sin(t*4),f*.92);
   for(let j=0;j<13;j++){
    const u=(t*.71+j*.618)%1;
    spark(66*cos(j*7),-134*u,0,sin(PI*u)*.72);
   }
  }
 }
 if(front){
  const revised=[0,1,4,5,11].includes(id);
  mist(0,revised?-46:-47,revised?47:52,light+Math.round(flash*(revised?145:175)).toString(16).padStart(2,'0'));
 }
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelNetherArt={ids,cues,route:id=>routes.get(id)};
})(window);
