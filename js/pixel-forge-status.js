// 像素版增益與減益：狀態還在，畫面就在。所有技能共用，由 PixelConditionVfx 依狀態列呼叫。
// 每種狀態烘成 12 格循環，每格只算一次；頭、身、腳、側邊各留一個位置，狀態再多也不會疊成一團。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.tube)return;
const {TEXEL}=F,{tint,P,INK,S,seeded,Layer,halo,shard,bolt,rock,lerp,ribbon,arc,plate,shape,leaf,chain,talisman,tube,gem,drop,cross,feather}=F.kit;
const {PI,sin,cos,min,max,abs,floor}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const W=136,H=136,X=68,Y=116,N=12; // 腳底在 (X,Y)，人物高約 85
const loop=(u,o)=>((u+o)%1+1)%1,fade=v=>S(v/.2)*(1-S((v-.72)/.28));
const orbit=(n,rx,y,ry)=>[X+cos(n)*rx,y+sin(n)*ry,sin(n)>0];
// 首尾相接的火舌
const blaze=(g,x0,x1,y,h,u,p)=>{const c=(x0+x1)/2,w=(x1-x0)/2;g.shade(x0,y-h*1.5,x1,y+2,p,(i,j)=>{const e=abs(i-c)/w;if(e>=1)return 0;const L=h*(.64+.26*sin(i*.36+u*TAU)+.2*sin(i*.83-u*TAU*2))*(1-e*e),v=(y+1-j+3*e*e)/max(1,L);return v>1||j>y+1-e*e*4?0:.84-v*.58},.04,.04)};
const chev=(g,x,y,s,dir,p,k)=>shape(g,x,y,[-10*s,-9*s,10*s,9*s],0,(a,b)=>{a=abs(a)/s;b=b/s*dir+5-a*.8;return a<8.5&&b>-2.6&&b<2.8?p[b<-.6?5:b<1?4:3]:0},p[0],k);
const star5=(g,x,y,r,an,p,k=1)=>shape(g,x,y,[-r-1,-r-1,r+1,r+1],an,(a,b)=>{const d=hypot(a,b),q=abs(((Math.atan2(a,-b)/TAU*5+.5)%1+1)%1-.5)*2;return d<r*(1-q*.56)?p[d<r*.34?6:a+b<0?5:4]:0},p[0],k);
const puddle=(g,rx,p,k=.75)=>shape(g,X,Y,[-rx-1,-9,rx+1,9],0,(a,b)=>{const d=hypot(a/rx,b/(rx*.2));return d<1?p[d>.82?4:b<0?2:3]:0},0,k);
const climb=(g,u,dir,p,pairs=2)=>{for(const s of [-1,1])for(let i=0;i<pairs;i++){const q=loop(u,i/pairs+(s>0?.12:0)),y=Y-44-dir*(q-.5)*46;chev(g,X+s*41,y,.95,dir,p,fade(q))}};
const seal=(p)=>(b,f,u)=>{for(let i=0;i<3;i++){const [x,y,z]=orbit(u*TAU+i*TAU/3,42,Y-42,10);gem(z?f:b,x,y,z?.62:.5,p);halo(b,x,y,13,p,.5)}};

