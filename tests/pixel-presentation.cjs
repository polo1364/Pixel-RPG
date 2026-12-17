'use strict';
// Reads Chromium's own presentation timestamps: when each page frame reached the screen.
// A slow frame is one that arrives more than 25 ms after the previous one (60 Hz = 16.7 ms).
const stages=['intro','battle','ultimate','phase','boss'];
function analyse(events,rafFrames){
    const mark=name=>events.filter(e=>e.name==='present/'+name).sort((a,b)=>a.ts-b.ts)[0]?.ts;
    const first=mark('begin'),intro=mark('intro'),end=mark('end');
    const at=stages.map(name=>[name,mark(name)]).filter(([,ts])=>ts);
    const shown=events.filter(e=>e.name==='AnimationFrame::Presentation'&&e.ts>=first&&e.ts<=end+2e5).map(e=>e.ts).sort((a,b)=>a-b);
    const slow=Object.fromEntries(stages.map(name=>[name,0])),gaps=[];
    let merged=0,longest=0,frames=0;
    for(let i=1;i<shown.length&&shown[i]<=end;i++){
        const dt=(shown[i]-shown[i-1])/1000;
        // Two page frames with one screen time: the older one was replaced before display.
        if(dt<1){merged++;continue;}
        frames++;longest=Math.max(longest,dt);
        if(dt>25){
            const stage=at.filter(([,ts])=>ts<=shown[i-1]).at(-1)?.[0]||'intro';
            slow[stage]++;gaps.push([stage,Math.round((shown[i-1]-intro)/1000),+dt.toFixed(1)]);
        }
    }
    const span=(shown.filter(ts=>ts<=end).at(-1)-shown[0])/1e6;
    return {frames,fps:+(frames/span).toFixed(2),longest:+longest.toFixed(1),merged,slow,gaps,coverage:+(shown.length/rafFrames).toFixed(3)};
}
module.exports={analyse,categories:'devtools.timeline,blink.user_timing,toplevel,gpu'};
