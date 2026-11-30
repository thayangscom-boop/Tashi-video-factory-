// Bakes every character state of the plan to SVG (cards/<key>.svg) + cards/index.json, with the RicksClips puppet adapter unchanged.
// Rig characters: SPECS in cast.mjs. Mike and the hens: birdSVG (original cards). Variants: talk -> <key>@<viseme>, blink -> <key>@blink.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const TP = '../../third_party/ricksclips/';
const pk = n => import(TP + 'vector2d_characters/' + n + '.mjs');
const [char2d, memes, memes2, memes3, bodies, cast, castkit, grips] = await Promise.all(['char2d', 'memes', 'memes2', 'memes3', 'bodies', 'cast', 'castkit', 'grips'].map(pk));
const { initPuppets, svgFor, CARD, metrics } = await import(TP + 'puppets.mjs');
const C = await import('./cast.mjs');
const { STATES, CAST } = await import('./shots.mjs');
initPuppets({ char2d, memes, memes2, memes3, bodies, cast, castkit, castIndex: C.SPECS, grips, faceShadow: false });
const VISEMES = ['rest', 'AI', 'E', 'O', 'MBP', 'FV'];
const BEARS = new Set(['bear', 'cub']);
const out = path.join(HERE, 'cards'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const index = { CARD, metrics: {}, states: {}, visemes: VISEMES };
for (const who of Object.keys(CAST)) index.metrics[who] = who === 'bear' ? { px: C.BEAR_PX.upright, headPx: 260, hy: CARD.GY - C.BEAR_PX.upright + 120 } : who === 'cub' ? { px: C.BEAR_PX.sit, headPx: 300, hy: CARD.GY - C.BEAR_PX.sit + 150 } : metrics({ puppet: 'cast:' + who });
const draw = st => BEARS.has(st.who) ? C.bearSVG(st, CARD) : svgFor({ puppet: 'cast:' + st.who }, { view: 'front', dir: 1, blink: null, mouth: null, prop: null, hand: null, ...st });
let n = 0; const put = (key, st) => { fs.writeFileSync(path.join(out, key + '.svg'), draw(st)); index.states[key] = st; n++; };
for (const [key, st] of Object.entries(STATES)) { put(key, st); if (st.talk) for (const v of VISEMES) put(key + '@' + v, { ...st, mouth: v }); if (st.blink) put(key + '@blink', { ...st, blink: 'closed' }); }
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 1));
console.log('baked', n, 'cards');
