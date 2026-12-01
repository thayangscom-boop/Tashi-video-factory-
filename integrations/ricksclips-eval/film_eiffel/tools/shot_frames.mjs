// prints the middle frame of the given shots: node tools/shot_frames.mjs s05,s18
import fs from 'node:fs';
const { SHOTS, FPS, TAIL_S } = await import('../scene/shots.mjs');
const W = JSON.parse(fs.readFileSync(new URL('../voice/words.json', import.meta.url))).words;
const cue = ([w, n = 0, line, off = 0]) => W.filter(x => x.w.toLowerCase() === String(w).toLowerCase() && (!line || x.line === line))[n].s + off;
const sh = SHOTS.map(s => ({ id: s.id, t0: cue(s.from) })).sort((a, b) => a.t0 - b.t0); sh[0].t0 = 0; const END = W[W.length - 1].e + TAIL_S;
const want = (process.argv[2] || '').split(',');
console.log(sh.map((s, i) => [s.id, Math.round((s.t0 + ((sh[i + 1]?.t0 ?? END) - s.t0) * (+process.argv[3] || 0.5)) * FPS)]).filter(([id]) => want.includes(id)).map(x => x[1]).join(','));
