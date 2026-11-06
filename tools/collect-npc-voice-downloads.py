"""Bind explicitly observed provider downloads to the approved NPC voice queue."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
JOURNAL = ROOT / 'art-source/audio/npc-individual-20261009/generation-journal.json'

def main():
    journal = json.loads(JOURNAL.read_text(encoding='utf-8'))
    jobs = {(j['characterId'], j['take']): j for j in journal['jobs']}
    for record in json.load(sys.stdin):
        job = jobs[(record['id'], record['take'])]
        if record.get('text') != job['text']:
            raise ValueError('Download text must match the approved phrase')
        source = Path(record['path']).resolve()
        if source.parent != (Path.home() / 'Downloads').resolve() or source.suffix != '.mp3':
            raise ValueError('Expected an explicitly observed MP3 download')
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        if job['status'] == 'downloaded':
            if job['sourceSha256'] != digest:
                raise ValueError('Existing receipt differs; do not overwrite it')
            if record.get('variant') is not None:
                job['providerVariant'] = record['variant']
            continue
        probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', str(source)], check=True, capture_output=True, text=True)
        duration = float(json.loads(probe.stdout)['format']['duration'])
        if not .12 < duration < 20:
            raise ValueError('Unexpected speech duration')
        target = JOURNAL.parent / f"{job['characterId']}-{job['take']}-source.mp3"
        if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() != digest:
            raise ValueError('Conflicting source file')
        if not target.exists():
            shutil.copy2(source, target)
        job.update(status='downloaded', voice=record['voice'], source=target.relative_to(ROOT).as_posix(),
                   sourceSha256=digest, providerDownloadName=source.name, sourceDuration=duration,
                   historyId=record.get('historyId'), providerVariant=record.get('variant'))
    temp = JOURNAL.with_suffix('.tmp')
    temp.write_text(json.dumps(journal, ensure_ascii=False, indent=2), encoding='utf-8')
    temp.replace(JOURNAL)
    print('Downloaded', sum(j['status'] == 'downloaded' for j in journal['jobs']), '/', len(journal['jobs']))

if __name__ == '__main__':
    main()
