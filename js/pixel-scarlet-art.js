(function(root){
'use strict';
const ids=["scarlet-flame-fox-pounce", "scarlet-vine-serpent-coil", "scarlet-forest-fire-spirit-bolt", "scarlet-striped-spider-venom", "scarlet-ember-bird-dive", "scarlet-tree-parasite-sap", "scarlet-fireleaf-sprite-pollen", "scarlet-lava-lizard-breath", "scarlet-burning-python-strike", "scarlet-burning-python-coil", "scarlet-redmist-treant-smash", "scarlet-redmist-treant-bark", "scarlet-venomfire-priest-bolt", "scarlet-venomfire-priest-hex"];
const cues=[
 ["赤焰撲殺", "foxfire", 0.84],
 ["毒藤絞纏", "thorncoil", 1.18],
 ["霞火飛矢", "dawnshaft", 0.97],
 ["赤紋毒絲", "bloodsilk", 1.05],
 ["燼羽俯衝", "ashdive", 1.16],
 ["寄生蝕液", "saprot", 1.23],
 ["火葉花粉", "bloomdust", 1.31],
 ["炎甲吐息", "furnacemouth", 1.12],
 ["焚林噬咬", "pyrestrike", 0.93],
 ["焦木盤鎖", "rootbind", 1.27],
 ["赤霞重枝", "maplefall", 1.22],
 ["焦木護皮", "coalhide", 1.14],
 ["毒焰咒矢", "venomshaft", 1.04],
 ["毒火咒印", "toxicbrand", 1.36]
];
const trimDb=[-11.0, -6.3, -9.1, -7.2, -7.9, -6.3, -8.5, -6.8, -7.9, -7.6, -3.8, -6.2, -8.7, -6.2];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);
 if([0,4,8].includes(id)){
  const k=advance(id===8?.38:.46,id===8?.38:.46,.08,.58);
  const lift=id===4?advance(1.13,.55,-.46,.46):0;
  x=28*lift-(gap-(id===8?55:42))*k;y=-dy*k-73*lift-(id===0?56:id===8?43:9)*Math.sin(Math.PI*k);
  if(id===8)x+=23*advance(.89,.43,-.4,.22);
  angle=id===4?-.58*advance(.54,.28,0,.18):-.14*k;
 }else if(id===6)y=-22*advance(1.31,.63,.08,.42);
 else if(id===7)x=17*advance(1.08,.41,-.67,.27);
 else if(id===10)angle=.35*advance(1.21,.65,-.44,.4);
 else if(id===11)x=15*advance(.21,.21,0,.24);
 return {x,y,angle,alpha,flip};
}

