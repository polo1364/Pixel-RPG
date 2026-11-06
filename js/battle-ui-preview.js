(function(root){
    'use strict';
    const variants=[
        {id:'classic',letter:'A',name:'經典斜角名牌',short:'對向名牌 · 像素邊框',axis:'經典 RPG / 對向資訊',description:'怪物資訊左上、玩家資訊右下。粗血條、醒目等級，保留熟悉的對戰節奏。',note:'最接近你原先提供的經典對戰畫面；單隻怪物最俐落，多隻怪物改用名牌列。'},
        {id:'jade',letter:'B',name:'仙俠玉牌',short:'人物肖像 · 玉金細節',axis:'仙俠風格 / 具象肖像',description:'人物肖像搭配玉色與金邊。角色與怪物分守兩角，名字和職業更有辨識度。',note:'最貼近仙俠世界觀，職業肖像更突出；名牌比簡潔方案占用更多空間。'},
        {id:'tactical',letter:'C',name:'雙方戰況面板',short:'敵方名冊 · 底部大血條',axis:'戰況閱讀 / 分區佈局',description:'敵方資訊集中上方，角色完整狀態集中底部。多怪時能同時看清血量與目標。',note:'適合多怪與狀態較多的戰鬥；手機改用縱向敵方名冊，保留大數值血條。'},
        {id:'floating',letter:'D',name:'懸浮精簡資訊',short:'貼近人物 · 戰場留白',axis:'戰場優先 / 就近閱讀',description:'名牌跟隨各自站位，血量就在角色身旁。減少大面板，讓人物和技能特效更突出。',note:'戰場最開闊，敵我對應最直接；手機三怪使用較小人物與側邊名牌，長名稱會增加名牌高度。'},
    ];
    const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const $=id=>document.getElementById(id),battle=$('battle'),arena=$('arena'),canvas=$('actors'),ctx=canvas.getContext('2d');
    const artById=new Map(root.PixelMonsterArtData.records.map(r=>[r.id,r]));
    const foes=[{art:artById.get('azure-iron-wolf'),level:22,hp:780,max:1260,gauge:.74},{art:artById.get('azure-spirit-borer'),level:20,hp:640,max:890,gauge:.4},{art:artById.get('azure-blackwind-chief'),level:25,hp:2140,max:3200,gauge:.89}];
    const state={variant:variants.some(v=>v.id===location.hash.slice(1))?location.hash.slice(1):'classic',count:1,className:'護法真君',playerHp:1840,playerMax:2400,playerGauge:.62,longNames:false,selected:null,actions:0};
    const loaded=new Map();let resizeObserver,drawEpoch=0;
    function image(src){if(!loaded.has(src))loaded.set(src,new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('圖片未能載入：'+src));img.src=src;}));return loaded.get(src);}
    function anchors(){
        if(state.variant==='floating'){if(state.count===3&&arena.clientWidth<=600)return [{x:.87,y:.32},{x:.87,y:.50},{x:.87,y:.68}];return state.count===1?[{x:.76,y:.59}]:state.count===2?[{x:.64,y:.56},{x:.86,y:.77}]:[{x:.55,y:.43},{x:.74,y:.62},{x:.86,y:.81}];}
        if(state.count===1)return [{x:.76,y:.53}];
        if(arena.clientWidth<=600&&state.variant!=='tactical')return [{x:.84,y:.32},{x:.84,y:.47},{x:.84,y:.62}].slice(0,state.count);
        if(state.variant==='jade')return [{x:.55,y:.37},{x:.62,y:.51},{x:.67,y:.65}].slice(0,state.count);
        return state.count===2?[{x:.66,y:.42},{x:.86,y:.61}]:[{x:.58,y:.40},{x:.74,y:.52},{x:.86,y:.64}];
    }
    function hudPositions(){return state.variant==='floating'&&state.count===3&&arena.clientWidth<=600?anchors().map(p=>({...p,x:.58})):anchors();}
    function quantity(n){return Math.max(0,n).toLocaleString('en-US');}
    function unitArt(r){const holder=node('span','portrait-wrap'),img=node('img');img.alt='';img.src=typeof r==='string'?r:r.file;if(typeof r!=='string'){const b=r.bounds,crop=node('span','portrait-crop');crop.style.aspectRatio=b.width+'/'+b.height;img.style.cssText=`position:absolute;width:${512/b.width*100}%;height:${512/b.height*100}%;left:${-b.left/b.width*100}%;top:${-b.top/b.height*100}%;object-fit:fill;image-rendering:pixelated;`;crop.append(img);holder.append(crop);}else holder.append(img);return holder;}
    function meter(ratio,label){const bar=node('div','meter');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label',label);bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.setAttribute('aria-valuenow',String(Math.round(ratio*100)));const fill=node('span','meter-fill');fill.style.setProperty('--ratio',String(ratio));bar.append(fill);return bar;}
    function card(index){
        const isPlayer=index===-1,foe=foes[index],hp=isPlayer?state.playerHp:foe.hp,max=isPlayer?state.playerMax:foe.max,gauge=isPlayer?state.playerGauge:foe.gauge;
        const normalName=isPlayer?'雲遊長風':foe.art.name,name=state.longNames?(isPlayer?'雲遊長風・青雲山問道行者':foe.art.name+'・青雲山麓精英守衛'):normalName;
        const card=node('section','vital-card '+(isPlayer?'player-card':'foe-card'));card.dataset.danger=String(hp/max<=.25);card.setAttribute('aria-label',normalName+' 狀態');
        if(!isPlayer){card.style.setProperty('--x',String(hudPositions()[index].x));card.style.setProperty('--y',String(hudPositions()[index].y));card.append(node('span','unit-index',String(index+1).padStart(2,'0')));}
        card.append(unitArt(isPlayer?root.PixelCharacterArt.get(state.className).portrait:foe.art));
        const identity=node('div','identity'),kind=node('div','unit-kind',isPlayer?'行旅者':'山野妖獸');if(!isPlayer){const tag=node('span','target-tag',index===0?'當前目標':index===2?'首領':'敵方');kind.append(tag);}identity.append(kind);
        const nameLine=node('div','name-line'),title=node('strong','unit-name',name),level=node('span','level-badge');title.title=name;level.append(node('small','','Lv.'),document.createTextNode(String(isPlayer?24:foe.level)));nameLine.append(title,level);identity.append(nameLine,node('div','sub-name',isPlayer?state.className+' · 築基期':'煉氣期 · '+(index===2?'首領':'普通')));card.append(identity);
        const vitals=node('div','health-info'),heading=node('div','hp-heading'),numbers=node('span','hp-number');numbers.append(document.createTextNode(quantity(hp)),node('span','',' / '+quantity(max)));heading.append(node('span','hp-label',hp/max<=.25?'氣血 · 危急':'氣血'),numbers);vitals.append(heading,meter(hp/max,normalName+' 氣血'));card.append(vitals);
        const extras=node('div','status-extra'),atb=node('div','atb-line');atb.append(node('span','','行動'),meter(gauge,normalName+' 行動條'));extras.append(atb);if(isPlayer)extras.append(node('span','shield-chip','◇ 護盾 320'));card.append(extras);return card;
    }
    function renderHuds(){
        $('foe-huds').replaceChildren(...foes.slice(0,state.count).map((_,i)=>card(i)));
        const next=card(-1);next.id='player-hud';$('player-hud').replaceWith(next);
        $('turn-title').textContent=state.className+' · 靈力凝聚中';battle.dataset.count=String(state.count);placeLabels();
    }
    function placeLabels(){if(state.variant==='floating')document.querySelectorAll('.vital-card').forEach(c=>{c.style.setProperty('--label-height',c.offsetHeight+'px');c.style.setProperty('--label-width',c.offsetWidth+'px');});}
    async function draw(){
        const ticket=++drawEpoch,token=state.className,w=arena.clientWidth,h=arena.clientHeight,dpr=Math.min(3,Math.max(2,root.devicePixelRatio||1));
        const pose=root.PixelBattleCharacterArt.sprite(token);
        try{await Promise.all([pose.decode(),...foes.slice(0,state.count).map(f=>image(f.art.file))]);}catch(e){$('battle-message').textContent=e.message;return;}
        if(token!==state.className||ticket!==drawEpoch)return;
        canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
        const height=parseFloat(getComputedStyle(battle).getPropertyValue('--actor-height')),foeHeight=state.variant==='floating'&&state.count===3&&w<=600?54:state.count>1&&(state.variant==='jade'||w<=600||state.variant==='floating'&&state.count===3)?(w<=600?70:100):height;arena.style.setProperty('--actor-height',foeHeight+'px');arena.style.setProperty('--player-height',height+'px');
        const positions=hudPositions();document.querySelectorAll('.foe-card').forEach((card,i)=>{card.style.setProperty('--x',String(positions[i].x));card.style.setProperty('--y',String(positions[i].y));});placeLabels();
        const playerX=w<=600?.25:.23,playerCard=$('player-hud').getBoundingClientRect(),arenaBox=arena.getBoundingClientRect();
        const playerY=state.variant==='jade'||state.variant==='tactical'||w<=600&&state.variant==='classic'?Math.min(.88,(playerCard.top-arenaBox.top-14)/h):.88;
        ctx.fillStyle='#294a3050';for(const pos of [{x:playerX,y:playerY},...anchors()]){ctx.beginPath();ctx.ellipse(pos.x*w,pos.y*h+2,Math.min(w*.13,72),Math.min(h*.027,14),0,0,Math.PI*2);ctx.fill();}
        root.PixelBattleCharacterArt.draw(ctx,token,w*playerX,h*playerY,height);
        for(let i=0;i<state.count;i++){const art=foes[i].art,img=await image(art.file),b=art.bounds,p=anchors()[i],scale=foeHeight/b.height;ctx.drawImage(img,b.left,b.top,b.width,b.height,p.x*w-(art.foot.x-b.left)*scale,p.y*h-foeHeight,b.width*scale,foeHeight);}
    }
    function setVariant(id){
        const variant=variants.find(v=>v.id===id)||variants[0];state.variant=variant.id;battle.dataset.variant=variant.id;history.replaceState(null,'','#'+variant.id);
        $('variant-title').textContent=variant.letter+' · '+variant.name;$('variant-axis').textContent=variant.axis;$('variant-description').textContent=variant.description;
        document.querySelectorAll('.variant-button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.variant===variant.id)));$('choose').textContent=state.selected===variant.id?'已選 '+variant.letter:'選擇方案 '+variant.letter;renderHuds();draw();
    }
    function log(message){const li=node('li','',message);$('battle-log').prepend(li);while($('battle-log').children.length>12)$('battle-log').lastChild.remove();$('battle-message').textContent=message;}
    function showDamage(value,healing=false){const n=$('damage'),pos=healing?{x:.23,y:.76}:anchors()[0];n.style.left=pos.x*100+'%';n.style.top=(pos.y-.18)*100+'%';n.style.color=healing?'#d9ffd0':'#fff4d1';n.textContent=(healing?'+':'−')+value;n.classList.remove('play');void n.offsetWidth;n.classList.add('play');}
    variants.forEach(v=>{
        const b=node('button','variant-button');b.type='button';b.dataset.variant=v.id;b.setAttribute('aria-pressed','false');b.append(node('span','variant-letter',v.letter));const description=node('span');description.append(node('strong','',v.name),node('small','',v.short));b.append(description);b.onclick=()=>setVariant(v.id);$('variants').append(b);
        const note=node('article','direction-note');note.append(node('h3','',v.letter+' · '+v.name),node('p','',v.note));$('direction-notes').append(note);
    });
    Object.keys(root.PixelCharacterArt.catalog).forEach(name=>{const option=node('option','',name);option.value=name;$('player-class').append(option);});
    $('foe-count').onchange=e=>{state.count=Number(e.target.value);renderHuds();draw();};
    $('player-class').onchange=e=>{state.className=e.target.value;renderHuds();draw();};
    $('region').onchange=e=>{arena.style.backgroundImage='url("assets/battles/backgrounds/'+e.target.value+'.webp")';$('location').textContent=e.target.options[e.target.selectedIndex].text;};
    $('long-names').onchange=e=>{state.longNames=e.target.checked;renderHuds();};
    $('attack').onclick=()=>{state.actions++;const dealt=Math.min(foes[0].hp,Math.round(foes[0].max*.16));foes[0].hp-=dealt;state.playerHp=Math.max(0,state.playerHp-120);state.playerGauge=(state.playerGauge+.28)%1;foes[0].gauge=(foes[0].gauge+.12)%1;renderHuds();showDamage(dealt);log(dealt?'雲遊長風擊中'+foes[0].art.name+'，造成 '+dealt+' 點傷害。':'目標已倒下，按「恢復血量」重新演示。');};
    $('heal').onclick=()=>{const amount=Math.min(420,state.playerMax-state.playerHp);state.playerHp+=amount;renderHuds();showDamage(amount,true);log('回春術恢復 '+amount+' 點氣血。');};
    $('danger').onclick=()=>{state.playerHp=240;foes.slice(0,state.count).forEach(f=>{f.hp=Math.round(f.max*.18);});renderHuds();log('氣血危急：名字、血條與數值保持清楚。');};
    $('reset').onclick=()=>{state.playerHp=state.playerMax;state.playerGauge=.62;foes.forEach(f=>{f.hp=f.max;});state.actions=0;renderHuds();log('雙方已恢復，可重新演示。');};
    $('log-toggle').onclick=()=>{const hidden=!$('battle-log').hidden;$('battle-log').hidden=hidden;$('log-toggle').setAttribute('aria-expanded',String(!hidden));};
    $('choose').onclick=()=>{const v=variants.find(v=>v.id===state.variant);state.selected=v.id;$('choose').textContent='已選 '+v.letter;$('selection-status').textContent='你選擇了 '+v.letter+'「'+v.name+'」。回覆這個方案字母，即可依這個方向調整正式介面。';};
    document.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;const v=variants[Number(e.key)-1];if(v){e.preventDefault();setVariant(v.id);}});
    resizeObserver=new ResizeObserver(()=>draw());resizeObserver.observe(arena);setVariant(state.variant);
})(window);
