(function(root){
    'use strict';
    const species = [
        ['boy','小禾','村中孩童',34,['小禾舉起竹蜻蜓：風停了也能轉，看我搓給你看！他往空地退了一步。','他把玩具收進腰袋，指了指村裡的路：娘說天黑以前要回家，過橋時也不能追著跑。']],
        ['girl','阿桃','村中孩童',33,['阿桃蹲在花盆旁，正在數今天新開的花。她看見你，把紅緞帶往耳後攏了攏。','我想把花的名字都記下來。她認真地說，等明天再來，也許會多開一朵。']],
        ['little-child','小糰','年幼村童',27,['小糰抱著熱饅頭，抬頭看了看你，又小心吹了兩口氣。街坊讓他在院裡等家人。','他指著饅頭笑起來，沒有往馬路上跑。你放慢腳步，給他留出一塊安靜的地方。']],
        ['young-herbalist','青芽','採藥小學徒',35,['青芽把草葉分成幾小堆，請你別踩到晾曬的竹席。她還在跟著藥師認葉形。','每一種都得先問師傅，不能拿陌生的葉子試吃。她把沒有辨清的那一籃另外收好。']],
        ['cat','橘團','村落家貓',22,['橘團從爪子後抬起頭，尾巴尖輕輕一擺。你停在牠身旁，牠便繼續整理鬍鬚。','牠朝屋簷望了望，舒服地瞇起眼睛。這裡有人照料牠，不需要餵食或帶牠離村。']],
        ['dog','阿黃','看家犬',29,['阿黃嗅了嗅你的靴邊，耳朵慢慢放鬆。牠認得村中走路的聲音，沒有攔住你。','你輕聲招呼，牠便搖起尾巴，又望回自家的院子。牠守著這裡，不會跟你進入戰鬥。']],
        ['hen','花尾','院中家禽',20,['花尾側著頭看你，爪子在地上刨了兩下。牠避開你的腳步，繼續尋找草間的小蟲。','你稍稍退開，牠便咕咕叫著把翅膀收好。院子裡的水和糧食由村民照料。']],
        ['rabbit','雪團','草間白兔',21,['雪團豎起耳朵，鼻尖輕輕動了幾下。你停住腳步，牠便不再急著躲進草裡。','牠靠在草叢邊，望著風吹過的葉子。你靜靜看了一會，沒有驚動牠，也沒有採集牠。']],
        ['deer','斑角','林間小鹿',39,['斑角抬起頭，耳朵朝你的方向轉動。你放低聲音，牠仍保留著一段安心的距離。','牠身上的斑點像林間碎光，呼吸平穩。你記下這場相遇，讓牠繼續留在自己的林地。']],
        ['goat','豆角','村落山羊',30,['豆角嚼著嘴裡的草，脖子上的小鈴輕輕響了一聲。牠看了你一眼，又低下頭。','村民把水桶放在院邊，牠並不缺少照料。你摸了摸欄邊的木頭，沒有牽走牠。']],
        ['crane','白翎','水岸仙鶴',40,['白翎收著長翅，站在岸邊觀察水紋。你停下來，牠也沒有驟然張翅飛走。','風掠過牠的頸羽，水面又恢復平靜。你保持距離，讓這段岸邊仍留給牠休息。']],
        ['fox','赤耳','林間赤狐',28,['赤耳回頭看你，尾巴在身側繞出一道弧。你沒有追趕，牠便停在林邊望了一會。','牠對陌生旅人仍有戒心，卻沒有攻擊的意思。你記住牠的毛色，然後讓開牠的去路。']],
        ['stone-beast','苔甲','守地石獸',44,['苔甲身上的青苔微微起伏，石眼緩緩朝你轉來。牠守著石間的泉脈，氣息平和。','你觀察牠的靈紋，沒有碰觸或挑釁。石獸低下頭，繼續守候這片安靜的土地。']],
        ['wood-spirit','芽靈','林間木靈',29,['芽靈頭頂的新葉隨風搖晃，牠好奇地向你歪了歪頭。林間的靈氣在牠身旁聚散。','你輕聲招呼，牠便用短短的枝手回應。牠不出售物品，也不索取供奉，只喜歡有人慢慢走過。']],
        ['qilin','青麟','幼年麒麟',43,['青麟的角間浮著淡淡雲氣。牠打量你的氣息，爪邊的光便慢慢平息下來。','牠是此地休憩的靈獸，不會加入你的出戰名冊。你觀察牠的鱗色，沒有驚擾牠的休息。']],
        ['spirit-fox','霜尾','月華靈狐',34,['霜尾睜開眼睛，尾尖掠過一道淡白靈光。你放緩呼吸，牠便安靜地望著你。','牠守望這段古道，沒有引你走向岔路。你記下這次相逢，依照原本的道路繼續前行。']],
    ].map(([id,name,role,figureHeight,lines])=>Object.freeze({id,name,role,figureHeight,lines,
        art:`assets/pixel-world/life/${id}.png`,ambient:true,interaction:figureHeight<36&&['boy','girl','little-child','young-herbalist'].includes(id)?'交談':'觀察'}));
    const propNames=['貨物手車','市集攤棚','木箱與陶罐','石井','庭院長凳','盆栽花叢','晾曬竹架','草料堆',
        '礦石貨箱','石燈','漁網竹架','舊石碑','靈光菌叢','水岸蘆花','香爐','書茶案'];
    // Ground contact width/depth as fractions of the drawn square. Tall foliage and roofs stay above it.
    const propFeet=[[.9,.5],[.9,.52],[.88,.48],[.8,.56],[.9,.42],[.64,.3],[.9,.26],[.82,.42],
        [.86,.46],[.46,.28],[.9,.26],[.7,.25],[.8,.25],[.8,.2],[.5,.3],[.9,.5]];
    const sceneryFeet=[[.3,.2],[.68,.25],[.3,.2],[.42,.25],[.65,.35],[.55,.3],[.45,.22],null,
        [.75,.2],[.95,.3],null,[.65,.4],null,null,null,[.42,.27]];
    function collisionBounds(p){
        if(p.furniture)return null; // Interior furniture already owns solid terrain cells.
        if(p.feature!==undefined)return (root.PixelMapFeatures||require('./pixel-map-features.js')).collision(p);
        const size=p.size||2;
        let feet,bottom=p.y+.85+size*.012;
        if(p.decoration!==undefined)feet=propFeet[p.decoration];
        else if(p.solid||[0,1,2,3,6,15].includes(p.sprite)){
            feet=sceneryFeet[p.sprite];
            bottom=p.y+.85+size*([0,1,2,3,8,11].includes(p.sprite)?.04:p.sprite===9?-.06:0);
        }
        if(!feet)return null;
        return {left:(p.x+.5-size*feet[0]/2)*32,right:(p.x+.5+size*feet[0]/2)*32,
            top:(bottom-size*feet[1])*32,bottom:bottom*32};
    }
    const themeActors={jade:[8,7,13],stone:[12,7],autumn:[11,8,13],nether:[15,12],cloud:[10,14],
        ruin:[12,15],star:[15,14],court:[10,14],gold:[14,12],chaos:[15,12],wood:[13,8],fire:[12,11],water:[10,15],earth:[12,9],metal:[12,14]};
    function ambient(map){
        const e=map.entry;if(e.chronicle)return [];
        let indices;
        if(e.kind==='village')indices=[0,1,4,5,6,9];
        else if(e.kind==='town')indices=[0,1,2,3,4,5,10];
        else if(e.kind==='interior')indices=e.roomType==='inn'?[2,4]:e.roomType==='herbs'?[3]:e.roomType==='home'?[1,4]:[4];
        else indices=themeActors[e.theme]||[12,13];
        const anchors=e.kind==='interior'?[[17,11],[10,18]]:e.kind==='town'?[[24,26],[35,27],[21,32],[30,23],[15,25],[42,27],[27,17]]:
            e.kind==='village'?[[14,21],[22,23],[8,25],[18,27],[26,27],[21,14]]:[[map.spawn.x-5,map.spawn.y-5],[map.spawn.x+5,map.spawn.y-7],[15,17]];
        return indices.map((index,i)=>{const npc={...species[index],id:`ambient:${map.id}:${species[index].id}`,species:species[index].id,
            mapId:map.id,x:anchors[i%anchors.length][0],y:anchors[i%anchors.length][1]};
            return root.PixelNPCIdentities?root.PixelNPCIdentities.decorate(npc):npc;});
    }
    function alignBridges(map){
        const seen=new Set(),bridges=[];
        for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
            const key=x+','+y;if(map.tiles[y][x]!=='bridge'||seen.has(key))continue;
            const cells=[{x,y}];seen.add(key);
            for(let i=0;i<cells.length;i++)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
                const nx=cells[i].x+dx,ny=cells[i].y+dy,k=nx+','+ny;
                if(map.tiles[ny]?.[nx]==='bridge'&&!seen.has(k)){seen.add(k);cells.push({x:nx,y:ny});}
            }
            const left=Math.min(...cells.map(c=>c.x)),right=Math.max(...cells.map(c=>c.x));
            const top=Math.min(...cells.map(c=>c.y)),bottom=Math.max(...cells.map(c=>c.y));
            // Fill the full deck, rather than leaving an L-shaped plank beside the river bend.
            for(let yy=top;yy<=bottom;yy++)for(let xx=left;xx<=right;xx++){
                if(['grass','water','path','bridge'].includes(map.tiles[yy][xx])){
                    map.tiles[yy][xx]='bridge';seen.add(xx+','+yy);
                }
            }
            const horizontal=right-left<=bottom-top+2;
            if(horizontal)for(const yy of [top-1,bottom+1])for(let xx=left;xx<=right;xx++){
                if(map.tiles[yy]?.[xx]==='grass')map.tiles[yy][xx]='water';
            }
            bridges.push({left,right,top,bottom,horizontal});
        }
        return bridges;
    }
    function bounds(p){
        const size=p.size||2;return {left:p.x+.5-size/2,right:p.x+.5+size/2,top:p.y+.85-size*.94,bottom:p.y+.85+size*.06};
    }
    function clearOfBridges(p,bridges){
        const b=bounds(p);return bridges.every(q=>b.right<=q.left-.25||b.left>=q.right+1.25||b.bottom<=q.top-.25||b.top>=q.bottom+1.25);
    }
    function clearOfActors(p,actors){
        const b=bounds(p);return actors.every(n=>b.right<=n.x-1||b.left>=n.x+2||b.bottom<=n.y-1.5||b.top>=n.y+1.5);
    }
    function alignScenery(props,bridges,width,height){
        for(const p of props){
            if(p.solid!==false||clearOfBridges(p,bridges))continue;
            const cells=[];
            for(let y=Math.max(2,p.y-8);y<Math.min(height-2,p.y+9);y++)for(let x=Math.max(2,p.x-8);x<Math.min(width-2,p.x+9);x++)cells.push({x,y});
            cells.sort((a,b)=>(a.x-p.x)**2+(a.y-p.y)**2-((b.x-p.x)**2+(b.y-p.y)**2));
            const c=cells.find(c=>{
                const candidate={...p,...c},b=bounds(candidate);
                return b.left>=0&&b.right<width&&b.top>=0&&b.bottom<height&&clearOfBridges(candidate,bridges)
                    &&props.every(q=>q===p||Math.hypot(c.x-q.x,c.y-q.y)>=(p.size+q.size)/2);
            });
            if(c){p.x=c.x;p.y=c.y;}
        }
    }
    function decorate(map){
        if(map.entry.chronicle)return map;
        const e=map.entry,indoor=e.kind==='interior';
        const actors=ambient(map);
        const choices=indoor?(e.roomType==='forge'?[2,8,9]:e.roomType==='herbs'?[5,6,2]:e.roomType==='study'?[15,14,5]:[5,15,2]):
            e.kind==='town'?[1,2,4,5,9,0]:e.kind==='village'?[3,4,5,6,7,2]:
            ['stone','metal','earth'].includes(e.theme)?[8,11,9]:['cloud','court','gold','star'].includes(e.theme)?[11,14,9,5]:
            ['nether','chaos','water'].includes(e.theme)?[13,12,11]:[5,12,11,13];
        const anchors=indoor?[[11,7],[18,7],[10,13],[27,18]]:e.kind==='town'?[[15,23],[24,24],[36,24],[42,29],[20,30],[30,30],[24,15],[34,15]]:
            e.kind==='village'?[[7,19],[15,19],[21,13],[28,15],[18,28],[26,27],[36,27],[39,14],[29,23],[6,25]]:
            [[map.spawn.x-6,map.spawn.y-4],[map.spawn.x+6,map.spawn.y-5],[14,14],[20,10],[38,20],[10,26],[30,27]];
        const placed=[];
        for(let i=0;i<anchors.length;i++){
            const index=choices[i%choices.length],size=index===1?2.7:[0,3,6,10,15].includes(index)?2.1:1.6;
            const [ax,ay]=anchors[i];let candidate=null;
            const cells=[];for(let y=3;y<map.height-2;y++)for(let x=3;x<map.width-2;x++)cells.push({x,y});
            cells.sort((a,b)=>(a.x-ax)**2+(a.y-ay)**2-((b.x-ax)**2+(b.y-ay)**2));
            for(const c of cells){
                if(Math.hypot(c.x-ax,c.y-ay)>5)break;
                const p={...c,size},b=bounds(p);
                if(!clearOfBridges(p,map.bridges||[])||!clearOfActors(p,actors)||map.portals.some(q=>Math.hypot(c.x-q.x,c.y-q.y)<3)||map.stations.some(q=>Math.hypot(c.x-q.x,c.y-q.y)<2)||Math.hypot(c.x-map.spawn.x,c.y-map.spawn.y)<2)continue;
                // All of the artwork must fit on its surface, not only its foot tile.
                let fits=true;
                for(let y=Math.floor(b.top);y<=Math.floor(b.bottom);y++)for(let x=Math.floor(b.left);x<=Math.floor(b.right);x++){
                    if(!(indoor?['floor','rug']:['grass','stone']).includes(map.tiles[y]?.[x]))fits=false;
                }
                if(!fits||map.props.concat(placed).some(q=>Math.hypot(c.x-q.x,c.y-q.y)<(q.size||q.w||2)/2+size/2))continue;
                candidate={...p,decoration:index,name:propNames[index],solid:!!propFeet[index]};break;
            }
            if(candidate)placed.push(candidate);
        }
        map.props.push(...placed);return map;
    }
    const api={species,propNames,ambient,alignBridges,alignScenery,clearOfBridges,clearOfActors,decorate,collisionBounds};
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelWorldLife=api;
})(typeof window!=='undefined'?window:globalThis);
