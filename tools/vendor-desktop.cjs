'use strict';
// Explicit refresh tool. Normal builds use checked-in vendor bytes, never the network.
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const out = path.resolve(__dirname, '../desktop/vendor');
async function main() {
  await fs.mkdir(out, { recursive: true });
  const sources = [];
  async function download(url, filename) {
    const response = await fetch(url);
    if (!response.ok) throw Error(`${response.status}: ${url}`);
    let bytes = Buffer.from(await response.arrayBuffer());
    const metadata = { filename, url };
    if (filename === 'tailwind.js') {
      // The Play CDN writes its entire sheet even for non-utility class names.
      // Keep the existing CSSOM when opening a battle has not changed any rule.
      metadata.upstreamSha256 = crypto.createHash('sha256').update(bytes).digest('hex');
      if (metadata.upstreamSha256 !== '176e894661aa9cdc9a5cba6c720044cbbf7b8bd80d1c9a142a7c24b1b6c50d15') throw Error('Review Tailwind update before applying CSS write guard');
      let script = bytes.toString().replace('Yt.textContent=i', 'Yt.textContent!==i&&(Yt.textContent=i)');
      // It also re-reads every class on the page after any DOM change, several times per
      // battle frame. Look only at the nodes that changed, and stop unless one is new.
      const scan = 'await pf(e)}).observe(document.documentElement,';
      if (script.split(scan).length !== 2) throw Error('Review Tailwind update before applying class scan guard');
      script = script.replace(scan, () => 'if(!e&&!Ev&&Yt&&Yt.isConnected){let s=n=>[...n.classList].some(o=>!ff.has(o));if(!r.some(n=>n.type==="attributes"?s(n.target):[...n.addedNodes].some(o=>o.nodeType===1&&(s(o)||[...o.querySelectorAll("[class]")].some(s)))))return}await pf(e)}).observe(document.documentElement,');
      bytes = Buffer.from(script);
    }
    await fs.writeFile(path.join(out, filename), bytes);
    sources.push({ ...metadata, sha256: crypto.createHash('sha256').update(bytes).digest('hex') });
    return bytes;
  }
  await download('https://cdn.tailwindcss.com/3.4.17', 'tailwind.js');
  await download('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js', 'gsap.min.js');
  let css = (await download('https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&family=ZCOOL+QingKe+HuangYou&display=swap', 'fonts.css')).toString();
  let n = 0;
  for (const url of new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)\s]+/g))) {
    const name = `font-${++n}${path.extname(new URL(url).pathname)}`;
    await download(url, name);
    css = css.replaceAll(url, name);
  }
  await fs.writeFile(path.join(out, 'fonts.css'), css);
  sources.find(x => x.filename === 'fonts.css').sha256 = crypto.createHash('sha256').update(css).digest('hex');
  await download('https://raw.githubusercontent.com/tailwindlabs/tailwindcss/v3.4.17/LICENSE', 'TAILWIND-LICENSE.txt');
  await download('https://cdn.jsdelivr.net/npm/gsap@3.13.0/README.md', 'GSAP-README.txt');
  await download('https://raw.githubusercontent.com/google/fonts/main/ofl/mashanzheng/OFL.txt', 'MA-SHAN-ZHENG-LICENSE.txt');
  await download('https://raw.githubusercontent.com/google/fonts/main/ofl/zcoolqingkehuangyou/OFL.txt', 'ZCOOL-LICENSE.txt');
  await fs.writeFile(path.join(out, 'sources.json'), JSON.stringify(sources, null, 2));
  console.log(`Vendored ${sources.length} resources including ${n} font files.`);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
