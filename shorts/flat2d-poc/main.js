// Proof of concept: a FLAT 2D cartoon businessman inside a FULLY 3D office.
// 9.9 s: wide aisle shot (glass doors open, he walks toward camera) -> medium profile (pulls out the chair, sits) ->
// over-the-shoulder (opens the laptop, the chart crashes) -> close-up (surprised reaction).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makePost } from '/.claude/skills/claude-3d-animated-shorts/engine/post.js';
import { makePuppet, EXPR } from './puppet.js';
import { buildOffice, ROOM, HERO, officeChair } from './office.js';
const ENG = '/.claude/skills/claude-3d-animated-shorts/engine';
const Q = new URLSearchParams(location.search); const WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
for (const [fam, url] of [['InterB', `${ENG}/film/Inter-Black.otf`], ['Anton', `${ENG}/film/Anton.ttf`]]) { const f = new FontFace(fam, `url(${url})`); await f.load(); document.fonts.add(f); }
const V = (x, y, z) => new THREE.Vector3(x, y, z); const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); const lerp = (a, b, k) => a + (b - a) * k;
const eio = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }; const seg = (t, a, b) => eio((t - a) / (b - a));
/* ---------- renderer / light / grade ---------- */
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#b0708a', 30, 260); const camera = new THREE.PerspectiveCamera(40, WW / HH, 0.05, 900);
const hemi = new THREE.HemisphereLight('#b8c8ff', '#6a5040', 0.55); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ff9a5a', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.position.set(-7, 5.0, -34); sun.target.position.set(0, 0.4, -2.0); scene.add(sun, sun.target);
const sc = sun.shadow.camera; sc.left = -10; sc.right = 10; sc.top = 8; sc.bottom = -8; sc.near = 6; sc.far = 80; sc.updateProjectionMatrix();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
const post = makePost({ renderer, scene, camera, W: WW, H: HH }); const U = post.grade.uniforms; post.bloomPass.threshold = 0.9; post.bloomPass.strength = 0.45; await post.addAO({ intensity: 1.6, aoRadius: 0.6 });
renderer.toneMappingExposure = 0.78; U.uSat.value = 1.12; U.uCon.value = 1.1; U.uWarm.value = 0.05; U.uVig.value = 0.85;
/* ---------- world + character ---------- */
const OFF = await buildOffice(scene); const P = makePuppet(); scene.add(P.root, P.shadowG);
let dof = 0, apt = 0; const look = (p, tg, fov = 40, roll = 0) => { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.aspect = WW / HH; camera.updateProjectionMatrix(); };
const mv = (t, t0, t1, a, b) => a.clone().lerp(b, seg(t, t0, t1));
/* ---------- choreography ---------- */
const SEAT = 0.42, SEATED_Z = -3.15, SEAT_X = HERO.chairRest.x;
const EV = { door: [0.15, 0.95], enter: 0.55, turn: [2.95, 3.55], cut: [3.6, 6.7, 8.2], step: [3.6, 4.3], reach: [4.35, 4.6], pull: [4.6, 5.3], moveIn: [5.25, 5.95], sit: [5.95, 6.5], scoot: [6.4, 6.8], lid: [6.9, 7.5], boot: 7.2, chart: 7.55, surprise: 8.35 };
const DUR = 9.9;
function chairPose(t) { const pull = seg(t, EV.pull[0], EV.pull[1]), scoot = seg(t, EV.scoot[0], EV.scoot[1]); const z = lerp(HERO.chairRest.z, HERO.chairOut.z, pull) + (SEATED_Z - HERO.chairOut.z) * scoot;
  const sw = 0.3 * Math.sin(pull * Math.PI) * 1 + 0.35 * seg(t, EV.moveIn[0], EV.moveIn[1]) * (1 - seg(t, EV.sit[0], EV.sit[1])) - 0.04 * Math.sin(seg(t, EV.scoot[0], EV.scoot[1] + 0.3) * Math.PI); return { x: SEAT_X, z, sw, bump: 0.012 * Math.sin(seg(t, EV.sit[0] + 0.25, EV.sit[1] + 0.2) * Math.PI) }; }
