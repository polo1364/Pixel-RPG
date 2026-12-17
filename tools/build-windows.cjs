'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { offlineText } = require('../desktop/server.cjs');
const root = path.resolve(__dirname, '..');
const allowed = new Set(['.js', '.css', '.json', '.png', '.webp', '.jpg', '.mp3', '.mp4', '.svg', '.woff2', '.ttf', '.txt']);
// Release slimming: source art, previews and superseded opening renders are never loaded at runtime.
// Verified by searching js/css/html/json for each path (2026-11-06); keep this list in sync if loaders change.
const excludedDirs = ['assets/monsters/generated-v2', 'assets/pixel-characters/source', 'assets/ui-previews', 'assets/ui-icons/raw-black-bg'];
// Preview tools and retired UI layers only. Keep dynamically loaded workers.
const excludedFiles = new Set([
  'js/battle-ui-preview.js', 'css/battle-ui-preview.css',
  'js/skill-vfx-compare.js', 'css/skill-vfx-compare.css',
  'js/skill-vfx-preview.js', 'css/skill-vfx-preview.css', 'js/skill-vfx-renderer.js',
  'js/pixel-opening-data.js', 'css/pixel-ui-material.css'
]);
const openingKeep = ['assets/opening/timeline.json', 'assets/opening/story-v5/cinematic.mp4', 'assets/opening/story-v5/stills/', 'assets/opening/story-v5/reduced.mp4'];
// Optional smaller re-encodes of shipped media ({ 'assets/...': 'tmp/release-media/...' }). The v5 opening
// (8 Mbps 1080p) ships as rendered: no re-encode has been quality-checked against it yet.
const releaseMedia = {};
async function releaseCopy(rel, from) {
  const cached = releaseMedia[rel] && path.join(root, releaseMedia[rel]);
  if (!cached) return from;
  try {
    const [a, b] = await Promise.all([fs.stat(cached), fs.stat(from)]);
    if (a.mtimeMs >= b.mtimeMs) return cached;
  } catch (_) {}
  await fs.mkdir(path.dirname(cached), { recursive: true });
  const run = require('node:child_process').spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', from, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'copy', cached], { stdio: 'inherit' });
  if (run.status === 0) return cached;
  console.warn(`ffmpeg unavailable; shipping original ${rel}`);
  return from;
}
function shipped(rel, isDir) {
  if (excludedFiles.has(rel)) return false;
  if (excludedDirs.some(d => rel === d || rel.startsWith(d + '/'))) return false;
  if (rel === 'assets/opening' || !rel.startsWith('assets/opening/')) return true;
  // Directories stay walkable only when they lead to a kept opening file.
  return isDir ? openingKeep.some(k => k.startsWith(rel + '/')) : openingKeep.some(k => k.endsWith('/') ? rel.startsWith(k) : rel === k);
}

async function main() {
  const sources = JSON.parse(await fs.readFile(path.join(root, 'desktop/vendor/sources.json'), 'utf8'));
  for (const source of sources) {
    const bytes = await fs.readFile(path.join(root, 'desktop/vendor', source.filename));
    if (crypto.createHash('sha256').update(bytes).digest('hex') !== source.sha256) throw Error(`Vendor checksum mismatch: ${source.filename}`);
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const stage = path.join(root, 'tmp', 'windows-build', stamp);
  const output = path.join(root, 'dist', stamp);
  const manifest = [];
  async function copy(from, to) {
    const stat = await fs.lstat(from);
    if (stat.isSymbolicLink()) throw Error(`Refusing linked file: ${from}`);
    if (!shipped(path.relative(root, from).split(path.sep).join('/'), stat.isDirectory())) return;
    if (stat.isDirectory()) {
      await fs.mkdir(to, { recursive: true });
      for (const entry of await fs.readdir(from)) {
        if (entry.startsWith('.') || entry.includes('.bak') || entry === '__pycache__') continue;
        await copy(path.join(from, entry), path.join(to, entry));
      }
    } else if (allowed.has(path.extname(from))) {
      await fs.copyFile(await releaseCopy(path.relative(root, from).split(path.sep).join('/'), from), to);
    }
  }
  await fs.mkdir(stage, { recursive: true });
  for (const folder of ['assets', 'css', 'js', 'music']) {
    console.log(`Copying ${folder}...`);
    await copy(path.join(root, folder), path.join(stage, folder));
  }
  await copy(path.join(root, 'desktop/vendor'), path.join(stage, 'vendor'));
  await fs.mkdir(path.join(stage, 'desktop'));
  for (const name of ['main.cjs', 'server.cjs']) await fs.copyFile(path.join(root, 'desktop', name), path.join(stage, 'desktop', name));
  await fs.writeFile(path.join(stage, 'index.html'), offlineText('index.html', await fs.readFile(path.join(root, 'index.html'), 'utf8')));
  await fs.writeFile(path.join(stage, 'css/tokens.css'), offlineText('css/tokens.css', await fs.readFile(path.join(root, 'css/tokens.css'), 'utf8')));
  const pkg = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
  await fs.writeFile(path.join(stage, 'package.json'), JSON.stringify({ name: pkg.name, version: pkg.version, main: pkg.main }, null, 2));
  const { packager } = await import('@electron/packager');
  console.log('Packaging Windows x64...');
  const [appDir] = await packager({ dir: stage, out: output, name: 'Pixel-RPG',
    platform: 'win32', arch: 'x64', electronVersion: pkg.devDependencies.electron,
    tmpdir: path.join(root, 'tmp', 'electron-packager', stamp),
    asar: false, prune: false, executableName: 'Pixel-RPG',
    appVersion: pkg.version, win32metadata: { CompanyName: 'Pixel-RPG', ProductName: '仙途行旅 Pixel-RPG', FileDescription: '仙途行旅' } });
  await fs.copyFile(path.join(root, 'docs/WINDOWS_DESKTOP.md'), path.join(appDir, '使用說明.md'));
  console.log('Hashing packaged files...');
  const { createReadStream } = require('node:fs');
  async function walk(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const filename = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(filename);
      else {
        const hash = crypto.createHash('sha256');
        for await (const chunk of createReadStream(filename)) hash.update(chunk);
        manifest.push({ path: path.relative(appDir, filename).replaceAll('\\', '/'), bytes: (await fs.stat(filename)).size, sha256: hash.digest('hex') });
      }
    }
  }
  await walk(appDir);
  await fs.writeFile(path.join(output, 'manifest.json'), JSON.stringify({ appDir, files: manifest }, null, 2));
  await fs.writeFile(path.join(root, 'tmp/windows-latest.json'), JSON.stringify({ appDir, output, stage }, null, 2));
  console.log(JSON.stringify({ appDir, files: manifest.length, bytes: manifest.reduce((sum, f) => sum + f.bytes, 0) }));
}
main().catch(error => { console.error(error); process.exitCode = 1; });
