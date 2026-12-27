// 開箱特效：每種獎勵各有一段演出，裝備再依品階加上光柱、法陣、祥雲與金龍。
// 一箱只演一次，取箱中最大獎；獎勵早已結算存檔，演完後舞台才讓全部獎勵出場。
// 主體用與寶箱同筆觸的圖，光效以高解析度繪製，兩者精細度一致。
(function(root){
'use strict';
const SIZE=300,X=150,MOUTH=158,TOP=74,FOOT=206; // 邏輯座標 300 格，寶箱約佔中央 115 格
const {PI,sin,cos,min,max,abs,floor,pow}=Math,TAU=PI*2;
const clamp=v=>v<0?0:v>1?1:v,S=v=>{v=clamp(v);return v*v*(3-2*v);};
const seeded=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;};
const fade=(t,d,k=.3)=>1-S((t-(d-k))/k),lift=t=>MOUTH+(TOP-MOUTH)*(1-pow(1-clamp(t/.45),3));

// ---- 圖 ----
const NAMES=['sword','shield','ring','blood','qi','crystal','herb','ingot','hammer','coin','moth','hot','lotus0','lotus1','lotus2'],COLS=5,CELL=320;
let atlas=null,dragon=null;
function load(){
 if(atlas)return ready;
 atlas=new Image();dragon=new Image();
 ready=Promise.all([[atlas,'chest-fx'],[dragon,'chest-fx-dragon']].map(([image,name])=>{image.src=`assets/pixel-world/${name}.webp?v=1`;return image.decode().catch(()=>{});}));return ready;
}
let ready=null;
const loaded=image=>image?.complete&&image.naturalWidth>0;
// 以中心定位，size 為整格邊長
function art(c,name,x,y,size,o={}){
 const k=o.alpha??1;if(!loaded(atlas)||size<1||k<=0)return;const i=NAMES.indexOf(name);
 c.save();c.globalAlpha*=min(1,k);c.translate(x,y);if(o.turn)c.rotate(o.turn);c.scale(o.sx??1,o.sy??1);c.drawImage(atlas,i%COLS*CELL,floor(i/COLS)*CELL,CELL,CELL,-size/2,-size/2,size,size);c.restore();
}

// ---- 光 ----
const hexes={},mixed=(color,to,k)=>{const f=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),a=f(color),b=f(to);return a.map((v,i)=>Math.round(v+(b[i]-v)*k));};
function tones(color){return hexes[color]||=[mixed(color,'#1a0c28',.55),mixed(color,'#ffffff',0),mixed(color,'#fff4d8',.4),mixed(color,'#fffdf4',.75)].map(v=>v.join(','));}
const rgba=(tone,k)=>`rgba(${tone},${clamp(k)})`;
const puffs=new Map();
function puff(tone){ // 柔邊光點，每種顏色只算一次
 if(!puffs.has(tone)){const n=document.createElement('canvas');n.width=n.height=64;const c=n.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,rgba(tone,1));g.addColorStop(.3,rgba(tone,.55));g.addColorStop(.65,rgba(tone,.14));g.addColorStop(1,rgba(tone,0));c.fillStyle=g;c.fillRect(0,0,64,64);puffs.set(tone,n);}
 return puffs.get(tone);
}
function dot(c,x,y,r,tone,k=1){if(k<=0||r<=0)return;const a=c.globalAlpha;c.globalAlpha=a*min(1,k);c.drawImage(puff(tone),x-r,y-r,r*2,r*2);c.globalAlpha=a;}
function mote(c,x,y,r,p,k=1){dot(c,x,y,r*3.2,p[1],k*.7);dot(c,x,y,r*1.5,p[3],k);}
function light(c,draw){c.save();c.globalCompositeOperation='lighter';draw();c.restore();}
function rays(c,x,y,R,p,k,t,n=14){ // 放射光束：寬窄不一，向外淡出
 if(k<=0)return;const g=c.createRadialGradient(x,y,2,x,y,R);g.addColorStop(0,rgba(p[3],.85*k));g.addColorStop(.18,rgba(p[2],.5*k));g.addColorStop(.6,rgba(p[1],.17*k));g.addColorStop(1,rgba(p[1],0));
 light(c,()=>{c.fillStyle=g;for(let i=0;i<n;i++){const a=i/n*TAU+t*(i&1?.22:-.12)+sin(i*7)*.12,w=(.045+.05*abs(sin(i*2.7+t*1.4)))*(i%3?1:1.5),L=R;c.globalAlpha=.5+.5*abs(sin(i*1.9+t*1.3));c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a-w)*L,y+sin(a-w)*L);c.lineTo(x+cos(a+w)*L,y+sin(a+w)*L);c.fill();}});
 light(c,()=>dot(c,x,y,R*.5,p[1],.55*k));
}
function ring(c,x,y,r,sq,w,p,k){if(k<=0||r<=0)return;light(c,()=>{for(const [m,tone,a] of [[3.2,1,.22],[1.6,2,.45],[.7,3,.95]]){c.strokeStyle=rgba(p[tone],a*k);c.lineWidth=w*m;c.beginPath();c.ellipse(x,y,r,r*sq,0,0,TAU);c.stroke();}});}
function glint(c,x,y,r,p,k=1,turn=0){ // 四芒星光
 if(r<.5||k<=0)return;light(c,()=>{dot(c,x,y,r*.7,p[2],k);c.translate(x,y);c.rotate(turn);c.fillStyle=rgba(p[3],k);for(const [L,w] of [[r,r*.07],[r*.62,r*.09]]){c.beginPath();for(let i=0;i<4;i++){const a=i*PI/2;c.lineTo(cos(a)*L,sin(a)*L);c.lineTo(cos(a+PI/4)*w,sin(a+PI/4)*w);}c.closePath();c.fill();c.rotate(PI/4);}});
}
function sparks(c,seed,n,x,y,t,speed,p,g,span,a0=0,a1=TAU){ // 帶尾光的火星
 if(t<=0||t>span*1.4)return;const r=seeded(seed);light(c,()=>{c.lineCap='round';for(let i=0;i<n;i++){const a=a0+(a1-a0)*r(),v=speed*(.3+r()),life=span*(.6+r()*.8),z=.7+r()*1.1,k=1-t/life;if(k<=0)continue;
  const at=q=>{const e=(1-Math.exp(-3*q))*.533;return [x+cos(a)*v*e,y+sin(a)*v*e+g*q*q];},[hx,hy]=at(t),[bx,by]=at(max(0,t-.05));
  c.strokeStyle=rgba(p[2],k*.7);c.lineWidth=z;c.beginPath();c.moveTo(bx,by);c.lineTo(hx,hy);c.stroke();mote(c,hx,hy,z,p,k);}});
}
function slash(c,x,y,r,a0,a1,q,k,w,tilt,p){ // 月牙劍光：前緣銳亮、尾端收細
 if(q<=0||k<=0)return;const end=a0+(a1-a0)*min(1,q),from=a0+(a1-a0)*max(0,q-.95),N=40;
 light(c,()=>{for(const [wide,tone,al] of [[1.9,1,.3],[1,2,.5],[.32,3,.85]]){c.fillStyle=rgba(p[tone],al*k);c.beginPath();for(let i=0;i<=N;i++){const a=from+(end-from)*i/N;c.lineTo(x+cos(a)*r,y+sin(a)*r*tilt);}for(let i=N;i>=0;i--){const u=i/N,a=from+(end-from)*u,m=r-w*wide*pow(sin(PI*pow(u,1.6)),.8);c.lineTo(x+cos(a)*m,y+sin(a)*m*tilt);}c.fill();}});
}
function ribbon(b,f,t,k,p,turns,r0,r1,rise){ // 盤旋而上的靈光，前後分層
 for(let side=0;side<2;side++)for(let i=0;i<90;i++){const u=i/90;if(u>k)break;const a=u*TAU*turns+side*PI-t*4,r=r0+(r1-r0)*u,z=sin(a),c=z<0?b:f,tail=min(1,(k-u)*7+.25);light(c,()=>dot(c,X+cos(a)*r,FOOT-22-u*rise+z*r*.16,(z<0?3:4.6),p[z<0?1:2],.5*tail));if(i%3===0)light(c,()=>dot(c,X+cos(a)*r,FOOT-22-u*rise+z*r*.16,2,p[3],tail));}
}
function smoke(c,t,d,tone){const k=S(t/.25)*fade(t,d),r=seeded(5);if(k<=0)return;for(let i=0;i<26;i++){const a=r()*TAU,q=r(),v=r(),R=26+r()*30;dot(c,X+cos(a)*(28+72*q)+sin(t*2+i)*6,TOP+64+sin(a)*(18+52*q)-t*22*v,R*(.8+t*.35),i%3?tone:'64,34,92',.34*k);}}
function petals(c,t,p,n,seed=17){if(t<=0)return;const r=seeded(seed);for(let i=0;i<n;i++){const x=(r()-.5)*200,q=t-r()*.3,v=46+r()*42,z=2.2+r()*2;if(q<=0)continue;const k=1-S((q-.6)/.4);if(k<=0)continue;c.save();c.globalAlpha=k;c.translate(X+x+sin(q*5+i)*9,TOP-38+q*v);c.rotate(q*3+i);c.scale(1,.35+.6*abs(sin(q*5+i)));c.fillStyle=rgba(p[2],1);c.beginPath();c.ellipse(0,0,z*1.5,z*.8,0,0,TAU);c.fill();c.fillStyle=rgba(p[3],.7);c.beginPath();c.ellipse(-z*.3,-z*.2,z*.8,z*.3,0,0,TAU);c.fill();c.restore();}}

