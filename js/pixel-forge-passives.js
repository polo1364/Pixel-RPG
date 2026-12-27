// 像素版特效 P04：九職業共用的 24 個被動。畫面設計見 docs/pixel-vfx-batches.csv。
// 觸發時機、音效段落與持續狀態沿用 PixelInsightArt.track；常駐加成只在開場演出一次，不留圖示擋住人物。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.flames||!F.passive)return;
const {tint,P,INK,S,clamp,seeded,noise,veil,halo,slash,shard,line,sparks,gather,star,dust,lerp,rays,flare,lens,wave,motes,ribbon,ellipse,arc,shape,lit,leaf,flames}=F.kit;
const {PI,sin,cos,min,max,abs,floor,atan2,exp}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,env=(a,i,o,d=.25)=>S((a-i)/.16)*(1-S((a-o)/d)),beat=(a,at,w=.2)=>a<at?0:exp(-(a-at)/w*2.2);
// 光凝成的長刃：an 為刃尖方向，lo–hi 是已亮起的範圍
const edge=(g,x,y,L,w,an,p,k,hi=1,hilt)=>shape(g,x,y,[-6,-L-1,6,7],an,(u,v)=>{const e=-v/L;if(e<0){if(!hilt)return 0;return v<2.4&&abs(u)<5.4?P.gold[u<0?5:3]:v<6.5&&abs(u)<1.6?P.steel[1]:0}if(e>hi)return 0;const W=w*min(1,(1-e)*4.5);return abs(u)<W?p[abs(u)<.8?6:u<0?5:3]:0},p[0],k);

// ---- 劍心通明：心口一線劍光，沿手臂通到兵刃 ----
F.passive('jian-xin-tong-ming',{paint(b,f,{a,px,hy}){
 const k=env(a,-.62,.5,.3),x=px+1,y=hy-46,hx=px+22,hy2=hy-40;if(k<.08)return;
 halo(b,x,y,30+22*beat(a,-.55),P.steel,.9*k);star(f,x,y,(9+13*beat(a,-.55))*k,P.steel,2);
 const go=S((a+.42)/.34);ribbon(b,f,u=>[lerp(x,hx,u),lerp(y,hy2,u)-sin(u*PI)*7,true],max(0,go-.75)*(a>.1?1-S((a-.1)/.2):1),go,4,tint(P.steel,k),30);
 const up=S((a+.1)/.16);if(up>0){edge(f,hx,hy2,58,3.6,.5,P.steel,k,up,true);const z=clamp((a+.02)/.4),X=hx+sin(.5)*58*z,Y=hy2-cos(.5)*58*z;halo(b,hx+14,hy2-26,50,P.steel,.8*k);if(z<1)star(f,X,Y,15,P.steel,2);else star(f,X,Y,20*(1-clamp((a-.38)/.2)),P.steel,2)}
 if(a>=0&&a<.4)ellipse(b,hx+14,hy2-24,18+a*120,18+a*120,tint(P.steel,1.3-a*3.4),2,1,0);
 sparks(f,500,26,hx+27,hy2-50,a,130,P.steel,60,.4);
}});

// ---- 鐵骨：體內透出鐵灰骨架，扣緊後沉入體內 ----
const rib=(v,i)=>[-1,1].map(s=>Array.from({length:6},(_,n)=>{const e=n/5;return [s*(.155-i*.012)*sin(e*2.5),v+.012-e*.075]}));
const BONES=[[[0,.72],[0,.33]],[[-.18,.655],[-.09,.675],[0,.665],[.09,.675],[.18,.655]],...[.62,.565,.51,.455,.405].flatMap(rib),[[-.18,.65],[-.235,.5],[-.2,.36]],[[.18,.65],[.235,.5],[.25,.38]],[[-.1,.33],[-.05,.29],[0,.315],[.05,.29],[.1,.33]],[[-.08,.3],[-.11,.17],[-.11,.03]],[[.08,.3],[.11,.17],[.12,.03]]];
F.passive('tie-gu',{me({a}){const k=env(a,-.6,.32,.34);return k<.08?[]:[{k:k*.5,color:'rgba(20,28,46,.8)'},{k,clip:(d,size,u)=>{
 const grow=clamp((a+.56)/.5)*BONES.length;
 for(const pass of [0,1])for(const [n,path] of BONES.entries()){if(n>grow)break;const hot=abs(a-(-.56+n/BONES.length*.5))<.07||a>0&&a<.1;
  for(let i=1;i<path.length;i++){const [x0,y0]=path[i-1],[x1,y1]=path[i],m=Math.ceil(hypot(x1-x0,y1-y0)*size/u*1.4);for(let q=0;q<=m;q++){const X=floor((x0+(x1-x0)*q/m)*size/u)*u,Y=floor(-(y0+(y1-y0)*q/m)*size/u)*u;d.fillStyle=pass?(hot?'#ffffff':'#b8d4ec'):'#1a2032';pass?d.fillRect(X,Y,u*1.5,u*1.5):d.fillRect(X-u,Y-u,u*3.5,u*3.5)}}
  if(pass&&path.length<4)for(const [x,y] of path){d.fillStyle=hot?'#ffffff':'#7c98b8';d.fillRect(floor(x*size/u)*u-u,floor(-y*size/u)*u-u,u*3,u*3)}
 }}}]},paint(b,f,{a,px,hy}){
 halo(b,px,hy-42,62,P.xuan,.75*env(a,-.55,.3));
 if(a>=0&&a<.4){ellipse(b,px,hy-42,30+a*120,46+a*110,tint(P.xuan,1.35-a*3.4),4,1,0);wave(b,px,hy+3,74,P.xuan,a,.4,.26);dust(f,px,hy+7,46,12,a,31,.42);sparks(f,505,34,px,hy-46,a,170,P.steel,90,.36)}
}});

