// "The Wave That Drowned Boston in Molasses" (68.3 s): shot list, story clock, cameras, lens, impact kicks.
// Times in seconds come from timing.ts (word onsets of the narration). The event clock E = seconds since the tank
// burst (negative = before); each shot maps its screen time to E (slow motion in the wave shots).
import { TOTAL_S } from "./timing";
export type V3 = [number, number, number];
export const FPS = 30;
export const TOTAL = Math.round(TOTAL_S * FPS);
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------- the set (metres) ----------------
export const SIDE_Y = 0.15;
export const TANK: V3 = [0, 0, -28];
export const TANK_R = 13.7, TANK_H = 15.2; // 90 ft across, 50 ft tall
export const TANK_FRONT = TANK[2] + TANK_R; // z = -14.3
export const EL_Y = 6.2; // elevated railway deck underside
export const FIREHOUSE: [number, number] = [12, 20]; // x range, north side
export const THERMO: V3 = [-6, 2.2, 7.93];
export const TEST_EASEL: V3 = [-9.6, 0, -11.2];
export const PLAN_EASEL: V3 = [6.2, SIDE_Y, 6.4];

// ---------------- the wave ----------------
export const WAVE_V = 9; // m/s (drawn a little slower than the real ~35 mph so the eye can follow it)
export const waveFront = (E: number) => Math.min(7.4, TANK_FRONT + WAVE_V * Math.max(0, E - 0.15));
export const waveH = (E: number) => E < 0 ? 0 : 7.6 * smooth(E / 0.35) * Math.exp(-Math.max(0, E - 0.35) / 3.4) * (1 - smooth((E - 2.35) / 0.5));
export const floodLevel = (E: number) => (E < 0.2 ? 0 : E < 6 ? 0.95 : 0.6);

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Mode = "pre" | "flood" | "after" | "today";
export type Shot = {
  id: number; a: number; b: number; light: Light; mode: Mode; name: string;
  /** event clock for this shot's screen time t (s) */
  E: (t: number) => number;
  /** tank paint 0 = bare grey steel (leaks show) .. 1 = all brown */
  paint?: (t: number) => number;
  cam: (t: number) => Cam; dof?: (t: number) => { cInf: number; focus?: V3 };
};
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const pushK = (t: number, t0: number, rate: number) => Math.exp(-rate * 30 * Math.max(0, t - t0)); // rate per frame
const dolly = (pos: V3, look: V3, k: number): V3 => lerp3(look, pos, k);
const C = (pos: V3, look: V3, fov = 40, roll = 0): Cam => ({ pos, look, fov, roll });
const pre = (E: number) => () => E;

// runners in the hook: ahead of the wave, slowly being caught
export const runnerZ = (E: number, i: number) => waveFront(E) + 3.2 - 0.9 * E + i * 0.9;

