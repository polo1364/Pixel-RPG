"""Validate and normalize the approved service NPC voice batch, offline only."""
import hashlib
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BATCH = ROOT / 'art-source/audio/npc-individual-20261009'
REPORT = BATCH / 'processing-report.json'
spec = importlib.util.spec_from_file_location('greetings', ROOT / 'tools/prepare-npc-greetings.py')
audio = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audio)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    journal = json.loads((BATCH / 'generation-journal.json').read_text(encoding='utf-8'))
    prior = json.loads(REPORT.read_text(encoding='utf-8'))['files'] if REPORT.exists() else []
    cached = {(r['characterId'], r['take']): r for r in prior}
    rows, hashes = [], set()
    for job in journal['jobs']:
        if job['status'] != 'downloaded':
            continue
        source = ROOT / job['source']
        source_hash = digest(source)
        if source_hash != job['sourceSha256'] or source_hash in hashes:
            raise ValueError('Source changed or duplicated: ' + job['source'])
        hashes.add(source_hash)
        key = (job['characterId'], job['take'])
        old = cached.get(key)
        if old and old['sourceSha256'] == source_hash and digest(ROOT / old['gameFile']) == old['sha256'] and digest(ROOT / old['master']) == old['masterSha256']:
            rows.append({**old, **job})
            continue
        samples = audio.pcm(source)
        peak = max(abs(v) for v in samples)
        threshold = max(peak * .003, .00003)
        audible = [i for i, value in enumerate(samples) if abs(value) >= threshold]
        if not audible:
            raise ValueError('Silent source: ' + str(key))
        start, end = max(0, audible[0] - 720), min(len(samples), audible[-1] + 3840)
        peak_db, rms_db = audio.levels(samples[start:end])
        gain_db = min(-24 - rms_db, -8 - peak_db)
        duration = (end - start) / 48000
        output = ROOT / job['target']
        master = ROOT / job['target'].replace('assets/audio/', 'art-source/audio/').replace('.mp3', '-master.wav')
        output.parent.mkdir(parents=True, exist_ok=True)
        master.parent.mkdir(parents=True, exist_ok=True)
        if not old and (output.exists() or master.exists()):
            raise ValueError('Unregistered output already exists: ' + str(key))
        audio.run('ffmpeg', '-v', 'error', '-y', '-i', str(source), '-ar', '48000', '-ac', '1', '-c:a', 'pcm_f32le', str(master))
        filters = f'aformat=sample_fmts=flt:channel_layouts=mono,atrim=start={start/48000}:end={end/48000},asetpts=PTS-STARTPTS,volume={gain_db}dB,afade=t=in:d=0.003,afade=t=out:st={max(0,duration-.025)}:d=0.025'
        audio.run('ffmpeg', '-v', 'error', '-y', '-i', str(source), '-af', filters, '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '128k', str(output))
        decoded = audio.pcm(output)
        out_peak, out_rms = audio.levels(decoded)
        if out_peak > -3 or not .12 < len(decoded) / 48000 < 20:
            raise ValueError('Output outside audio limits: ' + str(key))
        rows.append({**job, 'gameFile': job['target'], 'master': master.relative_to(ROOT).as_posix(), 'masterSha256': digest(master), 'sha256': digest(output), 'durationSeconds': len(decoded)/48000, 'peakDbFS': out_peak, 'rmsDbFS': out_rms, 'gainDb': gain_db, 'trimStartSeconds': start/48000})
        # Keep each completed render resumable without marking any NPC ready.
        REPORT.write_text(json.dumps({'version': 1, 'files': rows, 'listeningAcceptance': 'Pending user listening; decoding is not listening'}, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    REPORT.write_text(json.dumps({'version': 1, 'files': rows, 'listeningAcceptance': 'Pending user listening; decoding is not listening'}, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(f'PASS: {len(rows)}/216 unique normalized clips; max peak {max(r["peakDbFS"] for r in rows):.2f} dBFS')


if __name__ == '__main__':
    main()
