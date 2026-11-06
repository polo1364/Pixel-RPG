"""Run isolated local regression suites and retain per-suite evidence."""
import argparse
import concurrent.futures
import json
import os
from pathlib import Path
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('tests', nargs='+')
parser.add_argument('--group', required=True)
parser.add_argument('--jobs', type=int, default=2)
parser.add_argument('--timeout', type=int, default=300)
args = parser.parse_args()
out = ROOT / 'tmp' / 'full-simulation' / args.group
out.mkdir(parents=True, exist_ok=True)

def run_test(name):
    target = (ROOT / name).resolve()
    if not target.is_relative_to(ROOT / 'tests') or not target.is_file():
        raise ValueError('Expected an existing test inside this project: ' + name)
    start = time.monotonic()
    log = out / (target.stem + '.log')
    timed_out = False
    with log.open('w', encoding='utf-8') as stream:
        process = subprocess.Popen(['node', str(target)], cwd=ROOT, stdout=stream, stderr=subprocess.STDOUT)
        try:
            code = process.wait(timeout=args.timeout)
        except subprocess.TimeoutExpired:
            timed_out = True
            if os.name == 'nt':
                subprocess.run(['taskkill', '/PID', str(process.pid), '/T', '/F'], capture_output=True)
            else:
                process.kill()
            process.wait()
            code = -1
    return {'test':name, 'exitCode':code, 'passed':code == 0, 'timedOut':timed_out,
            'seconds':round(time.monotonic()-start, 2), 'log':str(log.relative_to(ROOT))}

results = []
with concurrent.futures.ThreadPoolExecutor(max_workers=args.jobs) as pool:
    futures = [pool.submit(run_test, name) for name in args.tests]
    for future in concurrent.futures.as_completed(futures):
        result = future.result()
        results.append(result)
        (out / 'results.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
        print(('PASS ' if result['passed'] else 'FAIL ') + result['test'], flush=True)
print(json.dumps({'total':len(results),'passed':sum(r['passed'] for r in results)}), flush=True)
raise SystemExit(0 if all(r['passed'] for r in results) else 1)
