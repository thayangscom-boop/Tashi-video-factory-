// "Dazzle" cast: RicksClips rig characters (CC BY 4.0, see ../../third_party/ricksclips/NOTICE.md) with original hats and extras.
// Generic designs, not likenesses. No national insignia on the submarine crew.
import { INK, P, L, ell, f1, circ, hl, fillPts, rect, GOLD, RED } from '../../third_party/ricksclips/vector2d_characters/castkit.mjs';

const beret = (col) => ({ cx, hy }) => [P(`M${cx - 104},${hy - 58} Q${cx - 120},${hy - 128} ${cx - 20},${hy - 136} Q${cx + 110},${hy - 140} ${cx + 128},${hy - 92} Q${cx + 120},${hy - 64} ${cx + 80},${hy - 70} Q${cx},${hy - 84} ${cx - 104},${hy - 58} Z`, col, INK, 6),
  L(`M${cx + 6},${hy - 136} l6,-20`, 6, INK), hl(`M${cx - 70},${hy - 118} Q${cx - 20},${hy - 132} ${cx + 40},${hy - 128}`, 7, .3)];
const peaked = (top = '#f3f1ea', band = '#1e2436', badge = GOLD, braid = true) => ({ cx, hy }) => { const by = hy - 76; return [
  P(`M${cx - 104},${by} Q${cx - 112},${by - 58} ${cx - 30},${by - 72} Q${cx + 60},${by - 84} ${cx + 118},${by - 48} Q${cx + 112},${by - 16} ${cx + 100},${by} Z`, top, INK, 6),
  rect(cx - 104, by - 18, 206, 22, band, 4, 4), P(`M${cx - 64},${by + 4} Q${cx + 20},${by + 34} ${cx + 116},${by + 8} L${cx + 102},${by - 2} Q${cx + 20},${by + 14} ${cx - 58},${by - 4} Z`, '#14141a', INK, 4),
  circ(cx + 2, by - 32, 13, badge, 3), ...(braid ? [L(`M${cx - 50},${by + 10} Q${cx + 10},${by + 26} ${cx + 80},${by + 12}`, 5, GOLD)] : [])]; };
const watchCap = (col) => ({ cx, hy }) => [P(`M${cx - 96},${hy - 60} Q${cx - 96},${hy - 150} ${cx},${hy - 152} Q${cx + 96},${hy - 150} ${cx + 96},${hy - 60} Z`, col, INK, 6), rect(cx - 100, hy - 78, 200, 28, col, 5, 8)];
const tash = (col = '#4a3020') => ({ cx, hy }) => [P(`M${cx - 6},${hy + 46} Q${cx - 40},${hy + 34} ${cx - 62},${hy + 52} Q${cx - 36},${hy + 50} ${cx - 4},${hy + 58} Z M${cx + 6},${hy + 46} Q${cx + 40},${hy + 34} ${cx + 62},${hy + 52} Q${cx + 36},${hy + 50} ${cx + 4},${hy + 58} Z`, col, INK, 3.5)];
const beard = (col) => ({ cx, hy }) => [P(`M${cx - 84},${hy + 10} Q${cx - 80},${hy + 120} ${cx},${hy + 128} Q${cx + 80},${hy + 120} ${cx + 84},${hy + 10} Q${cx + 50},${hy + 70} ${cx},${hy + 72} Q${cx - 50},${hy + 70} ${cx - 84},${hy + 10} Z`, col, INK, 5)];
const both = (...fs) => h => fs.flatMap(f => f(h));
const NAVY = { a: '#1e2a44', b: '#c9a53a', c: '#e8e4da' };
export const SPECS = {
  painter: { name: 'painter', form: 'noodle', coat: '#e8e2d2', outfit: 'painter', hat: beret('#2a2a33'), faceTop: tash('#3a2a20'),
    details: ({ cx, top }) => [...[['#d8473c', -40], ['#f2c230', -10], ['#2f7fa0', 20]].map(([c, dx]) => circ(cx + dx, top + 210, 9, c, 2))], keepFormDetails: true, faceShadow: false },
  admiral: { name: 'admiral', form: 'bigboi', coat: '#1e2a44', outfit: 'navyOfficer', outfitPal: NAVY, hat: peaked('#1e2a44', '#14141a', GOLD), faceTop: tash('#d8d4cc'), faceShadow: false },
  admiral2: { name: 'admiral2', form: 'elder', coat: '#1e2a44', outfit: 'navyOfficer', outfitPal: NAVY, hat: peaked('#1e2a44', '#14141a', GOLD), faceTop: beard('#d8d4cc'), faceShadow: false },
  sailor: { name: 'sailor', form: 'standard', coat: '#1e2a44', outfit: 'sailor', hat: watchCap('#1e2a44'), faceShadow: false },
  sailor2: { name: 'sailor2', form: 'chad', coat: '#1e2a44', outfit: 'sailor', hat: watchCap('#2a3a56'), faceShadow: false },
  captain: { name: 'captain', form: 'dad', coat: '#2a2a30', outfit: 'armyOfficer', outfitPal: { a: '#2a2a30', b: '#8d9299', c: '#3a3a40' }, hat: peaked('#e8e6e0', '#2a2a30', '#8d9299', false), faceTop: beard('#3a2a20'), faceShadow: false },
  crew: { name: 'crew', form: 'noodle', coat: '#3a3a40', outfit: 'mechanic' , outfitPal: { a: '#3a3a40', b: '#2a2a30', c: '#8d9299' }, hat: watchCap('#3a3a40'), faceShadow: false },
};
