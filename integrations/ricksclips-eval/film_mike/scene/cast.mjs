// "Mike the Headless Chicken" cast. Humans: RicksClips rig (CC BY 4.0, see ../../third_party/ricksclips/NOTICE.md) with original
// hats and face extras drawn here. Mike and the hens are original cards (no rig). No gore: Mike's neck ends in a clean rounded top.
import { INK, P, L, ell, f1, circ, hl, fillPts, rect, GOLD, RED } from '../../third_party/ricksclips/vector2d_characters/castkit.mjs';

// ---------- hats and face extras (head space: R = 100, hy = head centre) ----------
const feltHat = (C, D, BAND) => ({ cx, hy }) => { const top = hy - 150, by = hy - 74; return [
  fillPts([[cx - 86, by + 4], [cx - 92, top + 40], [cx - 60, top + 4], [cx, top - 6], [cx + 60, top + 4], [cx + 92, top + 40], [cx + 86, by + 4]], C, 7),
  L(`M${cx - 40},${top + 6} Q${cx},${top + 30} ${cx + 40},${top + 6}`, 4, D),
  P(`M${cx - 88},${by - 26} Q${cx},${by - 14} ${cx + 88},${by - 26} L${cx + 87},${by - 2} Q${cx},${by + 10} ${cx - 87},${by - 2} Z`, BAND, INK, 5),
  P(`M${cx - 170},${by + 6} Q${cx},${by + 40} ${cx + 170},${by + 6} Q${cx + 182},${by + 22} ${cx + 156},${by + 30} Q${cx},${by + 58} ${cx - 156},${by + 30} Q${cx - 182},${by + 22} ${cx - 170},${by + 6} Z`, C, INK, 7),
  hl(`M${cx - 60},${top + 22} Q${cx - 30},${top + 6} ${cx + 10},${top + 6}`, 8, .35)]; };
const fedora = feltHat('#5b5f6b', '#43464f', '#2a2a30');
const boater = ({ cx, hy }) => { const top = hy - 140, by = hy - 82; return [
  P(`M${cx - 150},${by} Q${cx},${by + 26} ${cx + 150},${by} Q${cx + 160},${by + 16} ${cx + 140},${by + 22} Q${cx},${by + 44} ${cx - 140},${by + 22} Q${cx - 160},${by + 16} ${cx - 150},${by} Z`, '#e8cf86', INK, 6),
  rect(cx - 84, top, 168, by - top + 6, '#e8cf86', 6, 10), rect(cx - 84, by - 26, 168, 22, '#b3261e', 4, 2), hl(`M${cx - 70},${top + 12} L${cx + 40},${top + 12}`, 6, .45)]; };
const roundSpecs = ({ cx, hy }) => [circ(cx - 30, hy - 8, 24, 'none', 5), circ(cx + 30, hy - 8, 24, 'none', 5), L(`M${cx - 6},${hy - 10} Q${cx},${hy - 18} ${cx + 6},${hy - 10}`, 5)];
const greySides = ({ cx, hy }) => [P(`M${cx - 98},${hy - 30} Q${cx - 108},${hy + 20} ${cx - 86},${hy + 52} L${cx - 78},${hy + 4} Z M${cx + 98},${hy - 30} Q${cx + 108},${hy + 20} ${cx + 86},${hy + 52} L${cx + 78},${hy + 4} Z`, '#b8b2a8', INK, 4)];
const curlyTash = ({ cx, hy }) => [P(`M${cx},${hy + 44} Q${cx - 30},${hy + 30} ${cx - 56},${hy + 46} Q${cx - 74},${hy + 40} ${cx - 70},${hy + 26} Q${cx - 58},${hy + 50} ${cx - 30},${hy + 54} Q${cx - 10},${hy + 56} ${cx},${hy + 50} Q${cx + 10},${hy + 56} ${cx + 30},${hy + 54} Q${cx + 58},${hy + 50} ${cx + 70},${hy + 26} Q${cx + 74},${hy + 40} ${cx + 56},${hy + 46} Q${cx + 30},${hy + 30} ${cx},${hy + 44} Z`, '#3a2a20', INK, 3.5)];
const bowTie = ({ cx, top }) => [P(`M${cx},${top + 26} L${cx - 34},${top + 8} L${cx - 34},${top + 44} Z M${cx},${top + 26} L${cx + 34},${top + 8} L${cx + 34},${top + 44} Z`, '#b3261e', INK, 4), circ(cx, top + 26, 8, '#8a1c16', 3)];

