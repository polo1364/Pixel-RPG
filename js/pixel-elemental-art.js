(function(root){
'use strict';
function caster(c,id,t,gap,dy,unit,ex,my){
 const S=PixelSpiritArt.smoothStep,age=t-cues[id][2];
 if(id===4){
  const f=speed(t)-S((age-.11)/.72);
  c.translate(-(gap-36*unit)*f,-dy*f-12*unit*Math.sin(Math.PI*speed(t)));
 }
 if(id===6)c.translate(0,12*unit*Math.sin(Math.PI*S((t-.15)/.38)));
 if(id===12)c.translate(-gap*.326*(S((t-.22)/.51)-S(age/.63)),0);
 if(id===13){
  const sink=S((t-.13)/.32),rise=S((t-.65)/.31),out=S((age-.06)/.28),home=S((age-.36)/.35);
  const h=1-sink+rise-out+home;
  c.translate(ex-(gap+54*unit)*(rise-home),my-dy*(rise-home));
  c.scale(1,h);c.translate(-ex,-my);
  c.globalAlpha*=Math.max(0,Math.min(1,h));
 }
}
const cues=[
 ['水流衝擊','torrent',.89],['潮濕侵蝕','soak',1.13],['水幕','curtain',1.02],
 ['風刃連射','gale',1.21],['疾風加速','dash',.92],['旋風牽引','draft',1.24],
 ['地脈重擊','bedrock',1.05],['岩層護甲','shale',1.08],['地脈回春','verdure',1.32],
 ['元素輪轉','cycle',1.18],['乙太爆裂','aether',1.06],['元素歸一','union',1.39],
 ['暗影斬','shadecut',.87],['影遁','vanish',1.02],['暗蝕','umbra',1.23]
];
function speed(t){return Math.min(1,Math.max(0,t/.92))**2.55}
const pigments=[
 ['#baffff','#1566b7'],['#9cf4f3','#167b90'],['#deffff','#318bea'],
 ['#d7ffed','#2c998a'],['#b5ffeb','#338879'],['#bdeedb','#317187'],
 ['#ffcc76','#93482a'],['#f3cd8e','#79613e'],['#e2ff94','#388247'],
 ['#ffe6ae','#6456c3'],['#bcaaff','#6b36db'],['#fffadf','#4a8ac7'],
 ['#e293ff','#65189d'],['#c9acff','#412574'],['#df8fed','#76268f']
];
function paint(c,id,t,front,arena){
 const [gold,shade]=pigments[id],age=t-cues[id][2];
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {array,glow,stroke,point}=PixelSpiritArt.tools(c,gold,shade);
 const grow=S(t/.42),alpha=grow*(1-S((age-.32)/.94));
 const hit=exp(-abs(age)*11),hold=S((age-.14)/.31)*(arena.persistent?1:1-S((t-2.43)/.38));
 const self=[7,8].includes(id),x=arena.tx,y=arena.ty;
 const {sx,sy}=arena,gap=sx-x,dy=sy-y;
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
  if(![4,12,13].includes(id))array(sx,sy,60*grow,.24,t*.52);
  if(!self&&![0,3,4,5,6,12,13].includes(id))array(x,y,65+9*hit,.22,-t*.53);
 }
 c.translate(x,y);

 const night='#100d24';
 function fade(a,fn){
  c.save();c.globalAlpha*=max(0,min(1,a));fn();c.restore();
 }
 function drop(X,Y,a,s){
  at(X,Y,a,s,()=>{
   path('M0 -14Q-12 4 0 5Q10 4 0 -14','#4fc8ed',gold,1.2);
   orb(-1.5,0,1.5,ivory);
  });
 }
 function chip(X,Y,a,s){
  at(X,Y,a,s,()=>{
   path('M-12 -4L-5 -13L8 -11L15 3L2 11L-10 6Z','#694633',gold,1.1);
   path('M-12 -4L-5 -13L8 -11L1 0Z','#d9a86d');
   path('M1 0L15 3L2 11Z','#99714d');
  });
 }
 if(id===0){
  const f=S((t-.16)/.76);
  if(!front)halo(gap-28,dy-54,58,'#38e5ffae');
  else{
   for(let j=-3;j<=3;j++){
    const stream=u=>[gap-23-(gap-5)*u,dy*(1-u)-52+u*5+sin(u*12-13*t+j)*13+4*j];
    sweep(stream,S((age-.02)/.47),f,j===0?11:4,j%2?'#74e8ffb8':'#187fe8cc');
   }
   for(let j=0;j<23;j++){
    const v=(t*1.74+j*.618)%1;
    if(v<f)orb(gap-23-(gap-5)*v,dy*(1-v)-50+23*sin(v*12+j),1.2+j%3,'#dcffffbd');
   }
   const q=S((age+.08)/.59);
   for(let k=0;k<24;k++){
    const a=k*2.4,r=(49+38*sin(k*6.7))*q;
    drop(cos(a)*r,-45+r*sin(a)+42*q*q,a+PI/2,sin(q*PI)*.84);
   }
   point(gap-23-(gap-5)*f,dy*(1-f)-48,14);
  }
 }else if(id===1){
  const f=S(t/1.13);
  c.globalAlpha=max(alpha,hold*(front ? .75:.43));
  if(!front){
   for(let j=0;j<4;j++){
    const u=(j*.25+t*.78)%1;
    fade(1-u,()=>ellipse(0,1,78*u,16*u,0,gold,2));
   }
   halo(0,-37,85,'#157a96a8');
  }else{
   for(let j=0;j<17;j++){
    const u=(t*(.66+j%3*.09)+j*.618)%1,X=44*sin(j*2.4);
    const Y=-114+119*u;
    fade(sin(u*PI),()=>{line(X,Y-18,X,Y,1.2,gold);drop(X,Y,0,.53+j%4*.1)});
   }
   pair(()=>{
    at(39,-34,0,f,()=>{
     path('M-9 -17L10 -25L6 -5L-4 0L7 5L-5 23L-14 16L-6 2L-14 -6Z','#126276ad',gold);
     for(let j=0;j<5;j++)orb(7+9*sin(t*3+j),-13+j*8,2+j%3,'#152a3b');
    });
   });
  }
 }else if(id===2){
  const f=S((t-.13)/.89);
  if(!front)at(0,-142,0,grow,()=>{
   ellipse(0,0,87,14,0,gold,2);
   for(let j=-10;j<=10;j++){
    const X=j*8,H=(147+11*sin(j*7+t*6))*f;
    const curve=u=>[X+5*sin(u*6+4*t+j)*u,H*u+5*cos(j)];
    sweep(curve,0,1,6,j%2?'#2984dfc9':'#42c9eacc');
   }
  });else{
   pair(()=>{for(let j=0;j<4;j++){
    const X=43+11*j;
    sweep(u=>[X+7*sin(u*7+5*t+j),-141+148*u],0,f,3,'#9defffad');
   }});
   fade(S((t-.71)/.31),()=>{ellipse(0,3,91,16,0,gold,2);burst(29,0,0,99,age+.09)});
  }
 }else if(id===3){
  for(let j=0;j<5;j++){
   const u=(t-.07-j*.144)/.63;
   if(u<=0||u>=1.4||front!==(j%2===0))continue;
   const f=S(u/1.23),X=gap-7-(gap+27)*f,Y=dy*(1-f)-54+sin(j*4)*37;
   fade(1-S((u-.98)/.37),()=>at(X,Y,(j-2)*.27,grow,()=>{
    path('M23 -46Q-52 -10 17 47Q-15 -9 23 -46','#84e7c5',ivory,1.7);
    path('M20 -35Q-8 -4 19 32Q4 1 20 -35',gold);
    for(let k=-1;k<=1;k++)sweep(v=>[3+74*v,k*18+6*sin(v*4+j)],0,1,1.3,'#baffddaf');
   }));
   burst(9,0,Y,45,t-.65-j*.144);
  }
 }else if(id===4){
  const f=speed(t),X=gap-(gap-36)*f;
  if(!front)fade(1-S((age-.03)/.38),()=>{
   const [art,im]=arena.actors.foe,r=art?102/art.bounds.height:0;
   if(r&&im?.naturalWidth)for(let k=1;k<=4;k++)fade(.46-k*.085,()=>c.drawImage(im,gap-(gap-36)*speed(t-.084*k)-art.foot.x*r,dy*(1-speed(t-.084*k))-art.foot.y*r,im.width*r,im.height*r));
   for(let j=0;j<9;j++){
    const y=-52+4*j*sin(4*j);
    sweep(u=>[X+u*(gap-32)*f,y+dy*(1-f+u*f)+sin(9*u+t*7+j)*6],0,1,1.5,'#94fbe5af');
   }
  });else{
   for(let j=0;j<3;j++){
    const u=S((t-.13-.18*j)/.4);
    fade(sin(u*PI),()=>ellipse(gap*(.816-j*.247),dy*(.816-j*.247)-46,11+10*u,39+28*u,.19,gold,2));
   }
   burst(21,0,-41,99);
  }
 }else if(id===5){
  const f=S(t/1.24);
  c.globalAlpha=max(alpha,hold*(front ? .52:.48));
  const drift=23*S((t-.18)/.74);
  for(let j=0;j<5;j++){
   // Split at the silhouette so the ribbons pass behind the upper body.
   const spin=t*4.3+j*.84,mid=front?0:PI;
   const curve=u=>{
    const a=mid+u*PI;
    const layer=(j+.5+.35*sin(spin))/5,r=26+57*layer;
    return [r*cos(a)+drift*layer,-9-133*layer+14*sin(a)+6*cos(a)];
   };
   fade(.86,()=>sweep(curve,0,1,2.3+j*.48,'#7edfc9a1'));
  }
  if(front)for(let k=0;k<13;k++){
   const u=(t*.9+k*.618)%1,a=k*2.4+u*4;
   const X=(1-u)*105*cos(a)+drift*u,Y=-22-83*u+26*sin(a);
   fade(sin(PI*u),()=>at(X,Y,a,f,()=>path('M-8 0Q0 -9 9 1Q0 8 -8 0','#78ca95',gold)));
  }
 }else if(id===6){
  const f=S((t-.23)/.82),q=S((age+.07)/.57);
  if(!front){
   for(let j=-2;j<=2;j++)sweep(u=>[gap*(1-u),dy*(1-u)+4+j*14*u+6*sin(17*u+j)],0,f,3,'#de751d');
   for(let j=-2;j<=2;j++)at(j*31,5,j*.24,S((age+.19)/.21)*(1-q*.77),()=>{
    const H=133-abs(j)*32;
    path('M-18 0L-14 -'+(H-35)+'L4 -'+H+'L19 -18L13 4Z','#754025',gold,1.6);
    path('M-12 -6L4 -'+H+'L6 -30Z','#ffb53c');
    line(3,-H+26,5,-11,2,ivory);
   });
  }else{
   for(let j=0;j<17;j++)chip(94*cos(j*2.4)*q,8-(57+41*sin(j))*sin(q*PI),j+q*6,.7*sin(q*PI));
   point(gap*(1-f),dy*(1-f),16);
  }
 }else if(id===7){
  c.globalAlpha=max(alpha,hold*(front ? .75:.4));
  if(!front)pair(()=>{
   for(let j=0;j<3;j++)chip(30+11*j,-71+22*j,j,S((t-.18*j)/.47)*1.97);
  });else pair(()=>{
   for(let j=2;j>=0;j--){
    const f=S((t-.16-j*.21)/.5);
    at(35+36*(1-f),-69+20*j,.22-j*.23,.86*f,()=>{
     path('M-12 -5L4 -19L23 -11L32 9L16 18L-8 9Z','#755439',gold,1.7);
     path('M-11 -5L5 -19L22 -11L12 -3Z','#c59e64');
     path('M-8 1L17 7L28 3M-6 7L18 14L29 8',null,'#f1bf80',1.6);
     path('M0 -11L11 -6L22 -10L14 -15Z','#86ab56');
    });
   }
  });
 }else if(id===8){
  const f=S((t-.29)/1.03);
  if(!front)pair(()=>{
   for(let j=0;j<3;j++){
    const stem=u=>[28+j*19+12*sin(4*u+j),-u*(136-j*22)];
    sweep(stem,0,f,2.7,'#5daf51');
    for(let k=1;k<=4;k++){
     const u=k*.192;
     at(...stem(u),k%2 ? .92:-1.05,S((f-u)*5),()=>{
      path('M0 0Q-15 -9 0 -32Q15 -13 0 0','#4ca353',gold);
      line(0,0,0,-26,.8,ivory);
     });
    }
   }
  });else{
   for(let k=-2;k<=2;k++)sweep(u=>[k*48*(1-u),11-7*u+4*sin(8*u+k)],0,f,2,'#a9dc63');
   for(let j=0;j<18;j++){
    const u=(j*.618+t*.7)%1;
    point(62*cos(j*2.4+u),-113*u,6*sin(u*PI));
   }
   fade(sin(PI*f),()=>ellipse(0,-98*f,53,12,0,gold,1.7));
  }
 }else if(id===9||id===11){
  // Match the four elements held by the caster: stone, water, flame, wind.
  const colors=['#e3b56b','#64deff','#ff803a','#90ffc4'];
  function element(j,X,Y,s){
   at(X,Y,0,s,()=>{
    halo(0,0,36,colors[j]+'a8');
    if(j===0)chip(0,0,.21,1.25);
    if(j===1)drop(0,9,0,1.84);
    if(j===2){
     path('M0 16Q-22 6 -10 -11L-6 0Q4 -9 0 -24Q24 -4 10 12Z','#f64512',ivory);
     path('M0 11Q-7 3 3 -6Q13 7 0 11','#ffe391');
    }
    if(j===3)for(let k=0;k<3;k++)at(0,0,k*T/3,1,()=>path('M0 0Q-31 -12 0 -23Q-15 -12 0 0','#63ffc9',ivory));
   });
  }
  if(id===9){
   const f=S((t-.14)/1.04),X=gap*(1-f);
   if(!front){
    ellipse(X,dy*(1-f)-80,72,72,0,gold,1.4);
    for(let j=0;j<4;j++){
     const a=t*3.9+j*PI/2;
     const arc=u=>[X+69*cos(a-u*1.44),dy*(1-f)-80+69*sin(a-u*1.44)];
     sweep(arc,0,1,5,colors[j]);
     element(j,...arc(0),grow);
    }
   }else for(let j=0;j<4;j++)burst(13,0,-53,70,t-.63-j*.18);
  }else{
   const f=S((t-.28)/.79),q=S((t-1.07)/.32);
   if(!front)for(let j=0;j<4;j++){
    const curve=u=>[gap-25-(gap*.485-25)*u+45*(1-u)*cos(j*PI/2),dy*(1-u*.5)-65-21*u+(1-u)*68*sin(j*PI/2)+sin(PI*u)*(j-1.5)*36];
    sweep(curve,0,f,4,colors[j]);
    element(j,...curve(f),grow*(1-f));
   }else{
    const X=gap*.515*(1-q)+25*q,Y=dy*.5*(1-q)-86+34*q;
    halo(X,Y,67,'#e9e5ff88');
    orb(X,Y,15*f,ivory);
    for(let j=0;j<4;j++)at(X,Y,j*PI/2+t*4,f,()=>path('M0 -14Q30 -12 24 -35Q48 -3 0 -14',colors[j],ivory));
    point(X,Y,24*f);burst(36,0,-48,108,age+.03);
   }
  }
 }else if(id===10){
  const f=S(t/1.06),q=S((age+.08)/.56);
  if(!front)at((gap-47)*(1-f),dy*(1-f)-73,0,grow,()=>{
   halo(0,0,105,'#773bdcd2');
   for(let j=0;j<15;j++){
    const a=j*2.4,R=33*(1-f)+q*(75+26*sin(j));
    at(R*cos(a),R*sin(a)*.77,a+PI/2+q*.52,1,()=>{
     path('M0 0L-9 -28L1 -'+(45+29*sin(j*13))+'L8 -26Z',j%2?'#712ed1':'#69c5ff',gold,1.4);
     line(0,0,0,-27,1.6,ivory);
    });
   }
   orb(0,0,24*(1-q),ivory);
  });else{
   fade(1-q,()=>ellipse(0,-67,90*q,86*q,0,gold,3));
   burst(38,0,-69,126,age+.07);
  }
 }else if(id===12){
  const f=S((t-.36)/.51);
  if(!front)halo(gap*.645,dy-57,88,'#6e1abcad');
  else{
   const cut=u=>[gap*.804*(1-u)-85*u,dy*(1-u)-131+12*u+133*u*u];
   sweep(cut,S((age-.04)/.48),f,18,night);
   sweep(u=>{const [X,Y]=cut(u);return [X,Y+11]},S((age-.02)/.42),f,4,'#af41fc');
   for(let j=0;j<17;j++){
    const q=S((age+.12)/.68);
    at(43*cos(j*2.4)*q,-52+q*79*sin(j*2.4),.9+j*.27,sin(PI*q),()=>path('M0 0L6 -26L-4 -8Z',night,gold));
   }
  }
 }else if(id===13){
  const f=S((t-.29)/.52),strike=S((t-.78)/.24);
  if(!front){
   const X=gap-(gap+54)*f;
   for(let j=0;j<4;j++)sweep(u=>[gap-(gap+54)*u,dy*(1-u)+6+j*3+9*sin(7*u+j)],S((t-.72)/.57),f,4,night);
   for(const x of [gap,-54]){
    const g=x===gap?1-S((t-.46)/.5):f;
    at(x,x===gap?dy+3:3,0,g,()=>{
     c.scale(1,.26);orb(0,0,54,night);ellipse(0,0,52,52,0,gold,2);
    });
   }
   halo(X,-16,65,'#832dd8b6');
  }else fade(1-S((age-.11)/.32),()=>{
   for(let j=0;j<3;j++)sweep(u=>[-61+111*u,-3-116*u+j*10],0,strike,4,'#651e94');
   burst(13,-23,-73,55);
  });
 }else if(id===14){
  const f=S(t/1.23);
  if(!front)at(0,-98,0,grow,()=>{
   halo(0,0,100,'#ab36cfce');
   orb(0,0,62,'#ffcee5');ellipse(0,0,64,64,0,gold,1.8);
   c.save();c.beginPath();c.arc(0,0,62,0,T);c.clip();orb(119*(1-f)+4,0,63,night);c.restore();
   for(let j=0;j<23;j++){
    const u=(j*.618+t*.74)%1,a=j*2.4+t*.22,r=64+25*(1-u);
    orb(r*cos(a),r*sin(a),4*sin(PI*u),night);
   }
  });else{
   const [hero,player]=arena.actors.hero,r=hero?99/hero.bounds.height:0;
   c.save();c.beginPath();c.rect(-70,-106,140,106*f);c.clip();
   if(r&&player?.naturalWidth)fade(.42,()=>c.drawImage(player,-hero.foot.x*r,-hero.foot.y*r,player.width*r,player.height*r));
   c.restore();
   for(let j=0;j<11;j++){
    const u=(j*.618+t*.45)%1;
    const X=41*sin(2.4*j);
    sweep(v=>[X*(1-v)+10*sin(9*v+j),-99+86*v],0,f*(.4+.6*u),4,night);
   }
  }
 }
 if(front){c.globalAlpha=hit*.51;halo(0,-48,53,gold+'eb');point(0,-48,hit*16)}
 c.restore();
}

const trimDb=[-4.3, -3.7, -3.8, -12.3, -10.0, -9.1, -3.7, -7.1, -3.0, -7.4, -6.5, -5.5, -7.5, -6.9, -3.8];
const ids=['dungeon-17','dungeon-18','dungeon-19','dungeon-20','dungeon-21'];
const routes=new Map(cues.map(([,sound,hit],index)=>[
 ids[Math.floor(index/3)]+'-0'+(index%3+1),
 {index,sound:'dungeon_'+sound,hit,trim:10**(trimDb[index]/20),paint,caster}
]));
root.PixelElementalArt={paint,caster,cues,trimDb,route:id=>routes.get(id)};
})(window);
