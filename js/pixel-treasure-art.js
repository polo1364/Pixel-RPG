(function(root){
'use strict';
function caster(c,id,t,gap,dy,unit,sx,sy){
 const S=PixelSpiritArt.smoothStep,age=t-cues[id][2];
 let dx=0,lift=0,scale=1;
 if(id===2){
  const leap=S((t-.23)/.51)-S((t-.91)/.49);
  dx=(46*unit-gap)*leap;lift=-dy*leap-33*unit*Math.sin(leap*Math.PI);scale+=16*leap/102;
 }
 if(id===3){
  const rush=S((t-.37)/.56)-S((age-.09)/.75);
  dx=23*unit*(S(t/.32)-S((t-.37)/.56))+(37*unit-gap)*rush;
  lift=-dy*rush-9*unit*Math.sin(t*21)**2*(1-S(age/.3))*S(t/.4);
 }
 if(id===5){scale+=46*(S(t/.71)-S(age/.68))/102;dx=-29*unit*(S(t/.7)-S(age/.57))}
 if(id===11)c.globalAlpha*=1-.63*(S(t/.36)-S((t-.51)/.76));
 if(id===12)dx=-36*unit*(S((t-.26)/.5)-S(age/.55));
 if(id===14)lift=-48*unit*Math.sin(Math.PI*S((t-.14)/.75));
 c.translate(dx+sx*(1-scale),lift+sy*(1-scale));c.scale(scale,scale);
}
const cues=[
 ['金幣噴射','barrage',.91],['吞金護體','gilding',1.18],['貪婪撕咬','gnash',.78],
 ['白金衝撞','platinum',.9],['貴金反射','ricochet',.92],['巨箱吞噬','devour',1.33],
 ['鑽晶風暴','cyclone',1.15],['鑽石壁壘','rampart',1.06],['折射光束','prism',.87],
 ['神藏鎮壓','vault',1.22],['萬寶神光','radiance',1.13],['神箱再生','renewal',1.27],
 ['石拳','knuckle',.81],['古甲','patina',1.04],['震地','tremor',.94]
];
const pigments=[
 ['#ffda69','#c46a19'],['#fff2a0','#c87919'],['#ffad68','#bb3021'],
 ['#efffff','#6391c6'],['#fef1aa','#64abb5'],['#a3eced','#265594'],
 ['#9eefff','#575ce4'],['#c4faff','#217ac3'],['#fbffff','#7663f9'],
 ['#ffe189','#af5213'],['#fff7b4','#ce8c2c'],['#89ffd3','#198560'],
 ['#ffe2a2','#8d5139'],['#d4e89f','#5d8064'],['#ffc870','#99502b']
];
function paint(c,id,t,front,arena){
 const [gold,shade]=pigments[id],age=t-cues[id][2];
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {array,glow,stroke,point}=PixelSpiritArt.tools(c,gold,shade);
 const grow=S(t/.42),alpha=grow*(1-S((age-.32)/.94));
 const hit=exp(-abs(age)*11),hold=S((age-.14)/.31)*(arena.persistent?1:1-S((t-2.43)/.38));
 const self=[1,4,7,11,13].includes(id),x=arena.tx,y=arena.ty;
 const {sx,sy}=arena,gap=sx-x,dy=sy-y,px=arena.px-x,py=arena.py-y;
 const ivory='#fff9da';
 function at(x,y,a,s,fn){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore();
 }
 function path(d,fill,line,w=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
 }
 function orb(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill();
 }
 function halo(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function ellipse(x,y,r,h,a,col,w=1){
  c.beginPath();c.ellipse(x,y,r,h,a,0,T);stroke(col,w);
 }
 function line(x,y,u,v,w=1,col){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);if(col)stroke(col,w);else glow(w);
 }
 function burst(n,dx,dy,r,start=age){
  const f=S(start/.58);
  if(f<=0||f>=1)return;
  c.save();c.globalAlpha*=1-f;
  for(let i=0;i<n;i++){
   const a=i*2.4,R=(.4+.6*(i%7)/6)*r*f;
   const x=dx+cos(a)*R,y=dy+sin(a)*R*.67+f*f*19;
   if(i%4===0)point(x,y,5);else line(x,y,x+6*cos(a),y+6*sin(a),1.35,i%2?ivory:gold);
  }
  c.restore();
 }
 // Tapered paths are sampled along a moving curve, so each trail follows its tip.
 function sweep(curve,begin,end,w,col){
  if(end<=begin)return;
  c.beginPath();
  for(let k=0;k<2;k++)for(let j=0;j<=32;j++){
   const f=k?1-j/32:j/32,a=begin+(end-begin)*f,[x,y]=curve(a),[u,v]=curve(a+.001);
   const d=Math.hypot(u-x,v-y)||1,b=(k?1:-1)*sin(PI*f)*w/d;
   c.lineTo(x-(v-y)*b,y+(u-x)*b);
  }
  c.fillStyle=col;c.fill();stroke(ivory,.72);
 }
 function pair(fn){
  for(const side of [-1,1]){c.save();c.scale(side,1);fn(side);c.restore()}
 }

 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=alpha;
 if(!front&&alpha>0){
  const g=c.createLinearGradient(0,0,0,arena.height);
  g.addColorStop(0,'#050c27ee');g.addColorStop(.7,'#111632b2');g.addColorStop(1,'#210f2855');
  c.fillStyle=g;c.fillRect(0,0,arena.width,arena.height);
  halo(sx,sy-46,96,gold+'50');halo(x,y-82,128,shade+'be');
  if(![2,3,14].includes(id))array(sx,sy,60*grow,.24,t*.52);
  if(!self&&![0,3,5,12,14].includes(id))array(x,y,65+9*hit,.22,-t*.53);
 }
 c.translate(x,y);
 
 function fade(k,fn){
  c.save();c.globalAlpha*=max(0,min(1,k));fn();c.restore();
 }
 function cash(X,Y,a,s){
  at(X,Y,.26*sin(a),s,()=>{
   c.scale(.24+.76*abs(cos(a)),1);
   orb(0,1,11,'#97421a');orb(0,0,10,'#ffd24d');
   ellipse(0,0,8,8,0,'#bc681c',1.4);
   path('M-3 -3H3V3H-3Z','#823b19',ivory);
   point(5,-6,4);
  });
 }
 function gem(X,Y,a,s,color='#5088ee'){
  at(X,Y,a,s,()=>{
   path('M-16 -5L-8 -14H8L16 -5L0 17Z',color,gold,1.5);
   path('M-16 -5H16L7 -14H-8Z','#e1ffffb0');
   path('M-6 -5L0 -14L6 -5L0 17Z','#dcfaffad',ivory,.8);
   path('M-16 -5L0 17L-6 -5Z','#2538918c');point(-7,-12,5);
  });
 }
 function glints(n,X,Y,r){
  for(let j=0;j<n;j++){
   const u=(j*.618+t*.83)%1,a=j*2.4+t*.31;
   point(X+cos(a)*r*(.7+.3*u),Y+r*.66*sin(a)-u*13,6*sin(u*PI));
  }
 }
 if(id===0){
  // A staggered fan originates at the open mouth.
  if(!front)halo(gap-30,dy-48,49,'#ffae29cf');
  else for(let j=0;j<16;j++){
   const f=S((t-.1-j*.041)/.57);
   if(f<=0||f>=1)continue;
   const flight=u=>[gap-24-(gap+6)*u,dy*(1-u)-48-36*sin(u*PI)+u*(32*sin(j*2.4)+5)];
   sweep(flight,max(0,f-.26),f,2,'#ffb8268a');
   cash(...flight(f),t*16+j,.79+.27*sin(j));
  }
  if(front)burst(22,0,-52,85,age+.04);
 }else if(id===1){
  c.globalAlpha=max(alpha,hold*(front ? .65:.32));
  if(!front){
   for(let i=0;i<13;i++){
    const f=S((t-.042*i)/.68),a=2.4*i+f*1.7;
    if(f<1)cash(-23+(1-f)*85*cos(a),-46+(1-f)*(69*sin(a)-18),i+t*9,1-.47*f);
   }
   halo(-20,-44,68,'#ffd445b0');
  }
  const f=S((t-.37)/.81);
  pair(()=>at(0,0,0,f,()=>{
   if(!front){
    path('M0 -133L26 -115L69 -105L69 -56Q65 -6 0 11Z','#805320',gold,2.3);
    path('M0 -125L20 -110L61 -98L58 -47L33 -29Z','#f4ac34',ivory);
   }else{
    path('M0 10Q62 1 70 -67L54 -47L47 -60L33 -17L0 1Z','#df8b23',gold,1.6);
    cash(51,-30,.1,.86);point(65,-60,7);
   }
  }));
 }else if(id===2){
  const open=S(t/.45)-S((t-.61)/.17)+.55*S((age-.09)/.29);
  if(front)fade(1-S((age-.22)/.36),()=>at(16+(gap-52)*(1-S((t-.23)/.51)),dy*(1-S((t-.23)/.51))-49,-.18,grow*.78,()=>{
   for(let side of [-1,1]){
    c.save();c.scale(1,side);c.translate(0,-16-41*open);
    path('M-58 -14Q-3 -37 58 -10L58 1Q-2 -10 -58 3Z','#982820',gold,2);
    for(let j=-3;j<=3;j++)at(j*16,-5+abs(j)*1.8,j*.035,1,()=>{
     path('M-8 0L-2 '+(abs(j)===2?29:17)+'L8 0Z',ivory,gold);
    });
    c.restore();
   }
   burst(24,0,0,84);
  }));
 }else if(id===3){
  const f=S((t-.37)/.56),X=gap+23-(gap-14)*f;
  if(!front)fade(1-S((age-.11)/.54),()=>{
   for(let j=-3;j<=3;j++)sweep(u=>[X+(gap-37)*u,dy*(1-f+f*u)-52+j*(12+u*6)-7*sin(u*PI)],0,f,j===0?7:3,'#cceeffbb');
  });else fade(1-S((age-.12)/.42),()=>{
   at(X-36,dy*(1-f)-52,0,grow,()=>{
    path('M20 -65L-27 -22L-42 0L-16 30L19 59L-7 1Z','#91c7ee8f',ivory,2);
    path('M17 -46L-8 -2L19 46L3 2Z',ivory);
    point(-37,0,13);
   });
   burst(30,0,-50,124);
  });
 }else if(id===4){
  c.globalAlpha=max(alpha,hold*(front ? .65:.29));
  if(!front){
   for(let j=-1;j<2;j++)at(-62+abs(j)*9,-58+42*j,.32*j,grow,()=>{
    path('M-7 -24L9 -18L14 17L-2 24L-12 3Z','#8ec5d0',gold,1.7);
    path('M-7 -24L9 -18L-8 10Z',ivory);
   });
  }else{
   const q=S((t-.14)/.48),r=S((t-.62)/.3);
   fade(1-S(age/.57),()=>{
    sweep(u=>[(px+27)*(1-u)-67*u,py*(1-u)-39-16*u],S((t-.6)/.23),q,3,'#ffae35');
    for(let j=-1;j<=1;j++)sweep(u=>[-68+(px+74)*u,py*u-55-(4+j*43)*u],S((age-.09)/.36),r,3,'#acf9ff');
   });
   point(-68,-55,7+13*exp(-abs(t-.62)*11));
   ellipse(0,-51,74,58,-.07,gold,1.2);
  }
 }else if(id===5){
  const f=S(t/.78),close=S((age+.07)/.34);
  if(front)fade(1-S((age-.19)/.4),()=>{
   at(gap-66,dy-68,-.11,f,()=>{
    c.scale(1,1-.84*close);
    orb(0,0,63,'#080b20');ellipse(0,0,64,64,0,gold,3);
    for(let i=0;i<5;i++)ellipse(0,0,55-i*10,44-i*9,t*3+i,shade,2);
    for(let i=0;i<14;i++)at(0,0,i*T/14,1,()=>{
     path('M-10 -61Q0 -69 10 -61L-3 -41Z',ivory,'#dda854');
    });
   });
   for(let j=-2;j<=2;j++){
    const curve=u=>[(gap-66)*u,dy*u-51-17*u+j*29*(1-u)+19*sin(7*u+j)*(1-u)];
    sweep(curve,S((t-1.16)/.36),f,2.5,'#73cedb8c');
    for(let k=0;k<3;k++){
     const u=(t*.91+.33*k+j*.11+1)%1;
     point(...curve(u),6*sin(PI*u)*(1-close));
    }
   }
   const q=S((t-.66)/.68);
   const [hero,img]=arena.actors.hero,r=90/hero.bounds.height;
   if(img?.naturalWidth)fade(.62*(1-close),()=>at((gap-76)*q,(dy-68)*q,.18*q,1-.94*q,()=>{
    c.drawImage(img,-hero.foot.x*r,-hero.foot.y*r,img.width*r,img.height*r);
   }));
  });
 }else if(id===6){
  const f=S(t/1.15);
  for(let j=0;j<30;j++){
   const u=(j/30+.67*t)%1,a=7*t+u*16+j%3*2.094;
   if(front!==(sin(a)>0))continue;
   const r=38+47*u,center=(gap-30)*(1-f);
   const curve=v=>[center+r*cos(a+v),-2-143*u+13*sin(a+v)+v*6];
   sweep(curve,-.9,0,1.6,'#64a6ff88');
   gem(...curve(0),t*5+j,.27+.45*u,j%3?'#4b90eb':'#956aeb');
  }
 }else if(id===7){
  c.globalAlpha=max(alpha,hold*(front ? .67:.41));
  for(let j=0;j<8;j++){
   const a=j*PI/4,near=sin(a)>.1;
   if(front!==near)continue;
   const f=S((t-.072*j)/.55);
   at(66*cos(a),14*sin(a),.15*cos(a),f,()=>{
    const h=near?32+12*abs(cos(a)):85-50*sin(a);
    path('M-20 0V-'+(h-22)+'L0 -'+h+'L20 -'+(h-22)+'V0Z','#2457a8ce',gold,1.5);
    path('M0 0L0 -'+h+'l18 22Z','#a4f0ffcb');
    line(-18,-h+23,19,-h+23,1,ivory);point(0,-h,6);
   });
  }
 }else if(id===8){
  const f=S((t-.34)/.32),r=S((t-.66)/.21);
  if(!front){
   halo(gap-26,dy-78,49,'#95c8ffce');gem(gap*.494,dy*.5-87,t*.41,2*grow);
  }else{
   line(gap-26,dy-78,gap-26-(gap*.506-26)*f,dy-78-(9+dy*.5)*f,3.4);
   for(let j=-2;j<=2;j++){
    const col=['#fe97c5','#ffd474','#87ffcd','#8bcaff','#c197ff'][j+2];
    line(gap*.494,dy*.5-87,gap*.494-(gap*.494+14)*r,dy*.5*(1-r)-87+r*(36+19*j),3,col);
   }
   point(gap*.494,dy*.5-87,12*f);burst(25,0,-51,91);
  }
 }else if(id===9){
  const f=S((t-.48)/.74),small=S((age-.18)/.67);
  c.globalAlpha=max(alpha,.76*hold);
  if(!front)at(0,-132+30*f-17*small,0,grow*(1-.6*small),()=>{
   halo(0,0,104,'#ffb83bbb');
   pair(()=>{
    for(let k=0;k<4;k++)at(31,5-k*6,.21*k,1,()=>{
     path('M0 0Q41 0 66 -32Q57 0 12 14Z','#c26e24',gold,1.25);
     path('M4 4Q37 3 56 -18',null,ivory,1.4);
    });
   });
   path('M-45 27V-25Q0 -53 45 -25V27Z','#a15022',gold,2);
   path('M-43 -4H43M-32 -31V25M32 -31V25M-43 20H43',null,gold,4);
   gem(0,-3,0,1.28,'#29aa93');
  });else{
   pair(()=>{
    const X=45+25*(1-f);
    for(let j=0;j<7;j++)ellipse(X,-8-j*14,5+j%2*2,9,.22*(j%2),gold,1.6);
    point(X,-8,7);
   });
   fade(1-small,()=>ellipse(0,3,92*f,17,0,gold,2.1));
  }
 }else if(id===10){
  if(!front)at(gap,dy-70,0,grow,()=>{
   halo(0,0,109,'#ffdb57ae');
   for(let j=-4;j<=4;j++){
    const a=j*.4;
    at(89*sin(a),-91*cos(a),a,S((t-.07*abs(j))/.44),()=>{
     if(j%3===0)gem(0,0,0,.75,'#27b294');
     else if(j%3===1||j%3===-1)cash(0,0,.2,1);
     else path('M-16 -7Q0 1 16 -7L10 8H-10Z','#f6a524',ivory,1.6);
    });
   }
  });else{
   const f=S((t-.57)/.56);
   for(let j=-4;j<=4;j++){
    const X=gap+89*sin(j*.4),Y=dy-70-91*cos(j*.4);
    sweep(u=>[X*(1-u),Y+(-49-Y)*u],S((age-.12)/.35),f,j?2.3:5,j%3?'#ffdd67ab':'#96ffddb8');
   }
   glints(19,0,-54,72*f);
  }
 }else if(id===11){
  const [art,im]=arena.actors.foe;
  if(front&&art&&im?.naturalWidth&&t>0&&t<1.27){
   const open=S(t/.36)-S((t-.51)/.76),b=art.bounds,r=102/b.height;
   for(let k=0;k<7;k++){
    const j=k-3,strip=b.width/7;
    c.drawImage(im,b.left+strip*k,b.top,strip,b.height,
     (b.left+strip*k-art.foot.x)*r+j*10*open,-102-Math.abs(j)*12*open,strip*r+.35,102);
   }
  }
  const f=S(t/1.27);
  if(!front){
   halo(0,-48,101,'#52ffd59e');
   pair(()=>{
    for(let k=0;k<6;k++)at(18,-28,-.29+k*.245,f,()=>{
     path('M0 0Q-19 -43 12 -105Q30 -58 0 0','#15a98b90',gold,1.5);
     path('M0 0L12 -85L12 -40Z','#ffeb91');
    });
   });
  }else{
   for(let k=0;k<14;k++){
    const u=S((t-.043*k)/.77),a=k*2.4;
    const X=(1-u)*79*cos(a),Y=-46+(1-u)*78*sin(a);
    if(u<1)gem(X,Y,a+u,.51*(1-u*.7),'#ffcf50');
   }
   glints(22,0,-57,78);
   const q=S((t-.54)/.89);
   fade(sin(PI*q),()=>{ellipse(0,-114*q,53,12,0,gold,2.3);point(0,-114*q,11)});
  }
 }else if(id===12){
  const f=S((t-.32)/.5)-S((age-.12)/.58),X=gap-33-(gap-70)*f;
  if(!front){
   for(let j=1;j<=3;j++)at(X+36*j*f,dy*(1-f)-52,-.12,.7+.1*j,()=>{
    path('M-24 -28L12 -33L29 -16L27 21L-21 27Z','#544945',gold,1.6);
    path('M-24 -28L12 -33L29 -16L-17 -9Z','#b3966c');
   });
  }else{
   at(X,dy*(1-f)-52,.11, .53+.43*f,()=>{
    path('M-26 -34L7 -43L41 -24L43 19L18 37L-30 30Z','#665037',gold,2);
    for(let j=0;j<4;j++)at(-16+abs(j-1)*4,-30+j*17,0,1,()=>{
     path('M-21 -6L-11 -10L14 -8L20 1L10 9L-17 8Z','#877053',gold,1.4);
     path('M-21 -6L-10 -10L14 -8L7 -2L-17 0Z','#d4b88b');
    });
    path('M3 -30L18 -33L32 -5L24 15H8L14 -4Z','#937556',gold,1.6);
    path('M-29 -21l10 4 -4 11 7 2',null,'#423530',1.7);
   });
   burst(30,0,-46,91);
  }
 }else if(id===13){
  c.globalAlpha=max(alpha,hold*.78);
  if(!front)array(0,-60,75,1,t*.13);
  else pair(()=>{
   const f=S((t-.19)/.85);
   at(38+49*(1-f),-70,.16,f,()=>{
    for(let j=2;j>=0;j--)at(0,j*14,0,1,()=>{
     path('M-13 -7L11 -15L27 -2L28 15L13 9L-15 18Z','#445446',gold,1.7);
     path('M-10 -4L11 -11L21 -3L-10 6Z','#8a9b73');
     orb(10,3,2,ivory);
    });
   });
   at(12,-49,-.08,S((t-.5)/.54),()=>{
    path('M-12 -9L16 -18L13 13L-12 24Z','#625740',gold,1.4);
    path('M-7 0H7V7H-2V14',null,gold,2);
   });
  });
 }else if(id===14){
  const f=S((t-.62)/.32);
  if(!front)for(let j=0;j<3;j++){
   const u=S((t-.68-j*.13)/.64);
   fade(1-u,()=>ellipse(gap,dy,(gap+115)*u,44*u,0,gold,2.7));
  }else{
   for(let k=-2;k<=2;k++){
    const curve=u=>[gap-(gap+77)*u,dy*(1-u)+9+14*k*u+6*sin(40*u+k)];
    sweep(curve,S((age-.14)/.64),f,2.5,'#dc7027');
   }
   for(let j=0;j<25;j++){
    const X=gap-(gap+73)*j/24,q=S((t-.72-j*.011)/.64);
    at(X,dy*(1-j/24)+11-69*abs(sin(j*9))*sin(q*PI),j+q*7,sin(q*PI)*(.45+j%3*.2),()=>{
     path('M-12 0L-4 -13L10 -7L9 7L-6 10Z','#986137',gold);
     path('M-12 0L-4 -13L10 -7L-1 -1Z','#dda360');
    });
   }
  }
 }
 if(front){c.globalAlpha=hit*.56;halo(0,-48,53,gold+'ed');point(0,-48,hit*16)}
 c.restore();
}

const trimDb=[-12.0, -5.6, -10.8, -9.4, -7.6, -7.5, -10.9, -5.1, -10.7, -1.7, -4.9, -3.1, -5.7, -5.6, -3.4];
const ids=['dungeon-06','dungeon-08','dungeon-09','dungeon-10','dungeon-11'];
const routes=new Map(cues.map(([,sound,hit],index)=>[
 ids[Math.floor(index/3)]+'-0'+(index%3+1),
 {index,sound:'dungeon_'+sound,hit,trim:10**(trimDb[index]/20),paint,caster}
]));
root.PixelTreasureArt={paint,caster,cues,trimDb,route:id=>routes.get(id)};
})(window);
