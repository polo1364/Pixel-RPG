"""Render short, deterministic combat cues with struck strings, chimes and filtered air."""
from pathlib import Path
import subprocess
import numpy as np

root = Path(__file__).resolve().parents[1]/'assets/audio/cultivation'
root.mkdir(exist_ok=True)
sr = 44100
rng = np.random.default_rng(712)
def tone(hz, amp, decay, at=0, bend=0, attack=.003, drift=.05):
    t = np.maximum(0, time-at)
    phase = 2*np.pi*(hz*t+bend*drift*(1-np.exp(-t/drift)))
    mix[:] += amp*np.sin(phase)*np.exp(-t/decay)*(1-np.exp(-t/attack))

def air(freq, width, amp, decay, at=0, attack=.005):
    f = np.fft.rfftfreq(len(time),1/sr)
    noise = np.fft.rfft(rng.normal(size=len(time)))
    x = np.fft.irfft(noise*np.exp(-.5*((f-freq)/width)**2),len(time))
    t = np.maximum(0,time-at)
    mix[:] += x/x.std()*amp*(1-np.exp(-t/attack))*np.exp(-t/decay)

def jade(hz, at=0, amp=.32, decay=.17):
    for ratio,vol,life in [(1,1,1),(2.01,.42,.69),(2.78,.24,.38),(4.13,.14,.25)]:
        tone(hz*ratio,amp*vol,decay*life,at,9)

def strike(hz,at=0):
    tone(hz,.45,.071,at,137,.001,.018)
    air(1360,910,.19,.032,at,.001)
    air(370,170,.12,.084,at)

def render(key,style,hz):
    global time,mix
    time=np.arange(int(sr*(1.16 if key in ('boss_phase','skill_charge','gather') else .84)))/sr
    mix=np.zeros_like(time)
    if style in ('metal','slash','ice','chain'):
        for j in range({'chain':3,'ice':4}.get(style,1)):
            at=j*.066
            jade(hz*[1,1.5,1.125,2][j],at,.31/(1+j*.23),.18)
            air(3900,1230,.115,.048,at)
        if style!='ice':
            air(910,490,.21,.09,.014,.023)
            strike(103,.047)
    elif style in ('earth','impact','fire','lightning'):
        strike(hz)
        air(207,96,.22,.15)
        if style=='earth':
            for j in range(7):strike(81+j*14,.036+j*j*.006)
        elif style=='fire':
            air(670,560,.21,.16,.01,.022)
            for i in range(17):air(2300+130*i,940,.14,.009,rng.uniform(.04,.4),.001)
        elif style=='lightning':
            for i in range(5):
                at=i**1.6*.019
                air(3200,1700,.22,.022,at,.001)
                tone(169,.24,.036,at,1300,.001,.01)
        else: jade(2*hz,.019,.23,.13)
    elif style in ('heal','nature','water','light','circle','seal'):
        notes={'heal':[1,1.25,1.5],'circle':[1,1.125,1.25,1.5,1.875],'seal':[1],
               'light':[1,2],'nature':[1,.75,1.125],'water':[1.5,1,.75,1.125]}[style]
        for j,n in enumerate(notes):
            at=j*.071
            if style=='water':tone(hz*n,.33,.082,at,-hz*n*.62,.002,.043)
            else:jade(hz*n,at,.28,.13 if style=='seal' else .18)
        air(1280 if style=='nature' else 790,370,.104,.151,0,.026)
        if style=='nature':air(4100,1440,.074,.11,.035,.022)
    elif style in ('soul','void','shadow'):
        for j in range(3):
            tone(hz*(1+j*.015),.18,.16,j*.013,hz*1.7,.013,.094)
            air(1530-j*466,440,.12,.089,j*.082,.018)
        if style=='shadow':strike(93,.095)
        if style=='void':tone(55,.28,.18,.057,84)
    elif style in ('ward','status','boss'):
        strike(hz*.5)
        jade(hz,.013,.29,.25)
        jade(hz*1.5,.104,.17,.2)
        if style=='boss':
            strike(58,.18)
            air(227,90,.2,.29,.12,.054)
    elif style=='gather':
        for j in range(4):
            tone(hz*1.5**j,.17,.21,j*.084,-hz*.34,.058,.09)
            air(380+j*421,229,.081,.11,j*.084,.04)
    elif style=='wind':
        air(hz,390,.24,.12,.003,.029)
        air(hz*2.2,740,.095,.068,.06,.014)
        tone(634,.09,.073,.002,-275,.011,.12)
    else: raise ValueError(style)
    for wait,amount in [(.054,.12),(.084,.073)]:
        n=int(wait*sr)
        mix[n:]+=amount*mix[:-n]
    mix*=np.clip((time[-1]-time)/.074,0,1)
    peak=.26 if key in ('seal','skill_short','crit_accent','skill_charge') else .42
    mix*=min(peak/np.max(abs(mix)),.059/np.sqrt(np.mean(mix**2)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','160k',str(root/(key+'.mp3'))],input=mix.astype('<f4').tobytes(),check=True)

for key,hz in dict(metal=880,nature=392,water=660,fire=92,earth=68,lightning=83,soul=216,void=122,
                   ice=1175,light=659,circle=330,impact=104,status=392,heal=523,ward=294,seal=740,gather=185).items():
    render(key,key,hz)
for key,style,hz in [('guardian','ward',220),('iron','impact',76),('sword','slash',988),('berserker','fire',119),
                     ('shadow','shadow',332),('dao','circle',294),('cloud','wind',610),('spirit','light',494),
                     ('chain','chain',622),('crit_accent','metal',1319),('skill_short','wind',1050),
                     ('skill_charge','gather',247),('boss_phase','boss',147)]:
    render(key,style,hz)