// ---- 各種獎勵 ----  b 後層、f 前層、t 本段秒數、d 本段長度、p 光色、n 品階層級 0–4
const BLOOD=tones('#e8404c'),QI=tones('#3aa8f0'),LEAF=tones('#5fc850'),PINK=tones('#f088b4'),GOLD=tones('#f0b23c'),EMBER=tones('#f07424'),WHITE=tones('#c8d4ec');
const MOTIFS={
 weapon:{d:1.25,sound:'skill',paint(b,f,t,d,p,n){ // 寶劍出匣，迴旋後斬出劍光；品階越高，隨行飛劍越多
  const o=fade(t,d),y=lift(t)+2,turn=(1-S(t/.55))*-PI*2,size=(96+n*8)*S(t/.25)*(.7+.3*o),more=[0,2,4,6,10][n];
  for(let i=0;i<more;i++){const a=i/more*TAU+t*1.7,k=S((t-.35-i*.02)/.3),r=(66+n*6)*k,z=sin(a),c=z<0?b:f;light(c,()=>dot(c,X+cos(a)*r,TOP+12+z*r*.42,15,p[1],.55*k*o));art(c,'sword',X+cos(a)*r,TOP+12+z*r*.42,44*k,{turn:a+PI/2,alpha:o});}
  light(f,()=>dot(f,X,y,size*.5,p[1],.6*o));art(f,'sword',X,y,size,{turn,alpha:o});
  slash(f,X,TOP+4,70+n*6,-2.8,.6,(t-.52)/.2,1-S((t-.74)/.28),9,.62,p);if(n)slash(f,X,TOP+4,62+n*7,.5,-3,(t-.66)/.2,1-S((t-.88)/.28),8,.72,p);
  glint(f,X,TOP-30-n*3,(26+n*6)*S((t-.48)/.1)*(1-S((t-.7)/.25)),p);sparks(f,11,28+n*12,X,TOP,t-.55,210,p,110,.6);
 }},
 armor:{d:1.25,sound:'guard',paint(b,f,t,d,p,n){ // 四方靈光聚成護盾，震出護身光環
  const o=fade(t,d),join=S((t-.05)/.42),cy=TOP+6,m=10+n*3;
  for(let i=0;i<m;i++){const a=i/m*TAU+(1-join)*2.2+t*.6,r=122-(122-46-n*3)*join;light(i&1?b:f,()=>{for(let j=0;j<5;j++)mote(i&1?b:f,X+cos(a+j*.07*(1.2-join))*(r+j*3*(1-join)),cy+sin(a+j*.07*(1.2-join))*(r+j*3*(1-join))*.9,2.4-j*.35,p,S(t/.2)*o*(1-j*.18));});}
  const s=S((t-.32)/.2),pop=1+.16*max(0,1-abs(t-.54)/.12);light(b,()=>dot(b,X,cy,60*s,p[1],.8*o));art(f,'shield',X,cy,(88+n*5)*s*pop,{alpha:o});
  for(let i=0;i<=min(2,n);i++){const q=(t-.52-i*.12)/.55;if(q>0&&q<1)ring(f,X,cy,30+q*(86+n*8),.92,2.4,p,(1-q)*1.1);}
  const sweep=(t-.62)/.3;if(sweep>0&&sweep<1)glint(f,X-22+sweep*44,cy-24+sweep*34,20*sin(PI*sweep),p);sparks(f,12,24+n*10,X,cy,t-.52,190,p,50,.6);
 }},
 jewel:{d:1.25,sound:'item',paint(b,f,t,d,p,n){ // 靈環轉動浮起，寶石輝光繞行
  const o=fade(t,d),y=lift(t)+4,s=S(t/.3),turn=cos(t*3.6);light(b,()=>dot(b,X,y,52*s,p[1],.85*o));art(f,'ring',X,y,(84+n*5)*s,{sx:(abs(turn)<.22?.22:abs(turn))*(turn<0?-1:1),alpha:o});
  const m=10+n*4;for(let i=0;i<m;i++){const a=i/m*TAU+t*2.6,k=S((t-.25)/.3)*o,r=(52+n*6)*k,z=sin(a),c=z<0?b:f;light(c,()=>mote(c,X+cos(a)*r,y+z*r*.34,z<0?1.5:2.3,p,k));}
  for(let i=0;i<5+n;i++){const g=(t-.4-i*.1)/.34,a=i*2.4;if(g>0&&g<1)glint(f,X+cos(a)*(26+i*6),y+sin(a)*(22+i*5),18*sin(PI*g),p,1,g);}
  glint(f,X,y-26,30*S((t-.45)/.12)*(1-S((t-.75)/.3)),p);
 }},
 blood:{d:1,sound:'heal',paint(b,f,t,d){ // 赤色丹丸，氣血如脈搏一圈圈盪開
  const o=fade(t,d),y=lift(t)+12,s=S(t/.25)*(1+.07*max(0,sin(t*19)));rays(b,X,y,82,BLOOD,.7*S(t/.3)*o,t);art(f,'blood',X,y,60*s,{alpha:o});
  for(let i=0;i<3;i++){const q=(t-.28-i*.17)/.5;if(q>0&&q<1)ring(f,X,y,18+q*66,1,2,BLOOD,1-q);}
  for(let i=0;i<20;i++){const q=(t-.15-i*.025)/.6,a=i*2.399;if(q>0&&q<1)light(f,()=>mote(f,X+cos(a)*(14+i*2.4),y+36-q*80,1.3+i%3*.6,BLOOD,sin(PI*q)));}
 }},
 qi:{d:1,sound:'heal',paint(b,f,t,d){ // 青色丹丸，兩道靈氣繞丹盤旋而上
  const o=fade(t,d),y=lift(t)+12;rays(b,X,y,82,QI,.7*S(t/.3)*o,t);b.save();f.save();b.globalAlpha=f.globalAlpha=o;ribbon(b,f,t,S((t-.05)/.6)*1.05,QI,2.2,24,54,128);b.restore();f.restore();art(f,'qi',X,y,60*S(t/.25),{alpha:o,turn:t*.6});
 }},
 herb:{d:1.05,sound:'item',paint(b,f,t,d){ // 靈草抽高舒展，葉光紛飛
  const o=fade(t,d),g=S(t/.45),s=94*g;rays(b,X,TOP+30,84,LEAF,.65*g*o,t);if(s>1){f.save();f.translate(X,MOUTH-8);f.transform(1,0,sin(t*5)*.05*g,1,0,0);art(f,'herb',0,-s*.44,s,{sx:.55+.45*g,alpha:o});f.restore();}
  sparks(f,22,22,X,TOP+30,t-.35,110,LEAF,-40,.6);petals(f,t-.3,LEAF,16);
 }},
 lotus:{d:1.4,sound:'craft_success',paint(b,f,t,d){ // 珍草：靈蓮由苞到綻放
  const o=fade(t,d),y=lift(t)+26,s=(74+34*S((t-.2)/.5))*S(t/.25),half=S((t-.28)/.16),full=S((t-.5)/.18);rays(b,X,y-6,100,PINK,.85*S(t/.35)*o,t,18);
  if(half<1)art(f,'lotus0',X,y,s,{alpha:o*(1-half)});if(half>0&&full<1)art(f,'lotus1',X,y,s,{alpha:o*half*(1-full*.999)});if(full>0)art(f,'lotus2',X,y,s,{alpha:o*full});
  light(f,()=>dot(f,X,y-10,26,GOLD[2],.75*full*o));const q=(t-.56)/.6;if(q>0&&q<1)ring(f,X,y+8,26+q*84,.4,2.4,PINK,1-q);sparks(f,21,36,X,y-8,t-.54,130,GOLD,-30,.75);petals(f,t-.35,PINK,22);
 }},
 iron:{d:1.15,sound:'craft_success',paint(b,f,t,d){ // 玄鐵：鐵錘三落，火星四濺，黑鐵燒得透紅
  const o=fade(t,d),y=lift(t)+34,s=S(t/.25),hits=[.38,.6,.82];let heat=S((t-.38)/.44)*.85,swing=1;
  for(const h of hits){const q=t-h;if(q>0)heat=max(heat,1-q/.25);swing=min(swing,q<0?S(-q/.13):S(q/.12));}
  rays(b,X,y,86,EMBER,(.3+.6*heat)*s*o,t);art(f,'ingot',X,y,86*s,{alpha:o});art(f,'hot',X,y,86*s,{alpha:o*heat});light(f,()=>dot(f,X,y-4,44,EMBER[1],.6*heat*o));
  f.save();f.translate(X+46,y-24);f.rotate(swing*.85);art(f,'hammer',-28*s,-22*s,80*s,{alpha:o*S((t-.1)/.15)});f.restore();
  for(const h of hits){const q=t-h;sparks(f,31+h*100,26,X-4,y-18,q,240,EMBER,340,.5,-PI,0);if(q>0&&q<.16)glint(f,X-4,y-18,38*(1-q/.16),EMBER);}
 }},
 crystal:{d:1.35,sound:'levelup',paint(b,f,t,d){ // 精金：金晶破箱而生
  const o=fade(t,d),g=S(t/.4),s=122*g;rays(b,X,TOP+22,108,GOLD,g*o,t,20);if(s>1)art(f,'crystal',X,MOUTH-6-s*.4,s,{sy:.4+.6*g,alpha:o});
  for(let i=0;i<8;i++){const q=(t-.4-i*.09)/.34,a=-PI/2+(i%2?1:-1)*(.1+i*.14);if(q>0&&q<1)glint(f,X+cos(a)*(40+i*3),MOUTH-24+sin(a)*(46+i*4),24*sin(PI*q),GOLD,1,q*.6);}
  const q=(t-.3)/.5;if(q>0&&q<1)ring(f,X,MOUTH,24+q*92,.36,2.6,GOLD,1-q);sparks(f,41,44,X,TOP+40,t-.3,220,GOLD,160,.65);
 }},
 'trap-hp':{d:.95,sound:'crit',paint(b,f,t,d){ // 血爪撕落
  smoke(b,t,d,'44,18,58');for(let i=0;i<3;i++){const q=S((t-.14-i*.08)/.13),k=1-S((t-.5-i*.06)/.32),x=X-40+i*32;if(q<=0||k<=0)continue;
   for(const [w,tone,al] of [[8,'70,6,18',.95],[5,BLOOD[1],1],[2,BLOOD[3],1]]){f.fillStyle=rgba(tone,al*k);f.beginPath();for(let s=-1;s<2;s+=2)for(let j=0;j<=16;j++){const u=(s<0?j:16-j)/16*q;f.lineTo(x+u*30+sin(u*PI)*7+s*w*.5*sin(PI*min(1,u/max(.01,q)*.96+.02)),TOP-14+u*112);}f.fill();}}
  light(b,()=>dot(b,X,TOP+44,80,BLOOD[1],.5*S((t-.14)/.1)*(1-S((t-.35)/.4))));sparks(f,51,30,X,TOP+46,t-.24,180,BLOOD,260,.5);
 }},
 'trap-ap':{d:1,sound:'craft_fail',paint(b,f,t,d){ // 體力化成青光，被吸回箱中
  smoke(b,t,d,'30,22,62');const o=fade(t,d);for(let i=0;i<4;i++){const q=1-((t*1.6+i/4)%1);ring(b,X,MOUTH-4,8+q*74,.4,1.8,QI,sin(PI*q)*.6*o*S(t/.2));}
  for(let i=0;i<46;i++){const q=(t-i*.014)/.42;if(q<=0||q>=1)continue;const e=pow(1-q,1.5),a=i*2.399+q*2.4;light(f,()=>{for(let j=0;j<4;j++)mote(f,X+cos(a-j*.05)*(16+112*e)*min(1,e*3+.05),MOUTH-6+sin(a-j*.05)*96*e,1.9-j*.35,QI,sin(PI*min(1,q+.12))*(1-j*.22));});}
 }},
 'trap-gold':{d:1.1,sound:'ui_error',paint(b,f,t,d){ // 靈石彈出箱外，落地碎散
  smoke(b,t,d,'44,18,58');const r=seeded(9);for(let i=0;i<13;i++){const q=t-.06-i*.032,vx=(r()-.5)*240,vy=-175-r()*95;if(q<=0)continue;const land=(-vy+Math.sqrt(vy*vy+4*330*(FOOT+4-MOUTH)))/660;if(q>land){sparks(f,70+i,6,X+vx*land,FOOT+2,q-land,80,GOLD,120,.28,-PI,0);continue;}const turn=cos(q*11+i);art(f,'coin',X+vx*q,MOUTH+vy*q+330*q*q,24,{sx:abs(turn)<.14?.14:turn});}
 }},
 empty:{d:.95,sound:null,paint(b,f,t,d){ // 只有一陣積塵，飛出一隻小蛾
  const r=seeded(3);for(let i=0;i<22;i++){const u=r()*2-1,q=S(t/.5),k=(1-S((t-.25-r()*.2)/.45))*S(t/.08);dot(f,X+u*(18+46*q),MOUTH-4-(1-u*u)*(10+34*q)*r()-t*14,12+r()*12+t*10,i%2?'150,144,160':'104,98,120',.3*k);}
  const q=clamp((t-.14)/.75);if(q>0&&q<1)art(f,'moth',X+q*70+sin(t*9)*6,MOUTH-16-q*74+sin(t*13)*5,26,{sx:.35+.65*abs(sin(t*26)),turn:.5+sin(t*6)*.3,alpha:min(1,q*6)*(1-S((q-.8)/.2))});
 }}
};

