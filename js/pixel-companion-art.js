(function(root){
'use strict';
// Entry bonuses remain visible for this encounter. Triggered casts are one-shots.
const routes=new Map([
 ['companion/rat/0',{id:0,sound:'dungeon_ratfocus',enemy:false,entry:true}],
 ['companion/rat/1',{id:1,sound:'dungeon_ratslip',enemy:false,entry:true}],
 ['companion/ox/0',{id:2,sound:'dungeon_oxbastion',enemy:false,entry:true}],
 ['companion/ox/1',{id:3,sound:'dungeon_oxvital',enemy:false,entry:true}],
 ['companion/rabbit/0',{id:4,sound:'dungeon_hareleap',enemy:false,entry:true}],
 ['companion/rabbit/1',{id:5,sound:'dungeon_haredew',enemy:false,entry:false}],
 ['companion/sheep/0',{id:6,sound:'dungeon_ramregen',enemy:false,entry:false}],
 ['companion/sheep/1',{id:7,sound:'dungeon_ramrest',enemy:false,entry:false}],
 ['companion/rooster/0',{id:8,sound:'dungeon_hawkmark',enemy:false,entry:true}],
 ['companion/rooster/1',{id:9,sound:'dungeon_hawkneedle',enemy:true,entry:true}],
 ['companion/pig/0',{id:10,sound:'dungeon_jadehoard',enemy:false,entry:true}],
 ['companion/pig/1',{id:11,sound:'dungeon_pathscroll',enemy:false,entry:true}],
 ['companion/tiger/0',{id:12,sound:'dungeon_tigerforce',enemy:false,entry:true}],
 ['companion/tiger/1',{id:13,sound:'dungeon_tigerfury',enemy:false,entry:true}],
 ['companion/tiger/2',{id:14,sound:'dungeon_tigersunder',enemy:true,entry:true}],
 ['companion/snake/0',{id:15,sound:'dungeon_fangvenom',enemy:true,entry:false}],
 ['companion/snake/1',{id:16,sound:'dungeon_moultslip',enemy:false,entry:true}],
 ['companion/snake/2',{id:17,sound:'dungeon_twinmiasma',enemy:true,entry:false}],
 ['companion/horse/0',{id:18,sound:'dungeon_voltshoe',enemy:false,entry:true}],
 ['companion/horse/1',{id:19,sound:'dungeon_stormcleave',enemy:false,entry:true}],
 ['companion/horse/2',{id:20,sound:'dungeon_firstgallop',enemy:false,entry:false}],
 ['companion/monkey/0',{id:21,sound:'dungeon_simianfocus',enemy:false,entry:true}],
 ['companion/monkey/1',{id:22,sound:'dungeon_giltpillar',enemy:false,entry:true}],
 ['companion/monkey/2',{id:23,sound:'dungeon_lotdraw',enemy:false,entry:false}],
 ['companion/dog/0',{id:24,sound:'dungeon_houndguard',enemy:false,entry:true}],
 ['companion/dog/1',{id:25,sound:'dungeon_lastember',enemy:false,entry:false}],
 ['companion/dog/2',{id:26,sound:'dungeon_thornreturn',enemy:true,entry:false}],
 ['companion/dog/3',{id:27,sound:'dungeon_softward',enemy:false,entry:true}],
 ['companion/dragon/0',{id:28,sound:'dungeon_prismcoil',enemy:false,entry:true}],
 ['companion/dragon/1',{id:29,sound:'dungeon_wyrmscale',enemy:false,entry:true}],
 ['companion/dragon/2',{id:30,sound:'dungeon_pierceheart',enemy:true,entry:true}],
 ['companion/dragon/3',{id:31,sound:'dungeon_jadeclutch',enemy:false,entry:true}]
]);
const petSkills=new Map([
 ['pet/drake_hatchling/0',{id:32,sound:'dungeon_cindersnap'}],
 ['pet/wyvern/0',{id:33,sound:'dungeon_wyrmjet'}],
 ['pet/wyvern/1',{id:34,sound:'dungeon_roarbreak'}],
 ['pet/elder_dragon/0',{id:35,sound:'dungeon_lavabreak'}],
 ['pet/elder_dragon/1',{id:36,sound:'dungeon_talonpress'}],
 ['pet/dragon_god/0',{id:37,sound:'dungeon_solarshower'}],
 ['pet/dragon_god/1',{id:38,sound:'dungeon_regalbind'}],
 ['pet/dragon_god/2',{id:39,sound:'dungeon_zenithvoid'}],
 ['pet/scout_drone/0',{id:40,sound:'dungeon_petirisray'}],
 ['pet/assault_mech/0',{id:41,sound:'dungeon_pettrijade'}],
 ['pet/assault_mech/1',{id:42,sound:'dungeon_dualsalvo'}],
 ['pet/fortress_golem/0',{id:43,sound:'dungeon_petfortressmortar'}],
 ['pet/fortress_golem/1',{id:44,sound:'dungeon_petfortresswall'}],
 ['pet/genesis_core/0',{id:45,sound:'dungeon_petgenesisorbit'}],
 ['pet/genesis_core/1',{id:46,sound:'dungeon_petgenesislotus'}],
 ['pet/genesis_core/2',{id:47,sound:'dungeon_petgenesisdawn'}],
 ['pet/void_gazer/0',{id:48,sound:'dungeon_petvoidpupil'}],
 ['pet/shadow_stalker/0',{id:49,sound:'dungeon_petstalkambush'}],
 ['pet/shadow_stalker/1',{id:50,sound:'dungeon_petstalksiphon'}],
 ['pet/abyss_lord/0',{id:51,sound:'dungeon_petabyssundertow'}],
 ['pet/abyss_lord/1',{id:52,sound:'dungeon_petabyssfetters'}],
 ['pet/chaos_singularity/0',{id:53,sound:'dungeon_petchaosripples'}],
 ['pet/chaos_singularity/1',{id:54,sound:'dungeon_petchaosprism'}],
 ['pet/chaos_singularity/2',{id:55,sound:'dungeon_petchaosimplosion'}]
]);
function trigger(member,key,event){
 const route=routes.get(key);
 if(!route||member.kind!=='companion'||!key.startsWith('companion/'+member.actor.id+'/'))return false;
 member.spiritArt=key;
 const now=(window.PixelBattleClock?.now()??performance.now());
 const casts=member.casts??=new Map();
 const prior=casts.get(key);
 if(prior&&route.entry)return true;
 // A critical poison hit emits both events in one action. Use the amplified art once.
 if(key==='companion/snake/0'){
  member.pendingPoison={key,route,now,event};
  return true;
 }
 if(key==='companion/snake/2')member.pendingPoison=null;
 start(member,casts,key,route,now,event);
 return true;
}
function start(member,casts,key,route,time,event){
 const target=event.targetIndex||0;
 const slot=Array.from(casts.values()).filter(p=>p.route.entry&&p.route.enemy===route.enemy).length;
 casts.set(key,{route,time,slot,target});
 member.start=time;member.skill=true;member.spiritArt=key;
 if(!event.silent)root.playSound?.(route.sound);
}
function draw(c,member,time,actors,height,w,h,anchors,ending){
 const casts=member.casts??=new Map();
 if(member.pendingPoison){
  const {key,route,now,event}=member.pendingPoison;
  member.pendingPoison=null;
  start(member,casts,key,route,now,event);
 }
 if(!ending&&time>=(member.nextBonus||0)){
  const prefix='companion/'+member.actor.id+'/';
  for(const [key,route] of routes){
   if(!route.entry||!key.startsWith(prefix)||casts.has(key))continue;
   start(member,casts,key,route,time,{});
   member.nextBonus=time+1320;
   break;
  }
  if(!member.nextBonus||time>=member.nextBonus)member.nextBonus=Infinity;
 }
 const unit=Math.min(height/102,w/340,h/220);
 if(!(unit>0))return;
 for(const [key,cast] of casts){
  const elapsed=(time-cast.time)/1000;
  const boon=key==='companion/monkey/2'&&root.PixelWorldBridge?.state?.()?.player?.companionBuffs?.find(b=>b.remainingTurns>0&&b.name.includes('隨機增益'));
  if(!boon&&!cast.route.entry&&elapsed>1.52){casts.delete(key);continue}
  const anchor=cast.target&&anchors[cast.target];
  const pos=cast.route.enemy?(anchor?{x:anchor.x*w,y:anchor.y*h}:actors.enemy):actors.player;
  c.save();c.translate(pos.x,pos.y-height*.5);c.scale(unit,unit);
  paint(c,cast.route.id,elapsed,cast.slot,boon?.stat);
  c.restore();
 }
}
const palette=[
 ['#fffada','#fade79','#21454c'],['#fff3ac','#ff703b','#a82926'],['#fff3ff','#b183f9','#422455'],
 ['#fffccf','#ff9964','#155657'],['#fff4bf','#ffa360','#573b3b'],['#f2ffff','#86f3ff','#23417e'],
 ['#fff4c4','#ffbf57','#5e3747'],['#fff8e4','#a7a1ff','#442875'],['#f3fffe','#82e9ff','#236665']
];
function drawPet(c,clip,t,pos,height,w,h){
 const unit=Math.min(height/102,w/350,h/240);
 if(!(unit>0))return;
 const anchor=clip.member.anchor;
 const x=pos.x,y=pos.y-height*.5;
 const sx=anchor?(anchor.x+anchor.size*.29-x)/unit:-170;
 const sy=anchor?(anchor.y-anchor.size*.56-y)/unit:0;
 c.save();c.translate(x,y);
 c.scale(unit,unit);
 paint(c,clip.petSkill.id,t,0,null,sx,sy);
 c.restore();
}
function paint(c,id,t,slot,stat,sx=-180,sy=0){
 if(root.PixelForge?.companion?.(c,id,t,stat,sx,sy))return; // 像素版隨從技與寵物技
 const a=t-.61,S=root.PixelSpiritArt.smoothStep;
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI;
 const [light,ink,deep]=palette[[6,2,5,1,8,5,0,6,6,4,8,6,4,1,4,0,8,2,5,6,5,1,6,0,5,1,6,8,0,6,5,8,4,1,0,1,4,6,7,2,8,5,4,6,0,5,8,0,2,7,1,2,4,7,5,2][id]];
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
 function ripple(x,y,r,w=1,col=light){
  oval(x,y,r,r*.21,null,col,w);
  brush(u=>[x+r*cos(PI*u),y+r*.21*sin(PI*u)],w*1.45,white);
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 const gold='#ffda87',steel='#192438',ruby='#ff6545',jade='#69ffca',cream='#fff2cd';
 const p=S((a+.43)/.43),r=S(a/.26),lift=13*r,night='#181933';
 const boon={atk:'攻',def:'防',crit:'暴',regen:'癒'}[stat];
 const flash=exp(-abs(a)*14);
 const marks=['暴','閃','防','元','閃','','','','準','穿','石','歷','攻','烈','破','','閃','','暴','烈','','暴','攻',boon,'防','','','減','元','減','真','石'];
 function star(x,y,s,col=light){
  at(x,y,0,s,()=>path('M0 -25L4 -5L21 0L4 4L0 23L-5 5L-21 0L-4 -5Z',white,col,1.6));
 }
 function heal(x,y,s){
  at(x,y,0,s,()=>path('M-5 -15H5V-5H15V5H5V15H-5V5H-15V-5H-5Z',jade,white,1.5));
 }

 if(marks[id]&&a>0)fade(S(a/.3),()=>at(46-slot*29,-54+1.7*sin(5*t),0,1,()=>{
  path('M0 -16L16 0L0 16L-16 0Z',night,ink,1.5);
  c.textAlign='center';c.fillStyle=light;c.font='bold 15px serif';c.fillText(marks[id],0,5);
 }));
 if(id>=43){
  const held=[44,46,52,54].includes(id);
  const trail=1-S((a-.33)/.34);
  const violet='#ba89ff',blood='#ff405e';
  function orb(x,y,size,col){
   mist(x,y,2.6*size,col+'ac');
   oval(x,y,size,size,col,cream,1.4);oval(x-.26*size,y-.3*size,.34*size,.28*size,white);
  }
  function returnFlow(start,bend,duration=.41){
   const q=S((a-start)/duration);
   if(q<=0||q>=1)return;
   const f=u=>[sx*u,5*(1-u)+sin(PI*u)*bend+sy*u];
   silk(f,3,max(0,q-.28),q,blood);orb(...f(q),4,blood);
  }
  function splinters(n,radius,col){
   for(let j=0;j<n;j++){
    const b=j*T/n-.26,h=radius*(.8+.16*sin(j*19));
    at(h*cos(b),h*sin(b),b,.55+.3*cos(4*j),()=>path('M-12 0L4 -4L17 0L2 4Z',col,white,1.3));
   }
  }
  function armor(x,y,turn){
   at(x,y,turn,1,()=>path('M-7 -38L9 -24L5 -8L-4 0L7 6L10 25L-6 36L-10 12L-2 6L-10 -8Z',steel,cream,1.8));
  }
  fade(S((a+.5)/.14)*(held?1-S((a-.45)/.22):trail),()=>{
   if(held)c.globalAlpha*=1-.46*S((a-.3)/.37);
   if(id===43){
    const q=S((a+.33)/.33),kick=sin(q*PI);
    at(sx+11-12*kick,sy,-.36,p+.48*(1-p),()=>{
     path('M-18 -12H15L21 -17H30V17H21L15 12H-18Z',steel,gold,2);
     path('M-6 -12V12M6 -12V12',null,ruby,3);
    });
    const f=u=>[(sx+30)*(1-u)+4*u,(sy-8)*(1-u)-43*sin(u*PI)+5*u];
    silk(f,6,max(0,q-.65),q,ruby);
    armor(8+28*r,-25*r,.74*r);if(q>0)orb(...f(q),12*(1-.88*r),ruby);
    if(a>=0){star(0,0,.7+flash);splinters(10,25+r*56,gold)}
   }else if(id===44){
    ripple(0,46,59*p,2,gold);
    pair(()=>at(49*(1-p),32*(1-p),0,p,()=>{
     path('M0 -50L25 -43L48 -25L41 22L0 52Z',wash(-50,102,'#5c3e31','#152b3ceb','#66442a'),gold,2);
     path('M7 -33L34 -21L29 13L7 30M17 -25V18',null,'#cda463',3);
     for(let j=0;j<3;j++)oval(40-j*2,-18+j*16,2.6,2.6,gold);
    }));
    at(0,0,.785*(1-r),p,()=>{
     path('M0 -22L22 0L0 22L-22 0Z',steel,cream,2);
     path('M-6 -2V-7A6 6 0 0 1 6 -7V-2M-9 -2H9V10H-9Z',gold,gold,2);
    });
   }else if(id===45){
    const q=S((a+.35)/.35);
    for(let k of [-1,1]){
     const f=u=>[sx*(1-u)+u,sy*(1-u)+k*35*sin(PI*u)*cos(6*u)];
     silk(f,4,0,q,k>0?ink:violet);
     orb(...f(q),7+6*q,ink);
    }
    armor(16+44*r,15*r,-.88*r);
    at(sx*(1-q)+q,sy*(1-q),.56,1,()=>oval(0,0,8+21*r,28+32*r,null,white,2));
    star(0,0,flash*1.42);
   }else if(id===46){
    const breathe=1+.024*sin(6*t);
    at(0,4,0,p*breathe,()=>{
     const g=c.createRadialGradient(0,0,15,0,0,61);
     g.addColorStop(0,'#34988d00');g.addColorStop(.84,'#67ffc82a');g.addColorStop(1,'#bdfffaba');
     oval(0,-6,58,61,g,jade,1.7);
     for(let j=-2;j<=2;j++)at(0,48,j*(.28+.34*p),1,()=>{
      path('M0 0Q-28 -20 0 -55Q26 -18 0 0Z',wash(-55,55,'#d5ffe9ac','#22c5bf85','#133e68'),cream,1.4);
      path('M0 -43V-6',null,jade,1.6);
     });
     star(0,-66,.42+.16*sin(t*6),jade);
    });
   }else if(id===47){
    const q=S((a+.19)/.21);
    silk(u=>[sx*(1-u),sy*(1-u)-87*u-11*sin(PI*u)],2,0,p);
    at(0,-78,0,p,()=>{
     for(let j=0;j<8;j++)at(0,0,T*j/8+t,1,()=>path('M4 -8L20 -29L22 -10L8 -1Z',deep,gold,1.8));
     oval(0,0,15,15,cream,white,2);
    });
    at(0,-74,0,q,()=>{
     path('M-5 0L-32 119H32L5 0Z',wash(0,120,'#fffce8','#ffdc6bbb','#ff9e2644'),gold,2);
     path('M-3 0L-8 119H8L3 0Z',white);ripple(0,118,66,3);
    });
    if(a>=0)pair(()=>armor(25+42*r,14*r,.55*r));
   }else if(id===48){
    at(sx*.6,sy*.6-26,-.14,p,()=>{
     path('M-52 0Q0 -59 52 0Q0 54 -52 0Z',night,violet,2);
     path('M-56 -5L-21 -33L-7 -29L0 -44L8 -29L23 -34L56 -5Q0 -52 -56 -5Z',deep,light);
     oval(0,0,18,21,violet,cream,1.7);
     oval(0,0,7-4*p,20,night);oval(5,-7,3,4,white);
    });
    for(let j=-1;j<=1;j++)silk(u=>[sx*.6*(1-u)+3*u,(sy*.6-26)*(1-u)+u*(3+17*j)],1.5,0,p,violet);
    at(0,1,0,p,()=>path('M0 -27Q-23 0 0 27Q23 0 0 -27Z','#311537ac',violet,2));
    returnFlow(.05,-19);
   }else if(id===49){
    silk(u=>[sx*(1-u)+44*u,(sy+23)*(1-u)+23*u+23*sin(PI*u)],7,0,p,night);
    at(53,3-31*p,-.12,p,()=>{
     path('M-28 -26L-5 -15L10 -18L24 -38L21 -7Q35 14 4 32L-29 46L-15 20L-29 7L-16 -3Z',night,violet,1.5);
     pair(()=>path('M4 3L17 -3L9 7Z',ruby));
    });
    for(let j=0;j<3;j++)silk(u=>[44-99*u+j*7,-50+u*89+j*8-12*sin(u*PI)],3,0,S((a+.17-j*.045)/.19),violet);
    silk(u=>[39-82*u,36-86*u],4,0,S((a+.03)/.15),ruby);
   }else if(id===50){
    for(let k of [-1,1]){
     const f=u=>[sx*u,(1-u)+18*k*sin(u*PI)*cos(8*u-9*t)+sy*u];
     silk(f,2.6,0,p,k===1?blood:violet);
     for(let j=0;j<3;j++)orb(...f(((t*1.4+j/3)%1)*p),5,blood);
    }
    at(sx,sy,0,p,()=>{
     path('M0 -25Q-4 -14 -12 -5C-26 16 23 20 13 -4Z',blood,cream,2);
     path('M-20 2Q-17 23 0 28Q17 23 20 2L10 12L0 18L-10 12Z',gold,cream);
     path('M-6 -2H6M0 -8V4',null,white,2);
    });
   }else if(id===51){
    at(sx*(1-p)+13*p+45*r,sy*(1-p)+9*p,0,.45+.62*p,()=>{
     path('M-111 26Q-62 25 -39 -21C-22 -61 22 -52 32 -23Q2 -39 1 -10Q0 16 40 27Q-11 46 -111 26Z',wash(-53,90,violet,deep,night),ink,2);
     path('M-72 23Q-33 4 -27 -24Q-16 -48 7 -38Q-14 -41 -21 -18Q-24 9 -4 21L-29 14L-22 24Z',ink);
     for(let j=0;j<4;j++)oval(11+j*8,-42+4*j*j,3,2,cream);
    });
    returnFlow(.02,38);
   }else if(id===52){
    for(let k of [-1,1])for(let j of [-1,1]){
     for(let z=1;z<=6;z++)at(k*(12+z*10),j*(7+z*8),j*k*.69,p,()=>{
      oval(0,0,9,z%2?3:5,night,gold,1.6);
     });
    }
    at(0,-48*(1-p),0,p,()=>{
     for(let j=-2;j<=2;j++)at(j*18,1,0,1,()=>path('M0 -57L5 -43L3 39L0 48L-3 39L-5 -43Z',steel,gold,1.5));
     path('M-47 -36H47V-28H-47ZM-47 32H47V40H-47Z',deep,gold,1.5);
     at(0,0,-.1,1,()=>{
      path('M-12 -22H12V23L0 18L-12 23Z',gold,white);
      c.font='bold 20px serif';c.fillStyle='#992414';c.textAlign='center';c.fillText('封',0,6);
     });
    });
   }else if(id===53){
    silk(u=>[sx*(1-u)-6*u,sy*(1-u)+26*u-12*sin(T*u)],2.5,0,p,violet);
    for(let j=0;j<3;j++){
     const q=S((a+.48-.16*j)/.63),radius=8+86*q;
     const f=u=>{
      const b=u*T+t*3+j*2.09,d=radius*(1+.16*sin(3*b-t*8));
      return [cos(b)*d,25-22*(1-q)+.19*d*sin(b)-14*cos(b+2*q)];
     };
     fade(1-S((a-.12-.08*j)/.25),()=>{
      silk(f,2.5,0,1,j===1?cream:violet);
      orb(...f(.64),4,ink);
     });
    }
    for(let j=0;j<3;j++){
     const b=T*j/3;
     silk(u=>[(16+38*u)*sin(b+u*2+5*t),28-80*u+10*cos(b+2*u+5*t)],3,0,p,ink);
    }
    returnFlow(.03,-47);
   }else if(id===54){
    c.translate(0,-9);c.scale(.92,.92);
    for(let k of [-1,1])at(0,k*57*(1-p),0,p,()=>{
     c.scale(1,k);
     for(let j=0;j<4;j++){
      const f=b=>[48*cos(b),15*sin(b)],b=t*.92+j*PI/2;
      const [x,y]=f(b),[x2,y2]=f(b+PI/2);
      path('M0 -69L'+x+' '+y+'L'+x2+' '+y2+'Z',j%2?'#6833cd42':'#54dcff38',ink,1.6);
     }
     star(0,-69,.4);
    });
    oval(0,0,53,17,null,white,1.6);
    pair(()=>path('M49 0L55 -9L61 0L55 9Z',ink,white));
   }else if(id===55){
    c.translate(0,-12);c.scale(.9,.9);
    const q=S((a+.06)/.16);
    for(let j=0;j<9;j++){
     const b=T*j/9+4*p+q,d=(70-24*p+7*sin(j*13))*(1-q);
     silk(u=>[d*(1+u*.33)*cos(b-u),d*(1+u*.33)*sin(b-u)],1.8,0,1,violet);
     at(d*cos(b),d*sin(b),b,1-q,()=>{
      if(j%3)path('M-6 -9L10 -5L8 7L-3 10L-10 1Z',steel,ink,1.8);
      else path('M-6 -12H6V10L0 6L-6 10ZM-3 -6H3M0 -6V4',gold,cream);
     });
    }
    const z=1-q+.47*r;
    at(0,0,-.34,z,()=>{
     mist(0,0,60,'#ad2fffab');
     for(let j=0;j<7;j++)at(0,0,j*T/7+t*.66,1,()=>{
      const h=53+16*cos(j*7.8);
      path('M0 0L-16 -22L-9 -30L-13 -'+h+'L1 -36L14 -31L9 -12Z',j%2?deep:night,violet,1.3);
      path('M0 0L-6 -23L-1 -20L-10 -42L4 -26L0 -28L9 -14Z',j%2?ruby:ink);
     });
     path('M0 -35L11 -11L29 -5L10 8L2 36L-9 10L-27 5L-14 -13Z','#100b1b',cream,1.3);
    });
    star(0,0,.98*exp(-abs(a-.061)*37));returnFlow(.095,21,.29);
   }
  });
  c.restore();return;
 }
 if(a<-.5||a>.91){c.restore();return}
 fade(S((a+.5)/.13)*(1-S((a-.33)/.58)),()=>{
  const X=-177+151*p,Y=-31*sin(p*PI);
  function glyph(x,y,str,size,col){
   c.font='bold '+size+'px serif';c.textAlign='center';c.fillStyle=col;c.fillText(str,x,y);
  }
  function drop(x,y,z,col){
   at(x,y,0,z,()=>{
    path('M0 -23C-2 -10 -14 -3 -11 5C-7 20 10 15 11 4Q12 -2 0 -23Z',col,white,1.6);
    oval(-5,3,2,4,white);
   });
  }
  function arrow(x,y,z,col,dir){
   at(x,y,0,z,()=>{
    c.scale(dir,1);
    path('M0 0L-21 -10L-17 -3L-60 -2L-70 -7L-65 0L-70 7L-60 2L-17 3L-21 10Z',col,cream,1.3);
   });
  }
  function flame(x,y,z,rot=0,edge=ruby){
   at(x,y,rot,z,()=>{
    path('M0 0Q-23 -4 -15 -32L-8 -19Q-14 -35 5 -55Q1 -41 13 -30L18 -37Q21 -4 0 0Z',wash(-54,53,edge,gold,edge),cream,1.3);
    path('M0 -2Q-10 -9 2 -29Q1 -20 8 -16Q12 -7 0 -2Z',white);
   });
  }
  function shards(x,y,n,size,col=gold){
   for(let j=0;j<n;j++){
    const b=T*j/n+.15,z=size*(.69+.24*cos(17*j));
    at(x+z*cos(b),y+z*sin(b),b,.55+.23*sin(j*5),()=>path('M-8 0L2 -3L18 0L1 3Z',col,cream));
   }
  }
  if(id===0){
   for(const k of [-1,1])for(let j=0;j<3;j++){
    silk(u=>[-172+161*u,k*(11+j*9)*sin(u*PI)+11*(1-u)],2,0,p);
   }
   at(X+13,Y,-.62,1,()=>{
    path('M-10 37L-2 17L-14 10L-4 8L1 -39L7 9L17 13L3 18Z',steel,gold,2);
    path('M0 11L2 -33L5 10Z',white);
    star(3,-28,.7+r*.44,ruby);
   });
  }else if(id===1){
   for(const k of [-1,1])at(k*(68-29*p),-6-15*r,k*.25,.94,()=>{
    c.scale(-k,1);
    silk(u=>[-14-43*u,12+21*sin(6*u+2*t)],2.3);
    path('M-25 10Q-23 -13 -6 -10Q-19 -31 0 -24Q12 -32 12 -14L26 6L9 11Z',deep,ink,1.8);
    oval(7,-6,3,4,white);
    path('M-56 2H-29M-47 -8H-22',null,light,2);
   });
  }else if(id===2){
   at(X-20,3,0,.43+.48*p,()=>{
    pair(()=>path('M12 -9Q46 -7 54 -42Q53 -3 18 6Z',cream,gold));
    path('M0 -40L32 -21L29 17L0 42L-28 17L-32 -21Z',wash(-40,80,ink,steel,deep),gold,2);
    path('M0 -29L21 -15L18 13L0 29L-18 13L-21 -15Z',steel,white);
    path('M-18 -8L-7 1L-4 17H4L7 1L18 -8L8 -5L0 -12L-8 -5Z',gold,cream);
    for(let j=0;j<6;j++)oval(26*cos(j*PI/3),29*sin(j*PI/3),2,2,gold);
   });
  }else if(id===3){
   at(0,13-lift,0,.57+.43*p,()=>{
    pair(()=>path('M4 4Q39 13 53 -28Q53 19 6 20Z',gold,cream,1.7));
    oval(0,0,19,19,wash(-18,36,light,ruby,deep),gold,2);star(4,-4,.47);
    const w=34+33*p;
    path('M-'+w+' 26H'+w+'V35H-'+w+'Z',deep,gold,1.4);
    path('M-31 30H31',null,ruby,6);
    pair(()=>{for(let j=0;j<4;j++)if(p>.18*j)path('M'+(35+j*8)+' 30h5',null,jade,5)});
   });
  }else if(id===4){
   for(let j=0;j<3;j++){
    const u=S((a+.48-j*.14)/.198);
    if(u)at(-127+j*48,21-j*26-9*u,.65,u,()=>{
     oval(0,0,10,13,deep,jade);
     for(let k=-1;k<=1;k++)oval(k*9,-14+3*abs(k),4,6,light,ink);
     silk(v=>[-23*v,9+31*v],2);
    });
   }
   at(-20,-28-19*p,.41,p,()=>pair(()=>oval(8,-8,6,21,light,jade,1.6,.37)));
  }else if(id===5){
   at(-35,-31,0,.48+.52*p,()=>{
    path('M-16 -30A31 31 0 1 0 30 6Q-18 33 -16 -30Z',gold,white);
    star(9,-12,.46);
   });
   const drop=-42+64*p;
   path('M-10 '+(drop-27)+'q23 34 0 34q-23 0 0 -34Z',ink,white);
   fade(p,()=>{ripple(-10,29,26+29*r,1.4,jade);heal(-9,14-33*r,.78+r*.35)});
  }else if(id===6){
   for(const k of [-1,1])at(k*34,9,0,.48+.52*p,()=>{
    c.scale(k,1);
    const horn=u=>[-10+(34-27*u)*cos(u*8),-7+(33-26*u)*sin(u*8)];
    brush(horn,7,deep);silk(horn,4,0,1,gold);
    path('M-10 -22Q-17 -47 8 -52Q8 -30 -10 -22Z',jade,white);
   });
   for(let j=-1;j<=1;j++)heal(24*j,6+abs(j)*18-32*r,.74-.31*abs(j));
  }else if(id===7){
   at(-53,9,0,1,()=>{
    path('M0 21V-62',null,gold,3);
    path('M0 -57L-24 -48L-21 -12L0 -23Z',deep,gold);
    heal(-11,-36,.43);
   });
   at(-15,32-21*p,0,.43+.48*p,()=>{
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>path('M0 0Q-22 -23 0 -39Q22 -23 0 0Z',wash(-39,39,white,gold,deep),light));
    oval(0,0,18,18,deep,gold);heal(0,0,.96);
    pair(()=>path('M0 18Q34 49 54 6Q30 28 13 11Z',cream,gold));
   });
  }else if(id===8){
   at(36,-16,0,1,()=>{
    pair(()=>path('M17 2L53 -21L43 -6L50 -7L31 8L19 9Z',gold,cream));
    oval(0,0,33-11*p,33-11*p,null,gold,1.6);
    for(let j=0;j<4;j++)at(0,0,j*PI/2,1,()=>path('M0 -36V-16',null,light,2));
    path('M-20 0Q0 -25 20 0Q0 25 -20 0Z',deep,gold);
    oval(0,0,8,10,ink,white);oval(0,0,3,9,steel);
   });
  }else if(id===9){
   at(-27,0,0,1,()=>{
    path('M-21 -28L0 -37L21 -28V12L0 36L-21 12Z',night,ink,2);
    path('M-14 -23L0 -28L14 -23V8L0 27L-14 8Z',deep,gold);
   });
   at(-147+178*p,-4,-.23,1,()=>{
    silk(u=>[-131*u,0],4,0,1,gold);
    path('M-93 0L-112 -13L-82 -11L-70 -4L-76 -11L-50 -2L10 0L-50 3L-88 13L-81 6L-108 12Z',gold,light);
    path('M-15 -9L11 0L-15 9L-8 0Z',white,gold);
   });
  }else if(id===10){
   at(-51,12,0,.93,()=>{
    path('M-14 -17L-25 -34H22L13 -16Q59 37 0 36Q-57 36 -14 -17Z',wash(-29,65,ink,deep),gold,2);
    path('M-21 -19H22M-18 -14H19',null,gold,3);
    path('M-12 8L0 -4L12 8L0 24Z',jade,white);
    for(let j=-2;j<=2;j++){
     const r=S((a+.5-(j+2)*.075)/.48);
     fade(1-S((r-.94)/.06),()=>at(j*23*(1-r),-74+60*r+12*cos(4*j),r*2,1,()=>{
      path('M0 -14L10 -2L0 13L-11 -3Z',jade,light);
      path('M0 -13V12L-10 -2Z',deep);
     }));
    }
   });
  }else if(id===11){
   at(-55,4,0,.89,()=>{
    for(let j=-4;j<=4;j++)at(j*11*p,0,0,1,()=>{
     path('M-5 -30H5V30H-5Z',j%2?gold:cream,deep);
     path('M-5 -23H5M-5 23H5',null,deep,2);
    });
    for(let j=0;j<4;j++)if(p>.2*j)path('M'+(-32+j*18)+' 16v-'+(10+8*j),null,deep,9);
    path('M-32 0L30 -28L17 -28M30 -28L27 -16',null,ruby,3);
    star(30,-28,.5);
   });
  }else if(id===12){
   at(-46,13-12*p,0,.6+.4*p,()=>{
    path('M0 -32Q-27 -43 -58 -22L-41 -15L-51 -7L-24 -6L-9 4Z',ink,gold);
    for(let j=0;j<3;j++)path('M'+(-20-j*12)+' -30l5 17l5 -16Z',steel);
    path('M-4 41V21L-17 14H-6L0 -54L7 13L18 14L4 21V41Z',cream,gold,1.8);
    path('M0 -49V15L6 13Z',deep);
    pair(()=>path('M12 -27L23 -38L34 -27M12 -15L23 -26L34 -15',null,light,2));
   });
  }else if(id===13){
   at(-36,0,0,.58+.36*p,()=>{
    pair(()=>path('M14 -33L43 -22Q41 17 13 33Q28 -4 14 -33Z',wash(-30,60,gold,white,ink),gold,2));
    for(let j=0;j<8;j++)at(0,0,PI*j/4,.65+.65*r,()=>path('M-5 -9L0 -47L6 -10Z',ruby,gold));
    star(0,0,1.24,ink);
   });
  }else if(id===14){
   pair(()=>at(4+18*r,7*r,.39*r,1,()=>{
    path('M0 -31L21 -24L30 -9L23 19L0 36L7 15L-1 4L6 -9Z',night,gold,2);
    path('M11 -19L21 -11L15 19',null,ink);
   }));
   for(let j=-1;j<=1;j++)silk(u=>[-41+19*j+65*u,-49+89*u],4.8,0,p,ruby);
   fade(p,()=>path('M34 -15H48V8H58L41 28L24 8H34Z',ruby,white,1.6));
  }else if(id===15){
   at(0,-102+53*p-14*r,0,.74+p*.26,()=>{
    pair(()=>{
     path('M6 -13Q6 21 17 36Q16 10 35 -10L27 -18Z',wash(-18,54,cream,jade,'#2b9754'),white,2);
     path('M30 -17Q9 -20 1 -9',null,'#338e47',5);
    });
   });
   drop(0,-65+91*S((a+.16)/.24),.88,'#84dc23');
   for(let j=0;j<7;j++)oval((j-3)*14*r,38-24*sin(PI*r)-9*cos(j*3)*r,3*r,6*r,'#bbfe59',jade,1,(j-3)*.24);
   oval(0,43,48*r,8*r,'#85e82277',jade);
  }else if(id===16){
   const track=u=>[42*sin(u*7-1),54-u*128];
   silk(track,13,0,p,jade);
   for(let j=0;j<14*p;j++){
    const [x,y]=track(j/14);
    at(x,y,.74*cos(j*.5),1,()=>path('M-7 0L0 -6L7 0L0 6Z',deep,light));
   }
   at(...track(p),-.45,1,()=>{
    path('M0 -19L13 -7L7 9L-7 9L-13 -7Z',deep,jade,2);
    pair(()=>oval(6,-6,2,3,gold));
   });
   arrow(96-202*S((a+.13)/.26),3,.83,steel,-1);
  }else if(id===17){
   pair(()=>drop(51*(1-p),-61+54*p,.87*(1-r),ink));
   at(0,-7-13*r,0,p*.9+.4*r,()=>{
    path('M0 30Q-37 27 -29 -11L-19 0Q-21 -27 -6 -38L-7 -17L8 -48Q21 -37 19 -8L29 -19Q39 23 0 30Z',wash(-38,66,ink,deep),light,1.7);
    glyph(0,13,'×2',25,white);
   });
  }else if(id===18){
   at(0,-47,-.82*(1-p),.36+.69*p,()=>{
    path('M-35 13C-62 -69 62 -69 35 13L20 11C46 -48 -46 -48 -20 11Z',gold,cream,2);
    pair(()=>{
     for(let j=0;j<3;j++)oval(31-j*j*3,-3-j*12,2.6,3,steel);
     path('M76 26L45 -12L52 8L26 5L35 16L3 7',null,ink,3);
    });
    star(0,5,.36+p*.53+.36*flash);
   });
  }else if(id===19){
   pair(()=>at(18*r,15+6*r,.42*r,p,()=>{
    path('M0 -26L23 -13L29 9L0 29L9 7L-4 -2L6 -10Z','#c12b27',gold,2);
    path('M0 29L23 -13L9 7Z',ruby);
    for(let j=0;j<3;j++)at(29+21*r,j*22-17,j-.9,r,()=>path('M0 0L28 -7L11 2L19 3L0 7Z',gold,white));
   }));
   at(0,14-99*(1-p),0,1,()=>path('M14 -114L-24 -48L-3 -51L-16 -18L-4 -22L-11 23L24 -41L8 -35L32 -71L7 -66Z',gold,white,2));
   star(-7,12,flash);
  }else if(id===20){
   for(let j=0;j<3;j++)at(-153+48*j,33-12*j,-.78,S((a+.48-j*.15)/.1),()=>{
    path('M-7 7C-19 -16 19 -16 7 7L3 4Q7 -11 -3 -4L-3 5Z',ink,white);
   });
   at(0,11,-.19,.01+S((a+.14)/.14)*(1+.4*flash),()=>{
    path('M-23 -26H23V26H-23Z','#ac231b',cream,3);
    path('M-19 -22H19V22H-19Z',null,gold);
    glyph(0,12,'壹',34,cream);
   });
  }else if(id===21){
   pair(()=>at(25+35*(1-p),-49,0,1,()=>{
    c.scale(1,.1+.9*p);
    path('M-23 6Q0 -9 36 -21Q23 12 -23 6Z',night,ruby,3);
    path('M-12 3L23 -11Q9 8 -12 3Z',gold);
    star(3,0,.34+.34*flash);
    path('M-21 -1Q25 -28 38 -32L25 -22L51 -27Q16 -19 -21 -1Z',ruby,gold);
   }));
  }else if(id===22){
   at(-12,-10,.42+.44*(1-p),1,()=>{
    const h=15+54*p;
    path('M-6 -'+h+'H6V'+h+'H-6Z','#b12021',gold,2);
    for(const k of [-1,1])at(0,k*h,0,k,()=>{
     path('M-8 -16H8V4H-8Z',gold,cream,2);
     path('M-8 -9H8M-8 -4H8',null,'#ab5913',2);
    });
    at(0,-h+18,0,1,()=>path('M0 0Q-25 -13 -69 10L-47 9L-52 17Q-24 3 0 6Z','#d93420',gold));
   });
  }else if(id===23){
   for(const k of [-1,1,0]){
    const w=k*2.094+6.283*p,b=k===0;
    at(55*sin(w),-39+17*cos(w)+(b?36*r:0),k*.39,b?1+.32*r:1-.35*r,()=>{
     path('M-13 -25H13V25L0 19L-13 25Z',b?gold:deep,cream,1.6);
     glyph(0,5,b?(boon||'益'):k<0?(boon==='防'?'攻':'防'):(boon==='暴'?'癒':'暴'),19,b?'#992716':white);
     path('M-9 -15H9M-6 12H6',null,b?ruby:gold,2);
    });
   }
  }else if(id===24){
   at(0,8,0,p,()=>{
    path('M0 -39L44 -25Q49 20 0 50Q-49 20 -44 -25Z',wash(-39,89,deep,steel),gold,3);
    pair(()=>at(18*(1-p),0,0,1,()=>{
     path('M0 -24L14 -21L34 -43L31 -6L17 19L0 27Z',steel,ink,2);
     path('M6 -4L24 -12L13 0Z',gold);
    }));
    path('M-6 2H6L16 14L0 23L-16 14Z',cream);
    path('M-7 7H7L0 14Z',night);
   });
  }else if(id===25){
   at(0,22,0,1,()=>{
    path('M-32 0Q0 34 32 0L12 1L0 -5L-16 2ZM0 12L13 24H-13Z',deep,gold,2);
    const z=1-S((a+.41)/.23)+1.32*S((a+.06)/.19);
    mist(0,-24,z*42+.01,'#ff633855');
    at(0,-3,0,z,()=>{
     path('M0 0Q-21 -5 -10 -31L-6 -20Q4 -31 -1 -50Q20 -29 14 -10Q9 0 0 0Z',ruby,gold,2);
     drop(1,-13,.54,gold);
    });
    if(r>.1)glyph(0,-52-18*r,'1 HP',21,white);
   });
  }else if(id===26){
   const q=S((a+.26)/.26);
   at(-156,0,0,S((a+.45)/.13),()=>path('M-11 -47Q28 0 -11 47L-2 0Z',deep,ink,2));
   if(a<-.26)arrow(-150*S((a+.49)/.23),-11,.9,ink,-1);
   else{
    silk(u=>[-148+149*u,-11+31*sin(u*PI)],5,0,q,ruby);
    arrow(-148+149*q,-11+31*sin(q*PI),1.12,ruby,1);
    star(-149,-11,1-q);star(0,-11,flash);
   }
  }else if(id===27){
   const q=S((a+.41)/.54);
   for(let j=0;j<3;j++)at(65-j*21,0,0,1,()=>{
    const hit=exp(-abs(a+.275-j*.137)*19);
    path('M-17 -50Q20 0 -17 50Q8 0 -17 -50Z',hit>.42?white:deep,ink,2);
    star(6,0,.74*hit);
   });
   arrow(123-113*q,0,1.2*(1-q),ruby,-1);
  }else if(id===28){
   const turn=p*4+r*.45;
   silk(u=>[55*sin(10*u-turn),48-116*u],5,0,p,gold);
   at(0,-10,turn,1,()=>{
    for(let j=0;j<5;j++)at(0,0,j*T/5,p,()=>{
     const color=[ruby,jade,'#65baff',gold,'#cd8cff'][j];
     path('M0 -56L33 44',null,cream,1.2);
     mist(0,-56,24,color+'ac');oval(0,-56,9,9,color,white,2);oval(-3,-59,3,3,white);
    });
   });
   star(0,-10,.4+.5*flash);
  }else if(id===29){
   for(let j=0;j<3;j++)for(let k=j-2;k<=2-j;k+=2){
    at(k*19,22-j*20+30*(1-p),k*.16,p,()=>{
     path('M-20 -12Q0 -28 20 -12Q20 10 0 25Q-20 10 -20 -12Z',wash(-19,44,'#571b28',ruby,'#862735'),gold,2);
     path('M-15 -4L0 18L15 -4L0 11Z',cream);
    });
   }
   pair(()=>silk(u=>[5+77*u,-25-26*u+49*u*u],3,r*.68,p));
  }else if(id===30){
   for(let j=0;j<2;j++)at(-56+j*28,0,0,1,()=>{
    path('M-9 -40Q14 -12 6 -6L-9 0L6 6Q10 19 -9 40Q-2 0 -9 -40Z',deep,ink,2);
   });
   silk(u=>[-183+239*u,12-19*u],6,0,p);
   at(-175+207*p+31*r,-4,-.1,1,()=>path('M-74 -6L-39 -10L9 0L-39 10L-74 6L-52 0Z',white,gold,2));
   star(0,0,p*.7+flash*.47);shards(0,0,6,18+40*r,ink);
  }else if(id===31){
   pair(()=>at(0,36,0,p,()=>{
    path('M-3 8Q41 7 50 -27L34 -14L33 -31L24 -12L18 -23L10 -9L-3 -5Z','#b84822',gold,2);
    path('M50 -27Q49 -40 38 -46L42 -20M33 -31L22 -40L27 -19',cream,gold);
   }));
   for(let j=0;j<5;j++)star(54*cos(3*j)*(1-p),29-52*p+j*5,.23);
   at(0,22-24*p-15*r,.1,p,()=>{
    path('M0 -37L23 -14L15 14L0 27L-20 12L-25 -10Z',wash(-37,64,cream,jade,'#008076'),white,2);
    path('M0 -37L-9 -9L0 27L10 -11ZM-25 -10L10 -11L23 -14',null,white,1.6);
    star(14,-20,.46);
   });
  }else if(id===32){
   const hop=u=>[sx*(1-u),sy*(1-u)+8*u-31*sin(PI*u)];
   silk(hop,2,max(0,p-.31),p,ruby);
   flame(...hop(p),.42+.17*flash,1.32);
   if(a>0)shards(0,5,7,13+40*r,ruby);
  }else if(id===33){
   for(const k of [-1,1,0])silk(u=>[sx*(1-u)+28*u,sy*(1-u)+8*u+u*(34*k+8*sin(9*u-21*t))],k?12:19,0,p,ruby);
   for(let j=0;j<4;j++)flame(sx*(1-p)+11*p,sy*(1-p)+27-j*14,.75+.16*sin(25*t+j),1.1+j*.19);
  }else if(id===34){
   for(let j=0;j<3;j++){
    const q=S((a+.42-j*.117)/.36);
    at(sx*(1-q)+29*q-j*22,sy*(1-q),0,q,()=>{
     path('M-16 -64Q60 0 -16 64Q33 0 -16 -64Z',gold,white,1.8);
    });
   }
   at(8,16+r*17,-.6-r*.5,1,()=>path('M-3 23V9L-17 5L-4 1V-12L5 -7V1L16 6L3 10V23Z',deep,cream,2));
   at(1+24*r,-9-29*r,-.6+1.4*r,1,()=>path('M-5 11V-12L0 -25L6 -13V16Z',steel,white,2));
  }else if(id===35){
   oval(0,43,99*p,16*p,'#ad241b',gold,2);
   for(let j=-3;j<=3;j++){
    const q=S((a+.17-.051*abs(j))/.24);
    flame(26*j,46+6*cos(j*3),q*(1.12+.4*cos(j*4+12*t)),j*.136);
   }
   silk(u=>[-99+198*u,48+5*sin(u*18+18*t)],4,0,p,gold);
  }else if(id===36){
   pair(()=>at(13*r,14+14*r,.47*r,1,()=>{
    path('M0 -29L32 -19Q31 15 0 32L7 6L0 -5L6 -15Z',steel,gold,2);
    path('M5 -20L24 -14L12 7Z',deep,cream);
   }));
   for(let j=-1;j<=1;j++)at(j*26,-86+40*p+14*r+abs(j)*9,.31*j,1,()=>{
    path('M-13 -16Q-20 11 6 44Q-1 22 11 -8L0 -22Z',wash(-20,65,ruby,cream,gold),white,2);
    path('M-14 -4L10 4L11 -4L-12 -13Z',deep,gold);
   });
  }else if(id===37){
   mist(5,-75,47,'#ff89278f');oval(5,-75,24,24,gold,cream,2);
   path('M9 -99L-1 -77L12 -79L2 -51',null,ruby,4);
   for(let j=-3;j<=3;j++){
    const q=S((a+.32-abs(j)*.076)/.4);
    silk(u=>[5+j*u*27,-74+118*u*u],4,max(0,q-.37),q,gold);
    if(q>.76)flame(j*24,47,.64*S((q-.76)/.24),-.27,gold);
   }
   ripple(0,43,93*p,3,gold);
  }else if(id===38){
   at(0,11+22*r,0,1,()=>{
    c.scale(1,1-.55*r);
    path('M-12 -23Q0 1 12 -23L36 -12L29 4L19 0L22 26H-22L-19 0L-29 4L-36 -12Z',steel,ink,2);
    path('M-17 -1L0 11L17 -1M-18 9L0 21L18 9',null,cream,2);
   });
   at(0,-83+54*p+21*r,0,p,()=>{
    pair(()=>path('M0 -29L17 -6L31 -26L30 -10L58 -39L51 -18L66 -22L31 6L22 14H0Z',deep,gold,2));
    path('M0 -20L11 -3L0 11L-11 -3Z',gold,white,2);
    path('M-31 16H31',null,gold,4);
   });
   ripple(0,44,78*r,2,ink);
  }else if(id===39){
   const q=S((a+.155)/.25);
   for(let j=0;j<7;j++){
    const b=T*j/7+3*q,d=(55+13*sin(j*11))*(1-q);
    const x=d*cos(b),y=d*sin(b)-8;
    silk(u=>[d*cos(b-u*.58),d*sin(b-u*.58)-8],1.4,0,1,ink);
    star(x,y,.46*(1-q));
   }
   mist(0,-8,74,'#9555ff99');oval(0,-8,30*(1-q)+4,30*(1-q)+4,night,light,2);
   if(a>0)silk(u=>[-98+196*u,-8-14*u],5*exp(-a*6),0,1,ink);
  }else if(id===40){
   at(sx+20,sy,0,p,()=>{
    path('M-32 0Q0 -37 32 0Q0 37 -32 0Z',deep,ink,2);
    oval(0,0,12,14,jade,white,2);oval(0,0,3,10,night);
   });
   const q=S((a+.21)/.21);
   silk(u=>[(sx+20)*(1-u)+25*u,sy*(1-u)-2*u],3,0,q,jade);
   pair(()=>path('M9 -22H22V-9M9 22H22V9',null,ink,2));
   star(0,-2,.33+.6*flash);
  }else if(id===41){
   for(let j=0;j<3;j++){
    const q=S((a+.4-j*.145)/.25),track=u=>[sx*(1-u)-4*u,sy*(1-u)+5*u+(j-1)*(27*sin(u*PI)+16*u)];
    silk(track,3,max(0,q-.38),q,ink);
    if(q>0&&q<1)oval(...track(q),10,5,white,ink,2);
    if(q===1)star(...track(1),.65*exp(-abs(a+.15-j*.145)*5),gold);
   }
  }else if(id===42){
   for(const k of [-1,1]){
    const q=S((a+.47-(k+1)*.062)/.43),track=u=>[sx*(1-u)+10*u,sy*(1-u)+k*(52*sin(PI*u)-12*u)];
    silk(track,4,0,q,gold);
    at(...track(q),Math.atan2(k*(52*PI*cos(PI*q)-12)-sy,10-sx),1,()=>{
     path('M20 0L10 -6H-9L-18 -12L-14 0L-18 12L-9 6H10Z',steel,gold,2);
     path('M8 -6L20 0L8 6Z',ruby,white);
     path('M-14 -4L-34 0L-14 4Z',gold);
    });
    if(q===1)shards(...track(1),8,19+r*42,ruby);
   }
  }
 });
 c.restore();
}


root.PixelCompanionArt={route:key=>routes.get(key),trigger,draw,drawPet,petSkill:key=>petSkills.get(key)};
})(window);
