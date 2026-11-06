"""Build a read-only evidence index for the 2026-10-08 isolated playthrough."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tmp/full-simulation'

def read(relative):
    return json.loads((ROOT / relative).read_text(encoding='utf-8'))

latest = {}
attempts = []
for file in OUT.glob('*/results.json'):
    value = json.loads(file.read_text(encoding='utf-8'))
    if isinstance(value, list):
        for result in value:
            if 'test' in result and 'passed' in result:
                log = ROOT / result['log']
                attempts.append((log.stat().st_mtime, result))
for _, result in sorted(attempts, key=lambda row: row[0]):
    latest[result['test']] = result

# These suites were run directly by the content workers rather than the runner.
for test, receipt in {
    'test-pixel-starter-mounts-browser.cjs': 'tmp/full-simulation/mounts/starter/results.json',
    'test-pixel-mount-quests-browser.cjs': 'tmp/full-simulation/mounts/quests/results.json',
    'test-pixel-mounts-browser.cjs': 'tmp/full-simulation/mounts/riding/results.json',
    'test-pixel-quest-guidance-browser.cjs': 'tmp/full-simulation/story/guidance/results.json',
    'test-pixel-quest-log-browser.cjs': 'tmp/full-simulation/story/quest-log/results.json',
    'test-pixel-prop-collision-browser.cjs': 'tmp/prop-collision-qa/results.json',
    'test-pixel-roads-browser.cjs': 'tmp/roads-qa/results.json',
}.items():
    data = read(receipt)
    assert data['checks'] and not data['errors'], receipt
    latest['tests/' + test] = {'test': 'tests/' + test, 'passed': True,
                              'checks': data['checks'], 'receipt': receipt}

sources = [
    'tmp/full-simulation/story/run-summary.json',
    'tmp/full-simulation/challenges/coverage-summary.json',
    'tmp/full-simulation/catalog/results.json',
    'tmp/full-simulation/equipment/results.json',
    'tmp/full-simulation/equipment/supplement-results.json',
    'tmp/full-simulation/skills/results.json',
    'tmp/full-simulation/skills/browser-results.json',
    'tmp/full-simulation/skills/red-green-probe.json',
    'tmp/full-simulation/npc-audio/results.json',
    'tmp/full-simulation/saves/results.json',
    'tmp/full-simulation/equipment/affixes/results.json',
    'tmp/full-simulation/equipment/affixes/acquisition-results.json',
    'tmp/full-simulation/equipment/affixes/final-repair-review.json',
    'tmp/full-simulation/affix-integration-review/results.json',
    'tmp/full-simulation/challenges/after-shield-safety.json',
    'tmp/full-simulation/challenges/after-affix-final.json',
]
manifest = {
    'method': 'Index of actual local receipts; counts of cases, assertions and UI runs are kept separate.',
    'runnerSuites': sorted(latest.values(), key=lambda r: r['test']),
    'runnerSummary': {'total': len(latest), 'passed': sum(r['passed'] for r in latest.values()),
                      'unresolved': [r['test'] for r in latest.values() if not r['passed']]},
    'productionHashes': {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest()
                         for name in ['js/game.js', 'js/game2.js', 'js/pixel-journey.js']},
    'receipts': [{'file': name, 'sha256': hashlib.sha256((ROOT / name).read_bytes()).hexdigest()}
                 for name in sources],
    'catalog': {},
    'limitations': [
        'Resource, position, time and RNG fixtures exercise production flows, not natural numerical balance.',
        'All finite IDs does not mean every equipment, skill, RNG or battle-state combination.',
        'Infinite tower is sampled through floor 100 plus finite branch boundaries.',
        'Desktop and touch-emulated mobile are distinct from a physical phone.',
        'Historical failures are retained in prior logs; runnerSummary reports each suite latest result, not a new full rerun.',
    ],
}
for result in read('tmp/full-simulation/catalog/results.json')['results']:
    phase = manifest['catalog'].setdefault(result['phase'], {'cases': 0, 'passed': 0})
    phase['cases'] += 1
    phase['passed'] += bool(result['ok'])
(OUT / 'verification-index.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(manifest['runnerSummary'], ensure_ascii=False))
