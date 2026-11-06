"""Prepare the three approved ElevenLabs merchant lines without cutting speech."""
from pathlib import Path
import array
import hashlib
import json
import math
import subprocess
import wave

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'art-source/audio/curios-merchant'
PHRASES = ['在下問緣客，只問器緣，不問來路。', '三封箋，三分緣。挑一類，且看奇物認不認你。', '今日在此歇腳，明朝隨緣換道。想尋我，留意行旅公告。']

def run(*args):
    return subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', *map(str, args)], check=True, capture_output=True).stdout

def db(value):
    return 20 * math.log10(max(value, 1e-10))

records = []
for index, phrase in enumerate(PHRASES, 1):
    source = SOURCE / f'wenyuan-{index}-original.mp3'
    pcm = array.array('h', run('-i', source, '-f', 's16le', '-ac', 1, '-ar', 48000, 'pipe:1'))
    peak = max(abs(x) for x in pcm) / 32768
    rms = math.sqrt(sum(x*x for x in pcm) / len(pcm)) / 32768
    gain = min(-8.4-db(peak), -25-db(rms))
    samples = array.array('h', (round(x*10**(gain/20)) for x in pcm))
    master = SOURCE / f'curios-merchant-{index}-master.wav'
    game = ROOT / f'assets/audio/npc/curios-merchant-{index}.mp3'
    if master.exists() or game.exists():
        raise SystemExit('Outputs already exist; preserve them before reprocessing.')
    with wave.open(str(master), 'wb') as output:
        output.setparams((1, 2, 48000, 0, 'NONE', 'not compressed'))
        output.writeframes(samples.tobytes())
    run('-i', master, '-c:a', 'libmp3lame', '-b:a', '128k', game)
    decoded = array.array('h', run('-i', game, '-f', 's16le', '-ac', 1, '-ar', 48000, 'pipe:1'))
    assert len(decoded) > 48000 and max(abs(x) for x in decoded) < 32767
    records.append({'phrase': phrase, 'source': source.relative_to(ROOT).as_posix(),
                    'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(),
                    'gameFile': game.relative_to(ROOT).as_posix(), 'master': master.relative_to(ROOT).as_posix(),
                    'durationSeconds': len(decoded)/48000, 'gainDb': gain,
                    'peakDbFS': db(max(abs(x) for x in decoded)/32768),
                    'rmsDbFS': db(math.sqrt(sum(x*x for x in decoded)/len(decoded))/32768),
                    'sha256': hashlib.sha256(game.read_bytes()).hexdigest()})
report = {'provider': 'ElevenLabs official website', 'date': '2026-10-06',
          'voice': 'Kevin Tu - Natural, Steady and Calm', 'model': 'Eleven v4',
          'method': 'Generated candidate 1; saved rendered history-player audio data URL',
          'exclusive': 'Dedicated scripts and game assets for town-curios; shared library voice, not a cloned or exclusive voice model',
          'processing': 'Full speech preserved, mono 48kHz, gain only: RMS <= -25dBFS and peak <= -8.4dBFS before MP3 encoding',
          'listeningReview': 'Not aurally verified by the agent', 'files': records}
(SOURCE / 'processing-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(json.dumps(records, ensure_ascii=False, indent=2))
