'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { createServer, offlineText } = require('../desktop/server.cjs');

test('packaged server serves offline assets, ranges and rejects non-game paths', async t => {
  const root = path.resolve(__dirname, '../tmp/desktop-server-test');
  await fs.mkdir(path.join(root, 'assets'), { recursive: true });
  await fs.mkdir(path.join(root, 'vendor'), { recursive: true });
  await fs.mkdir(path.join(root, 'music'), { recursive: true });
  const musicName = '青禾村｜《禾風初行》.mp3';
  await fs.writeFile(path.join(root, 'music', musicName), 'music0123456789');
  await fs.writeFile(path.join(root, 'music', 'unsupported.exe'), 'blocked');
  await fs.writeFile(path.join(root, 'assets/movie.mp4'), '0123456789');
  await fs.writeFile(path.join(root, 'index.html'), '<script src="https://cdn.tailwindcss.com"></script>');
  const server = createServer(root);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const port = server.address().port;
  function request(url, headers = {}, method = 'GET') {
    return new Promise((resolve, reject) => {
      const req = http.request({ hostname: '127.0.0.1', port, path: url, headers, method }, res => {
        const chunks = []; res.on('data', c => chunks.push(c));
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString() }));
      }); req.on('error', reject); req.end();
    });
  }
  assert.match((await request('/')).body, /vendor\/tailwind.js/);
  let r = await request('/assets/movie.mp4', { Range: 'bytes=2-5' });
  assert.equal(r.status, 206); assert.equal(r.body, '2345'); assert.equal(r.headers['content-range'], 'bytes 2-5/10');
  r = await request('/assets/movie.mp4', { Range: 'bytes=-3' }); assert.equal(r.body, '789');
  r = await request('/assets/movie.mp4', { Range: 'bytes=8-' }); assert.equal(r.body, '89');
  r = await request('/assets/movie.mp4', {}, 'HEAD'); assert.equal(r.body, ''); assert.equal(r.headers['content-length'], '10');
  assert.equal((await request('/assets/movie.mp4', { Range: 'bytes=99-' })).status, 416);
  assert.equal((await request('/assets/movie.mp4', { Range: 'bytes=0-1,3-4' })).status, 416);
  const musicURL = '/music/' + encodeURIComponent(musicName);
  r = await request(musicURL); assert.equal(r.status, 200); assert.equal(r.body, 'music0123456789');
  assert.equal(r.headers['content-type'], 'audio/mpeg'); assert.equal(r.headers['accept-ranges'], 'bytes');
  r = await request(musicURL, { Range: 'bytes=5-8' }); assert.equal(r.status, 206); assert.equal(r.body, '0123');
  assert.equal(r.headers['content-range'], 'bytes 5-8/15');
  r = await request(musicURL, {}, 'HEAD'); assert.equal(r.status, 200); assert.equal(r.body, ''); assert.equal(r.headers['content-length'], '15');
  assert.equal((await request('/music/%2e%2e/package.json')).status, 403);
  assert.equal((await request('/music/track.mp3.bak')).status, 403);
  assert.equal((await request('/music/unsupported.exe')).status, 404);
  assert.equal((await request('/music/missing.mp3')).status, 404);
  assert.equal((await request('/assets/missing.png')).status, 404);
  assert.equal((await request('/assets/')).status, 404);
  assert.equal((await request('/assets/%2e%2e/package.json')).status, 403);
  assert.equal((await request('/assets/file.png.bak')).status, 403);
  assert.equal((await request('/desktop/main.cjs')).status, 404);
  assert.equal((await request('/.env')).status, 403);
  assert.equal((await request('/%FF')).status, 400);
  assert.equal((await request('/', { Host: 'foreign.example' })).status, 403);
  assert.equal((await request('/', {}, 'POST')).status, 405);
  assert.equal(offlineText('index.html', 'desktop/vendor/tailwind.js'), 'vendor/tailwind.js');
  assert.match(offlineText('css/tokens.css', "@import url('https://fonts.googleapis.com/css2?family=X');"), /\.\.\/vendor\/fonts.css/);
});
