(function(root){
'use strict';
const cues=[["護法真君","frosttrigram",1.21],["狂戰真君","glacialfault",1.18],["影殺真君","silverneedles",0.97],["道法真君","winteredict",1.43],["鐵壁真君","rimeclamp",1.33],["劍仙真君","snowplum",1.31],["鏈甲真君","polarlinks",1.39],["靈智真君","winterstars",1.52],["雲霄真君","snowsilk",1.25]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-6.0, -6.9, -7.5, -5.4, -6.4, -6.3, -4.8, -6.5, -7.4];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.56)/.55)*(1-S((a-.19)/.63));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(60*unit,gap*.26):Math.max(0,gap-[215,147,0,233,170,150,207,232,196][id]*unit);
 const lift=[0,47,7,23,0,11,0,21,61][id]*unit*Math.sin(Math.PI*S((a+.74)/(id===1 ? .73 : 1.34)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.29?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap+4*unit?-1:1,frame,sword};
}
const palette=[
 ['#eefff7','#49eccf','#07435a'],['#efffff','#40baff','#122e60'],['#fff5ff','#b599ff','#361869'],
 ['#fbffd8','#61dfff','#163063'],['#fff5d4','#79cdef','#163353'],['#fffaff','#9ed9ff','#233d83'],
 ['#e1ffff','#66eeff','#183773'],['#fff4db','#b6acff','#28225f'],['#fffaff','#9bebff','#355a99']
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
  c.fillStyle=wash(0,arena.height,'#061532df','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const gold='#ffdd96',grow=S(t/(duration-.26)),lock=S((a+.28)/.30);
 const settle=S((a-.12)/.48),power=1-settle,scale=1-.42*settle;
 c.translate(0,-52);
 function gem(x,y,b,k){
  at(x,y,b,k,()=>{
   path('M0 -30L9 -5L3 10L-8 4L-10 -7Z',wash(-30,40,white,ink,deep),light,1.1);
   path('M0 -30L0 1L-10 -7Z',light);path('M0 -30L8 -5L0 1Z',ink);path('M0 1L8 -5L3 10Z',deep);
  });
 }
 function disc(x,y,r,fill,col,w=1){oval(x,y,r,r,fill,col,w)}
 function snow(x,y,k,b){
  at(x,y,b,k,()=>{
   for(let j=0;j<6;j++)at(0,0,T*j/6,1,()=>path('M0 0V-19M-5 -14L0 -10L5 -14',null,light,1.7));
   disc(0,0,4,ink,white);
  });
 }
 function vein(nodes,u,w=1.5){
  for(let j=1;j<nodes.length;j++){
   const v=min(1,u*(nodes.length-1)-j+1);if(v<=0)break;
   const [l,h]=nodes[j-1],[x,y]=nodes[j];
   path('M'+l+' '+h+'L'+(l+(x-l)*v)+' '+(h+(y-h)*v),null,ink,w+2);
   path('M'+l+' '+h+'L'+(l+(x-l)*v)+' '+(h+(y-h)*v),null,white,w*.68);
   if(v===1)disc(x,y,2.4,white,ink);
  }
 }
 const form=S((a+.075)/.33);
 if(!front){
  fade(.24+.69*power,()=>{
   for(let j=0;j<13;j++){
    const v=(j*.311+t*.57)%1;
    spark(79*sin(j*7.12+t)+17*v,-111+166*v,j,.5*sin(PI*v),light);
   }
   mist(0,-1,89,ink+'85');
  });
 }
 fade(1-.25*settle,()=>{
  switch(id){
  case 0:{
   if(!front)fade(power,()=>{
    for(let j=0;j<3;j++)silk(v=>[-161+163*v,-14+sin(PI*v)*(-56+56*j)],3,0,lock);
   });
   else at(-128*(1-lock),-4,-.54*(1-lock),(.6+.4*lock)*grow*(1-.66*settle),()=>{
    path('M-25 -56H25L56 -25V25L25 56H-25L-56 25V-25Z',deep+'58',gold,2);
    disc(0,0,43,null,ink,3);
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
     path('M-13 -49L0 -61L13 -49L0 -37Z',deep,light);
     path('M0 -56L6 -49L0 -42L-6 -49Z',ink);
    });
    snow(0,0,1.54,.4*(1-lock));
   });
   if(front)pair(()=>vein([[0,0],[14,6],[22,2],[31,10]],form));
   break;
  }
  case 1:{
   if(!front){
    for(let j=0;j<9;j++){
     const u=S((a+.51-.058*j)/.21),x=-159+j*29;
     gem(x,39,-.34+.12*j,u*(.92+.9*abs(sin(j*11)))*power);
    }
   }else{
    fade(lock,()=>{
     ripple(0,47,39+43*power,2);
     pair(()=>{
      gem(28,37,.46,(.47+power*.94)*lock);
      vein([[14,40],[15,26],[10,16],[19,3]],form);
     });
    });
   }break;
  }
  case 2:{
   if(front)fade(S((a+.32)/.15),()=>{for(let j=0;j<3;j++){
    const p=S((a+.212)/.225),x=[-24,0,23][j]-174*(1-p),y=[-14,-1,-17][j]+(j-1)*40*(1-p);
    at(x,y,.27*(1-j)-.31,.97-.58*settle,()=>{
     fade(power,()=>brush(v=>[-120+120*v,7*sin(PI*v)],2.7,ink));
     path('M0 0L-47 -3L-58 0L-47 3Z',light,ink);
     path('M-44 0L-63 -7L-56 0L-63 7Z',ink,white);
     spark(0,0,t,.79);
    });
   }
   });
   if(front)vein([[-24,-14],[-17,-4],[0,-1],[14,-8],[23,-17]],form);
   break;
  }
  case 3:{
   if(!front)at(0,0,.3*t,lock*power,()=>{
    for(let j=0;j<6;j++)at(0,0,j*PI/3,1,()=>{
     path('M0 -16V-86M-17 -64L0 -48L17 -64',null,ink,3);
     gem(0,-64,0,.65);
    });
   });
   else at(-142*(1-lock),-38+51*lock,-.31*(1-lock)-.07,grow*scale,()=>{
    path('M-19 -52H19V51L0 43L-19 51Z',wash(-52,103,light,ink,deep),white,1.7);
    path('M-15 -47H15V39H-15Z M-9 -35H9M0 -42V-25M-9 25L0 34L9 25',null,deep,1.6);
    c.fillStyle=deep;c.font='bold 29px serif';c.textAlign='center';c.fillText('封',0,10);
   });
   break;
  }
  case 4:{
   if(!front)fade(grow*power,()=>{
    for(let j=0;j<5;j++)gem(-62+j*31,38,.24*(j-2),lock*1.64);
   });
   else pair(()=>{
    at(88-63*lock,6,0,grow*scale,()=>{
     path('M-23 -14H13L26 -26L37 -13V14L28 25L15 13H-23Z',wash(-26,51,light,deep,ink),gold,2);
     path('M-25 -13L-11 0L-25 13H-5L5 0L-5 -13Z',light,ink,1.3);
     disc(20,0,9,deep,light);gem(20,3,0,.29);
    });
    vein([[0,6],[9,-2],[15,-21]],form);
   });
   break;
  }
  case 5:{
   if(front){
    fade(power,()=>{
     const u=S((a+.28)/.37);
     silk(v=>[-172+253*v,21-80*v+25*sin(PI*v)],4,0,u);
     at(-133+209*u,28-61*u,-.38,grow,()=>{
      path('M0 0L-28 -6H-105V6H-28Z',wash(-6,12,light,ink,deep),white);
      path('M-91 -17L-97 0L-91 17L-106 4H-128V-4L-106 -4Z',gold,deep);
     });
    });
    at(2,6,0,scale,()=>{
     vein([[-54,28],[-28,13],[-10,16],[19,-3],[37,-3],[59,-36]],lock);
     vein([[-10,16],[-21,-5],[-18,-23]],form);
     for(const [j,[x,y]] of [[-28,13],[-18,-23],[20,-4],[57,-34],[43,9]].entries()){
      at(x,y,j,S((a+.15-j*.058)/.16),()=>{
       for(let k=0;k<5;k++)at(0,0,k*T/5,1,()=>oval(0,-8,5,8,light,ink));
       disc(0,0,3,gold);
      });
     }
    });
   }break;
  }
  case 6:{
   for(let j=0;j<39;j++){
    const b=j*.411+4*lock;
    if((sin(b)>0)!==front)continue;
    const x=(91-54*lock)*cos(b),y=-34+1.99*j+10*sin(b)+settle*(28-j*.68);
    const r=Math.atan2(2+4*cos(b),-18*sin(b));
    oval(x,y,10,j%2?3:6,deep,j%2?white:ink,1.9,r);
   }
   if(front)at(0,20,0,lock*scale,()=>{
    oval(0,-11,10,14,null,light,5);
    path('M-17 -11H17V11L0 23L-17 11Z',deep,ink,2);snow(0,2,.66,0);
   });break;
  }
  case 7:{
   if(!front)at(0,0,.49*t,grow*power,()=>{
    for(let j=0;j<3;j++)oval(0,0,87,37,null,j?ink:gold,1.4,j*PI/3);
   });
   else{
    const stars=[[-36,-19],[-14,-15],[-5,4],[20,-9],[31,-24],[14,16],[3,31]];
    const points=stars.map(([x,y],j)=>[x*(2.35-1.35*lock),y*(2.5-1.5*lock)+9*sin(j+t*4)*(1-lock)]);
    vein(points,grow);
    points.forEach(([x,y],j)=>fade(S((t-.1*j)/.2),()=>{
     spark(x,y,.29,.94,gold);
     snow(x,y,(.77-.43*settle)*S((a+.23-j*.04)/.18),.4*j);
    }));
   }break;
  }
  case 8:{
   for(const side of [-1,1]){
    const silkPath=v=>[-191+248*v,side*(37*sin(T*v+1.4)+6)-46*(1-v)];
    if(!front)fade(power,()=>silk(silkPath,9,0,S((a+.61)/.62)));
    else fade(lock,()=>at(0,-3,0,scale,()=>{
     c.scale(side,1);
     path('M0 0Q87 -70 65 -13Q56 10 0 0Q41 -4 54 -21Q64 -43 0 0Z',ink,white,2);
     path('M0 0Q29 12 36 52L49 41Q29 7 0 0Z',light,ink,1.6);
    }));
   }
   if(front)snow(0,-3,1.25*lock*scale,t*.4);
   break;
  }
 }
 });
 if(front){
  mist(0,0,53*flash,light+'e5');
  spray(0,0,84,11,a+.055,light);
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/han-shuang-feng-mai/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelHanshuangArt={route:key=>routes.get(key)};
})(window);