export const SPECS = {
  farmer: { name: 'farmer', form: 'standard', coat: '#a33b32', outfit: 'flannel', outfitPal: { a: '#a33b32', b: '#3a3f6b', c: '#d9c9a8' }, hat: feltHat('#8a6a48', '#6e5236', '#3a2a1c'), faceShadow: false },
  scientist: { name: 'scientist', form: 'noodle', coat: '#f2f2ee', outfit: 'scientist', faceTop: h => [...roundSpecs(h), ...greySides(h)], faceShadow: false },
  promoter: { name: 'promoter', form: 'bigboi', coat: '#3b3f5a', outfit: 'pinstripe', outfitPal: { a: '#3b3f5a', b: '#e8e4da', c: '#b3261e' }, hat: boater, faceTop: curlyTash, faceShadow: false },
  lady: { name: 'lady', form: 'lady', coat: '#2f7fa0', outfit: 'polkaDress', outfitPal: { a: '#2f7fa0', b: '#ffffff', c: '#d8473c' }, faceShadow: false },
  gent: { name: 'gent', form: 'dad', coat: '#7a6a52', outfit: 'suit', outfitPal: { a: '#7a6a52', b: '#e8e4da', c: '#3a5a8a' }, hat: fedora, faceShadow: false },
  kid: { name: 'kid', form: 'kid', coat: '#d8a13a', outfit: 'denimShirt', faceShadow: false },
  teen: { name: 'teen', form: 'teen', coat: '#d84a6a', outfit: 'hoodie', outfitPal: { a: '#d84a6a', b: '#2a2a30', c: '#ffffff' }, faceShadow: false },
  mom: { name: 'mom', form: 'lady', coat: '#f2c230', outfit: 'sundress', outfitPal: { a: '#f2c230', b: '#ffffff', c: '#5a9a4a' }, faceShadow: false },
};

