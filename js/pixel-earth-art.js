(function(root){
'use strict';
const cues=[
 ['地裂擊','rift',.74],['岩甲反震','rebound',.83],['山嶽鎮壓','summit',1.05],
 ['大地崩裂','fault',1.08],['玄岩壁壘','citadel',1.12],['地脈吸收','veins',1.26],
 ['五嶽鎮魂','pennant',1.23],['不動神山','sage',1.32],['天崩地裂','sundering',1.16]
];
const pigments=[
 ['#ffce74','#b7441b'],['#ffdd91','#a25325'],['#ffe7ae','#417775'],
 ['#ffaa68','#a33128'],['#a9f8df','#235767'],['#ffe777','#ae7528'],
 ['#ffdb84','#933d24'],['#fff1ab','#a56429'],['#ffd3a0','#803c80']
];
function paint(c,id,t,front,arena){
 const [gold,shade]=pigments[id],age=t-cues[id][2];
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {array,glow,stroke,point}=PixelSpiritArt.tools(c,gold,shade);
 const grow=S(t/.42),alpha=grow*(1-S((age-.32)/.94));
 const hit=exp(-abs(age)*11),hold=S((age-.14)/.31)*(arena?.persistent?1:1-S((t-2.43)/.38));
 const self=[1,4].includes(id),x=arena?.tx??(self?353:114),y=arena?.ty??184;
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

 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=alpha;
 if(!front&&alpha>0){
  const g=c.createLinearGradient(0,0,0,arena?.height??240);
  g.addColorStop(0,'#050c27ee');g.addColorStop(.7,'#111632b2');g.addColorStop(1,'#210f2855');
  c.fillStyle=g;c.fillRect(0,0,arena?.width??480,arena?.height??240);
  halo(sx,sy-46,96,gold+'50');halo(x,y-82,128,shade+'be');
  array(sx,sy,60*grow,.24,t*.52);
  if(!self&&![0,3,6].includes(id))array(x,y,65+9*hit,.22,-t*.53);
 }
 c.translate(x,y);
 
 function chip(X,Y,a,s){
  at(X,Y,a,s,()=>{
   path('M-10 -3L1 -12L12 -3L6 10L-9 6Z','#7e4130',gold,1);
   path('M-10 -3L1 -12L12 -3L1 1Z','#eeab65');
   path('M1 1L12 -3L6 10Z','#b47340');
  });
 }
 function cloud(X,Y,s){
  at(X,Y,0,s,()=>{
   path('M-44 4Q-10 4 -17 -4Q-12 -19 1 -8Q22 -12 17 0L42 2Q18 8 -44 4','#fcdeb360',ivory,1.15);
   path('M-26 0Q5 3 3 -4',null,gold);
  });
 }
 if(id===0){
  // Ground fissure races from the caster and branches under the target.
  const progress=S((t-.12)/.79);
  if(front){
   for(let i=0;i<16;i++){
    const u=i/16,v=(i+1)/16;
    if(progress<u)break;
    const X=gap-3-(gap+71)*u,Y=dy*(1-u)+5+11*sin(i*4),U=gap-3-(gap+71)*v,V=dy*(1-v)+5+11*sin((i+1)*4);
    line(X,Y,U,V,12,'#301d21');line(X,Y,U,V,2.4);
    if(i%3===0)line(X,Y,X-37,Y-23*cos(i),1);
    chip(X,Y-29*sin(PI*S((progress-u)*3)),t*6+i,.65);
   }
   burst(31,0,-6,101,age+.09);
  }else pair(()=>{
   const f=S((age+.21)/.22);
   for(let j=0;j<3;j++)sweep(u=>[21+j*19+u*17,-u*(112-j*26)],0,f,5,'#fc902285');
  });
 }else if(id===1){
  const f=S((t-.16)/.67),bounce=sin(PI*S((age+.06)/.42));
  c.globalAlpha=max(alpha,hold*(front ? .68:.38));
  if(!front)at(0,-70,.18*sin(t*1.8),grow,()=>{
   orb(0,0,68,'#6c3e28');ellipse(0,0,65,65,0,gold,4);
   for(let j=0;j<12;j++)at(0,0,j*PI/6,1,()=>{
    path('M-14 -56L-9 -34L9 -34L14 -56Z','#c2783a',gold);
    path('M-10 -64L0 -'+(67+19*f+9*bounce)+'L10 -64Z','#db9953',gold,1.6);
    orb(0,-49,3,ivory);
   });
  });else pair(()=>{
   for(let k=0;k<2;k++)at(54+k*15+14*bounce,-49,0,f,()=>{
    path('M-9 -28L12 0L-9 28L0 0Z','#ffaf39',ivory);
   });
  });
 }else if(id===2){
  const f=S((t-.48)/.57);
  c.globalAlpha=max(alpha,hold*(front ? .74:.41));
  if(!front)at(0,-109+26*f+3*sin(t*3),0,grow*(.78+.22*f),()=>{
   path('M-90 0L-68 -24L-59 -44L-39 -33L-12 -81L0 -74L12 -87L41 -28L60 -57L91 0L18 20Z','#244955',gold,2);
   path('M-64 -15L-12 -81L-21 -49L-6 -55L12 -87L18 -40L39 -22L-2 -34L-26 -23L-32 -37Z','#71b7a4');
   path('M-32 -50L-12 -81L0 -74L12 -87L27 -52L9 -65L-4 -53L-8 -65Z',ivory);
   path('M-70 -10L-59 -44L-47 -21L-56 -25ZM32 -9L60 -57L58 -34L79 -10L54 -23Z','#588e87');
   for(let k=-2;k<=2;k++)line(k*12,-8,k*12+6,-17-9*cos(k),1,'#eed294');
   pair(()=>{cloud(57+sin(3*t)*8,-9,.81);line(44,9,44,73,1.2,gold)});
  });else pair(()=>{
   const Y=-74+58*f;
   path('M42 '+Y+' l-9 11 9 12 9 -12Z','#973b23',gold,1.8);
   line(42,Y+22,0,Y+29,1.35,gold);
   point(42,Y+11,6);
  });
 }else if(id===3){
  // Tilt whole sections of bedrock apart in succession.
  const q=S(age/.72);
  for(let j=-3;j<=3;j++){
   if(front!==(abs(j)===3))continue;
   const f=S((t-.18-(3-j)*.1)/.32);
   at(j*(22+q*5),6-q*25,j*(.053+.071*q),f*(.94-.39*q),()=>{
    const h=94+27*sin(j*1.8);
    path('M-14 0V-'+h+'l14 -15 16 7V0Z','#65312b',gold,1.8);
    path('M-14 -'+h+'l14 -15 16 7 -11 13Z','#fa9a50',ivory);
    path('M6 -'+(h-5)+'l-10 24 11 12 -6 31',null,'#ff7c32',3);
    chip(0,-h-32-23*q,j+t*4,.8);
   });
  }
  if(front)burst(27,0,-14,108,age+.18);
 }else if(id===4){
  c.globalAlpha=max(alpha,hold*(front ? .6:.44));
  if(!front)pair(()=>{
   for(let j=0;j<3;j++)at(31*j,-1,0,S((t-.14-j*.23)/.46),()=>{
    const h=j===2?117:87;
    path('M-16 0V-'+h+'h9v9h12v-9h11V0Z','#214657',gold,1.6);
    for(let k=0;k<5;k++)line(-15,-16*k,15,-16*k,1,'#77babb');
    if(j===2){
     at(0,-117,0,1,()=>{
      path('M-32 2Q-13 2 0 -26Q13 2 32 2L18 9H-18Z','#1b4144',gold,2);
      point(0,-26,6);
     });
     path('M-9 -92H9V-51L0 -43L-9 -51Z','#128776',ivory);
    }
   });
  });else pair(()=>{
   path('M0 8L50 -3L78 -24L74 -2L55 11L0 16Z','#254456',gold,2);
   point(53,3,6);
  });
 }else if(id===5){
  const f=S(t/1.26);
  if(!front)at(gap,dy-109,0,grow,()=>{
   halo(0,0,78,'#ffd04896');
   path('M-10 -43H10L6 -27Q27 -13 13 -1Q48 37 0 41Q-48 37 -13 -1Q-27 -13 -6 -27Z','#a96424',gold,2);
   path('M-19 0H19M-15 -38H15',null,'#ffcd64',5);
   path('M11 -1 Q48 -11 28 22 L23 33 M-6 -26 Q10 -20 8 -11',null,ivory,1.5);
   path('M22 31L33 30L36 49L27 42L24 51Z','#ac2821',gold);
   orb(0,19,15*f,'#ffda5e');point(0,16,11);
  });else for(let j=-1;j<=1;j++){
   const flow=u=>[gap*u+j*50*(1-u),dy*u+9-98*u**4+(1-u)*12*sin(u*9+j*2)];
   sweep(flow,0,S(t/.58),2.3,'#ffc24a');
   for(let k=0;k<4;k++){
    const u=S((t-.085*k-.06*abs(j))/.98),[X,Y]=flow(u);
    halo(X,Y,16,'#ffd14eae');point(X,Y,7);
   }
  }
 }else if(id===6){
  if(!front)for(let k=-2;k<=2;k++){
   const f=S((t-.11-[.145,0,.66,.46,.285][k+2])/.46);
   at(k*39,-134+abs(k)*27-28*(1-f),.15*k,grow*f,()=>{
    path('M-15 -27H15V24L0 39L-15 24Z','#963e2a',gold,2);
    path('M-10 -18H10V20L0 30L-10 20Z','#5d2824',gold);
    line(-21,-27,21,-27,3,gold);
    c.fillStyle=ivory;c.font='bold 18px KaiTi,serif';c.textAlign='center';c.fillText('恆華嵩泰衡'[k+2],0,9);
    point(0,39,6);
   });
  }else{
   const f=S((t-.72)/.51);
   for(let j=0;j<5;j++)at(0,0,0,1,()=>{
    const a=j*T/5+t*.56,b=a+T*.4;
    line(81*f*cos(a),23*f*sin(a),81*f*cos(b),23*f*sin(b),1.45);
   });
  }
 }else if(id===7){
  const f=S(t/1.32);
  if(!front)at(0,-91+11*f,0,grow,()=>{
   array(0,-25,68,1,.15*t);
   halo(0,-28,86,'#ffbd5896');
   pair(()=>{
    path('M0 -61Q29 -60 23 -27L17 -12Q93 2 69 38L92 62Q67 85 0 73','#775038',gold,2);
    path('M12 -10Q72 9 45 31L23 20L27 51L78 55Q56 79 0 62','#cc8d45',gold,1.6);
    path('M4 -35Q14 -28 20 -36M20 -7Q37 -4 47 8M21 -3Q30 13 26 21',null,ivory,1.7);
    at(47,27-19*f,0,1,()=>{
     path('M-8 13L-17 -6L-12 -14L-6 -3L-6 -32Q0 -43 6 -36L12 -17L11 5L7 13Z','#e0b469',gold);
     point(0,-8,6);
    });
   });
   path('M-18 -17Q0 9 18 -17M-14 -21Q0 -5 14 -21M-10 -55Q1 -52 10 -55',null,gold,1.5);
   orb(0,-67,11,'#906137');point(0,-47,8);
  });else pair(()=>cloud(45+26*f,-6+3*sin(3*t),.93));
 }else if(id===8){
  const f=S((t-.25)/.91),q=S(age/.61);
  if(!front)pair(()=>{
   at(0,-164+73*f-42*q,0,grow,()=>{
    path('M0 -14L44 6L49 -2L104 21L83 -16L32 -43L13 -26Z','#5e374b',gold,2);
    path('M7 -15L40 -1L45 -11L88 9L56 -17L30 -32Z','#bb6350');
   });
   at(0,23-67*f+44*q,0,grow,()=>{
    path('M0 8L21 -21L48 -6L99 -33L84 11L42 36Z','#61332c',gold,2);
    path('M21 -21L48 -6L99 -33L72 -8L42 5Z','#ec9951');
   });
  });else{
   const f=S((age+.24)/.26);
   at(0,-68,0,.84*f,()=>{
    path('M-97 15L-44 -6L-34 0L-9 -15L-2 -78L10 -16L46 -6L101 -26L60 -1L25 7L4 4L-16 57L-7 4L-31 12L-51 5Z',ivory,gold,2);
    burst(34,0,0,119,age+.04);
   });
  }
 }
 if(front){c.globalAlpha=hit*.58;halo(0,-48,53,gold+'eb');point(0,-48,hit*18)}
 c.restore();
}

const trimDb=[-6.0, -6.8, -2.9, -4.2, -6.3, -3.6, -3.0, -2.4, -2.6];
const ids=['element-5-2','element-5-3','element-5-4'];
const routes=new Map(cues.map(([,sound,hit],index)=>[
 ids[Math.floor(index/3)]+'-0'+(index%3+1),
 {index,sound:'dungeon_'+sound,hit,trim:10**(trimDb[index]/20),paint}
]));
root.PixelEarthArt={paint,cues,trimDb,route:id=>routes.get(id)};
})(window);