// ---- 品階：層級越高，疊加的排場越多 ----
function circle(c,R,p,k,t,n){ // 腳下法陣：雙環、八卦爻紋與內星
 if(k<=0)return;ring(c,X,FOOT-8,R,.3,1.3,p,k);ring(c,X,FOOT-8,R*.74,.3,1,p,k*.9);
 light(c,()=>{c.translate(X,FOOT-8);c.scale(1,.3);c.rotate(t*.7);c.strokeStyle=rgba(p[3],.85*k);c.lineWidth=2.2;for(let i=0;i<8;i++){c.save();c.rotate(i*PI/4);for(let j=0;j<3;j++){const r=R*(.79+j*.065),w=R*.13;c.beginPath();if((i>>j)&1){c.moveTo(r,-w);c.lineTo(r,w);}else{c.moveTo(r,-w);c.lineTo(r,-w*.22);c.moveTo(r,w*.22);c.lineTo(r,w);}c.stroke();}c.restore();}
  if(n>=3){c.lineWidth=1.4;c.strokeStyle=rgba(p[2],.7*k);for(let s=0;s<2;s++){c.beginPath();for(let i=0;i<5;i++){const a=(i+s*.5)*TAU/4;c.lineTo(cos(a)*R*.72,sin(a)*R*.72);}c.stroke();}}});
}
function pillar(c,w,p,k,t){
 if(k<=0)return;light(c,()=>{for(const [m,tone,a] of [[1.9,1,.28],[1.1,1,.4],[.5,2,.55]]){const g=c.createLinearGradient(X-w*m,0,X+w*m,0);g.addColorStop(0,rgba(p[tone],0));g.addColorStop(.5,rgba(p[tone],a*k));g.addColorStop(1,rgba(p[tone],0));c.fillStyle=g;c.fillRect(X-w*m,0,w*m*2,MOUTH+6);}
  const r=seeded(23);for(let i=0;i<16;i++){const x=X+(r()-.5)*w*1.9,L=26+r()*44,q=(r()+t*(1.1+r()))%1,y=(MOUTH+L)*(1-q),g=c.createLinearGradient(0,y,0,y+L);g.addColorStop(0,rgba(p[3],0));g.addColorStop(.3,rgba(p[3],.5*k));g.addColorStop(1,rgba(p[2],0));c.fillStyle=g;c.fillRect(x-.5,y,1.1,min(L,MOUTH-y));}});
}
function aura(b,f,t,d,p,n){
 const o=fade(t,d,.35),g=S(t/.3)*o;if(g<=0)return;
 rays(b,X,TOP+12,92+n*15,p,(.62+n*.08)*g,t,12+n*3);
 if(n>=1){const q=t/.55;if(q<1)ring(b,X,MOUTH+16,20+q*(98+n*8),.4,2.8,p,1-q);}
 if(n>=2){pillar(b,(17+n*6)*S(t/.18),p,o,t);circle(b,(76+n*7)*S(t/.35),p,g,t,n);}
 if(n>=3){
  for(const s of [-1,1])for(let i=0;i<10;i++){const q=S((t-.1-i*.03)/.55),x=X+s*(24+i*10.5)*q,y=FOOT-2-(i%3)*6+sin(t*3+i)*2;dot(f,x,y,(20-i)*q,p[3],.3*o);dot(f,x,y+3,(15-i*.7)*q,p[2],.26*o);}
  b.save();f.save();b.globalAlpha=f.globalAlpha=o;ribbon(b,f,t,S(t/.75)*1.02,p,2.4,46,64,150);b.restore();f.restore();
  const r=seeded(33);for(let i=0;i<34;i++){const x=(r()-.5)*260,v=60+r()*70,y=(r()*220+t*v)%220,z=.8+r()*1.2;light(f,()=>mote(f,X+x+sin(t*2+i)*4,y,z,p,g*sin(PI*y/220)));}
 }
 if(n>=4){ // 太初：五行靈珠環繞，金龍沿光柱飛升
  if(loaded(dragon)){const q=S((t-.05)/1.2),H=196,W=H*dragon.naturalWidth/dragon.naturalHeight,y0=MOUTH+14-q*(MOUTH-32),N=54,k=o*S(t/.2);
   light(b,()=>dot(b,X,y0+H*.4,90,GOLD[1],.5*k));b.save();b.beginPath();b.rect(0,0,SIZE,MOUTH+6);b.clip();b.globalAlpha=k;for(let i=0;i<N;i++){const h=dragon.naturalHeight/N;b.drawImage(dragon,0,i*h,dragon.naturalWidth,h+1,X-W/2+6+sin(i*.16-t*6)*5,y0+i*H/N,W,H/N+.4);}b.restore();}
  [BLOOD,QI,LEAF,GOLD,WHITE].forEach((tone,i)=>{const a=i/5*TAU+t*2.2,r=116-34*S((t-.9)/.5),z=sin(a),c=z<0?b:f;light(c,()=>{for(let j=5;j>=0;j--)dot(c,X+cos(a-j*.06)*r,TOP+38+sin(a-j*.06)*r*.46,(j?9:15)-j,tone[j?1:2],g*(j?.4-j*.05:1));dot(c,X+cos(a)*r,TOP+38+z*r*.46,6,tone[3],g);});});
 }
}

