"""Normalize locally downloaded ElevenLabs greetings; never calls the provider."""
from array import array
import hashlib
import json
import math
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'art-source/audio/npc-voices'
OUTPUT = ROOT / 'assets/audio/npc'


def run(*args):
    return subprocess.run(args, check=True, capture_output=True).stdout


def pcm(path):
    samples = array('f')
    samples.frombytes(run('ffmpeg', '-v', 'error', '-i', str(path), '-af',
                         'aformat=sample_fmts=flt:channel_layouts=mono',
                         '-f', 'f32le', '-ar', '48000', '-'))
    return samples


def db(value):
    return 20 * math.log10(max(value, 1e-9))


def levels(samples):
    return db(max(abs(v) for v in samples)), db(math.sqrt(sum(v*v for v in samples)/len(samples)))


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    speech = json.loads((SOURCE / 'speech-records.json').read_text(encoding='utf-8'))
    animals = json.loads((SOURCE / 'animals.json').read_text(encoding='utf-8'))
    downloads = json.loads((SOURCE / 'animal-records.json').read_text(encoding='utf-8'))
    items = [{**s, 'id': s['profile'], 'kind': 'speech',
              'source': f"{s['profile']}{'-v'+str(s['assetVersion']) if s.get('assetVersion') else ''}-{s['take']}-source.mp3"}
             for s in speech]
    for a in animals:
        for take in (1, 2):
            d = next(d for d in downloads if d['id'] == a['id'] and d['take'] == take)
            asset = d['assetId']
            prompt = a['subject'] + '. One isolated 0.8 second greeting for an ancient Chinese fantasy RPG. Clean dry intimate recording, immediate onset, short natural tail. No human speech, music, ambience, hiss, static, harsh shriek, attack roar, electronic effects or long reverb.'
            items.append({'id': a['id'], 'label': a['label'], 'take': take, 'kind': 'animal',
                          'source': f"{a['id']}-{take}-source.opus", 'assetId': asset, 'prompt': prompt,
                          'model': 'ElevenLabs Sound Effects', 'date': '2026-10-05'})
    keys = [(i['id'], i['take']) for i in items]
    if len(keys) != 45 or len(set(keys)) != 45:
        raise ValueError('Expected 21 spoken greetings and 24 animal variants')
    reports = []
    hashes = set()
    for item in items:
        source = SOURCE / item['source']
        source_hash = hashlib.sha256(source.read_bytes()).hexdigest()
        if source_hash in hashes:
            raise ValueError('Duplicate audio: ' + item['source'])
        hashes.add(source_hash)
        samples = pcm(source)
        peak = max(abs(v) for v in samples)
        threshold = max(peak * .003, .00003)
        audible = [i for i, value in enumerate(samples) if abs(value) >= threshold]
        if not audible:
            raise ValueError('Silent audio: ' + item['source'])
        # Preserve breaths and every syllable; never truncate to a target duration.
        start = max(0, audible[0] - 720)
        end = min(len(samples), audible[-1] + 3840)
        trimmed = samples[start:end]
        peak_db, rms_db = levels(trimmed)
        target_rms, target_peak = (-24, -8) if item['kind'] == 'speech' else (-27, -10)
        gain_db = min(target_rms - rms_db, target_peak - peak_db)
        duration = len(trimmed) / 48000
        basename = f"{item['id']}{'-v'+str(item['assetVersion']) if item.get('assetVersion') else ''}-{item['take']}"
        master = SOURCE / (basename + '-master.wav')
        output = OUTPUT / (basename + '.mp3')
        run('ffmpeg', '-v', 'error', '-y', '-i', str(source), '-ar', '48000', '-c:a', 'pcm_f32le', str(master))
        fade_out = max(0, duration - .025)
        filters = f'aformat=sample_fmts=flt:channel_layouts=mono,atrim=start={start/48000}:end={end/48000},asetpts=PTS-STARTPTS,volume={gain_db}dB,afade=t=in:d=0.003,afade=t=out:st={fade_out}:d=0.025'
        run('ffmpeg', '-v', 'error', '-y', '-i', str(source), '-af', filters,
            '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '128k', str(output))
        decoded = pcm(output)
        out_peak, out_rms = levels(decoded)
        if out_peak > -3 or len(decoded) / 48000 > 5 or len(decoded) / 48000 < .12:
            raise ValueError('Audio outside limits: ' + basename)
        reports.append({**item, 'sourceSha256': source_hash,
                        'gameFile': output.relative_to(ROOT).as_posix(),
                        'master': master.relative_to(ROOT).as_posix(),
                        'durationSeconds': len(decoded) / 48000,
                        'peakDbFS': out_peak, 'rmsDbFS': out_rms, 'gainDb': gain_db,
                        'trimStartSeconds': start / 48000,
                        'sha256': hashlib.sha256(output.read_bytes()).hexdigest()})
    correction_path = SOURCE / 'gender-correction.json'
    correction = json.loads(correction_path.read_text(encoding='utf-8')) if correction_path.exists() else None
    credits_after = correction['creditsAfter'] if correction else 8408
    (SOURCE / 'processing-report.json').write_text(json.dumps({
        'provider': 'ElevenLabs official website', 'date': '2026-10-05',
        'files': reports, 'listeningAcceptance': 'Pending user listening; decoding is not listening',
        'creditsBefore': 8940, 'creditsAfter': credits_after,
        'creditsUsedThisSession': 8940 - credits_after, 'purchases': 0,
        'genderCorrection': correction,
        'unusedDrafts': 'One jade ping SFX group and four modern hello voice drafts, superseded by ancient-style greetings'
    }, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'PASS: {len(reports)} unique decodable greetings, ' +
          f"duration {min(r['durationSeconds'] for r in reports):.2f}–{max(r['durationSeconds'] for r in reports):.2f}s, " +
          f"peak maximum {max(r['peakDbFS'] for r in reports):.2f} dBFS")


if __name__ == '__main__':
    main()
