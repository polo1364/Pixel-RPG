(function(root){
'use strict';
const ids=["scarlet-crimson-feather-marquis-lance", "scarlet-crimson-feather-marquis-storm", "scarlet-crimson-feather-marquis-rally", "scarlet-burning-sky-vermilion-plunge", "scarlet-burning-sky-vermilion-charge", "scarlet-burning-sky-vermilion-shield", "scarlet-burning-sky-vermilion-prison", "scarlet-burning-sky-vermilion-renewal", "nether-ghostflame-wisp-bolt", "nether-rotted-skeleton-slash", "nether-river-crow-peck", "nether-soul-eater-flame-burn", "nether-chain-bone-hound-rend", "nether-yinsha-yaksha-strike", "nether-tomb-beetle-bite"];
const cues=[
 ["赤羽穿雲","cloudquill",0.98],
 ["焰翎風暴","plumevortex",1.22],
 ["羽族戰吼","flockcry",1.09],
 ["朱雀焚空","skyblaze",1.32],
 ["焚天蓄墜","sundrop",1.46],
 ["不滅翎盾","undyingwing",1.18],
 ["天火禁域","cinderban",1.29],
 ["浴火回生","rebirthsong",1.44],
 ["幽火飛襲","wispflight",0.91],
 ["腐骨斬","rotcleaver",1.06],
 ["冥河啄擊","riverbeak",0.89],
 ["噬魂冥焰","ghostfeast",1.27],
 ["鎖魂撕咬","chaintear",1.08],
 ["陰煞夜叉戟","yinfork",1.16],
 ["墓穴噬咬","gravepincer",1.13]
];
const trimDb=[-11.4, -8.7, -5.9, -6.4, -6.0, -6.4, -7.1, -4.3, -9.0, -5.1, -5.4, -5.5, -5.8, -10.0, -5.5];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);
 if([0,1,2,3,7].includes(id))y=-[33,18,12,51,0,0,0,28][id]*advance(cues[id][2],.68,.04,.65);
 if([4,9,10,12,13,14].includes(id)){
  const distance={4:15,9:85,10:48,12:47,13:124,14:24}[id];
  const k=advance(id===4?.72:.5,id===4?.59:.5,.09,.61);
  x=-(gap-distance)*k;y=-dy*k;
  if(id===4){
   y-=69*advance(1.45,.68,-.28,.28);
   angle=-.86*advance(.55,.29,.03,.38);
  }else if(id===10){
   y-=51*advance(.89,.41,-.33,.34);
   angle=-.41*advance(.4,.3,.01,.25);
  }else if(id===14){
   const hide=advance(1.07,.28,-.25,.21);
   y+=62*hide;alpha=1-hide;
  }else y-=13*Math.sin(Math.PI*k);
  if(id===12)x+=56*advance(.02,.16,.21,.26);
 }
 if(id===8)x=-29*advance(.65,.29,-.18,.43);
 return {x,y,angle,alpha,flip};
}

