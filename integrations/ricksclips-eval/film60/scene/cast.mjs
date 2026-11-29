// Tashi T. Films x RicksClips integration test: the cast.
// The Major is built with the RicksClips character package (CC BY 4.0, see ../third_party/ricksclips/NOTICE.md):
// body form, outfit library, faces and poses come from it. The slouch hat, moustache and the emu are original drawings made for this test.
import { INK, P, L, ell, f1, circ, hl, fillPts, BRONZE } from '../../third_party/ricksclips/vector2d_characters/castkit.mjs';

const KHAKI = '#a8935e', KHAKI_D = '#7d6b40', BAND = '#5a4630';

// Australian-style slouch hat: wide felt brim, left side pinned up, puggaree band. Head space: R = 100, hy = head centre.
const slouchHatOf = (KHAKI, KHAKI_D, BAND, badge = true, pinned = true) => ({ cx, hy }) => {
  const o = [], top = hy - 150, brimY = hy - 74;
  // crown
  o.push(fillPts([[cx - 86, brimY + 4], [cx - 92, top + 40], [cx - 60, top + 4], [cx, top - 6], [cx + 60, top + 4], [cx + 92, top + 40], [cx + 86, brimY + 4]], KHAKI, 7));
  o.push(L(`M${cx - 40},${top + 6} Q${cx},${top + 30} ${cx + 40},${top + 6}`, 4, KHAKI_D));       // centre dent
  // band
  o.push(P(`M${cx - 88},${brimY - 26} Q${cx},${brimY - 14} ${cx + 88},${brimY - 26} L${cx + 87},${brimY - 2} Q${cx},${brimY + 10} ${cx - 87},${brimY - 2} Z`, BAND, INK, 5));
  // brim: right side flat and wide, left side turned up against the crown
  o.push(P(`M${cx - 70},${brimY} Q${cx + 40},${brimY + 26} ${cx + 172},${brimY + 6} Q${cx + 186},${brimY + 20} ${cx + 160},${brimY + 30} Q${cx + 20},${brimY + 50} ${cx - 80},${brimY + 18} Z`, KHAKI, INK, 7));
  if (pinned) o.push(P(`M${cx - 86},${brimY + 12} Q${cx - 150},${brimY - 30} ${cx - 128},${top + 20} Q${cx - 112},${top + 12} ${cx - 104},${top + 34} Q${cx - 112},${brimY - 40} ${cx - 72},${brimY - 4} Z`, KHAKI_D, INK, 6));
  else o.push(P(`M${cx + 70},${brimY} Q${cx - 40},${brimY + 26} ${cx - 172},${brimY + 6} Q${cx - 186},${brimY + 20} ${cx - 160},${brimY + 30} Q${cx - 20},${brimY + 50} ${cx + 80},${brimY + 18} Z`, KHAKI, INK, 7));
  // rising-sun-style round badge on the turned-up side (generic, no real insignia)
  if (badge && pinned) o.push(circ(cx - 118, brimY - 56, 12, BRONZE, 3));
  o.push(hl(`M${cx - 60},${top + 22} Q${cx - 30},${top + 6} ${cx + 10},${top + 6}`, 8, .35));
  return o;
};
const slouchHat = slouchHatOf(KHAKI, KHAKI_D, BAND);
const moustache = ({ cx, hy }) => [P(`M${cx - 6},${hy + 46} Q${cx - 40},${hy + 34} ${cx - 62},${hy + 52} Q${cx - 36},${hy + 50} ${cx - 4},${hy + 58} Z M${cx + 6},${hy + 46} Q${cx + 40},${hy + 34} ${cx + 62},${hy + 52} Q${cx + 36},${hy + 50} ${cx + 4},${hy + 58} Z`, '#5b3a24', INK, 3.5)];

export const MAJOR = {
  name: 'major', label: 'The Major (original)', form: 'standard', size: 'standard', coat: KHAKI,
  outfit: 'armyOfficer', outfitPal: { a: KHAKI, b: '#c9a53a', c: '#9b3b2f' },
  hat: slouchHat, faceTop: moustache, faceShadow: false,
};

// The veteran wheat farmer: wide felt hat (not pinned), work clothes from the outfit library, stubble-free, sun-browned.
const FELT = '#7a5a3c', FELT_D = '#5e4430';
export const FARMER = { name: 'farmer', label: 'Veteran wheat farmer (original)', form: 'dad', coat: '#8b6b47',
  outfit: 'farmer', outfitPal: { a: '#9a7650', b: '#4f6b8a', c: '#c9b48a' }, hat: slouchHatOf(FELT, FELT_D, '#3a2a1c', false, false), faceShadow: false };
// The Minister: a generic 1930s official (not a likeness): bald crown, round spectacles, three-piece suit.
const specs = ({ cx, hy }) => [circ(cx - 30, hy - 8, 24, 'none', 5), circ(cx + 30, hy - 8, 24, 'none', 5), L(`M${cx - 6},${hy - 10} Q${cx},${hy - 18} ${cx + 6},${hy - 10}`, 5)];
const sideHair = ({ cx, hy }) => [P(`M${cx - 98},${hy - 10} Q${cx - 104},${hy + 30} ${cx - 86},${hy + 52} L${cx - 80},${hy + 12} Z M${cx + 98},${hy - 10} Q${cx + 104},${hy + 30} ${cx + 86},${hy + 52} L${cx + 80},${hy + 12} Z`, '#9a948c', INK, 4)];
export const MINISTER = { name: 'minister', label: 'The Minister (generic, original)', form: 'dad', coat: '#33363f',
  outfit: 'threePiece', outfitPal: { a: '#33363f', b: '#8a2b2b', c: '#d9d4c8' }, faceTop: h => [...specs(h), ...sideHair(h)], faceShadow: false };