// ---- 強健體魄：兩拍厚實心跳，血氣撐開身形 ----
F.passive('qiang-jian-ti-po',{me({a}){const v=max(beat(a,-.3,.3)*.75,beat(a,0,.42)),k=env(a,-.6,.42,.3);return k<.08?[]:[{k:.2*k+.5*v*k,color:'rgba(238,74,52,.75)',grow:1+.13*v}]},paint(b,f,{a,t,px,hy}){
 const k=env(a,-.6,.45,.3),y=hy-46,v=max(beat(a,-.3),beat(a,0));if(k<.08)return;
 halo(b,px,y,58+26*v,P.fate,(.55+.45*v)*k);
 for(let i=0;i<8;i++){const s=i&1?1:-1,x=px+s*(20+(i>>1)*7),z=((a+.62)*1.5+i*.31)%1.15,L=44+(i*5%3)*12;ribbon(b,f,u=>[x+sin(u*4+i)*2.5,hy-2-(i*7%4)*7-u*L,i>5],max(0,z-.5),min(1,z),5+(i%3),tint(P.fate,k*min(1,(1.15-z)*4)),30)} // 血氣貼著身側往上湧
 for(const [at,R] of [[-.3,70],[0,112]]){const h=a-at;if(h>=0&&h<.36)ellipse(b,px,y,26+h/.36*(R-26),30+h/.36*(R-22),tint(P.fate,1.35-h*3.7),3,1,0)}
 sparks(f,510,34,px,hy-40,a,170,P.fate,-60,.42);
}});

// ---- 靈巧身法：腳尖連點三下，步步留影 ----
const HOPS=[-.62,-.38,-.14],HOPX=[0,30,60,92];
const hop=a=>{const n=a<HOPS[0]?0:a<HOPS[1]?1:a<HOPS[2]?2:3,q=n?clamp((a-HOPS[n-1])/.2):0,back=1-S((a-.2)/.42);return [(n?lerp(HOPX[n-1],HOPX[n],S(q)):0)*back,(n?sin(PI*q)*15:0)+sin(PI*(1-back))*9]};
F.passive('ling-qiao-shen-fa',{move(a){if(a<-.75||a>.68)return null;const [dx,lift]=hop(a);return {dx,lift,frame:a<-.62?0:a<.12?2:0,echoes:HOPS.flatMap((at,i)=>{const k=S((a-at)/.06)*(1-S((a-at-.2)/.3));return k>.06?[[HOPX[i],2,.55*k]]:[]})}},paint(b,f,{a,px,hy}){
 for(const [i,at] of HOPS.entries())for(const [h,x] of [[a-at,px+HOPX[i]*.834],[a-at-.2,px+HOPX[i+1]*.834]]){if(h<0||h>.36)continue;const q=h/.36;ellipse(b,x,hy+3,7+q*22,2.5+q*6,tint(P.wind,1.35-q*1.3),2,1,0);if(i===2||h===a-at)for(const s of [-1,1])ribbon(b,f,u=>[x+s*(4+u*22*out(q)),hy+2-sin(u*2.4)*9*q-u*3,true],0,1,4*(1-q),tint(P.wind,1.3-q),16)}for(const [i,at] of HOPS.entries())sparks(f,530+i,9,px+HOPX[i]*.834,hy+2,a-at,90,P.wind,150,.3,-2.9,-.25); // 每一步踏起的風屑
 const g=a+.14;if(g>0&&g<.4)for(let i=0;i<3;i++)ribbon(b,f,u=>[px+18+u*62,hy-18-i*21+sin(u*5+i)*3,i===1],max(0,g/.4*1.5-.6),min(1,g/.4*1.6),4,tint(P.wind,1.4-g*3),30);
}});

// ---- 洞察先機：雙目一亮，敵人下一步的淡影先一步浮現 ----
F.passive('dong-cha-xian-ji',{foe({a}){const k=env(a,-.12,.42,.32);return k<.08?[]:[{k:k*.6,dx:-.66*out((a+.12)/.4),color:'rgba(150,226,255,.82)'}]},paint(b,f,{a,px,hy,ex,ey}){
 const x=px+7,y=hy-70,h=a+.4;
 if(a>-.7&&h<0)gather(f,x,y,a+.75,.34,P.soul,520,18,30);
 if(h>=0&&h<.6){halo(b,x,y,34,P.soul,1-h/.55);lens(f,x,y,46,5,P.soul,h,.34);star(f,x,y,17*(1-h/.5),P.soul,2);for(let i=0;i<2;i++){const q=(h-i*.09)/.42;if(q>0&&q<1)ellipse(b,x,y,8+q*52,(8+q*52)*.62,tint(P.soul,1.3-q*1.3),2,1,0)}}
 const k=env(a,-.14,.4,.3);if(k>.08){const X=ex-55*out((a+.12)/.4);arc(b,f,X,ey+2,33,.24,0,TAU,2,P.soul,k);}
}});

// ---- 致命直覺：心跳漏一拍，要害閃出一點紅光 ----
F.passive('zhi-ming-zhi-jue',{paint(b,f,{a,t,px,hy,ex,ey}){
 const X=ex-5,Y=ey-47,q=a+.62;
 if(q>=0&&q<.3){ellipse(b,px+1,hy-46,8+q*150,8+q*150,tint(P.blood,1.3-q*4),3,1,0);halo(b,px+1,hy-46,36,P.blood,1-q/.3)}
 const z=S((a+.32)/.32);if(z>0&&a<0)ellipse(f,X,Y,lerp(56,7,z),lerp(56,7,z),tint(P.blood,.3+z),2.4,1,0); // 視野收束到一點
 const k=S((a+.16)/.12)*(1-S((a-.5)/.3));if(k>.08){const v=.7+.3*sin(t*26);halo(b,X,Y,30+44*beat(a,0),P.blood,k);shape(f,X,Y,[-6,-6,6,6],PI/4,(u,v)=>{const d=max(abs(u),abs(v));return d<4.6?P.blood[d<1.8?6:d<3.2?5:3]:0},P.blood[0],k);if(a>0)star(f,X,Y,17*v*k,P.blood,2)}
 lens(f,X,Y,74,7,P.blood,a,.24,-.7);lens(f,X,Y,44,5,P.blood,a-.03,.22,.87);sparks(f,525,42,X,Y,a,200,P.blood,70,.4);
}});

