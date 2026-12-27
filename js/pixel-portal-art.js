// 各地傳送陣：每座城、村與地區各有一座造型，陣心、色彩與飄散物都取自當地。
(function(root){
'use strict';
const T=32,CELL=480,COLS=6,WIDE=4.9*T,TAU=Math.PI*2,{sin,cos,PI,min,max,abs,floor}=Math;
// at＝石臺陣心在圖格內的位置與半寬（量自圖檔）；c＝暗、主、亮色；bit＝飄散物。
const STYLES={
 town:{c:['#10383c','#4fd0b4','#e2fff2'],bit:'rune'},
 village:{c:['#4a3010','#f0be58','#fff3cc'],bit:'grain'},
 azure_foothills:{c:['#123c1c','#74d45c','#eaffd0'],bit:'bamboo'},
 blackstone_cavern:{c:['#0a2c4c','#3cc0f4','#dcf8ff'],bit:'crystal'},
 scarlet_forest:{c:['#4c140e','#f06838','#ffe0b8'],bit:'maple'},
 nether_abyss:{c:['#1e0e40','#a068f0','#ecdcff'],bit:'flame'},
 celestial_expanse:{c:['#24446c','#9cd0f8','#ffffff'],bit:'feather'},
 tribulation_ruins:{c:['#3c140a','#ff7a30','#ffe8b8'],bit:'ember'},
 stellar_road:{c:['#0c1444','#7494ff','#eef4ff'],bit:'star'},
 grand_void_court:{c:['#4c2038','#f8a0c0','#fff0f4'],bit:'petal'},
 nine_heavens_domain:{c:['#4a2c06','#ffc83c','#fff8d4'],bit:'scale'},
 chaos_sea:{c:['#2c0c48','#dc60f4','#ffe0ff'],bit:'shard'},
 'village/ore_stream':{c:['#3c2010','#f09a48','#ffeccc'],bit:'gear'},
 'village/red_maple':{c:['#4c1414','#f05048','#ffdcc4'],bit:'cord'},
 'village/lantern_ferry':{c:['#3a1a10','#ffa040','#fff0c4'],bit:'lantern'},
 'village/listening_cloud':{c:['#2c4650','#a4dcd8','#f8ffff'],bit:'note'},
 'village/star_ford':{c:['#141a50','#a0a8ff','#fff4cc'],bit:'compass'},
 'village/returning_tide':{c:['#0c3c48','#54d4d8','#fff0ec'],bit:'bubble'},
};
const ORDER=Object.keys(STYLES);
const AT=/*AT*/[{x:0.500,y:0.683,r:0.350,top:0.023},{x:0.500,y:0.690,r:0.353,top:0.031},{x:0.490,y:0.690,r:0.353,top:0.017},{x:0.500,y:0.690,r:0.353,top:0.069},{x:0.500,y:0.690,r:0.300,top:0.033},{x:0.510,y:0.690,r:0.293,top:0.031},{x:0.507,y:0.667,r:0.300,top:0.050},{x:0.507,y:0.667,r:0.300,top:0.037},{x:0.500,y:0.690,r:0.320,top:0.031},{x:0.500,y:0.687,r:0.320,top:0.031},{x:0.500,y:0.687,r:0.320,top:0.017},{x:0.500,y:0.687,r:0.327,top:0.021},{x:0.507,y:0.700,r:0.353,top:0.019},{x:0.500,y:0.693,r:0.353,top:0.027},{x:0.507,y:0.707,r:0.353,top:0.029},{x:0.500,y:0.727,r:0.330,top:0.017},{x:0.490,y:0.677,r:0.347,top:0.048},{x:0.500,y:0.677,r:0.347,top:0.035}]/*END*/;
// 副本、秘境與塔沒有自己的陣，借用同屬性地區的色彩。
const THEME={wood:'azure_foothills',jade:'town',stone:'blackstone_cavern',autumn:'scarlet_forest',nether:'nether_abyss',cloud:'celestial_expanse',ruin:'tribulation_ruins',star:'stellar_road',court:'grand_void_court',gold:'nine_heavens_domain',chaos:'chaos_sea',fire:'tribulation_ruins',water:'village/returning_tide',earth:'village',metal:'village/ore_stream'};
function keyFor(entry){return [entry?.id,entry?.parentId,THEME[entry?.theme]].find(id=>id&&Object.hasOwn(STYLES,id))||'town';}
const styleFor=entry=>{const key=keyFor(entry);return {key,...STYLES[key]};};

const image=new Image();image.src='assets/pixel-world/portal-arrays.webp?v=1';
const ready=()=>image.complete&&image.naturalWidth>0;
const cell=key=>{const i=ORDER.indexOf(key);return {x:i%COLS*CELL,y:floor(i/COLS)*CELL,w:CELL,h:CELL,at:AT[i]||{x:.5,y:.72,r:.36,top:.05}};};

// ---- 光 ----
const rgb=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)).join(',');
const puffs=new Map();
function puff(color){if(!puffs.has(color)){const n=document.createElement('canvas');n.width=n.height=64;const c=n.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32),v=rgb(color);for(const [p,a] of [[0,1],[.3,.55],[.65,.14],[1,0]])g.addColorStop(p,`rgba(${v},${a})`);c.fillStyle=g;c.fillRect(0,0,64,64);puffs.set(color,n);}return puffs.get(color);}
function glow(c,x,y,r,color,k=1){if(k<=0||r<=0)return;const a=c.globalAlpha;c.globalAlpha=a*min(1,k);c.drawImage(puff(color),x-r,y-r,r*2,r*2);c.globalAlpha=a;}

