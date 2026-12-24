(function(root){
'use strict';
const ids=["region-normal-16-skill","region-normal-17-skill","region-normal-18-skill","region-normal-19-skill","region-normal-20-skill","region-normal-21-skill","region-normal-22-skill","region-normal-23-skill","region-normal-24-skill","region-normal-25-skill","region-normal-26-skill","region-normal-27-skill","region-normal-28-skill","region-normal-29-skill","region-normal-30-skill"];
const cues=[
 ["霧隱毒箭","fogthorn",1.08],
 ["黑風獵殺","nightpack",0.96],
 ["影蝕刃","eclipseedge",1.12],
 ["亡骨詛咒","hexrelic",1.29],
 ["深淵吸髓","marrowtide",1.16],
 ["鉗甲反擊","pincerlock",1.32],
 ["破城弩矢","breachbolt",0.99],
 ["巨岩震擊","cragquake",1.18],
 ["冥火箭","ghostwick",1.21],
 ["煉獄撕咬","hellmaw",1.03],
 ["鬼影絕殺","specterfall",1.25],
 ["冥骨復起","bonerise",1.48],
 ["熔核重擊","magmafist",1.14],
 ["雷尾掃蕩","voltwhip",1.09],
 ["幻矢散射","prismfan",1.27]
];
const trimDb=[-5.0, -9.2, -5.0, -4.2, -10.5, -7.2, -8.7, -7.2, -8.2, -9.3, -4.8, -2.9, -6.5, -8.3, -5.7];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);

 if(id===0)alpha=1-.82*advance(1,.45,-.45,.42);
 if(id===1){
  const k=advance(.58,.7,.23,.52);
  x=-(gap+56)*k;y=-dy*k-34*Math.sin(k*Math.PI);angle=.24*Math.sin(6*k);
 }
 if(id===2){x=-(gap-77)*advance(.64,.51,.09,.42);angle=.32*advance(.93,.38,-.41,.34)}
 if(id===4)y=-26*advance(.96,.46,.21,.5)+6*Math.sin(17*t);
 if(id===5)x=17*advance(.48,.16,-.23,.17);
 if(id===6)x=27*advance(.31,.07,-.18,.4);
 if(id===7)y=-21*advance(.89,.54,-.28,.32);
 if(id===9||id===12){
  const k=advance(.59,.55,.18,.5);
  x=-(gap-(id===9?68:125))*k;y=-dy*k-19*Math.sin(k*Math.PI);
  angle=id===9 ? .27*Math.sin(9*a)*k : -.18*k;
 }
 if(id===10){
  const k=advance(.84,.46,.19,.36);
  alpha=1-advance(1.2,.29,-.4,.21)-advance(.11,.13,.5,.2);
  x=-(gap-29)*k;y=-dy*k-85*advance(.8,.37,-.26,.26);angle=-.34*k;
 }
 if(id===11){alpha=1-advance(1.46,.31,-.43,.58);y=35*(1-alpha)}
 if(id===13){angle=-.23*advance(.41,.37,.08,.33);x=-32*advance(.47,.39,.1,.39)}
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.51,.5,.47,.81,.61,.3,.31,.67,.82,.47,.34,.61,.45,.46,.69][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my,persistent){
 if(persistent&&id===5)return;
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#f2ffd2','#91fa50','#133e38'],['#ffe6b7','#ed5941','#180f2b'],['#ffdbfe','#d259ff','#221042'],
 ['#ffefce','#a7e572','#283537'],['#ffe6d3','#ea2e64','#460d33'],['#fff6c5','#ff9945','#47212a'],
 ['#ffebc2','#ffb143','#48343a'],['#fff0bd','#d59957','#412d33'],['#cffffc','#22efd9','#183274'],
 ['#ffe396','#ff4814','#600e1e'],['#ede2ff','#8988ff','#21163c'],['#e5ffea','#67ffb9','#13474d'],
 ['#fff5ad','#ff6b13','#62182a'],['#ffffc0','#a396ff','#25205b'],['#e1ffff','#6fcaff','#433392']
];
function paint(c,id,t,front,arena){
 const guarding=id===5&&arena.persistent;
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const linger=arena.persistent?1:0;
 const alpha=open*(1-S((a-.21)/.78));
 const [light,ink,deep]=palette[id];
 const {array}=PixelSpiritArt.tools(c,light,deep);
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
  if([3,11].includes(id))fade(.64,()=>array(sx,sy,57*open,.21,t*.51));
 }
 c.translate(tx,ty);
 c.globalAlpha=max(alpha,linger*f*(front ? .61:.72));
 const live=1-q;

 const gold='#ffc97c',ivory='#fff1d0';
 function glyph(mark,x,y,size,col){
  c.font='bold '+size+'px serif';c.textAlign='center';c.fillStyle=col;
  c.fillText(mark,x,y+size*.34);
 }
 function bone(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M-4 -17Q-14 -23 -7 -27Q-3 -29 0 -24Q9 -32 10 -22L4 -17V17Q14 23 7 27Q3 29 0 24Q-11 32 -10 22L-4 17Z',wash(-27,54,ivory,'#928575',ivory),light,1);
  });
 }
 const p=movement(id,t,D,Y);
 function apparition(x,y){
  const [art,img]=arena.actors.foe;
  if(!art||!img)return;
  if(root.PixelBattleMotion.sprite(c,art.id,2,x,y,102))return;
  if(!img.complete||!img.naturalWidth)return;
  const scale=102/art.bounds.height;
  c.drawImage(img,x-art.foot.x*scale,y-art.foot.y*scale,img.width*scale,img.height*scale);
 }
 function echo(delay,opacity){
  const z=movement(id,t-delay,D,Y);
  fade(opacity,()=>apparition(D+z.x,Y+z.y));
 }
 function rock(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M-17 -8L-5 -19L12 -15L20 3L8 17L-13 12Z',wash(-19,36,'#c4ab81','#72584c','#382735'),light,1.4);
   path('M-17 -8L1 -4L12 -15L-5 -19Z','#eac993');
   path('M1 -4L8 17L20 3L12 -15Z','#493842');
   path('M-9 -11L1 -4L-2 4L7 12',null,ink,2);
  });
 }

 function flame(x,y,r,s){
  at(x,y,r,s,()=>{
   path('M0 4Q-21 1 -10 -25L-6 -15Q4 -29 -1 -44Q18 -25 9 -14L15 -19Q18 1 0 4',wash(-42,46,deep,ink,light),ink);
   path('M-2 2Q-10 -2 3 -21Q0 -9 7 -11Q11 -1 -2 2',white);
  });
 }
 function skull(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M-13 12L-22 6Q-32 -26 0 -27Q31 -26 22 6L13 12L10 23H-10Z',wash(-26,50,white,'#d6c9b1','#856977'),deep,2);
   pair(()=>{
    path('M3 0L18 -8Q22 10 6 8Z',deep);
    oval(10,2,3,2,ink);
    path('M4 15V23M9 15V21',null,deep,1.5);
   });
   path('M0 6L4 13H-4ZM-9 -24L-3 -18L-7 -17L0 -8L-3 -16L1 -18Z',deep);
  });
 }
 function dart(x,y,r,z){
  at(x,y,r,z,()=>{
   path('M6 0H71',null,deep,5);path('M6 0H73',null,light,2);
   path('M56 0L67 -6H81L73 0L81 6H67Z',ink,light);
   path('M0 0L23 -8L17 0L23 8Z',ink,white,1.4);
   path('M0 0L23 -8L17 0Z',light);
  });
 }
 const X=arena.px-tx;
 if(id===0){
  const k=S((a+.51)/.51),line=u=>[(D-43)*(1-u),Y*(1-u)-54-14*sin(PI*u)];
  if(!front){
   for(let j=0;j<7;j++)fade(live*.64,()=>mist(D-20-j*26,-53+19*sin(j*4+t*5),63,'#a0dfc7b8'));
  }else{
   fade(live*S(t/.27),()=>{
    for(let j=-1;j<=1;j++)brush(u=>[D-66-u*152,-60+j*18+10*sin(9*u+5*t+j)],4,'#daffde55');
    silk(line,2.7,max(0,k-.49),k);
    fade(.22+.78*S(k*3),()=>dart(...line(k),.23-.46*k,1.12));
   });
   fade(S((a+.07)/.16),()=>{
    for(let j=0;j<8;j++){
     const u=(max(0,a)*.88+j*.618)%1;
     const x=31*sin(j*8+u),y=-21-u*62;
     fade(sin(PI*u),()=>{oval(x,y,3+j%4,3+j%4,'#377338c9',ink);oval(x-1,y-2,1,1,white)});
    }
    at(-35,-69,0,.82,()=>{oval(0,0,15,15,deep,ink);glyph('毒',0,0,19,light)});
   });
  }
 }else if(id===1){
  const k=S((a+.58)/.7),x=D+p.x,y=Y+p.y-48;
  if(!front){
   for(let i=1;i<=3;i++)fade(live,()=>echo(i*.063,.48-i*.1));
  }
  fade(live*k,()=>{
   for(let j=0;j<3;j++){
    const b=j*2.094+17*t;
    if((sin(b)>0)!==front)continue;
    const gust=u=>[x-46+u*(D-x+62),y+39*sin(b-6*u)+34*u];
    brush(gust,13,'#120e24ec');brush(gust,2,'#967887');
    brush(u=>{const [x,y]=gust(u);return [x,y-7]},1.1,ink);
   }
   if(front)at(x-12,y-16,-.12,1,()=>pair(()=>{
    path('M3 1Q13 -9 25 -6L12 2Z','#f52910',gold);
   }));
  });
 }else if(id===2){
  const turn=S((a+.47)/.52);
  if(!front)at(0,-63,0,turn*(1-q),()=>{
   oval(0,0,61,61,'#0e091dea',ink,2);
   oval(0,0,47,47,null,'#9e77bf');
   for(let j=0;j<12;j++)at(0,0,j*T/12+t,1,()=>path('M0 -59L5 -46L0 -50L-5 -46Z',light));
  });
  else fade(live,()=>{
   at(0,-59,-2.45+3.05*turn,open*(1-q*.84),()=>{
    path('M-64 30Q-34 -64 68 -21Q-7 -31 -64 30Z',wash(-43,75,light,ink,deep),white,1.5);
    path('M55 -23L87 -11M57 -38L49 -9',null,gold,5);
    path('M-64 30Q-24 -44 51 -23',null,white,2);
   });
   for(let j=0;j<13;j++){
    const b=j*2.4+turn+q*1.9,r=(80+j%4*6)*(1-q);
    at(r*cos(b),-59+r*sin(b),b,(.5+q)*open,()=>path('M-16 0L6 -4L14 0L3 3Z',deep,ink));
   }
  });
 }else if(id===3){
  const k=S((a+.78)/.71);
  if(!front)for(let j=0;j<6;j++){
   const b=j*T/6+1.8*k+t*.3;
   bone(63*cos(b)*k,-66+65*sin(b)*k,b,k*live*.88);
  }
  else{
   fade(live,()=>at(0,-68,0,k,()=>{
    skull(0,-17+17*k,0,1.39);
    pair(()=>at((1-live)*31,16+q*25,q*.74,1,()=>path('M0 -3H39L53 0L39 4H0Z',light,deep)));
    path('M-19 14L-14 30H14L19 14L9 21H-9Z',ivory,deep,2);
   }));
   fade(S((a+.12)/.16),()=>at(-42,-73+3*sin(t*4),-.12,.86,()=>{
    path('M-13 -24H13V26L0 17L-13 26Z',deep,ink);
    glyph('咒',0,-5,21,light);path('M-7 7L0 13L7 7',null,ink,2);
   }));
  }
 }else if(id===4){
  const k=S((a+.64)/.24),suck=S((a+.4)/.73);
  if(!front){
   for(let i=0;i<5;i++)oval(D,-66,61-i*9,50-i*7,'#24092255',ink,1,t+i);
  }else fade(live,()=>{
   at(0,-56,0,k,()=>pair(()=>path('M8 -20L22 -29Q23 0 8 14Q13 -7 8 -20',ivory,ink,1.8)));
   for(let i=-1;i<=1;i++){
    const vein=u=>[(D-21)*u,-51+(Y+p.y)*u+sin(PI*u)*(46*i+12*sin(8*u-t*9))];
    silk(vein,2.6,0,k);
    for(let j=0;j<3;j++){
     const u=(suck+j/3)%1;if(u>k)continue;
     at(...vein(u),-.3,k*sin(PI*u),()=>path('M-10 0Q7 -11 8 0Q7 10 -10 0',ink,light));
    }
   }
  });
 }else if(id===5){
  const snap=S((a+.3)/.3),reach=guarding?0:S((a+.43)/.37)-S((a-.09)/.44);
  if(!front)oval(0,-48,71,61,'#4f254269',gold,1.7);
  else{
   if(!guarding)fade(live,()=>{
    const incoming=S((a+.62)/.19);
    silk(u=>[X+(-56-X)*u,-51-21*sin(PI*u)],3,snap,incoming,'#fffbea');
    spray(-56,-50,72,17,a+.43);
    spray(X,-48,86,17,a+.04);
   });
   for(const side of [-1,1]){
    const x=-46+(X+62)*reach,y=-50+side*(30-10*reach);
    if(reach>0)brush(u=>[-38+(x+38)*u,-50+side*(27+22*sin(PI*u))],5,'#ffac4b80');
    at(x,y,-side*(.15+.26*reach),open,()=>{
     c.scale(1,side);
     path('M19 -8Q34 16 4 24Q-34 28 -52 -7L-31 1L-29 -3L-19 5L-16 0L1 4Z',wash(-8,34,gold,'#b64b22',deep),light,2);
     at(6,0,.87*(S((a+.5)/.19)-snap),1,()=>path('M11 10L-6 1L-23 -3L-27 -8L-44 -7Q-19 -31 10 -12Z',ink,ivory,1.8));
     oval(10,5,7,7,deep,gold,2);oval(10,5,3,3,light);
    });
   }
  }
 }else if(id===6){
  const k=S((a+.31)/.35),x=D-57-(D-24)*k;
  if(!front){
   at(D-49,-50,0,open*live,()=>{
    pair(()=>path('M0 -50L14 -45L29 -10L12 0L29 10L14 45L0 50L9 10L6 0L9 -10Z',deep,gold,2));
    path('M0 -48L45 0L0 48',null,light,1.8);
   });
   for(let j=0;j<12;j++){
    const i=j%3-1,row=Math.floor(j/3);
    at(i*(29+46*q)-48*q+(row%2)*12,-11-21*row-48*sin(PI*q)*sin(j)+25*q,q*(j-5),open*live,()=>{
     path('M-14 -10H13V9H-14Z',wash(-10,20,'#c5a987','#574555'),gold);
     path('M-13 -9H11L6 -5H-12Z',ivory);
    });
   }
  }else fade(live,()=>{
   at(x,-53,0,S((a+.61)/.31),()=>{
    path('M22 -6H116L133 -18L131 0L133 18L116 6H22Z',wash(-10,20,light,'#7e412d',gold),light,2);
    path('M0 0L43 -19L32 0L43 19Z',deep,gold,2);path('M0 0L43 -19L32 0Z',ivory);
    for(let j=0;j<4;j++)path('M'+(47+7*j)+' -7v14',null,deep,3);
    if(k>0)for(let j=-1;j<=1;j++)silk(u=>[45+136*u,j*(7+16*u)],2,0,k);
   });
   spray(0,-51,117,23,a+.05);
  });
 }else if(id===7){
  const k=S((a+.53)/.53);
  if(!front){
   for(let j=0;j<3;j++)fade(live,()=>ripple(0,-4,108*S((a+.09-j*.09)/.5),3-j));
   pair(()=>{for(let i=0;i<3;i++){
    const rise=S((a+.145-.07*i)/.19);
    at(28+i*26,1,.26+.17*i,rise*live,()=>path('M-17 0L-12 -49L4 -77L17 -39L15 0Z',wash(-73,74,light,'#936c4e',deep),gold,1.6));
   }});
  }else{
   at(0,-135+111*k*k,.22*k,open*live*1.93,()=>{rock(0,0,0,1);glyph('震',0,-1,14,deep)});
   for(let j=0;j<16;j++)rock(100*sin(j*4)*q,-8-(52+j*4)*sin(PI*q),j+t*6,.52*live*k);
  }
 }else if(id===8){
  const k=S((a+.82)/.82),arc=u=>[(D-39)*(1-u),-56+Y*(1-u)-95*sin(PI*u)];
  if(!front)fade(k,()=>mist(0,-20,59,'#2672ffc9'));
  else{
   fade(live,()=>{
    silk(arc,3.5,max(q,k-.59),k);
    at(...arc(k),1.04-2.17*k,open,()=>{dart(0,0,0,.89);flame(19,1,1.57,.92)});
    for(let j=0;j<6;j++){const u=k-.071*j;if(u>0)flame(...arc(u),.45,.74-.1*j)}
   });
   fade(S((a+.1)/.17),()=>{
    for(let j=-2;j<=2;j++)flame(j*15,-5-6*cos(t*8+j),.2*sin(j+t*9),.8+.36*cos(j*4+t*7)+live*.47);
   });
  }
 }else if(id===9){
  const bite=S((a+.31)/.31),drag=S(a/.32);
  if(!front)mist(0,-51,87,'#ff3805aa');
  else fade(live,()=>at(-23*drag,-52+21*drag,-.28-.37*drag,S((a+.68)/.33),()=>{
   for(const side of [-1,1])at(48,0,side*(.58*(1-bite)+.05),1,()=>{
    c.scale(1,side);
    path('M-110 4Q-106 -46 -6 -37L12 -12L-33 -20L-71 -15Z',wash(-44,47,ink,deep,'#221322'),gold,2);
    for(let j=0;j<6;j++){
     const x=-96+15*j;
     flame(x,-24,1.04,.55+.32*sin(j+t*8));
     at(x,-13-2*j,.19,1,()=>path(j===1||j===5?'M-8 0L8 -4Q8 18 -4 33Z':'M-6 -2L7 -3L-2 17Z',ivory,ink,1.5));
    }
   });
  }));
 }else if(id===10){
  if(!front)pair(()=>{
   const u=S((a+.96)/.43);
   fade(u*live*.68,()=>at(91-u*41,-8,-.36,1,()=>{
    apparition(0,0);
    mist(0,-50,65,'#5952ffd6');
   }));
  });
  else{
   for(const side of [-1,1]){
    const age=a+(side<0?.45:.26);
    silk(u=>[side*(99-154*u),-86+61*u+11*sin(u*PI)],4,S(age/.42),S((age+.19)/.19));
   }
   fade(live,()=>at(0,-121+94*S((a+.26)/.26),.06,S((a+.4)/.25),()=>{
    path('M0 22L-12 -61L-6 -77H6L12 -61Z',wash(-70,91,deep,ink,light),white,2);
    path('M0 22L-2 -75L10 -62Z',white);
    path('M-23 -84L0 -74L23 -84L11 -66H-11Z',deep,light);
   }));
   spray(0,-10,82,15,a+.03);
  }
 }else if(id===11){
  const k=S((a+1.09)/.82);
  if(!front){
   for(let j=-2;j<=2;j++)flame(j*27,-5,0,open*(.48+.33*sin(j+t*6)));
  }else{
   fade(1-S((a+.1)/.47),()=>at(0,-5,0,open,()=>{
    pair(()=>{
     for(let j=0;j<3;j++){
      const u=S((a+1.24-j*.19)/.54);
      bone(72-j*12+(j*7-64)*u,-6-(14+j*20)*u,4.6*(1-u)+.3+j*.15,.58);
     }
     for(let j=0;j<4;j++)at(0,-58+j*5,0,k,()=>path('M0 0Q27 -4 17 4L6 8L15 2Z',ivory));
    });
    skull(0,-18-65*k,4.2*(1-k),.87);
    if(k>.95)pair(()=>flame(8,-80,.32,.52));
   }));
   fade(S((a+.04)/.34),()=>pair(()=>flame(44,-38+7*sin(t*4),.4,.68)));
   spray(0,-60,96,22,a+.1);
  }
 }else if(id===12){
  const k=S((a+.43)/.43);
  if(!front){
   for(let j=0;j<17;j++){
    const u=S((a+.04)/.69);
    flame(106*u*sin(j*7),-44-91*sin(PI*u)*abs(cos(j))+u*72,j,live*u*1.72);
   }
  }else fade(live,()=>at((D-67)*(1-k)+18*k,-54-23*sin(PI*k),-.16+q*.56,open,()=>{
   for(let j=-1;j<=1;j++)flame(55,j*21,1.57,k*1.58);
   path('M-21 -39L32 -33L59 -22L47 28L-9 38L-31 9Z',deep,ink,3);
   for(let j=0;j<4;j++)rock(-29,-33+j*21,.31,.65);
   rock(-6,24,.6,.92);
   for(let j=0;j<7;j++){
    const r=j*T/7;
    at(8+24*cos(r),24*sin(r),r,1,()=>path('M-7 -7L9 -12L17 0L6 12L-7 6Z','#41242a',ink,2));
   }
   mist(8,0,39,'#ff4302ff');oval(8,0,18,18,ink,light,2);
   path('M-4 1L10 -15L20 1L7 15Z',white);spark(8,0,t,2);
  }));
 }else if(id===13){
  const k=S((a+.46)/.51),reach=D+p.x-14;
  const tail=u=>[reach-(reach+34)*u*(.19+.81*k),-31+sin(PI*u)*33-(1-k)*82*u-15*k*u];
  if(front){
   fade(live,()=>{
    for(let j=0;j<=14;j++){
     const u=j/14;
     at(...tail(u),.48-.86*u,(1-u*.52)*S((a+.93)/.51),()=>{
      path('M14 -14L0 -25L-3 -14L-20 0L-7 13L13 16Z',wash(-23,39,light,ink,deep),light,1.5);
      path('M9 -9L-10 1L10 8Z',deep);
     });
    }
    for(let j=0;j<3;j++)silk(u=>{const [x,y]=tail(u);return [x,y-13*j+8*sin(u*48+t*53+j)]},1.9,0,k);
   });
   fade(S((a+.14)/.2),()=>{
    for(let j=0;j<2;j++)silk(u=>[42*cos(T*u),-15+10*sin(T*u)+5*sin(51*u+t*26+j*3)],1.8,0,1,j?ink:gold);
    spark(-36,-12,.27,1.1);
   });
  }
 }else if(id===14){
  const k=S((a+.69)/.21);
  if(!front)fade(live,()=>at(D-79,-63,0,open,()=>{
   path('M0 -71L19 0L0 71L-19 0Z','#88d8ff69',light,2);
   for(let j=-2;j<=2;j++)spark(0,24*j,.35,1,white);
   dart(79-79*k,0,0,.78);
  }));
  else for(let j=-3;j<=3;j++){
   const age=a-.029*abs(j),u=S((age+.48)/.48);
   const flight=v=>[(D-79)*(1-v)-26*v,-63+v*j*23+6*v];
   fade(k*(1-S((age-.02)/.37)),()=>{
    silk(flight,1.6,max(0,u-.53),u,j%2?ink:'#d29fff');
    at(...flight(u),Math.atan2(-j*23-6,D-53),.69,()=>{dart(0,0,0,1);spark(5,0,t,.86)});
   });
  }
 }
 if(front&&!guarding)mist(id===5?X:0,-47,40,light+Math.round(flash*162).toString(16).padStart(2,'0'));
 c.restore();
}
const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20),counterAt:index===5 ? .68 : undefined
}]));
root.PixelShadowArt={ids,cues,route:id=>routes.get(id)};
})(window);
