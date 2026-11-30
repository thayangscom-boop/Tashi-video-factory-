// "The Great Stink" cast: RicksClips rig characters (CC BY 4.0, see ../../third_party/ricksclips/NOTICE.md) with original hats and extras.
// Generic period designs, not likenesses of real people.
import { INK, P, L, ell, f1, circ, hl, fillPts, rect, GOLD, RED } from '../../third_party/ricksclips/vector2d_characters/castkit.mjs';

const topHat = (col = '#22222a', band = '#3a3a48') => ({ cx, hy }) => { const by = hy - 78, top = hy - 236; return [
  P(`M${cx - 78},${by} L${cx - 84},${top + 10} Q${cx},${top - 14} ${cx + 84},${top + 10} L${cx + 78},${by} Z`, col, INK, 7), rect(cx - 80, by - 30, 160, 26, band, 4, 2),
  P(`M${cx - 138},${by - 4} Q${cx},${by + 22} ${cx + 138},${by - 4} Q${cx + 146},${by + 10} ${cx + 128},${by + 16} Q${cx},${by + 40} ${cx - 128},${by + 16} Q${cx - 146},${by + 10} ${cx - 138},${by - 4} Z`, col, INK, 7),
  hl(`M${cx - 58},${top + 30} L${cx - 54},${by - 44}`, 9, .28)]; };
const flatCap = (col) => ({ cx, hy }) => [P(`M${cx - 102},${hy - 62} Q${cx - 108},${hy - 128} ${cx - 10},${hy - 134} Q${cx + 96},${hy - 132} ${cx + 110},${hy - 74} Q${cx + 60},${hy - 86} ${cx - 102},${hy - 62} Z`, col, INK, 6),
  P(`M${cx + 30},${hy - 80} Q${cx + 110},${hy - 82} ${cx + 150},${hy - 56} Q${cx + 100},${hy - 58} ${cx + 40},${hy - 62} Z`, col, INK, 5)];
const bonnet = (col, rib) => ({ cx, hy }) => [P(`M${cx - 118},${hy + 30} Q${cx - 140},${hy - 120} ${cx},${hy - 136} Q${cx + 140},${hy - 120} ${cx + 118},${hy + 30} Q${cx + 96},${hy - 60} ${cx},${hy - 84} Q${cx - 96},${hy - 60} ${cx - 118},${hy + 30} Z`, col, INK, 6),
  L(`M${cx - 104},${hy - 70} Q${cx},${hy - 124} ${cx + 104},${hy - 70}`, 9, rib), P(`M${cx - 20},${hy + 96} L${cx - 44},${hy + 126} L${cx - 6},${hy + 112} Z M${cx + 20},${hy + 96} L${cx + 44},${hy + 126} L${cx + 6},${hy + 112} Z`, rib, INK, 3.5)];
const crownHat = ({ cx, hy }) => { const by = hy - 84; return [P(`M${cx - 70},${by} L${cx - 78},${by - 62} L${cx - 42},${by - 32} L${cx - 22},${by - 76} L${cx},${by - 36} L${cx + 22},${by - 76} L${cx + 42},${by - 32} L${cx + 78},${by - 62} L${cx + 70},${by} Z`, GOLD, INK, 6),
  rect(cx - 72, by - 14, 144, 18, '#b3261e', 4, 3), circ(cx, by - 6, 7, '#f2f0ea', 2.5), circ(cx - 22, by - 78, 7, '#b3261e', 2.5), circ(cx + 22, by - 78, 7, '#b3261e', 2.5),
  P(`M${cx - 96},${hy - 50} Q${cx - 104},${hy - 100} ${cx - 60},${hy - 96} Q${cx},${hy - 74} ${cx + 60},${hy - 96} Q${cx + 104},${hy - 100} ${cx + 96},${hy - 50} Q${cx + 70},${hy - 84} ${cx},${hy - 66} Q${cx - 70},${hy - 84} ${cx - 96},${hy - 50} Z`, '#5a4636', INK, 4)]; };