function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.48,.59,.47,.63,.46,.66,.81,.61,.38,.73,.43,.25,.46,.66][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y,angle}=movement(id,t,gap/unit,dy/unit);
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#ffe7ac','#ff572d','#96202c'],['#eaffaa','#91cf38','#293e24'],['#fff7b1','#ff8251','#a51e44'],
 ['#ffc2b8','#eb3542','#600c3a'],['#ffea97','#ff7430','#8f2533'],['#e1ffad','#b5d332','#45334b'],
 ['#ffffb4','#ffa724','#b32c40'],['#fffab9','#ff5424','#a21b18'],['#ffcf85','#fa3722','#601835'],
 ['#ffdc9d','#d95b28','#3a1e2a'],['#ffd1c1','#ff5362','#7c2135'],['#fff1aa','#fc8634','#402031'],
 ['#ebffb7','#aeec4e','#641584'],['#edc4ff','#df49f2','#591567']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);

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
  if([2,13].includes(id))fade(.64,()=>array(sx,sy,57*open,.21,t*.51));
 }
 c.translate(tx,ty);

 const v=S((a+.55)/.55),live=1-q;
 function fire(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M0 0Q-21 -6 -9 -32L-6 -19Q6 -40 -2 -58Q22 -39 10 -20L17 -28Q18 -4 0 0',wash(-58,60,'#ff324a','#ff7225','#fffabc'));
   path('M0 -2Q-9 -10 4 -30Q2 -19 9 -13Z',white);
  });
 }
 if(id===0){
  if(!front){
   for(let j=-2;j<=2;j++)silk(u=>[D-(D-43)*u,Y*(1-u)-39-60*sin(PI*u)+j*(19-16*u)+9*sin(u*9+j+t*8)],4,q,S((a+.46)/.46));
  }else fade(S((a+.18)/.2)*live,()=>{
   for(let j=-1;j<=1;j++)silk(u=>[55-113*u+j*13,-103+91*u*u+7*j],4);
   spray(0,-32,94,19);
  });
 }else if(id===1){
  for(let j=0;j<6;j++){
   if(!!(j%2)!==front)continue;
   const coil=u=>[(61-21*f)*cos(PI*(j+u)),2-(j+u)*17+8*sin(PI*(j+u))];
   const end=S((t-.14*j)/.47);
   brush(coil,8,deep,q,end);silk(coil,3,q,end);
   for(let k=1;k<6;k++)if(k/6<end)leaf(...coil(k/6),k+j,.59*live);
  }
 }else if(id===2){
  if(!front){
   silk(u=>[D-38-42*sin(PI*u),Y-68+125*(u-.5)],2,0,open);
  }else{
   const X=(D-44)*(1-v)-85*q;
   at(X,Y*(1-v)-57-26*sin(PI*v),-.13,open*live,()=>{
    for(let k of [-1,1])silk(u=>[51+120*u,k*(22*sin(PI*u)+7)],3);
    path('M-36 0L6 -17L-2 -3H72L90 -12L84 0L90 12L72 3H-2L6 17Z',ink,light,2);
    fire(-8,0,1.57,.95);
   });
  }
 }else if(id===3){
  if(front){
   for(let k=-3;k<=3;k++){
    const thread=u=>[(D-43)*(1-u)+k*12*u,Y*(1-u)-48+14*k*u+13*sin(PI*u)*sin(t*14+k)];
    silk(thread,1.22,q,S((t-.29-.06*abs(k))/.48));
    const w=S((a+.48-.03*abs(k))/.47);
    oval(...thread(w),4,5,'#ac002a',light);
   }
   pair(()=>silk(u=>[41-82*u,-83+74*u],2,q,v));
  }
 }else if(id===4){
  const dive=S((a+.46)/.46);
  if(!front){
   for(let k=-2;k<=2;k++)silk(u=>[D+31-(D+2)*u+k*16*(1-u),Y*(1-u)-117+84*u*u+12*k],2.3,q,dive);
  }else for(let j=0;j<15;j++){
   const u=(j*.618+t*.42)%1;
   at(D-9-(D+15)*u,Y*(1-u)-156+124*u+27*sin(7*j),-2.17,.9*sin(u*PI)*live,()=>{
    path('M0 7Q-18 -14 0 -45Q11 -26 9 -18L4 -13L10 -15Q7 1 0 7',wash(-45,52,deep,ink,light),ink);
    path('M0 11L1 -33',null,white);
   });
  }
 }else if(id===5){
  if(front){
   for(let j=-2;j<=2;j++){
    const w=S((a+.74-.055*abs(j))/.74);
    const drop=u=>[(D-41)*(1-u)+17*j*u,Y*(1-u)-54+32*u-(87-j*14)*sin(PI*u)];
    silk(drop,3,max(0,w-.14+q),w);
    oval(...drop(w),6,8,'#769125',light,1.4);
    const z=S((a+.12)/.54);
    oval(19*j,-6,26*z,8*z,'#b1d52b9d',light);
    for(let k=0;k<3;k++)oval(19*j+9*sin(k*5),-8-(22+16*k)*z,4*live,5*live,ink,light);
   }
  }
 }else if(id===6){
  if(!front)at(D,Y-57,1.7*f,open*live,()=>{
   for(let j=0;j<12;j++)leaf(0,0,j*PI/6,2.68+.22*sin(j*8),j%2?ink:'#ff5344');
  });
  else for(let j=0;j<88;j++){
   const u=S((t-.006*j)/1.02),b=j*2.4+t*2;
   const X=D*(1-u)+u*(28+43*abs(sin(j*9)))*cos(b),H=Y*(1-u)-50-42*sin(u*PI)+u*57*sin(b*3);
   if(j%9===0)leaf(X,H,b,.53,'#ff6441');
   else spark(X,H,b,.21+.29*abs(sin(j*8)),j%3?light:ink);
  }
 }else if(id===7){
  if(front){
   const end=S((a+.62)/.62);
   for(let j=-4;j<=4;j++){
    const jet=u=>[D-56-(D-8)*u,Y*(1-u)-32+j*12*u+u*10*sin(17*u+15*t+j)];
    brush(jet,11,'#ff461d81',q,end);silk(jet,3.7,q,end,j%2?ink:'#ff991c');
   }
   for(let j=-2;j<=2;j++)fire(22*j,2,.12*j,end*live*(1+.34*sin(15*t+j)));
  }
 }else if(id===8){
  const rush=S((a+.38)/.38),snap=S((a+.13)/.13);
  if(!front){
   for(let i=0;i<13;i++){
    const u=i/13,k=S((rush-u)*5)*(1-S((a+.24-u*.24)/.52));
    fire(D-(D-48)*u,Y*(1-u)-8-9*sin(i*4),.38,k*(.78+.66*sin(i*7)**2));
   }
   for(let j=-1;j<2;j++)silk(u=>[D-(D-56)*u,Y*(1-u)-49-56*sin(PI*u)+j*(12+8*sin(u*11+t*9))],3.2,q,rush);
  }else{
   const p=movement(id,t,D,Y);
   fade(S((a+.37)/.17)*(1-S((a-.04)/.32)),()=>at(D+p.x-43,Y+p.y-53,-.17,.93,()=>{
    mist(-4,0,66,'#ff490493');
    for(const side of [-1,1]){
     c.save();c.scale(1,side);c.translate(27,0);c.rotate(.77*(1-snap)+.17);c.translate(-27,0);
     path('M51 -1Q15 -29 -36 -19L-56 -6L-43 -1L-22 -8Q14 -8 51 -1',wash(-24,25,'#490e23','#e94814','#ffb539'),light,1.4);
     path('M-42 -3Q-43 13 -28 25Q-33 8 -27 -7L-16 -6L-11 6L-7 -7L1 3L5 -8Z',white,light);
     if(side===1){
      path('M-42 -17L-10 -29L10 -26L35 -39L19 -22L51 -21L22 -8L-14 -10Z',ink,light);
      oval(-14,-18,8,5,light);oval(-14,-18,2,5,deep);
     }
     c.restore();
    }
   }));
   spray(-9,-43,112,29,a+.04);
  }
 }else if(id===9){
  const tighten=S((a+.39)/.39);
  for(let j=0;j<6;j++){
   if(front!==(j%2===0))continue;
   const root=u=>{
    const b=(j+u)*PI;
    return [(68-29*tighten+6*sin(3*b))*cos(b),8-15*(j+u)+11*sin(b)+6*cos(2*b)];
   };
   const end=S((t-.132*j)/.48);
   brush(root,11,'#dc5824',q,end);brush(root,9.6,'#291924',q,end);
   for(let k=-1;k<=1;k++)brush(u=>{
    const [x,y]=root(u);return [x,y+4*k+2*sin(17*u+j)];
   },k?1:1.5,k?'#9a4531':light,q,end);
   for(let i=1;i<=4;i++)if(i*.19<end){
    at(...root(i*.19),i+j,.8*live,()=>path('M-5 0Q-6 -11 8 -21L3 0Z',deep,ink));
   }
  }
  if(front){
   for(let j of [-1,1])at(0,-42,j*.73,tighten*live,()=>{
    path('M-41 0L-4 -6L41 0L6 5Z',deep,light);
    spark(0,0,0,flash*1.5);
   });
   spray(0,-44,78,17,a+.05);
  }
 }else if(id===10){
  const fall=S((a+.37)/.37),lift=S(t/.65);
  if(!front){
   fade(fall*live,()=>ripple(0,2,46+64*q,2.6));
   for(let j=0;j<4;j++)silk(u=>[98-132*u+20*j,-165+145*u*u],1.35,q,fall,'#ff9457');
  }else{
   at(D-26,Y-68,-.26+.46*lift-.34*fall+.29*q,open*live,()=>{
    c.transform((D-26)/213,Y/213,0,1,0,0);
    const limb='M0 -12Q-57 -10 -89 -28L-107 -50L-109 -25L-147 -36L-175 -70L-169 -39L-219 -62L-204 -35L-251 -29L-218 -17L-247 9L-209 1L-227 28L-181 10L-121 3Q-72 15 0 12Z';
    path(limb,wash(-58,80,'#dc6042','#762e2b','#321a26'), '#ffac70',1.7);
    for(let k=0;k<5;k++)brush(u=>[-225*u,5*k-11-14*u+4*sin(u*8+k)],1.4,k%2?'#461b24':'#db7950');
    for(let j=0;j<24;j++){
     at(-93-131*abs(sin(7*j)),-30-24*cos(4*j)+q*72,j+.12*t,.67+.44*sin(j*8)**2,()=>{
      path('M0 5L-15 -2L-9 -4L-14 -18L-4 -11L0 -28L5 -11L17 -18L10 -4L17 -1Z',j%3?'#be2030':'#fb6e23','#ffb774',1);
      path('M0 8L0 -20M0 0L10 -11M0 0L-10 -11',null,'#ffcf82',.8);
     });
    }
   });
   spray(0,-17,131,28,a+.06,'#ff9e45');
  }
 }else if(id===11){
  if(!front){
   mist(D,Y-46,99,'#ffaa345e');
   for(let j=-3;j<=3;j++)fire(D+j*19,Y-11,j*.1,open*live*(1+.45*sin(j*8+t*7)));
  }else{
   for(let j=-2;j<=2;j++){
    const grow=S((t-.11*abs(j))/.59);
    at(D+16*j+14*flash,Y-33+4*abs(j),.14*j,grow*live*.93,()=>{
     const h=32-5*abs(j);
     c.scale(1,h/42);
     path('M-12 -27L-5 -42L8 -33L12 -8L8 28L-3 40L-12 23L-7 6Z',wash(-40,80,'#78472b','#211b28','#45222b'),'#f7913c',1.6);
     path('M-4 -33L4 -9L-3 4L3 25M4 -9L10 -15M-3 4L-9 9',null,ink,2.4);
     path('M-4 -33L4 -9L-3 4L3 25',null,light,1);
    });
   }
   for(let j=0;j<3;j++){
    const w=S((a+.36-.05*j)/.36);
    const edge=u=>[(D-52)*(1-w)-60*q+41*(2*u-1)**2+22*j,Y*(1-w)-106+116*u];
    brush(edge,9,deep,0,w);silk(edge,3,0,w);
   }
   spray(0,-53,87,18);
  }
 }else if(id===12){
  const shot=S((a+.4)/.4),x=(D-61)*(1-shot)-78*q;
  if(!front){
   at(D-52,Y-64,0,open*live,()=>{
    oval(0,0,17,54,'#62238a58',ink,1.6);
    for(let j=0;j<7;j++)spark(17*cos(j*T/7+t*4),54*sin(j*T/7+t*4),t,.7);
   });
   for(let j=-1;j<=1;j++)silk(u=>[D-52-(D-52)*u,Y*(1-u)-61+u*11+j*(17+6*sin(11*u-t*14))],2.4,q,shot,j?'#872cc4':ink);
  }else{
   at(x,Y*(1-shot)-61+11*shot,-.08,open*live,()=>{
    mist(5,0,61,'#a7ff46b7');
    for(let j=-3;j<=3;j++){
     const flame=u=>[8+u*(68+19*cos(j*5)),j*(4+4*u)+6*u*sin(11*u+j-21*t)];
     silk(flame,3.3,0,1,j%2?ink:'#ad46ff');
    }
    path('M-37 0L1 -16L-6 -3H79L101 -14L94 0L101 14L79 3H-6L1 16Z',deep,light,1.8);
    path('M-37 0L-4 -11L-13 0L-4 11ZM-10 0H88',ink,light,1.2);
    at(52,0,1.57,.9,()=>{
     path('M-11 -26H11V23L0 18L-11 23Z','#eed385','#772d44');
     path('M-8 -19H8M-6 -14H6L-4 2L6 -3L-5 13M0 -18V10M-7 -8L8 9',null,'#961c38',1.7);
    });
   });
   spray(0,-52,102,23,a+.04,ink);
  }
 }else{
  if(!front){
   at(0,-54,t*1.2,open*live,()=>{
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
     path('M-18 -48L0 -73L18 -48L0 -33Z',deep,ink,2);
     fire(0,-54,.25,.54);
    });
   });
  }else at(0,-48,-.12,f*live,()=>{
   path('M-21 -25H21V25H-21Z','#300d3de8',light,2);
   c.font='bold 35px serif';c.fillStyle=light;c.fillText('毒',-17,12);
   spray(0,0,116,21,a+.03,'#b0ff46');
  });
 }
 if(front)mist(0,-47,52,light+Math.round(flash*175).toString(16).padStart(2,'0'));
 c.restore();
}

const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelScarletArt={ids,cues,route:id=>routes.get(id)};
})(window);
