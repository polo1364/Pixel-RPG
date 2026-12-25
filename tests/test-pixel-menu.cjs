'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/travel-menu-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],httpErrors=[];
const formerGroups={
 '角色整備':{'角色與裝備':'character','背包與道具':'bag','詳細屬性':'stats','補給清單':'supplies','裝備工坊':'workshop','自動整備':'autoGear'},
 '任務記事':{'故事見聞錄':'story','支線記事':'sidequests','職業續作':'longform','每日委託':'daily'},
 '修行成長':{'迭代輪迴':'iteration','天賦命盤':'talents','流派共鳴':'builds','功法研習':'techniques','悟道臺':'enlightenment','法寶閣':'artifacts','心境臺':'heart','修行境界':'cultivation','靈根養成':'roots','天時命格':'destiny'},
 '商店製作':{'碎片商集':'shards','奇物商人':'curios','百草丹房':'alchemy','百煉鍛爐':'forging'},
 '收藏養成':{'卡牌冊':'cards','旅伴':'companions','靈獸':'pets','圖鑑':'codex','套裝收藏':'sets','成就紀錄':'achievements','稱號整備':'titles'},
 '探索挑戰':{'查看世界總覽':null,'尋寶紀錄':'treasure','無盡塔':'tower','一般副本':'dungeons','時辰秘境':'timeDungeons','五行秘境':'elements'},
 '系統記錄':{'遊戲設定':null,'行旅日誌':'journal','九職業角色名冊':null,'保存進度':null,'顯示地標名稱':null}
};
const groups={'隨身整備':{'背包與道具':'bag','角色與裝備':'character','詳細屬性':'stats','補給清單':'supplies'},'自動規則':{'自動整備設定':'autoGearSettings'},'系統設定':{'遊戲設定':null,'九職業角色名冊':null,'保存進度':null,'顯示地標名稱':null}};
function check(v,label){assert.ok(v,label);checks.push(label);}
const action=(p,label)=>p.locator('.pw-menu-actions button').filter({has:p.getByText(label,{exact:true})});
async function artwork(p){await p.locator('.pw-menu-actions img').evaluateAll(ns=>Promise.all(ns.map(n=>n.decode())));}
async function fits(p,selector,width,height){
 const r=await p.locator(selector).boundingBox();
 check(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1,selector+' fits '+width+'x'+height);
}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height] of [['desktop',1440,900],['portrait',390,844],['small',320,568],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:8322/')&&r.status()>=400)httpErrors.push(r.url());});
  await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','選單驗收');
  await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  const before=await p.evaluate(()=>({save:localStorage.getItem('pixel_rpg_game_save'),position:PixelWorld.getSnapshot().position}));
  await p.click('#pw-menu');await artwork(p);
  check(await p.locator('.pw-menu-actions button').count()===8,mode+' eight common entries initially');
  check(await p.locator('[data-menu-category]').count()===4,mode+' common plus three categories');
  await fits(p,'#pw-dialog',width,height);await fits(p,'#pw-menu-search',width,height);await fits(p,'.pw-menu-footer button',width,height);
  check(await p.locator('#pw-dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' no horizontal overflow');
  await p.screenshot({path:path.join(out,mode+'-common.png')});
  const labels=[];
  for(const[group,items] of Object.entries(groups)){
   const category=p.locator(`[data-menu-category="${group}"]`);await category.scrollIntoViewIfNeeded();await category.click();
   check(await category.getAttribute('aria-pressed')==='true',mode+' selected category '+group);
   assert.deepEqual(await p.locator('.pw-menu-actions strong').allTextContents(),Object.keys(items));checks.push(mode+' complete category '+group);
   labels.push(...await p.locator('.pw-menu-actions strong').allTextContents());
   const last=p.locator('.pw-menu-actions button').last();await last.scrollIntoViewIfNeeded();
   const box=await last.boundingBox();check(box.height>=44,mode+' usable target '+group);await fits(p,'.pw-menu-actions button:last-child',width,height);
  }
  check(labels.length===9&&new Set(labels).size===9,mode+' all nine allowed entries appear exactly once');
  for(const [label,screen]of Object.values(formerGroups).flatMap(items=>Object.entries(items))){if(screen&&!['supplies','bag','character','stats'].includes(screen))check(!labels.includes(label),mode+' former feature requires NPC: '+label);}
  await p.locator('#pw-menu-search').fill('換裝 分解');
  assert.deepEqual((await p.locator('.pw-menu-actions strong').allTextContents()).sort(),['自動整備設定'].sort());checks.push(mode+' multi-word name and purpose search');
  check(await p.locator('[data-menu-category][aria-pressed=true]').count()===0,mode+' search covers all categories');
  await p.locator('#pw-menu-search').fill('  自動規則  ');check(await p.locator('.pw-menu-actions button').count()===1,mode+' search matches category with surrounding spaces');
  await p.locator('#pw-menu-search').fill('不存在的功能');check(await p.locator('.pw-menu-empty').isVisible(),mode+' empty search explains recovery');
  await p.getByRole('button',{name:'清除搜尋',exact:true}).click();check(await p.locator('#pw-menu-search').inputValue()==='',mode+' clear restores selected category');
  check(await p.locator('#pw-menu-search').evaluate(n=>n===document.activeElement),mode+' clear returns focus to search');
  await p.locator('#pw-menu-search').fill('裝備');await p.locator('[data-menu-category="系統設定"]').click();
  check(await p.locator('#pw-menu-search').inputValue()===''&&await p.locator('.pw-menu-actions button').count()===4,mode+' category exits search');
  await p.locator('#pw-menu-search').fill('<img src=x onerror=alert(1)>');check(await p.locator('.pw-menu-empty').isVisible()&&await p.locator('.pw-menu-sections img').count()===0,mode+' search input stays literal');
  await p.locator('#pw-menu-search').fill('ase');await p.keyboard.press('ArrowDown');
  check(await p.evaluate(position=>JSON.stringify(PixelWorld.getSnapshot().position)===JSON.stringify(position)&&PixelWorld.getSnapshot().inputCount===0,before.position),mode+' typing and arrows do not move map');
  // 遊戲每 10 秒自動存檔，會更新時間、版本號並補上空的計時欄位；其餘內容必須不變。
  {const clocks=s=>String(s).replace(/"(lastSaveTime|apRegenTime|hpRegenTime|revision)":\d+/g,'').replace(/,?"passiveTimers":\{\}/g,'');check(clocks(await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save')))===clocks(before.save),mode+' browsing and searching preserve save');}
  await p.keyboard.press('Escape');check(!await p.locator('#pw-dialog').isVisible(),mode+' Escape closes menu');
  check(await p.locator('#pw-menu').evaluate(n=>n===document.activeElement),mode+' close restores trigger focus');
  if(mode==='desktop'){
   for(const[group,items] of Object.entries(groups))for(const[label,screen] of Object.entries(items)){
    if(!screen)continue;
    await p.click('#pw-menu');await p.locator(`[data-menu-category="${group}"]`).click();await action(p,label).click();
    check(await p.locator('#pj-panel').getAttribute('data-screen')===screen,'real click routes '+label+' to '+screen);
    await p.keyboard.press('Escape');
   }
  }
  await p.click('#pw-menu');await p.locator('[data-menu-category="系統設定"]').click();await action(p,'九職業角色名冊').click();
  check(await p.locator('#ps-slots').isVisible(),mode+' roster opens');await p.locator('#ps-slots').getByRole('button',{name:'關閉',exact:true}).click();
  check(await p.evaluate(()=>PixelWorld.openAtlas()===false&&!document.getElementById('pw-dialog').open),mode+' atlas requires a nearby travel provider');
  await p.click('#pw-menu');await p.locator('[data-menu-category="系統設定"]').click();await action(p,'顯示地標名稱').click();
  await p.click('#pw-menu');await p.locator('[data-menu-category="系統設定"]').click();check(await action(p,'隱藏地標名稱').count()===1,mode+' landmark toggle preserved');
  await action(p,'保存進度').click();check(!await p.locator('#pw-dialog').isVisible(),mode+' save closes menu');
  check(await p.evaluate(()=>{const save=JSON.parse(localStorage.getItem('pixel_rpg_game_save'));return save.slots[save.activeId].player.name==='選單驗收';}),mode+' save keeps current character');
  await p.click('#pw-menu');await p.getByRole('button',{name:'繼續行旅',exact:true}).click();check(!await p.locator('#pw-dialog').isVisible(),mode+' resume closes menu');
  await c.close();console.log('PASS menu '+mode);
 }
 check(!errors.length,'no script errors');check(!httpErrors.length,'no failed project requests');
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks:checks.length,results:checks,errors,httpErrors,note:'Disposable contexts; no real player storage accessed.'},null,2));console.log('PASS travel menu '+checks.length+' checks');
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
