// 傳送換圖特效：陣法發動、人化光而去，穿過兩地靈光交融的通道，再於目的地現身。
// 換圖與扣款在播放前就已完成存檔，這裡只負責畫面；點擊或按鍵可直接跳過。
(function(root){
'use strict';
const {PI,sin,cos,min,max,abs,pow,hypot}=Math,TAU=PI*2,A=root.PixelPortalArt;
const DEPART=1.05,PASSAGE=1.35,ARRIVE=1.05;
const clamp=v=>v<0?0:v>1?1:v,S=v=>{v=clamp(v);return v*v*(3-2*v);};
const mix=(a,b,k)=>{const f=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),p=f(a),q=f(b);return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join('');};
const rgba=(color,k)=>`rgba(${A.rgb(color)},${clamp(k)})`;
let run=null;

function column(c,x,y,w,style,k,t){ // 由陣心沖天的光柱
 if(k<=0)return;c.save();c.globalCompositeOperation='lighter';
 for(const [m,color,a] of [[2.4,style.c[1],.3],[1.25,style.c[1],.5],[.55,style.c[2],.85]]){const g=c.createLinearGradient(x-w*m,0,x+w*m,0);g.addColorStop(0,rgba(color,0));g.addColorStop(.5,rgba(color,a*k));g.addColorStop(1,rgba(color,0));c.fillStyle=g;c.fillRect(x-w*m,-10,w*m*2,y+10);c.save();c.translate(x,y);c.scale(1,.5);const e=c.createRadialGradient(0,0,0,0,0,w*m);e.addColorStop(0,rgba(color,a*k));e.addColorStop(1,rgba(color,0));c.fillStyle=e;c.fillRect(-w*m,0,w*m*2,w*m);c.restore();}
 for(let i=0;i<14;i++){const L=60+i%4*34,q=(i*.618+t*(1.3+i%3*.4))%1,sx=x+sin(i*5.1)*w*1.1,sy=(y+L)*(1-q),g=c.createLinearGradient(0,sy-L,0,sy);g.addColorStop(0,rgba(style.c[2],0));g.addColorStop(.8,rgba(style.c[2],.7*k));g.addColorStop(1,rgba(style.c[2],0));c.fillStyle=g;c.fillRect(sx-.8,sy-L,1.6,min(L,max(0,y-sy+L)));}
 c.restore();
}
function halo(c,x,y,R,style,k,w=3){if(k<=0||R<=0)return;c.save();c.globalCompositeOperation='lighter';for(const [m,color,a] of [[4,style.c[1],.22],[1.8,style.c[1],.5],[.7,style.c[2],1]]){c.strokeStyle=rgba(color,a*k);c.lineWidth=w*m;c.beginPath();c.ellipse(x,y,R,R*.5,0,0,TAU);c.stroke();}c.restore();}
function flood(c,x,y,W,H,style,k){ // 強光漫過整個畫面
 if(k<=0)return;const R=hypot(W,H)*(.12+1.1*k),g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,rgba(style.c[2],min(1,k*1.8)));g.addColorStop(.45,rgba(mix(style.c[1],style.c[2],.6),min(1,k*1.35)));g.addColorStop(1,rgba(style.c[1],k*k));c.fillStyle=g;c.fillRect(0,0,W,H);
}

