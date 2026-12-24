(function(root){
'use strict';
const cues=[["護法真君","mirrorabsolution",1.33],["狂戰真君","torrentpurge",1.08],["影殺真君","cicadashed",1.03],["道法真君","inkwashseal",1.49],["鐵壁真君","boulderbrook",1.36],["劍仙真君","stillwaterslice",1.24],["鏈甲真君","unboundknot",1.42],["靈智真君","mindpearl",1.53],["雲霄真君","cranemist",1.28]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-8.6, -6.8, -8.8, -8.3, -7.4, -9.7, -2.5, -7.2, -8.2];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const lift=[5,0,9,11,0,5,3,17,19][id]*unit*Math.sin(Math.PI*S((a+.61)/1.15));
 const frame=a<-.65||a>.54?0:a<-.15?4:5;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:0,lift,flip:1,frame,sword};
}
const palette=[
 ['#fff5be','#5bebe5','#155266'],['#f2ffff','#59bbff','#183a79'],['#e6faff','#82ffed','#1e4271'],
 ['#ffffcf','#80f1e5','#204763'],['#e2fff9','#4addd2','#104b64'],['#f5feff','#91dbff','#263c77'],
 ['#edffff','#70efff','#215998'],['#fff2c4','#8bdeff','#373684'],['#fffde4','#84e3f7','#234981']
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
  c.fillStyle=wash(0,arena.height,'#0d1931ed','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist(sx,sy-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(sx,sy);
 c.globalAlpha=alpha;
const wind=S(t/(duration-.23)),release=S((a+.33)/.39),breakup=S(a/.49),life=1-S((a-.16)/.62);
 const lift=[5,0,9,11,0,5,3,17,19][id]*sin(PI*S((a+.61)/1.15));
 const violet='#c08bfd',shade='#401456',gold='#ffe6ab';
 c.translate(0,-48-lift);
 function pearl(x,y,r,col=ink){
  mist(x,y,2.2*r,col+'96');
  oval(x,y,r,r,wash(y-r,2*r,white,col,deep),light,.9);
  oval(x-r*.29,y-r*.36,r*.25,r*.18,white);
 }
 function drop(x,y,b,k){
  at(x,y,b,k,()=>path('M0 -12Q10 4 0 6Q-10 4 0 -12Z',wash(-12,18,ink,light),white,.6));
 }
 function stream(fn,w,p=1){
  brush(fn,w*1.45,deep+'92',0,p);
  brush(fn,w,ink,0,p);
  brush(fn,w*.54,light,0,p);
  brush(fn,w*.18,white,0,p);
 }
 function curse(x,y,r){
  at(x,y,0,r,()=>{
   mist(0,0,34,shade+'ee');
   path('M0 -17L14 -5L9 10L0 17L-10 10L-14 -5Z',shade,violet,1.6);
   path('M-7 -6L0 1L7 -6M-6 1L0 8L6 1',null,'#ffeaff',2.3);
  });
 }
 fade(life,()=>{
  if(!front){
   mist(0,0,102,ink+'69');
   fade(wind,()=>ripple(0,48+lift,62+breakup*28,1.2,ink));
   fade(1-S(a/.25),()=>pair(side=>{
    for(let j=0;j<3;j++)brush(u=>[29+14*j+10*sin(8*u+t*4+side),35-92*u],4-j,violet+'99');
   }));
  }
  if(id===0){
   if(!front)at(0,-6,0,.44+.56*wind,()=>{
    oval(0,0,72,72,wash(-72,144,deep,ink+'55',deep),gold,3);
    oval(0,0,61,61,null,light,1.6);
    for(let j=0;j<12;j++)at(0,0,j*T/12+t*.38,1,()=>{
     path('M-13 -63L0 -69L13 -63',null,gold,1.25);
     spark(0,-67,0,.48,gold);
    });
    c.beginPath();c.arc(0,0,59,0,T);c.clip();
    at(0,0,.56,1,()=>{c.fillStyle='#fff9dd63';c.fillRect(-90+release*115,-90,19,180);c.fillRect(-64+release*115,-90,5,180)});
   });
   else fade(1-breakup,()=>silk(u=>[135*u-66,59-99*release-24*u],3.8));
  }else if(id===1){
   pair(side=>{
    for(let j=0;j<4;j++)if(front===(j===3)){
     const f=u=>[9+(53+6*j)*sin(u*2.05)+7*sin(7*u+t*5),49-(131-18*j)*u+9*sin(u*6+side)];
     stream(f,10-j,wind*(.49+.51*release));
     for(let n=0;n<5;n++){
      const v=(t*1.21+n*.2)%1;
      drop(44+31*v+j*4,35-(86+10*j)*sin(v*PI),.45-v,.28+j*.096);
     }
    }
   });
  }else if(id===2){
   if(!front)pair(side=>{
    const x=58*wind*(1-breakup);
    at(x,2,side*.11,.94,()=>{
     path('M-7 -31Q-17 -47 -3 -52Q8 -57 15 -47Q38 -58 44 -32Q31 -43 13 -40L33 -25L10 -29L23 -10L18 -7L5 -15L17 8L28 22L16 19L21 36L9 30L0 7L-12 34L-18 38L-16 18L-27 25L-12 -3L-14 -19L-31 -32L-27 -36L-9 -25Z',wash(-52,88,deep,shade,'#2e114000'),ink,1.4);
     path('M-11 -42L5 -41L-6 -38Z M-15 -4L7 -11L13 -6Z',light);
     path('M-27 -33L-40 -55L-23 -35Z',violet,light);
     for(let j=0;j<3;j++)silk(u=>[j*10-13+12*sin(6*u+t*3),6+u*41],1.4);
    });
   });
   else pair(()=>silk(u=>[83-81*u,23-65*u+33*sin(u*PI)],2,0,release));
  }else if(id===3){
   if(!front){
    at(61,-39,0,.39+.37*wind,()=>{
     oval(0,0,55,55,deep+'bc',ink,2);
     oval(0,0,50,50,null,gold);
     c.save();c.beginPath();c.rect(-51,-51,106*S((t-.25)/1.12),106);c.clip();
     c.font='bold 75px serif';c.textAlign='center';c.fillStyle=light;c.fillText('心',0,15);c.restore();
    });
   }else at(19+88*S((t-.25)/1.12),-47+12*sin(t*14),.58,.85,()=>{
    path('M-3 -66H3V-16H-3Z',deep,gold);
    path('M-5 -17H5Q7 -4 0 5Q-7 -3 -5 -17Z',white,ink);
    spark(0,5,0,1.3);
   });
  }else if(id===4){
   pair(side=>{
    if(!front)at(59,46,0,wind,()=>{
     path('M-34 0L-27 -67L-11 -74L-8 -104L7 -118L24 -110L28 -57L43 -23L46 0Z',wash(-115,115,ink,deep,'#192843'),light);
     path('M7 -118L1 -77L12 -50L-4 -43L4 -13L-24 0M25 -84L15 -53L37 -32',null,deep,4);
     for(let j=0;j<4;j++)stream(u=>[-15+7*j+4*sin(u*7+t*6+side)-18*u*u,-89+90*u],4.7,wind);
    });
    else silk(u=>[90*u,42+5*sin(10*u+t*5)],2.6,0,wind);
   });
  }else if(id===5){
   pair(side=>{
    if(!front){
     for(let j=0;j<4;j++){
      const f=u=>[32+j*11+26*sin(PI*u)*release,-72+127*u];
      stream(f,6,wind);
     }
    }else{
     brush(u=>[u*79+breakup*34,15*sin(u*4)+side*11-8+breakup*43],3,shade);
     brush(u=>[u*79+breakup*34,15*sin(u*4)+side*11-8+breakup*43],1,violet);
    }
   });
   if(front)at(0,0,1.04,release,()=>{
    path('M0 -106L6 -87L4 52L17 47L10 57L3 58V85H-3V58L-10 57L-17 47L-4 52L-6 -87Z',wash(-103,183,white,ink,deep),light,1.7);
    path('M0 -91V53L-4 49Z',white);
   });
  }else if(id===6){
   if(front)pair(side=>{
    for(let j=0;j<6;j++){
     const v=j/6,x=10+v*75+breakup*(23+j*4),y=9-33*v+21*sin(v*PI)+breakup*(26-11*j);
     fade(1-breakup,()=>{
      oval(x,y,10,5,null,shade,6,.52-j*.21);
      oval(x,y,10,5,null,violet,2,.52-j*.21);
     });
     fade(breakup,()=>pearl(x*.86,y,3));
    }
    at(12+54*S(a/.23),7-21*breakup,breakup*side,1,()=>{
     path('M-11 -6H7V16H-11Z',shade,violet,2);
     path('M-11 -19Q3 -22 3 -6',null,light,4);
    });
   });
  }else if(id===7){
   if(!front)for(let j=0;j<3;j++){
    const curve=u=>{const b=6*u+t*2+j*T/3,r=(1-u)*79;return [r*cos(b),-58+r*.6*sin(b)+71*(1-u)]};
    silk(curve,3,0,wind,a<0?violet:ink);
   }
   if(front){
    const y=-67-6*wind;
    pearl(0,y,22*open,a<0?violet:ink);
    for(let j=0;j<2;j++)oval(0,y,32+j*19+25*breakup,9+j*5,null,light,1.6,j?.29:-.29);
    spark(0,y,0,1.83*release);
   }
  }else if(!front){
   const v=S((a+.88)/1.43);
   at(-88+181*v,-51-10*sin(PI*v),-.13,.92,()=>{
    pair(side=>at(0,0,side===1?.22:-.14,1,()=>{
     c.scale(1,.88+.17*sin(6*t));
     path('M-3 5Q13 -61 78 -50L52 -38L73 -39L51 -26L62 -27L29 -7L36 -6L6 12Z',wash(-52,64,white,light,deep),ink,1.6);
     for(let j=0;j<5;j++)brush(u=>[6+u*(38+j*5),2-u*(16+j*7)],1.9,white);
    }));
    path('M-3 7Q-16 7 -25 30L-8 22L-12 39L4 25Q18 13 6 -4Q-3 -22 15 -29Q30 -29 29 -21L19 -20Q6 -20 12 -7Q24 14 3 22Z',white,ink);
    path('M28 -25L53 -20L27 -20Z',gold);oval(20,-28,5,3,'#da5044');oval(24,-24,1.5,1.5,deep);
   });
   for(let j=0;j<4;j++)silk(u=>[-95+190*u,-31+j*14+7*sin(8*u+t*5)],1.4,0,wind);
  }
  if(front){
   fade(1-S((a+.055)/.11),()=>curse(id===7?0:14*sin(t*3),id===7?6-79*release:1,1-.45*release));
   if(a>=0)for(let j=0;j<12;j++){
    const b=j*2.4,r=breakup*(45+j%4*11);
    spark(r*cos(b),r*sin(b)*.66-22*breakup,b,.84*(1-breakup),j%2?light:violet);
   }
   fade(.66*flash,()=>mist(0,0,62,light));
   fade(S(a/.09)*(1-breakup),()=>{
    for(let j=0;j<8;j++)drop(49*cos(j*2.4),18-61*breakup+17*sin(j*2.4),j*.8,.62);
   });
  }
 });
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/qing-xin-jue/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelQingxinArt={route:key=>routes.get(key)};
})(window);