// Gunners: WW1-style khaki, smaller slouch hats.
export const GUNNER1 = { name: 'gunner1', label: 'Gunner (original)', form: 'noodle', coat: KHAKI, outfit: 'ww1', outfitPal: { a: '#9b8a5a', b: '#6b4a2e', c: '#7a6c44' }, hat: slouchHat, faceShadow: false };
export const GUNNER2 = { name: 'gunner2', label: 'Gunner (original)', form: 'standard', size: 'fat', coat: KHAKI, outfit: 'ww1', outfitPal: { a: '#a39060', b: '#6b4a2e', c: '#7a6c44' }, hat: slouchHat, faceShadow: false };

// ---------- EMU: an original custom card (no rig), same ink and line weight as the cast ----------
// st.run = 0..3 run phase, st.face = 'smug' | 'calm' | 'blink'. Card space matches puppets CARD (800 x 1500, ground at 1440).
export function emuSVG(st = {}, CARD = { W: 800, H: 1500, CX: 400, GY: 1440 }) {
  const g = CARD.GY, cx = CARD.CX, ph = (st.run ?? 0) % 4, up = [0, -16, -4, -16][ph];
  const BODY = '#5e4a3c', BODY_L = '#7a6250', NECK = '#8fa3b8', LEG = '#6f6457';
  const by = g - 560 + up, bx = cx - 30;
  const leg = (hipX, a, lift) => {   // a = forward swing in px, lift = foot height
    const kx = hipX + a * .4 + 30, ky = g - 270 - lift * .6 + up * .3, fx = hipX + a, fy = g - lift;
    return [L(`M${hipX},${by + 120} L${kx},${ky} L${fx},${fy}`, 22, INK), L(`M${hipX},${by + 120} L${kx},${ky} L${fx},${fy}`, 12, LEG),
      L(`M${fx - 34},${fy + 2} L${fx + 46},${fy + 2} M${fx},${fy} L${fx + 40},${fy - 18}`, 9, INK)];
  };
  const sw = [[-70, 0, 70, 60], [0, 50, 0, 10], [70, 60, -70, 0], [0, 10, 0, 50]][ph];
  const o = [];
  o.push(...leg(bx - 10, sw[2], sw[3]));                                                // far leg
  // shaggy body
  const fluff = [...Array(11)].map((_, k) => { const a = Math.PI * (0.05 + k / 10 * 0.95); return [bx - Math.cos(a) * 190, by + 40 - Math.sin(a) * 130 + (k % 2) * 16]; });
  o.push(fillPts([[bx + 170, by + 70], ...fluff.reverse(), [bx - 200, by + 70], [bx - 170, by + 150], [bx - 60, by + 190], [bx + 80, by + 170], [bx + 160, by + 120]], BODY, 7));
  for (let k = 0; k < 6; k++) o.push(L(`M${bx - 140 + k * 50},${by + 10 + (k % 2) * 20} q14,30 4,58`, 4, BODY_L));
  o.push(...leg(bx + 20, sw[0], sw[1]));                                                // near leg
  // neck + head
  const peck = !!st.peck, nx = bx + 150, ny = by - 30, hx = peck ? nx + 150 : nx + 40, hy = peck ? g - 140 : by - 330 + up * .4;
  if (peck) o.push(P(`M${nx - 26},${by + 40} Q${nx + 120},${by - 60} ${hx - 30},${hy - 20} L${hx + 14},${hy - 34} Q${nx + 150},${by - 10} ${nx + 30},${by + 70} Z`, NECK, INK, 7));
  else o.push(P(`M${nx - 26},${by + 40} Q${nx - 30},${ny - 120} ${hx - 24},${hy + 30} L${hx + 22},${hy + 34} Q${nx + 20},${ny - 110} ${nx + 30},${by + 50} Z`, NECK, INK, 7));
  o.push(ell(hx, hy, 54, 46, NECK, INK, 7));
  o.push(P(`M${hx + 40},${hy - 4} L${hx + 112},${hy + 8} L${hx + 44},${hy + 22} Z`, '#3c3631', INK, 5));   // beak
  // feather tuft
  o.push(L(`M${hx - 30},${hy - 40} q-6,-26 8,-40 M${hx - 12},${hy - 44} q2,-24 18,-32`, 6, INK));
  // eye: smug half-lid, calm, or blink
  const face = st.face || 'smug';
  if (face === 'blink') o.push(L(`M${hx + 2},${hy - 6} q14,6 28,0`, 6, INK));
  else {
    o.push(ell(hx + 16, hy - 8, 18, 20, '#fff', INK, 4), circ(hx + 22, hy - 6, 8, INK, 0));
    if (face === 'smug') o.push(P(`M${hx - 4},${hy - 12} Q${hx + 16},${hy - 30} ${hx + 36},${hy - 12} L${hx + 36},${hy - 24} Q${hx + 16},${hy - 40} ${hx - 4},${hy - 24} Z`, NECK, INK, 4));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.W}" height="${CARD.H}" viewBox="0 0 ${CARD.W} ${CARD.H}"><g stroke-linecap="round" stroke-linejoin="round">${o.join('')}</g></svg>`;
}
