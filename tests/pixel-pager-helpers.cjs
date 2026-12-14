'use strict';
// 介面已改為上下捲動：每個 host 只有一頁，以下輔助函式保留介面供既有測試呼叫。
// The page controls are numbered seals with prev/next buttons; long lists elide middle numbers,
// so tests walk with prev/next and read the page from the host's dataset.
async function pageCount(p,host){const h=p.locator(host).first();return await h.count()?Number(await h.getAttribute('data-pvp-pages'))||1:0;}
async function currentPage(p,host){return Number(await p.locator(host).first().getAttribute('data-pvp-page'))-1||0;}
async function goToPage(p,host,index){
 const h=p.locator(host).first();
 if(await pageCount(p,host)<=1)return;
 for(let guard=0;guard<500;guard++){
  const now=await currentPage(p,host);if(now===index){if(guard)await p.evaluate(()=>document.activeElement?.blur());return;}
  await h.locator(':scope>.pvp-pager>button').nth(now<index?1:0).click();
 }
 throw Error('Could not reach page '+index+' of '+host);
}
// The class roster shows a few cards per page: rewind, then step forward until the card is on screen.
async function pickClass(p,name){
 const card=p.getByRole('button',{name,exact:true}),pager=p.locator('#class-selection>.pvp-pager>button');
 await p.locator('#class-selection').waitFor({state:'attached'});
 // Short screens split creation into section tabs; the roster lives on the first one.
 if(!await card.isVisible()){const tab=p.locator('.po-creation-layout button').filter({hasText:/^名號與職業$/}).first();if(await tab.isVisible())await tab.click();}
 if(!await card.isVisible()&&await pager.count()){for(let i=0;i<12&&await pager.first().isEnabled()&&await pager.first().isVisible();i++)await pager.first().click();for(let i=0;i<12&&!await card.isVisible()&&await pager.last().isEnabled()&&await pager.last().isVisible();i++)await pager.last().click();}
 await card.click();
}
// Step the pager of whichever paged host holds the element until it is on screen.
async function reveal(p,selector){
 const item=p.locator(selector).first();
 for(let i=0;i<40&&!await item.isVisible();i++){
  const id=await item.evaluate(n=>{const h=n.closest('.pvp-host');if(!h)return null;h.dataset.pvpRevealing='1';return true;}).catch(()=>null);if(!id)break;
  const next=p.locator('[data-pvp-revealing="1"]').last().locator(':scope>.pvp-pager>button').last();
  if(!await next.count()||await next.isDisabled())break;await next.click();
 }
 await p.evaluate(()=>document.querySelectorAll('[data-pvp-revealing]').forEach(n=>delete n.dataset.pvpRevealing));
 return item;
}
// Character creation keeps difficulty on its own section tab.
async function showDifficulty(p){
 if(await p.locator('#px-creation-difficulty [data-game-difficulty]').first().isVisible())return;
 await p.locator('.po-creation-layout button').filter({hasText:/^遊戲難度$/}).first().click();
}
// Return to the name-and-class section of character creation (short screens use section tabs).
async function showIdentity(p){
 if(await p.locator('#character-name').isVisible())return;
 await p.locator('.po-creation-layout button').filter({hasText:/^名號與職業$/}).first().click();
}
module.exports={pageCount,currentPage,goToPage,pickClass,reveal,showDifficulty,showIdentity};