function depart(c,o,t){
 const {W,H,from,at}=o,k=t/DEPART,x=at.x,y=at.y,zoom=1+.32*pow(S(k),2),u=o.unit;
 c.save();c.translate(x,y-20);c.scale(zoom,zoom);c.translate(-x,-(y-20));
 c.drawImage(o.full,...o.area);const gone=S((t-.5)/.18);if(gone>0){c.globalAlpha=gone;c.drawImage(o.bare,...o.area);c.globalAlpha=1;}
 c.restore();
 c.fillStyle=rgba(from.c[0],.5*S(k*1.4));c.fillRect(0,0,W,H);
 A.sigil(c,x,y,(62+58*S(t/.6))*u,.5,from,t*4,S(t/.22));
 for(let i=0;i<3;i++){const q=(t-.08-i*.2)/.5;if(q>0&&q<1)halo(c,x,y,(150-118*S(q))*u,from,sin(PI*q)*.9);}
 // 當地之物沿螺旋被捲入陣心，再隨光柱升空
 for(let i=0;i<46;i++){const q=(t-i*.011)/.78;if(q<=0||q>=1)continue;const a=i*2.399+q*5.5,R=(230+i%5*34)*u*pow(1-q,1.25)+10,rise=pow(max(0,q-.55)/.45,2)*y*.9;A.bit(c,from,x+cos(a)*R,y+sin(a)*R*.5-rise,(7+i%4*2.2)*u,q*7+i,sin(PI*min(1,q*1.1+.05)));}
 column(c,x,y,(16+44*S((t-.3)/.4))*u,from,S((t-.26)/.22),t);
 if(t>.42){const q=S((t-.42)/.3);A.glow(c,x,y-22*u,(28+60*q)*u,from.c[2],q);}
 flood(c,x,y-20,W,H,from,pow(clamp((t-.68)/(DEPART-.68)),2));
}
function passage(c,o,t,loop){ // t 0–1；等圖時 loop 讓環光持續前進
 const {W,H,from,to}=o,cx=W/2,cy=H*.46,R=hypot(W,H)*.62,blend=S((t-.15)/.55),u=o.unit;
 const deep=mix(from.c[0],to.c[0],blend),main=mix(from.c[1],to.c[1],blend),pale=mix(from.c[2],to.c[2],blend),style={...(blend<.5?from:to),c:[deep,main,pale]};
 const g=c.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,mix(deep,main,.55));g.addColorStop(.3,mix(deep,main,.16));g.addColorStop(1,mix(deep,'#05040c',.62));c.fillStyle=g;c.fillRect(0,0,W,H);
 c.save();c.globalCompositeOperation='lighter';
 // 旋臂雲氣：兩地顏色各占一臂
 for(let i=0;i<54;i++){const arm=i%2,q=((i*.0371+loop*.3)%1),r=pow(q,1.7)*R*1.1,a=arm*PI+q*4.6+loop*.7+sin(i*3.1)*.28;A.glow(c,cx+cos(a)*r,cy+sin(a)*r*.86,(18+150*q)*u,arm?to.c[1]:from.c[1],.2*sin(PI*q));}
 for(let i=0;i<70;i++){const q=(i*.618+loop*(.75+i%5*.13))%1,a=i*2.399,r0=pow(q,2.4)*R,r1=pow(min(1,q+.07),2.4)*R;c.strokeStyle=rgba(i%3?pale:main,.75*sin(PI*q));c.lineWidth=(.5+2.2*q)*u;c.beginPath();c.moveTo(cx+cos(a)*r0,cy+sin(a)*r0);c.lineTo(cx+cos(a)*r1,cy+sin(a)*r1);c.stroke();}
 c.restore();
 for(let i=0;i<5;i++){const q=(i/5+loop*.55)%1;A.sigil(c,cx,cy,pow(q,2.1)*R*1.15+6,1,style,(i%2?1:-1)*loop*1.4,sin(PI*q)*.42);}
 for(let i=0;i<56;i++){const q=(i*.427+loop*(.6+i%4*.1))%1,a=i*2.399+q*.8+loop*.25,r=pow(q,2)*R,use=(i*.618%1)<blend?to:from;A.bit(c,use,cx+cos(a)*r,cy+sin(a)*r,(4+30*q*q)*u,loop*3+i,sin(PI*min(1,q*1.05)));}
 // 目的地的傳送陣由遠而近
 const near=S((t-.18)/.72),size=(40+230*near)*u,alpha=S((t-.2)/.22);c.save();c.globalCompositeOperation='lighter';A.glow(c,cx,cy,size*.85,to.c[2],alpha*.6);A.glow(c,cx,cy,size*1.25,to.c[1],alpha*.55);c.restore();A.emblem(c,o.toKey,cx,cy+sin(loop*2.2)*4,size,alpha);
 const show=S((t-.3)/.22);if(show>0){const fs=Math.round(clamp(W/900+.35)*46),y=cy+R*.36+(1-show)*14;c.save();c.globalAlpha=show;c.textAlign='center';c.textBaseline='middle';c.font=`700 ${fs}px "DFKai-SB","BiauKai","Noto Serif TC","PMingLiU",serif`;c.lineJoin='round';c.strokeStyle=rgba(mix(deep,'#05040c',.5),.85);c.lineWidth=fs*.2;c.shadowColor=to.c[1];c.shadowBlur=18;c.strokeText(o.name,cx,y);c.shadowBlur=0;c.fillStyle=to.c[2];c.fillText(o.name,cx,y);
  const w=c.measureText(o.name).width/2+26;c.strokeStyle=to.c[1];c.lineWidth=1.5;for(const s of [-1,1]){c.beginPath();c.moveTo(cx+s*w,y);c.lineTo(cx+s*(w+70*u*show),y);c.stroke();}c.restore();for(const s of [-1,1])A.bit(c,to,cx+s*w,y,7*u,loop*2,show);}
 flood(c,cx,cy,W,H,from,pow(1-clamp(t/.2),2));
}
function arrive(c,o,t){
 const {W,H,to}=o,p=o.place(o.arrive()),x=p.x,y=p.y,R=hypot(W,H),k=S(t/.62),u=o.unit;
 // 通道在現身處開出光圈，向外擴開後露出新地圖
 const r=R*k*1.08;
 if(k<1){
  passage(c,o,.84,o.loop);c.save();c.globalCompositeOperation='destination-out';const soft=30+r*.16,g=c.createRadialGradient(x,y-20,max(0,r-soft),x,y-20,r+1);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.beginPath();c.arc(x,y-20,r+1,0,TAU);c.fill();c.restore();
  c.save();c.globalCompositeOperation='lighter';for(const [w,color,a] of [[46,to.c[1],.22],[18,to.c[1],.5],[5,to.c[2],1]]){c.strokeStyle=rgba(color,a*(1-k*.7));c.lineWidth=w*u;c.beginPath();c.arc(x,y-20,r,0,TAU);c.stroke();}c.restore();
  for(let i=0;i<40;i++){const a=i*2.399+t*1.6;A.bit(c,to,x+cos(a)*(r+sin(i*7)*16*u),y-20+sin(a)*(r+sin(i*7)*16*u),(6+i%4*2.4)*u,t*6+i,1-k*.8);}
 }
 const o2=1-S((t-.5)/.5);A.sigil(c,x,y,(70+34*S(t/.5))*u,.5,to,3-t*3,S(t/.15)*o2);column(c,x,y,(58-46*S((t-.15)/.5))*u,to,1-S((t-.3)/.4),t);
 A.glow(c,x,y-22*u,70*u*(1-S((t-.3)/.35)),to.c[2],1-S((t-.32)/.3));
 for(let i=0;i<2;i++){const q=(t-.3-i*.13)/.55;if(q>0&&q<1)halo(c,x,y,(22+190*(1-pow(1-q,3)))*u,to,1-q);}
 for(let i=0;i<34;i++){const q=(t-.26-i%6*.02)/.72;if(q<=0||q>=1)continue;const a=i*2.399,d=(1-pow(1-q,2.6))*(80+i%6*34)*u;A.bit(c,to,x+cos(a)*d,y-20*u+sin(a)*d*.62-sin(PI*q)*34*u+q*q*26,(7+i%4*2.2)*u,q*5+i,1-S((q-.5)/.5));}
}
function paint(o,t){ // t 為特效時間（秒）；等待載圖時停在通道
 const c=o.ctx;c.setTransform(o.q,0,0,o.q,0,0);c.clearRect(0,0,o.W,o.H);
 if(t<DEPART)depart(c,o,t);else if(t<DEPART+PASSAGE)passage(c,o,(t-DEPART)/PASSAGE,o.loop);else arrive(c,o,t-DEPART-PASSAGE);
}
function stop(){
 if(!run)return;const o=run;run=null;o.canvas.remove();for(const n of [o.full,o.bare])if(n){n.width=n.height=0;}
 o.host.classList.remove('pw-teleporting');
 root.removeEventListener('keydown',skip,true);
}
function skip(event){if(!event.repeat)stop();}
/* host 為整個地圖畫面、stage 為其中的地圖；at／arrive 為地圖視窗座標，view 為該視窗大小；full/bare 為出發畫面（有人／無人）；ready() 表示新地圖已可顯示。 */
function play({host,stage,view,from,to,full,bare,at,arrive,ready,quick=false}){
 stop();const box=host.getBoundingClientRect(),W=box.width,H=box.height,s=stage.getBoundingClientRect(),area=[s.left-box.left,s.top-box.top,s.width,s.height];
 // 地圖會依螢幕縮放顯示，先換算成畫面上的位置
 const zoom=s.width/view.width,place=p=>({x:area[0]+p.x*zoom,y:area[1]+p.y*zoom});if(!W||!H||!full){return false;}
 const canvas=document.createElement('canvas'),q=min(1.5,root.devicePixelRatio||1);canvas.width=Math.round(W*q);canvas.height=Math.round(H*q);canvas.className='pw-teleport-fx';canvas.setAttribute('aria-hidden','true');
 const o=run={host,canvas,ctx:canvas.getContext('2d'),q,W,H,full,bare,area,place,at:place(at),arrive,from:A.styleFor(from),to:A.styleFor(to),toKey:A.keyFor(to),name:to.name,unit:clamp(min(W,H)/760+.25)*zoom,loop:0,t:0,rate:quick?1.9:1,heard:0};
 host.append(canvas);host.classList.add('pw-teleporting');
 canvas.addEventListener('pointerdown',event=>{event.preventDefault();event.stopPropagation();stop();});
 root.addEventListener('keydown',skip,true);
 root.PixelAudio?.play('skill');let last=null;paint(o,0);
 const frame=now=>{
  if(run!==o||!canvas.isConnected)return;const d=last===null?0:min(.05,(now-last)/1000);last=now;o.loop+=d*o.rate;o.t+=d*o.rate;
  // 新地圖的圖還沒到，就留在通道裡等
  const hold=DEPART+PASSAGE*.8;if(o.t>hold&&o.t<DEPART+PASSAGE&&!ready())o.t=hold;if(o.t>=DEPART+PASSAGE*.84&&o.t<DEPART+PASSAGE)o.t=DEPART+PASSAGE;
  if(o.heard<1&&o.t>=.68){o.heard=1;root.PixelAudio?.play('breakthrough');}if(o.heard<2&&o.t>=DEPART+PASSAGE+.25){o.heard=2;root.PixelAudio?.play('levelup');}
  if(o.t>=DEPART+PASSAGE+ARRIVE){stop();return;}
  paint(o,o.t);root.requestAnimationFrame(frame);
 };
 root.requestAnimationFrame(frame);return true;
}
root.PixelTeleportFX={play,stop,get active(){return !!run;},
 // 人物在光柱落定前不顯示
 get hiding(){return !!run&&run.t<DEPART+PASSAGE+.42;},
 times:{DEPART,PASSAGE,ARRIVE},debug:{at(t,loop=t){if(run){run.loop=loop;run.t=t;paint(run,t);}}}};
})(window);
