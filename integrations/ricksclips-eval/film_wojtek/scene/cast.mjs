// "Wojtek, the soldier bear" cast. Humans: RicksClips rig (CC BY 4.0, see ../../third_party/ricksclips/NOTICE.md) with original hats.
// Wojtek: an original bear card in the same ink style (no rig). People are generic designs, not likenesses.
import { INK, P, L, ell, f1, circ, hl, fillPts, rect, GOLD, RED } from '../../third_party/ricksclips/vector2d_characters/castkit.mjs';

// ---------- hats (head space: R = 100, hy = head centre) ----------
const beret = (col = '#5a5a3a', badge = '#c9a53a') => ({ cx, hy }) => [
  P(`M${cx - 104},${hy - 58} Q${cx - 120},${hy - 128} ${cx - 20},${hy - 136} Q${cx + 110},${hy - 140} ${cx + 128},${hy - 92} Q${cx + 120},${hy - 64} ${cx + 80},${hy - 70} Q${cx},${hy - 84} ${cx - 104},${hy - 58} Z`, col, INK, 6),
  P(`M${cx - 100},${hy - 62} Q${cx},${hy - 90} ${cx + 84},${hy - 74}`, 'none', INK, 5).replace('fill="none"', 'fill="none"'),
  circ(cx - 52, hy - 92, 12, badge, 3), hl(`M${cx - 70},${hy - 118} Q${cx - 20},${hy - 132} ${cx + 40},${hy - 128}`, 7, .3)];
const sideCap = ({ cx, hy }) => [P(`M${cx - 70},${hy - 84} L${cx + 60},${hy - 96} L${cx + 74},${hy - 74} L${cx - 66},${hy - 62} Z`, '#6e6a44', INK, 5), L(`M${cx - 66},${hy - 70} L${cx + 70},${hy - 82}`, 3, '#4e4a2e')];
const peaked = ({ cx, hy }) => { const by = hy - 76; return [P(`M${cx - 96},${by} Q${cx - 100},${by - 60} ${cx - 40},${by - 74} Q${cx + 40},${by - 84} ${cx + 104},${by - 52} Q${cx + 100},${by - 20} ${cx + 92},${by} Z`, '#6e6a44', INK, 6),
  rect(cx - 96, by - 18, 190, 20, '#3a2a1a', 4, 4), P(`M${cx - 60},${by + 2} Q${cx + 20},${by + 34} ${cx + 110},${by + 6} L${cx + 96},${by - 2} Q${cx + 20},${by + 14} ${cx - 54},${by - 4} Z`, '#2a1a12', INK, 4), circ(cx + 6, by - 30, 12, GOLD, 3)]; };
