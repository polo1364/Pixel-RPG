(function(root){
'use strict';
const cues=[["護法真君","sealwheel",1.3],["狂戰真君","axlecleave",1.18],["影殺真君","phantomfan",0.99],["道法真君","heavenedict",1.55],["鐵壁真君","bastionwheel",1.42],["劍仙真君","rainbowsword",1.34],["鏈甲真君","mantrabeads",1.44],["靈智真君","lotusorrery",1.58],["雲霄真君","skyplumes",1.25]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const levels=[[-7.3, -7.8, -7.3, -8.3, -7.2], [-7.9, -8.6, -9.0, -8.6, -8.6], [-6.0, -6.5, -5.5, -4.4, -6.3], [-6.4, -8.0, -6.2, -6.2, -7.2], [-6.8, -6.8, -6.9, -7.1, -7.0], [-7.3, -8.5, -7.3, -7.7, -7.9], [-5.6, -8.2, -5.9, -5.0, -6.2], [-6.3, -8.2, -5.3, -6.7, -6.8], [-6.5, -7.9, -6.7, -6.6, -7.5]];
function heroPose(id,t,gap,unit){
 const a=t-cues[id][2],S=PixelSpiritArt.smoothStep;
 const go=S((a+.56)/.55)*(1-S((a-.19)/.63));
 const dash=S((a+.22)/.27)*(1-S((a-.19)/.28));
 const travel=id===2?gap+Math.min(49*unit,gap*.24):Math.max(0,gap-[193,113,0,230,141,155,194,227,187][id]*unit);
 const lift=[6,39,13,24,0,15,3,32,58][id]*unit*Math.sin(Math.PI*S((a+.74)/(id===1 ? .73 : 1.34)));
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.29?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx:travel*(id===2?dash:go),lift,flip:id===2&&travel*dash>gap+4*unit?-1:1,frame,sword};
}
const palette=[
 ['#fff2aa','#ff6134','#762130'],['#edffff','#54dcff','#144787'],['#fff8fe','#c194ff','#48228b'],
 ['#e9ffb1','#56eb96','#105440'],['#fff4c2','#efb04b','#6f3722']
];
function paint(c,id,t,front,arena,pick){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration;
 const open=S(t/.29),flash=exp(-abs(a)*12);

 const alpha=open;if(!alpha)return;

 const [light,ink,deep]=palette[pick];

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
  c.globalAlpha*=1-S((a-.14)/.48);
  c.fillStyle=wash(0,arena.height,'#120d2eee','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
const spin=S(t/(duration-.32)),fly=S((a+.34)/.34),out=1-S((a-.12)/.5);
 const burn=S((a+.05)/.16),cx=[-113,-93,-117,-24,-106,-117,-111,-109,-99][id],cy=[-77,-78,-70,-119,-69,-78,-67,-69,-95][id];
 const forms=[
 'M0 -23L18 -11L18 11L0 23L-18 11L-18 -11Z',
 'M-31 -18Q0 -4 31 -18L13 6L6 5L0 30L-6 5L-13 6Z',
 'M0 -31L10 -2L-4 19L-3 2L-12 7Z',
 'M-13 -26H13V27L2 22L-13 27Z',
 'M0 -24L22 -15L18 10L0 29L-18 10L-22 -15Z',
 'M0 -53L6 -35L4 4L16 0L12 9L3 10V25H-3V10L-12 9L-16 0L-4 4L-6 -35Z',
 'M-18 0A18 18 0 1 0 18 0A18 18 0 1 0 -18 0Z',
 'M0 -35Q30 -4 0 22Q-30 -4 0 -35Z',
 'M0 -39Q-20 -20 -10 1L-6 -3L-5 10L0 25Q11 6 12 -10L7 -6L12 -18Z'
 ];
 function relic(x,y,b,k,j){
  const [p,q,r]=palette[j];
  at(x,y,b,k,()=>{
   mist(0,0,33,q+'86');
   path(forms[id],wash(-28,51,p,q,r),p,1.45);
   path(forms[id],null,r,.57);
   if(id===0||id===3||id===4||id===6){
    at(0,0,-b,1,()=>{
     oval(0,0,12,12,r,p);
     c.fillStyle=p;c.font='bold 16px serif';c.textAlign='center';c.textBaseline='middle';
     c.fillText('火冰雷木土'[j],0,1);
    });
    if(id===3)path('M-7 -19H7M-4 -16H4M0 13V18L6 15',null,r,2);
    if(id===4)path('M-15 -15L0 -20L15 -15M-11 10L0 22L11 10',null,p,2);
   }else{
    path('M0 -23L3 -2L0 15L-3 -2Z',r,p,1);
    spark(0,-6,0,.72);
   }
  });
 }
 function orbit(j){
  const b=(j-pick)*T/5+(spin-1)*T*1.14+[-.2,-.43,-.17,-1.57,0,-.48,.18,-.7,-1.17][id];
  const x=cx+[67,67,72,86,62,74,69,42,78][id]*cos(b);
  const y=cy+[61,59,46,22,62,40,43,43,44][id]*sin(b);
  return [x,y,b];
 }
 const [ox,oy,angle]=orbit(pick);
 const x=ox*(1-fly),y=-48+(oy+48)*(1-fly)-[0,44,6,0,0,10,53,0,23][id]*sin(PI*fly);
 if(!front){
  fade(1-S((a+.29)/.46),()=>{
   mist(cx,cy,98,deep+'aa');
   if(id===0||id===3||id===4){
    const h=[61,0,0,22,62][id],r=[67,0,0,91,62][id];
    for(const k of [.76,1.04])oval(cx,cy,k*r,k*h,null,light,1);
    for(let j=0;j<30;j++){
     const b=j*T/30+spin*PI;
     oval(cx+r*.88*cos(b),cy+h*.88*sin(b),1,1,light);
    }
   }
   for(let j=0;j<5;j++){
    const [u,v,b]=orbit(j),q=palette[j][1];
    const tail=z=>[cx+(u-cx)*cos(z)+1.4*(v-cy)*sin(z),cy+(v-cy)*cos(z)-.68*(u-cx)*sin(z)];
    brush(tail,2.7,q);
    if(id===2||id===5||id===7)brush(w=>[cx+(u-cx)*w,cy+(v-cy)*w],4,q);
    if(id===6){
     const [X,Y]=orbit((j+1)%5);
     for(let n=1;n<=5;n++)oval(u+(X-u)*n/6,v+(Y-v)*n/6,7,3,null,'#efce92',1.6,Math.atan2(Y-v,X-u));
    }
    if(j!==pick||a<-.34)relic(u,v,[0,b+1.57,b+1.57,0,b+1.57,b+1.57,0,b+1.57,b+1.57][id],.91,j);
   }
   if(id===7)spark(cx,cy,t*3,2.7);
  });
  fade(out,()=>mist(0,-47,92,ink+'9e'));
 }
 if(front&&a>=-.34)fade(out,()=>{
  const arc=u=>[ox+(x-ox)*u,oy+(y-oy)*u-(id===6?31:id===8?16:0)*sin(PI*u)];
  if(id===6){
   for(let n=0;n<12;n++)oval(...arc(n/12),7,3,null,light,2,n*.45);
  }else if(id===7){
   for(let n=-1;n<=1;n++)silk(u=>[cx+(x-cx)*u,cy+(y-cy)*u+n*19*sin(PI*u)],3);
  }else if(id===1){
   silk(u=>[-102+128*u,-9-122*sin(u*2.4)],7,0,fly);
  }else if(id===8){
   for(let j=-1;j<=1;j++)silk(u=>[x+45*cos(u*4+j*2)*u,y-93*u],3);
  }else if(id===5||id===2){
   for(let j=-1;j<=1;j++)silk(u=>[x-171*u,y-44*u+j*16*sin(u*PI)],j?1.5:5);
  }else silk(arc,5);
  fade(1-S(a/.18),()=>relic(x,y,[0,angle+fly*2,1.87,0,1.4,1.83,t*4,angle,3.45][id],.91+.6*fly,pick));
 });
 if(a>-.05)fade(out,()=>{
  const R=burn*(1+.32*S(a/.48));
  if(!front){
   ripple(0,0,80*R,1.8);
   mist(0,-48,98*flash,light);
  }
  if(front)spray(0,-46,137,27,a+.11);
  if(id===3&&front)pair(()=>relic(64,-110+64*burn,0,.82,pick));
  if(id===7&&!front)for(let j=0;j<5;j++){
   const b=j*T/5+t;
   relic(78*cos(b),-55+59*sin(b),b+1.57,.77*burn,pick);
  }
  if(id===6&&front)for(let j=1;j<=6;j++)oval(-j*22,-45-25*sin(j*.5),12,5,null,light,1.8,j*.39);
  if(id===8&&!front)for(let j=0;j<4;j++)relic(-68+j*39,-131+j%2*15,-.65,.74,pick);
  // Shape the elemental release around the weapon's trajectory.
  const tilt=[0,.26,1.21,PI,.04,1.02,-.45,0,-.74][id];
  at(0,-48,tilt,1,()=>{
   const spread=[1,.86,.64,.91,1,.77,.69,.8,.78][id];
   c.scale(spread,1);
   c.translate(0,48);
   if(pick===0){
   for(let j=-4;j<=4;j++)if(front===(j%2===0)){
    const h=(front?44:124)-abs(j)*7;
    const flame=u=>[j*19*R+14*sin(5*u+t*11+j)*u,5-h*R*u];
    brush(flame,16*R,ink);brush(flame,8*R,light,0,.78);brush(flame,3*R,white,0,.5);
   }
  }else if(pick===1){
   for(let j=-3;j<=3;j++)if(front===(j%2===0))at(j*(id===5?13:18),4,j*(id===5?.07:.16),R*(front?.62:1.3),()=>{
    path('M0 -93L14 -39L6 0H-11L-14 -37Z',wash(-91,95,light,ink,deep),white);
    path('M0 -89L3 -36L-9 -3L-12 -37Z',light);
   });
  }else if(pick===2){
   if(front)at(0,-49,id===3?PI:0,R,()=>{
    path('M21 -122L-36 -29L-6 -37L-30 42L42 -63L8 -55Z',ink,light,2);
    path('M14 -104L-22 -40L5 -49L-20 26L29 -56L0 -47Z',white);
   });
   else pair(()=>path('M0 -56L48 -87L41 -66L92 -99L56 -60L70 -64L44 -26',null,ink,4));
  }else if(pick===3){
   pair(side=>{
    const branch=u=>[R*(id===4?63:25+42*sin(PI*u)),5-119*u*R];
    if(!front)silk(branch,4);
    for(let j=0;j<6;j++)if(front===(j%2===0))at(...branch(j/6),j%2?.95:-.82,R,()=>{
     path('M0 0Q-20 -16 0 -37Q18 -16 0 0Z',wash(-37,37,light,ink,deep),light);
     path('M0 1V-29',null,light);
    });
   });
  }else{
   for(let j=-2;j<=2;j++)if(front===(j%2===0))at(j*29,0,j*.19,R*(front?.66:1.32),()=>{
    path('M-25 0L-22 -67L-4 -89L24 -68L18 0Z',wash(-83,81,ink,deep),light,2);
    path('M-21 -67L-4 -89L24 -68L2 -59Z',light);
    path('M2 -59L-2 -29L6 -33L2 -8',null,ink,3);
   });
  }
  });
 });
 c.restore();
}

const elements=['fire','ice','thunder','wood','earth'];
const routes=new Map(classes.map((key,index)=>['shared/wu-xing-lun-zhuan/'+key,elements.map((element,pick)=>({
 index,heroPose,element,hit:cues[index][2],sound:'dungeon_'+cues[index][1]+'-'+element,trim:10**(levels[index][pick]/20),
 paint:(c,id,t,front,arena)=>paint(c,id,t,front,arena,pick)
}))]));
root.PixelWuxingArt={route:(key,element='fire')=>routes.get(key)?.[elements.indexOf(element)]};
})(window);
