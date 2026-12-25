(function(root){
    'use strict';
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function render(host){
        host.replaceChildren();host.classList.add('psu-supplies');
        const heading=el('header','psu-heading');heading.tabIndex=-1;
        heading.append(el('h3','','隨身生命藥'),el('p','','手動戰鬥時，在自己的回合選擇「用藥」。'));
        const bonus=4*(root.ClassTalents?.rank(gameState,'support-06')||0);
        if(bonus)heading.append(el('p','',`藥理：回復量 +${bonus}%。以下為藥品基礎效果。`));
        const auto=el('section','psu-auto'),choices=el('div','psu-choices');choices.setAttribute('role','group');choices.setAttribute('aria-label','自動戰鬥喝藥門檻');
        const paint=()=>{const now=root.PixelSettings.getSnapshot().autoPotion;for(const b of choices.children)b.setAttribute('aria-pressed',String(Number(b.dataset.healAt)===now));};
        for(const value of [0,30,40,50,70]){const b=el('button','',value?`低於 ${value}%`:'不喝藥');b.type='button';b.dataset.healAt=value;b.onclick=()=>{root.PixelSettings.update({autoPotion:value});root.playSound?.('ui_confirm');paint();};choices.append(b);}
        paint();auto.append(el('h4','','自動戰鬥回血'),choices,el('p','','氣血低於門檻時，先用回血招式，沒有可用的才喝藥。戰鬥外不會自動喝藥。'));
        const stock=el('section','psu-stock');
        const available=getAvailableHPPotions(),list=el('ul','psu-potions');
        for(const potion of available){const items=gameState.inventory.filter(i=>i.type==='consumable'&&i.name===potion.name&&i.subtype&&(i.subtype.includes('hp_percent')||i.subtype.includes('hp_fixed')||i.subtype==='hp'||i.subtype==='hp_potion'));
            const item=items[0],row=el('li'),copy=el('div');copy.append(el('strong','',potion.name),el('small','',item.description||'依原藥品效果回復生命'));row.append(root.PixelUIArt.icon(root.PixelUIArt.itemPath(item),'藥'),copy,el('span','psu-count',`×${items.reduce((n,i)=>n+(i.quantity||1),0)}`));list.append(row);
        }
        if(!available.length)stock.append(el('p','psu-empty','尚未攜帶生命藥，可先至商店補給。'));else stock.append(list);
        stock.append(el('p','psu-stock-note','氣血與體力混合藥請到行囊使用。'));
        const links=el('div','psu-links');links.append(el('p','',root.PixelServiceAccess?.contact('bag')),el('p','',root.PixelServiceAccess?.contact('shop')));stock.append(links);host.append(heading,auto,stock);
    }
    root.PixelSupplies={render};
})(window);
