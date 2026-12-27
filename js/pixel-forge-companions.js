// 像素版特效 P05：十二生肖隨從的 32 招。畫面設計見 docs/pixel-vfx-batches.csv。
// 觸發時機、音效與施放對象沿用 PixelCompanionArt；常駐加成只在開場演出一次，不留圖示擋住人物。
(function(root){
'use strict';
const F=root.PixelForge;if(!F?.kit.flames||!F.passive)return;
const {TEXEL}=F,{tint,P,INK,S,clamp,hex,seeded,noise,Layer,halo,slash,shard,line,bolt,sparks,gather,star,dust,lerp,rays,flare:burst,lens,wave,motes,chips,ribbon,ellipse,arc,plate,shape,leaf,flames}=F.kit;
const {PI,sin,cos,min,max,abs,floor,ceil,atan2,exp}=Math,TAU=PI*2,hypot=(x,y)=>Math.sqrt(x*x+y*y);
const out=v=>1-(1-clamp(v))**3,env=(a,i,o,d=.25)=>S((a-i)/.16)*(1-S((a-o)/d)),beat=(a,at,w=.2)=>a<at?0:exp(-(a-at)/w*2.2);
const flare=(g,x,y,r,p,t,seed,span)=>burst(g,x,y,r,[p[3],p[3],p[4],p[4],p[5],p[6],p[6]],t,seed,span); // 爆芒收尾只用亮色，不留黑刺
const pal=s=>s.split(' ').map(hex);
P.ivory=pal('3a2a20 7a6048 b89c74 e0cca0 f4e8c8 fffaea ffffff');
P.teal=pal('06282c 0c4c50 147c78 2cb4a0 78e4c8 c8fcec ffffff');
P.venom=pal('0e2410 1c4a18 368420 62bc2c a4e848 dcfc90 fbffe0');
P.bamboo=pal('2c2410 5a4a1c 8c7a30 b8a84c dcd07c f4ecb4 fffce4');
P.scale=pal('30060a 64101a a02420 d84c28 f49038 fcd070 fff6d0');

// ---- 這一批的共用圖形 ----
// 有輪廓的彎管：角、牙、爪都用它；curve(u) 回傳座標，width(u) 回傳半寬
function tube(g,curve,width,p,k=1,ink=p[0]){
 if(k<.08)return;p=tint(p,k);const o=(ink&0xffffff|Math.round(clamp(k)*255)<<24)>>>0,q=[];let L=0,last;
 for(let i=0;i<=20;i++){const c=curve(i/20);if(last)L+=hypot(c[0]-last[0],c[1]-last[1]);last=c}
 const n=max(6,ceil(L*1.2));for(let i=0;i<=n;i++){const u=i/n,c=curve(u);q.push([c[0],c[1],width(u)])}
 const disc=(x,y,r,c)=>{for(let j=-floor(r);j<=r;j++){const w=Math.sqrt(max(0,r*r-j*j));for(let i=-floor(w);i<=w;i++)g.dot(x+i,y+j,1,c)}};
 if(k>=.99)for(const [x,y,r] of q)disc(x,y,r+1.2,o);
 for(const [x,y,r] of q)disc(x,y,r,p[3]);for(const [x,y,r] of q)if(r>1.4)disc(x-r*.25,y-r*.25,r*.62,p[4]);for(const [x,y,r] of q)if(r>2)disc(x-r*.4,y-r*.4,r*.25,p[6]);
}
const gem=(g,x,y,s,p,k=1,an=0)=>shape(g,x,y,[-11*s,-14*s,11*s,14*s],an,(u,v)=>{const X=abs(u)/(10*s),Y=v/(13*s);if(X+abs(Y)*.62>1||abs(Y)>1)return 0;return Y<-.38?p[u<0?6:5]:X<.36?p[u<-1?5:4]:p[u<0?4:v>3*s?2:3]},p[0],k);
const drop=(g,x,y,s,p,k=1)=>shape(g,x,y,[-7*s,-12*s,7*s,7*s],0,(u,v)=>{const w=v>0?Math.sqrt(max(0,36*s*s-v*v)):6*s*(1+v/(11*s))**.8;return abs(u)<w&&v>-11*s?p[hypot(u+2*s,v-0)<1.7*s?6:u<-2*s?5:u<2*s?4:3]:0},p[0],k);
const cross=(g,x,y,s,p,k)=>shape(g,x,y,[-s,-s,s,s],0,(u,v)=>min(abs(u),abs(v))<s*.36&&max(abs(u),abs(v))<s?p[u+v<0?6:4]:0,p[1],k);
const feather=(g,x,y,s,an,p,k=1)=>shape(g,x,y,[-6*s,-26*s,6*s,20*s],an,(u,v)=>{u/=s;v/=s;if(v>11)return abs(u)<.9?p[5]:0;const e=(v+25)/36;if(e<0)return 0;const w=5*sin(PI*min(1,e*.8+.12))**.7;if(abs(u)>w)return 0;if(abs(u)<.8)return p[6];return ((v+abs(u)*1.6+60)%7)<1.1?p[2]:p[u<0?5:3]},p[0],k);
// 字：先寫在小畫布上取成點陣，放大後仍是整齊的像素
const words=new Map();
function word(g,ch,x,y,z,color,k=1){
 let m=words.get(ch);if(!m){const c=Object.assign(document.createElement('canvas'),{width:18,height:18}).getContext('2d',{willReadFrequently:true});c.font='bold 16px "Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(ch,9,9.5);const d=c.getImageData(0,0,18,18).data;m=Array.from({length:324},(_,i)=>d[i*4+3]>105);words.set(ch,m)}
 const t=tint([color],k)[0];for(let i=0;i<324;i++)if(m[i])g.dot(floor(x)+(i%18-9)*z,floor(y)+(floor(i/18)-9)*z,z,t);
}
const banner=(g,x,y,H,k,t,pl,mark)=>{ // 立桿與隨風的旗面
 line(g,[[x,y],[x,y-H]],4,tint([P.gold[0]],k)[0]);line(g,[[x,y],[x,y-H]],2,tint([P.gold[3]],k)[0]);shard(g,x,y-H+2,13,4,0,P.gold,k,1,P.gold[0]);
 shape(g,x+2,y-H+5,[0,-5,44,38],0,(u,v)=>{const w=sin(u*.17-t*6)*u*.07,V=v-w,e=u/40;if(e<0||e>1||V<0||V>30-e*9)return 0;if(V<2||V>28-e*9)return P.gold[4];return mark(u,V)?pl[1]:pl[sin(u*.17-t*6)>.2?4:3]},pl[0],k);
};

// 獸影：直接用隨從本身的圖，縮成像素大小後染色
const shades=new Map();
function beast(c,id,g){
 if(!(g.k>.05)||!root.PixelFollowers?.pose)return;const size=Math.round(g.size),key=id+size+g.color;let m=shades.get(key);
 if(!m){
  const v=Object.assign(document.createElement('canvas'),{width:ceil(size*1.7),height:ceil(size*1.5)}),d=v.getContext('2d',{willReadFrequently:true});
  if(!root.PixelFollowers.pose(d,id,size*.85,size*1.4,size))return;
  if(g.color){d.globalCompositeOperation='source-atop';d.fillStyle=g.color;d.fillRect(0,0,v.width,v.height)}
  const img=d.getImageData(0,0,v.width,v.height);for(let i=3;i<img.data.length;i+=4)img.data[i]=img.data[i]>110?255:0;d.putImageData(img,0,0);
  if(shades.size>9)shades.delete(shades.keys().next().value);shades.set(key,m=v);
 }
 c.save();c.globalAlpha*=min(1,g.k);c.imageSmoothingEnabled=false;c.translate(g.x*TEXEL,g.y*TEXEL);if(g.flip)c.scale(-1,1);c.drawImage(m,-size*.85*TEXEL,-size*1.4*TEXEL,m.width*TEXEL,m.height*TEXEL);c.restore();
}

// ---- 接回隨從繪圖入口：座標原點在目標胸口，腳底在下方 51 單位 ----
const ARTS={},W=360,H=196,CX=180,HY=164,back=new Layer(),front=new Layer();
function companion(key,art){const route=root.PixelCompanionArt?.route(key);if(route)ARTS[route.id]=art}
F.companion=function(c,id,t,stat){
 const art=ARTS[id];if(!art)return false;const a=t-.61;if(a>.95&&!(art.stay&&stat))return true;
 const A={a,t,px:CX,hy:HY,stat},kin=art.beast?.(a,A)||[];back.begin(W,H);front.begin(W,H);art.paint(back,front,A);back.commit();front.commit();
 c.save();c.translate(-CX*TEXEL,51-HY*TEXEL);
 c.save();c.globalCompositeOperation='destination-over';for(const g of kin)if(!g.front)beast(c,art.id,g);back.blit(c);c.restore(); // 畫在人物後面
 for(const g of kin)if(g.front)beast(c,art.id,g);front.blit(c);c.restore();return true;
};
const eye=(g,x,y,s,open,p,k,pupil)=>shape(g,x,y,[-27*s,-15*s,27*s,15*s],0,(u,v)=>{u/=s;v/=s;const e=abs(u)/25;if(e>=1)return 0;const top=11*open*(1-e*e)**.8*(u<0?.85:1.05),bot=8*open*(1-e*e);if(v<-top-2.4||v>bot+1.4)return 0;if(v<-top||v>bot)return p[1];const d=hypot(u-1,v+.5);if(d<9)return pupil(u-1,v+.5,d);return P.ivory[v<-top+2?3:5]},p[0],k);
Object.assign(F.kit,{flare,tube,gem,drop,cross,feather,eye,beast});
const add=(id,n,art)=>companion('companion/'+id+'/'+n,Object.assign(art,{id}));

// ======== 鼠影者 ========
// 子鼠點鋒：兩側金色鼠鬚往刀尖收攏，尖上亮起紅星
add('rat',0,{paint(b,f,{a,px,hy}){
 const k=env(a,-.6,.42,.3),x=px+27,y=hy-36,X=x+17,Y=y-49;if(k<.08)return;const q=S((a+.5)/.46);
 shape(f,x,y,[-7,-54,8,13],.33,(u,v)=>{if(v>3)return v<12&&abs(u)<2?P.dusk[v%4<2?2:4]:0;if(v>0)return abs(u)<6?P.gold[u<0?5:3]:0;const e=-v/52,w=5.4*(1-e)**.6;return e<1&&abs(u-1.2*sin(e*PI))<w?P.steel[u<-.6?5:u<1?6:3]:0},P.steel[0],k);
 for(const s of [-1,1])for(let i=0;i<3;i++)ribbon(b,f,u=>[X+s*(1-u)*(66-i*6),Y+(1-u)*(i-1)*24+sin(u*PI)*(i-1)*9,true],max(0,q-.62)*(a>0?1+a:1),q,4,tint(P.gold,k*(1-S((a-.06)/.2))),30);
 if(a>-.05){const h=a+.05;halo(b,X,Y,60,P.blood,1.1*(1-h/.5));star(f,X,Y,34*(1-h/.55),P.blood,6);flare(f,X,Y,46,P.gold,h,3,.2);if(h<.36)ellipse(b,X,Y,8+h*150,8+h*150,tint(P.blood,1.4-h*3.8),3,1,0);sparks(f,700,34,X,Y,h,170,P.fire,60,.4)}
}});
// 鼠影遁步：兩道紫色鼠影左右竄出，尾跡捲起
add('rat',1,{beast(a){const q=out((a+.3)/.5),k=env(a,-.36,.12,.34);return [-1,1].map(s=>({x:CX+s*(12+q*72),y:HY+3-14*sin(q*PI),size:62,k:.85*k,color:'rgba(96,52,176,.72)',flip:s<0,front:s>0}))},paint(b,f,{a,px,hy}){
 const q=out((a+.3)/.5),k=1-S((a-.2)/.36);
 for(const s of [-1,1])for(let i=0;i<3;i++)if(q>0)ribbon(b,f,u=>[px+s*(6+u*(70-i*8)),hy-10-i*15-sin(u*PI)*(16+i*8)+(u>.8?(u-.8)*-60:0),s>0],max(0,q-.7),q,i===1?8:5,tint(P.dusk,k),40);
 dust(b,px,hy+4,46,16,a+.3,71,.55);if(a>-.3&&a<.1)ellipse(b,px,hy+2,12+(a+.3)*150,3+(a+.3)*36,tint(P.dusk,1.2-(a+.3)*3),3,1,0);
 for(const s of [-1,1])sparks(f,703+s,14,px+s*70,hy-20,a,90,P.dusk,-30,.4);
}});

// ======== 鐵甲牛 ========
const horns=(g,x,y,s,k,q=1,p=P.ivory)=>{for(const m of [-1,1])tube(g,u=>{const v=u*q;return [x+m*s*(10+34*sin(v*1.9)),y+s*(8*sin(v*PI)-42*v*v)]},u=>max(.6,s*7*(1-u*.88)),p,k)};
// 牛角鐵壁：牛影在後，雙角撐開，六片鐵甲繞身扣成一圈
add('ox',0,{beast:a=>[{x:CX,y:HY-6,size:124,k:.62*env(a,-.55,.3,.35),color:'rgba(206,150,60,.5)'}],paint(b,f,{a,px,hy}){
 const k=1-S((a-.44)/.3),cy=hy-42;
 for(let i=0;i<6;i++){const n=i/6*TAU+PI/6,z=out((a+.56-i*.035)/.4),R=lerp(118,47,z),h=beat(a,0,.25);if(z>0)plate(f,px+cos(n)*R,cy+sin(n)*R*1.02,15,lerp(.3,1,z),P.xuan,h,k*min(1,z*3),(1-z)*2)}
 if(a>-.5)horns(f,px,hy-96,.62,k,out((a+.5)/.35));
 if(a>=0){ellipse(f,px,cy,50+a*120,52+a*120,tint(P.gold,1.3-a*3),4,1,0);wave(b,px,hy+3,104,P.gold,a,.42,.26);for(let i=0;i<6;i++){const n=i/6*TAU+PI/3;sparks(f,710+i,9,px+cos(n)*46,cy+sin(n)*46,a,130,P.gold,90,.34)}}
}});
// 厚土增元：牛角托起赤玉，隨心跳往兩側長出血量刻度
add('ox',1,{paint(b,f,{a,px,hy}){
 const k=env(a,-.58,.46,.3),y=hy-99-10*out((a+.5)/.4);if(k<.08)return;const pump=beat(a,-.28,.16)*.6+beat(a,0,.22);
 dust(b,px,hy+4,50,20,a+.56,72,.6);for(let i=0;i<4;i++){const z=clamp((a+.56-i*.05)/.34);if(z<1)ribbon(b,f,u=>[px+(i-1.5)*24*(1-u*.7),lerp(hy,y,u),i%3===0],max(0,z*1.5-.6),min(1,z*1.6),6,P.force,30)}
 halo(b,px,y,40+26*pump,P.blood,(.5+.5*pump)*k);horns(f,px,y+17,.6,k);gem(f,px,y,1.05+.16*pump,P.blood,k);
 const grow=S((a+.02)/.32),bk=k*S((a+.3)/.2);shape(f,px,y+27,[-41,-6,41,6],0,(u,v)=>{if(abs(u)>40||abs(v)>5||abs(u)+abs(v)>43)return 0;if(abs(v)>3.4||abs(u)>38)return P.gold[v<0?5:3];const e=(u+38)/76,to=.6+.4*grow;return e<to?P.blood[e>.6&&a>=0&&a<.3?6:v<-1?5:4]:P.blood[1]},P.gold[0],bk); // 生命上限變長
 for(const at of [-.28,0]){const h=a-at;if(h>=0&&h<.38)ellipse(b,px,y,14+h*170,14+h*150,tint(P.blood,1.3-h*3.5),at?2:4,1,0)}sparks(f,716,30,px,y,a,150,P.fate,70,.4);
}});

// ======== 疾風兔 ========
// 風兔掠步：兔影踏著三個風中足印往上躍
const PADS=[[-58,2],[-10,-20],[44,-50]];
add('rabbit',0,{beast(a){const z=clamp((a+.5)/.62)*2.999,i=min(1,floor(z/1.5)),u=clamp(z/1.5-i),p=PADS[i],q=PADS[i+1],k=env(a,-.52,.2,.3);return [0,1,2].map(n=>{const e=clamp(u-n*.16);return {x:CX+lerp(p[0],q[0],e),y:HY+lerp(p[1],q[1],e)-sin(e*PI)*26,size:58,k:k*[.95,.45,.22][n],color:n?'rgba(130,240,200,.75)':'rgba(130,240,200,.28)',front:true}}).reverse()},paint(b,f,{a,px,hy}){
 for(const [i,[x,y]] of PADS.entries()){const h=a+.5-i*.31;if(h<0||h>.62)continue;const k=1-S((h-.34)/.28),X=px+x,Y=hy+y+3;ellipse(b,X,Y,8+h*62,3+h*17,tint(P.wind,1.4-h*2.4),2,1,0);
  for(const [u,v,r,s] of [[-5,-7,2.6,5],[5,-9,2.6,5],[-3,4,2.4,2.4],[4,3,2.4,2.4]])shape(b,X+u*1.2,Y+v*.5,[-r-1,-s-1,r+1,s+1],.5,(U,V)=>hypot(U/r,V/s)<1?P.wind[5]:0,P.wind[1],k);
  for(const s of [-1,1])ribbon(b,f,u=>[X+s*(5+u*30*out(h/.3)),Y-u*u*16,false],0,1,4*k,tint(P.wind,k),20);sparks(f,720+i,14,X,Y,h,110,P.wind,60,.36,-2.8,-.3)}
 const z=clamp((a+.5)/.7);if(z<1||a<.4)for(let i=0;i<2;i++)ribbon(b,f,u=>[px-84+u*160,hy-6-u*66-sin(u*PI*2)*12-i*13,false],max(0,z*1.4-.65),min(1,z*1.3),i?4:7,tint(P.wind,1-S((a-.1)/.3)),50);
}});
// 月兔凝露：月牙下緣凝成露珠，滴落後泛起青色療光
add('rabbit',1,{paint(b,f,{a,px,hy}){
 const k=env(a,-.6,.36,.32),x=px,y=hy-112,fall=clamp((a+.17)/.17)**2;if(k<.08)return;halo(b,x,y,52,P.soul,.8*k);
 shape(f,x,y,[-22,-22,22,22],.5,(u,v)=>{const d=hypot(u,v);if(d>20||hypot(u-8,v+4)<16.5)return 0;return P.holy[d>18?6:noise(u*5+90,v*5+90)>.62?3:u+v<-14?6:5]},P.holy[0],k);
 for(let i=0;i<5;i++){const n=i*1.9+a*1.4;f.dot(x+cos(n)*(34+i*3),y+sin(n)*(22+i*2),i%2?1:2,tint(P.soul,k)[6])}
 const D=[x+3,y+21];if(a<0)drop(f,D[0],lerp(D[1],hy-54,fall),.35+.55*S((a+.55)/.35),P.water,k);
 if(a>=0){const cy=hy-46;for(const q of [0,.1,.2]){const h=a-q;if(h>0&&h<.42)ellipse(b,px,hy+2,12+h*150,3+h*36,tint(P.water,1.3-h*3),q?2:4,1,0)}halo(b,px,cy,76,P.spring,1.1*(1-a/.6));sparks(f,723,36,px+2,cy-8,a,150,P.water,190,.42,-2.9,-.25);
  for(let i=0;i<5;i++){const h=a-.05-i*.05;if(h>0&&h<.55)cross(f,px+[-30,27,-14,36,4][i],hy-22-i*11-h*58,5+(i%2)*2,P.spring,1-S((h-.28)/.24))}}
}});

// ======== 鋼鐵羊 ========
// 羊角回春：兩支盤角捲出嫩芽，療光繞身循環往上
add('sheep',0,{beast:a=>[{x:CX-2,y:HY-4,size:112,k:.5*env(a,-.55,.2,.35),color:'rgba(150,240,170,.55)'}],paint(b,f,{a,px,hy}){
 const k=env(a,-.58,.4,.3),q=out((a+.56)/.5),cy=hy-62;if(k<.08)return;
 for(const m of [-1,1]){const spiral=u=>{const n=u*q*TAU*1.25-.6,r=19*(1-u*.72);return [px+m*(42-cos(n)*r),cy+sin(n)*r-4]};tube(f,spiral,u=>6.2*(1-u*.62),P.ivory,k);
  for(let i=0;i<3;i++){const g=S((a+.16-i*.07)/.2),c=spiral(.08+i*.17);if(g>0){leaf(f,c[0]+m*6,c[1]-6,.95*g,m>0?-.7:-2.4,k);leaf(f,c[0]+m*1,c[1]-9,.75*g,m>0?-1.9:-1.2,k)}}}
 const z=clamp((a+.3)/.7);for(let i=0;i<2;i++)ribbon(b,f,u=>{const n=u*TAU*1.4+i*PI+a*3;return [px+cos(n)*(34-u*8),hy-u*92,sin(n)>0]},max(0,z*1.5-.7),min(1,z*1.5),6,tint(P.spring,k),60);
 if(a>=0){halo(b,px,hy-44,78,P.spring,1-a/.5);if(a<.4)ellipse(b,px,hy-42,26+a*120,40+a*110,tint(P.spring,1.3-a*3.2),3,1,0)}motes(f,726,18,px,hy-26,36,26,a+.05,.66,P.spring,74);
}});
// 戰歇安魂：戰旗垂下，白羊托出一朵金色療花
add('sheep',1,{paint(b,f,{a,t,px,hy}){
 const k=env(a,-.58,.44,.34),x=px+4,y=hy-104,o=out((a+.24)/.4);if(k<.08)return;
 const fx=px+50,down=S((a+.5)/.4);line(f,[[fx,hy+3],[fx,hy-84]],4,tint(P.gold,k)[0]);line(f,[[fx,hy+3],[fx,hy-84]],2,tint(P.gold,k)[3]);shard(f,fx,hy-83,12,4,0,P.gold,k,1,P.gold[0]);
 shape(f,fx+2,hy-80,[-3,-30,46,58],0,(u,v)=>{const spread=lerp(38,13,down),len=lerp(28,50,down),e=v/len;if(u<0||u>spread*(1-e*.2)||v<0||v>len-abs(u-spread/2)*.4)return 0;return abs(u-spread*.5)<1||v<2?P.gold[4]:P.steel[sin(u*(.35+down*.5)+t)>.1?3:2]},P.steel[0],k); // 旗面收攏垂下
 ribbon(b,f,u=>[lerp(px-34,x,u),lerp(hy-52,y+8,u)-sin(u*PI)*12,true],max(0,o-.8),o,5,tint(P.gold,k*(1-S((a-.1)/.2))),30);
 halo(b,x,y,34+34*beat(a,0,.4),P.gold,k*o);
 for(const [n,L,z] of [[8,17,0],[5,10,.4]])for(let i=0;i<n;i++){const an=i/n*TAU+z,r=L*o*.62;shape(f,x+cos(an)*r,y+sin(an)*r*.72,[-L*.62*o-1,-L*.3*o-1,L*.62*o+1,L*.3*o+1],atan2(sin(an)*.72,cos(an)),(u,v)=>hypot(u/(L*.6*o),v/(L*.29*o))<1?P.gold[abs(v)<.7?6:v<0?5:z?5:4]:0,P.gold[1],k)}
 shape(f,x,y,[-5,-5,5,5],0,(u,v)=>hypot(u,v)<3.8*o?P.fate[u+v<0?5:4]:0,P.fate[1],k);
 for(const q of [0,.16]){const h=a-q;if(h>0&&h<.5)ellipse(b,px,hy-44,24+h*150,32+h*120,tint(P.holy,1.2-h*2.6),q?2:4,1,0)}motes(f,728,20,px,hy-68,42,30,a,.66,P.gold,-52);
}});

// ======== 戰鷹雞 ========
// 鷹目定星：雙翼往內一攏，中央鷹瞳睜開，星芒定在瞳心
add('rooster',0,{paint(b,f,{a,px,hy}){
 const k=env(a,-.6,.42,.3),y=hy-104;if(k<.08)return;const fold=S((a+.5)/.46),open=S((a+.2)/.18);
 halo(b,px,y,58,P.gold,(.4+.6*beat(a,0,.35))*k);
 for(const m of [-1,1])for(let i=0;i<7;i++){const an=m*(lerp(.35,.95,fold)+i*lerp(.27,.13,fold)),R=lerp(66,42,fold)-i*1.5;feather(i%2?b:f,px+m*(26+i*3)+sin(an)*R*.35,y+6-cos(an)*R*.35+i*3,.98-i*.05,an,i<3?P.gold:P.ivory,k)}
 if(open>.05)eye(f,px,y,1,open,P.gold,k,(u,v,d)=>d<2.6?P.fire[0]:d<4.5?P.fire[4]:d<7.8?P.fire[u+v<0?5:3]:P.fire[1]);
 if(a>=0){star(f,px+1,y,34*(1-a/.42),P.gold,5);lens(f,px,y,92,7,P.gold,a,.3);if(a<.34)ellipse(b,px,y,30+a*120,16+a*80,tint(P.gold,1.3-a*3.8),3,1,0);sparks(f,730,30,px,y,a,170,P.gold,50,.4)}gather(f,px,y,a+.5,.44,P.gold,731,34,70);
}});
// 羽鋒透甲：一根金羽穿過完整盾牌，從背面透出（目標是敵人）
add('rooster',1,{paint(b,f,{a,px,hy}){
 const k=env(a,-.55,.44,.28),X=px-26,Y=hy-44;if(k<.08)return;
 shape(f,X,Y,[-23,-30,23,32],0,(u,v)=>{const w=v<4?21:21*(1-((v-4)/27)**2),A=abs(u);if(A>w||v<-27+A*.12||v>30)return 0;if(a>=0&&hypot(u,v)<3.2)return P.steel[0];if(A>w-2.6||v<-24.5+A*.12)return P.gold[u<0?5:3];if(hypot(u,v+2)<8.5&&hypot(u,v+2)>6)return P.gold[4];return P.steel[u<-6?4:u<5?3:2]},P.steel[0],k);
 const go=clamp((a+.3)/.52),x=lerp(px-160,px+84,go*go*(1.6-.6*go)),fk=1-S((a-.16)/.16);if(a>-.32){for(let i=-1;i<2;i++)ribbon(b,f,u=>[lerp(px-165,x-16,u),Y+i*7*(1-u),x<X],max(0,go-.5),1,i?3:6,tint(P.gold,fk),50);if(fk>.1)feather(f,x,Y,1.15,PI/2,P.gold,fk)}
 if(a>=0){lens(f,X,Y,60,8,P.gold,a,.26);if(a<.32)ellipse(f,X+6+a*60,Y,5+a*40,16+a*110,tint(P.steel,1.4-a*4.2),3,1,0);sparks(f,733,42,X+10,Y,a,250,P.gold,60,.4,-.75,.75);for(let i=0;i<3;i++){const h=a-.03*i;if(h>0&&h<.55)feather(f,px+6+i*22+h*50,Y-14+i*12+h*60,.42,1+h*5+i*2,P.gold,1-S((h-.3)/.22))}}
}});

// ======== 重裝豬 ========
// 聚寶納石：青色靈石一顆顆落進金邊聚寶囊
add('pig',0,{paint(b,f,{a,px,hy}){
 const k=env(a,-.6,.46,.28),x=px+42,y=hy-15;if(k<.08)return;let bump=0;for(let i=0;i<5;i++)bump+=beat(a,-.3+i*.1,.1);const w=1+.05*min(2,bump);
 halo(b,x,y-12,46,P.teal,(.3+.35*min(1.6,bump))*k);
 for(let i=0;i<5;i++){const at=-.3+i*.1,z=clamp((a-at+.26)/.26);if(z>0&&z<1)gem(f,x+(1-z)*[-34,22,-12,34,0][i],lerp(y-104,y-25,z*z),.62,P.teal,min(1,z*4),(1-z)*3*(i%2?1:-1))}
 shape(f,x,y,[-26,-30,26,20],0,(u,v)=>{u/=w;const A=abs(u);if(v>-21&&v<-15)return A<11?P.gold[u<-3?6:u<4?4:3]:0;if(v<=-21)return A<9+(-21-v)*.9&&v>-28+abs(sin(u*.7))*3?P.scale[u<0?4:3]:0;const e=(v+15)/32,W=9+14*sin(min(1,e*1.15)*PI*.62);if(e>1||A>W)return 0;const d=hypot(u,v-2);if(d<7.5)return d>5.6?P.gold[5]:abs(u)<2.2&&abs(v-2)<2.2?P.scale[1]:P.gold[u+v<0?4:3];if(v>13)return P.gold[3];return P.scale[u<-W*.45?4:u<W*.4?3:2]},P.scale[0],k);
 for(let i=0;i<5;i++)sparks(f,736+i,8,x,y-24,a-(-.3+i*.1),110,P.teal,130,.3,-2.6,-.5);if(a>.1){star(f,x+1,y-31,18*(1-(a-.1)/.4),P.teal,3);ellipse(b,x,y-10,20+(a-.1)*130,20+(a-.1)*120,tint(P.gold,1.2-(a-.1)*3),3,1,0)}
}});
// 行旅增悟：竹簡左右展開，金色刻度逐階升高
add('pig',1,{paint(b,f,{a,px,hy}){
 const k=env(a,-.6,.46,.28),y=hy-104,o=out((a+.52)/.36),w=8+46*o;if(k<.08)return;halo(b,px,y,66,P.gold,(.35+.6*beat(a,.02,.35))*k);
 shape(f,px,y,[-w-1,-17,w+1,17],0,(u,v)=>{if(abs(u)>w||abs(v)>15)return 0;const n=((u+90)%6+6)%6;if(abs(abs(v)-9)<1)return P.scale[3];if(n<1)return P.bamboo[1];return P.bamboo[n<2.4?5:n<4.6?4:3]},P.bamboo[0],k);
 for(const m of [-1,1])tube(f,u=>[px+m*(w+1),y-17+u*34],()=>4,P.bamboo,k);
 for(let i=0;i<6;i++){const g=out((a+.22-i*.06)/.14),x=px-36+i*14.5,Hh=(4+i*4)*g;if(g>0&&abs(x-px)<w){shape(f,x,y+11,[-5,-Hh-1,5,1],0,(u,v)=>abs(u)<4&&v>-Hh&&v<0?P.gold[v<-Hh+2?6:u<0?5:3]:0,P.gold[0],k);if(a+.22-i*.06<.16)halo(b,x,y+11-Hh,16,P.gold,1)}}
 const h=a-.16;if(h>0){const X=px+36,Y=y-14-h*34;star(f,X,Y,26*(1-h/.45),P.gold,4);sparks(f,743,28,X,Y,h,140,P.gold,70,.4)}for(let i=0;i<3;i++){const z=clamp((a+.1-i*.07)/.4);if(z>0&&z<1)ribbon(b,f,u=>[lerp(px-26+i*26,px+(i-1)*8,u),lerp(y+18,hy-46,u),i===1],max(0,z*1.6-.7),min(1,z*1.5),4,tint(P.gold,k),24)}
}});

// ======== 虎啸王 ========
// 虎威振刃：猛虎影子立在身後，虎紋旗展開，金劍直立
add('tiger',0,{beast:a=>[{x:CX-6,y:HY+1,size:138+4*sin(a*9),k:.72*env(a,-.55,.32,.32),color:'rgba(255,146,40,.42)'}],paint(b,f,{a,t,px,hy}){
 const k=env(a,-.56,.42,.28),up=out((a+.4)/.4);if(k<.08)return;
 banner(b,px-62,hy+2,96*out((a+.56)/.3),k,t,P.scale,(u,v)=>abs(sin(u*.33+sin(v*.3)*1.1))<.3&&v%13>3);
 const x=px+37,y=hy-8+(1-up)*44;shape(f,x,y,[-10,-84,10,18],0,(u,v)=>{const A=abs(u);if(v>4)return v<14?A<2.2?P.scale[v%4<2?1:3]:0:A<3.6&&v<17?P.gold[4]:0;if(v>0)return A<9?P.gold[u<0?5:3]:0;const w=min(5.2,(v+82)*.6);return v>-82&&A<w?P.gold[A<1?2:u<0?6:4]:0},P.gold[0],k*min(1,up*2));
 for(const q of [-.04,.05,.14]){const h=a-q;if(h>0&&h<.36)arc(b,f,px,hy-78,22+h*190,.86,-.62,.62,3,P.fire,1.2-h*3)} // 虎嘯音波
 if(a>=0){star(f,x,y-80,32*(1-a/.42),P.gold,4);halo(b,x,y-44,56,P.gold,1-a/.45);wave(b,px,hy+3,108,P.fire,a,.44,.26);sparks(f,746,40,x,hy-54,a,180,P.gold,70,.42)}
}});
// 虎牙烈心：上下虎牙咬住赤星，爆開兩層光
add('tiger',1,{paint(b,f,{a,px,hy}){
 const k=env(a,-.58,.32,.28),x=px+46,y=hy-48,c=S((a+.16)/.14)*(1+.05*sin(a*60)*(a<0?1:0)),gap=lerp(44,15,c)+26*S((a-.06)/.3);
 if(k>.08)for(const m of [-1,1])for(const s of [-1,1])tube(f,u=>[x+s*(17-u*7*sin(u*PI)),y+m*(gap+20-u*32)],u=>max(.7,7.4*(1-u*.9)),P.ivory,k);
 if(k>.08)for(const m of [-1,1])tube(f,u=>[x-23+u*46,y+m*(gap+23+sin(u*PI)*5)],()=>4.6,P.scale,k); // 牙齦
 if(a<.06){const s=S((a+.5)/.3);halo(b,x,y,34*s+6*sin(a*40),P.blood,s);star(f,x,y,(17+3*sin(a*45))*s,P.blood,6)}
 gather(f,x,y,a+.52,.4,P.fire,750,30,60);
 for(const [i,q] of [0,.12].entries()){const h=a-q;if(h<0)continue;const R=i?104:66;rays(b,x,y,R,i?P.fire:P.blood,1.1*(1-h/.36),i?16:11,i*.3);flare(f,x,y,R*.72,i?P.gold:P.blood,h,4+i,.24);if(h<.38)ellipse(b,x,y,10+h*(i?300:200),10+h*(i?300:200),tint(i?P.gold:P.blood,1.4-h*3.7),i?5:3,1,0);sparks(f,751+i,36,x,y,h,i?270:190,i?P.gold:P.blood,60,.42)}
}});
// 虎爪裂甲：三道爪痕撕開護甲，甲片往下剝落（目標是敵人）
add('tiger',2,{beast:a=>[{x:CX-92+58*out((a+.24)/.24),y:HY+4,size:108,k:.75*env(a,-.44,-.02,.2),color:'rgba(255,146,40,.42)',front:true}],paint(b,f,{a,px,hy}){
 const x=px-2,y=hy-44;gather(f,x-32,y-44,a+.44,.4,P.fire,758,26,48);if(a>-.36&&a<.06)star(f,x-32,y-44,20*S((a+.36)/.2),P.fire,4); // 爪尖先亮起寒光
 for(let i=0;i<3;i++){const h=a+.07-i*.035,q=out(h/.12),k=1-S((a-.26)/.3);if(h<=0||k<.08)continue;const c=u=>[x-34+i*17+u*40-sin(u*PI)*12,y-46+u*88+i*3];
  tube(f,u=>c(u*q),u=>max(.6,5.2*sin(PI*min(1,u*.92+.05))**.8),P.gore,k,P.gore[0]);line(f,Array.from({length:16},(_,n)=>c(n/15*q)),2,tint(P.fire,k)[a<.12?6:4])}
 if(a>=0){halo(b,x,y,86,P.fire,1.1*(1-a/.36));lens(f,x,y,96,10,P.fire,a,.2,1.1);chips(f,x,y+4,a,15,755,P.xuan,P.xuan[0],1.1);sparks(f,756,46,x,y,a,250,P.fire,110,.4,-.4,1.9);if(a<.34)ellipse(b,x,y,20+a*190,24+a*190,tint(P.fire,1.35-a*3.8),4,1,0);
  for(let i=0;i<2;i++){const h=a-.12-i*.09;if(h>0&&h<.55){const Y=hy-60+h*54+i*17,k=S(h/.08)*(1-S((h-.32)/.2));shape(f,px+62,Y,[-13,-9,13,10],0,(u,v)=>{const q=v-(8-abs(u)*.75);return abs(u)<12&&q<0&&q>-6.5?P.steel[q>-2?6:q>-4?4:3]:0},P.steel[0],k)}}} // 防禦下降
}});

// ======== 毒牙蛇 ========
// 毒牙滴翠：雙牙咬下，毒液濺開後掛著一滴毒（目標是敵人）
add('snake',0,{beast:a=>[{x:CX-74+30*out((a+.2)/.2),y:HY-8,size:92,k:.9*env(a,-.52,-.02,.24),color:'rgba(120,230,90,.3)',front:true}],paint(b,f,{a,px,hy}){
 const x=px-6,y=hy-50,bite=out((a+.14)/.14),k=env(a,-.52,.14,.22),Y=y-60+bite*34;
 if(k>.08){tube(f,u=>[x-25+u*50,Y-3-sin(u*PI)*8],u=>3.2+3.4*sin(u*PI),P.venom,k);for(const s of [-1,1])tube(f,u=>[x+s*(17-u*4-sin(u*PI)*-3),Y-4+u*39],u=>max(.6,5.2*(1-u*.92)),P.ivory,k)}
 for(const s of [-1,1]){const z=clamp((a+.4)/.24);if(a<-.14&&z>0)drop(f,x+s*13,Y+37+z*3,.5*z,P.venom,k)}
 if(a>=0){halo(b,x,y+8,74,P.venom,1.1*(1-a/.5));for(const s of [-1,1]){sparks(f,760+s,30,x+s*12,y+10,a,210,P.venom,260,.46,-2.9,-.2);lens(f,x+s*12,y+10,30,6,P.venom,a,.2,PI/2)}
  for(let i=0;i<9;i++){const r=seeded(763+i),n=-PI*(.08+.84*r()),v=70+r()*90,X=x+cos(n)*v*a,Q=y+8+sin(n)*v*a+230*a*a;if(Q<hy+4)drop(f,X,Q,.34+.3*r(),P.venom,1-S((a-.4)/.2))}
  if(a<.32)ellipse(b,x,y+8,10+a*160,8+a*130,tint(P.venom,1.35-a*4),3,1,0);const h=a-.2;if(h>0)drop(f,x,y+14+min(10,h*30),1.35*out(h/.14),P.venom,1-S((h-.42)/.24))}
}});
// 靈蛇蛻影：真身繞開飛針，原地只剩一張蛇蛻
add('snake',1,{beast(a){const z=S((a+.24)/.34),k=env(a,-.56,.28,.3);return [{x:CX+16,y:HY+3,size:78,k:.5*k*S((a+.2)/.14),color:'rgba(238,240,214,.9)',front:true},{x:CX+16-z*78,y:HY+3-sin(z*PI)*12,size:78,k:.95*k,color:'rgba(100,232,170,.2)',front:true}]},paint(b,f,{a,px,hy}){
 const z=S((a+.24)/.34),k=1-S((a-.24)/.28);for(let i=0;i<2;i++)ribbon(b,f,u=>[px+18-u*z*84,hy-10-sin(u*PI*3)*9-i*9,true],max(0,z-.8),1,i?4:7,tint(P.spring,k*S((a+.2)/.1)),50);
 for(let i=0;i<4;i++){const q=(a+.2-i*.045)/.34;if(q<=0||q>=1)continue;const X=px+165-q*300,Y=hy-26-i*15;line(f,[[X,Y],[X+24,Y]],3,P.steel[1]);line(f,[[X,Y],[X+22,Y]],1,P.steel[6]);line(f,[[X+26,Y],[X+48,Y]],1,tint(P.steel,.5)[4])}
 for(let i=0;i<7;i++){const h=a+.02-i*.03,r=seeded(770+i);if(h>0&&h<.6){const X=px+16+(r()-.5)*50,Y=hy-16-r()*56-h*16;shape(f,X,Y,[-5,-7,5,7],h*2+i,(u,v)=>{const m=abs(u)/4+abs(v)/6;return m<1?P.ivory[m>.62?2:5]:0},0,.85*(1-S((h-.25)/.3)))}}dust(b,px+10,hy+4,44,12,a+.22,73,.5);
}});
// 雙毒相融：兩滴毒珠相撞，燃成紫色毒焰（目標是敵人）
add('snake',2,{paint(b,f,{a,t,px,hy}){
 const y=hy-46,q=clamp((a+.55)/.55),R=66*(1-q*q);
 if(a<0)for(const m of [0,PI]){const n=m+q*7.5,c=u=>{const e=max(0,q-.22*(1-u)),r=66*(1-e*e),N=m+e*7.5;return [px+cos(N)*r,y+sin(N)*r*.62,true]};ribbon(b,f,c,0,1,6,m?P.venom:P.dusk,30);drop(f,px+cos(n)*R,y+sin(n)*R*.62,.9,m?P.venom:P.dusk,S(q*5))}
 halo(b,px,y,52+34*beat(a,0),P.dusk,a<0?.5*q:1.1*(1-a/.7));
 if(a>=0){const k=1-S((a-.38)/.3),g=out(a/.14);flames(b,px-46,px+46,hy+5,82*g,t*1.3,k,P.dusk);flames(f,px-32,px+32,hy+7,42*g,t*1.5+3,k,P.venom);flare(f,px,y,72,P.dusk,a,6,.22);if(a<.38)ellipse(b,px,y,14+a*230,12+a*200,tint(P.venom,1.4-a*3.7),4,1,0);sparks(f,775,34,px,y,a,220,P.dusk,-50,.44);sparks(f,776,26,px,y,a,190,P.venom,120,.44);
  for(const s of [-1,1]){const h=a-.1;if(h>0)drop(f,px+s*11,hy-92-h*16,.95*out(h/.12),s<0?P.dusk:P.venom,1-S((h-.34)/.24))}} // 兩滴並列：毒素加倍
}});

// ======== 閃電馬 ========
const shoe=(g,x,y,s,an,k)=>shape(g,x,y,[-23*s,-25*s,23*s,24*s],an,(u,v)=>{u/=s;v/=s;const V=v<0?v:v*.62,d=hypot(u*1.06,V+1),up=v>17;if(d>21||d<11.5||(v>3&&abs(u)<8.5))return up&&abs(u)>7&&abs(u)<19&&v<21?P.gold[2]:0;for(const n of [-2.5,-2,-1.15,-.62,.05,-3.2])if(hypot(u-cos(n)*16,V+1-sin(n)*16)<1.8)return P.gold[0];return P.gold[d>18.6?6:d<13.4?2:u<-3?5:4]},P.gold[0],k);
// 電蹄聚鋒：金蹄鐵把電弧吸過來，一蹬迸出火花
add('horse',0,{paint(b,f,{a,px,hy}){
 const k=env(a,-.58,.42,.28),x=px+44,y=hy-48+10*beat(a,0,.12);if(k<.08)return;const q=S((a+.5)/.45);halo(b,x,y,40+36*beat(a,0),P.bolt,(.4+.6*q)*k);
 if(a<.02&&a>-.5)for(let i=0;i<4;i++){const n=i*1.7+floor(a*22)*.9,R=72*(1-q*.35);bolt(b,[[x+cos(n)*R,y+sin(n)*R*.8],[x+cos(n)*17,y+sin(n)*17]],780+i+floor(a*22)*7,1)}
 shoe(f,x,y,1.05+.14*beat(a,0,.12),0,k);gather(f,x,y,a+.5,.46,P.bolt,781,40,78);
 if(a>=0){star(f,x,y-1,40*(1-a/.4),P.gold,6);flare(f,x,y,58,P.bolt,a,5,.2);for(let i=0;i<5;i++)if(a<.16)bolt(f,[[x,y],[x+cos(i*1.26+.4)*66,y+sin(i*1.26+.4)*56]],784+i+floor(a*30)*5,1);if(a<.34)ellipse(b,x,y,20+a*180,20+a*180,tint(P.bolt,1.35-a*3.8),4,1,0);sparks(f,790,48,x,y,a,250,P.gold,130,.42)}
}});
// 雷霆增幅：落雷劈開赤晶，雷芒分岔迸出
add('horse',1,{paint(b,f,{a,px,hy}){
 const k=env(a,-.56,.36,.3),x=px+42,y=hy-40,sp=a<0?0:out(a/.3)*17;if(k<.08)return;halo(b,x,y,50,P.blood,(.6+.2*sin(a*40))*k);
 for(const m of [-1,1])shape(f,x+m*sp,y+sp*.3,[-19,-31,19,31],m*sp*.022,(u,v)=>{const X=abs(u)/17,Y=abs(v)/29,z=sin(v*.55)*2.6;if(X+Y*.6>1||Y>1||(m<0?u>=z:u<z))return 0;if(a>=0&&abs(u-z)<2)return P.bolt[6];return P.blood[v<-13?(u<0?6:5):u<-7?5:u<1?4:u<9?3:2]},P.blood[0],k*S((a+.56)/.2));
 if(a>-.34&&a<-.08&&floor(a*30)%3===0)bolt(b,[[x+20,8],[x-14,60]],800+floor(a*30),1);
 if(a>=-.02&&a<.17){const n=floor(a*28);halo(b,x,y-60,70,P.bolt,.8);bolt(f,[[x-12,0],[x+9,hy-112],[x-2,hy-74],[x,y]],805+n,a<.09?3:1)}
 if(a>=0){rays(b,x,y,96,P.bolt,1.05*(1-a/.38),13,.2);flare(f,x,y,72,P.bolt,a,7,.22);if(a<.24)for(let i=0;i<5;i++){const n=-2.7+i*.56,L=74*out(a/.08);bolt(b,[[x,y],[x+cos(n)*L,y+sin(n)*L]],812+i+floor(a*24)*9,1)}chips(f,x,y,a,12,820,P.blood,P.blood[0],1.1);wave(b,x,hy+3,96,P.bolt,a,.42,.26);sparks(f,821,40,x,y,a,250,P.bolt,80,.42)}
}});
// 一騎先發：馬影踏三步衝出，首擊落下「壹」字朱印
const seal=(g,x,y,s,ch,k,p=P.blood)=>{shape(g,x,y,[-19*s,-19*s,19*s,19*s],0,(u,v)=>{const m=max(abs(u),abs(v))/s;return m<18?m>15.6?p[4]:m>13.8?p[1]:p[u+v<-10*s?4:3]:0},p[0],k);word(g,ch,x+1,y+1,max(1,Math.round(s*1.5)),P.holy[5],k)};
add('horse',2,{beast(a){const q=clamp((a+.56)/.62),k=env(a,-.56,-.02,.18);return [0,1,2].map(n=>{const e=max(0,q-n*.07);return {x:CX-122+e*e*206,y:HY+2-abs(sin(e*PI*3))*11,size:88,k:k*[.95,.42,.2][n],color:n?'rgba(110,200,255,.72)':'rgba(110,200,255,.12)',front:true}}).reverse()},paint(b,f,{a,px,hy}){
 for(let i=0;i<3;i++){const q=(i+1)/3,x=px-122+q*q*206,h=a+.56-q*.62;dust(f,x-10,hy+5,24,13,h,74+i,.42);if(h>0&&h<.24)ellipse(b,x-10,hy+4,6+h*110,2+h*26,tint(P.steel,1.3-h*5),2,1,0)}
 const go=clamp((a+.5)/.56);if(a<.24)for(let i=0;i<5;i++)ribbon(b,f,u=>[px-150+u*(go*go*214),hy-12-i*14+sin(u*5+i)*3,i%2===0],.35,1,i%2?4:6,tint(P.steel,1-S((a+.02)/.2)),40);
 const x=px+58,y=hy-54,z=S((a+.09)/.09),k=S((a+.1)/.05)*(1-S((a-.46)/.26));if(k>.08)seal(f,x,y,lerp(2,1.12,z),'壹',k);
 if(a>=0){halo(b,x,y,70,P.blood,1.1*(1-a/.42));if(a<.34)ellipse(b,x,y,24+a*200,24+a*200,tint(P.blood,1.4-a*3.9),4,1,0);sparks(f,825,44,x,y,a,240,P.fate,90,.4);wave(b,x,hy+3,86,P.fire,a,.4,.26)}
}});

// ======== 狂戰猴 ========
// 火眼凝神：一雙火眼由細縫睜開，瞳中凝出金星
add('monkey',0,{paint(b,f,{a,t,px,hy}){
 const k=env(a,-.6,.42,.28),y=hy-103,open=.12+.88*S((a+.24)/.22);if(k<.08)return;
 for(const m of [-1,1]){const x=px+m*30;halo(b,x,y,36+18*beat(a,0),P.fire,(.5+.5*open)*k);flames(b,x-25,x+25,y+3,(22+22*open)*k,t*1.2+m,k,P.fire);
  shape(f,x,y,[-24,-14,24,14],m*.14,(u,v)=>{u*=m;const e=(u+22)/44;if(e<=0||e>=1)return 0;const top=9.5*open*sin(PI*e**.8),bot=7*open*sin(PI*e**1.1);if(v<-top-2.6||v>bot+1.6)return 0;if(v<-top||v>bot)return P.fire[1];const d=hypot(u,v);return d<2.2?P.gold[6]:d<6.6?P.fire[d<4.4?3:2]:P.fire[6]},P.fire[0],k);
  if(a>=-.02){const h=a+.02;star(f,x,y,30*(1-h/.44),P.gold,5);lens(f,x,y,66,6,P.gold,h,.3);sparks(f,830+m,22,x,y,h,160,P.fire,-60,.42)}}
 if(a>=0&&a<.36)ellipse(b,px,y,40+a*170,18+a*110,tint(P.fire,1.35-a*3.6),4,1,0);
}});
// 金棍振威：金箍棒斜向伸長，赤綾甩開，棒尾重重頓地
add('monkey',1,{paint(b,f,{a,t,px,hy}){
 const k=env(a,-.58,.42,.28),L=lerp(22,142,out((a+.42)/.34)),an=.4,x=px+20,y=hy+4-12*(1-S((a+.08)/.08));if(k<.08)return;const ux=sin(an),uy=-cos(an);
 shape(f,x,y,[-7,-L-1,7,2],an,(u,v)=>{const A=abs(u),e=-v;if(e<0||e>L||A>5)return 0;const cap=min(e,L-e);if(cap<15)return cap>12.5||cap<2.4?P.gold[2]:P.gold[u<-1.6?6:u<1.6?5:3];return A<4?P.scale[u<-1.4?3:u<1.4?2:1]:0},P.gold[0],k);
 const X=x+ux*(L-13),Y=y+uy*(L-13);for(let i=0;i<2;i++)ribbon(b,f,u=>[X-u*(62+i*16),Y+8+sin(u*6-t*9+i)*9*u+u*u*24+i*7,true],0,S((a+.34)/.3),i?5:8,tint(P.blood,k),50);
 if(a>-.1){halo(b,X,Y,46,P.gold,k*(.4+beat(a,0,.3)));star(f,x+ux*(L-4),y+uy*(L-4),30*(1-(a+.1)/.5),P.gold,4)}
 if(a>=0){wave(b,x,hy+4,118,P.gold,a,.45,.27);dust(b,x,hy+5,48,24,a,75,.6);chips(f,x,hy,a,9,835,P.earth,P.earth[0],.9);sparks(f,836,40,x,hy,a,240,P.gold,130,.4,-2.9,-.2);if(a<.3)ellipse(b,px+4,hy-54,24+a*220,30+a*200,tint(P.gold,1.3-a*4),4,1,0)}
}});
// 靈籤擇福：三道符籤輪轉，抽出的那支翻到面前
const lot=(g,x,y,s,q,ch,p,k)=>{const w=13*max(.12,abs(q))*s;shape(g,x,y,[-w-1,-27*s,w+1,27*s],0,(u,v)=>{const e=abs(u)/w,V=v/s;if(e>1||abs(V)>25||V>25-(1-e)*7&&V>18)return 0;return e>.84||V<-22.5?P.gold[4]:V<-17?p[4]:p===P.blood?P.blood[u<0?3:2]:P.paper[u<0?5:4]},P.gold[0],k);if(abs(q)>.7&&ch)word(g,ch,x+1,y+1,max(1,Math.round(s*1.4)),p===P.blood?P.holy[5]:P.blood[2],k)};
add('monkey',2,{stay:true,paint(b,f,{a,px,hy,stat}){
 const k=env(a,-.6,.48,.28),y=hy-98,pick={atk:'攻',def:'防',crit:'暴',regen:'癒'}[stat]||'福',spin=out((a+.58)/.52)*TAU*1.5,r=S((a+.05)/.2);if(stat&&a>.6)lot(f,px+34,hy-84+sin(a*3)*1.5,.72,1,pick,P.blood,S((a-.6)/.3)); // 增益期間留一支小籤
 if(k<.08)return;
 const list=[0,1,2].map(i=>({i,n:PI/2+i*TAU/3+spin-TAU*1.5})).sort((p,q)=>sin(p.n)-sin(q.n));
 for(const {i,n} of list){if(!i&&r>0)continue;const s=.86+.14*sin(n);lot(sin(n)>0?f:b,px+cos(n)*52,y+sin(n)*15,s,a<-.12?cos(spin*2+i):1,'',P.paper,k*(1-r*(i?1:0)))}
 if(r>0){const Y=lerp(y+15,y-6,r);halo(b,px,Y,58,P.gold,(.5+.7*beat(a,.02,.3))*k);rays(b,px,Y,82,P.gold,.9*(1-S((a-.05)/.4)),12,a*.8);lot(f,px,Y,lerp(1,1.24,r),1-2*abs(r-.5)*0-(r<1?.6*sin(r*PI):0),pick,P.blood,k);sparks(f,840,38,px,Y,a-.05,190,P.gold,60,.42);const h=a-.05;if(h>0&&h<.36)ellipse(b,px,Y,18+h*170,26+h*150,tint(P.gold,1.35-h*3.7),4,1,0)}
 ellipse(b,px,y+4,54,16,tint(P.gold,.7*k*(1-r)),1.6,1,0);
}});

// ======== 鐵衛犬 ========
// 忠犬鎮盾：犬影守在身後，兩半鋼盾在身前合攏
const half=(g,x,y,m,s,k,hot)=>shape(g,x,y,[-26*s,-34*s,26*s,38*s],0,(u,v)=>{u/=s;v/=s;const U=u*m;if(U<0)return 0;const w=v<4?24:24*(1-((v-4)/32)**2);if(U>w||v<-30+U*.22||v>35)return 0;if(U>w-3||v<-27+U*.22)return P.gold[m<0?5:3];if(U<1.2)return hot?P.gold[6]:P.xuan[1];if(U<9&&abs(v+2)<11-U*.9)return v+U*.5<-5?P.gold[5]:P.gold[3];return P.steel[m<0?(U>13?3:4):(U>13?2:3)]},P.steel[0],k);
add('dog',0,{beast:a=>[{x:CX-26,y:HY+3,size:108,k:.7*env(a,-.56,.34,.34),color:'rgba(255,206,104,.4)'}],paint(b,f,{a,px,hy}){
 const k=env(a,-.52,.44,.28),x=px+42,y=hy-36,o=32*(1-S((a+.3)/.3));if(k<.08)return;halo(b,x,y,48,P.gold,(.2+beat(a,0,.35))*k);for(const m of [-1,1])half(f,x+m*o,y-o*.2,m,.94,k,a>=0&&a<.2);
 if(a>=0){star(f,x,y-2,40*(1-a/.36),P.gold,5);if(a<.36)ellipse(f,x,y,26+a*160,34+a*160,tint(P.gold,1.4-a*3.8),4,1,0);sparks(f,845,34,x,y,a,200,P.gold,110,.38);wave(b,x,hy+4,78,P.gold,a,.4,.26)}
}});
// 命燈復燃：殘燈熄滅後重燃，火光照亮全身
add('dog',1,{paint(b,f,{a,t,px,hy}){
 const k=env(a,-.6,.52,.28),x=px+38,y=hy-26;if(k<.08)return;const life=a<-.3?1-S((a+.52)/.2):a<-.02?0:1.5*out((a+.02)/.16)*(1-.3*S((a-.1)/.3));
 shape(f,x,y,[-20,-3,20,28],0,(u,v)=>{const A=abs(u);if(v<3)return A<17?P.brass[u<0?6:4]:0;if(v<12)return A<16*Math.sqrt(1-((v-3)/11)**2)?P.brass[u<-5?5:u<5?4:2]:0;if(v<20)return A<2.6?P.brass[4]:0;return v<25&&A<4+(v-20)*1.7?P.brass[u<0?5:3]:0},P.brass[0],k);
 line(f,[[x,y+1],[x+1,y-4]],2,P.xuan[0]);
 if(life>.06){halo(b,x,y-12,26+40*life,P.fire,min(1.1,life)*k);const s=.95*life;shape(f,x,y-3,[-10*s,-30*s,10*s,5*s],0,(u,v)=>{u=u/s-(v<0?sin(v*.2/s+t*10)*1.8*min(1,-v/(9*s)):0);v/=s;const w=v>-6?7.4*Math.sqrt(max(0,1-((v+6)/10)**2)):7.4*(1-(-v-6)/22)**.9,d=abs(u)/max(.1,w);return v>3.6||v<-28||d>1?0:P.fire[v>-13&&d<.42?6:d<.7?5:d<.88?4:3]},P.fire[1],k)}
 else for(let i=0;i<2;i++)ribbon(b,f,u=>[x+sin(u*7+a*9+i*2)*5*u,y-5-u*34,true],0,S((a+.36)/.2),3,tint(P.air,.7),20); // 熄滅時的餘煙
 if(a>-.3&&a<0)gather(f,x,y-8,a+.3,.28,P.gold,850,26,46);
 if(a>=0){flare(f,x,y-14,58,P.fire,a,3,.22);halo(b,px,hy-44,92,P.gold,1-a/.5);for(const q of [0,.12]){const h=a-q;if(h>0&&h<.42)ellipse(b,x,y-10,12+h*210,12+h*180,tint(P.gold,1.35-h*3.2),q?2:5,1,0)}for(let i=0;i<4;i++)ribbon(b,f,u=>[lerp(x,px-4+i*4,u),lerp(y-12,hy-70+i*17,u)-sin(u*PI)*18,true],max(0,a*3-.7),min(1,a*3.4),5,tint(P.gold,1-S((a-.24)/.2)),30);sparks(f,851,40,x,y-14,a,190,P.fire,-70,.46)}
}});
// 逆鋒回敬：來箭撞上犬影前的護壁，化成紅鏃射回（目標是敵人，護壁在左側）
const arrow=(g,x,y,an,p,k,s=1)=>shape(g,x,y,[-6*s,-15*s,6*s,34*s],an,(u,v)=>{u/=s;v/=s;const A=abs(u);if(v<0)return A<5*(1+v/14)&&v>-14?p[u<0?6:4]:0;if(v>25)return A<4.5&&(v+A)%4<2.6?p[5]:A<1?p[3]:0;return A<1.2?p[3]:0},p[0],k);
add('dog',2,{paint(b,f,{a,px,hy}){
 const Y=hy-46,x=px-122,k=env(a,-.56,-.02,.26),h=a+.26;
 if(k>.08){for(let i=0;i<3;i++)plate(f,x-3+(i===1?6:0),Y-27+i*27,16,.42,P.xuan,h>0?beat(h,0,.2):0,k);halo(b,x,Y,46,P.gold,k*(h>0?beat(h,0,.3):.2))}
 if(h<0){const q=clamp((a+.56)/.3),X=lerp(px-14,x+16,q*q);ribbon(b,f,u=>[lerp(px-10,X+22,u),Y,true],max(0,q-.5),1,3,tint(P.steel,.8),24);arrow(f,X,Y,-PI/2,P.steel,1)}
 else{const q=clamp(h/.26),c=u=>[lerp(x+10,px-6,u),Y-sin(u*PI)*22,true];if(h<.4)lens(f,x+6,Y,14,44,P.gold,h,.22);sparks(f,855,26,x+8,Y,h,180,P.gold,60,.34,-1.2,1.2);if(h<.34)ellipse(f,x+8,Y,5+h*50,18+h*130,tint(P.gold,1.4-h*4.4),3,1,0);
  for(const o of [-5,0,5])ribbon(b,f,u=>{const p=c(u);return [p[0],p[1]+o*(1-u),true]},max(0,q-.55)+max(0,a)*1.6,q,o?4:8,tint(P.blood,1.2-max(0,a)*3),50);if(a<.06){const p=c(q),n=c(min(1,q+.02));arrow(f,p[0],p[1],atan2(n[0]-p[0]||1,-(n[1]-p[1])),P.blood,1,1.2)}}
 if(a>=0){halo(b,px,Y,76,P.blood,1.1*(1-a/.4));flare(f,px-4,Y,64,P.blood,a,8,.22);lens(f,px,Y,84,8,P.blood,a,.26);if(a<.34)ellipse(b,px,Y,12+a*220,12+a*210,tint(P.blood,1.4-a*3.9),4,1,0);sparks(f,856,46,px-4,Y,a,250,P.blood,80,.42,-1.4,1.4)}
}});
// 層障卸力：重箭逐層撞穿三道弧障，越來越小，最後化成碎光
add('dog',3,{paint(b,f,{a,px,hy}){
 const Y=hy-46,HIT=[-.3,-.15,0],X=i=>px+92-i*24;
 for(let i=0;i<3;i++){const h=a-HIT[i],k=S((a+.6-i*.04)/.14)*(1-S((a-.3-i*.05)/.26));if(k<.08)continue;const p=[P.steel,P.soul,P.gold][i],R=38,jolt=h>0?-7*beat(h,0,.14):0,cx=X(i)-26+jolt;
  shape(f,cx,Y,[4,-R-2,34,R+2],0,(u,v)=>{const e=v/R;if(abs(e)>1)return 0;const w=30*Math.sqrt(1-e*e*.72)-u,th=6.5*(1-e*e*.8);return w>0&&w<th?p[h>0&&h<.09?6:w<1.6?6:w<th*.6?4:3]:0},p[0],k);
  if(h>=0){halo(b,X(i),Y,36,p,1-h/.26);lens(f,X(i),Y,46-i*8,7,p,h,.22,PI/2);sparks(f,860+i,18+i*5,X(i)+4,Y,h,170-i*25,p,70,.34,-1.3,1.3)}}
 if(a<0&&a>-.58){const n=a<HIT[0]?0:a<HIT[1]?1:2,from=n?X(n-1):px+176,to=X(n),t0=n?HIT[n-1]:-.58,q=clamp((a-t0)/(HIT[n]-t0)),x=lerp(from,to,q),s=[1.7,1.2,.75][n];ribbon(b,f,u=>[x+16+(1-u)*50*s,Y,true],0,1,6*s,tint(P.blood,.85),24);arrow(f,x+14*s,Y,-PI/2,P.blood,1,s)}
 if(a>=0)motes(f,866,20,X(2)-4,Y,16,26,a,.6,P.gold,24);
}});

// ======== 天火龍 ========
const FIVE=['fire','spring','water','gold','force'];
// 五氣朝元：五色龍珠沿龍身盤旋而上，在頭頂匯成一枚五瓣印
add('dragon',0,{beast:a=>[{x:CX,y:HY+2,size:142,k:.62*env(a,-.58,.32,.34),color:'rgba(255,190,70,.38)'}],paint(b,f,{a,px,hy}){
 const k=1-S((a-.46)/.26),top=hy-112;
 for(let i=0;i<5;i++){const at=u=>{const e=clamp(u),n=e*TAU*1.15+i*TAU/5+.5,R=48*(1-e)**.55;return [px+cos(n)*R,lerp(hy-4,top,S(e)),sin(n)>0]},q=clamp((a+.58)/.56-i*.03),p=P[FIVE[i]];if(a<.04){ribbon(b,f,at,max(0,q-.3),q,5,p,40);const c=at(q);shape(c[2]?f:b,c[0],c[1],[-8,-8,8,8],0,(u,v)=>{const d=hypot(u,v);return d<6.5?p[hypot(u+2,v+2)<2?6:d<4.6?4:3]:0},p[0],S(q*6));halo(b,c[0],c[1],20,p,.8)}}
 if(a>=0){const o=out(a/.2);halo(b,px,top,78,P.gold,1.1*(1-a/.7));rays(b,px,top,108,P.gold,1-a/.45,15,a*.6);for(let i=0;i<5;i++){const n=i/5*TAU-PI/2+(1-o)*2,p=P[FIVE[i]];shape(f,px+cos(n)*14*o,top+sin(n)*14*o,[-13,-8,13,8],n,(u,v)=>{const e=(u+11)/22;if(e<0||e>1)return 0;return abs(v)<6.4*o*sin(PI*e**.8)**.8?p[abs(v)<.8?6:v<0?5:4]:0},p[0],k);sparks(f,870+i,12,px,top,a,210,p,60,.44,n-.5,n+.5)}
  shape(f,px,top,[-6,-6,6,6],0,(u,v)=>hypot(u,v)<5?P.gold[u+v<0?6:5]:0,P.gold[1],k);if(a<.42)ellipse(b,px,top,16+a*230,16+a*170,tint(P.gold,1.4-a*3.3),4,1,0);if(a<.4)ellipse(b,px,hy-42,30+a*110,44+a*100,tint(P.holy,1.2-a*3),2,1,0)}
}});
// 逆鱗卸勢：赤金龍鱗疊成一面，把刀光往上下兩側卸開
add('dragon',1,{paint(b,f,{a,px,hy}){
 const k=1-S((a-.42)/.28),x=px+44,y=hy-46;halo(b,x,y,56,P.fire,(.3+beat(a,-.02,.4))*k*S((a+.5)/.2));
 const list=[];for(const [r,m] of [2,3,4,3,2,1].entries())for(let c=0;c<m;c++)list.push([(c-(m-1)/2)*17,(r-2.5)*14,r*3+c]);
 for(const [u0,v0,n] of list.reverse()){const z=out((a+.56-n*.018)/.26);if(z<=0)continue;const h=a>=0?beat(a,hypot(u0,v0)/400,.16):0;shape(f,x+u0+(1-z)*26,y+v0-(1-z)*34+h*1.5,[-11,-13,11,16],(1-z)*1.4,(u,v)=>{const e=(v+11)/25;if(e<0||e>1)return 0;const w=9.6*(e<.45?.72+.62*e:Math.sqrt(1-((e-.45)/.56)**2));if(abs(u)>w)return 0;if(abs(u)>w-1.7||v>11.6)return P.scale[u<0?6:5];return P.scale[h>.35?6:v<-4?2:u<-w*.2?4:u<w*.4?3:2]},P.scale[0],k*min(1,z*2))}
 const q=clamp((a+.2)/.2);if(a>-.2&&a<0){const X=lerp(px+175,x+26,q);slash(f,X+34,y,44,PI+1.05,PI-1.05,1.15,0,17,5,1,P.steel,.2);ribbon(b,f,u=>[X+20+(1-u)*60,y,false],0,1,5,tint(P.steel,.7),20)}
 if(a>=0){lens(f,x+26,y,10,62,P.gold,a,.2);for(const m of [-1,1])for(let i=0;i<2;i++){const e=out(a/.3);ribbon(b,f,u=>[x+30-u*(74+i*16),y+m*(6+(56+i*13)*sin(min(1,u*1.05)*PI*.5)),true],max(0,e-.55),e,i?4:9,tint(P.steel,1.25-a*3),50)}sparks(f,880,28,x+28,y-6,a,240,P.fire,60,.4,-2.2,-.6);sparks(f,881,28,x+28,y+6,a,240,P.fire,60,.4,.6,2.2)}
}});
// 貫甲龍芒：白金龍牙連穿兩層護甲，直透敵心（目標是敵人）
add('dragon',2,{beast:a=>[{x:CX-128+16*out((a+.4)/.4),y:HY-2,size:98,k:.85*env(a,-.56,-.02,.26),color:'rgba(255,226,150,.3)',front:true}],paint(b,f,{a,px,hy}){
 const Y=hy-46,go=clamp((a+.3)/.3),tip=lerp(px-88,px+20,go*go)+46*out(a/.2),k=1-S((a-.24)/.26),X=[px-52,px-22],HIT=[-.1,-.045];
 for(let i=0;i<2;i++){const h=a-HIT[i],pk=S((a+.5)/.16)*(1-S((a-.3)/.28));if(pk<.08)continue;shape(i?f:b,X[i],Y,[-9,-36,10,37],0,(u,v)=>{const e=abs(v)/35,w=7.5*(1-e*.35);if(e>1||abs(u+e*e*5)>w)return 0;const U=u+e*e*5;if(h>0&&abs(v)<5+sin(u*2)*1.5)return 0;return abs(U)>w-1.8?P.gold[U<0?5:3]:P.xuan[U<0?5:3]},P.xuan[0],pk);if(h>=0){if(h<.26)ellipse(f,X[i],Y,4+h*44,14+h*140,tint(P.gold,1.4-h*5.4),3,1,0);chips(f,X[i],Y,h,6,885+i,P.xuan,P.xuan[0],.8);sparks(f,887+i,16,X[i],Y,h,190,P.gold,70,.3)}}
 if(a>-.34&&k>.08){tube(f,u=>[lerp(tip-78,tip,u),Y+7*sin(u*PI)-u*2],u=>max(.6,8.5*(1-u)**.7*min(1,.35+u*5)),P.ivory,k);for(const o of [-1,0,1])ribbon(b,f,u=>[lerp(max(px-172,tip-128),tip-44,u),Y+o*(10-u*4),o!==0],.1,1,o?4:8,tint(P.gold,k),40)}
 if(a>=0){halo(b,px,Y,88,P.gold,1.1*(1-a/.42));lens(f,px,Y,128,10,P.gold,a,.3);flare(f,px+4,Y,56,P.holy,a,9,.2);if(a<.36)ellipse(b,px+6,Y,9+a*120,20+a*230,tint(P.gold,1.4-a*3.8),5,1,0);sparks(f,890,50,px+8,Y,a,310,P.gold,50,.42,-.8,.8);}
}});
// 龍爪攬寶：金爪由上探下，合攏托起靈石
add('dragon',3,{paint(b,f,{a,px,hy}){
 const k=env(a,-.6,.46,.28),cl=S((a+.2)/.2),y=hy-98-9*S((a-.02)/.3),pull=out((a+.5)/.44);if(k<.08)return;halo(b,px,y,44+34*beat(a,0,.35),P.teal,(.45+.5*cl)*k);
 const claw=(g,n,i)=>{const s=[-1,-.42,.42,1][i],R=lerp(48,20,cl);tube(g,u=>{const e=u;return [px+s*(12+(R-6)*sin(e*2.35)),y+32-e*lerp(46,52,cl)+(1-pull)*50]},u=>u<.62?6.2-u*2:max(.7,5*(1-(u-.62)/.4)),P.gold,k);const tipU=.98,X=px+s*(12+(R-6)*sin(tipU*2.35));if(cl>.9)halo(b,X,y-18,10,P.gold,.5)};
 for(const i of [1,2])claw(b,0,i);gem(f,px,y,lerp(.3,1.3,pull),P.teal,k,(1-pull)*2);for(const i of [0,3])claw(f,0,i);
 shape(f,px,y+36+(1-pull)*50,[-17,-10,17,14],0,(u,v)=>{const e=abs(u)/16;if(e>=1||v<-8*(1-e*e)||v>11-e*6)return 0;const row=floor((v+20)/6),q=(((u+row%2*5+80)%10)/5-1),d=(v+20)%6-(1-q*q)*4.2;return abs(d)<.9?P.gold[2]:P.gold[u<-5?5:u<6?4:3]},P.gold[0],k); // 爪掌的鱗片
 for(let i=0;i<8;i++){const n=i*2.4,z=clamp((a+.5-i*.03)/.34);if(z>0&&z<1){const R=88*(1-z*z);gem(f,px+cos(n)*R,y+sin(n)*R*.62,.3,P.teal,min(1,z*4),n+z*4)}}
 if(a>=0){star(f,px-3,y-8,36*(1-a/.42),P.teal,5);rays(b,px,y,92,P.gold,.95*(1-a/.42),14,.2);if(a<.38)ellipse(b,px,y,20+a*190,20+a*170,tint(P.gold,1.35-a*3.5),4,1,0);sparks(f,895,40,px,y,a,200,P.teal,90,.42)}
}});
})(window);
