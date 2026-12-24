(function(root){
'use strict';
const ids=['azure-mountain-roar','blackstone-stonefang-rush'];
const cues=[['山君震嘯','kingroar',1.14],['玄牙奔襲','wolfraid',.91]];
const trimDb=[-8.5, -10.4];
function movement(id,t,gap,dy){
 const S=PixelSpiritArt.smoothStep,a=t-cues[id][2];
 const advance=(lead,duration,hold,back)=>S((a+lead)/duration)-S((a-hold)/back);
 if(!id)return {x:10*advance(1.13,.32,-.82,.17)-9*advance(.78,.19,.04,.47),y:0};
 const k=.12*S((t-.17)/.22)+.19*S((t-.39)/.17)+.16*S((t-.56)/.12)+.53*S((t-.68)/.23);
 const back=S((a-.12)/.51);
 const stride=t<.39?(t-.17)/.22:t<.56?(t-.39)/.17:t<.68?(t-.56)/.12:(t-.68)/.23;
 return {x:16*advance(.9,.16,-.74,.25)-(gap-47)*(k-back),
  y:-dy*(k-back)-(t<.68?8:17)*Math.sin(Math.PI*S(stride))-24*Math.sin(Math.PI*back)};
}

function attackFrame(id,t){
 const a=t-cues[id][2];
 if(!id)return t<.11||a>.34?0:t<.39?2:1;
 return t<.08||a>.24?0:2;
}
function caster(c,id,t,gap,dy,unit,ex,my){
 const {x,y}=movement(id,t,gap/unit,dy/unit);
 c.translate(ex+x*unit,my+y*unit);
 if(!id)c.rotate(.045*Math.sin(t*39)*Math.sin(Math.PI*PixelSpiritArt.smoothStep((t-.39)/.95)));
 c.translate(-ex,-my);
}
const palette=[['#f2ffbb','#4fdfb6','#164760'],['#e1faff','#7abde4','#274055']];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration,f=S(t/duration),q=S(a/.69);
 const open=S(t/.29),flash=exp(-abs(a)*12);
 const linger=id===0?(arena.persistent?1:1-S((t-2.41)/.39)):0;
 const alpha=open*(1-S((a-.21)/.78));
 const [light,ink,deep]=palette[id];

 const white='#fff9db';
 function at(x,y,r,s,fn){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();
 }
 function fade(k,fn){
  if(k<=0)return;
  c.save();c.globalAlpha*=min(1,k);fn();c.restore();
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
 c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=alpha;
 if(!front){
  c.fillStyle=wash(0,arena.height,'#070c24ec','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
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
 function shard(x,y,b,s,col=ink){
  at(x,y,b,s,()=>{
   path('M0 -24L9 -7L4 13L-5 9L-9 -8Z',deep,light,1.1);
   path('M0 -24L9 -7L0 -4L-5 9Z',col);
   path('M0 -24L-9 -8L0 -4Z',light);
   path('M0 -4L4 13',null,white,.9);
  });
 }
 function arc(x,y,r,scale,start,len,w,col){
  brush(u=>[x+r*cos(start+len*u),y+scale*r*sin(start+len*u)],w,col);
 }
 if(!id){
  const rise=S((t-.28)/.4),gold='#ffda83';
  if(!front){

   fade(rise*(1-q),()=>{
    mist(D-57,Y-98,105,'#13ffc674');
    // The spirit rises from the same roaring stance.
    fade(.68,()=>at(D-24-25*rise,Y-20*rise,0,1+.46*rise,()=>{
     c.globalCompositeOperation='screen';
     c.filter='hue-rotate(119deg) saturate(1.45) brightness(1.35)';
     root.PixelBattleMotion.sprite(c,'azure-greenhorn-king',1,0,0,102);
    }));
    for(let j=0;j<3;j++){
     const plume=u=>[D-89+174*u,Y-117+j*16-32*sin(PI*u)+11*sin(u*9+t*6+j)];
     silk(plume,2.3-j*.5,q,rise,j===1?gold:ink);
    }
   });
   for(let j=0;j<3;j++){
    const v=(t-.42-.19*j)/.88;
    if(v<=0||v>=1)continue;
    const x=D-49-(D-7)*v,h=18+74*v;
    fade(S(v/.12)*(1-S((v-.72)/.28)),()=>{
     at(x,Y*(1-v)-68+17*v,-.12,1,()=>{
      c.scale(.43,1);
      oval(h,0,h,h,'#49ffdf1b',ink,1.6);
      arc(h,0,h,1,1.54,3.23,11,'#29f7ca68');
      arc(h,0,h,1,1.62,3.04,5,light);
      arc(h,0,h+9,1,1.88,2.52,2.3,gold);
      for(let m=-4;m<=4;m++){
       const b=m*.29;
       at(h-(h+8)*cos(b),(h+8)*sin(b),-b,1,()=>path('M-12 0L2 -2L9 0L2 2Z',gold));
      }
     });
    });
   }
   for(let j=0;j<7;j++){
    const v=S((t-.44-.048*j)/.84);
    const stream=u=>[D-37-(D+56)*u,Y*(1-u)-67+(j-3)*28*u+sin(8*u+j+t*9)*6];
    fade(1-q,()=>silk(stream,1.15,max(0,v-.56),v,j%3?ink:gold));
   }
  }else{
   for(let j=0;j<17;j++){
    const v=S((t-.57-j*.032)/.68);
    if(!v||v===1)continue;
    const X=D-11-(D-31)*j/16-81*v,H=Y*(1-j/16)+8*sin(j*4)-sin(PI*v)*(23+14*cos(j*2));
    if(j%3)leaf(X,H-49*v,j+8*v,.42*sin(PI*v),j%2?ink:gold);
    else rock(X,H,j+5*v,.49*sin(PI*v));
   }
   spray(0,-54,110,18,a+.08,gold);
   // Attack down: a cracked sword in a hanging jade seal.
   fade(S((a+.02)/.16),()=>at(-42,-70+3*sin(5*t),0,.88,()=>{
    mist(0,0,26,'#49eeb6a6');
    path('M0 -22L14 -9V9L0 22L-14 9V-9Z','#103132ef',gold,1.3);
    path('M-2 -15H2V-9L9 -11V-7L3 -5V0L-3 3V-5L-9 -7V-11L-2 -9ZM-4 6L3 3V10L0 16L-4 10Z',light);
   }));
  }
 }else{
  const violet='#9c81ff',night='#201334';
  if(!front){
   const rush=S((t-.16)/.52)*(1-S((a-.01)/.33));
   fade(rush,()=>{
    for(let j=3;j>=1;j--){
     const p=movement(id,t-.063*j,D,Y);
     fade(.56-.12*j,()=>{
      c.filter='hue-rotate(48deg) saturate(2) brightness(1.45)';
      root.PixelBattleMotion.sprite(c,'blackstone-stone-wolf',2,D+p.x,Y+p.y,102);
     });
    }
    const p=movement(id,t,D,Y);
    for(let j=0;j<4;j++){
     const tail=u=>[D+p.x+6+u*(51-p.x*.61+j*12),Y+p.y-26-9*j-(j-1)*10*u+sin(6*u-17*t+j)*4];
     brush(tail,4,night);silk(tail,1.55,0,1,j%2?violet:ink);
    }
   });
   [.17,.39,.56,.68].forEach((step,i)=>{
    const v=S((t-step)/.37);
    if(!v||v===1)return;
    const X=D+movement(id,step,D,Y).x;
    for(let j=0;j<5;j++)shard(X+v*(24+j*9),Y*X/D-sin(v*PI)*(11+13*sin(j*8)+j*5),1.1+j*.22,.34*sin(v*PI),violet);
   });
  }else{
   // Opposed jaws snap shut at the end of the last stride.
   const close=S((a+.175)/.175),burst=S(a/.34);
   fade(S((a+.24)/.11)*(1-burst),()=>at(D+movement(id,t,D,Y).x-41-26*burst,-40,-.24,.84,()=>{
    mist(0,0,76,'#975bffb0');
    for(const side of [-1,1]){
     c.save();c.scale(1,side);
     c.translate(0,-39*(1-close)+8*burst);
     c.rotate(.45*(1-close));
     path('M58 6Q16 -50 -41 -22Q-42 -3 -24 14L-26 -12L-12 -15L-3 -3L0 -16L14 -13L22 -4L24 -10Z',night,violet,1.6);
     path('M-41 -22Q-39 0 -24 14Q-31 -9 -25 -19L-12 -18L-3 -3L0 -18Q25 -16 58 6Q6 -38 -41 -22',wash(-26,37,violet,light,white));
     silk(u=>[60-113*u,3-39*sin(2.55*u)],2.4,0,1,violet);
     c.restore();
    }
   }));
   if(a>=0){
    for(let j=0;j<14;j++){
     const v=S(a/(.39+.14*cos(j))),b=1.75+j*.23;
     shard(7+v*cos(b)*(78+j%4*13),-40+v*sin(b)*74+v*v*25,b+1.57,(1-v)*.51,violet);
    }
    at(0,-39,-.89,1,()=>fade(1-burst,()=>{
     silk(u=>[0,161*(u-.5)],3.6,0,1,violet);
     spark(0,0,0,2.8);
    }));
   }
  }
 }
 if(front){c.globalAlpha=flash*.47;mist(0,-48,41,light+'db')}
 c.restore();
}

const routes=new Map(ids.map((id,index)=>[id,{
 index,paint,caster,attackFrame,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelMountainArt={ids,cues,trimDb,paint,movement,attackFrame,route:id=>routes.get(id)};
})(window);
