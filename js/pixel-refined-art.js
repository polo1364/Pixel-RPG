(function(root){
'use strict';
const ids=["element-4-1-01", "element-4-1-02", "element-4-2-02", "element-4-2-03", "element-4-3-03", "element-4-4-02", "element-1-1-01", "element-1-4-02", "element-1-4-03", "element-2-4-01", "element-2-4-02", "element-2-3-01", "element-2-1-03", "element-2-2-02", "element-2-3-03", "element-3-2-02", "element-3-2-03", "element-3-4-02", "element-3-3-01", "element-3-3-02", "element-3-3-03", "element-5-4-01", "element-5-4-02", "element-5-4-03", "element-5-3-03", "dungeon-10-03", "element-3-4-01"];
const original=ids.map(id=>root.PixelDungeonArt.route(id));
const routes=new Map();
for(const [index,id] of ids.entries()){
 if(index===5||index===20)routes.set(id,{...original[index],index,paint:drawPair});
 else routes.set(id,{...original[index],index,paint:remake,caster});
}
function caster(c,id,t,gap,dy,unit){
 const S=PixelSpiritArt.smoothStep,a=t-original[id].hit;
 if(id===0||id===4||id===6){
  const k=S((a+.43)/.39)-S((a-.09)/.52);
  const reach=id===4?gap-53*unit:gap*(id===0?140:100)/239;
  c.translate(-reach*k,-dy*k-Math.sin(k*Math.PI)*21*unit);
 }
 if(id===8||id===17||id===26)c.translate(0,-17*unit*(S(t/.56)-S(a/.66)));
 if(id===25)c.globalAlpha*=1-S(t/.3)+S((t-1.1)/.23);
}
// All positions use the target's feet. The back pass carries the large silhouettes.
function remake(c,id,t,front,arena){
 const {PI,sin,cos,min,max,abs,exp}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy,px,py}=arena,D=sx-tx,Y=sy-ty,P=px-tx;
 const duration=original[id].hit,a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const held=[1,3,10,15,26].includes(id);
 const linger=held?(arena.persistent?1:1-S((t-2.41)/.39)):0;
 const alpha=open*(1-S((a-.21)/.78));
 const [light,ink,deep]=id<6?['#ffca5b','#ff4d15','#9e1536']:id<9?['#ffeab1','#e9a436','#753613']:
  id<15||id===25?['#d8ff99','#42dc9d','#106657']:id<21||id===26?['#b7fbff','#35baff','#143d99']:['#ffdf93','#e49656','#75452a'];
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
 function flame(x,y,r,s,k){
  at(x,y,r,s,()=>{
   const tongue=u=>[sin(u*7-8*t+k)*9*u,-55*u];
   brush(tongue,11,'#f42c0c90');
   brush(tongue,6,'#ff6618',0,.87);
   brush(tongue,3,'#ffdf67',0,.65);
   brush(u=>[8+sin(7*u+9*t+k)*6,-41*u],3,'#ff8c26c2');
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
  if(![0,4,6,17,22,26].includes(id))fade(.64,()=>array(sx,sy,57*open,.21,t*.51));
 }
 c.translate(tx,ty);
 c.globalAlpha=max(alpha,linger*f*(front ? .61:.72));
 if(id===0){
  // A leaping paw tears three progressively longer burns.
  if(!front)for(let j=0;j<4;j++){
   brush(u=>[D-D*133/239*u,Y*(1-u)-44-43*sin(PI*u)+j*6],2,light+'b0',q,S((a+.44)/.36));
  }else for(let j=-1;j<=1;j++){
   const v=S((a+.22-j*.046)/.235);
   const trace=u=>[87+j*20-182*u+31*u*u,-139+72*u+91*u*u+10*j];
   silk(trace,5.7,q,v);
   for(let k=0;k<8;k++){
    const u=.09*k+.17;
    if(u<v&&u>q)flame(...trace(u),.78,.32*sin(PI*u),k);
   }
   spray(...trace(.68),71,9,a+.13-j*.04);
  }
 }else if(id===1&&front){
  for(let j=0;j<9;j++){
   const u=S((t-.047*j)/.57),X=32*sin(j*5.3),H=-79+8*j;
   const trail=v=>[(D-31)*(1-v)+X*v,(Y-46)*(1-v)+H*v-(27+32*sin(j*7))*sin(v*PI)];
   silk(trail,1.4,max(0,u-.24),u);
   const [x,y]=trail(u),r=1+.35*sin(7*t+j);
   mist(x,y,16*r,'#ff441ddd');spark(x,y,j+t,r*.64);
   if(u>.98){
    const h=(j*.62+t*1.24)%1;
    flame(x,y+6,.18,.25*r,j);
    fade(1-h,()=>spark(x+sin(j+h*4)*6,y-36*h,.2,.37));
   }
  }
 }else if(id===2){
  const v=S((a+.18)/.22);
  if(!front){
   for(let j=0;j<21;j++){
    const b=j*2.4,r=(45+41*sin(j*5)**2)*v;
    flame(r*.52*cos(b),-55+r*.52*sin(b),b+1.57,(.63+.57*sin(j)**2)*v*(1-q),j);
   }
   mist(0,-52,97,'#ff3610ed');mist(0,-52,57,'#fff8a8fa');
  }else{
   for(let j=0;j<10;j++){
    const b=j*T/10;
    silk(u=>[(19+89*u)*cos(b+u*.29),-51+(13+72*u)*sin(b+u*.29)],2.6,q,v);
   }
   fade(1-v,()=>at(0,-51,5*t,1-v,()=>{
    mist(0,0,48,'#ff3d02e3');
    for(let j=0;j<5;j++)at(0,0,j*T/5,1,()=>silk(u=>[32*u*cos(3*u),32*u*sin(3*u)],3));
    spark(0,0,0,1.15);
   }));
   spray(0,-55,119,41);
  }
 }else if(id===3){
  for(let k=0;k<3;k++){
   const b=k*T/3+t*3.8;
   if(front!==(sin(b)>0))continue;
   const orbit=u=>[66*cos(b-u*1.9),-54+27*sin(b-u*1.9)+28*cos(b-u*1.9+k)];
   silk(orbit,5,0,open);
   flame(...orbit(0),-.19,.69,k);
  }
  if(!front)pair(()=>{
   for(let j=0;j<7;j++)flame(47+15*sin(j*3),-j*9,.52-.16*j,.57+.51*sin(j+t)**2,j);
   brush(u=>[72*sin(PI*u),-139*u],3,light+'bc');
  });
 }else if(id===4){
  const run=S((a+.43)/.39)-S((a-.09)/.52),X=D-run*(D-53);
  if(!front){
   for(let j=0;j<17;j++){
    const x=52*cos(j*2.4);
    flame(X+x,Y*(1-run),-x*.009+.83*run,(2.6-abs(x)*.029)*open,j);
   }
   for(let j=0;j<6;j++)silk(u=>[X+(D-53)*run*u,Y*(1-run+run*u)-20-11*j-41*sin(u*PI)+9*sin(8*u+t*7+j)],3,0,1);
  }else{
   for(let j=-2;j<=2;j++)flame(X+j*19,Y*(1-run)+2,.52,.83-.22*cos(j),j);
   spray(12,-32,113,31);
  }
 }else if(id===5){
  for(let j=0;j<5;j++){
   if(front!==(j%2===0))continue;
   const v=S((a+.96-j*.127)/.72),x=36*(j-2),curve=u=>[x+133*(1-u),-188+187*u*u];
   const [X,H]=curve(v);
   fade(1-S((v-.93)/.07),()=>{
    silk(curve,8+j*.94,max(0,v-.54),v);
    mist(X,H,39,'#ff4f10f3');
    at(X,H,.47,.79+j*.071,()=>{
     oval(0,0,13,15,'#851918',light,2);
     path('M-12 5L-3 -2L-3 -13M-4 -1L9 4L3 13',null,light,2);
     brush(u=>[-11+19*u,3+10*sin(PI*u)],3,white);
    });
   });
   spray(x,-6,57,15,a+.3-j*.127);
  }
 }else if(id===6&&front){
  const reach=S((a+.38)/.42);
  for(let j=0;j<4;j++){
   const cut=u=>[D*131/239*(1-u)-75*u+24*u*u+j*7,Y*(1-u)-102+16*j+84*u-29*sin(PI*u)];
   brush(cut,6.5,'#a46a1f',q,reach);
   brush(cut,4,light,q,reach);
   brush(cut,1.2,white,q,reach);
   const [X,H]=cut(reach);
   spark(X,H,.96,1.2);
  }
  spray(0,-52,110,26);
 }else if(id===7){
  if(!front){
   at(D,Y-55,0,open,()=>{
    array(0,0,79,1,t*.22);
    for(let j=-6;j<=6;j++)leaf(41*sin(j*.22),48+32*cos(j*.22),j*.24,.99,'#be7625');
   });
   const [art,im]=arena.actors.foe,r=art&&im?.naturalWidth?134/art.bounds.height:0;
   if(r)fade(.49,()=>{c.filter='brightness(2) sepia(1) saturate(4)';c.drawImage(im,D-art.foot.x*r,Y-art.foot.y*r-13,im.width*r,im.height*r)});
  }else{
   for(let j=0;j<3;j++)silk(u=>[D-(D+53)*u,Y*(1-u)-45+sin(u*PI)*(j-1)*48],2.4,q,f);
   const [art,im]=arena.actors.foe,r=art&&im?.naturalWidth?102/art.bounds.height:0;
   if(r)fade(.68,()=>{c.filter='brightness(2) sepia(1) saturate(4)';c.drawImage(im,D-art.foot.x*r,Y-art.foot.y*r,im.width*r,im.height*r)});
   spray(0,-47,71,17);
  }
 }else if(id===8){
  if(!front)array(0,-143,88,.24,-t);
  for(let j=-2;j<=2;j++){
   if(front!==(j===0))continue;
   const v=S((a+.39+.12*abs(j))/.42);
   at(37*j,-152+154*v-abs(j)*14,j*.18,(j===0?1:.67)*(.15+.85*v),()=>{
    mist(0,-60,63,'#ffb91283');
    path('M0 0L-8 -31L-6 -105H6L8 -31Z','#fff2aa',white,1.7);
    path('M0 0L6 -37L5 -104H0Z','#c7792d');
    path('M-32 -116Q0 -96 32 -116L21 -102L0 -95L-21 -102Z','#d48c31',white);
    silk(u=>[0,-103-34*u],3);
    for(let k=0;k<2;k++)silk(u=>[14*(2*k-1)+8*sin(34*u+j+12*t),-118+128*u],1.9);
   });
  }
  if(front)spray(0,-9,104,28);
 }else if(id===9){
  if(!front){
   // Twisting trunk, with roots diving into the ground around the target.
   for(let j=-2;j<=2;j++){
    const trunk=u=>[j*11+14*sin(u*6+j),8-164*u];
    brush(trunk,16,'#523931',0,f);
    brush(trunk,8,'#976239',0,f);
    brush(trunk,1.6,'#fdce84',0,f);
    for(let k=0;k<6;k++)leaf(j*29+18*cos(k*2),-121-19*sin(k*2+j),j*.64+k,.71*f,'#3d9254');
   }
  }
  pair(()=>{
   for(let j=0;j<3;j++){
    if(front!==(j!==2))continue;
    const root=u=>[8+91*u+9*sin(6*u+j),-72+88*u+17*sin(u*9+j*2)];
    const v=S((t-.11*j)/.62);
    brush(root,12,'#482e20',0,v);
    brush(root,8,'#af6d33',0,v);
    brush(root,1.7,'#ffdfa1',0,v);
    for(let k=0;k<4;k++){
     const [X,H]=root(.38+k*.14);
     brush(u=>[X+17*sin(u*4+k)*u,H+34*u],3,'#d39956',0,S((v-.38-k*.14)*7));
    }
    spray(72,-6,54,9,a+.27-.12*j);
   }
  });
 }else if(id===10){
  if(!front){
   // A bare trunk first, new growth follows along the branches.
   function branch(x,y,b,len,n,start){
    const v=S((t-start)/.32);
    if(v===0)return;
    const curve=u=>[x+len*u*sin(b)+5*sin(u*4+n),y-len*u*cos(b)];
    brush(curve,n*1.8+1,'#6e442c',0,v);
    brush(curve,n*.4+.55,'#f2dd79',0,v);
    const [X,H]=curve(.89);
    if(n>0){
     branch(X,H,b-.54,len*.74,n-1,start+.14);
     branch(X,H,b+.57,len*.71,n-1,start+.17);
    }else{
     const growLeaf=S((t-start-.26)/.34);
     for(let k=-2;k<=2;k++){
      leaf(X+k*3,H+5*sin(k),k*.81+t*.05,growLeaf*(.58+.24*cos(X+k)),k%2?'#65c56e':'#2fa76c');
     }
     spark(X,H,.31,growLeaf*.79);
    }
   }
   pair(()=>branch(5,2,.31,55,3,0));
  }else{
   for(let j=0;j<18;j++){
    const u=(j*.618+t*.39)%1;
    fade(sin(PI*u),()=>leaf(64*sin(7*j+u),6-133*u,5*u+j,.33,'#6bcc78'));
   }
   ripple(0,-2,63);
  }
 }else if(id===11){
  const v=S((a+.61)/.62),collapse=S((a+.03)/.31);
  if(!front)for(let j=0;j<11;j++){
   const b=j*T/11;
   at(0,-55,b,1,()=>{
    const twig=u=>[23*sin(PI*u),-91+68*u];
    brush(twig,6,'#6b4823',0,v);
    brush(twig,2,'#b7b74b',0,v);
    for(let k=0;k<3;k++)leaf(...twig(.21*k+.04),k%2 ? .96:-.88,.53*v,'#5ebc46');
    path('M11 -50L27 -61L18 -45Z','#efdc84');
   });
  }else{
   at(0,-54,0,(1-collapse)*(.88+.13*sin(t*14)),()=>{
    mist(0,0,43,'#ff2147ed');
    path('M0 23C-50 -5 -18 -34 0 -14C18 -34 50 -5 0 23','#da154e','#ffbf9e',2);
    spark(-9,-9,.18,.96);
   });
   pair(()=>{for(let j=-2;j<=2;j++){
    const x=106-76*v+6*abs(j);
    at(x,-52+17*j,.31*j,1,()=>path('M-10 0Q10 -3 25 -13L17 -2L22 4Q8 8 -10 0','#473626','#b8d764',1.4));
   }});
   spray(0,-51,83,26,a+.02,'#ff4f6a');
  }
 }else if(id===12){
  const v=S(t/.45);
  for(let j=0;j<2;j++){
   if(front!==(j===0))continue;
   const vine=u=>[P*u,py-ty-49+(1-u)*(ty-py)+sin(PI*u)*sin(11*u+j*PI+t*2)*25];
   brush(vine,5,'#135630',0,v);brush(vine,2,'#9ce66c',0,v);
   for(let k=1;k<11;k++){
    const u=k/11;
    leaf(...vine(u),k%2?2.61:-.69,.52*S((v-u)*9),'#4b9a48');
    const p=S((t-.23-.061*k)/.57);
    if(p>0){
     const ball=vine(1-p);
     mist(...ball,14,'#daff73df');spark(...ball,t+k,.72);
    }
   }
  }
  if(front)for(let k=0;k<2;k++)silk(u=>[P+39*cos(T*u+t),-16-k*32-38*u+8*sin(T*u+t)],2,0,v);
 }else if(id===13){
  const v=S(t/.46),ret=S((t-.4)/.77);
  if(!front){
   const curve=u=>[D*(1-u),Y*(1-u)-38-77*sin(PI*u)];
   silk(curve,2,ret,v);
   for(let k=0;k<6;k++)leaf(...curve(k/6),-.42,.52*(1-ret));
  }else{
   for(let j=0;j<21;j++){
    const u=S((t-.38-j*.034)/.72),H=sin(u*PI);
    const X=D*u+H*21*cos(j*2.4),Z=Y*u-44+38*H*sin(j*2.4+t)-44*sin(j)*(1-H);
    leaf(X,Z,1.43+H*sin(j)*1.31,open*(.46+.17*sin(j)),'#6dc748');
    spark(X-8,Z,.45,.38);
   }
   for(let j=0;j<5;j++)leaf(D,Y-29,j*.71-1.42,ret*1.06);
  }
 }else if(id===14){
  // Draw the life force out of the player's silhouette, not a generic heal icon.
  if(!front){
   const [art,im]=arena.actors.hero,r=art&&im?.naturalWidth?98/art.bounds.height:0;
   const u=S((t-.12)/.95);
   if(r)fade(sin(PI*u)*.57,()=>{
    c.filter='brightness(1.9) sepia(1) hue-rotate(70deg)';
    c.translate(P*(1-u),py-ty-38*sin(u*PI)-48*u);c.scale(1-u*.8,1-u*.8);
    c.drawImage(im,-art.foot.x*r,-art.foot.y*r,im.width*r,im.height*r);
   });
  }else{
   for(let j=0;j<8;j++){
    const v=S((t-.063*j)/.89);
    const arc=u=>[P*(1-u),-45+sin(j*4.3)*44*(1-u)-sin(u*PI)*(43+26*cos(j))];
    silk(arc,1.6,max(0,v-.33),v,j%2?'#ff5980':'#65efb4');
    mist(...arc(v),14,'#ff8b86e6');spark(...arc(v),0,.85);
   }
   mist(0,-54,47,'#62ffa8c1');spray(0,-57,80,19);
  }
 }else if(id===15){
  // Three flowing currents pass alternately behind and in front.
  for(let k=0;k<3;k++){
   const b=t*2.8+k*T/3;
   for(let j=0;j<2;j++){
    const phase=front?0:PI;
    const ring=u=>[67*cos(u+phase),-51+18*sin(u+phase)+39*cos(u+phase+k*2.1)];
    const start=(b%T)-phase-j*T;
    const from=max(0,start),to=min(PI,start+2.38);
    if(to>from){
     brush(ring,9.5,'#1383d3aa',from,to);
     silk(ring,3.1,from,to);
     for(let n=0;n<8;n++){
      const v=start+2.36-.1*n;
      if(v<from||v>to)continue;
      const [X,H]=ring(v);
      oval(X,H+7*sin(n*5+t*7),1+n%2,1+n%2,white);
     }
    }
   }
  }
  if(!front){
   oval(0,-52,68,72,wash(-124,144,'#48fdff50','#137bb409','#5189ff80'),light,1);
   ripple(0,1,72);
  }
 }else if(id===16){
  if(!front){
   for(let j=0;j<9;j++){
    const v=S((t-.05*j)/.84);
    const curve=u=>[90*cos(j*2.4)*(1-u),-4-115*u-39*sin(u*PI)];
    silk(curve,1.7,max(0,v-.51),v);
    const [X,H]=curve(v);
    oval(X,H,3,5,light);
   }
   at(0,-119+66*S(a/.41),0,f*(1-q),()=>{
    mist(0,0,49,'#7dfcfede');
    path('M0 -41C-7 -21 -38 2 -13 17Q0 28 15 15C35 -4 7 -19 0 -41',wash(-41,65,'#f1ffff','#2e84da','#60fff3'),white,1.5);
    path('M-10 -3Q-15 11 -4 12',null,white,2);
   });
  }else{
   for(let j=0;j<10;j++){
    const v=(j*.618+t*.67)%1;
    spark(49*sin(j*2.4),-107*v,0,sin(PI*v));
   }
   for(let k=-3;k<=3;k++)leaf(k*6,8,k*.43,open*.79,'#409ed9');
   ripple(0,6,86*f);
  }
 }else if(id===17){
  if(!front){
   const curtain=wash(-154,172,'#71ecffbf','#1250bf8c','#1bd5ff20');
   for(let j=-16;j<=16;j++){
    const h=-141-19*cos(j*.19);
    const rain=u=>[j*5.7+4*sin(j+7*u+t*6),h*(1-u)];
    brush(rain,6,curtain,0,f);
    const r=(j*.619+7+t*1.8)%1;
    brush(rain,1.1,light,max(0,r-.26),min(r,f));
   }
   for(let k=0;k<3;k++)silk(u=>[99*cos(T*u),-141+17*sin(T*u)+k*4],1.25);
  }else pair(()=>{
   for(let j=0;j<5;j++)silk(u=>[99-11*j+9*sin(5*u+t*4+j*.4),-138+151*u],2.2,0,f);
   spray(69,2,46,17);
  });
 }else if(id===18){
  if(!front){
   const g=wash(-156,185,'#8bfaff00','#1e98ed8f','#00134fef','#01143600');
   for(let j=-8;j<=8;j++){
    brush(u=>[j*(11-4*u)+8*sin(u*4+j+t),-162+195*u],12,g);
    brush(u=>[j*(11-4*u)+8*sin(u*4+j+t),-151+123*u],2,'#a4ffff47');
   }
   for(let j=-2;j<=2;j++)silk(u=>[-94+188*u,-138+9*sin(7*u+j+2*t)+j*5],1.2);
  }else{
   for(let j=0;j<4;j++){
    const u=S((t-.13*j)/.79);
    ripple(0,-127+u*(133-16*j),78-6*j,1.3);
   }
   for(let j=0;j<35;j++){
    const u=(j*.618+t*.52)%1;
    fade(sin(PI*u),()=>oval(78*sin(j*4.2),-128*u,1+j%4,1+j%4,null,light,.86));
   }
  }
 }else if(id===19){
  for(let j=0;j<3;j++){
   if(front!==(j===1))continue;
   const u=S((a+1.16-j*.238)/.9);
   fade(1-S((u-.94)/.06),()=>crest((D-45)*(1-u)-24*u,Y*(1-u)+9-17*j,.72+j*.22));
   spray(0,-13-j*15,68,21,a+.52-j*.23);
  }
 }else if(id===20){
  if(!front)at(0,-31,-.22,1,()=>{
   c.scale(1,.68);
   oval(0,0,95,95,'#082656c9');oval(0,0,41,41,'#050c23');
   for(let k=0;k<7;k++){
    const whirl=u=>{const r=98-95*u,b=4.2*u+k*T/7-t*4;return [r*cos(b),r*sin(b)]};
    brush(whirl,9,'#187eca');
    brush(whirl,2,light);
    for(let j=0;j<11;j++){
     const v=(j/11+t*.73)%1;
     oval(...whirl(v),1.8,2,white);
    }
   }
  });else pair(()=>{
   const hook=u=>[91-73*u+17*sin(PI*u),-12-87*u+26*sin(6*u)];
   brush(hook,14,'#0c62adbb');silk(hook,4,0,f);
   spray(31,-76,54,16);
  });
 }else if(id===21){
  if(!front){
   for(const j of [-2,2,-1,1,0]){
    const v=S((t-.16*(2-abs(j)))/.87);
    const h=132-23*abs(j),X=j*39,H=-14-41*(1-v);
    peak(X,H,h*v,36,j+4);
    spark(X,H-h*v,0,1.32*v);
    fade(v,()=>silk(u=>[X*(1-u),H-h*v*(1-u)],.83));
   }
   array(0,1,88*f,.23,-t*.44);
  }else{
   // A pale soul is pushed back into the body by the five peaks.
   const [art,im]=arena.actors.hero,r=art&&im?.naturalWidth?99/art.bounds.height:0;
   if(r)fade(.56*sin(PI*f),()=>{
    c.filter='brightness(2) sepia(1)';
    c.drawImage(im,-art.foot.x*r,-art.foot.y*r-55*sin(PI*f),im.width*r,im.height*r);
   });
   ripple(0,-114+118*f,77);
   spray(0,-1,91,25);
  }
 }else if(id===22){
  if(!front){
   peak(-42,-8,105,62,4);peak(45,-4,122,58,6);peak(-3,6,166,79,3);
   for(let j=0;j<7;j++)brush(u=>[D*(1-u),Y*(1-u)-68+9*j+8*sin(u*9+t*5+j)],1.5,light+'b4',q,f);
  }else{
   for(let j=0;j<7;j++){
    const y=-37+8*j;
    brush(u=>[-104+202*u,y+sin(u*9+j+t)*5],5,'#fff3c74c');
   }
   pair(()=>{for(let j=0;j<14;j++){
    const u=(t*.77+j*.618)%1;
    fade(sin(PI*u),()=>spark(51+38*u,-54+52*sin(j*7)+23*u,.9,.46));
   }});
  }
 }else if(id===23){
  if(!front){
   for(let j=0;j<5;j++){
    const crack=u=>[101*cos(j*4)*u+sin(u*33)*4,-97-65*u+9*sin(17*u+j)];
    brush(crack,6,'#6d2634');silk(crack,1.6,0,open);
   }
   mist(0,-119,73,'#ff7a27ac');
   const fissure=u=>[15*sin(u*18)*sin(u*PI)+6*sin(43*u),-119+123*u];
   silk(fissure,3.4,0,f);
   for(let j=0;j<21;j++){
    const u=S((t-.033*j)/.97);
    rock(95*sin(j*7.2)*(1-u*.33),-148+160*u,j+u*4,.53+(j%5)*.21);
   }
  }else pair(()=>{
   for(let j=0;j<4;j++){
    const split=u=>[104*u+8*sin(17*u+j*7),4+6*sin(23*u+j)+5*sin(11*u*j)+u*(j*19-34)];
    brush(split,4.5,'#421a28',0,f);
    silk(split,1.4,0,f);
   }
   for(let j=0;j<6;j++)rock(21+14*j,4-57*sin(q*PI)*abs(sin(j*7)),j+q*5,.96*sin(q*PI));
  });
 }else if(id===24){
  if(!front){
   for(let k=-2;k<=2;k++){
    const vein=u=>[D*u,Y*u+(1-u)*k*13+4*sin(17*u+k)+u*5];
    brush(vein,5,'#3c2825');brush(vein,1.2,'#ffab4e');
    for(let j=0;j<4;j++){
     const v=(j*.25+t*.74+.11*k+1)%1;
     silk(vein,2,max(0,v-.17),v);spark(...vein(v),0,.64);
    }
   }
  }else{
   for(let j=0;j<12;j++){
    const u=(j*.618+t*.73)%1,b=2.4*j+3*u;
    const spiral=v=>[D+67*(1-v)*cos(b+3*v),Y-61*v+18*(1-v)*sin(b+3*v)];
    fade(sin(PI*u),()=>{
     silk(spiral,2.1,max(0,u-.34),u);
     rock(...spiral(u),b,.82*(1-u));
    });
   }
   mist(D,Y-59,43,'#ffcb56ac');
   for(let j=0;j<3;j++){
    const v=(t*.82+j/3)%1;
    fade(sin(PI*v),()=>ripple(D,Y-58*v,70*(1-v)+6,1.5));
   }
  }
 }else if(id===25){
  const [art,im]=arena.actors.foe,r=art&&im?.naturalWidth?102/art.bounds.height:0;
  if(!front){
   array(0,-58,75,1,-t*.49);
   for(let j=0;j<9;j++)spark(68*cos(j*T/9-t),-58+68*sin(j*T/9-t),j,1);
  }else{
   // Build the chest from its original gilded panels, bottom to top.
   if(r)fade(S(t/.3)*(1-S((t-1.1)/.23)),()=>{
    const w=im.width/6,h=im.height/5;
    for(let row=4;row>=0;row--)for(let k=0;k<6;k++){
     const b=k*2.4+row,v=S((t-.086*(4-row)-.027*k)/.7);
     const X=(k*w-art.foot.x)*r,H=(row*h-art.foot.y)*r;
     at(X+cos(b)*49*(1-v),H+32*sin(b)*(1-v),.78*(1-v)*cos(b),.52+.48*v,()=>{
      c.drawImage(im,k*w,row*h,w,h,0,0,w*r+.32,h*r+.32);
     });
    }
   });
   const h=-108*S((t-.31)/.99);
   ripple(0,h,61);mist(0,h,49,'#9cffcc80');spray(0,-54,92,29);
  }
 }else if(id===26){
  if(!front){
   mist(0,-94,116,'#106bd7af');
   oval(0,-122,31,31,wash(-153,62,'#fffdea','#86dcff'));
   mist(0,-122,57,'#fffed36b');
   for(let k=0;k<18;k++){
    const y=-87+k*5;
    const sea=u=>[-112+224*u,y+4*sin(11*u+t*3+k*.72)];
    brush(sea,6,k%2?'#125aabb8':'#0a3574a3');
    brush(sea,.86,light+'be');
    brush(sea,1.23,white,.42+.04*sin(k+t),.59+.06*cos(k+t));
   }
   pair(()=>crest(68,4,.72));
  }else{
   for(let j=0;j<3;j++){
    const u=(j/3+t*.42)%1;
    fade(1-u,()=>ripple(0,3,39+72*u));
   }
  }
 }
 if(front&&![7,12,13,14,24].includes(id)){
  c.globalAlpha=flash*.47;mist(0,-48,46,light+'be');
 }
 c.restore();

 function rock(x,y,b,s){
  at(x,y,b,s,()=>{
   path('M-10 -5L-3 -13L9 -8L12 3L2 10L-9 6Z','#704136',light,.8);
   path('M-10 -5L-3 -13L9 -8L1 -2Z','#edbd71');
   path('M1 -2L9 -8L12 3L2 10Z','#aa6945');
  });
 }
 function peak(x,y,h,w,k){
  if(h<1)return;
  at(x,y,0,1,()=>{
   const ridge=u=>[w*u,-h*(1-abs(u)**.72)*(1+(.09*sin(24*u+k)+.05*sin(71*u))*min(1,abs(u)*9))];
   c.beginPath();
   for(let j=-55;j<=55;j++)c.lineTo(...ridge(j/55));
   c.closePath();c.fillStyle=wash(-h,h,'#f6ce81','#544748','#233749','#152c3b56');c.fill();
   c.strokeStyle='#ffedaf';c.lineWidth=1.25;c.stroke();
   for(let j=-15;j<=15;j++){
    const [X,H]=ridge(j/16);
    const scar=u=>[X+u*w*.25*sin(j*2.4+k)+3*sin(18*u+j),H*(1-u)];
    brush(scar,1.6,j%3?'#161d31a8':'#f3af6299');
   }
  });
 }
 function crest(x,y,s){
  at(x,y,0,s,()=>{
   path('M-41 -20C-91 -49 -34 -108 14 -73C45 -52 34 -22 94 0Q50 9 -11 0C35 -59 -63 -70 -41 -20',wash(-91,96,'#aff9ff','#188dd7','#0c437d88'));
   for(let j=0;j<9;j++){
    const wave=u=>{
     const b=4.5*u,r=45-21*u+j*.81;
     return [-17+r*cos(b)+65*(1-u)**6,-36-r*sin(b)+38*(1-u)**5];
    };
    brush(wave,1.04,j%3?light:'#fafbff');
    const foam=u=>[-16+(45+5*sin(j*4))*cos(u*2.99),-39-(45+6*sin(j*3))*sin(u*2.99)];
    brush(foam,2.3,j%2?'#defeff':'#8ddffe',.21+.04*j,1);
   }
   for(let j=0;j<28;j++){
    const u=(j*.618+t*.76)%1;
    fade(sin(PI*u),()=>oval(-25-54*u,-77-29*sin(PI*u)*sin(j*6.8)+24*u*u,1+j%3,1+j%3,white));
   }
  });
 }
}

function drawPair(c,index,t,front,arena){
 const id=index===5?0:1;
 const {PI,cos,sin,min,max,exp,abs}=Math,T=PI*2,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy,width,height}=arena,a=t-original[index].hit,impact=exp(-abs(a)*14);
 const {array,point}=PixelSpiritArt.tools(c,id?'#84faff':'#ffde83',id?'#12569e':'#ae260d');
 const open=S(t/.28),fade=1-S((a-.38)/.77);
 if(!open||!fade)return;
 function local(x,y,r,s,fn){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();
 }
 function dim(v,fn){
  if(v<=0)return;
  c.save();c.globalAlpha*=min(1,v);fn();c.restore();
 }
 function path(d,fill,line,w=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
 }
 function oval(x,y,w,h,fill,line,l=1){
  c.beginPath();c.ellipse(x,y,w,h,0,0,T);
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=l;c.stroke()}
 }
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function gradient(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
 }
 function streak(curve,w,col){
  c.beginPath();
  for(const side of [-1,1])for(let i=0;i<=22;i++){
   const u=side===1?i/22:1-i/22,[x,y]=curve(u),[X,Y]=curve(u+.001);
   const r=w*side*sin(PI*u)**.78/(Math.hypot(X-x,Y-y)||1);
   c.lineTo(x-(Y-y)*r,y+(X-x)*r);
  }
  c.fillStyle=col;c.fill();
 }
 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha*=open*fade;
 if(!front){
  c.fillStyle=gradient(0,height,id?'#020f29eb':'#20091bef','#10122da9','#14132964');
  c.fillRect(0,0,width,height);
  glow(sx,sy-52,110,id?'#1882bfa2':'#ff522e99');
  array(sx,sy,59*open,.21,t*.57);
 }
 c.translate(tx,ty);
 if(!id){
  // Four outriders precede the core. Each impact leaves its own pool of embers.
  const fire='#ff6114',sun='#ffec92';
  function meteor(x,y,angle,size,seed){
   local(x,y,angle,size,()=>{
    glow(0,-12,72,'#ff3412ef');
    path('M-24 3Q-34 -21 -15 -76L-13 -47L0 -151L6 -82L14 -98Q34 -34 21 4Z',gradient(-150,166,'#ff600000','#eb2511cc','#ffca40'));
    for(let j=-4;j<=4;j++){
     const H=95+29*sin(j*7+seed)+13*sin(t*23+j);
     const plume=u=>[j*5.4*(1-.87*u)+sin(8*u+j+19*t)*4*u,-4-H*u];
     streak(plume,4.5,j%2?'#ff9a28':'#f9430e');
     streak(plume,1.3,j%2?sun:'#ffcd62');
    }
    for(let j=0;j<23;j++){
     const u=(t*1.7+.618*j)%1;
     dim(1-u,()=>oval(36*sin(j*7)*(1-.5*u),-u*133,1,1+j%4,sun));
    }
    local(0,0,t*2.3+seed,1,()=>{
     const lava=gradient(-24,48,'#692329','#381528','#b02410');
     path('M-24 -4L-15 -19L1 -25L16 -20L25 -5L21 13L9 23L-9 21L-22 12Z',lava,sun,2);
     path('M-19 -3L-14 -16L0 -22L-5 -10L-16 1ZM6 -21L17 -15L21 -4L8 -8ZM-10 17L4 8L17 9L8 20Z','#b84924');
     const fractures='M-21 12L-8 5L-4 -6L8 -8L11 -21M-8 5L2 8L9 21M1 8L15 3L22 5M-4 -6L-13 -11L-15 -18';
     path(fractures,null,fire,4);path(fractures,null,sun,1.3);
    });
    path('M-27 -3Q-23 26 1 28Q22 24 28 -8Q26 32 2 33Q-28 31 -27 -3',sun);
   });
  }
  if(!front){
   glow(0,-72,125,'#fe4a0c90');
   for(let j=0;j<18;j++){
    const v=(t*1.23+j*.618)%1;
    streak(u=>[-80+(j*127)%414-85*v+33*u,-ty+133*v-49*u],.95,'#ffc676a1');
   }
   dim(1-S((a+.03)/.34),()=>array(0,1,78*open,.22,-t*.82));
  }
  for(const [index,x,delay,r] of [[0,-57,.52,.44],[1,63,.37,.52],[2,-32,.24,.39],[3,43,.12,.62],[4,0,0,1.22]]){
   const age=a+delay,main=index===4;
   if(front!==main)continue;
   const v=min(1,max(0,1+age/(main ? .77:.52))),h=(ty+26)*(1-v*v);
   const X=x+h*(main ? .69:.48+.14*sin(index)),H=-h-r*22;
   dim(1-S(age/.13),()=>meteor(X,H,main ? .61:.46+.1*sin(index),r,index));
   if(age<-.035)continue;
   const u=S((age+.035)/.5),power=1-S((age-.06)/.58);
   dim(power,()=>local(x,0,0,r,()=>{
    glow(0,-4,82,'#ff7318ae');
    oval(0,1,89*u,16*u,'#ff65053b',sun,2);
    for(let j=0;j<9;j++){
     const x=77*u*cos(j*2.4);
     const tip=57*(1-u)*(.37+.63*abs(sin(j*4.6)));
     streak(p=>[x+9*sin(j+7*p+t*17)*p,-tip*p],6*u,fire);
     streak(p=>[x+7*sin(j+7*p+t*17)*p,-tip*p*.8],2*u,sun);
    }
    for(let j=0;j<25;j++){
     const z=sin(7*j),v=min(1,(age+.045)*2.2);
     const X=96*z*v,Y=-sin(v*PI)*(24+57*abs(sin(j*4.7)));
     const trail=p=>[X*(.61+.39*p),Y*(.6+.4*p)-8*sin(PI*p)];
     streak(trail,j%3 ? .91:2.4,j%3?sun:fire);
     if(j%3===0)local(X,Y,j+v*7,1,()=>path('M-4 0L1 -7L5 1L0 4Z','#7f2420',sun,.8));
    }
   }));
  }
  if(front)dim(impact,()=>glow(0,-22,48,'#fff3ac8e'));
 }else{
  const lift=S((t-.1)/.71),close=S((a+.46)/.52),fall=S((a-.04)/.43);
  const foam='#d6ffff',blue='#58e2ff';
  if(!front){
   glow(0,-63,120,'#146abfb8');
   oval(0,1,101*open,23*open,'#001632e0',blue,1.2);
   for(let k=0;k<6;k++){
    const vortex=u=>{
     const b=k*T/6+u*2.42-t*4.4,r=107*(1-u);
     return [r*cos(b),r*.23*sin(b)+2];
    };
    streak(vortex,4,'#1b8ec5');streak(vortex,1,foam);
   }
   // The sea rises around the target before the crests fold inward.
   dim(1-fall,()=>{
    const h=113*lift;
    path('M-99 0Q-68 -'+h+' 0 -'+h+'Q68 -'+h+' 99 0Z',gradient(-116,124,'#47ceff27','#0566b6ad','#001641'));
   });
  }
  function breaker(side){
   c.save();c.scale(side,1);
   const surge=S((t-(side>0 ? .17:.05))/.78),curl=S((a+(side>0 ? .42:.58))/.49);
   const big=side===1,X=big?79-112*curl:64-51*curl,H=-(big?32+112*surge:18+59*surge)*(1-fall);
   // Cubic water column ending in a curling lip.
   const curve=(u,lane)=>{
    const v=1-u;
    const endX=X+lane*8-10*fall,endY=H+lane*21+(big?22:31)*curl;
    return [
     v*v*v*(83-64*lane)+3*v*v*u*((big?168:119)-83*lane)+3*v*u*u*((big?89:69)-49*lane)+u*u*u*endX,
     8*v*v*v-3*v*v*u*(39+15*surge)*(1-fall)+3*v*u*u*(H-(big?32:23)+54*lane)+u*u*u*endY
    ];
   };
   if(!front){
    c.beginPath();
    for(let i=0;i<=38;i++)c.lineTo(...curve(i/38,0));
    for(let i=38;i>=0;i--)c.lineTo(...curve(i/38,1));
    c.closePath();c.fillStyle=gradient(-150,161,'#e0fffc','#31c6f7','#1265be','#052e6f');c.fill();
    for(let j=0;j<14;j++){
     const lane=j/14;
     streak(u=>{
      const [x,y]=curve(u,lane);
      return [x+sin(u*12+j+t*6)*3,y+sin(j*4+9*u)*2];
     },j%3 ? .92:3,j%3?'#dafaff86':'#054c9c95');
    }
   }else{
    for(let k=0;k<6;k++){
     const lane=k/7;
     const lip=u=>{
      const [x,y]=curve(1,lane);
      return [x-(big?29:18)*sin(PI*u*.98)+sin(u*9+k+t*6)*6,y-9*sin(PI*u)+u*u*((big?28:16)+19*curl+14*sin(k))];
     };
     streak(lip,6,'#1689c8d4');streak(lip,2.3,foam);
    }
    const [X0,Y0]=curve(1,.18);
    for(let j=0;j<78;j++){
     const u=(j*.618+1.32*t)%1;
     const x=X0-45*u*cos(j*1.38),y=Y0-33*sin(PI*u)*abs(sin(j*4))+(big?80:54)*u*u;
     dim(sin(PI*u),()=>oval(x,y,1+j%3,1+j%4,foam));
    }
    // The leading sheet closes across the body, then drains to the foot vortex.
    const cover=close*(1-fall);
    dim(cover,()=>{
     const edge=(u,k)=>[91*(1-u)-(big?37:13)*u+7*sin(u*7+k+t*3),5-cover*(14+(big?79:29)*sin(u*2.15)+13*sin(9*u+k))];
     c.beginPath();c.moveTo(91,10);
     for(let i=0;i<=32;i++)c.lineTo(...edge(i/32,0));
     c.lineTo(big?-34:-7,9);c.closePath();
     c.fillStyle=gradient(-89,96,'#74e9ffc9','#0767bcd9','#01173cee');c.fill();
     for(let k=0;k<6;k++)streak(u=>{const [x,y]=edge(u,k);return [x,y*(1-k*.16)]},1.6,k%2?blue:foam);
    });
   }
   c.restore();
  }
  dim(1-fall,()=>{breaker(-1);breaker(1)});
  if(front){
   const v=S((a+.06)/.65);
   dim(1-v,()=>{
    for(let j=0;j<39;j++){
     const b=j*2.4;
     const x=88*v*cos(b),y=-69*(1-v)-sin(v*PI)*(31+49*abs(sin(j*3.2)));
     oval(x,y,1+j%3,2+j%4,foam);
    }
   });
   for(let j=0;j<3;j++){
    const r=(t*.84+j/3)%1;
    dim(1-r,()=>oval(0,6,112*r,22*r,null,blue,2));
   }
  }
 }
 c.restore();
}


root.PixelRefinedArt={ids,original,paint:remake,drawPair,caster,route:id=>routes.get(id)};
})(window);
