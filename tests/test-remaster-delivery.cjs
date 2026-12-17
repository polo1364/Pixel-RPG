'use strict';
// Run after test-remaster-files. Optional second argument is a built Windows manifest.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const report = JSON.parse(fs.readFileSync('tmp/art-remaster-v2/audit.json'));
const assets = report.filter(r => r.state === 'exported');
const errors = [];
async function run() {
    assert(assets.length > 0);
    assert(!report.some(r => r.scope !== 'excluded' && r.state !== 'exported'));
    if (process.argv[2]) {
        const { files } = JSON.parse(fs.readFileSync(process.argv[2]));
        const hashes = new Map(files.map(f => [f.path, f.sha256]));
        for (const file of hashes.keys()) {
            assert(!/^resources\/app\/(?:css|js)\/(?:battle-ui-preview|skill-vfx-(?:preview|compare|renderer)|pixel-opening-data|pixel-ui-material)\.(?:css|js)$/.test(file), file);
        }
        assert(hashes.has('resources/app/js/pixel-ultimate-worker.js'), 'Missing battle worker');
        let shipped = 0;
        for (const r of report) {
            const digest = hashes.get('resources/app/' + r.file);
            if (!digest && ['excluded', 'editor'].includes(r.scope)) continue;
            if (!digest || digest !== r.current || r.state !== 'exported') errors.push(r.file);
            else shipped++;
        }
        console.log('Packaged', shipped, 'errors', errors.length);
    } else {
        let next = 0;
        async function worker() {
            while (next < assets.length) {
                const { file, current } = assets[next++];
                try {
                    const response = await fetch('http://127.0.0.1:8322/' + file, {signal: AbortSignal.timeout(30000)});
                    assert.equal(response.status, 200);
                    const hash = crypto.createHash('sha256');
                    for await (const chunk of response.body) hash.update(chunk);
                    assert.equal(hash.digest('hex'), current);
                } catch (e) { errors.push([file, e.message]); }
            }
        }
        await Promise.all(Array.from({length: 4}, worker));
        console.log('HTTP', assets.length, 'errors', errors.length);
    }
    assert.deepEqual(errors.slice(0, 10), []);
}
run().catch(e => {console.error(e); process.exitCode = 1;});
