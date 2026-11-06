document.addEventListener('keydown',function(e){if(window.PixelWorld?.active || window.PixelJourney?.active || window.PixelBattle?.active)return;if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;if(e.key==='Escape'){document.querySelectorAll('.modal.active,.modal[style*="display: flex"],.modal[style*="display: block"]').forEach(m=>{m.style.display='none';m.classList.remove('active');});return;}var g=document.getElementById('game-main');if(!g||g.style.display!=='block')return;switch(e.key.toLowerCase()){case' ':case'a':if(typeof toggleAutoExplore==='function'){e.preventDefault();toggleAutoExplore();}break;case'e':if(typeof openEquipmentDisplayModal==='function'){e.preventDefault();openEquipmentDisplayModal();}break;case'b':if(typeof openBagModal==='function'){e.preventDefault();openBagModal();}break;case's':if(typeof saveGame==='function'){e.preventDefault();saveGame();}break;case'q':if(typeof openDailyQuestsModal==='function'){e.preventDefault();openDailyQuestsModal();}break;}});

function isProtectedRewardModal(modal){return modal?.id === 'offline-rewards-modal' && Boolean(window.pendingOfflineRewards);}

// 點擊模態視窗外部（背景）關閉
document.addEventListener('click',function(e){
    // 當點擊目標是 .modal 元素本身時（即點擊背景），關閉模態視窗
    // 點擊 .modal-content 或其子元素時，e.target 不會是 .modal，所以不會觸發關閉
    if(e.target.classList.contains('modal')){
        if(isProtectedRewardModal(e.target)) return;
        e.target.style.display='none';
        e.target.classList.remove('active');
    }
});
window.addEventListener('beforeunload',function(){if(document.getElementById('game-main')?.style.display !== 'block')return;try{if(typeof persistGameSnapshot==='function'){persistGameSnapshot({recordOfflineTime:true,silent:true});}}catch(e){}});