// ---- 會心之力：力量由心口傳到拳鋒，第二重炸出加倍的重擊 ----
F.passive('hui-xin-zhi-li',{move:a=>a<-.6||a>.5?null:{frame:a<-.1?4:5},paint(b,f,{a,px,hy}){
 const x=px+1,y=hy-46,X=px+34,Y=hy-42,k=env(a,-.62,-.02,.12);
 if(k>.08){halo(b,x,y,42,P.force,k);for(let i=0;i<3;i++)ribbon(b,f,u=>[lerp(x,X,u),lerp(y,Y,u)+(i-1)*13*sin(u*PI),i!==1],max(0,S((a+.42)/.36)-.7),S((a+.42)/.36),i===1?7:4,tint(P.force,k),30);gather(f,x,y,a+.7,.4,P.force,530,26,44)}
 if(a>=0&&a<.2){halo(b,X,Y,40,P.force,1-a/.2);star(f,X,Y,26*(1-a/.24),P.force,4);ellipse(b,X,Y,8+a*130,8+a*130,tint(P.force,1.3-a*5),3,1,0)}
 const h=a-.15;if(h>=0){rays(b,X,Y,104,P.gold,1.05*(1-h/.42),14,.3);halo(b,X,Y,84,P.fire,1.1*(1-h/.36));star(f,X,Y,66*(1-h/.34),P.gold,9);lens(f,X,Y,78,8,P.gold,h,.3,.5);lens(f,X,Y,62,7,P.gold,h,.28,-.95);if(h<.4){ellipse(b,X,Y,26+h*200,26+h*200,tint(P.gold,1.4-h*3.4),5,1,0);for(let i=0;i<7;i++){const n=i/7*TAU+.4,L=22+out(h/.14)*30;line(f,[[X+cos(n)*12,Y+sin(n)*12],[X+cos(n+.14)*L*.6,Y+sin(n+.14)*L*.6],[X+cos(n)*L,Y+sin(n)*L]],h<.2?2:1,tint(P.gold,1.5-h*4)[6])}}sparks(f,531,70,X,Y,h,270,P.gold,60,.46)}
}});

// ---- 連環攻勢：餘影未散，第二擊沿同一軌跡補上 ----
F.passive('lian-huan-gong-shi',{move:a=>a<-.5||a>.42?null:{frame:a<-.27?2:a<-.1?4:a<-.03?2:4,dx:9*(beat(a,-.24)+beat(a,0))},paint(b,f,{a,px,hy}){
 const X=px+16,Y=hy-42;
 for(const [at,p,wd,r] of [[-.24,P.steel,17,62],[0,P.gold,26,66]]){const h=a-at;if(h<0)continue;slash(at?b:f,X,Y,r,-2.1,1.05,S(h/.1)*1.15,S((h-(at?.3:.14))/.3),wd,at?3:4,.86,p,.35);if(h<.2)star(f,X+cos(1)*r,Y+sin(1)*r*.86,22*(1-h/.2),p,2)}
 if(a>=0){halo(b,X+36,Y,64,P.gold,1-a/.3);if(a<.34)arc(b,f,X,Y,r2(a),.86,-1.7,.9,2,P.gold,1-a/.36)}
 sparks(f,540,22,X+44,Y-20,a+.24,150,P.steel,40,.3);sparks(f,541,48,X+36,Y+36,a,210,P.gold,60,.42);
}});
const r2=a=>70+out(a/.34)*26;

// ---- 穿甲勁：一縷勁力透甲而出，甲面只留小孔 ----
F.passive('chuan-jia-jin',{move:a=>a<-.5||a>.42?null:{frame:a<-.1?4:5},paint(b,f,{a,px,hy}){
 const X=px+58,Y=hy-44,k=env(a,-.6,.38,.3);if(k<.08)return;
 shape(b,X,Y,[-24,-31,24,31],0,(u,v)=>{const A=abs(u),neck=v<-19&&hypot(u,v+30)<10,w=v<-17?22:v<-2?18.5+(v+2)**2*.004:v<14?18.5-(v+2)*.16:16+(v-14)*.28;if(neck||A>w||v<-28+A*.16||v>28-A*.12)return 0;if(a>=0&&hypot(u,v)<3.6)return P.steel[a<.12?6:0];if(A>w-2.4||v<-28+A*.16+2.4||v>25.6-A*.12||hypot(u,v+30)<12.4)return P.gold[u<0?5:3];if(A<1)return P.xuan[1];if(v>10)return ((v+20)%6)<1.2?P.xuan[1]:P.xuan[u<0?4:3];const d=hypot(A-9,(v+9)*.9);return P.xuan[d<4?6:d<8?5:d<11?4:3]},P.xuan[0],k); // 胸甲：甲面只留一個小孔
 const go=S((a+.24)/.24);if(go>0)ribbon(b,f,u=>[lerp(px+20,X+(a>0?0:-3),u),Y+sin(u*9-a*30)*2,true],max(0,go-.7)*(a>0?1-S((a-.05)/.2)*.3:1),go,4,tint(P.wind,a>.1?1-S((a-.1)/.2):1),30);
 if(a>=0&&a<.55){const h=a/.55; // 勁力自背面透出：三股氣箭
  for(let i=-1;i<2;i++)ribbon(b,f,u=>[X+8+u*74*out(h*1.6),Y+i*u*24*out(h*1.6)+sin(u*8+i)*2,true],max(0,h*1.3-.4),1,7*(1-h),tint(P.wind,1.4-h*1.3),30);
  lens(f,X+26,Y,62,6,P.wind,a,.22);ellipse(f,X+9,Y,4+h*13,8+h*38,tint(P.wind,1.35-h*1.4),2.5,1,0);sparks(f,545,34,X+10,Y,a,230,P.wind,20,.36,-.55,.55)}
}});

