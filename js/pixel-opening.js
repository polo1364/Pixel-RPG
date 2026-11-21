(function(root){
    'use strict';
    let dialog, video, caption, speaker, title, status, clock, pauseButton, soundButton, data;
    let active=false, paused=false, token=0, returnFocus, viewportContent;
    let soundEnabled=false, awaitingSound=true;
    const reduced=root.matchMedia('(prefers-reduced-motion: reduce)');
    const viewport=()=>document.querySelector('meta[name="viewport"]');
    const stamp=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`,total=()=>stamp(data?.duration??84);
    function el(tag,id,text){const n=document.createElement(tag);if(id)n.id=id;if(text!==undefined)n.textContent=text;return n;}
    function button(id,text,action){const n=el('button',id,text);n.type='button';n.addEventListener('click',action);return n;}
    function setVolumes(settings=root.PixelSettings?.getSnapshot()){
        if(!video)return;
        const volume=(key,fallback)=>Number.isFinite(settings?.[key])?Math.max(0,Math.min(1,settings[key])):fallback;
        video.volume=volume('masterVolume',1)*volume('openingVolume',.35);
        root.PixelMusic?.setVolumes(settings);
    }
    function paint(){
        if(!active||!data)return;
        const time=video.currentTime,shot=data.shots.find(s=>time>=s.start&&time<s.start+s.duration);
        const line=shot?.captions.find(c=>time>=c.start&&time<c.end);
        dialog.dataset.shot=shot?.id||'';
        speaker.textContent=line?.speaker||'';
        caption.textContent=shot?.id==='title'?'':line?.text||'';
        title.textContent=shot?.id==='title'?line?.text||'':'';
        clock.textContent=`${stamp(time)} / ${total()}`;
    }
    function updateButtons(){
        pauseButton.textContent=paused?'繼續播放':'暫停';pauseButton.setAttribute('aria-pressed',String(paused));
        soundButton.textContent=soundEnabled?'關閉聲音':'開啟聲音';soundButton.setAttribute('aria-pressed',String(soundEnabled));
    }
    function unlockMusic(event){
        if(!active||!awaitingSound||!event.isTrusted||event.target?.closest?.('#po-film-sound'))return;
        soundEnabled=true;awaitingSound=false;updateButtons();
        if(status.textContent.startsWith('點一下畫面'))status.textContent='';
    }
    function playback(){
        updateButtons();
        if(!active||paused||document.hidden){video.pause();root.PixelMusic?.refresh();return;}
        const request=token;
        video.play().then(()=>{if(active&&request===token){status.textContent=awaitingSound?'點一下畫面或「開啟聲音」播放開場音樂。':'';root.PixelMusic?.refresh();}}).catch(()=>{
            if(!active||request!==token)return;
            paused=true;status.textContent='點「繼續播放」開始，或跳過開場。';updateButtons();root.PixelMusic?.refresh();
        });
    }
    function close(){
        if(!active)return;
        active=false;token++;video.pause();video.muted=true;
        // Release the media decoder/network/audio, including pending autoplay.
        video.removeAttribute('src');video.load();dialog.close();
        document.body.classList.remove('pixel-opening-active');
        if(viewportContent!==null&&viewport())viewport().setAttribute('content',viewportContent);
        const target=returnFocus?.isConnected&&returnFocus!==document.body?returnFocus:document.getElementById('new-game-btn');
        target?.focus({preventScroll:true});
        root.PixelMusic?.refresh();
    }
    async function play(){
        const menu=document.getElementById('start-screen');
        if(active||!menu||getComputedStyle(menu).display==='none')return;
        const request=++token;active=true;paused=false;returnFocus=document.activeElement;
        soundEnabled=!!root.PixelMusic?.getSnapshot().unlocked;awaitingSound=!soundEnabled;
        root.PixelMusic?.refresh();
        viewportContent=viewport()?.getAttribute('content')??null;
        viewport()?.setAttribute('content','width=device-width, initial-scale=1.0');
        document.body.classList.add('pixel-opening-active');
        video.muted=true;setVolumes();caption.textContent='';speaker.textContent='';title.textContent='';clock.textContent=`0:00 / ${total()}`;
        status.textContent='正在載入開場影片…';updateButtons();dialog.showModal();
        document.getElementById('po-film-skip').focus({preventScroll:true});
        try{
            if(!data){const response=await fetch('assets/opening/timeline.json?v=story-v5');if(!response.ok)throw Error('timeline');data=await response.json();}
            if(!active||request!==token)return;
            clock.textContent=`0:00 / ${total()}`;
            video.src=(root.PixelSettings?.reducedMotion() ?? reduced.matches)?data.reducedSrc:data.src;video.load();playback();
        }catch(_){if(active&&request===token)status.textContent='影片無法載入，請跳過開場進入遊戲。';}
    }
    function blockKeys(event){
        if(!active)return;
        if(event.type==='keydown')root.PixelMusic?.unlock(event);
        event.stopImmediatePropagation();
        if(event.type!=='keydown')return;
        if(event.key==='Escape'){event.preventDefault();close();}
        else if(event.key===' '&&event.target.tagName!=='BUTTON'){event.preventDefault();paused=!paused;playback();}
        else if(!['Tab','Enter',' '].includes(event.key))event.preventDefault();
    }
    root.addEventListener('keydown',blockKeys,true);root.addEventListener('keyup',blockKeys,true);
    document.addEventListener('visibilitychange',()=>{if(active)playback();});
    root.addEventListener('pagehide',close);
    document.addEventListener('DOMContentLoaded',()=>{
        dialog=el('dialog','pixel-opening');dialog.setAttribute('aria-label','仙途行旅：劇情開場');
        const stage=el('div','po-film-stage');
        video=el('video','po-film-video');video.playsInline=true;video.muted=true;video.preload='metadata';setVolumes();
        video.setAttribute('aria-label','青禾村序章劇情影片');video.setAttribute('disablepictureinpicture','');
        const copy=el('div','po-film-copy');speaker=el('p','po-film-speaker');caption=el('p','po-film-caption');title=el('h1','po-film-title');copy.append(speaker,caption);
        stage.append(video,copy,title);
        const controls=el('nav','po-film-controls');controls.setAttribute('aria-label','開場播放控制');
        clock=el('span','po-film-clock');status=el('p','po-film-status');status.setAttribute('role','status');
        pauseButton=button('po-film-pause','暫停',()=>{paused=!paused;playback();});
        soundButton=button('po-film-sound','開啟聲音',()=>{soundEnabled=!soundEnabled;awaitingSound=false;updateButtons();root.PixelMusic?.refresh();});
        controls.append(clock,pauseButton,soundButton,button('po-film-skip','跳過開場 →',close));
        dialog.append(stage,status,controls);document.body.append(dialog);
        video.addEventListener('timeupdate',paint);video.addEventListener('seeked',paint);video.addEventListener('ended',close);
        for(const event of ['playing','pause','waiting'])video.addEventListener(event,()=>root.PixelMusic?.refresh());
        video.addEventListener('error',()=>{if(active)status.textContent='影片無法播放，請跳過開場進入遊戲。';root.PixelMusic?.refresh();});
        dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
        const replay=button('replay-opening-btn','重播開場',play);replay.className='menu-btn menu-btn-ghost';
        document.querySelector('#start-screen .menu-actions').append(replay);play();
    });
    root.PixelOpening={play,close,setVolumes,unlockMusic,get active(){return active;},
        get musicPlaying(){return !!(active&&soundEnabled&&!paused&&video&&!video.paused&&!video.error&&video.readyState>=3);}};
})(window);
