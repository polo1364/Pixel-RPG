(function(root){
    'use strict';
    // Local artwork only. Paths come from trusted catalogues, never saved item image URLs.
    const generatedMenu={'任務':'sidequests','坐騎':'mounts','支線記事':'sidequests','尋寶紀錄':'treasure','職業續作':'longform','補給清單':'supplies','行旅日誌':'journal','顯示地標名稱':'landmarks','隱藏地標名稱':'landmarks'};
    const special={
        starter_pack:'assets/shops/items/forging-material-chest.webp',
        reincarnation_chest:'assets/shops/items/forging-material-chest.webp',
        enhance_stone_bag:'assets/shops/items/enhance-stone-bag.webp',
        reforge_stone_box:'assets/shops/items/reforge-stone-box.webp',
        forge_guard_charm:'assets/shops/items/forge-guard-charm.webp',
        affix_lock_talisman:'assets/shops/items/affix-lock-talisman.webp',
        forging_material_chest:'assets/shops/items/forging-material-chest.webp',
    };
    const equipmentTypes=new Set(['weapon','shield','head','chest','legs','feet','gloves','ring','necklace','earring','armor','accessory']);
    function safe(path){return typeof path==='string'&&/^assets\/[a-zA-Z0-9_/-]+\.(png|webp)$/.test(path)?path:'';}
    // Stable revision changes the request URL before loading, bypassing pre-remaster browser caches.
    const remasteredArt=/^assets\/(?:items|equipment|companions|companion-equipment|pets|cards|shops\/items|cultivation\/(?:techniques|alchemy|forging|legacy-forging))\//;
    function imageURL(path){const source=safe(path);return source&&remasteredArt.test(source)?source+'?v=item-pixel-remaster-v2':source;}
    function itemPath(item){
        if(!item)return '';
        if(equipmentTypes.has(item.type))return safe(root.ItemCardUI?.equipmentArtImage(item));
        const kind=item.subtype || item.type;
        if(Object.hasOwn(special,kind))return special[kind];
        return safe(root.ItemCardUI?.itemArtImage(item));
    }
    function slotPath(slot){
        if(slot==='offhand')return 'assets/equipment/shields/woodgrain-round-shield-v2.webp';
        if(slot==='earring')return 'assets/equipment/earrings/bluestone-drop-earrings.webp';
        return ['weapon','head','chest','legs','feet','gloves','ring','necklace'].includes(slot)?`assets/equipment/initiate-path-${slot}.webp`:'';
    }
    function icon(path,fallback,className=''){
        const frame=document.createElement('span');frame.className='pj-art '+className;frame.setAttribute('aria-hidden','true');
        const text=document.createElement('span');text.textContent=fallback;frame.append(text);
        const source=safe(path);if(!source)return frame;
        const img=document.createElement('img');img.alt='';img.decoding='async';
        img.onload=()=>{text.hidden=true;frame.classList.add('has-art');};
        img.onerror=()=>{img.remove();text.hidden=false;frame.classList.remove('has-art');};
        img.src=imageURL(source);frame.append(img);return frame;
    }
    // Original dimensions + opaque bounds (alpha >= 128), measured from the NPC PNGs.
    const npcBounds={"curios-merchant": [1182, 1330, 267, 48, 1034, 1250], "axing": [1086, 1448, 263, 448, 777, 1246], "azhao": [1086, 1448, 351, 320, 738, 1278], "baishuang": [1086, 1448, 272, 335, 762, 1306], "chiheng": [1086, 1448, 332, 375, 755, 1254], "dugui": [1086, 1448, 286, 384, 792, 1249], "elder": [1086, 1448, 377, 319, 705, 1253], "fanglan": [1086, 1448, 271, 309, 789, 1293], "guide": [1086, 1448, 274, 375, 779, 1253], "herbalist": [1086, 1448, 291, 377, 771, 1288], "innkeeper": [1086, 1448, 331, 306, 755, 1277], "lingyu": [1086, 1448, 235, 331, 882, 1303], "luoxuan": [1086, 1448, 308, 302, 778, 1321], "lusheng": [1086, 1448, 311, 363, 778, 1322], "mengjian": [1086, 1448, 356, 394, 728, 1256], "merchant": [1086, 1448, 251, 345, 857, 1256], "qingwen": [1086, 1448, 363, 332, 723, 1265], "qisuan": [1086, 1448, 331, 281, 755, 1332], "smith": [1086, 1448, 250, 385, 815, 1289], "trainer": [1086, 1448, 315, 305, 771, 1255], "treekeeper": [1086, 1448, 308, 395, 753, 1266], "wenmo": [1086, 1448, 348, 356, 746, 1260], "xiaoman": [1086, 1448, 317, 362, 750, 1255], "xuanheng": [1086, 1448, 343, 260, 744, 1292], "yangong": [1086, 1448, 330, 429, 775, 1243], "yeqi": [1086, 1448, 325, 395, 761, 1276], "yuelie": [1086, 1448, 119, 227, 817, 1310], "zhouyuan": [1086, 1448, 295, 305, 826, 1263]};
    function portrait(npc){
        const frame=document.createElement('figure');frame.className='pl-portrait';
        const path=safe(npc.art),key=path.split('/').pop()?.replace('.png',''),bounds=npcBounds[key];
        // Redrawn residents show the large front pose that matches their new map sprite.
        const redrawn=safe(root.PixelNpcSheets?.portraits?.[npc.spriteFrame?`${npc.art}#${npc.spriteFrame.row},${npc.spriteFrame.column}`:npc.art]||'');
        if(redrawn){
            const crop=document.createElement('span');crop.className='pl-portrait-crop';
            const img=document.createElement('img');img.alt=npc.name;img.decoding='async';
            img.style.cssText='width:100%;height:100%;left:0;top:0;image-rendering:pixelated';
            img.onload=()=>{const ratio=img.naturalWidth/img.naturalHeight;crop.style.aspectRatio=String(ratio);crop.style.width=`min(100%, calc(var(--pl-portrait-height, 230px) * ${ratio}))`;};
            img.onerror=()=>{frame.hidden=true;};img.src=redrawn;crop.append(img);frame.append(crop);return frame;
        }
        if(path&&npc.spriteFrame){
            const crop=document.createElement('span');crop.className='pl-portrait-crop';
            const img=document.createElement('img');img.alt=npc.name;img.decoding='async';
            // Keep the atlas invisible until its individual body bounds are applied.
            img.hidden=true;
            img.onload=()=>{const region=root.PixelNPCIdentities?.spriteCrop(npc,img.naturalWidth,img.naturalHeight),body=region?.bounds;
                if(!body){frame.hidden=true;return;}
                crop.style.aspectRatio=`${body.width} / ${body.height}`;crop.style.width=`min(100%, calc(var(--pl-portrait-height, 230px) * ${body.width/body.height}))`;
                img.style.width=`${img.naturalWidth/body.width*100}%`;img.style.height=`${img.naturalHeight/body.height*100}%`;
                img.style.left=`${-body.x/body.width*100}%`;img.style.top=`${-body.y/body.height*100}%`;img.hidden=false;
            };
            img.onerror=()=>{frame.hidden=true;};img.src=path;crop.append(img);frame.append(crop);return frame;
        }
        if(path&&npc.ambient){
            const crop=document.createElement('span');crop.className='pl-portrait-crop';
            const img=document.createElement('img');img.alt=npc.name;img.decoding='async';
            img.style.cssText='width:100%;height:100%;left:0;top:0';
            img.onload=()=>{const ratio=img.naturalWidth/img.naturalHeight;crop.style.aspectRatio=String(ratio);crop.style.width=`min(100%, calc(var(--pl-portrait-height, 230px) * ${ratio}))`;};
            img.onerror=()=>{frame.hidden=true;};img.src=path;crop.append(img);frame.append(crop);return frame;
        }
        if(!path||!bounds){frame.hidden=true;return frame;}
        const [width,height,left,top,right,bottom]=bounds;
        const crop=document.createElement('span');crop.className='pl-portrait-crop';crop.style.aspectRatio=`${right-left} / ${bottom-top}`;crop.style.width=`min(100%, calc(var(--pl-portrait-height, 230px) * ${(right-left)/(bottom-top)}))`;
        const img=document.createElement('img');img.alt=npc.name;img.decoding='async';
        img.style.width=`${width/(right-left)*100}%`;img.style.height=`${height/(bottom-top)*100}%`;
        img.style.left=`${-left/(right-left)*100}%`;img.style.top=`${-top/(bottom-top)*100}%`;
        img.onerror=()=>{frame.hidden=true;};img.src=path;crop.append(img);frame.append(crop);return frame;
    }
    const resources={gold:'spirit-stone',shards:'equipment-fragment',cardShard:'card-shard',companionShard:'companion-shard',enhanceStone:'enhance-stone',reforgeStone:'reforge-stone',eternalSource:'eternal-source',dragonShard:'dragon-shard',mechaShard:'mecha-shard',voidShard:'void-shard',petShard:'pet-shard',rareMetal:'rare-metal',monsterCore:'monster-core'};
    function resourcePath(key){return Object.hasOwn(resources,key)?`assets/items/${resources[key]}.webp`:'';}
    function cardPath(card){const id=typeof card==='string'?card:card?.id;const current=root.CultivationCardSystem?.getCardTemplate(id);if(current)return safe(`assets/cards/${current.id}.webp`);const legacy=typeof CARDS!=='undefined'&&Object.hasOwn(CARDS,id)?CARDS[id]:null;return legacy?safe(root.ItemCardUI?.cardArtImage(legacy,legacy)):'';}
    // The existing progression sheets have 4 x 4 cells. Crop in CSS, never rescale the whole sheet into an icon.
    function atlas(sheet,index,fallback='',className=''){
        const frame=document.createElement('span');frame.className='pu-atlas '+className;frame.setAttribute('aria-hidden','true');const text=document.createElement('span');text.textContent=fallback;frame.append(text);
        if(!['title','daily-quest','talent','iteration'].includes(sheet)||!Number.isInteger(index)||index<0||index>15)return frame;
        const img=document.createElement('img');img.alt='';img.decoding='async';img.style.left=`-${index%4*100}%`;img.style.top=`-${Math.floor(index/4)*100}%`;img.onload=()=>{text.hidden=true;frame.classList.add('has-art');};img.onerror=()=>{img.remove();text.hidden=false;frame.classList.remove('has-art');};img.src=`assets/progression/${sheet}-atlas.webp`;frame.dataset.sheet=sheet;frame.dataset.cell=index;frame.append(img);return frame;
    }
    function titleBadge(title,cls=''){const categories={combat:0,collection:1,exploration:2,achievement:3,special:4,codex_monster:12,codex_elite:12,codex_boss:12,codex_equipment:13,codex_card:14,codex_zodiac:15};return atlas('title',categories[title?.category]??5,'銜',cls);}
    const questCells={kill:0,kill_elite:1,kill_boss:2,win_streak:0,perfect_battle:0,collect_equipment:5,collect_rare:5,collect_legendary:5,collect_shards:6,collect_gold:4,battles:0,battles_same_region:9,region_boss:2,switch_region:9,gain_exp:3,enhance:7,reforge:8,shop_purchase:4,fuse_card:12,salvage_card:12,collect_rare_card:12,level_up_card:12,equip_card:12,collect_card:12,feed_pet:14,level_up_pet:14,collect_pet_material:14,evolve_pet:14,battle_with_pet:14,complete_dungeon:10,complete_hard_dungeon:10,complete_different_dungeons:10,salvage_equipment:8,endless_floors:11};
    function questBadge(quest,cls=''){return atlas('daily-quest',questCells[quest?.type]??0,'榜',cls);}
    function hero(kind){const frame=document.createElement('span');frame.className='pu-hero';frame.setAttribute('aria-hidden','true');if(!['titles','daily-quests','talents','iteration'].includes(kind))return frame;const img=document.createElement('img');img.alt='';img.decoding='async';img.onerror=()=>frame.hidden=true;img.src=`assets/progression/${kind}-hero.webp`;frame.append(img);return frame;}
    function menu(label){if(Object.hasOwn(generatedMenu,label))return icon(`assets/ui-icons/${generatedMenu[label]}.png`,label[0],'pu-menu-art');if(label==='故事見聞錄')return atlas('daily-quest',3,'記','pu-menu-art');if(label==='迭代輪迴')return atlas('iteration',11,'迭','pu-menu-art');if(label==='天賦命盤')return atlas('talent',1,'賦','pu-menu-art');if(label==='流派共鳴')return atlas('talent',14,'鳴','pu-menu-art');if(label==='心境臺')return icon('assets/cultivation/techniques/ct_clear_mind.webp','心','pu-menu-art');if(label==='法寶閣')return icon('assets/cultivation/forging/cf_spirit_lamp.webp','器','pu-menu-art');if(label==='悟道臺')return icon('assets/cultivation/enlightenment/ce_combat_qi_rainbow.webp','悟','pu-menu-art');if(label==='功法研習')return icon('assets/cultivation/techniques/ct_azure_edge.webp','卷','pu-menu-art');if(['靈根養成','天時命格'].includes(label))return icon('assets/ui-icons/cultivation.png',label[0],'pu-menu-art');if(label==='修行境界')return icon('assets/ui-icons/cultivation.png','修','pu-menu-art');if(label==='百草丹房')return icon('assets/cultivation/alchemy/ca_dew_qi.webp','丹','pu-menu-art');if(label==='百煉鍛爐')return icon('assets/cultivation/forging/cf_pine_sword.webp','鍛','pu-menu-art');const paths={'無盡塔':'endless','五行秘境':'dungeon','時辰秘境':'dungeon','一般副本':'dungeon','奇物商人':'shop','套裝收藏':'equipment','碎片商集':'exchange','自動整備':'auto-equip','自動整備設定':'auto-equip','角色與裝備':'equipment','背包與道具':'bag','詳細屬性':'attributes','一般商店':'shop','卡牌冊':'card','旅伴':'companion','靈獸':'pet','查看世界總覽':'region','返回青禾村':'region','返回青雲城':'region','九職業角色名冊':'character'};if(Object.hasOwn(paths,label))return icon(`assets/ui-icons/${paths[label]}.png`,label[0],'pu-menu-art');if(label==='裝備工坊')return atlas('daily-quest',7,'鍛','pu-menu-art');if(label==='每日委託')return atlas('daily-quest',3,'榜','pu-menu-art');const cells={'成就紀錄':3,'稱號整備':10,'圖鑑':5,'保存進度':5};return Object.hasOwn(cells,label)?atlas('title',cells[label],label[0],'pu-menu-art'):null;}
    // 結算獎勵的顏色：裝備等照品階，資源照種類。
    function rewardTone(row,name,color){name=String(name||'');row.classList.add('pr-tone');row.dataset.tone=color?'rarity':name.endsWith('靈石')?'gold':/歷練|修為/.test(name)?'exp':name.includes('碎片')?'shard':'material';if(color)row.style.setProperty('--reward-tone',color);return row;}
    root.PixelUIArt={rewardTone,itemPath,slotPath,imageURL,icon,portrait,resourcePath,cardPath,atlas,titleBadge,questBadge,hero,menu};
})(window);