// ---- 護體罡氣：貼身罡氣流動，來力在表面滑開 ----
F.passive('hu-ti-gang-qi',{move:()=>null,paint(b,f,{a,t,px,hy}){
 const k=env(a,-.66,.5,.3),y=hy-43,RX=39,RY=50;if(k<.08)return;const o=out((a+.62)/.35);
 veil(b,px-RX,y-RY,px+RX,y+RY,P.soul,(i,j)=>{const d=hypot((i-px)/RX,(j-y)/RY)/o;return d<1?(.1+.62*d**4)*k:0});
 for(let i=0;i<4;i++){const v=(i-1.5)/2.1,c=u=>{const n=u*TAU+t*3.4+i*1.7;return [px+cos(n)*RX*Math.sqrt(1-v*v)*o,y+v*RY+sin(n)*8,sin(n)>0]};ribbon(b,f,c,0,.62,5,tint(P.soul,k),70)}
 for(const [at,s] of [[0,-1],[.13,1]]){const h=a-at;if(h<-.16||h>.34)continue;const c=u=>{const n=lerp(0,2.5,clamp((u-.45)/.55));return u<.45?[px+RX+4+(1-u/.45)*66,y+s*4,true]:[px+cos(n)*(RX+4),y+s*(4+sin(n)*(RY+3)),true]},z=(h+.16)/.5;ribbon(b,f,c,max(0,z*1.4-.42),min(1,z*1.4),6,tint(P.fate,1.6-z*1.4),60);if(h>=0&&h<.2){halo(b,px+RX,y+s*4,34,P.soul,1-h/.2);sparks(f,550+s,20,px+RX+2,y+s*5,h,150,P.soul,20,.26,s>0?0:-1.6,s>0?1.6:0)}} // 來力貼著弧面滑走
}});

// ---- 飲血：刃上的血被吸乾，刃口轉紅 ----
F.passive('yin-xue',{move:()=>null,paint(b,f,{a,t,px,hy}){
 const k=env(a,-.72,.52,.3),x=px+24,y=hy-34,an=.55,L=60,at=u=>[x+sin(an)*L*u,y-cos(an)*L*u];if(k<.08)return;const q=S((a+.45)/.5);
 halo(b,...at(.5),44+20*beat(a,0),P.blood,(.35+.5*q)*k);
 shape(f,x,y,[-7,-L-1,7,8],an,(u,v)=>{const e=-v/L;if(e<0)return v<2.6&&abs(u)<6?P.gold[u<0?5:3]:v<7&&abs(u)<1.7?P.blood[1]:0;const W=4.6*min(1,(1-e)*4);if(abs(u)>=W)return 0;const red=e<q*1.15;return red?P.blood[abs(u)<.9?6:u<0?4:3]:P.steel[u<0?5:3]},P.blood[0],k);
 for(let i=0;i<7;i++){const h=(a+.62-i*.075)/.34,[X,Y]=at(.92-i*.11);if(h<=0||h>=1)continue;const s=(i&1?1:-1)*(1-S(h))*22,r=3.6*(1-h*.55);shape(f,X+s*cos(an),Y+s*sin(an)-(1-h)*3,[-r,-r*1.7,r,r],an+(s>0?-1.3:1.3),(u,v)=>hypot(u,v>0?v:v*.62)<r?P.blood[u<-.5?5:3]:0,P.blood[0],k)} // 血珠貼上刃面後被吸入
 if(a>=0){const h=a/.5;if(h<1){ribbon(b,f,u=>[lerp(x,px+1,u),lerp(y,hy-46,u)-sin(u*PI)*10,true],max(0,h*1.7-.7),min(1,h*1.7),6,tint(P.blood,1.4-h),30);ellipse(b,...at(.5),16+h*50,16+h*50,tint(P.blood,1.3-h*1.3),3,1,0)}star(f,...at(1),20*(1-a/.35),P.blood,2);sparks(f,585,22,...at(.95),a,120,P.blood,150,.4,-2.6,.2);halo(b,px+1,hy-46,36,P.blood,beat(a,.26,.3))}
}});

// ---- 生生不息：胸口綠芽開落再開，微光循環一周 ----
const bud=(f,x,y,s,g,o,k)=>{if(g<=.05)return;const H=21*s*g;line(f,[[x,y],[x+1.5,y-H*.5],[x,y-H]],3,P.wood[0]);line(f,[[x,y],[x+1.5,y-H*.5],[x,y-H]],1,P.wood[4]);for(const m of [-1,1])leaf(f,x+m*7*s*g,y-H*.45,.85*s*g,m*-.55,k);
 if(o>0)for(let i=0;i<5;i++){const n=i/5*TAU-PI/2;shape(f,x+cos(n)*6*s*o,y-H-2+sin(n)*6*s*o,[-5*s,-4*s,5*s,4*s],n,(u,v)=>hypot(u/(4.6*s*o),v/(3.4*s*o))<1?P.spring[u>1?6:5]:0,P.spring[1],k)}if(o>.3)shape(f,x,y-H-2,[-3,-3,3,3],0,(u,v)=>hypot(u,v)<2.5?P.gold[4]:0,0,k)};
F.passive('sheng-sheng-bu-xi',{move:()=>null,paint(b,f,{a,t,px,hy}){
 const k=env(a,-.8,.55,.3),x=px+2,y=hy-27;if(k<.08)return;halo(b,x,y-8,44,P.spring,.8*k);
 const fall=S((a+.22)/.14);if(fall<1)bud(f,x,y,1,S((a+.78)/.25)*(1-fall),S((a+.56)/.18)*(1-fall),k);if(fall>0)bud(f,x,y,1.15,S((a+.12)/.2),S((a-.02)/.14),k); // 開、落、再開
 motes(f,560,9,x,y-14,12,6,a+.26,.6,P.spring,-52,'leaf');
 const u0=(a+.7)/1.05,c=u=>{const n=u*TAU+PI/2;return [px+cos(n)*42,hy-40+sin(n)*14-cos(n)*14,sin(n)>0]};if(u0>0)ribbon(b,f,c,max(0,u0-.42),min(1.15,u0),6,tint(P.spring,k),80);
 if(a>=0&&a<.4){ellipse(b,x,y-18,14+a*150,14+a*150,tint(P.spring,1.3-a*3.3),3,1,0)}sparks(f,561,30,x,y-20,a,130,P.spring,-50,.46);
}});

