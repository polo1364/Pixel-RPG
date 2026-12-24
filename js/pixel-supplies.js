(function(root){
    'use strict';
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function render(host){
        host.replaceChildren();host.classList.add('psu-supplies');
        const heading=el('header','psu-heading');heading.tabIndex=-1;
        heading.append(el('h3','','隨身生命藥'),el('p','','戰鬥中請在自己的回合選擇「用藥」。自動戰鬥時，先切回手動。'));
        const bonus=4*(root.ClassTalents?.rank(gameState,'support-06')||0);
        if(bonus)heading.append(el('p','',`藥理：回復量 +${bonus}%。以下為藥品基礎效果。`));
        const stock=el('section','psu-stock');
        const available=getAvailableHPPotions(),list=el('ul','psu-potions');
        for(const potion of available){const items=gameState.inventory.filter(i=>i.type==='consumable'&&i.name===potion.name&&i.subtype&&(i.subtype.includes('hp_percent')||i.subtype.includes('hp_fixed')||i.subtype==='hp'||i.subtype==='hp_potion'));
            const item=items[0],row=el('li'),copy=el('div');copy.append(el('strong','',potion.name),el('small','',item.description||'依原藥品效果回復生命'));row.append(root.PixelUIArt.icon(root.PixelUIArt.itemPath(item),'藥'),copy,el('span','psu-count',`×${items.reduce((n,i)=>n+(i.quantity||1),0)}`));list.append(row);
        }
        if(!available.length)stock.append(el('p','psu-empty','尚未攜帶生命藥，可先至商店補給。'));else stock.append(list);
        stock.append(el('p','psu-stock-note','氣血與體力混合藥請到行囊使用。'));
        const links=el('div','psu-links');links.append(el('p','',root.PixelServiceAccess?.contact('bag')),el('p','',root.PixelServiceAccess?.contact('shop')));stock.append(links);host.append(heading,stock);
    }
    root.PixelSupplies={render};
})(window);
