(function(root){
'use strict';
const cues=[["護法真君","trijade",1.49],["狂戰真君","furnacewaltz",1.57],["影殺真君","shadetrace",1.16],["道法真君","sancaiscript",1.75],["鐵壁真君","bronzegear",1.68],["劍仙真君","threeimmortals",1.59],["鏈甲真君","sickleorbit",1.71],["靈智真君","eclipsetriad",1.83],["雲霄真君","fantrilogy",1.46]];
const strikes=[[0.61,1.03,1.49],[0.55,0.92,1.57],[0.44,0.71,1.16],[0.64,1.18,1.75],[0.69,1.1,1.68],[0.57,1.07,1.59],[0.59,1.21,1.71],[0.71,1.31,1.83],[0.52,0.97,1.46]];
const classes=["guardian","berserker","shadow","dao","iron","sword","chain","spirit","cloud"];
const trimDb=[-14.9, -16.0, -11.8, -11.9, -14.2, -14.3, -13.8, -13.7, -14.1];
function heroPose(id,t,gap,unit){
 const S=PixelSpiritArt.smoothStep,beats=strikes[id];
 const stage=t<beats[1]-.21?0:t<beats[2]-.22?1:2;
 const a=t-beats[stage],end=t-beats[2],start=t-beats[0];
 const step=S((start+.38)/.36)*(1-S((end-.15)/.48));
 const thrust=S((a+.18)/.17)*(1-S((a-.055)/.17));
 const cross=S((start+.15)/.18)-S((t-beats[1]+.15)/.18)+S((end+.15)/.18);
 const dx=gap/239*(id===2?(86+214*cross)*step:step*[85,122,0,12,94,34,29,6,92][id]+thrust*[24,27,0,7,26,11,16,4,13][id]);
 const lift=unit*step*([0,stage===0?49:0,7,12,0,21,0,18,49][id]+[6,0,12,4,0,6,3,7,17][id]*thrust);
 const cast=[3,7,8].includes(id);
 const frame=a<-.65||a>.54?0:cast?(a<-.15?4:5):a<-.075?2:a<.17?3:2;
 const sword=a<-.65?0:a<-.23?3:a<-.05?4:a<.14?5:a<.325?6:a<.48?7:0;
 return {dx,lift,flip:id===2&&dx>gap?-1:1,frame,sword};
}
const palette=[
 ['#e3ffdd','#39f4be','#074752'],['#fff0ac','#ff463a','#68152a'],['#ffddff','#cf78ff','#241138'],
 ['#f6ffdf','#ffa566','#751938'],['#fff3b6','#ebb44d','#462d26'],['#f3fbff','#79caff','#1e3262'],
 ['#e4fffb','#45dcfa','#173560'],['#fff6cd','#caa0ff','#391457'],['#ffffff','#a0edff','#285583']
];
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration;
 const open=S(t/.29);

 const alpha=open*(1-S((a-.14)/.65));if(!alpha)return;
 const [light,ink,deep]=palette[id];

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
  c.fillStyle=wash(0,arena.height,'#0c0b23df','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(tx,ty-61,135,deep+'bf');mist(tx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(tx,ty);
 c.globalAlpha=alpha;
 const beats=strikes[id];
 const gold='#ffdc91';
 const directions=[
  [1.21,-.94,3.24],[.98,-1.15,.08],[.46,2.61,-.19],
  [1.57,-.73,3.32],[1.85,-1.39,.06],[1.44,-1.43,0],
  [.85,-.56,3.07],[.95,2.29,-1.58],[.76,2.58,-.24]
 ];
 const phase=S(t/beats[0]);
 function ring(x,y,r,fill,col,w=1){oval(x,y,r,r,fill,col,w)}
 function arc(r,b,e,w,color){
  c.beginPath();c.arc(0,0,r,b,e);c.strokeStyle=color;c.lineWidth=w;c.stroke();
 }
 function talisman(mark){
  path('M-14 -32H14V32L0 24L-14 32Z',wash(-32,64,light,gold,'#e65d35'),gold);
  path('M-10 -23H10V16H-10Z M-6 20L0 16L6 20',null,deep);
  c.font='bold 19px serif';c.textAlign='center';c.fillStyle=deep;c.fillText(mark,0,6);
 }
 function sword(){
  path('M42 0L25 -6H-42V6H25Z',wash(-6,12,light,ink,deep),light);
  path('M40 0H-42V4Z',white);
  path('M-40 0L-33 -17L-47 -5H-68V5H-47L-33 17Z',deep,gold,1.5);
  ring(-43,0,4,ink,white);
 }
 if(!front){
  if(id===3||id===7)at(0,-58,-.16+t*.16,phase,()=>{
   ring(0,0,81,deep+'53',gold,1);
   ring(0,0,77,null,ink,1.3);
   for(let i=0;i<36;i++){
    const b=i*T/36;
    at(74*cos(b),74*sin(b),b,1,()=>path(i%3?'M0 0H3':'M-6 0H3',null,gold));
   }
   if(id===7){
    path('M0 -68L59 34H-59Z M-59 -34H59L0 68Z',null,ink);
    for(let j=0;j<6;j++)spark(68*sin(j*PI/3),-68*cos(j*PI/3),.12,.67);
   }
  });
  if(id===4)ripple(-7,1,98*phase,2,gold);
  if(id===8)for(let j=0;j<3;j++)brush(u=>[-213+313*u,-115+j*24+24*sin(u*6+t*3+j)],6,ink+'88',0,phase);
 }
 for(let j=0;j<3;j++){
  const age=t-beats[j],finish=j===2;
  const angle=directions[id][j];
  const travel=S((age+.19)/.38),u=travel*2-1,force=exp(-abs(age)*15);
  const enter=S((age+.34)/.18),exit=1-S((age-.1)/(finish?.47:.31));
  const power=enter*exit;
  const h=[-71,-47,-57][j],r=finish?1.15:.93;
  const bend=[-23,37,6,18,8,0,39,-26,46][id]*(j===1?-1:1);
  const line=v=>{const k=2*v-1;return [k*(finish?94:77),bend*k*k]};
  const behind=finish?exit:exit*.65+.35*(1-S((a-.08)/.31));
  if(id===3&&front){
   fade(S((age+.55)/.2)*(1-S((age-.25)/.48)),()=>{
    const px=[-62,61,-72][j],py=[-123,-32,-54][j];
    at(px,py+12*(1-enter),[.23,-.16,-.28][j],.92,()=>talisman('天地人'[j]));
   });
  }
  if(id===5&&!front&&age<-.17){
   fade(S(t/.3)*(1-S((age+.35)/.18)),()=>at(-176+j*27,-116-13*sin(t*5+j),-.97,.66,sword));
  }
  if(!enter||!behind)continue;
  at(0,h,angle,1,()=>{
   const [x,y]=line(.235+.53*travel);
   const rot=Math.atan2(1.2*bend*u,95);
   if(front){
    fade(behind*(finish?1:.82),()=>{
     const to=S((age+.135)/.27);
     silk(line,[6,13,2.6,8,6,4.5,5,4.6,10][id]*r,0,to,j===1?gold:ink);
     if(id===2||id===8)brush(v=>{const [l,b]=line(v);return[l,b+8+6*v]},1.1,light,0,to);
     if(id===3)for(let k=0;k<5;k++)brush(v=>[182*v-91,8+3*k+sin(v*4+k)*2],1.1,ink,0,to);
    });
    mist(0,0,34*force,light+'da');
    if(force>.02)spark(0,0,.33,force*(finish?3:1.8));
    spray(0,0,finish?91:58,id===1?14:7,age+.025,id===1?gold:light);
   }
   if(!power)return;
   fade(power,()=>{
    if(id===0&&front){
     at(x,y,age*6+j,.85*r,()=>{
      for(let k=0;k<3;k++)at(0,0,k*T/3,1,()=>{
       path('M-11 -14Q-9 -45 34 -39Q9 -31 14 -5Z',wash(-42,40,light,ink,deep),light);
      });
      ring(0,0,19,deep,gold,2);
      path('M0 -14L13 -7V7L0 14L-13 7V-7Z',ink,light);
      path('M0 -11L6 0L0 11L-6 0Z',deep,gold);
     });
    }
    if(id===1){
     if(!front){
      for(let k=0;k<7;k++)at(-70+k*21,12,PI*.1,.55+.43*abs(sin(t*9+k)),()=>{
       path('M-14 0Q-25 -27 -6 -46L-7 -26Q10 -41 0 -64Q35 -36 13 0Z',wash(-64,64,'#ff5f1700',ink,gold));
      });
     }else at(x,y,rot+.68*u,.82*r,()=>{
      path('M-87 -5H9V5H-87Z',deep,gold,2);
      path('M-11 -9L-28 -44Q26 -56 37 0Q26 56 -28 44L-11 9Z',wash(-46,92,ink,deep,ink),gold,2);
      path('M-28 -44Q38 -22 16 26Q8 39 -28 44Q28 56 37 0Q26 -56 -28 -44',light);
      path('M-15 0L1 -10L21 0L1 10Z',ink,gold);
     });
    }
    if(id===2&&front)at(x,y,rot,.85,()=>{
     path('M33 0Q8 -18 -31 -6L-21 5Q9 6 33 0Z',wash(-9,15,light,ink,deep),light);
     path('M-25 -16L-32 -3H-56V3H-31L-22 12Z',deep,gold);
     for(let k=0;k<3;k++)brush(v=>[-80+60*v,-12+k*9+4*sin(v*PI)],1.4,ink);
    });
    if(id===3&&front){
     for(let k=0;k<10;k++)ring(x-5*k,y+sin(k*23)*k*2,1+k%3*.6,deep);
    }
    if(id===4&&front)at(x,y,t*9,.92*r,()=>{
     ring(0,0,32,deep,light,2);
     for(let k=0;k<10;k++)at(0,0,k*T/10,1,()=>{
      path('M-9 -30L9 -42L6 -31Z',gold,white);
      path('M-4 -27V-18H4V-27Z',ink);
     });
     ring(0,0,15,ink,gold,2);
     path('M-7 -7H7V7H-7Z',deep,white);
    });
    if(id===5&&front)at(x,y,rot+.32*u,r*.89,sword);
    if(id===6&&front){
     c.save();c.rotate(-angle);
     const X=x*cos(angle)-y*sin(angle),Y=x*sin(angle)+y*cos(angle);
     const chain=v=>[-169+(X+169)*v,(-50-h)*(1-v)+Y*v+(j===0?-1:1)*31*sin(PI*v)];
     for(let k=0;k<18;k++){
      const [a,b]=chain(k/18),[l,n]=chain((k+1)/18);
      oval((a+l)/2,(b+n)/2,Math.hypot(l-a,n-b)*.57+1,k%2?1.4:3.5,deep,k%2?light:ink,1.35,Math.atan2(n-b,l-a));
     }
     at(X,Y,angle+u*1.2,r,()=>{
      path('M-12 -23Q37 -39 29 17Q23 40 -16 42Q27 21 6 -9Z',wash(-27,70,white,ink,deep),light,2);
      path('M-6 11L-15 -34L-5 -36L4 10Z',deep,gold,2);
      ring(0,0,6,ink,white);
     });
     c.restore();
    }
    if(id===7&&front)at(x,y,age*3,r,()=>{
     if(j===0){
      mist(0,0,49,'#ff9c16df');ring(0,0,18,gold,white,2);
      for(let k=0;k<12;k++)at(0,0,k*T/12,1,()=>path('M-4 -22L0 -36L4 -22Z',gold));
     }else if(j===1){
      path('M20 -26A32 32 0 1 0 20 26A27 27 0 0 1 20 -26',light,white);
     }else{
      for(let k=0;k<4;k++)at(0,0,k*PI/2,1,()=>path('M-10 -10L0 -43L10 -10L0 0Z',wash(-43,43,white,ink,deep),gold,1.3));
      ring(0,0,8,white);
     }
    });
    if(id===8&&front)at(x,y,rot+.48*u,r,()=>{
     const spread=finish?1.19*(1-travel)+.11:1.1;
     for(let k=0;k<10;k++)at(-26,0,(k-5)*spread/5,1,()=>{
      const g=spread/5;
      path('M0 0L58 0L'+58*cos(g)+' '+58*sin(g)+'Z',wash(-1,12,light,ink,deep),light,.6);
      path('M0 0H61',null,gold,1.4);
     });
     ring(-26,0,4,deep,gold);
    });
   });
  });
 }
 c.restore();
}
const routes=new Map(classes.map((key,index)=>['shared/san-cai-lian-zhan/'+key,{
 index,paint,heroPose,sound:'dungeon_'+cues[index][1],hit:cues[index][2],trim:10**(trimDb[index]/20)
}]));
root.PixelSancaiArt={route:key=>routes.get(key)};
})(window);
