// Tashi T. Films street test: "The Lamp Post" (~9.4 s). Story timing, character motion, camera and lens per frame.
// Times come from the narration (audio/street_test.py writes the same constants):
//   L1 0.30-2.83 "Dawa has walked down this street every single day."
//   L2 3.05-4.72 "And not once, has he looked up."   BONK 4.95   laugh 5.45-6.60
//   L3 6.75-8.71 "Today, the lamp post said hello."
// Camera grammar from the free skill (story.ts): smootherstep glides, every hold creeps in, flip-sign impact kicks.
export type V3 = [number, number, number];
export const FPS = 30;
export const TOTAL = 282;
export const SIDE_Y = 0.15; // sidewalk top
export const LAMP: V3 = [2.0, SIDE_Y, 4.87]; // the lamp post he walks into (just behind his card plane)
export const HERO_Z = 4.75;
export const FRIEND: V3 = [3.7, SIDE_Y, 6.3];
export const BONK = 4.95; // s
export const BONK_F = Math.round(BONK * FPS);
const V0 = 1.25; // walking speed m/s
const HIT_X = LAMP[0] - 0.3;
export const X0 = HIT_X - V0 * BONK;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

/** hero x along the sidewalk; walks until the bonk, recoils 0.35 m, then stands */
export const heroX = (t: number) => (t < BONK ? X0 + V0 * t : HIT_X - 0.35 * (1 - (1 - clamp01((t - BONK) / 0.22)) ** 3));
export type HeroPose = { walking: boolean; phase: number; expr: "smile" | "shock" | "dazed"; front: boolean };
export const heroPose = (t: number, frontCam: boolean): HeroPose => {
  if (t < BONK) return { walking: true, phase: ((t * 1.0) % 1 + 1) % 1, expr: "smile", front: false };
  return { walking: false, phase: 0, expr: t < BONK + 0.5 ? "shock" : "dazed", front: frontCam };
};
export const LAUGH0 = 5.4;
export const friendExpr = (t: number) => (t < BONK + 0.12 ? "smile" : t < LAUGH0 ? "shock" : t < 7.9 ? "laugh" : "grin") as "smile" | "shock" | "laugh" | "grin";

// ---------------- shots ----------------
export type Shot = { id: number; a: number; b: number; name: string };
export const SHOTS: Shot[] = [
  { id: 1, a: 0, b: 84, name: "establishing crane-down, 3/4 down the street" },
  { id: 2, a: 84, b: 166, name: "side tracking MS, impact kick" },
  { id: 3, a: 166, b: 206, name: "friend CU, push-in" },
  { id: 4, a: 206, b: TOTAL, name: "hero MS, dolly in + roll" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** dolly the camera toward the look point by factor k (<1 = closer) */
const dolly = (pos: V3, look: V3, k: number): V3 => lerp3(look, pos, k);
const push = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));

/** flip-sign impact kick decaying over 7 frames (the skill's KICKS) */
const kick = (f: number, f0: number, amp: number) => {
  const k = f - f0;
  return k < 0 || k > 7 ? 0 : amp * (k % 2 ? -1 : 1) * (1 - k / 8);
};

export const camAt = (f: number): Cam => {
  const t = f / FPS, s = shotAt(f);
  if (s.id === 1) {
    const u = glide(f / 84);
    const pos = lerp3([-11.5, 4.3, 1.4], [-9.6, 2.2, 2.1], u), look = lerp3([2.5, 1.1, 5.5], [2.0, 1.35, 5.6], u);
    return { pos, look, fov: 44, roll: -0.03 * u };
  }
  if (s.id === 2) {
    // tracks beside the hero (lens 3.3 m off his line), stops with him, then creeps in on the impact
    const hx = Math.min(heroX(t), HIT_X - 0.1);
    const look: V3 = [hx + 0.6, 1.2, HERO_Z + 0.4];
    let pos: V3 = [hx - 0.2, 1.55, HERO_Z - 5.0];
    pos = dolly(pos, look, push(f, BONK_F, 0.006));
    const kx = kick(f, BONK_F, 0.05);
    return { pos: [pos[0] + kx, pos[1] + kx * 0.6, pos[2]], look: [look[0] + kx * 0.5, look[1], look[2]], fov: 40, roll: f >= BONK_F ? -0.035 * smooth((f - BONK_F) / 10) : 0 };
  }
  if (s.id === 3) {
    const look: V3 = [FRIEND[0], 1.62, FRIEND[2]];
    return { pos: dolly([FRIEND[0] - 1.0, 1.7, FRIEND[2] - 3.7], look, push(f, s.a, 0.0045)), look, fov: 36, roll: 0.03 };
  }
  const hx = heroX(t), look: V3 = [hx + 0.25, 1.5, HERO_Z];
  const k = push(f, s.a, 0.0035) * (1 - 0.18 * glide((f - 236) / 30)); // punch-in on "said hello"
  return { pos: dolly([hx - 1.5, 1.65, HERO_Z - 4.4], look, k), look, fov: 38, roll: 0.045 * glide((f - 236) / 30) };
};

/** lens blur (cInf px at 1080 wide) and focus point per shot (the skill's DOF table) */
export const dofAt = (f: number): { cInf: number; focus?: V3 } => {
  const s = shotAt(f), t = f / FPS;
  if (s.id === 1) return { cInf: 0 };
  if (s.id === 2) return { cInf: 9, focus: [heroX(t), 1.75, HERO_Z] };
  if (s.id === 3) return { cInf: 13, focus: [FRIEND[0], 1.78, FRIEND[2]] };
  return { cInf: 12, focus: [heroX(t), 1.8, HERO_Z] };
};
