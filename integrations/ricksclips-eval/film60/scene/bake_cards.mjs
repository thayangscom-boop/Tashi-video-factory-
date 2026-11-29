// Bakes every character state of the plan to SVG (cards/<key>.svg) + cards/index.json, with RicksClips puppet adapter unchanged.
// Variants: talk:true -> <key>@<viseme> (rest, AI, E, O, MBP, FV), blink:true -> <key>@blink.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const TP = '../../third_party/ricksclips/';
const pk = n => import(TP + 'vector2d_characters/' + n + '.mjs');
const [char2d, memes, memes2, memes3, bodies, cast, castkit, grips] = await Promise.all(['char2d', 'memes', 'memes2', 'memes3', 'bodies', 'cast', 'castkit', 'grips'].map(pk));
const { initPuppets, svgFor, CARD, metrics } = await import(TP + 'puppets.mjs');
const C = await import('./cast.mjs');
const { STATES } = await import('./shots.mjs');
const SPECS = { major: C.MAJOR, farmer: C.FARMER, minister: C.MINISTER, gunner1: C.GUNNER1, gunner2: C.GUNNER2 };
initPuppets({ char2d, memes, memes2, memes3, bodies, cast, castkit, castIndex: SPECS, grips, faceShadow: false });
export const VISEMES = ['rest', 'AI', 'E', 'O', 'MBP', 'FV'];

const out = path.join(HERE, 'cards'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const index = { CARD, metrics: {}, states: {}, visemes: VISEMES };
for (const who of Object.keys(SPECS)) index.metrics[who] = metrics({ puppet: 'cast:' + who });
const draw = (st) => st.who === 'emu' ? C.emuSVG(st, CARD) : svgFor({ puppet: 'cast:' + st.who }, { view: 'front', dir: 1, blink: null, mouth: null, prop: null, hand: null, ...st });
let n = 0; const put = (key, st) => { fs.writeFileSync(path.join(out, key + '.svg'), draw(st)); index.states[key] = st; n++; };
for (const [key, st] of Object.entries(STATES)) {
  put(key, st);
  if (st.talk) for (const v of VISEMES) put(key + '@' + v, { ...st, mouth: v });
  if (st.blink) put(key + '@blink', { ...st, blink: 'closed' });
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 1));
console.log('baked', n, 'cards');