function charState(t) {
  const s = { pos: V(0, 0, -8), heading: V(0, 0, 1), walk: { phase: 0, amp: 0 }, sit: 0, hipY: 0.64, lean: 0, face: { expr: 'bored', look: 0, blink: 0 }, reach: null, fx: {}, t, tint: new THREE.Color(1, 1, 1), shadowDir: V(0, 0, 0.3) };
  s.face.blink = (Math.abs(((t * 0.9) % 2.3) - 0.1) < 0.07) ? 1 : 0; const cp = chairPose(t);
  if (t < EV.turn[1]) { // 1) through the glass doors, walks toward camera down the aisle, then curves toward the chair
    const w0 = EV.enter, w1 = EV.turn[0]; const k = clamp((t - w0) / (w1 - w0)); const z = lerp(ROOM.z0 + 0.6, -1.95, k); const x = lerp(2.4, 0.2, k) + 0.35 * seg(t, EV.turn[0], EV.turn[1]);
    s.pos.set(x, 0, z); const tk = seg(t, EV.turn[0], EV.turn[1]); const a = lerp(Math.atan2(-0.25, 1) * 0 + 0.0, Math.PI / 2, tk); s.heading.set(Math.sin(a) + 0.12 * (1 - tk), 0, Math.cos(a)).normalize(); s.walk = { phase: (t - w0) * 7.2, amp: t < w0 ? 0 : t > EV.turn[1] - 0.05 ? 0.25 : 1 }; s.visible = t >= w0 - 0.05;
  } else if (t < EV.moveIn[0]) { // 2) beside the chair: walks up, reaches for the backrest, pulls it toward camera
    const st = seg(t, EV.step[0], EV.step[1]); s.pos.set(lerp(0.55, 1.78, st), 0, -1.95); s.heading.set(1, 0, 0); const walking = t < EV.step[1] + 0.02; s.walk = { phase: (t - EV.step[0]) * 7.2, amp: walking ? 0.85 : 0 };
    const rk = seg(t, EV.reach[0], EV.reach[1]); s.reach = { near: V(cp.x - 0.2, 0.93 + cp.bump, cp.z + 0.26), wN: rk * (1 - seg(t, EV.pull[1] + 0.05, EV.pull[1] + 0.25)) }; s.face.expr = t < EV.reach[1] ? 'focus' : 'neutral'; s.lean = 0.14 * rk;
  } else { // 3) steps around into the seat (profile -> back), sits, rolls in
    const mp = seg(t, EV.moveIn[0], EV.moveIn[1]); const scoot = seg(t, EV.scoot[0], EV.scoot[1]); const sit = seg(t, EV.sit[0], EV.sit[1]);
    s.pos.set(lerp(1.78, SEAT_X - 0.02, mp), 0, lerp(-1.95, HERO.chairOut.z - 0.06, mp) + (SEATED_Z - HERO.chairOut.z) * scoot); const a = lerp(Math.PI / 2, Math.PI, seg(t, EV.moveIn[0] + 0.25, EV.moveIn[1])); s.heading.set(Math.sin(a), 0, Math.cos(a));
    s.walk = { phase: (t - EV.moveIn[0]) * 7.2, amp: t < EV.moveIn[1] ? 0.8 : 0 }; s.sit = sit; s.hipY = lerp(0.64, SEAT + 0.03 + cp.bump, sit); s.lean = lerp(0.0, 0.0, sit);
    const fz = s.pos.z - 0.3; s.footL = V(s.pos.x - 0.1, 0.07, fz); s.footR = V(s.pos.x + 0.1, 0.07, fz);
    OFF.lap.hinge.updateMatrixWorld(true); const lt = OFF.lap.hinge.localToWorld(V(0.09, 0.2, 0.012)), lf = OFF.lap.g.localToWorld(V(0.09, 0.02, 0.1)), lt2 = OFF.lap.hinge.localToWorld(V(-0.09, 0.2, 0.012)); const k1 = seg(t, 6.55, 6.85), open = seg(t, EV.lid[0], EV.lid[1]);
    s.reach = { near: lf.clone().lerp(lt, clamp(open * 1.15)), wN: k1 * (t < 7.7 ? 1 : 1 - seg(t, 7.7, 8.2)), far: lf.clone().lerp(lt2, clamp(open * 1.15)), wF: k1 * (t < 7.7 ? 1 : 1 - seg(t, 7.7, 8.2)) };
    s.face.expr = t < 7.2 ? 'neutral' : t < EV.surprise ? 'focus' : t < EV.surprise + 0.12 ? 'surprised' : 'shocked'; s.face.look = t > EV.cut[2] ? 0.0 : 0;
    const glow = seg(t, EV.boot, EV.chart + 0.3); s.tint = new THREE.Color(1, 1, 1).lerp(new THREE.Color(0.78, 0.9, 1.1), glow * 0.85);
    if (t >= EV.surprise) { const sp = t - EV.surprise; s.fx.bang = clamp(sp / 0.12); s.fx.lines = sp < 0.9; s.fx.sweat = sp > 0.5; s.squash = sp < 0.25 ? -0.14 * Math.sin(sp / 0.25 * Math.PI) : 0; s.lean = -0.12 * Math.exp(-sp * 3.5); s.headTilt = sp > 0.6 ? 0.04 * Math.sin(sp * 30) * Math.exp(-(sp - 0.6) * 1.2) : 0; s.hipY += 0.04 * Math.exp(-sp * 6) * Math.abs(Math.sin(sp * 14)); }
  }
  s.camera = camera; return s;
}
/* ---------- frame ---------- */
function frame(t) {
  OFF.update(t);
  // doors
  const dk = seg(t, EV.door[0], EV.door[1]); OFF.doors.forEach(d => (d.piv.rotation.y = d.s * dk * 1.5 * (t > 3.2 ? 1 - seg(t, 3.0, 3.6) * 0 : 1)));
  // chair
  const cp = chairPose(t); OFF.chair.position.set(cp.x, cp.bump * 0.5, cp.z); OFF.chair.rotation.y = Math.PI + cp.sw;
  // laptop
  const open = seg(t, EV.lid[0], EV.lid[1]); OFF.lap.open(open); OFF.lap.draw(t < EV.boot ? 0 : t < EV.chart ? 1 : 2, t); const glow = seg(t, EV.boot, EV.chart + 0.4); OFF.lap.glow.intensity = 6 * glow * (open > 0.3 ? 1 : 0);
  // camera by shot
  let shake = V(0, 0, 0);
  if (t < EV.cut[0]) { const u = t / EV.cut[0]; look(V(-0.1 + 0.4 * u, 1.35, 6.4 - 2.2 * u), V(0.9 + 0.1 * u, 1.3, -8.4), 46 - 5 * u); dof = 0; }
  else if (t < EV.cut[1]) { const k = (t - EV.cut[0]) / (EV.cut[1] - EV.cut[0]); look(V(lerp(0.7, 1.15, eio(k)), 1.2, 1.0), V(lerp(1.6, 2.1, eio(k)), 0.95, -2.9), 52); dof = 0; }
  else if (t < EV.cut[2]) { const k = (t - EV.cut[1]) / (EV.cut[2] - EV.cut[1]); look(V(3.35 - 0.2 * eio(k), 1.72, -0.45 - 0.35 * k), V(2.4, 0.97, -3.8), 46 - 4 * k); dof = camera.position.distanceTo(V(2.4, 0.97, -3.8)); apt = 0.01; }
  else { const k = (t - EV.cut[2]) / (DUR - EV.cut[2]); const sp = Math.max(0, t - EV.surprise); shake = sp < 0.5 ? V(Math.sin(t * 90) * 0.006, Math.cos(t * 77) * 0.006, 0).multiplyScalar(1 - sp * 2) : V(0, 0, 0); look(V(2.25, 1.6 - 0.05 * k, -4.45 + 0.12 * k).add(shake), V(2.2, 1.1 - 0.03 * k, -3.15), 44 - 3 * k, 0.0); dof = camera.position.distanceTo(V(2.2, 1.12, -3.15)); apt = 0.02; }
  // puppet
  const s = charState(t); P.update(s); const vis = !(s.visible === false) && !(t < EV.enter - 0.05); P.visible(vis);
  post.bokeh.enabled = dof > 0; if (dof > 0) { post.bokeh.uniforms.focus.value = dof; post.bokeh.uniforms.aperture.value = apt; }
  U.uTime.value = t; U.uRays.value = 0; post.render();
  const out = document.getElementById('out') || (() => { const c = document.createElement('canvas'); c.id = 'out'; c.width = WW; c.height = HH; document.body.appendChild(c); return c; })(); out.getContext('2d').drawImage(canvas, 0, 0);
  return out.toDataURL('image/jpeg', 0.92);
}
window.frame = frame; window.DUR = DUR; window.ready = true;