// ---- 先發制人：開戰一瞬的搶步疾影 ----
const dash=a=>70*S((a+.12)/.14)*(1-S((a-.42)/.5));
F.passive('xian-fa-zhi-ren',{move:a=>a>1?null:{dx:dash(a),frame:a<-.14?1:a<.42?4:0,echoes:a>-.1&&a<.45?[3,2,1].map(i=>[dash(a)*(1-i*.27),0,.5*(1-i*.24)*(1-S((a-.08)/.34))]):[]},paint(b,f,{a,px,hy}){
 if(a<-.12)gather(b,px,hy-8,a+.6,.42,P.wind,565,22,44);const h=a+.1,X=px+58;if(h<0||h>.75)return;
 dust(b,px-6,hy+5,42,24,h,33,.6);wave(b,px-4,hy+3,72,P.wind,h,.36,.28);
 for(let i=0;i<6;i++){const y=hy-10-i*13,z=h/.42-i%3*.08;if(z>0&&z<1.6)ribbon(b,f,u=>[px-52+u*(96+i%2*24),y+sin(u*4+i*2)*2,i%3===0],clamp(z*1.5-.62),clamp(z*1.9),i%2?5:7,tint(i%2?P.wind:P.gold,1.5-z),40)}
 if(a>=0){lens(f,X+18,hy-42,60,9,P.gold,a,.22);if(a<.3)ellipse(f,X+22,hy-42,9+a*50,24+a*120,tint(P.wind,1.35-a*4.4),3,1,0);sparks(f,566,40,X+18,hy-40,a,220,P.gold,40,.36,-1.2,1.2)}
}});

// ---- 愈戰愈勇：每層戰意在身後燃高一截 ----
F.passive('yu-zhan-yu-yong',{paint(b,f,{t,px,hy},{stacks:n=1,cap=3,elapsed:e=9}){
 const z=out(e/.32),top=(n-1+z)/cap,H=52+112*top,p=n>=cap?P.fire:P.force;
 halo(b,px-3,hy-44,46+26*top,p,.5+.5*beat(e,0,.3));
 for(let i=0;i<n;i++){const last=i===n-1,h=lerp(46,H,(i+1)/n)*(last?z:1);flames(b,px-46+i*7,px+42-i*7,hy+4,h,t*.8+i*3,1,i?p:P.force)} // 一層一截，由外矮到內高
 if(e<.5){ellipse(b,px-2,hy-46,24+e*140,24+e*140,tint(p,1.35-e*2.8),4,1,0);wave(b,px,hy+3,84,p,e,.42,.26);sparks(f,570+n,20+n*14,px-2,hy-20,e,200,p,-70,.5,-2.7,-.45)}
}});

// ---- 以守為攻：格擋吸住來力，刃口蓄亮；出招時一併斬出 ----
F.passive('yi-shou-wei-gong',{paint(b,f,{a,t,time,px,hy},{charged,counterRelease,sinceGuard:g=9}){
 const x=px+23,y=hy-38,an=.42,L=56;
 if(charged){
  const h=g,X=px+33,Y=hy-44;if(h<.5){for(let i=0;i<3;i++){const z=clamp(h/.34-i*.1);if(z<1)ellipse(f,X+(1-z)*4,Y,lerp(9,3,z)+i*2,lerp(40+i*9,8,z),tint(P.gold,1.4-z),3,1,0)}halo(b,X,Y,54,P.gold,1-h/.4);for(let i=0;i<5;i++){const n=(i-2)*.5;ribbon(b,f,u=>[lerp(X+cos(n)*50,x+10,u),lerp(Y+sin(n)*50,y-20,u)+sin(u*PI)*8*(i-2),true],clamp(h/.4*1.6-.6),clamp(h/.4*1.6),5,tint(P.gold,1.5-h*2.4),24)}sparks(f,575,26,X,Y,h,170,P.gold,60,.3)}
  const k=S((h-.12)/.25),v=(time*.7)%1;if(k>.05){halo(b,x+11,y-26,34+5*sin(time*4),P.gold,.6*k);edge(f,x,y,L,3.4,an,P.gold,k,S((h-.1)/.3),true);if(v<.6&&h>.5)star(f,x+sin(an)*L*v/.6,y-cos(an)*L*v/.6,11,P.gold,1.6)}
 }else if(counterRelease||a>-.5){
  const k=1-S((a+.02)/.12);if(k>.05){const z=S((a+.44)/.4);halo(b,x+11,y-26,40+30*z,P.gold,k);edge(f,x,y,L+10*z,3.4+1.6*z,an-1.1*z,P.gold,k,1,true)}
  if(a>=-.03){const h=a+.03;slash(f,px+14,hy-42,78,-2.3,1.2,S(h/.12)*1.15,S((h-.16)/.34),32,6,.82,P.gold,.35);if(h<.36)ellipse(b,px+42,hy-42,16+h*190,26+h*200,tint(P.gold,1.35-h*3.7),4,1,0);halo(b,px+44,hy-42,84,P.gold,1-h/.34);sparks(f,576,60,px+56,hy-40,h,260,P.gold,40,.42,-1.3,1.3)}
 }
}});

