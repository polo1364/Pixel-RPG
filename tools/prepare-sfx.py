"""Prepare already-downloaded ElevenLabs audio; never contacts the provider."""
from array import array
import hashlib
import json
import math
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'art-source/audio/sfx'
OUTPUT = ROOT / 'assets/audio/sfx'
MONO_FILTER = 'aformat=sample_fmts=flt:channel_layouts=mono'


def run(*args):
    result = subprocess.run(args, capture_output=True, check=True)
    return result.stdout


def pcm(path, mono=True):
    # Keep float headroom and the same downmix in analysis and game rendering.
    # Integer PCM would saturate Opus overshoot before gain can be measured.
    values = array('f')
    filters = ('-af', MONO_FILTER) if mono else ()
    values.frombytes(run('ffmpeg', '-v', 'error', '-i', str(path), *filters,
                        '-f', 'f32le', '-ar', '48000', '-'))
    return values


def db(value):
    return 20 * math.log10(max(value, 1e-9))


def rms_db(samples):
    return db(math.sqrt(sum(value ** 2 for value in samples) / len(samples)))


def preflight(files, cues):
    """Reject ambiguous or duplicate inputs before writing any derived files."""
    prepared, seen, hashes = [], set(), {}
    for item in files:
        cue = cues.get(item['id'])
        if cue is None:
            raise ValueError('Unknown cue: ' + str(item['id']))
        take = item['take']
        allowed = (1, 2) if cue['id'] in ('attack', 'hit') else (1,)
        if type(take) is not int or take not in allowed:
            raise ValueError('Invalid cue take: ' + str((cue['id'], take)))
        key = (cue['id'], take)
        if key in seen:
            raise ValueError('Duplicate cue take: ' + str(key))
        seen.add(key)
        source = (ROOT / item['file']).resolve()
        if not source.is_relative_to(SOURCE.resolve()):
            raise ValueError('Source escapes audio source directory')
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        cue_hashes = hashes.setdefault(cue['id'], set())
        if digest in cue_hashes:
            raise ValueError('Duplicate source audio for cue: ' + cue['id'])
        cue_hashes.add(digest)
        prepared.append((item, cue, source, digest))
    missing = {}
    for cue in cues.values():
        expected = (1, 2) if cue['id'] in ('attack', 'hit') else (1,)
        absent = [take for take in expected if (cue['id'], take) not in seen]
        if absent:
            missing[cue['id']] = absent
    return prepared, missing