const flatCap = ({ cx, hy }) => { const by = hy - 76; return [P(`M${cx - 96},${by + 4} Q${cx - 90},${by - 66} ${cx + 10},${by - 70} Q${cx + 104},${by - 66} ${cx + 106},${by - 10} Q${cx + 150},${by + 2} ${cx + 150},${by + 14} Q${cx + 40},${by + 24} ${cx - 96},${by + 14} Z`, '#5a5f52', INK, 6)]; };
const skullCap = ({ cx, hy }) => [P(`M${cx - 92},${hy - 70} Q${cx},${hy - 150} ${cx + 92},${hy - 70} Q${cx},${hy - 84} ${cx - 92},${hy - 70} Z`, '#e8dcc0', INK, 5), L(`M${cx - 70},${hy - 92} Q${cx},${hy - 110} ${cx + 70},${hy - 92}`, 4, '#b83a2c')];
const tash = (col = '#4a3020') => ({ cx, hy }) => [P(`M${cx - 6},${hy + 46} Q${cx - 40},${hy + 34} ${cx - 62},${hy + 52} Q${cx - 36},${hy + 50} ${cx - 4},${hy + 58} Z M${cx + 6},${hy + 46} Q${cx + 40},${hy + 34} ${cx + 62},${hy + 52} Q${cx + 36},${hy + 50} ${cx + 4},${hy + 58} Z`, col, INK, 3.5)];
const medals = ({ cx, top }) => [...[0, 1, 2].map(k => [rect(cx - 70 + k * 22, top + 60, 16, 10, ['#b3261e', '#2f5a8a', '#c9a53a'][k], 2, 1), circ(cx - 62 + k * 22, top + 84, 8, GOLD, 2.5)]).flat()];
const KHAKI = { a: '#8f8459', b: '#6e6644', c: '#5a5236' };
export const SPECS = {
  soldier: { name: 'soldier', form: 'standard', coat: '#8f8459', outfit: 'ww2Soldier', outfitPal: KHAKI, hat: beret(), faceShadow: false },
  soldier2: { name: 'soldier2', form: 'noodle', coat: '#8a7f55', outfit: 'ww2Soldier', outfitPal: { a: '#8a7f55', b: '#6e6644', c: '#5a5236' }, hat: sideCap, faceShadow: false },
  soldier3: { name: 'soldier3', form: 'chad', coat: '#948a5e', outfit: 'ww2Soldier', outfitPal: { a: '#948a5e', b: '#6e6644', c: '#5a5236' }, hat: beret('#4f5034'), faceTop: tash(), faceShadow: false },
  officer: { name: 'officer', form: 'dad', coat: '#8f8459', outfit: 'armyOfficer', outfitPal: { a: '#8f8459', b: '#c9a53a', c: '#9b3b2f' }, hat: peaked, faceTop: tash('#6a5040'), faceShadow: false },
  boy: { name: 'boy', form: 'kid', coat: '#c9b48a', outfit: 'peasant', outfitPal: { a: '#c9b48a', b: '#6e4a30', c: '#e8dcc0' }, hat: skullCap, faceShadow: false },
  keeper: { name: 'keeper', form: 'dad', coat: '#3f5a46', outfit: 'denimJacket', outfitPal: { a: '#3f5a46', b: '#2a3a30', c: '#d9d4c8' }, hat: flatCap, faceShadow: false },
  veteran: { name: 'veteran', form: 'elder', coat: '#3a3f4a', outfit: 'suit', outfitPal: { a: '#3a3f4a', b: '#e8e4da', c: '#8a1c16' }, hat: beret('#5a5a3a'), faceTop: tash('#c9c4ba'), details: medals, keepFormDetails: true, faceShadow: false },
  lady: { name: 'lady', form: 'lady', coat: '#2f7fa0', outfit: 'teaDress', outfitPal: { a: '#7a3a5a', b: '#f3ead4', c: '#2f5a8a' }, faceShadow: false },
  kid: { name: 'kid', form: 'kid', coat: '#d8a13a', outfit: 'denimShirt', faceShadow: false },
  teen: { name: 'teen', form: 'teen', coat: '#d84a6a', outfit: 'hoodie', outfitPal: { a: '#2f6b8a', b: '#2a2a30', c: '#ffffff' }, faceShadow: false },
  mom: { name: 'mom', form: 'lady', coat: '#f2c230', outfit: 'sundress', outfitPal: { a: '#e88a3a', b: '#ffffff', c: '#5a9a4a' }, faceShadow: false },
};

