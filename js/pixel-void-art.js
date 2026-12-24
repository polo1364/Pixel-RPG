(function(root){
'use strict';
const ids=["special-void-01","special-void-02","special-void-03","special-void-04","special-void-05","special-void-06","special-void-07","special-void-08","special-void-09","special-void-10","special-void-11","special-void-12"];
const cues=[
 ["虛空穿刺","riftlance",1.04],
 ["裂空連閃","blinkrift",1.42],
 ["蝕甲幽光","verdigris",1.26],
 ["靈魂汲取","wispflask",1.48],
 ["虛化","mistphase",1.12],
 ["空間錯位","planeslip",1.22],
 ["時序斷裂","hourbreak",1.31],
 ["虛空禁錮","astralprison",1.18],
 ["幽界回響","ghostchime",1.09],
 ["魔靈分身","phantomtwin",1.35],
 ["虛空坍縮","starimplosion",1.54],
 ["無相遁界","formlessgate",1.47]
];
const trimDb=[-12.2,-13.9,-13.6,-10.9,-12.8,-12.5,-10.3,-12.3,-9.6,-11.2,-14.3,-13];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);

 if(id===0)x=-28*advance(.34,.31,.07,.36);
 if(id===1){
  for(let j=0;j<3;j++){
   const b=a+.39*(2-j),k=S((b+.23)/.14)-S((b-.08)/.08);
   x+=([76,-61,92][j]-gap)*k;y-=k*(dy+[28,2,14][j]);
   if(j===1&&k>.5)flip=-1;
   alpha-=.84*k*(1-S((b+.1)/.08)+S((b-.03)/.07));
  }
 }
 if(id===2)y=-10*advance(.81,.59,.03,.41);
 if(id===3)angle=.14*advance(.98,.49,-.17,.24);
 if(id===4){
  const v=advance(.75,.85,.18,.52);
  x=-(gap+48)*v;y=-dy*v-24*Math.sin(v*Math.PI);
  alpha=1-.95*advance(.93,.42,.18,.48);
 }
 if(id===5)x=12*Math.sin(t*14)*advance(.92,.29,-.08,.23);
 if(id===6)y=-29*advance(1.15,.62,-.16,.22);
 if(id===7)angle=-.23*advance(.52,.46,.04,.36);
 if(id===8)x=14*advance(.75,.42,-.18,.25);
 if(id===9)y=-24*advance(1.01,.37,.01,.51);
 if(id===10){x=-43*advance(1.13,.87,-.03,.21);y=-21*advance(1.25,.68,-.21,.42)}
 if(id===11){
  const v=advance(1.03,.42,.26,.26);
  x=(-44-gap)*v+99*S((a+.19)/.29)*(1-S((a-.24)/.25));y=-dy*v-12*v;
  alpha=1-advance(1.23,.36,-.56,.33)-advance(-.14,.11,.53,.21);
  if(v>.5)flip=-1;
 }
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.36,.99,.68,1.03,.73,.64,.57,.52,.46,.88,.83,.35][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#f0faff','#ac74ff','#1b0c45'],['#fff7de','#6abfff','#231049'],['#d6ffcb','#45efa6','#12384a'],
 ['#ecfffa','#66e8dd','#14214a'],['#f0eaff','#a284fd','#33265d'],['#fff5ce','#f786eb','#441649'],
 ['#fff4ba','#f5ad46','#32184c'],['#ffecfe','#9a77ff','#26123e'],['#edffef','#48dfbf','#123450'],
 ['#ffe6fa','#dc7cff','#3a1447'],['#fff2e3','#a071ff','#190e36'],['#ffefbc','#52ccc4','#143651']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const linger=arena.persistent?1:0;
 const alpha=open*(1-S((a-.21)/.78));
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
  c.fillStyle=wash(0,arena.height,'#070c24ec','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=max(alpha,linger*f*(front ? .61:.72));
 const live=1-q;

 const gold='#ffc97c';
 function glyph(mark,x,y,size,col){
  c.font='bold '+size+'px serif';c.textAlign='center';c.fillStyle=col;
  c.fillText(mark,x,y+size*.34);
 }
 const p=movement(id,t,D,Y),x=D+p.x,y=Y+p.y;
 if(id===0){
  const thrust=S((a+.28)/.29),back=S((a-.07)/.38);
  if(!front){
   at(88,-62,.17,open,()=>{
    oval(0,0,13,71,'#09051f',ink,2);oval(0,0,8,62,null,light);
    for(let j=-3;j<=3;j++)spark(11*cos(4*t+j),18*j,t+j,.75);
   });
  }else fade(live,()=>at(88,-62,-.17,1,()=>{
   c.scale(thrust-back,1);
   path('M0 -9L-71 -10L-90 -20L-167 0L-90 20L-71 10L0 9Z',wash(-20,40,white,ink,deep),light,1.5);
   path('M-167 0L-90 -11L-62 0L-90 14Z',deep,gold);
   path('M-166 0L-87 -4L-5 0L-87 3Z',white);
   path('M-109 0L-89 -8L-79 0L-89 8Z',ink,light);
   spark(0,0,t,1);
   spray(-86,0,88,17,a+.07);
  }));
 }else if(id===1){
  for(let j=0;j<3;j++){
   const age=a+.39*(2-j),head=S((age+.14)/.19),tail=S((age-.05)/.43);
   const crack=u=>[84-168*u,-7+4*sin(17*u)+2*sin(41*u)];
   at(0,-50,[.79,-.84,.04][j],1,()=>{
    if(front){
     brush(crack,9,deep,tail,head);silk(crack,3.1,tail,head);
     spark(...crack(head),.6,head*(1-tail)*1.64);
    }else for(let n=1;n<5;n++){
     const v=.18*n;
     fade((1-tail)*S((head-v)*7),()=>silk(u=>[84-168*v-19*u,-7+(-1)**n*(29*u+4*sin(u*9))],1.7));
    }
   });
  }
 }else if(id===2){
  const lock=S((a+.31)/.31);
  if(!front){
   fade(live,()=>mist(0,-54,83,'#37ffa999'));
   for(let j=0;j<13;j++){
    const v=(t*.83+j*.62)%1;
    spark((53+13*sin(j*8))*cos(j*11),-11-112*v,.25,sin(PI*v)*.72,ink);
   }
  }else{
   // Interlocking scales grow along the arched back, leaving the muzzle clear.
   at(6,y-56,.18,1,()=>{
    for(let row=2;row>=0;row--)for(let j=4;j>=0;j--){
     const k=S((t-.11*j-.16*row)/.48);
     const u=j-2;
     at(16*u+row*4,12*row+u*u*2-13-(1-k)*27,.22*u,k*(1-.06*row),()=>{
      path('M-10 -6L-2 -12L11 -7Q13 4 3 16Q-7 9 -10 -6Z',wash(-12,27,'#325168','#071c32','#0d655c'),ink,1.3);
      path('M-9 -6L-1 -10L8 -7L0 -6L-5 1Z',light);
      const vein=v=>[-2+3*sin(v*10),-8+20*v];
      silk(vein,1.3,0,S((t-.1*j-.12*row-.42)/.32));
     });
    }
    fade(live,()=>silk(u=>[-47+100*u,-17+57*lock-7*sin(PI*u)],2.4));
   });
   fade(lock,()=>pair(()=>{
    const edge=u=>[59*cos(1.28-2.31*u),-52+48*sin(1.28-2.31*u)];
    brush(edge,4,deep);silk(edge,1.5+.45*sin(t*5));
    spark(...edge(.54),.25,1.1);
   }));
  }
 }else if(id===3){
  const start=arena.px-tx,draw=S((a+1.01)/1.01);
  const stream=u=>[start+(12-start)*u,-62-66*sin(PI*u)+12*u];
  if(!front){
   fade(1-draw,()=>oval(start,-1,41,9,'#05597877',ink,1.7));
   fade(S((a+.27)/.34)*live,()=>ripple(0,-3,37+42*q,2.5,ink));
  }else{
   for(let j=-1;j<=1;j++){
    const k=S((a+1.1-.09*j)/1.1);
    const ribbon=u=>{
     const [xx,yy]=stream(u);
     return [xx,yy+sin(PI*u)*(13*j+7*sin(13*u-7*t))];
    };
    const tail=S((a+.38)/.63);
    brush(ribbon,8,'#219fbb66',tail,k);silk(ribbon,2.4,tail,k);
   }
   fade(open*(1-S((a+.18)/.24)),()=>at(...stream(draw),.27+.94*draw,1.08-.68*draw,()=>{
    mist(0,0,43,'#6efafdbb');
    path('M0 -32Q16 -32 10 -12L18 -9L26 15L11 6Q13 20 -3 41L-2 22L-17 37L-12 0L-29 13L-17 -10L-8 -14Q-16 -30 0 -32Z',wash(-32,73,white,ink,'#40cddc22'),light,1.4);
    path('M-7 -22Q-24 -31 -27 -3Q-17 -17 -6 -12M5 -28Q21 -26 19 -12L9 -16',ink,white);
    pair(()=>path('M2 -19L8 -23L4 -17Z',deep));
   }));
   mist(2,-51,53*flash,'#bcffefec');
   for(let j=-1;j<=1;j++){
    const k=S((a+.16-j*.08)/.6);
    fade(sin(PI*k),()=>at(j*27,-29-69*k,0,.84,()=>{
     path('M-3 -10H3V-3H10V3H3V10H-3V3H-10V-3H-3Z',light,ink);
    }));
   }
  }
 }else if(id===4){
  for(let j=0;j<9;j++){
   const v=S((a+.86-j*.033)/.98);
   if((j%2===1)!==front)continue;
   const trail=u=>[D-(D+69)*u,-54+23*sin(T*u+j*.65)+13*cos(10*u+j)-28*sin(PI*u)];
   brush(trail,9,deep+'99',max(q,v-.44),v);
   brush(trail,3.5,j%3?ink:light,max(q,v-.44),v);
   for(let n=1;n<5;n++)if(v>n*.07)fade((1-v)*.78,()=>spark(...trail(v-n*.07),t+n,.52));
   fade(sin(PI*v),()=>spark(...trail(v),1.48,1.5));
  }
  if(front)spray(0,-44,76,16,a+.09);
 }else if(id===5){
  const shift=S((a+.76)/.52)*(1-S((a-.05)/.49));
  if(front){
   for(let j=0;j<4;j++){
    const dx=(j%2?1:-1)*shift*(33+9*j),h=-105+j*27;
    fade(.91*shift,()=>{
     c.save();c.beginPath();c.rect(dx-46,h,92,26);c.clip();
     const [hero,player]=arena.actors.hero;
     if(hero&&player?.naturalWidth){
      const scale=100/hero.bounds.height;
      c.fillStyle='#21172f6e';c.beginPath();c.ellipse(dx,0,38,6,0,0,T);c.fill();
      c.drawImage(player,dx-hero.foot.x*scale,-hero.foot.y*scale,player.width*scale,player.height*scale);
     }
     c.restore();
     silk(u=>[dx-49+98*u,h+26],1.6);
    });
   }
   for(let j=0;j<3;j++)at(51*(j-1)+q*(j-1)*45,-36-76*q-j*13,.34*(j-1)+q*3,shift,()=>{
    path('M-8 -18H8V13L1 8L-8 15Z',deep,gold);glyph('益',0,-4,14,light);
    path('M-8 -3L-1 1L4 -5L9 -1',null,ink,2);
   });
  }
 }else if(id===6){
  const snap=S((a+.04)/.38);
  if(front){
   fade(live,()=>at(0,-80,0,open,()=>{
    for(let j=0;j<12;j++)at(0,0,T*j/12,1,()=>{
     const r=65+snap*(14+19*sin(j*8));
     brush(u=>[r*sin(u*.51),-r*cos(u*.51)],2,light);
     at(0,-r+9,0,1,()=>path('M0 -9L3 0L0 10L-3 0Z',j%3?ink:gold));
    });
    at(0,0,-1.6+2.36*S(Math.floor(t*5)/6),1,()=>{
     path('M-5 0L-2 -28L4 -33L6 0Z',deep,gold,2);
     at(30*snap,-29+58*snap,3*snap,1,()=>path('M-5 3L0 -33L5 -3Z',white,gold));
    });
    oval(0,0,7,7,deep,gold,2);
    for(let j=0;j<24;j++)at(0,0,T*j/24,1,()=>path("M0 -47V-52",null,gold,1.3));
    spray(18,-26,67,12,a+.05);
   }));
   fade(S((a+.08)/.22),()=>at(-43,-55,0,1,()=>{
    path('M-13 -21H13V13L0 24L-13 13Z',deep,ink,2);glyph('止',0,0,20,light);
   }));
  }
 }else if(id===7){
  const lock=S((a+.4)/.41);
  pair(()=>{
   const side=front?1:-1,dx=front?46:62,h=side*13;
   at(dx,h,0,1,()=>{
    c.scale(1,S((t-(front ? .29 : 0))/.65));
    path('M-8 0V-95L0 -119L8 -95V0Z',wash(-119,119,light,ink,deep),light,1.6);
    path('M-7 -90H7L0 -70ZM-7 -8H7L0 -26Z',gold);
    for(let j=0;j<3;j++)oval(0,-48+9*j,11,3,deep,gold);
   });
   if(front)for(let j=0;j<13;j++){
    const u=j/12;
    at(46*(1-2*u),12-92*u+(1-lock)*24*sin(u*PI),.78,lock,()=>{
     oval(0,0,4,j%2?7:5,deep,light,1.5);
    });
   }
  });
  if(front)at(0,-34,0,lock,()=>{
   oval(0,-11,10,12,null,gold,4);
   path('M-16 -9H16V12L0 19L-16 12Z',deep,gold,2);glyph('禁',0,2,20,light);
  });
 }else if(id===8){
  // Each face answers the previous one across the target.
  for(let j=0;j<3;j++){
   const age=a+.34-j*.26,k=S((age+.35)/.35),out=S((age-.13)/.48);
   const cx=[D-76,-69,78][j],cy=[-85,-64,-102][j];
   const v=S(age/.42),side=j===1?-1:1;
   if(!front)fade(sin(PI*v),()=>{
    const wave=u=>[cx*(1-u)+side*(-27*u),cy+(-53-cy)*u+9*sin(6*PI*u)*sin(PI*u)];
    silk(wave,3,max(0,v-.68),v);
   });
   else fade(k*(1-out),()=>at(cx,cy,.17*side,(1.03-j*.13)*k,()=>{
    const jaw=sin(PI*S((age+.06)/.39));
    mist(0,0,56,'#48dfbf80');
    pair(()=>{
     path('M0 -27L15 -24Q29 -26 34 -43L29 -17L21 -12L28 -3L18 8L12 17L0 10Z',wash(-32,47,ink,deep,'#071833'),light,1.6);
     path('M0 -22L22 -15L9 -13L0 -6Z',ink);
     path('M3 -4L21 -11L12 -1Z',white);
     path('M9 4L16 4L11 18Z',gold);
     silk(u=>[20+19*u,-12-34*u+6*sin(8*u+7*t)],2);
    });
    oval(0,11,7,4+10*jaw,'#060b27',ink,1.4);
    path('M-12 16Q0 25 12 16L0 30Z',ink,light);
    for(let n=0;n<2;n++)fade(jaw,()=>oval(0,11,11+v*34+n*9,8+v*27+n*6,null,light,1.5));
   }));
  }
  if(front)for(let j=0;j<3;j++)spray(0,-52,64,10,a+.12-.26*j);
 }else if(id===9){
  const spread=S((a+1.09)/.53),hit=S((a+.4)/.44);
  if(!front)for(const side of [-1,1]){
   const cx=D-49*spread-(D-49-56*side)*hit,cy=-38*spread+side*26*spread+21*hit;
   fade(spread*live*.83,()=>at(cx,cy,.17*side,.84,()=>{
    c.scale(side,1);mist(0,-51,66,ink+'8b');
    root.PixelBattleMotion?.sprite(c,arena.actors?.foe?.[0]?.id,2,0,0,102);
    silk(u=>[49*cos(PI*u),-46+55*sin(PI*u)],2);
   }));
  }
  if(front)pair(()=>silk(u=>[72*(1-u),-64+21*u+19*sin(u*PI)],4,q,hit));
 }else if(id===10){
  const fall=S((a+.49)/.5)**2,radius=8+32*f-39*fall;
  if(!front)for(let j=0;j<28;j++){
   const b=j*2.399+4*fall,r=(74+21*sin(9*j))*(1-fall);
   at(r*cos(b),-59+.85*r*sin(b),b,open*(1-fall),()=>{
    path('M-8 1L-3 -8L9 -2L2 5Z',deep,j%2?gold:ink);
    spark(7,14,t,.54);
   });
  }
  if(front)fade(live,()=>at(0,-57,0,open,()=>{
   for(let j=0;j<4;j++){
    const spiral=u=>{
     const b=T*j/4+4*u+6*fall+t,r=radius+59*u*(1-fall);
     return [r*cos(b),.77*r*sin(b)];
    };
    silk(spiral,4*(1-fall));
   }
   oval(0,0,radius,radius,'#060316',light,1.6);
   oval(0,0,radius*1.87,radius*.48,null,gold,1.6,-.43);
   brush(u=>[-102+204*u,0],4*flash,white);
   spark(0,0,0,3*flash);
  }));
 }else if(id===11){
  const vanish=S((t-.21)/.52),emerge=S((a+.58)/.41);
  const cut=S((a+.22)/.3),tail=S((a-.09)/.39);
  if(!front){
   for(let j=0;j<2;j++){
    const k=j?emerge*(1-tail):vanish*(1-S((t-.68)/.43));
    at(j?-46:D,-60,j ? .22 : -.2,k,()=>{
     mist(0,0,82,'#397c9ac9');
     path('M-4 -90Q-46 -22 -13 24L2 71Q36 -13 11 -38Z','#040b1e');
     for(let n=0;n<4;n++){
      const r=22+n*4,b=6*t+n*PI*.5;
      const edge=u=>[r*cos(b+3.9*u),70*sin(b+3.9*u)];
      brush(edge,5,deep);silk(edge,1.7,0,1,n%2?gold:ink);
     }
    });
   }
  }else{
   for(let j=0;j<32;j++){
    const v=S((t-.36-j*.01)/.73);
    const dx=D-(D+46)*v+18*sin(j*19),dy=-55-56*sin(PI*v)+39*sin(j*8+v*3);
    fade(sin(PI*v),()=>at(dx,dy,j-3*v,1,()=>{
     oval(0,0,2+j%3,4+j%5,deep,ink,.6);
    }));
   }
   const blade=u=>[-80+194*u,-11-111*u+27*sin(PI*u)];
   brush(blade,15,deep,tail,cut);silk(blade,6,tail,cut,gold);
   silk(u=>[-71+174*u,-17-104*u+5*sin(PI*u)],2,tail,cut);
   spray(0,-41,82,18,a+.04);
  }
 }
 if(front&&!([2,6,7,10].includes(id)))mist(0,-47,44,light+Math.round(flash*137).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelVoidArt={ids,cues,route:id=>routes.get(id)};
})(window);
