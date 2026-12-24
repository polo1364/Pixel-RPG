(function(root){
'use strict';
// Skill, display name, sample, impact seconds, gain dB, wind-up lead, palette.
const cues=[
 ["azure-chief-blade-raid", "寨主奔襲", "chiefrush", 0.86, -11.0, 0.23, ["#ffe69d", "#fe5938", "#721726"]],
 ["azure-bandit-volley", "黑風箭雨", "blackrain", 1.21, -10.3, 0.73, ["#ffe6b5", "#d46138", "#20182c"]],
 ["azure-blackwind-rally", "聚眾戰吼", "warcall", 1.06, -9.1, 0.11, ["#ffe3a4", "#e54827", "#9a1624"]],
 ["azure-greenhorn-charge", "青角崩山", "horndrive", 1.04, -8.5, 0.47, ["#baffeb", "#17cbac", "#0e4851"]],
 ["azure-ridge-barrier", "山脊靈障", "ridgeveil", 1.25, -5.0, 0.36, ["#dbfca9", "#65c788", "#24645a"]],
 ["azure-rockfall-barrage", "亂岩傾落", "stonehail", 1.44, -9.2, 0.88, ["#ffdf9b", "#d37830", "#68402c"]],
 ["azure-earthpulse-renewal", "地脈復甦", "pulseheal", 1.38, -3.4, 0.39, ["#edffaf", "#8ed156", "#135c4c"]],
 ["blackstone-iron-counter", "玄鐵反震", "ironback", 1.12, -6.6, 0.04, ["#e5fcff", "#699ada", "#263652"]],
 ["blackstone-crystal-thread", "晶絲縛足", "silkbind", 1.07, -11.1, 0.58, ["#ffe3ff", "#d479ff", "#6827ad"]],
 ["blackstone-earthfire-sting", "地火尾針", "emberbarb", 1.16, -8.2, 0.24, ["#ffe774", "#ff4119", "#88211a"]],
 ["blackstone-oreplate-fortification", "礦甲固化", "oreshell", 1.19, -8.9, 0.16, ["#ffd77a", "#e4712c", "#5e352e"]],
 ["blackstone-resonance-shock", "岩窟震音", "echopulse", 1.24, -9.2, 0.98, ["#caffff", "#5ad1e6", "#434d97"]],
 ["blackstone-obsidian-splash", "黑曜濺射", "pitchsplash", 1.02, -10.0, 0.61, ["#f1c7ff", "#b46eff", "#462077"]],
 ["blackstone-rune-bolt", "符紋岩矢", "runedart", 0.94, -11.2, 0.39, ["#fff6b8", "#ffaf38", "#873e25"]],
 ["blackstone-fault-tail", "斷層尾擊", "faultsweep", 1.02, -10.4, 0.37, ["#ffe59c", "#ea6933", "#692e30"]],
 ["blackstone-rift-armor", "裂隙岩甲", "seamplate", 1.14, -6.4, 0.42, ["#fff4bb", "#ecaa52", "#463444"]],
 ["blackstone-magnetic-crush", "磁岩壓碎", "lodestone", 1.19, -8.6, 0.32, ["#ffe6be", "#ec7047", "#372d4c"]],
 ["blackstone-weapon-pull", "磁極牽引", "polepull", 0.89, -10.1, 0.5, ["#acfaff", "#29baff", "#163e74"]],
 ["blackstone-rune-thunder", "洞府符雷", "writbolt", 1.09, -7.6, 0.14, ["#fff9cd", "#ab77ff", "#472083"]],
 ["blackstone-seal-prison", "禁制石牢", "stonecell", 1.23, -8.6, 0.69, ["#efffc9", "#6edfc4", "#193947"]],
 ["blackstone-shell-ram", "玄甲衝城", "gatehorn", 1.06, -7.9, 0.43, ["#ffffc2", "#f79d35", "#962c25"]],
 ["blackstone-obsidian-rebound", "黑曜反擊", "glassreturn", 1.38, -6.8, 0.13, ["#fad6ff", "#cf64ff", "#39214f"]],
 ["blackstone-strata-ward", "地層護壁", "stratawall", 1.26, -6.1, 0.61, ["#fff5ba", "#db984a", "#5c3831"]],
 ["blackstone-vein-roar", "地脈龍嘯", "leyhowl", 1.22, -7.5, 0.5, ["#b9fff0", "#21d6b7", "#153753"]],
 ["blackstone-crystal-dragon-charge", "晶龍蓄崩", "crystalburst", 1.53, -9.3, 0.26, ["#ffdeff", "#e778ff", "#451984"]],
 ["blackstone-deepvein-armor", "深脈晶甲", "prismail", 1.29, -7.4, 0.72, ["#bbffff", "#36d5fc", "#163886"]],
 ["blackstone-geomagnetic-prison", "地磁禁域", "fluxfield", 1.31, -8.6, 0.91, ["#f4c5ff", "#946eff", "#331664"]],
 ["blackstone-core-regeneration", "龍核再生", "pearlheart", 1.44, -3.8, 0.42, ["#fff2ae", "#61efa4", "#196058"]]
];
const counters=new Map([[7,.68],[21,.72]]);
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][3];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);
 if(id===0){
  const k=advance(.61,.57,.09,.54);
  x=-(gap-55)*k;y=-dy*k-16*Math.abs(Math.sin(2*Math.PI*k));
 }else if(id===1)angle=.2*advance(1.18,.36,-.71,.39);
 else if(id===2)y=-9*advance(.89,.46,.17,.5);
 else if(id===3){
  const k=advance(.52,.51,.08,.64);
  x=23*advance(.99,.36,-.54,.24)-(gap-76)*k;y=-dy*k;angle=-.13*k;
 }else if(id===5)y=-27*Math.sin(Math.PI*S((t-.04)/.57));
 else if(id===7)x=12*advance(.19,.16,.01,.16);
 else if(id===8)y=-14*advance(.98,.36,-.3,.34);
 else if(id===9)x=-46*advance(.69,.57,.14,.53);
 else if(id===11)y=-22+9*Math.cos(t*13);
 else if(id===12)y=-23*Math.sin(Math.PI*S((t-.04)/.65));else if(id===14){
  const k=advance(.77,.5,.13,.54);
  x=-(gap-117)*k;y=-dy*k;flip=1-2*k;angle=-.18*Math.sin(Math.PI*k);
 }else if(id===17)x=-21*advance(.59,.26,-.23,.26);
 else if(id===20){
  const k=advance(.43,.43,.12,.68);
  x=22*advance(.99,.61,-.35,.24)-(gap-58)*k;y=-dy*k-6*Math.abs(Math.sin(Math.PI*k*3));
 }else if(id===21)x=17*advance(.22,.15,-.05,.16);
 else if(id===23)y=-11*advance(.95,.32,.08,.44);
 else if(id===24){y=-38*advance(1.34,.8,-.25,.25);angle=.16*advance(.68,.39,-.22,.18)}
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][3];
 return t<.09||a>.37?0:a< -cues[id][5]?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my,persistent){
 if(persistent&&counters.has(id))return;
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const guarding=arena.persistent&&counters.has(id);
 const charging=id===24&&arena.persistent;
 if(charging)t=Math.min(t,1.18);
 const duration=cues[id][3],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const linger=arena.persistent?1:0;
 const alpha=open*(1-S((a-.21)/.78));
 const [light,ink,deep]=cues[id][6];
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
 function leaf(x,y,r,s,color=ink){
  at(x,y,r,s,()=>{
   path('M0 0Q-13 -10 4 -29Q13 -7 0 0',color);
   path('M0 0Q-10 -9 4 -29Q0 -9 0 0',light);
   path('M0 0L3 -21',null,white,.7);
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
  if([1,2,4,5,6,7,8,10,13,18,19].includes(id))fade(.64,()=>array(sx,sy,57*open,.21,t*.51));
 }
 c.translate(tx,ty);
 c.globalAlpha=max(alpha,linger*f*(front ? .61:.72));
 function rock(x,y,b,s){
  at(x,y,b,s,()=>{
   path('M-10 -5L-3 -13L9 -8L12 3L2 10L-9 6Z','#704136',light,.8);
   path('M-10 -5L-3 -13L9 -8L1 -2Z','#edbd71');
   path('M1 -2L9 -8L12 3L2 10Z','#aa6945');
  });
 }
 function echo(delay,power){
  const pose=movement(id,t-delay,D,Y);
  fade(power,()=>root.PixelBattleMotion.sprite(c,id===0?'azure-blackwind-chief':'blackstone-shell-king',2,D+pose.x,Y+pose.y,102));
 }
 function shard(x,y,b,s,col=ink){
  at(x,y,b,s,()=>{
   path('M0 -24L9 -7L4 13L-5 9L-9 -8Z',deep,light,1.1);
   path('M0 -24L9 -7L0 -4L-5 9Z',col);
   path('M0 -24L-9 -8L0 -4Z',light);
   path('M0 -4L4 13',null,white,.9);
  });
 }
 function ridge(x,y,w,h,k){
  if(h<=1)return;
  at(x,y,0,1,()=>{
   const edge=u=>[w*u,-h*(1-abs(u)**.68)*(1+.09*sin(21*u+k))];
   c.beginPath();
   for(let j=-32;j<=32;j++)c.lineTo(...edge(j/32));
   c.closePath();c.fillStyle=wash(-h,h,light,ink,'#183b43','#12283480');c.fill();
   c.strokeStyle=light;c.lineWidth=1.1;c.stroke();
   for(let j=-9;j<=9;j++){
    const [X,H]=edge(j/10);
    brush(u=>[X+9*u*sin(j+k)+sin(12*u+j)*2,H*(1-u)],1.5,j%3?'#123347b8':'#e9feb789');
   }
  });
 }
 function arc(x,y,r,scale,start,len,w,col){
  brush(u=>[x+r*cos(start+len*u),y+scale*r*sin(start+len*u)],w,col);
 }
 function tablet(x,y,r,z,mark){
  at(x,y,r,z,()=>{
   path('M-10 -25H10V20L0 26L-10 20Z',deep,light,1.4);
   path('M-7 -20H7M-7 17H7M-4 20H4',null,ink,1.4);
   c.textAlign='center';c.fillStyle=light;c.font='bold 16px serif';c.fillText(mark,0,5);
  });
 }
 function slab(x,y,r,z,w,h){
  at(x,y,r,z,()=>{
   c.scale(w/40,h/70);
   path('M-19 31L-22 -23L-8 -37L13 -32L21 -23L16 33L2 37Z',wash(-38,75,ink,deep,'#201b2f'),light,1);
   path('M-22 -23L-8 -37L13 -32L4 -21Z','#fff6cf9e');
   path('M4 -21L20 -24L16 33L4 35Z','#1515329c');
   path('M-15 -13L0 -6L-9 8L-2 15L-4 29',null,ink,1.6);
  });
 }
 if(id===0){
  const run=S((a+.61)/.57),X=D-(D-55)*run;
  if(!front){
   fade(1-S(a/.32),()=>{
    for(let j=0;j<3;j++)echo(.068*(j+1),.29-.068*j);
    for(let j=0;j<5;j++){
     const ribbon=u=>[X+u*(D-X+34),-56+j*4-15*sin(5*u+j*.3+t*6)];
     brush(ribbon,6,'#671326cb');brush(ribbon,1.5,'#ff8f47');
    }
   });
   for(let j=0;j<3;j++)spray(D-53-j*59,0,55,12,t-.23-j*.18);
  }else{
   const v=S((a+.22)/.23);
   const edge=u=>[96-189*u,-132+151*u*u];
   brush(edge,14,'#a1241b',S(a/.36),v);
   silk(u=>[edge(u)[0]-6,edge(u)[1]-5],5,S(a/.36),v);
   spray(0,-51,102,28);
  }
 }else if(id===1){
  if(!front){
   for(let j=0;j<5;j++)brush(u=>[D-(D-18)*u,-60-86*u+9*sin(10*u+j)],5,'#170f26c7',q,S(t/.51));
   fade(1-S(a/.33),()=>array(11,-148,83*open,.18,t));
  }
  for(let j=0;j<13;j++){
   if(front!==(j%3===0))continue;
   const clock=t-.695-j*.044,v=S((clock+.49)/.49),X=79*sin(j*2.4)+67*(1-v),H=-154+v*(151+13*cos(j*5));
   fade(1-S((clock-.07)/.38),()=>at(X,H,.41,.91,()=>{
    path('M0 2L-6 -17L0 -13L6 -17Z','#ec8d37',white);
    path('M0 -12V-73',null,'#0c0718',4);
    path('M1 -12V-73',null,light,1);
    path('M0 -58L-7 -68L-6 -81L0 -75L7 -81L6 -67Z','#6f2038',light);
    brush(u=>[0,-74-69*u],3,'#ed744940');
   }));
   spray(X,H,38,6,clock);
  }
 }else if(id===2){
  if(!front){
   pair(side=>{
    const k=S((t-(side>0 ? .16:.04))/.6);
    at(57+47*(1-k),2,side*.17,k,()=>{
     path('M0 0V-141',null,'#ffcf74',3);
     path('M0 -152L-6 -138H6Z',light);
     const tip=48+6*sin(7*t+side);
     path('M0 -130Q18 -139 '+tip+' -118L32 -98L47 -76Q19 -84 0 -70Z','#701729',light,1.4);
     path('M18 -123L31 -100L18 -85L7 -103Z','#c73820',light);
     path('M14 -110L24 -97M23 -110L14 -96',null,white,2);
    });
   });
   for(let j=0;j<3;j++){
    const u=S((t-.34-j*.21)/.54);
    fade(1-u,()=>oval(0,-73,106*u,74*u,null,light,3));
   }
  }else{
   for(let j=-2;j<=2;j++){
    const h=14*sin(t*4+j);
    at(28*j,-8-5*abs(j)+h*.25,0,open*.78,()=>path('M-12 3L0 -11L12 3L0 -2Z',ink,light));
   }
   fade(1-q,()=>ripple(0,2,104*f,2));
  }
 }else if(id===3){
  const u=S((a+.52)/.51),X=D-(D-76)*u;
  if(!front){
   for(let j=-1;j<=1;j++)ridge(j*46,3,49,(117-abs(j)*34)*open*(1-q),j);
   for(let j=0;j<4;j++)silk(v=>[X+u*173*v,-32-9*j+sin(7*v+5*t+j)*9],2,q,1);
  }else{
   for(let j=0;j<2;j++)at(X-29+j*16,-37-j*11,0,open*(1-q),()=>{
    mist(-20,-11,42,'#3dffc3ac');
    path('M10 4Q-35 1 -67 -42Q-30 -17 14 -16L21 -8Z',wash(-33,38,white,'#39ebbf','#137266'),light,1.5);
    for(let k=0;k<4;k++)path('M'+(-k*8)+' -15l-3 9',null,'#116861');
   });
   for(let j=0;j<24;j++)rock(98*cos(j*2.4)*q,-49+89*sin(j*7)*q+32*q*q,j+6*q,1.23*sin(PI*q));
   spray(0,-52,92,28);
  }
 }else if(id===4){
  const k=S(t/1.25);
  if(!front){
   for(let j=-3;j<=3;j++)ridge(j*28,4,44,(144-abs(j)*29)*S((t-.21*abs(j))/.61),j);
   oval(0,-53,89*k,98*k,wash(-149,195,'#c6ff9055','#3cffde18','#3eaeab41'),light,1.6);
  }else{
   pair(()=>{for(let j=0;j<3;j++){
    const R=70+j*9;
    arc(0,-53,R,1.08,-1.57,3.14*k,1+j*.43,j===1?white:light);
    shard(R,-51+11*sin(t*2+j),0,k*.66);
   }});
   fade(k,()=>ripple(0,2,93));
  }
 }else if(id===5){
  const times=[.58,.69,.87,.96,1.14,1.31,1.44];
  times.forEach((time,j)=>{
   if(front!==(j%2===0))return;
   const clock=t-time,v=S((clock+.48)/.48),k=S(clock/.52);
   const X=[-55,47,-21,65,12,-68,0][j],scale=[1.3,1.7,1.5,1.34,1.81,1.4,2.42][j];
   if(clock>=0){
    for(let i=-1;i<=1;i++)rock(X+13*i,5+6*sin(j*4+i),j+i,.63*k);
   }
   fade(1-k,()=>brush(u=>[X+37*(1-u),-186+157*u*u],2,'#ffcf747d',0,v));
   fade(1-k,()=>{
    if(!front||clock<0)ripple(X,3,17*scale,1.4);
    rock(X+37*(1-v),-191+168*v*v+8*sin(j),j+v*4,scale*(1-k));
    for(let i=0;i<4;i++)rock(X+46*k*cos(i*4),-45*sin(k*PI),i+7*k,.66*sin(k*PI));
   });
   spray(X,-5,48,10,clock);
  });
 }else if(id===6){
  if(!front){
   for(let j=0;j<8;j++){
    const b=j*T/8,u=S((t-.07*j)/.8);
    const vein=p=>[(104-88*p)*cos(b)+7*sin(p*9+j),18*sin(b)*(1-p)-99*p*p*p];
    brush(vein,5,'#61442f');silk(vein,2.6,0,u);
    spark(...vein(u),t,1.1);
   }
   for(let j=0;j<3;j++){
    const k=(t*.96+j/3)%1;
    fade(1-k,()=>ripple(0,0,98*k,2));
   }
  }else{
   for(let j=-3;j<=3;j++){
    const k=S((t-.56-.16*abs(j))/.43);
    leaf(j*23,4,j*.31,k*.93);
    leaf(j*23,4,j*.41-.54,k*.61,'#6ac53f');
   }
   for(let j=0;j<25;j++){
    const u=(j*.618+t*.55)%1;
    spark(72*sin(j*7),4-129*u,j,.78*sin(PI*u));
   }
   fade(f,()=>ripple(0,-98*S((t-.78)/.85),61,1.6));
  }
 }else if(id===7){
  // Recoil starts only when the stance is consumed.
  const absorb=guarding?0:S((t-.68)/.44),kick=guarding?0:S(a/.43);
  const origin=arena.px-tx;
  if(!front){
   for(let j=0;j<7;j++){
    const b=j*PI/6;
    at(-68*cos(b),-21-83*sin(b),b-PI/2,S((t-j*.04)/.41),()=>{
     path('M-15 -8L0 -21L16 -8L12 17L0 24L-12 17Z','#25324c',light,1.6);
     path('M-12 -6L0 -17V18L-10 11Z','#708ba6');
     path('M0 -5L4 0L0 5L-4 0Z',white);
    });
   }
   fade(absorb*(1-S(a/.19)),()=>silk(u=>[origin+(absorb*u)*(abs(origin)-68),-63+14*u],4,0,1,'#ff933b'));
  }else{
   const jolt=sin(kick*PI);
   for(let j=0;j<3;j++){
    const X=-63+(origin+63)*S((a-.062*j)/.33);
    fade(jolt,()=>arc(X,-53,53-j*8,1,1.72,2.87,4,light));
   }
   fade(jolt,()=>silk(u=>[-68+(origin+68)*kick*u,-51-17*sin(u*PI)],3));
   pair(()=>shard(52,-24,.25,open*.8));
   if(!guarding)spray(-67,-53,67,26,a+.06);
  }
 }else if(id===8){
  const v=S((t-.17)/.49);
  if(!front){
   for(let j=-2;j<=2;j++)brush(u=>[(D-32)*(1-u)+j*17*u,-49+38*u+15*sin(PI*u+j)],1.25,light,q,v);
  }else{
   for(let j=0;j<11;j++){
    const b=j*T/11,X=83*cos(b),H=26*sin(b)-14;
    const k=S((t-.36-.034*j)/.34);
    brush(u=>[u*X,-19+u*(H+19)],1.23,white,0,k);
    for(let n=1;n<=3;n++){
     const r=n/3;
     const curve=u=>[r*83*(cos(b)*(1-u)+u*cos(b+T/11)),r*(26*sin(b+u*T/11)+4*sin(PI*u))-15];
     brush(curve,1.15,light,0,k);
    }
    if(j%2===0)shard(X,H,b*.33,.58*k);
   }
   for(let j=0;j<4;j++)oval(0,-18+j*3,32*f,7*f,null,white,1.3,.14*(j-2));
   spark(24,-17,t,1);
  }
 }else if(id===9){
  const v=S((a+.42)/.42),back=S((a-.1)/.41);
  const tail=u=>[D-40-(D-40)*u,-49-106*sin(PI*u)+5*u];
  if(!front){
   for(let j=0;j<14;j++){
    const k=j/14;
    if(k>v||k<back)continue;
    const [X,H]=tail(k);
    at(X,H,Math.atan2(-333*cos(PI*k),40-D),1,()=>{
     path('M-12 -8L5 -13L14 -4L8 9L-12 10Z','#44232b',light);
     path('M-7 -8L2 -7L7 7L0 8Z','#ea5220');
    });
   }
   mist(...tail(v),66,'#ff390fe9');
  }else{
   fade(1-back,()=>at(...tail(v),-1.15*(1-v)+.38,1,()=>{
    path('M-12 -37Q27 -26 0 26Q0 -5 -26 -12Z','#921e15',light,2);
    path('M-10 -29Q10 -18 1 12L-6 -8Z','#ffbd29');
   }));
   for(let j=-3;j<=3;j++){
    const h=14+17*sin(t*7+j)**2;
    const fire=u=>[j*11+6*sin(7*u+j+t*9),-h*u];
    brush(fire,6*f,'#ff4118');brush(fire,2.5*f,light,0,.79);
   }
   spray(0,-29,76,26);
  }
 }else if(id===10){
  if(!front)pair(()=>{
   for(let j=0;j<4;j++){
    const k=S((t-.16*j)/.55);
    shard(55+11*j,-53+j*14,.14+j*.27,(2.76-.37*j)*k,'#8c5e2d');
   }
  });else{
   pair(()=>{for(let j=0;j<4;j++){
    const u=S((t-.18*(3-j))/.61);
    at(72-46*u+6*(3-j),-83+21*j,.14*j-.37,.89*u,()=>{
     path('M-20 -12L4 -21L24 -8L17 16L-7 21L-20 10Z','#424357',light,1.3);
     path('M-17 -10L5 -17L14 -9L-4 10L-14 6Z','#777680');
     path('M-11 -11L0 -6L10 -14L4 1L11 8L-6 6L-5 -2Z',wash(-12,20,'#ffeda8','#ff7c18','#774224'));
    });
   }});
   fade(1-q,()=>silk(u=>[-69+138*u,-105+109*f+4*sin(8*u)],2.2));
   spark(0,-47,0,2*flash);
  }
 }else if(id===11){
  if(!front){
   for(let j=0;j<4;j++){
    const u=S((t-.12-j*.17)/.72),X=(D-31)*(1-u),H=-71+16*u;
    fade(1-S((a+.11)/.43),()=>{
     oval(X,H,7+18*u,19+54*u,null,light,1.7,.08);
     oval(X+6,H,4+15*u,14+49*u,null,ink,1.4,.08);
    });
   }
   for(let j=0;j<2;j++){
    const wave=u=>[D*(1-u),-70+16*u+sin(44*u+t*14)*sin(PI*u)*18*(j?1:-1)];
    silk(wave,1.9,q,S(t/.95));
   }
  }else pair(()=>{
   for(let k=0;k<3;k++){
    const b=1.4+.55*sin(t*6+k);
    arc(28,-81,15+10*k,.96,-b*.5,b,1.8,light);
   }
   spark(38,-79,0,1.1);
  });
 }else if(id===12){
  const v=S((a+.19)/.56);
  if(!front){
   for(let j=0;j<10;j++){
    const u=S((t-.21-j*.028)/.62);
    const arc=w=>[(D-22)*(1-w)+46*w*cos(j*2.4),-48-83*sin(PI*w)*sin(j*7)**2+w*32*sin(j)];
    brush(arc,6,'#170e30',max(0,u-.27),u);brush(arc,1.9,ink,max(0,u-.27),u);
    oval(...arc(u),6,6,'#180e29',light);
   }
   oval(0,3,86*f,15*f,'#170d32cf',ink);
  }else{
   for(let j=0;j<17;j++){
    const b=j*2.4,R=(56+39*abs(sin(j*7)))*v,X=R*cos(b),H=-45+R*sin(b)*.77+42*v*v;
    const jet=u=>[X*u,H*u-43*(1-u)-14*sin(PI*u)];
    brush(jet,5,'#241438');brush(jet,1.7,ink);
    if(j%2)shard(X,H,b+1.57,.83*sin(PI*v),'#482d67');
    else oval(X,H,5,7,'#1d132c',light,1,b);
   }
   spray(0,-45,103,26);
  }
 }else if(id===13){
  if(!front){
   for(let j=0;j<3;j++)tablet(D-44-j*29,-60,.14,open*(1-q)*(.94-.1*j),'岩矢疾'[j]);
  }else{
   const v=S((a+.43)/.43),X=(D-40)*(1-v)-48*q;
   at(X,-52-12*sin(PI*v),-.06,open*(1-q),()=>{
    for(const k of [-1,1])silk(u=>[32+91*u,k*(4+11*u)],1.5,0,v);
    path('M-29 0L7 -14L1 -6H48L64 -14L60 0L64 14L48 6H1L7 14Z',deep,light,1.5);
    path('M-29 0L5 -12L-3 0L6 11ZM0 0H59L47 4H2Z',ink);
    path('M-18 0H46M9 -5L14 4L20 -5L26 4L32 -5',null,white,1.4);
   });
   spray(-9,-52,110,18,a+.05);
  }
 }else if(id===14){
  if(!front){
   for(let j=0;j<7;j++){
    const v=S((a+.13-j*.044)/.27);
    slab(49-17*j,6-14*v,-.36,v*(1-q),17,28+(j%3)*12);
   }
  }else{
   const turn=S((a+.42)/.42),p=movement(id,t,D,Y);
   const tail=u=>[D+p.x-30-(96*turn-53*(1-turn))*u,-44-53*sin(u*PI)*(1-turn)-38*u+68*turn*u];
   fade(S((t-.42)/.23)*(1-S(a/.36)),()=>{
    silk(u=>[147-179*u,-97+90*sin(u*1.6)],5,0,turn);
    for(let j=0;j<11;j++){
     const u=j/10;
     at(...tail(u),1.14-turn*1.45,.96-.066*j,()=>{
      path('M17 -9L-4 -16L-17 -31L-14 -11L-21 0L-10 13L15 10Z',deep,light,1);
      path('M-17 -31L3 -10L-14 -9L-7 4Z',ink);
     });
    }
   });
   spray(0,-17,123,26);
  }
 }else if(id===15){
  if(!front)mist(0,-47,93,'#ffc850a9');
  else pair(()=>{
   for(let j=0;j<3;j++){
    const v=S((t-.21*j)/.62);
    at(46+(1-v)*44-j*6,-64+22*j,.21,.95*v,()=>{
     path('M-14 -12L11 -21L23 -5L18 15L0 20L-16 8L-7 1Z',wash(-20,44,'#b89166','#514147','#201d2a'),light);
     path('M10 -18L1 -4L10 0L-3 18M1 -4L-7 -6',null,ink,3);
     path('M10 -18L1 -4L10 0L-3 18',null,white,1);
    });
   }
   fade(f,()=>silk(u=>[61*cos(u*1.5),-35+37*sin(u*1.5)],1.7));
  });
 }else if(id===16){
  const v=S((a+.35)/.35);
  if(!front){
   for(let j=0;j<5;j++)oval(0,-49,91-11*j,26+7*j,null,j%2?'#63caff':ink,1,(t+j)*.36);
  }else pair(side=>{
   const x=109-72*v;
   at(x,-47,(1-v)*.43,open*(1-q),()=>{
    slab(5,0,.04,1,46,105);
    const col=side>0?ink:'#50bcff';
    path('M-12 -35L-12 34L-6 22L-6 -20Z',col);
    for(let j=0;j<6;j++)rock(23+13*sin(j*4+t*9),j*16-44,j+t,.45);
    spark(-19,1,0,flash*2.8,col);
   });
   spray(0,-56,86,10,a+.09);
  });
 }else if(id===17){
  const v=S((a+.55)/.62);
  if(!front){
   for(let j=0;j<6;j++){
    const sign=j%2?1:-1;
    const line=u=>[15+(D-55)*u,-53+sign*(7+(30+j*5)*sin(u*PI))];
    silk(line,1.2,0,open,j%2?ink:'#ff6846');
    for(let k=0;k<4;k++){
     const u=(t*1.47+k*.25)%1;
     spark(...line(u),PI/2,.59);
    }
   }
  }else{
   at(29+(D-99)*v,-39-26*sin(PI*v),.31+v*1.03,open*(1-q),()=>{
    mist(0,0,45,'#6cefffcc');
    path('M0 -49L7 -31L4 15L18 11L14 20L3 21L3 37H-3V21L-14 20L-18 11L-4 15L-7 -31Z',deep,light,1.6);
    path('M0 -49L4 -31L1 15H-2Z',white);
   });
   spray(D-49,-43,52,17);
  }
 }else if(id===18){
  if(!front){
   for(let j=-1;j<=1;j++)tablet(j*39,-131+14*abs(j),j*.26,open*(1-q),'震雷敕'[j+1]);
   mist(0,-123,75,'#cc98ff99');
  }else{
   const v=S((a+.15)/.15);
   fade(1-S(a/.42),()=>{
    for(let j=-2;j<=2;j++){
     const bolt=u=>[j*17*(1-u)+sin(24*u+j*2)*9+sin(65*u+Math.floor(t*22))*3+u*j*16,-112+114*u];
     silk(bolt,j===0?5:1.2,0,v);
    }
   });
   spray(0,-17,94,25);
  }
 }else if(id===19){
  if(!front){
   ripple(0,0,62*open,2);
   for(let j=-2;j<=2;j++)slab(j*23,-10-54*f,0,f,21,121-abs(j)*15);
  }else{
   pair(()=>{
    slab(48,-46,0,S(t/.65),22,112);
    for(let j=0;j<2;j++)silk(u=>[45*u,-49+32*j+9*sin(u*PI)],1.4,0,f);
   });
   tablet(0,-33,-.08,S((t-.75)/.42),'禁');
   fade(1-q,()=>spray(0,-9,65,13));
  }
 }else if(id===20){
  const p=movement(id,t,D,Y);
  if(!front){
   pair(()=>at(27+43*q,-47+28*q,q*.83,open*(1-q),()=>{
    path('M-26 -48H26V48H-26Z','#6c2e21',ink,2);
    for(let j=-1;j<=1;j++)path('M'+(j*15)+' -46v91',null,'#461e28',3);
    for(let k of [-32,30]){oval(0,k,25,4,ink);oval(0,k,22,2,deep)}
    oval(-13,0,6,8,null,light,2);
   }));
   fade(1-q,()=>echo(.095,.3));
  }else{
   at(D+p.x-47,-40+p.y,0,open*(1-q),()=>{
    path('M36 -18Q-7 9 -47 -27Q-21 17 29 13Z',wash(-25,38,light,ink,deep),light,1.6);
    path('M-45 -26Q-17 3 26 -8',null,white,2);
   });
   for(let j=0;j<12;j++)rock(97*q*cos(j*4),-43+q*sin(j*4)*69,j+q*6,.6*sin(q*PI));
   spray(0,-38,96,23);
  }
 }else if(id===21){
  const X=arena.px-tx;
  if(!front)mist(-58,-51,96,'#b458ff96');
  else{
   at(-59+13*(guarding?0:flash),-49,0,open,()=>{
    path('M0 -59L23 -31L19 29L0 54L-20 27L-23 -32Z',wash(-59,111,'#892ea9','#120d27','#352048'),light,1.5);
    path('M0 -59L-9 0L0 54L-20 27L-23 -32ZM-9 0L23 -31L19 29Z','#633483',ink);
    shard(0,1,0,1.02,light);
   });
   if(!guarding){
   const strike=S((a+.61)/.36),ret=S((a+.25)/.25);
   fade(S((a+.63)/.16)*(1-S(a/.3)),()=>{
    const x=X+(-78-X)*(strike-ret);
    const dir=ret>0?1:-1;
    silk(u=>[x+dir*u*84,-52+11*sin(u*PI)],4,0,1,dir>0?ink:'#ffe37d');
    shard(x,-52,dir>0?-1.57:1.57,.98);
    for(let j of [-1,1])silk(u=>[-75+(X+75)*u,-52+j*24*sin(PI*u)],1.6,0,ret);
   });
   spray(-73,-52,63,12,a+.31);
   spray(X,-52,93,21,a+.08);
   }
  }
 }else if(id===22){
  if(!front){
   for(let j=0;j<4;j++)slab(-48+j*31,-42,.12*j-.2,open,40,118);
  }else{
   for(let j=0;j<5;j++){
    const v=S((t-.17*j)/.56),x=-56-4*sin(3*j);
    at(x,12-v*(12+23*j),0,v,()=>{
     path('M-32 -8L-21 -13L31 -11L20 10L-23 13Z',wash(-12,26,'#edc27a','#8d5236','#3d2430'),light);
     path('M-30 -6L-11 -1L24 -4M-23 6L13 4',null,ink,1.4);
    });
   }
   fade(1-q,()=>ripple(0,4,92*f,2));
  }
 }else if(id===23){
  if(!front){
   for(let j=-2;j<=2;j++){
    const pulse=u=>[D-35-(D+36)*u,2+u*11*j+3*sin(29*u+j)];
    silk(pulse,2.1,q,S((t-.31)/1.09));
   }
   for(let j=0;j<9;j++){
    const v=S((t-.37-j*.088)/.29);
    shard(D-42-j*25,-23*v,.21,(.65+.27*sin(7*j))*v*(1-q));
   }
  }else{
   const v=S((t-.29)/.93);
   const neck=u=>[D-42-(D-71)*u+13*sin(T*u),-76-54*sin(PI*u)+5*u];
   fade(1-q,()=>{
    brush(neck,15,deep,0,v);silk(neck,7,0,v);
    for(let j=0;j<19;j++)if(j/19<v){
     const [x,y]=neck(j/19);
     pathAt(x,y,j);
    }
    function pathAt(x,y,j){
     at(x,y,.56*cos(j*.35),.7,()=>path('M-6 0L4 -22L5 -9L13 -14L9 0L-1 8Z',deep,ink,1.6));
    }
    at(...neck(v),-.46,v,()=>{
     path('M-40 -7L-20 -19L-11 -34L-7 -24L38 -39L14 -18L39 -17L12 2L31 19L0 11L-25 26L-37 20L-6 0L-37 4Z',deep,light,1.7);
     path('M-15 -20Q10 -32 31 -51L19 -30L40 -34L12 -21L3 -8L25 -10L6 5L-5 1Z',ink);
     path('M-10 -8L5 -15L-3 -5Z','#ffdc65');
     oval(-31,-11,3,2,light);
     path('M-21 -18L3 -23L-10 -13ZM-32 1L-25 10L-23 0L-16 5L-15 -2',light);
     for(let k of [-1,1])silk(u=>[-30-53*u,-3+k*19*sin(u*5)],1.1);
    });
   });
   spray(0,-45,90,23);
  }
 }else if(id===24){
  const v=S((t-.09)/1.1),drop=S((a+.31)/.31);
  if(!front){
   for(let j=0;j<12;j++){
    const b=j*T/12+v*2.6,r=83*(1-v)+23;
    shard(D-53+r*cos(b),-90+.8*r*sin(b),b-1.57,.72*open*(1-drop));
   }
   mist(D-53,-90,94,'#d273ffbc');
  }else{
   const beam=u=>[(D-53)*(1-u),-90+54*u];
   fade(1-q,()=>{
    silk(beam,18,q,drop);
    for(let j=0;j<4;j++)silk(u=>[(D-53)*(1-u),-90+54*u+22*sin(13*u+17*t+j*1.57)],2.5,q,drop);
    at(...beam(drop),t*3,open*(.6+v),()=>shard(0,0,0,1.42));
   });
   for(let j=0;j<16;j++){
    const b=j*2.4;
    shard(98*q*cos(b),-38+82*q*sin(b)+38*q*q,b+PI/2,1.13*sin(PI*q));
   }
  }
 }else if(id===25){
  if(!front){
   for(let j=-4;j<=4;j++){
    const v=S((t-.11*abs(j))/.76);
    const b=j*.34;
    shard(61*sin(b),-41-57*cos(b),b,(1.27-.12*abs(j))*v);
   }
  }else{
   for(let j=0;j<5;j++){
    const v=S((t-.18*j)/.51);
    at(-41+20*j,-21+12*sin(PI*j/4),.14*(j-2),v*.85,()=>{
     path('M-14 -11L0 -23L14 -11L12 4L0 22L-12 4Z',wash(-24,46,ink,deep,'#0b1c4b'),light,1.4);
     path('M0 -23L14 -11L0 3L-12 -10L0 -7ZM0 3L0 22L-10 6Z',ink);
     spark(0,-6,0,flash);
    });
   }
  }
 }else if(id===26){
  const v=S((t-.29)/.94);
  if(!front){
   oval(0,0,93*v,28*v,'#260947c7',ink,1.6);
   for(let j=0;j<6;j++){
    const b=t*.71+j*PI/3;
    silk(u=>[87*v*cos(b+u*2.86),25*v*sin(b+u*2.86)-123*sin(PI*u)*v],1.2,0,1,j%2?ink:'#ff81bb');
   }
  }
  for(let j=0;j<6;j++){
   const b=t*.71+j*PI/3;
   if((sin(b)>0)!==front)continue;
   at(87*v*cos(b),25*v*sin(b)-17,0,v,()=>{
    slab(0,0,0,1,14,39);
    oval(0,-5,5,5,j%2?ink:'#ff81bb');
    path('M0 -10A5 5 0 0 1 0 0Q-5 -3 0 -5Q4 -8 0 -10Z',white);
   });
  }
  if(front)ripple(0,0,37*v,1.5);
 }else if(id===27){
  if(!front){
   for(let j=0;j<7;j++){
    const v=S((t-.084*j)/.99);
    const flow=u=>[(j-3)*34*(1-u)+18*sin(T*u+j)*sin(PI*u),-8-66*u-63*sin(PI*u)];
    silk(flow,2.3,max(0,v-.54+q),v);
    leaf(...flow(v),j+t*4,.72*sin(PI*v));
   }
  }else{
   const v=S(t/1.28);
   at(0,-105+52*f,0,v*(1-q),()=>{
    mist(0,0,83,'#39ffb9db');
    oval(0,0,28,28,deep,light,1.6);
    oval(-4,-5,21,21,ink);
    oval(-10,-12,9,8,white);
    for(let j=0;j<2;j++)at(0,0,t*3+PI*j,1,()=>{
     path('M-35 5Q-45 -40 16 -34L28 -45L23 -32L38 -22L19 -19L10 -25Q-31 -34 -35 5Z',deep,light,1.5);
     oval(25,-27,2,2,white);
    });
   });
   for(let j=0;j<14;j++){
    const u=(t*.76+j*.618)%1;
    spark(57*cos(5*j),-132*u,0,sin(PI*u),light);
   }
  }
 }
 if(front&&!guarding){
  c.globalAlpha=flash*.47;
  mist(id===21?arena.px-tx:id===17?D-52:0,id===8?-16:-48,46,light+'db');
 }
 c.restore();
}
const routes=new Map(cues.map(([key,,sample,hit,db],index)=>[key,{
 index,paint,caster,attackFrame,sound:'dungeon_'+sample,hit,trim:10**(db/20),counterAt:counters.get(index)
}]));
root.PixelCavernArt={cues,route:id=>routes.get(id)};
})(window);
