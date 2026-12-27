"""像素版招式音效：依新演出的時間點合成，響度對齊原檔，所以遊戲內的 trim 不必改。
用法：python tools/render-forge-audio.py            全部重製
      python tools/render-forge-audio.py jinglei    只做一招（九職業絕招用 ultimates，機制與普攻用 classes，共用被動用 passives，生肖隨從用 companions，寵物用 pets，青雲山麓怪物用 azure，玄石洞窟怪物用 cavern，赤霞古林怪物用 scarlet，幽冥深淵怪物用 nether，蒼穹天域與萬劫仙墟普攻用 firmament，星河古道與太虛仙庭普攻用 starcourt，九霄神域與混沌界海普攻用 ninechaos，修煉、聚寶、煉器三處副本用 trials，聖殿以後的副本怪物用 sovereigns，五行秘境金行、木行與水行前兩隻用 goldwood，水行後兩隻、火行與土行用 emberstone，通用怪物與舊名錄前 23 隻用 wildlands、接下來 23 隻用 phantasm、守山靈獸到秘境之主 7 隻用 overlords，不滅、永恆、虛空三尊用 undying）
原檔響度取自重製前的 git 版本，重複執行結果相同。"""
import re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/audio/dungeon'
SR = 44100
REF = '233cd02f'  # 重製前的版本


def band(x, lo, hi):
    f = np.fft.rfft(x)
    q = np.fft.rfftfreq(len(x), 1 / SR)
    gain = 1 / np.sqrt(1 + (lo / np.maximum(q, 1)) ** 6) / np.sqrt(1 + (q / hi) ** 6)
    return np.fft.irfft(f * gain, len(x))


class Mix:
    def __init__(self, seconds, seed):
        self.a = np.zeros(int(seconds * SR))
        self.r = np.random.default_rng(seed)

    def add(self, at, sig, gain):
        i = int(at * SR)
        if i < 0:
            sig, i = sig[-i:], 0
        n = min(len(sig), len(self.a) - i)
        if n > 0:
            self.a[i:i + n] += sig[:n] * gain

    def noise(self, at, dur, lo, hi, gain, attack=.004, decay=5.):
        n = int(dur * SR)
        t = np.arange(n) / SR
        x = band(self.r.standard_normal(n), lo, hi)
        x /= np.abs(x).max() + 1e-9
        env = np.minimum(1, t / attack) * np.exp(-np.maximum(0, t - attack) * decay) * np.minimum(1, (dur - t) / .02)
        self.add(at, x * env, gain)

    def swell(self, at, dur, lo, hi, gain, power=2.):
        n = int(dur * SR)
        u = np.arange(n) / n
        x = band(self.r.standard_normal(n), lo, hi)
        self.add(at, x / (np.abs(x).max() + 1e-9) * u ** power * np.minimum(1, (1 - u) / .06), gain)

    def sweep(self, at, dur, f0, f1, gain, decay=6.):
        t = np.arange(int(dur * SR)) / SR
        f = f1 + (f0 - f1) * np.exp(-t * 14)
        self.add(at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay) * np.minimum(1, t / .002) * np.minimum(1, (dur - t) / .02), gain)

    def ping(self, at, freqs, dur, gain, decay):
        t = np.arange(int(dur * SR)) / SR
        x = sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * decay * (1 + .35 * i)) / (1 + .5 * i) for i, f in enumerate(freqs))
        self.add(at, x * np.minimum(1, t / .0015) * np.minimum(1, (dur - t) / .02), gain)

    def crackle(self, at, dur, count, lo, hi, gain):
        for u in np.sort(self.r.random(count)):
            self.noise(at + u * dur, .008 + .022 * self.r.random(), lo, hi, gain * (.3 + self.r.random()) * (1 - .6 * u), .0008, 160)


def fire(m, h, k):  # 聚火 → 火焰劍氣飛過 → 爆燃 → 延燒
    m.swell(h - .75, .5, 250 * k, 1500 * k, .3)
    m.crackle(h - .7, .45, 9, 1200, 5200, .22)
    m.swell(h - .3, .31, 380 * k, 3000 * k, .8, 1.6)
    m.noise(h, .5, 160 * k, 2300 * k, 1., .006, 8)
    m.sweep(h, .32, 125 * k, 46, .75, 10)
    m.noise(h + .05, .8, 200 * k, 1300 * k, .5, .12, 3.4)
    m.crackle(h + .06, .75, 30, 1500, 6500, .34)


def crack(m, at, k, gain, tail):  # 一道落雷：撕裂聲 → 劈下 → 滾雷
    m.noise(at - .018, .03, 2600 * k, 11000, gain * .55, .001, 60)
    for i in range(4):
        m.noise(at + i * .013, .09, 700 * k, 8200, gain * (.95 - .17 * i), .001, 42)
    m.sweep(at, .26, 190 * k, 44, gain * .8, 12)
    m.noise(at + .02, tail, 40, 260 * k, gain * .95, .02, 4.4)


def buzz(m, at, dur, k, gain):  # 電流纏身
    t = np.arange(int(dur * SR)) / SR
    x = np.sign(np.sin(2 * np.pi * 118 * k * t)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 23 * t + 2 * np.sin(31 * t))))
    m.add(at, band(x, 900, 6500) * (1 - t / dur), gain)


def thunder(m, h, k):
    m.noise(h - .85, .75, 45, 230 * k, .4, .3, 2)  # 烏雲悶雷
    crack(m, h - .2, k * 1.1, .34, .16)
    crack(m, h - .09, k * 1.2, .4, .12)
    crack(m, h, k, 1., .82)
    buzz(m, h + .05, .5, k, .3)


def echo(m, h, k):  # 追加雷：畫面在命中後 .2 與 .29 秒落下
    crack(m, .2, k * 1.15, .75, .4)
    crack(m, .29, k * .95, 1., .8)
    buzz(m, .33, .4, k, .3)


def ice(m, h, k):  # 寒氣貼地 → 冰面一路結起 → 經脈冰封
    m.swell(h - .7, .68, 1700 * k, 6500, .34, 1.2)
    for i in range(10):
        at = h - .55 + i * .045
        m.noise(at, .04, 1800 * k, 8000, .16 + i * .012, .001, 90)
        m.ping(at, [1500 * k + 95 * i, 2700 * k + 130 * i], .1, .05, 42)
    m.noise(h, .16, 500 * k, 7000, .95, .001, 26)
    m.sweep(h, .2, 240 * k, 78, .5, 16)
    for i in range(7):  # 冰晶逐根頂出
        m.noise(h + .02 + i * .022, .06, 1300 * k, 7600, .42 - i * .035, .001, 60)
    m.ping(h + .01, [1046 * k, 1741 * k, 2793 * k, 4186 * k], .85, .2, 5.5)
    m.crackle(h + .2, .55, 14, 2600, 9000, .16)


def steel(m, h, k):  # 七劍列陣 → 逐把破空射出 → 命中 → 連斬 → 決勝一斬
    for i in range(7):
        m.ping(h - .82 + i * .025, [1900 * k + i * 110, 3150 * k + i * 170], .2, .07, 20)
        go = h - .44 + i * .045
        m.swell(go, .12, 1300 * k, 7000, .28, 1.4)
        if i < 6:
            m.noise(go + .12, .05, 1500 * k, 9000, .3, .001, 70)
            m.ping(go + .12, [2350 * k + i * 90, 3900 * k], .12, .1, 34)
    m.swell(h - .22, .1, 700 * k, 5200, .4, 1.4)
    m.swell(h - .12, .12, 500 * k, 4600, .6, 1.4)
    m.noise(h, .22, 380 * k, 9000, 1., .001, 20)
    m.sweep(h, .24, 200 * k, 62, .6, 13)
    m.ping(h, [1230 * k, 2090 * k, 3310 * k, 4870 * k], .8, .26, 6.5)


def boom(m, at, k, gain, tail=.7):  # 重物落地
    m.sweep(at, .4, 120 * k, 36, gain, 8)
    m.noise(at, tail, 40, 420 * k, gain * .9, .004, 6)
    m.noise(at, .1, 300 * k, 3000, gain * .5, .001, 40)


def cut(m, at, k, gain, ring=.12):  # 一記刀聲
    m.swell(at - .11, .11, 600 * k, 5200, gain * .55, 1.5)
    m.noise(at, .15, 700 * k, 8500, gain, .001, 28)
    m.ping(at, [1500 * k, 2480 * k, 3720 * k], .4, gain * ring, 12)


def mountain(m, h, k):  # 山岩隆起 → 重刃劈落 → 山體剖開、碎石滾落
    m.noise(h - .62, .42, 45, 320 * k, .4, .15, 2)
    m.swell(h - .18, .18, 260 * k, 2600, .55, 1.6)
    boom(m, h, k, 1.)
    m.noise(h, .3, 500 * k, 6500, .7, .001, 14)
    m.noise(h + .1, .8, 60, 520 * k, .5, .1, 3)
    for i in range(11):
        m.noise(h + .16 + i * .06 + .02 * m.r.random(), .07, 220 * k, 1800 * k, .3 - i * .018, .001, 45)


def pierce(m, h, k):  # 一點寒芒 → 刺穿 → 追上魂影
    m.swell(h - .6, .54, 2600 * k, 7000, .14, 2)
    m.swell(h - .07, .07, 1500 * k, 8000, .6, 1.2)
    m.noise(h, .12, 900 * k, 9000, 1., .0008, 40)
    m.ping(h, [2090 * k, 3310 * k], .3, .16, 16)
    m.swell(h + .1, .08, 1200 * k, 6000, .3, 1.2)
    m.noise(h + .18, .1, 1300 * k, 7000, .45, .001, 45)
    m.sweep(h + .18, .6, 980 * k, 330 * k, .3, 5)
    m.noise(h + .2, .6, 500 * k, 1500 * k, .2, .06, 5)


def triple(m, h, k):  # 天高、地低、人居中
    cut(m, h - .42, k * 1.45, .55, .22)
    cut(m, h - .21, k * .62, .62, .12)
    m.noise(h - .21, .3, 60, 500, .4, .003, 12)
    cut(m, h, k, 1., .2)
    m.sweep(h, .3, 170 * k, 50, .6, 11)


def purge(m, h, k):  # 邪氣低鳴 → 清亮一劈 → 邪氣燒散
    m.noise(h - .8, .75, 90, 420 * k, .3, .35, 1.5)
    m.swell(h - .3, .24, 1600 * k, 6000, .25)
    m.noise(h, .2, 500 * k, 8000, .95, .001, 22)
    m.sweep(h, .3, 180 * k, 55, .7, 11)
    m.ping(h, [880 * k, 1320 * k, 2640 * k, 3960 * k], 1., .22, 4.5)
    m.noise(h + .06, .65, 1100 * k, 4800, .32, .05, 5)
    m.crackle(h + .1, .5, 14, 1800, 6500, .16)


def blood(m, h, k):  # 濕重刀聲 → 血流回吸
    m.swell(h - .16, .16, 300 * k, 2600, .55, 1.6)
    m.noise(h, .24, 180 * k, 2600 * k, 1., .002, 15)
    m.noise(h, .08, 1800, 7000, .5, .001, 50)
    m.sweep(h, .3, 150 * k, 48, .7, 11)
    for i in range(10):  # 血珠
        at = h + .1 + i * .045
        m.sweep(at, .06, (420 + 60 * i) * k, (760 + 70 * i) * k, .13, 30)
    m.swell(h + .16, .42, 260 * k, 1500 * k, .34, 1.8)
    m.sweep(h + .56, .24, 92 * k, 58, .42, 12)


def vines(m, h, k):  # 藤根破土一路過去 → 盤身 → 勒緊
    for i in range(9):
        at = h - .6 + i * .04
        m.noise(at, .06, 140 * k, 1100 * k, .3, .002, 50)
        m.noise(at + .02, .05, 1500, 5200, .12, .002, 60)
    for i in range(16):  # 纖維摩擦
        m.noise(h - .24 + i * .015, .05, (420 + 35 * i) * k, (1300 + 90 * i) * k, .22, .004, 50)
    m.noise(h, .2, 220 * k, 1900 * k, 1., .002, 20)
    m.sweep(h, .26, 210 * k, 82, .7, 13)
    for i in range(6):
        m.noise(h + .07 + i * .05, .05, 700 * k, 2600 * k, .28 - .03 * i, .002, 60)
    m.noise(h + .1, .7, 2600, 7500, .14, .12, 4)


def spell(m, h, k):  # 咒文爬行 → 護甲龜裂 → 甲片落地
    for i in range(18):
        at = h - .68 + i * .036
        m.noise(at, .03, (520 + 60 * (i * 7 % 5)) * k, (1500 + 180 * (i * 5 % 4)) * k, .2 + .008 * i, .003, 60)
    m.noise(h - .7, .7, 120, 330 * k, .2, .3, 1)
    m.noise(h, .16, 700 * k, 7800, 1., .001, 26)
    m.sweep(h, .22, 230 * k, 80, .5, 15)
    for i in range(5):
        m.noise(h + .02 + i * .03, .04, 1800 * k, 8000, .5 - i * .07, .0008, 90)
    for i in range(7):
        m.ping(h + .22 + i * .055, [(1240 + 210 * (i * 3 % 5)) * k, (2930 + 160 * i) * k], .2, .1 - i * .008, 26)


def stamp(m, h, k):  # 魂影浮起 → 方印落下 → 餘音驟停
    m.sweep(h - .5, .4, 300 * k, 560 * k, .12, 1.5)
    m.swell(h - .5, .4, 500 * k, 1600 * k, .16)
    m.swell(h - .1, .1, 120, 1200 * k, .5, 1.4)
    boom(m, h, k, 1., .34)
    m.ping(h, [196 * k, 311 * k, 523 * k, 988 * k], .42, .42, 6)
    m.noise(h + .42, .02, 400, 3000, .16, .001, 200)


def wheel(kind):  # 五個短音輪轉，停在抽中的元素
    def build(m, h, k):
        order = ['fire', 'ice', 'thunder', 'wood', 'earth']
        tone = {'fire': 392, 'ice': 784, 'thunder': 587, 'wood': 494, 'earth': 262}
        pick = order.index(kind)
        for n in range(10):
            e = order[(pick + 1 + n) % 5]
            at = h - .92 + .5 * (n / 9) ** 1.35
            m.ping(at, [tone[e] * k, tone[e] * 2.01 * k], .12, .13 + .012 * n, 30)
        m.ping(h - .36, [tone[kind] * k, tone[kind] * 1.5 * k, tone[kind] * 2 * k], .3, .2, 12)
        m.swell(h - .24, .24, 350 * k, 2800, .4, 1.8)
        if kind == 'fire':
            m.noise(h, .5, 160 * k, 2300 * k, 1., .005, 8)
            m.sweep(h, .32, 125 * k, 46, .7, 10)
            m.crackle(h + .06, .55, 20, 1500, 6500, .32)
        elif kind == 'ice':
            m.noise(h, .16, 700 * k, 7600, 1., .001, 26)
            for i in range(6):
                m.noise(h + .03 + i * .025, .05, 1500 * k, 8000, .4 - .04 * i, .001, 70)
            m.ping(h, [1175 * k, 1976 * k, 3136 * k], .7, .24, 7)
        elif kind == 'thunder':
            crack(m, h, k, 1., .6)
            buzz(m, h + .05, .45, k, .3)
        elif kind == 'wood':
            m.noise(h, .2, 200 * k, 1700 * k, 1., .002, 20)
            m.sweep(h, .24, 260 * k, 98, .7, 14)
            for i in range(7):
                m.noise(h + .03 + i * .035, .05, 600 * k, 2700 * k, .36 - .035 * i, .002, 60)
        else:
            boom(m, h, k, 1.)
            for i in range(7):
                m.noise(h + .14 + i * .06, .06, 220 * k, 1700 * k, .3 - .03 * i, .001, 45)
    return build


def rise(m, at, dur, f0, f1, gain):  # 平滑上行（或下行）的柔音
    n = int(dur * SR)
    u = np.arange(n) / n
    f = f0 * (f1 / f0) ** u
    m.add(at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) ** .7, gain)


def beat(m, at, k, gain):  # 一次心跳：重拍與輕拍
    m.sweep(at, .2, 105 * k, 46, gain, 13)
    m.noise(at, .06, 60, 700, gain * .4, .002, 50)
    m.sweep(at + .12, .18, 84 * k, 42, gain * .6, 15)


def spring(m, h, k):  # 草葉一圈圈抽長 → 溫潤上行 → 芽葉舒展
    for i in range(20):
        m.noise(h - .62 + i * .03, .05, (900 + 60 * (i % 7)) * k, 4200 * k, .12 + .006 * i, .012, 45)
    for i, f in enumerate([392, 494, 587, 784, 988]):
        m.ping(h - .34 + i * .085, [f * k, f * 2 * k], .9, .2 + .05 * i, 4.5)
    m.swell(h - .3, .3, 500 * k, 2600 * k, .3)
    m.ping(h, [587 * k, 740 * k, 1175 * k], 1.1, .5, 3.4)
    m.sweep(h, .3, 160 * k, 70, .35, 9)
    m.noise(h, .7, 700 * k, 3600, .28, .05, 4)
    for i in range(9):
        m.noise(h + .08 + i * .05, .05, 1100 * k, 4800, .16 - .012 * i, .01, 50)


def cleanse(m, h, k):  # 清水淌落 → 濺開 → 一聲清磬
    m.noise(h - .42, .95, 700 * k, 5200, .42, .22, 1.2)
    m.noise(h, .4, 350 * k, 4200, .8, .008, 8)
    for i in range(16):
        at = h - .2 + i * .05 + .02 * m.r.random()
        f = (700 + 900 * m.r.random()) * k
        m.sweep(at, .07, f, f * 1.7, .13, 32)
    m.ping(h + .02, [1046 * k, 2114 * k, 3190 * k], 1.4, .55, 2.6)


def clank(m, at, k, gain):  # 一片鐵甲扣上
    m.noise(at, .05, 500 * k, 5200, gain, .001, 70)
    m.ping(at, [410 * k, 1130 * k, 1870 * k], .16, gain * .5, 28)


def armor(m, h, k):  # 甲片逐片扣合 → 整副鎖緊
    for i in range(12):
        clank(m, h - .62 + i * .046, k * (.9 + .05 * (i * 5 % 4)), .24 + .012 * i)
    m.noise(h, .12, 200 * k, 5000, 1., .001, 32)
    m.sweep(h, .3, 150 * k, 52, .8, 11)
    m.ping(h, [262 * k, 703 * k, 1410 * k], .5, .45, 9)


def reflect(last):  # 受擊悶響 → 金屬震回 → 打在敵人身上（第二次更重，甲片一起飛出）
    def build(m, h, k):
        q = k * (.88 if last else 1)
        m.sweep(0, .18, 170 * q, 60, .7, 15)
        m.noise(0, .06, 120, 1500 * q, .6, .001, 45)
        m.ping(.015, [330 * q, 890 * q, 1720 * q], .4, .4, 11)
        m.swell(.04, .18, 500 * q, 3800, .35, 1.5)
        m.noise(.22, .14, 380 * q, 5600, .9 if last else .7, .001, 28)
        m.sweep(.22, .22, 190 * q, 66, .6, 14)
        for i in range(5 if last else 0):
            clank(m, .24 + i * .045, q * 1.2, .3 - i * .04)
    return build


def gale(m, h, k):  # 風起 → 兩步輕踏 → 疾掠而過 → 風渦散去
    m.swell(h - .75, .4, 300 * k, 1500 * k, .22)
    for at in (h - .4, h - .22):
        m.noise(at, .06, 90, 900 * k, .5, .002, 45)
        m.sweep(at, .08, 160 * k, 75, .35, 30)
    m.swell(h - .36, .37, 600 * k, 4200 * k, .9, 1.5)
    m.noise(h, .4, 550 * k, 4600 * k, .85, .004, 8)
    for i in range(4):
        m.noise(h + .08 + i * .11, .2, (900 - 130 * i) * k, (3600 - 500 * i) * k, .32 - .06 * i, .06, 8)


def focus(m, h, k):  # 環境聲收束 → 靜 → 心跳一拍 → 細音定住
    m.swell(h - .85, .55, 350 * k, 2400 * k, .34, 1.4)
    for i in range(9):
        m.ping(h - .3 + i * .028, [(1300 + 130 * i) * k], .1, .1 + .012 * i, 32)
    beat(m, h, k, .9)
    m.ping(h, [880 * k, 1760 * k, 2640 * k], 1.3, .5, 2.8)
    m.ping(h + .34, [2349 * k, 4698 * k], .5, .16, 8)


def focused(m, h, k):  # 必中的一擊落在要害
    m.noise(0, .09, 900 * k, 8000, .9, .001, 42)
    m.sweep(0, .2, 220 * k, 66, .7, 15)
    m.ping(0, [1760 * k, 2640 * k, 4400 * k], .5, .4, 8)


def dispel(m, h, k):  # 掌風推出 → 光膜碎散 → 灰燼吹遠
    m.swell(h - .5, .22, 260 * k, 1200 * k, .25)
    m.swell(h - .28, .3, 380 * k, 3000 * k, .8, 1.4)
    m.noise(h, .3, 450 * k, 4200, .7, .006, 10)
    for i in range(16):
        m.ping(h + i * .022, [(2100 + 230 * (i * 7 % 9)) * k, (3700 + 190 * i) * k], .2, .2 - .008 * i, 20)
    m.noise(h + .08, .75, 1400 * k, 6200, .36, .1, 4.5)


def slap(m, h, k):  # 無增益：掌力凝實，結結實實一掌
    m.swell(h - .5, .22, 260 * k, 1200 * k, .25)
    m.swell(h - .28, .28, 320 * k, 2400 * k, .7, 1.4)
    m.noise(h, .14, 260 * k, 4800, 1., .001, 26)
    m.sweep(h, .36, 145 * k, 42, .95, 9)
    m.noise(h + .03, .45, 160 * k, 1500 * k, .45, .02, 7)


def reversal(m, h, k):  # 把一聲爆響倒放回來 → 心跳重起兩拍
    t = Mix(.85, 7)
    t.noise(0, .8, 200 * k, 3400 * k, 1., .002, 5)
    t.ping(0, [370 * k, 554 * k, 932 * k], .8, .5, 4)
    t.crackle(.05, .7, 16, 1200, 5200, .3)
    m.add(h - .85, t.a[::-1], .55)
    beat(m, h, k, 1.)
    beat(m, h + .17, k * 1.08, .8)
    m.ping(h, [294 * k, 440 * k, 587 * k, 880 * k], 1.3, .42, 2.8)
    rise(m, h + .05, .6, 330 * k, 660 * k, .16)


def ward(m, h, k):  # 護體微光替你擋下一擊後碎開
    m.sweep(0, .2, 150 * k, 55, .7, 13)
    m.noise(0, .1, 400 * k, 4200, .7, .001, 35)
    for i in range(8):
        m.ping(.02 + i * .028, [(1250 + 210 * (i * 3 % 5)) * k, (2600 + 170 * i) * k], .2, .26 - .02 * i, 18)


def rebound(m, h, k):  # 來勢被吸住 → 壓縮 → 原路反推爆發
    for i in range(6):
        m.sweep(h - .9 + i * .075, .14, (190 - 14 * i) * k, 60, .26 + .03 * i, 18)
    m.swell(h - .6, .34, 120, 900 * k, .5, 1.6)
    rise(m, h - .5, .3, 90 * k, 210 * k, .4)
    m.swell(h - .17, .17, 300 * k, 3200, .8, 1.2)
    m.noise(h, .36, 140 * k, 3600 * k, 1., .002, 11)
    boom(m, h, k * 1.1, .9, .55)
    m.ping(h, [220 * k, 587 * k, 1174 * k], .5, .28, 9)


def unity(m, h, k):  # 數縷聲音依序併成單音 → 靜默 → 貫穿 → 吞盡後歸一
    for i, f in enumerate([262, 330, 392, 494, 587]):
        rise(m, h - 1. + i * .06, .62 - i * .04, f * k, 440 * k, .16)
    m.swell(h - .95, .52, 500 * k, 3000, .2, 1.6)
    m.noise(h - .12, .1, 1500 * k, 8000, .5, .001, 30)
    m.noise(h, .2, 300 * k, 6000, .8, .001, 20)
    m.sweep(h, .55, 130 * k, 32, 1., 5)
    m.swell(h + .06, .38, 180 * k, 1800 * k, .45, 1.8)
    m.noise(h + .46, .1, 600 * k, 6500, .6, .001, 40)
    m.ping(h + .46, [440 * k, 880 * k, 1760 * k], .9, .42, 4)


# ---- P03 九職業絕招 ----
def bell(m, at, f, gain, dur=1.6, decay=2.4):  # 梵鐘：低沉基音帶不諧和泛音
    m.ping(at, [f, f * 2.0, f * 2.76, f * 5.4], dur, gain, decay)
    m.noise(at, .04, 300, 3200, gain * .35, .001, 80)


def chains(m, at, dur, count, gain):  # 鐵鏈嘩啦
    for i in range(count):
        clank(m, at + dur * i / count + .01 * m.r.random(), 1.35 + .5 * m.r.random(), gain * (.7 + .5 * m.r.random()))


def tortoise(m, h, k):  # 水底鐘鳴 → 玄甲落地 → 水界合攏
    m.noise(h - 1.1, 1., 60, 420, .3, .5, .8)
    bell(m, h - .95, 131, .3, 1.2, 2.2)
    m.swell(h - .3, .3, 90, 900, .5, 1.6)
    boom(m, h, .8, 1.)
    bell(m, h, 98, .5)
    m.noise(h + .05, .9, 260, 2600, .42, .12, 3.2)


def block(last):  # 水紋擋下一擊
    def build(m, h, k):
        m.sweep(0, .25, 150, 48, .8, 12)
        m.noise(0, .35, 300, 3200, .6, .002, 10)
        bell(m, .01, 147 if last else 196, .5, .7, 5)
    return build


def skybreak(m, h, k):  # 血雲悶響 → 重斧破風 → 天裂轟鳴 → 火痕撕開
    m.noise(h - .95, .8, 45, 260, .35, .4, 1)
    m.swell(h - .3, .3, 140, 2600, .85, 1.8)
    boom(m, h, .75, 1., .9)
    m.noise(h, .3, 700, 8000, .75, .001, 14)
    m.noise(h + .05, .9, 160, 1700, .55, .06, 3.2)
    m.crackle(h + .08, .8, 32, 1300, 6000, .32)


def silent(m, h, k):  # 瞬隱吸聲 → 左、右、上三刃
    m.swell(h - .8, .5, 300, 2600, .35, 2.6)
    cut(m, h, 1.25, .8, .2)
    cut(m, h + .3, 1.1, .85, .2)
    m.swell(h + .44, .18, 900, 7000, .5, 1.4)
    cut(m, h + .62, .85, 1., .2)
    m.sweep(h + .62, .35, 170, 42, .9, 9)


def scripts(m, h, k):  # 符紙齊鳴 → 三音合一
    for i, f in enumerate([392, 494, 587]):
        at = h - 1.3 + i * .14
        m.noise(at, .16, 1500, 7000, .22, .02, 14)
        m.ping(at, [f, f * 2.01], .9, .22, 4)
        rise(m, h - .5, .5, f, 440, .16)
    m.noise(h, .3, 300, 4200, .55, .002, 12)
    m.ping(h, [220, 440, 587, 880], 1.5, .6, 2.4)
    m.sweep(h, .4, 130, 48, .55, 8)


def burnseal(n):  # 燒去一道籙
    def build(m, h, k):
        f = [392, 494, 587][n]
        m.noise(0, .3, 900, 5500, .5, .01, 11)
        m.crackle(0, .3, 10, 1800, 7000, .3)
        m.ping(0, [f, f * 2, f * 3], .8, .45, 5)
    return build


def vajra(m, h, k):  # 杵落 → 梵鐘長鳴 → 三層金音
    m.noise(h - .9, .7, 90, 420, .28, .35, 1.2)
    m.swell(h - .22, .22, 300, 2800, .55, 1.6)
    boom(m, h, 1., .8, .5)
    for i, f in enumerate([131, 165, 196]):
        bell(m, h + i * .1, f, .6 - i * .08, 1.7, 1.9)


def goldbreak(n):  # 金鐘一層層擋下來擊
    def build(m, h, k):
        bell(m, 0, [165, 147, 131][n], .8, 1.1, 3.6)
        m.noise(0, .12, 260, 4800, .55, .001, 30)
        for i in range(5):
            clank(m, .05 + i * .035, 1.3 + .1 * i, .22 - .03 * i)
    return build


def heaven(m, h, k):  # 拔劍長吟 → 雲裂高鳴
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    m.add(h - 1.15, np.sin(2 * np.pi * (1180 * t + 260 * t * t)) * np.sin(np.pi * t / 1.1) ** 1.4, .16)
    m.swell(h - 1.1, 1., 2600, 8000, .2, 1.6)
    m.swell(h - .2, .2, 500, 6500, .8, 1.5)
    m.noise(h, .3, 500, 9500, 1., .001, 15)
    m.sweep(h, .5, 190, 40, .85, 7)
    m.ping(h, [1175, 1760, 2637, 3951], 1.3, .28, 3.2)
    m.noise(h + .06, 1., 90, 900, .45, .12, 2.8)


def pillars(m, h, k):  # 四根鎖柱落地 → 鎖鏈互扣繃緊
    for i in range(4):
        at = h - .31 + i * .0625
        boom(m, at, 1.1 - .05 * i, .5, .25)
        clank(m, at, .8, .4)
    chains(m, h - .14, .16, 7, .3)
    boom(m, h, .9, .8, .5)
    m.ping(h, [196, 523, 1130, 1870], .8, .45, 6)
    chains(m, h + .06, .4, 9, .2)


def lash(n):  # 鎖鏈甩出 → 抽中
    def build(m, h, k):
        chains(m, 0, .13, 6, .35)
        m.swell(.01, .13, 700, 6000, .5, 1.5)
        m.noise(.13, .14, 500, 8000, .95, .001, 28)
        m.sweep(.13, .24, 210 - 25 * n, 58, .7, 13)
        chains(m, .24, .2, 5, .16)
    return build


def pages(m, h, k):  # 翻頁 → 靈磬
    for i in range(5):
        at = h - .82 + i * .11
        m.noise(at, .1, 900, 6200, .4, .025, 22)
    m.swell(h - .6, .58, 2200, 7000, .16, 1.6)
    m.ping(h, [523, 1046, 1568, 2637], 1.5, .6, 2.6)
    m.sweep(h, .3, 170, 70, .35, 9)
    m.ping(h + .16, [1318, 2637], .9, .22, 4)


def enlight(m, h, k):  # 悟印釋放
    m.swell(0, .12, 900, 5000, .4, 1.5)
    m.ping(.12, [784, 1568, 2349], .7, .6, 5)
    m.noise(.12, .25, 500, 4500, .4, .003, 14)


def lance(m, h, k):  # 天眼睜開 → 星矛穿落
    m.ping(h - .95, [294, 440, 660], 1., .22, 2)
    m.swell(h - .8, .62, 1800, 7000, .22, 1.8)
    m.swell(h - .14, .14, 900, 8000, .8, 1.3)
    m.noise(h, .22, 600, 9000, 1., .001, 20)
    m.sweep(h, .45, 210, 42, .9, 8)
    m.ping(h, [988, 1976, 2960], 1.1, .32, 3.6)


def firmaments(m, h, k):  # 九道流光各落一聲 → 天幕合圍
    for i, f in enumerate([523, 587, 659, 784, 880, 1046, 1175, 1318, 1568]):
        at = h - .74 + i * .1 if i < 8 else h
        m.ping(at, [f, f * 2], .9, .2, 5)
        m.noise(at - .1, .12, 2200, 7500, .1, .05, 14)
    m.ping(h, [262, 523, 784, 1046], 1.5, .5, 2.6)
    m.noise(h, .7, 600, 4800, .35, .02, 5)


def rainbow(m, h, k):  # 簾碎 → 飛虹破空 → 迴響
    for i in range(9):
        m.ping(i * .02, [1300 + 210 * (i * 4 % 7), 2900 + 170 * i], .2, .22, 18)
    m.swell(.08, .22, 600, 6500, .7, 1.4)
    m.noise(.3, .2, 450, 8000, .95, .001, 20)
    m.sweep(.3, .3, 210, 56, .7, 11)
    m.ping(.3, [523, 784, 1318], .8, .3, 5)


# ---- P03 職業機制 ----
def jadeplates(m, h, k):  # 玉甲四扣 → 清磬定盾
    for i in range(4):
        at = .16 + i * .17
        m.noise(at, .04, 900, 6000, .5, .001, 80)
        m.ping(at, [880 + 90 * i, 2100 + 160 * i], .3, .4, 16)
    m.ping(h, [660, 1320, 2640], 1.5, .7, 2.6)
    m.noise(h, .3, 700, 4200, .2, .01, 9)


def bloodrage(m, h, k):  # 心搏加速 → 血氣逆湧
    for at, g in ((.08, .5), (.42, .65), (h - .12, .8), (h + .18, 1.)):
        beat(m, at, .95, g)
    m.swell(.1, h - .08, 160, 1300, .4, 2.2)
    m.noise(h, .6, 220, 1800, .5, .03, 5)


def shadowstep(m, h, k):  # 三步掠地 → 短促風鳴
    for i in range(3):
        at = h - .36 + i * .16
        m.noise(at, .06, 110, 1300, .6, .002, 48)
        m.sweep(at, .07, 170, 80, .35, 32)
    m.swell(h - .26, .27, 900, 6500, .7, 1.6)
    m.noise(h, .22, 1100, 6500, .6, .002, 16)
    rise(m, h - .1, .3, 900, 480, .12)


def fourqi(m, h, k):  # 山風 → 流水 → 竹笛與葉響
    m.swell(.05, .55, 300, 1500, .3, 1.2)
    for i in range(12):
        f = 650 + 700 * m.r.random()
        m.sweep(.3 + i * .06, .07, f, f * 1.6, .16, 32)
    for f, at, d in ((587, h - .3, .32), (784, h, .7)):
        rise(m, at, d, f * .985, f, .5)
        m.noise(at, d * .8, f * 1.5, f * 4, .07, .05, 4)
    for i in range(8):
        m.noise(h + .1 + i * .06, .06, 2200, 7500, .13, .012, 40)


def ridge(m, h, k):  # 山石沉響 → 泉滴回聲
    for i in range(3):
        boom(m, h - .6 + i * .16, .85 - .08 * i, .5 + .1 * i, .4)
        m.noise(h - .55 + i * .16, .4, 90, 900, .3, .03, 6)
    m.noise(h - .2, .9, 900, 4800, .2, .2, 2.4)
    for i in range(7):
        f = [1175, 1568, 1318, 1760, 1046, 1568, 1318][i]
        m.sweep(h + i * .11, .1, f * .8, f, .3 - .025 * i, 22)
        m.ping(h + i * .11 + .01, [f, f * 2.7], .4, .28 - .025 * i, 9)


def swordchord(n):  # 每入列一劍，音高遞升；第四劍成弦
    def build(m, h, k):
        f = [587, 698, 880, 1175][n]
        m.swell(0, .2, 1500, 7500, .3, 1.5)
        m.ping(.2, [f, f * 2.01, f * 3.3], 1., .6, 4)
        m.noise(.2, .05, 1800, 8500, .35, .001, 70)
        m.ping(.3, [1900 + 200 * n, 3100], .25, .16, 16)
        for q in (587, 698, 880) if n == 3 else ():
            m.ping(.24, [q, q * 2], 1., .3, 3.6)
    return build


def swordbreak(m, h, k):  # 失手：弦音戛然而斷
    m.ping(0, [1175, 880, 587], .1, .5, 14)
    m.noise(.05, .1, 1500, 7500, .6, .001, 34)
    for i in range(5):
        m.ping(.09 + i * .045, [(2300 - 260 * i), 3700 - 300 * i], .14, .2 - .03 * i, 26)


def mailguard(m, h, k):  # 受擊 → 鎖子甲急響 → 鐵環共振
    m.noise(.1, .08, 260, 4200, .8, .001, 40)
    m.sweep(.1, .2, 170, 60, .5, 15)
    for i in range(20):
        m.ping(.12 + i * .034, [2100 + 150 * (i * 7 % 9), 3900 + 110 * (i * 5 % 8)], .09, .24, 38)
        m.noise(.12 + i * .034, .025, 2200, 8000, .16, .001, 110)
    m.ping(h, [220, 554, 1108, 1760], 1.3, .7, 3)


def abacus(m, h, k):  # 算珠逐列撥動 → 玉籌定音
    for r in range(3):
        for i in range(6):
            at = .18 + r * .22 + i * .028
            m.noise(at, .02, 1300, 6000, .4, .0008, 150)
            m.ping(at, [1450 + 120 * r + 40 * i, 3100], .05, .22, 60)
    m.noise(h, .03, 900, 6000, .5, .001, 90)
    m.ping(h, [1046, 2093, 3140], 1.1, .65, 3.6)
    m.ping(h + .1, [1568], .8, .2, 5)


def veilcloth(regen):  # 雲紗拂過 → 清笛
    def build(m, h, k):
        e = .5 if regen else .72
        for i in range(2 if regen else 3):
            m.noise(i * e / 3, .34, 1300 + 300 * i, 6000, .4, .12, 7)
        rise(m, e - .22, .24, 698, 784, .3)
        rise(m, e, .5 if regen else .6, 1046, 1046, .5)
        m.ping(e, [1046, 2093], .6, .25, 5)
    return build


def veilbreak(m, h, k):  # 盾破碎冰
    m.noise(0, .1, 900, 8000, .8, .001, 34)
    for i in range(6):
        m.ping(i * .022, [2300 + 260 * (i * 4 % 7), 4100], .12, .3 - .03 * i, 26)


def veiltick(m, h, k):  # 一縷雲氣聚回
    m.noise(0, .14, 1700, 6000, .35, .03, 18)
    m.ping(.02, [1318, 2637], .2, .4, 15)


# ---- P03 職業普攻（命中 .56 秒）----
def jadehammer(m, h, k):  # 短錘撞甲
    m.swell(h - .16, .16, 200, 1700, .45, 1.8)
    m.sweep(h, .22, 190, 62, 1., 13)
    m.noise(h, .1, 300, 3800, .7, .001, 38)
    m.ping(h, [523, 1244, 2093], .4, .5, 11)


def axehew(m, h, k):  # 斧風 → 低震 → 殘火
    m.swell(h - .2, .2, 280, 3200, .7, 1.7)
    m.noise(h, .16, 260, 5200, .9, .001, 24)
    m.sweep(h, .3, 150, 44, 1., 10)
    m.crackle(h + .05, .32, 12, 1400, 6000, .3)


def twindagger(m, h, k):  # 雙刃短切
    cut(m, h - .05, 1.4, .75, .22)
    cut(m, h + .06, 1.65, .85, .22)


def papersnap(m, h, k):  # 符紙振動 → 點印
    for i in range(9):
        m.noise(h - .32 + i * .034, .03, 1500, 6500, .3, .003, 70)
    m.noise(h, .05, 400, 3500, .8, .001, 60)
    m.sweep(h, .14, 260, 110, .6, 20)
    m.ping(h, [784, 1568], .38, .4, 10)


def ironfist(m, h, k):  # 拳甲頓擊
    m.swell(h - .09, .09, 300, 2600, .4, 1.5)
    m.sweep(h, .2, 210, 52, 1., 15)
    m.noise(h, .09, 180, 3000, .9, .001, 42)
    m.ping(h, [330, 880, 1500], .22, .35, 20)


def swordpoint(m, h, k):  # 清脆劍吟
    m.swell(h - .15, .15, 1800, 8500, .5, 1.4)
    m.noise(h, .07, 1500, 9000, .8, .001, 50)
    m.ping(h, [1760, 2637, 4186], .42, .6, 8)


def chainspear(m, h, k):  # 鏈節繃緊 → 貫穿 → 回抽
    chains(m, h - .2, .18, 6, .35)
    m.noise(h, .11, 600, 8000, 1., .001, 34)
    m.sweep(h, .17, 230, 72, .6, 17)
    chains(m, h + .13, .2, 6, .28)


def pearlflick(m, h, k):  # 玉珠彈響
    m.ping(h - .3, [1318, 2637], .16, .3, 22)
    rise(m, h - .28, .26, 700, 1400, .14)
    m.ping(h, [1568, 3136, 4704], .4, .75, 10)
    m.noise(h, .04, 1300, 7000, .5, .001, 70)
    for i in range(4):
        m.ping(h + .07 + i * .05, [2093 + 260 * i], .12, .2 - .035 * i, 24)


def sleevewind(m, h, k):  # 柔風掠過
    m.swell(h - .34, .36, 320, 2600, .8, 1.4)
    m.noise(h, .36, 380, 3400, .8, .015, 9)
    m.noise(h + .05, .3, 1500, 6000, .2, .06, 9)


# ---- 九職業共用被動：build(m, 命中, 音高, 職業序)，分段播放的招式依 pixel-insight-art.js 的時間點對齊
def heart(m, at, k, gain):  # 一下心跳：咚、噠
    m.sweep(at, .2, 105 * k, 44, gain, 16)
    m.noise(at, .09, 50, 300 * k, gain * .6, .003, 34)
    m.sweep(at + .15, .16, 82 * k, 40, gain * .6, 20)


def drum(m, at, k, gain):  # 戰鼓
    m.sweep(at, .42, 150 * k, 66 * k, gain, 8)
    m.noise(at, .1, 200 * k, 2200, gain * .5, .001, 42)


def swordclear(m, h, k, i):  # 心口微亮 → 清澈劍鳴
    m.swell(h - .4, .38, 2400 * k, 7000, .16, 1.8)
    m.noise(h, .05, 2200 * k, 9000, .35, .0008, 70)
    m.ping(h, [1568 * k, 2352 * k, 3920 * k], 1.3, .5, 3.2)
    m.ping(h + .02, [1574 * k, 3136 * k], 1.2, .16, 3.4)


def ironbone(m, h, k, i):  # 骨節逐一扣緊 → 悶鐵聲
    for n in range(5):
        m.noise(h - .4 + n * .07, .05, 260 * k, 1700 * k, .24 + n * .05, .001, 70)
        m.ping(h - .4 + n * .07, [310 * k + n * 28], .1, .14, 40)
    m.noise(h, .16, 130 * k, 1500 * k, .9, .001, 24)
    m.ping(h, [196 * k, 417 * k, 688 * k], .7, .5, 8)
    m.sweep(h, .25, 110 * k, 52, .7, 12)


def bodypulse(m, h, k, i):  # 厚實心跳兩拍
    heart(m, h - .3, k, .75)
    heart(m, h, k, 1.)
    m.noise(h + .05, .5, 120, 700 * k, .3, .12, 6)


def lightstep(m, h, k, i):  # 三聲漸快輕踏
    for n, at in enumerate((h - .34, h - .13, h)):
        m.noise(at, .06, 420 * k, 2600 * k, .55 + .2 * n, .001, 60)
        m.ping(at, [(620 + 130 * n) * k], .1, .22, 34)
        m.swell(at - .07, .07, 900, 4200, .2, 1.6)


def foresee(m, h, k, i):  # 氣息收住 → 極短高音
    m.swell(h - .5, .4, 700 * k, 3200 * k, .4, 1.4)
    m.ping(h - .02, [2794 * k, 4186 * k], .22, .6, 17)
    m.noise(h, .3, 900, 2600, .14, .05, 12)


def deathpoint(m, h, k, i):  # 心跳 → 漏一拍 → 尖銳點音
    heart(m, h - .62, k, .8)
    m.noise(h, .04, 2400 * k, 10000, .8, .0006, 90)
    m.ping(h, [3136 * k, 3322 * k], .4, .42, 13)
    m.sweep(h, .16, 160 * k, 60, .4, 20)


def doubleforce(m, h, k, i):  # 兩段疊加重音
    m.swell(h - .2, .2, 200 * k, 1800, .4, 1.7)
    boom(m, h, k * 1.25, .6, .22)
    m.swell(h + .05, .1, 400 * k, 4200, .4, 1.4)
    boom(m, h + .15, k, 1.1, .6)
    m.noise(h + .15, .18, 500 * k, 7000, .7, .001, 22)
    m.ping(h + .15, [740 * k, 1245 * k, 1864 * k], .5, .16, 9)


def chainswing(m, h, k, i):  # 兩聲緊接的揮擊
    cut(m, h - .02, k * 1.22, .7, .1)
    cut(m, h + .15, k * .94, 1., .16)


def needlethrough(m, h, k, i):  # 悶點 → 背面透出的氣聲
    m.swell(h - .18, .17, 1400 * k, 5200, .25, 2)
    m.noise(h, .05, 300 * k, 1700 * k, .9, .0008, 70)
    m.ping(h, [523 * k, 1187 * k], .2, .22, 26)
    m.noise(h + .06, .34, 1500 * k, 6500, .6, .012, 10)


def gangqi(m, h, k, i):  # 氣流環身 → 來力滑擦而過
    m.noise(h - .6, 1.5, 260 * k, 1200 * k, .42, .35, 1.8)
    for n in range(9):
        m.noise(h - .03 + n * .03, .07, (1500 + n * 260) * k, (3600 + n * 420) * k, .55 - n * .045, .008, 26)
    m.sweep(h, .2, 220 * k, 120, .25, 14)


def sipblood(m, h, k, i):  # 細微吸吮 → 刃身低鳴
    for n in range(6):
        at = h - .42 + n * .065
        m.swell(at, .06, 700 * k, 2600 * k, .3, 1.5)
        m.sweep(at, .05, (380 + 45 * n) * k, (620 + 60 * n) * k, .16, 30)
    m.ping(h, [147 * k, 220 * k, 441 * k], 1., .5, 4)
    m.noise(h, .3, 200 * k, 1200 * k, .35, .01, 12)


def sprout(m, h, k, i):  # 柔和循環上行音
    for n, r in enumerate((1, 1.25, 1.5, 2)):
        m.ping(h - .39 + n * .13, [523 * k * r, 1046 * k * r], .8, .34, 5)
    for n, r in enumerate((1, 1.5, 2)):
        m.ping(h + .26 + n * .12, [523 * k * r], .6, .15, 6)
    m.noise(h - .3, .9, 1800, 5200, .08, .3, 3)


def headstart(m, h, k, i):  # 蹬地爆聲 → 疾影掠過
    m.noise(h - .3, .16, 90, 700 * k, .4, .06, 10)
    m.swell(h - .1, .1, 400 * k, 3400, .5, 1.5)
    boom(m, h, k * 1.2, .8, .25)
    m.noise(h, .3, 700 * k, 7500, .9, .002, 13)


def warcry(m, h, k, i):  # 逐層升高的戰鼓，每段各自播放
    for n, at in enumerate(BEATS[i]):
        p = k * (1, 1.2, 1.44)[n]
        drum(m, at, p, .8 + n * .1)
        if n:
            drum(m, at + .1, p * 1.06, .4 + n * .12)
        m.noise(at + .03, .24, 260 * p, 1900 * p, .3 + n * .08, .03, 9)


def guardstore(m, h, k, i):  # 格擋悶響、蓄力上揚 ｜ 蓄亮的一刀還回去
    g = GUARDS[i]
    m.noise(g, .16, 140 * k, 1500 * k, .9, .001, 24)
    m.sweep(g, .24, 170 * k, 70, .7, 13)
    m.ping(g, [392 * k, 830 * k], .5, .2, 9)
    end = h - .46
    m.swell(g + .08, end - g - .08, 600 * k, 3000 * k, .35, 1.6)
    m.swell(h - .24, .24, 500 * k, 5400, .55, 1.7)
    m.noise(h, .24, 420 * k, 8000, 1., .001, 18)
    m.sweep(h, .28, 170 * k, 52, .7, 11)
    m.ping(h, [1175 * k, 1760 * k, 2960 * k], .6, .2, 8)


def cornered(m, h, k, i):  # 急促心跳 ｜ 爆發吐氣、血紅一擊
    end = h - .43
    for n in range(3):
        at = .42 + n * .2
        if at + .17 < end:
            m.sweep(at, .14, 115 * k, 48, .75 + n * .1, 20)
            m.noise(at, .06, 60, 420 * k, .5, .002, 45)
    m.swell(h - .38, .36, 300 * k, 2400, .55, 1.7)
    m.noise(h - .03, .4, 380 * k, 3200, .8, .02, 9)
    boom(m, h + .06, k, 1., .5)
    m.noise(h + .06, .2, 600 * k, 7500, .7, .001, 20)


def unyield(m, h, k, i):  # 心跳將停 → 重拍站起 ｜ 火光護罩碎去
    heart(m, .48, k * .85, .45)
    heart(m, h, k, 1.)
    m.noise(h, .5, 220 * k, 1700 * k, .5, .03, 6)
    m.ping(h + .02, [294 * k, 440 * k, 587 * k], 1., .3, 3.6)
    m.noise(2.53, .1, 900 * k, 7500, .8, .001, 34)
    m.ping(2.53, [1318 * k, 1976 * k, 2794 * k], .4, .22, 11)


def pursue(m, h, k, i):  # 短促號音 ｜ 疾衝風聲
    for at, f, d in ((.3, 392, .13), (.45, 587, .32)):
        m.ping(at, [f * k, f * 2 * k, f * 3 * k, f * 4 * k], d, .3, 5)
    m.swell(h - .56, .54, 320 * k, 3000, .8, 1.5)
    m.noise(h, .42, 420 * k, 5200, .9, .004, 9)
    m.sweep(h, .24, 150 * k, 58, .6, 13)


def rewind(m, h, k, i):  # 原音倒著回來，落回掌中
    n = int(.62 * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * k * t) / (j + 1) for j, f in enumerate((784, 1175, 1568))) * np.exp(-t * 6.5)
    m.add(h - .62, x[::-1] * np.minimum(1, t / .02), .6)
    m.swell(h - .5, .5, 900 * k, 4200, .22, 2)
    m.noise(h, .06, 700 * k, 4200, .3, .001, 50)
    m.ping(h, [784 * k], .5, .2, 8)


def purefocus(m, h, k, i):  # 雜音收束成純音
    n = int(.8 * SR)
    u = np.arange(n) / n
    wide = band(m.r.standard_normal(n), 300, 6500)
    near = band(m.r.standard_normal(n), 780 * k, 990 * k)
    mix = wide / np.abs(wide).max() * (1 - u) ** 1.4 + near / np.abs(near).max() * u * (1 - u ** 6)
    m.add(h - .8, mix * np.minimum(1, u / .1), .55)
    m.ping(h - .02, [880 * k], 1.1, .62, 3)


def twobreath(m, h, k, i):  # 一吸 ｜ 一吐
    d = h - .04 - .38
    n = int(d * SR)
    u = np.arange(n) / n
    x = band(m.r.standard_normal(n), 700 * k, 3000 * k)
    m.add(.38, x / np.abs(x).max() * np.sin(np.pi * u) ** 1.3, .7)
    n = int(1. * SR)
    u = np.arange(n) / n
    x = band(m.r.standard_normal(n), 320 * k, 1700 * k)
    m.add(h - .02, x / np.abs(x).max() * np.sin(np.pi * u ** .6) ** 1.2, .9)


def resonate(m, h, k, i):  # 兩個相同音高疊成共鳴
    m.ping(h - .3, [659 * k, 1318 * k], 1.2, .34, 3)
    m.ping(h, [659 * k, 663.5 * k, 1318 * k, 1322 * k], 1.4, .44, 2.2)
    m.noise(h, .05, 1500, 6000, .16, .001, 60)


def sidestep(m, h, k, i):  # 危音掠過 → 輕巧側步
    m.swell(h - .5, .46, 220 * k, 1300 * k, .55, 1.7)
    m.sweep(h - .3, .36, 520 * k, 210 * k, .35, 5)
    m.noise(h - .05, .22, 900 * k, 5200, .6, .01, 15)
    m.noise(h + .1, .06, 380 * k, 2400 * k, .5, .001, 60)
    m.ping(h + .14, [1318 * k, 1976 * k], .6, .22, 6)


def heavenlight(m, h, k, i):  # 高遠單音緩緩落下
    n = int(1.3 * SR)
    t = np.arange(n) / SR
    f = (1568 - 392 * np.minimum(1, t / .5) ** 1.5) * k
    m.add(h - .5, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / .16) * np.exp(-np.maximum(0, t - .5) * 3.6) * np.minimum(1, (1.3 - t) / .05), .6)
    m.ping(h, [1176 * k, 2352 * k], 1., .22, 3.2)
    m.noise(h - .4, 1.2, 2600, 7500, .07, .4, 2)


# ---- 十二生肖隨從 ----
def step(m, at, k, gain):  # 一步輕踏
    m.noise(at, .07, 240 * k, 1500 * k, gain, .002, 42)


def squeak(m, at, f0, f1, dur, gain, decay=8.):  # 帶一點顫音的動物短鳴
    t = np.arange(int(dur * SR)) / SR
    f = f0 + (f1 - f0) * t / dur + f0 * .03 * np.sin(2 * np.pi * 27 * t)
    p = 2 * np.pi * np.cumsum(f) / SR
    m.add(at, (np.sin(p) + .5 * np.sin(2 * p) + .25 * np.sin(3 * p)) * np.exp(-t * decay) * np.minimum(1, t / .012) * np.minimum(1, (dur - t) / .03), gain)


def growl(m, at, dur, f0, f1, gain):  # 獸類低吼
    t = np.arange(int(dur * SR)) / SR
    p = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * t / dur) / SR
    x = sum(np.sin(n * p + n) / n ** .7 for n in range(1, 9)) * (.62 + .38 * np.sin(2 * np.pi * 31 * t))
    x = x / np.abs(x).max() + .5 * band(m.r.standard_normal(len(t)), 220, 1500) * 2
    m.add(at, x * np.sin(np.pi * np.minimum(1, t / dur)) ** .7, gain)


def bark(m, at, k, gain):
    m.sweep(at, .16, 560 * k, 190 * k, gain, 17)
    m.noise(at, .12, 350 * k, 2300 * k, gain * .75, .003, 26)


def drip(m, at, f, gain):  # 水滴
    t = np.arange(int(.14 * SR)) / SR
    m.add(at, np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.minimum(1, t / .05))) / SR) * np.exp(-t * 30) * np.minimum(1, t / .002), gain)


def rat0(m, h, k):  # 細鈴收攏 → 刃鳴
    for i in range(5):
        m.ping(h - .42 + i * .07, [3100 + i * 190, 5200 + i * 240], .2, .18, 24)
    cut(m, h, 1.35, .7, .45)
    m.ping(h, [2480, 3910, 6200], .8, .5, 5)


def rat1(m, h, k):  # 左右兩次滑步
    squeak(m, h - .36, 2300, 3100, .09, .16, 14)
    for at in (h - .28, h - .05):
        m.swell(at, .2, 700, 4200, .7, 1.5)
        step(m, at + .19, 1.3, .6)
    m.noise(h + .16, .3, 500, 2600, .25, .06, 9)


def ox0(m, h, k):  # 鋼片依次扣上 → 全體重扣
    growl(m, h - .5, .4, 72, 60, .28)
    for i in range(6):
        clank(m, h - .36 + i * .052, .74 + .05 * i, .34)
    boom(m, h, .8, .9, .6)
    m.ping(h, [392, 641, 1130], .8, .5, 5)


def ox1(m, h, k):  # 沉穩心跳 → 玉磬
    heart(m, h - .28, .8, .75)
    heart(m, h, .8, 1.)
    m.ping(h + .02, [523, 1046, 1571], 1., .5, 3.2)
    rise(m, h, .34, 262, 392, .22)


def rabbit0(m, h, k):  # 三次連跳、越來越高 → 風聲
    for i, at in enumerate((h - .5, h - .19, h + .12)):
        step(m, at, 1.2, .55)
        rise(m, at, .16, 420 + i * 130, 780 + i * 210, .3)
        m.swell(at + .02, .26, 900 + i * 350, 4300 + i * 700, .34, 1.4)


def rabbit1(m, h, k):  # 月鈴 → 露珠滴落 → 療癒和音
    for i, f in enumerate((1568, 2093, 2637)):
        m.ping(h - .5 + i * .09, [f, f * 2.01], .6, .22, 6)
    drip(m, h, 900, .8)
    drip(m, h + .1, 1250, .35)
    m.ping(h + .03, [784, 1175, 1568], .9, .42, 3.4)


def sheep0(m, h, k):  # 木笛雙音
    for at, f in ((h - .4, 587), (h, 880)):
        t = np.arange(int(.5 * SR)) / SR
        x = np.sin(2 * np.pi * f * t + 2.2 * np.sin(2 * np.pi * 5.2 * t)) + .28 * np.sin(4 * np.pi * f * t) + .06 * m.r.standard_normal(len(t))
        m.add(at, x * np.minimum(1, t / .035) * np.exp(-t * 3.2) * np.minimum(1, (.5 - t) / .05), .55)
    m.crackle(h - .1, .4, 9, 2400, 6200, .1)


def sheep1(m, h, k):  # 戰鼓收束 → 長鐘
    for at, g in ((h - .5, .7), (h - .32, .5), (h - .17, .34)):
        drum(m, at, .85, g)
    bell(m, h, 262, .8, 1.3, 2.3)


def rooster0(m, h, k):  # 短哨 → 扣響
    m.swell(h - .5, .3, 600, 2600, .24, 1.3)
    squeak(m, h - .24, 2100, 3000, .2, .42, 5)
    m.noise(h, .05, 1800, 7000, .8, .001, 80)
    m.ping(h, [1760, 2640, 5280], .8, .55, 5)


def rooster1(m, h, k):  # 破風 → 穿過金屬 → 羽落
    m.swell(h - .32, .32, 1100, 6200, .6, 2.2)
    m.noise(h - .01, .1, 900, 8000, .9, .001, 36)
    m.ping(h, [1210, 2030, 3370], .6, .6, 8)
    m.noise(h + .1, .3, 2400, 7000, .2, .05, 10)


def pig0(m, h, k):  # 五顆碎玉落袋 → 錢扣
    for i in range(5):
        at = h - .3 + i * .1
        m.ping(at, [2350 + 210 * (i * 3 % 5), 3890 + 170 * i], .22, .4, 20)
        step(m, at + .01, .9, .3)
    m.ping(h + .11, [1318, 2637, 3951], .7, .55, 6)


def pig1(m, h, k):  # 竹簡展開 → 階梯音
    for i in range(9):
        m.noise(h - .52 + i * .034, .035, 900, 3600, .4, .001, 90)
    for i, f in enumerate((523, 587, 659, 784, 880, 1046)):
        m.ping(h - .22 + i * .06, [f, f * 2, f * 3.01], .5, .4, 8)


def tiger0(m, h, k):  # 虎嘯 → 拔劍
    growl(m, h - .5, .56, 88, 142, .75)
    m.swell(h - .22, .22, 2200, 7200, .4, 1.6)
    m.ping(h, [1480, 2230, 4460], .8, .55, 5)


def tiger1(m, h, k):  # 低吼 → 兩層爆響
    growl(m, h - .52, .4, 70, 96, .55)
    m.noise(h - .13, .06, 700, 4200, .6, .001, 60)
    boom(m, h, 1.15, .75, .35)
    boom(m, h + .12, .8, 1., .6)


def tiger2(m, h, k):  # 三爪刮甲 → 碎片
    growl(m, h - .42, .3, 92, 120, .32)
    for i in range(3):
        m.swell(h - .07 + i * .035, .13, 1500 + 500 * i, 7000, .7, .8)
        m.ping(h - .02 + i * .035, [870 + 190 * i, 1660 + 260 * i], .25, .35, 16)
    m.noise(h, .3, 300, 3000, .8, .002, 14)
    m.crackle(h + .1, .42, 13, 1400, 5200, .3)


def snake0(m, h, k):  # 蛇嘶 → 咬下 → 滴落
    m.swell(h - .5, .4, 3600, 9000, .42, .7)
    m.noise(h, .14, 260, 2100, 1., .002, 26)
    m.sweep(h, .16, 320, 90, .6, 18)
    for i, at in enumerate((.12, .23, .37)):
        drip(m, h + at, 620 - 90 * i, .4)


def snake1(m, h, k):  # 鱗片摩擦 → 飛針掠過
    for i in range(10):
        m.noise(h - .46 + i * .036, .05, 1700, 5200, .24 + .02 * i, .008, 40)
    for i in range(4):
        m.swell(h - .13 + i * .045, .15, 3200 + 500 * i, 9000, .42, 2.4)
    m.noise(h + .16, .34, 900, 3000, .22, .08, 8)


def snake2(m, h, k):  # 雙滴 → 匯合 → 低沉沸響
    drip(m, h - .4, 700, .5)
    drip(m, h - .24, 520, .5)
    m.swell(h - .24, .24, 200, 1500, .35)
    boom(m, h, .75, .9, .5)
    for i in range(13):
        drip(m, h + .08 + i * .036, 170 + 150 * m.r.random(), .3 * (1 - i / 15))


def horse0(m, h, k):  # 電流 → 蹄鐵鏗
    buzz(m, h - .48, .48, 1.25, .3)
    step(m, h - .01, .8, .8)
    m.ping(h, [930, 1510, 2720, 4400], .8, .8, 6)
    m.crackle(h + .02, .32, 12, 2600, 8200, .3)


def horse1(m, h, k):  # 晶體微鳴 → 落雷 → 裂晶
    m.ping(h - .5, [1975, 2960], .5, .16, 3)
    crack(m, h, 1.05, .9, .6)
    for i in range(6):
        m.ping(h + .03 + i * .045, [2100 + 430 * (i * 2 % 5), 4700 + 210 * i], .22, .3, 18)


def horse2(m, h, k):  # 疾蹄三拍 → 朱印落下
    for i, at in enumerate((h - .35, h - .15)):
        for d in (0, .045):
            step(m, at + d, .8, .7)
            m.sweep(at + d, .08, 190, 80, .5, 30)
    boom(m, h, 1., 1., .45)
    m.noise(h, .06, 900, 4200, .6, .001, 60)


def monkey0(m, h, k):  # 火起 → 雙音戰吼
    m.swell(h - .5, .4, 300, 1900, .32)
    squeak(m, h - .19, 520, 690, .15, .5, 4)
    squeak(m, h, 690, 930, .3, .7, 5)
    m.ping(h, [1865, 2794], .6, .32, 6)


def monkey1(m, h, k):  # 棍伸長 → 重重頓地
    rise(m, h - .42, .34, 190, 620, .4)
    m.swell(h - .4, .34, 500, 3000, .36, 1.4)
    boom(m, h, .9, 1., .5)
    m.ping(h, [466, 742, 1390, 2210], .9, .6, 4.5)


def monkey2(m, h, k):  # 翻籤三響 → 木魚
    for i in range(3):
        m.noise(h - .48 + i * .14, .05, 1300, 5200, .5, .002, 60)
        m.ping(h - .47 + i * .14, [1120 + 130 * i], .08, .3, 45)
    for at, g in ((h, 1.), (h + .13, .45)):
        m.ping(at, [640, 1010], .22, g, 24)
    m.ping(h + .04, [1318, 1976], .7, .35, 5)


def dog0(m, h, k):  # 犬吠 → 鋼甲合攏 → 回聲
    bark(m, h - .46, .95, .5)
    m.swell(h - .27, .27, 400, 2200, .3)
    clank(m, h, .8, 1.)
    boom(m, h, .95, .6, .4)
    for i in (1, 2):
        m.ping(h + .16 * i, [620, 1010], .4, .3 / i, 9)


def dog1(m, h, k):  # 低心跳漸弱 → 靜 → 回燃
    heart(m, h - .56, .75, .6)
    heart(m, h - .3, .7, .3)
    m.noise(h, .5, 260, 2400, .8, .03, 7)
    boom(m, h, 1., .6, .35)
    rise(m, h, .4, 330, 660, .4)
    m.crackle(h + .06, .5, 18, 1500, 6200, .25)
    m.ping(h + .05, [660, 990, 1320], .9, .4, 3.4)


def dog2(m, h, k):  # 來箭 → 撞壁彈回 → 命中
    m.swell(h - .52, .26, 1500, 6200, .4, 2.)
    clank(m, h - .26, 1.05, .8)
    rise(m, h - .25, .2, 300, 980, .4)
    m.swell(h - .2, .2, 1200, 5600, .45, 2.)
    m.noise(h, .26, 260, 3000, 1., .002, 16)
    m.sweep(h, .22, 230, 70, .7, 14)


def dog3(m, h, k):  # 三次衰減的悶擊
    m.swell(h - .56, .25, 700, 3600, .35, 2.)
    for i, at in enumerate((h - .3, h - .15, h)):
        g = (1., .66, .4)[i]
        m.sweep(at, .2, 170 + 50 * i, 66 + 14 * i, g, 16)
        m.noise(at, .13, 200, 1300 + 300 * i, g * .7, .004, 24)
        m.ping(at, [523 * (1, 1.25, 1.5)[i]], .4, .22, 8)


def dragon0(m, h, k):  # 五聲玉磬 → 合鳴
    scale = (523, 587, 659, 784, 880)
    for i, f in enumerate(scale):
        m.ping(h - .5 + i * .1, [f, f * 2.01, f * 3.02], .5, .4, 7)
    for f in scale[::2]:
        m.ping(h, [f, f * 2], 1.1, .42, 2.6)
    growl(m, h - .1, .5, 62, 84, .22)


def dragon1(m, h, k):  # 鱗甲翻動 → 刃滑開
    for i in range(12):
        m.noise(h - .54 + i * .03, .04, 900 + 60 * i, 4200, .4, .002, 65)
    clank(m, h, 1.15, .7)
    m.swell(h, .3, 2600, 8200, .55, .5)
    m.sweep(h + .01, .4, 3300, 1500, .28, 7)


def dragon2(m, h, k):  # 兩聲穿刺 → 低沉心振
    growl(m, h - .5, .4, 70, 110, .3)
    m.swell(h - .3, .24, 900, 5200, .45, 2.)
    for at in (h - .1, h - .045):
        m.noise(at, .06, 1200, 7600, .7, .001, 55)
        m.ping(at, [1320, 2310], .3, .4, 14)
    boom(m, h, .7, 1., .6)
    heart(m, h + .24, .7, .5)


def dragon3(m, h, k):  # 爪合攏 → 玉石落掌泛音
    m.swell(h - .5, .32, 300, 1700, .32, 1.4)
    for i in range(4):
        m.noise(h - .14 + i * .03, .04, 1400, 5600, .34, .001, 70)
    m.ping(h, [1174, 2349, 3523, 5870], 1., .75, 3.6)
    m.ping(h + .12, [1760, 3520], .8, .3, 4)


def roar(m, at, dur, k, gain):  # 龍吼：低頻喉音疊一層高亢嘶鳴
    growl(m, at, dur, 92 * k, 58 * k, gain)
    growl(m, at + .02, dur * .85, 236 * k, 150 * k, gain * .5)
    m.swell(at, dur * .4, 400 * k, 3200 * k, gain * .4, 1.2)


def flame(m, at, dur, k, gain):  # 吐焰轟流
    m.swell(at, dur * .3, 260 * k, 2400 * k, gain, 1.2)
    m.noise(at + dur * .28, dur * .72, 120 * k, 1900 * k, gain, .03, 3.4 / dur)
    m.crackle(at + dur * .2, dur * .8, 12, 1200, 5200, gain * .3)


def pulse(m, at, f, gain):  # 靈彈、炮口脈衝
    m.sweep(at, .2, f * 2.4, f, gain, 16)
    m.noise(at, .05, f * 2, 7000, gain * .5, .001, 60)


def cindersnap(m, h, k):  # 短噴氣 → 落地蹦跳 → 爆豆
    m.noise(h - .5, .12, 700, 4200, .4, .01, 20)
    squeak(m, h - .47, 620, 880, .12, .3)
    step(m, h - .19, 2, .5)
    m.noise(h, .16, 300, 5200, .9, .001, 24)
    for i in range(6):
        m.noise(h + .05 + i * .045, .03, 1500 + 300 * i, 7200, .5 - .05 * i, .001, 110)


def wyrmjet(m, h, k):  # 吸氣 → 長吐息轟流
    m.swell(h - .55, .2, 900, 5200, .3)
    flame(m, h - .34, .72, .9, .9)
    boom(m, h, .9, .5, .4)


def roarbreak(m, h, k):  # 高亢龍吼，聲浪一道道推過
    roar(m, h - .36, .7, 1.35, .9)
    for i in range(4):
        m.noise(h - .06 + i * .1, .12, 160, 1300, .5 - .08 * i, .006, 18)


def lavabreak(m, h, k):  # 地鳴 → 地裂 → 岩漿湧出
    m.swell(h - .52, .48, 34, 190, .8, 1.1)
    m.crackle(h - .42, .4, 12, 240, 1500, .6)
    boom(m, h, .7, 1., .45)
    flame(m, h, .38, .5, .6)


def talonpress(m, h, k):  # 低沉龍息，重壓把護甲壓裂
    growl(m, h - .56, .6, 62, 40, .8)
    m.sweep(h - .02, .4, 88, 27, 1., 5)
    clank(m, h + .03, .55, .5)
    clank(m, h + .12, .45, .35)


def solarshower(m, h, k):  # 嘯音連落 → 火雨成海
    for i in range(5):
        rise(m, h - .5 + i * .1, .2, 2100 - 140 * i, 620, .22)
        m.noise(h - .3 + i * .1, .12, 180, 2600, .55, .001, 26)
    flame(m, h - .02, .4, .8, .8)


def regalbind(m, h, k):  # 莊嚴龍吟 → 三層金色重壓
    roar(m, h - .56, .56, .8, .55)
    for i in range(3):
        m.ping(h - .2 + i * .1, [196 / (1 + .12 * i), 392, 588], .7, .3 + .15 * i, 5)
    boom(m, h, .8, .9, .4)


def zenithvoid(m, h, k):  # 星鈴一顆顆倒吸 → 靜默 → 一線清芒
    for i in range(7):
        m.ping(h - .54 + i * .062, [3136 / 1.122 ** i, 4700 / 1.122 ** i], .16, .3, 22)
    m.swell(h - .5, .44, 220, 3600, .6, 2.6)
    m.ping(h + .06, [2637, 3951, 5274], .34, .7, 8)


def petirisray(m, h, k):  # 葉片旋開 → 聚焦微鳴 → 光束脆響
    for i in range(4):
        clank(m, h - .52 + i * .06, 2.2, .18)
    rise(m, h - .3, .3, 520, 1900, .3)
    m.ping(h - .02, [1980, 2970, 5940], .38, .7, 9)
    m.noise(h - .02, .24, 2400, 9000, .5, .002, 14)


def pettrijade(m, h, k):  # 三發，音高遞升
    for i in range(3):
        m.noise(h - .42 + i * .14, .05, 900, 5200, .28, .001, 60)
        pulse(m, h - .14 + i * .14, 392 * 1.26 ** i, .75)
        m.ping(h - .14 + i * .14, [1568 * 1.26 ** i, 2350 * 1.26 ** i], .26, .3, 14)


def dualsalvo(m, h, k):  # 雙軌推進 → 兩聲爆破
    for d in (0, .1):
        m.swell(h - .5 + d, .5, 380, 2700, .45, 1.3)
        boom(m, h + d, 1.2 - 2 * d, .8, .32)


def petfortressmortar(m, h, k):  # 上膛 → 沉炮 → 落地碎甲
    clank(m, h - .57, .7, .5)
    boom(m, h - .44, 1.5, .55, .25)
    rise(m, h - .3, .3, 640, 240, .16)
    boom(m, h, .75, 1., .4)
    for i in range(4):
        clank(m, h + .06 + i * .055, .8 + .2 * i, .32)


def petfortresswall(m, h, k):  # 升閘摩擦 → 門扇合攏 → 雙鎖
    m.noise(h - .55, .36, 90, 850, .5, .05, 2)
    m.crackle(h - .5, .3, 9, 220, 1100, .35)
    boom(m, h - .14, 1.1, .7, .28)
    clank(m, h, .6, .9)
    clank(m, h + .1, .75, .8)
    m.ping(h, [523, 1046, 1568], .38, .35, 6)


def petgenesisorbit(m, h, k):  # 雙音繞行收束 → 破甲脈衝
    rise(m, h - .56, .44, 330, 990, .3)
    rise(m, h - .56, .44, 1320, 996, .24)
    pulse(m, h, 210, 1.)
    m.ping(h, [990, 1485, 2970], .38, .5, 8)
    clank(m, h + .08, 1.2, .3)


def petgenesislotus(m, h, k):  # 六片玉板依序到位 → 合攏
    for i in range(6):
        m.ping(h - .5 + i * .07, [659 * 1.122 ** i, 1318 * 1.122 ** i], .22, .26, 14)
        clank(m, h - .5 + i * .07, 2., .1)
    m.ping(h, [659, 988, 1318, 1976], .38, .7, 5)


def petgenesisdawn(m, h, k):  # 升調 → 光柱震鳴
    rise(m, h - .55, .5, 240, 1440, .36)
    m.noise(h - .05, .42, 500, 7500, .7, .02, 6)
    m.ping(h - .03, [294, 588, 882, 1764], .42, .8, 4)
    boom(m, h, .8, .7, .35)


def petvoidpupil(m, h, k):  # 幽聲睜眼 → 刺下 → 細流回吸
    rise(m, h - .56, .46, 170, 236, .15)
    rise(m, h - .56, .46, 181, 251, .13)
    m.noise(h - .03, .2, 1200, 6200, .7, .002, 18)
    m.swell(h + .08, .28, 320, 1700, .5, 1.)


def petstalkambush(m, h, k):  # 貼地低風 → 兩急斬
    m.swell(h - .56, .46, 90, 640, .5, 1.1)
    growl(m, h - .2, .16, 130, 180, .4)
    cut(m, h - .03, .85, .85)
    cut(m, h + .09, 1.12, 1.)


def petstalksiphon(m, h, k):  # 絲線黏連 → 抽吸 → 回復脈搏
    for i in range(5):
        drip(m, h - .48 + i * .1, 300 + 34 * i, .3)
    m.swell(h - .1, .32, 180, 1200, .7, 1.2)
    heart(m, h + .02, .9, .7)
    heart(m, h + .24, .9, .5)


def petabyssundertow(m, h, k):  # 深潮推進 → 拍岸 → 退潮
    m.swell(h - .56, .56, 36, 430, .9, 1.4)
    m.noise(h, .36, 60, 1500, .9, .01, 8)
    m.sweep(h, .36, 92, 32, .6, 6)
    m.swell(h + .16, .22, 260, 1400, .3, .7)


def petabyssfetters(m, h, k):  # 四鏈拉緊 → 重鎖落閘
    chains(m, h - .52, .42, 9, .45)
    boom(m, h, 1., .85, .35)
    clank(m, h, .5, 1.)
    clank(m, h + .09, .42, .55)


def petchaosripples(m, h, k):  # 三層低鳴擴散 → 倒吸
    for i in range(3):
        m.sweep(h - .02 + i * .1, .3, 150 - 24 * i, 48 - 5 * i, .8 - .14 * i, 8)
    m.swell(h - .5, .48, 60, 520, .5, 1.6)
    m.swell(h + .16, .22, 400, 2600, .4, 1.6)


def petchaosprism(m, h, k):  # 晶錐逼近 → 相碰急停
    rise(m, h - .5, .5, 760, 1180, .2)
    rise(m, h - .5, .5, 1770, 1190, .2)
    m.noise(h, .05, 1800, 9500, .9, .001, 70)
    m.ping(h, [1186, 1774, 2960, 4430], .24, .9, 16)


def petchaosimplosion(m, h, k):  # 萬物內吸 → 靜 → 崩響
    m.swell(h - .58, .5, 90, 2600, .75, 2.2)
    m.crackle(h - .5, .36, 14, 700, 3600, .35)
    boom(m, h, .62, 1.2, .4)
    m.noise(h, .3, 260, 5200, .7, .001, 12)


def drakelingpuff(m, h, k):  # 幼龍短吟 → 輕火爆 → 三枚火星
    squeak(m, h - .4, 540, 790, .2, .5, 5)
    m.noise(h, .22, 200, 2600, .9, .003, 16)
    for i in range(3):
        m.noise(h + .08 + i * .05, .03, 1900, 7000, .4, .001, 100)


def wyvernscull(m, h, k):  # 翼膜鼓風 → 高低兩道破空
    m.noise(h - .42, .16, 70, 620, .7, .03, 16)
    cut(m, h, 1.3, .8, .04)
    cut(m, h + .09, .75, .9, .04)


def azurecoiling(m, h, k):  # 盤升長吟 → 滾雷
    roar(m, h - .44, .42, 1.7, .4)
    crack(m, h, 1., 1., .4)


def regentorb(m, h, k):  # 玉磬 → 金珠沉落
    m.ping(h - .38, [1318, 2636, 3954], .4, .4, 8)
    boom(m, h, .9, .7, .3)
    m.ping(h, [440, 880, 1320], .4, .8, 5)


def sentryiris(m, h, k):  # 葉片旋開 → 三連點射
    for i in range(3):
        clank(m, h - .36 + i * .05, 2.4, .2)
    for i in range(3):
        m.ping(h - .08 + i * .08, [2093 + 200 * i, 3140 + 300 * i], .16, .6, 24)
        m.noise(h - .08 + i * .08, .04, 2600, 9000, .5, .001, 90)


def jadebracer(m, h, k):  # 臂甲扣響 → 一刺一挑
    clank(m, h - .3, 1.1, .5)
    m.swell(h - .15, .15, 900, 5200, .5, 1.6)
    clank(m, h, 1.5, .8)
    cut(m, h + .1, 1., .9, .2)


def keepbell(m, h, k):  # 槌木 → 梵鐘
    m.noise(h - .01, .06, 160, 1300, .8, .001, 50)
    bell(m, h, 156, 1., .42, 3)


def cosmicloom(m, h, k):  # 八枚玉片 → 陰陽雙音
    for i in range(8):
        m.ping(h - .4 + i * .045, [784 * 1.0595 ** (i * 2)], .1, .26, 26)
    m.ping(h, [262, 393, 786], .4, .8, 5)
    m.noise(h, .14, 200, 2600, .5, .002, 26)


def voidpupil(m, h, k):  # 逆吸 → 尖裂
    m.swell(h - .42, .4, 300, 4600, .6, 2.4)
    m.noise(h, .12, 2400, 9500, .9, .001, 34)
    m.ping(h, [233, 1661, 2489], .3, .5, 12)


def stalkerstep(m, h, k):  # 匍匐喉音 → 上挑爪
    growl(m, h - .42, .32, 78, 122, .3)
    for i in range(3):
        cut(m, h - .02 + i * .025, .9 + .2 * i, .8, .08)


def abyssretinue(m, h, k):  # 四道魂嘯交替
    for i in range(4):
        rise(m, h - .3 + i * .055, .24, 900 - 90 * i, 330 - 24 * i, .16)
        m.noise(h - .08 + i * .055, .1, 260, 2100, .5, .002, 30)


def eventfold(m, h, k):  # 旋轉低頻 → 靜 → 迸裂
    for i in range(5):
        m.sweep(h - .42 + i * .068, .08, 90 + 26 * i, 60 + 26 * i, .6, 10)
    boom(m, h, 1.1, .9, .3)
    m.ping(h, [1244, 2489, 3729], .34, .45, 9)


def twang(m, at, k, gain):  # 弓弦回彈
    m.sweep(at, .22, 420 * k, 150 * k, gain * .7, 16)
    m.ping(at, [310 * k, 466 * k, 940 * k], .2, gain * .5, 24)
    m.noise(at, .03, 1800, 7000, gain * .5, .001, 90)


def whip(m, at, dur, lo, hi, gain):  # 兵刃破風
    m.swell(at - dur, dur, lo, hi, gain, 2.6)
    m.noise(at, .09, lo * 1.3, hi, gain * .9, .002, 34)


def clang(m, at, f, gain, dur=.5):  # 刀劍鳴響
    m.ping(at, [f, f * 1.51, f * 2.38, f * 3.17], dur, gain, 9)
    m.noise(at, .025, 3500, 12000, gain * .7, .0008, 110)


def thud(m, at, k, gain):  # 落石、重拳
    m.sweep(at, .34, 130 * k, 38, gain, 10)
    m.noise(at, .16, 70, 900 * k, gain * .8, .002, 20)


def rubble(m, at, dur, n, gain):
    m.crackle(at, dur, n, 350, 2600, gain)


def rustle(m, at, dur, n, gain):  # 草葉
    m.crackle(at, dur, n, 2800, 9500, gain)


def az_herbkick(m, h, k):  # 雙撥弦 → 草葉 → 兩下蹬擊
    m.ping(h - .5, [523, 1046], .4, .4, 9)
    m.ping(h - .36, [784, 1568], .4, .4, 9)
    rustle(m, h - .4, .4, 14, .35)
    for i in range(2):
        thud(m, h + i * .08, 1.6 + i * .3, .8 + i * .2)
    rustle(m, h + .1, .45, 26, .5)


def az_mossfall(m, h, k):  # 拔石摩擦 → 風聲 → 沉重砸落
    m.swell(h - .92, .34, 180, 900, .5, 1.2)
    rubble(m, h - .86, .3, 12, .35)
    m.swell(h - .4, .4, 150, 1100, .4)
    thud(m, h, .9, 1.3)
    rubble(m, h + .03, .6, 32, .6)
    rustle(m, h + .12, .4, 14, .3)


def az_quickbite(m, h, k):  # 碎步加速 → 兩聲齒碰
    for i, u in enumerate((.42, .33, .25, .18, .12, .07)):
        step(m, h - u, 1.5 + i * .1, .35)
    squeak(m, h - .16, 1500, 2300, .13, .35)
    for i in range(2):
        m.ping(h + i * .13, [2100 - i * 260, 3350, 4700], .14, .9, 34)
        m.noise(h + i * .13, .05, 900, 6000, .7, .001, 60)


def az_anklebind(m, h, k):  # 葉片窸窣爬近 → 收緊弦音 → 花開
    rustle(m, h - .62, .6, 30, .4)
    for i in range(4):
        m.sweep(h - .42 + i * .11, .16, 150 + i * 45, 260 + i * 60, .45, 12)
    m.noise(h, .12, 300, 2600, .8, .002, 26)
    m.ping(h + .04, [659, 988, 1318], .7, .45, 6)


def az_pathcut(m, h, k):  # 草動 → 拔刀 → 上挑
    rustle(m, h - .55, .34, 22, .45)
    m.sweep(h - .2, .16, 900, 2600, .25, 8)
    whip(m, h, .1, 900, 9000, .9)
    clang(m, h + .01, 1500, .7, .55)
    rustle(m, h + .1, .3, 10, .25)


def az_cloudshaft(m, h, k):  # 拉弦 → 連破三層雲 → 中的
    m.swell(h - .74, .4, 200, 1300, .3)
    twang(m, h - .3, 1, .45)
    m.sweep(h - .28, .3, 1500, 2700, .3, 3)
    for i in range(3):
        m.noise(h - .24 + i * .075, .1, 250, 2200 + i * 500, .6, .008, 26)
    m.noise(h, .07, 700, 8000, 1, .001, 45)
    m.sweep(h, .24, 210, 70, .7, 12)


def az_ironrend(m, h, k):  # 低吼 → 鋼針飛射 → 三段撕裂
    growl(m, h - .7, .42, 95, 70, .7)
    for i in range(5):
        m.ping(h - .22 + i * .04, [2600 + i * 240, 4100], .09, .25, 40)
    for i in range(3):
        m.noise(h + i * .05, .16, 500 + i * 160, 5200, .95 - i * .1, .003, 20)
    m.sweep(h, .22, 170, 60, .6, 12)


def az_vitriol(m, h, k):  # 噴吐 → 濺開 → 氣泡腐蝕
    m.swell(h - .7, .26, 300, 1800, .4)
    m.noise(h - .4, .16, 500, 3800, .7, .01, 14)
    for i in range(3):
        at = h + (i - 1) * .08
        m.noise(at, .12, 300, 2400, .8, .003, 26)
        drip(m, at + .02, 560 + i * 130, .5)
    m.noise(h + .12, .8, 3800, 9500, .22, .08, 3)
    for i in range(8):
        drip(m, h + .22 + i * .08, 420 + (i * 5 % 7) * 90, .25)


def az_cragdrop(m, h, k):  # 躍起風聲 → 重砸 → 落石接連墜地
    m.swell(h - .5, .5, 120, 1300, .5)
    m.sweep(h - .46, .4, 180, 420, .2, 2)
    thud(m, h, .7, 1.5)
    m.noise(h + .02, .8, 40, 260, .7, .02, 4)
    for i in range(6):
        thud(m, h + .1 + i * .06, 1.5 + i % 3 * .4, .42)
    rubble(m, h + .05, .75, 34, .5)


def az_cliffward(m, h, k):  # 六面崖壁依序扣上 → 鳴鐘
    for i in range(6):
        at = h - .8 + i * .15
        m.noise(at - .06, .1, 150, 900, .3, .03, 12)
        thud(m, at, 1.3 + i * .12, .6)
        m.ping(at, [392 * 1.122 ** i], .14, .2, 22)
    m.ping(h + .05, [196, 392, 587, 1175], 1.3, .9, 3)


def az_nightflash(m, h, k):  # 收風 → 靜 → 一線刀鳴
    m.swell(h - .55, .36, 150, 1600, .7, 2.6)
    m.noise(h - .02, .05, 1500, 11000, .7, .001, 60)
    whip(m, h + .09, .05, 1200, 10000, .9)
    clang(m, h + .09, 1864, .95, .85)
    m.sweep(h + .09, .3, 160, 46, .6, 10)


def az_galesweep(m, h, k):  # 揮刀起風 → 風壓推進 → 撞擊
    whip(m, h - .46, .14, 400, 5000, .55)
    m.swell(h - .44, .45, 140, 2400, .9, 1.4)
    m.noise(h, .5, 110, 2600, 1, .006, 7)
    m.sweep(h, .32, 120, 44, .8, 9)
    rustle(m, h + .05, .4, 16, .3)


def az_pinecoil(m, h, k):  # 木節開裂 → 粗根收緊 → 鎖扣
    for i in range(5):
        m.noise(h - .7 + i * .11, .06, 260, 2200, .55, .001, 48)
        m.sweep(h - .7 + i * .11, .16, 130 + i * 14, 80, .4, 14)
    m.swell(h - .4, .4, 110, 700, .5)
    for i in range(5):
        m.ping(h - .16 + i * .035, [1500 + i * 120, 2900], .07, .3, 46)
    clang(m, h, 740, .9, .5)
    thud(m, h, 1.2, .8)


def az_ambersap(m, h, k):  # 上行撥弦 → 樹脂滴入 → 玉音
    for i, f in enumerate((294, 370, 440, 587, 740, 880)):
        m.ping(h - .8 + i * .13, [f, f * 2], .6, .4, 6)
        drip(m, h - .74 + i * .13, 330 + i * 60, .22)
    m.ping(h, [587, 880, 1175, 1760], 1.3, .9, 2.8)
    rustle(m, h + .1, .5, 12, .16)


def az_kingroar(m, h, k):  # 虎嘯 → 聲浪一道道推近 → 草木震顫
    roar(m, h - .52, .85, .8, 1)
    growl(m, h - .7, .7, 88, 62, .7)
    for i in range(4):
        m.noise(h - .24 + i * .085, .14, 90, 900, .5, .02, 16)
    m.sweep(h, .4, 105, 40, .8, 7)
    rustle(m, h - .1, .7, 34, .35)


def az_horndrive(m, h, k):  # 青角共鳴 → 奔踏 → 山石崩開
    m.ping(h - .8, [330, 495, 990], .8, .35, 3)
    for i in range(4):
        thud(m, h - .42 + i * .1, 1.7, .4)
    thud(m, h, .8, 1.4)
    m.ping(h, [660, 990, 1490], .6, .5, 8)
    rubble(m, h + .02, .75, 40, .7)


def az_ridgeveil(m, h, k):  # 山石隆起四次 → 靈障清鳴
    for i in range(4):
        at = h - .84 + i * .16
        m.swell(at - .08, .16, 70, 500, .5, 1)
        thud(m, at + .06, .9 + i * .1, .5)
    m.sweep(h - .24, .3, 440, 880, .25, 2)
    m.ping(h, [880, 1318, 1760, 2637], 1.4, .85, 2.4)


def az_stonehail(m, h, k):  # 不規則落石 → 最大一塊砸中
    for i, u in enumerate((-.34, -.26, -.2, -.08, .02, .12)):
        m.swell(h + u - .16, .16, 200, 1400, .2)
        thud(m, h + u, 1.1 + i * 3 % 4 * .25, .6)
        rubble(m, h + u + .02, .2, 7, .35)
    thud(m, h, .7, 1.4)
    rubble(m, h + .1, .8, 34, .5)


def az_pulseheal(m, h, k):  # 大地脈動三拍 → 回升玉音
    for i in range(3):
        heart(m, h - .93 + i * .31, 1, .6 + i * .15)
    for i, f in enumerate((262, 330, 392, 523)):
        m.ping(h - .3 + i * .1, [f, f * 1.5], .7, .4, 5)
    m.ping(h + .02, [523, 784, 1046], 1.2, .8, 3)
    rustle(m, h, .6, 18, .2)


def az_chiefrush(m, h, k):  # 連續腳步 → 沉刀破風 → 劈落
    for i in range(6):
        thud(m, h - .5 + i * .08, 2 + i % 2 * .2, .34)
    whip(m, h, .16, 250, 4200, .8)
    clang(m, h + .01, 620, .9, .6)
    thud(m, h, .9, 1.1)
    m.ping(h + .12, [1900, 2550], .2, .2, 16)


def az_blackrain(m, h, k):  # 弓弦齊放 → 暗風迴旋 → 疏密落箭
    for i in range(4):
        twang(m, h - .74 + i * .03, .85 + i * .1, .4)
    m.swell(h - .62, .5, 120, 900, .5, 1)
    for i in range(13):
        at = h - .12 + i % 3 * .12 + (i * 5 % 7) * .012
        m.sweep(at - .09, .09, 3000, 1900, .16, 4)
        m.noise(at, .06, 400, 4200, .65, .001, 50)
        m.sweep(at, .1, 260, 110, .35, 24)


def az_warcall(m, h, k):  # 立旗 → 戰鼓 → 眾聲應和三次
    for i, u in enumerate((-.62, -.42, -.22, -.1)):
        drum(m, h + u, 1, .5 + i * .1)
    m.noise(h - .5, .3, 500, 3500, .2, .06, 8)
    for i in range(3):
        at = h + i * .13
        drum(m, at, .9, 1 - i * .15)
        for f in (118, 147, 176):
            growl(m, at, .36, f * 1.1, f, .3)


def az_herbhindkick(m, h, k):  # 輕蹬 → 草葉
    m.swell(h - .16, .16, 500, 3500, .3)
    thud(m, h, 2, 1)
    m.ping(h, [784, 1568], .22, .3, 16)
    rustle(m, h + .02, .36, 20, .45)


def az_mossknock(m, h, k):  # 石拳悶震
    m.swell(h - .16, .16, 100, 900, .4)
    thud(m, h, .8, 1.4)
    rubble(m, h + .05, .34, 14, .4)


def az_coinfangnip(m, h, k):  # 啃咬 → 錢響
    m.ping(h, [1900, 3100, 4300], .1, .9, 42)
    m.noise(h, .05, 700, 5000, .7, .001, 60)
    for i, f in enumerate((2637, 3136, 2794, 3520)):
        m.ping(h + .07 + i * .06, [f, f * 1.48], .22, .4, 18)


def az_budvinewhip(m, h, k):  # 藤條抽響
    m.swell(h - .15, .15, 600, 6500, .6, 3)
    m.noise(h, .05, 1200, 11000, 1.1, .0008, 70)
    m.sweep(h, .12, 480, 170, .4, 20)
    rustle(m, h + .06, .28, 9, .2)


def az_scoutbackcut(m, h, k):  # 短刀刮擦
    whip(m, h, .1, 1500, 9000, .6)
    m.noise(h, .16, 3200, 12000, .8, .002, 18)
    clang(m, h + .02, 2300, .45, .25)


def az_reedshaft(m, h, k):  # 弓弦回彈 → 箭中後輕顫
    twang(m, h - .17, 1.15, .4)
    m.noise(h, .06, 500, 5200, .9, .001, 50)
    t = np.arange(int(.32 * SR)) / SR
    m.add(h + .01, np.sin(2 * np.pi * 210 * t) * (.5 + .5 * np.sin(2 * np.pi * 26 * t)) * np.exp(-t * 11), .55)


def az_maneclamp(m, h, k):  # 低吼 → 鋼牙磕合
    growl(m, h - .17, .2, 105, 80, .6)
    clang(m, h, 1080, .9, .35)
    m.noise(h, .07, 500, 5000, .8, .001, 44)


def az_veinroll(m, h, k):  # 旋鳴 → 玉響
    t = np.arange(int(.19 * SR)) / SR
    m.add(h - .18, np.sin(2 * np.pi * (260 + 1500 * t) * t) * (.55 + .45 * np.sin(2 * np.pi * 34 * t)) * np.minimum(1, t / .03), .4)
    m.ping(h, [698, 1396, 2093], .4, .9, 11)
    thud(m, h, 1.7, .6)


def az_cliffdrop(m, h, k):  # 落岩重拍 → 碎礫
    m.swell(h - .17, .17, 80, 700, .5)
    thud(m, h, .6, 1.5)
    m.noise(h, .05, 900, 4500, .5, .001, 60)
    m.crackle(h + .06, .36, 18, 900, 4200, .45)


def az_galeslice(m, h, k):  # 風嘯 → 薄刃吟
    m.swell(h - .17, .2, 250, 2600, .9, 1.6)
    m.noise(h, .22, 400, 3800, .6, .004, 13)
    m.ping(h + .01, [1480, 2217], .42, .5, 8)


def az_pineneedles(m, h, k):  # 三聲松針破風
    for i in range(3):
        at = h + (i - 1) * .06
        m.swell(at - .07, .07, 2200, 9000, .4, 2)
        m.noise(at, .04, 1500 + i * 500, 10000, .9, .001, 75)
        m.ping(at, [1175 * 1.19 ** i], .12, .3, 26)


def az_chiefchop(m, h, k):  # 刀環連震 → 沉斬
    for i in range(4):
        m.ping(h - .16 + i * .04, [2100 + i % 2 * 330, 3300], .08, .3, 36)
    whip(m, h, .12, 250, 3600, .6)
    clang(m, h, 540, .7, .4)
    thud(m, h, 1, 1.2)


def az_hornlift(m, h, k):  # 虎嘯短吼 → 上揚角鳴
    growl(m, h - .17, .24, 130, 90, .7)
    m.sweep(h - .05, .2, 330, 990, .5, 5)
    m.ping(h + .04, [990, 1485], .42, .6, 8)
    thud(m, h, 1.5, .6)


def crystal(m, at, f, gain, dur=.5):  # 晶石敲響
    m.ping(at, [f, f * 2.76, f * 5.4], dur, gain, 11)
    m.noise(at, .02, 4000, 13000, gain * .4, .0006, 130)


def hum(m, at, dur, f, gain, beat=6.):  # 磁場低鳴：兩個相近頻率拍出起伏
    t = np.arange(int(dur * SR)) / SR
    x = np.sin(2 * np.pi * f * t) + np.sin(2 * np.pi * (f + beat) * t) + .5 * np.sin(2 * np.pi * f * 3 * t)
    m.add(at, x * np.sin(np.pi * t / dur) ** .8, gain * .5)


def squelch(m, at, k, gain):  # 泥漿濕拍
    m.noise(at, .14, 160 * k, 1500 * k, gain, .008, 22)
    m.sweep(at + .01, .16, 420 * k, 110 * k, gain * .55, 18)
    drip(m, at + .05, 330 * k, gain * .4)


def cv_ironback(m, h, k):  # 五片鐵甲扣上 ｜ 來招撞甲 → 震波推回
    for i in range(5):
        clang(m, h - 1.02 + i * .075, 620 + i * 70, .32, .16)
    m.swell(h - .4, .22, 120, 900, .4)
    clang(m, h - .18, 440, .9, .8)
    m.swell(h - .17, .17, 150, 2200, .5, 1.2)
    thud(m, h, 1.1, 1.2)
    m.ping(h, [220, 331, 523], .7, .5, 6)


def cv_silkbind(m, h, k):  # 晶絲射出 → 收緊上揚 → 晶錨釘地
    for i in range(5):
        m.ping(h - .62 + i * .06, [1318 * 1.12 ** i, 3100], .16, .3, 26)
    m.sweep(h - .3, .3, 1900, 900, .3, 3)
    for i in range(6):
        crystal(m, h - .1 + i * .03, 1500 + i * 190, .35, .3)
    m.noise(h, .1, 900, 7000, .8, .001, 34)
    m.sweep(h, .22, 240, 90, .55, 13)


def cv_emberbarb(m, h, k):  # 尾節喀喀拉高 → 刺下 → 地火噴出
    for i in range(6):
        m.noise(h - .86 + i * .075, .03, 900 + i * 160, 5200, .5, .0008, 90)
    whip(m, h - .02, .2, 400, 5200, .5)
    thud(m, h, 1.2, 1.2)
    flame(m, h + .02, .95, .9, .75)


def cv_wolfraid(m, h, k):  # 低吼 → 踏地加速 → 石牙咬碎
    growl(m, h - .85, .4, 88, 66, .6)
    for i, u in enumerate((.42, .33, .25, .18, .12, .07)):
        thud(m, h - u, 2 + i * .1, .32)
    m.noise(h, .05, 900, 9000, 1, .0008, 55)
    thud(m, h, 1.2, 1)
    for i in range(4):
        crystal(m, h + .03 + i * .05, 1700 - i * 210, .3, .3)
    rubble(m, h + .03, .5, 24, .5)


def cv_oreshell(m, h, k):  # 礦晶一根根長出 → 甲片扣緊 → 渾厚共鳴
    for i in range(7):
        crystal(m, h - .92 + i * .09, 520 * 1.122 ** i, .32, .35)
    for i in range(5):
        thud(m, h - .36 + i * .07, 1.8, .4)
    clang(m, h, 392, .8, .9)
    m.ping(h, [98, 196, 294], 1.2, .8, 3.2)


def cv_echopulse(m, h, k):  # 尖嘯 → 撞壁 → 折返夾擊
    squeak(m, h - .66, 2100, 3000, .3, .55, 3)
    for i in range(3):
        m.ping(h - .3 + i * .06, [1900 - i * 160], .16, .3, 20)
    squeak(m, h - .06, 1500, 1050, .3, .7, 6)
    m.sweep(h, .4, 620, 140, .8, 7)
    m.noise(h, .16, 500, 5200, .7, .002, 22)
    for i in range(3):
        squeak(m, h + .22 + i * .2, 1300 - i * 160, 980 - i * 130, .2, .28 / (1 + i), 9)


def cv_pitchsplash(m, h, k):  # 甩泥 → 三團濕拍 → 黑曜碎響
    m.swell(h - .55, .22, 180, 1400, .4)
    for i in range(3):
        at = h + (i - 1) * .1
        squelch(m, at, 1 + i * .12, .8 if i != 1 else 1.1)
        for j in range(3):
            crystal(m, at + .03 + j * .035, 1900 + (i * 5 + j * 7) % 9 * 170, .2, .2)
    m.noise(h + .16, .45, 200, 1300, .22, .06, 5)


def cv_runedart(m, h, k):  # 三面回紋石依序亮起 → 石矢破風 → 命中
    for i in range(3):
        m.ping(h - .74 + i * .13, [[392, 494, 587][i], [784, 988, 1174][i]], .34, .45, 9)
    m.swell(h - .24, .24, 300, 3200, .55, 1.3)
    for i in range(3):
        m.ping(h - .2 + i * .05, [1174 + i * 200], .12, .28, 26)
    thud(m, h, 1.5, 1.2)
    rubble(m, h + .02, .4, 22, .5)


def cv_faultsweep(m, h, k):  # 尾節連響掃過 → 地層錯開
    for i in range(8):
        m.noise(h - .3 + i * .034, .04, 500, 3600, .4, .0008, 70)
    whip(m, h - .03, .26, 150, 2400, .8)
    thud(m, h, .75, 1.4)
    for i in range(4):
        thud(m, h + .06 + i * .07, 1.3 + i % 2 * .4, .45)
    m.noise(h + .04, .6, 60, 420, .6, .03, 5)
    rubble(m, h + .04, .6, 30, .5)


def cv_seamplate(m, h, k):  # 岩板兩側合攏 → 金光流過岩縫
    for i in range(6):
        at = h - .84 + i * .1
        m.noise(at - .07, .1, 130, 800, .35, .03, 12)
        thud(m, at, 1.5, .5)
    thud(m, h - .03, 1, .8)
    clang(m, h, 523, .7, .7)
    m.swell(h + .02, .5, 2500, 9000, .22, .5)
    m.ping(h + .05, [262, 523, 1046], 1, .5, 4)


def cv_lodestone(m, h, k):  # 高低兩極逼近 → 巨岩對撞
    hum(m, h - .85, .85, 74, .7, 5)
    m.sweep(h - .3, .3, 180, 720, .35, 1)
    m.swell(h - .4, .4, 150, 1500, .5, 2.4)
    thud(m, h, .7, 1.6)
    clang(m, h, 330, .6, .6)
    for i in range(5):
        m.noise(h + .05 + i * .05, .03, 2600, 11000, .4, .0006, 100)
    rubble(m, h + .04, .6, 34, .6)


def cv_polepull(m, h, k):  # 磁鳴升起 → 鐵砂簌簌 → 一把扯走
    hum(m, h - .7, 1.3, 110, .6, 9)
    m.crackle(h - .2, .75, 60, 3800, 11000, .3)
    m.sweep(h - .02, .4, 260, 780, .55, 4)
    m.noise(h, .1, 700, 7000, .9, .001, 34)
    clang(m, h, 698, .7, .5)
    m.swell(h + .02, .38, 300, 3200, .5, 1.4)


def cv_writbolt(m, h, k):  # 符紙翻飛 → 兩道先雷 → 最後一道劈中
    for i in range(3):
        m.noise(h - .92 + i * .1, .07, 1800, 8000, .3, .012, 30)
    for i, at in enumerate((h - .24, h - .12, h)):
        g = .55 if i < 2 else 1.3
        m.noise(at, .05, 1600, 13000, g, .0006, 60)
        m.crackle(at, .16, 14, 1500, 9000, g * .6)
        m.noise(at + .01, .3 if i < 2 else .9, 45, 420, g * .7, .008, 9 if i < 2 else 4)
        m.sweep(at, .25, 160, 45, g * .6, 11)


def cv_stonecell(m, h, k):  # 六根石柱破土 → 鎖環扣緊 → 封符落定
    for i in range(6):
        at = h - .74 + i * .1
        m.noise(at - .03, .12, 90, 700, .5, .02, 14)
        thud(m, at + .05, 1.2 + i * .08, .5)
    m.sweep(h - .1, .12, 1400, 600, .35, 5)
    clang(m, h, 587, .9, .7)
    thud(m, h, 1, 1)
    m.ping(h + .02, [147, 294, 440], 1, .6, 4)


def cv_gatehorn(m, h, k):  # 城門立起 → 重蹄狂奔 → 門板炸開
    m.noise(h - .94, .24, 80, 600, .5, .05, 9)
    for i, u in enumerate((.44, .35, .27, .19, .12, .06)):
        thud(m, h - u, 1.1, .5)
    thud(m, h, .65, 1.6)
    m.noise(h, .2, 250, 3600, 1.1, .001, 18)
    for i in range(7):
        m.noise(h + .04 + i * .055, .05, 350 + i * 60, 2600, .55 - i * .05, .0008, 60)
    rubble(m, h + .05, .6, 30, .5)


def cv_glassreturn(m, h, k):  # 黑曜鏡立起低鳴 ｜ 接招 → 光束射回 → 鏡面碎裂
    m.ping(h - 1.25, [330, 661, 1320], .55, .5, 6)
    m.swell(h - 1.2, .45, 1800, 7000, .2, 1.2)
    m.swell(h - .5, .3, 400, 5200, .5, 2.4)
    clang(m, h - .2, 1046, .7, .5)
    m.sweep(h - .19, .3, 1900, 420, .55, 5)
    m.noise(h, .1, 700, 8000, 1.1, .001, 36)
    thud(m, h, 1.2, 1)
    for i in range(9):
        crystal(m, h + .02 + i * .045, 2100 + (i * 5 % 7) * 260, .34 - i * .025, .25)


def cv_stratawall(m, h, k):  # 五層岩板逐層砸落 → 整牆落定
    for i in range(5):
        at = h - .82 + i * .17
        m.swell(at - .1, .1, 120, 900, .3)
        thud(m, at, .85 + i * .13, .8 + i * .06)
        rubble(m, at, .12, 6, .3)
    thud(m, h, .7, 1.2)
    m.ping(h + .02, [110, 220, 330], 1.1, .6, 4)


def cv_leyhowl(m, h, k):  # 晶脈一根根竄起 → 龍嘯 → 聲浪拍上
    for i in range(9):
        crystal(m, h - .8 + i * .075, 480 * 1.09 ** i, .28, .25)
        m.noise(h - .8 + i * .075, .06, 120, 900, .3, .003, 34)
    roar(m, h - .3, .95, 1.1, 1.1)
    thud(m, h, .75, 1.4)
    m.noise(h, .5, 90, 2200, .8, .006, 8)


def cv_crystalburst(m, h, k):  # 十二晶片越轉越快 → 收束 → 光束 → 崩裂
    at = h - 1.35
    for i in range(12):
        crystal(m, at, 620 * 1.06 ** i, .24, .22)
        at += .135 * .9 ** i
    m.swell(h - .75, .47, 300, 5200, .5, 2.4)
    m.sweep(h - .26, .3, 2400, 300, .6, 4)
    m.noise(h - .24, .34, 400, 4200, .7, .01, 5)
    thud(m, h, .6, 1.6)
    m.noise(h, .5, 200, 6500, 1.2, .001, 9)
    for i in range(12):
        crystal(m, h + .03 + i * .05, 1500 + (i * 7 % 11) * 230, .36 - i * .02, .3)


def cv_prismail(m, h, k):  # 晶扇展開 → 五片晶鱗由中央往外扣上
    for i in range(5):
        m.ping(h - 1 + i * .06, [880 * 1.12 ** i, 2640], .3, .24, 12)
    for i, at in enumerate((.62, .42, .34, .22, .14)):
        clang(m, h - at, 880 / 1.122 ** i, .42, .24)
    m.ping(h, [440, 880, 1320, 2640], 1.2, .9, 3.2)
    m.sweep(h, .25, 190, 80, .5, 11)


def cv_fluxfield(m, h, k):  # 六柱兩極交替低鳴 → 磁場合攏
    for i in range(6):
        m.ping(h - 1 + i * .12, [[196, 311][i % 2], [588, 933][i % 2]], .22, .4, 13)
    hum(m, h - .7, 1.7, 82, .75, 7)
    m.sweep(h - .2, .24, 900, 200, .4, 3)
    clang(m, h, 311, .7, .7)
    for i in range(6):
        m.noise(h + i * .03, .035, 2400, 12000, .55, .0006, 90)
    thud(m, h, .9, .9)


def cv_pearlheart(m, h, k):  # 心跳兩拍 → 上行撥弦 → 龍核融入
    for at in (h - .7, h - .35, h):
        m.sweep(at, .22, 95, 46, .8, 13)
        m.sweep(at + .11, .18, 80, 42, .5, 15)
    for i, f in enumerate((392, 494, 587, 784, 988, 1174)):
        m.ping(h - .66 + i * .1, [f, f * 2], .5, .32, 7)
    m.ping(h, [392, 587, 784, 1174], 1.5, 1, 2.6)
    m.swell(h + .02, .6, 1800, 7000, .16, .6)


def cv_carapacepinch(m, h, k):  # 棘輪收緊 → 鉗刃扣合
    for i in range(4):
        m.noise(h - .16 + i * .036, .02, 1500, 6500, .5, .0006, 120)
    clang(m, h, 740, 1, .35)
    thud(m, h, 1.7, .6)


def cv_geodesilk(m, h, k):  # 絲弦撥動 → 紫晶收束
    m.sweep(h - .16, .18, 900, 1900, .4, 3)
    for i in range(4):
        crystal(m, h + i * .022, 1568 + i * 262, .6, .4)
    m.noise(h, .05, 1200, 8000, .5, .001, 60)


def cv_shellsting(m, h, k):  # 甲節彈動 → 針尖點刺
    for i in range(3):
        m.noise(h - .16 + i * .045, .025, 800, 4200, .45, .0006, 100)
    m.noise(h, .04, 2200, 11000, 1, .0006, 80)
    m.sweep(h, .16, 520, 130, .7, 18)
    drip(m, h + .07, 520, .35)


def cv_shaleclaw(m, h, k):  # 三道粗石刮擦
    for i in range(3):
        m.noise(h - .05 + i * .04, .14, 380 + i * 130, 3400, .9, .004, 20)
    thud(m, h, 1.7, .6)
    rubble(m, h + .04, .26, 12, .4)


def cv_orepunch(m, h, k):  # 礦拳重撞 → 晶石餘音
    m.swell(h - .17, .17, 150, 1400, .4)
    thud(m, h, .95, 1.4)
    for i in range(3):
        crystal(m, h + .02 + i * .04, 784 + i * 210, .4, .4)


def cv_echowing(m, h, k):  # 翼膜一扇 → 兩聲遲來的回音
    m.swell(h - .15, .15, 200, 2000, .6, 1.4)
    for i in range(3):
        squeak(m, h + i * .1, 1900 - i * 180, 1450 - i * 150, .12, .7 / (1 + i * .8), 12)
    m.noise(h, .08, 400, 4200, .8, .002, 34)


def cv_tarfling(m, h, k):  # 泥浪捲來 → 濕拍
    m.noise(h - .17, .18, 140, 900, .4, .06, 6)
    squelch(m, h, .85, 1.2)
    squelch(m, h + .07, 1.3, .5)
    for i in range(3):
        crystal(m, h + .05 + i * .04, 2100 + i * 230, .16, .16)


def cv_runepalm(m, h, k):  # 石印推到 → 空腔共鳴
    m.noise(h - .15, .15, 120, 800, .35, .05, 8)
    thud(m, h, 1.25, 1.2)
    m.ping(h, [196, 294, 588], .7, .8, 7)


def cv_shalespad(m, h, k):  # 巨足踏落 → 岩層錯開
    m.swell(h - .16, .16, 90, 700, .4)
    thud(m, h, .75, 1.4)
    m.noise(h + .06, .16, 160, 1300, .6, .01, 16)
    rubble(m, h + .03, .36, 20, .5)


def cv_lodestonepull(m, h, k):  # 雙頻磁鳴 → 磁臂相扣 → 電弧
    hum(m, h - .18, .5, 140, .6, 12)
    clang(m, h, 466, 1, .4)
    for i in range(4):
        m.noise(h + .02 + i * .035, .025, 2800, 12000, .5, .0006, 110)


def cv_wardenspear(m, h, k):  # 矛柄滑出 → 矛尖叩響
    whip(m, h - .01, .13, 500, 6000, .5)
    clang(m, h, 1174, .9, .5)
    m.sweep(h, .16, 260, 90, .6, 15)


def cv_kingram(m, h, k):  # 重蹄一踏 → 金角挑起
    thud(m, h - .13, 1.2, .6)
    m.sweep(h - .05, .22, 200, 520, .45, 6)
    thud(m, h, .85, 1.3)
    m.ping(h, [330, 495], .4, .5, 9)
    rubble(m, h + .04, .34, 18, .45)


def cv_veinridge(m, h, k):  # 岩脊一根根隆起 → 最高一根頂出
    for i in range(5):
        thud(m, h - .17 + i * .042, 1.9 - i * .22, .4 + i * .16)
    m.noise(h, .3, 60, 420, .7, .01, 9)
    crystal(m, h + .02, 660, .5, .4)
    rubble(m, h + .02, .34, 18, .5)


def yip(m, at, k, gain, dur=.22):  # 狐鳴：先揚後落的短叫
    squeak(m, at, 900 * k, 1500 * k, dur * .45, gain, 3)
    squeak(m, at + dur * .4, 1480 * k, 820 * k, dur * .6, gain * .8, 7)


def hiss(m, at, dur, gain):  # 蛇嘶
    m.noise(at, dur, 3200, 11000, gain, dur * .3, 3.5 / dur)
    m.swell(at, dur * .6, 2400, 8000, gain * .4, 1.4)


def cry(m, at, dur, k, gain):  # 鳳鳴：帶泛音的長滑音
    t = np.arange(int(dur * SR)) / SR
    u = t / dur
    f = 820 * k * (1 + .85 * np.sin(np.pi * np.minimum(1, u * 1.15)) ** 1.3) * (1 + .012 * np.sin(2 * np.pi * 11 * t))
    p = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(p) + .42 * np.sin(2 * p) + .2 * np.sin(3 * p)
    m.add(at, x * np.sin(np.pi * u ** .7) ** .8, gain * .6)


def flap(m, at, k, gain):  # 振翅
    m.noise(at, .13, 180 * k, 1500 * k, gain, .045, 18)
    m.sweep(at + .03, .1, 160 * k, 80 * k, gain * .4, 20)


def creak(m, at, dur, k, gain):  # 枝幹彎折
    n = max(4, int(dur * 26))
    for i in range(n):
        m.noise(at + dur * (i / n) ** .8, .022, (260 + i % 3 * 90) * k, 1900 * k, gain * (.5 + .5 * i / n), .001, 95)
    m.sweep(at, dur, 130 * k, 190 * k, gain * .35, 1.5)


def leaves(m, at, dur, gain):  # 葉片沙聲
    m.crackle(at, dur, 46, 2600, 9500, gain * .5)
    m.noise(at, dur, 1800, 6500, gain * .3, dur * .25, 3 / dur)


def sc_foxfire(m, h, k):  # 狐鳴 → 撲空 → 三重裂風
    yip(m, h - .66, 1, .7, .26)
    m.swell(h - .4, .38, 240, 2600, .45, 1.5)
    for i in range(3):
        whip(m, h - .02 + i * .055, .15, 500 + i * 160, 5200, .8 - i * .1)
    thud(m, h, 1.4, .9)
    flame(m, h + .02, .75, 1.1, .6)


def sc_thorncoil(m, h, k):  # 六段藤節纏緊 → 繃緊聲 → 咬落
    m.noise(h - 1.05, .4, 500, 2600, .3, .15, 5)
    for i in range(6):
        at = h - .67 + i * .07
        m.noise(at, .05, 420 + i * 110, 3200, .7, .001, 55)
        m.sweep(at, .09, 300 + i * 40, 180, .4, 24)
    creak(m, h - .24, .22, 1.1, .5)
    hiss(m, h - .16, .3, .35)
    m.noise(h, .08, 600, 6500, 1, .001, 40)
    thud(m, h, 1.5, 1)


def sc_dawnshaft(m, h, k):  # 弓弦拉滿 → 雙鈴 → 飛矢
    creak(m, h - .62, .36, 1.7, .22)
    m.ping(h - .6, [880, 1760], .5, .35, 7)
    m.ping(h - .42, [1174, 2349], .5, .35, 7)
    twang(m, h - .22, 294, .45)
    m.swell(h - .22, .22, 900, 6500, .5, 1.6)
    m.noise(h, .06, 1200, 9000, .9, .0008, 55)
    thud(m, h, 1.5, .9)
    flame(m, h + .02, .7, 1.4, .5)


def sc_bloodsilk(m, h, k):  # 七弦依序撥動 → 毒珠逐顆破裂
    for i in range(7):
        twang(m, h - .96 + i * .06, 330 * 1.122 ** [0, 2, 3, 5, 7, 8, 10][i], .32)
    for i in range(7):
        at = h - .1 + i * .035
        drip(m, at, 420 + i * 70, .45)
        m.noise(at, .05, 700, 4200, .4, .001, 55)
    squelch(m, h + .01, 1.1, .9)
    m.sweep(h, .25, 260, 80, .7, 13)


def sc_ashdive(m, h, k):  # 振翅拔高 → 俯衝尖鳴 → 剪翼
    for i in range(4):
        flap(m, h - 1.05 + i * .13, 1 + i * .1, .5)
    squeak(m, h - .46, 2300, 1100, .42, .5, 1.5)
    m.swell(h - .44, .44, 300, 4200, .6, 2)
    for i in range(2):
        whip(m, h + i * .07, .17, 320, 4200, .8)
    thud(m, h, 1.1, 1.1)
    flame(m, h + .02, .7, .9, .5)


def sc_saprot(m, h, k):  # 拋出 → 三團濕落 → 蝕響冒泡
    for i in range(3):
        m.swell(h - .62 + i * .1, .2, 220, 1100, .22)
        squelch(m, h - .1 + i * .1, .85 + i * .15, .9)
    m.noise(h + .02, 1, 3000, 9500, .28, .04, 2.6)
    for i in range(9):
        drip(m, h + .14 + i * .08, 260 + (i * 5 % 7) * 60, .3 - i * .015)


def sc_bloomdust(m, h, k):  # 花開上行音 → 沙沙金粉 → 點點迸響
    for i, f in enumerate((523, 659, 784, 988, 1174, 1568)):
        m.ping(h - 1.2 + i * .09, [f, f * 2], .4, .32, 8)
    leaves(m, h - .62, .62, .4)
    for i in range(9):
        m.ping(h + i * .032, [1760 + (i * 5 % 7) * 190], .16, .3, 22)
        m.noise(h + i * .032, .03, 1600, 9000, .4, .0008, 90)
    thud(m, h, 1.6, .8)
    flame(m, h + .02, .5, 1.5, .4)


def sc_furnacemouth(m, h, k):  # 喉間低鳴 → 持續噴火
    growl(m, h - 1.02, .66, 74, 98, .6)
    m.swell(h - .7, .34, 160, 1500, .4, 2)
    flame(m, h - .34, 1.15, .8, 1)
    thud(m, h, .8, 1.3)
    m.noise(h, .35, 90, 1400, .8, .004, 9)


def sc_pyrestrike(m, h, k):  # 蛇嘶 → 竄行 → 火牙咬合
    hiss(m, h - .82, .42, .5)
    m.noise(h - .42, .4, 160, 1300, .5, .3, 3)
    m.noise(h - .02, .03, 1500, 8000, .7, .0006, 110)
    m.noise(h, .07, 500, 6500, 1, .0008, 45)
    thud(m, h, 1.05, 1.2)
    flame(m, h + .02, .9, .85, .75)


def sc_rootbind(m, h, k):  # 五條焦根依序破土 → 扣死
    for i in range(5):
        at = h - .9 + i * .15
        m.noise(at, .14, 110, 900, .55, .02, 14)
        creak(m, at + .04, .16, .8 + i * .08, .45)
    m.noise(h, .06, 380, 4200, 1, .0008, 50)
    thud(m, h, .95, 1.2)
    creak(m, h + .03, .2, .7, .5)
    flame(m, h + .04, .8, .7, .45)


def sc_maplefall(m, h, k):  # 粗枝拉起 → 重落 → 滿地落葉
    creak(m, h - 1.05, .62, .75, .6)
    leaves(m, h - .7, .4, .3)
    m.swell(h - .22, .22, 110, 1500, .7, 1.8)
    thud(m, h, .65, 1.6)
    m.noise(h, .12, 250, 3000, 1, .001, 28)
    leaves(m, h + .06, .9, .6)
    rubble(m, h + .04, .5, 22, .4)


def sc_coalhide(m, h, k):  # 焦皮逐片扣合 → 三段破空
    for i in range(7):
        m.noise(h - .94 + i * .075, .06, 300 + i * 50, 2400, .6, .001, 50)
        thud(m, h - .94 + i * .075, 2, .25)
    for i in range(3):
        at = h - .18 + i * .09
        whip(m, at - .1, .15, 260, 3600, .55)
        m.noise(at, .07, 500, 6000, .7 if i < 2 else 1.1, .001, 40)
        thud(m, at, 1.5 - i * .2, .6 if i < 2 else 1.2)
    flame(m, h + .02, .6, .9, .45)


def sc_venomshaft(m, h, k):  # 符鈴 → 符紙燃起 → 毒箭穿刺
    for i in range(3):
        m.ping(h - .94 + i * .12, [1318, 1975, 3100], .34, .3, 11)
    flame(m, h - .56, .4, 1.6, .25)
    twang(m, h - .24, 220, .45)
    m.sweep(h - .24, .26, 700, 1900, .35, 2)
    m.noise(h, .05, 1500, 10000, 1, .0006, 60)
    thud(m, h, 1.4, .9)
    m.noise(h + .03, .7, 2600, 8500, .3, .03, 4)
    for i in range(4):
        drip(m, h + .12 + i * .09, 380 - i * 30, .3)


def sc_toxicbrand(m, h, k):  # 八聲咒鈴逐漸升高 → 收束 → 爆燃
    for i in range(8):
        m.ping(h - 1.15 + i * .105, [[440, 466, 523, 587, 622, 698, 784, 831][i], [880, 932, 1046, 1174, 1244, 1396, 1568, 1662][i]], .3, .42, 9)
    m.swell(h - .3, .3, 200, 4200, .55, 2.4)
    thud(m, h, .7, 1.5)
    flame(m, h, 1.1, .8, 1)
    m.noise(h + .05, .8, 3000, 9500, .3, .04, 4)


def sc_cloudquill(m, h, k):  # 翎風繞起 → 破雲尖嘯 → 翎尖穿刺
    flap(m, h - .82, 1.2, .45)
    flap(m, h - .64, 1.35, .45)
    m.swell(h - .5, .28, 500, 3000, .3)
    squeak(m, h - .22, 1700, 3300, .22, .45, 1)
    m.swell(h - .22, .22, 700, 8000, .7, 2)
    m.noise(h, .06, 1000, 10000, 1.1, .0006, 55)
    thud(m, h, 1.2, 1)
    m.swell(h + .03, .5, 5000, 700, .3, .6)


def sc_plumevortex(m, h, k):  # 旋風越轉越快 → 飛火
    at, i = h - 1.02, 0
    while at < h - .03:
        m.swell(at, .15, 240 + i * 45, 1500 + i * 260, .3 + i * .035, 1.1)
        at += .17 * .87 ** i
        i += 1
    flame(m, h - .5, 1.3, .9, .8)
    m.crackle(h - .3, 1, 40, 1500, 7500, .45)
    thud(m, h, .85, 1.3)


def sc_flockcry(m, h, k):  # 領頭長鳴 → 眾鳥應和 → 戰鼓定盾
    cry(m, h - .98, .42, .8, .7)
    for i in range(9):
        squeak(m, h - .6 + i * .055, 1500 + (i * 5 % 7) * 210, 2100 + (i * 3 % 5) * 190, .09, .28, 8)
    for u in (.42, .21, 0):
        m.sweep(h - u, .28, 150, 58, 1 if u == 0 else .6, 11)
        m.noise(h - u, .05, 200, 1600, .5, .001, 55)
    clang(m, h, 587, .6, .8)
    m.ping(h, [294, 440, 587], 1, .7, 4)


def sc_skyblaze(m, h, k):  # 高鳴掠空 → 沿路天火 → 轟落
    cry(m, h - 1.08, .8, 1, 1)
    m.swell(h - .62, .62, 180, 2600, .5, 1.8)
    for i in range(6):
        m.noise(h - .3 + i * .05, .16, 140, 1500, .45, .003, 18)
    flame(m, h - .1, 1.3, .75, 1)
    thud(m, h, .6, 1.6)


def sc_sundrop(m, h, k):  # 晶鳴蓄勢越來越高 → 靜一瞬 → 重墜
    for i in range(9):
        m.ping(h - 1.36 + i * .095, [440 * 1.09 ** i, 1320 * 1.09 ** i], .32, .28, 9)
    m.swell(h - 1.1, .74, 120, 1500, .4, 2)
    m.sweep(h - .3, .28, 1500, 260, .5, 2)
    thud(m, h, .5, 1.8)
    m.noise(h, .55, 60, 2600, 1.1, .002, 7)
    flame(m, h + .02, 1.2, .65, .9)
    rubble(m, h + .06, .6, 28, .4)


def sc_undyingwing(m, h, k):  # 十二羽片逐一扣合 → 和弦
    for i in range(12):
        m.noise(h - .96 + i * .055, .06, 900 + i * 90, 5200, .32, .012, 40)
        m.ping(h - .94 + i * .055, [587 * 1.06 ** i], .16, .2, 20)
    m.swell(h - .3, .3, 300, 2600, .4, 1.8)
    m.ping(h, [294, 440, 587, 880], 1.4, 1, 3)
    clang(m, h, 880, .4, .6)
    flame(m, h + .02, .8, 1.1, .4)


def sc_cinderban(m, h, k):  # 七道天火逐一落地 → 封印低鳴
    for i in range(7):
        at = h - .92 + i * .13
        m.swell(at - .12, .12, 600, 3600, .28, 1.6)
        m.noise(at, .2, 120, 1800, .55, .002, 15)
        m.sweep(at, .16, 210 - i * 12, 80, .5, 16)
    m.ping(h, [98, 147, 196], 1.3, 1, 3)
    thud(m, h, .8, 1.1)
    flame(m, h + .02, .9, .7, .5)


def sc_rebirthsong(m, h, k):  # 火繭心跳 → 裂殼 → 鳳鳴上揚
    for at in (h - .66, h - .34):
        m.sweep(at, .22, 96, 46, .8, 13)
        m.sweep(at + .11, .18, 80, 42, .5, 15)
    for i, f in enumerate((392, 494, 587, 740, 880, 1174)):
        m.ping(h - .56 + i * .09, [f, f * 2], .5, .3, 7)
    m.crackle(h - .3, .3, 40, 1500, 7000, .5)
    m.noise(h, .09, 500, 6500, .9, .001, 38)
    cry(m, h + .01, .95, 1.1, 1)
    m.ping(h, [294, 587, 880], 1.4, .8, 2.8)
    flame(m, h + .02, 1, 1, .5)


def sc_foxbrush(m, h, k):  # 蓬尾掠火 → 輕鳴
    m.swell(h - .2, .24, 260, 2400, .7, 1.4)
    flame(m, h - .02, .36, 1.3, .7)
    yip(m, h + .02, 1.25, .4, .16)


def sc_thornfang(m, h, k):  # 蛇嘶 → 牙落 → 兩滴毒液
    hiss(m, h - .2, .22, .5)
    m.noise(h, .05, 900, 7500, 1, .0007, 60)
    m.sweep(h, .13, 340, 120, .6, 19)
    drip(m, h + .09, 520, .5)
    drip(m, h + .19, 430, .4)


def sc_dawnwick(m, h, k):  # 火芯升鳴 → 輕爆
    m.sweep(h - .2, .22, 420, 1250, .45, 2)
    m.ping(h, [1046, 1568], .3, .5, 12)
    m.noise(h, .14, 260, 2600, .9, .002, 22)
    m.sweep(h, .16, 220, 80, .6, 17)


def sc_stripevenom(m, h, k):  # 繃絲彈放 → 毒泡破裂
    twang(m, h - .2, 392, .28)
    m.noise(h, .05, 800, 5200, .9, .0008, 55)
    squelch(m, h, 1.35, .9)


def sc_emberpinion(m, h, k):  # 重翼劈落 → 餘燼細響
    flap(m, h - .16, .9, .6)
    whip(m, h, .19, 260, 3600, 1)
    m.sweep(h, .15, 210, 85, .5, 17)
    m.crackle(h + .05, .3, 40, 2200, 8500, .5)


def sc_rootmaw(m, h, k):  # 根鬚鑽土 → 枯木咬合
    m.noise(h - .2, .2, 120, 950, .5, .06, 7)
    creak(m, h - .12, .12, 1.1, .5)
    m.noise(h, .05, 420, 4600, 1.1, .0007, 55)
    thud(m, h, 1.3, 1)
    creak(m, h + .03, .1, .8, .5)


def sc_petalwheel(m, h, k):  # 六片旋切 → 花心脆鳴
    for i in range(6):
        m.noise(h - .2 + i * .034, .035, 1700, 7500, .3 + i * .06, .006, 70)
    m.noise(h, .05, 900, 7000, .8, .001, 55)
    m.ping(h, [1318, 1975, 2637], .4, .8, 9)


def sc_lavascute(m, h, k):  # 熱岩鼓泡 → 甲片爆裂
    for i in range(3):
        drip(m, h - .2 + i * .055, 170 + i * 30, .5)
    m.noise(h, .1, 260, 3800, 1.1, .001, 32)
    thud(m, h, 1.15, 1)
    for i in range(5):
        m.noise(h + .03 + i * .035, .03, 900 + i * 260, 5200, .5, .0007, 85)


def sc_pyrelash(m, h, k):  # 蟒鱗擦動 → 甩尾爆響
    m.noise(h - .24, .2, 1400, 5200, .35, .08, 6)
    whip(m, h - .01, .2, 220, 3800, 1)
    m.noise(h, .04, 900, 9000, 1, .0006, 75)
    flame(m, h + .01, .34, 1, .55)


def sc_mapleknock(m, h, k):  # 枝條折響 → 落葉沙聲
    creak(m, h - .16, .15, 1.4, .5)
    m.noise(h, .05, 520, 4200, 1, .0008, 50)
    m.sweep(h, .13, 280, 120, .5, 20)
    leaves(m, h + .03, .38, .9)


def sc_venomcenser(m, h, k):  # 骨杖頓地 → 毒火嘶響
    thud(m, h - .14, 1.6, .35)
    m.ping(h - .14, [740, 1480], .16, .2, 20)
    m.swell(h - .12, .12, 500, 3500, .5)
    thud(m, h, 1.7, .7)
    flame(m, h - .02, .36, 1.4, .9)
    m.noise(h, .34, 3400, 10000, .4, .01, 8)


def sc_marquisquill(m, h, k):  # 短刃轉風 → 清亮刺響
    for i in range(3):
        m.swell(h - .24 + i * .05, .07, 500, 2800, .35)
    m.noise(h, .03, 2000, 12000, .9, .0005, 95)
    clang(m, h, 1480, .7, .35)
    m.sweep(h, .12, 300, 120, .5, 20)


def sc_sunbirdtalon(m, h, k):  # 鳥鳴下滑 → 金爪扣擊
    squeak(m, h - .22, 2400, 1250, .22, .6, 2)
    for i in range(4):
        clang(m, h + i * .013, 780 + i * 130, .45, .3)
    thud(m, h, 1.25, 1)
    flame(m, h + .01, .32, 1.2, .5)


def rattle(m, at, n, gap, k, gain, grow=0.):  # 骨節相碰：乾而短的敲擊
    for i in range(n):
        f = (820 + (i * 5 % 7) * 130) * k
        m.ping(at + i * gap, [f, f * 1.83, f * 2.9], .07, gain * (.7 + grow * i / n), 60)
        m.noise(at + i * gap, .014, 900 * k, 5200, gain * .5, .0006, 170)


def wail(m, at, dur, k, gain):  # 魂音：帶氣聲的滑音，先升後沉
    t = np.arange(int(dur * SR)) / SR
    u = t / dur
    f = 430 * k * (1 + .5 * np.sin(np.pi * u ** .7)) * (1 + .02 * np.sin(2 * np.pi * 6.3 * t))
    p = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(p) + .5 * np.sin(1.005 * p + .4) + .22 * np.sin(2 * p) + .25 * band(m.r.standard_normal(len(t)), 600 * k, 2600 * k) * 2
    m.add(at, x * np.sin(np.pi * u ** .8) ** .9, gain * .42)


def links(m, at, n, gap, gain, k=1.):  # 鏈節滑動
    for i in range(n):
        f = (1500 + (i * 7 % 5) * 330) * k
        m.ping(at + i * gap, [f, f * 1.47, f * 2.31], .06, gain, 48)


def suck(m, at, dur, gain, k=1.):  # 倒吸氣流
    m.swell(at, dur, 180 * k, 2400 * k, gain, 2.6)
    m.sweep(at, dur, 130 * k, 420 * k, gain * .4, 1.)


def splashes(m, at, n, gain):  # 水花
    m.noise(at, .3, 500, 5200, gain, .004, 11)
    for i in range(n):
        drip(m, at + .05 + i * .045, 520 + (i * 5 % 7) * 90, gain * .4)


def ne_dustarrow(m, h, k):  # 細粉聚攏 → 骨節扣成箭 → 箭嘯
    m.crackle(h - .92, .5, 60, 2400, 9000, .3)
    m.swell(h - .9, .5, 1200, 5200, .25, 1.8)
    rattle(m, h - .5, 6, .035, 1.1, .5, .5)
    m.swell(h - .21, .21, 700, 7600, .65, 2)
    squeak(m, h - .2, 2600, 1500, .2, .25, 1)
    m.noise(h, .06, 900, 8500, 1, .0007, 50)
    thud(m, h, 1.3, .9)
    rattle(m, h + .05, 8, .04, 1.25, .35)


def ne_ossuary(m, h, k):  # 肋骨逐對扣合 → 整面推撞
    for i in range(4):
        rattle(m, h - .92 + i * .1, 2, .03, .75 + i * .08, .8)
        thud(m, h - .9 + i * .1, 2.1, .25)
    m.noise(h - .56, .08, 300, 2200, .5, .002, 34)
    m.swell(h - .26, .26, 130, 1600, .6, 2)
    thud(m, h, .75, 1.5)
    rattle(m, h, 5, .018, .6, .9)
    rattle(m, h + .16, 9, .05, .95, .35)


def ne_earthsplit(m, h, k):  # 躍起風切 → 重刀落下 → 地裂
    m.swell(h - .62, .4, 260, 1900, .4, 1.3)
    whip(m, h - .13, .18, 260, 4200, .8)
    m.noise(h, .05, 900, 8000, .9, .0007, 55)
    thud(m, h, .6, 1.6)
    m.noise(h + .02, .55, 60, 900, .9, .006, 6)
    rubble(m, h + .03, .7, 42, .55)
    hum(m, h + .05, .8, 74, .35)


def ne_riverbeak(m, h, k):  # 鴉鳴兩聲 → 貼水掠行 → 啄擊水濺
    for i, u in enumerate((.82, .62)):
        m.sweep(h - u, .15, 980 - i * 90, 640 - i * 60, .55, 9)
        m.noise(h - u, .14, 900, 3400, .5, .01, 14)
    m.swell(h - .42, .42, 400, 3000, .45, 1.6)
    for i in range(4):
        drip(m, h - .36 + i * .08, 640 + i * 80, .22)
    m.noise(h, .03, 1500, 8000, .9, .0006, 100)
    thud(m, h, 1.5, .8)
    splashes(m, h + .01, 9, .85)


def ne_ghostfeast(m, h, k):  # 冥焰合攏 → 雙音拍頻 → 抽魂回吸
    flame(m, h - 1.05, .9, 1.3, .3)
    hum(m, h - .8, .85, 196, .6, 7)
    m.noise(h, .3, 160, 2600, .9, .003, 10)
    thud(m, h, .9, 1.1)
    flame(m, h, .7, 1, .7)
    wail(m, h + .03, .5, 1.25, .8)
    suck(m, h + .1, .42, .6, 1.2)


def ne_gravepincer(m, h, k):  # 土下拱行 → 破土 → 雙鉗扣擊
    m.noise(h - .76, .62, 70, 520, .5, .45, 1.5)
    rubble(m, h - .7, .6, 34, .4)
    m.noise(h - .12, .16, 140, 1800, .8, .004, 16)
    for i in (0, .028):
        clang(m, h + i, 520 + i * 6000, .5, .22)
        m.noise(h + i, .04, 500, 5200, .9, .0006, 65)
    thud(m, h, .95, 1.2)
    rubble(m, h + .05, .55, 26, .45)


def ne_specterlance(m, h, k):  # 槍鋒聚煞 → 貫穿 → 抽魂
    hum(m, h - .6, .5, 146, .45, 9)
    m.swell(h - .12, .12, 700, 6500, .7, 1.7)
    m.noise(h, .05, 1300, 10000, 1, .0006, 60)
    clang(m, h, 940, .5, .4)
    thud(m, h, 1.15, 1.1)
    wail(m, h + .1, .55, 1, .95)
    suck(m, h + .12, .4, .35)


def ne_hookstorm(m, h, k):  # 三條鉤鏈先後甩出扣住
    for i, u in enumerate((.42, .21, 0)):
        at, g = h - u, .7 if i < 2 else 1
        links(m, at - .16, 7, .021, .35 * g, .85 + i * .12)
        whip(m, at - .1, .1, 500, 4200, .4 * g)
        clang(m, at, 620 + i * 90, .7 * g, .3)
        thud(m, at, 1.5 - i * .3, .7 * g if i < 2 else 1.2)
    links(m, h + .2, 9, .035, .3, .8)


def ne_warwrit(m, h, k):  # 旗杆落地 → 戰鼓 → 號角定陣
    for i, u in enumerate((.72, .52)):
        thud(m, h - u, 1.1, .7)
        m.noise(h - u + .1, .22, 300, 2200, .35, .06, 9)
    for u in (.34, .22, .11):
        m.sweep(h - u, .22, 140, 62, .65, 13)
    m.sweep(h, .45, 128, 46, 1.2, 8)
    t = np.arange(int(1.1 * SR)) / SR
    p = 2 * np.pi * np.cumsum(147 * (1 + .5 * (t > .28))) / SR
    m.add(h, sum(np.sin(n * p) / n for n in range(1, 8)) * np.minimum(1, t / .05) * np.exp(-1.6 * t), .55)


def ne_judgehammer(m, h, k):  # 槌起破風 → 木槌定音 → 銅鈴餘韻
    m.swell(h - .7, .5, 140, 900, .35, 1.4)
    m.swell(h - .15, .15, 200, 2600, .7, 1.8)
    m.ping(h, [186, 412, 690], .3, 1.1, 15)
    m.noise(h, .05, 300, 3800, 1, .0008, 48)
    thud(m, h, .65, 1.6)
    m.ping(h + .02, [1046, 2093, 3140], 1.4, .7, 3)
    rubble(m, h + .05, .45, 20, .35)


def ne_lawscroll(m, h, k):  # 卷軸展開 → 筆劃連書 → 蓋印
    m.noise(h - 1.24, .32, 1500, 7000, .4, .08, 7)
    for i in range(11):
        m.noise(h - .9 + i * .058, .045, 2200 + (i * 3 % 5) * 500, 9000, .3, .014, 40)
    m.swell(h - .15, .15, 200, 2000, .6, 2)
    thud(m, h, .7, 1.6)
    m.noise(h, .09, 200, 2600, 1, .001, 34)
    m.ping(h, [165, 330, 495], 1, .8, 4)
    m.noise(h + .16, .08, 900, 4200, .35, .02, 24)


def ne_darkedict(m, h, k):  # 紙卷聲 → 五音詔令 → 重壓
    m.noise(h - 1.22, .4, 1300, 6500, .4, .1, 6)
    for i, f in enumerate((262, 294, 330, 392, 440)):
        m.ping(h - .92 + i * .15, [f, f * 2, f * 3], .7, .45, 6)
    for u in (.42, .3):
        thud(m, h - u, 1.3, .5)
    m.swell(h - .22, .22, 160, 2400, .6, 2)
    thud(m, h, .6, 1.7)
    m.ping(h, [131, 262, 392, 523], 1.4, 1, 3)
    rubble(m, h + .05, .4, 18, .3)


def ne_nightsovereign(m, h, k):  # 冥門低鳴 → 帝魄低語 → 雙掌合壓
    hum(m, h - 1.42, 1.3, 55, .8, 4)
    m.noise(h - 1.35, .5, 60, 420, .5, .2, 4)
    growl(m, h - .8, .62, 62, 48, .6)
    wail(m, h - .72, .6, .6, .6)
    m.swell(h - .16, .16, 120, 1900, .7, 2)
    thud(m, h, .45, 1.9)
    m.noise(h, .7, 45, 1300, 1, .003, 5)
    m.ping(h, [73, 110, 147], 1.4, .8, 2.6)
    flame(m, h + .04, .9, .8, .5)


def ne_veilgate(m, h, k):  # 冥氣升起 → 屏障落定
    hum(m, h - 1, 1.05, 82, .7, 5)
    m.swell(h - .92, .85, 90, 900, .5, 1.5)
    m.noise(h, .2, 80, 1100, .8, .004, 14)
    thud(m, h, .7, 1.3)
    m.ping(h, [147, 220, 294, 441], 1.5, 1, 2.8)
    wail(m, h + .1, .8, .7, .3)


def ne_kingsdoom(m, h, k):  # 五刃連落 → 裁決重音
    for i in range(5):
        at = h - .6 + i * .13
        m.swell(at - .11, .11, 1200, 7600, .35, 1.6)
        clang(m, at, 700 + i * 105, .55, .35)
        m.noise(at, .04, 900, 6500, .5, .0008, 60)
    m.ping(h, [98, 196, 294], 1.3, 1.1, 3)
    thud(m, h, .7, 1.5)
    for i in range(3):
        whip(m, h + i * .03, .13, 700, 6000, .5)


def ne_soulreturn(m, h, k):  # 九魂上行 → 兩下心跳 → 帝冠歸位
    for i in range(9):
        f = 196 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][i] / 12)
        m.ping(h - 1.36 + i * .11, [f, f * 2, f * 3.01], .6, .32, 6)
    wail(m, h - 1.1, 1., .9, .4)
    for u in (.62, .3):
        m.sweep(h - u, .2, 92, 44, .9, 13)
        m.sweep(h - u + .11, .17, 78, 42, .55, 15)
    m.ping(h, [196, 392, 588, 784], 1.5, 1.1, 2.6)
    clang(m, h, 1174, .35, .7)
    thud(m, h, .8, .9)
    flame(m, h + .02, 1, 1.1, .5)


def ne_wispflight(m, h, k):  # 三聲遊魂滑音 → 接連撞滅
    for i in range(3):
        wail(m, h - .72 + i * .1, .55, 1.5 + i * .35, .5)
    m.swell(h - .4, .4, 500, 3400, .35, 1.8)
    for i in range(3):
        m.noise(h - i * .05, .16, 260, 3200, .7 if i else 1, .002, 20)
        m.sweep(h - i * .05, .2, 420 + i * 90, 120, .5, 14)
    flame(m, h + .01, .6, 1.3, .5)


def ne_soulhook(m, h, k):  # 長鐮輕鳴 → 勾斬 → 回吸
    m.ping(h - .86, [587, 1480, 2637], .9, .4, 4)
    whip(m, h - .13, .2, 420, 6200, 1)
    m.noise(h, .05, 1400, 10000, .9, .0006, 58)
    clang(m, h, 1100, .5, .5)
    thud(m, h, 1.2, .9)
    wail(m, h + .06, .55, 1.1, .85)
    suck(m, h + .08, .42, .5)


def ne_hushseal(m, h, k):  # 小符繞身 → 雙符先後貼合 → 清鳴
    for i in range(8):
        m.noise(h - 1.1 + i * .075, .06, 2000, 8000, .22, .012, 34)
    for u in (.12, .05):
        m.noise(h - u, .1, 900, 6500, .7, .004, 30)
    m.ping(h, [784, 1568, 2352], 1.3, 1, 3.4)
    m.noise(h, .05, 500, 5000, .9, .0008, 48)
    thud(m, h, 1.1, 1)
    hum(m, h + .05, .7, 131, .35, 5)


def ne_rotcleaver(m, h, k):  # 碎骨晃動 → 鈍刃劈下 → 蝕液滴落
    rattle(m, h - .55, 7, .045, .9, .35)
    whip(m, h - .12, .18, 260, 3600, .9)
    m.noise(h, .07, 380, 4600, 1, .0009, 42)
    thud(m, h, 1.1, 1.1)
    squelch(m, h + .01, .95, .7)
    rattle(m, h + .05, 6, .04, 1.3, .35)
    m.noise(h + .08, .7, 3200, 9500, .22, .04, 4)
    for i in range(5):
        drip(m, h + .14 + i * .085, 330 + (i * 3 % 5) * 50, .28)


def ne_chaintear(m, h, k):  # 拖鏈聲 → 犬吠撲咬 → 撕扯
    links(m, h - .62, 14, .03, .35, .8)
    growl(m, h - .5, .36, 96, 130, .6)
    bark(m, h - .12, .8, .7)
    m.noise(h, .05, 700, 6500, 1.1, .0007, 55)
    rattle(m, h, 3, .02, .8, .8)
    thud(m, h, 1, 1.1)
    m.noise(h + .06, .24, 500, 3400, .7, .05, 9)
    links(m, h + .08, 8, .035, .4, .9)


def ne_yinfork(m, h, k):  # 蓄勢低鳴 → 三重金屬刺鳴
    hum(m, h - .6, .52, 110, .5, 8)
    m.swell(h - .12, .12, 600, 6000, .7, 1.7)
    for i in range(3):
        clang(m, h + i * .05, (784, 988, 1174)[i], 1 - i * .22, .5)
        m.noise(h + i * .05, .04, 1300, 10000, .9 - i * .25, .0006, 65)
    thud(m, h, 1.15, 1.2)
    flame(m, h + .04, .45, 1.2, .35)


def ne_bonegrasp(m, h, k):  # 破土 → 五指逐節扣動
    m.noise(h - .24, .14, 120, 1300, .6, .02, 14)
    rattle(m, h - .1, 5, .022, 1, .6, .6)
    m.noise(h, .05, 500, 5200, 1, .0007, 55)
    thud(m, h, 1.4, .8)


def ne_corpsepauldron(m, h, k):  # 甲片摩擦 → 沉撞
    for i in range(4):
        m.noise(h - .22 + i * .045, .035, 1700, 6500, .28, .006, 60)
    thud(m, h, .9, 1.3)
    clang(m, h, 330, .55, .3)
    m.noise(h, .06, 260, 2800, .8, .0009, 42)


def ne_styxfan(m, h, k):  # 拍翼 → 水面濺響
    flap(m, h - .17, 1.05, .6)
    m.swell(h - .14, .14, 600, 3600, .4)
    splashes(m, h, 5, 1)
    m.sweep(h, .14, 240, 95, .5, 18)


def ne_hungrymaw(m, h, k):  # 倒吸 → 低沉一吞
    suck(m, h - .25, .25, .6, 1.1)
    m.sweep(h, .2, 210, 62, 1.2, 13)
    m.noise(h, .05, 400, 3600, .8, .001, 50)
    m.sweep(h + .09, .14, 130, 70, .6, 18)


def ne_tombburrow(m, h, k):  # 砂土窸窣 → 甲背頂出
    m.crackle(h - .24, .24, 34, 1200, 5600, .45)
    m.noise(h, .12, 160, 2000, 1, .002, 24)
    thud(m, h, 1.15, .9)
    rubble(m, h + .03, .28, 16, .6)


def ne_warghostguard(m, h, k):  # 長柄迴旋 → 金鐏撞甲
    whip(m, h - .2, .17, 220, 1900, .6)
    clang(m, h, 494, .9, .4)
    thud(m, h, 1.05, 1.1)
    m.noise(h, .03, 1500, 8000, .7, .0006, 90)


def ne_inkverdict(m, h, k):  # 筆鋒擦紙 → 墨滴濺落
    m.noise(h - .21, .24, 2400, 9500, .55, .09, 7)
    m.noise(h, .05, 700, 5200, .9, .0009, 50)
    squelch(m, h, 1.6, .5)
    for i in range(3):
        drip(m, h + .07 + i * .06, 700 - i * 110, .4)


def ne_wraithbrazier(m, h, k):  # 銅盞低鳴 → 冷焰悶爆
    m.ping(h - .22, [311, 742, 1180], .5, .35, 7)
    m.noise(h, .24, 140, 2000, 1.1, .003, 14)
    m.sweep(h, .22, 190, 66, .8, 13)
    flame(m, h + .02, .34, 1.2, .5)


def ne_wispfingers(m, h, k):  # 氣聲掃過 → 空靈尾音
    m.swell(h - .22, .24, 700, 5200, .7, 1.5)
    m.noise(h, .12, 600, 4600, .8, .004, 24)
    wail(m, h - .02, .38, 1.9, .55)


def ne_ferrymanlamp(m, h, k):  # 提環顫響 → 燈鈴餘韻
    links(m, h - .2, 5, .035, .28, 1.2)
    m.ping(h, [988, 1976, 2960], .42, .9, 8)
    m.noise(h, .06, 300, 2800, .7, .001, 45)
    m.sweep(h, .14, 230, 100, .6, 18)


def ne_ossifiedjab(m, h, k):  # 骨節磕碰 → 乾脆撞響
    rattle(m, h - .14, 4, .034, 1.15, .4)
    m.ping(h, [540, 1010, 1660], .12, 1, 34)
    m.noise(h, .04, 600, 5600, 1, .0006, 66)
    thud(m, h, 1.5, .8)


def ne_houndshackle(m, h, k):  # 鏈節由遠而近 → 收緊
    for i in range(7):
        links(m, h - .23 + .23 * (i / 7) ** .7, 1, .01, .2 + i * .06, .8 + i * .05)
    clang(m, h, 660, .9, .3)
    m.noise(h, .04, 800, 7000, .8, .0007, 62)
    links(m, h + .05, 5, .022, .45, 1.1)


def ne_yakshaspur(m, h, k):  # 踏步風切 → 厚甲頓擊
    step(m, h - .22, .8, .6)
    whip(m, h - .02, .2, 260, 3000, .8)
    thud(m, h, 1, 1.3)
    m.noise(h, .05, 400, 4400, .9, .0008, 50)
    clang(m, h, 415, .4, .22)


def gust(m, at, dur, lo, hi, gain):  # 風：先起後落的柔和氣流
    m.noise(at, dur, lo, hi, gain, dur * .45, 3 / dur)


def spark(m, at, dur, gain):  # 短電弧：高頻碎裂加低頻嗡震
    m.crackle(at, dur, int(dur * 190), 1800, 11000, gain)
    m.noise(at, .03, 2200, 12000, gain, .0005, 80)
    m.sweep(at, dur * .7, 210, 96, gain * .35, 9)


def fm_cloudwhorl(m, h, k):  # 柔風繞轉三圈 → 短促氣旋
    for i in range(3):
        gust(m, h - .24 + i * .07, .12, 380 + i * 160, 2200 + i * 700, .5)
    m.noise(h, .2, 420, 3800, 1, .006, 15)
    m.sweep(h, .18, 520, 190, .45, 13)


def fm_voltstoop(m, h, k):  # 隼鳴下切 → 電擊脆響
    m.sweep(h - .23, .2, 3300, 1700, .32, 4)
    m.swell(h - .13, .13, 700, 5600, .4)
    spark(m, h, .22, 1)
    thud(m, h, 1.6, .7)


def fm_miststep(m, h, k):  # 兩下蹄音 → 玉鈴
    for u, g in ((.09, .65), (0, 1)):
        thud(m, h - u, 1.7, g)
        m.ping(h - u, [610, 1240], .06, g * .6, 60)
    m.ping(h + .01, [1568, 3136, 4710], .4, .6, 8)


def fm_galesickle(m, h, k):  # 雙弧破風 → 薄刃顫音
    whip(m, h - .11, .13, 900, 7600, .7)
    whip(m, h - .03, .14, 520, 5200, 1)
    m.ping(h, [2093, 2110, 4200], .32, .5, 9)
    m.noise(h, .03, 1800, 9000, .7, .0006, 90)


def fm_thunderbridge(m, h, k):  # 蓄電嗡聲 → 角撞雷鳴
    hum(m, h - .24, .24, 120, .5, 14)
    thud(m, h, .95, 1.3)
    m.ping(h, [320, 660], .12, .6, 28)
    spark(m, h + .005, .28, .7)


def fm_cloudbuckler(m, h, k):  # 盾面悶撞 → 銅邊顫音
    m.swell(h - .16, .16, 160, 1500, .4)
    thud(m, h, 1, 1.4)
    m.ping(h, [392, 397, 1010], .42, .9, 8)


def fm_whalespout(m, h, k):  # 鯨吟 → 潮水落響
    t = np.arange(int(.3 * SR)) / SR
    m.add(h - .25, np.sin(2 * np.pi * np.cumsum(190 + 130 * np.sin(np.pi * t / .3)) / SR) * np.sin(np.pi * t / .3), .4)
    splashes(m, h, 6, 1)
    m.noise(h, .3, 160, 1500, .8, .012, 10)


def fm_astralspindle(m, h, k):  # 星點三連音 → 梭尖穿空
    for i, f in enumerate((1318, 1760, 2349)):
        m.ping(h - .2 + i * .06, [f, f * 2.01], .2, .35, 16)
    m.swell(h - .07, .07, 1200, 9000, .6)
    m.noise(h, .04, 1500, 10000, 1, .0006, 70)
    m.ping(h, [2637, 5274], .3, .5, 10)


def fm_elderpleats(m, h, k):  # 扇骨逐根滑開 → 風壓
    for i in range(8):
        m.noise(h - .23 + i * .016, .012, 1600, 6200, .34, .001, 150)
    m.noise(h - .02, .24, 240, 2600, 1, .03, 13)
    m.noise(h, .03, 900, 4600, .6, .001, 80)


def fm_stormperch(m, h, k):  # 重振翅 → 滾雷
    flap(m, h - .2, .8, .8)
    m.noise(h, .3, 50, 520, 1.2, .004, 9)
    spark(m, h, .16, .75)
    m.crackle(h + .06, .26, 22, 90, 900, .6)


def fm_patrolhalberd(m, h, k):  # 戟刃刮擦 → 金鐵回響
    m.noise(h - .14, .13, 2600, 9000, .4, .06, 12)
    whip(m, h - .08, .12, 420, 4600, .6)
    clang(m, h, 740, 1, .42)
    thud(m, h, 1.3, .7)


def fm_forkedvolley(m, h, k):  # 槍桿震顫 → 三次放電
    for i, u in enumerate((.12, .06, 0)):
        g = (.5, .65, 1)[i]
        twang(m, h - u, 1.3 + i * .15, .35 * g)
        spark(m, h - u, .1 + .08 * (i == 2), .8 * g)
    clang(m, h, 1040, .5, .25)


def fm_skyplumes(m, h, k):  # 大翼下壓 → 長風回湧
    flap(m, h - .2, .6, .8)
    m.noise(h, .16, 70, 900, 1.3, .006, 14)
    gust(m, h + .03, .32, 260, 2400, .7)
    m.sweep(h, .2, 120, 52, .8, 12)


def fm_cinderheart(m, h, k):  # 炭殼裂開 → 零星火爆
    m.crackle(h - .2, .2, 14, 700, 4200, .4)
    m.ping(h, [410, 930], .06, .7, 60)
    flame(m, h, .32, 1.3, .8)
    m.crackle(h, .3, 26, 900, 6500, .8)
    thud(m, h, 1.4, .8)


def fm_sandknuckles(m, h, k):  # 砂礫聚攏 → 碎石拳響
    m.swell(h - .24, .22, 1400, 7000, .45, 1.6)
    thud(m, h, .95, 1.4)
    rubble(m, h, .26, 26, .8)
    m.noise(h + .05, .28, 1800, 8000, .35, .05, 9)


def fm_brokenstele(m, h, k):  # 石板擦動 → 幽遠磬聲
    m.noise(h - .22, .2, 180, 1300, .5, .1, 7)
    thud(m, h, .85, 1.1)
    m.ping(h, [659, 1318, 1980], .44, 1, 6)


def fm_shardrelay(m, h, k):  # 三聲晶鳴 → 電裂
    for i, f in enumerate((1175, 1480, 1865)):
        crystal(m, h - .13 + i * .05, f, .45, .25)
    spark(m, h, .24, 1)
    crystal(m, h, 2350, .4, .3)


def fm_sunderedjade(m, h, k):  # 碎刃逐片拼合 → 清亮劍嘯
    for i in range(5):
        m.ping(h - .23 + i * .034, [1500 + i * 210, 3300 + i * 400], .06, .32, 55)
    m.swell(h - .07, .07, 1500, 9000, .5)
    clang(m, h, 1320, 1, .42)
    m.noise(h, .03, 1800, 10000, .7, .0006, 90)


def fm_ashstomp(m, h, k):  # 重踏 → 灰燼噴散
    m.sweep(h, .26, 96, 38, 1.5, 11)
    thud(m, h, .7, 1.4)
    rubble(m, h + .02, .24, 18, .5)
    m.noise(h + .02, .3, 900, 5200, .5, .04, 9)
    m.crackle(h + .04, .28, 16, 1600, 7000, .4)


def fm_palesleeve(m, h, k):  # 布袖拂動 → 空洞氣音
    for i in range(4):
        m.noise(h - .21 + i * .05, .06, 700, 3800, .35, .02, 28)
    m.noise(h, .15, 500, 3600, 1, .006, 20)
    wail(m, h - .02, .38, .95, .5)


def fm_voltmace(m, h, k):  # 鏈尾掠風 → 雷石撞響
    rattle(m, h - .2, 5, .032, .5, .3, .5)
    whip(m, h - .1, .13, 200, 2200, .6)
    thud(m, h, .85, 1.4)
    crystal(m, h, 990, .5, .25)
    spark(m, h, .2, .7)


def fm_kalpabraid(m, h, k):  # 兩股火嘯交錯 → 聚焰爆音
    m.swell(h - .24, .2, 300, 2200, .4, 1.3)
    m.swell(h - .16, .16, 700, 4600, .4, 1.3)
    m.sweep(h, .22, 240, 70, 1, 13)
    flame(m, h, .3, 1.15, .5)
    m.noise(h, .16, 300, 4200, 1.3, .001, 26)
    thud(m, h, 1.2, 1)


def fm_ruinstamp(m, h, k):  # 齒輪卡榫 → 厚重槌聲
    for i in range(4):
        m.ping(h - .22 + i * .045, [980, 2210], .035, .35, 90)
    m.sweep(h, .24, 128, 44, 1.4, 12)
    thud(m, h, .75, 1.4)
    m.ping(h, [262, 540], .18, .7, 18)
    rubble(m, h + .03, .22, 14, .4)


def fm_exileflash(m, h, k):  # 出鞘擦響 → 短促刃鳴
    m.noise(h - .17, .16, 3000, 10500, .45, .1, 6)
    whip(m, h - .05, .11, 700, 7000, .8)
    clang(m, h, 880, .9, .3)
    flame(m, h + .01, .24, 1.5, .4)


def fm_moltenbroad(m, h, k):  # 重刃風壓 → 熔岩爆裂
    m.swell(h - .2, .2, 130, 1500, .7, 1.5)
    thud(m, h, .8, 1.2)
    clang(m, h, 294, .5, .3)
    flame(m, h, .34, .8, .8)
    m.crackle(h + .02, .3, 20, 400, 3600, .7)


def fm_venerablesun(m, h, k):  # 杖底點地 → 低音銅鐘
    m.noise(h, .03, 500, 3600, .8, .0008, 80)
    m.ping(h, [131, 262, 314, 524, 786], .44, 1.4, 4.5)
    thud(m, h, 1.1, .9)


def chime(m, at, f, gain, k=9):  # 小星鈴
    m.ping(at, [f, f * 2.76, f * 5.4], .3, gain, k)


def sr_stardustbrush(m, h, k):  # 細砂流瀉 → 星鈴輕響
    m.noise(h - .22, .3, 2600, 10000, .5, .14, 8)
    m.noise(h, .14, 700, 5200, 1, .004, 22)
    for i, f in enumerate((1976, 2637, 3136)):
        chime(m, h + i * .045, f, .45)


def sr_voidmolting(m, h, k):  # 空間收縮 → 甲節彈出
    suck(m, h - .24, .16, .5)
    rattle(m, h - .1, 5, .02, .8, .45, .6)
    thud(m, h, 1.1, 1.1)
    crystal(m, h, 1480, .7, .28)


def sr_orbitlance(m, h, k):  # 星軌旋鳴 → 槍尖叩響
    hum(m, h - .24, .24, 330, .4, 18)
    whip(m, h - .07, .1, 900, 8000, .7)
    crystal(m, h, 1760, .9, .3)
    clang(m, h, 990, .7, .32)


def sr_milkyfluke(m, h, k):  # 滑音鯨鳴 → 低沉潮擊 → 星砂餘音
    t = np.arange(int(.3 * SR)) / SR
    m.add(h - .25, np.sin(2 * np.pi * np.cumsum(330 - 480 * t) / SR) * np.sin(np.pi * t / .3), .45)
    m.sweep(h, .26, 130, 48, 1.3, 11)
    m.noise(h, .24, 140, 1700, 1, .006, 13)
    m.noise(h + .06, .3, 4200, 11000, .25, .05, 9)


def sr_comethound(m, h, k):  # 短吠 → 彗尾破風 → 爪落
    m.sweep(h - .23, .07, 560, 250, .6, 26)
    m.noise(h - .23, .06, 400, 2600, .4, .004, 40)
    m.swell(h - .15, .15, 500, 6000, .6, 1.5)
    thud(m, h, 1, 1.2)
    flame(m, h, .28, 1.2, .8)


def sr_riftseam(m, h, k):  # 細弦繃緊 → 裂隙合響
    m.sweep(h - .24, .22, 420, 1250, .4, 2)
    twang(m, h, 1.4, .8)
    m.noise(h, .05, 900, 8000, 1, .0006, 60)
    m.sweep(h, .3, 210, 62, .9, 10)


def sr_cosmicpiston(m, h, k):  # 齒輪嚙合 → 核心彈射
    for i in range(6):
        m.ping(h - .24 + i * .024, [1320 + i % 2 * 180, 3100], .025, .4, 110)
    m.noise(h - .08, .05, 300, 3600, .7, .001, 50)
    m.sweep(h, .16, 900, 160, .9, 15)
    chime(m, h, 1568, .7)
    thud(m, h, 1.5, .8)


def sr_raveneclipse(m, h, k):  # 沙啞鴉鳴 → 羽毛抖落
    for u in (.22, .1):
        m.noise(h - u, .08, 800, 2600, .6, .012, 18)
        m.sweep(h - u, .08, 640, 410, .4, 14)
    flap(m, h - .02, .9, 1)
    for i in range(5):
        m.noise(h + .05 + i * .04, .03, 1500, 6000, .22, .006, 60)


def sr_gatepike(m, h, k):  # 門軸低響 → 門扇閉合 → 金槍穿刺
    m.sweep(h - .24, .13, 92, 140, .6, 3)
    thud(m, h - .1, .7, .8)
    whip(m, h - .06, .08, 1200, 9000, .7)
    clang(m, h, 1175, 1, .4)
    thud(m, h, 1.3, .8)


def sr_raiderhooks(m, h, k):  # 兩記錯開的鉤刃刮響
    for u, f, g in ((.07, 1560, .7), (0, 1240, 1)):
        whip(m, h - u - .05, .08, 1400, 9000, .6 * g)
        m.noise(h - u, .09, 3200, 11000, .7 * g, .002, 30)
        clang(m, h - u, f, .6 * g, .22)


def sr_dipperantler(m, h, k):  # 七聲星點 → 角鳴
    for i, f in enumerate((1047, 1175, 1319, 1568, 1760, 2093, 2349)):
        chime(m, h - .24 + i * .034, f, .3, 16)
    m.ping(h, [294, 588, 882, 1176], .4, 1, 7)
    m.noise(h, .06, 600, 5000, .8, .001, 45)


def sr_ferryoar(m, h, k):  # 木槳入水 → 船燈輕響
    m.ping(h - .2, [240, 610], .06, .5, 45)
    m.noise(h - .16, .18, 300, 2400, .45, .1, 8)
    splashes(m, h, 7, 1)
    m.noise(h, .2, 200, 2600, 1, .005, 16)
    m.ping(h + .08, [1245, 2510], .3, .35, 9)


def sr_sunmaw(m, h, k):  # 獸吼 → 齒合 → 星核收縮
    m.sweep(h - .24, .22, 120, 74, .8, 3)
    m.noise(h - .24, .2, 120, 900, .7, .09, 6)
    m.noise(h, .03, 900, 6000, 1, .0006, 90)
    thud(m, h, .75, 1.4)
    suck(m, h + .02, .24, .5, .8)
    m.sweep(h + .02, .26, 900, 90, .45, 8)


def sr_frayedlunge(m, h, k):  # 劍鋒擦地 → 上揚
    m.noise(h - .23, .18, 1500, 6500, .55, .08, 6)
    m.crackle(h - .2, .16, 14, 2400, 9000, .35)
    m.swell(h - .07, .08, 800, 7500, .8)
    clang(m, h, 620, .8, .24)
    m.noise(h, .05, 700, 5200, .9, .001, 55)


def sr_waywardsword(m, h, k):  # 兩道變調劍嘯 → 急停
    m.sweep(h - .24, .11, 1300, 2300, .45, 5)
    m.sweep(h - .13, .12, 2500, 1200, .45, 4)
    whip(m, h - .06, .09, 1500, 10000, .7)
    clang(m, h, 1480, 1, .36)
    thud(m, h, 1.6, .6)


def sr_jadestairs(m, h, k):  # 三記由低至高的玉石敲響
    for u, f, g in ((.2, 523, .55), (.1, 659, .75), (0, 880, 1.1)):
        m.ping(h - u, [f, f * 2.42, f * 4.1], .26, g, 13)
        thud(m, h - u, 1.2, .8 * g)


def sr_cloudpavise(m, h, k):  # 甲帶繃緊 → 盾角硬撞
    for i in range(3):
        m.noise(h - .22 + i * .045, .035, 500, 2400, .4, .012, 45)
    m.swell(h - .1, .1, 200, 2000, .5)
    thud(m, h, .8, 1.5)
    m.ping(h, [220, 466, 1130], .2, .8, 18)


def sr_treasurebi(m, h, k):  # 碎玉相扣 → 清越餘韻
    for i in range(6):
        m.ping(h - .23 + i * .034, [2100 - i * 130, 4700 - i * 210], .05, .32, 60)
    m.ping(h, [1047, 2110, 3180, 5230], .42, 1.1, 6)
    m.noise(h, .025, 1500, 8000, .6, .0006, 100)


def sr_cloudcourtfoil(m, h, k):  # 薄劍迴吟 → 清脆點刺
    for i in range(3):
        m.sweep(h - .24 + i * .06, .07, 1700 + i * 260, 2500 + i * 260, .28, 9)
    m.noise(h, .03, 2600, 12000, 1, .0005, 95)
    m.ping(h, [2794, 5610], .32, .8, 10)


def sr_lawstaffseal(m, h, k):  # 法杖環響 → 三聲低振
    links(m, h - .24, 4, .02, .4, 1.3)
    for u, g in ((.1, .55), (0, 1), (-.1, .7)):
        m.ping(h - u, [196, 392, 590], .26, g, 12)
        thud(m, h - u, 1.1, .7 * g)


def sr_relicsalver(m, h, k):  # 瓷盤輕鳴 → 靈珠彈響
    m.ping(h - .23, [1865, 3960, 6200], .2, .5, 14)
    gust(m, h - .2, .18, 700, 3600, .3)
    m.sweep(h, .09, 700, 1500, .8, 22)
    m.ping(h, [1175, 2350, 3700], .36, .9, 8)
    m.noise(h, .04, 900, 6000, .6, .001, 70)


def sr_vaultbreaker(m, h, k):  # 沉劍破風 → 撞地震音
    m.swell(h - .2, .2, 110, 1900, .8, 1.7)
    m.sweep(h, .32, 104, 34, 1.7, 9)
    thud(m, h, .65, 1.5)
    clang(m, h, 233, .6, .36)
    rubble(m, h + .02, .28, 22, .7)


def sr_pillmisfire(m, h, k):  # 爐蓋顫動 → 三下丹火爆響
    for i in range(6):
        m.ping(h - .24 + i * .02, [690, 1580], .03, .35, 80)
    for u, g in ((.07, .55), (.03, .65), (0, 1)):
        flame(m, h - u, .24, 1.3, g)
        m.noise(h - u, .035, 400, 4200, g, .0007, 70)
    thud(m, h, 1, 1)


def sr_edictredline(m, h, k):  # 劍擦 → 木令落印
    m.noise(h - .22, .15, 3000, 11000, .5, .07, 8)
    clang(m, h - .1, 1700, .25, .14)
    m.ping(h, [330, 760, 1240], .09, 1.2, 38)
    thud(m, h, 1.15, 1.3)


def sr_boundarybars(m, h, k):  # 盾底頓響 → 石樁扣合
    thud(m, h - .17, .7, .8)
    rubble(m, h - .15, .12, 10, .35)
    for i in range(3):
        m.ping(h - .09 + i * .03, [350 + i * 60, 910 + i * 90], .07, .5, 40)
    m.ping(h, [440, 1100, 1870], .24, .9, 16)
    thud(m, h, .95, 1.2)


def sr_imperialtassel(m, h, k):  # 珠玉依次碰響 → 低沉劍鳴
    for i in range(8):
        m.ping(h - .24 + i * .024, [2300 + (i * 5 % 8) * 170, 5100], .06, .3, 50)
    clang(m, h, 311, .8, .4)
    m.ping(h, [156, 311, 622, 935], .42, 1.2, 6)
    m.noise(h, .05, 900, 8000, .8, .0007, 60)


def snarl(m, at, dur, f0, f1, gain):  # 獸吼：帶顫音的低頻滑落加喉音氣流
    t = np.arange(int(dur * SR)) / SR
    f = f0 + (f1 - f0) * t / dur
    p = 2 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.minimum(1, t / dur)) ** .6 * (1 + .45 * np.sin(2 * np.pi * 31 * t))
    m.add(at, (np.sin(p) + .5 * np.sin(2 * p) + .3 * np.sin(3 * p)) * env, gain)
    m.noise(at, dur, f0 * 2, f0 * 14, gain * .5, dur * .3, 5)


def nc_nimbusjab(m, h, k):  # 槍柄轉動 → 雲氣上揚 → 直刺
    for i in range(3):
        whip(m, h - .24 + i * .06, .07, 500 + i * 180, 4200, .4)
    gust(m, h - .04, .28, 500, 3400, .7)
    clang(m, h, 1108, .8, .26)
    m.noise(h, .03, 1600, 9000, .8, .0006, 80)


def nc_drakespark(m, h, k):  # 低吼 → 雷鳴 → 電弧裂響
    snarl(m, h - .25, .22, 150, 105, .7)
    spark(m, h, .26, 1)
    m.noise(h, .3, 60, 620, 1.1, .003, 10)
    m.crackle(h + .08, .2, 16, 1800, 9000, .4)


def nc_axiomprism(m, h, k):  # 三面晶鏡依序高鳴 → 聚光短音
    for i, f in enumerate((1568, 1976, 2637)):
        crystal(m, h - .22 + i * .055, f, .4, .24)
    m.sweep(h - .06, .06, 1400, 4200, .3, 5)
    m.ping(h, [3136, 4704, 6272], .32, .9, 10)
    m.noise(h, .04, 2400, 12000, .7, .0006, 70)


def nc_tortoiseridge(m, h, k):  # 厚甲逐片共鳴 → 逐層地震
    for i in range(4):
        m.ping(h - .23 + i * .035, [196 + i * 33, 470 + i * 60], .07, .4, 36)
    for u, g in ((.09, .5), (.045, .7), (0, 1.2)):
        thud(m, h - u, .72, g)
    m.sweep(h, .32, 84, 34, 1.4, 9)
    rubble(m, h + .02, .28, 22, .6)


def nc_verdictbolt(m, h, k):  # 高空呼嘯 → 落雷
    m.sweep(h - .24, .24, 2600, 620, .45, 2)
    m.swell(h - .18, .18, 700, 6000, .5, 1.6)
    clang(m, h, 740, .6, .3)
    spark(m, h, .3, 1)
    m.sweep(h, .24, 130, 42, 1.2, 11)


def nc_pinionguard(m, h, k):  # 展翅 → 羽鏃連響
    flap(m, h - .23, 1, .7)
    for i in range(6):
        g = .35 + i * .13
        m.noise(h - .105 + i * .021, .02, 2400, 10000, g, .001, 110)
        m.ping(h - .105 + i * .021, [2600 + i * 90], .04, g * .4, 70)
    thud(m, h, 1.6, .7)


def nc_mistwyrm(m, h, k):  # 雲氣盤旋 → 悠長龍吟
    gust(m, h - .24, .24, 400, 2600, .5)
    t = np.arange(int(.42 * SR)) / SR
    f = 300 + 190 * np.sin(np.pi * np.minimum(1, t / .3))
    m.add(h - .02, (np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.exp(-5 * t) * np.minimum(1, t / .02), .9)
    m.noise(h, .16, 500, 4200, 1, .004, 20)


def nc_runemallet(m, h, k):  # 棘輪轉動 → 青銅重擊
    for i in range(7):
        m.ping(h - .24 + i * .028, [1480, 2900], .018, .32, 130)
    whip(m, h - .08, .1, 180, 1800, .6)
    thud(m, h, .75, 1.4)
    m.ping(h, [208, 431, 668, 1120], .38, 1.1, 8)


def nc_lawbalance(m, h, k):  # 秤鏈輕顫 → 兩盤高低錯響 → 砝碼落盤
    links(m, h - .24, 5, .022, .35, 1.6)
    m.ping(h - .1, [1480, 3050], .16, .45, 18)
    m.ping(h, [494, 1240, 2010], .4, 1.1, 8)
    thud(m, h, .9, 1.2)


def nc_gildedsabre(m, h, k):  # 鱗片翻動 → 長刀上挑
    for i in range(9):
        m.ping(h - .23 + i * .024, [1700 + i * 170, 3900 + i * 210], .03, .26 + i * .02, 80)
    m.swell(h - .13, .14, 420, 6500, .8, 1.5)
    clang(m, h, 830, 1, .34)
    m.noise(h, .05, 900, 6500, .8, .001, 55)


def nc_punishbrand(m, h, k):  # 雷聲蓄起 → 劍身震裂
    hum(m, h - .24, .24, 88, .6, 16)
    m.swell(h - .14, .14, 160, 2400, .6, 1.6)
    thud(m, h, .75, 1.3)
    clang(m, h, 392, .8, .36)
    spark(m, h + .005, .24, .8)


def nc_guardianquoit(m, h, k):  # 盾緣旋鳴 → 撞響 → 回收扣響
    for i in range(5):
        whip(m, h - .24 + i * .048, .05, 700, 3800, .3 + i * .06)
    m.ping(h, [523, 1310, 2080], .3, 1.1, 11)
    thud(m, h, 1.1, 1.1)
    for i in range(3):
        whip(m, h + .06 + i * .05, .05, 700, 3600, .3 - i * .06)
    m.ping(h + .22, [880, 1900], .08, .4, 40)


def nc_yingrain(m, h, k):  # 展翼長風 → 密集雨點
    flap(m, h - .22, .55, .8)
    gust(m, h - .2, .3, 260, 1900, .5)
    for i in range(22):
        m.noise(h - .1 + i * .017, .012, 1700 + i * 37 % 900, 7500, .25 + .3 * (i == 6), .0008, 170)
    m.noise(h, .12, 600, 5200, 1, .002, 26)
    m.ping(h, [1175, 2360], .2, .4, 14)


def nc_cubpounce(m, h, k):  # 幼獸短吼 → 兩記落爪
    snarl(m, h - .25, .13, 330, 230, .55)
    for u, g in ((.07, .65), (0, 1.1)):
        thud(m, h - u, 1.25, g)
        m.noise(h - u, .04, 700, 4600, .6 * g, .001, 60)


def nc_outergaze(m, h, k):  # 高頻顫音收束 → 骨鉤合響
    t = np.arange(int(.24 * SR)) / SR
    m.add(h - .24, np.sin(2 * np.pi * np.cumsum(1900 - 2600 * t + 120 * np.sin(2 * np.pi * (18 + 60 * t) * t)) / SR) * np.minimum(1, t / .05), .28)
    m.ping(h, [640, 1430, 2350], .07, 1.1, 48)
    thud(m, h, 1.2, .9)
    m.sweep(h, .26, 420, 120, .6, 10)


def nc_godshards(m, h, k):  # 空腔低吟 → 面甲崩裂
    wail(m, h - .25, .26, .6, .7)
    m.noise(h, .035, 500, 6500, 1.1, .0006, 70)
    rubble(m, h, .3, 30, .9)
    for i, f in enumerate((910, 690, 520, 400)):
        m.ping(h + i * .03, [f, f * 2.3], .09, .6 - i * .1, 32)


def nc_abysscurl(m, h, k):  # 水渦翻湧 → 吸盤彈響
    for i in range(3):
        gust(m, h - .25 + i * .07, .12, 140, 900 + i * 200, .5)
    splashes(m, h, 6, .8)
    for i in range(6):
        m.sweep(h - .05 + i * .026, .03, 340 + i * 60, 900 + i * 90, .55 if i == 2 else .3, 45)
    m.sweep(h, .22, 160, 60, 1, 13)


def nc_blankveil(m, h, k):  # 低風移動 → 布幔甩響
    gust(m, h - .25, .3, 90, 900, .7)
    for i in range(3):
        m.noise(h - .1 + i * .03, .04, 600, 3000, .3, .012, 40)
    m.noise(h, .07, 350, 3800, 1.2, .0015, 42)
    m.sweep(h, .2, 210, 80, .7, 14)


def nc_miasmaspiral(m, h, k):  # 兩道氣流交錯 → 短促嘶聲
    gust(m, h - .25, .2, 260, 1500, .5)
    gust(m, h - .17, .2, 700, 3600, .5)
    m.noise(h, .2, 2600, 9500, .8, .012, 15)
    m.noise(h, .1, 260, 2200, 1, .003, 28)
    m.sweep(h, .2, 300, 110, .6, 13)


def nc_riftbarb(m, h, k):  # 甲殼逐節繃緊 → 倒鉤突刺 → 回抽
    rattle(m, h - .24, 8, .021, .9, .4, .6)
    whip(m, h - .05, .07, 900, 8200, .8)
    m.noise(h, .04, 600, 6000, 1.1, .0006, 65)
    thud(m, h, 1.35, 1)
    m.swell(h + .05, .13, 700, 3600, .4)


def nc_fossilcage(m, h, k):  # 脊骨連響 → 肋骨扣合
    rubble(m, h - .24, .12, 12, .35)
    rattle(m, h - .2, 7, .02, .7, .45, .3)
    for i in range(4):
        m.ping(h - .024 + i * .008, [470 + i * 85, 1150 + i * 160], .07, .6, 42)
    thud(m, h, .95, 1.2)


def nc_scioncrown(m, h, k):  # 雙音共振 → 咒珠爆裂
    hum(m, h - .25, .25, 146, .4, 9)
    hum(m, h - .25, .25, 155, .4, 9)
    m.sweep(h, .28, 330, 54, 1.3, 11)
    m.noise(h, .14, 260, 4600, 1.1, .001, 24)
    crystal(m, h, 1245, .6, .26)


def nc_tidefork(m, h, k):  # 三叉戟低鳴 → 浪花裂響
    m.ping(h - .23, [174, 262, 349], .24, .6, 10)
    m.swell(h - .15, .15, 180, 1800, .7, 1.5)
    m.noise(h, .3, 180, 3200, 1.3, .006, 10)
    splashes(m, h + .01, 8, .8)
    clang(m, h, 587, .5, .25)


def nc_relicauger(m, h, k):  # 甲節卡合 → 旋鑽重響
    for i in range(3):
        m.ping(h - .25 + i * .035, [560, 1320], .035, .5, 80)
        thud(m, h - .25 + i * .035, 1.6, .3)
    for i in range(12):
        m.noise(h - .13 + i * .022, .016, 500, 4200, .3 + .03 * i, .002, 110)
    m.sweep(h, .22, 150, 70, 1.2, 12)
    m.noise(h, .05, 700, 6000, 1.1, .0007, 55)


def nc_tombwick(m, h, k):  # 提燈銅響 → 空靈低吟 → 幽火撲落
    m.ping(h - .24, [587, 1480, 2230], .22, .22, 12)
    wail(m, h - .16, .4, .8, .16)
    for u, g in ((.07, .4), (.035, .5), (0, 1.3)):
        flame(m, h - u, .2, 1.5, g)
    m.noise(h, .06, 400, 3400, 1.5, .001, 45)
    thud(m, h, 1.1, 1.6)


def nc_chaoswing(m, h, k):  # 龍吼 → 重翼 → 撕裂聲
    snarl(m, h - .26, .28, 124, 72, 1)
    flap(m, h - .12, .5, .9)
    for i in range(3):
        m.noise(h + i * .022, .12, 700 + i * 300, 7500, .9 - i * .2, .002, 24)
    m.sweep(h, .32, 110, 34, 1.5, 9)


def coins(m, at, dur, n, gain, k=1.):  # 錢幣相撞：不諧和的細碎金屬聲
    for i in range(n):
        f = (2350 + i * 811 % 1900) * k
        m.ping(at + dur * i / n + (i * 7 % 5) * .002, [f, f * 1.47, f * 2.09], .05, gain * (.55 + (i * 3 % 5) * .11), 46)


def stones(m, at, n, gap, g, k=1.):  # 石節摩擦、咬合
    for i in range(n):
        m.noise(at + i * gap, .05, 180 * k, 2200 * k, g * .7, .006, 48)
        thud(m, at + i * gap, 1.3 * k, g * .5)


def da_spiritrush(m, h, k):  # 上揚魂音穿風 → 撞擊
    wail(m, h - .72, .5, 1., .5)
    m.sweep(h - .42, .42, 260, 980, .4, 1.2)
    gust(m, h - .42, .5, 400, 3600, .7)
    thud(m, h, .95, 1.3)
    m.noise(h, .22, 300, 4200, .9, .002, 16)
    wail(m, h + .05, .5, 1.3, .3)


def da_intrusion(m, h, k):  # 六段錯音與短促雜訊
    for i, f in enumerate((740, 1110, 622, 1480, 880, 1319)):
        m.ping(h - .62 + i * .11, [f, f * 1.06], .1, .5, 20)
        m.noise(h - .6 + i * .11, .035, 1400, 8200, .5, .001, 60)
    m.ping(h, [466, 494, 1244, 1318], .5, 1.1, 7)
    m.noise(h, .12, 600, 7600, 1.1, .001, 26)


def da_phase(m, h, k):  # 急促掠風 → 三道切音
    wail(m, h - .7, .34, .8, .3)
    gust(m, h - .4, .4, 500, 5200, .9)
    for i in range(3):
        whip(m, h - .04 + i * .07, .07, 900 + i * 260, 8200, .8 - i * .1)
        m.noise(h + i * .07, .06, 900, 7000, 1.1 - i * .2, .001, 46)
    m.sweep(h, .24, 300, 90, .7, 12)


def da_blight(m, h, k):  # 嘶聲由低往上滲 → 細碎侵蝕
    hum(m, h - 1., 1., 74, .4, 5)
    m.swell(h - .95, .95, 1500, 7000, .5, 1.6)
    m.crackle(h - .8, 1.1, 60, 900, 6500, .45)
    m.sweep(h, .4, 180, 48, 1.1, 8)
    m.noise(h, .5, 1800, 8200, .8, .004, 7)


def da_entangle(m, h, k):  # 三聲怨吟 → 收束成緊弦
    for i in range(3):
        wail(m, h - .86 + i * .24, .4, .8 + i * .22, .5)
    creak(m, h - .3, .3, 1.4, .5)
    twang(m, h, 1.2, 1.2)
    m.ping(h, [330, 349, 988], .5, .9, 7)
    m.noise(h, .06, 600, 5200, .8, .001, 44)


def da_undertow(m, h, k):  # 湧去 → 命中 → 光點倒流回去
    m.sweep(h - .55, .55, 420, 130, .5, 1.)
    gust(m, h - .6, .6, 200, 2200, .7)
    thud(m, h, .8, 1.3)
    m.noise(h, .16, 240, 3200, 1, .002, 20)
    suck(m, h + .12, .5, .8, 1.)
    for i in range(6):
        m.ping(h + .14 + i * .065, [620 + i * 140], .09, .32, 22)


def da_wrathfist(m, h, k):  # 低吼 → 短促重砸 → 餘焰
    snarl(m, h - .66, .5, 86, 128, .7)
    flame(m, h - .3, .3, .8, .5)
    whip(m, h - .16, .16, 160, 1800, .8)
    thud(m, h, .55, 1.9)
    rubble(m, h + .03, .35, 24, .6)
    flame(m, h + .03, .5, .9, .7)


def da_seethe(m, h, k):  # 心跳越來越快 → 怒氣爆發
    at = h - 1.15
    for i in range(7):
        heart(m, at, 1. + i * .06, .5 + i * .07)
        at += .25 - i * .024
    snarl(m, h - .5, .5, 70, 150, .7)
    m.swell(h - .5, .5, 200, 2600, .7, 2.)
    flame(m, h, .6, .8, 1.3)
    thud(m, h, .6, 1.5)


def da_onslaught(m, h, k):  # 交疊咆哮 → 奔衝 → 衝撞
    roar(m, h - .6, .55, 1.1, .5)
    snarl(m, h - .42, .42, 160, 100, .6)
    for i in range(4):
        thud(m, h - .42 + i * .1, 1., .4 + i * .1)
    flame(m, h - .3, .5, 1.1, .7)
    thud(m, h, .65, 1.8)
    m.noise(h, .12, 300, 4600, 1.2, .001, 28)


def da_terror(m, h, k):  # 異頻長音 → 驟停 → 低鳴
    hum(m, h - .8, .74, 311, .5, 13)
    hum(m, h - .8, .74, 466, .3, 17)
    m.swell(h - .7, .64, 900, 5200, .4, 2.)
    m.ping(h, [196, 208, 277, 1175], .7, 1.2, 5)
    thud(m, h, .7, 1.2)
    hum(m, h + .05, .6, 69, .7, 4)


def da_shriek(m, h, k):  # 急升雙聲尖嘯 → 六道聲浪
    for f, g in ((620, .8), (655, .7), (1240, .4)):
        m.sweep(h - .6, .62, f, f * 2.6, g, .6)
    for i in range(6):
        m.noise(h - .42 + i * .1, .09, 1100, 7600, .35 + i * .1, .012, 24)
    m.noise(h, .3, 900, 8000, 1.1, .002, 11)
    m.sweep(h, .4, 1500, 420, .8, 7)


def da_nightmare(m, h, k):  # 低語逼近 → 驟降合攏
    for i in range(9):
        m.noise(h - .98 + i * .09, .08, 900 + i * 61 % 300, 3800, .2 + i * .045, .02, 26)
    hum(m, h - .95, .95, 62, .5, 3)
    m.sweep(h - .12, .3, 900, 70, 1., 5)
    for u in (0, .035):
        whip(m, h - .05 + u, .06, 1200, 8200, .7)
    thud(m, h, .65, 1.4)
    wail(m, h + .04, .5, .6, .5)


def da_descent(m, h, k):  # 多層音高一起下沉 → 落地
    for f, g in ((392, .5), (311, .5), (233, .55), (156, .6)):
        m.sweep(h - 1.1, 1.12, f * 1.5, f * .5, g, .5)
    m.swell(h - .9, .9, 90, 900, .6, 1.4)
    bell(m, h, 98, 1., .8, 4.5)
    thud(m, h, .5, 1.5)


def da_unravel(m, h, k):  # 高頻拉緊 → 斷裂 → 碎響
    m.sweep(h - .75, .75, 700, 2300, .45, .4)
    creak(m, h - .5, .5, 1.8, .5)
    m.noise(h, .03, 1800, 11000, 1.4, .0005, 80)
    thud(m, h, 1.2, 1.3)
    for i in range(12):
        f = 1500 + i * 577 % 2600
        m.ping(h + .01 + i * .032, [f, f * 1.52], .1, .6 - i * .035, 26)
    wail(m, h + .04, .6, 1.5, .4)


def da_lament(m, h, k):  # 七道錯開的長嚎
    for i in range(7):
        wail(m, h - 1.14 + i * .13, .55, (.7, 1.1, .85, 1.3, .95, 1.5, .75)[i], .32 + i * .05)
        if i > 1:
            thud(m, h - .78 + i * .13, 1.3, .2 + i * .04)
    m.noise(h, .16, 300, 4200, 1.1, .002, 20)
    thud(m, h, .75, 1.5)


def da_barrage(m, h, k):  # 箱口噴出 → 密集撞幣 → 落點叮響
    thud(m, h - .46, 1.1, .7)
    coins(m, h - .44, .4, 26, .4)
    m.noise(h - .4, .4, 2600, 9000, .3, .05, 5)
    coins(m, h, .16, 14, .85, .9)
    thud(m, h, 1.2, .9)
    coins(m, h + .16, .4, 12, .35, 1.1)


def da_gilding(m, h, k):  # 幣聲往下吸入 → 金盾扣合
    for i in range(20):
        f = 3900 - i * 110
        m.ping(h - 1. + i * .04, [f, f * 1.5], .05, .25 + i * .012, 42)
    suck(m, h - .8, .7, .6, 1.)
    clank(m, h - .08, 1., .6)
    m.ping(h, [523, 784, 1318, 2093], .7, 1.1, 5)
    thud(m, h, .9, 1.)


def da_gnash(m, h, k):  # 箱蓋張開摩擦 → 兩段咬擊
    creak(m, h - .46, .32, .8, .8)
    for u, g in ((0, 1.), (.2, 1.3)):
        m.noise(h + u, .03, 700, 5200, 1.2 * g, .0006, 80)
        thud(m, h + u, 1.05, 1.2 * g)
        m.ping(h + u, [310, 640, 1150], .07, .6 * g, 40)
    snarl(m, h + .24, .3, 140, 90, .5)


def da_stamp(m, h, k):  # 沉重破風 → 金屬巨響落地 → 碎土
    m.sweep(h - .3, .3, 700, 160, .4, 1.)
    thud(m, h, .42, 2.1)
    m.ping(h, [147, 311, 498, 830, 1370], .8, 1.2, 5)
    rubble(m, h + .03, .5, 34, .8)
    coins(m, h + .08, .3, 8, .3)


def da_armor(m, h, k):  # 六次扣合 → 金鳴
    for i in range(6):
        clank(m, h - .79 + i * .16, 1. + i * .06, .55 + i * .04)
    m.ping(h, [659, 988, 1568, 2637], .9, 1.2, 4.5)
    clank(m, h, .8, .9)


def da_coin(m, h, k):  # 錢串越轉越快 → 和音輕顫
    at = h - 1.05
    for i in range(24):
        f = 2500 + i * 340 % 1500
        m.ping(at, [f, f * 1.5], .04, .28 + i * .01, 50)
        at += .075 - i * .0026
    for i, f in enumerate((784, 988, 1175, 1568)):
        m.ping(h + i * .025, [f, f * 1.005, f * 2], .8, .7, 4.5)
    coins(m, h, .3, 12, .5)


def da_platinum(m, h, k):  # 金屬擦鳴 → 奔衝 → 沉撞
    m.sweep(h - .55, .5, 900, 2400, .3, .5)
    m.noise(h - .52, .5, 2200, 9000, .4, .25, 2)
    for i in range(4):
        thud(m, h - .4 + i * .1, 1.2, .35 + i * .1)
    thud(m, h, .6, 1.8)
    clang(m, h, 440, 1.1, .6)


def da_ricochet(m, h, k):  # 銳音射到鏡面 → 反向滑音折返
    m.sweep(h - .4, .4, 900, 3100, .5, .4)
    m.ping(h, [1046, 1661, 2637, 3951], .7, 1.3, 6)
    m.noise(h, .03, 2400, 11000, .8, .0006, 80)
    m.sweep(h + .02, .4, 3100, 620, .8, 4)
    thud(m, h + .22, 1.2, .5)


def da_devour(m, h, k):  # 吸氣下沉 → 巨口闔響
    creak(m, h - 1.05, .4, .6, .5)
    suck(m, h - .95, .9, 1., .7)
    m.sweep(h - .9, .86, 420, 95, .5, .6)
    m.noise(h, .04, 500, 5200, 1.5, .0006, 70)
    thud(m, h, .5, 2.)
    m.ping(h, [262, 554, 1010], .3, .9, 12)
    snarl(m, h + .1, .4, 80, 58, .5)


def da_cyclone(m, h, k):  # 旋風 → 高低晶響越來越密 → 炸開
    for i in range(5):
        gust(m, h - 1. + i * .2, .3, 260 + i * 90, 2400 + i * 500, .5 + i * .08)
    for i in range(22):
        f = 1500 + i * 617 % 2700
        m.ping(h - .95 + .95 * (i / 22) ** .8, [f, f * 1.5], .06, .22 + i * .012, 36)
    for i in range(9):
        crystal(m, h + i * .03, 1300 + i * 431 % 1700, .7 - i * .06, .25)
    m.noise(h, .2, 1500, 9000, 1., .001, 18)


def da_rampart(m, h, k):  # 八柱逐一敲晶 → 合鳴
    for i, f in enumerate((784, 880, 988, 1175, 1318, 1568, 1760, 1976)):
        crystal(m, h - .92 + i * .115, f, .5, .3)
        thud(m, h - .93 + i * .115, 1.6, .25)
    m.ping(h, [784, 1175, 1568, 2349, 3136], .9, 1.4, 4.5)


def da_prism(m, h, k):  # 聚能 → 分化成五個音
    m.sweep(h - .7, .54, 500, 1700, .4, .3)
    m.swell(h - .5, .36, 1200, 6500, .4, 2.)
    for i, f in enumerate((1046, 1318, 1568, 1976, 2349)):
        m.ping(h - .14 + i * .035, [f, f * 2.01], .4, .75, 8)
    m.noise(h, .1, 1600, 9800, 1., .001, 30)
    thud(m, h, 1.2, .9)


def da_vault(m, h, k):  # 寶物傾瀉越來越厚 → 重壓悶響
    for i in range(46):
        u = i / 46
        f = 3800 - 1500 * u + i * 433 % 900
        m.ping(h - .85 + u * .85, [f, f * 1.47], .05, .14 + u * .34, 44)
    m.swell(h - .8, .8, 300, 2600, .6, 1.8)
    thud(m, h, .45, 2.1)
    m.noise(h, .3, 120, 1600, 1.1, .004, 11)
    coins(m, h + .1, .5, 12, .35, .9)


def da_radiance(m, h, k):  # 九段撥弦 → 聚成亮音
    for i, f in enumerate((523, 587, 659, 784, 880, 1046, 1175, 1318, 1568)):
        m.ping(h - .98 + i * .085, [f, f * 2, f * 3.01], .3, .4, 12)
    m.swell(h - .4, .4, 900, 7200, .6, 2.)
    m.ping(h, [1046, 1318, 1568, 2093, 3136], .8, 1.5, 5)
    m.noise(h, .18, 900, 8200, 1., .002, 18)
    thud(m, h, .9, 1.)


def da_renewal(m, h, k):  # 碎片合攏 → 回升和弦 → 柔和水滴
    for i in range(6):
        stones(m, h - .85 + i * .1, 1, .1, .25, 1.6)
    for i, f in enumerate((392, 494, 587, 784, 988)):
        m.ping(h - .55 + i * .12, [f, f * 2], .7, .45, 5)
    m.ping(h, [784, 988, 1175, 1568, 2349], 1., 1.3, 3.6)
    for i in range(5):
        drip(m, h + .12 + i * .11, 1500 + i * 190, .4)


def da_knuckle(m, h, k):  # 三段石節摩擦 → 拳擊
    stones(m, h - .56, 3, .12, .8)
    whip(m, h - .2, .2, 140, 1500, .7)
    thud(m, h, .55, 2.)
    m.noise(h, .06, 260, 3600, 1.3, .001, 40)
    rubble(m, h + .03, .3, 20, .6)
    stones(m, h + .3, 2, .1, .3)


def da_patina(m, h, k):  # 四次甲片咬合 → 古銅餘音
    for i in range(4):
        stones(m, h - .62 + i * .2, 1, .1, .9, 1. + i * .08)
        m.ping(h - .62 + i * .2, [392 + i * 60, 910 + i * 90], .1, .5, 28)
    bell(m, h, 233, 1., .9, 4.)
    thud(m, h, .8, 1.)


def da_tremor(m, h, k):  # 低頻落地 → 地面一路掀起 → 碎石彈跳
    thud(m, h - .26, .6, 1.1)
    for i in range(7):
        m.noise(h - .24 + i * .034, .06, 160, 1900, .35 + i * .09, .003, 40)
    m.sweep(h - .02, .7, 72, 27, 1.8, 5)
    thud(m, h, .45, 1.8)
    for i in range(9):
        stones(m, h + .1 + i * .055, 1, .1, .5 - i * .045, 1.6)


def da_fireseal(m, h, k):  # 紙響 → 引燃 → 三連短爆
    for i in range(6):
        m.noise(h - .7 + i * .06, .03, 1800, 7200, .4, .002, 70)
    flame(m, h - .3, .26, 1.5, .5)
    for u, g in ((-.1, .8), (0, 1.3), (.1, .9)):
        m.noise(h + u, .22, 90, 3200, 1.2 * g, .001, 17)
        thud(m, h + u, .8, g)
    m.crackle(h + .12, .5, 26, 1200, 7000, .4)


def da_wardrunes(m, h, k):  # 六段撥弦 → 玉鳴
    for i, f in enumerate((587, 698, 784, 880, 1046, 1175)):
        m.ping(h - .76 + i * .125, [f, f * 2, f * 2.76], .3, .55, 11)
        m.noise(h - .76 + i * .125, .014, 2200, 9000, .4, .0006, 160)
    m.ping(h, [1175, 1760, 2349, 3520], 1., 1.3, 4)
    hum(m, h, .6, 147, .4, 4)


def da_wither(m, h, k):  # 逐級下滑 → 低鳴
    for i, f in enumerate((880, 740, 622, 494, 392)):
        m.sweep(h - .86 + i * .17, .17, f * 1.12, f * .84, .6, 3)
    m.ping(h, [147, 175, 294], .8, 1.2, 4.5)
    m.sweep(h, .6, 260, 48, 1.1, 5)
    hum(m, h + .05, .6, 65, .6, 3)


def da_uppercut(m, h, k):  # 雙節石響 → 上揮重擊
    stones(m, h - .5, 2, .16, 1.)
    m.sweep(h - .24, .24, 110, 420, .7, .5)
    whip(m, h - .2, .2, 200, 2600, .9)
    thud(m, h, .5, 2.)
    m.noise(h, .05, 300, 5200, 1.4, .0008, 44)
    rubble(m, h + .08, .45, 24, .6)


def da_colossus(m, h, k):  # 破風 → 重落 → 延遲砂石
    m.sweep(h - .3, .3, 340, 90, .5, 1.)
    thud(m, h, .36, 2.4)
    m.sweep(h, .8, 64, 24, 1.9, 4.5)
    m.noise(h, .25, 90, 1800, 1.3, .002, 13)
    rubble(m, h + .16, .7, 48, .9)


def da_bastion(m, h, k):  # 三組砌石 → 重鎖
    for j in range(3):
        stones(m, h - .94 + j * .26, 3, .06, .7 + j * .12, 1. - j * .08)
    clank(m, h - .05, .7, .7)
    thud(m, h, .5, 1.8)
    m.ping(h, [185, 415, 790], .5, 1.1, 8)
    stones(m, h + .08, 2, .08, .3)


def da_lanternsoul(m, h, k):  # 空靈氣音 → 魂鈴
    wail(m, h - .25, .36, 1.2, .5)
    gust(m, h - .22, .28, 700, 4200, .5)
    m.ping(h, [1318, 2637, 3560], .4, 1.1, 8)
    m.noise(h, .07, 500, 4600, .9, .001, 38)


def da_grudgefetter(m, h, k):  # 鏈節依序撞響 → 鎖扣脆響
    links(m, h - .24, 6, .032, .6)
    m.noise(h, .02, 1500, 8500, 1.2, .0005, 110)
    m.ping(h, [880, 1890, 2970], .16, 1.1, 24)
    thud(m, h, 1.3, .8)


def da_ireknuckle(m, h, k):  # 怒氣上湧 → 短重拳震
    flame(m, h - .24, .24, 1.3, .7)
    snarl(m, h - .2, .18, 120, 170, .4)
    thud(m, h, .85, 1.9)
    m.noise(h, .04, 400, 4600, 1.1, .0008, 60)


def da_dreadveil(m, h, k):  # 左右細嘶 → 急促心跳
    for u in (.24, .17):
        hiss(m, h - u, .16, .5)
    for u, g in ((.16, .5), (.08, .7), (0, 1.4)):
        heart(m, h - u, 1.3, g)
    m.noise(h, .1, 300, 3000, .9, .003, 26)


def da_mournpetal(m, h, k):  # 哀音逐階下沉 → 水滴迴響
    for i, f in enumerate((988, 784, 659)):
        m.ping(h - .24 + i * .075, [f, f * 1.5], .2, .4, 12)
    m.ping(h, [494, 740, 1480], .4, 1.1, 8)
    for i in range(3):
        drip(m, h + .02 + i * .08, 1300 - i * 180, .6 - i * .13)
    m.noise(h, .06, 500, 3800, .7, .001, 44)


def da_mimiclick(m, h, k):  # 濕潤彈舌 → 銅錢短響 → 捲回
    squelch(m, h - .2, 1.2, .6)
    m.sweep(h - .16, .16, 300, 1100, .5, 1.)
    m.noise(h, .04, 500, 4200, 1.1, .0008, 60)
    m.ping(h, [2480, 3650, 5180], .12, 1., 26)
    m.sweep(h + .07, .12, 900, 320, .4, 6)


def da_regalmint(m, h, k):  # 金屬旋鳴 → 王冠落撞
    for i in range(5):
        m.ping(h - .24 + i * .045, [1240 + i * 70, 1880 + i * 90], .05, .3 + i * .05, 34)
    m.ping(h, [698, 1396, 2217, 3322], .42, 1.3, 8)
    thud(m, h, 1.1, .9)


def da_platinumtusk(m, h, k):  # 重甲滑動 → 雙角先後刮擊
    m.noise(h - .24, .2, 1200, 5200, .5, .1, 5)
    for u, g in ((.0, 1.2), (.045, .8)):
        clang(m, h + u, 620 + u * 3000, g * .7, .24)
        m.noise(h + u, .05, 1000, 8200, g, .0008, 48)
    thud(m, h, .95, 1.)


def da_prismvault(m, h, k):  # 玻璃清鳴 → 三道泛音
    m.ping(h - .22, [1760, 3520], .2, .45, 12)
    for i, f in enumerate((1568, 2093, 2637)):
        m.ping(h + i * .022, [f, f * 2.4], .34, .9 - i * .12, 10)
    m.noise(h, .03, 2600, 12000, .9, .0005, 80)
    thud(m, h, 1.4, 1.)


def da_seraphplume(m, h, k):  # 拍翼 → 五聲金翎
    flap(m, h - .22, 1., .8)
    for i in range(5):
        f = 1850 + i * 260
        m.noise(h - .088 + i * .022, .02, 2400, 9800, .35 + i * .16, .0008, 100)
        m.ping(h - .088 + i * .022, [f, f * 1.5], .1, .3 + i * .16, 28)


def da_mossroll(m, h, k):  # 粗岩滾動 → 撞擊 → 碎礫
    for i in range(7):
        m.noise(h - .24 + i * .034, .04, 120, 1100, .4 + i * .05, .008, 40)
    thud(m, h, .7, 1.8)
    m.noise(h, .05, 260, 3000, 1., .001, 46)
    rubble(m, h + .03, .24, 16, .6)


def da_runespindle(m, h, k):  # 刻石摩擦 → 方印叩響
    for i in range(5):
        m.noise(h - .24 + i * .034, .028, 1300, 5200, .4, .004, 60)
    m.ping(h, [392, 1046, 1865], .28, 1.1, 14)
    thud(m, h, 1.15, 1.4)
    m.noise(h, .025, 900, 6200, .9, .0006, 90)


def da_titanmaul(m, h, k):  # 揮槌風聲 → 低頻地震
    whip(m, h - .24, .24, 110, 1100, .9)
    thud(m, h, .48, 2.2)
    m.sweep(h, .36, 76, 30, 1.7, 7)
    rubble(m, h + .03, .28, 20, .5)


# ---- P15 一般副本（二）：聖殿、創世、元素精靈與五位魔尊 ----
def pr_judgment(m, h, k):  # 雙鐘 → 落矛破風 → 金鳴
    bell(m, h - .95, 196, .5, 1.2, 2.6)
    bell(m, h - .5, 262, .6, 1.2, 2.6)
    m.sweep(h - .24, .24, 1900, 360, .6, 1.)
    thud(m, h, .7, 1.7)
    clang(m, h, 784, 1.2, .8)
    m.noise(h, .1, 900, 7000, .9, .001, 30)


def pr_sanctuary(m, h, k):  # 和聲展開 → 高音合攏
    for i, f in enumerate((262, 330, 392, 523)):
        m.ping(h - .7 + i * .13, [f, f * 2], .9, .4, 2.6)
    m.swell(h - .5, .5, 1200, 6000, .3, 1.8)
    m.ping(h, [1046, 1318, 1568, 2093], .9, 1.1, 4)
    clank(m, h, 1.5, .8)
    m.noise(h, .05, 900, 6000, .7, .001, 50)


def pr_riposte(m, h, k):  # 盾擊 → 刺矛
    clank(m, h - .41, .62, 1.0)
    thud(m, h - .41, .9, .7)
    m.ping(h - .41, [330, 494], .4, .5, 8)
    whip(m, h - .13, .13, 700, 6400, 1.)
    clang(m, h, 932, 1.3, .5)
    thud(m, h, 1., 1.4)


def pr_genesis(m, h, k):  # 逐層星音 → 低頻衝擊
    for i, f in enumerate((330, 392, 494, 587, 740, 880, 1175)):
        m.ping(h - 1.05 + i * .11, [f, f * 1.5], .5, .3 + i * .04, 7)
    m.sweep(h - .3, .3, 120, 420, .6, 1.)
    thud(m, h, .5, 2.2)
    m.sweep(h, .55, 92, 34, 1.5, 6)
    m.ping(h, [1175, 1760, 2349], .6, .5, 6)


def pr_reform(m, h, k):  # 先升 → 後合的兩組石響
    m.sweep(h - 1., .4, 46, 110, .8, 1.)
    stones(m, h - 1., 5, .08, .6, .8)
    rubble(m, h - .9, .5, 26, .5)
    stones(m, h - .22, 3, .07, .7, 1.1)
    thud(m, h, .5, 2.2)
    m.ping(h, [523, 784, 1046], .7, .6, 5)
    rubble(m, h + .04, .45, 30, .6)


def pr_cataclysm(m, h, k):  # 三段掃頻 → 長尾低震
    suck(m, h - .95, .45, .6, 1.)
    for i in range(3):
        m.sweep(h - .44 + i * .2, .34, 210 - i * 26, 44, .8 + i * .1, 3.)
    thud(m, h, .46, 2.)
    m.noise(h, .25, 90, 1600, 1.1, .002, 11)
    m.sweep(h + .2, .5, 74, 30, 1., 4)
    rubble(m, h + .1, .5, 26, .4)


def pr_cinders(m, h, k):  # 火星連爆 → 短掠風
    gust(m, h - .55, .55, 800, 5200, .4)
    for i in range(11):
        at = h - .42 + i * .045
        m.noise(at, .04, 700 + i * 60, 6200, .45 + i * .03, .001, 55)
        m.ping(at, [900 + (i * 7 % 5) * 170], .05, .2, 40)
    flame(m, h, .4, 1.5, 1.)
    thud(m, h, 1.2, 1.2)


def pr_brand(m, h, k):  # 火舌嘶聲 → 三次灼響
    flame(m, h - .8, .7, 1.7, .4)
    m.sweep(h - .6, .5, 520, 900, .25, 1.)
    for i, g in enumerate((1.5, .7, .55)):
        m.noise(h + i * .14, .13, 1500, 8200, g, .001, 20)
        thud(m, h + i * .14, 1.2, g * .8)
    flame(m, h, .6, 1.1, .8)


def pr_firestep(m, h, k):  # 三段滑音與落地火爆
    for i, at in enumerate((h - .81, h - .51, h)):
        d = (.3, .28, .36)[i]
        m.sweep(at - d, d, 300 + i * 90, 760 + i * 160, .3, 1.)
        thud(m, at, 1.2 - i * .2, (.6, .75, 1.7)[i])
        flame(m, at, (.26, .28, .6)[i], 1.4 - i * .2, (.6, .7, 1.2)[i])


def pr_torrent(m, h, k):  # 湧流 → 碎水珠
    m.swell(h - .55, .58, 220, 2600, .9, 1.3)
    for i in range(6):
        drip(m, h - .45 + i * .07, 380 + i * 60, .25)
    m.noise(h, .34, 260, 5200, 1.5, .002, 10)
    thud(m, h, .85, 1.3)
    splashes(m, h + .04, 9, .5)


def pr_soak(m, h, k):  # 下行水滴與潮濕嘶聲
    for i in range(5):
        drip(m, h - .8 + i * .14, 1250 - i * 170, .45)
    m.noise(h, .3, 300, 3400, 1.3, .002, 11)
    squelch(m, h, .9, 1.)
    hiss(m, h + .06, .55, .45)
    for i in range(3):
        drip(m, h + .18 + i * .12, 620 - i * 110, .5)


def pr_curtain(m, h, k):  # 高頻落水 → 低頻拍地
    m.swell(h - .55, .56, 2200, 9000, .8, 1.2)
    m.noise(h - .3, .3, 900, 5200, .5, .1, 2.)
    thud(m, h, .55, 1.9)
    m.noise(h, .5, 120, 2400, 1.4, .002, 7)
    splashes(m, h + .06, 12, .45)


def pr_gale(m, h, k):  # 五次短促切風
    for i in range(5):
        at = h - .52 + i * .13
        whip(m, at - .08, .1, 900 + i * 180, 7600, .6 + i * .12)
        cut(m, at, 1.1 + i * .08, .4 + i * .1, .08)
    m.noise(h, .12, 700, 7600, 1.2, .001, 28)
    thud(m, h, 1.2, .9)


def pr_dash(m, h, k):  # 加速掠風 → 衝擊
    m.swell(h - .7, .7, 300, 6200, 1., 2.6)
    m.sweep(h - .55, .55, 180, 860, .4, .8)
    thud(m, h, .7, 1.8)
    m.noise(h, .2, 260, 4800, 1.2, .001, 18)
    gust(m, h + .04, .4, 400, 3400, .5)


def pr_draft(m, h, k):  # 循環下沉的風壓
    for i in range(4):
        m.sweep(h - 1. + i * .25, .3, 460 - i * 40, 150 - i * 16, .45, 2.)
        gust(m, h - 1. + i * .25, .34, 300, 2600 - i * 300, .7)
    m.noise(h, .5, 160, 2400, 1.3, .003, 6)
    m.sweep(h, .5, 220, 58, 1.1, 5)
    leaves(m, h + .05, .4, .35)


def pr_bedrock(m, h, k):  # 連續地鳴 → 破土重擊
    for i in range(6):
        thud(m, h - .6 + i * .1, .8 - i * .04, .35 + i * .08)
    m.sweep(h - .6, .6, 40, 74, .7, .6)
    thud(m, h, .48, 2.2)
    m.noise(h, .2, 180, 3000, 1.2, .001, 17)
    rubble(m, h + .03, .55, 38, .8)


def pr_shale(m, h, k):  # 三層岩片閉合
    for i, at in enumerate((h - .62, h - .33, h)):
        stones(m, at - .06, 2, .04, .4, 1.2)
        thud(m, at, .95 - i * .16, (.7, .9, 1.7)[i])
        m.noise(at, .07, 300, 3200, (.5, .6, 1.1)[i], .001, 36)
    m.ping(h, [196, 294, 392], .6, .6, 5)


def pr_verdure(m, h, k):  # 上行撥弦 → 柔和玉響
    for i, f in enumerate((294, 349, 440, 523, 587, 698, 880)):
        twang(m, h - .78 + i * .11, f / 392, .28)
        m.ping(h - .78 + i * .11, [f, f * 2], .4, .3, 7)
    leaves(m, h - .6, .7, .35)
    m.ping(h, [587, 880, 1175, 1760], 1.1, 1.2, 3.6)
    m.noise(h, .03, 900, 4800, .5, .001, 70)


def pr_cycle(m, h, k):  # 岩、水、火、風四種音色依序接替
    thud(m, h - .51, .7, 1.1)
    rubble(m, h - .5, .14, 10, .4)
    m.noise(h - .34, .16, 300, 3600, .9, .002, 18)
    splashes(m, h - .33, 4, .35)
    flame(m, h - .17, .2, 1.2, 1.)
    whip(m, h - .1, .1, 800, 6800, .8)
    m.noise(h, .24, 700, 7200, 1.3, .001, 14)
    thud(m, h, .85, 1.5)
    m.ping(h, [523, 784, 1046], .5, .5, 7)


def pr_aether(m, h, k):  # 雙頻蓄壓 → 爆裂
    hum(m, h - .85, .85, 220, .5, 9)
    m.sweep(h - .85, .85, 220, 640, .5, .5)
    m.sweep(h - .85, .85, 277, 830, .4, .5)
    thud(m, h, .62, 1.9)
    m.noise(h, .28, 500, 8600, 1.4, .001, 13)
    for i in range(7):
        crystal(m, h + .02 + i * .045, 1100 + (i * 5 % 7) * 210, .35, .3)


def pr_union(m, h, k):  # 四頻匯成同音 → 落擊
    for f, g in ((165, .5), (262, .4), (660, .35), (988, .3)):
        m.sweep(h - 1.1, 1., f, 440, g, .3)
    m.ping(h - .2, [440, 880], .3, .6, 3)
    m.sweep(h - .12, .12, 1700, 600, .5, 1.)
    thud(m, h, .55, 2.)
    m.ping(h, [440, 880, 1320, 1760], 1., 1., 4)
    m.noise(h, .12, 600, 7000, .9, .001, 26)


def pr_shadecut(m, h, k):  # 低鳴拔刃 → 短斬
    hum(m, h - .6, .5, 82, .6, 6)
    m.sweep(h - .34, .26, 500, 1500, .3, 1.)
    whip(m, h - .1, .1, 500, 6200, .9)
    cut(m, h, .8, 1.4, .16)
    thud(m, h, .8, 1.2)
    m.sweep(h, .3, 240, 60, .7, 9)


def pr_vanish(m, h, k):  # 下潛悶響 → 背刺破風
    m.sweep(h - .85, .4, 260, 46, .9, 2.)
    m.noise(h - .85, .4, 80, 700, .7, .02, 5)
    suck(m, h - .4, .3, .5, .8)
    whip(m, h - .1, .1, 900, 8200, 1.)
    clang(m, h, 1245, 1., .3)
    m.noise(h, .08, 700, 7200, 1.2, .001, 38)
    thud(m, h, .9, 1.4)


def pr_umbra(m, h, k):  # 緩降低鳴 → 細碎蝕音
    m.sweep(h - 1., 1., 190, 70, .8, .4)
    hum(m, h - .9, .9, 92, .5, 4)
    m.sweep(h, .5, 130, 40, 1.4, 6)
    m.noise(h, .12, 300, 3600, .9, .001, 24)
    m.crackle(h + .02, .65, 70, 1400, 7600, .6)


def pr_reaper(m, h, k):  # 金屬摩擦 → 冷冽刃鳴
    m.noise(h - .62, .4, 2400, 6800, .4, .1, 3.)
    m.sweep(h - .6, .42, 900, 1500, .2, .6)
    whip(m, h - .2, .2, 300, 5200, 1.1)
    cut(m, h, .75, 1.2, .2)
    clang(m, h, 698, 1.2, .8)
    thud(m, h, .85, 1.1)


def pr_miasma(m, h, k):  # 低頻氣流 → 細小蝕響
    m.swell(h - 1., 1., 70, 620, 1., 1.2)
    wail(m, h - .7, .6, .5, .3)
    m.noise(h, .5, 90, 1400, 1.4, .003, 6)
    thud(m, h, .95, 2.2)
    m.crackle(h + .02, .6, 46, 1800, 7000, .5)
    hiss(m, h + .05, .45, .3)


def pr_soulchain(m, h, k):  # 幽魂滑音 → 逐節鏈響 → 收緊
    for i in range(3):
        wail(m, h - 1.05 + i * .16, .5, .85 + i * .2, .4)
    links(m, h - .6, 9, .058, .5, 1.)
    clank(m, h, .8, 1.4)
    thud(m, h, .85, 1.4)
    links(m, h + .05, 4, .05, .5, 1.2)
    wail(m, h + .1, .5, .7, .3)


def pr_wingfall(m, h, k):  # 兩次拍翼 → 俯衝風壓
    flap(m, h - .92, .8, .9)
    flap(m, h - .6, .75, 1.)
    m.swell(h - .4, .4, 300, 5200, .9, 2.)
    m.sweep(h - .4, .4, 900, 240, .4, .8)
    thud(m, h, .62, 1.9)
    m.noise(h, .2, 240, 4200, 1.2, .001, 17)
    rustle(m, h + .08, .5, 18, .4)


def pr_plumage(m, h, k):  # 羽片摩挲 → 沉穩鐘聲
    for i in range(7):
        m.noise(h - .72 + i * .1, .09, 1500, 6200, .35 + i * .04, .02, 14)
        flap(m, h - .72 + i * .1, 1.6, .15)
    bell(m, h, 147, 1.2, 1.2, 3.)
    thud(m, h, .8, 1.)
    m.noise(h, .05, 600, 4200, .7, .001, 50)


def pr_apostasy(m, h, k):  # 和音中斷 → 碎響下行
    m.ping(h - .85, [392, 494, 587, 784], .42, .6, .6)
    m.noise(h - .42, .05, 900, 8000, .9, .001, 50)
    m.sweep(h - .34, .34, 620, 110, .6, 1.)
    thud(m, h, .6, 1.8)
    m.ping(h, [185, 262, 277], .7, .9, 5)
    for i in range(8):
        crystal(m, h + .05 + i * .06, 2100 - i * 200, .34, .22)


def pr_ruinfist(m, h, k):  # 破風 → 沉重拳擊 → 碎石落地
    flame(m, h - .6, .5, .7, .45)
    whip(m, h - .2, .2, 110, 1500, 1.)
    thud(m, h, .42, 2.5)
    m.noise(h, .16, 160, 3000, 1.3, .001, 20)
    rubble(m, h + .05, .6, 40, .8)
    flame(m, h + .04, .4, .8, .5)


def pr_riftwave(m, h, k):  # 逐波推進的脈衝 → 低震
    for i in range(4):
        at = h - .51 + i * .17
        g = .6 + i * .16 if i < 3 else 1.7
        m.sweep(at - .05, .3, 300 + i * 40, 60, g * .6, 6.)
        thud(m, at, .9 - i * .1, g)
        m.noise(at, .08, 300, 4400, g * .5, .001, 32)
    m.sweep(h + .08, .6, 66, 30, 1., 4)


def pr_doomspark(m, h, k):  # 漸密撥弦 → 停頓 → 重擊
    at, gap = h - 1.95, .25
    for i in range(14):
        if at > h - .3:
            break
        twang(m, at, .8 + i * .07, .3 + i * .03)
        m.ping(at, [262 * 1.06 ** i], .2, .25, 12)
        at += gap
        gap *= .88
    m.swell(h - 1.8, 1.45, 90, 1500, .5, 2.)
    thud(m, h, .4, 2.6)
    flame(m, h, .8, .7, 1.4)
    m.noise(h, .22, 160, 4600, 1.4, .001, 15)
    m.sweep(h, .6, 84, 28, 1.6, 5)


def pr_finality(m, h, k):  # 寂靜 → 瞬斬 → 單音餘鳴
    m.swell(h - .5, .3, 5200, 9000, .12, 1.)
    m.noise(h - .008, .05, 900, 9000, 1.7, .0006, 70)
    cut(m, h, 1.2, 1.3, .06)
    thud(m, h, .8, 1.1)
    m.ping(h, [880, 881.5], 1.2, .7, 2.6)


def pr_nullrealm(m, h, k):  # 低頻拍音與內收氣流
    hum(m, h - 1., 1.7, 55, .9, 3)
    hum(m, h - .8, 1.4, 82, .5, 5)
    suck(m, h - .8, .8, .7, .8)
    m.sweep(h, .6, 120, 44, 1.5, 4)
    m.ping(h, [220, 233, 1396], .8, .8, 4)
    thud(m, h, .95, 2.2)


def pr_starfall(m, h, k):  # 喪鐘 → 群星墜落 → 地鳴
    bell(m, h - 1.25, 110, .7, 1.4, 2.)
    m.noise(h - 1.2, .2, 300, 5200, .5, .002, 16)
    for i in range(8):
        at = h - .6 + i * .085
        m.sweep(at - .2, .2, 1900 - i * 90, 500, .16, 1.)
        thud(m, at, 1.1, .4 + i * .05)
    m.sweep(h - .4, .4, 700, 90, .7, .8)
    thud(m, h, .36, 2.8)
    m.noise(h, .3, 110, 3600, 1.5, .001, 11)
    m.sweep(h, .8, 72, 26, 1.7, 4)
    rubble(m, h + .08, .7, 44, .6)


def pr_sanctlance(m, h, k):  # 盾閂開合 → 長槍破空
    clank(m, h - .16, .9, .7)
    clank(m, h - .11, 1.2, .5)
    whip(m, h - .08, .08, 900, 7600, 1.)
    clang(m, h, 1046, 1.2, .35)
    thud(m, h, 1.1, 1.2)


def pr_genesisdawn(m, h, k):  # 低沉和聲展開 → 日出鐘鳴
    m.ping(h - .22, [131, 196, 262], .6, .7, 2.)
    m.swell(h - .22, .22, 300, 3200, .4, 1.6)
    bell(m, h, 392, 1.2, .8, 4.)
    m.ping(h, [784, 1175], .5, .6, 6)
    thud(m, h, .7, 1.1)


def pr_hearthlotus(m, h, k):  # 引火輕嘶 → 三層綻焰
    hiss(m, h - .24, .22, .4)
    for i in range(3):
        flame(m, h + i * .055, .22, 1.3 + i * .25, 1.2 - i * .28)
        m.ping(h + i * .055, [587 * 1.25 ** i], .16, .4, 16)
    thud(m, h, 1., 1.4)


def pr_torrentkoi(m, h, k):  # 泛泡 → 破水 → 甩尾
    for i in range(4):
        drip(m, h - .24 + i * .035, 460 + i * 130, .4)
    m.noise(h - .14, .12, 500, 5200, .7, .004, 18)
    m.noise(h, .2, 260, 4600, 1.5, .001, 16)
    thud(m, h, 1., 1.4)
    splashes(m, h + .05, 6, .5)


def pr_cycloneeye(m, h, k):  # 旋風掃頻 → 收束尖嘯
    for i in range(4):
        m.noise(h - .24 + i * .05, .06, 500 + i * 300, 3000 + i * 1300, .5, .012, 14)
    m.sweep(h - .24, .26, 420, 2100, .5, .5)
    m.noise(h, .16, 1100, 8400, 1.3, .001, 20)
    m.sweep(h, .16, 2100, 1100, .5, 14)
    thud(m, h, 1.1, 1.2)


def pr_thronepeak(m, h, k):  # 地鳴逐層隆起 → 岩峰崩響
    for i in range(3):
        thud(m, h - .22 + i * .07, .8 - i * .06, .5 + i * .15)
        stones(m, h - .22 + i * .07, 1, .03, .5, 1. + i * .2)
    thud(m, h, .6, 1.8)
    m.ping(h, [523, 784], .35, .5, 9)
    rubble(m, h + .02, .26, 20, .6)


def pr_aetherbraid(m, h, k):  # 四個音高交織 → 合為清音
    for i, f in enumerate((392, 523, 659, 880)):
        m.sweep(h - .24 + i * .03, .24 - i * .03, f, 1046, .34, .6)
        m.ping(h - .24 + i * .045, [f * 2], .12, .3, 18)
    m.ping(h, [1046, 1568, 2093], .6, 1.3, 6)
    m.noise(h, .04, 900, 6200, .8, .001, 60)
    thud(m, h, 1.2, .9)


def pr_shadefeint(m, h, k):  # 低沉移形 → 一前一後的刃響
    m.sweep(h - .24, .2, 210, 70, .7, 2.)
    whip(m, h - .06, .06, 700, 6400, .7)
    cut(m, h, .95, 1.4, .1)
    thud(m, h, 1., 1.)
    whip(m, h + .05, .06, 500, 5000, .5)
    cut(m, h + .1, .7, .8, .1)


def pr_knellsweep(m, h, k):  # 骨節顫動 → 喪鐘與勾鐮
    rattle(m, h - .24, 5, .04, 1., .5)
    whip(m, h - .1, .1, 400, 5200, .9)
    bell(m, h, 175, 1.1, .8, 4.)
    cut(m, h, .8, 1.2, .14)
    thud(m, h, .9, 1.)


def pr_fallenpinion(m, h, k):  # 折環碎響 → 振翼 → 尖銳落矛
    crystal(m, h - .24, 1660, .6, .2)
    crystal(m, h - .21, 1240, .5, .2)
    flap(m, h - .17, .9, .8)
    m.sweep(h - .1, .1, 2600, 900, .5, 1.)
    clang(m, h, 1175, 1.2, .3)
    thud(m, h, .9, 1.4)


def pr_ruinmorning(m, h, k):  # 沉重鏈響 → 碎裂爆震
    links(m, h - .23, 5, .038, .7, .7)
    whip(m, h - .1, .1, 160, 2200, .8)
    thud(m, h, .5, 2.2)
    m.noise(h, .14, 240, 4200, 1.3, .001, 22)
    rubble(m, h + .02, .28, 24, .6)


def pr_lastmeridian(m, h, k):  # 逆向低鳴 → 收斷 → 裂響
    m.swell(h - .25, .23, 60, 900, 1.1, 2.6)
    m.sweep(h - .25, .23, 50, 140, .8, .1)
    m.noise(h, .05, 800, 8800, 1.7, .0006, 60)
    crack(m, h, 1.1, .7, .16)
    m.ping(h, [659, 698], .4, .5, 9)
    thud(m, h, .8, 1.3)


# ======== 五行秘境：金行、木行、水行妖獸與妖王 ========
def fe_talon(m, h, k):  # 兩爪刮金，帶碎屑
    for at, g in ((h - .09, .7), (h, 1.1), (h + .03, .8)):
        whip(m, at - .06, .06, 900, 7600, .6 * g)
        cut(m, at, 1.25, 1.3 * g, .1)
        m.noise(at, .09, 3200, 9800, .7 * g, .001, 34)
    thud(m, h, .95, 1.6)
    links(m, h + .06, 5, .035, .3, 1.5)


def fe_lance(m, h, k):  # 金砂聚錐 → 拉尖 → 貫穿
    m.crackle(h - .8, .6, 26, 2600, 7600, .4)
    m.sweep(h - .5, .45, 240, 1500, .6, .4)
    whip(m, h - .1, .1, 700, 8200, .9)
    clang(m, h, 988, 1.4, .5)
    thud(m, h, .9, 1.8)


def fe_sun(m, h, k):  # 金砂附身、嗡鳴漸高 → 炸開
    m.crackle(h - 1.2, .9, 36, 2400, 7200, .35)
    m.sweep(h - 1.2, 1.1, 90, 420, .6, .2)
    m.swell(h - .9, .85, 200, 2600, .9, 2.4)
    whip(m, h - .2, .2, 300, 5200, .8)
    clang(m, h, 660, 1.2, .6)
    thud(m, h, .6, 2.4)
    coins(m, h + .05, .4, 14, .4, 1.1)


def fe_fan(m, h, k):  # 九片短刃逐片展開 → 三道刃風
    for i in range(9):
        clank(m, h - 1.05 + i * .07, 1.3 + i * .06, .35)
    for i, at in enumerate((h - .24, h - .12, h)):
        whip(m, at - .08, .08, 500, 7200, .8)
        cut(m, at, 1. + i * .06, .9 + i * .3, .14)
    thud(m, h, .85, 1.7)


def fe_fracture(m, h, k):  # 三記敲印 → 碎甲
    for i, at in enumerate((h - .36, h - .18, h)):
        clank(m, at, .6 - i * .05, .8 + i * .3)
        thud(m, at, .8 - i * .1, 1.1 + i * .6)
    crack(m, h, .9, 1., .2)
    links(m, h + .06, 7, .04, .5, 1.1)


def fe_mirror(m, h, k):  # 立甲 → 光線彈折
    clank(m, h - .55, .7, .8)
    m.sweep(h - .2, .2, 900, 2600, .4, .4)
    clang(m, h, 1568, 1.4, .6)
    m.sweep(h, .3, 3600, 1800, .6, 7)
    thud(m, h, 1.1, 1.3)
    chime(m, h + .1, 2093, .4, 1.)


def fe_verdict(m, h, k):  # 低鑼起音 → 校平 → 沉鐘判落
    bell(m, h - .95, 130, .6, .8, 3.)
    links(m, h - .7, 6, .07, .3, 1.2)
    whip(m, h - .13, .13, 260, 5200, .9)
    bell(m, h, 98, 1.5, 1.1, 2.6)
    clang(m, h, 784, .9, .4)
    thud(m, h, .55, 2.2)


def fe_bane(m, h, k):  # 七道細針遞降 → 體內暗振
    for i in range(7):
        at = h - .42 + i * .07
        whip(m, at - .05, .05, 1800, 9000, .35)
        m.ping(at, [2350 - i * 210, 3500 - i * 300], .12, .55, 26)
    thud(m, h, .7, 1.9)
    hum(m, h, .55, 74, .9, 9)
    m.noise(h, .05, 700, 6200, .9, .001, 55)


def fe_domain(m, h, k):  # 五柱依序拔起的五音 → 共鳴延音
    for i, f in enumerate((262, 294, 330, 392, 440)):
        at = h - .95 + i * .16
        thud(m, at, .9, .6)
        bell(m, at, f, .55, .6, 4.)
    m.ping(h, [131, 196, 262, 392], 1.1, 1.3, 2.4)
    clang(m, h, 523, .8, .5)
    thud(m, h, .7, 1.6)


def fe_swords(m, h, k):  # 劍群疊鳴 → 巨劍單擊
    for i in range(12):
        m.ping(h - 1.05 + i * .045, [1200 + i * 90, 2500 + i * 140], .16, .28, 18)
    for i in range(6):
        whip(m, h - .6 + i * .05, .08, 1200, 8800, .35)
    whip(m, h - .13, .13, 260, 6200, 1.)
    clang(m, h, 587, 1.5, .7)
    cut(m, h, .7, 1.2, .2)
    thud(m, h, .55, 2.3)


def fe_palm(m, h, k):  # 皮膚逐片硬化 → 金身撞擊，鈍而不入
    for i in range(9):
        clank(m, h - .9 + i * .055, 1. - i * .04, .4)
    m.sweep(h - .24, .22, 70, 220, .8, .3)
    clang(m, h, 392, 1.4, .5)
    thud(m, h, .5, 2.6)
    m.crackle(h + .02, .25, 18, 3200, 8600, .4)


def fe_thunder(m, h, k):  # 殘鋒匯聚交鳴 → 巨戈落地
    for i in range(14):
        clank(m, h - 1. + i * .042, .9 + (i * 7 % 5) * .13, .3)
    m.swell(h - .5, .4, 300, 3800, .7, 2.2)
    whip(m, h - .13, .13, 180, 4600, 1.1)
    clang(m, h, 294, 1.3, .7)
    thud(m, h, .42, 2.8)
    rubble(m, h + .03, .4, 22, .6)


def fe_quillplate(m, h, k):  # 甲片掀動 → 五次細短破風
    rattle(m, h - .25, 5, .025, 1.6, .5)
    for i in range(5):
        at = h - .07 + i * .035
        whip(m, at - .05, .05, 1600, 9000, .5)
        m.ping(at, [1760 + i * 120, 3300], .08, .7, 34)
    thud(m, h, 1.1, 1.5)


def fe_tigerlash(m, h, k):  # 壓低的虎吼 → 長尾鞭響
    roar(m, h - .25, .24, .75, .8)
    whip(m, h - .12, .12, 300, 6400, 1.)
    m.noise(h, .05, 1200, 9600, 1.7, .0006, 60)
    flame(m, h, .28, 1.2, .5)
    thud(m, h, .95, 1.5)


def fe_gildedhew(m, h, k):  # 重劍蓄鳴 → 斬風 → 金石交擊
    m.sweep(h - .25, .2, 180, 420, .6, .4)
    whip(m, h - .11, .11, 220, 4800, 1.)
    clang(m, h, 440, 1.4, .4)
    thud(m, h, .6, 2.)
    rubble(m, h + .02, .24, 14, .5)


def fe_wardriposte(m, h, k):  # 盾緣鏗聲 → 短劍上挑
    clank(m, h - .1, .75, 1.1)
    thud(m, h - .1, 1., .7)
    whip(m, h - .06, .06, 900, 8000, .8)
    cut(m, h, 1.3, 1.5, .16)
    thud(m, h, 1.1, 1.2)


def fe_whip(m, h, k):  # 兩段竹鞭回彈與葉響
    for at, g in ((h - .16, .8), (h, 1.2)):
        whip(m, at - .13, .13, 260, 5400, .8 * g)
        m.noise(at, .04, 1400, 9000, 1.5 * g, .0006, 70)
        twang(m, at, .8, .6 * g)
    thud(m, h, 1., 1.5)
    leaves(m, h + .03, .5, .6)


def fe_venom(m, h, k):  # 彈射細響 → 毒液滋聲
    for i in range(7):
        at = h - .1 + i * .028
        twang(m, at - .14, 1.7 + i * .08, .3)
        m.noise(at, .03, 1800, 7800, .7, .001, 70)
    thud(m, h, 1.1, 1.5)
    squelch(m, h + .01, .9, .7)
    hiss(m, h + .04, .5, .7)


def fe_sap(m, h, k):  # 藤蔓刺入 → 逐節吸流聲
    creak(m, h - .72, .55, 1.3, .5)
    squelch(m, h, 1., 1.3)
    thud(m, h, .95, 1.6)
    for i in range(6):
        suck(m, h + .06 + i * .085, .08, .6, 1. + i * .1)
        drip(m, h + .1 + i * .085, 520 + i * 60, .4)


def fe_briar(m, h, k):  # 密集木節扣響 → 收緊沉弦
    rattle(m, h - .75, 15, .043, .8, .5, 1)
    creak(m, h - .4, .38, .9, .7)
    twang(m, h, .35, 1.3)
    thud(m, h, .75, 1.9)
    crack(m, h, .9, .6, .12)


def fe_reflux(m, h, k):  # 往返撥弦 → 玉響
    for i, f in enumerate((392, 494, 587, 784, 587, 494)):
        m.ping(h - .7 + i * .1, [f, f * 2], .3, .45, 9)
    leaves(m, h - .9, .5, .4)
    chime(m, h, 1175, 1.1, 1.)
    m.ping(h, [587, 880, 1175], .7, 1., 5)
    thud(m, h, 1., 1.4)


def fe_rafflesia(m, h, k):  # 升調嗡鳴 → 孢子連爆
    hum(m, h - .7, .6, 150, .5, 14)
    m.sweep(h - .5, .45, 160, 620, .5, .3)
    squelch(m, h, .7, 1.3)
    thud(m, h, .85, 1.9)
    for i in range(9):
        m.noise(h + .05 + i * .028, .06, 500 + i * 160, 3600 + i * 380, .7, .001, 46)


def fe_maw(m, h, k):  # 木身低吟 → 兩聲錯拍咬擊
    creak(m, h - .95, .6, .6, .7)
    heart(m, h - .6, .9, .5)
    for at, g in ((h - .28, .7), (h, 1.3)):
        crack(m, at, .7, g, .1)
        thud(m, at, .7, 1.7 * g)
        rattle(m, at, 4, .014, .8, .5 * g)
    squelch(m, h + .02, .8, .8)


def fe_banyan(m, h, k):  # 四弦疊起 → 木磬
    creak(m, h - .85, .5, .8, .4)
    for i, f in enumerate((196, 247, 294, 392)):
        m.ping(h - .6 + i * .14, [f, f * 2], .8, .45, 4)
    m.ping(h, [523, 1390, 2100], .5, 1.2, 9)
    thud(m, h, 1., 1.5)
    leaves(m, h, .6, .5)


def fe_firefly(m, h, k):  # 低緩抽離 → 心跳轉強
    suck(m, h - 1., .9, .7, .6)
    m.sweep(h - .9, .85, 420, 180, .4, .5)
    for i, at in enumerate((h - .6, h - .3)):
        heart(m, at, 1., .5 + i * .3)
    thud(m, h, .7, 2.)
    heart(m, h, .85, 1.3)
    m.ping(h, [392, 587, 784], .7, .8, 5)


def fe_orchidwand(m, h, k):  # 枝杖輕叩 → 五道花瓣拂風
    m.ping(h - .22, [680, 1720], .1, .9, 30)
    for i in range(5):
        whip(m, h - .13 + i * .034, .08, 1100, 6200, .5)
    chime(m, h, 1568, .9, 1.)
    m.noise(h, .05, 1500, 7600, 1., .001, 48)
    thud(m, h, 1.2, 1.)


def fe_roots(m, h, k):  # 低頻震地 → 碎木破土
    m.swell(h - .65, .6, 30, 260, 1.1, 1.8)
    creak(m, h - .4, .35, .5, .6)
    thud(m, h, .38, 2.8)
    crack(m, h, .6, 1.2, .25)
    rubble(m, h + .02, .5, 30, .8)


def fe_hart(m, h, k):  # 枯木裂開 → 新枝抽長
    for i, at in enumerate((h - .9, h - .6, h - .35)):
        crack(m, at, 1. - i * .1, .4 + i * .15, .1)
    creak(m, h - .3, .28, 1.1, .6)
    crack(m, h, .7, 1.2, .2)
    thud(m, h, .7, 1.8)
    for i, f in enumerate((392, 494, 587, 784, 988)):
        m.ping(h + .04 + i * .075, [f, f * 2], .5, .6, 6)
    leaves(m, h + .1, .6, .5)


def fe_canopy(m, h, k):  # 七陣漸高風聲 → 三道風切
    for i in range(7):
        gust(m, h - .95 + i * .11, .2, 200 + i * 90, 1600 + i * 480, .4 + i * .05)
    leaves(m, h - .8, 1.1, .7)
    for i, at in enumerate((h - .2, h - .1, h)):
        whip(m, at - .06, .06, 700, 7800, .8)
        m.noise(at, .06, 1300, 8800, .8 + i * .35, .001, 44)
    thud(m, h, .95, 1.6)


def fe_briarhart(m, h, k):  # 枝節生長 → 木刺彈出 → 葉片
    rattle(m, h - .24, 7, .028, 1.2, .5, 1)
    twang(m, h, 1.1, .8)
    crack(m, h, 1.3, 1., .08)
    thud(m, h, 1., 1.5)
    leaves(m, h + .02, .35, .6)


def fe_rootbraid(m, h, k):  # 粗根扭動 → 破土 → 木掌悶擊
    creak(m, h - .24, .18, .55, .8)
    rubble(m, h - .16, .2, 14, .5)
    thud(m, h, .5, 2.4)
    m.ping(h, [210, 470], .2, 1., 18)


def fe_cedargrain(m, h, k):  # 空心木盾撞響 → 三重回音
    whip(m, h - .1, .1, 200, 2600, .6)
    thud(m, h, .8, 1.8)
    for i in range(4):
        m.ping(h + i * .065, [330, 760, 1240], .22, 1.4 * .6 ** i, 17)


def fe_dart(m, h, k):  # 水壓噴射 → 濺散
    m.swell(h - .55, .35, 300, 2600, .6, 2.)
    m.noise(h - .2, .2, 900, 7200, 1., .01, 5)
    m.noise(h, .16, 500, 6200, 1.6, .001, 20)
    thud(m, h, 1.1, 1.6)
    splashes(m, h + .04, 7, .5)


def fe_rime(m, h, k):  # 低沉寒風 → 薄霜爬行
    gust(m, h - .85, .8, 120, 1500, .9)
    m.crackle(h - .6, .6, 34, 4200, 9800, .4)
    crystal(m, h, 1975, 1., .4)
    thud(m, h, .75, 1.7)
    m.crackle(h + .02, .45, 30, 3600, 9800, .6)


def fe_bubble(m, h, k):  # 泡音逐級升高 → 低音破泡
    for i in range(8):
        drip(m, h - .76 + i * .085, 320 + i * 95, .55)
    m.sweep(h - .2, .19, 260, 720, .5, .3)
    m.sweep(h, .2, 520, 70, 1.5, 9)
    m.noise(h, .1, 400, 5200, 1.3, .001, 30)
    thud(m, h, .7, 1.7)
    splashes(m, h + .05, 9, .5)


def fe_foamkit(m, h, k):  # 三聲水泡彈跳 → 清脆爆沫
    for i, at in enumerate((h - .2, h - .12, h - .06)):
        drip(m, at, 460 + i * 130, .8)
    m.sweep(h, .12, 1500, 420, 1.2, 16)
    m.noise(h, .07, 1500, 8200, 1.3, .0008, 44)
    thud(m, h, 1.2, 1.2)
    m.crackle(h + .03, .2, 14, 2600, 7600, .4)


def fe_breaker(m, h, k):  # 分層浪湧 → 低頻拍岸
    for i in range(3):
        m.swell(h - 1.05 + i * .3, .42, 120 + i * 60, 1800 + i * 900, .6 + i * .15, 1.6)
    thud(m, h, .36, 2.8)
    m.noise(h, .5, 160, 5200, 1.6, .002, 7)
    splashes(m, h + .08, 14, .6)


def fe_tortoise(m, h, k):  # 潮來潮去的規律水聲
    for i, at in enumerate((h - .85, h - .42, h + .1)):
        m.swell(at, .36, 160, 2600 + i * 400, .7, 1.4)
        m.noise(at + .34, .3, 300, 4200, .5, .03, 9)
    m.noise(h, .3, 220, 4600, 1.3, .002, 10)
    thud(m, h, .7, 1.8)
    m.ping(h, [294, 440], .6, .6, 5)


def fe_spring(m, h, k):  # 水珠上浮 → 柔和滴音
    for i in range(12):
        drip(m, h - 1.05 + i * .083, 480 + (i * 5 % 7) * 90, .4)
    for i, f in enumerate((523, 659, 784, 1046)):
        m.ping(h + i * .06, [f, f * 2], .8, .9 - i * .14, 4.5)
    drip(m, h, 880, 1.)
    thud(m, h, 1.2, 1.1)


def fe_tidalwhisker(m, h, k):  # 獸吟漸近 → 浪頭拍岸
    roar(m, h - .25, .24, .6, .8)
    m.swell(h - .2, .19, 200, 3200, .8, 2.)
    m.noise(h, .24, 200, 5200, 1.5, .001, 13)
    thud(m, h, .6, 2.)
    splashes(m, h + .04, 8, .5)


# ---- 五行秘境水行魔尊以後：水、火、土 ----
def cb_leviathan(m, h, k):  # 深海重壓：深水低鳴、氣泡上浮，水壓一記擠緊
    hum(m, h - .95, 1.5, 44, .5, 2.4)
    m.swell(h - .8, .8, 40, 260, .7, 2.2)
    for i in range(11):
        drip(m, h - .85 + i * .075, 260 + (i * 97) % 340, .12)
    creak(m, h - .3, .28, .5, .3)
    thud(m, h, .55, 1.5)
    m.noise(h, .5, 50, 420, .9, .004, 7)
    for i in range(6):
        drip(m, h + .16 + i * .07, 420 + i * 60, .1)


def cb_carp(m, h, k):  # 怒濤連擊：三聲漸強浪擊
    for i, at in enumerate((h - .4, h - .2, h)):
        g = (.42, .68, 1.2)[i]
        gust(m, at - .2, .22, 300, 1700, .4 * g)
        m.noise(at, .26 + i * .1, 240 - i * 60, 5200 - i * 900, 1.1 * g, .004, 10 - i * 2)
        thud(m, at, 1.15 - i * .22, .8 * g)
    splashes(m, h + .08, 12, .3)


def cb_abyss(m, h, k):  # 海潮吞噬：水泡加速下沉，接一聲悶吸
    for i in range(16):
        at = h - 1. + 1. * (1 - (1 - i / 16) ** 1.7)
        drip(m, at, 760 - i * 38, .12 + i * .012)
    suck(m, h - .5, .5, .8, .55)
    m.sweep(h - .7, .7, 210, 58, .4, .3)
    thud(m, h, .5, 1.4)
    m.noise(h, .36, 60, 600, .7, .004, 9)
    m.sweep(h + .05, .5, 90, 34, .5, 4)


def cb_moon(m, h, k):  # 滄海領域：海水湧入、寬闊低浪來回
    gust(m, h - .75, .9, 160, 1500, .55)
    m.noise(h, .7, 120, 1500, 1., .012, 4.2)
    thud(m, h, .6, .8)
    gust(m, h + .3, .8, 180, 1100, .42)
    for i in range(5):
        drip(m, h + .15 + i * .13, 520 + (i * 131) % 300, .1)


def cb_rain(m, h, k):  # 玄水天幕：厚重瀑流自天落下
    m.swell(h - .5, .5, 300, 2600, .7, 2.4)
    m.noise(h, .95, 110, 2400, 1.1, .006, 3.2)
    m.noise(h, .3, 60, 380, .9, .004, 9)
    thud(m, h, .7, 1.)
    splashes(m, h + .05, 14, .24)


def cb_tide(m, h, k):  # 海嘯天災：退潮抽乾、遠方轟鳴，巨浪拍碎
    suck(m, h - 1.05, .4, .34, .8)
    hum(m, h - .7, .75, 38, .6, 5)
    m.swell(h - .62, .62, 60, 900, 1., 2.6)
    thud(m, h, .5, 1.7)
    m.noise(h, .9, 70, 3600, 1.5, .004, 4.2)
    m.noise(h + .16, .7, 400, 5200, .4, .05, 4)
    splashes(m, h + .1, 16, .3)


def cb_claw(m, h, k):  # 火爪：火焰裹爪、撕抓、餘火
    flame(m, h - .3, .32, 1.3, .4)
    for i in range(3):
        cut(m, h - .03 + i * .022, .7 + i * .12, .55, .05)
    m.noise(h, .16, 300, 3600, 1., .002, 16)
    thud(m, h, 1., .7)
    m.crackle(h + .08, .5, 16, 900, 4200, .3)


def cb_ember(m, h, k):  # 火星附著：細小火星劈啪，慢慢悶燃
    for i in range(6):
        at = h - .3 + i * .06
        m.noise(at, .05, 1800, 6500, .5, .001, 60)
        m.ping(at, [1500 + i * 130], .06, .16, 30)
    m.noise(h, .1, 400, 3000, .9, .002, 22)
    m.crackle(h, .75, 26, 1200, 5200, .34)
    flame(m, h + .06, .6, .7, .2)


def cb_blood(m, h, k):  # 燃血：低鼓雙跳後悶燃
    heart(m, h - .78, .8, .8)
    heart(m, h - .4, .9, 1.)
    m.sweep(h - .3, .3, 70, 190, .3, .4)
    thud(m, h, .6, 1.3)
    flame(m, h, .75, .75, .8)
    m.crackle(h + .1, .5, 12, 500, 2400, .24)


def cb_rake(m, h, k):  # 烈焰連爪：連續三次撕風與火星
    for i, at in enumerate((h - .36, h - .18, h)):
        g = (.5, .7, 1.1)[i]
        whip(m, at - .08, .1, 700, 3400, .4 * g)
        cut(m, at, .8 + (i % 2) * .3, .6 * g, .06)
        m.noise(at, .14, 280, 3800, .9 * g, .002, 18)
        m.crackle(at + .02, .16, 6, 1200, 5000, .24 * g)
    thud(m, h, .9, .7)
    flame(m, h + .02, .4, 1.2, .3)


def cb_furnace(m, h, k):  # 爆炎：吸氣般收縮，轟然炸開
    flame(m, h - .62, .34, 1.1, .3)
    suck(m, h - .28, .26, .7, 1.1)
    thud(m, h, .5, 1.8)
    m.noise(h, .7, 60, 3200, 1.5, .003, 6)
    m.sweep(h, .5, 120, 32, .9, 6)
    flame(m, h + .05, .6, .8, .5)
    rubble(m, h + .2, .5, 9, .2)


def cb_lantern(m, h, k):  # 火焰護身：火環由腳捲到肩，持續燃燒
    for i in range(4):
        gust(m, h - .7 + i * .17, .24, 260 + i * 160, 1400 + i * 500, .32 + i * .06)
    flame(m, h - .5, .5, 1., .34)
    m.noise(h, .3, 200, 2600, 1., .004, 10)
    thud(m, h, .8, .6)
    flame(m, h + .02, .85, .95, .5)
    m.crackle(h + .1, .7, 16, 900, 3600, .2)


def cb_inferno(m, h, k):  # 煉獄魔火：地裂、低吼般噴火
    rubble(m, h - .8, .55, 9, .3)
    creak(m, h - .6, .5, .42, .36)
    snarl(m, h - .25, .7, 82, 46, .55)
    thud(m, h, .5, 1.5)
    flame(m, h, .95, .6, 1.1)
    m.noise(h, .4, 50, 700, 1., .003, 8)


def cb_saber(m, h, k):  # 焚天斬：金刃長嘯後鏗鳴
    m.sweep(h - .55, .5, 420, 1500, .2, .4)
    whip(m, h - .2, .2, 500, 4200, .7)
    clang(m, h, 540, .8, .8)
    cut(m, h, .7, 1., .2)
    m.noise(h, .3, 120, 4200, 1.1, .002, 10)
    flame(m, h + .02, .7, 1., .5)


def cb_rush(m, h, k):  # 浴火狂暴：火勢一波波竄升，粗重吼息後撞上
    for i, at in enumerate((h - .75, h - .48, h - .2)):
        flame(m, at, .24, .8 + i * .22, .34 + i * .12)
        m.noise(at, .12, 80, 900, .4 + i * .12, .004, 16)
    snarl(m, h - .62, .5, 74, 112, .5)
    roar(m, h - .12, .5, .8, .4)
    thud(m, h, .6, 1.6)
    m.noise(h, .45, 90, 3000, 1.2, .003, 8)
    flame(m, h + .04, .6, 1.2, .5)


def cb_deity(m, h, k):  # 火神降臨：疊鐘，雙杖一同鎮地
    for i, f in enumerate((130, 195, 262)):
        bell(m, h - .9 + i * .22, f, .3, 1.5, 2.4)
    flame(m, h - .8, .8, .7, .34)
    for at in (h, h + .012):
        thud(m, at, .6, 1.1)
        clang(m, at, 330, .5, .7)
    bell(m, h, 98, .7, 1.6, 2.2)
    m.noise(h, .3, 80, 1800, .8, .003, 9)


def cb_meteor(m, h, k):  # 天火流星：五段尖嘯，一段段碎落
    for i in range(5):
        at = h - .44 + i * .11
        g = 1.5 if i == 4 else .5 + i % 2 * .12
        m.sweep(at - .3, .3, 2300 - i * 180, 620 - i * 60, .16 * g, .5)
        m.noise(at, .16 + (i == 4) * .3, 90 + (i < 4) * 90, 2800, .9 * g, .003, 16 - (i == 4) * 8)
        thud(m, at, .95 - i * .1, .7 * g)
    rubble(m, h + .12, .6, 10, .24)
    flame(m, h + .04, .5, .9, .3)


def cb_eclipse(m, h, k):  # 焚世炎爆：遠處火海逼近，巨大爆燃
    hum(m, h - 1.1, 1.1, 41, .4, 3)
    m.swell(h - 1.05, 1.05, 90, 1900, 1.1, 2.8)
    m.crackle(h - .8, .8, 22, 700, 3000, .24)
    thud(m, h, .42, 2.)
    m.noise(h, 1., 45, 2800, 1.7, .003, 4.4)
    m.sweep(h, .8, 98, 28, 1., 4)
    flame(m, h + .06, .8, .65, .7)


def cb_basalt(m, h, k):  # 岩爪：三下岩擦接重扣
    for i in range(3):
        creak(m, h - .5 + i * .15, .13, .6 + i * .12, .36)
        m.noise(h - .5 + i * .15, .1, 260, 2100, .4, .003, 20)
    thud(m, h, .75, 1.4)
    stones(m, h, 3, .035, .7, .8)
    m.noise(h, .2, 110, 1900, .9, .002, 13)
    rubble(m, h + .1, .4, 7, .24)


def cb_strata(m, h, k):  # 厚土皮甲：五次石片咬合，接沉磬
    for i in range(5):
        at = h - .64 + i * .16
        g = .5 + i * .14
        m.noise(at, .09, 220, 2400, .8 * g, .002, 26)
        thud(m, at, 1.25 - i * .13, .7 * g)
    bell(m, h, 146, .55, 1.3, 3)
    m.noise(h, .2, 90, 1100, .7, .003, 12)


def cb_ram(m, h, k):  # 碎石衝撞：滾石加速，撞碎散落
    for i in range(9):
        at = h - .62 + .6 * (1 - (1 - i / 9) ** 1.5)
        thud(m, at, .8 + i % 2 * .1, .26 + i * .04)
        m.noise(at, .06, 160, 1300, .24, .003, 26)
    thud(m, h, .6, 1.6)
    crack(m, h, .5, .5, .1)
    m.noise(h, .3, 90, 3000, 1.2, .002, 10)
    rubble(m, h + .06, .75, 18, .34)


def cb_rift(m, h, k):  # 地裂擊：細碎裂聲逐段下沉，接重扣
    for i in range(9):
        m.noise(h - .54 + i * .058, .055, 900 - i * 80, 4200 - i * 330, .4 + i * .05, .001, 40)
        m.sweep(h - .54 + i * .058, .06, 420 - i * 34, 250 - i * 20, .2, 20)
    thud(m, h, .58, 1.5)
    m.noise(h, .34, 80, 2300, 1.1, .002, 9)
    m.ping(h, [392, 587], .5, .2, 6)
    rubble(m, h + .1, .4, 7, .2)


def cb_rebound(m, h, k):  # 岩甲反震：岩石悶響，碎屑彈射
    creak(m, h - .35, .3, .5, .24)
    thud(m, h, .62, 1.5)
    m.noise(h, .12, 90, 800, 1., .002, 20)
    for i in range(6):
        m.sweep(h + .05 + i * .04, .1, 620 + i * 130, 1200 + i * 170, .14, 14)
        m.noise(h + .05 + i * .04, .04, 1200, 5200, .34, .001, 50)
    hum(m, h, .6, 72, .3, 26)


def cb_summit(m, h, k):  # 山嶽鎮壓：風壓罩下，山體落地長震
    m.swell(h - .75, .75, 70, 800, .8, 2.3)
    m.sweep(h - .5, .5, 170, 60, .4, .2)
    thud(m, h, .4, 2.)
    m.noise(h, .5, 40, 1500, 1.5, .003, 7)
    hum(m, h + .02, 1.1, 36, .8, 11)
    rubble(m, h + .12, .8, 14, .3)


def cb_fault(m, h, k):  # 大地崩裂：七次錯落岩擊，砂礫滑落
    for i in range(7):
        at = h - .6 + i * .1
        g = 1.3 if i == 6 else .5 + (i * 3 % 4) * .1
        thud(m, at, 1. - (i * 2 % 5) * .1, .9 * g)
        m.noise(at, .13, 130 + i * 18, 2500 - i * 170, .7 * g, .002, 18)
    m.noise(h, .3, 70, 1700, .9, .003, 9)
    m.noise(h + .15, .8, 700, 3600, .3, .1, 3.4)
    rubble(m, h + .1, .8, 16, .24)


def cb_citadel(m, h, k):  # 玄岩壁壘：三段砌築，玉閂扣合
    for i in range(3):
        at = h - .84 + i * .26
        stones(m, at, 4, .045, .42 + i * .1, .8)
        thud(m, at + .16, .9 - i * .1, .5 + i * .12)
    clank(m, h, .8, 1.)
    thud(m, h, .7, 1.1)
    chime(m, h + .01, 880, .3, 1.)
    m.noise(h, .16, 150, 2000, .7, .002, 16)


def cb_veins(m, h, k):  # 地脈吸收：地底流動，沉穩匯入身體
    hum(m, h - 1.1, 1.6, 55, .5, 3.4)
    m.swell(h - 1.05, 1.05, 90, 620, .7, 1.7)
    for i in range(8):
        m.sweep(h - .85 + i * .1, .16, 130 + i * 16, 190 + i * 24, .22, 6)
    m.noise(h, .34, 60, 760, 1., .006, 9)
    thud(m, h, .55, 1.1)
    m.ping(h, [196, 294, 392], .8, .34, 4)
    rubble(m, h - .7, .6, 6, .12)


def cb_pennant(m, h, k):  # 五嶽鎮魂：五聲不同厚度落地，魂音止息
    wail(m, h - .95, .9, .8, .3)
    for i in range(5):
        at = h - .72 + i * .18
        g = (.5, .62, .5, .6, 1.5)[i]
        thud(m, at, (.95, .72, 1.1, .85, .45)[i], 1.1 * g)
        m.noise(at, .14 + (i == 4) * .3, 60 + i * 12, 1300 + (i * 577) % 1100, .8 * g, .003, 16 - (i == 4) * 8)
    bell(m, h + .02, 110, .3, 1.2, 3)
    rubble(m, h + .12, .5, 8, .2)


def cb_sage(m, h, k):  # 不動神山：厚重落定，外力撞上只剩悶聲，山勢推到
    thud(m, h - .95, .5, .8)
    m.swell(h - 1.1, .3, 50, 500, .5, 2)
    for at in (h - .42, h - .24):
        m.noise(at, .07, 90, 480, .7, .003, 28)
        thud(m, at, .85, .4)
    hum(m, h - .9, 1.7, 40, .4, 2)
    stones(m, h - .2, 5, .04, .5, .7)
    thud(m, h, .45, 1.8)
    m.noise(h, .42, 55, 1500, 1.2, .003, 8)
    rubble(m, h + .12, .5, 9, .22)


def cb_sundering(m, h, k):  # 天崩地裂：兩道反向滑音收束，雷裂
    m.sweep(h - .75, .75, 900, 210, .3, .2)
    m.sweep(h - .75, .75, 52, 205, .5, .2)
    rubble(m, h - .6, .55, 9, .2)
    crack(m, h, .55, 1.2, .8)
    thud(m, h, .42, 2.)
    m.noise(h, .6, 50, 3800, 1.5, .002, 7)
    rubble(m, h + .15, .8, 16, .3)


def cb_tridentlift(m, h, k):  # 海戟挑浪：金戟低鳴，水幕上揚
    clang(m, h - .14, 294, .3, .4)
    m.sweep(h - .16, .26, 260, 880, .24, 3)
    m.noise(h, .3, 260, 4600, 1.1, .004, 11)
    thud(m, h, 1.1, .5)
    splashes(m, h + .06, 9, .26)


def cb_ebbaxe(m, h, k):  # 月斧回潮：斧身旋響，水流回吸
    whip(m, h - .2, .2, 380, 2600, .6)
    m.sweep(h - .2, .2, 340, 520, .16, 1)
    cut(m, h, .75, .8, .1)
    m.noise(h, .16, 200, 3600, .9, .003, 15)
    suck(m, h + .07, .26, .5, 1.)
    drip(m, h + .34, 620, .16)


def cb_cinderfangs(m, h, k):  # 焰狼撲咬：狼喉短吼，咬合爆火
    snarl(m, h - .28, .26, 170, 118, .6)
    m.noise(h, .05, 900, 5200, 1., .001, 50)
    clank(m, h, 1.4, .4)
    thud(m, h, 1., .8)
    flame(m, h + .01, .4, 1.3, .6)


def cb_roarcrest(m, h, k):  # 炎獅吼鬃：獅吼向下滑落，厚重氣浪
    snarl(m, h - .24, .62, 150, 58, .6)
    m.sweep(h - .2, .5, 240, 70, .4, 2)
    m.noise(h, .34, 80, 1300, 1.3, .003, 9)
    thud(m, h, .6, 1.5)
    flame(m, h, .4, .8, .3)


def cb_slagcrescent(m, h, k):  # 熔刃橫斷：熱刃擦鳴，熔漿迸濺
    whip(m, h - .17, .16, 600, 3000, .5)
    cut(m, h, .9, .9, .16)
    hiss(m, h + .02, .4, .34)
    m.noise(h, .14, 160, 2600, .9, .002, 17)
    for i in range(5):
        squelch(m, h + .08 + i * .05, 1.1 + i * .1, .16)


def cb_sunspark(m, h, k):  # 日盾彈焰：銅盾蓄鳴，火種彈射
    bell(m, h - .24, 392, .3, .7, 5)
    twang(m, h - .13, 1.2, .4)
    m.sweep(h - .13, .13, 700, 1900, .2, 1)
    m.noise(h, .2, 220, 4200, 1.1, .002, 14)
    thud(m, h, 1., .6)
    m.crackle(h + .04, .35, 12, 1400, 5200, .3)


def cb_furrowtusk(m, h, k):  # 岩牙犁地：蹄音加速，砂土刨掘
    for i, at in enumerate((.3, .2, .12, .06)):
        thud(m, h - at, 1.25, .28 + i * .07)
    m.noise(h - .1, .4, 240, 2300, .7, .09, 7)
    thud(m, h, .85, 1.)
    m.noise(h, .16, 150, 2600, .9, .002, 15)
    rubble(m, h + .06, .36, 10, .3)


def cb_bearstrike(m, h, k):  # 山熊拍地：熊掌落地，砂礫餘震
    gust(m, h - .2, .2, 140, 900, .4)
    thud(m, h, .5, 1.7)
    m.noise(h, .22, 60, 1000, 1.2, .003, 13)
    hum(m, h + .02, .5, 46, .4, 14)
    m.noise(h + .1, .4, 900, 3400, .2, .04, 7)
    rubble(m, h + .1, .36, 7, .18)


def cb_stratamallet(m, h, k):  # 層岩擂錘：石節推移，方錘短震
    for i in range(4):
        m.noise(h - .2 + i * .042, .05, 300 + i * 120, 1900 + i * 300, .4, .002, 34)
    clank(m, h, .55, .6)
    thud(m, h, .7, 1.4)
    stones(m, h, 3, .02, .5, .9)
    m.noise(h, .13, 110, 1700, .9, .002, 18)


def cb_megalithgate(m, h, k):  # 磐盾合嶺：立盾重扣，兩側岩壁擠壓
    thud(m, h - .15, .8, .7)
    clank(m, h - .15, .7, .34)
    creak(m, h - .12, .12, .45, .4)
    for at in (h, h + .014):
        thud(m, at, .62, 1.)
        m.noise(at, .16, 120, 1900, .7, .002, 15)
    creak(m, h + .06, .28, .4, .4)
    rubble(m, h + .1, .34, 8, .22)


# ---- P18 通用怪物與舊名錄（一）----
def wl_cragquake(m, h, k):  # 巨岩震擊：巨岩下墜、落地地鳴，石筍一根根頂起
    m.sweep(h - .42, .42, 320, 70, .5, .6)
    gust(m, h - .42, .42, 180, 900, .5)
    thud(m, h, .42, 1.9)
    m.noise(h, .5, 40, 900, 1.2, .003, 7)
    for i in range(4):
        crack(m, h + .05 + i * .06, .7 - i * .06, .34, .1)
    rubble(m, h + .1, .7, 18, .3)


def wl_clodheave(m, h, k):  # 巨人掀土：土層撕裂、整片翻起、碎土滾落
    creak(m, h - .24, .22, .5, .4)
    m.noise(h - .2, .22, 90, 700, .6, .08, 4)
    thud(m, h, .6, 1.3)
    m.noise(h, .22, 80, 1200, .9, .003, 12)
    rubble(m, h + .06, .34, 12, .28)


def wl_cragmantle(m, h, k):  # 岩甲護體：五層岩塊由低到高隆起，最後扣合
    for i in range(5):
        at = h - .78 + i * .13
        thud(m, at, .55 + i * .08, .4)
        m.noise(at, .12, 120, 900 + i * 160, .34, .01, 14)
    clank(m, h, .6, 1.)
    thud(m, h, .5, 1.3)
    chime(m, h + .05, 523, .16, .8)


def wl_cairnram(m, h, k):  # 石傀擂臂：三節石塊錯動，空心岩撞
    for i in range(3):
        clank(m, h - .17 + i * .05, .5 + i * .1, .22)
    thud(m, h, .7, 1.4)
    m.ping(h, [180, 291, 402], .22, .4, 13)
    m.noise(h, .14, 140, 1500, .8, .002, 20)


def wl_galeclaws(m, h, k):  # 妖風連爪：三段風切接爪擊，一次比一次重
    for i, at in enumerate((h - .36, h - .18, h)):
        g = (.45, .65, 1.15)[i]
        whip(m, at - .1, .12, 700, 4200 + i * 500, .5 * g)
        cut(m, at, .9 - i * .1, .9 * g, .05)
        m.noise(at, .12, 300, 3800, .7 * g, .002, 20)
    gust(m, h, .5, 400, 1800, .3)
    thud(m, h, .9, .8)


def wl_phantompelt(m, h, k):  # 妖狼疾影：低風滑行、獸影撲撞
    gust(m, h - .24, .26, 160, 1300, .6)
    snarl(m, h - .16, .18, 190, 130, .4)
    thud(m, h, .8, 1.2)
    m.noise(h, .16, 200, 2200, .7, .003, 16)


def wl_nightpack(m, h, k):  # 黑風獵殺：狼嚎拉長、掠風逼近、低沉撲擊
    m.sweep(h - .85, .34, 260, 520, .4, .6)
    m.sweep(h - .52, .4, 520, 330, .36, 1.2)
    gust(m, h - .4, .44, 120, 1100, .7)
    snarl(m, h - .1, .22, 150, 90, .6)
    thud(m, h, .5, 1.7)
    cut(m, h, .7, .8, .05)
    gust(m, h + .1, .55, 110, 600, .34)


def wl_galepaw(m, h, k):  # 黑風疾踏：狼足落地、低旋風捲到身前
    thud(m, h - .17, .8, .55)
    gust(m, h - .15, .3, 110, 800, .7)
    thud(m, h, .6, 1.)
    m.noise(h, .24, 90, 900, .85, .004, 11)


def wl_gildedrend(m, h, k):  # 撕裂爪擊：狼吼、撲擊、四道撕裂
    snarl(m, h - .5, .4, 210, 130, .7)
    whip(m, h - .13, .14, 500, 3600, .6)
    thud(m, h, .8, 1.1)
    for i in range(4):
        m.noise(h + i * .035, .1, 900 - i * 90, 5600 - i * 500, .85 - i * .14, .002, 24)
    m.ping(h, [1240, 1870], .3, .14, 9)


def wl_wolfsnap(m, h, k):  # 野狼側咬：喉間短吼、利齒咬合
    snarl(m, h - .2, .18, 240, 150, .6)
    clank(m, h, 1.3, .6)
    m.noise(h, .05, 700, 5200, 1., .001, 60)
    thud(m, h, 1.1, .7)


def wl_ratdash(m, h, k):  # 迅影撲咬：三段碎步、鼠鳴、上下門牙咬合
    for i, at in enumerate((h - .44, h - .31, h - .18)):
        for j in range(3):
            m.noise(at + j * .025, .03, 500, 2800, .22, .002, 70)
    m.sweep(h - .16, .07, 2300, 3100, .24, 5)
    m.sweep(h - .08, .06, 2700, 2100, .2, 5)
    clank(m, h, 1.5, .8)
    m.noise(h, .06, 800, 6000, 1., .001, 50)
    thud(m, h, 1., .8)
    clank(m, h + .05, 1.7, .3)


def wl_jadesling(m, h, k):  # 寶鼠彈玉：觸地一彈、命中一彈，各帶一聲玉鳴
    m.ping(h - .11, [1318, 2637], .2, .3, 15)
    m.noise(h - .11, .03, 900, 5000, .3, .001, 80)
    m.ping(h, [1760, 2640, 3960], .42, .62, 8)
    m.noise(h, .05, 700, 6000, .7, .001, 55)
    thud(m, h, 1.4, .4)
    m.ping(h + .17, [2093], .2, .12, 14)


def wl_jadejet(m, h, k):  # 靈液噴吐：水流噴湧、五聲落點
    m.swell(h - .55, .36, 300, 2400, .55, 1.2)
    hiss(m, h - .5, .4, .2)
    for i in range(5):
        at = h - .24 + i * .06
        drip(m, at, 420 + (i * 173) % 420, .3 + i * .08)
        m.noise(at, .09, 260, 2600, .3 + i * .1, .003, 26)
    squelch(m, h, .9, 1.)
    thud(m, h, .9, .7)
    splashes(m, h + .08, 8, .22)


def wl_silkfilament(m, h, k):  # 靈蟲牽絲：細絲彈出，回抽時音高上揚
    twang(m, h - .2, 1.9, .35)
    m.sweep(h - .18, .16, 700, 1500, .18, 2)
    twang(m, h, 1.5, .95)
    m.noise(h, .05, 900, 5200, .55, .001, 55)
    m.sweep(h + .06, .24, 880, 1900, .22, 5)


def wl_shellroll(m, h, k):  # 硬殼衝撞：滾動節奏越來越急，重撞
    at, gap = h - .62, .1
    while at < h - .02:
        thud(m, at, 1.1, .26)
        clank(m, at, .8, .12)
        at += gap
        gap *= .84
    m.swell(h - .5, .5, 120, 900, .5, 1.6)
    thud(m, h, .55, 1.7)
    clang(m, h, 240, .5, .35)
    rubble(m, h + .06, .4, 10, .22)


def wl_ironstilts(m, h, k):  # 鐵足連點：三記越敲越重
    for i in range(3):
        at = h - .14 + i * .07
        g = (.45, .65, 1.1)[i]
        m.ping(at, [900 + i * 140, 2210 + i * 90], .12, .4 * g, 26)
        m.noise(at, .035, 700, 5600, .9 * g, .001, 70)
    thud(m, h, 1.2, .5)


def wl_ironpulse(m, h, k):  # 玄鐵反震：甲片扣合、接擊、三音回震
    links(m, h - 1.15, 6, .05, .3, .9)
    clang(m, h - .59, 196, .8, .5)
    thud(m, h - .59, .7, .7)
    for i in range(3):
        at = h - .11 + i * .055
        clang(m, at, 294 + i * 73, (.35, .5, 1.)[i], .4)
    thud(m, h, .6, 1.2)
    hum(m, h, .6, 98, .3, 7)


def wl_obsidianscutum(m, h, k):  # 玄甲飛稜：甲殼張開，三聲脆響
    clank(m, h - .22, .7, .3)
    for i in range(3):
        at = h - .05 + i * .025
        m.ping(at, [1480 + i * 210, 3100 + i * 170], .16, .42, 18)
        m.noise(at, .04, 1100, 6400, .6 + i * .15, .001, 60)
    cut(m, h, 1.1, .5, .08)


def wl_pincerlock(m, h, k):  # 鉗甲反擊：雙鉗扣盾、撞甲、撲出交剪
    clank(m, h - 1.05, .6, .4)
    clank(m, h - .97, .7, .4)
    thud(m, h - .64, .6, .9)
    clang(m, h - .64, 170, .5, .3)
    whip(m, h - .24, .2, 200, 1700, .5)
    clank(m, h - .035, .8, .6)
    clank(m, h, .55, 1.2)
    crack(m, h, .7, .8, .1)
    thud(m, h, .55, 1.3)


def wl_cragclamp(m, h, k):  # 岩鉗夾擊：砂礫摩擦、蟹鉗重扣
    m.crackle(h - .22, .18, 16, 400, 2600, .22)
    creak(m, h - .16, .14, .7, .3)
    clank(m, h, .7, 1.1)
    thud(m, h, .75, 1.)
    rubble(m, h + .04, .24, 7, .18)


def wl_echomaze(m, h, k):  # 回音擾亂：高頻回聲一聲聲靠近並降調
    for i in range(5):
        at = h - .56 + i * .12
        m.sweep(at, .1, 3000 - i * 330, 2300 - i * 290, .16 + i * .04, 5)
    m.sweep(h, .5, 1500, 430, .6, 4)
    m.noise(h, .16, 500, 3600, .75, .002, 16)
    thud(m, h, 1., .6)
    for i in range(4):
        m.sweep(h + .16 + i * .13, .1, 1250 - i * 170, 800 - i * 110, .22 - i * .04, 5)


def wl_cavefold(m, h, k):  # 蝠翼剪風：皮翼兩拍、短促風切
    flap(m, h - .22, .9, .5)
    flap(m, h - .1, 1.1, .6)
    cut(m, h - .03, 1.2, .45, .02)
    cut(m, h, .95, 1., .03)
    m.noise(h, .12, 500, 4200, .7, .002, 22)


def wl_marrowtide(m, h, k):  # 深淵吸髓：雙牙刺入、髓液被抽走、心跳漸弱
    m.swell(h - .55, .5, 60, 420, .5, 1.8)
    for at in (h - .03, h):
        m.noise(at, .05, 900, 6000, .85, .001, 55)
    squelch(m, h, .7, .9)
    thud(m, h, .6, 1.1)
    suck(m, h + .06, .52, .5, .7)
    for i in range(3):
        heart(m, h + .14 + i * .2, .9, .4 - i * .11)


def wl_abyssshriek(m, h, k):  # 深蝠尖嘯：短促蝠鳴、洞窟回音
    m.sweep(h - .2, .19, 1300, 2500, .32, 1.4)
    m.sweep(h - .02, .22, 2600, 1100, .55, 6)
    m.noise(h, .12, 600, 4600, .8, .002, 20)
    thud(m, h, .8, .6)
    m.sweep(h + .14, .14, 1700, 900, .18, 7)
    m.sweep(h + .27, .12, 1400, 760, .09, 7)


def wl_roughchop(m, h, k):  # 兇狠劈砍：厚刃破風、金屬重擊
    whip(m, h - .2, .2, 180, 1900, .75)
    cut(m, h, .6, 1.2, .16)
    clang(m, h, 233, .6, .5)
    thud(m, h, .6, 1.4)
    rubble(m, h + .08, .3, 7, .14)


def wl_banditpommel(m, h, k):  # 山賊柄撞：銅環輕晃、鈍擊
    for i in range(3):
        m.ping(h - .22 + i * .055, [1900 + i * 160], .08, .14, 30)
    thud(m, h, .95, 1.3)
    m.ping(h, [620, 1410], .2, .34, 16)
    m.noise(h, .06, 200, 2200, .8, .001, 40)


def wl_hexstone(m, h, k):  # 妖氣飛石：低弦托起、四次岩擊
    hum(m, h - .95, .85, 73, .5, 5)
    m.sweep(h - .8, .5, 110, 220, .3, 1)
    for i in range(4):
        at = h - .36 + i * .12
        g = (.5, .6, .55, 1.4)[i]
        thud(m, at, .95 - i * .12, g)
        m.noise(at, .13, 160, 2400 - i * 250, .7 * g, .002, 18)
    rubble(m, h + .08, .5, 13, .24)


def wl_wildwisp(m, h, k):  # 野妖戲火：妖氣嘶響、連串火星
    hiss(m, h - .25, .24, .3)
    m.sweep(h - .2, .14, 420, 700, .22, 2)
    for i in range(5):
        at = h - .02 + i * .02
        m.ping(at, [1150 + (i * 370) % 900], .1, .2, 24)
        m.noise(at, .04, 800, 5400, .4, .001, 50)
    flame(m, h, .3, 1.2, .5)
    thud(m, h, 1., .8)


def wl_breachbolt(m, h, k):  # 破城弩矢：棘輪上弦、重弦擊發、磚牆崩落
    for i in range(6):
        m.noise(h - .88 + i * .07, .025, 900, 4200, .34, .001, 90)
        m.ping(h - .88 + i * .07, [760 + i * 55], .05, .12, 50)
    twang(m, h - .2, .5, .9)
    whip(m, h - .19, .15, 400, 2600, .4)
    thud(m, h - .055, .7, .7)
    thud(m, h, .5, 1.8)
    m.noise(h, .3, 90, 2600, 1.1, .002, 10)
    stones(m, h + .08, 9, .05, .3, .8)


def wl_rackbolt(m, h, k):  # 勁弩機發：卡榫、放弦、弩矢釘入
    for i in range(3):
        m.noise(h - .25 + i * .035, .02, 900, 4200, .3, .001, 90)
    twang(m, h - .12, .7, .6)
    thud(m, h, .9, 1.2)
    m.noise(h, .07, 300, 3400, 1., .001, 38)
    creak(m, h + .04, .12, 1.2, .16)


def wl_duskstep(m, h, k):  # 暗影突襲：人影隱去、背後睜眼、一刺回身
    m.sweep(h - .9, .45, 480, 90, .3, 2)
    gust(m, h - .85, .4, 200, 1500, .35)
    m.sweep(h - .4, .3, 95, 190, .4, .8)
    whip(m, h - .1, .1, 900, 5200, .5)
    cut(m, h, 1.15, 1.2, .3)
    m.ping(h, [2093, 3140], .4, .24, 7)
    thud(m, h, .9, .8)
    gust(m, h + .1, .4, 300, 1700, .22)


def wl_umbraflip(m, h, k):  # 影殺擲匕：刃身三轉、短促入肉
    for i in range(4):
        whip(m, h - .22 + i * .052, .05, 900, 4600, .24)
    cut(m, h, 1.4, .8, .1)
    m.noise(h, .05, 400, 4200, .9, .001, 50)
    thud(m, h, 1.3, .6)
    m.ping(h + .02, [2640], .22, .12, 12)


def wl_eclipseedge(m, h, k):  # 影蝕刃：弧刃長鳴、暗影倒吸、金刃回鳴
    m.sweep(h - .8, .42, 620, 1240, .22, .8)
    whip(m, h - .8, .42, 500, 3000, .3)
    suck(m, h - .3, .3, .8, .7)
    cut(m, h, .8, 1.2, .3)
    clang(m, h, 311, .5, .7)
    thud(m, h, .5, 1.4)
    m.ping(h + .04, [933, 1397], .6, .18, 5)


def wl_gloamshear(m, h, k):  # 暗影剪殺：兩刃錯響後合剪
    cut(m, h - .06, 1.5, .4, .06)
    cut(m, h - .02, 1.2, .5, .06)
    m.ping(h, [1720, 2580, 3650], .24, .5, 14)
    m.noise(h, .06, 1000, 7000, 1., .001, 45)
    thud(m, h, 1.1, .5)


def wl_mistarch(m, h, k):  # 穿雲箭：弓弦、遠去、破雲而下
    twang(m, h - .78, .9, .8)
    whip(m, h - .76, .28, 900, 4200, .35)
    gust(m, h - .5, .3, 260, 1200, .26)
    m.sweep(h - .26, .26, 2600, 700, .4, .8)
    whip(m, h - .24, .24, 500, 5000, .6)
    thud(m, h, .75, 1.4)
    m.noise(h, .14, 260, 3600, 1., .002, 18)
    gust(m, h + .05, .5, 240, 1500, .3)


def wl_loftarrows(m, h, k):  # 流寇拋射：兩聲弦振、兩記落點
    twang(m, h - .25, 1.1, .4)
    twang(m, h - .19, 1.3, .4)
    m.noise(h - .07, .05, 400, 3600, .55, .001, 45)
    thud(m, h - .07, 1.3, .4)
    m.noise(h, .06, 400, 4200, 1., .001, 40)
    thud(m, h, 1.05, .9)


def wl_fogthorn(m, h, k):  # 霧隱毒箭：濃霧流動、悶弦、毒液鼓泡
    gust(m, h - 1., .8, 160, 900, .4)
    twang(m, h - .34, .8, .45)
    whip(m, h - .3, .28, 500, 2600, .3)
    m.noise(h, .08, 300, 3600, .9, .001, 32)
    thud(m, h, .95, 1.)
    squelch(m, h, 1.1, .7)
    for i in range(6):
        drip(m, h + .12 + i * .085, 300 + (i * 137) % 260, .2)
    hiss(m, h + .06, .5, .16)


def wl_fogfletch(m, h, k):  # 霧中一矢：霧氣輕嘶、短弦、白羽掠出
    hiss(m, h - .25, .16, .2)
    twang(m, h - .13, 1.2, .5)
    whip(m, h - .12, .12, 900, 5000, .4)
    m.noise(h, .06, 500, 4800, 1., .001, 42)
    thud(m, h, 1.2, .7)


def wl_firegather(m, h, k):  # 聚火術：八縷火苗聚攏、呼嘯投出、爆破
    for i in range(8):
        flame(m, h - 1.1 + i * .075, .16, .8 + i * .08, .16)
    m.swell(h - .8, .5, 160, 1100, .45, 1.6)
    whip(m, h - .28, .27, 240, 1800, .55)
    thud(m, h, .42, 1.8)
    m.noise(h, .4, 70, 2800, 1.2, .003, 8)
    flame(m, h + .02, .6, .7, .7)
    m.crackle(h + .1, .5, 18, 900, 5200, .18)


def wl_wickflick(m, h, k):  # 火靈彈燼：細焰升調、火星碎響
    m.sweep(h - .25, .22, 380, 1150, .26, 1.2)
    flame(m, h - .2, .2, 1.4, .3)
    m.noise(h, .16, 260, 4200, .95, .002, 17)
    thud(m, h, 1., .8)
    m.crackle(h + .02, .3, 14, 1400, 6200, .24)


def wl_shieldbash(m, h, k):  # 盾擊：腳步加速、厚盾悶撞、低鳴留在腳下
    thud(m, h - .34, 1., .3)
    thud(m, h - .2, .95, .36)
    m.swell(h - .3, .3, 110, 900, .5, 1.6)
    thud(m, h, .46, 1.8)
    clang(m, h, 147, .9, .8)
    m.noise(h, .16, 120, 1900, .9, .002, 16)
    hum(m, h + .15, .7, 62, .4, 3)


def wl_pauldrush(m, h, k):  # 重甲迎撞：甲片收緊、厚金屬悶震
    links(m, h - .22, 4, .04, .24, 1.1)
    thud(m, h, .7, 1.4)
    clang(m, h, 185, .6, .35)
    m.noise(h, .1, 180, 2600, .8, .001, 28)
    m.crackle(h + .02, .18, 8, 1800, 6400, .16)


def wl_hexrelic(m, h, k):  # 亡骨詛咒：陰沉低語、碎骨一片片扣上手臂
    m.swell(h - 1.1, .8, 180, 620, .4, 1.2)
    wail(m, h - 1., .7, .5, .28)
    for i in range(8):
        clank(m, h - .3 + i * .038, 1.1 + (i % 3) * .14, .22 + i * .04)
    clank(m, h, .8, .9)
    thud(m, h, .5, 1.4)
    m.sweep(h, .6, 150, 52, .5, 3)
    hum(m, h + .1, .7, 58, .34, 4)


def wl_ossuaryspark(m, h, k):  # 骨杖引靈：骨杖叩響、雙音幽鳴
    clank(m, h - .24, 1.2, .4)
    m.sweep(h - .16, .16, 330, 620, .24, 1.5)
    m.ping(h, [622, 880, 1320], .5, .42, 6)
    m.noise(h, .12, 280, 3000, .85, .002, 20)
    thud(m, h, .85, .9)


def wl_bonedusk(m, h, k):  # 亡骨斬：骨節一段段接上、長劍斬裂
    for i in range(7):
        clank(m, h - .74 + i * .07, 1. + i * .06, .3)
    whip(m, h - .16, .16, 260, 2400, .65)
    cut(m, h, .75, .9, .06)
    crack(m, h, .8, 1.1, .16)
    thud(m, h, .6, 1.4)
    rattle(m, h + .1, 7, .055, 1.2, .24, .9)


def wl_ribshiv(m, h, k):  # 骸兵突刺：骨節磕動、骨刃刺入
    clank(m, h - .2, 1.3, .3)
    clank(m, h - .14, 1.45, .3)
    crack(m, h, 1.3, .7, .05)
    m.noise(h, .05, 700, 5200, 1., .001, 50)
    thud(m, h, 1.2, .8)


def th_ghostwick(m, h, k):  # 冥火箭：幽笛升高又墜下、冷焰嘶鳴
    m.sweep(h - 1., .5, 300, 720, .3, 1.)
    wail(m, h - .6, .6, 1.2, .34)
    whip(m, h - .22, .2, 3200, 500, .5)
    m.noise(h, .3, 500, 5200, 1.1, .003, 9)
    thud(m, h, .7, 1.2)
    flame(m, h + .05, .6, 1.5, .45)


def th_spectralbow(m, h, k):  # 魂弓骨矢：骨弓呻吟、幽冷箭嘯
    creak(m, h - .25, .13, 1.3, .4)
    twang(m, h - .12, 1.1, .5)
    m.sweep(h - .12, .14, 1500, 700, .3, 3)
    clank(m, h, 1.3, .7)
    m.noise(h, .1, 500, 5000, .9, .001, 26)
    wail(m, h + .02, .25, 1.5, .22)


def th_hellmaw(m, h, k):  # 煉獄撕咬：低吼張顎、利齒咬合、火舌撕扯
    snarl(m, h - .7, .55, 120, 210, .5)
    flame(m, h - .6, .5, .7, .3)
    clank(m, h - .02, .6, .7)
    thud(m, h, .45, 1.9)
    crack(m, h, .7, 1., .12)
    m.noise(h + .06, .24, 200, 3600, .8, .02, 9)
    flame(m, h + .1, .45, .8, .5)


def th_hellbrand(m, h, k):  # 獄犬焰足：三記爪步燃起、最後一踏爆燃
    for i in range(3):
        thud(m, h - .24 + i * .075, 1.2 - i * .1, .3 + i * .05)
        flame(m, h - .23 + i * .075, .1, 1.3, .2)
    thud(m, h, .65, 1.4)
    m.noise(h, .16, 160, 3200, .9, .002, 17)
    flame(m, h + .02, .3, .9, .4)


def th_frostprison(m, h, k):  # 冰魂禁錮：六根冰柱依序落下、合攏結霜
    for i in range(6):
        m.ping(h - .36 + i * .072, [1175 + i * 130, 2400 + i * 180], .2, .3, 18)
        crack(m, h - .36 + i * .072, 1.5, .3, .04)
    thud(m, h, .7, 1.4)
    m.noise(h, .22, 900, 7000, 1., .001, 14)
    m.ping(h, [784, 1568, 2637], .8, .5, 5)
    m.crackle(h + .1, .5, 16, 2600, 8200, .2)


def th_rimebloom(m, h, k):  # 寒晶綻雪：冰枝生長、六音晶響
    m.crackle(h - .24, .24, 14, 2800, 8000, .2)
    for i in range(6):
        m.ping(h + i * .014, [1319 * 1.122 ** i], .3, .22, 12)
    m.noise(h, .12, 1200, 7600, 1., .001, 24)
    thud(m, h, 1.2, .8)


def th_prismfan(m, h, k):  # 幻矢散射：弓弦、鏡面碎開、七支箭分奏
    twang(m, h - .62, 1., .45)
    m.noise(h - .36, .22, 2200, 9000, .6, .001, 14)
    m.ping(h - .36, [1760, 2640, 3520], .4, .35, 9)
    for i, o in enumerate((0, .03, .03, .06, .06, .09, .09)):
        m.noise(h - o, .07, 600, 5200, .5 + .5 * (o == 0), .001, 38)
        m.ping(h - o, [880 * 1.09 ** i], .16, .16, 18)
    thud(m, h, .85, 1.1)


def th_miragefletch(m, h, k):  # 幻影疊射：弦聲三疊、合為一矢
    for i in range(3):
        twang(m, h - .25 + i * .03, 1.4 - i * .16, .28)
    whip(m, h - .13, .13, 1000, 5200, .4)
    m.noise(h, .07, 500, 5200, 1., .001, 36)
    m.ping(h, [1175, 1760], .3, .3, 10)
    thud(m, h, 1.1, .8)


def th_bonerise(m, h, k):  # 冥骨復起：散骨逐節接上、魂火點燃、還魂長音
    for i in range(11):
        clank(m, h - 1. + i * .075, .9 + (i % 4) * .14, .2 + i * .02)
    m.swell(h - .9, .88, 120, 800, .5, 1.8)
    thud(m, h, .5, 1.6)
    clank(m, h, .7, .7)
    flame(m, h + .01, .6, 1.3, .5)
    wail(m, h + .02, .8, .8, .5)
    hum(m, h, .9, 73, .4, 3)


def th_gravegrasp(m, h, k):  # 冥骨探爪：破土、五指逐節扣住
    m.noise(h - .25, .14, 90, 1100, .5, .02, 12)
    for i in range(5):
        clank(m, h - .11 + i * .024, 1.3 - i * .06, .2 + i * .05)
    clank(m, h, .85, .8)
    thud(m, h, .7, 1.2)
    m.noise(h, .1, 200, 2600, .7, .002, 24)


def th_starpuncture(m, h, k):  # 星芒破：星點聚音、一劍貫穿、八方碎星
    for i in range(9):
        m.ping(h - .95 + i * .08, [880 * 1.122 ** i], .25, .14 + i * .012, 11)
    whip(m, h - .17, .17, 900, 5200, .55)
    cut(m, h, 1.25, 1., .16)
    thud(m, h, .8, 1.3)
    for i in range(8):
        m.ping(h + .02 + i * .022, [2637 / 1.08 ** i], .4, .18, 9)


def th_asterfoil(m, h, k):  # 星芒點劍：七顆星輕響、清亮刺擊
    for i in range(6):
        m.ping(h - .22 + i * .035, [1047 * 1.122 ** i], .18, .16, 16)
    cut(m, h, 1.45, .8, .1)
    m.ping(h, [2093, 3136], .4, .32, 8)
    thud(m, h, 1.2, .7)


def th_starkoi(m, h, k):  # 星界轉化：星點流動、和音緩緩填滿
    for i in range(12):
        m.ping(h - 1.15 + i * .095, [523 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + i // 5)], .5, .16, 6)
    m.swell(h - 1., 1., 500, 3600, .22, 1.4)
    m.ping(h, [523, 659, 784, 1047], 1.1, .6, 3)
    m.noise(h, .2, 1800, 7000, .3, .01, 12)
    hum(m, h, .9, 131, .4, 2.6)


def th_orbitrune(m, h, k):  # 星軌流光：環繞星音、流光滑落
    m.ping(h - .2, [1175, 1760], .2, .2, 9)
    m.sweep(h - .18, .2, 1900, 780, .28, 2)
    m.ping(h, [784, 1175, 1976], .5, .45, 7)
    m.noise(h, .13, 500, 4800, .8, .002, 20)
    thud(m, h, 1., .8)


def th_moonhunt(m, h, k):  # 夜幕獵場：暮風垂落、遠獸低應、獵牙合圍
    gust(m, h - 1.35, 1.1, 90, 700, .5)
    for i in range(3):
        m.sweep(h - .85 + i * .24, .3, 230 + i * 40, 320 + i * 30, .22, 2.)
    snarl(m, h - .3, .3, 110, 70, .4)
    thud(m, h, .4, 1.8)
    m.ping(h, [196, 294, 466], .9, .5, 4)
    m.noise(h, .3, 80, 1200, .8, .004, 9)
    hum(m, h, .9, 55, .5, 3)


def th_duskprong(m, h, k):  # 夜叉破月：夜風低哨、三股戟鳴
    m.sweep(h - .25, .2, 420, 300, .28, 2)
    whip(m, h - .13, .13, 500, 3200, .5)
    for i in range(3):
        clang(m, h + i * .012, 440 + i * 110, .3, .35)
    m.noise(h, .08, 500, 5200, .9, .001, 34)
    thud(m, h, .85, 1.)


def th_veilriposte(m, h, k):  # 無影反劍：空鞘扣響、格住來擊、短促拔劍反刺
    clank(m, h - 1.05, .9, .35)
    clang(m, h - .66, 330, .5, .8)
    thud(m, h - .66, .8, .8)
    m.swell(h - .4, .32, 1500, 5200, .22, 2.4)
    whip(m, h - .09, .09, 1600, 7000, .55)
    cut(m, h, 1.2, 1.1, .1)
    m.noise(h + .04, .12, 900, 6200, .6, .001, 20)
    thud(m, h, .85, 1.1)


def th_inkretinue(m, h, k):  # 墨影御劍：三劍錯落破空、幽遠回鳴
    for i in range(3):
        whip(m, h - .13 + i * .045, .1, 900, 4600, .38)
        cut(m, h - .03 + i * .045, 1.2 - i * .12, .55, .06)
    thud(m, h, .95, .9)
    m.noise(h, .1, 400, 4200, .8, .001, 26)
    m.ping(h + .05, [587, 880], .4, .22, 8)


def th_inkblight(m, h, k):  # 黑暗侵蝕：墨潮漫地、滲入、暗脈搏動
    m.swell(h - .9, .86, 70, 620, .7, 1.2)
    for i in range(6):
        m.sweep(h - .75 + i * .12, .1, 260 - i * 14, 420 - i * 20, .2, 12)
    thud(m, h, .42, 1.6)
    m.noise(h, .3, 90, 1300, .9, .006, 9)
    for i in range(2):
        beat(m, h + .22 + i * .34, .7, .5)
    hum(m, h, .8, 49, .4, 3)


def th_eclipsemote(m, h, k):  # 黑曜吞光：倒吸氣流、低沉法鐘
    m.swell(h - .25, .24, 500, 5600, .5, 2.6)
    m.sweep(h - .1, .1, 700, 180, .3, 3)
    m.ping(h, [220, 331, 554], .5, .6, 6)
    m.noise(h, .14, 160, 2600, .8, .002, 19)
    thud(m, h, .7, 1.1)


def th_specterfall(m, h, k):  # 鬼影絕殺：左右兩次殘響、上方落刺
    for at, s in ((h - .42, 1.25), (h - .28, 1.05)):
        whip(m, at - .1, .1, 900, 4200, .4)
        cut(m, at, s, .6, .06)
        wail(m, at, .22, 1.4, .2)
    whip(m, h - .1, .1, 5200, 700, .55)
    cut(m, h, .8, 1., .08)
    thud(m, h, .5, 1.6)
    m.noise(h, .2, 200, 3600, .8, .002, 15)


def th_wraithstiletto(m, h, k):  # 鬼影折步：兩步移形、背刺收刃
    m.noise(h - .23, .07, 500, 2600, .3, .01, 24)
    m.noise(h - .145, .07, 700, 3400, .34, .01, 24)
    whip(m, h - .08, .08, 1800, 6800, .45)
    cut(m, h, 1.5, .8, .04)
    thud(m, h, 1.2, .8)
    wail(m, h + .03, .22, 1.7, .16)


def th_emberkin(m, h, k):  # 火靈召來：三顆火種脹裂、三聲鳴叫
    for i in range(3):
        at = h - .5 + i * .22
        crack(m, at, 1.1 + i * .1, .5, .06)
        flame(m, at, .22, 1.1 + i * .15, .4)
        m.sweep(at + .03, .14, 620 + i * 160, 980 + i * 220, .26, 6)
    thud(m, h, .6, 1.4)
    m.noise(h, .3, 120, 3000, .9, .004, 9)
    flame(m, h + .02, .6, .8, .5)


def th_regalspear(m, h, k):  # 炎君擲槍：火勢聚攏、長槍直落鏗震
    flame(m, h - .25, .16, 1., .35)
    whip(m, h - .13, .13, 3600, 420, .5)
    clang(m, h, 294, .5, .6)
    m.noise(h, .14, 200, 4200, .9, .001, 20)
    thud(m, h, .7, 1.2)
    flame(m, h + .03, .28, 1., .35)


def th_blazecleave(m, h, k):  # 狂焰斬：猛踏、火刃破風、爆燃
    thud(m, h - .56, .6, .6)
    flame(m, h - .5, .4, .8, .35)
    whip(m, h - .16, .16, 220, 2600, .7)
    cut(m, h, .62, 1.1, .1)
    thud(m, h, .42, 1.7)
    m.noise(h, .34, 90, 3400, 1.1, .002, 9)
    m.crackle(h + .1, .5, 20, 1200, 5600, .2)


def th_cinderfalchion(m, h, k):  # 狂焰撩刀：拔刀摩擦、烈焰上揚
    m.noise(h - .24, .16, 1800, 6200, .3, .04, 8)
    whip(m, h - .14, .16, 400, 3400, .5)
    cut(m, h, .95, .8, .07)
    m.sweep(h, .24, 260, 620, .22, 5)
    flame(m, h, .3, 1.2, .5)
    thud(m, h, .9, .9)


def th_infernosiege(m, h, k):  # 煉獄焚城：戰鼓、三樓起火、城樓崩落
    for i in range(3):
        thud(m, h - .95 + i * .24, .45, .6)
        flame(m, h - .93 + i * .24, .4, .8 + i * .1, .3)
    creak(m, h - .3, .26, .4, .4)
    thud(m, h, .32, 2.)
    m.noise(h, .6, 40, 1500, 1.3, .004, 6)
    rubble(m, h + .04, .7, 22, .36)
    flame(m, h + .1, .7, .6, .5)


def th_brimring(m, h, k):  # 獄焰飛輪：輪刃旋鳴、火星爆響
    for i in range(7):
        m.noise(h - .24 + i * .034, .03, 1400 + i * 160, 5200, .24 + i * .02, .004, 30)
    clang(m, h, 520, .3, .5)
    m.noise(h, .16, 900, 6800, 1., .001, 18)
    m.crackle(h + .02, .26, 16, 2200, 7400, .24)
    thud(m, h, .95, .9)


def th_magmafist(m, h, k):  # 熔核重擊：熔池翻湧、巨拳橫擊、焦灼
    for i in range(6):
        m.sweep(h - .85 + i * .1, .12, 110 + i * 12, 190 + i * 14, .3, 10)
    m.swell(h - .4, .38, 60, 700, .7, 2)
    thud(m, h, .34, 2.1)
    crack(m, h, .5, .9, .14)
    m.noise(h, .42, 60, 2200, 1.2, .003, 8)
    hiss(m, h + .14, .5, .22)


def th_calderafall(m, h, k):  # 熔岩墜拳：沉重破風、熔岩爆裂
    m.sweep(h - .18, .18, 340, 90, .4, 2)
    gust(m, h - .2, .2, 120, 900, .5)
    thud(m, h, .48, 1.6)
    m.noise(h, .22, 80, 2000, 1., .002, 13)
    hiss(m, h + .06, .22, .18)


def th_mountainseal(m, h, k):  # 磐石鎮壓：山石磨動、巨印落地、沉鐘
    creak(m, h - .9, .5, .35, .4)
    m.noise(h - .8, .5, 60, 420, .5, .1, 3)
    m.sweep(h - .2, .2, 190, 60, .5, 1.5)
    thud(m, h, .28, 2.2)
    bell(m, h, 98, .7, .9, 3)
    m.noise(h, .4, 40, 1100, 1.1, .003, 8)
    rubble(m, h + .06, .5, 14, .28)


def th_bastionslab(m, h, k):  # 石衛推壁：岩板升起刮擦、沉重盾撞
    m.noise(h - .25, .14, 140, 1500, .5, .02, 9)
    creak(m, h - .16, .14, .6, .3)
    thud(m, h, .5, 1.6)
    m.noise(h, .16, 90, 1500, .9, .002, 17)
    m.ping(h, [147, 233], .25, .3, 12)
    rubble(m, h + .04, .24, 8, .24)


def th_riftverdict(m, h, k):  # 虛空處決：真空抽離、雙刃剪合、裂隙斷響
    m.swell(h - 1., .9, 200, 4200, .4, 2.4)
    m.sweep(h - .6, .58, 420, 60, .35, .8)
    whip(m, h - .1, .1, 700, 5600, .6)
    cut(m, h - .012, 1., .8, .08)
    cut(m, h + .006, .74, .9, .1)
    thud(m, h, .4, 1.7)
    m.noise(h, .24, 120, 4200, 1., .001, 13)
    m.ping(h, [139, 208, 311], .8, .4, 5)


def th_riftcleaver(m, h, k):  # 虛空斷刑：空間撕開、巨斧劈落
    m.noise(h - .25, .12, 900, 5200, .4, .02, 14)
    m.sweep(h - .13, .13, 520, 130, .3, 2)
    cut(m, h, .66, .9, .06)
    thud(m, h, .52, 1.5)
    m.noise(h, .14, 160, 3000, .9, .001, 19)
    m.ping(h, [165, 262], .35, .3, 9)


def th_soulcircuit(m, h, k):  # 追魂雷鏈：鏈節甩出、三次折轉、扣足
    for i in range(4):
        at = h - .62 + i * .155
        buzz(m, at, .12, 1.1 + i * .08, .36)
        links(m, at, 4, .03, .26, 1.2)
    clang(m, h, 392, .3, .5)
    m.noise(h, .16, 400, 6400, 1.1, .001, 18)
    thud(m, h, .75, 1.2)
    buzz(m, h + .06, .5, 1., .28)


def th_seekarc(m, h, k):  # 追雷鎖跡：三聲標記、短促落雷
    for i in range(3):
        m.ping(h - .23 + i * .035, [1245 * 1.19 ** i], .06, .26, 30)
    buzz(m, h - .13, .12, 1.4, .34)
    m.noise(h, .14, 500, 7200, 1.2, .001, 20)
    thud(m, h, .9, 1.)


def th_stormcell(m, h, k):  # 九霄雷獄：九次電擊遞升、鎖籠轟鳴
    for i in range(9):
        m.noise(h - .64 + i * .07, .08, 500 + i * 60, 6800, .34 + i * .04, .001, 28)
        thud(m, h - .64 + i * .07, 1.1 - i * .04, .22 + i * .03)
    crack(m, h, .5, 1.3, .3)
    thud(m, h, .34, 2.)
    m.noise(h, .5, 50, 5200, 1.2, .001, 7)
    buzz(m, h + .1, .7, .8, .34)


def th_stormauger(m, h, k):  # 雷王貫鋒：電流蓄勢、劍尖震爆
    buzz(m, h - .25, .22, 1.2, .4)
    m.sweep(h - .16, .16, 300, 1300, .24, 2)
    whip(m, h - .12, .12, 700, 5600, .45)
    clang(m, h, 349, .3, .5)
    m.noise(h, .16, 300, 6400, 1.1, .001, 18)
    thud(m, h, .75, 1.2)


def th_voltwhip(m, h, k):  # 雷尾掃蕩：電荷蓄積、長尾鞭響、電弧
    m.swell(h - .75, .55, 900, 5200, .26, 2)
    buzz(m, h - .6, .4, .8, .24)
    whip(m, h - .22, .22, 260, 3200, .7)
    m.noise(h, .05, 900, 7600, 1.3, .001, 50)
    thud(m, h, .6, 1.5)
    buzz(m, h + .04, .3, 1.2, .4)
    m.noise(h, .24, 120, 2400, .7, .003, 13)


def th_voltlick(m, h, k):  # 雷蜥吐信：細嘶吐信、雙脈電擊
    hiss(m, h - .24, .16, .3)
    m.sweep(h - .14, .14, 380, 900, .22, 4)
    m.noise(h, .06, 700, 7200, 1.1, .001, 40)
    m.noise(h + .07, .06, 700, 7200, .7, .001, 40)
    buzz(m, h, .22, 1.5, .36)
    thud(m, h, 1.2, .7)


def th_skydecree(m, h, k):  # 天律雷罰：天門開啟、法磬、主雷與遠雷
    creak(m, h - 1.1, .4, .4, .3)
    m.ping(h - .7, [392, 588, 988], .9, .4, 3.4)
    for i in range(4):
        m.noise(h - .34 + i * .08, .07, 500, 6400, .4, .001, 30)
    crack(m, h, .42, 1.5, .4)
    thud(m, h, .3, 2.2)
    m.noise(h, .7, 45, 6000, 1.3, .001, 5.5)
    m.noise(h + .3, .5, 40, 320, .5, .08, 4)


def th_verdictscale(m, h, k):  # 雷律裁決：秤鈴輕碰、清脆雷裂
    m.ping(h - .23, [1568, 2349], .25, .26, 12)
    m.ping(h - .12, [1319, 1976], .25, .26, 12)
    m.noise(h, .16, 700, 7400, 1.2, .001, 17)
    crack(m, h, 1.1, .8, .1)
    thud(m, h, .8, 1.1)


def th_jadebastion(m, h, k):  # 靈晶壁壘：玉石升階、晶體共鳴
    for i in range(9):
        at = h - 1. + i * .1
        m.ping(at, [523 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + i // 5), 1580 + i * 90], .35, .22, 9)
        thud(m, at, .9, .2)
    chime(m, h, 784, .7, 1.1)
    m.ping(h, [392, 784, 1175], 1., .55, 3.4)
    thud(m, h, .6, 1.1)


def th_jadeward(m, h, k):  # 靈石鳴陣：三聲玉磬、青光共鳴
    for i in range(3):
        m.ping(h - .22 + i * .04, [988 * 1.26 ** i], .2, .24, 13)
    m.sweep(h - .07, .09, 700, 1700, .22, 3)
    m.ping(h, [988, 1480, 2217], .55, .55, 6)
    m.noise(h, .1, 600, 5200, .7, .001, 26)
    thud(m, h, 1., .8)


def th_zephyrwheel(m, h, k):  # 疾風迴刃：旋切而出、斬中、繞弧歸刃
    for i in range(8):
        m.noise(h - .4 + i * .05, .045, 700 + i * 90, 4200, .24 + i * .03, .008, 22)
    cut(m, h, 1.05, .9, .08)
    gust(m, h, .4, 400, 2600, .5)
    thud(m, h, .85, 1.1)
    for i in range(6):
        m.noise(h + .1 + i * .055, .045, 900, 3800, .26 - i * .025, .008, 22)
    clank(m, h + .47, 1.3, .35)


def th_galepleat(m, h, k):  # 風扇捲雲：扇骨急開、三重風浪
    for i in range(7):
        m.noise(h - .25 + i * .012, .014, 1600, 5600, .3, .001, 60)
    for i in range(3):
        gust(m, h - .12 + i * .06, .24, 300 + i * 90, 2200, .4)
    m.noise(h, .16, 260, 2800, 1., .003, 16)
    thud(m, h, .95, .8)


def ov_hoofquake(m, h, k):  # 山靈震地：蹄落地裂、裂波推進、碎石回彈
    thud(m, h - .3, .7, .8)
    rubble(m, h - .27, .26, 9, .3)
    m.noise(h - .27, .27, 70, 700, .4, .05, 3)
    thud(m, h, .5, 1.9)
    crack(m, h, .7, .9, .2)
    rubble(m, h + .06, .7, 18, .5)


def ov_antlerrush(m, h, k):  # 靈角衝鋒：刨地、角鳴、突進撞擊
    m.noise(h - .72, .12, 300, 2600, .3, .01, 16)
    m.noise(h - .55, .12, 300, 2600, .35, .01, 16)
    m.ping(h - .46, [587, 1174, 1760], .5, .3, 7)
    for i in range(5):
        thud(m, h - .3 + i * .055, 1.3, .2 + i * .05)
    whip(m, h - .2, .2, 300, 2400, .5)
    clang(m, h, 780, .5, .3)
    thud(m, h, .6, 1.7)
    m.noise(h, .16, 300, 4800, .9, .001, 20)


def ov_peakward(m, h, k):  # 護山靈障：玉磬相和、山體升起、結界成形
    rubble(m, h - .8, .7, 14, .25)
    for i, f in enumerate((523, 659, 784)):
        m.ping(h - .75 + i * .22, [f, f * 2.76], .6, .3, 6)
    m.swell(h - .5, .5, 120, 900, .4)
    thud(m, h, .6, 1.4)
    m.ping(h, [523, 784, 1046, 1568], 1.1, .8, 3.6)
    m.noise(h, .1, 600, 5200, .7, .001, 26)


def ov_earthbellow(m, h, k):  # 大地咆哮：獸吼推進、地鳴起伏
    snarl(m, h - .5, .5, 190, 95, .7)
    for i in range(4):
        m.noise(h - .4 + i * .1, .12, 50, 260, .5, .03, 9)
    thud(m, h, .45, 1.8)
    snarl(m, h, .55, 150, 60, .9)
    m.noise(h, .3, 90, 1600, 1., .002, 8)
    rubble(m, h + .1, .6, 14, .35)


def ov_shardvolley(m, h, k):  # 碎岩飛射：裂石、五次破空、落石
    m.noise(h - 1., .5, 60, 400, .3, .2, 2)
    crack(m, h - .46, 1.2, .5, .08)
    for i in range(5):
        whip(m, h - .4 + i * .075, .1, 900, 3600, .3)
        thud(m, h - .3 + i * .075, 1.4 - i * .16, .4 + .3 * (i == 4))
    m.noise(h, .14, 200, 4200, 1.1, .001, 20)
    thud(m, h, .6, 1.3)
    rubble(m, h + .05, .5, 16, .4)


def ov_ridgeecho(m, h, k):  # 山脈回響：三層山鐘遙相應答
    for i, f in enumerate((294, 220, 165)):
        bell(m, h - .84 + i * .28, f, .35 + i * .1, .9, 4)
    bell(m, h, 147, .9, 1.5, 2.4)
    m.noise(h, .08, 300, 3600, .9, .001, 30)
    thud(m, h, .6, 1.1)
    m.ping(h, [587, 880], .8, .3, 4)


def ov_springwell(m, h, k):  # 地脈復甦：泉眼湧動、雙流匯合、珠鳴
    for i in range(9):
        m.sweep(h - 1. + i * .1, .1, 420 + i * 40, 900 + i * 60, .22, 20)
    m.swell(h - .9, .9, 400, 2600, .4, 1.3)
    m.ping(h, [784, 1175, 1568, 2349], 1.1, 1., 3.6)
    m.noise(h, .12, 900, 6000, .7, .001, 22)
    m.crackle(h + .08, .6, 14, 2200, 6400, .16)


def ov_wardenweight(m, h, k):  # 守山威壓：深鼓、下沉氣壓、沉重足音
    for i in range(3):
        thud(m, h - .9 + i * .3, .6, .4 + i * .1)
    m.sweep(h - .7, .7, 150, 48, .4, .8)
    m.noise(h - .4, .4, 60, 500, .4, .3, 1)
    thud(m, h, .38, 2.2)
    m.noise(h, .2, 80, 1800, .9, .002, 12)
    bell(m, h, 98, .5, 1.2, 3)


def ov_permafrost(m, h, k):  # 永凍領域：冰面蔓裂、風雪、低頻凝結
    gust(m, h - 1.1, 1., 700, 3600, .35)
    for i in range(9):
        crack(m, h - .75 + i * .08, 1.7, .14 + i * .015, .03)
    crack(m, h, 1.2, .9, .14)
    thud(m, h, .5, 1.5)
    m.ping(h, [659, 1318, 2217, 3136], .9, .6, 4.6)
    m.crackle(h + .08, .7, 24, 2600, 8000, .22)


def ov_mortbrand(m, h, k):  # 死亡刻印：枯手逼近、刻劃、甲片剝落
    wail(m, h - .8, .6, .7, .3)
    m.noise(h - .24, .24, 90, 900, .4, .15, 2)
    thud(m, h, .5, 1.6)
    for i in range(4):
        m.noise(h + .012 + i * .05, .06, 1600, 6200, .75 - i * .1, .002, 26)
    m.noise(h, .16, 200, 3800, 1., .001, 17)
    for i in range(6):
        clank(m, h + .28 + i * .09, 1.5 - i * .06, .22 - i * .02)


def ov_vaultstrike(m, h, k):  # 洞府天雷：洞穴低鳴、岩裂、單次重雷
    hum(m, h - 1., .95, 62, .35, 5)
    crack(m, h - .4, 1.4, .25, .05)
    buzz(m, h - .3, .28, 1.1, .25)
    crack(m, h, .85, 1.5, .8)
    thud(m, h, .5, 1.3)
    rubble(m, h + .12, .7, 18, .4)


def ov_irisray(m, h, k):  # 靈眼射線：開瞳泛音、聚焦尖鳴、穿透
    m.ping(h - .75, [440, 1100, 1980], .5, .3, 6)
    m.swell(h - .5, .48, 900, 5200, .4, 2.4)
    m.sweep(h - .36, .35, 700, 1900, .25, .6)
    m.sweep(h, .5, 2100, 480, .7, 5)
    m.noise(h, .4, 700, 6200, 1.1, .001, 8)
    thud(m, h, .8, 1.2)


def ov_edictchains(m, h, k):  # 禁制鎖鏈：四路鐵鏈拖動、重鎖扣合
    for i in range(4):
        thud(m, h - .9 + i * .08, 1.4, .3)
        links(m, h - .55 + i * .1, 5, .045, .35, 1. - i * .06)
    clank(m, h, .55, 1.3)
    clang(m, h, 420, .6, .3)
    thud(m, h, .6, 1.4)
    clank(m, h + .09, .8, .6)
    links(m, h + .16, 6, .06, .25, .8)


def ov_sanctumseal(m, h, k):  # 護府法陣：八聲法磬、結陣長鳴
    for i in range(8):
        m.ping(h - .9 + i * .105, [523 * 1.122 ** (i % 8), 1413 * 1.06 ** i], .4, .24, 9)
    bell(m, h, 262, .8, 1.5, 2.6)
    m.noise(h, .1, 500, 5600, .9, .001, 26)
    thud(m, h, .7, 1.1)
    m.swell(h + .02, .4, 300, 1800, .2, .5)


def ov_fivefoldarc(m, h, k):  # 五雷連環：五種音色的雷爆依序接力
    for i, k2 in enumerate((1.5, 1.2, .95, 1.35)):
        crack(m, h - .48 + i * .12, k2, .5, .06)
        m.ping(h - .48 + i * .12, [523 * (1.26, 1., .8, 1.5)[i], 1700 * k2], .2, .2, 16)
    crack(m, h, .75, 1.3, .6)
    thud(m, h, .5, 1.3)
    buzz(m, h + .06, .45, .9, .3)


def ov_faultsight(m, h, k):  # 洞察破綻：掃視滑音、鎖定一響
    m.sweep(h - .75, .3, 500, 1500, .35, 2)
    m.sweep(h - .42, .3, 1500, 600, .35, 2)
    for i in range(4):
        m.ping(h - .36 + i * .08, [1760 + i * 160], .1, .18, 30)
    m.ping(h, [1175, 2349, 3520], .5, 1., 7)
    clank(m, h, 1.2, .6)
    thud(m, h, .9, .9)
    m.noise(h, .05, 1200, 7200, .9, .001, 50)


def ov_veinsiphon(m, h, k):  # 靈脈汲取：礦晶剝裂、雙向吸流、玉心脈動
    for i in range(7):
        m.ping(h - 1.05 + i * .09, [1400 + i * 130, 3100 + i * 90], .14, .22, 24)
        m.noise(h - 1.05 + i * .09, .05, 900, 5600, .25, .001, 50)
    m.swell(h - .75, .74, 250, 2200, .45, 1.5)
    beat(m, h, 1., 1.2)
    m.ping(h, [440, 660, 1320], 1., .7, 4)
    m.noise(h, .1, 400, 4400, .7, .001, 24)
    beat(m, h + .42, 1., .6)


def ov_hexrebound(m, h, k):  # 禁制反噬：封住的悶響、逆轉、反噴
    thud(m, h - .76, .7, .9)
    m.noise(h - .76, .1, 150, 1500, .5, .002, 22)
    m.swell(h - .6, .52, 500, 3400, .4, 2.4)
    m.sweep(h - .5, .45, 900, 260, .3, 1)
    whip(m, h - .1, .1, 700, 5000, .5)
    m.noise(h, .3, 260, 5600, 1.2, .001, 10)
    m.ping(h, [370, 1110, 1665], .5, .5, 7)
    thud(m, h, .6, 1.4)


def ov_palesickle(m, h, k):  # 引魂回鐮：鐮刃回嘯、幽魂抽離
    whip(m, h - .17, .17, 700, 3600, .5)
    cut(m, h, .8, 1., .16)
    m.noise(h, .08, 400, 5600, .9, .001, 32)
    wail(m, h + .05, .36, 1.4, .28)


def ov_frosttrine(m, h, k):  # 冰戟凝潮：冰戟頓地、冰柱接連凍裂
    for i in range(4):
        m.ping(h - .18 + i * .045, [1700 + i * 220, 3200], .1, .18, 32)
    clang(m, h, 980, .5, .25)
    crack(m, h, 1.4, .8, .06)
    thud(m, h, .8, 1.1)
    m.crackle(h + .04, .3, 12, 2800, 8000, .2)


def ov_peakantler(m, h, k):  # 鹿角撼岳：蹄聲踏地、山谷迴響
    thud(m, h - .2, 1.2, .4)
    thud(m, h - .11, 1.1, .5)
    thud(m, h, .6, 1.5)
    clank(m, h, .9, .5)
    m.noise(h, .12, 200, 3600, .9, .001, 22)
    thud(m, h + .2, .7, .35)
    thud(m, h + .36, .7, .16)


def ov_cavernkey(m, h, k):  # 鎮府封門：厚石滑合、門環銅響
    m.noise(h - .24, .24, 90, 800, .5, .08, 2)
    thud(m, h, .45, 1.8)
    m.noise(h, .1, 200, 3200, .9, .001, 24)
    clang(m, h + .015, 560, .6, .4)
    clank(m, h + .1, .9, .35)


def ov_abyssreaver(m, h, k):  # 深淵魔斬：鐮柄重扣、裂地、上挑破空
    m.noise(h - .75, .5, 45, 320, .5, .15, 3)
    clank(m, h - .5, .6, .5)
    whip(m, h - .17, .17, 240, 3000, .7)
    cut(m, h, .6, 1.2, .2)
    thud(m, h, .45, 1.7)
    crack(m, h, .7, .8, .3)
    flame(m, h + .05, .5, .6, .35)


def ov_wraithrush(m, h, k):  # 幽冥連襲：三次錯開的鬼嘯與短刃
    for i in range(3):
        wail(m, h - .52 + i * .15, .22, 1.5 - i * .25, .3)
        cut(m, h - .3 + i * .15, 1.3 - i * .2, .5 + .5 * (i == 2), .08)
    m.noise(h, .16, 200, 4400, 1., .001, 17)
    thud(m, h, .6, 1.4)


def ov_dreadgaze(m, h, k):  # 深淵凝視：逆向吸氣、心跳停頓
    beat(m, h - 1.05, .8, .5)
    beat(m, h - .7, .8, .6)
    m.swell(h - .62, .56, 160, 2600, .6, 2.6)
    thud(m, h, .35, 2.)
    m.noise(h, .14, 120, 2600, 1., .001, 18)
    m.sweep(h, .7, 220, 55, .6, 4)
    m.ping(h + .02, [311, 466, 932], .8, .3, 4)


def ov_souldevour(m, h, k):  # 魔魂吞噬：魂嘯、吞嚥、悶聲
    snarl(m, h - 1., .4, 80, 130, .35)
    wail(m, h - .85, .75, 1.6, .5)
    m.swell(h - .4, .38, 300, 2400, .4, 2)
    clank(m, h - .015, .5, .5)
    thud(m, h, .4, 2.)
    m.noise(h, .1, 90, 1400, 1.1, .001, 22)
    m.sweep(h + .14, .24, 210, 70, .6, 8)
    thud(m, h + .3, .5, .6)


def ov_ghostbind(m, h, k):  # 幽界封脈：幽弦、落針、纏絲
    for i in range(5):
        m.ping(h - .62 + i * .13, [1480 - i * 90, 3700], .16, .3, 26)
        thud(m, h - .62 + i * .13, 1.6, .25)
    twang(m, h - .06, .6, .4)
    creak(m, h - .02, .3, .8, .3)
    m.noise(h, .12, 300, 5000, 1., .001, 24)
    thud(m, h, .6, 1.3)
    m.ping(h, [233, 466, 699], .8, .4, 5)


def ov_abyssplate(m, h, k):  # 深淵護體：重甲逐片嵌合、沉鐘
    for i in range(6):
        clank(m, h - .87 + i * .125, .8 - i * .05, .4)
        thud(m, h - .87 + i * .125, 1.2, .25)
    clank(m, h, .45, 1.2)
    bell(m, h, 110, .9, 1.4, 2.6)
    thud(m, h, .5, 1.4)
    m.noise(h, .08, 300, 4000, .8, .001, 30)


def ov_fiendflare(m, h, k):  # 魔氣爆發：魔氣鼓動、爆燃、雙翼展開
    for i in range(4):
        thud(m, h - .72 + i * .16 + i * i * .004, .7 + i * .1, .3 + i * .06)
    m.swell(h - .55, .53, 120, 1500, .5, 2.4)
    m.noise(h, .5, 90, 2800, 1.3, .002, 7)
    thud(m, h, .42, 1.7)
    flame(m, h + .03, .8, .7, .6)
    gust(m, h + .12, .3, 200, 1500, .4)


def ov_doomcurrent(m, h, k):  # 終末黑潮：深海湧流、浪峰崩落、回潮
    m.noise(h - 1.4, 1.3, 40, 340, .5, .7, .8)
    m.swell(h - .8, .78, 140, 1900, .6, 1.8)
    thud(m, h, .34, 1.7)
    m.noise(h, .9, 90, 3400, 1.8, .003, 3.6)
    snarl(m, h + .02, .5, 90, 45, .4)
    m.swell(h + .35, .8, 200, 1500, .22, .6)


def ov_trenchmaw(m, h, k):  # 深淵噬口：深水湧起、低吼咬擊
    m.noise(h - .26, .26, 60, 500, .5, .12, 2)
    snarl(m, h - .2, .18, 140, 90, .4)
    clank(m, h, .55, .9)
    thud(m, h, .5, 1.6)
    m.noise(h, .12, 200, 3600, 1., .001, 22)
    m.sweep(h + .06, .2, 260, 80, .4, 9)


def ov_pyregauntlet(m, h, k):  # 魔焰重斬：重刃摩擦、墜斬、火星
    m.noise(h - .72, .3, 900, 4600, .3, .1, 5)
    flame(m, h - .7, .55, .8, .35)
    whip(m, h - .14, .14, 260, 1900, .7)
    cut(m, h, .55, 1.1, .2)
    thud(m, h, .4, 1.9)
    flame(m, h + .02, .8, .7, .7)
    m.crackle(h + .08, .7, 26, 1400, 6200, .3)


def ov_infernalcombo(m, h, k):  # 煉獄連斬：三次交錯刀風、金屬斷響
    for i in range(2):
        whip(m, h - .46 + i * .18, .1, 600, 3200, .4)
        cut(m, h - .36 + i * .18, 1.2 - i * .15, .6, .1)
        flame(m, h - .35 + i * .18, .14, 1.2, .3)
    whip(m, h - .11, .11, 400, 3600, .55)
    cut(m, h, .7, 1.2, .2)
    clang(m, h, 520, .5, .3)
    thud(m, h, .55, 1.4)
    flame(m, h + .03, .45, .9, .5)


def ov_bloodnova(m, h, k):  # 血焰爆發：沸血氣泡、升焰爆鳴
    for i in range(11):
        m.sweep(h - .72 + i * .062, .07, 180 + i * 24, 360 + i * 40, .3, 26)
    m.swell(h - .4, .38, 100, 1200, .4, 2.2)
    m.noise(h, .45, 110, 3200, 1.3, .002, 8)
    thud(m, h, .42, 1.8)
    flame(m, h + .02, .7, .65, .6)
    m.crackle(h + .1, .6, 22, 1300, 5600, .28)


def ov_thirstfang(m, h, k):  # 嗜血魔刃：拔刃掠風、金屬泛音、吞血聲
    m.noise(h - .6, .2, 1800, 7200, .35, .05, 8)
    m.ping(h - .55, [830, 2240, 3900], .4, .22, 7)
    whip(m, h - .15, .15, 400, 3800, .6)
    cut(m, h, .85, 1.2, .24)
    thud(m, h, .65, 1.2)
    for i in range(4):
        m.sweep(h + .14 + i * .085, .08, 340 - i * 40, 140, .4, 20)


def ov_wrathbellow(m, h, k):  # 狂怒戰吼：由低到爆的怒吼
    snarl(m, h - .9, .5, 60, 120, .5)
    snarl(m, h - .42, .42, 120, 240, .9)
    m.swell(h - .5, .48, 150, 2600, .5, 2.2)
    snarl(m, h, .75, 250, 80, .7)
    m.noise(h, .3, 160, 3800, 1.6, .001, 9)
    thud(m, h, .42, 2.4)


def ov_hellcoil(m, h, k):  # 魔火纏身：旋繞風焰、燃燒劈啪
    for i in range(4):
        flame(m, h - .75 + i * .17, .2, .8 + i * .18, .28)
    gust(m, h - .7, .65, 260, 1900, .35)
    m.noise(h, .3, 200, 3600, 1., .001, 10)
    thud(m, h, .6, 1.)
    flame(m, h + .04, .9, .9, .65)
    m.crackle(h + .06, .9, 34, 1300, 6200, .3)


def ov_soulcrush(m, h, k):  # 破魂威壓：降調和聲、沉震、魂裂清響
    for i, f in enumerate((392, 330, 277)):
        m.ping(h - .84 + i * .24, [f, f * 1.5, f * 2], .5, .3, 5)
    wail(m, h - .55, .5, 1.3, .28)
    thud(m, h, .33, 2.2)
    m.noise(h, .16, 100, 2600, 1., .001, 16)
    m.ping(h + .015, [1568, 2794, 4186], .6, .5, 7)
    m.crackle(h + .04, .4, 14, 2600, 8000, .25)


def ov_brutalstamp(m, h, k):  # 暴虐踐踏：蹬地風切、靴底重擊、落石
    thud(m, h - .72, 1., .5)
    whip(m, h - .19, .19, 1800, 260, .6)
    thud(m, h, .32, 2.)
    clank(m, h, .5, .6)
    crack(m, h, .55, 1., .5)
    rubble(m, h + .08, .9, 26, .55)


def ov_cinderbulwark(m, h, k):  # 焚盡護體：符紙焚燒、熔盾合攏
    m.crackle(h - .75, .6, 26, 2200, 7800, .3)
    flame(m, h - .72, .55, 1.4, .4)
    for i in range(5):
        clank(m, h - .2 + i * .036, .9, .22)
    clank(m, h, .5, 1.1)
    clang(m, h, 330, .6, .5)
    thud(m, h, .5, 1.4)
    flame(m, h + .03, .6, .7, .4)


def ov_bloodmend(m, h, k):  # 魔血再生：血流回湧、心跳復甦
    m.swell(h - 1.1, 1.05, 160, 1500, .5, 1.3)
    beat(m, h - .84, .9, .35)
    beat(m, h - .4, .9, .6)
    beat(m, h, .85, 1.7)
    m.noise(h, .14, 160, 3000, .8, .001, 18)
    m.ping(h, [330, 495, 990], 1., .5, 4)
    beat(m, h + .4, .9, .8)
    for i in range(4):
        m.noise(h + .1 + i * .06, .03, 1800, 6200, .2, .001, 80)


def ov_lastfrenzy(m, h, k):  # 末路狂暴：鎖鏈斷裂、急促奔襲、衝撞
    links(m, h - .95, 8, .045, .35, .8)
    clang(m, h - .52, 640, .6, .3)
    crack(m, h - .52, 1.1, .5, .06)
    for i in range(5):
        thud(m, h - .36 + i * .065, 1., .3 + i * .04)
    snarl(m, h - .3, .3, 170, 260, .5)
    thud(m, h, .42, 2.)
    m.noise(h, .3, 200, 4600, 1.3, .001, 10)
    for i in range(3):
        m.noise(h + .05 + i * .04, .06, 1300, 5600, .5, .002, 28)


def ov_ruinseed(m, h, k):  # 毀滅蓄勢：低鳴加速、短暫靜止、魔核轟鳴
    for i in range(9):
        m.noise(h - 1.6 + .27 * i - .0125 * i * i, .12, 60, 420, .2 + i * .035, .02, 12)
    m.swell(h - 1.5, 1.14, 90, 1300, .5, 1.8)
    whip(m, h - .22, .2, 240, 1700, .5)
    thud(m, h, .3, 2.4)
    m.noise(h, .9, 60, 3000, 1.5, .002, 4.4)
    crack(m, h, .55, .8, .7)
    flame(m, h + .05, 1., .5, .6)


def ov_wrathrake(m, h, k):  # 狂怒撕爪：沙啞怒吼、四道撕裂聲
    snarl(m, h - .26, .26, 170, 250, .6)
    for i in range(4):
        m.noise(h + i * .022, .06, 1000 - i * 90, 5600, 1. - i * .15, .001, 32)
    thud(m, h, .7, 1.2)
    flame(m, h + .06, .25, 1.1, .35)


def ov_astralfall(m, h, k):  # 秘境星落：七道星鳴滑落、主星墜地
    for i in range(6):
        m.sweep(h - .74 + i * .08, .22, 2600 - i * 130, 900 - i * 40, .2, 5)
        thud(m, h - .48 + i * .08, 1.5, .25)
        chime(m, h - .48 + i * .08, 1568 * 1.06 ** i, .18, 14)
    m.sweep(h - .26, .26, 1500, 300, .4, 2)
    thud(m, h, .4, 1.9)
    m.noise(h, .35, 200, 4200, 1.2, .001, 9)
    m.ping(h, [523, 1046, 1568], .9, .5, 4)


def ov_elixirshock(m, h, k):  # 金丹震爆：低頻聚壓、單次爆鳴、震波
    m.ping(h - .85, [660, 1320], .4, .3, 7)
    m.swell(h - .6, .56, 60, 520, .7, 2)
    hum(m, h - .3, .26, 96, .3, 22)
    m.noise(h, .3, 100, 4200, 1.4, .001, 9)
    thud(m, h, .33, 2.1)
    bell(m, h, 196, .5, 1., 4)
    m.noise(h + .1, .6, 60, 480, .5, .08, 5)


def ov_meridianbind(m, h, k):  # 靈脈封鎖：三道封穴指音、靈流滯止
    m.swell(h - .8, .42, 500, 2600, .3, 1.)
    for i in range(3):
        whip(m, h - .46 + i * .18, .1, 1400, 5200, .25)
        m.ping(h - .36 + i * .18, [988 - i * 124, 2470 - i * 300], .3, .45 + .3 * (i == 2), 12)
        thud(m, h - .36 + i * .18, 1.2 - i * .15, .5 + .5 * (i == 2))
    m.noise(h, .08, 500, 5600, .9, .001, 32)
    m.sweep(h + .02, .5, 520, 130, .35, 5)


def ov_unweave(m, h, k):  # 秘法剝離：絲帛抽離、符片碎響
    for i in range(4):
        m.swell(h - .56 + i * .14, .14, 1500, 6800, .4, 1.4)
        m.ping(h - .42 + i * .14, [1760 - i * 180, 3300], .14, .25, 22)
    m.noise(h, .2, 1100, 7600, 1.1, .001, 14)
    m.ping(h, [1046, 1397, 2093], .6, .5, 7)
    thud(m, h, .9, .9)
    m.crackle(h + .04, .6, 26, 3000, 9000, .28)


def ov_cinnabarblight(m, h, k):  # 丹火侵蝕：低溫火鳴、細密燃蝕
    m.ping(h - .85, [494, 988], .5, .22, 5)
    flame(m, h - .8, .5, 1.6, .22)
    whip(m, h - .34, .33, 500, 1900, .35)
    m.noise(h, .2, 400, 5600, 1., .001, 15)
    thud(m, h, .8, 1.)
    hiss(m, h + .04, .8, .3)
    m.crackle(h + .02, 1., 60, 2600, 8200, .24)


def ov_siderealveil(m, h, k):  # 星界屏障：星點撥弦、合幕和聲
    for i in range(12):
        m.ping(h - 1. + i * .078, [659 * (1, 1.125, 1.335, 1.5, 1.78)[i % 5] * (1 + i // 5 * .5)], .3, .2, 11)
    m.ping(h, [440, 659, 880, 1318, 1760], 1.3, 1., 3)
    m.noise(h, .08, 900, 6800, .8, .001, 30)
    thud(m, h, .8, 1.)
    m.swell(h + .02, .5, 500, 2600, .16, .6)


def ov_realmshift(m, h, k):  # 秘境置換：雙門交錯、逆撥刻度、空間閉合
    m.noise(h - .85, .4, 120, 900, .35, .15, 4)
    m.sweep(h - .4, .38, 300, 900, .35, 1)
    m.sweep(h - .4, .38, 1200, 400, .3, 1)
    for i in range(7):
        clank(m, h - .36 + i * .045, 1.6 - i * .07, .2)
    thud(m, h, .5, 1.6)
    bell(m, h, 233, .6, 1., 4)
    m.noise(h, .1, 400, 5200, .9, .001, 26)
    for i in range(5):
        clank(m, h + .1 + i * .06, 1.5 + i * .06, .18)


def ov_elixircascade(m, h, k):  # 金丹裂變：兩次分裂脆響、四道連爆
    for i in range(2):
        m.ping(h - .88 + i * .28, [1320 + i * 330, 2970], .3, .45, 11)
        crack(m, h - .88 + i * .28, 1.6, .4, .03)
    for i in range(4):
        thud(m, h - .27 + i * .09, .8 - i * .1, .6 + .9 * (i == 3))
        m.noise(h - .27 + i * .09, .12, 220, 4600, .6 + .6 * (i == 3), .001, 20)
    m.noise(h, .5, 80, 2200, .9, .002, 7)
    m.ping(h, [392, 784, 1175], .7, .4, 5)


def ov_pearlpass(m, h, k):  # 秘境丹引：丹珠彈鳴、劍氣清音
    m.ping(h - .16, [880, 1760, 2640], .3, .4, 12)
    whip(m, h - .13, .13, 1200, 5600, .4)
    cut(m, h, 1.2, .8, .14)
    m.ping(h, [1175, 2349], .4, .5, 9)
    m.noise(h, .06, 600, 5600, .9, .001, 40)
    thud(m, h, 1., .8)


def en_undyingedge(m, h, k):  # 不滅魔刃：碎鋼回組、刀鋒長鳴、橫掃
    for i in range(9):
        clank(m, h - .95 + i * .048, 1.5 + i * .05, .16 + i * .015)
    m.ping(h - .5, [1245, 2490, 3322], .55, .4, 6)
    whip(m, h - .17, .17, 500, 4200, .6)
    cut(m, h, .8, 1.1, .4)
    clang(m, h, 1245, .5, .6)
    thud(m, h, .8, 1.2)


def en_dirgeflurry(m, h, k):  # 死滅連斬：左右雙切、低沉斷尾
    for i in range(2):
        whip(m, h - .86 + i * .4, .1, 900, 4600, .45)
        cut(m, h - .78 + i * .4, 1.3 - i * .15, .6, .12)
        m.noise(h - .78 + i * .4, .2, 300, 2400, .3, .004, 9)
    m.sweep(h - .3, .3, 180, 70, .5, 1)
    cut(m, h, .55, 1.1, .3)
    boom(m, h, .7, 1.1, .5)
    wail(m, h + .05, .5, .6, .25)


def en_spiritrend(m, h, k):  # 奪魂一擊：短促悶擊與離魂高音
    m.swell(h - .45, .33, 100, 700, .3)
    whip(m, h - .1, .1, 300, 2600, .4)
    thud(m, h, .65, 1.9)
    m.noise(h, .08, 200, 3600, .9, .001, 34)
    wail(m, h + .03, .75, 1.5, .4)
    m.ping(h + .04, [1568, 2349], .7, .25, 5)


def en_mawritual(m, h, k):  # 魔魂吸噬：逆流低嘯、獠牙咬合
    growl(m, h - 1., .9, 55, 95, .4)
    suck(m, h - .9, .85, .5, .8)
    for i in range(3):
        wail(m, h - .8 + i * .22, .3, 1.2 + i * .2, .16)
    for i in range(2):
        m.noise(h + i * .025, .05, 900, 5600, .9, .001, 50)
        thud(m, h + i * .025, 1., 1.)
    growl(m, h + .08, .4, 90, 45, .4)


def en_ashwing(m, h, k):  # 不滅復生：灰燼倒捲、心跳復起、烈焰騰升
    suck(m, h - 1.2, .7, .35, 1.2)
    rustle(m, h - 1.1, .6, 22, .2)
    for i in range(3):
        heart(m, h - .85 + i * .27, 1., .5 + i * .18)
    m.swell(h - .4, .4, 120, 1400, .4)
    m.noise(h, .6, 90, 2400, 1., .004, 5)
    thud(m, h, .6, .9)
    cry(m, h + .04, .55, .7, .25)
    m.noise(h + .004, 0.42, 500, 3400, 0.6, .004, 5)


def en_astraldominion(m, h, k):  # 星界魔威：七顆星依次鳴響、威壓落下
    for i, f in enumerate((523, 587, 659, 784, 880, 1047, 1175)):
        chime(m, h - 1.12 + i * .09, f * 2, .22)
    for i in range(7):
        thud(m, h - .45 + i * .075, 1.3 - i * .1, .3 + 1.2 * (i == 6))
        m.noise(h - .45 + i * .075, .07, 1200, 6400, .28 + .5 * (i == 6), .001, 34)
    m.ping(h, [262, 523, 1047, 1568], 1., .7, 4)


def en_fataliris(m, h, k):  # 致命魔眼：低鳴開眼、鎖定三音與裂空脆響
    hum(m, h - .95, .7, 82, .45, 5)
    for i in range(3):
        m.ping(h - .5 + i * .13, [1480 + i * 185], .09, .35, 26)
    m.noise(h - .05, .05, 2400, 7600, .5, .01, 10)
    cut(m, h, 1.05, .8, .3)
    crack(m, h, 1.3, .8, .12)
    thud(m, h, .75, .7)
    m.noise(h + .004, 0.42, 400, 3600, 0.7, .004, 5)


def en_ironram(m, h, k):  # 鋼鐵魔軀：逐層淬鋼、低頻衝撞和鋼片迴響
    for i in range(5):
        clank(m, h - .98 + i * .1, 1.4 - i * .12, .3)
        m.noise(h - .98 + i * .1, .09, 2600, 7200, .14, .005, 16)
    whip(m, h - .4, .38, 120, 1100, .55)
    thud(m, h, .45, 1.1)
    clang(m, h, 392, .8, .8)
    for i in range(6):
        clank(m, h + .07 + i * .055, 1.3 + i * .11, .26 - i * .03)
    m.noise(h + .004, 0.42, 300, 3200, 0.9, .004, 5)


def en_soulstitch(m, h, k):  # 靈魂封鎖：四次釘響、絲線繃緊
    wail(m, h - .95, .6, 1.3, .25)
    for i in range(4):
        m.ping(h - .36 + i * .12, [1760 - i * 150, 3900 - i * 200], .18, .3 + .4 * (i == 3), 18)
        thud(m, h - .36 + i * .12, 1.6, .5 + .8 * (i == 3))
    creak(m, h + .03, .35, 1.8, .3)
    m.sweep(h + .02, .3, 300, 720, .2, 2)
    m.noise(h, .06, 500, 5200, .8, .001, 40)


def en_chronohunt(m, h, k):  # 時空追擊：逆向短音、跨界雙擊
    for i in range(2):
        suck(m, h - 1.25 + i * .72, .24, .4, 1.3)
        m.sweep(h - 1.2 + i * .72, .2, 400, 1500, .25, 1)
    cut(m, h - .5, 1.25, .75, .16)
    thud(m, h - .5, 1.1, .7)
    whip(m, h - .13, .13, 700, 5200, .5)
    cut(m, h, .9, 1.15, .3)
    thud(m, h, .75, 1.4)
    m.ping(h, [988, 1976, 2960], .5, .4, 7)


def en_eclipsecourt(m, h, k):  # 終焉魔域：環境聲被抽空、低頻壓迫
    m.noise(h - 1.4, 1.1, 500, 3200, .3, .3, 2)
    m.sweep(h - 1.3, 1.2, 160, 42, .6, .6)
    suck(m, h - .7, .6, .4, .6)
    boom(m, h, .45, 1.2, 1.)
    m.noise(h, .3, 40, 900, 1.2, .002, 8)
    bell(m, h + .02, 73, .6, 1.3, 2.4)
    thud(m, h, .7, 1.)


def en_twinfinale(m, h, k):  # 不滅終式：雙刃交鳴、合斬爆音與收刃
    for i in range(6):
        whip(m, h - 1.35 + i * .18, .15, 500 + i * 80, 3000 + i * 300, .22 + i * .03)
        m.ping(h - 1.3 + i * .18, [(932, 1397)[i % 2]], .22, .16, 10)
    m.swell(h - .28, .27, 400, 3200, .35)
    for f in (932, 1397):
        clang(m, h, f, .55, .8)
    cut(m, h, .7, .8, .4)
    boom(m, h, .8, .7, .6)
    m.ping(h + .42, [1865, 2794], .4, .28, 9)
    m.noise(h + .004, 0.42, 400, 3600, 0.7, .004, 5)


def en_deathlesspair(m, h, k):  # 不滅雙刃：左右雙刃和鳴與回旋尾音
    whip(m, h - .22, .2, 700, 4200, .4)
    for i, f in enumerate((1175, 1568)):
        clang(m, h + i * .012, f, .45, .4)
    cut(m, h, 1.2, .8, .12)
    thud(m, h, 1.1, .7)
    whip(m, h + .08, .2, 3600, 700, .22)


def en_aeonknuckle(m, h, k):  # 永恆重拳：磨石蓄力、厚重拳震
    stones(m, h - .9, 9, .07, .3, .8)
    m.swell(h - .5, .45, 60, 420, .5)
    whip(m, h - .16, .16, 120, 1500, .5)
    thud(m, h, .38, 1.)
    m.noise(h, .16, 90, 2800, 1.1, .001, 18)
    rubble(m, h + .05, .6, 16, .45)
    m.ping(h, [147, 294, 441], .8, .5, 5)
    m.noise(h + .004, 0.42, 250, 3000, 1.1, .004, 5)


def en_quartztrio(m, h, k):  # 晶岩連擊：三段高低錯落的晶岩撞擊
    for i, f in enumerate((1568, 1175, 784)):
        t = h - .78 + i * .39
        whip(m, t - .12, .12, 500, 3600, .25)
        crystal(m, t, f, .6 + .3 * (i == 2), .5)
        thud(m, t, 1.2 - i * .25, .6 + .5 * (i == 2))
        m.noise(t, .09, 1800, 7200, .4, .001, 28)
    rubble(m, h + .04, .5, 14, .35)
    m.noise(h + .004, 0.42, 600, 4600, 0.4, .004, 5)


def en_geodepike(m, h, k):  # 地晶突刺：地裂隆響與晶尖破土
    m.noise(h - .65, .62, 50, 480, .5, .08, 2)
    for i in range(8):
        crystal(m, h - .6 + i * .07, 880 + i * 130, .13 + i * .02, .22)
        thud(m, h - .6 + i * .07, 1.5, .25)
    crack(m, h, .9, .9, .1)
    thud(m, h, .8, 1.5)
    for f in (1047, 1568, 2093):
        crystal(m, h + .01, f, .35, .7)


def en_jadecitadel(m, h, k):  # 永恆壁壘：磚石層疊、城門鎖合
    m.noise(h - 1., .5, 50, 420, .5, .1, 3)
    for i in range(6):
        thud(m, h - .95 + i * .1, .9, .35 + i * .04)
    stones(m, h - .42, 7, .055, .3)
    for i in range(2):
        thud(m, h + i * .05, .5, 1.2 - i * .7)
        clang(m, h + i * .05, 330 - i * 50, .4, .6)
    bell(m, h, 196, .5, 1.1, 3)


def en_mirrorturn(m, h, k):  # 水晶反射：鏡面成形、受擊與折返亮音
    for i in range(6):
        chime(m, h - 1.35 + i * .06, 1175 + i * 260, .2)
    m.noise(h - .84, .1, 800, 5200, .3, .02, 12)
    crystal(m, h - .74, 1760, .75, .5)
    m.swell(h - .4, .38, 700, 4200, .3)
    for i, f in enumerate((1319, 1661, 1976)):
        m.ping(h + i * .008, [f, f * 2], .8, .5, 5)
    m.noise(h, .09, 1400, 7600, .8, .001, 28)
    thud(m, h, .9, 1.)


def en_mossrenewal(m, h, k):  # 石靈再生：碎礫回攏、枝葉舒展與玉音
    rubble(m, h - 1.15, .6, 20, .25)
    stones(m, h - .7, 6, .06, .22, 1.2)
    leaves(m, h - .4, .7, .3)
    creak(m, h - .35, .4, 1.4, .16)
    for i, f in enumerate((392, 494, 587, 784, 988)):
        m.ping(h - .24 + i * .08, [f, f * 2], .8, .3 + .15 * (i == 3), 4)
    m.ping(h, [784, 1175], 1., .5, 3.4)


def en_tideshell(m, h, k):  # 潮汐硬化：潮水合流、岩殼凝結
    for i in range(2):
        gust(m, h - 1. + i * .15, .7, 180 + i * 120, 1900, .4)
    splashes(m, h - .3, 10, .3)
    m.noise(h - .08, .3, 200, 3000, .8, .05, 7)
    stones(m, h - .1, 6, .045, .4, .9)
    thud(m, h, .55, .8)
    crystal(m, h, 587, .45, .7)
    splashes(m, h + .1, 7, .22)
    m.noise(h + .004, 0.42, 400, 3600, 0.8, .004, 5)


def en_crystaledict(m, h, k):  # 晶化封印：結晶蔓延、符印落定
    for i in range(14):
        crystal(m, h - .88 + i * .055, 1100 + (i * 7 % 9) * 170, .1 + i * .01, .2)
    m.swell(h - .32, .3, 900, 4800, .25)
    m.ping(h, [698, 1397, 2794], 1., .6, 4)
    thud(m, h, .7, 1.4)
    m.noise(h, .05, 700, 4600, 1., .001, 46)


def en_gravitaswell(m, h, k):  # 大地引力：懸浮低鳴、重物墜地
    hum(m, h - .98, .8, 58, .55, 3)
    m.sweep(h - .95, .5, 70, 170, .3, 1)
    rubble(m, h - .9, .5, 12, .2)
    m.sweep(h - .18, .17, 420, 60, .6, .6)
    boom(m, h, .42, 2., .8)
    crack(m, h, .6, .7, .2)
    rubble(m, h + .05, .8, 22, .5)


def en_shardgale(m, h, k):  # 碎晶風暴：環繞風嘯與細碎晶雨
    for i in range(4):
        gust(m, h - 1.05 + i * .24, .42, 350 + i * 130, 2600 + i * 500, .35)
    for i in range(18):
        crystal(m, h - .95 + i * .052, 1500 + (i * 5 % 11) * 190, .1, .12)
    m.noise(h, .3, 500, 6400, .9, .003, 10)
    thud(m, h, .8, .7)
    for i in range(10):
        crystal(m, h + .03 + i * .05, 3200 - i * 150, .2 - i * .012, .2)
    m.noise(h + .004, 0.42, 600, 4600, 0.4, .004, 5)


def en_everheart(m, h, k):  # 不滅核心：雙重心跳、復燃長鳴
    stones(m, h - 1.2, 7, .07, .3, .7)
    for i in range(2):
        heart(m, h - .72 + i * .26, .85, .9)
    m.swell(h - .36, .35, 90, 1100, .5)
    m.noise(h, .7, 80, 2000, .9, .005, 4.5)
    thud(m, h, .5, 1.6)
    m.ping(h, [220, 330, 440, 660], 1.3, .6, 2.8)


def en_monolithfall(m, h, k):  # 永恆崩解：持續剝落、最後一聲塌陷
    for i in range(16):
        thud(m, h - 1.1 + i * .066, 1.8 - i * .05, .14 + i * .014)
        m.noise(h - 1.1 + i * .066, .03, 900, 4200, .16 + i * .012, .001, 50)
    rubble(m, h - 1.05, 1., 30, .3)
    crack(m, h - .12, .7, .4, .06)
    boom(m, h, .5, .8, .7)
    rubble(m, h + .03, .9, 34, .6)
    m.noise(h + .004, 0.42, 250, 3000, 1.1, .004, 5)


def en_aeonshard(m, h, k):  # 永恆晶核：石環滾動接水晶往返音
    stones(m, h - .34, 5, .05, .22, 1.3)
    whip(m, h - .13, .12, 1200, 5000, .25)
    for i, f in enumerate((1319, 1760, 2217)):
        crystal(m, h + i * .014, f, .45, .3)
    thud(m, h, 1.1, .8)
    crystal(m, h + .2, 1760, .16, .25)


def en_riftlance(m, h, k):  # 虛空穿刺：裂帛、銳嘯與穿透尾鳴
    m.noise(h - .85, .3, 900, 5200, .4, .12, 5)
    hum(m, h - .55, .36, 110, .35, 9)
    m.sweep(h - .18, .17, 900, 3200, .4, .6)
    whip(m, h - .16, .16, 1200, 6800, .5)
    m.noise(h, .07, 700, 6800, 1.1, .001, 38)
    thud(m, h, .9, 1.2)
    m.ping(h + .01, [2093, 3136], .8, .3, 5)


def en_blinkrift(m, h, k):  # 裂空連閃：三記錯落的短促裂響
    for i in range(3):
        t = h - .78 + i * .39
        suck(m, t - .18, .15, .25, 1.6)
        crack(m, t, 1.5 - i * .25, .5 + .4 * (i == 2), .04)
        spark(m, t, .12, .3)
        thud(m, t, 1.2 - i * .2, .4 + .4 * (i == 2))
    m.ping(h, [1480, 2217], .4, .3, 9)
    m.noise(h + .004, 0.42, 600, 4600, 0.8, .004, 5)


def en_verdigris(m, h, k):  # 蝕甲幽光：鱗甲連扣、蝕刻嘶聲與鎖甲低鳴
    for i in range(10):
        clank(m, h - .92 + i * .078, .9 + i * .07, .24)
    hiss(m, h - .6, .55, .22)
    hum(m, h, .8, 98, .6, 4)
    thud(m, h, .7, 1.2)
    m.ping(h, [415, 830, 1245], .9, .5, 4)


def en_wispflask(m, h, k):  # 靈魂汲取：漸強吸氣、三聲回靈和音
    suck(m, h - 1.15, 1.05, .5, 1.)
    for i in range(3):
        wail(m, h - .95 + i * .24, .4, 1.1 + i * .22, .16)
    for i, f in enumerate((523, 659, 880)):
        m.ping(h - .16 + i * .08, [f, f * 2], .9, .4, 4)
    m.noise(h, .1, 300, 3200, .4, .004, 18)
    m.ping(h, [440, 880], .9, .5, 3.6)


def en_mistphase(m, h, k):  # 虛化：氣流化散再收束
    m.noise(h - .95, .6, 500, 5200, .35, .2, 4)
    gust(m, h - .6, .55, 300, 2400, .45)
    m.sweep(h - .4, .4, 260, 620, .2, 1)
    m.noise(h, .2, 250, 4200, .9, .004, 13)
    thud(m, h, .95, .9)
    suck(m, h + .1, .3, .3, .8)


def en_planeslip(m, h, k):  # 空間錯位：左右滑音、撕符聲
    m.sweep(h - .7, .3, 320, 980, .35, 1)
    m.sweep(h - .42, .3, 980, 300, .35, 1)
    for i in range(2):
        clank(m, h - .46 + i * .12, 1.7, .22)
    for i in range(6):
        m.noise(h - .02 + i * .045, .045, 1500, 6800, .55 - i * .06, .001, 26)
    thud(m, h, 1., 1.)
    m.sweep(h, .3, 700, 180, .4, 3)


def en_hourbreak(m, h, k):  # 時序斷裂：木魚走拍驟停、斷針脆響
    for i, t in enumerate((1.12, .86, .64, .46, .32, .21, .12)):
        m.ping(h - t, [784 + i * 30, 1290], .08, .4, 38)
        thud(m, h - t, 2., .25)
    m.ping(h, [2637, 4186], .35, .6, 14)
    crack(m, h, 1.6, .7, .04)
    thud(m, h, .7, 1.2)
    m.ping(h + .22, [1976], .2, .22, 18)
    bell(m, h + .01, 262, .3, 1., 4)


def en_astralprison(m, h, k):  # 虛空禁錮：靈柱拔起、鎖鏈收緊落扣
    for i in range(4):
        thud(m, h - .88 + i * .1, .8, .5)
        m.noise(h - .88 + i * .1, .1, 90, 900, .3, .01, 12)
    links(m, h - .36, 12, .027, .35)
    creak(m, h - .14, .13, 1.6, .2)
    clang(m, h, 523, .6, .5)
    thud(m, h, .65, 1.4)
    m.noise(h, .05, 600, 5200, .9, .001, 44)


def en_ghostchime(m, h, k):  # 幽界回響：一聲低鳴與兩次漸遠回聲
    m.swell(h - .75, .55, 90, 800, .3)
    gust(m, h - .3, .29, 200, 1500, .3)
    for i, g in enumerate((1., .5, .24)):
        bell(m, h + i * .17, 175, g * .9, .9, 4)
        thud(m, h + i * .17, .8 + i * .2, 1.2 * g)
        m.noise(h + i * .17, .1, 300, 3000 - i * 800, .7 * g, .002, 20)


def en_phantomtwin(m, h, k):  # 魔靈分身：雙聲分離、合擊低鳴
    wail(m, h - .95, .7, .85, .3)
    wail(m, h - .9, .66, 1.35, .26)
    for i in range(2):
        whip(m, h - .16 + i * .02, .13, 600 + i * 500, 4000 + i * 900, .35)
        cut(m, h + i * .018, 1.25 - i * .4, .7, .14)
    thud(m, h, .65, 1.5)
    hum(m, h + .02, .5, 104, .4, 7)


def en_starimplosion(m, h, k):  # 虛空坍縮：逐漸加速的內吸低頻與驟停
    m.sweep(h - 1.3, 1.24, 48, 210, .55, .3)
    suck(m, h - 1.1, 1.02, .55, .7)
    t, step = 1.1, .2
    while t > .1:
        thud(m, h - t, 1.1, .3)
        t -= step
        step *= .84
    boom(m, h, .5, 2., 1.)
    m.noise(h, .4, 60, 5200, 1.1, .001, 9)
    m.ping(h + .02, [1175, 1760, 2637], .9, .3, 4)


def en_formlessgate(m, h, k):  # 無相遁界：入界低滑音、散墨與破界斬擊
    m.sweep(h - 1.2, .5, 300, 70, .5, 1)
    squelch(m, h - .95, .7, .4)
    for i in range(6):
        drip(m, h - .8 + i * .07, 420 + (i * 5 % 7) * 90, .16)
    m.noise(h - .54, .22, 700, 4400, .35, .08, 7)
    whip(m, h - .1, .1, 600, 5000, .5)
    cut(m, h, .85, 1.1, .22)
    squelch(m, h + .01, .9, .5)
    thud(m, h, .8, 1.2)


def en_phasepounce(m, h, k):  # 虛空躍襲：短促移形聲與獸爪落地
    m.sweep(h - .3, .16, 260, 900, .3, 1)
    snarl(m, h - .2, .22, 190, 90, .4)
    for i in range(3):
        m.noise(h + i * .014, .05, 900, 5600, .5, .001, 36)
    thud(m, h, .9, 1.)
    suck(m, h + .09, .14, .18, 1.3)


AZURE = ('js/pixel-azure-art.js', 'js/pixel-mountain-art.js', 'js/pixel-cavern-art.js', 'js/pixel-scarlet-art.js', 'js/pixel-vermilion-art.js', 'js/pixel-nether-art.js', 'js/pixel-normal-art.js')


PETS = [(f.__name__, .61, f) for f in (
    cindersnap, wyrmjet, roarbreak, lavabreak, talonpress, solarshower, regalbind, zenithvoid, petirisray, pettrijade, dualsalvo, petfortressmortar,
    petfortresswall, petgenesisorbit, petgenesislotus, petgenesisdawn, petvoidpupil, petstalkambush, petstalksiphon, petabyssundertow, petabyssfetters,
    petchaosripples, petchaosprism, petchaosimplosion)] + [(f.__name__, .56, f) for f in (
    drakelingpuff, wyvernscull, azurecoiling, regentorb, sentryiris, jadebracer, keepbell, cosmicloom, voidpupil, stalkerstep, abyssretinue, eventfold)]


COMPANIONS = 'rat0 rat1 ox0 ox1 rabbit0 rabbit1 sheep0 sheep1 rooster0 rooster1 pig0 pig1 tiger0 tiger1 tiger2 snake0 snake1 snake2 horse0 horse1 horse2 monkey0 monkey1 monkey2 dog0 dog1 dog2 dog3 dragon0 dragon1 dragon2 dragon3'.split()


PASSIVES = {'jian-xin-tong-ming': swordclear, 'tie-gu': ironbone, 'qiang-jian-ti-po': bodypulse, 'ling-qiao-shen-fa': lightstep,
            'dong-cha-xian-ji': foresee, 'zhi-ming-zhi-jue': deathpoint, 'hui-xin-zhi-li': doubleforce, 'lian-huan-gong-shi': chainswing,
            'chuan-jia-jin': needlethrough, 'hu-ti-gang-qi': gangqi, 'yin-xue': sipblood, 'sheng-sheng-bu-xi': sprout,
            'xian-fa-zhi-ren': headstart, 'yu-zhan-yu-yong': warcry, 'yi-shou-wei-gong': guardstore, 'jue-jing-fan-ji': cornered,
            'bu-qu-yi-zhi': unyield, 'cheng-sheng-zhui-ji': pursue, 'ling-li-hui-xiang': rewind, 'fa-shu-zhuan-zhu': purefocus,
            'jing-xin-tiao-xi': twobreath, 'yuan-su-gong-ming': resonate, 'qu-ji-bi-xiong': sidestep, 'tian-ming-juan-gu': heavenlight}
INSIGHT = (ROOT / 'js/pixel-insight-art.js').read_text('utf8')
BEATS = eval(re.search(r'braveryBeats=(\[\[.*?\]\])', INSIGHT)[1])
GUARDS = eval(re.search(r'counterGuards=(\[.*?\])', INSIGHT)[1])


CLASSES = [('jadepanels', .85, [('', jadeplates)]), ('bloodpulse', .83, [('', bloodrage)]), ('shadowrush', .71, [('', shadowstep)]),
           ('seasonwheel', 1.02, [('', fourqi)]), ('mountainstill', .96, [('', ridge)]),
           ('swordorbit', .2, [(f'-{n + 1}', swordchord(n)) for n in range(4)] + [('-5', swordbreak)]), ('linkmantle', .91, [('', mailguard)]),
           ('oraclebeads', 1.02, [('', abacus)]), ('mistweave', .75, [('', veilcloth(False)), ('-regen', veilcloth(True)), ('-break', veilbreak), ('-tick', veiltick)]),
           ('jadehammerjab', .56, [('', jadehammer)]), ('cinderhew', .56, [('', axehew)]), ('silkfangcross', .56, [('', twindagger)]),
           ('inkdartjab', .56, [('', papersnap)]), ('brassknucklejab', .56, [('', ironfist)]), ('starpointthrust', .56, [('', swordpoint)]),
           ('rivetspear', .56, [('', chainspear)]), ('irispearl', .56, [('', pearlflick)]), ('cirrusedge', .56, [('', sleevewind)])]

ULTIMATES = [('tortoisegate', 1.46, [('', tortoise), ('-1', block(False)), ('-2', block(True))]), ('skybreaker', 1.32, [('', skybreak)]),
             ('silenttriad', 1.08, [('', silent)]), ('trinityscript', 1.51, [('', scripts)] + [(f'-{n + 1}', burnseal(n)) for n in range(3)]),
             ('vajrasanctum', 1.39, [('', vajra)] + [(f'-{n + 1}', goldbreak(n)) for n in range(3)]), ('heavensplit', 1.55, [('', heaven)]),
             ('skylockarray', 1.18, [('', pillars)] + [(f'-{n + 1}', lash(n)) for n in range(3)]),
             ('heavenscript', 1.47, [('', pages), ('-release', enlight)]), ('celestiallance', 1.47, [('', lance)]),
             ('ninefirmaments', 1.23, [('', firmaments), ('-counter', rainbow)])]

# 九職業同一招同一套演出，只以體格做音色差異（低沉→清亮）。
TONE = [.94, .84, 1.2, 1.04, .8, 1.12, .9, 1.08, 1.16]
JOBS = {'lieyan': [('', fire, 3.)], 'jinglei': [('-single', thunder, 3.), ('-echo', echo, 1.7)],
        'hanshuang': [('', ice, 3.)], 'pojun': [('', steel, 3.)],
        'kaishan': [('', mountain, 0)], 'zhuihun': [('', pierce, 0)], 'sancai': [('', triple, 0)], 'zhuxie': [('', purge, 0)],
        'xuesha': [('', blood, 0)], 'qingmu': [('', vines, 0)], 'pojia': [('', spell, 0)], 'zhenhun': [('', stamp, 0)],
        'wuxing': [('-' + e, wheel(e), 0) for e in ('fire', 'ice', 'thunder', 'wood', 'earth')],
        'huichun': [('', spring, 0)], 'qingxin': [('', cleanse, 0)], 'xuanjia': [('-cast', armor, 0), ('-first', reflect(False), 0), ('-last', reflect(True), 0)],
        'jifeng': [('', gale, 0)], 'ningshen': [('-cast', focus, 0), ('-strike', focused, 0)], 'qusan': [('', dispel, 0), ('-hit', slap, 0)],
        'niming': [('-cast', reversal, 0), ('-ward', ward, 0)], 'jieshi': [('', rebound, 0)], 'taixu': [('', unity, 0)]}


def decode(data):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=data, capture_output=True, check=True).stdout
    return np.frombuffer(raw, 'f4')


def loudness(x):  # 最響 0.4 秒的有效響度（人耳較敏感的頻段）
    y = band(np.asarray(x, float), 150, 6000)
    n = min(int(.4 * SR), len(y))
    c = np.cumsum(np.pad(y * y, (1, 0)))
    return np.sqrt((c[n:] - c[:-n]).max() / n)


def render(label, file, hit, build, k, seconds, seed):
    old = decode(subprocess.run(['git', 'show', f'{REF}:assets/audio/dungeon/{file}'], cwd=ROOT, capture_output=True, check=True).stdout)
    m = Mix(seconds or len(old) / SR, seed)
    build(m, float(hit), k)
    x = m.a * np.minimum(1, np.arange(len(m.a))[::-1] / (.05 * SR))
    x = x / np.abs(x).max()
    want = loudness(old)
    for drive in (1.6, 2.2, 3., 4., 5.5):  # 只壓到追上原檔響度為止
        y = np.tanh(x * drive) / np.tanh(drive)
        gain = min(want / loudness(y), .86 / np.abs(y).max())
        if gain * loudness(y) > want * .89:
            break
    x = (y * gain).astype('f4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-b:a', '192k', str(OUT / file)], input=x.tobytes(), check=True)
    diff = 20 * np.log10(loudness(x) / loudness(old))
    print(f'{label:10}{file:28} 長 {len(x) / SR:.2f}s 峰值 {np.abs(x).max():.2f} @ {np.abs(x).argmax() / SR:.2f}s（命中 {hit}） 響度差 {diff:+.1f} dB')


def main():
    only = sys.argv[1:]
    for art, parts in JOBS.items():
        if only and art not in only:
            continue
        cues = re.findall(r'\["[^"]+","([a-z]+)",([\d.]+)\]', (ROOT / f'js/pixel-{art}-art.js').read_text('utf8').split('];')[0])
        assert len(cues) == 9, art
        for i, (name, hit) in enumerate(cues):
            for suffix, build, seconds in parts:
                render(art, f'{name}{suffix}.mp3', hit, build, TONE[i], seconds, 1000 * list(JOBS).index(art) + i)
    for label, table, seed in (('ultimates', ULTIMATES, 90000), ('classes', CLASSES, 91000)):
        if only and label not in only:
            continue
        for i, (name, hit, parts) in enumerate(table):
            for n, (suffix, build) in enumerate(parts):
                render(label, f'{name}{suffix}.mp3', hit, build, 1, 0, seed + i * 10 + n)
    if not only or 'companions' in only:
        text = (ROOT / 'js/pixel-companion-art.js').read_text('utf8')
        with ThreadPoolExecutor(4) as pool:
            jobs = [pool.submit(render, 'companions', re.search(rf"'companion/{a[:-1]}/{a[-1]}',\{{id:\d+,sound:'dungeon_(\w+)'", text)[1] + '.mp3', .61, globals()[a], 1, 0, 93000 + i) for i, a in enumerate(COMPANIONS)]
            for job in jobs:
                job.result()
    if not only or 'pets' in only:
        with ThreadPoolExecutor(4) as pool:
            jobs = [pool.submit(render, 'pets', name + '.mp3', hit, build, 1, 0, 94000 + i) for i, (name, hit, build) in enumerate(PETS)]
            for job in jobs:
                job.result()
    text = ''.join((ROOT / f).read_text('utf8') for f in AZURE)
    for label, prefix, seed in (('azure', 'az_', 95000), ('cavern', 'cv_', 96000), ('scarlet', 'sc_', 97000), ('nether', 'ne_', 98000), ('firmament', 'fm_', 99000), ('starcourt', 'sr_', 100000), ('ninechaos', 'nc_', 101000), ('trials', 'da_', 102000), ('sovereigns', 'pr_', 103000), ('goldwood', 'fe_', 104000), ('emberstone', 'cb_', 105000), ('wildlands', 'wl_', 106000), ('phantasm', 'th_', 107000), ('overlords', 'ov_', 108000), ('undying', 'en_', 109000)):
        if only and label not in only:
            continue
        names = [n[3:] for n in globals() if n.startswith(prefix)]
        if label == 'trials':  # 一般副本的命中時間寫在另外幾個檔
            text = ''.join((ROOT / f'js/pixel-{f}-art.js').read_text('utf8') for f in ('phantom', 'treasure', 'rune', 'dungeon', 'normal'))
        if label == 'sovereigns':
            text = ''.join((ROOT / f'js/pixel-{f}-art.js').read_text('utf8') for f in ('rune', 'elemental', 'finality', 'normal'))
        if label == 'goldwood':
            text = ''.join((ROOT / f'js/pixel-{f}-art.js').read_text('utf8') for f in ('metal', 'wood-water', 'normal'))
        if label == 'emberstone':
            text = ''.join((ROOT / f'js/pixel-{f}-art.js').read_text('utf8') for f in ('dungeon', 'tide-flame', 'earth', 'normal'))
        if label == 'phantasm':
            text = ''.join((ROOT / f'js/pixel-{f}-art.js').read_text('utf8') for f in ('shadow', 'astral', 'ridge', 'normal'))
        if label == 'overlords':
            text = ''.join((ROOT / f'js/pixel-{f}-art.js').read_text('utf8') for f in ('ridge', 'sanctum', 'abyss', 'rage', 'realm', 'normal'))
        if label == 'undying':
            text = ''.join((ROOT / f'js/pixel-{f}-art.js').read_text('utf8') for f in ('immortal', 'eternal', 'void', 'normal'))
        if label == 'wildlands':
            text = ''.join((ROOT / f'js/pixel-{f}-art.js').read_text('utf8') for f in ('wild', 'shadow', 'normal'))
        assert len(names) == (39 if label == 'undying' else 53 if label == 'overlords' else 46 if label in ('wildlands', 'phantasm') else 40 if label in ('goldwood', 'emberstone') else 48 if label == 'sovereigns' else 52 if label == 'trials' else 26 if label in ('firmament', 'starcourt', 'ninechaos') else 35)
        with ThreadPoolExecutor(4) as pool:
            jobs = [pool.submit(render, label, name + '.mp3', re.search(rf'["\']{name}["\'], ?([\d.]+)', text)[1], globals()[prefix + name], 1, 0, seed + i) for i, name in enumerate(names)]
            for job in jobs:
                job.result()
    want = [a for a in PASSIVES if not only or 'passives' in only or a in only]
    with ThreadPoolExecutor(4) as pool:
        jobs = []
        for a in want:
            cues = re.findall(r'\["shared/' + a + r'/\w+","(\w+)",([\d.]+)\]', INSIGHT)
            assert len(cues) == 9, a
            for i, (name, hit) in enumerate(cues):
                jobs.append(pool.submit(render, a, f'{name}.mp3', hit, partial(PASSIVES[a], i=i), TONE[i], 0, 92000 + list(PASSIVES).index(a) * 10 + i))
        for job in jobs:
            job.result()


if __name__ == '__main__':
    main()