// ---------- WOJTEK: original bear card ----------
// st.pose: 'sit' | 'stand' | 'carry' | 'drink' | 'wrestle' | 'wave' | 'walk' (side view, st.run 0..3) | 'sleep'; st.face: 'happy' | 'calm' | 'wow' | 'blink'; st.cub: big-head cub proportions.
// Card space = puppets CARD (800 x 1500, ground at 1440). Upright adult ~ 1300 px tall.
export const BEAR_PX = { upright: 1290, sit: 900, walk: 700 };
const FUR = '#7a4f2e', FUR_D = '#5e3a20', FUR_L = '#9a6a42', MUZ = '#d9b48a', PAD = '#3a2418';
function face(cx, hy, R, f) {
  const o = [], ey = hy - R * 0.08, ex = R * 0.34;
  o.push(ell(cx, hy + R * 0.34, R * 0.42, R * 0.32, MUZ, INK, 6));                                              // muzzle
  o.push(ell(cx, hy + R * 0.2, R * 0.15, R * 0.1, '#1e1410', INK, 3));                                          // nose
  if (f === 'blink' || f === 'sleep') for (const s of [-1, 1]) o.push(L(`M${cx + s * ex - 16},${ey} q16,10 32,0`, 7, INK));
  else if (f === 'happy') for (const s of [-1, 1]) o.push(L(`M${cx + s * ex - 16},${ey + 4} q16,-16 32,0`, 7, INK));
  else { const r = f === 'wow' ? 15 : 11; for (const s of [-1, 1]) o.push(circ(cx + s * ex, ey, r, INK, 0), circ(cx + s * ex + 4, ey - 4, r * 0.35, '#fff', 0)); }
  if (f === 'wow') o.push(ell(cx, hy + R * 0.52, R * 0.12, R * 0.13, '#5a1e1e', INK, 4));
  else o.push(L(`M${cx - R * 0.16},${hy + R * 0.46} Q${cx},${hy + R * (f === 'happy' ? 0.6 : 0.52)} ${cx + R * 0.16},${hy + R * 0.46}`, 5, INK), L(`M${cx},${hy + R * 0.3} L${cx},${hy + R * 0.46}`, 4, INK));
  return o;
}
function head(cx, hy, R, f) {
  return [circ(cx - R * 0.72, hy - R * 0.72, R * 0.3, FUR, 7), circ(cx - R * 0.72, hy - R * 0.72, R * 0.15, FUR_D, 0), circ(cx + R * 0.72, hy - R * 0.72, R * 0.3, FUR, 7), circ(cx + R * 0.72, hy - R * 0.72, R * 0.15, FUR_D, 0),
    ell(cx, hy, R, R * 0.92, FUR, INK, 8), hl(`M${cx - R * 0.6},${hy - R * 0.5} Q${cx - R * 0.2},${hy - R * 0.85} ${cx + R * 0.3},${hy - R * 0.78}`, 9, .22), ...face(cx, hy, R, f)];
}
const limb = (x0, y0, x1, y1, w) => [L(`M${x0},${y0} L${x1},${y1}`, w + 14, INK), L(`M${x0},${y0} L${x1},${y1}`, w, FUR)];
const paw = (x, y, r) => [circ(x, y, r, FUR, 6), ell(x, y + r * 0.25, r * 0.55, r * 0.38, PAD, INK, 0)];
function crate(cx, cy, w, h) { return [rect(cx - w / 2, cy - h / 2, w, h, '#8a6136', 6, 4), L(`M${cx - w / 2},${cy - h / 6} L${cx + w / 2},${cy - h / 6} M${cx - w / 2},${cy + h / 6} L${cx + w / 2},${cy + h / 6}`, 3, '#5e3f22'),
  `<text x="${cx}" y="${cy + 8}" text-anchor="middle" font-family="Inter Display, sans-serif" font-weight="800" font-size="${h * 0.28}" fill="#2b1c12">SHELLS</text>`]; }
