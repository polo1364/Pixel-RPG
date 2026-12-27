(function(root){
'use strict';
const cues=[["護體真訣","jadepanels",0.85,"guardian_aegis"],["玄武鎮界","tortoisegate",1.46,"guardian_domain"],["浴血狂意","bloodpulse",0.83,"berserker_blood"],["破天狂斬","skybreaker",1.32,"berserker_cleave"],["追影步","shadowrush",0.71,"assassin_step"],["無影絕殺","silenttriad",1.08,"assassin_execution"],["道法自然","seasonwheel",1.02,"tao_balance"],["萬法歸一","trinityscript",1.51,"tao_unity"],["不動如山","mountainstill",0.96,"bulwark_stillness"],["金剛不滅","vajrasanctum",1.39,"bulwark_immortal"],["劍意連環","swordorbit",0.79,"sword_chain"],["一劍開天","heavensplit",1.55,"sword_heaven"],["鏈式防禦","linkmantle",0.91,"chain_guard"],["鎖天反陣","skylockarray",1.18,"chain_array"]];
const trimDb=[-9.8, -8.6, -12.2, -11.1, -7.8, -6.0, -13.4, -8.5, -9.9, -8.7, -12.3, -6.0, -11.1, -10.3];
const palette=[
 ['#fff5ce','#66f6dc','#0b5254'],['#fff5c2','#50dfce','#163c55'],
 ['#ffceb1','#ff4841','#671b30'],['#fff5ab','#ff6424','#87232b'],
 ['#e7edff','#ae87ff','#3e2574'],['#ffcefb','#fd62bd','#5a1e68'],
 ['#fffcc8','#92ed83','#195c51'],['#fff1a6','#36eee5','#1b4566'],
 ['#fff5be','#aae1ba','#354c4a'],['#fffada','#ffc344','#693523'],
 ['#e1feff','#79cfff','#163a78'],['#fffde7','#89f5ff','#355299'],
 ['#ffedb6','#eca565','#663743'],['#fff9b7','#ff9072','#673340']
];
function step(id,a){
 const S=PixelSpiritArt.smoothStep;
 if(id===5)return 156*S((a+.34)/.33)+159*S((a-.08)/.18)-114*S((a-.39)/.26)-201*S((a-.76)/.37);
 return (id===3?125:id===4?68:id===11?96:0)*S((a+.39)/.38)*(1-S((a-.12)/.51));
}
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration;
 const open=S(t/.29),flash=exp(-abs(a)*12);

 const alpha=open*(arena.live?1:1-S((a-.52)/.36));if(!alpha)return;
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
  c.globalAlpha*=(id%2?1:.32)*(1-S((a-.14)/.48));
  c.fillStyle=wash(0,arena.height,'#0f0a29ed','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist([3,5,11].includes(id)?tx:sx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(sx,sy-54);
 c.globalAlpha=alpha;
const gap=-D,dy=-Y,x=step(id,a)*gap/239,rise=S((a+.76)/.45),hit=S((a+.34)/.34),end=S((a-.18)/.54);
 const dark='#11152b',gold='#ffe096',metal=wash(-42,84,light,ink,deep,dark);
 const times=id===5?[1.08,1.38,1.7]:[];
 const n=arena.value||0;
 function scalePlate(x,y,r,k){
  at(x,y,r,k,()=>{
   path('M0 -20L17 -10V10L0 20L-17 10V-10Z',deep,light,1.6);
   path('M-13 -8L0 -16L13 -8L0 0Z',ink);
   path('M0 0L0 16M0 0L-13 -8M0 0L13 -8',null,gold);
  });
 }
 function chain(X,H,Q,W,N,k){
  for(let j=0;j<=N;j++){
   const u=j/N;
   at(X+(Q-X)*u,H+(W-H)*u,Math.atan2(W-H,Q-X),k,()=>{
    oval(0,0,10,j%2?4:6,dark,ink,2.4);
    path('M-6 -2H6',null,light,1.3);
   });
  }
 }
 function sword(k){
  at(0,0,0,k,()=>{
   path('M0 -72L6 -53V1H-6V-53Z',metal,light,1.6);
   path('M0 -72V0H5V-50Z',white);
   path('M-18 -6L0 -1L18 -6L12 5H3V21H-3V5H-12Z',deep,gold,1.6);
   spark(0,0,0,.84);
  });
 }
 function bigText(txt,X,H,size,col){
  c.font='bold '+size+'px serif';c.textAlign='center';c.fillStyle=col;c.fillText(txt,X,H);
 }
 function shield(X,H,k){
  at(X,H,0,k,()=>{
   path('M0 -29L24 -19L20 10L0 32L-20 10L-24 -19Z',deep,light,2);
   path('M0 -22L17 -15L13 7L0 23Z',ink);
   spark(0,-2,.1,1.27);
  });
 }
 function ward(remaining,total){
  if(a<0)return;
  for(let j=0;j<remaining;j++){
   at(55,-(total-1)*11+j*22,0,.52,()=>shield(0,0,1));
  }
 }
 function strike(z){
  const h=t-z;
  if(h>=0&&h<.32)fade(1-S(h/.32),()=>{
   silk(u=>[42+24*sin(u*PI),-51+100*u],4);
   spray(47,0,76,10,h+.08);
  });
 }
 if(front&&(id===7||id===9)&&a<.33){
  const p=S((a+.08)/.36);
  fade(1-p,()=>pair(()=>at(41+35*p,-12-48*p,p*.71,.84,()=>{
   oval(0,0,10,11,'#431440','#dd6eff',1.6);
   path('M-5 -5L5 5M5 -5L-5 5',null,'#ff9be3',2.2);
  })));
 }
 if(front&&arena.live&&arena.since<.4&&[1,9,13].includes(id))strike(t-arena.since);
 if(id===0){
  if(!front)fade(rise*(1-end),()=>{oval(0,-7,61,66,deep+'95',light,2);ripple(0,44,79,2)});
  else{
   fade(1-end,()=>{for(let j=0;j<4;j++){
    const v=S((a+.76-j*.18)/.22);
    fade(v,()=>at(0,0,j*PI/2+.78,1,()=>{
     at(0,-81+37*v,0,1,()=>path('M-25 -12L0 -24L25 -12L17 13L0 22L-17 13Z',metal,light,2));
    }));
   }});
   fade(hit,()=>shield(49*end,-2,1.14-.58*end));
  }
 }else if(id===1){
  fade(rise*(1-end),()=>{
   if(!front){
    at(0,-38+8*hit,-.08,1,()=>{
     path('M-79 12Q-66 -69 -5 -70Q51 -70 72 -2L54 32H-65Z',wash(-71,96,ink,deep,dark),light,2);
     for(let j=-1;j<=1;j++)scalePlate(j*34,-42+11*abs(j),0,1.08);
     for(let j of [-1,1])scalePlate(j*17,-3,0,1);
     pair(()=>path('M47 4Q84 15 67 50L52 40L37 10Z',deep,ink,2));
     path('M45 15Q68 2 61 -21L77 -37L96 -35L108 -21L91 -16L106 -13L95 -6L77 -6L61 25Z',deep,gold,2);
     oval(83,-26,5,4,light);oval(84,-26,2,3,dark);
    });
   }else{
    const snake='M-82 12C-47 56 80 33 64 5S-82 -2 -76 -48Q-75 -88 -38 -88';
    path(snake,null,dark,12);path(snake,null,ink,7);path(snake,null,light,1.6);
    path('M-51 -94L-34 -104L-15 -99L-6 -91L-27 -81L-44 -80Z',deep,gold,2);
    oval(-29,-94,3,3,gold);path("M-12 -90L1 -89L6 -86M1 -89L6 -91",null,"#ff9279",1.6);
    for(let j=0;j<3;j++)ripple(0,35+j*6,68+j*14,1.3);
   }
  });
  if(front){if(arena.live){if(arena.extra)shield(-48,0,.59);ward(n,2)}}
 }else if(id===2){
  const beat=1-S(((t+.03)%.26)/.26);
  c.globalAlpha*=.25+.75*min(1,n/.75);
  if(!front)fade(rise,()=>{
   for(let j=-4;j<=4;j++){
    const h=76+23*sin(j*8+t*7)+beat*25;
    silk(u=>[j*14+11*u*sin(j+5*u+t*8),44-h*u],9-abs(j));
   }
  });
  if(front)fade(rise,()=>{
   pair(()=>silk(u=>[8+54*u,26*sin(u*PI)-12+9*sin(t*5+4*u)],2.6));
   at(0,-4,0,.71+.21*beat,()=>path('M0 24Q-38 0 -19 -15Q-7 -21 0 -9Q7 -21 19 -15Q38 0 0 24Z',deep,light,2));
   path('M-30 0H-8L-4 -10L2 11L7 0H28',null,ink,2);
  });
 }else if(id===3){
  fade(rise*(1-end),()=>{
   const b=S((a+.39)/.41);
   if(!front){
    at(gap,dy,0,b,()=>{
     path('M-26 -118L3 -61L-9 -38L15 -12L2 48L-6 9L-29 -33L-15 -61Z',ink,light,2);
     for(let j of [-1,1])silk(u=>[j*93*u,-18-66*u+9*sin(14*u)],3.1);
    });
   }else{
    at(x+23,-7,-2.26+2.03*b,.79+.2*b,()=>{
     path('M-26 -5H112V5H-26Z',deep,gold,2);
     path('M56 -49L92 -36L120 -62Q160 -6 112 61L83 36L51 43L73 5Z',metal,light,2);
     path('M120 -62Q160 -6 112 61L103 51Q142 0 120 -62Z',light);
     path('M72 -15L101 0L74 15Z',deep,gold,2);
    });
    silk(u=>[gap-88+112*sin(PI*u*.8),-115+163*u],7,0,b);
    spray(gap,dy,118,21,a+.08);
   }
  });
 }else if(id===4){
  if(!front)fade(rise*(1-end),()=>{
   for(let j=1;j<=3;j++)fade(.55-j*.1,()=>{
    c.filter='hue-rotate('+j*18+'deg) brightness(1.5)';
    root.PixelBattleMotion?.sprite(c,"shadow",j%3+1,x-38*j,54,100);
   });
  });
  if(front)fade(rise*(1-end),()=>{
   for(let j=0;j<4;j++)silk(u=>[x-157+195*u,34+5*j-13*sin(5*u+j)],2.3);
   for(let j=0;j<3;j++)at(x+25+14*j,-14,0,1,()=>path('M-8 -17L5 0L-8 17',null,light,3));
  });
 }else if(id===5){
  if(front)for(let j=0;j<3;j++){
   const h=t-times[j],v=S((h+.117)/.16);
   fade(S((h+.18)/.11)*(1-S((h-.06)/.29)),()=>at(gap,dy,[-.52,.57,1.37][j],1,()=>{
    silk(u=>[-103+204*u,-16*sin(PI*u)],j===2?8:5,0,v);
    silk(u=>[-81+160*u,13-11*sin(PI*u)],2,0,v);
    spray(0,0,91,13,h+.047);
   }));
  }
 }else if(id===6){
  fade(rise,()=>{
   for(let j=0;j<3;j++){
    const b=t*1.72+T*j/3;
    if(front!==(sin(b)>0))continue;
    const col=['#7af6ff','#a3ff7e','#ffdc84'][j];
    silk(u=>[74*cos(b-1.74+1.74*u),52*sin(b-1.74+1.74*u)-9],3,0,1,col);
    at(74*cos(b),52*sin(b)-9,b+.8,1,()=>{
     path('M-16 0Q-4 -17 20 0Q-2 18 -16 0Z',deep,col,2);
     path('M-12 0H17',null,col,1.5);
    });
   }
   if(!front)ripple(0,48,67,1,ink);
  });
 }else if(id===7){
  if(front)fade(rise,()=>{
   for(let j=-1;j<=1;j++)at(j*(66-66*hit),-32+24*abs(j)+24*hit,j*.27*(1-hit),1,()=>{
    fade(1-hit,()=>{
     path('M-16 -39H16V40L0 32L-16 40Z','#f8d594','#fffde7',2);
     bigText(['攻','守','迅'][j+1],0,5,23,'#8a2831');
     path('M-9 -23H9M-9 16H9',null,'#8a2831',2);
    });
   });
   fade(hit*(1-end),()=>{
    at(0,-9,t,1,()=>{for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>path('M-14 -53H14M-14 -59H-2M2 -59H14M-14 -65H14',null,light,2.5))});
    oval(0,-9,43,43,deep,ink,2);bigText('道',0,9,53,gold);
    spray(0,-8,89,15,a+.06);
   });
   fade(end,()=>{for(let j=0;j<n;j++)spark(49,-26+21*j,.17,.93,light)});
  });
 }else if(id===8){
  fade(rise*(1-end),()=>{
   if(!front){
    for(const [X,H,k] of [[-46,-6,.8],[43,1,.8],[0,-20,1.13]])at(X,28-H*(1-rise),0,k*rise,()=>{
     path('M-63 15L-23 -49L-18 -38L0 -99L49 -3L65 15Z',wash(-99,115,light,deep,dark),light,1.5);
     path("M0 -94L-8 -42L4 -52L-6 -22L10 -35L-2 9L35 4Z",deep,ink,1.3);
     path('M-13 -56L0 -99L23 -54L5 -68L-3 -55L-6 -64Z',light);
    });
   }else{
    for(let j=0;j<3;j++)silk(u=>[(u-.5)*178,31+j*7+4*sin(7*u+t*5)],2.2);
    for(let j=-1;j<=1;j++)at(j*43,-25-22*hit,0,.78,()=>path('M-11 0H11M0 -11V11',null,ink,5));
   }
  });
 }else if(id===9){
  if(front){
   fade(rise*(1-end),()=>{
    path('M-71 39Q-54 18 -51 -39C-43 -91 43 -91 51 -39Q54 18 71 39Z',ink+'41',light,3);
    for(let j=0;j<3;j++)ripple(0,32+j*7,60+j*8,2,ink);
    at(0,-13,0,1,()=>{
     for(let j=0;j<2;j++)at(0,0,j*PI,1,()=>{
      path('M-5 0V-34L-18 -44L-10 -21L-24 -43L0 -66L24 -43L10 -21L18 -44L5 -34V0Z',metal,gold,2);
     });
     oval(0,0,12,12,deep,light,3);spark(0,0,0,1);
    });
    spray(0,-7,88,16,a+.08);
   });
   if(arena.live)ward(n,3);
  }
 }else if(id===10){
  for(let j=0;j<n;j++){
   const b=t*1.5+j*PI/2,v=j===n-1?S(arena.recent/.24):1,f=0;
   if(front!==(sin(b)>0))continue;
   fade(v*(1-f),()=>at(65*cos(b),5+32*sin(b)+54*f,.39*cos(b)+f,1,()=>{
    sword(.74);oval(0,1,16,7,null,ink,1.5);
   }));
  }
  if(!front)fade(n?S(t/.45):0,()=>ripple(0,8,70,1.6,ink));
 }else if(id===11){
  fade(rise*(1-end),()=>{
   if(!front)at(gap,dy,0,1,()=>{
    path('M-62 50L41 -129L83 -129L-51 50Z',ink+'83',white,2);
    pair(()=>{for(let j=0;j<3;j++)at(43+19*j,-71+17*sin(j*4),0,.88,()=>{path("M-30 4Q-41 -8 -21 -7Q-16 -24 -2 -13Q13 -24 20 -7Q37 -9 35 5Q7 14 -30 4Z",deep,light,1.6);path("M-20 -1Q-9 5 1 -4Q6 -11 11 -5Q14 0 7 1",null,ink,1.8)})});
   });
   else{
    at(x+38,18,.69+1.02*(1-hit),1.5,()=>sword(1.17));
    silk(u=>[gap-72+145*u,dy+53-184*u],7,0,hit);
    for(let j=1;j<=3;j++)silk(u=>[gap-57+144*u+12*j,dy+51-185*u],1.4,0,hit);
    spray(gap,dy,114,16,a+.076);
   }
  });
 }else if(id===12){
  if(front){

   fade(rise*(1-end),()=>{
    for(let row=0;row<5;row++)for(let j=0;j<5;j++){
     const v=S((a+.38-.056*(4-j)-.038*row)/.19);
     fade(.8*v,()=>at((j-2)*19+5*(row%2),row*15-39,0,1,()=>{
      oval(0,0,11,11,null,dark,6);oval(0,0,11,11,null,ink,3);
      path('M-8 -6Q0 -14 8 -6',null,light,2);
     }));
    }
   });
   fade(end,()=>{shield(49,0,.62);chain(37,18,61,18,2,.76)});
  }
 }else if(id===13){
  fade(arena.live?(n ? .68 : 0):rise,()=>{
   if(!front){
    ripple(0,43,99,2);
    pair(()=>{path('M58 42V-74L68 -93L78 -74V42Z',metal,gold,2);chain(69,-66,0,-41,5,.89)});
   }else{
    pair(()=>chain(69,31,0,13,5,.86));
    for(let j=0;j<n;j++)spark(49,-42+17*j,0,.77);
   }
  });
  if(front&&arena.live){
   const h=arena.since,v=S(h/.14)*(1-S((h-.16)/.21));
   if(v>0)fade(min(1,4*v),()=>{
    chain(50,6,50+v*(gap-50),-13,13,.95);
    spray(gap,dy,67,11,h-.08);
   });
  }
 }
 c.restore();
}
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2];
 const dx=step(id,a)*unit*gap/239;
 const lift=[0,9,0,29,10,21,6,18,0,8,4,14,0,9][id]*unit*Math.sin(Math.PI*PixelSpiritArt.smoothStep((a+.64)/1.23));
 const frame=[3,4,5].includes(id)?(a<-.45||a>.42?0:a<-.08?2:a<.22?3:2):(a<-.6||a>.43?0:a<-.1?4:5);
 const sword=a<-.3?(a>-.46?3:0):a<-.09?4:a<.12?5:a<.31?6:0;
 return {dx,lift,frame,sword,flip:id===5&&a>.14&&a<.48?-1:1,hidden:id===5&&a>-.32&&a<.8&&Math.abs(a-.3)>.13};
}
const routes=new Map(cues.map((row,index)=>[row[3],{
 index,hit:row[2],sound:'dungeon_'+row[1],trim:10**(trimDb[index]/20),
 profession:true,heroPose:index%2||index===4?heroPose:null,paint,aim:index===13
}]));
function route(id,offensive){return routes.get(id)||root.PixelInsightArt?.route(id,offensive)}
// Persistent art reads the same counters and pools that combat consumes.
function track(player){
 const type=root.ClassUltimateSystem?.catalog[player.class];
 const base=routes.get(type?.mechanic.id)?.index;
 const insight=root.PixelInsightArt?.track(player);
 if(base==null)return insight?{draw:insight}:null;
 const starts=[],previous=[],pulses=[],last=[];
 function cue(i,part=''){
  const art=route(cues[i][3]);
  root.playSound?.(art.sound+part,{trim:art.trim});
 }
 function update(i,value,time){
  const old=previous[i]||0;
  if(value&&!old){
   starts[i]=time;
   if(i%2===0&&i!==10)cue(i);
  }
  if(i===10&&old!==value){
   if(value){last[i]=time;cue(i,'-'+value)}
   else {last[i]=time;cue(i,'-5')}
  }
  if(i%2&&old>value){
   const total=i===1?2:3;
   pulses[i]=time;
   cue(i,'-'+(1+((total-old%total)%total)));
  }
  previous[i]=value;
 }
 function draw(ctx,front,time,px,py,ex,ey,height,w,h,playing){
  const stride=insight?.(ctx,front,time,px,py,ex,ey,height,w,h,playing);
  const state=player.classCombat||{},shields=player.classShields||{};
  const hits=source=>(state.incomingReductions||[]).reduce((n,r)=>n+(r.source===source?r.hits:0),0);
  function layer(i,value,extra=false){
   if(!front)update(i,value,time);
   const age=(time-(starts[i]??time))/1000;
   const since=(time-(pulses[i]??-1e6))/1000;
   const recent=(time-(last[i]??-1e6))/1000;
   if(!value&&!extra&&since>.48&&!(i===10&&recent<.31))return;
   if(i%2&&playing.some(p=>p.dungeon===route(cues[i][3])&&time-p.start<(p.dungeon.hit+.84)*1000))return;
   const unit=Math.min(height/102,w/350,py/178);
   if(unit<=0)return;
   ctx.save();ctx.scale(unit,unit);
   (routes.get(cues[i][3]).live||paint)(ctx,i,i%2?age+2.4:age,front,{time:time/1000,px:px/unit,py:py/unit,sx:px/unit,sy:py/unit,tx:ex/unit,ty:ey/unit,width:w/unit,height:h/unit,live:true,value,extra,since,recent});
   ctx.restore();
  }
  switch(base){
   case 0:layer(0,shields.guardian_aegis||0);layer(1,hits('guardian_domain'),shields.guardian_domain>0);break;
   case 2:layer(2,Math.max(0,1-player.hp/player.maxHp));break;
   case 6:layer(6,1);layer(7,state.selfStatBuff?.actions||0);break;
   case 8:layer(9,hits('bulwark_immortal'));break;
   case 10:layer(10,state.swordStacks||0);break;
   case 12:layer(12,shields.chain_guard||0);layer(13,state.counterStance?.hits||0);break;
  }
  return stride;
 }
 return {draw};
}
root.PixelProfessionArt={route,track};
})(window);