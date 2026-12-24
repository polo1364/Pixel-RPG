(function(root){
'use strict';
const cues=[["護法真君","shellreturn",1.28],["狂戰真君","emberrebirth",1.17],["影殺真君","reversesand",1.34],["道法真君","rewritefate",1.49],["鐵壁真君","lifeforge",1.22],["劍仙真君","swordrenewal",1.16],["鏈甲真君","linkrenewal",1.31],["靈智真君","starlifeline",1.44],["雲霄真君","springroot",1.39]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-7.6, -8.7, -4.9, -3.3, -7.0, -5.9, -4.8, -3.8, -3.9];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const dx=0;
 const lift=[4,19,10,9,0,7,5,17,12][id]*unit*Math.sin(Math.PI*S((a+.64)/1.23));
 const frame=a<-.6||a>.43?0:a<-.1?4:5;
 const sword=a<-.3?(a>-.46?3:0):a<-.09?4:a<.12?5:a<.31?6:0;
 return {dx,lift,flip:1,frame,sword};
}
const palette=[
 ['#fff4b6','#6ff7cd','#175267'],['#fff1ac','#ff5b31','#771d22'],['#fcdfff','#bb74ff','#341851'],
 ['#fff0a3','#ff724b','#145164'],['#fff3c0','#ff9758','#512d25'],['#f7ffff','#6aceff','#1f3972'],
 ['#fff5c3','#e98864','#5b2732'],['#ffe9ff','#e2a2ff','#4c247e'],['#edffff','#80f8ad','#164655']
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
  c.fillStyle=wash(0,arena.height,'#211429eb','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist(sx,sy-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(arena.persistent?arena.px:sx,arena.persistent?arena.py:sy);
 c.globalAlpha=alpha;
const grow=S((a+.89)/.43),join=S((a+.55)/.55),after=S((a-.16)/.52);
 const h=arena.counterAge??-1,guard=S((a-.12)/.39)*(1-S(h/.29));
 const black='#151427',gold='#ffda87',glaze=wash(-53,100,light,ink,deep);
 c.translate(0,-57);
 function jewel(x,y,r,k){
  at(x,y,r,k,()=>{
   path('M0 -16L11 -2L0 16L-11 -2Z',deep,light,1.6);
   path('M0 -12V8L-8 -3Z',ink);
   spark(0,0,0,.86);
  });
 }
 function hex(x,y,r){
  at(x,y,0,r/20,()=>{
   path('M-18 -10L0 -20L18 -10V10L0 20L-18 10Z',deep,ink,2);
   path('M-14 -8L0 -15L14 -8V8L0 15L-14 8Z',null,light,1);
  });
 }
 function link(x,y,r,k){
  at(x,y,r,k,()=>{
   oval(0,0,13,7,null,black,7);
   oval(0,0,13,7,null,ink,4);
   path('M-9 -5Q0 -10 9 -5',null,light,2);
  });
 }
 function bud(x,y,k){
  at(x,y,t*.28,k,()=>{
   for(let j=0;j<5;j++)at(0,0,T*j/5,1,()=>oval(0,-6,4.5,6,'#ffb6bf',light,1));
   oval(0,0,3,3,gold);
  });
 }
 fade(grow*(1-after),()=>{
  if(!front){
   mist(0,-13,99,ink+'63');
   for(let j=0;j<13;j++){
    const b=j*2.4-t*1.5,r=86-22*join+7*sin(j*14);
    spark(r*cos(b),.72*r*sin(b)-9,b,.25+.41*join,light);
   }
  }
  if(id===0&&front){
   for(let j=0;j<6;j++)at(0,-6,T*j/6+.44*(1-join),1,()=>hex(0,-37-22*(1-join),20));
   hex(0,-6,21);
   jewel(0,-6,0,.84);
   pair(()=>silk(u=>[67*sin(u*PI),-69+121*u],2,0,join));
  }else if(id===1&&!front){
   pair(()=>{
    for(let j=0;j<8;j++)at(0,8,.14+j*.154+.67*(1-join),1,()=>{
     const len=96+12*sin(j*.73);
     path('M0 0Q-10 -45 18 -'+len+'Q24 -27 0 0Z',wash(-len,len,light,ink,deep),ink,1.6);
     silk(u=>[17*u,-u*len],1.6);
    });
   });
  }else if(id===1){
   pair(()=>silk(u=>[76*u+9*sin(7*u),40-81*u+16*sin(2*u*PI)],4,0,join));
   at(4,-53-15*join,0,1,()=>{
    path('M-17 56Q16 25 -6 11Q-16 -13 4 -16L-14 -31L7 -24L5 -37L18 -17L36 -4L15 -5Q28 36 -7 39Z',glaze,gold,1.7);
    oval(11,-10,2.6,2.6,black);
   });
  }else if(id===2&&front){
   at(0,-9,PI*(1-join),1,()=>{
    path('M-36 -56Q-35 -15 -4 0Q-35 18 -36 56H36Q35 18 4 0Q35 -15 36 -56Z',deep+'b9',light,2);
    pair(()=>path('M43 -56V56',null,gold,3));
    for(const side of [-1,1])at(0,0,side===1?0:PI,1,()=>{
     path('M-48 -61H48L42 -52H-42Z',glaze,light,1.5);
     const r=side===1?join:1-join;
     fade(r*3,()=>path('M-32 -51H32L'+(31-23*r)+' '+(-51+39*r)+'H'+(-31+23*r)+'Z',ink,light));
    });
    for(let j=0;j<17;j++)spark(6*sin(j),42-84*((j/17+2*t)%1),0,.34,gold);
   });
  }else if(id===3&&front){
   at(0,-10,-.08,.91,()=>{
    const r=8+56*S((a+.84)/.42);
    path('M-'+r+' -45H'+r+'V45H-'+r+'Z',wash(-46,92,'#ce915b','#fff0bf','#e3a169'),gold,2);
    pair(()=>{
     at(r,0,0,1,()=>{path('M0 -57V57',null,deep,10);path('M0 -47V47',null,gold,6)});
     fade(join,()=>path('M44 -33V33M49 -33V33',null,'#a34224',2));
    });
    c.save();c.beginPath();c.rect(-39,-39,79*join,80);c.clip();
    c.fillStyle='#a51e24';c.font='bold 68px serif';c.textAlign='center';c.fillText('命',0,24);c.restore();
    at(-46+94*join,-15+32*join+16*sin(5*PI*join),.58,1,()=>{
     path('M-4 -92H4V-22H-4Z',deep,gold,1.8);
     path('M0 6Q-16 -15 -5 -23H5Q9 -8 0 6Z','#882028');
    });
   });
  }else if(id===4&&front){
   at(0,17,0,1,()=>{
    pair(()=>{
     oval(42,-8,17,14,null,gold,5);
     path('M29 15L38 38L23 32L16 14Z',deep,gold);
     silk(u=>[34+15*sin(5*u),-65*u],6,0,join);
    });
    path('M-42 -20Q-62 30 0 29Q62 30 42 -20Z',glaze,gold,2);
    oval(0,-20,44,9,black,light,2);
    at(0,-19-66*join,.22*join,1,()=>{
     path('M-44 0Q0 -35 44 0Z',glaze,gold,2);oval(0,-20,7,6,gold);
    });
    const y=-21-33*join;
    mist(0,y,36,'#ffb132d9');oval(0,y,13,13,wash(y-13,26,white,gold,'#e3520c'),light,2);
    path('M0 -3L13 9L0 21L-13 9Z',deep,gold,2);
   });
  }else if(id===5&&front){
   at(0,-7,.42,1,()=>{
    for(let j=0;j<4;j++){
     const v=1-S((a+.73-.135*j)/.32);
     at((j%2?1:-1)*49*v,17-j*23,j*.34*v,1,()=>{
      path(j===3?'M-10 12V-10L0 -38L10 -10V12L-2 7Z':'M-10 12V-11L-2 -16L10 -11V12L-2 7Z',glaze,light,1.4);
      path('M0 7V-13L9 -9V10Z',white);
     });
    }
    path('M-32 21L0 30L32 21L25 35H6V62H-6V35H-25Z',deep,gold,2);
    pair(()=>silk(u=>[29+13*sin(PI*u),39-119*u],2.3,0,join));
   });
  }else if(id===6&&front){
   pair(()=>at((1-join)*37,0,0,1,()=>{
    for(let j=0;j<9;j++){
     const b=-PI/2+j*PI/8;
     link(63*cos(b),-7+52*sin(b),b+PI/2,j%2 ? .87 : 1.03);
    }
   }));
   fade(join,()=>{jewel(0,-59,0,1.15);jewel(0,45,0,1)});
  }else if(id===7&&front){
   at(0,-10,-1.51*(1-join),1,()=>{
    oval(0,0,67,67,null,ink,1.5);
    oval(0,0,78,36,null,light,1.2,-.6);
    for(let j=0;j<7;j++){
     const b=-PI/2+T*j/7;
     const x=57*cos(b),y=57*sin(b),v=S((a+.92-.122*j)/.2);
     fade(v,()=>{
      silk(u=>[x+u*(57*cos(b+T*3/7)-x),y+u*(57*sin(b+T*3/7)-y)],1.25);
      mist(x,y,22,ink+'da');spark(x,y,b,1.15);
     });
    }
    jewel(0,0,0,1.18);
   });
  }else if(id===8&&!front){
   pair(()=>{
    path('M0 49Q58 31 60 -13L84 -49L65 -31L69 -79L55 -33L39 -48L52 -16Q51 0 41 7L36 -16L33 14L0 36Z','#482939',gold,1.6);
    for(let j=0;j<11;j++){
     const x=[70,84,61,52,41,76,33,59,88,55,36][j],y=[-76,-49,-59,-20,-48,-33,-16,-85,-65,-41,4][j];
     const k=S((a+.63-j*.048)/.24);
     at(x,y,j*.78,k,()=>{oval(7,0,13,5,ink);bud(0,0,.93)});
    }
   });
  }else if(id===8){
   pair(()=>silk(u=>[84*u,48-67*u*u],3,0,join));
   for(let j=0;j<6;j++)bud(58*cos(j*2.4),-64+((t*.88+j/6)%1)*99,.5*join);
  }
  if(front){
   fade(.54*flash,()=>mist(0,-5,85,light));
   spray(0,0,97,18,a+.04);
  }
 });
 if(front){
  fade(guard,()=>{
   const x=53+2*sin(t*6);
   at(x,-9,0,1,()=>{
    path('M-8 -28Q17 0 -8 28Q5 0 -8 -28Z',ink,light,1.5);
    if(id===0)hex(3,0,11);
    if(id===1)path('M2 12Q-12 6 -3 -7L0 -2L4 -17Q19 8 2 12Z',ink,gold,1.6);
    if(id===2)path('M-6 -12H12L-6 12H12Z',deep,light,2);
    if(id===3){
     path('M-8 -13H14V13H-8Z','#942428',gold,1.5);
     c.font='bold 18px serif';c.fillStyle=light;c.textAlign='center';c.fillText('命',3,6);
    }
    if(id===4)oval(3,0,9,9,wash(-9,18,white,gold,ink),gold,1.5);
    if(id===5)path('M3 -18L7 -9V6H12V9H5V15H1V9H-6V6H-1V-9Z',light,deep,1.2);
    if(id===6){link(3,-6,-.65,.69);link(3,6,-.65,.69)}
    if(id===7){jewel(3,0,0,.86);spark(12,-9,.2,.7)}
    if(id===8)bud(3,0,1);
   });
  });
  if(h>=0&&h<.53)fade(1-S(h/.53),()=>{
   const v=S(h/.36);
   mist(39,-4,57,ink+'b8');
   silk(u=>[32+22*sin(PI*u)+10*v,48-101*u],4);
   spray(42,-4,68,11,h+.064);
  });
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/ni-ming-jue/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1]+'-cast',ward:'dungeon_'+cues[index][1]+'-ward',hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelNimingArt={route:key=>routes.get(key)};
})(window);