export const SHOTS: Shot[] = [
  // ---- L1 hook (flash-forward) ----
  { id: 1, a: 0, b: 2.45, light: "day", mode: "flood", name: "hook: wave behind the El, runners toward the lens", E: (t) => 0.35 + 0.5 * t,
    cam: (t) => C(dolly([-5.5, 1.3, 7.2], [1.5, 2.8, -10], pushK(t, 0, 0.003)), [1.5, 2.8, -10], 54, -0.04) },
  { id: 2, a: 2.45, b: 5.42, light: "day", mode: "flood", name: "hook: front tracking runners, wave gaining", E: (t) => 0.95 + 0.38 * (t - 2.45),
    cam: (t) => { const E = 0.95 + 0.38 * (t - 2.45), z = runnerZ(E, 1); return C([-4.2, 1.5, z + 4.6], [0.4, 2.3, z - 3], 46, 0.04 * glide((t - 3.9) / 1)); },
    dof: (t) => ({ cInf: 9, focus: [0, 1.7, runnerZ(0.95 + 0.38 * (t - 2.45), 1)] }) },
  // ---- L2 establishing ----
  { id: 3, a: 5.42, b: 8.0, light: "day", mode: "pre", name: "aerial crane down over the harbor, tank, El, street", E: pre(-600), paint: () => 1,
    cam: (t) => { const u = glide((t - 5.42) / 2.58); return C(lerp3([-34, 30, -84], [-28, 17, -68], u), lerp3([6, 4, -8], [5, 5, -10], u), 44, 0); } },
  { id: 4, a: 8.0, b: 10.98, light: "day", mode: "pre", name: "low angle up the tank, crane up", E: pre(-600), paint: () => 1,
    cam: (t) => { const u = glide((t - 8) / 2.9); return C(lerp3([7.5, 1.0, -7.5], [7.0, 1.6, -7.0], u), lerp3([0, 4, -16], [0, 12, -16], u), 54, 0.03); } },
  // ---- L3 ----
  { id: 5, a: 10.98, b: 12.95, light: "day", mode: "pre", name: "worker proud at the tank", E: pre(-400), paint: () => 0,
    cam: (t) => C(dolly([3.6, 1.6, -7.6], [1.2, 2.0, -13.6], pushK(t, 10.98, 0.0025)), [1.2, 2.0, -13.6], 42, 0) },
  { id: 6, a: 12.95, b: 14.1, light: "day", mode: "pre", name: "seam CU, drips (punch)", E: pre(-400), paint: () => 0,
    cam: (t) => C(dolly([-1.6, 2.7, -11.4], [-2.6, 2.4, -14.2], pushK(t, 12.95, 0.008)), [-2.6, 2.4, -14.2], 38, 0.04),
    dof: () => ({ cInf: 12, focus: [-2.6, 2.4, -14.2] }) },
  // ---- L4 ----
  { id: 7, a: 14.1, b: 16.2, light: "day", mode: "pre", name: "neighbours staring at the leaking seam", E: pre(-300), paint: () => 0,
    cam: (t) => C(dolly([10.5, 1.7, -6.4], [3.5, 2.2, -12.5], pushK(t, 14.1, 0.002)), [3.5, 2.2, -12.5], 42, -0.02),
    dof: () => ({ cInf: 8, focus: [5.6, 1.7, -10] }) },
  { id: 8, a: 16.2, b: 19.0, light: "day", mode: "pre", name: "painter paints the tank brown", E: pre(-200), paint: (t) => smooth((t - 16.5) / 2.3),
    cam: (t) => C(dolly([3.2, 4.5, -8.6], [-0.2, 4.7, -13.9], pushK(t, 16.2, 0.0018)), [-0.2, 4.7, -13.9], 48, 0.02) },
  // ---- L5 ----
  { id: 9, a: 19.0, b: 22.0, light: "day", mode: "pre", name: "kids with buckets under the drips", E: pre(-150), paint: () => 1,
    cam: (t) => { const u = glide((t - 19) / 3); return C(lerp3([-6.2, 1.25, -8.6], [-3.6, 1.2, -8.9], u), lerp3([-2.2, 1.2, -13.4], [-0.8, 1.3, -13.4], u), 40, 0); },
    dof: (t) => ({ cInf: 9, focus: [-1.8, 1.0, -13.1] }) },
  // ---- L6 ----
  { id: 10, a: 22.0, b: 23.9, light: "day", mode: "pre", name: "engineer by his test chart", E: pre(-900), paint: () => 0,
    cam: (t) => C(dolly([-6.4, 1.7, -6.2], [-9.4, 1.6, -11.2], pushK(t, 22, 0.0025)), [-9.4, 1.6, -11.2], 42, 0),
    dof: () => ({ cInf: 9, focus: [-8.6, 1.8, -10.7] }) },
  { id: 11, a: 23.9, b: 25.7, light: "day", mode: "pre", name: "chart CU: six inches of water (punch)", E: pre(-900), paint: () => 0,
    cam: (t) => C(dolly([-9.0, 1.55, -9.0], [-9.6, 1.45, -11.15], pushK(t, 23.9, 0.006)), [-9.6, 1.45, -11.15], 40, -0.03) },
  // ---- L7 ----
  { id: 12, a: 25.7, b: 27.55, light: "day", mode: "pre", name: "street on Jan 15: people in coats", E: pre(-60), paint: () => 1,
    cam: (t) => C(dolly([-16, 2.2, -1.5], [-2, 1.8, 6.5], pushK(t, 25.7, 0.0025)), [-2, 1.8, 6.5], 44, 0) },
  { id: 13, a: 27.55, b: 30.4, light: "day", mode: "pre", name: "thermometer CU: 2 -> 41 F", E: pre(-50), paint: () => 1,
    cam: (t) => C(dolly([-5.3, 2.25, 5.2], [-6, 2.2, 7.9], pushK(t, 27.55, 0.004)), [-6, 2.2, 7.9], 40, 0.03) },
  // ---- L8 ----
  { id: 14, a: 30.4, b: 31.5, light: "day", mode: "pre", name: "just past noon: strolling street", E: (t) => -3.5 + (t - 30.4), paint: () => 1,
    cam: (t) => C(dolly([9, 2.0, 5.2], [-2, 2.6, -10], pushK(t, 30.4, 0.0025)), [-2, 2.6, -10], 46, 0) },
  { id: 15, a: 31.5, b: 33.4, light: "day", mode: "pre", name: "rivets fire out of the seams", E: (t) => -2.3 + (t - 31.5), paint: () => 1,
    cam: (t) => C(dolly([3.5, 2.4, -6.5], [-0.5, 3.4, -14.3], pushK(t, 31.5, 0.003)), [-0.5, 3.4, -14.3], 42, -0.03) },
  { id: 16, a: 33.4, b: 35.72, light: "day", mode: "flood", name: "the tank bursts (wide from the street)", E: (t) => t - 33.8, paint: () => 1,
    cam: (t) => C(dolly([10, 2.4, 6.6], [0, 6, -18], pushK(t, 33.4, 0.002)), [0, 6, -18], 54, 0) },
  // ---- L9 ----
  { id: 17, a: 35.72, b: 38.4, light: "day", mode: "flood", name: "aerial: the wave rolls across the street", E: (t) => 0.55 + 0.45 * (t - 35.72), paint: () => 1,
    cam: (t) => C(dolly([-18, 14, 5.5], [4, 0.5, -8], pushK(t, 35.72, 0.0015)), [4, 0.5, -8], 52, 0) },
  { id: 18, a: 38.4, b: 40.9, light: "day", mode: "flood", name: "low angle: 25-foot wave over a runner", E: (t) => 1.1 + 0.3 * (t - 38.4), paint: () => 1,
    cam: (t) => C(dolly([3, 0.75, 7.3], [-1, 5, -6], pushK(t, 38.4, 0.0015)), [-1, 5, -6], 56, 0.05) },
  // ---- L10 ----
  { id: 19, a: 40.9, b: 42.9, light: "day", mode: "flood", name: "firehouse shoved off its foundation", E: (t) => 2.0 + 0.4 * (t - 40.9), paint: () => 1,
    cam: (t) => C(dolly([3, 9.5, -2], [16, 2.5, 9], pushK(t, 40.9, 0.002)), [16, 2.5, 9], 46, -0.03) },
  { id: 20, a: 42.9, b: 45.5, light: "day", mode: "flood", name: "the El girders bend", E: (t) => 0.85 + 0.35 * (t - 42.9), paint: () => 1,
    cam: (t) => C(dolly([-16, 4.2, 6.8], [0, 5.6, -3.6], pushK(t, 42.9, 0.002)), [0, 5.6, -3.6], 44, 0.03) },
  // ---- L11 (quiet) ----
  { id: 21, a: 45.5, b: 49.5, light: "day", mode: "after", name: "aftermath: empty street under molasses", E: pre(600), paint: () => 1,
    cam: (t) => C(dolly([-14, 3.2, 7.0], [2, 0.8, -6], pushK(t, 45.5, 0.0012)), [2, 0.8, -6], 44, 0) },
  // ---- L12 ----
  { id: 22, a: 49.5, b: 51.0, light: "golden", mode: "after", name: "golden: the goo cools", E: pre(14000), paint: () => 1,
    cam: (t) => C(dolly([17, 3.4, 6.5], [5, 1.2, -3], pushK(t, 49.5, 0.002)), [5, 1.2, -3], 46, 0) },
  { id: 23, a: 51.0, b: 52.65, light: "golden", mode: "after", name: "rescuers wading, thicker", E: pre(15000), paint: () => 1,
    cam: (t) => C(dolly([2.4, 1.3, 4.2], [5.6, 1.0, -1.0], pushK(t, 51, 0.003)), [5.6, 1.0, -1.0], 42, 0.03),
    dof: () => ({ cInf: 10, focus: [5.6, 1.4, -1.0] }) },
  { id: 24, a: 52.65, b: 54.6, light: "day", mode: "pre", name: "kid with an upside-down honey jar", E: pre(-5000), paint: () => 1,
    cam: (t) => C(dolly([1.4, 1.45, 3.0], [2.2, 1.45, 6.2], pushK(t, 52.65, 0.004)), [2.2, 1.45, 6.2], 40, 0),
    dof: () => ({ cInf: 12, focus: [2.2, 1.6, 6.2] }) },
  // ---- L13 ----
  { id: 25, a: 54.6, b: 58.0, light: "golden", mode: "after", name: "evening: rescuers stuck like glue", E: pre(18000), paint: () => 1,
    cam: (t) => { const u = glide((t - 54.6) / 3.4); return C(lerp3([3.4, 1.05, 5.2], [3.9, 1.0, 4.6], u), [5.9, 1.1, -1.4], 46, -0.03); },
    dof: () => ({ cInf: 9, focus: [5.6, 1.3, -1.2] }) },
  // ---- L14 ----
  { id: 26, a: 58.0, b: 60.0, light: "day", mode: "today", name: "engineer with building plans", E: pre(-1e6), paint: () => 1,
    cam: (t) => C(dolly([3.2, 1.65, 2.2], [5.6, 1.7, 6.4], pushK(t, 58, 0.0025)), [5.6, 1.7, 6.4], 40, 0),
    dof: () => ({ cInf: 9, focus: [5.2, 1.8, 6.2] }) },
  { id: 27, a: 60.0, b: 63.1, light: "day", mode: "today", name: "plans CU: APPROVED stamp", E: pre(-1e6), paint: () => 1,
    cam: (t) => C(dolly([6.1, 1.6, 4.5], [6.2, 1.55, 6.38], pushK(t, 60, 0.003)), [6.2, 1.55, 6.38], 40, 0.02) },
  // ---- L15 ----
  { id: 28, a: 63.1, b: 65.4, light: "day", mode: "today", name: "today: the park where the tank stood", E: pre(1e7), paint: () => 1,
    cam: (t) => C(dolly([10, 2.4, 5.6], [-2, 1.4, -14], pushK(t, 63.1, 0.0018)), [-2, 1.4, -14], 46, 0) },
  { id: 29, a: 65.4, b: TOTAL_S + 0.1, light: "day", mode: "today", name: "local sniffs: still smells sweet, crane out", E: pre(1e7), paint: () => 1,
    cam: (t) => { const u = glide((t - 66.3) / 2.0); return C(lerp3([1.6, 1.7, -6.6], [4.5, 6.5, 2.0], u), lerp3([0.6, 1.75, -10.6], [-1, 1.4, -14], u), 40, 0); },
    dof: (t) => ({ cInf: 11 * (1 - smooth((t - 66.3) / 1.4)), focus: [0.6, 1.8, -10.6] }) },
];
export const shotAt = (t: number) => SHOTS.find((s) => t >= s.a && t < s.b) ?? SHOTS[SHOTS.length - 1];

