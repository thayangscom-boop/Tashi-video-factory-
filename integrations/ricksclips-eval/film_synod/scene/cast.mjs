// "The Cadaver Synod" cast: RicksClips rig characters (CC BY 4.0, see ../../third_party/ricksclips/NOTICE.md) with original hats.
// Generic 9th-century designs, not likenesses of real people.
import { INK, P, L, circ, hl, rect, GOLD } from '../../third_party/ricksclips/vector2d_characters/castkit.mjs';
const mitre = (col = '#f2efe6', band = GOLD) => ({ cx, hy }) => { const by = hy - 70; return [
  P(`M${cx - 86},${by} L${cx - 70},${by - 150} Q${cx - 30},${by - 214} ${cx},${by - 236} Q${cx + 30},${by - 214} ${cx + 70},${by - 150} L${cx + 86},${by} Z`, col, INK, 7),
  rect(cx - 86, by - 30, 172, 28, band, 4, 2), P(`M${cx - 9},${by - 30} L${cx - 9},${by - 210} L${cx + 9},${by - 210} L${cx + 9},${by - 30} Z`, band, INK, 4),
  hl(`M${cx - 50},${by - 60} L${cx - 40},${by - 150}`, 8, .3)]; };
const zucchetto = (col) => ({ cx, hy }) => [P(`M${cx - 70},${hy - 92} Q${cx},${hy - 150} ${cx + 70},${hy - 92} Q${cx},${hy - 108} ${cx - 70},${hy - 92} Z`, col, INK, 5)];
const hood = (col) => ({ cx, hy }) => [P(`M${cx - 120},${hy + 40} Q${cx - 130},${hy - 150} ${cx},${hy - 156} Q${cx + 130},${hy - 150} ${cx + 120},${hy + 40} Q${cx + 100},${hy - 90} ${cx},${hy - 104} Q${cx - 100},${hy - 90} ${cx - 120},${hy + 40} Z`, col, INK, 6)];
const beard = (col) => ({ cx, hy }) => [P(`M${cx - 84},${hy + 10} Q${cx - 80},${hy + 120} ${cx},${hy + 128} Q${cx + 80},${hy + 120} ${cx + 84},${hy + 10} Q${cx + 50},${hy + 70} ${cx},${hy + 72} Q${cx - 50},${hy + 70} ${cx - 84},${hy + 10} Z`, col, INK, 5)];
const tonsure = (col) => ({ cx, hy }) => [P(`M${cx - 100},${hy - 20} Q${cx - 108},${hy - 80} ${cx - 70},${hy - 104} Q${cx - 86},${hy - 60} ${cx - 82},${hy - 10} Z M${cx + 100},${hy - 20} Q${cx + 108},${hy - 80} ${cx + 70},${hy - 104} Q${cx + 86},${hy - 60} ${cx + 82},${hy - 10} Z`, col, INK, 4)];
const both = (...fs) => h => fs.flatMap(f => f(h));
const G = (a, b, c) => ({ a, b, c });
export const SPECS = {
  pope: { name: 'pope', form: 'bigboi', coat: '#f2efe6', outfit: 'priest', outfitPal: G('#f2efe6', GOLD, '#8a1e24'), hat: mitre('#f2efe6', GOLD), faceTop: beard('#3a2a20'), faceShadow: false },
  dead: { name: 'dead', form: 'elder', coat: '#6a4a7a', outfit: 'priest', outfitPal: G('#6a4a7a', '#b8963a', '#3a2a44'), hat: mitre('#d8d2c0', '#a8863a'), faceTop: beard('#b8b4a8'), faceShadow: false },
  deadplain: { name: 'deadplain', form: 'elder', coat: '#d8d2c0', outfit: 'monk', outfitPal: G('#d8d2c0', '#b8b0a0', '#8a8478'), faceTop: beard('#b8b4a8'), faceShadow: false },
  deacon: { name: 'deacon', form: 'teen', coat: '#f2efe6', outfit: 'monk', outfitPal: G('#e8e2d2', '#8a1e24', '#5a4636'), faceTop: tonsure('#5a3a24'), faceShadow: false },
  bishop1: { name: 'bishop1', form: 'dad', coat: '#8a1e24', outfit: 'priest', outfitPal: G('#8a1e24', GOLD, '#f2efe6'), hat: zucchetto('#8a1e24'), faceTop: beard('#6a5a4a'), faceShadow: false },
  bishop2: { name: 'bishop2', form: 'noodle', coat: '#5a2a6a', outfit: 'priest', outfitPal: G('#5a2a6a', GOLD, '#f2efe6'), hat: zucchetto('#5a2a6a'), faceShadow: false },
  bishop3: { name: 'bishop3', form: 'chad', coat: '#2a3a5a', outfit: 'priest', outfitPal: G('#2a3a5a', '#c9ccd6', '#f2efe6'), hat: zucchetto('#1e1e24'), faceTop: beard('#2a2220'), faceShadow: false },
  digger1: { name: 'digger1', form: 'brute', coat: '#6a5a44', outfit: 'peasant', hat: hood('#5a4a36'), faceShadow: false },
  digger2: { name: 'digger2', form: 'standard', coat: '#5a6a5a', outfit: 'peasant', faceTop: beard('#4a3020'), faceShadow: false },
  crowd1: { name: 'crowd1', form: 'chad', coat: '#7a5a3a', outfit: 'merchant', faceTop: beard('#3a2a20'), faceShadow: false },
  crowd2: { name: 'crowd2', form: 'lady', coat: '#6a3a3a', outfit: 'stola', hat: hood('#4a2a2e'), faceShadow: false },
  crowd3: { name: 'crowd3', form: 'kid', coat: '#5a6a72', outfit: 'peasant', faceShadow: false },
  fisher: { name: 'fisher', form: 'dad', coat: '#4a5a6a', outfit: 'peasant', hat: hood('#3a4a5a'), faceTop: beard('#6a5a4a'), faceShadow: false },
};