def main():
    catalog = json.loads((SOURCE / 'catalog.json').read_text(encoding='utf-8'))
    downloads = json.loads((SOURCE / 'downloads.json').read_text(encoding='utf-8'))
    cues = {cue['id']: cue for cue in catalog['cues']}
    prepared, missing_takes = preflight(downloads['files'], cues)
    reports, sound_manifest = [], {}
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for item, cue, source, source_hash in prepared:
        samples = pcm(source)
        if not samples:
            raise ValueError('Empty audio: ' + source.name)
        peak = max(abs(v) for v in samples)
        if peak < 100 / 32768:
            raise ValueError('Silent or unusably quiet audio: ' + source.name)
        # Preserve a 10ms lead and 35ms tail around audible material.
        threshold = max(50 / 32768, peak * 0.005)
        audible = [i for i, value in enumerate(samples) if abs(value) >= threshold]
        begin = max(0, audible[0] - 480)
        natural_end = min(len(samples), audible[-1] + 1680)
        target = cue['targetSeconds']
        end = min(natural_end, begin + int(target * 48000))
        discarded_tail = samples[end:natural_end]
        length = (end - begin) / 48000
        if length < 0.08:
            raise ValueError('Too short: ' + source.name)
        active = [value for value in samples[begin:end] if abs(value) >= threshold]
        rms = math.sqrt(sum(v * v for v in active) / len(active))
        is_ui = cue['group'] == 'ui'
        rms_target = -25 if is_ui else -22
        peak_limit = -9 if is_ui else -6
        gain = min(rms_target - db(rms), peak_limit - db(peak))
        stem = cue['id'] + ('-%02d' % item['take'] if cue['id'] in ('attack', 'hit') else '')
        master = SOURCE / (stem + '-master.wav')
        output = OUTPUT / (stem + '.mp3')
        # Float WAV retains full duration/channels and valid decoded Opus overshoot.
        # It is a PCM decoding of the retained Opus, not a lossless provider source.
        run('ffmpeg', '-v', 'error', '-y', '-i', str(source), '-ar', '48000',
            '-c:a', 'pcm_f32le', str(master))
        master_samples = pcm(master, mono=False)
        master_peak = max(abs(value) for value in master_samples)
        filters = ','.join([
            MONO_FILTER,
            'atrim=start=%.6f:end=%.6f' % (begin / 48000, end / 48000),
            'asetpts=PTS-STARTPTS', 'volume=%.5fdB' % gain,
            'afade=t=in:d=0.003', 'afade=t=out:st=%.6f:d=0.020' % max(0, length - .020)
        ])
        run('ffmpeg', '-v', 'error', '-y', '-i', str(master), '-af', filters,
            '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '128k', str(output))
        final = pcm(output)
        if not final:
            raise ValueError('Empty encoded output: ' + output.name)
        final_peak = db(max(abs(v) for v in final))
        if final_peak > -3:
            raise ValueError('Encoded output exceeds -3dBFS: ' + output.name)
        relative = output.relative_to(ROOT).as_posix()
        master_relative = master.relative_to(ROOT).as_posix()
        entry = sound_manifest.setdefault(cue['id'], {'label': cue['label'], 'group': cue['group'], 'sources': [], 'masters': []})
        entry['sources'].append(relative)
        entry['masters'].append(master_relative)
        reports.append({'id': cue['id'], 'take': item['take'], 'file': relative,
                        'master': master_relative, 'original': item['file'],
                        'sourceAssetId': item.get('sourceAssetId'), 'duration': len(final) / 48000,
                        'peakDbfs': round(final_peak, 2), 'gainDb': round(gain, 2),
                        'sourceMonoPeakDbfs': round(db(peak), 2),
                        'masterPeakDbfs': round(db(master_peak), 2),
                        'sourceFloatOvershoot': master_peak > 1,
                        'finalSamplesAtFullScale': sum(abs(value) >= 1 for value in final),
                        'finalRmsDbfs': round(rms_db(final), 2),
                        'activeRmsTargetDbfs': rms_target,
                        'activeRmsAfterGainDbfs': round(db(rms) + gain, 2),
                        'trimStart': round(begin / 48000, 6), 'trimEnd': round(end / 48000, 6),
                        'truncatedSeconds': round(len(discarded_tail) / 48000, 6),
                        'discardedTailPeakDbfs': round(db(max(abs(v) for v in discarded_tail)), 2) if discarded_tail else None,
                        'discardedTailRmsDbfs': round(rms_db(discarded_tail), 2) if discarded_tail else None,
                        'sourceSha256': source_hash,
                        'sha256': hashlib.sha256(output.read_bytes()).hexdigest()})
    for cue in catalog['cues']:
        sound_manifest.setdefault(cue['id'], {'label': cue['label'], 'group': cue['group'], 'sources': [], 'masters': []})
    # NPC opening now uses spoken greetings; keep the original SFX in the archive.
    greetings_report = ROOT / 'art-source/audio/npc-voices/processing-report.json'
    if greetings_report.exists():
        greetings = json.loads(greetings_report.read_text(encoding='utf-8'))['files']
        default = sorted((r for r in greetings if r['id'] == 'adult-female'), key=lambda r: r['take'])
        sound_manifest['npc_open'].update(sources=[r['gameFile'] for r in default],
                                          masters=[r['master'] for r in default])
    manifest = {'version': 1, 'provider': 'ElevenLabs Sound Effects', 'sounds': sound_manifest}
    (ROOT / 'js/pixel-audio-manifest.js').write_text(
        '// Retained originals and conversion evidence: art-source/audio/sfx/\n'
        'window.PixelAudioManifest = ' + json.dumps(manifest, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
    report = {'files': reports, 'readyTypes': len({r['id'] for r in reports}),
              'completeTypes': len(cues) - len(missing_takes), 'missingTakes': missing_takes,
              'pendingTypes': [cue['id'] for cue in catalog['cues'] if not sound_manifest[cue['id']]['sources']],
              'measurementNote': 'Float analysis and rendering use the same mono downmix before gain. Final RMS covers the entire encoded clip. Source float overshoot is retained in the master without clipping. Discarded-tail levels are measured on the decoded mono source before gain; a fade does not certify the shortened cue is perceptually complete.',
              'listeningVerified': False, 'sourceFormat': 'Provider Opus retained; WAV is a full-length 32-bit float PCM decoding of that original with its channel count preserved.'}
    (SOURCE / 'processing-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'processedFiles': len(reports), 'readyTypes': report['readyTypes'],
                      'completeTypes': report['completeTypes'], 'missingTakes': missing_takes,
                      'pendingTypes': report['pendingTypes']}))


if __name__ == '__main__':
    main()