const rank=r=>r>=9?4:r>=7?3:r>=5?2:r>=3?1:0;
// 最大獎：裝備看品階，再來是珍稀材料、丹藥、普通材料。
const worth=v=>v.color?10+(v.rank||0)+(v.level||0)/10:{crystal:9,lotus:8,blood:3,qi:2}[v.kind]||1;
const OWN={blood:BLOOD,qi:QI,herb:LEAF,lotus:PINK,iron:EMBER,crystal:GOLD};
// 開箱前的蓄光越久，代表裡面的東西越好。
function plan(items){
 const list=(items||[]).filter(v=>Object.hasOwn(MOTIFS,v.kind)).sort((a,b)=>worth(b)-worth(a)).slice(0,1),best=max(0,...list.map(v=>v.level||0)),open=[.62,.8,1,1.2,1.45][best];
 const cues=list.map(v=>({...v,level:v.level||0,at:open,d:MOTIFS[v.kind].d+[0,.1,.35,.6,.9][v.level||0]}));
 return {open,loot:cues.length?open+cues[0].d:open+.24,best,cues};
}
/* 掛到寶箱後面與前面各一張畫布。clock() 回傳演出秒數，與介面動畫同一個時間來源。 */
function mount(scene,show,clock){
 const cue=show.cues[0];if(!cue)return null;load();
 const equip=['weapon','armor','jewel'].includes(cue.kind),p=equip&&/^#[0-9a-f]{6}$/i.test(cue.color||'')?tones(cue.color):OWN[cue.kind]||GOLD,glad=!/^(trap|empty)/.test(cue.kind);
 const wide=scene.clientWidth*2.6||SIZE*2,q=max(1.5,min(3,wide*min(2,root.devicePixelRatio||1)/SIZE)),layers=['pcs-fx pcs-fx-back','pcs-fx'].map(cls=>{const n=document.createElement('canvas');n.width=n.height=Math.round(SIZE*q);n.className=cls;n.setAttribute('aria-hidden','true');scene.append(n);return n;}),[b,f]=layers.map(n=>n.getContext('2d'));
 let live=true,last=-1,heard=false,paid=false;
 function paint(t){
  for(const c of [b,f]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);c.setTransform(q,0,0,q,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';}
  if(t<show.open){ // 蓄光：靈氣聚向箱縫
   if(!glad)return;const k=t/show.open,n=18+show.best*9;rays(b,X,MOUTH+14,58+k*(36+show.best*11),p,k*(.6+show.best*.1),t*2,12+show.best*2);
   for(let i=0;i<n;i++){const u=(k*1.35-(sin(i*91.7)*43758.5%1+1)%1*.6)/.75;if(u<=0||u>=1)continue;const e=pow(1-u,1.4),a=i*2.399+u*1.6,R=(84+show.best*10)*e;light(f,()=>{for(let j=0;j<4;j++){const l=1+j*.06;mote(f,X+cos(a-j*.05)*R*l,MOUTH+10+sin(a-j*.05)*R*l*.7,2-j*.38,p,(1-j*.2)*min(1,u*5));}});}
   return;
  }
  const a=t-cue.at;if(a>=cue.d)return;if(equip)aura(b,f,a,cue.d,p,cue.level);MOTIFS[cue.kind].paint(b,f,a,cue.d,p,cue.level);
 }
 function frame(){
  if(!live||!scene.isConnected)return;const t=clock();
  if(t!==null&&t!==last){
   last=t;paint(t);
   if(!heard&&t>=cue.at){heard=true;const key=cue.level>=3?'breakthrough':cue.level===2?'levelup':MOTIFS[cue.kind].sound;if(key)root.PixelAudio?.play(key);}
   if(glad&&!paid&&t>=show.loot){paid=true;root.PixelAudio?.play('reward');}
  }
  root.requestAnimationFrame(frame);
 }
 root.requestAnimationFrame(frame);
 return {paint,stop(){if(!live)return;live=false;for(const n of layers)n.remove();}};
}
root.PixelChestFX={plan,mount,rank,load,kinds:Object.keys(MOTIFS)};
})(window);
