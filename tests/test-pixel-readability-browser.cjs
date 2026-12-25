'use strict';
const {approachCurios}=require('./pixel-curios-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,approach:storyApproach,lines}=require('./test-pixel-story.cjs');
const {approach:sideApproach}=require('./test-pixel-sidequests.cjs');
const out=path.resolve(__dirname,'../tmp/readability-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],colors=[];function check(v,t){assert.ok(v,t);results.push(t);}
async function inspect(p,mode,surface){
    const rows=await p.evaluate(()=>{
        const rgb=value=>(value.match(/[\d.]+/g)||[]).map(Number).slice(0,3);
        const light=color=>rgb(color).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
        return [...document.querySelectorAll('#pj-panel[open] :is(.ped-vs-cell,.ped-vs-cell *,.px-stat,.px-speaker,.px-rarity,.px-key,.px-copy,.pj-positive,.pj-negative,.pf-stats th,.pf-stats td,.pv-stats dt,.pv-stats dd,button:enabled),#pl-service[open] :is(.px-copy,.px-speaker,.px-key,button:enabled)')].filter(n=>n.getBoundingClientRect().width&&n.getBoundingClientRect().height).map(n=>{
            let parent=n,background='rgb(236, 231, 223)',stops=null;while(parent){const s=getComputedStyle(parent),bg=s.backgroundColor,found=s.backgroundImage.includes('gradient(')?s.backgroundImage.match(/rgba?\([^)]*\)/g):null;if(found&&found.every(c=>c.startsWith('rgb('))){stops=found;break;}if(bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent'){background=bg;break;}parent=parent.parentElement;}
            const style=getComputedStyle(n),a=light(style.color),ratio=c=>{const b=light(c);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);};if(stops)background=stops.reduce((x,y)=>ratio(y)<ratio(x)?y:x); // opaque gradients: judge the least readable stop
            return {class:n.className,text:n.textContent,color:style.color,background,contrast:ratio(background)};
        });
    });check(rows.length>0,mode+' '+surface+' semantic text exists');
    for(const row of rows)check(row.contrast>=4.5,mode+' '+surface+' '+row.class+' contrast '+row.contrast.toFixed(2));colors.push({mode,surface,rows});
    const panel=p.locator('#pj-panel[open],#pl-service[open]');check(await panel.evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' '+surface+' no horizontal overflow');
    check(await panel.evaluate(n=>[...n.querySelectorAll('.pst-dialogue-actions button,.ps-actions button,.pj-detail>button')].filter(b=>b.getBoundingClientRect().height).every(b=>b.getBoundingClientRect().height>=44)),mode+' '+surface+' buttons >=44px');
    if(surface.endsWith('receipt'))await panel.locator('.pf-receipt button,.pk-receipt button').last().scrollIntoViewIfNeeded();
    await p.screenshot({path:path.join(out,mode+'-'+surface+'.png')});
}
async function main(){const browser=await chromium.launch();try{
    for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
        const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
        await p.evaluate(()=>PixelJourney.open('bag'));await p.locator('.pj-item').filter({hasText:'出生禮包'}).click();await p.getByRole('button',{name:'使用物品',exact:true}).click();await inspect(p,mode,'starter-rewards');await p.getByRole('button',{name:'整理行囊',exact:true}).click();
        const item=await p.evaluate(()=>{
            const candidate=gameState.inventory.find(i=>getPlayerEquipmentSlot(i)==='weapon');Object.assign(candidate,{enhance:3,atk:60,def:30,hp:100,crit:5,speed:3,hpRegen:2,expBonus:4,goldBonus:5,element:'fire',rarity:'legendary',description:'字面描述 <img src=x onerror=alert(1)>',equipmentAffix:{type:'special',data:{description:'命中+4%，持續 5 戰 <b>原樣</b>',rarity:'rare',color:'#8067C7'}}});
            gameState.player.equipment.weapon={...candidate,id:'equipped-readability-fixture',atk:90,def:10,hp:50,enhance:0};PixelJourney.refresh();return {id:candidate.id};
        });await p.locator(`[data-item-id="${item.id}"]`).click();
        if(mode==='landscape'){ // phone landscape shows the two-column comparison instead of the itemised sheet
        check(await p.evaluate(()=>{const d=document.querySelector('.ped-versus');return d.querySelectorAll('.ped-vs-stat[data-side=next]').length>=6&&d.innerText.includes('<b>原樣</b>')&&!d.querySelector('img[src=x]');}),mode+' comparison keeps affix markup literal');
        check(await p.locator('.ped-vs-head[data-side=next]').innerText().then(t=>t.includes('通玄 +3')),mode+' comparison shows rarity and enhancement');
        check(await p.locator('.ped-vs-delta[data-trend=up]').count()>0&&await p.locator('.ped-vs-delta[data-trend=down]').count()>0,mode+' signed gains and losses');
        await inspect(p,mode,'bag-compare');
        }else{
        check(await p.evaluate(()=>{const d=document.querySelector('.pj-detail');return d.querySelectorAll('.ped-stat').length>=6&&d.innerText.includes('基礎 60 ＋ 強化')&&!d.querySelector('img[src=x],b');}),mode+' itemised equipment stats stay literal');
        check(await p.locator('.pj-detail img[src="x"]').count()===0,mode+' description markup remains text');
        check(await p.locator('.pj-detail .px-rarity').innerText()==='通玄',mode+' visible rarity text');check(await p.locator('.pj-detail .px-enhancement').innerText()==='強化 +3',mode+' explicit enhancement');
        check(await p.locator('.pj-detail .pj-positive').count()>0&&await p.locator('.pj-detail .pj-negative').count()>0,mode+' signed gains and losses');
        await inspect(p,mode,'bag-compare');await p.locator('.pj-detail .ped-stat').nth(3).scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,mode+'-stat-rows.png')});await p.locator('.pj-stat-grid').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,mode+'-signed-comparison.png')});
        }
        await p.evaluate(()=>{for(const grade of EquipmentRaritySystem.grades||[]){const badge=PixelReadability.rarity(grade.label,grade.id);document.querySelector('.pj-detail').append(badge);}});
        await inspect(p,mode,'rarity-badges');await p.evaluate(()=>PixelJourney.open('character'));await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot=weapon]')).click();await inspect(p,mode,'equipment');await p.keyboard.press('Escape');
        check(!await p.locator('#pj-panel').isVisible(),mode+' equipment Escape closes');
        await p.evaluate(()=>{gameState.player.gold=100000;gameState.materials.enhanceStone=100;Math.random=()=>0;PixelServiceAccess.withContinuation('workshop',()=>PixelJourney.open('workshop'));});
        const key=await p.evaluate(id=>'bag:'+gameState.inventory.findIndex(i=>String(i.id)===String(id)),item.id);await p.locator(`.pf-item[data-key="${key}"]`).click();await p.locator('.pf-effects summary').click();
        check(await p.locator('.pf-effects .px-stat-row').count()>5,mode+' workshop full effects structured rows');await inspect(p,mode,'workshop');await p.locator('.pf-station>.pj-primary').click();await p.locator('.pf-confirm').getByRole('button',{name:'確認操作',exact:true}).click();await inspect(p,mode,'workshop-receipt');
        await p.evaluate(()=>{CultivationExpandedUI.ensureState();for(const k of ['alchemy','forging']){gameState.player[k]={level:1,exp:0,recipes:[],materials:k==='alchemy'?{herb:100,spirit_stone:100,monster_core:100,rare_herb:100}:{iron:100,spirit_stone:100,monster_core:100,rare_metal:100}};gameState.player.cultivationSystem[k]={...gameState.player[k],unlocked:[]};}gameState.player.ap=100;Math.random=()=>.01;PixelServiceAccess.withContinuation('forging',()=>PixelJourney.open('forging'));});await p.locator('[data-recipe=cf_pine_sword]').click();await inspect(p,mode,'forging');await p.locator('.pk-start').click();await p.getByRole('button',{name:'確認製作',exact:true}).click();await inspect(p,mode,'forging-receipt');check(await p.locator('.pk-receipt .px-rarity').innerText()==='極品',mode+' explicit forging quality');await p.keyboard.press('Escape');
        await p.evaluate(()=>{gameState.player.treasures={...gameState.player.treasures,weapon:{name:'數值閱讀驗收',type:'weapon',rarity:'fine',stats:{atk:21,def:13,hp:89,crit:4,cultivationBonus:.05,bagSize:2}}};PixelServiceAccess.withContinuation('artifacts',()=>PixelJourney.open('artifacts'));});
        for(const [category,value]of[['attack','+21'],['defense','+13'],['health','+89']])check((await p.locator('.pv-inspect dd.px-'+category).allTextContents()).includes(value),mode+' artifact '+category+' preserves value');
        check((await p.locator('.pv-inspect dd').allTextContents()).includes('+5%')&&(await p.locator('.pv-inspect dd').allTextContents()).includes('+2 格'),mode+' artifact native percentage and bag units intact');await inspect(p,mode,'artifact-equipped');
        await p.getByRole('button',{name:'煉製法寶',exact:true}).click();check(await p.locator('.pv-workbench .px-attack').count()>0,mode+' artifact blueprint colored');await inspect(p,mode,'artifact-blueprint');
        await p.evaluate(()=>PixelServiceAccess.withContinuation('sets',()=>PixelJourney.open('sets')));await p.locator('.pcu-piece-detail').scrollIntoViewIfNeeded();
        check(await p.locator('.pcu-piece-detail .px-attack').count()>0&&await p.locator('.pcu-piece-detail .px-defense').count()>0&&await p.locator('.pcu-piece-detail .px-health').count()>0,mode+' unowned set baseline categories');await inspect(p,mode,'set-baseline');
        await p.evaluate(()=>{const item=generateReincarnationEquipment('weapon_one_hand',()=>.2);gameState.player.equipment.weapon=item;gameState.iteration.reincarnationEquipment=[{...item}];PixelJourney.refresh();});
        check(await p.locator('.pcu-piece-detail .px-stat-row').count()>0,mode+' owned set native stats rows');
        check(await p.locator('.pcu-piece-detail .pcu-stats').evaluate(n=>{const item=gameState.player.equipment.weapon,parsed=new DOMParser().parseFromString(formatItemStats(item,null),'text/html');parsed.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));return n.textContent===parsed.body.textContent;}),mode+' owned set stats preserve full native text');await inspect(p,mode,'set-owned');
        await approachCurios(p);
        await p.evaluate(()=>{gameState.autoEquipment.enabled=false;gameState.autoEquipment.autoSalvage=false;gameState.player.shards=1000;delete gameState.gambler;});await require('./pixel-service-test-helpers.cjs').visitCurios(p);
        await p.getByRole('button',{name:'核對抽取',exact:true}).click();await p.getByRole('button',{name:'確認抽取',exact:true}).focus();await p.keyboard.press('Enter');
        check(await p.locator('.pcu-result .px-rarity').count()===1,mode+' curio item has explicit rarity badge; notice: '+await p.locator('#pj-notice').innerText());
        check(await p.locator('.pcu-result .pcu-stats').first().evaluate(n=>{const parsed=new DOMParser().parseFromString(formatItemStats(gameState.gambler.lastRoll,null),'text/html');parsed.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));return n.textContent===parsed.body.textContent;}),mode+' curio item full native text exact');await inspect(p,mode,'curio-result');await p.keyboard.press('Escape');
        await sideApproach(p,'innkeeper');check(await p.locator('.pl-dialogue-copy .px-speaker').innerText()==='禾嫂 · 人物對話',mode+' NPC speaker label');await inspect(p,mode,'npc');
        await p.getByRole('button',{name:/^支線 · 少了半袋的米/}).click();check(await p.locator('.pl-dialogue .px-key').count()>0,mode+' sidequest key evidence emphasized');await inspect(p,mode,'side-dialogue');await p.keyboard.press('Escape');
        await p.evaluate(()=>{PixelSidequestSystem.apply(gameState,{questId:PixelSidequestSystem.id,type:'accept',npcId:'innkeeper',mapId:PixelSidequestSystem.people.innkeeper});});
        await sideApproach(p,'inn-helper');await p.getByRole('button',{name:/^支線 · 少了半袋的米/}).click();check(await p.locator('.pl-dialogue-copy .px-speaker').getAttribute('data-kind')==='evidence',mode+' clue type label');await inspect(p,mode,'side-evidence');await p.keyboard.press('Escape');
        await storyApproach(p,'elder');check(await p.locator('.pst-page .px-speaker').getAttribute('data-kind')==='dialogue',mode+' original story speaker label');await inspect(p,mode,'story-dialogue');await lines(p);await p.locator('.pst-dialogue-actions button').first().click();check(await p.locator('.pst-page .px-speaker').innerText()==='你 · 你的決定',mode+' story decision label');await inspect(p,mode,'story-decision');
        await p.locator('.pst-dialogue-actions button').first().focus();await p.keyboard.press('ArrowRight');check(await p.locator('.pst-dialogue-actions button').nth(1).evaluate(n=>n===document.activeElement),mode+' keyboard choice navigation retained');await p.keyboard.press('Escape');check(!await p.locator('#pj-panel').isVisible(),mode+' story Escape closes');await context.close();
    }
    check(!errors.length,'no browser errors');const contrast=colors.flatMap(group=>group.rows.map(row=>row.contrast));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,minimumContrast:Math.min(...contrast),colors},null,2));console.log('PASS readability browser '+results.length+' minimum contrast '+Math.min(...contrast).toFixed(2));
}finally{await browser.close();}}
if(require.main===module)main().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e),colors},null,2));console.error(e);process.exitCode=1;});
