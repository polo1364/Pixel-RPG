(function(root){
'use strict';
const cues=[["護法真君","garnetwheel",1.22],["狂戰真君","fiendcleaver",1.32],["影殺真君","butterflyveil",0.92],["道法真君","cinnabarstroke",1.43],["鐵壁真君","ironbloodgate",1.36],["劍仙真君","eclipsescar",1.27],["鏈甲真君","sanguinehook",1.39],["靈智真君","dipperpulse",1.54],["雲霄真君","phoenixplume",1.18]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-9.0, -14.0, -8.8, -9.7, -11.8, -11.2, -10.1, -10.4, -10.4];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.56)/.55)*(1-S((a-.19)/.63));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(65*unit,gap*.28):Math.max(0,gap-[173,113,0,220,197,121,202,229,151][id]*unit);
 const lift=[4,43,5,23,0,7,0,26,58][id]*unit*Math.sin(Math.PI*S((a+.74)/(id===1 ? .73 : 1.34)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.29?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap+4*unit?-1:1,frame,sword};
}
const palette=[
 ['#ffedbf','#fc3655','#5b152f'],['#ffdc75','#ff3825','#480c21'],['#ffcada','#fa2460','#380e3e'],
 ['#ffe7aa','#f6473a','#601023'],['#ffdb8b','#ff4b32','#351626'],['#ffe7ce','#ff3153','#500c2b'],
 ['#ffc4ad','#ef2245','#370f24'],['#ffe7e1','#fd4b85','#370f48'],['#fff6c8','#ff4647','#6e1631']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration;
 const open=S(t/.29),flash=exp(-abs(a)*12);

 const alpha=open*(1-S((a-.55)/.34));if(!alpha)return;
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
  c.fillStyle=wash(0,arena.height,'#180b20ed','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const gold='#ffc86d',red='#ff2646';
 const charge=S(t/(duration-.29)),cut=S((a+.22)/.37),fall=S((a+.02)/.27);
 const tail=1-S((a-.11)/.43),flow=S((a-.065)/.58);
 // Track the actual caster through dashes, jumps and changes in viewport.
 const hx=arena.px-tx,hy=arena.py-ty+4;
 c.translate(0,-56);
 function disc(x,y,r,fill,col,w=1){oval(x,y,r,r,fill,col,w)}
 function bead(x,y,r){
  mist(x,y,r*3.4,red+'dd');
  disc(x,y,r,red,light,1.2);
  disc(x-r*.23,y-r*.27,r*.37,white);
 }
 function butterfly(x,y,k,b){
  at(x,y,b,k,()=>pair(()=>{
   c.scale(.25+.75*abs(cos(t*17+x*.02)),1);
   path('M0 0Q13 -22 29 -20Q27 -4 10 1Q21 10 13 18Q4 14 0 0Z',wash(-18,37,light,ink,deep),light);
   path('M1 0L20 -13L8 -1L12 11Z',deep);
  }));
 }
 function plume(x,y,k,b){
  at(x,y,b,k,()=>{
   path('M0 0Q-38 -2 -72 -31L-46 -26L-58 -37Q-11 -34 0 0Z',wash(-35,35,light,ink,deep),light);
   path('M0 0Q-21 -21 -59 -30',null,gold,1.5);
  });
 }
 function scar(line,w){
  silk(line,w,0,cut);
  brush(line,w*.31,white,max(0,cut-.36),cut);
 }
 const hook=u=>[hx+45+(-hx-45+26*(cut-.5))*u,hy*(1-u)-27*sin(PI*u)*(1.4-flow)+(-42+74*cut)*u];
 const stars=[[66,-70],[62,-30],[24,-17],[0,-47],[-41,-32],[-75,-5],[-130,-13]];
 if(!front){
  switch(id){
   case 0:
    at(0,0,t*.8,charge*tail,()=>{
     for(let j=0;j<8;j++)at(0,0,j*T/8,1,()=>path('M-4 -64L0 -80L4 -64Z','#7fffe1'));
     disc(0,0,60,null,'#75ffdc',1.5);
    });break;
   case 1:
    for(let j=0;j<9;j++)at(-80+19*j,48,.23,tail*S((a+.54-j*.05)/.28)*(.71+.29*sin(t*17+j)),()=>{
     path('M-17 0Q-22 -29 -5 -54L-7 -27Q13 -46 0 -89Q34 -42 14 0Z',wash(-89,89,'#fa181a00',ink,gold));
    });break;
   case 2:
    fade(tail,()=>{for(let j=0;j<3;j++)brush(v=>[-213+287*v,-20+18*j+17*sin(6*v+j)],3,ink,0,cut)});break;
   case 3:
    at(0,0,-.15,charge*tail,()=>{
     disc(0,0,65,deep+'88',gold,1.5);
     for(let j=0;j<16;j++)at(0,0,T*j/16,1,()=>path('M0 -61V-52',null,light,2));
    });break;
   case 4:
    fade(tail,()=>pair(()=>{
     path('M56 51V-87L63 -101L70 -85V51Z',deep,gold);
     path('M62 43V-76',null,ink,3);
    }));break;
   case 5:
    at(-24,-32,0,charge*tail,()=>{
     disc(0,0,68,wash(-68,136,'#ff7053',ink,deep),gold);
     path('M-68 0A68 68 0 0 0 68 0L-68 0Z','#43062086');
     for(let j=0;j<4;j++)brush(u=>[-83+173*u,20+j*9+5*sin(7*u+t+j)],3,deep);
    });break;
   case 6:
    fade(tail,()=>{for(let j=0;j<4;j++)brush(u=>[79*cos(3.2*u+j*.11),64*sin(3.2*u+j*.11)],1.3,ink,0,cut)});break;
   case 7:
    at(0,0,-.27,charge*tail,()=>{
     oval(0,0,83,55,null,'#e7bcff',1.5);
     oval(0,0,49,78,null,ink,1.5,1.06);
     for(let j=0;j<18;j++)spark(82*cos(j*T/18),55*sin(j*T/18),0,.48);
    });break;
   case 8:
    fade(tail,()=>{for(let j=0;j<4;j++)brush(u=>[-228+320*u,-19-j*11+26*sin(7*u+t)],5,ink+'97',0,charge)});break;
  }
 }else{
  fade(tail,()=>{
   switch(id){
   case 0:{
    const wheel=u=>[-133+213*u,-60*sin(PI*u)+25*u];
    silk(wheel,6,0,.27+.73*cut);
    at(-118+176*cut,-27*sin(PI*cut)+20*cut,t*7,.26+.43*charge+.31*cut,()=>{
     for(const b of [0,PI])at(0,0,b,1,()=>{
      path('M-42 -15Q-5 -76 53 -12Q11 -32 -9 -7L-1 -18Z',wash(-44,36,light,ink,deep),gold,2);
      path('M-9 -7L0 -22L8 -6L1 3Z','#59dabb',light);
     });
     bead(0,0,9);
    });break;
   }
   case 1:{
    const line=u=>[-80+167*u,-106+173*u+39*sin(u*PI)];
    scar(line,17);
    at(-49+92*cut,-43+82*cut,-1.28+2.02*cut,.33+.52*charge+.15*cut,()=>{
     path('M-120 -6H-49V6H-120Z',deep,gold,2);
     path('M-57 -18Q-7 -3 62 -39Q37 22 -55 19L-36 8Z',wash(-33,52,gold,ink,deep),light,2);
     path('M-57 17Q29 25 62 -39Q30 8 -57 9Z',white);
     for(let j=0;j<3;j++)at(-32+j*20,-9-j*j*2,0,1,()=>path('M0 0L-6 -19L11 -2Z',gold));
    });break;
   }
   case 2:{
    scar(u=>[-126+226*u,44-102*u+16*sin(u*PI)],6);
    at(-97+155*cut,48-83*cut,-.4,1,()=>{
     path('M-34 0Q-21 -17 49 -6Q20 8 -34 5Z',ink,white,1.3);
     path('M-54 0H-28L-22 -14L-20 15L-28 5H-54Z',deep,gold);
    });
    if(a>-.18)for(let j=0;j<3;j++)butterfly(-27+38*j,-17+23*sin(j*5+t*7),.5+.27*j,j-1);
    break;
   }
   case 3:{
    fade(charge,()=>{c.fillStyle=light;c.font='bold 70px serif';c.textAlign='center';c.fillText('煞',0,18)});
    scar(u=>[-80+172*u,-50+120*u-17*sin(u*PI)],11);
    at(-55+114*cut,-50+79*cut,.62,.86,()=>{
     path('M-5 -93H5V-26H-5Z',deep,gold,2);
     path('M-7 -26Q-19 -14 0 10Q17 -9 7 -26Z',wash(-26,33,light,ink,deep),gold);
    });break;
   }
   case 4:{
    const y=-57+87*cut;
    at(0,y,0,charge,()=>{
     path('M-56 -52H56V-10L-56 17Z',wash(-52,69,deep,ink,deep),gold,2);
     path('M-56 17L56 -10V-20L-56 6Z',white,gold);
     for(let j=-2;j<=2;j++)disc(21*j,-37,4,gold);
     path('M0 -43L18 -25L0 -9L-18 -25Z',deep,light);
     bead(0,-25,6);
    });
    if(a>0)ripple(0,47,fall*91,2);break;
   }
   case 5:{
    const moon=u=>[-143+244*u,30-70*u+16*sin(u*PI)];
    scar(moon,7);
    at(-93+173*cut,17-39*cut,-.24,charge,()=>{
     path('M0 0Q-48 15 -129 6V-3Z',wash(-4,16,light,ink,deep),white,1.3);
     path('M-114 -21L-133 0H-169V6H-133L-114 21L-121 0Z',deep,gold);
     bead(-124,1,4);
    });break;
   }
   case 6:{
    scar(u=>[69*sin(PI*(u-.28))-51,-84+158*u],9);
    at(...hook(1),-1.9+3.2*cut,.42+.46*charge,()=>{
     path('M-17 -42Q62 -33 52 60Q39 12 -16 -14Z',wash(-42,102,light,ink,deep),gold,2);
     path('M-16 -14Q36 6 52 60Q33 18 -13 -1Z',light);
     path('M-9 -37H1V48H-9Z',deep,gold,2);
    });break;
   }
   case 7:{
    for(let j=0;j<stars.length;j++){
     const [x,y]=stars[j];
     fade(S((t-.11*j)/.25),()=>{
      if(j){const [l,h]=stars[j-1];path('M'+l+' '+h+'L'+x+' '+y,null,light,2)}
      spark(x,y,.18,1.15,gold);
     });
    }
    at(0,0,.66-1.14*cut,.45+.55*charge,()=>{
     path('M-89 41L-37 -6L-14 1L41 -37L18 0L82 -16L3 23L-12 14Z',wash(-30,70,light,ink,deep),white,1.8);
     bead(0,0,8);
    });break;
   }
   case 8:{
    const x=-85+138*cut,y=-60+86*cut;
    at(x,y,-.99+1.53*cut,.19+.47*charge+.34*cut,()=>{
     for(let j=0;j<8;j++)plume(0,0,1.49-.075*j,.23*j-.43);
     path('M-51 3Q-9 -31 36 2Q-17 -10 -31 21Z',gold,light);
    });
    scar(u=>[-109+205*u,-101+143*u+37*sin(PI*u)],9);break;
   }
   }
  });
  if(id===6)fade(1-S((a-.44)/.19),()=>{
   for(let j=0;j<20;j++){
    const [x,y]=hook(j/20),[l,b]=hook((j+1)/20);
    oval(x,y,2+Math.hypot(l-x,b-y)*.59,j%2?1.8:4,deep,j%2?light:gold,1.4,Math.atan2(b-y,l-x));
   }
  });
  mist(0,0,56*flash,light+'fc');spark(0,0,.3,3.1*flash);
  spray(0,0,85,11,a+.031,gold);
  // The trail returns to the caster after the cut. It is not a second hit.
  if(a>.065){
   const curve=u=>{
    const arc=sin(PI*u),wave=sin(T*u);
    if(id===6&&u<.85)return hook(1-u/.85);
    if(id===6)return [hx+45*(1-u)/.15,hy];
    if(id===7){
     const path=[[0,0],...stars.slice(2),[hx,hy]],p=u*(path.length-1),k=min(path.length-2,Math.floor(p));
     return path[k].map((v,j)=>v+(path[k+1][j]-v)*(p-k));
    }
    const height=[-69,23,-56,-47,49,-12,0,0,-62][id];
    const twist=[11,-31,24,36,0,0,0,0,39][id];
    return [hx*u+twist*arc*wave,hy*u+height*arc+twist*wave];
   };
   const end=1-S((a-.54)/.25);
   fade(end,()=>{
    silk(curve,id===4?8:4.6,max(0,flow-.64),flow,red);
    for(let j=0;j<4;j++){
     const u=flow-j*.097;if(u<0)continue;
     const [x,y]=curve(u);
     if(id===2)butterfly(x,y,.64-j*.09,-.45+.44*j);
     else if(id===8)plume(x,y,.44-.06*j,PI+.53*sin(u*7));
     else if(id===7)spark(x,y,t*3,1.2-j*.2);
     else if(id===1)at(x,y,.58*sin(j*2+t*18),1-j*.13,()=>{
      path('M0 7Q-14 3 -5 -15L-3 -6Q5 -17 2 -24Q16 2 0 7Z',wash(-24,31,red,gold),light);
     });
     else if(id===3)at(x,y,-.86,1-j*.14,()=>{
      path('M0 -14Q-15 6 0 9Q15 6 0 -14Z',deep,gold);
      disc(-1,3,3,ink);
     });
     else if(id===5) spark(x,y,.19,1.3-j*.22);
     else bead(x,y,6-j*1.25);
    }
   });
   const pulse=sin(PI*S((a-.47)/.42));
   mist(hx,hy,56*pulse,'#ffd563d9');
   fade(pulse,()=>{
    ripple(hx,hy+28,37*pulse,1.6,gold);
    for(let j=-1;j<=1;j++)spark(hx+j*18,hy+9-34*S((a-.49)/.32)+9*abs(j),0,.91,gold);
   });
  }
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/xue-sha-zhan/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelXueshaArt={route:key=>routes.get(key)};
})(window);