// ---- 飄散物：以 (0,0) 為心、約 r 大小 ----
const poly=(c,pts)=>{c.beginPath();pts.forEach(p=>c.lineTo(p[0],p[1]));c.closePath();};
const spikes=(c,n,R,r)=>{c.beginPath();for(let i=0;i<n*2;i++){const a=i*PI/n-PI/2,q=i%2?r:R;c.lineTo(cos(a)*q,sin(a)*q);}c.closePath();};
const BITS={
 rune(c,r,s){c.lineWidth=r*.24;c.strokeStyle=s[1];for(let i=-1;i<2;i++){c.beginPath();c.moveTo(-r,i*r*.55);if(i){c.lineTo(-r*.2,i*r*.55);c.moveTo(r*.2,i*r*.55);}c.lineTo(r,i*r*.55);c.stroke();}},
 grain(c,r,s){c.strokeStyle=s[1];c.lineWidth=r*.14;c.beginPath();c.moveTo(0,r);c.quadraticCurveTo(r*.2,0,0,-r);c.stroke();c.fillStyle=s[1];for(let i=0;i<4;i++)for(const q of [-1,1]){c.beginPath();c.ellipse(q*r*.28,-r*.8+i*r*.38,r*.16,r*.3,q*.6,0,TAU);c.fill();}},
 bamboo(c,r,s){c.fillStyle=s[1];c.beginPath();c.moveTo(0,-r*1.3);c.quadraticCurveTo(r*.45,0,0,r*1.2);c.quadraticCurveTo(-r*.45,0,0,-r*1.3);c.fill();c.strokeStyle=s[2];c.lineWidth=r*.09;c.beginPath();c.moveTo(0,-r);c.lineTo(0,r);c.stroke();},
 crystal(c,r,s){c.fillStyle=s[1];poly(c,[[0,-r*1.2],[r*.5,-r*.3],[r*.32,r],[-r*.32,r],[-r*.5,-r*.3]]);c.fill();c.fillStyle=s[2];poly(c,[[0,-r*1.2],[0,r],[-r*.32,r],[-r*.5,-r*.3]]);c.globalAlpha*=.7;c.fill();},
 maple(c,r,s){c.fillStyle=s[1];c.beginPath();[[0,-1.2],[.25,-.6],[.62,-.78],[.5,-.3],[1.15,-.2],[.62,.2],[.72,.55],[.12,.42],[0,1.1],[-.12,.42],[-.72,.55],[-.62,.2],[-1.15,-.2],[-.5,-.3],[-.62,-.78],[-.25,-.6]].forEach(p=>c.lineTo(p[0]*r,p[1]*r));c.closePath();c.fill();c.strokeStyle=s[2];c.lineWidth=r*.08;c.beginPath();c.moveTo(0,-r*.8);c.lineTo(0,r*.9);c.stroke();},
 flame(c,r,s){for(const [k,q] of [[1,1],[.55,2]]){c.fillStyle=s[q];c.beginPath();c.moveTo(0,-r*1.4*k);c.bezierCurveTo(r*.9*k,-r*.2*k,r*.8*k,r*.9,0,r*.9);c.bezierCurveTo(-r*.8*k,r*.9,-r*.6*k,r*.1*k,0,-r*1.4*k);c.fill();}},
 feather(c,r,s){c.fillStyle=s[2];c.beginPath();c.moveTo(0,r*1.3);c.bezierCurveTo(r*.8,r*.3,r*.5,-r,0,-r*1.3);c.bezierCurveTo(-r*.35,-r*.6,-r*.5,r*.4,0,r*1.3);c.fill();c.strokeStyle=s[1];c.lineWidth=r*.1;c.beginPath();c.moveTo(0,r*1.5);c.quadraticCurveTo(r*.15,0,0,-r);c.stroke();},
 ember(c,r,s){c.fillStyle=s[1];poly(c,[[0,-r*.8],[r*.55,-r*.1],[r*.2,r*.7],[-r*.5,r*.3]]);c.fill();c.fillStyle=s[2];poly(c,[[0,-r*.4],[r*.25,0],[-r*.2,r*.2]]);c.fill();},
 star(c,r,s){c.fillStyle=s[2];spikes(c,4,r*1.35,r*.22);c.fill();},
 petal(c,r,s){c.fillStyle=s[1];c.beginPath();c.moveTo(0,r);c.bezierCurveTo(r*1.1,r*.1,r*.7,-r,0,-r*.62);c.bezierCurveTo(-r*.7,-r,-r*1.1,r*.1,0,r);c.fill();c.strokeStyle=s[2];c.lineWidth=r*.1;c.beginPath();c.moveTo(0,r*.8);c.lineTo(0,-r*.2);c.stroke();},
 scale(c,r,s){c.fillStyle=s[1];c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(r*1.1,-r*.7,r*.8,r*.2);c.quadraticCurveTo(r*.5,r*.9,0,r*1.1);c.quadraticCurveTo(-r*.5,r*.9,-r*.8,r*.2);c.quadraticCurveTo(-r*1.1,-r*.7,0,-r);c.fill();c.strokeStyle=s[2];c.lineWidth=r*.14;c.beginPath();c.arc(0,-r*.2,r*.6,.3,PI-.3);c.stroke();},
 shard(c,r,s){c.fillStyle=s[1];poly(c,[[-r*.2,-r*1.2],[r*.7,-r*.1],[r*.1,r],[-r*.6,r*.2]]);c.fill();c.fillStyle='#6fe0ff';poly(c,[[-r*.2,-r*1.2],[r*.05,-r*.1],[-r*.6,r*.2]]);c.fill();},
 gear(c,r,s){c.fillStyle=s[1];c.beginPath();for(let i=0;i<32;i++){const a=i*TAU/32,q=i%4<2?r*1.05:r*.78;c.lineTo(cos(a)*q,sin(a)*q);}c.closePath();c.moveTo(r*.36,0);c.arc(0,0,r*.36,0,TAU,true);c.fill('evenodd');},
 cord(c,r,s){c.strokeStyle=s[1];c.lineWidth=r*.22;for(const q of [-1,1]){c.beginPath();c.ellipse(q*r*.42,-r*.3,r*.5,r*.32,q*.7,0,TAU);c.stroke();}c.beginPath();c.moveTo(0,0);c.lineTo(0,r*1.2);c.moveTo(-r*.25,r*.4);c.lineTo(-r*.25,r*1.1);c.moveTo(r*.25,r*.4);c.lineTo(r*.25,r*1.1);c.stroke();},
 lantern(c,r,s){c.fillStyle=s[1];c.beginPath();c.ellipse(0,0,r*.8,r,0,0,TAU);c.fill();c.fillStyle=s[2];c.beginPath();c.ellipse(0,r*.1,r*.4,r*.62,0,0,TAU);c.fill();c.fillStyle='#7a2c1c';c.fillRect(-r*.42,-r*1.15,r*.84,r*.24);c.fillRect(-r*.42,r*.9,r*.84,r*.24);},
 note(c,r,s){c.strokeStyle=s[2];c.lineCap='round';for(let i=0;i<3;i++){c.lineWidth=r*(.26-i*.05);c.beginPath();c.arc(-r*.6,0,r*(.45+i*.5),-.75,.75);c.stroke();}},
 compass(c,r,s){c.strokeStyle=s[1];c.lineWidth=r*.12;c.beginPath();c.arc(0,0,r*.72,0,TAU);c.stroke();c.fillStyle=s[2];spikes(c,4,r*1.3,r*.24);c.fill();},
 bubble(c,r,s){c.strokeStyle=s[1];c.lineWidth=r*.16;c.beginPath();c.arc(0,0,r*.9,0,TAU);c.stroke();c.fillStyle=s[2];c.beginPath();c.ellipse(-r*.35,-r*.38,r*.24,r*.14,-.7,0,TAU);c.fill();},
};
const DROP=new Set(['flame','lantern','crystal']); // 這幾種保持直立，不打轉
function bit(c,style,x,y,r,turn,k=1){
 if(k<=0||r<=0)return;c.save();c.globalAlpha*=min(1,k);glow(c,x,y,r*2.4,style.c[1],.4);c.translate(x,y);c.rotate(DROP.has(style.bit)?sin(turn)*.25:style.bit==='note'?-PI/2+sin(turn)*.5:turn);BITS[style.bit](c,r,style.c);c.restore();
}
// 平放的陣紋：外環、刻度、卦爻與內星；sq 是俯視壓扁比例
function sigil(c,x,y,R,sq,style,t,k=1){
 if(k<=0||R<=0)return;const [,main,pale]=style.c;c.save();c.globalAlpha*=min(1,k);c.globalCompositeOperation='lighter';c.translate(x,y);c.scale(1,sq);
 for(const [w,color,a] of [[.09,main,.3],[.028,pale,.95]]){const base=c.globalAlpha;c.globalAlpha=base*a;c.strokeStyle=color;c.lineWidth=R*w;c.beginPath();c.arc(0,0,R,0,TAU);c.moveTo(R*.72,0);c.arc(0,0,R*.72,0,TAU);c.stroke();c.globalAlpha=base;}
 c.rotate(t*.5);c.strokeStyle=pale;c.lineWidth=R*.035;for(let i=0;i<8;i++){c.save();c.rotate(i*PI/4);for(let j=0;j<3;j++){const q=R*(.79+j*.065),w=R*.12;c.beginPath();c.moveTo(q,-w);if((i>>j)&1)c.lineTo(q,w);else{c.lineTo(q,-w*.22);c.moveTo(q,w*.22);c.lineTo(q,w);}c.stroke();}c.restore();}
 c.rotate(-t*1.1);c.lineWidth=R*.022;c.strokeStyle=main;const n=3+ORDER.indexOf(style.key)%5;for(let s=0;s<2;s++){c.beginPath();for(let i=0;i<=n;i++){const a=(i+s*.5)*TAU/n;c.lineTo(cos(a)*R*.7,sin(a)*R*.7);}c.stroke();}
 c.restore();
}