// ---- 絕境反擊：裂痕透出紅光，猛然挺身反撲 ----
F.passive('jue-jing-fan-ji',{me({a,time},{danger,hold}){if(hold)return [{k:.5+.35*sin(time*7)**2,cracks:1,color:'#ff5a40'}];const k=1-S((a-.05)/.3);return k<.08?[]:[{k,cracks:1,color:'#ffd0a0'},{k:.5*beat(a,-.02,.3),color:'rgba(255,80,50,.8)',grow:1.1}]},paint(b,f,{a,t,time,px,hy,ex,ey},{danger,hold}){
 const x=px,y=hy-43;
 if(hold){const q=(time*1.7)%1;halo(b,x,y,52+9*exp(-q*6),P.blood,.62+.3*exp(-q*6));if(q<.4)ellipse(b,x,y,22+q*60,34+q*62,tint(P.blood,1.1-q*2.6),2,1,0);const r=seeded(580);for(let i=0;i<7;i++){const s=r(),w=r()*2-1,v=(time*.55+s)%1;shard(i&1?f:b,x+w*32,hy-4-v*78,5*(1-v)+2,2,.2*w,P.blood,1-S((v-.6)/.4),i,P.blood[0])}return}
 if(a<-.09)gather(f,x,y,a+.5,.4,P.blood,581,44,74);if(a<-.1)return;
 const h=a+.1,X=ex-10,Y=ey-42,go=out(h/.12);rays(b,x,y,96,P.blood,1-h/.34,12,.2);if(h<.4)ellipse(b,x,y,24+h*220,34+h*220,tint(P.blood,1.4-h*3.5),5,1,0);wave(b,px,hy+3,96,P.blood,h,.4,.27);
 if(h<.42)for(let i=-1;i<2;i++)ribbon(b,f,u=>[lerp(x+16,X,u*go),lerp(y,Y,u*go)+i*17*sin(u*PI)-sin(u*PI)*8,i!==0],clamp(h/.42*1.5-.55),1,(i?6:11)*(1-h/.5),tint(P.blood,1.5-h*2.8),70); // 三道血勁直撲
 if(h>.09){const q=h-.09;halo(b,X,Y,72,P.blood,1.1*(1-q/.34));for(const n of [.45,-.8,1.5])lens(f,X,Y,n>1?58:76,8,P.blood,q,.28,n);if(q<.36)ellipse(b,X,Y,12+q*170,12+q*170,tint(P.blood,1.4-q*3.7),4,1,0);sparks(f,582,60,X,Y,h-.09,240,P.blood,80,.42)}
}});

// ---- 不屈意志：胸口最後一點火光不滅，重新撐起全身 ----
const ember=(g,x,y,s,t,k)=>shape(g,x,y,[-9*s,-22*s,9*s,8*s],0,(u,v)=>{u=u/s-(v<0?sin(v*.2/s+t*8)*1.6*min(1,-v/(8*s)):0);v/=s;const w=v>0?Math.sqrt(max(0,40-v*v)):6.4*(1-(-v/21)**1.2),d=abs(u)/max(.1,w);return v>6.3||v<-21||d>1?0:P.gold[v>-9&&d<.45?6:d<.72?5:3]},P.fire[1],k);
F.passive('bu-qu-yi-zhi',{me({a}){const v=beat(a,0,.5);return a<0?[{k:.55*(1-S((a+.12)/.12)),color:'rgba(16,12,30,.85)'}]:v>.06?[{k:.7*v,color:'rgba(255,214,110,.8)',grow:1+.08*v}]:[]},paint(b,f,{a,t,time,px,hy},{spent=-1,hold}){
 const x=px+2,y=hy-46;
 if(spent>=0){const k=1-S(spent/.32);if(k>.06)ember(f,x,y,.7*k+.1,time,k);sparks(f,591,40,x,hy-42,spent,190,P.gold,90,.42);if(spent<.36)for(const q of [0,.06]){const z=spent-q;if(z>0)ellipse(b,px,hy-42,44+z*120,48+z*120,tint(P.gold,1.2-z*3.6),q?2:4,1,0)}return}
 const s=a<0?.34+.1*sin(time*21):lerp(1.5,.72,S((a-.1)/.4));
 if(a<0){halo(b,x,y,30,P.gold,.5+.2*sin(time*21));if(a>-.55)gather(f,x,y,a+.5,.46,P.gold,590,30,60)}
 ember(f,x,y,s,time,1);
 if(a>=0){const up=1-S((a-.16)/.36);if(up>.06)for(let i=0;i<3;i++)ribbon(b,f,u=>{const n=u*7+i*TAU/3+a*5;return [px+cos(n)*(40-u*14),hy+2-u*104*out(a/.2),sin(n)>0]},0,1,6*up+1,tint(P.gold,up),80);if(a<.42){wave(b,px,hy+3,100,P.gold,a,.42,.28);ellipse(b,px,hy-42,28+a*170,40+a*170,tint(P.gold,1.4-a*3.2),4,1,0);halo(b,px,hy-42,96,P.gold,1-a/.4)}sparks(f,592,56,px,hy-20,a,220,P.gold,-60,.5,-2.8,-.35);
  const g=S((a-.1)/.25);arc(b,f,px,hy-20,44,.24,0,TAU,2,P.gold,.75*g);arc(b,f,px,hy-36,42,.24,time*1.5,time*1.5+4.4,2,P.gold,.6*g);halo(b,x,y,34,P.gold,.5*g)} // 護盾還在，火光就在
}});

// ---- 乘勝追擊：勝利餘勢化為前衝氣流 ----
const chase=a=>74*S((a+.3)/.3)*(1-S((a-.13)/.5));
F.passive('cheng-sheng-zhui-ji',{move:a=>a>.72?null:{dx:chase(a),frame:a<-.3?1:a<.14?4:0,echoes:a>-.28&&a<.3?[2,1].map(i=>[chase(a)*(1-i*.3),0,.42*(1-i*.25)]):[]},paint(b,f,{a,t,time,px,hy},{ready}){
 if(ready){for(let i=0;i<4;i++){const v=(time*.62+i*.27)%1.35,y=hy-8-i*17;ribbon(b,f,u=>[px-74+u*70,y-sin(u*PI)*(9-i*2)+sin(u*6+time*3+i)*3,false],clamp(v-.5),clamp(v),i%2?6:9,i%2?P.wind:P.gold,40)}halo(b,px-16,hy-36,52,P.gold,.5);return}
 const h=a+.3;if(h<0||h>.95)return;dust(b,px-8,hy+5,36,20,h,35,.6);
 for(let i=0;i<7;i++){const z=h/.5-i%3*.07,y=hy-6-i*12;if(z>0&&z<1.5)ribbon(b,f,u=>[px-60+u*(150-abs(i-3)*14),lerp(y,hy-42,u*u*.75),i%3===1],clamp(z*1.3-.55),clamp(z*1.7),i%2?5:8,tint(i%2?P.wind:P.gold,1.5-z),50)} // 氣流向前收攏成箭頭
 const X=px+84;if(a>=0){flare(f,X,hy-42,50,P.gold,a,7,.22);if(a<.36)for(const q of [0,.07]){const z=a-q;if(z>0)ellipse(f,X-q*160,hy-42,8+z*46,22+z*150,tint(P.gold,1.35-z*4),3,1,0)}sparks(f,596,56,X,hy-42,a,260,P.gold,40,.42,-1.1,1.1)}
}});

