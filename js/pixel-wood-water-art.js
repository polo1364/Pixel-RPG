(function(root){
'use strict';
const cues=[
 ['荊棘纏繞','briar',.88],['生機回流','reflux',1.14],['毒花綻放','rafflesia',.78],
 ['萬木噬心','maw',1.03],['古木護體','banyan',.92],['生命汲取','firefly',1.24],
 ['世界樹根','roots',.74],['青木重生','hart',1.13],['萬葉風暴','canopy',1.02],
 ['水箭','dart',.64],['寒流','rime',1.04],['水膜','bubble',.86],
 ['巨浪衝擊','breaker',1.18],['潮汐護體','tortoise',.96],['水靈回復','spring',1.25]
];
const pigments=[
 ['#daff85','#28765a'],['#fcf69b','#78ad27'],['#ffc1ef','#91298a'],
 ['#ffab73','#973238'],['#f5db83','#14613e'],['#a4ffdc','#108591'],
 ['#ffdd96','#985934'],['#b6ffcc','#1f9378'],['#dbff64','#4b854a'],
 ['#bcfffd','#098ccd'],['#efffff','#7468cb'],['#ffddff','#558aff'],
 ['#95ffff','#1264c5'],['#ffe29e','#188697'],['#eaffff','#5675ec']
];
function paint(c,id,t,front,arena){
 const [gold,shade]=pigments[id],age=t-cues[id][2];
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {array,glow,stroke,point}=PixelSpiritArt.tools(c,gold,shade);
 const grow=S(t/.42),alpha=grow*(1-S((age-.32)/.94));
 const hit=exp(-abs(age)*11),hold=S((age-.14)/.31)*(arena?.persistent?1:1-S((t-2.43)/.38));
 const self=[4,5,7,13,14].includes(id),x=arena?.tx??(self?353:114),y=arena?.ty??184;
 const sx=arena?.sx??353,sy=arena?.sy??184,gap=sx-x,dy=sy-y;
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
 function bud(x,y,a,s,col){
  at(x,y,a,s,()=>{
   path('M0 0Q-20 -16 0 -40Q21 -17 0 0',col,gold,1.2);
   path('M0 0Q-5 -13 0 -40Q13 -21 0 0',gold+'92');
   line(0,0,0,-29,.9,ivory);
  });
 }
 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=alpha;
 if(!front&&alpha>0){
  const g=c.createLinearGradient(0,0,0,arena?.height??240);
  g.addColorStop(0,'#050c27ee');g.addColorStop(.7,'#111632b2');g.addColorStop(1,'#210f2855');
  c.fillStyle=g;c.fillRect(0,0,arena?.width??480,arena?.height??240);
  halo(sx,sy-46,96,gold+'50');halo(x,y-82,128,shade+'be');
  array(sx,sy,60*grow,.24,t*.52);
  if(!self&&![6,9,12].includes(id))array(x,y,65+9*hit,.22,-t*.53);
 }
 c.translate(x,y);
 if(id===0){
  const f=S(t/.88),r=68-25*S((t-.58)/.33);
  c.globalAlpha=max(alpha,.84*hold);
  for(let i=0;i<48;i++){
   const u=i/48,a=u*T*2.6+t*.7;
   if(u>f||front!==(sin(a)>0))continue;
   const X=r*cos(a),Y=-112*u+13*sin(a);
   at(X,Y,Math.atan2(-112+212*cos(a),-16.3*r*sin(a)),.85,()=>{
    path('M-1 -3 Q7 -2 9 -15 L12 -3 L21 -2 L21 2 L0 4','#205839',gold);
   });
  }
  if(front)for(let j=0;j<5;j++)bud(43*cos(j*2.4),-104*f+8*sin(j*2.4),j*.7-1.4,.68*f,'#60851c');
 }else if(id===1){
  // A gilt leaf sails out, turns at the target and folds back along its veins.
  const f=S((t-.22)/.92)-S((age-.09)/.72),X=(gap-15)*(1-f),Y=dy*(1-f)-49-59*sin(f*2.36);
  if(!front){
   for(let j=-2;j<=2;j++)sweep(u=>[(gap-15)*(1-u),dy*(1-u)-49-59*sin(u*2.36)+j*21*sin(u*PI)],0,f,3,'#a7ec56aa');
   at(X,Y,-1.09+f*.83,1.24*grow,()=>{
    path('M0 34Q-64 2 4 -58Q47 2 0 34','#498332',gold,2);
    pair(()=>{for(let k=0;k<5;k++)path('M0 '+(25-12*k)+' q19 -11 '+(18-k)+' -25',null,gold,1.6)});
    line(0,41,3,-56,2);point(0,-58,7);
   });
  }else for(let j=0;j<11;j++){
   const u=(j*.091+t*.75)%1;point((gap-15)*u,dy*u-51-54*sin((1-u)*2.36)+28*sin(u*13+j),6*sin(u*PI)*f);
  }
 }else if(id===2){
  const f=S((t-.24)/.54);
  if(!front)at(0,-90,t*.27,grow,()=>{
   for(let i=0;i<7;i++)at(0,0,i*T/7,.52+.48*f,()=>{
    path('M0 -9 C-67 -66 -12 -84 0 -70 C32 -93 55 -49 0 -9','#98215c',gold,1.4);
    path('M0 -17 Q-24 -57 0 -64 Q14 -56 0 -17','#f06093');
    for(let k=0;k<5;k++)orb(13*sin(k*2.4),-39-k*6,2+k%2,'#ffe5af');
   });
   orb(0,0,24,'#491947');ellipse(0,0,23,23,0,'#d2ff6f',3);
   for(let i=0;i<14;i++)orb(15*cos(i*T/14),15*sin(i*T/14),3,'#c9fa55');
  });
  else for(let i=0;i<31;i++){
   const u=S((age+.11-i%5*.045)/.8),a=i*2.4;
   const X=80*cos(a)*u,Y=-91+68*u*sin(a)+63*u*u;
   halo(X,Y,11,'#e089ffaa');orb(X,Y,(2+i%4)*max(0,sin(u*PI)),'#cbff72');
  }
 }else if(id===3){
  const close=S((t-.67)/.36)-S((age-.13)/.54);
  if(!front)at(0,-61,0,grow,()=>{
   halo(0,0,87,'#ed2516');pair(()=>{
    at(82-43*close,0,.5*(1-close),1,()=>{
     path('M-35 -70 Q68 -29 0 60 L14 3 L-8 31 L-2 -23 L-24 0 L-15 -42Z','#4d2421',gold,2);
     path('M-20 -52 Q28 -19 6 22 L8 -25Z','#ec592d');
     for(let i=0;i<5;i++)at(4,-35+i*17,0,1,()=>path('M0 0 L-38 14 L0 11','#f3c179',ivory));
    });
   });
  });else{
   const f=S((t-.45)/.56);
   at(0,-53,-.1,.9*f,()=>path('M0 -12 Q-15 -31 -21 -9 Q-22 5 0 24 Q22 5 21 -9 Q15 -31 0 -12Z','#ed3025',ivory,2));
   burst(31,0,-51,104);
  }
 }else if(id===4){
  c.globalAlpha=max(alpha,hold*(front ? .53:.35));
  if(!front)at(0,0,0,S(t/.72),()=>{
   pair(()=>{
    path('M-3 -7Q-9 -84 33 -108L87 -137 Q67 -99 31 -91 Q-8 -53 63 1 Q22 -18 0 4','#563d29',gold,2);
    for(let j=0;j<6;j++){
     const X=j*12+17,Y=-117+16*cos(j);
     path('M'+X+' '+Y+' q-4 60 '+(6*sin(t*2+j))+' '+(72+j%3*16),null,'#aae790',1);
     for(let i=0;i<3;i++)bud(X,Y,i*1.15-.42,.89,'#16724a');
    }
   });
   array(0,-115,38,1,.1*t);point(0,-115,12);
  });else pair(()=>path('M0 8 Q77 10 66 -85 Q87 18 0 11','#77f3a3ab',gold));
 }else if(id===5){
  if(!front)at(0,-114+6*sin(4*t),0,grow,()=>{
   halo(0,0,75,'#5efaddae');
   path('M0 -51 L32 -6 L0 44 L-32 -6Z','#194662',gold,2);
   path('M0 -39 L20 -5 L0 32 L-20 -5Z','#17a995',ivory,1.5);
   pair(()=>path('M15 -31Q59 -21 48 9L22 35L39 3Q42 -14 15 -31','#ffc574',ivory));
   point(0,-5,9+11*hit);
  });else for(let i=0;i<19;i++){
   const u=S((t-.031*i)/.94),X=((arena?.px??114)-x)*(1-u),Y=((arena?.py??184)-y)*(1-u)-48-69*u+sin(PI*u)*(62*sin(i*2.4)-23);
   halo(X,Y,15,'#70ffcdcb');point(X,Y,7*sin(u*PI));
   if(u>0&&u<1)pairWing(X,Y);
  }
  function pairWing(X,Y){for(let s of [-1,1])bud(X,Y,s*1.14+sin(t*32)*.48,.24,'#59b499')}
 }else if(id===6){
  const f=S((t-.23)/.51);
  if(!front)pair(()=>{
   for(let j=0;j<3;j++)at(16+j*13,0,-.14+j*.32,f*(1-j*.19),()=>{
    path('M-24 4 Q47 -42 14 -84 L-2 -127 L18 -106 L10 -165 Q39 -113 32 -76 L58 -104 Q26 -26 33 14Z','#694532',gold,2);
    path('M-9 6Q40 -40 19 -123Q53 -30 -9 6','#e18e46');
    bud(31,-75,.87,.83,'#77904a');
   });
  });else{
   for(let j=0;j<16;j++){
    const u=S((age+.18)/.84);
    at(96*sin(j*2.4)*u,7-86*sin(u*PI)*(j%6+2)/8,j+u*6,f,()=>path('M-6 0 L0 -8 L8 2 L0 6Z','#734428',gold));
   }
   ellipse(0,0,112*f,21*f,0,gold,2);
  }
 }else if(id===7){
  c.globalAlpha=max(alpha,hold*(front ? .72:.42));
  if(!front)at(0,-125+53*(1-grow),0,.78*grow,()=>{
   halo(0,0,101,'#55ffadac');
   pair(()=>{
    at(7,-3,0,S((t-.24)/.83),()=>{
     path('M0 0 Q51 -9 43 -69 Q52 -47 49 -29 Q67 -41 70 -52 Q70 -29 44 -19 Q33 -5 0 5','#ffce7b',ivory);
     path('M31 -13 Q17 -29 23 -53 Q24 -35 39 -25 L46 -39 L38 -16Z','#ffcf76',ivory);
     for(let j=0;j<3;j++)bud(24+j*20,-39-j%2*15,.8,.48,'#65d78b');
    });
    path('M11 -4 Q41 -22 48 -7 Q32 12 10 6','#7de1ae',gold);
   });
   path('M0 -20 Q36 -15 7 31 L0 39 L-7 31 Q-36 -15 0 -20','#d7fff1',ivory,2);
   pair(()=>path('M4 5 L19 -1 L10 9Z','#196647'));
   orb(0,28,4,'#175746');point(0,-9,7);
  });else for(let i=0;i<12;i++){
   const u=(i*.23+t*.49)%1;bud(51*sin(i*8+u),-101*u,u*5,.34*sin(PI*u),'#3aa163');
  }
 }else if(id===8){
  for(let i=0;i<36;i++){
   const u=(i/36+t*.6)%1,a=17*u+t*8+i%5*1.26;
   if(front!==(sin(a)>0))continue;
   const r=(29+66*u)*grow;
   bud(r*cos(a)+13*sin(u*6),-159*u+12*sin(a),a+1.52,.32+.49*u,i%3?'#469b35':'#e3b030');
  }
  if(front)for(let j=0;j<3;j++)sweep(u=>[(32+j*24)*cos(u*PI),-6-j*48-37*u+17*sin(u*PI)],0,grow,3,'#acfb7685');
 }else if(id===9){
  const f=S((t-.26)/.45);
  if(!front){
   for(let j=0;j<3;j++)ellipse(gap-51-j*39,dy-51,10,45-9*j,0,gold,1.6);
  }else at((gap+7)*(1-f)-36*f,dy*(1-f)-51,Math.atan2(dy,gap+43),grow,()=>{
   for(let i=-2;i<=2;i++)sweep(u=>[22+178*u,11*i*u+9*sin(7*u-13*t)*u],0,1,3,'#3ceaffad');
   path('M-6 0 L48 -24 L36 -6 Q80 0 116 -22 L99 0 L116 22 Q77 0 36 6 L48 24Z','#138de1',gold,2);
   line(0,0,95,0,3);point(1,0,10);burst(22,4,0,67);
  });
 }else if(id===10){
  c.globalAlpha=max(alpha,hold*(front ? .63:.37));
  if(!front)at((gap-7)*(1-S(t/.89)),dy*(1-S(t/.89))-76,t*.44,grow,()=>{
   for(let j=0;j<6;j++)at(0,0,j*PI/3,1,()=>{
    path('M0 0 L-6 -49 L0 -88 L6 -49Z','#7e8fff',gold,2);
    pair(()=>path('M0 -18 L28 -39 L20 -36 L24 -62 L14 -43 L0 -29Z','#7ad9ff',gold,1.6));
    point(0,-85,6);
   });
  });else for(let i=-3;i<=3;i++)at(i*14,4,i*.16,S((t-.61)/.43),()=>{
   path('M-10 0 L-7 -23 L0 -'+(39+12*cos(i*4))+' L11 -13 L8 1Z','#7ae5ffc0',gold);
   line(0,-30,6,-6,1,ivory);
  });
 }else if(id===11){
  const f=S(t/.86),pop=S(age/.42);
  at((gap-17)*(1-f),dy*(1-f)-59,0,grow*(1+.27*pop),()=>{
   if(!front){
    orb(0,0,72,'#67bfff58');ellipse(0,0,74,74,0,gold,2);
    for(let i=0;i<7;i++)ellipse(0,0,73,6+64*abs(sin(i*.32+t)),t*.3,'#88fafbae');
   }else{
    pair(()=>path('M-23 -65 Q-80 -48 -67 12 Q-59 -38 -23 -65','#fff8fcde'));
    for(let j=0;j<12;j++){
     const a=T*j/12+t,r=70+32*pop;
     orb(r*cos(a),r*sin(a),3+j%5,'#cbffffc9');
    }
   }
  });
 }else if(id===12){
  const f=S(t/1.18);
  if(!front)at((gap+17)*(1-f),dy*(1-f),-.17*(1-f),grow,()=>{
   path('M-50 0 Q65 -48 4 -119 Q-48 -151 -79 -84 C-74 -180 71 -203 104 -87 Q145 -9 263 -9 L264 9Z','#1256a7',gold,2);
   path('M-81 -75 Q-75 -159 10 -144 Q91 -131 94 -55 Q42 -149 -12 -125 L6 -108 L-25 -118 L-18 -94 L-47 -108Z','#b9ffff',ivory);
   for(let i=0;i<5;i++)sweep(u=>[9+i*12+184*u,-128+20*i+112*sin(u*1.56)*(1-i*.17)],0,1,3,'#6befffaa');
   for(let i=0;i<35;i++)orb(30+108*sin(i*2.4),-87-72*abs(cos(i*2.4))+14*sin(t*7+i),1+i%4,gold);
  });else{
   for(let j=0;j<4;j++)sweep(u=>[gap+15-(gap+113)*u,dy*(1-u)-11-9*j-14*sin(u*8+t*6+j)-39*u**5],0,f,6,'#43c9efb5');
   burst(32,0,-41,136);
  }
 }else if(id===13){
  c.globalAlpha=max(alpha,hold*(front ? .65:.38));
  if(!front)at(0,-80,t*.22,grow,()=>{
   array(0,0,86,1,-.3*t);
   for(let i=0;i<7;i++){
    const a=i*PI/3,r=i?48:0;
    at(r*cos(a),r*sin(a),0,S((t-i*.06)/.59),()=>{
     path('M0 -27 L23 -13 L23 13 L0 27 L-23 13 L-23 -13Z','#175052',gold,1.6);
     path('M0 -20 L17 -10 L17 10 L0 20 L-17 10 L-17 -10Z','#258e8f',gold);
     path('M0 -13 L8 3 L0 12 L-8 3Z','#ffe1a6');
    });
   }
  });else pair(()=>at(0,6,0,S(t/.95),()=>{
   path('M0 0Q77 -1 60 -62Q91 -44 65 -16Q50 6 0 7','#32ccdb',gold,2);
   point(61,-58,7);
  }));
 }else{
  const u=S((t-.19)/1.06);
  if(!front)at(0,-135+27*u,0,grow,()=>{
   halo(0,0,90,'#5af6ff9e');
   for(let j=-3;j<=3;j++)sweep(v=>[j*14+8*sin(v*7+j+t*5),v*(79+23*cos(j))],0,1,2,'#8ce5ffaf');
   path('M-62 7C-60 -60 60 -60 62 7Q50 -2 40 12Q22 1 19 13Q0 2 -19 13Q-32 2 -43 12Q-56 1 -62 7','#568ceb',gold,2);
   pair(()=>path('M0 -42Q34 -38 31 4Q24 -29 0 -42','#8cf9f7',ivory));
   point(0,-16,11);
  });else{
   for(let i=0;i<9;i++){
    const v=(i*.31+t*1.04)%1;
    at(55*sin(i*2.4),-101*(1-v),0,sin(PI*v),()=>path('M0 -16Q14 5 0 6Q-14 5 0 -16','#80dcff',gold));
   }
   for(let j=0;j<3;j++){const f=(t*.78+j/3)%1;ellipse(0,0,79*f,19*f,0,gold,2*(1-f))}
  }
 }
 if(front){c.globalAlpha=hit*.61;halo(0,-48,53,gold+'eb');point(0,-48,hit*18)}
 c.restore();
}

const trimDb=[-4.4, -3.3, -6.7, -3.9, -4.9, -3.3, -4.0, -2.9, -5.0, -5.7, -4.7, -3.4, -2.2, -4.8, -3.8];
const ids=['element-2-2','element-2-3','element-2-4','element-3-1','element-3-2'];
const routes=new Map(cues.map(([,sound,hit],index)=>[
 ids[Math.floor(index/3)]+'-0'+(index%3+1),
 {index,sound:'dungeon_'+sound,hit,trim:10**(trimDb[index]/20),paint}
]));
root.PixelWoodWaterArt={paint,cues,trimDb,route:id=>routes.get(id)};
})(window);
