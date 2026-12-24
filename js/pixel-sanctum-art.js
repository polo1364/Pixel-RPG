(function(root){
'use strict';
const ids=["boss-cavern-01","boss-cavern-02","boss-cavern-03","boss-cavern-04","boss-cavern-05","boss-cavern-06","boss-cavern-07","boss-cavern-08"];
const cues=[
 ["洞府天雷","vaultstrike",1.14],
 ["靈眼射線","irisray",1.06],
 ["禁制鎖鏈","edictchains",1.25],
 ["護府法陣","sanctumseal",1.36],
 ["五雷連環","fivefoldarc",1.48],
 ["洞察破綻","faultsight",1.17],
 ["靈脈汲取","veinsiphon",1.42],
 ["禁制反噬","hexrebound",1.44]
];
const trimDb=[-5.1,-11.2,-10,-4.6,-6.8,-8.9,-3.5,-6.1];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);

 if(id===0){y=-17*advance(1.02,.57,-.24,.26);angle=.12*advance(.98,.4,-.41,.28)}
 if(id===1)x=13*advance(.19,.15,.03,.31);
 if(id===2)x=-24*advance(.81,.41,-.07,.44);
 if(id===3)y=-12*advance(.91,.66,.11,.47);
 if(id===4)y=-19*advance(1.31,.47,.03,.5)+4*Math.sin(35*t)*advance(.83,.26,.03,.3);
 if(id===5)angle=-.14*advance(.82,.41,-.07,.31);
 if(id===6)y=-25*advance(1.03,.9,.09,.54);
 if(id===7)x=19*advance(.57,.13,-.35,.31);
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.26,.18,.74,.64,.79,.37,.63,.39][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my,persistent){
 if(persistent&&id===7)return;
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#f9faff','#ab82ff','#242060'],['#e5fffb','#32ffca','#10466a'],['#fff4c0','#faaf4b','#3e2131'],
 ['#fcf4bd','#64eada','#154051'],['#f7ffff','#85bcff','#261961'],['#ffecac','#ff6640','#66162b'],
 ['#cffff4','#40e8ac','#123657'],['#ffdfba','#fa4265','#421436']
];
function paint(c,id,t,front,arena){
 const guarding=id===7&&arena.persistent;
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
 const p=movement(id,t,D,Y),X=arena.px-tx;
 function bolt(x,y,h,v,w,col,seed){
  const len=Math.hypot(h-x,v-y)||1;
  const line='M'+Array.from({length:12},(_,j)=>{
   const u=j/11,r=w*3.3*sin(PI*u)*(.62*sin(19*seed+8*j+Math.floor(t*19))+.52*cos(1.23*j*j+seed));
   return [x+(h-x)*u-(v-y)*r/len,y+(v-y)*u+(h-x)*r/len];
  }).join('L');
  path(line,null,col+'51',w*4);path(line,null,col,w*1.9);path(line,null,white,w*.61);
 }
 if(id===0){
  const k=S((a+.18)/.18);
  if(!front){
   at(0,-151,0,open,()=>{
    path('M-95 0L-76 -8L-66 -6L-41 -20L-23 -17L-7 -11L21 -26L42 -14L69 -16L89 -6L55 -1L42 20L30 -3L17 5L1 -2L-15 12L-21 -2L-41 26L-54 0Z','#19142a',ink,1.6);
    path('M-74 -2L-37 -11L-16 -4L18 -14L10 -6L65 -8L9 0L-31 -6Z',light);
    mist(0,0,66,'#ae8cffad');
    for(let i=0;i<5;i++){
     const x=79*cos(i*1.26+t);
     bolt(x,3,0,0,2,ink,i);
    }
   });
   fade(k,()=>ripple(0,-2,32+66*q,3));
  }else{
   fade(k*(1-S((a-.085)/.29)),()=>{
    const y=-151+148*k;
    bolt(0,-151,0,y,8,ink,4);
    for(const side of [-1,1]){bolt(0,y-57,side*68,y-4,2.7,ink,side);bolt(side*33,y-29,side*59,y-49,1.4,ink,side)};
    mist(0,y,56,'#e4d6ffee');spark(0,y,1.57,4);
   });
   for(let j=0;j<13;j++){
    const u=S((a+.09)/.67);
    at(103*u*cos(j*9),-7-98*sin(PI*u)*abs(sin(j*7)),j+u*6,k*live,()=>path('M-8 0L-3 -9L6 -4L8 5L-4 7Z','#413b61',light));
   }
  }
 }else if(id===1){
  const k=S((a+.17)/.17),eyeX=D+p.x-39,eyeY=Y-82;
  if(!front){
   for(let j=0;j<3;j++){
    const u=S((t-.13*j)/.61);
    oval(eyeX,eyeY,18+47*(1-u),24+38*(1-u),null,ink,1,t+j);
   }
  }else{
   fade(live,()=>{
    const beam=u=>[eyeX-(eyeX+46)*u,eyeY+42*u];
    for(const side of [-1,1])brush(u=>[beam(u)[0],beam(u)[1]+side*9*sin(u*PI)],1,light,q,k);
    silk(beam,6.3,q,k);
    for(let j=0;j<4;j++)if(k>j*.24)oval(...beam(j*.24),5,12,null,light,1,-.19);
    at(eyeX,eyeY,-.16,open,()=>{
     c.scale(1,.08+.92*S((t-.19)/.51));
     path('M-57 0Q0 -57 57 0Q0 57 -57 0Z',deep,gold,2.6);
     path('M-47 0Q0 -39 47 0Q0 39 -47 0Z',light);
     oval(-6,0,19,20,deep,ink,2);
     oval(-8,0,12,17,ink);
     path('M-9 -17Q-21 0 -9 17Q2 0 -9 -17',deep);
     spark(-15,-4,.25,1.1+flash);
     for(let i=-2;i<=2;i++)at(i*17,-27+3*i*i,i*.33,.65,()=>path('M-5 0L0 -14L5 0Z',gold));
    });
   });
   spray(0,-47,82,14,a+.07);
  }
 }else if(id===2){
  const tighten=S((a+.28)/.28);
  for(let j=0;j<4;j++){
   const side=j%2?1:-1,up=j<2?-1:1,k=S((t-.22-.114*j)/.58);
   const x=side*(89-31*tighten),y=-48+up*(69-25*tighten);
   if(!front){
    at(x,y,side*up*.69,open,()=>{
     path('M-11 -19H11V20L0 13L-11 20Z','#972623',gold,1.8);
     glyph('禁',0,-4,16,light);
    });
   }else{
    for(let n=0;n<7;n++){
     const u=n/7;
     if(u>k)break;
     const h=(1-tighten)*19*sin(PI*u);
     at(x*(1-u),y+(-49-y)*u+h,side*up*.67,S((k-u)*8),()=>{
      const ry=n%2?2.4:5.1;
      oval(0,0,9,ry,null,'#201826',5.6);oval(0,0,9,ry,null,n%2?ink:light,2.4);
     });
    }
   }
  }
  if(front){
   at(0,-49,0,tighten,()=>{
    path('M-9 -4V-11A9 9 0 0 1 9 -11V-4',null,light,4);
    path('M-16 -6H16V15H-16Z',deep,gold,2);
    oval(0,2,4,4,light);path('M0 4V11',null,light,3);
   });
   spray(0,-40,63,11,a+.06,gold);
  }
 }else if(id===3){
  const k=S((a+.71)/.71);
  if(!front){
   at(0,-58,.22*(1-k),open,()=>{
    oval(0,0,89,89,'#0e335481',gold,2);
    oval(0,0,81,81,null,ink,1.2);
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
     for(let n=0;n<3;n++)fade(S((t-.083*j-.061*n)/.26),()=>{
      at(0,-74+n*6,0,1,()=>path((j>>n)&1?'M-14 0H14':'M-14 0H-3M3 0H14',null,light,3.2));
     });
     path('M-31 -75L31 -75L52 -22L22 52L-52 22Z',null,'#6ffeed55',1);
    });
   });
  }else{
   for(const side of [-1,1])at(side*62,-49,0,k,()=>{
    path('M0 -49V45M-14 -41H15',null,gold,3);
    path('M-11 -39H11V18L0 9L-11 18Z',deep,ink,1.5);
    glyph('護',0,-23,16,light);glyph('府',0,-4,16,light);
    spark(0,-49,0,1);
   });
   for(let j=0;j<2;j++)ripple(0,-4-j*11,81*k,1.7,j?ink:gold);
   spray(0,-58,86,15,a+.04,gold);
  }
 }else if(id===4){
  const colors=['#ffca59','#77ec88','#5ccfff','#ff6442','#e5a9ff'];
  const node=j=>[76*cos(j*T/5-PI/2),-63+76*sin(j*T/5-PI/2)];
  for(let j=0;j<5;j++){
   const age=a+.18*(4-j),on=S((age+.13)/.13),v=S((t-.08*j)/.31),col=colors[j];
   const [x,y]=node(j);
   if(!front){
    fade(v,()=>path('M'+node(j)+'L'+node((j+2)%5),null,col,1.4));
    mist(x,y,28,col+'bb');
   }else{
    at(x,y,0,v*(1-.41*on+.56*exp(-abs(age)*16)),()=>{
     oval(0,0,14,14,deep,col,2.5);glyph('金木水火土'[j],0,0,16,col);
    });
    fade(on*(1-S((age-.04)/.26)),()=>{
     bolt(x,y,x*(1-on),y+(-52-y)*on,3.9,col,j);
     spark(0,-52,j,2.6,col);
    });
    spray(0,-52,73,7,age+.035,col);
   }
  }
 }else if(id===5){
  const k=S((a+.88)/.82),cut=S((a+.07)/.22);
  if(!front){
   fade(live,()=>at(0,-54,t*.86,open,()=>{
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
     path('M-17 -66Q0 -71 17 -66M0 -69V-57',null,gold,2);
    });
   }));
  }else{
   fade(live,()=>{
    const y=-121+82*k;
    at(0,y,0,open,()=>{
     mist(0,0,34,'#ffc6658e');
     silk(u=>[-71+142*u,0],2.6);
     pair(()=>path('M47 -8L33 0L47 8Z',gold));
    });
    pair(()=>at(22*cut,-49+cut*23,cut*.58,open,()=>{
     path('M0 -34L31 -23L26 12L0 36L8 4L-2 -3L5 -12Z','#2a2137af',light,2);
     path('M5 -12L-2 -3L8 4L0 36',null,ink,3);
    }));
   });
   fade(k,()=>at(-37*q,-47-23*q,0,1-.33*q,()=>{
    path('M0 -25L23 -13L20 9L0 26L-20 9L-23 -13Z',deep,ink,2);
    path('M7 -21L-2 -5L-14 -8L-5 0L-9 4L0 4L-6 18L11 -2L4 -3L14 -13L2 -7Z',light);
    fade(q,()=>{oval(0,0,16,16,deep);glyph('破',0,-1,22,light)});
   }));
   spray(0,-43,78,13,a+.03);
  }
 }else if(id===6){
  const v=S((a+1.13)/1.1),heart=Y+p.y-50;
  if(!front){
   for(let j=0;j<7;j++){
    const b=j*PI/6;
    at(88*cos(b),-10-114*sin(b),PI/2-b,open*(1-.53*v)*live,()=>{
     path('M-13 0L-10 -37L0 -54L10 -37L13 0Z',wash(-54,54,light,ink,deep),light);
     path('M0 -54L0 -13L-10 -37Z',white);
    });
   }
  }else{
   for(let j=0;j<7;j++){
    const b=j*PI/6,k=S((t-.27-.081*j)/.72);
    const stream=u=>[88*cos(b+u*1.38)*(1-u),(-10-114*sin(b+u*1.38))*(1-u)+heart*u];
    silk(stream,2.3,max(q,k-.88),k,j%2?ink:gold);
    at(...stream(k),t*6,open*(1-k*.65)*live,()=>path('M0 -9L5 0L0 9L-5 0Z',light,ink));
   }
   at(0,heart,0,v*live,()=>{
    mist(0,0,55,'#46ffbdbf');
    path('M0 -24L16 -4L0 21L-16 -4Z',deep,gold,2.2);
    path('M0 -18L11 -3L0 15L-11 -3Z',ink,white);
    spark(0,-3,.07,1.47);
   });
   for(let j=0;j<12;j++)spark(49*sin(j*7),-16-120*q+11*cos(j),0,sin(q*PI),light);
  }
 }else if(id===7){
  const absorb=S((a+.71)/.31),returning=S((a+.36)/.36);
  if(!front){
   fade(open,()=>oval(-48,-48,30,57,'#a9275548',ink,2));
  }else{
   const folded=guarding?1:1-S((a+.39)/.26);
   at(-48,-48,0,open*folded,()=>{
    for(let j=-1;j<=1;j++)at(j*16,j*j*6,j*.24,.83,()=>{
     path('M-10 -40H10V38L0 29L-10 38Z','#84182e',gold,1.6);
     path('M-6 -16H5L-5 -6L6 -2L-4 15L3 11L1 23M0 -28V-9',null,light,1.7);
    });
   });
   if(!guarding)fade(live,()=>{
    silk(u=>[X+(-48-X)*u,-49-19*sin(PI*u)],3,returning,absorb,gold);
    spray(-48,-48,63,12,a+.4,gold);
    const x=-48+(X+48)*returning;
    fade(S((a+.4)/.18),()=>{
     for(let j=-1;j<=1;j++)brush(u=>[x+(-48-x)*u,-51+j*22+13*sin(u*7+j+t*9)],8,ink+'8c');
     at(x,-49,0,live,()=>{
      for(const side of [-1,1])at(22,0,side*(.18+(1-returning)*.38),1,()=>{
       c.scale(1,side);
       path('M-62 -6L-45 -16L-37 -31L-17 -29L29 -52L13 -22L39 -19L11 -7Z','#350d2aec',ink,2.6);
       path('M-28 -20L5 -21L-11 -13Z',gold);
       for(let j=0;j<4;j++)at(-48+j*14,-6,.12,1,()=>path('M-6 0H6L-3 16Z',light,ink));
      });
     });
    });
    spray(X,-49,92,17,a+.07);
   });
  }
 }
 if(front&&!guarding)mist(id===7?X:0,-49,42,light+Math.round(flash*146).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20),counterAt:index===7 ? .68 : undefined
}]));
root.PixelSanctumArt={ids,cues,route:id=>routes.get(id)};
})(window);