const FX={
 // ---- 持續傷害 ----
 fire:['foot',(b,f,u)=>{halo(b,X,Y-18,48,P.fire,.55);blaze(b,X-38,X+38,Y+2,44,u,P.fire);blaze(f,X-32,X+32,Y+5,19,u+.4,P.fire);for(let i=0;i<5;i++){const q=loop(u,i*.21);f.dot(X-26+i*13+sin(q*6+i)*4,Y-14-q*62,q<.5?2:1,P.fire[q<.4?6:4])}}],
 poison:['foot',(b,f,u)=>{puddle(b,38,P.venom);for(let i=0;i<7;i++){const q=loop(u,i*.37),r=2+(i%3)*1.4+q*1.5,x=X-32+i*10.6+sin(q*TAU+i)*3,y=Y-3-q*(40+i%3*12);if(q<.86)shape(i%2?f:b,x,y,[-r-1,-r-1,r+1,r+1],0,(a,c)=>{const d=hypot(a,c);return d<r?d>r-1.3?P.venom[5]:a+c<-r*.5?P.venom[6]:P.venom[3]:0},P.venom[0],S(q*8));else for(const s of [-1,1])f.dot(x+s*(q-.86)*40,y-2,1,P.venom[5])}}],
 bleed:['drip',(b,f,u)=>{puddle(b,27,P.blood);for(const [i,[x,y]] of [[-19,-58],[14,-48],[-4,-36],[24,-64]].entries()){const q=loop(u,i*.27);if(q<.16)drop(f,X+x,Y+y,.2+q*2.6,P.blood);else{const e=(q-.16)/.84,D=Y+y+(-y-1)*e*e;if(e<.93)drop(f,X+x,D,.6,P.blood);else for(const s of [-1,1])f.dot(X+x+s*4,Y-3,2,P.blood[4])}}}],
 // ---- 控制 ----
 ice:['body',(b,f,u)=>{for(const [x,L,w,an] of [[-36,58,10,-.2],[37,54,10,.22],[-18,82,12,-.06],[20,78,12,.09]])shard(b,X+x,Y+2,L,w,an,P.ice,1,x+50,INK.ice);for(const [x,L,w,an] of [[-29,30,8,-.32],[-11,22,7,-.1],[10,26,8,.12],[29,33,8,.34]])shard(f,X+x,Y+5,L,w,an,P.ice,1,x+80,INK.ice);const q=u*1.6;for(const [x,y] of [[-34,-40],[35,-36],[-20,-66]]){const k=1-min(1,abs(q-.3-(x+40)/110)*5);if(k>0)star5(f,X+x,Y+y,5*k+1,0,P.ice)}}],
 frost:['foot',(b,f,u)=>{shape(b,X,Y,[-42,-10,42,10],0,(a,c)=>{const d=hypot(a/40,c/8.5)+.1*sin(a*.8);return d<1?P.ice[d>.8?6:c<0?4:3]:0},0,.7);for(const [x,L,an] of [[-34,17,-.4],[-22,11,-.15],[23,12,.2],[35,18,.42]])shard(f,X+x,Y+4,L,5,an,P.ice,1,x+60,INK.ice);for(let i=0;i<6;i++){const q=loop(u,i*.29),x=X-38+i*15+sin(q*TAU)*4,y=Y-86+q*80,c=tint(P.ice,fade(q));f.dot(x-2,y,5,c[4]);f.dot(x,y-2,1,c[6]);f.dot(x,y+6,1,c[6]);f.dot(x-1,y+1,3,c[6])}}],
 stun:['head',(b,f,u)=>{const y=Y-98;for(let i=0;i<24;i++){const [x,q,z]=orbit(i/24*TAU,27,y,7);(z?f:b).dot(x,q,1,P.gold[z?4:2])}for(let i=0;i<3;i++){const [x,q,z]=orbit(u*TAU+i*TAU/3,27,y,7);star5(z?f:b,x,q-1,z?8.5:6.5,sin(u*TAU+i)*.4,P.gold)}}],
 bind:['body',(b,f,u)=>{const d=sin(u*TAU)*1.5;for(const y of [-58,-30]){chain(b,X-33,Y+y,X+33,Y+y+4,-9,P.xuan);chain(f,X-33,Y+y,X+33,Y+y+4,12+d,P.steel)}shape(f,X,Y-28+d,[-9,-13,9,9],0,(a,c)=>{if(c<-2){const r=hypot(a,c+3);return r<8&&r>4.4?P.steel[a<0?5:3]:0}return abs(a)<8&&c<8?hypot(a,c-2)<2?P.gold[0]:abs(a)<.9&&c>2&&c<6?P.gold[0]:P.gold[a+c<0?5:3]:0},P.gold[0])}],
 slow:['foot',(b,f,u)=>{for(let i=0;i<3;i++){const q=loop(u,i/3),r=46*(1-q)+8;arc(b,f,X,Y,r,.23,0,TAU,2,P.mind,fade(q))}for(const s of [-1,1])for(let i=0;i<2;i++){const q=loop(u,i*.5+(s>0?.2:0));tube(f,e=>[X+s*(20+i*10)+sin(e*4)*2,Y-2-e*20*(1-q)],e=>3.4*(1-e*.7),P.mind,fade(q))}}],
 stone:['foot',(b,f,u)=>{for(const [x,L,w,an] of [[-35,40,13,-.22],[36,36,13,.2],[-12,32,14,-.05]])shard(b,X+x,Y+3,L,w,an,P.earth,1,x+40,INK.earth);for(const [x,L,w,an] of [[-26,21,12,-.3],[-7,14,11,-.1],[13,17,12,.14],[31,20,11,.34]])shard(f,X+x,Y+6,L,w,an,P.earth,1,x+90,INK.earth);for(let i=0;i<4;i++){const q=loop(u,i*.26);f.dot(X-26+i*17,Y-34+q*q*34,2,P.earth[q<.8?5:3])}}],
 // ---- 能力下降 ----
 attackDown:['side',(b,f,u)=>{climb(f,u,-1,P.fire);const q=loop(u,.1),k=fade(q);shape(b,X+30,Y-78+q*16,[-5,-26,5,14],2.6+q*.4,(a,v)=>v>6?abs(a)<1.6?P.earth[2]:0:v>3?abs(a)<5?P.gold[3]:0:v>-17+sin(a*2.4)*3&&abs(a)<3.4?P.steel[a<0?5:3]:0,P.steel[0],k)}],
 defenseDown:['body',(b,f,u)=>{const e=.5+.5*sin(u*TAU);shape(f,X+31,Y-38,[-15,-18,15,20],.12,(a,v)=>{const z=sin(v*.7)*3+v*.12,g=1+e*1.6;if(abs(a-z)<g)return 0;const A=abs(a),w=v<3?13:13*(1-((v-3)/16)**2);return A<w&&v>-15+A*.15&&v<18?A>w-2||v<-13+A*.15?P.gold[a<0?5:3]:P.steel[a<-4?4:a<5?3:2]:0},P.steel[0]);for(let i=0;i<4;i++){const q=loop(u,i*.27);shard(f,X+18+i*8+q*5,Y-26+q*q*28,6,3,q*7+i,P.steel,fade(q),i,INK.steel)}chev(f,X-41,Y-62+u*30,.95,-1,P.gold,fade(u))}],
 critDown:['head',(b,f,u)=>{const e=.5+.5*sin(u*TAU),p=P.fate;star5(f,X,Y-103,10,0,[p[0],p[1],p[1],p[2],e>.5?p[3]:p[2],e>.5?p[4]:p[3],p[5]]);tube(f,v=>[X-12+v*24,Y-94-v*18],()=>1.6,P.xuan);chev(f,X+20,Y-108+u*14,.7,-1,p,fade(u))}],
 weaken:['side',(b,f,u)=>{climb(f,u,-1,P.dusk,3);for(let i=0;i<4;i++){const q=loop(u,i*.25),x=X-27+i*18;ribbon(b,f,e=>[x+sin(e*4+i)*4,Y-84+q*44+e*26,false],0,1,4,tint(P.dusk,fade(q)),20)}}],
 debuff:['side',(b,f,u)=>{climb(f,u,-1,P.dusk);halo(b,X,Y-40,46,P.dusk,.35)}],
 curse:['head',(b,f,u)=>{halo(b,X,Y-46,54,P.dusk,.5);for(let i=0;i<3;i++){const n=u*TAU+i*TAU/3,[x,y,z]=orbit(n,40,Y-54,10);talisman(z?f:b,x,y+sin(n*2)*2,z?.62:.5,0,i,1,max(.3,abs(sin(n))))}for(let i=0;i<4;i++){const q=loop(u,i*.25);ribbon(b,f,e=>[X-30+i*20+sin(e*5+q*4)*5,Y-q*52-e*20,i%2===0],0,1,4,tint(P.dusk,fade(q)),20)}}],
 expose:['head',(b,f,u)=>{const e=2.5*sin(u*TAU);for(let i=0;i<4;i++){const n=i*PI/2+PI/4,r=25+e;shape(f,X+cos(n)*r,Y-46+sin(n)*r,[-7,-6,7,6],n+PI/2,(a,v)=>v>-5&&v<5&&abs(a)<(5-v)*.62?P.blood[a<0?5:4]:0,P.blood[0])}gem(f,X,Y-46,.46+.1*sin(u*TAU),P.blood)}],
 // ---- 增益 ----
 shield:['body',(b,f,u)=>{for(let i=0;i<4;i++){const n=u*TAU/4+i*TAU/4,[x,y,z]=orbit(n,41,Y-44,9);plate(z?f:b,x,y,12,max(.34,abs(sin(n))),P.soul,.2+.8*max(0,1-abs(loop(u,i*.25)-.5)*6),z?1:.7)}arc(b,f,X,Y+1,42,.22,0,TAU,2,P.soul,.8)}],
 resist:['body',seal(P.ice)],
 counter:['body',(b,f,u)=>{for(const o of [0,PI]){const n=u*TAU+o,c=e=>{const q=n-1.7*(1-e);return [X+cos(q)*42,Y-42+sin(q)*11,sin(q)>0]};ribbon(b,f,c,0,1,6,P.gold,40);const [x,y,z]=c(1);shape(z?f:b,x,y,[-8,-8,8,8],Math.atan2(cos(n)*11,-sin(n)*42),(a,v)=>a>-5&&abs(v)<(7-a)*.6?P.gold[v<0?6:4]:0,P.gold[0])}}],
 heal:['foot',(b,f,u)=>{arc(b,f,X,Y+1,36,.22,0,TAU,2,P.spring,.8);for(let i=0;i<5;i++){const q=loop(u,i*.4),x=X+[-34,30,-15,38,8][i],y=Y-8-q*66,k=fade(q);i%2?leaf(f,x+sin(q*5)*3,y,.62,q*3+i,k):cross(i===4?b:f,x,y,5.5,P.spring,k)}}],
 attackUp:['side',(b,f,u)=>{climb(f,u,1,P.fire);halo(b,X,Y-36,46,P.fire,.35);for(let i=0;i<5;i++){const q=loop(u,i*.23);b.dot(X-28+i*14,Y-6-q*78,2,P.gold[q<.5?6:4])}}],
 buff:['side',(b,f,u)=>{climb(f,u,1,P.gold);arc(b,f,X,Y+1,38,.22,0,TAU,2,P.gold,.8)}],
 defenseUp:['side',(b,f,u)=>{for(const s of [-1,1])for(let i=0;i<2;i++){const q=loop(u,i*.5+(s>0?.12:0)),k=fade(q),x=X+s*41,y=Y-22-q*46;shape(f,x,y,[-9,-10,9,11],0,(a,v)=>{const w=v<1?7.5:7.5*(1-((v-1)/9)**2);return abs(a)<w&&v>-8+abs(a)*.25&&v<10?abs(a)>w-1.7||v<-6+abs(a)*.25?P.steel[6]:P.steel[a<0?4:3]:0},P.steel[0],k)}arc(b,f,X,Y+1,40,.22,0,TAU,2,P.steel,.8)}],
 critUp:['head',(b,f,u)=>{for(let i=0;i<3;i++){const [x,y,z]=orbit(u*TAU+i*TAU/3,30,Y-90,8);F.kit.star(z?f:b,x,y,z?11+3*sin(u*TAU*2+i):8,P.gold,3)}halo(b,X,Y-84,26,P.gold,.5)}],
 evade:['wind',(b,f,u)=>{for(let i=0;i<3;i++)ribbon(b,f,e=>{const n=u*TAU+i*TAU/3+e*2.1;return [X+cos(n)*(40-i*5),Y-5-i*15+sin(n)*8,sin(n)>0]},0,1,i===1?6:4,P.wind,50)}],
 revive:['head',(b,f,u)=>{halo(b,X,Y-44,52,P.fire,.4);for(let i=0;i<3;i++){const n=u*TAU+i*TAU/3,[x,y,z]=orbit(n,40,Y-52+sin(n*2)*5,10);feather(z?f:b,x,y,z?.62:.5,cos(n)*.6,P.fire)}}],
 thunder:['body',(b,f,u)=>{const n=floor(u*8);for(let i=0;i<3;i++){const r=seeded(n*7+i*31),x=X+(i-1)*30+(r()-.5)*14,y=Y-76+r()*40;if((n+i)%3)bolt(i%2?b:f,[[x,y],[x+(r()-.5)*22,y+24+r()*14]],n*5+i,1)}}],
 dragonMight:['aura',(b,f,u)=>{ribbon(b,f,e=>{const n=u*TAU+e*TAU*1.35;return [X+cos(n)*(44-e*9),Y-2-e*78+sin(n)*8,sin(n)>0]},0,1,7,P.gold,90);halo(b,X,Y-42,56,P.gold,.4)}],
 companionBuff:['aura',(b,f,u)=>{for(let i=0;i<2;i++){const n=u*TAU+i*PI,[x,y,z]=orbit(n,43,Y-30,9),g=z?f:b;shape(g,x,y,[-9,-10,9,9],0,(a,v)=>{if(hypot(a/5.2,(v-3)/4.4)<1)return P.gold[v<2?5:4];for(const [q,w] of [[-6,-2],[-2.3,-6],[2.3,-6],[6,-2]])if(hypot(a-q,v-w)<2.1)return P.gold[5];return 0},P.gold[0])}arc(b,f,X,Y+1,38,.22,0,TAU,2,P.gold,.7)}]
};
for(const [k,p] of [['metal',P.gold],['wood',P.wood],['water',P.water],['earth',P.earth],['light',P.holy],['dark',P.dusk],['wind',P.wind]])FX[k]=['body',seal(p)];