function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.46,.73,.31,.55,.31,.75,.77,.48,.53,.34,.38,.67,.51,.46,.21][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y,angle,alpha}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#fff7c9','#ff5834','#901434'],['#ffe4a5','#ff722a','#961131'],['#ffe8ae','#ffaf44','#862046'],
 ['#fff4ac','#ff4625','#81103c'],['#fff6ce','#ff9722','#ac1430'],['#fffccc','#ff6d19','#941537'],
 ['#ffdc88','#ff312e','#760e2b'],['#fffec3','#ffaf38','#ac1841'],['#b6fff9','#35f7d4','#163779'],
 ['#fffbc8','#a3c572','#273649'],['#c2ebff','#619af4','#1d1639'],['#efd3ff','#ae5fff','#2b0c59'],
 ['#caeeff','#8494c7','#191e33'],['#eedaff','#aa64fc','#231742'],['#ecffbd','#80b657','#24313c']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const linger=arena.persistent?1:0;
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
  if([2,5,6,7].includes(id))fade(.64,()=>array(sx,sy,57*open,.21,t*.51));
 }
 c.translate(tx,ty);
 c.globalAlpha=max(alpha,linger*f*(front ? .61:.72));
 const v=S((a+.55)/.55),live=1-q;
 function fire(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M0 0Q-21 -6 -9 -32L-6 -19Q6 -40 -2 -58Q22 -39 10 -20L17 -28Q18 -4 0 0',wash(-58,60,'#ff324a','#ff7225','#fffabc'));
   path('M0 -2Q-9 -10 4 -30Q2 -19 9 -13Z',white);
  });
 }

 function plume(x,y,r,z,col=ink){
  at(x,y,r,z,()=>{
   path('M0 4Q-15 -6 -11 -29L-5 -28L-10 -34Q-8 -45 1 -59Q15 -37 11 -24L5 -17L11 -20Q8 -3 0 4Z',wash(-60,64,light,col,deep),col);
   path('M0 12L1 -54M0 -13L-8 -27M0 -25L8 -36M0 -5L7 -16',null,light,1.3);
  });
 }
 function bird(x,y,r,z){
  at(x,y,r,z,()=>path('M-26 -9Q-6 -9 0 -2Q12 -15 27 -11Q9 -6 0 7Q-9 -4 -26 -9',deep,light,1.2));
 }
 function ghost(x,y,b,z){
  at(x,y,b,z,()=>{
   mist(0,0,49,ink+'ad');
   path('M-4 15Q-28 3 -8 -24L-9 -10Q9 -33 0 -50Q21 -36 9 -11L19 -21Q22 14 -4 15Z',wash(-53,73,deep,ink,light));
   path('M-12 -6L-2 0L-5 4ZM12 -6L2 0L5 4Z',deep);
   path('M-6 6L0 3L6 6L0 11Z',deep);
  });
 }
 if(id===0){
  const k=S((a+.48)/.48);
  if(!front){
   for(let j=0;j<14;j++){
    const x=26+j*12*D/239,y=-85+11*sin(j*4)+(j%2?1:-1)*28*k;
    mist(x,y,27,'#ffdccb60');
    silk(u=>[x+43*u,y+5*sin(7*u+j)],1.1,0,1,'#ffccb0');
   }
  }else{
   const x=(D-56)*(1-k)-96*q;
   at(x,-48+(Y-52)*(1-k),-1.81,open*live,()=>{
    plume(0,44,0,1.55);
    silk(u=>[0,108-176*u],2.2);
    path('M0 -73L-8 -47L0 -52L8 -47Z',white);
   });
   spray(0,-49,104,18);
  }
 }else if(id===1){
  for(let j=0;j<18;j++){
   const u=j/18,b=t*8+u*18;
   if((sin(b)>0)!==front)continue;
   const r=(23+61*u)*open;
   plume(r*cos(b),-126*u+20*sin(b),1.3+.7*cos(b),(.32+.4*u)*live);
  }
  if(front)for(let j=0;j<3;j++)silk(u=>[(18+67*u)*cos(13*u+8*t+j*2.1),-131*u+8*sin(13*u+8*t)],1.7,q,open);
 }else if(id===2){
  if(!front){
   for(let j=0;j<7;j++)bird(-94+j*31,-152+abs(j-3)*12+7*sin(t*9+j),.12*(j-3),open*(.71-.08*abs(j-3)));
   for(let j=0;j<3;j++){
    const k=S((t-.29-j*.17)/.77);
    fade(1-k,()=>oval(-31,-68,13+81*k,8+62*k,null,light,2));
   }
  }else at(0,-18,0,f,()=>{
   pair(()=>path('M0 5L9 -9Q35 -4 63 -27L50 -9L54 -10Q40 9 13 7L0 20Z',deep,light,1.5));
   pair(()=>plume(8,3,1.38,.69));
   path('M0 -20L12 -8L9 6L0 15L-9 6L-12 -8Z',ink,light,2);
  });
 }else if(id===3){
  if(!front){
   const rise=S(t/.77);
   mist(D-14,Y-92,149,'#ff6525bb');
   oval(D-14,Y-91,68*rise,68*rise,'#ff6b2938',light,2);
   for(let j=0;j<14;j++){
    const x=D-72-16*j,k=S((t-.41-j*.04)/.44);
    fire(x,Y-106+10*sin(j*4+t*5),-.54,k*(.56+.37*cos(j*6.8))*live);
   }
  }else{
   for(let j=0;j<8;j++){
    const u=S((a+.99-.05*j)/.68);
    const wing=k=>[D-7-(D+72-12*j)*k,Y*(1-k)-83-(55-3*j)*sin(PI*k)+k*(j*9-19)+k*9*sin(12*k+j*.9+t*6)];
    silk(wing,3.1,q,u,j%2?ink:'#ff9814');
    plume(...wing(u),-1.92,.8*sin(PI*u)*live);
   }
   for(let j=-3;j<=3;j++)fire(19*j,1,j*.19,v*(1+.48*cos(7*j+t*5))*live);
   spray(0,-51,108,28);
  }
 }else if(id===4){
  const k=S((a+.28)/.28),x=D+movement(id,t,D,Y).x;
  if(!front){
   ripple(0,0,74*open*live,2);
   mist(x,-121+71*k,99,'#ffb021bc');
   for(let j=0;j<10;j++){
    const b=T*j/10+4*t;
    plume(x+58*cos(b),-112+39*sin(b),b+1.57,.76*open*(1-k));
   }
  }else{
   for(let j=-2;j<=2;j++)silk(u=>[x-16+15*j+u*j*3,-163+151*u],4,q,k);
   for(let j=-4;j<=4;j++)fire(j*15*(1+q),4,j*.29,k*live*(1.1-.18*abs(j)));
   spray(0,-6,139,31,a+.12);
  }
 }else if(id===5){
  if(!front){
   oval(0,-51,82*open,73*open,'#f9711419',ink,2);
   mist(0,-51,74,'#ffd24a73');
  }else pair(()=>{
   for(let j=0;j<8;j++){
    const k=S((t-j*.085)/.53),b=.19*j;
    plume(67*cos(b),-53+55*sin(b),.42-b,1.07*k,j%2?ink:'#e63829');
   }
   silk(u=>[79*sin(PI*u),-126+143*u],1.6,0,open);
  });
 }else if(id===6){
  if(!front)array(0,0,89*open,.3,-t*.32);
  for(let j=0;j<7;j++){
   const b=j*T/7-.21,x=83*cos(b),y=23*sin(b),k=S((t-.1-j*.105)/.46);
   if(front!==(y>0))continue;
   at(x,y-151*(1-k),0,k,()=>{
    silk(u=>[0,-108*u],2,0,1-q);
    fire(0,0,0,.68+.23*sin(t*8+j));
    path('M-7 -53L0 -66L7 -53L0 -38Z',deep,light);
   });
  }
  if(front)fade(f,()=>at(0,-109,0,.75,()=>{
   path('M0 -27L20 0L0 27L-20 0Z',deep,ink,2);
   c.font='bold 21px serif';c.fillStyle=light;c.fillText('禁',-10,8);
  }));
 }else if(id===7){
  if(!front){
   for(let j=-5;j<=5;j++)fire(13*j,4,j*.22,open*live*(1.2+.43*sin(j+t*6)));
   for(let j=0;j<26;j++){
    const k=(j*.618+t*.68)%1;
    spark(61*cos(9*j),-157*k,0,sin(PI*k),j%2?light:'#88ffae');
   }
  }else{
   fade(1-S((t-.85)/.5),()=>oval(0,-56,46*open,67*open,'#9b2632be',light,2));
   at(0,-25-65*q,0,v*live,()=>{
    pair(()=>{for(let j=0;j<5;j++)plume(12+j*9,3-j*4,.46+.27*j,.76)});
    path('M-6 -21H6V-6H21V6H6V21H-6V6H-21V-6H-6Z','#a1ffc1',white,2);
   });
  }
 }else if(id===8){
  if(front){
   for(let j=-1;j<=1;j++){
    const k=S((a+.63-.14*j)/.63);
    const trail=u=>[(D-42)*(1-u)-q*58+j*15*u,Y*(1-u)-50+j*21*u+j*53*sin(PI*u)+12*sin(8*u+t*4)];
    silk(trail,3,max(q,k-.49),k);
    ghost(...trail(k),-1.31+j*.38,open*live*(1-.38*abs(j)));
   }
  }
 }else if(id===9){
  if(front){
   const k=S((a+.33)/.33);
   at(D+movement(id,t,D,Y).x-29,-65,1.45-1.89*k-.43*q,open*live,()=>{
    path('M28 -5H-19L-26 -16L-48 -12L-66 -21L-97 -9L-79 -7L-84 1L-61 5L-55 1L-39 11L-19 6H28Z',wash(-20,30,light,'#99a66d',deep),light,1.5);
    for(let j=0;j<5;j++)oval(-31-j*10,-5+4*sin(4*j),3,4,deep);
    oval(28,0,6,9,light);
   });
   silk(u=>[51-112*sin(1.86*u),-151+137*u*u],5,q,k);
   for(let j=0;j<21;j++)oval(-31+62*sin(j*6.7)*q,-57+91*q*cos(j*3.4),2*q,3*q,ink);
  }
 }else if(id===10){
  if(!front){
   for(let j=0;j<3;j++)ripple(0,1,93*S((a+.7-j*.18)/.89),1.6,ink);
   for(let j=0;j<5;j++)bird(D-35-j*31,-84-37*sin(j*.7)+cos(14*t+j)*6,-.26,.51*open*live);
  }else{
   const p=movement(id,t,D,Y);
   at(D+p.x-34,Y+p.y-41,-.54,open*live,()=>{
    path('M19 -8Q-13 -16 -42 2L15 7L-14 0Z',deep,light,1.6);
   });
   for(let j=-3;j<=3;j++)silk(u=>[j*25*u,-6-86*sin(2*u)/(1+abs(j)*.39)],1.9,q,S((a+.15)/.32));
   spray(0,-28,75,23);
  }
 }else if(id===11){
  if(!front){
   pair(()=>{for(let j=1;j<=3;j++)ghost(17*j,-11,-.16*j,open*live*(1.47-.27*j));});
  }else{
   const k=S((a+.53)/.73);
   const soul=u=>[(D-43)*u,Y*u-59-56*sin(PI*u)];
   for(let j=-1;j<=1;j++)silk(u=>[soul(u)[0],soul(u)[1]+j*9*sin(u*15+t*7)],2,q,k);
   at(...soul(k),.68,open*live,()=>{
    mist(0,0,47,'#e8cbffda');
    oval(0,-12,8,9,white);
    path('M-7 -5Q-21 5 -2 35Q-3 22 7 15L8 1L5 -5Z',light,white);
   });
   ghost(D-24,Y-42,-.84,(1+.5*flash)*open*live);
  }
 }else if(id===12){
  const x=D+movement(id,t,D,Y).x;
  if(!front){
   for(let j=0;j<18;j++){
    const u=j/17;
    oval(x+11+(D-x+52)*u,Y*u-42+21*sin(PI*u)+4*sin(16*u+t*12),9,j%2?3:6,deep,light,1.4,.22*sin(j));
   }
  }else{
   fade(S((a+.26)/.24)*live,()=>{
    for(let j=0;j<17;j++){
     const b=T*j/17;
     oval(37*cos(b),-54+25*sin(b),9,j%2?4:6,deep,light,1.6,b+PI/2);
    }
    for(let j=-1;j<=1;j++)silk(u=>[x-42-62*u+9*j,-78+65*u+8*j],2.7);
    spray(0,-46,103,18);
   });
  }
 }else if(id===13){
  const k=S((a+.31)/.31);
  if(!front)for(let j=-1;j<=1;j++)silk(u=>[D-22-(D+22)*u,Y*(1-u)-64+21*j+16*u],3.4,q,k);
  else at(D-59-(D-55)*k,Y*(1-k)-53,-.14,open*live,()=>{
   path('M-50 0L-18 -11L-23 -4H121V4H-23L-18 11Z',deep,light,2);
   for(let j=0;j<7;j++)path('M'+(32+7*j)+' -4l5 8',null,ink,2);
   for(let sign of [-1,1]){
    c.save();c.scale(1,sign);
    path('M28 0Q20 -39 -31 -27L-13 -16L-14 -23Q2 -22 9 0Z',ink,light,1.6);
    silk(u=>[28+62*u,-4-35*u+7*sin(12*u+t*8)],2.3);
    c.restore();
   }
  });
 }else{
  if(!front){
   oval(0,2,67*v,18*v,'#100e1b',ink,2);
   for(let j=0;j<20;j++){
    const k=S((a+.32)/.76);
    at(94*k*cos(j*6.76),-89*sin(PI*k)*(.6+.44*sin(j*4)),j+k*6,k*live,()=>path('M-9 -6L3 -11L12 2L1 10L-11 4Z','#49363c','#c4976c'));
   }
  }else pair(()=>{
   const k=S((a+.32)/.32);
   at(25,3,.93*(1-k)-.2*k,k*live,()=>{
    path('M-10 0Q39 -34 -3 -95Q35 -81 37 -46L23 -39L32 -31L18 -21L24 -14L7 4Z',wash(-93,95,light,deep,'#18222d'),light,1.8);
    path('M1 -84Q34 -38 -2 -3L7 -30L-3 -36L10 -46Z',ink);
   });
  });
 }
 if(front&&![2,5,7].includes(id))mist(0,-49,53,light+Math.round(flash*157).toString(16).padStart(2,'0'));
 c.restore();
}

const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelVermilionArt={ids,cues,route:id=>routes.get(id)};
})(window);