// ---- 靈力回響：放出的靈光倒流一段，回到手中 ----
F.passive('ling-li-hui-xiang',{paint(b,f,{a,t,px,hy}){
 const X=px+25,Y=hy-44,q=clamp((a+1.05)/1.05);if(a<-1.05)return;
 if(a<.06)for(let i=0;i<4;i++){const c=u=>{const r=(1-u)**1.15,n=(i-1.5)*.42+r*1.5;return [X+cos(n)*r*118,Y+sin(n)*r*64-sin(r*PI)*12,i%2===0]};ribbon(b,f,c,clamp(q*1.35-.5-i*.03),clamp(q*1.35-i*.05),i===1?8:5,P.mind,70)}
 for(let i=0;i<3;i++){const z=(a+.66-i*.2)/.42;if(z>0&&z<1)ellipse(b,X+34*(1-z),Y,lerp(50,6,z),lerp(56,7,z),tint(P.mind,.35+z),2.5,1,0)} // 聲紋由外往內收
 const k=S((a+.3)/.3)*(1-S((a-.42)/.3));if(k>.08){halo(b,X,Y,30+38*beat(a,0),P.mind,k);shape(f,X,Y,[-9,-9,9,9],0,(u,v)=>{const d=hypot(u,v);return d<7*k?P.mind[hypot(u+2,v+2)<2.4?6:d<4.5?5:3]:0},P.mind[0],k)}
 if(a>=0){star(f,X,Y,30*(1-a/.3),P.mind,3);if(a<.34)ellipse(b,X,Y,9+a*130,9+a*130,tint(P.mind,1.3-a*3.8),3,1,0);sparks(f,600,34,X,Y,a,150,P.mind,-30,.4)}
}});

// ---- 法術專注：掌中散光收成穩定一點 ----
F.passive('fa-shu-zhuan-zhu',{paint(b,f,{a,t,px,hy},{compact}){
 const z=compact?.75:1,X=px+27,Y=hy-48,q=S((a+1)/.98),k=S((a+1.12)/.15)*(1-S((a-.45)/.3));if(k<.08)return;const r=seeded(605),w=(1-q)*z;
 for(let i=0;i<16;i++){const n=r()*TAU,L=(16+r()*34)*w,j=(1-q)*5,x=X+cos(n+a*(3+r()*4))*L+sin(t*37+i*3)*j,y=Y+sin(n+a*(3+r()*4))*L+cos(t*31+i*5)*j;if(q<.93)shard(f,x,y,6*z,2.6*z,n+t*6,P.soul,k,i,P.soul[0])}
 const R=lerp(25,12,q)*z,rough=(1-q)*.75;shape(f,X,Y,[-42,-42,42,42],0,(u,v)=>{const d=hypot(u,v),n=atan2(v,u),e=R*(1+rough*.3*(sin(n*3+t*9)+sin(n*5-t*13)));return d<e?P.soul[hypot(u+R*.3,v+R*.3)<R*.34?6:d<e*.62?5:d<e*.84?4:3]:0},q>.5?P.soul[0]:0,k*lerp(.4,1,q)); // 邊緣由抖動轉為正圓
 halo(b,X,Y,(26+30*q+22*beat(a,0))*z,P.soul,(.35+.55*q)*k);
 if(a>=0){star(f,X,Y,34*(1-a/.4)*z,P.soul,3);for(const q of [0,.1]){const h=a-q;if(h>=0&&h<.3)ellipse(b,X,Y,(16+h*150)*z,(16+h*150)*z,tint(P.soul,1.2-h*4),2,1,0)}}
}});

// ---- 靜心調息：一吸一吐，兩道白氣 ----
F.passive('jing-xin-tiao-xi',{paint(b,f,{a,t,time,px,hy},{pending,age:e=a+.9}){
 const mx=px+13,my=hy-66,cx=px+2,cy=hy-46;
 if(pending||a<-.05){halo(b,cx,cy,30+5*sin(time*2.6),P.air,.72*S(e/.4));if(e<.75)for(const s of [-1,1])ribbon(b,f,u=>[mx+(1-u)*62,my+s*(1-u)*20*(.6+u)+sin(u*8+s)*3,true],clamp(e/.75*1.6-.6),clamp(e/.75*1.6),6,tint(P.air,1),40); // 吸入
  else for(let i=0;i<2;i++)ribbon(b,f,u=>{const n=u*TAU+time*1.3+i*PI;return [cx+cos(n)*19,cy+8+sin(n)*6,sin(n)>0]},0,.4,3,P.air,30);return}
 const h=a+.04;if(h<0||h>.78)return;const k=1-S((h-.42)/.34);halo(b,cx,cy,44,P.air,(1-h/.5));
 for(const s of [-1,1])ribbon(b,f,u=>[mx+u*82*out(h/.5),my+6+s*u*17+sin(u*7-h*9+s)*4*u,true],clamp(h/.6-.3),1,9*k+1,tint(P.air,k),50);
 for(let i=0;i<5;i++){const z=h-.12-i*.05;if(z>0&&z<.5){const R=4+z*17;shape(f,mx+34+i*12+z*46,my+6+(i%2?1:-1)*(5+z*17),[-R,-R*.7,R,R*.7],0,(u,v)=>{const d=hypot(u/R,v/R/.7);return d<1?P.air[v<-R*.15?6:v<R*.25?5:4]:0},0,(1-z/.5)*.85)}} // 氣息化成淡霧散開
 if(h<.5)ellipse(b,cx,hy+2,18+h*80,5+h*20,tint(P.air,1.2-h*2.4),2,1,0);
}});