export function bearSVG(st = {}, CARD = { W: 800, H: 1500, CX: 400, GY: 1440 }) {
  const g = CARD.GY, cx = CARD.CX, pose = st.pose || 'sit', f = st.face || 'calm', cub = !!st.cub, o = [];
  const HR = cub ? 150 : 130;                                                     // head radius (cub: bigger head)
  if (pose === 'walk') {   // side view on all fours, facing screen-right (shifted left so the snout stays on the card)
    const cx = CARD.CX - 95, ph = (st.run ?? 0) % 4, bob = [0, -10, 0, -10][ph], by = g - 360 + bob, sw = [[-50, 40], [0, 0], [50, -40], [0, 0]][ph];
    const legs = [[cx - 150, sw[0]], [cx - 90, sw[1]], [cx + 120, sw[1]], [cx + 180, sw[0]]];
    legs.slice(0, 2).forEach(([x, a]) => o.push(...limb(x, by + 60, x + a, g - 30, 84), ...paw(x + a, g - 26, 44)));
    o.push(ell(cx, by, 260, 170, FUR, INK, 8), ell(cx - 40, by - 40, 150, 70, FUR_L, 'none', 0), hl(`M${cx - 180},${by - 120} Q${cx},${by - 170} ${cx + 160},${by - 130}`, 10, .2));
    legs.slice(2).forEach(([x, a]) => o.push(...limb(x, by + 60, x + a, g - 30, 84), ...paw(x + a, g - 26, 44)));
    const hx = cx + 270, hy = by - 120 + bob * 0.5;
    o.push(circ(hx - 50, hy - 95, 34, FUR, 7), ell(hx, hy, 115, 100, FUR, INK, 8), ell(hx + 105, hy + 30, 62, 46, MUZ, INK, 6), ell(hx + 160, hy + 18, 18, 14, '#1e1410', INK, 3));
    if (f === 'blink') o.push(L(`M${hx + 22},${hy - 18} q16,10 32,0`, 7, INK)); else o.push(circ(hx + 40, hy - 18, 12, INK, 0), circ(hx + 44, hy - 22, 4, '#fff', 0));
    o.push(L(`M${hx + 100},${hy + 56} Q${hx + 125},${hy + 64} ${hx + 150},${hy + 48}`, 5, INK));
  } else if (pose === 'sit' || pose === 'drink' || pose === 'wave' || pose === 'sleep') {
    const by = g - 300, bw = cub ? 210 : 250, top = by - 260;
    o.push(...paw(cx - 150, g - 40, 58), ...paw(cx + 150, g - 40, 58));                                                       // feet
    o.push(fillPts([[cx - bw, g - 60], [cx - bw - 10, by - 40], [cx - bw * 0.7, top + 30], [cx, top], [cx + bw * 0.7, top + 30], [cx + bw + 10, by - 40], [cx + bw, g - 60], [cx, g - 30]], FUR, 8));
    o.push(ell(cx, by - 40, bw * 0.6, 170, FUR_L, 'none', 0));                                                                // belly
    const hy = top - HR * 0.55;
    if (pose === 'drink') { o.push(...limb(cx + 170, top + 70, cx + 70, hy + HR * 0.55, 56), ...limb(cx - 170, top + 70, cx - 100, by - 40, 56), ...paw(cx - 100, by - 40, 44)); }
    else if (pose === 'wave') o.push(...limb(cx - 170, top + 70, cx - 120, by - 20, 56), ...paw(cx - 120, by - 20, 44), ...limb(cx + 170, top + 70, cx + 290, top - 140, 56));
    else o.push(...limb(cx - 170, top + 70, cx - 130, by + 10, 56), ...limb(cx + 170, top + 70, cx + 130, by + 10, 56), ...paw(cx - 130, by + 10, 44), ...paw(cx + 130, by + 10, 44));
    o.push(...head(cx, hy, HR, pose === 'sleep' ? 'sleep' : f));
    if (pose === 'drink') { const bx = cx + 40, byy = hy + HR * 0.45; o.push(`<g transform="rotate(-55 ${bx} ${byy})">${rect(bx - 22, byy - 90, 44, 110, '#3a6a3a', 5, 10)}${rect(bx - 10, byy - 130, 20, 44, '#3a6a3a', 4, 4)}${rect(bx - 18, byy - 60, 36, 40, '#e8dcc0', 2, 2)}</g>`, ...paw(cx + 70, hy + HR * 0.55, 44)); }
    if (pose === 'wave') o.push(...paw(cx + 290, top - 140, 46));
    if (pose === 'sleep') o.push(`<text x="${cx + HR + 40}" y="${hy - HR}" font-family="Inter Display, sans-serif" font-weight="800" font-size="70" fill="${INK}">z z</text>`);
  } else {   // upright: stand, carry, wrestle
    const top = g - 1000, by = g - 520, bw = 230;
    o.push(...limb(cx - 110, by + 220, cx - 130, g - 50, 74), ...limb(cx + 110, by + 220, cx + 130, g - 50, 74), ...paw(cx - 140, g - 40, 56), ...paw(cx + 140, g - 40, 56));
    o.push(fillPts([[cx - bw, by + 260], [cx - bw - 30, by], [cx - bw * 0.75, top + 60], [cx, top], [cx + bw * 0.75, top + 60], [cx + bw + 30, by], [cx + bw, by + 260], [cx, by + 330]], FUR, 8));
    o.push(ell(cx, by + 40, bw * 0.62, 230, FUR_L, 'none', 0), hl(`M${cx - 170},${top + 120} Q${cx - 60},${top + 40} ${cx + 60},${top + 50}`, 12, .2));
    const hy = top - HR * 0.6;
    if (pose === 'carry') { o.push(...limb(cx - 190, top + 110, cx - 150, by - 30, 64), ...limb(cx + 190, top + 110, cx + 150, by - 30, 64)); o.push(...crate(cx, by - 40, 380, 230)); o.push(...paw(cx - 168, by - 60, 46), ...paw(cx + 168, by - 60, 46)); }
    else if (pose === 'wrestle') o.push(...limb(cx - 190, top + 110, cx - 340, top - 120, 64), ...limb(cx + 190, top + 110, cx + 340, top - 120, 64), ...paw(cx - 340, top - 120, 50), ...paw(cx + 340, top - 120, 50));
    else o.push(...limb(cx - 200, top + 110, cx - 250, by + 120, 64), ...limb(cx + 200, top + 110, cx + 250, by + 120, 64), ...paw(cx - 250, by + 120, 48), ...paw(cx + 250, by + 120, 48));
    o.push(...head(cx, hy, HR, f));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.W}" height="${CARD.H}" viewBox="0 0 ${CARD.W} ${CARD.H}"><g stroke-linecap="round" stroke-linejoin="round">${o.join('')}</g></svg>`;
}
