(function(root){
    'use strict';
    const kinds={dialogue:'人物對話',narrative:'行旅敘事',evidence:'線索證言',decision:'你的決定',receipt:'收錄結果'};
    const groups={
        attack:['對魔尊傷害','對妖獸傷害','對妖王傷害','區域傷害','首領傷害','暴擊傷害','無視防禦','攻擊力','攻擊','傷害','暴擊率','暴擊','暴傷','連擊率','穿甲','穿透'],
        defense:['傷害減免','格擋減傷','格擋率','防禦力','閃避率','防禦','減傷','格擋','閃避','護盾'],
        health:['生命回復','氣血回復','最大氣血','回復量','生命','氣血','體力','吸血','回復','恢復'],
        utility:['歷練加成','金幣加成','修煉效率','行囊容量','專業經驗','幸運值','成功率','丹道','器道','速度','命中率','命中','持續','持有','數量'],
        resource:['材料靈石','裝備碎片','輪迴碎片','卡牌碎片','旅伴碎片','靈獸碎片','強化石','重鑄石','免費機會','免費','靈石','金幣','碎片','藥材','材料'],
        progression:['悟道點數','迭代點數','討伐記錄','悟道點','迭代點','修為','歷練','等級','境界','收錄'],
        fire:['火屬性','火元素','火靈根'],water:['水屬性','水元素','水靈根'],wood:['木屬性','木元素','木靈根'],metal:['金屬性','金元素','金靈根'],earth:['土屬性','土元素','土靈根']
    };
    const labels=Object.values(groups).flat().sort((a,b)=>b.length-a.length);
    const escape=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    function category(label){return Object.keys(groups).find(key=>groups[key].includes(label))||'neutral';}
    function kind(value){return Object.hasOwn(kinds,value)?value:'narrative';}
    function textInto(element,text,options={}){
        const value=String(text??'');element.replaceChildren();element.classList.add('px-copy');
        if(options.kind)element.dataset.kind=kind(options.kind);
        const terms=(Array.isArray(options.emphasis)?options.emphasis:[]).filter(t=>typeof t==='string'&&t.length).sort((a,b)=>b.length-a.length);
        const pattern=new RegExp('「[^「」\\n]+」|『[^『』\\n]+』'+(terms.length?'|'+terms.map(escape).join('|'):''),'g');
        let start=0;
        for(const match of value.matchAll(pattern)){
            element.append(document.createTextNode(value.slice(start,match.index)));
            const mark=document.createElement('mark');mark.className='px-key';mark.textContent=match[0];element.append(mark);start=match.index+match[0].length;
        }
        element.append(document.createTextNode(value.slice(start)));return element;
    }
    function prose(text,options={}){const p=document.createElement('p');p.className='px-prose';p.dataset.kind=kind(options.kind);return textInto(p,text,options);}
    function label(speaker,type='dialogue'){
        const node=document.createElement('small');node.className='px-speaker';node.dataset.kind=kind(type);
        node.textContent=(speaker?String(speaker)+' · ':'')+kinds[kind(type)];return node;
    }
    function stats(text){
        const value=String(text??''),node=document.createElement('p');node.className='px-stats';
        function tokens(fragment,parent){
            const pattern=new RegExp(labels.map(escape).join('|')+'|[+−-]?\\d[\\d,]*(?:\\.\\d+)?%?|=','g');let start=0,group='neutral',total=false;
            for(const match of fragment.matchAll(pattern)){
                parent.append(document.createTextNode(fragment.slice(start,match.index)));
                const token=match[0],span=document.createElement('span'),isLabel=labels.includes(token);
                if(isLabel){group=category(token);total=false;}
                const tone=isLabel?group:token==='='?'total':token.startsWith('+')?'gain':/^[−-]/.test(token)?'loss':total?'total':group;
                total=token==='=';
                span.className='px-stat px-'+tone+(isLabel?' px-stat-label':'');span.textContent=token;parent.append(span);start=match.index+token.length;
            }
            parent.append(document.createTextNode(fragment.slice(start)));
        }
        // Native base-stat pairs occupy the first line; later element/affix prose stays intact.
        const end=value.indexOf('\n'),primary=end<0?value:value.slice(0,end),names=labels.map(escape).join('|');
        if(new RegExp('^\\s*(?:'+names+')[:：]').test(primary)){
            const pairs=[...primary.matchAll(new RegExp('(^|[ \\t])(?:'+names+')[:：]','g'))].map(m=>m.index+m[1].length);
            tokens(primary.slice(0,pairs[0]),node);
            pairs.forEach((start,index)=>{const row=document.createElement('span');row.className='px-stat-row';tokens(primary.slice(start,pairs[index+1]??primary.length),row);node.append(row);});
            if(end>=0)tokens(value.slice(end),node);
        }else tokens(value,node);
        return node;
    }
    function rarity(text,grade='common'){
        const node=document.createElement('span');node.className='px-rarity';node.dataset.rarity=/^[a-z]+$/.test(String(grade))?grade:'common';node.textContent=String(text??'');return node;
    }
    function statsInto(element,text){element.replaceChildren(...stats(text).childNodes);element.classList.add('px-stats');return element;}
    const states={
        warning:['尚未生效','不生效','未生效','尚未開放','尚未解鎖','尚未收錄','未解鎖','未開通','未開放','未啟用','未持有','未取得','未收錄','未裝備','尚無','未達','不足','尚缺','失敗','禁止','無法','不可逆','永久移除'],
        gain:['已完成','已通關','已解鎖','已開通','已領取','已保存','已收錄','保存成功','操作成功','製作成功','待領取','獲得','回收','退還'],
        loss:['領悟消耗','消耗','花費','總價','價格'],
    };
    const stateLabels=Object.values(states).flat();
    const semanticPattern=new RegExp([...labels,...stateLabels].sort((a,b)=>b.length-a.length).map(escape).join('|')+'|Lv\\.\\d+|(?<!\\d)[+−-]?\\d(?:\\d|,(?=\\d))*(?:\\.\\d+)?%?','g');
    function toneFor(text){const label=labels.find(label=>String(text).includes(label));return label?category(label):'neutral';}
    function contextTone(element){
        if(element.closest('.px-cost,[class$="-cost"],[class*="-cost "]'))return 'loss';
        if(element.closest('[class$="-warning"],[class$="-error"],[class$="-danger"]'))return 'warning';
        const cell=element.closest('dd,td');
        if(cell)return toneFor(cell.tagName==='DD'?cell.previousElementSibling?.textContent:cell.closest('tr')?.querySelector('th')?.textContent);
        if(['B','STRONG','SPAN'].includes(element.tagName))return toneFor(element.previousElementSibling?.textContent);
        return 'neutral';
    }
    function semanticText(text,initial='neutral'){
        const fragment=document.createDocumentFragment();let start=0,previous=0,tone=initial,cost=initial==='loss',changed=false;
        for(const match of text.matchAll(semanticPattern)){
            if(/[，,；;。\n]/.test(text.slice(previous,match.index))){tone=initial;cost=initial==='loss';}
            previous=match.index+match[0].length;
            const token=match[0],isLabel=labels.includes(token),state=Object.keys(states).find(key=>states[key].includes(token));
            if(isLabel)tone=category(token);
            if(state){tone=state;cost=state==='loss';}
            if(token.startsWith('Lv.'))tone='progression';
            const number=/^[+−-]?\d/.test(token),color=number?(cost?'loss':token.startsWith('+')?'gain':/^[−-]/.test(token)?'loss':tone):tone;
            if(color==='neutral')continue;
            fragment.append(document.createTextNode(text.slice(start,match.index)));
            const span=document.createElement('span');span.className='px-semantic px-'+color;span.textContent=token;fragment.append(span);
            start=match.index+token.length;changed=true;
        }
        fragment.append(document.createTextNode(text.slice(start)));return changed?fragment:null;
    }
    const observed=new WeakMap();
    function darkSurface(element){
        const layers=[];let color=[236,231,223];
        for(let node=element;node;node=node.parentElement){
            const rgb=(getComputedStyle(node).backgroundColor.match(/[\d.]+/g)||[]).map(Number);
            if(rgb.length<3)continue;layers.push(rgb);if((rgb[3]??1)===1)break;
        }
        for(const rgb of layers.reverse()){const alpha=rgb[3]??1;color=rgb.slice(0,3).map((value,index)=>value*alpha+color[index]*(1-alpha));}
        const light=color.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
        return light<.25;
    }
    function enhance(host){
        // Decorate text nodes only: controls, listeners, literal text and existing rich prose stay intact.
        const walker=document.createTreeWalker(host,NodeFilter.SHOW_TEXT),nodes=[],surfaces=new WeakMap();
        while(walker.nextNode())nodes.push(walker.currentNode);
        const replacements=[];
        for(const node of nodes){
            const parent=node.parentElement;
            if(!parent||!node.textContent.trim()||parent.closest('button,a,[role=button],input,textarea,select,option,script,style,svg,progress,meter,time,[aria-hidden=true],.px-semantic,.px-stats,.px-copy,.px-rarity,.px-key,.px-enhancement'))continue;
            const fragment=semanticText(node.textContent,contextTone(parent));if(!fragment)continue;
            if(!surfaces.has(parent))surfaces.set(parent,darkSurface(parent));
            if(surfaces.get(parent))fragment.querySelectorAll('.px-semantic').forEach(span=>span.classList.add('px-on-dark'));
            replacements.push([node,fragment]);
        }
        // Finish measuring surfaces before changing DOM: paginated catalogues
        // otherwise relayout every column once for each decorated text node.
        for(const [node,fragment] of replacements)node.replaceWith(fragment);
    }
    function observe(host){
        if(observed.has(host))return;
        const options={childList:true,subtree:true,characterData:true};
        const refresh=()=>{observer.disconnect();try{enhance(host);}finally{observer.observe(host,options);}};
        const observer=new MutationObserver(refresh);observed.set(host,observer);refresh();
    }
    root.PixelReadability={prose,textInto,stats,statsInto,label,rarity,category,enhance,observe};
})(window);