// ---------- MIKE: headless rooster card (original), and plain hens ----------
// st.run 0..3 walk phase, st.pose: 'walk' | 'proud' | 'preen' | 'rest' | 'choke' | 'show', st.head = true for a hen/rooster with a head.
// Card space matches puppets CARD (800 x 1500, ground at 1440). Mike stands ~600 px tall.
export const BIRD_PX = 600;
export function birdSVG(st = {}, CARD = { W: 800, H: 1500, CX: 400, GY: 1440 }) {
  const g = CARD.GY, cx = CARD.CX, ph = (st.run ?? 1) % 4, pose = st.pose || 'walk', mike = !st.head;
  const up = pose === 'walk' ? [0, -10, 0, -10][ph] : pose === 'choke' ? [0, -16, 6, -10][ph] : 0;
  const BODY = st.hen ? '#e6dccb' : '#c4562c', BODY_D = st.hen ? '#c9b89a' : '#9b3e1e', WING = st.hen ? '#d8ccb4' : '#8a3a1c', TAIL = st.hen ? '#cdbfa6' : '#2f4a3a', LEG = '#e0a52a';
  const by = g - 250 + up, bx = cx - 20, o = [];
  const leg = (x, a, lift) => { const fx = x + a, fy = g - lift; return [L(`M${x},${by + 90} L${x + a * .5},${g - 110 - lift * .5} L${fx},${fy}`, 16, INK), L(`M${x},${by + 90} L${x + a * .5},${g - 110 - lift * .5} L${fx},${fy}`, 8, LEG), L(`M${fx - 30},${fy} L${fx + 34},${fy} M${fx},${fy} L${fx + 26},${fy - 16} M${fx},${fy} L${fx - 24},${fy - 14}`, 8, INK)]; };
  const sw = pose === 'walk' ? [[-40, 0, 40, 34], [0, 26, 0, 6], [40, 34, -40, 0], [0, 6, 0, 26]][ph] : pose === 'rest' ? [0, 0, 0, 0] : [-16, 0, 16, 0];
  if (pose !== 'rest') o.push(...leg(bx - 34, sw[2], sw[3]));
  // tail: sickle feathers
  const tx = bx - 120, ty = by - 40; for (let k = 0; k < 4; k++) o.push(P(`M${tx + 30},${ty + 70} Q${tx - 60 - k * 18},${ty - 90 + k * 34} ${tx - 20 - k * 20},${ty + 40 + k * 18} Q${tx - 10},${ty + 60} ${tx + 30},${ty + 80} Z`, k % 2 ? TAIL : (st.hen ? '#b8a88a' : '#1f3a2c'), INK, 5));
  // body
  const bodyY = pose === 'rest' ? g - 140 : by;
  o.push(fillPts([[bx - 130, bodyY + 20], [bx - 110, bodyY - 50], [bx - 20, bodyY - 80], [bx + 80, bodyY - 70], [bx + 130, bodyY - 10], [bx + 120, bodyY + 60], [bx + 40, bodyY + 110], [bx - 70, bodyY + 100]], BODY, 7));
  o.push(P(`M${bx - 70},${bodyY - 20} Q${bx + 10},${bodyY - 50} ${bx + 60},${bodyY + 10} Q${bx + 10},${bodyY + 70} ${bx - 70},${bodyY + 40} Z`, WING, INK, 5));
  if (pose === 'preen' || pose === 'show') o.push(P(`M${bx - 40},${bodyY - 30} Q${bx + 40},${bodyY - 170} ${bx + 120},${bodyY - 120} Q${bx + 60},${bodyY - 60} ${bx + 20},${bodyY - 10} Z`, WING, INK, 5));   // wing raised
  if (pose !== 'rest') o.push(...leg(bx + 30, sw[0], sw[1]));
  // neck
  const nx = bx + 96, ny = bodyY - 46, nt = pose === 'proud' || pose === 'show' ? -200 : pose === 'rest' ? -110 : -175;
  const lean = pose === 'choke' ? [0, 20, -14, 14][ph] : pose === 'walk' ? [0, 6, 0, -6][ph] : 0;
  if (mike) {
    // slim, gently curved neck (leaning forward like a rooster's), a ruff of hackle feathers at its base, a clean rounded top
    const tx2 = nx + 18 + lean, ty2 = ny + nt, w = 17;
    o.push(P(`M${nx - 34},${ny + 24} C${nx - 30},${ny + nt * .45} ${tx2 - 34},${ty2 + 70} ${tx2 - w},${ty2 + 6} Q${tx2},${ty2 - 14} ${tx2 + w},${ty2 + 6} C${tx2 + 18},${ty2 + 80} ${nx + 36},${ny + nt * .35} ${nx + 38},${ny + 30} Z`, BODY, INK, 6));
    o.push(ell(tx2, ty2 + 5, w - 2, 7, '#e9c8a0', INK, 3.5));   // clean rounded top, no gore
    const hk = []; for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.3, r = 54; hk.push(P(`M${nx + Math.cos(a + Math.PI / 2) * 30},${ny + 10} Q${nx + Math.sin(a) * r},${ny - 40 + Math.abs(a) * 10} ${nx + Math.sin(a) * (r + 22)},${ny + 30} Z`, k % 2 ? '#e07a3a' : '#d8682c', INK, 4)); }
    o.push(...hk);   // hackle ruff
    if (pose === 'choke') o.push(...[[-50, -10], [50, -30], [-30, -60]].map(([dx, dy], k) => L(`M${tx2 + dx},${ty2 + dy} l${k % 2 ? 14 : -14},-22`, 7, '#b3261e')));
    if (pose === 'show') o.push(P(`M${nx - 44},${ny + 50} L${nx + 50},${ny + 20} L${nx + 54},${ny + 46} L${nx - 40},${ny + 76} Z`, GOLD, INK, 4));   // showman's sash
  }  else {   // a hen / rooster with a head
    const hx = nx + 10, hy = ny + nt + 10;
    o.push(P(`M${nx - 40},${ny + 20} Q${nx - 40},${ny + nt * .5} ${hx - 30},${hy + 10} L${hx + 30},${hy + 14} Q${nx + 40},${ny + nt * .5} ${nx + 40},${ny + 30} Z`, BODY, INK, 7));
    o.push(ell(hx, hy, 42, 38, BODY, INK, 6), P(`M${hx + 34},${hy - 4} L${hx + 76},${hy + 8} L${hx + 34},${hy + 18} Z`, LEG, INK, 4));
    o.push(P(`M${hx - 22},${hy - 34} q8,-30 18,-4 q10,-28 18,0 q12,-22 16,6 Z`, RED, INK, 4), ell(hx + 22, hy + 34, 9, 14, RED, INK, 3));
    o.push(ell(hx + 10, hy - 6, 10, 11, '#fff', INK, 3), circ(hx + 13, hy - 5, 5, INK, 0));
  }
  if (pose === 'rest') o.push(P(`M${bx - 120},${g - 60} Q${bx},${g - 20} ${bx + 130},${g - 60} L${bx + 140},${g} L${bx - 130},${g} Z`, '#d9b968', INK, 5));   // straw bed
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.W}" height="${CARD.H}" viewBox="0 0 ${CARD.W} ${CARD.H}"><g stroke-linecap="round" stroke-linejoin="round">${o.join('')}</g></svg>`;
  return st.peck ? svg.replace('<g stroke-linecap', `<g transform="rotate(28 ${cx} ${g})"><g stroke-linecap`).replace('</g></svg>', '</g></g></svg>') : svg;
}