const cache=new Map(),pair=[new Layer(),new Layer()];
function bakeFrame(key,n){for(const l of pair)l.begin(W,H);FX[key][1](pair[0],pair[1],n/N);return pair.map(l=>{l.commit();const o=document.createElement('canvas');o.width=W;o.height=H;o.getContext('2d').drawImage(l.canvas,0,0);return o})}
function frame(key,n){
 let m=cache.get(key);
 if(!m){if(cache.size>15)cache.delete(cache.keys().next().value);cache.set(key,m=[])}
 return m[n]||(m[n]=bakeFrame(key,n));
}
let used=new Set();
// 回傳 false 代表這個位置已有狀態，或沒有對應畫面：只留小圖示
F.status=function(c,key,first,size,clock){
 if(first)used=new Set();const fx=FX[key];if(!fx||used.has(fx[0]))return false;used.add(fx[0]);
 const [back,front]=frame(key,floor(((clock/1.35)%1+1)%1*N)),z=size/102;
 c.save();c.globalAlpha=1;c.scale(z,z);c.scale(TEXEL,TEXEL);c.translate(-X,-Y);c.imageSmoothingEnabled=false;
 c.save();c.globalCompositeOperation='destination-over';c.drawImage(back,0,0);c.restore();c.drawImage(front,0,0);c.restore();return true;
};
F.statusKeys=Object.keys(FX);
})(window);
