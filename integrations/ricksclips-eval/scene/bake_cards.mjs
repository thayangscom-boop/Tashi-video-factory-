// Bakes every character state used in the test scene to SVG (cards/<key>.svg) plus cards/index.json.
// Uses the RicksClips puppet adapter + character package unchanged (third_party/ricksclips).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const TP = '../third_party/ricksclips/';
const pk = n => import(TP + 'vector2d_characters/' + n + '.mjs');
const [char2d, memes, memes2, memes3, bodies, cast, castkit, grips] = await Promise.all(['char2d', 'memes', 'memes2', 'memes3', 'bodies', 'cast', 'castkit', 'grips'].map(pk));
const { initPuppets, svgFor, CARD, metrics } = await import(TP + 'puppets.mjs');
const { MAJOR, emuSVG } = await import('./cast.mjs');
const { STATES } = await import('./shots.mjs');

initPuppets({ char2d, memes, memes2, memes3, bodies, cast, castkit, castIndex: { major: MAJOR }, grips, faceShadow: false });

const out = path.join(HERE, 'cards'); fs.mkdirSync(out, { recursive: true });
const index = { CARD, major: metrics({ puppet: 'cast:major' }), states: {} };
for (const [key, st] of Object.entries(STATES)) {
  const svg = st.who === 'emu' ? emuSVG(st, CARD) : svgFor({ puppet: 'cast:major' }, { view: 'front', dir: 1, blink: null, mouth: null, prop: null, hand: null, ...st });
  fs.writeFileSync(path.join(out, key + '.svg'), svg);
  index.states[key] = st;
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 1));
console.log('baked', Object.keys(STATES).length, 'cards; major height px', index.major.px);
