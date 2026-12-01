// "He Sold the Eiffel Tower" cast: RicksClips rig characters (CC BY 4.0, see ../../third_party/ricksclips/NOTICE.md) with original hats and extras.
// Generic 1920s designs, not likenesses of real people.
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
const bowler = (col = '#26262c', band = '#3a3a44') => ({ cx, hy }) => { const by = hy - 76; return [
  P(`M${cx - 84},${by} Q${cx - 90},${by - 104} ${cx},${by - 108} Q${cx + 90},${by - 104} ${cx + 84},${by} Z`, col, INK, 7), rect(cx - 84, by - 22, 168, 20, band, 4, 2),
  P(`M${cx - 128},${by - 6} Q${cx},${by + 16} ${cx + 128},${by - 6} Q${cx + 138},${by + 8} ${cx + 118},${by + 14} Q${cx},${by + 34} ${cx - 118},${by + 14} Q${cx - 138},${by + 8} ${cx - 128},${by - 6} Z`, col, INK, 7), hl(`M${cx - 56},${by - 80} Q${cx - 30},${by - 96} ${cx},${by - 98}`, 8, .28)]; };
const homburg = (col = '#3a3a44', band = '#16161a') => ({ cx, hy }) => { const by = hy - 76; return [
  P(`M${cx - 82},${by} L${cx - 88},${by - 96} Q${cx - 44},${by - 124} ${cx},${by - 100} Q${cx + 44},${by - 124} ${cx + 88},${by - 96} L${cx + 82},${by} Z`, col, INK, 7), rect(cx - 84, by - 30, 168, 28, band, 4, 2),
  P(`M${cx - 142},${by - 14} Q${cx - 70},${by + 26} ${cx},${by + 18} Q${cx + 70},${by + 26} ${cx + 142},${by - 14} Q${cx + 150},${by + 6} ${cx + 126},${by + 18} Q${cx},${by + 44} ${cx - 126},${by + 18} Q${cx - 150},${by + 6} ${cx - 142},${by - 14} Z`, col, INK, 7), hl(`M${cx - 60},${by - 84} L${cx - 58},${by - 44}`, 8, .25)]; };
const kepi = (col = '#1e2a4a', band = '#b3261e') => ({ cx, hy }) => { const by = hy - 76; return [
  P(`M${cx - 88},${by} L${cx - 80},${by - 84} Q${cx},${by - 100} ${cx + 80},${by - 84} L${cx + 88},${by} Z`, col, INK, 7), rect(cx - 88, by - 24, 176, 22, band, 4, 2), circ(cx, by - 54, 12, GOLD, 3),
  P(`M${cx - 50},${by + 2} Q${cx + 30},${by + 34} ${cx + 126},${by + 6} L${cx + 110},${by - 4} Q${cx + 30},${by + 12} ${cx - 44},${by - 6} Z`, '#14141a', INK, 4)]; };
const pencilTash = (col = '#2a2220') => ({ cx, hy }) => [P(`M${cx - 4},${hy + 46} Q${cx - 30},${hy + 38} ${cx - 54},${hy + 44} Q${cx - 30},${hy + 48} ${cx - 4},${hy + 52} Z M${cx + 4},${hy + 46} Q${cx + 30},${hy + 38} ${cx + 54},${hy + 44} Q${cx + 30},${hy + 48} ${cx + 4},${hy + 52} Z`, col, INK, 2.5)];
const monocle = ({ cx, hy }) => [circ(cx + 32, hy - 8, 26, 'none', 5), L(`M${cx + 54},${hy + 8} Q${cx + 76},${hy + 60} ${cx + 60},${hy + 110}`, 3)];
const slick = (col) => ({ cx, hy }) => [P(`M${cx - 96},${hy - 40} Q${cx - 100},${hy - 112} ${cx - 10},${hy - 116} Q${cx + 92},${hy - 112} ${cx + 98},${hy - 44} Q${cx + 40},${hy - 84} ${cx - 30},${hy - 76} Q${cx - 70},${hy - 70} ${cx - 96},${hy - 40} Z`, col, INK, 4), hl(`M${cx - 40},${hy - 100} Q${cx + 10},${hy - 106} ${cx + 50},${hy - 92}`, 6, .25)];
const both = (...fs) => h => fs.flatMap(f => f(h));
const G = (a, b, c) => ({ a, b, c });
export const SPECS = {
  conman: { name: 'conman', form: 'noodle', coat: '#3a3a4a', outfit: 'pinstripe', hat: homburg('#3a3a4a', '#16161a'), faceTop: both(pencilTash('#2a2220'), monocle), faceShadow: false },
  dealer: { name: 'dealer', form: 'bigboi', coat: '#6a4a30', outfit: 'threePiece', outfitPal: G('#6a4a30', '#e8e4da', '#8a2a22'), hat: bowler('#4a3626', '#2a2018'), faceTop: tash('#4a3020'), faceShadow: false },
  dealer2: { name: 'dealer2', form: 'elder', coat: '#3a3a40', outfit: 'suit', hat: bowler('#3a3a40', '#22222a'), faceTop: beard('#d8d4cc'), faceShadow: false },
  dealer3: { name: 'dealer3', form: 'dad', coat: '#2e3a34', outfit: 'banker', hat: bowler('#26262c', '#3a3a44'), faceTop: chops('#5a4030'), faceShadow: false },
  dealer4: { name: 'dealer4', form: 'chad', coat: '#4a3a4a', outfit: 'suit', outfitPal: G('#4a3a4a', '#e8e4da', '#22304a'), faceTop: both(slick('#2a2220'), specs), faceShadow: false },
  buyer2: { name: 'buyer2', form: 'brute', coat: '#5a5a48', outfit: 'trench', hat: bowler('#4a4a3a', '#2a2a22'), faceTop: both(specs, tash('#6a5a4a')), faceShadow: false },
  police: { name: 'police', form: 'standard', coat: '#1e2a4a', outfit: 'police', hat: kepi(), faceTop: tash('#3a2a20'), faceShadow: false },
  waiter: { name: 'waiter', form: 'teen', coat: '#f2f0ea', outfit: 'waiter', faceTop: slick('#2a2220'), faceShadow: false },
};
