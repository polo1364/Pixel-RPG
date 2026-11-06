'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/receipt-layout-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];const check=(v,label)=>{assert.ok(v,label);results.push(label);};
const samples=[
    '青鋒短劍\n攻擊 : 5 速度 : 4 連擊率 : 1.9% 無視防禦 : 0.4% 命中率 : 3.9% 對魔尊傷害 : 3.3%',
    '精鐵方盾荊棘\n防禦 : 1 生命 : 6 減傷 : 2.2% 格擋率 : 6.6% 格擋減傷 : 21.5%\n✦ 受到近戰攻擊時反彈 15% 傷害 詞條 · 凡階',
    '精鐵單刀\n攻擊 : 3 速度 : 3 命中率 : 3.2% 對魔尊傷害 : 4.5%\n🌍 土元素 - 厚土 · 17.83%：削減敵人防禦',
    '隨從：鋼鐵羊',
    '新手行旅飛劍（首次追加隨機坐騎，限時 3 天；到期：2026/10/7 18:30:00，離線也計時）。可到收藏養成 → 坐騎選擇並騎乘。'
];
(async()=>{const browser=await chromium.launch();try{
    for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
        const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
        await p.goto('http://127.0.0.1:8322');if(await p.locator('#pixel-opening[open]').count())await p.click('#po-film-skip');
        await p.click('#new-game-btn');await p.fill('#character-name','收據排版驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
        await p.evaluate(lines=>{PixelJourney.open('bag');PixelJourney.rewards('出生禮包已開啟',lines.map((text,i)=>({text,path:i===4?'':PixelUIArt.itemPath({type:'weapon',handedness:'one_hand'})})));},samples);
        await p.screenshot({path:path.join(out,mode+'-'+(process.env.QA_BEFORE?'before':'after')+'.png')});
        const rows=await p.locator('.pj-rewards li').evaluateAll(nodes=>nodes.map(n=>{
            const copy=n.querySelector('.pj-reward-copy'),art=n.querySelector('.pj-art');
            const r=n.getBoundingClientRect(),c=copy?.getBoundingClientRect(),a=art?.getBoundingClientRect();
            const range=document.createRange();let first=null,last=null;
            if(copy){const walker=document.createTreeWalker(copy,NodeFilter.SHOW_TEXT);let text;while(text=walker.nextNode()){if(!text.textContent.trim())continue;range.selectNodeContents(text);const boxes=[...range.getClientRects()];first??=boxes[0];last=boxes.at(-1);}}
            return{text:copy?.textContent,copyDisplay:copy&&getComputedStyle(copy).display,copyOverflow:copy&&copy.scrollWidth>copy.clientWidth+1,
                inside:!!c&&c.left>=r.left&&c.right<=r.right+1,besideArt:!a||!!c&&c.left>=a.right,
                firstY:first?.y,lastY:last?.y};
        }));
        for(const[i,row]of rows.entries()){
            check(row.text===samples[i],mode+' full literal text '+i);
            check(row.inside&&row.besideArt&&!row.copyOverflow,mode+' text beside icon without overflow '+i);
            if(i<3)check(row.lastY>row.firstY,mode+' explicit line breaks retained '+i);
        }
        check(await p.locator('.pj-content').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' content fits viewport');
        check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' page fits viewport');
        check(await p.locator('.pj-reward-copy .px-stat').evaluateAll(nodes=>nodes.every(n=>n.getClientRects().length===1)),mode+' labels and numbers stay whole');
        // Large text preferences should still wrap inside the same text column.
        await p.evaluate(()=>document.documentElement.dataset.pxText='large');
        check(await p.locator('.pj-rewards').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' larger text fits');
        check(await p.locator('.pj-reward-copy .px-stat').evaluateAll(nodes=>nodes.every(n=>n.getClientRects().length===1)),mode+' larger labels and numbers stay whole');
        await context.close();
    }
    check(!errors.length,'no browser errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS receipt layout '+results.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
