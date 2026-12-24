(function(root){
'use strict';
function caster(c,id,t,gap,dy,unit){
 const S=PixelSpiritArt.smoothStep,age=t-cues[id][2];
 let x=0,y=0;
 if(id===3){x-=gap*.385*(S((t-.24)/.63)-S(age/.72));y+=12*unit*Math.sin(Math.PI*S(t/.85))}
 if(id===4){x-=gap*.473*(S((t-.21)/.79)-S((age-.17)/.61));y-=59*unit*Math.sin(Math.PI*S((t-.19)/.81))}
 if(id===6)y-=19*unit*(S(t/.74)-S(age/.62));
 if(id===8)x-=11*unit*Math.sin(t*12)*Math.exp(-Math.abs(t-.58)*7);
 if(id===14){
  const f=S(t/1.32)-S((age-.04)/.63);
  x-=(gap-45*unit)*f;y-=dy*f+45*unit*Math.abs(Math.sin(Math.PI*3*f));
 }
 c.translate(x,y);
}
const cues=[
 ['火符爆破','fireseal',.89],['護體符文','wardrunes',1.06],['衰弱符文','wither',1.16],
 ['泰坦重拳','uppercut',.87],['巨神踐踏','colossus',1.01],['泰坦壁壘','bastion',1.18],
 ['聖殿裁決','judgment',1.17],['神聖屏障','sanctuary',.99],['守護反擊','riposte',.95],
 ['創世之拳','genesis',1.31],['大地重構','reform',1.37],['滅世震波','cataclysm',1.22],
 ['火花飛射','cinders',.85],['灼熱附體','brand',1.14],['火焰躍動','firestep',1.32]
];
const pigments=[
 ['#ffdb78','#c93213'],['#9affdf','#147576'],['#cab0f8','#633a91'],
 ['#ffe3a3','#936446'],['#ffc572','#9d4e26'],['#ffdc9b','#66533c'],
 ['#fff1b1','#c88828'],['#ffffcb','#25a890'],['#ffe08a','#14867c'],
 ['#bdffff','#3555bb'],['#bdee99','#736143'],['#ffb990','#a52b58'],
 ['#ffef8a','#ee5918'],['#ffab59','#b81214'],['#ffe180','#df4115']
];
function paint(c,id,t,front,arena){
 const [gold,shade]=pigments[id],age=t-cues[id][2];
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {array,glow,stroke,point}=PixelSpiritArt.tools(c,gold,shade);
 const grow=S(t/.42),alpha=grow*(1-S((age-.32)/.94));
 const hit=exp(-abs(age)*11),hold=S((age-.14)/.31)*(arena.persistent?1:1-S((t-2.43)/.38));
 const self=[1,5,7,8].includes(id),x=arena.tx,y=arena.ty;
 const {sx,sy}=arena,gap=sx-x,dy=sy-y,step=(gap-44)/3;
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
  if(![3,4,14].includes(id))array(sx,sy,60*grow,.24,t*.52);
  if(!self&&![3,4,10,11,12,14].includes(id))array(x,y,65+9*hit,.22,-t*.53);
 }
 c.translate(x,y);
 
 function fade(k,fn){
  c.save();c.globalAlpha*=max(0,min(1,k));fn();c.restore();
 }
 function rune(X,Y,a,s,col){
  at(X,Y,a,s,()=>{
   path('M0 -22L18 -11V11L0 22L-18 11V-11Z',col,gold,1.6);
   path('M-12 6V-7L0 -14L11 -7V6L0 13L-6 9V-3L5 -6V4L0 6V1',null,ivory,2.3);
  });
 }
 function flame(X,Y,a,s){
  at(X,Y,a,s,()=>{
   halo(0,-19,36,'#ff6113aa');
   path('M0 2Q-20 -6 -11 -31L-7 -19Q5 -31 1 -53Q20 -32 11 -19L17 -27Q19 -5 0 2','#ec4211',gold,1.3);
   path('M0 1Q-11 -7 3 -28Q1 -15 8 -12Q10 -4 0 1','#ffde58',ivory);
  });
 }
 function spear(X,Y,a,s){
  at(X,Y,a,s,()=>{
   line(0,0,0,-136,4,'#99531a');line(-1,0,-1,-136,1,ivory);
   path('M0 0L-13 -43L-5 -37L0 -63L5 -37L13 -43Z','#e89a2c',ivory,1.7);
   path('M0 -6L0 -54L8 -38Z',ivory);
   path('M-22 -53L0 -43L22 -53L0 -35Z','#149f93',gold,1.8);
   point(0,-42,7);
  });
 }
 if(id===0){
  const f=S((t-.11)/.58),burn=S((age+.06)/.36);
  if(!front){
   for(let j=0;j<11;j++){
    const a=T*j/11+t*.28;
    at(0,-58,a,1,()=>flame(0,-49*burn,.13,(.48+.4*sin(j*4)**2)*S((age+.09)/.22)));
   }
  }else{
   fade(1-burn,()=>at((gap-28)*(1-f),dy*(1-f)-55-58*sin(f*PI),-.23+4*(1-f),grow*.78,()=>{
    path('M-16 -42H16V42H-16Z','#ffca58',ivory,2);
    path('M-12 -34H12M-12 34H12M0 -29L-9 -21L10 -22L-4 -13L9 -10M0 -8L-2 7L-12 23M-2 7L11 24M-10 -2L-7 7M12 -4L5 5M-8 29H9',null,'#aa2011',2.7);
    flame(-6,42,.43,.54);
   }));
   burst(33,0,-52,107,age+.06);
  }
 }else if(id===1){
  c.globalAlpha=max(alpha,.74*hold);
  if(!front)at(0,-63,0,grow,()=>{
   array(0,0,79,1,t*.32);ellipse(0,0,66,66,0,gold,1.7);
  });
  for(let j=0;j<6;j++){
   const a=j*PI/3+t*.65;
   if(front!==(sin(a)>.34))continue;
   const f=S((t-.124*j)/.44);
   rune(71*cos(a)*f,-63+59*sin(a)*f,a+.2,.84*f,'#195456');
  }
 }else if(id===2){
  const f=S(t/1.16),shrink=S(age/.56);
  c.globalAlpha=max(alpha,.77*hold);
  if(!front)at(0,-118,0,grow*(1-.51*shrink),()=>{
   halo(0,0,73,'#9d50e5a1');
   path('M0 -54L44 -29L34 18L0 54L-34 18L-44 -29Z','#37234c',gold,1.6);
   path('M-23 -31L0 -16L23 -31M-26 -15L0 1L26 -15M0 -44V31L-17 11M0 31L17 11',null,gold,4);
  });else pair(()=>{
   for(let j=0;j<3;j++){
    const u=(t*.87+j/3)%1;
    at(46+7*sin(u*5),-107+115*u,0,sin(PI*u)*f,()=>path('M-11 -6L0 2L11 -6L0 12Z',gold));
   }
  });
 }else if(id===3){
  const f=S((t-.36)/.51),recoil=S((age-.12)/.6);
  const X=gap-38-(gap-85)*(f-recoil),Y=dy*(1-f+recoil)-38+46*sin(PI*f)-30*f+30*recoil;
  if(!front){
   for(let j=-1;j<=1;j++)sweep(u=>[gap-38-(gap-61)*u,dy*(1-u)-36+44*sin(PI*u)-30*u+j*14],recoil,f,5,'#df9e41b9');
  }else at(X,Y,-.73*f+.3,(.32+.64*f)*(1-recoil),()=>{
   path('M-36 25L-28 69L7 88L52 56L42 18Z','#655341',gold,2);
   path('M-26 58L9 71L47 40M-31 46L7 56L43 28',null,'#ad8e65',5);
   path('M-44 -29L19 -49L48 -26L48 22L-14 43L-45 19Z','#937860',gold,2);
   path('M-44 -29L18 -48L48 -26L-16 -6Z','#e0b98b',ivory);
   path('M-16 -6L47 -26L48 22L-14 43Z','#4a6558',gold);
   for(let j=0;j<4;j++)line(-42+16*j,-27-5*j,-16+16*j,-6-5*j,2,'#634632');
   path('M-34 3L-25 7L-26 15L-18 26M20 40L21 49L30 52',null,'#503924',2);
   rune(15,9,-.26,.92,'#427265');
   burst(21,-36,-24,81);
  });
 }else if(id===4){
  const f=S((t-.36)/.65);
  if(!front)at(0,-144+143*f,.21*(1-f),.87*grow,()=>{
   path('M-80 -5V-39L-17 -68L-23 -150L58 -157L64 -6Z','#715443',gold,2);
   path('M-22 -146L19 -124L59 -150L51 -79L14 -60L-13 -80Z','#c28a4c',gold,2);
   path('M-81 -7V-36L-13 -56L64 -37V-7L40 0H-54Z','#a57847',gold,2);
   for(let j=0;j<4;j++)line(-71+j*25,-36,-66+j*25,-8,3,'#57382a');
   path('M-83 -9H66V2H-83Z','#382d29',gold,2);
   rune(17,-102,0,1,'#495e4e');
  });else{
   const q=S((age+.07)/.41);
   fade(1-q,()=>ellipse(0,2,35+77*q,9+17*q,0,gold,3));burst(29,0,0,123,age+.06);
   pair(()=>{for(let k=0;k<3;k++)line(18,2,26+f*(62+6*k),-12+k*14,1.6)});
  }
 }else if(id===5){
  c.globalAlpha=max(alpha,hold*(front ? .62:.44));
  pair(()=>{
   if(!front)for(let j=0;j<3;j++)at(28*j,0,0,S((t-j*.22)/.7),()=>{
    const h=153-j*22;
    path('M-18 0V-'+(h-13)+'l18 -13 18 13V0Z','#504d40',gold,1.5);
    path('M-12 -18V-'+(h-17)+'l12 -9V-9Z','#a9895e');
    for(let k=0;k<3;k++)line(-16,-18-k*33,15,-23-k*33,1.3,gold);
   });else at(52,3,0,S((t-.49)/.69),()=>{
    path('M-17 1L-11 -56L16 -77L30 -28L17 8Z','#745334',gold,2);
    path('M-8 -38L15 -65L18 -39L-2 -18Z','#e4b477');
    line(-11,-21,23,-34,2,ivory);
   });
  });
 }else if(id===6){
  const f=S((t-.61)/.56);
  if(!front)at(0,-56,0,grow,()=>{
   pair(()=>{
    path('M30 48V-46L62 -68V48Z','#775326a3',gold,1.4);
    for(let j=0;j<3;j++)line(35+j*11,-44,35+j*11,47,1.2,gold);
    path('M0 -111Q47 -62 96 -82L67 -53L0 -71Z','#b77529',gold,2);
    path('M0 -85L85 -50L69 -41L0 -59Z','#21585c',ivory);
   });
   halo(0,-34,94,'#ffc841bd');
  });else{
   fade(1-S(age/.49),()=>spear(0,-139+126*f,0,grow));
   burst(27,0,-47,108);
   pair(()=>sweep(u=>[92*u,-52-14*u],0,f,3,'#fffabd'));
  }
 }else if(id===7){
  c.globalAlpha=max(alpha,hold*(front ? .64:.36));
  const f=S(t/.99);
  if(!front)at(0,-56,0,f,()=>{
   orb(0,0,80,'#53ffe834');array(0,0,79,1,-t*.17);
   for(let j=0;j<12;j++)at(0,0,j*T/12,1,()=>path('M-15 -62Q0 -106 15 -62Q0 -38 -15 -62Z','#ffef9c34',gold));
  });else pair(()=>at(0,-56,0,f,()=>{
   path('M0 -84Q91 -74 78 18Q85 70 0 78Q69 61 68 13Q77 -49 0 -84Z','#93fff383',ivory,1.5);
   point(76,5+23*sin(t*3),7);
  }));
 }else if(id===8){
  const block=S((t-.09)/.47),counter=arena.persistent?0:S((t-.56)/.39)-S((age-.06)/.52);
  c.globalAlpha=max(alpha,hold*.69);
  if(!front)spear(-53-(x-arena.px-101)*counter,(arena.py-y)*counter-50,PI/2,.88*block);
  else at(-52,-52,.09,block,()=>{
   path('M0 -52L34 -36L29 19L0 49L-29 19L-34 -36Z','#155153',gold,2.6);
   path('M0 -40L21 -30L18 15L0 34Z','#c79335',ivory,1.5);
   path('M-26 -3L0 -25L26 -3L0 21Z','#154646',gold,2);
   point(0,-3,10);
   if(!arena.persistent)fade(1-S((t-.59)/.42),()=>sweep(u=>[-150+145*u,-41+38*u],0,block,4,ivory));
   if(!arena.persistent)burst(20,-21,0,68,t-.55);
  });
 }else if(id===9){
  const f=S((t-.38)/.93),X=gap-(gap-34)*f,Y=dy*(1-f)-51-48*sin(PI*f);
  if(!front){
   for(let j=0;j<4;j++)sweep(u=>[gap-(gap-34)*u,dy*(1-u)-51-48*sin(PI*u)+j*17*sin(PI*u)],0,f,3,j%2?'#65dcff':'#9b74ee');
   at(X,Y,0,grow,()=>{
    halo(0,0,116,'#3d7bffc4');
    for(let j=0;j<3;j++)ellipse(0,0,93,34,t*.64+j*PI/3,gold,1.3);
    for(let j=0;j<29;j++){
     const a=j*2.4+t,r=69+23*sin(j*3+t);
     point(r*cos(a),.78*r*sin(a),3+j%5);
    }
   });
  }else fade(1-S((age+.02)/.42),()=>at(X,Y,-.34+.38*f,.34+.48*f,()=>{
   path('M-48 -29L-28 -49L29 -47L51 -24L47 26L13 58L-41 36Z','#142960d9',gold,2);
   for(let j=-1.5;j<2;j++)at(24*j,-16+4*j*j,0,1,()=>{
    path('M-12 -20L-5 -30L10 -24L11 8L-3 18L-12 12Z','#244c88',gold,1.8);
    line(-10,-13,7,-20,1,ivory);
    point(0,-13,5);
   });
   path('M-48 11L-8 -5L39 1L24 24L-7 22L-21 39Z','#294e9e',gold,2);
   orb(0,12,18,'#32efff');orb(0,12,12,'#21476a');point(0,12,18);
   burst(35,0,3,117);
  }));
 }else if(id===10){
  const lift=S((t-.1)/.64),join=S((t-.75)/.62);
  if(!front){
   for(let j=-3;j<=3;j++)line(j*29,13,j*29,-124*lift*(1-join),1,gold+'83');
  }
  for(let j=0;j<9;j++){
   const col=j%3-1,k=Math.floor(j/3)-1;
   if(front!==(j>=6))continue;
   const rise=lift*(1-join),dx=col*64+(k%2)*16;
   const X=dx*(1+.14*rise),Y=k*15-(62+45*sin(j*7))*rise;
   at(X,Y,(j-4)*.23*rise,grow,()=>{
    const edge=sin(j*8)*5;
    path('M-32 -7L-11 -11L8 -6L32 -8V7L12 19L-24 14L-32 6Z','#684531','#b58551',1);
    path('M-32 -7L-11 -11L8 -6L32 -8L25 3L5 10L-28 5Z',j%2?'#887858':'#778553');
    path('M-30 -7l13 3 8 -4 14 9 13 -4 11 1',null,'#445639',1.5);
    path('M-24 8l12 1 8 6 14 -4 8 1',null,'#3d2e27',1.6);
    fade(1-.75*join,()=>line(-29,5,25,3+edge,1.1));
    if(j%2===0)point(6,3,8*hit);
   });
  }
  if(front)fade(join,()=>{
   ellipse(0,1,80,19,0,gold,1.5);
   for(let k=0;k<5;k++){
    const a=k*T/5;
    line(79*cos(a),19*sin(a),79*cos(a+T*.4),19*sin(a+T*.4),1,gold);
   }
  });
  if(front)burst(28,0,-6,91);
 }else if(id===11){
  const f=S((t-.49)/.73);
  if(!front){
   halo(gap,dy-49,97,'#ff266890');
   for(let i=0;i<28;i++){
    const a=i*2.4,r=(1-S(t/.79))*(43+i%8*9);
    point(gap+r*cos(a),dy-49+r*.74*sin(a),5);
   }
   for(let j=0;j<3;j++){
    const q=S((t-.54-j*.11)/.94);
    fade(1-q,()=>ellipse(gap,dy-7,(gap+127)*q,71*q,0,gold,3));
   }
  }else{
   for(let j=0;j<3;j++){
    const q=S((t-.4-j*.09)/.95);
    const wave=u=>[gap+3-(gap+88)*q+41*(u-.5)**2*4,dy*(1-q)+5-154*u];
    fade(1-S((age-.12)/.49),()=>sweep(wave,0,1,7-j,'#fb346780'));
   }
   for(let j=0;j<8;j++){
    const q=S((t-.52-j*.07)/.76);
    sweep(u=>[gap-(gap+70)*u,dy*(1-u)-15-12*j-13*sin(u*8+j)],max(0,q-.45),q,2,'#ff693fba');
   }
   burst(30,0,-51,109,age+.07);
  }
 }else if(id===12){
  if(!front)halo(gap-25,dy-53,58,'#ff761cb5');
  else for(let j=0;j<17;j++){
   const f=S((t-.11-j*.035)/.55);
   if(f<=0||f>=1)continue;
   const flight=u=>[gap-24-gap*u,dy*(1-u)-54+u*46*sin(2.4*j)-29*sin(u*PI)*cos(j*2)];
   const [X,Y]=flight(f);
   sweep(flight,max(0,f-.24),f,2,'#ff751d');
   halo(X,Y,15,'#ffa212cf');point(X,Y,4+j%6);
   orb(X,Y,2.1,ivory);
  }
 }else if(id===13){
  const f=S((t-.11)/.64);
  c.globalAlpha=max(alpha,.85*hold);
  if(!front){
   const X=(gap-25)*(1-f);
   halo(X,dy*(1-f)-51,73,'#ff532888');
   flame(X,dy*(1-f)-23,-.37,1.62*(1-f));
   for(let j=-2;j<=2;j++)flame(j*20,-3,j*.15,f*(1.58+.24*sin(17*t+j)));
  }else{
   for(let j=0;j<7;j++){
    const a=j*T/7+1.76*t;
    if(sin(a)>0)flame(43*cos(a),-7+6*sin(a),.12*sin(t*8+j),f*(.52+.24*sin(11*t+j)));
   }
   for(let j=0;j<18;j++){
    const u=(t+j*.618)%1;
    const X=40*sin(j*2.4)+7*cos(8*u+j);
    fade(sin(PI*u)*f,()=>line(X,-90*u,X+2,-90*u-6,1.5,gold));
   }
  }
 }else if(id===14){
  if(!front){
   for(let j=0;j<3;j++){
    const q=S(t/1.32)*3-j;
    const arc=u=>[gap-step*(j+u),dy*(1-(j+u)/3)-46-48*sin(u*PI)];
    fade(1-S((q-1)/.68),()=>sweep(arc,max(0,min(1,q)-.93),max(0,min(1,q)),5,'#ff8626bd'));
    if(q>0)flame(gap-step*j,dy*(1-j/3)-2,-.16,.86*sin(PI*S(q/1.49)));
   }
  }else{
   for(let j=0;j<3;j++){
    const a=t-[.51,.81,1.32][j];
    burst(14,gap-step*(j+1),dy*(1-(j+1)/3)-10,58,a);
   }
   pair(()=>flame(29,-6,.36,S((age+.19)/.22)*(1-S(age/.53))*1.55));
  }
 }
 if(front){c.globalAlpha=hit*.54;halo(0,-48,53,gold+'eb');point(0,-48,hit*18)}
 c.restore();
}

const trimDb=[-7.8, -6.1, -3.6, -3.2, -3.2, -4.7, -3.1, -6.1, -7.9, -2.5, -4.0, -1.9, -10.7, -7.6, -7.4];
const ids=['dungeon-12','dungeon-13','dungeon-14','dungeon-15','dungeon-16'];
const routes=new Map(cues.map(([,sound,hit],index)=>[
 ids[Math.floor(index/3)]+'-0'+(index%3+1),
 {index,sound:'dungeon_'+sound,hit,trim:10**(trimDb[index]/20),paint,caster,counterAt:index===8 ? .54:0}
]));
root.PixelRuneArt={paint,caster,cues,trimDb,route:id=>routes.get(id)};
})(window);
