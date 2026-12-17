'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = 8322;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };

function offlineText(relative, text) {
  if (relative === 'index.html') return text
    .replace('desktop/vendor/tailwind.js', 'vendor/tailwind.js')
    .replace('https://cdn.tailwindcss.com', 'vendor/tailwind.js')
    .replace('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js', 'vendor/gsap.min.js');
  if (relative === 'css/tokens.css') return text.replace(
    /https:\/\/fonts\.googleapis\.com\/css2\?[^']+/, '../vendor/fonts.css');
  return text;
}

function createServer(root, vendorRoot = path.join(root, 'vendor')) {
  const roots = [fs.realpathSync(root), fs.realpathSync(vendorRoot)];
  return http.createServer(async (req, res) => {
    const fail = status => { res.writeHead(status); res.end(); };
    if (!['GET', 'HEAD'].includes(req.method)) return fail(405);
    if (!/^127\.0\.0\.1:\d+$/.test(req.headers.host || '')) return fail(403);
    let relative;
    try { relative = decodeURIComponent(req.url.split('?')[0]).replace(/^\//, '') || 'index.html'; }
    catch { return fail(400); }
    if (relative.includes('\\') || relative.includes(':') || relative.includes('\0') ||
        relative.split('/').some(p => p.startsWith('.')) || /\.bak/i.test(relative)) return fail(403);
    if (relative !== 'index.html' && !/^(assets|css|js|vendor|music)\//.test(relative)) return fail(404);
    const vendor = relative.startsWith('vendor/');
    const base = roots[vendor ? 1 : 0];
    let filename;
    try {
      filename = await fs.promises.realpath(path.join(base, vendor ? relative.slice(7) : relative));
      if (!filename.startsWith(base + path.sep)) return fail(403);
      const stat = await fs.promises.stat(filename);
      if (!stat.isFile()) return fail(404);
      const type = TYPES[path.extname(filename).toLowerCase()];
      if (!type) return fail(404);
      const headers = { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
      if (relative === 'index.html' || relative === 'css/tokens.css') {
        const body = Buffer.from(offlineText(relative, await fs.promises.readFile(filename, 'utf8')));
        res.writeHead(200, { ...headers, 'Content-Length': body.length });
        return res.end(req.method === 'HEAD' ? undefined : body);
      }
      let start = 0, end = stat.size - 1, status = 200;
      if (req.headers.range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        if (!match || (!match[1] && !match[2])) return fail(416);
        if (!match[1]) start = Math.max(0, stat.size - Number(match[2]));
        else { start = Number(match[1]); if (match[2]) end = Math.min(end, Number(match[2])); }
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= stat.size) {
          res.setHeader('Content-Range', `bytes */${stat.size}`); return fail(416);
        }
        status = 206;
        headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
      }
      res.writeHead(status, { ...headers, 'Content-Length': Math.max(0, end - start + 1) });
      if (req.method === 'HEAD' || !stat.size) return res.end();
      const stream = fs.createReadStream(filename, { start, end });
      stream.on('error', () => res.destroy());
      res.on('close', () => stream.destroy());
      stream.pipe(res);
    } catch (error) {
      if (!res.headersSent) fail(error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : 500);
      else res.destroy();
    }
  });
}
module.exports = { PORT, createServer, offlineText };
