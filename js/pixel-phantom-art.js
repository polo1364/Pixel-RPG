(function(root){
'use strict';
function caster(c,id,t,gap,dy,unit){
 const S=PixelSpiritArt.smoothStep;
 if(id===2){
  const vanish=S((t-.21)/.18)-S((t-.83)/.26);
  c.translate(-46*unit*vanish,-29*unit*vanish);
  c.globalAlpha*=1-.84*vanish;
 }
 if(id===8){
  const rush=S((t-.44)/.55)-S((t-1.06)/.72);
  c.translate((38*unit-gap)*rush,-dy*rush);
 }
 if(id===10)c.translate(-14*unit*S(t/.6)*(1-S((t-1)/.48)),2*unit*Math.sin(65*t)*S(t/.45)*(1-S((t-1)/.5)));
}
const cues=[
 ['靈體衝擊','spiritrush',.82],['殘念干擾','intrusion',1.04],['虛影閃避','phase',.92],
 ['怨氣侵蝕','blight',1.22],['怨魂纏身','entangle',1.04],['怨念回流','undertow',1.24],
 ['怒魂重擊','wrathfist',.91],['怒意累積','seethe',1.34],['暴怒衝擊','onslaught',.97],
 ['恐懼凝視','terror',.93],['驚魂尖嘯','shriek',1.02],['噩夢侵襲','nightmare',1.16],
 ['絕望降臨','descent',1.31],['靈魂崩解','unravel',1.08],['無盡哀嚎','lament',1.38]
];
const pigments=[
 ['#b5ffff','#0d8ba7'],['#d4e3ff','#5557ba'],['#aefff5','#14869b'],
 ['#a1fbc1','#147952'],['#84ffdc','#106a6a'],['#a5ffe9','#12848c'],
 ['#ffd484','#ac231b'],['#ffb363','#be2613'],['#ff8f5e','#b91527'],
 ['#f4baff','#8235ce'],['#e1cbff','#6e44d3'],['#df9eff','#6624aa'],
 ['#b4befc','#313771'],['#b2f1ff','#546eaf'],['#dfddff','#5f58b6']
];
// Tint the actual actor silhouettes once. The shards and afterimages use the same feet as the sprites.
const shades=new Map();
function shadeOf(actors,who,tint){
 const [art,im]=actors[who];
 if(!art||!im?.naturalWidth)return null;
 const key=art.file+tint;
 if(!shades.has(key)){
  const canvas=document.createElement('canvas'),k=102/art.bounds.height;
  canvas.width=320;canvas.height=272;
  const ctx=canvas.getContext('2d');ctx.scale(2,2);
  ctx.drawImage(im,80-art.foot.x*k,120-art.foot.y*k,im.width*k,im.height*k);
  ctx.globalCompositeOperation='source-atop';ctx.fillStyle=tint;ctx.fillRect(0,0,160,136);
  if(shades.size>=64)shades.delete(shades.keys().next().value);
  shades.set(key,canvas);
 }
 return shades.get(key);
}
function paint(c,id,t,front,arena){
 const [gold,shade]=pigments[id],age=t-cues[id][2];
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {array,glow,stroke,point}=PixelSpiritArt.tools(c,gold,shade);
 const grow=S(t/.42),alpha=grow*(1-S((age-.32)/.94));
 const hit=exp(-abs(age)*11),hold=S((age-.14)/.31)*(arena.persistent?1:1-S((t-2.43)/.38));
 const {tx:x,ty:y,sx,sy,actors}=arena,gap=sx-x,dy=sy-y;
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
  if(id!==8)array(sx,sy,60*grow,.24,t*.52);
  if(![2,5,7,10,12].includes(id))array(x,y,65+9*hit,.22,-t*.53);
 }
 c.translate(x,y);
 
 const dark='#111327',ice='#edffff';
 function alphaAt(a,fn){
  c.save();c.globalAlpha*=max(0,min(1,a));fn();c.restore();
 }
 function soul(X,Y,size,a,who='foe',color=gold+'a8'){
  const img=shadeOf(actors,who,color);
  if(img)alphaAt(a,()=>at(X,Y,0,size,()=>c.drawImage(img,-80,-120,160,136)));
 }
 function silk(curve,lo,hi,w,opacity=1){
  alphaAt(opacity,()=>{
   sweep(curve,lo,hi,w,shade+'a5');
   sweep(curve,lo,hi,w*.29,gold+'c9');
  });
 }
 function sparks(X,Y,n,r){
  for(let j=0;j<n;j++){
   const f=(t*.76+j*.618)%1;
   const a=j*2.4+f*.57;
   const u=X+r*cos(a)*(.56+.44*f),v=Y+sin(a)*r*.31-71*f;
   alphaAt(sin(f*PI),()=>{halo(u,v,7,shade+'ad');line(u,v,u+2*sin(a),v-4-j%5,1.4,gold)});
  }
 }
 function wail(X,Y,a,s){
  at(X,Y,a,s,()=>{
   halo(0,-4,43,shade+'ac');
   soul(0,36,.78,.91,'foe','#8a8af980');
   path('M-11 -8Q-14 -26 0 -27Q14 -24 12 -8L3 12L-5 9Z',dark);
   pair(()=>path('M3 -14Q10 -22 10 -14L4 -10Z',ice));
   ellipse(0,-1,3,7,0,gold,1.4);
  });
 }
 if(id===0){
  // The spirit leaves its still body, hits shoulder first, then scatters.
  const f=S((t-.16)/.72),X=gap-(gap+21)*f,Y=dy*(1-f)-34*sin(f*PI);
  if(!front){
   for(let j=0;j<5;j++){
    const curve=u=>[gap-(gap+21)*u,dy*(1-u)-50-34*sin(u*PI)+14*(j-2)+11*sin(u*9+j+t*4)];
    silk(curve,max(0,f-.94),f,4.3,.77);
   }
   for(let j=4;j>=0;j--)soul(X+j*19,Y,1.17-j*.08,.93-j*.19);
   sparks(X,-33,16,59);
  }else{
   const q=S((age+.08)/.48);
   alphaAt(1-q,()=>ellipse(X+15,-52+Y,11+30*q,55+28*q,.28,gold,2));
   burst(33,0,-47,110,age+.05);
  }
 }else if(id===1){
  // Broken, phase-shifted impressions of the victim's own head.
  const f=S(t/.7),z=sin(33*t);
  if(!front){
   for(let j=-2;j<=2;j++){
    if(!j)continue;
    const X=j*(21+5*z)*f;
    alphaAt(.57,()=>{
     c.save();c.beginPath();c.rect(X-40,-151,80,76);c.clip();
     soul(X,-16+6*cos(t*17+j),1,.88,'hero',j<0?'#86faffbd':'#c396ffcc');c.restore();
    });
   }
  }else{
   for(let j=0;j<10;j++){
    const y=-110+j*5,x=34*sin(j*6.6+t*19);
    alphaAt(.61,()=>line(x-24,y,x+24,y,1,j%2?gold:'#76fff2'));
   }
   for(let j=0;j<3;j++){
    const q=(t+j/3)%1;
    alphaAt(sin(q*PI),()=>ellipse(0,-85,78-52*q,21-14*q,(j-1)*.36,gold,1.3));
   }
  }
 }else if(id===2){
  if(!front){
   const f=S((t-.21)/.47);
   for(let j=0;j<5;j++){
    const u=j/4*f;
    soul(gap-(gap-103)*u,dy*(1-u)-47*sin(u*PI),1,.22+.12*j);
    silk(v=>[gap-(gap-103)*v,dy*(1-v)-42-47*sin(v*PI)+j*7],0,f,1.4,.46);
   }
   const q=S((t-.61)/.32);
   soul(109-89*q,-7,1,.88*q);
  }else{
   for(let j=0;j<3;j++)silk(u=>[124-199*u, -128+124*u+17*j+15*sin(PI*u)],S((age-.02)/.39),S((t-.67)/.26),3);
   burst(15,0,-42,74);
  }
 }else if(id===3){
  const f=S(t/1.22);
  if(!front){
   for(let j=0;j<20;j++){
    const u=(j*.617+t*.46)%1;
    const X=sin(2.4*j+u)*52*f,Y=-119*u*f;
    halo(X,Y,34,'#28b36171');orb(X,Y,3+10*(1-u),'#0c302ab3');
   }
  }else{
   c.save();c.beginPath();c.rect(-65,-104*f,130,110);c.clip();
   soul(0,0,.98,.56,'hero','#052c25ef');
   for(let k=0;k<11;k++){
    const x=28*cos(k*4);
    silk(u=>[x+6*sin(11*u+k),-96*u],0,f*(.54+.46*abs(sin(k))),1.15,.71);
   }
   c.restore();
   for(let j=0;j<18;j++){
    const u=(t*.9+j*.721)%1;
    const x=(j%2?1:-1)*(23+47*u),y=-90*f*(j%7)/7-33*u;
    alphaAt(1-u,()=>{orb(x,y,4,dark);point(x,y,3)});
   }
  }
 }else if(id===4){
  for(let j=0;j<3;j++){
   const a=t*3.3+j*T/3,r=89-47*S(t/1.04);
   if(front!==(sin(a)>0))continue;
   const ribbon=u=>[r*cos(a-u*3.5),-95+j*27+42*u+15*sin(a-u*3.5)];
   silk(ribbon,0,1,8);
   const [X,Y]=ribbon(0);
   soul(X,Y+25,.57,.88,'foe','#4affcb77');
   silk(u=>[X+23*sin(u*5+a),Y+6+44*u],0,1,4,.76);
  }
 }else if(id===5){
  const leave=S(t/.53),back=S((t-.53)/.8);
  if(!front){
   soul(9,-18,1,.59*(1-back),'hero');
   for(let k=-1;k<=1;k++){
    const curve=u=>[gap*u,dy*u-56+sin(u*PI)*(k*53-28)+6*sin(u*9+t*7)];
    silk(curve,1-leave,1,2.4,.56);
    for(let j=0;j<4;j++){
     const q=S((t-.43-.08*j-.05*k)/.79);
     if(!q)continue;
     const [X,Y]=curve(q);
     halo(X,Y,19,'#78ffdccf');point(X,Y,9);
     silk(curve,max(0,q-.25),q,4);
    }
   }
   halo(gap,dy-53,77,'#61ffe3'+Math.round(195*back).toString(16).padStart(2,'0'));
  }else{
   alphaAt(1-back,()=>burst(21,0,-53,73,t-.49));
   alphaAt(back,()=>ellipse(gap,dy-55,84-38*back,67-24*back,0,gold,2));
  }
 }else if(id===6){
  const f=S((t-.39)/.52);
  if(!front)at(51-6*f,-123+44*f,.35,grow,()=>{
   for(let j=-2;j<=2;j++)silk(u=>[j*19+u*37,-115*u],0,1,5);
   path('M-42 -9L-33 -39L-12 -75L-11 -42L4 -59L7 -86L20 -51L40 -72L36 -37L56 -60L44 -12L54 8L32 37L-32 35L-53 14Z','#762335',gold,2);
   for(let j=0;j<4;j++)at(-33+j*22,7+3*abs(1-j),0,1,()=>{
    path('M-12 -24L7 -28L12 -17L10 16L5 24L-10 21Z','#c44124',gold,1.6);
    line(-7,12,7,10,1,ivory);path("M-6 -13L4 -17L8 -6L0 -9L-6 -1Z","#ffac50");
   });
   path('M-53 -10Q-41 -39 8 -26L0 -3L-34 4Z','#ef7034',gold,2);
  });else{
   burst(32,0,-16,121,age+.08);
   const q=S((age+.08)/.32);
   alphaAt(1-q,()=>ellipse(0,-5,108*q,26*q,0,ice,3));
  }
 }else if(id===7){
  const f=S(t/1.34);
  if(!front){
   halo(gap,dy-48,109,'#ff3e16ad');
   for(let j=0;j<18;j++){
    const a=j*2.4,u=(t*.87+j*.43)%1;
    const curve=q=>[gap+cos(a+q)*97*(1-q),dy-51+sin(a+q)*85*(1-q)];
    silk(curve,max(0,u-.26),u,2+3*f);
    point(...curve(u),6);
   }
   for(let j=0;j<3;j++){
    const z=S((t-.16-.36*j)/.44);
    if(z>0)alphaAt(.69*z,()=>ellipse(gap,dy-51,50+10*j,47+10*j,0,gold,1.2));
   }
  }else{
   soul(gap,dy,1,.62*f,'foe','#ff3304bf');sparks(gap,dy-28,23,63);
   const q=S((t-1.13)/.21);
   silk(u=>[gap*(1-u),dy*(1-u)-48-19*sin(u*PI)],S(age/.37),q,10);
   burst(20,0,-49,92);
  }
 }else if(id===8){
  const f=S((t-.44)/.55);
  if(!front){
   for(let j=0;j<7;j++)silk(u=>[gap+5-(gap-5)*u,dy*(1-u)-58+(j-3)*13+7*sin(u*9+j+t*10)],max(0,f-.98),f,3+j%3);
   for(let j=1;j<6;j++)soul(gap-(gap-38)*f+j*gap*.121,dy*(1-f),1.13,.59-.1*j,'foe','#ff3515ce');
  }else{
   const q=S((age+.09)/.47);
   pair(()=>silk(u=>[-75*u,-53-96*u+34*u*u],0,q,5,1-q));
   burst(37,0,-44,131,age+.07);
  }
 }else if(id===9){
  const f=S((t-.24)/.69),small=S((age-.17)/.62);
  c.globalAlpha=max(alpha,.86*hold);
  if(!front)at(0,-119,.02*sin(t*3),grow*(1-.47*small),()=>{
   halo(0,0,85,'#ae36eeac');c.scale(1,.07+.93*f);
   pair(()=>{
    path('M0 -32Q50 -35 102 -57L60 -20L92 -23L59 9L0 34Z','#391852',gold,1.6);
    for(let j=0;j<4;j++)path('M'+(42+j*8)+' -19l19 -17',null,gold,1.6);
   });
   path('M-78 0Q0 -67 78 0Q0 65 -78 0Z','#d498eb',ice,1.5);
   orb(0,0,30,'#68217f');ellipse(0,0,25,25,0,gold,2);
   for(let j=0;j<20;j++)at(0,0,j*T/20,1,()=>line(0,-18,0,-26,1.1,gold));
   path('M0 -25Q20 0 0 25Q-20 0 0 -25',dark,gold);point(6,-11,9);
  });else if(small<1)pair(()=>alphaAt(.5*(1-small),()=>line(0,-117,32*f,-45,1,gold)));
 }else if(id===10){
  const f=S(t/.51);
  if(!front)at(gap-69,dy-81,-.18,f,()=>{
   halo(0,0,71,'#8052f4b6');
   path('M-13 -33Q-36 -7 -21 24L-1 47L33 17L48 -23Q23 -60 -13 -33','#442863',gold);
   path('M-22 -4Q-10 -34 8 -4Q21 24 -8 38Q-26 34 -22 -4Z',dark,ice,2);
   path('M-17 -15L-3 -25L21 -20L0 -9Z',ice);
   for(let j=0;j<4;j++)path('M'+(-19+j*6)+' -3l2 9 3 -10Z',gold);
  });else for(let j=0;j<5;j++){
   const u=S((t-.22-j*.106)/.83),X=gap-83-(gap-42)*u;
   alphaAt(1-S((t-1.04-j*.106)/.28),()=>{
    silk(v=>[X-32*sin(PI*v),dy*(1-u)-71+23*u+(v-.5)*(22+131*u)+3*sin(60*v+27*t)],0,1,4);
   });
  }
 }else if(id===11){
  // Shadows climb up behind the victim. Fingers close in from both temples.
  const f=S((t-.17)/.99);
  if(!front){
   at(0,-46-57*f,0,grow,()=>{
    path('M-92 82Q-83 -17 -47 -6Q-78 -26 -68 -64Q-53 -25 -31 -39Q0 -55 31 -39Q58 -21 68 -64Q78 -26 47 -6Q87 -7 92 82Q4 14 -92 82','#180e2b',shade,2);
    pair(()=>{
     path('M7 -6Q35 -8 44 -23Q37 3 7 -6','#fa7fd7',gold);
     point(29,-11,6);
    });
   });
  }else pair(()=>at(91-31*f,-48,0,grow,()=>{
   for(let k=0;k<4;k++)silk(u=>[7*k-31*u*f-21*u*u,-69+14*k-11*sin(u*PI)+14*u*u],0,1,5,.84);
   path('M10 -59Q45 -17 2 49L-9 22Q14 -19 -6 -43Z','#26143c',shade);
  }));
 }else if(id===12){
  const f=S((t-.16)/1.15);
  if(!front){
   at(0,-193+99*f,0,grow,()=>{
    path('M-111 9Q-90 -73 -14 -59Q92 -84 111 3L88 40L76 8L59 51L27 8L9 66L-9 13L-36 42L-56 8L-77 54L-84 11Z','#121526',shade,1.4);
    for(let j=-4;j<=4;j++){
     const X=j*21;
     silk(u=>[X+7*sin(u*7+t+j),-17+u*(87+15*sin(j*8))],0,1,8,.44);
    }
    pair(()=>path('M11 -8Q42 -35 66 -14Q38 -22 11 -8','#a7acd7'));
   });
   for(let j=-3;j<=3;j++)soul(j*28,-86+93*f+15*sin(j*11),.67,.39,'hero','#101127ff');
  }else{
   c.save();c.beginPath();c.rect(-60,-120,120,122*f);c.clip();
   soul(0,0,.98,.59,'hero','#070819f3');c.restore();
   for(let j=-4;j<=4;j++){
    const u=(t*.79+.618*j+4)%1;
    line(j*22,-142+152*u,j*22,-135+152*u,.9,gold+'bf');
   }
  }
 }else if(id===13){
  const up=S(t/.81),f=S((age+.21)/.73);
  if(front){
   const im=shadeOf(actors,'hero','#9bfdffc9');
   if(im)
   for(let i=0;i<9;i++)for(let j=0;j<11;j++){
    const X=(i-4)*11,Y=-105+10*j,a=2.4*i+9.2*j;
    const dx=X*.98+48*cos(a),dy=43*sin(a)-28;
    at(30*up+X+dx*f,-48*up+Y+dy*f,1.7*f*sin(a),1-f*.47,()=>{
     c.drawImage(im,(X+80)*2,(120+Y)*2,22,20,0,0,11,10);
    });
   }
   burst(36,21,-96,99,age+.11);
  }else{
   halo(27,-91,88,'#80fbffab');sparks(30,-74,22,59);
  }
 }else if(id===14){
  for(let j=0;j<7;j++){
   const a=j*T/7+.56*t;
   if(front!==(sin(a)>.59))continue;
   const u=(t*.71+j*.29)%1,X=79*cos(a),Y=-58+sin(a)*40-34*u;
   wail(X,Y,cos(a)*.31,.74+.18*sin(t*7+j));
   for(let k=0;k<3;k++){
    const f=(u+k/3)%1;
    alphaAt(.86*(1-f),()=>ellipse(X,Y+18*f,8+21*f,4+10*f,0,gold,1.3));
   }
  }
 }
 if(front&&id!==12){c.globalAlpha=hit*.51;halo(0,-48,53,gold+'ed');point(0,-48,hit*15)}
 c.restore();
}

const trimDb=[-5.9, -4.8, -6.6, -3.4, -4.2, -3.3, -3.3, -3.7, -4.8, -2.3, -7.0, -4.3, -1.6, -5.5, -3.3];
const ids=['dungeon-01','dungeon-02','dungeon-03','dungeon-04','dungeon-05'];
const routes=new Map(cues.map(([,sound,hit],index)=>[
 ids[Math.floor(index/3)]+'-0'+(index%3+1),
 {index,sound:'dungeon_'+sound,hit,trim:10**(trimDb[index]/20),paint,caster}
]));
root.PixelPhantomArt={paint,caster,cues,trimDb,route:id=>routes.get(id)};
})(window);