/** flip-sign impact kicks [time s, amplitude m] (the skill's KICKS): rivets, burst, firehouse, El, stamp */
const KICKS: [number, number][] = [[31.93, 0.03], [32.09, 0.03], [32.31, 0.035], [32.53, 0.04], [32.8, 0.03], [33.8, 0.09], [34.1, 0.05],
  [41.45, 0.07], [43.2, 0.07], [61.1, 0.03]];
export const kickAt = (t: number) => {
  let k = 0;
  for (const [t0, a] of KICKS) { const n = Math.round((t - t0) * FPS); if (n >= 0 && n <= 7) k += a * (n % 2 ? -1 : 1) * (1 - n / 8); }
  return k;
};
export const camAt = (t: number): Cam => {
  const c = shotAt(t).cam(t), k = kickAt(t);
  return { ...c, pos: [c.pos[0] + k, c.pos[1] + 0.6 * k, c.pos[2]], look: [c.look[0] + 0.5 * k, c.look[1], c.look[2]] };
};
export const dofAt = (t: number) => shotAt(t).dof?.(t) ?? { cInf: 0 };
/** white flash after the hook */
export const FLASH_T = 5.42;
/** labels: plain caption-type text, no card */
export const LABELS = [{ a: 5.7, b: 9.6, bold: "Boston", accent: "1919" }];
