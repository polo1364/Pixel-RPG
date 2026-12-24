(function(root){
'use strict';
const trimDb=[-5.0, -5.0, -3.0, -10.3, -5.2, -3.5, -8.2, -8.1, -7.3, -6.8, -4.0, -4.0];
const cues=[
 ['死亡鐮斬','reaper',.91],['死氣侵蝕','miasma',1.16],['亡魂索命','soulchain',1.29],
 ['墮天之翼','wingfall',1.05],['黑羽護體','plumage',.97],['墮落聖光','apostasy',1.14],
 ['毀滅重擊','ruinfist',.96],['破滅波動','riftwave',1.17],['末日蓄能','doomspark',2.09],
 ['終焉斬','finality',.84],['虛無領域','nullrealm',1.12],['末世降臨','starfall',1.42]
];
const pigments=[
 ['#a9ffe9','#10797b'],['#cdff94','#427848'],['#aeebff','#2c89bf'],
 ['#ffbff6','#9444a2'],['#afbaff','#4359b8'],['#ffec94','#aa623e'],
 ['#ffad6b','#d44821'],['#ffa196','#bc2138'],['#ffe090','#b6380d'],
 ['#fff2e7','#be2754'],['#bcadff','#4237a9'],['#ffae8e','#882957']
];
function paint(c,id,t,front,arena){
 if(id===8&&arena.persistent)t=Math.min(t,1.85);
 const {tx:x,ty,sx,sy}=arena,D=sx-x,Y=sy-ty;
 const [gold,shade]=pigments[id],age=t-cues[id][2];
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {array,glow,stroke,point}=PixelSpiritArt.tools(c,gold,shade);
 const grow=S(t/.42),alpha=grow*(1-S((age-.29)/(id===8 ? .43:.94)));
 const hit=exp(-abs(age)*11),hold=S((age-.12)/.32)*(arena.persistent?1:0);
 const self=id===4||id===10||id===8&&arena.persistent;
 const ivory='#fff9da';
 function at(x,y,a,s,fn){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore();
 }
 function path(d,fill,line,w=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
 }
 function orb(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill();
 }
 function halo(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function ellipse(x,y,r,h,a,col,w=1){
  c.beginPath();c.ellipse(x,y,r,h,a,0,T);stroke(col,w);
 }
 function line(x,y,u,v,w=1,col){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);if(col)stroke(col,w);else glow(w);
 }
 function burst(n,dx,dy,r,start=age){
  const f=S(start/.58);
  if(f<=0||f>=1)return;
  c.save();c.globalAlpha*=1-f;
  for(let i=0;i<n;i++){
   const a=i*2.4,R=(.4+.6*(i%7)/6)*r*f;
   const x=dx+cos(a)*R,y=dy+sin(a)*R*.67+f*f*19;
   if(i%4===0)point(x,y,5);else line(x,y,x+6*cos(a),y+6*sin(a),1.35,i%2?ivory:gold);
  }
  c.restore();
 }
 // Tapered paths are sampled along a moving curve, so each trail follows its tip.
 function sweep(curve,begin,end,w,col){
  if(end<=begin)return;
  c.beginPath();
  for(let k=0;k<2;k++)for(let j=0;j<=32;j++){
   const f=k?1-j/32:j/32,a=begin+(end-begin)*f,[x,y]=curve(a),[u,v]=curve(a+.001);
   const d=Math.hypot(u-x,v-y)||1,b=(k?1:-1)*sin(PI*f)*w/d;
   c.lineTo(x-(v-y)*b,y+(u-x)*b);
  }
  c.fillStyle=col;c.fill();stroke(ivory,.72);
 }
 function pair(fn){
  for(const side of [-1,1]){c.save();c.scale(side,1);fn(side);c.restore()}
 }

 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=alpha;
 if(!front&&alpha>0){
  const g=c.createLinearGradient(0,0,0,arena.height);
  g.addColorStop(0,'#050c27ee');g.addColorStop(.7,'#111632b2');g.addColorStop(1,'#210f2855');
  c.fillStyle=g;c.fillRect(0,0,arena.width,arena.height);
  halo(sx,sy-46,96,gold+'50');halo(x,ty-82,128,shade+'be');
  if(![3,9,11].includes(id))array(sx,sy,60*grow,.24,t*.52);
  if(!self&&![0,3,6,7,9,11].includes(id))array(x,ty,65+9*hit,.22,-t*.53);
 }
 c.translate(x,ty);

 const night='#100d24';
 function fade(a,fn){
  c.save();c.globalAlpha*=max(0,min(1,a));fn();c.restore();
 }
 function feather(X,Y,a,s){
  at(X,Y,a,s,()=>{
   path('M0 4Q-19 -21 -9 -37L-5 -32L-8 -46L0 -74Q12 -50 10 -36L5 -27L11 -30Q11 -10 0 4',night,gold,1.3);
   path('M0 0L0 -62Q16 -27 0 0',shade);
   line(0,8,0,-59,1.3,gold);
   for(let j=0;j<4;j++)line(-6,-19-j*8,0,-13-j*8,.86,gold);
  });
 }
 function shard(X,Y,a,s){
  at(X,Y,a,s,()=>{
   path('M-9 0L-3 -19L8 -7L5 9Z','#502335',gold);
   path('M-3 -19L8 -7L5 9L0 -6Z','#ef673b');
  });
 }
 if(id===0){
  // The curved edge leads the haft across the target.
  const f=S((t-.24)/.74),a=1.47-2.02*f;
  if(!front){
   const tip=u=>{
    const angle=1.47-2.02*u;
    return [183-130*u-128*cos(angle)+2*sin(angle),-28-128*sin(angle)-2*cos(angle)];
   };
   fade(1-S((age-.05)/.44),()=>sweep(tip,max(0,f-.55),f,7,'#459786ad'));
  }else fade(1-S((age-.15)/.48),()=>at(183-130*f,-28,a,grow,()=>{
   line(0,54,0,-93,8,night);line(-2,54,-2,-92,1.6,gold);
   for(let k=0;k<6;k++)line(-5,12+k*5,5,7+k*5,2,'#cd9b67');
   path('M22 -78Q-48 -134 -128 -2Q-47 -91 21 -60L10 -72Z','#123445',gold,2);
   path('M-118 -13Q-54 -91 10 -65Q-50 -105 -118 -13','#7afde4',ivory);
   orb(0,-74,11,night);point(0,-74,12);
   for(let k=0;k<5;k++)ellipse(17,-57+k*8,3,5,0,gold);
  }));
  if(front)burst(19,0,-61,85);
 }else if(id===1){
  const f=S(t/1.16);
  if(!front){
   for(let j=0;j<9;j++){
    const u=(j*.618+t*.43)%1;
    halo(sin(j*5+u*3)*56,-u*114*f,37+28*(1-u),'#7bca45ae');
   }
  }else{
   for(let j=0;j<7;j++){
    const sign=j%2?1:-1;
    sweep(u=>[sign*(26+6*j+12*sin(u*7+t*4+j)),6-u*(143-j*10)],0,f,5,'#335635be');
   }
   for(let j=0;j<34;j++){
    const u=(t*.58+j*.618)%1;
    fade(sin(PI*u),()=>orb(40*sin(j*4.2+u),4-u*115*f,1+j%4,j%3?night:gold));
   }
   fade(f,()=>path('M-35 -3L-16 -26L-27 -24L-5 -53L-9 -43L2 -48L-12 -25L-5 -28Z',night,gold));
  }
 }else if(id===2){
  for(let j=0;j<3;j++){
   if(front!==(j===1))continue;
   const f=S((t-.13*j)/.98),q=S(age/.53);
   const curve=u=>[D-18-(D+(j===0?30:j===1?-19:-71))*u+q*31*u,-64+(j-1)*19-53*sin(PI*u)+sin(6*u+j)*13+u*(j===1?20:-30)];
   for(let k=0;k<22;k++){
    const u=k/22;
    if(u>=f)break;
    const [X,Y]=curve(u),[U,V]=curve(u+.03);
    ellipse(X,Y,9,k%2?2:5,Math.atan2(V-Y,U-X),gold,1.6);
   }
   const [X,Y]=curve(f);
   at(X,Y,.23*(j-1),grow*(1-.5*q),()=>{
    halo(0,0,46,'#63e9ffda');
    path('M-15 1Q-23 -25 3 -22Q23 -20 15 3L9 7L4 24L0 15L-7 24L-10 7Z','#bff8ff',ivory);
    path('M-13 -8L-2 -4Q-12 7 -13 -8M13 -8L2 -4Q12 7 13 -8M0 4L4 10H-4Z',night);
   });
  }
 }else if(id===3){
  const f=S((t-.58)/.47)-S((age-.14)/.72),h=S(t/.57)-S((t-.61)/.44);
  if(!front)at(D-(D-44)*f,Y*(1-f)-54-55*h,0,grow,()=>pair(()=>{
   const spread=.24+.32*cos(18*t)*(1-f);
   for(let k=7;k>=0;k--){
    const a=.42+k*.17+spread;
    feather(16+5*k,-19+k*4,a,1.14-.058*k);
   }
   path('M7 4Q34 -57 76 -34Q51 -35 36 -5L15 13Z','#351739',gold);
  }));else{
   for(let j=0;j<12;j++){
    const u=S((t-.52-j*.041)/.83);
    feather(D-14-(D-38)*u+50*sin(j)*u,-109+116*u*u+j%3*8,6*u+j,sin(PI*u)*.41);
   }
   burst(24,0,-17,82);
  }
 }else if(id===4){
  c.globalAlpha=max(alpha,hold*.76);
  const f=S(t/.97);
  if(!front)pair(()=>{
   for(let k=0;k<5;k++)feather(26+9*k,3-9*k,.6-.29*k,1.14*f);
  });else pair(()=>{
   for(let j=0;j<4;j++){
    const q=S((t-.09*j)/.7);
    feather(20+86*(1-q)+9*j,-5-13*j,-.72+j*.34+sin(t*3)*.062,q*.77);
   }
  });
 }else if(id===5){
  const f=S((t-.35)/.79),q=S((age+.09)/.53);
  if(!front){
   halo(0,-132,91,'#ffcc6591');
   for(let j=-3;j<=3;j++)sweep(u=>[j*(10+u*7),-140+147*u],0,f,8,j%2?night:'#ffc65b');
   at(0,-137,-.19,grow,()=>{
    c.scale(1,.31);ellipse(0,0,63,63,0,gold,6);
    for(let j=0;j<3;j++)at(0,0,j*2.09,1,()=>line(0,-53,0,-74,12,night));
   });
  }else pair(()=>{
   for(let j=0;j<3;j++){
    at(32+52*q+7*j,-80+j*32+36*q,j*.29+q*3,grow*(1-q),()=>{
     path('M-8 -15H8V15H-8Z','#ffde80',ivory);
     path('M-5 -8H5L-3 1L5 3L-3 10M0 -12V7',null,'#99342b',1.5);
    });
   }
   burst(9,41,-63,60);
  });
 }else if(id===6){
  const f=S((t-.53)/.43),q=S(age/.61);
  if(!front){
   c.scale(1,.38);
   for(let j=0;j<9;j++)at(0,1,j*T/9,S((age+.07)/.13),()=>{path('M0 0L23 -12L47 3L54 -6L101 2L52 1L47 12Z','#e4411b',gold);
   });
  }else{
   fade(1-q,()=>at(128*(1-f),-130+101*f-27*q,.37*(1-f),grow,()=>{
    path('M-35 -41H36L43 -4L27 16H-33L-44 -12Z','#512032',gold,2);
    path('M-37 -47L42 -47L38 -34H-36Z','#bd5338',gold,2);
    for(let j=-2;j<2;j++)at(21*j+10,0,0,1,()=>{
     path('M-10 -18L6 -22L11 4L5 20H-8L-11 1Z','#872b28',gold,1.7);
     path('M-7 7L7 4L4 17H-6Z','#ff792e');
    });
    path('M39 -22L57 -10L28 12L16 0Z','#a93d2e',gold,2);
   }));
   for(let j=0;j<15;j++)shard(101*q*sin(7*j),-sin(q*PI)*(35+j*5),j+4*q,sin(q*PI)*.84);
  }
 }else if(id===7){
  for(let j=0;j<5;j++){
   if(front!==(j%2===0))continue;
   const f=S((t-.08-j*.113)/1.02);
   fade(sin(PI*f),()=>at(D-20-(D+55)*f,-53,0,.4+f,()=>{
    const wave=u=>[44*u*u,-70*u+4*sin(14*u+j)];
    sweep(wave,-1,1,12,'#7c102e');sweep(u=>[wave(u)[0]-9,wave(u)[1]],-1,1,3,'#ff7066');
    for(let k=0;k<7;k++)shard(42+15*cos(k+t*8),22*k-66,k+t,.48);
   }));
  }
 }else if(id===8){
  // Telegraph stays on the caster until the stored energy is released.
  const f=S(t/1.9),q=S((t-1.88)/.21);
  const X=D*(1-q),Y=(arena.sy-ty)*(1-q)-122+69*q,R=(12+30*f)*(1-.64*q);
  if(front===(q>.3)){
   halo(X,Y,96,'#ff6006ce');orb(X,Y,R,'#8e200a');ellipse(X,Y,R,R,0,gold,2);
   for(let j=0;j<3;j++)ellipse(X,Y,R*1.27,R*.53,j*PI/3+t*2,ivory,1.4);
   for(let j=0;j<39;j++){
    const u=(t*(.51+f*.81)+j*.618)%1,a=2.4*j+t;
    const r=R+(1-u)*74;
    shard(X+cos(a)*r,Y+sin(a)*r*.53,a+1.57,.48*sin(u*PI)*(1-q));
   }
   orb(X,Y,R*(.32+f*.48),ivory);
  }
  if(front){
   pair(()=>sweep(u=>[D+(42+22*sin(7*u+t*4))*(1-u),arena.sy-ty+1-124*u],0,f,4*(1-q),'#fe8024'));
   burst(34,0,-56,115);
  }
 }else if(id===9){
  const f=S((t-.66)/.18),q=S(age/.49);
  if(!front){
   pair(()=>fade(grow,()=>at(0,-52,0,1,()=>{
    path('M0 -80L12 -47L6 -15L20 20L0 83Z',night,gold);
   })));
  }else{
   const X=D+21-(D+120)*f;
   fade(1-q,()=>{
    path('M'+X+' -54L'+(D+16)+' '+(-54-13*f)+'L'+(D+16)+' '+(-54+13*f)+'Z',night,'#ff496e',1.5);
    line(X,-54,D+16,-54,2,ivory);
    point(X,-54,22);
   });
   for(let j=0;j<17;j++){
    const u=j/17;
    if(1-u<f)at(-86+324*u,-54+sin(j*7)*67*q,j+4*q,sin(PI*q),()=>path('M-5 1L3 -13L6 8Z',night,gold));
   }
  }
 }else if(id===10){
  const f=S(t/1.12);
  c.globalAlpha=max(alpha,hold*.68);
  if(!front){
   at(0,-58,0,f,()=>{
    orb(0,0,87,'#09071ed9');
    for(let j=0;j<5;j++){
     const a=t*.65+j*T/5;
     sweep(u=>[(84-44*u)*cos(a+u*2),(84-44*u)*sin(a+u*2)],0,1,5,'#43359a');
    }
    for(let j=0;j<55;j++)orb(79*sin(23*j)*cos(j),79*sin(23*j)*sin(j),.6+j%3*.38,ivory);
   });
  }else at(0,-53,.31,f,()=>{
   for(let j=0;j<2;j++){
    const curve=u=>[98*cos(u),23*sin(u)+j*6];
    sweep(curve,0,PI,3,j?gold:night);
   }
   for(let j=0;j<14;j++){
    const a=(j*.71+t*.85)%PI;
    at(98*cos(a),23*sin(a),a,.7,()=>path('M0 -8L5 0L0 8L-5 0Z',night,gold));
   }
  });
 }else if(id===11){
  const f=S((t-.33)/1.09),q=S(age/.71);
  if(!front){
   at(87,-151,0,grow,()=>{
    path('M-180 0L-113 -8L-70 -4L-12 -24L73 -7L141 -11L235 0L80 7L16 17L-81 5Z',night,gold);
    path('M-126 0L-37 -6L-7 0L30 -10L140 0L27 5L-15 11Z','#ff6347');
   });
   for(let j=0;j<7;j++){
    const u=S((t-.28-.14*j)/.67);
    fade(sin(PI*u),()=>at(-39+46*j+80*(1-u),-149+164*u,-.47,1,()=>{
     path('M-7 -5L0 -96L9 1Z','#eb4440',gold);
     shard(0,0,0,.85);
    }));
   }
   for(let j=-3;j<=3;j++)at(34*j,11,0,f,()=>{
    path('M-18 0L-13 -36L-6 -40L-3 -26L3 -56L14 -33L17 0Z',night,'#de664e');
   });
  }else fade(1-q,()=>at(76*(1-f),-148+120*f,-.51,grow,()=>{
   halo(0,0,78,'#ff5615e8');
   for(let k=-2;k<=2;k++)sweep(u=>[k*10*(1-u)+sin(8*u+t*7)*4,-(65-abs(k)*14)*u],0,1,9,'#ff8532');
   path('M-30 0L-23 -23L8 -32L32 -5L13 27L-18 25Z','#521829',gold,2);
   path('M8 -32L3 -7L17 2L4 8L13 27L-7 5L3 1L-10 -11Z','#ff9f47');
  }));
  if(front)burst(32,0,-17,118);
 }
 if(front&&id!==10&&id!==4){
  c.globalAlpha=hit*.48;halo(0,-48,47,gold+'eb');point(0,-48,hit*15);
 }
 c.restore();
}

function caster(c,id,t,gap,dy,unit){
 const S=PixelSpiritArt.smoothStep,age=t-cues[id][2];
 if(id===3){
  const dive=S((t-.58)/.47)-S((age-.14)/.72);
  c.translate(-(gap-44*unit)*dive,-dy*dive-55*unit*(S(t/.57)-S((t-.61)/.44)));
 }
 if(id===6)c.translate(0,13*unit*Math.sin(Math.PI*S((t-.74)/.35)));
 if(id===11)c.translate(0,-28*unit*(S(t/.88)-S(age/.7)));
}
const ids=cues.map((_,i)=>'dungeon-'+(22+Math.floor(i/3))+'-0'+(i%3+1));
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame:()=>0,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelFinalityArt={ids,cues,route:id=>routes.get(id)};
})(window);