const tash = (col = '#4a3020') => ({ cx, hy }) => [P(`M${cx - 6},${hy + 46} Q${cx - 40},${hy + 34} ${cx - 62},${hy + 52} Q${cx - 36},${hy + 50} ${cx - 4},${hy + 58} Z M${cx + 6},${hy + 46} Q${cx + 40},${hy + 34} ${cx + 62},${hy + 52} Q${cx + 36},${hy + 50} ${cx + 4},${hy + 58} Z`, col, INK, 3.5)];
const chops = (col) => ({ cx, hy }) => [P(`M${cx - 96},${hy - 20} Q${cx - 104},${hy + 50} ${cx - 56},${hy + 84} Q${cx - 60},${hy + 40} ${cx - 76},${hy - 6} Z M${cx + 96},${hy - 20} Q${cx + 104},${hy + 50} ${cx + 56},${hy + 84} Q${cx + 60},${hy + 40} ${cx + 76},${hy - 6} Z`, col, INK, 4)];
const beard = (col) => ({ cx, hy }) => [P(`M${cx - 84},${hy + 10} Q${cx - 80},${hy + 120} ${cx},${hy + 128} Q${cx + 80},${hy + 120} ${cx + 84},${hy + 10} Q${cx + 50},${hy + 70} ${cx},${hy + 72} Q${cx - 50},${hy + 70} ${cx - 84},${hy + 10} Z`, col, INK, 5)];
const specs = ({ cx, hy }) => [circ(cx - 30, hy - 8, 24, 'none', 5), circ(cx + 30, hy - 8, 24, 'none', 5), L(`M${cx - 6},${hy - 10} Q${cx},${hy - 18} ${cx + 6},${hy - 10}`, 5)];
const sideHair = (col) => ({ cx, hy }) => [P(`M${cx - 98},${hy - 30} Q${cx - 110},${hy - 96} ${cx - 30},${hy - 104} Q${cx - 70},${hy - 70} ${cx - 82},${hy + 8} Z M${cx + 98},${hy - 30} Q${cx + 110},${hy - 96} ${cx + 30},${hy - 104} Q${cx + 70},${hy - 70} ${cx + 82},${hy + 8} Z`, col, INK, 4)];
const both = (...fs) => h => fs.flatMap(f => f(h));
const G = (a, b, c) => ({ a, b, c });
export const SPECS = {
  mp1: { name: 'mp1', form: 'bigboi', coat: '#2a2a34', outfit: 'victorianGent', outfitPal: G('#2a2a34', '#e8e4da', '#7a1e22'), hat: topHat(), faceTop: chops('#8a7a6a'), faceShadow: false },
  mp2: { name: 'mp2', form: 'elder', coat: '#3a3226', outfit: 'victorianGent', outfitPal: G('#3a3226', '#e8e4da', '#2e5a3a'), hat: topHat('#2e2a26', '#4a4238'), faceTop: beard('#d8d4cc'), faceShadow: false },
  mp3: { name: 'mp3', form: 'dad', coat: '#1e2a44', outfit: 'victorianGent', outfitPal: G('#1e2a44', '#e8e4da', '#c9a53a'), hat: topHat('#1e2230', '#34384a'), faceTop: tash('#3a2a20'), faceShadow: false },
  mp4: { name: 'mp4', form: 'noodle', coat: '#4a2a2e', outfit: 'victorianGent', outfitPal: G('#4a2a2e', '#e8e4da', '#1e2a44'), faceTop: both(sideHair('#6a5a4a'), specs), faceShadow: false },
  minister: { name: 'minister', form: 'chad', coat: '#22222a', outfit: 'victorianGent', outfitPal: G('#22222a', '#f2f0ea', '#5a2a6a'), faceTop: both(sideHair('#2a2220'), tash('#2a2220')), faceShadow: false },
  engineer: { name: 'engineer', form: 'standard', coat: '#5a4a3a', outfit: 'clerk1840', outfitPal: G('#5a4a3a', '#e8e4da', '#8a3a26'), faceTop: both(sideHair('#3a2a20'), tash('#3a2a20')), faceShadow: false },
  doctor: { name: 'doctor', form: 'noodle', coat: '#2e3a34', outfit: 'victorianGent', outfitPal: G('#2e3a34', '#e8e4da', '#22222a'), faceTop: both(sideHair('#4a3a2a'), chops('#4a3a2a')), faceShadow: false },
  scientist: { name: 'scientist', form: 'elder', coat: '#3a3a44', outfit: 'victorianGent', outfitPal: G('#3a3a44', '#e8e4da', '#3a3a44'), faceTop: both(sideHair('#e8e4da'), specs), faceShadow: false },
  queen: { name: 'queen', form: 'lady', coat: '#5a2a6a', outfit: 'victorianLady', outfitPal: G('#5a2a6a', '#f2f0ea', '#c9a53a'), hat: crownHat, faceShadow: false },
  lady: { name: 'lady', form: 'lady', coat: '#7a3a4a', outfit: 'victorianLady', outfitPal: G('#7a3a4a', '#f2e6d8', '#3a2a3a'), hat: bonnet('#e8dcc0', '#7a3a4a'), faceShadow: false },
  gent: { name: 'gent', form: 'dad', coat: '#6a5a44', outfit: 'victorianGent', outfitPal: G('#6a5a44', '#e8e4da', '#3a4a2a'), hat: topHat('#3a3028', '#5a4a3a'), faceTop: chops('#5a4030'), faceShadow: false },
  newsboy: { name: 'newsboy', form: 'kid', coat: '#7a6a52', outfit: 'newsboy', hat: flatCap('#6a5a44'), faceShadow: false },
  worker: { name: 'worker', form: 'chad', coat: '#7a6a52', outfit: 'miner1849', hat: flatCap('#4a4238'), faceTop: tash('#4a3020'), faceShadow: false },
  worker2: { name: 'worker2', form: 'standard', coat: '#5a6a72', outfit: 'smockFrock', hat: flatCap('#3a3a40'), faceShadow: false },
  worker3: { name: 'worker3', form: 'brute', coat: '#8a5a3a', outfit: 'stockVest1840', hat: flatCap('#5a4a3a'), faceTop: beard('#3a2a20'), faceShadow: false },
  poor: { name: 'poor', form: 'teen', coat: '#6a6a5a', outfit: 'peasant', faceShadow: false },
  mother: { name: 'mother', form: 'lady', coat: '#5a6a5a', outfit: 'prairie', outfitPal: G('#5a6a5a', '#e8e4da', '#3a3a30'), hat: bonnet('#d8d0c0', '#5a6a5a'), faceShadow: false },
};
