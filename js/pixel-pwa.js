// PWA：註冊 service worker，並在手機直向時提示轉為橫向（遊戲以橫向遊玩）。
(function (root) {
    'use strict';
    const doc = root.document, nav = root.navigator;
    const forced = /[?&]rotateprompt=1\b/.test(root.location.search);       // 測試用：強制啟用提示
    const automated = !!nav.webdriver && !forced;                           // 自動化測試仍需檢查直向版面，不擋畫面
    const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(root.location.hostname);
    function isPhone() {
        const coarse = !!root.matchMedia?.('(pointer: coarse)').matches || nav.maxTouchPoints > 0;
        return coarse && Math.min(root.screen?.width || 9999, root.screen?.height || 9999) <= 600;
    }
    const portrait = () => root.innerHeight > root.innerWidth;
    let prompt = null;
    function build() {
        prompt = doc.createElement('div'); prompt.id = 'pixel-rotate-prompt'; prompt.setAttribute('role', 'alertdialog'); prompt.setAttribute('aria-modal', 'true'); prompt.setAttribute('aria-labelledby', 'pixel-rotate-title');
        const icon = doc.createElement('div'); icon.className = 'prp-phone'; icon.setAttribute('aria-hidden', 'true');
        const title = doc.createElement('h2'); title.id = 'pixel-rotate-title'; title.textContent = '請將手機轉為橫向';
        const text = doc.createElement('p'); text.textContent = '仙途行旅需要橫向畫面才能遊玩。若畫面沒有跟著轉動，請先關閉手機的「直向鎖定」。';
        prompt.append(icon, title, text); doc.body.append(prompt);
    }
    function update() {
        const show = !automated && (forced || isPhone()) && portrait();
        if (show && !prompt) build();
        if (prompt) prompt.hidden = !show;
        doc.documentElement.classList.toggle('pixel-rotate-blocked', show);
    }
    function start() {
        update();
        root.addEventListener('resize', update); root.addEventListener('orientationchange', update);
        root.screen?.orientation?.addEventListener?.('change', update);
        // 已安裝或全螢幕時可直接鎖定橫向；一般分頁會被瀏覽器拒絕，忽略即可。
        root.screen?.orientation?.lock?.('landscape').catch(() => {});
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
    if ('serviceWorker' in nav && !local && !nav.webdriver && root.isSecureContext)
        root.addEventListener('load', () => nav.serviceWorker.register('sw.js').catch(() => {}));
    root.PixelPWA = {update, isPhone, portrait};
})(window);
