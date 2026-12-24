(function(root){
'use strict';
const cues=[["護法真君","goldenknell",1.26],["狂戰真君","oniguard",1.09],["影殺真君","mothbind",1.15],["道法真君","taoedict",1.38],["鐵壁真君","soulspire",1.49],["劍仙真君","triadsword",1.19],["鏈甲真君","hellpadlock",1.32],["靈智真君","lotusprison",1.43],["雲霄真君","cranewrit",1.22]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-5.9, -7.7, -7.9, -5.7, -9.5, -8.1, -5.8, -5.9, -6.2];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const dx=[15,74,34,0,19,56,31,0,27][id]*unit*S((a+.47)/.45)*(1-S((a-.16)/.49));
 const lift=[9,13,17,21,0,18,6,28,36][id]*unit*Math.sin(Math.PI*S((a+.64)/1.23));
 const frame=[0,2,3,7,8].includes(id)?(a<-.6||a>.43?0:a<-.1?4:5):a<-.45||a>.42?0:a<-.08?2:a<.22?3:2;
 const sword=a<-.3?(a>-.46?3:0):a<-.09?4:a<.12?5:a<.31?6:0;
 return {dx,lift,flip:1,frame,sword};
}
const palette=[
 ['#fff4b6','#ffcb58','#6b3414'],['#fff1ac','#ff6638','#771d22'],['#fcdfff','#bb74ff','#341851'],
 ['#fff0a3','#60ead5','#145164'],['#fff3c0','#edbe83','#512d25'],['#f7ffff','#6aceff','#1f3972'],
 ['#fff5c3','#fa8372','#5b2732'],['#ffe9ff','#e2a2ff','#4c247e'],['#edffff','#68eeda','#164655']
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
  c.fillStyle=wash(0,arena.height,'#110c29ee','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(tx,ty-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const wind=S((a+.92)/.59),land=S((a+.32)/.32),release=S((a-.21)/.52);
 const black='#14122b',gold='#ffe5a1',edge=wash(-60,114,light,ink,deep,black);
 const cut=arena.gaugeCut;
 c.translate(0,-51);
 function seal(x,y,k){
  at(x,y,0,k,()=>{
   path('M-19 -22H19V22H-19Z','#751321',gold,2);
   path('M-16 -19H16V19H-16Z',null,light);
   c.fillStyle='#fff3b5';c.font='bold 30px serif';c.textAlign='center';
   c.fillText('鎮',0,10);
  });
 }
 function soul(x,y,k){
  at(x,y,0,k,()=>{
   mist(0,0,34,'#75fffdbb');
   path('M0 14Q-21 9 -8 -12Q-7 -6 -4 -5Q4 -12 -2 -26Q21 -13 10 7Q6 14 0 14Z','#68ecf8','#d7ffff',1.4);
   path('M0 12Q-11 6 2 -6Q8 9 0 12Z',white);
  });
 }
 fade(wind*(1-release),()=>{
  if(!front){
   mist(0,-8,104,ink+'64');
   for(let j=0;j<9;j++){
    const theta=j*2.4+t*.65,r=82+8*sin(t*5+j);
    spark(r*cos(theta),r*.65*sin(theta)-10,theta,.55+.3*sin(j+t*9),light);
   }
  }

  if(id===0&&!front){
   at(0,-42*(1-land)-8,.19*sin(7*t)*(1-land),1,()=>{
    oval(0,-58,11,12,deep,light,4);
    path('M-67 37Q-48 13 -46 -26Q-45 -54 0 -54Q45 -54 46 -26Q48 13 67 37Z',edge,light,2);
    for(const y of [-29,-23,11,16])path('M-47 '+y+'q47 -13 94 0',null,gold,2);
    pair(()=>{for(let j=0;j<3;j++)oval(17+11*j,-7,3,3,ink,gold)});
    oval(0,37,67,11,black,light,3);
   });
  }else if(id===0){
   at(0,-42*(1-land)-8,.19*sin(7*t)*(1-land),1,()=>{path("M-67 37Q-48 13 -46 -26Q-45 -54 0 -54Q45 -54 46 -26Q48 13 67 37Q0 59 -67 37Z","#71381959",light,1.6);pair(()=>path("M24 -45Q19 -8 31 41",null,gold,2))});
   for(let j=0;j<3;j++)fade(S((a+.06-j*.06)/.1),()=>ripple(0,14+j*13,56+21*j+release*13,2,ink));
  }else if(id===1&&front){
   at(0,-13-24*(1-land),0,.81+.19*land,()=>{
    pair(()=>{
     path('M24 -28Q54 -47 62 -75Q67 -27 40 -11Z',edge,gold,2);
     path('M-1 -42L21 -31L54 -39L43 -16L54 6L29 21L24 34L0 21Z',wash(-43,76,ink,deep,black),ink,2);
     path('M3 -7L41 -24L26 -4L13 0Z',black,light,1.3);
     path('M10 -7L32 -16L20 -6Z',light);
     path('M33 8L24 39L15 12Z',gold,ink);
     path('M0 -35L17 -21L9 -22L0 -12',null,gold,2);
     at(0,18*(1-land),0,1,()=>path('M0 50L21 43L36 29L22 33L15 20L10 36L0 30',deep,ink,2));
    });
   });
  }else if(id===2&&front){
   pair(()=>{
    at(0,-7,-.21*(1-land),1,()=>{
     c.scale(.45+.55*land+.09*sin(t*17),1);
     path('M0 0Q30 -62 92 -61Q80 -16 51 -7Q82 9 45 27L32 56Q26 30 0 4Z',edge,light,2);
     path('M6 -4Q38 -43 78 -54L45 -19Z M8 3Q61 -5 37 22Z',deep,ink,2);
     oval(47,-29,11,6,black,light,1.4,-.53);
     spark(47,-29,0,.8);
     silk(u=>[4+70*u,3+28*sin(u*PI)+10*u],1.7);
    });
   });
  }else if(id===3&&front){
   at(0,-9,1.8*(1-land)-release,1,()=>{
    oval(0,0,51,51,black,light,2);
    path('M0 -49A49 49 0 0 0 0 49A24.5 24.5 0 0 0 0 0A24.5 24.5 0 0 1 0 -49Z',ink);
    oval(0,-24,6,6,light);oval(0,24,6,6,black);
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
     for(let m=0;m<3;m++)at(0,-57-5*m,0,1,()=>path(j&(1<<m)?'M-16 0H16':'M-16 0H-3M3 0H16',null,gold,3));
    });
   });
  }else if(id===4&&!front){
   for(let j=0;j<3;j++){
    const v=S((a+.32*(3-j))/.32);
    fade(v,()=>at(0,16-34*j-60*(1-v),0,1-.15*j,()=>{
     path('M-48 -13H48V33H-48Z',edge,ink,2);
     for(let n=-2;n<=2;n++)path('M'+n*19+' 0v20',null,gold,5);
     path('M-76 -21Q-53 -2 0 -38Q53 -2 76 -21Q62 -1 0 -5Q-62 -1 -76 -21Z',deep,light,2.4);
     pair(()=>{path('M66 -11V2',null,ink,2);oval(66,4,4,5,gold)});
    }));
   }
  }else if(id===4){
   fade(land,()=>{path("M-44 43V-7H-37V-39H-30V-66H30V-39H37V-7H44V43Z","#34264166",ink,1.6);ripple(0,43,85,2.1,ink)});
   pair(()=>silk(u=>[49+14*u,45-106*u],2.4,0,land));
  }else if(id===5&&front){
   for(let j=-1;j<2;j++)at(0,13,j*.81,.94,()=>{
    at(0,-24*(1-land),0,1,()=>{
     path('M0 -110V-80',null,gold,5);
     path('M-8 -83V-22L0 1L8 -22V-83Z',edge,light,1.6);
     path('M0 -81V-7L7 -27V-81Z',light);
     path('M-22 -90L0 -84L22 -90L12 -78H-12Z',deep,gold,2);
     spark(0,-110,0,1.3);
    });
   });
  }else if(id===6&&front){
   pair(()=>at(0,0,.48+.38*(1-land),1,()=>{
    for(let j=-5;j<=5;j++)at(j*17+(1-land)*31,0,0,1,()=>{
     oval(0,0,12,6,black,ink,3);path('M-7 0H7',null,gold,2);
    });
   }));
   at(0,-28*(1-land),0,1,()=>path('M-23 -5V-25A23 23 0 0 1 23 -25V-5',null,gold,8));
   path('M-34 -10H34V26L0 40L-34 26Z',edge,gold,2);
  }else if(id===7){
   for(let j=-3;j<=3;j++)if(front===(abs(j)>=2)){
    at(0,39,j*(.67-.24*land),1-.095*abs(j),()=>{
     path('M0 0Q-47 -39 0 -111Q47 -39 0 0Z',wash(-105,107,light,ink,deep),light,2);
     path('M0 -2Q-26 -39 0 -91Q28 -37 0 -2Z',deep,ink,2);
     silk(u=>[0,-89*u],1.4);
    });
   }
   if(front)ripple(0,44,89,1.5,ink);
  }else if(id===8&&front){
   at(0,-29+12*land,0,1,()=>{
    pair(()=>at(0,0,-.28*(1-land),1,()=>{
     for(let j=0;j<6;j++)at(0,0,j*.203,1-.065*j,()=>{
      path('M0 0Q49 -43 102 -51Q77 -17 0 11Z',wash(-45,50,white,ink,deep),light,1);
     });
    }));
    path('M0 42Q-27 11 -9 -7Q8 -14 -5 -38Q-13 -57 7 -61L23 -52L8 -47Q22 -4 10 16Z',light,ink,1.6);
    path('M10 -54L47 -47L12 -47Z',gold);
    oval(5,-54,3,3,black);oval(1,-61,9,4,'#fa5636');
   });
  }
  if(front){
   if(a<0)fade(1-land,()=>soul(9*sin(t*7),-54*wind+41*land,1.08));
   fade(.58*flash,()=>mist(0,0,86,light));
   spray(0,0,115,19,a+.06);
  }
 });
 if(front){
  fade(S((a+.13)/.14)*(1-S((a-.41)/.31)),()=>{
   const y=[1,5,-7,-9,-2,10,9,1,7][id];
   seal(0,y,.74+.2*flash);
  });
  if(cut)fade(S((a-.18)/.21)*(1-S((a-.56)/.32)),()=>{
   const v=S((a-.15)/.62);
   soul(50+12*sin(v*PI),-56+77*v,.95-.45*v);
   path('M40 17L50 26L60 17M40 27L50 36L60 27',null,gold,3);
  });
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/zhen-hun-yin/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelZhenhunArt={route:key=>routes.get(key)};
})(window);