// ---- 地圖上的傳送陣 ----
function box(portal,entry,offset){
 const f=cell(keyFor(entry)),x=(portal.x+.5)*T-offset.x,y=(portal.y+.5)*T-offset.y;
 return {f,x,y,left:x-f.at.x*WIDE,top:y-f.at.y*WIDE,r:f.at.r*WIDE,roof:y-(f.at.y-f.at.top)*WIDE};
}
function draw(ctx,map,portal,offset,{open=false,near=false,still=false,time=0,reduce}={}){
 if(!ready())return false;
 const style=styleFor(map.entry),b=box(portal,map.entry,offset),t=still?0:time;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.fillStyle='#10282238';ctx.beginPath();ctx.ellipse(b.x+3,b.y+7,b.r*1.24,b.r*.62,0,0,TAU);ctx.fill();
 const args=[image,b.f.x,b.f.y,CELL,CELL,b.left,b.top,WIDE,WIDE];if(reduce)reduce(ctx,...args);else ctx.drawImage(...args);
 if(open){ // 開通後陣紋亮起；靠近時更亮，當地飄散物由陣心緩緩升起
  const k=near?1:.62+.14*sin(t*1.7);ctx.globalCompositeOperation='lighter';glow(ctx,b.x,b.y,b.r*1.05,style.c[1],k*.24);ctx.globalCompositeOperation='source-over';
  sigil(ctx,b.x,b.y,b.r*.8,.45,style,t,k);
  if(!still)for(let i=0;i<(near?11:7);i++){const p=(t*(.16+i%3*.03)+i*.618)%1,a=i*2.399+t*.5,q=b.r*(.75-.3*p);bit(ctx,style,b.x+cos(a)*q,b.y+sin(a)*q*.42-p*62,2.6+i%3*.7,t*1.2+i*2,sin(PI*p)*.95);}
 }
 ctx.restore();return true;
}
const roof=(map,portal,offset)=>box(portal,map.entry,offset).roof;
// 傳送途中，遠方目的地的陣影
function emblem(ctx,key,x,y,size,k=1){if(!ready()||k<=0)return;const f=cell(key);ctx.save();ctx.globalAlpha*=min(1,k);ctx.drawImage(image,f.x,f.y,CELL,CELL,x-size/2,y-size/2,size,size);ctx.restore();}
root.PixelPortalArt={image,ready,keys:ORDER,keyFor,styleFor,draw,roof,emblem,bit,sigil,glow,rgb,cell};
})(window);
