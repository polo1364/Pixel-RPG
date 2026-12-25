(function(root){
    'use strict';
    // 遊戲內一律顯示「還有多久／多久以前」，不顯示時區與時鐘；換日仍以 UTC+8 午夜計算。
    const MINUTE=60000,DAY=1440,OFFSET=8*3600000;
    function span(minutes){
        const d=Math.floor(minutes/DAY),h=Math.floor(minutes%DAY/60),m=minutes%60;
        if(d)return d+' 天'+(h?' '+h+' 小時':'');
        if(h)return h+' 小時'+(m?' '+m+' 分':'');
        return m+' 分鐘';
    }
    // 倒數進位到分鐘，避免時間未到就顯示 0 分鐘。
    const until=(target,now=Date.now())=>target-now<=MINUTE?'即將':span(Math.ceil((target-now)/MINUTE))+'後';
    function ago(then,now=Date.now()){
        const minutes=Math.floor((now-then)/MINUTE);
        if(!Number.isFinite(minutes))return '先前';
        if(minutes<1)return '剛剛';
        return (minutes<60?minutes+' 分鐘':minutes<DAY?Math.floor(minutes/60)+' 小時':Math.floor(minutes/DAY)+' 天')+'前';
    }
    const nextDay=(now=Date.now())=>(Math.floor((now+OFFSET)/(DAY*MINUTE))+1)*DAY*MINUTE-OFFSET;
    const api={until,ago,nextDay};
    if(typeof module==='object'&&module.exports)module.exports=api;root.PixelCountdown=api;
})(typeof window!=='undefined'?window:globalThis);
