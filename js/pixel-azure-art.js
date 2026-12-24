(function(root){
'use strict';
const ids=["azure-herb-kick", "azure-mossstone-smash", "azure-shadow-pounce", "azure-vine-snare", "azure-ambush-cleave", "azure-cloudpiercer-arrow", "azure-ironmane-rend", "azure-vein-spit", "azure-clifffall-crush", "azure-cliff-bulwark", "azure-blackwind-flash", "azure-gale-cleave", "azure-pineroot-prison", "azure-ancient-sap-renewal"];
const cues=[
 ["靈草蹬擊", "herbkick", 0.72],
 ["苔岩重砸", "mossfall", 1.04],
 ["迅影撲咬", "quickbite", 0.68],
 ["青藤纏足", "anklebind", 1.02],
 ["伏徑斬", "pathcut", 0.83],
 ["穿雲箭", "cloudshaft", 0.95],
 ["鐵鬃撕裂", "ironrend", 0.89],
 ["靈脈蝕液", "vitriol", 1.09],
 ["斷崖墜擊", "cragdrop", 1.17],
 ["崖壁護陣", "cliffward", 1.24],
 ["黑風瞬斬", "nightflash", 0.76],
 ["罡風橫斬", "galesweep", 1.13],
 ["古根盤鎖", "pinecoil", 1.32],
 ["松髓回生", "ambersap", 1.38]
];

const trimDb=[-7.0, -8.4, -6.7, -4.7, -10.0, -5.5, -12.0, -10.6, -7.3, -5.0, -11.3, -10.0, -4.4, -3.8];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2],up=Math.sin;
 let x=0,y=0,angle=0,alpha=1,flip=1;
 const rush=(start,end,hold,back)=>S((a+start)/end)-S((a-hold)/back);
 if(id===0){
  const k=rush(.53,.49,.07,.56);
  x=-(gap-65)*k;y=-dy*k-52*up(Math.PI*k);
  flip=1-2*rush(.31,.16,.08,.14);angle=.21*k;
 }else if(id===1){
  y=-14*up(Math.PI*S((t-.18)/.86));x=-29*rush(.39,.4,.08,.51);
 }else if(id===2){
  const k=rush(.33,.31,.03,.47);
  x=-(gap-49)*k;y=-dy*k-21*up(Math.PI*k);
 }else if(id===4){
  const hide=S(t/.37),out=S((a+.31)/.19),ret=S((a-.08)/.24),home=S((a-.38)/.32);
  alpha=1-hide+out-ret+home;
  if(t>.4&&a<.37){flip=-1;x=-gap-48-25*(1-out);y=-dy}
 }else if(id===5)x=11*rush(.84,.32,-.57,.14);
 else if(id===6){
  const k=rush(.51,.43,.12,.61);
  x=-(gap-78)*k;y=-dy*k-32*up(Math.PI*k);
 }else if(id===7)angle=.14*rush(.98,.19,-.62,.18);
 else if(id===8){
  const k=rush(.93,.89,.18,.72);
  x=-(gap-49)*k;
  y=-dy*k-76*up(Math.PI*k);
 }else if(id===10){
  const k=S((a+.22)/.29);
  x=-(gap+54)*(k-S((a-.39)/.14));y=-dy*(k-S((a-.39)/.14));
  alpha=1-S((a-.14)/.23)+S((a-.55)/.3);
 }else if(id===11)x=-54*rush(.77,.39,-.21,.62);
 return {x,y,angle,alpha,flip};
}
function attackFrame(id,t){
 const a=t-cues[id][2];
 const release=[.17,.38,.24,.61,.22,.53,.31,.58,.28,.63,.19,.59,.84,.7][id];
 return t<.09||a>.37?0:a< -release?1:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y,angle,alpha,flip}=movement(id,t,gap/unit,dy/unit);
 c.globalAlpha*=Math.max(0,Math.min(1,alpha));
 c.translate(ex+x*unit,my+(y-48)*unit);
 c.rotate(angle);c.scale(flip,1);c.translate(-ex,48*unit-my);
}
const palette=[
 ['#eeffa4','#7fe04a','#286136'],['#e4ef9e','#9fa252','#564332'],['#fff3ba','#ff9c35','#693452'],
 ['#d6ff9a','#31cd7a','#17593c'],['#ffe4ae','#df8c28','#41361e'],['#e6ffff','#76dfff','#2859a9'],
 ['#f8d3bc','#e73635','#801731'],['#f6ff90','#83ea32','#33703d'],['#ffdc8c','#f9792d','#743524'],
 ['#ffe892','#c99648','#574432'],['#ddbaff','#9856e2','#211135'],['#caffff','#5db9dc','#134560'],
 ['#ffda8a','#b68848','#533127'],['#ffffa2','#7cda62','#24794f']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const linger=[3,6,7,9,12].includes(id)?(arena.persistent?1:1-S((t-2.41)/.39)):0;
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
  mist(tx,ty-61,135,deep+'ca');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
  if(![0,2,4,6,8,10].includes(id))fade(.64,()=>array(sx,sy,57*open,.21,t*.51));
 }
 c.translate(tx,ty);
 c.globalAlpha=max(alpha,linger*f*(front ? .61:.72));
 function rock(x,y,b,s){
  at(x,y,b,s,()=>{
   path('M-10 -5L-3 -13L9 -8L12 3L2 10L-9 6Z','#704136',light,.8);
   path('M-10 -5L-3 -13L9 -8L1 -2Z','#edbd71');
   path('M1 -2L9 -8L12 3L2 10Z','#aa6945');
  });
 }
 function echo(delay,power){
  const pose=movement(id,t-delay,D,Y);
  fade(power,()=>{
   const x=D+pose.x,y=Y+pose.y;
   if(arena.echo)return arena.echo(c,x,y);
   const [art,im]=arena.actors.foe;
   if(!art||!im?.naturalWidth)return;
   if(root.PixelBattleMotion?.sprite(c,art.id,2,x,y,102))return;
   const r=102/art.bounds.height;
   c.drawImage(im,x-art.foot.x*r,y-art.foot.y*r,im.width*r,im.height*r);
  });
 }
 function blossom(X,H,s){
  at(X,H,t, s,()=>{
   for(let k=0;k<5;k++)oval(7*sin(k*T/5),7*cos(k*T/5),4,8,'#fff9ea','#f3bde0',.7,-k*T/5);
   oval(0,0,4,4,'#ffbf43');
  });
 }
 if(id===0){
  if(!front){
   const k=S((a+.53)/.49);
   for(let j=0;j<3;j++)silk(u=>[D-(D-62)*u,Y*(1-u)-24+j*8-(51+j*6)*sin(PI*u)],1.8,q,k);
   for(let j=0;j<13;j++){
    const u=j/13;
    if(u<k)leaf(D-(D-57)*u,Y*(1-u)-19-52*sin(u*PI)+sin(j*7)*17,j+t*5,.51*(1-q));
   }
  }else{
   const k=S((a+.15)/.17);
   for(let j=0;j<2;j++)silk(u=>[65-103*u,-35-j*16+32*u-8*sin(PI*u)],4,S(a/.27),k);
   for(let j=0;j<8;j++)leaf(17+53*q*cos(j*2.4),-36+50*q*sin(j*2.4),j+5*q,.67*sin(PI*q));
   spray(7,-41,82,18);
  }
 }else if(id===1){
  const v=S((t-.52)/.52),X=(D-54)*(1-v),H=Y*(1-v)-104-29*sin(v*PI)+80*v;
  if(!front)for(let j=-2;j<=2;j++)brush(u=>[(D-54)*(1-u)+j*9,Y*(1-u)-104-29*sin(u*PI)+80*u],2,'#c5ff86aa',S((a+.15)/.31),v);
  else{
   fade(1-S(a/.22),()=>at(X,H+8,-.4+v*.63,open*.86,()=>{
    path('M-49 -2L-31 -29L14 -36L42 -23L50 10L26 29L-37 23Z','#463731','#ffe5a1',1.4);
    path('M-48 -3L-23 -12L-7 12L-36 22ZM-6 10L8 -20L40 -11L24 25Z','#8f784f');
    path('M-46 -9L-29 -34L13 -41L44 -25L33 -10L23 -16L14 -9L-21 -6L-25 5Z','#62832d','#c3ef68');
    for(let k=-3;k<=3;k++)leaf(k*10,-23-7*cos(k),k*.47,.58,'#80ae39');
   }));
   for(let j=0;j<20;j++){
    const x=94*q*cos(j*2.4),y=4-(34+j*3)*sin(PI*q);
    if(j%3)rock(x,y,j+q*5,1.1*sin(PI*q));else leaf(x,y,j,.74*sin(PI*q));
   }
   fade(1-q,()=>ripple(0,2,94*q,2.5));
  }
 }else if(id===2){
  if(!front){
   fade(S((a+.31)/.17)*(1-S(a/.29)),()=>{for(let k=1;k<=4;k++)echo(.049*k,.47-.09*k)});
   for(let j=0;j<5;j++)brush(u=>[D*(1-u),-29-8*j-24*sin(PI*u)],2,'#e7b780bb',q,f);
  }else{
   fade(1-S(a/.25),()=>at(4,-32,0,S((a+.23)/.19),()=>{
    for(const side of [-1,1])for(let j=-2;j<=2;j++){
     const h=side*(16+23*(1-f)-abs(j)*2);
     at(j*11,h,side===1?PI:0,.8,()=>path('M-6 0L0 22L7 0Q0 -6 -6 0',white,'#a45a1d'));
    }
   }));
   spray(1,-27,54,13,a+.03);
  }
 }else if(id===3){
  for(let j=0;j<3;j++){
   const v=S((t-.13*j)/.74);
   const coil=u=>[cos(u*T)*(54-17*f-4*j+3*sin(t*3+j)),4-16*j+9*sin(u*T)];
   const start=front?0:1;
   const arc=u=>coil((u+start)*.5);
   brush(arc,5,'#154d2a',0,v);silk(arc,2.9,0,v);
   for(let k=0;k<4;k++)leaf(...arc(.25*k),k+j+t*.27,.41*v);
   if(front&&j===1)blossom(...arc(.6),.72*v);
  }
  if(!front)pair(()=>silk(u=>[98*(1-u),4+6*sin(12*u)],2.6,0,f));
 }else if(id===4){
  if(!front){
   for(let j=0;j<29;j++){
    const r=sin(2.4*j),X=-61+42*r;
    leaf(X,5,r*.7-.2,open*(1.2+.64*cos(j)),'#687a29');
   }
   fade(sin(PI*f),()=>mist(-61,-37,66,'#060c0ff7'));
  }else{
   const v=S((a+.21)/.23);
   const strike=u=>[-68+134*u,-12-114*u*u];
   brush(strike,10,'#24131c',S(a/.35),v);
   silk(u=>[strike(u)[0],strike(u)[1]+5],3,S(a/.35),v);
   for(let j=0;j<12;j++)leaf(-62+q*(42+j*9),-5-95*sin(PI*q)*abs(sin(j*5)),j+q*5,.62*sin(PI*q),'#718530');
   spray(-7,-49,71,12);
  }
 }else if(id===5){
  const run=S((t-.42)/.59),X=D-47-(D+37)*run,H=Y*(1-run)-57-9*sin(run*PI);
  for(let j=0;j<3;j++){
   const x=D*(154-j*64)/239,u=S((t-.48-j*.117)/.29);
   if(front!==(j===1))continue;
   fade(1-u*.51,()=>{
    for(const sign of [-1,1])for(let k=0;k<8;k++){
     const h=-56+sign*(6+5*cos(k*7)+u*(21+6*sin(k*6.7)));
     oval(x-26+k*7,h,10,6+3*cos(k*7),'#c4efff6a');
     brush(v=>[x-31+63*v,h+4*sin(v*6+k)],.68,white);
    }
   });
  }
  if(front){
   for(let j=-2;j<=2;j++)brush(u=>[X+(D-45-X)*u,H+Y*run*u+u*j*4+4*sin(9*u+j)],1.7,light+'ce',q,1);
   fade(1-S(a/.22),()=>at(X,H,-.04,1,()=>{
    path('M0 0L24 -10L18 0L24 10Z','#83ecff',white,1.7);
    path('M18 0H101',null,white,2.3);
    path('M71 0L85 -9H100L92 0L100 9H85Z','#5edaf4',light);
   }));
   spray(0,-53,70,17);
  }
 }else if(id===6){
  if(!front){
   const X=D+movement(id,t,D,Y).x;
   for(let j=0;j<13;j++){
    const b=j/12;
    at(X+21*b,-52,-.42+b*1.91,(.83+.16*cos(j*5))*open*(1-q),()=>path('M-7 0L0 -76L9 -21Z','#4c5363','#f6e7c7'));
   }
  }else{
   for(let j=-1;j<=1;j++){
    const v=S((a+.31-j*.08)/.26);
    const scar=u=>[(1-.62*q)*(63-127*u)+j*14,-93+82*u+j*8+sin(u*13+j)*3];
    brush(scar,6-3*q,'#65172b',0,v);
    silk(scar,2.6-q,0,v);
    fade(1-q,()=>brush(u=>[scar(u)[0],scar(u)[1]-6],2,'#e4f5ff',0,v));
    const h=(t+j*.3)%1;
    if(h>0)fade(sin(h*PI),()=>oval(...scar(.6),2,5+5*h,'#fd5054'));
   }
   spray(0,-53,92,17);
  }
 }else if(id===7){
  if(!front){
   for(let j=0;j<4;j++){
    const v=S((t-.29-j*.087)/.57);
    const arc=u=>[(D-46)*(1-u)+sin(j*4)*27*u,Y*(1-u)-51-72*sin(PI*u)+8*j*u];
    brush(arc,4,'#9ee532',max(0,v-.34,S((a+.13)/.36)),v);
    oval(...arc(v),6,5,'#9ddc16',white);
   }
   oval(0,3,58*f,10*f,'#7eb82cc2','#c8ff57');
  }else{
   for(let j=0;j<19;j++){
    const u=(t*.84+j*.618)%1,X=44*sin(j*4.7);
    fade(f*sin(PI*u),()=>oval(X,-9-64*u,2+j%4,2+j%4,'#508329ad',light));
   }
   pair(()=>at(32,-44,0,f,()=>{
    path('M-9 -25L13 -31L22 -13L9 -3L15 4L3 23L-2 8L-13 1L-8 -7Z','#466535c1',light);
    for(let j=0;j<3;j++)oval(j*6,-2+sin(t*4+j)*7,3,4+j*3,'#b8f538');
   }));
  }
 }else if(id===8){
  const drop=S((a+.45)/.46);
  if(!front){
   for(let j=0;j<9;j++){
    const X=49+52*sin(j*7);
    brush(u=>[X+85*(1-u),-171+155*u],2.3,'#ffac64bd',q,drop);
   }
   for(let j=0;j<10;j++){
    const b=j*T/10;
    at(26,2,b,1,()=>{
     c.scale(1,.44);
     const crack=u=>[112*u,9*sin(14*u+j)];
     brush(crack,5,'#291a24',0,drop);silk(crack,1.8,0,drop);
    });
   }
  }else{
   for(let j=0;j<16;j++){
    const v=S((a+.32-j*.013)/.39);
    const X=39+(62+43*q)*cos(j*4),H=-157+158*v-47*sin(q*PI)*abs(sin(j));
    rock(X,H,j+v*4,(.75+j%4*.35)*v*(1-q));
   }
   fade(1-q,()=>ripple(15,3,34+87*S((a+.07)/.42),3));
   spray(21,-7,119,29);
  }
 }else if(id===9){
  if(!front)array(0,-53,84*f,1,.19*t);
  for(let j=0;j<6;j++){
   const b=(j+.5)*T/6;
   if(front!==(sin(b)>0))continue;
   const u=S((t-.202*j+.09)/.33);
   const X=79*cos(b),H=20*sin(b),tall=front?(j===1?29:54):110;
   at(X,H,0,1,()=>{
    c.scale(1,u);
    path('M-22 0V-'+(tall-16)+'L-12 -'+tall+'L17 -'+(tall-5)+'L23 -'+(tall-20)+'V0Z',wash(-tall,tall,'#917c54','#3e3735'),light,1.4);
    path('M-15 -2L-11 -'+(tall-6)+'L-3 -'+(tall-10)+'L-7 -2Z','#c69553');
    at(6,-tall*.47,0,.7,()=>path('M0 -16L10 0L0 16L-10 0ZM0 -7V7',null,light,2));
    for(let k=0;k<4;k++)rock(-15+k*9,1,k,.43);
   });
  }
  if(front)ripple(0,4,93*f);
 }else if(id===10){
  const v=S((a+.2)/.25);
  if(!front){
   fade(1-S(a/.29),()=>{for(let k=1;k<7;k++)echo(.035*k,.4-.047*k)});
   for(let k=0;k<4;k++){
    const wake=u=>[D-(D+68)*u,Y*(1-u)-51+k*7+18*sin(6*u+k*.8)];
    brush(wake,8,'#0b081ce0',S(a/.41),v);
    brush(wake,1,light,S(a/.36),v);
   }
  }else{
   fade(1-S((a-.06)/.38),()=>{
    const cut=u=>[-89+228*u,7-146*u];
    brush(cut,13,'#100c22',0,v);
    brush(cut,3.8,'#aa69f1',0,v);
    brush(cut,1.5,white,0,v);
    spark(1,-51,1,3.7*flash);
   });
   for(let j=0;j<22;j++)at(-8+93*q*cos(j*2.4),-61+74*q*sin(j*2.4),j+q*4,sin(PI*q),()=>path('M0 0L-4 -19L6 -11Z','#110c25',light));
  }
 }else if(id===11){
  const v=S((t-.5)/.77);
  if(!front){
   for(let j=0;j<4;j++){
    const wind=u=>[D-(D+49)*u,Y*(1-u)-49+28*sin(j*PI/2-7*u+t*5)];
    silk(wind,1.7,q,v);
   }
  }else{
   fade(1-q,()=>at(D-50-(D+11)*v,Y*(1-v)-49,.08,1,()=>{
    const edge=u=>[215*u,-34*sin(PI*u)];
    brush(edge,14,'#187caaac');silk(edge,5);
    for(let j=0;j<3;j++)brush(u=>[195*u,7*j-19*sin(PI*u)],2.1,'#97f7ffca');
    spark(6,0,1.57,2.39);
   }));
   for(let j=0;j<18;j++){
    const u=S((a+.43-j*.016)/.64);
    leaf(155-226*u,-48+48*sin(j*1.65+u*3),j+u*7,sin(PI*u)*.43,'#6ab4a3');
   }
  }
 }else if(id===12){
  for(let j=0;j<7;j++){
   const b=(j+.36)*T/7;
   if(front!==(sin(b)>0))continue;
   const k=S((t-.08*j)/.81);
   const root=u=>[(86-45*u)*cos(b+u*.81)+13*sin(8*u+j),16*sin(b)-u*(front?65:116)+9*sin(10*u+j)];
   brush(root,11,'#412514',0,k);brush(root,7,'#955629',0,k);brush(root,1.6,light,0,k);
   for(let n=0;n<4;n++){
    const [x,y]=root(.18+n*.18);
    const fork=u=>[x+29*u*sin(n*4+j)+4*sin(u*7),y-23*u+6*sin(7*u)];
    brush(fork,3.7,'#bd8141',0,S((k-.21*n)*6));
   }
  }
  if(front){
   for(let j=0;j<2;j++)for(let k=0;k<13;k++){
    const u=k/12,b=.48*j-.24;
    const x=-56+112*u;
    fade(S((t-.68-u*.36)/.24),()=>oval(x,-42+x*b+9*sin(PI*u),7,k%2?2.2:4,null,light,1.75,b));
   }
   at(0,-31,0,S((a+.22)/.21),()=>{
    path('M-9 -6V-13Q0 -28 9 -13V-6M-15 -6H15V12L0 19L-15 12Z','#664424',light,2);
    path('M-3 6A4 4 0 1 1 3 6L5 12H-5Z',light);
   });
  }
 }else if(id===13){
  if(!front){
   for(let j=0;j<9;j++){
    const b=j*2.4,v=S((t-.058*j)/.89);
    const vein=u=>[cos(b)*(103-95*u)+14*sin(6*u+j),sin(b)*17*(1-u)-97*u*u];
    silk(vein,2.1,0,v);
    mist(...vein(v),22,'#fed456ab');
   }
   for(let j=-4;j<=4;j++){
    const X=17*j,H=-127+abs(j)*14;
    at(X,H,j*.21,f,()=>{
     for(let n=-4;n<=4;n++)leaf(0,0,n*.33,.74-.05*abs(n),'#488c42');
    });
   }
  }else{
   const v=S((t-.18)/1.2);
   at(0,-9-63*v,0,v*(1-q),()=>{
    mist(0,0,52,'#ffcb42d7');
    path('M0 -32C-6 -18 -31 4 -9 17Q0 22 9 17C31 4 6 -18 0 -32',wash(-32,52,'#ffec8d','#ed8719','#fff291'),white,1.5);
    path('M-9 -3Q-15 9 -4 11',null,white,2);
   });
   for(let j=0;j<25;j++){
    const u=(j*.618+t*.51)%1;
    spark(68*cos(j*7),-132*u,t,.75*sin(PI*u));
   }
   fade(1-q,()=>ripple(0,-86*q,68*f,1.8));
  }
 }
 if(front){
  c.globalAlpha=flash*.49;mist(0,id===3||id===8?-12:-46,48,light+'de');
 }
 c.restore();
}

const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelAzureArt={ids,cues,trimDb,paint,movement,attackFrame,route:id=>routes.get(id)};
})(window);
