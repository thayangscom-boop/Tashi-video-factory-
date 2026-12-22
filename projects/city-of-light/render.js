// node render.js snaps <mode>        one or more stills per shot -> build/snaps (mode: comma list of positions 0..1)
// node render.js frames <w> <n>      renders frames where (frame/48|0) % n == w -> build/frames (resumable)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); const [mode, a, b, c] = process.argv.slice(2), FPS = 24;
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] }), p = await br.newPage(); let bad = 0;
  p.on('pageerror', e => { bad = 1; console.log('ERR', e.message, (e.stack || '').slice(0, 300)); }); p.on('console', m => { if (m.type() === 'error') { bad = 1; console.log(m.text().slice(0, 900)); } });
  await p.goto('file://' + path.join(__dirname, 'index.html') + (mode === 'snaps' ? '?w=' + (c || 540) : '')); await p.evaluate(() => READY); const { SHOTS, DUR, CUES } = await p.evaluate(() => ({ SHOTS, DUR, CUES }));
  if (mode === 'cues') { fs.writeFileSync('build/cues.json', JSON.stringify({ SHOTS, DUR, ...CUES })); console.log(SHOTS.length, 'shots'); }
  const save = async (t, f) => { await p.evaluate(t => seek(t), t); fs.writeFileSync(f + '.part', Buffer.from((await p.evaluate(() => grab())).split(',')[1], 'base64')); fs.renameSync(f + '.part', f); };
  if (mode === 'snaps') { fs.mkdirSync('build/snaps', { recursive: true }); const [w, n] = (b || '0/1').split('/').map(Number); let k = 0; for (let i = 0; i < SHOTS.length; i++) if (!process.env.ONLY || process.env.ONLY.split(',').includes(String(i))) for (const u of a.split(',').map(Number)) if (k++ % n === w) await save(SHOTS[i] + u * ((SHOTS[i + 1] ?? DUR) - SHOTS[i]), `build/snaps/${String(i).padStart(2, '0')}_${u.toFixed(2)}.jpg`); }
  if (mode === 'frames') { fs.mkdirSync('build/frames', { recursive: true }); const N = Math.round(DUR * FPS); for (let i = 0; i < N; i++) { const f = `build/frames/${String(i).padStart(5, '0')}.jpg`; if ((i / 48 | 0) % +b !== +a || fs.existsSync(f)) continue; await save(i / FPS, f); if (bad) process.exit(1); } console.log('worker', a, 'done'); }
  await br.close();
})();