// ---- 元素共鳴：五行光珠與周身微粒同頻閃動 ----
const FIVE=['steel','wood','water','fire','earth'];
F.passive('yuan-su-gong-ming',{paint(b,f,{a,t,px,hy}){
 const k=env(a,-1.12,.6,.3),cy=hy-44,v=max(beat(a,-.4,.22),beat(a,-.2,.2),beat(a,0,.3));if(k<.08)return;
 const R=lerp(30,47,out((a+1.12)/.5));for(let i=0;i<5;i++){const n=i/5*TAU+t*1.5-PI/2,x=px+cos(n)*R,y=cy+sin(n)*R*.92,p=P[FIVE[i]],g=sin(n)>-.2?f:b,s=(5+3.4*v)*k;
  halo(b,x,y,16+17*v,p,(.5+.5*v)*k);shape(g,x,y,[-s,-s,s,s],0,(X,Y)=>{const d=hypot(X,Y)/s;return d<1?p[hypot(X+s*.3,Y+s*.3)<s*.36?6:d<.72?4:3]:0},p[0],k);
  const m=i/5*TAU+t*1.5-PI/2+TAU/5;if(v>.12)line(b,[[x,y],[px+cos(m)*R,cy+sin(m)*R*.92]],v>.5?2:1,tint(p,v*k)[5]);
  const r=seeded(611+i);for(let j=0;j<5;j++){const o=r()*TAU,L=58+r()*34,z=v>.35?2:1;f.dot(px+cos(o)*L,cy+sin(o)*L*.8,z,tint(p,k)[v>.35?5:4])}} // 遠處同色微粒同時亮起
 for(const at of [-.4,-.2,0]){const h=a-at;if(h>=0&&h<.36)ellipse(b,px,cy,R*.4+h*(at?130:210),R*.4+h*(at?130:210),tint(P.holy,1.3-h*3.6),at?2:4,1,0)}
 if(a>=0){halo(b,px,cy,92,P.holy,.8*(1-a/.35));for(let i=0;i<5;i++)sparks(f,615+i,13,px,cy,a,220,P[FIVE[i]],20,.44,i/5*TAU,(i+1)/5*TAU)}
}});

// ---- 趨吉避凶：紅影掠過前，身形先挪向亮處 ----
const shift=a=>S((a+.39)/.32)*(1-S((a-.24)/.46));
F.passive('qu-ji-bi-xiong',{move:(a,room)=>a>.72?null:{dx:-min(48,room)*shift(a),lift:7*sin(PI*S((a+.39)/.32)),frame:0,echoes:a>-.36&&a<.16?[[0,0,.4*(1-S(a/.16))]]:[]},paint(b,f,{a,t,px,hy},x,room=48){
 const X=px-min(48,room)/1.2,k=S((a+.52)/.15)*(1-S((a-.3)/.35));
 if(k>.08){shape(b,X,hy+3,[-31,-10,31,10],0,(u,v)=>{const d=hypot(u/29,v/8);return d<1?P.holy[d>.84?4:d<.5?5:3]:0},0,k*.62);veil(b,X-28,hy-92,X+28,hy+3,P.holy,(i,j)=>(1-abs(i-X)/28)*(j-hy+92)/95*.72*k);motes(f,625,12,X,hy-16,24,14,a+.5,.8,P.gold,60)} // 吉位：柔光落地
 const h=a+.2;if(h>0&&h<.52){const c=u=>[px+92-u*190,hy-64+u*34-sin(u*PI)*8,false],q=h/.52;for(let i=0;i<3;i++)ribbon(b,f,u=>{const o=c(u);return [o[0]+(i-1)*9,o[1]+(i-1)*15,false]},clamp(q*1.7-.5),clamp(q*1.7),i===1?6:4,tint(i===1?P.blood:P.gore,1.7-q*1.3),70);if(a>0)sparks(f,626,18,px,hy-48,a,120,P.blood,50,.3,2.4,3.9)} // 凶影掠過原本站的位置
 if(a>.02&&a<.35)star(f,X+3,hy-88,15*(1-(a-.02)/.33),P.gold,2);
}});

// ---- 天命眷顧：一縷天光落在肩頭，融入掌心 ----
F.passive('tian-ming-juan-gu',{paint(b,f,{a,t,px,hy,h:H},{boon}){
 const p=boon==='heal'?P.spring:boon==='shield'?P.soul:P.holy,k=env(a,-.85,.36,.34),sx=px-7,sy=hy-62,X=px+26,Y=hy-44,go=out((a+.85)/.5),y0=max(0,sy-150);if(k<.08)return;
 veil(b,sx-26,y0,sx+26,sy+10,p,(i,j)=>{const v=(j-y0)/(sy-y0);if(v>go)return 0;const w=7+13*v,d=abs(i-sx)/w;return d<1?(1-d*d)*(.35+.6*v)*S(v/.25)*k:0});
 for(let i=0;i<7;i++){const v=(t*.55+i/7)%1;if(v<go)f.dot(sx+sin(i*2.4+t*2)*9,lerp(y0+20,sy,v),v>.5?2:1,tint(p,k*S(v/.3))[6])}
 const h=a+.38;if(h>=0){halo(b,sx,sy,34,p,(1-S((h-.1)/.5))*k);if(h<.3)ellipse(b,sx,sy+3,8+h*76,3+h*24,tint(p,1.3-h*4),2,1,0);const z=clamp((a+.32)/.32);ribbon(b,f,u=>[lerp(sx,X,u),lerp(sy,Y,u)-sin(u*PI)*8,true],max(0,z-.7),z,6,tint(p,a<.05?1:1-S((a-.05)/.2)),30)}
 if(a>=-.04){halo(b,X,Y,30+44*beat(a,0),p,k);star(f,X,Y,(13+22*beat(a,0))*k,p,2.6);if(a>=0&&a<.4)ellipse(b,X,Y,10+a*130,10+a*130,tint(p,1.3-a*3.4),3,1,0);sparks(f,631,36,X,Y,a,150,p,-30,.46)}
}});
})(window);
