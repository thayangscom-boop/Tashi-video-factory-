// Render driver for the 8 s test.
//   node render.mjs --stills 0,45,120         -> review/stills/f_0000.png ...
//   node render.mjs --sheet                    -> review/contact_sheet.png (start / middle / end of every shot, v7 chk.py style)
//   node render.mjs --gates                    -> review/gate_report.md + .json (no pixels; projection only)
//   node render.mjs --full [--workers 2]       -> out/frames/f_0000.png ... (resumable: existing frames are skipped)
// On a Mac, Chrome draws with Metal through ANGLE: pass --gpu to use it (much faster than the software path used in the cloud).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.dirname(fileURLToPath(import.meta.url)), SERVE = path.dirname(ROOT), EP = path.basename(ROOT);   // serve the eval folder (shared node_modules)
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.otf': 'font/otf', '.woff2': 'font/woff2', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const p = path.join(SERVE, decodeURIComponent(req.url.split('?')[0])); if (!p.startsWith(SERVE) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL0 = `http://127.0.0.1:${server.address().port}/${EP}/scene/index.html` + (arg("--query") ? "?" + arg("--query") : "");

async function page(browser) {
  const p = await browser.newPage({ viewport: { width: 960, height: 540 } });
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); }); p.on('pageerror', e => console.log('[pageerror]', e.message));
  await p.goto(URL0); await p.waitForFunction(() => window.ENGINE_READY); const info = await p.evaluate(() => window.setup()); return { p, info };
}
const launch = () => chromium.launch({ args: arg('--gpu') ? ['--use-angle=metal', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const save = (file, dataUrl) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64')); };
const pad = n => String(n).padStart(4, '0');

const browser = await launch();
try {
  if (arg('--stills')) {
    const { p } = await page(browser);
    for (const f of String(arg('--stills')).split(',').map(Number)) { const t0 = Date.now(); save(`${ROOT}/review/stills/f_${pad(f)}.png`, await p.evaluate(([f, caps]) => window.renderFrame(f, { caps }), [f, !arg('--nocaps')])); console.log('frame', f, (Date.now() - t0) + ' ms'); }
  }
  if (arg('--sheet')) {
    const { p, info } = await page(browser); const cells = [];
    for (const s of info.shots) for (const u of (arg('--mid') ? [0.5] : [0.04, 0.5, 0.96])) { const f = Math.min(info.frames - 1, Math.round((s.t0 + u * s.dur) * 30)); cells.push({ f, label: `${s.id} ${s.move} · ${u === 0.5 ? 'mid' : u < .5 ? 'start' : 'end'} · f${f}`, png: await p.evaluate(f => window.renderFrame(f), f) }); console.log('sheet', s.id, u); }
    const dir = `${ROOT}/review/sheet_cells`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    cells.forEach((c, k) => save(`${dir}/${String(k).padStart(3, '0')}.png`, c.png)); fs.writeFileSync(`${dir}/labels.json`, JSON.stringify(cells.map(c => c.label)));
    console.log('cells written; tile with tools/tile.py');
  }
  if (arg('--gates')) {
    const { p, info } = await page(browser); const probes = [];
    for (let f = 0; f < info.frames; f++) { await p.evaluate(f => window.renderFrame(f, { png: false, dry: true }), f); probes.push(await p.evaluate(f => window.probe(f), f)); }
    for (let i = 1; i < probes.length; i++) probes[i].speed = probes[i].shot === probes[i - 1].shot ? await p.evaluate(([a, b]) => window.camSpeed(a, b), [probes[i - 1].cam, probes[i].cam]) : null;
    const words = JSON.parse(fs.readFileSync(`${ROOT}/voice/words.json`)); const { runGates } = await import('./tools/gates.mjs');
    const rep = runGates(probes, info, words); fs.mkdirSync(`${ROOT}/review`, { recursive: true }); fs.writeFileSync(`${ROOT}/review/gate_report.json`, JSON.stringify({ gates: rep.gates, shots: info.shots }, null, 1)); fs.writeFileSync(`${ROOT}/review/gate_report.md`, rep.md); console.log(rep.md);
  }
  if (arg('--full')) {
    const nW = Number(arg('--workers', 2)), out = `${ROOT}/out/frames`; fs.mkdirSync(out, { recursive: true });
    const first = await page(browser); const info = first.info; await first.p.close(); const todo = [...Array(info.frames).keys()].filter(f => !fs.existsSync(`${out}/f_${pad(f)}.png`)); let next = 0, done = 0; const t0 = Date.now();
    const retry = [];   // a crashed browser (out of memory) is replaced and its frame is rendered again
    await Promise.all([...Array(nW)].map(async () => { let b = await launch(), { p } = await page(b);
      while (next < todo.length || retry.length) { const f = retry.length ? retry.pop() : todo[next++];
        try { save(`${out}/f_${pad(f)}.png`, await p.evaluate(f => window.renderFrame(f), f)); if (++done % 20 === 0) console.log(`${done}/${todo.length} frames, ${((Date.now() - t0) / done / 1000).toFixed(2)} s/frame`); }
        catch (e) { console.log('worker restart at frame', f, String(e.message).slice(0, 60)); retry.push(f); try { await b.close(); } catch {} b = await launch(); ({ p } = await page(b)); } }
      await b.close(); }));
    console.log('left', info.frames - fs.readdirSync(out).length);
  }
} finally { await browser.close(); server.close(); }
