(function(root){
 'use strict';
 const TAU=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v);};
 const palettes={light:['#ffba44','#fffce3'],circle:['#9074f2','#fff1db'],fire:['#ff501f','#ffe694'],ice:['#46d0ff','#edffff'],lightning:['#a367ff','#fff7ff'],water:['#168fec','#acfff7'],nature:['#55cf76','#fffbb6'],metal:['#da9741','#fff6dc'],void:['#ae46ed','#ffdffa'],soul:['#697bff','#dfffff'],impact:['#f27943','#ffeab2'],status:['#20cfaf','#effff8']};
 function random(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
 function draw(ctx,effect,progress,sources){
  const d=effect.design,t=clamp(progress),u=ease((t-d.timing.anticipation)/(d.timing.impact-d.timing.anticipation)),release=1-ease((t-d.timing.release)/(1-d.timing.release)),alpha=ease(t/d.timing.anticipation)*release;
  const [color,core]=palettes[effect.family],rng=random(effect.seed),source=sources[effect.family],scale=ctx.canvas.width/512;
  if(!source)throw new Error('Missing generated material '+effect.family);
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.save();ctx.scale(scale,scale);ctx.translate(256,256);const fit=.9*(d.fitScale||1);ctx.scale(fit,fit);ctx.globalAlpha=alpha;
  function polygon(points){ctx.moveTo(points[0][0],points[0][1]);for(const p of points.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();}
  function star(n,outer,inner,rotation=-Math.PI/2){const pts=[];for(let i=0;i<n*2;i++){const a=rotation+Math.PI*i/n,r=i%2?inner:outer;pts.push([Math.cos(a)*r,Math.sin(a)*r]);}polygon(pts);}
  function oval(x,y,rx,ry,rotation=0){ctx.moveTo(x+Math.cos(rotation)*rx,y+Math.sin(rotation)*rx);ctx.ellipse(x,y,rx,ry,rotation,0,TAU);}
  function ring(rx,ry,thickness){oval(0,0,rx,ry);ctx.moveTo(rx-thickness,0);ctx.ellipse(0,0,rx-thickness,ry-thickness,0,0,TAU,true);}
  function paint(builder,texture=true,opacity=1){
   ctx.save();ctx.globalAlpha*=opacity;ctx.beginPath();builder();
   // Lacquer shadow, moving facet and a narrow gold reflection on the leading edge.
   const shine=.3+.36*u+.05*Math.sin(t*TAU);
   const g=ctx.createLinearGradient(-92,88,89,-99);
   g.addColorStop(0,color+'40');g.addColorStop(shine-.19,color+'cf');
   g.addColorStop(shine-.075,'#1824449c');g.addColorStop(shine-.019,color);
   g.addColorStop(shine,core);g.addColorStop(shine+.045,'#ffe4a9');
   g.addColorStop(shine+.16,color+'cb');g.addColorStop(1,core+'42');
   // Canvas shadow filters left a faint full-canvas tint at near-right-angle
   // rotations during release. Layered strokes follow this exact silhouette
   // and keep the glow bounded in both browser and exported frames.
   ctx.shadowBlur=0;for(const [width,opacity]of [[12,'10'],[6,'22'],[3,'30']]){ctx.strokeStyle=color+opacity;ctx.lineWidth=width;ctx.stroke();}
   ctx.fillStyle=g;ctx.fill('evenodd');
   ctx.save();ctx.clip('evenodd');
   ctx.strokeStyle='#15233b99';ctx.lineWidth=7;ctx.stroke();
   ctx.strokeStyle=core;ctx.lineWidth=3;ctx.stroke();ctx.restore();
   if(texture){ctx.save();ctx.clip('evenodd');const cell=source.width/4,pos=t*15,i=Math.floor(pos),mix=pos-i,base=ctx.globalAlpha*.58;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=base*(1-mix);ctx.drawImage(source,(i%4)*cell,Math.floor(i/4)*cell,cell,cell,-110,-110,220,220);if(mix&&i<15){ctx.globalAlpha=base*mix;ctx.drawImage(source,((i+1)%4)*cell,Math.floor((i+1)/4)*cell,cell,cell,-110,-110,220,220);}ctx.restore();}
   ctx.restore();
  }
  function detail(builder,width=1.6,opacity=.65){ctx.save();ctx.globalAlpha*=opacity;ctx.beginPath();builder();ctx.strokeStyle=color+'25';ctx.lineWidth=width+3;ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowBlur=0;ctx.stroke();ctx.strokeStyle=core;ctx.lineWidth=width;ctx.stroke();ctx.restore();}
  function glow(x,y,r,opacity=.7){ctx.save();ctx.globalAlpha*=opacity;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,core);g.addColorStop(.15,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();}
  function glyph(type,x,y,size,rotation=0,opacity=1){
   ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(size/100,size/100);ctx.globalAlpha*=opacity;
   switch(type){
    case 'sword':case 'lance':case 'arrow':case 'dagger':case 'trident':{
     const slim=type==='arrow'||type==='lance',tip=slim?-108:-95,wide=type==='dagger'?23:slim?11:18;
     paint(()=>polygon([[0,tip],[wide,-47],[wide*.66,42],[0,62],[-wide*.66,42],[-wide,-47]]));
     if(type==='arrow'){paint(()=>{polygon([[-8,43],[-31,75],[-8,68]]);polygon([[8,43],[31,75],[8,68]]);});}
     else{paint(()=>{polygon([[-42,43],[-31,33],[0,46],[31,33],[42,43],[0,58]]);polygon([[-6,57],[6,57],[9,94],[-9,94]]);});}
     if(type==='trident')paint(()=>{polygon([[-8,-50],[-44,-70],[-47,-110],[-37,-100],[-34,-64],[0,-34]]);polygon([[8,-50],[44,-70],[47,-110],[37,-100],[34,-64],[0,-34]]);});
     detail(()=>{ctx.moveTo(0,tip+18);ctx.lineTo(0,35);});break;
    }
    case 'axe':case 'hammer':{
     paint(()=>polygon([[-7,-90],[8,-90],[10,98],[-10,98]]));
     paint(()=>type==='axe'?polygon([[5,-70],[75,-99],[93,-44],[63,-5],[7,-24],[-58,-4],[-78,-57],[-57,-96],[-4,-67]]):polygon([[-76,-84],[76,-84],[89,-35],[66,-5],[-66,-5],[-89,-35]]));
     detail(()=>{ctx.moveTo(-53,-62);ctx.lineTo(54,-62);ctx.lineTo(62,-38);});break;
    }
    case 'crescent':case 'wave':{
     paint(()=>{ctx.moveTo(-95,-45);ctx.bezierCurveTo(-26,-123,104,-71,96,27);ctx.bezierCurveTo(79,92,-3,115,-62,66);ctx.bezierCurveTo(62,72,54,-42,-95,-45);});
     if(type==='wave')paint(()=>{ctx.moveTo(-92,72);ctx.bezierCurveTo(-26,-9,-14,-44,20,-44);ctx.bezierCurveTo(48,-44,57,-4,22,8);ctx.bezierCurveTo(6,-16,-29,36,-6,60);ctx.lineTo(97,86);ctx.lineTo(-92,86);});
     break;
    }
    case 'bladefan':{
     for(let i=0;i<5;i++){ctx.save();ctx.rotate((i-2)*.35);paint(()=>polygon([[0,52],[-12,-54],[0,-99],[12,-54]]));ctx.restore();}break;
    }
    case 'flame':case 'meteor':case 'comet':{
     paint(()=>{ctx.moveTo(0,98);ctx.bezierCurveTo(-84,84,-76,23,-38,-16);ctx.bezierCurveTo(-47,21,-10,11,-15,-35);ctx.bezierCurveTo(-2,-5,39,-68,15,-111);ctx.bezierCurveTo(99,-56,51,-12,66,14);ctx.bezierCurveTo(62,-3,99,-22,97,-45);ctx.bezierCurveTo(131,36,70,104,0,98);});
     if(type!=='flame')paint(()=>polygon([[-13,-49],[-55,-127],[11,-67],[73,-113],[32,-34]]),false,.5);
     glow(6,34,33);break;
    }
    case 'crystal':case 'prism':case 'gem':{
     const n=type==='crystal'?5:1;for(let i=0;i<n;i++){ctx.save();const a=(i-(n-1)/2)*.28;ctx.rotate(a);ctx.translate((i-(n-1)/2)*14,Math.abs(i-(n-1)/2)*22);paint(()=>polygon([[0,-99],[24,-43],[17,60],[0,82],[-17,60],[-24,-43]]));detail(()=>{ctx.moveTo(0,-75);ctx.lineTo(0,62);ctx.moveTo(-17,-34);ctx.lineTo(17,44);});ctx.restore();}break;
    }
    case 'snowflake':{
     for(let i=0;i<6;i++){ctx.save();ctx.rotate(TAU*i/6);paint(()=>polygon([[-4,0],[-4,-59],[-29,-77],[-24,-84],[-4,-69],[-4,-98],[4,-98],[4,-69],[24,-84],[29,-77],[4,-59],[4,0]]),false);ctx.restore();}break;
    }
    case 'lightning':{
     paint(()=>polygon([[35,-114],[-42,-26],[-9,-25],[-53,104],[65,-23],[20,-18]]));
     paint(()=>polygon([[-19,-8],[-88,28],[-56,29],[-96,79],[-8,19]]),false,.6);break;
    }
    case 'thundercloud':case 'cloud':{
     paint(()=>{ctx.moveTo(-98,33);ctx.bezierCurveTo(-115,-24,-69,-31,-46,-21);ctx.bezierCurveTo(-36,-89,56,-100,62,-28);ctx.bezierCurveTo(107,-32,118,20,97,39);ctx.bezierCurveTo(73,62,53,30,27,43);ctx.bezierCurveTo(-19,67,-60,36,-98,33);});
     if(type==='thundercloud')glyph('lightning',10,70,47,0,.8);break;
    }
    case 'vine':case 'serpent':{
     paint(()=>{ctx.moveTo(-45,104);ctx.bezierCurveTo(-110,37,38,3,-21,-48);ctx.bezierCurveTo(-54,-77,-21,-107,32,-94);ctx.lineTo(64,-81);ctx.lineTo(31,-68);ctx.bezierCurveTo(-20,-76,-4,-62,12,-46);ctx.bezierCurveTo(95,18,-65,61,-23,103);ctx.closePath();});
     if(type==='vine')for(let i=0;i<4;i++)glyph('leaf',i%2?-48:35,65-i*46,24,i%2?-.8:.8,.8);
     else{glow(47,-84,7);detail(()=>{ctx.moveTo(52,-70);ctx.lineTo(77,-61);ctx.lineTo(90,-63);});}break;
    }
    case 'leaf':case 'feather':{
     paint(()=>{ctx.moveTo(0,103);ctx.bezierCurveTo(-97,27,-58,-69,47,-111);ctx.bezierCurveTo(23,-77,130,-1,0,103);});
     detail(()=>{ctx.moveTo(0,90);ctx.quadraticCurveTo(-6,-20,43,-101);for(let i=0;i<5;i++){ctx.moveTo(i*7-10,65-i*28);ctx.lineTo(-32+i*4,42-i*28);}});break;
    }
    case 'flower':case 'lotus':{
     const n=type==='lotus'?7:5;for(let i=0;i<n;i++){ctx.save();ctx.rotate(TAU*i/n);paint(()=>{ctx.moveTo(0,18);ctx.bezierCurveTo(-78,-7,-52,-73,0,-100);ctx.bezierCurveTo(52,-73,78,-7,0,18);});ctx.restore();}
     paint(()=>oval(0,0,22,22),false);glow(0,0,31,.55);break;
    }
    case 'seed':case 'heart':{
     if(type==='heart')paint(()=>{ctx.moveTo(0,99);ctx.bezierCurveTo(-28,54,-127,-6,-71,-65);ctx.bezierCurveTo(-38,-91,-9,-75,0,-44);ctx.bezierCurveTo(9,-75,38,-91,71,-65);ctx.bezierCurveTo(127,-6,28,54,0,99);});
     else{paint(()=>oval(0,37,31,58,-.15));glyph('leaf',-28,-37,49,-.8);glyph('leaf',39,-51,58,.7);}break;
    }
    case 'mountain':case 'rock':{
     paint(()=>type==='mountain'?polygon([[-104,88],[-58,-10],[-30,17],[2,-102],[50,-13],[70,-43],[110,88]]):polygon([[-81,-42],[-20,-99],[56,-74],[97,-8],[59,82],[-25,102],[-99,36]]));
     detail(()=>{ctx.moveTo(2,-78);ctx.lineTo(-17,25);ctx.lineTo(28,38);ctx.lineTo(6,85);});break;
    }
    case 'coin':case 'orb':case 'sun':case 'hexagon':case 'mirror':{
     if(type==='sun')paint(()=>star(12,104,73),false,.8);
     if(type==='hexagon')paint(()=>{const p=[];for(let i=0;i<6;i++)p.push([Math.cos(TAU*i/6)*97,Math.sin(TAU*i/6)*97]);polygon(p);});
     else paint(()=>oval(0,0,type==='mirror'?63:75,97));
     if(type==='coin'){detail(()=>{ctx.rect(-19,-23,38,46);ctx.ellipse(0,0,58,78,0,0,TAU);},3);}
     else if(type==='hexagon')detail(()=>{for(let i=0;i<6;i++){ctx.moveTo(0,0);ctx.lineTo(Math.cos(TAU*i/6)*88,Math.sin(TAU*i/6)*88);}});
     else glow(-20,-33,38,.8);break;
    }
    case 'shield':case 'fortress':{
     if(type==='shield')paint(()=>polygon([[0,-105],[80,-72],[70,29],[37,73],[0,105],[-37,73],[-70,29],[-80,-72]]));
     else paint(()=>polygon([[-106,89],[-106,-48],[-78,-48],[-78,-85],[-54,-85],[-54,-48],[-25,-48],[-25,-104],[25,-104],[25,-48],[54,-48],[54,-85],[78,-85],[78,-48],[106,-48],[106,89],[27,89],[27,13],[-27,13],[-27,89]]));
     detail(()=>{ctx.moveTo(0,-74);ctx.lineTo(0,59);ctx.moveTo(-44,-18);ctx.lineTo(44,-18);},3);break;
    }
    case 'bell':{
     paint(()=>{ctx.moveTo(-91,60);ctx.lineTo(-55,23);ctx.bezierCurveTo(-72,-98,69,-98,55,23);ctx.lineTo(91,60);ctx.closePath();});
     paint(()=>oval(0,71,75,14));paint(()=>oval(0,96,13,14),false);detail(()=>{ctx.moveTo(-48,-29);ctx.quadraticCurveTo(0,-61,47,-30);});break;
    }
    case 'scroll':case 'rune':{
     paint(()=>polygon([[-57,-100],[65,-100],[55,87],[-69,100]]));
     paint(()=>{oval(0,-94,71,12);oval(-6,91,75,12);},false);
     detail(()=>{ctx.moveTo(0,-68);ctx.lineTo(-24,-36);ctx.lineTo(21,-29);ctx.lineTo(-29,14);ctx.lineTo(18,29);ctx.lineTo(-10,66);ctx.moveTo(-40,-7);ctx.lineTo(42,-7);},4);break;
    }
    case 'cross':{
     paint(()=>star(4,106,21),false);paint(()=>star(4,62,12,Math.PI/4),false,.52);glow(0,0,27);break;
    }
    case 'eye':{
     paint(()=>{ctx.moveTo(-111,0);ctx.quadraticCurveTo(0,-103,111,0);ctx.quadraticCurveTo(0,103,-111,0);ctx.closePath();oval(0,0,20,43);});
     detail(()=>{ctx.moveTo(-58,-21);ctx.quadraticCurveTo(-9,-65,47,-28);},3);break;
    }
    case 'chain':{
     for(let i=0;i<5;i++){ctx.save();ctx.translate(0,(i-2)*41);ctx.rotate(i%2?.65:-.65);paint(()=>ring(23,37,8),false);ctx.restore();}break;
    }
    case 'lock':{
     paint(()=>{ctx.moveTo(-39,0);ctx.lineTo(-39,-46);ctx.bezierCurveTo(-39,-114,39,-114,39,-46);ctx.lineTo(39,0);ctx.lineTo(20,0);ctx.lineTo(20,-46);ctx.bezierCurveTo(20,-86,-20,-86,-20,-46);ctx.lineTo(-20,0);ctx.closePath();});
     paint(()=>polygon([[-66,-11],[66,-11],[66,91],[-66,91]]));detail(()=>{ctx.moveTo(0,17);ctx.lineTo(0,61);},9);break;
    }
    case 'hourglass':{
     paint(()=>polygon([[-62,-99],[62,-99],[48,-43],[12,0],[48,43],[62,99],[-62,99],[-48,43],[-12,0],[-48,-43]]));
     detail(()=>{ctx.moveTo(-47,-66);ctx.lineTo(47,-66);ctx.moveTo(-39,72);ctx.lineTo(0,24);ctx.lineTo(39,72);},2);break;
    }
    case 'wing':case 'phoenix':case 'bat':{
     for(const side of [-1,1]){ctx.save();ctx.scale(side,1);paint(()=>type==='bat'?polygon([[0,50],[27,-25],[55,-104],[77,-26],[109,22],[86,5],[67,50],[44,32],[25,79]]):polygon([[0,54],[34,-29],[98,-105],[81,-29],[111,-52],[87,9],[105,0],[67,64],[30,87]]));ctx.restore();}
     if(type==='phoenix')paint(()=>polygon([[-11,34],[0,-54],[17,27],[45,88],[8,66],[-11,107],[-23,61],[-49,85]]));break;
    }
    case 'skull':case 'mask':case 'jaw':case 'dragon':{
     paint(()=>{if(type==='dragon')polygon([[-78,-6],[-102,-91],[-29,-53],[0,-93],[32,-53],[104,-91],[78,-6],[48,69],[0,107],[-48,69]]);else polygon([[-84,-21],[-58,-88],[18,-100],[76,-63],[88,11],[54,54],[43,101],[-43,101],[-57,54]]);polygon([[-57,-23],[-14,-8],[-37,16]]);polygon([[57,-23],[14,-8],[37,16]]);});
     if(type==='jaw')glyph('fang',0,43,55,0,.95);
     else detail(()=>{ctx.moveTo(-30,61);ctx.lineTo(30,61);for(let i=0;i<4;i++){ctx.moveTo(-22+i*15,51);ctx.lineTo(-22+i*15,78);}},3);break;
    }
    case 'fang':case 'claw':{
     const n=type==='fang'?2:3;for(let i=0;i<n;i++){ctx.save();ctx.translate((i-(n-1)/2)*(type==='fang'?69:44),0);paint(()=>{ctx.moveTo(-18,-92);ctx.bezierCurveTo(-68,-5,-41,80,14,106);ctx.bezierCurveTo(-8,21,47,-29,23,-99);ctx.closePath();});ctx.restore();}break;
    }
    case 'paw':case 'fist':{
     if(type==='paw'){paint(()=>oval(0,37,65,57));for(let i=0;i<4;i++)paint(()=>oval((i-1.5)*39,-49-Math.sin(i*.95)*25,20,34,(i-1.5)*.25));}
     else{paint(()=>polygon([[-77,47],[-92,-14],[-56,-69],[-19,-94],[15,-95],[55,-82],[86,-45],[75,35],[39,91],[-31,91]]));detail(()=>{for(let i=0;i<3;i++){ctx.moveTo(-36+i*31,-62);ctx.lineTo(-39+i*31,-13);}ctx.moveTo(-62,26);ctx.lineTo(51,26);},4);}break;
    }
    case 'horn':case 'antler':{
     for(const side of [-1,1]){ctx.save();ctx.scale(side,1);paint(()=>{ctx.moveTo(0,71);ctx.bezierCurveTo(98,51,114,-52,68,-108);ctx.bezierCurveTo(82,-21,34,23,0,27);ctx.closePath();});if(type==='antler')paint(()=>polygon([[37,5],[30,-78],[45,-109],[48,-65],[69,-83],[60,-49],[52,15]]));ctx.restore();}break;
    }
    case 'shell':case 'turtle':case 'scarab':{
     paint(()=>oval(0,0,type==='shell'?74:62,88));
     if(type==='turtle'||type==='scarab'){for(const side of [-1,1])for(const y of [-52,49]){ctx.save();ctx.scale(side,1);paint(()=>polygon([[39,y-10],[99,y-26],[89,y+16],[50,y+29]]));ctx.restore();}paint(()=>oval(0,-99,22,26));}
     detail(()=>{ctx.moveTo(0,-66);ctx.lineTo(0,72);ctx.moveTo(-48,-20);ctx.lineTo(48,16);ctx.moveTo(-48,31);ctx.lineTo(46,-28);},3);break;
    }
    case 'rabbit':{
     paint(()=>oval(0,37,70,60));paint(()=>{oval(-38,-59,22,67,-.22);oval(38,-59,22,67,.22);});detail(()=>{ctx.moveTo(-23,29);ctx.lineTo(-23,35);ctx.moveTo(23,29);ctx.lineTo(23,35);},7);break;
    }
    case 'web':{
     detail(()=>{for(let i=0;i<8;i++){const a=TAU*i/8;ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*105,Math.sin(a)*105);}for(let r=35;r<=100;r+=30)for(let i=0;i<8;i++){const a=TAU*i/8,b=TAU*(i+1)/8;ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.quadraticCurveTo(Math.cos((a+b)/2)*r*.67,Math.sin((a+b)/2)*r*.67,Math.cos(b)*r,Math.sin(b)*r);}},4);break;
    }
    case 'compass':case 'taiji':case 'gate':{
     if(type==='compass'){paint(()=>star(8,105,52));detail(()=>{ctx.moveTo(-54,0);ctx.lineTo(54,0);ctx.moveTo(0,-54);ctx.lineTo(0,54);},3);glyph('arrow',0,0,53,.55);}
     else if(type==='taiji'){paint(()=>{ctx.moveTo(0,-99);ctx.arc(0,0,99,-Math.PI/2,Math.PI/2);ctx.bezierCurveTo(-80,99,-80,0,0,0);ctx.bezierCurveTo(80,0,80,-99,0,-99);},true);paint(()=>ring(108,108,6),false);glow(0,-48,13);}
     else{paint(()=>{ctx.moveTo(-77,102);ctx.lineTo(-77,-20);ctx.bezierCurveTo(-77,-130,77,-130,77,-20);ctx.lineTo(77,102);ctx.lineTo(57,102);ctx.lineTo(57,-20);ctx.bezierCurveTo(57,-105,-57,-105,-57,-20);ctx.lineTo(-57,102);ctx.closePath();});paint(()=>polygon([[-52,101],[-29,-39],[0,-91],[35,-28],[50,101]]),true,.3);}break;
    }
    case 'star':{paint(()=>star(5,104,43));glow(0,0,34);break;}
    case 'cannon':case 'rocket':{
     if(type==='rocket')paint(()=>polygon([[0,-112],[27,-68],[27,42],[61,78],[27,69],[17,101],[0,62],[-17,101],[-27,69],[-61,78],[-27,42],[-27,-68]]));
     else{paint(()=>polygon([[-34,-95],[34,-95],[34,25],[78,66],[65,96],[-65,96],[-78,66],[-34,25]]));paint(()=>ring(48,17,12),false);}
     detail(()=>{ctx.moveTo(-15,-54);ctx.lineTo(15,-54);ctx.moveTo(-16,18);ctx.lineTo(16,18);},3);break;
    }
    case 'droplet':{
     paint(()=>{ctx.moveTo(0,-114);ctx.bezierCurveTo(16,-50,117,25,62,86);ctx.bezierCurveTo(14,132,-63,98,-73,45);ctx.bezierCurveTo(-83,-3,-11,-70,0,-114);});glow(-25,28,26);break;
    }
    case 'cage':{
     paint(()=>{polygon([[-105,96],[105,96],[105,108],[-105,108]]);polygon([[-82,-78],[82,-78],[88,-65],[-88,-65]]);for(const x of [-72,-36,0,36,72])polygon([[x-4,96],[x-4,-73],[x+4,-73],[x+4,96]]);});
     glyph('lock',0,-49,44);break;
    }
    case 'crown':{
     paint(()=>polygon([[-99,-32],[-58,7],[-33,-86],[0,-20],[33,-86],[58,7],[99,-32],[75,86],[-75,86]]));detail(()=>{ctx.moveTo(-68,56);ctx.lineTo(68,56);},5);break;
    }
    case 'beak':{paint(()=>polygon([[-101,-45],[-33,-98],[97,-3],[4,19],[-16,88],[-84,60]]));break;}
    default:throw new Error('Unknown skill silhouette '+type);
   }
   ctx.restore();
  }
  function positions(layout){
   const single=[[0,0,112,0]],round=(n,r,s,angle=0)=>Array.from({length:n},(_,i)=>[Math.cos(TAU*i/n+angle)*r,Math.sin(TAU*i/n+angle)*r,s,TAU*i/n+angle+Math.PI/2]);
   switch(layout){
    case 'single':return single;
    case 'fan':return [[-95,24,66,-.58],[0,-18,86,0],[95,24,66,.58]];
    case 'triangle':return [[0,-89,72,0],[-91,70,72,-.7],[91,70,72,.7]];
    case 'cross':return [[0,-98,62,0],[98,0,62,Math.PI/2],[0,98,62,Math.PI],[-98,0,62,-Math.PI/2]];
    case 'halo':return round(6,105,47);
    case 'wings':return [[-74,-10,97,-.5],[74,-10,97,.5]];
    case 'column':return [[0,-105,65,0],[0,0,94,0],[0,109,53,0]];
    case 'stagger':return [[-90,-71,68,-.7],[9,0,79,0],[94,78,61,.7]];
    case 'crescent':return [[-90,-66,62,-.72],[0,-18,85,.15],[87,67,65,.92]];
    case 'lattice':return [[-78,-78,57,0],[78,-78,57,0],[0,0,73,0],[-78,78,57,0],[78,78,57,0]];
    case 'cage':return [[-100,0,75,0],[100,0,75,Math.PI],[0,-82,68,Math.PI/2],[0,88,68,-Math.PI/2]];
    case 'spiral':case 'vortex':return Array.from({length:5},(_,i)=>{const a=i*1.3,r=30+i*22;return [Math.cos(a)*r,Math.sin(a)*r,66-i*5,a];});
    case 'orbit':return round(4,105,62,t*1.2);
    case 'crown':return [[-105,-15,61,-.45],[-52,-78,65,-.2],[17,-111,77,0],[82,-64,61,.3],[106,43,51,.6]];
    case 'bridge':return [[-103,15,65,-.17],[0,25,110,0],[103,15,65,.17]];
    case 'rain':return [[-93,-58,56,-.4],[4,-95,70,-.4],[97,-31,56,-.4],[-34,91,51,-.4],[87,110,46,-.4]];
    case 'helix':return Array.from({length:5},(_,i)=>[Math.sin(i*1.8+t*2)*81,(i-2)*55,58,i%2?-.4:.4]);
    case 'horizon':return [[-124,23,55,0],[-60,0,62,0],[15,-31,83,0],[91,6,62,0]];
    case 'sanctuary':return [[0,-48,119,0],[-96,76,45,-.5],[96,76,45,.5]];
    case 'rupture':return [[-97,-47,73,-.8],[88,61,73,2.3]];
    case 'wheel':return round(5,105,56,-Math.PI/2);
    case 'opposing':return [[-79,0,99,-.9],[79,0,99,.9]];
    case 'steps':return [[-107,79,62,-.45],[0,0,86,-.45],[108,-74,62,-.45]];
    case 'constellation':return [[-101,-50,57,0],[50,-92,74,.2],[105,45,52,.5],[-27,100,64,-.3]];
    default:throw new Error('Unknown skill formation '+layout);
   }
  }
  let movementX=0,movementY=0,rotation=0,size=.5+.5*u,formationScale=1;
  switch(d.motion){
   case 'thrust':movementX=-95*(1-u);movementY=47*(1-u);rotation=-.38;break;
   case 'drop':movementY=-111*(1-u);rotation=(1-u)*-.3;break;
   case 'rise':movementY=92*(1-u);size=.35+.65*u;break;
   case 'orbit':rotation=t*1.8;break;
   case 'coil':rotation=-t*1.2;formationScale=.6+.4*u;break;
   case 'split':formationScale=.5+u*.68;rotation=.3;break;
   case 'converge':formationScale=1.15-.5*u;size=.5+.45*u;break;
   case 'pulse':size=.75+Math.sin(t*Math.PI*3)*.11;break;
   case 'sweep':rotation=-.8+t*1.7;movementX=-53+106*u;break;
   case 'erupt':movementY=38-75*u;size=.27+.73*u;break;
   case 'blink':movementX=Math.sin(t*TAU*2)*42*(1-u);rotation=-.55;break;
   case 'ripple':formationScale=.5+u*.55;break;
   case 'unfold':size=.22+.78*u;rotation=(1-u)*.45;break;
   case 'rebound':movementX=75*Math.sin(t*TAU);rotation=.5*Math.sin(t*TAU);break;
   case 'siphon':formationScale=1.05-u*.4;rotation=-t*1.6;break;
   case 'shower':movementY=-95+129*u;rotation=.28;break;
   default:throw new Error('Unknown skill motion '+d.motion);
  }
  // A shared species emblem used to obscure the named action. The primary
  // silhouette now carries the anticipation as well as the impact.
  const ps=positions(d.layout);ctx.save();ctx.translate(movementX,movementY);ctx.rotate(rotation);
  function body(mult=1,ox=0,oy=0,opacity=1){
   for(const [x,y,s,a]of ps)glyph(d.primary,x*formationScale*mult+ox,y*formationScale*mult+oy,s*size*mult*1.08,a+(d.motion==='orbit'?t:.0),opacity);
  }
  // The feather guard fans its pinions out behind the two closing shields.
  if(effect.key==='normal/monster/nine-heavens-feather-guard'){
   for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1);
    for(let j=0;j<3;j++)glyph('feather',58+u*44-j*17,-28-j*30,48+16*u,.98-j*.35,.88);
    ctx.restore();
   }
  }
  switch(d.classPattern){
   case 'bastion':body(.8);glyph('shield',-127,42,52,-.25,.7);glyph('shield',127,42,52,.25,.7);break;
   case 'cleft':ctx.rotate(-.33);body(1.08);glyph('claw',0,97,56,.9,.5);break;
   case 'phantom':body(.54,-91,48,.28);body(.54,90,-49,.4);body(.77);break;
   case 'duality':body(.59,-68,0,.9);ctx.save();ctx.scale(-1,1);body(.59,-68,0,.65);ctx.restore();break;
   case 'bulwark':body(.9,0,-10);glyph('fortress',0,137,45,0,.6);break;
   case 'flight':body(.81,0,-8);for(let i=0;i<3;i++)glyph('sword',(i-1)*81,106,41,(i-1)*.27,.65);break;
   case 'bound':body(.78);glyph('chain',-127,4,50,-.45,.72);glyph('chain',127,4,50,.45,.72);break;
   case 'astrolabe':body(.67);for(let i=0;i<5;i++){const a=TAU*i/5-1.57;glyph('prism',Math.cos(a)*156,Math.sin(a)*156,25,a,.72);}break;
   case 'cloudborne':body(.76,0,-23);glyph('cloud',-98,110,53,-.4,.55);glyph('cloud',98,110,53,.4,.55);break;
   case 'native':body(.92);break;
   default:throw new Error('Unknown class casting structure '+d.classPattern);
  }
  ctx.restore();
  // The accent carries a second semantic cue, separate from the primary action.
  const accentAlpha=ease((t-.24)/.25)*release*.83;
  glyph(d.accent,0,108,32+10*u,-rotation*.3,accentAlpha*.7);
  const finishMap={shards:'rock',petals:'flower',feathers:'feather',needles:'arrow',stones:'rock',stars:'star',leaves:'leaf',flames:'flame',flakes:'snowflake',chains:'chain',runes:'rune',waves:'wave',crosses:'cross',gems:'gem',fangs:'fang',clouds:'cloud',comets:'comet',seeds:'seed',blades:'dagger',prisms:'prism'};
  const finishAge=clamp((t-.49)/.51),finishOpacity=Math.sin(Math.PI*finishAge)*.62;
  if(finishOpacity>0){for(let i=0;i<6;i++){const a=TAU*i/6+(d.motion==='shower'?-.7:0),r=83+77*finishAge;glyph(finishMap[d.finish],Math.cos(a)*r,Math.sin(a)*r,11+8*finishAge,a+finishAge,finishOpacity);}}
  // Follow the action's own impact clock. Scatter gold chips along its bearings.
  const age=clamp((t-d.timing.impact)/(1-d.timing.impact));
  if(age>0&&age<1){
   ctx.save();ctx.globalAlpha*=Math.sin(age*Math.PI);
   for(let j=0;j<effect.arms;j++){
    const a=j*TAU/effect.arms+rotation*.5,dist=48+ease(age)*(74+17*(j%3));
    ctx.save();ctx.rotate(a);ctx.translate(dist,0);ctx.rotate(age*.45);
    ctx.fillStyle=j%2?core:'#ffe193';ctx.beginPath();
    polygon([[-22*(1-age),0],[0,-3],[9,0],[0,3]]);ctx.fill();
    ctx.fillRect(14,-1,3,3);ctx.restore();
   }
   ctx.restore();
  }
  for(let i=0;i<24;i++){const a=rng()*TAU,r=45+rng()*105,speed=15+rng()*45;glow(Math.cos(a)*(r+speed*t),Math.sin(a)*(r+speed*t),1.4+rng()*2,(.13+rng()*.28)*Math.sin(Math.PI*t));}
  ctx.restore();
 }
 const api={draw,palettes};root.SkillVfxDistinctRenderer=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
