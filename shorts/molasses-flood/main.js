// "The Wave That Drowned Boston in Molasses" (Boston, 15 January 1919) — FLAT 2D cartoon people inside a FULLY 3D 1919 North End.
// 54.4 s, cut to the owner's voiceover. The people are flat outlined sprites (puppet.js); the street, tank, wave, rooms are real 3D (world.js).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makePost } from '/.claude/skills/claude-3d-animated-shorts/engine/post.js';
import { makePuppet } from './puppet.js';
import { giveProp, flatProp } from './props2d.js';
import { buildWorld, TANK, WAVE, zFront, tAtZ, tm, ctex } from './world.js';
import { makeSign } from '../brooklyn-elephants/sets.js';
const ENG = '/.claude/skills/claude-3d-animated-shorts/engine';
const Q = new URLSearchParams(location.search); const WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const TL = await (await fetch('./timeline.json')).json(); const DUR = TL.dur;
for (const [fam, url] of [['InterB', `${ENG}/film/Inter-Black.otf`], ['Anton', `${ENG}/film/Anton.ttf`]]) { const f = new FontFace(fam, `url(${url})`); await f.load(); document.fonts.add(f); }
const V = (x, y, z) => new THREE.Vector3(x, y, z); const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); const lerp = (a, b, k) => a + (b - a) * k;
const eio = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }; const seg = (t, a, b) => eio((t - a) / (b - a)); const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/* ---------- renderer / light / grade ---------- */
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#d6dde6', 40, 360); const camera = new THREE.PerspectiveCamera(40, WW / HH, 0.05, 1200);
const hemi = new THREE.HemisphereLight('#c8d8ff', '#7a6a58', 0.7); scene.add(hemi); const sun = new THREE.DirectionalLight('#fff0d8', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
const post = makePost({ renderer, scene, camera, W: WW, H: HH }); const U = post.grade.uniforms; post.bloomPass.threshold = 0.9; post.bloomPass.strength = 0.4; await post.addAO({ intensity: 1.5, aoRadius: 0.6 });
const LOOK = { day: { exp: 0.8, sat: 1.12, con: 1.1, warm: 0.04, vig: 0.85, sun: '#fff0d8', si: 3.0, hemi: 0.75, dir: [-0.55, 0.62, 0.55], e: 60 },
  gold: { exp: 0.74, sat: 1.18, con: 1.12, warm: 0.1, vig: 0.9, sun: '#ffc487', si: 3.2, hemi: 0.7, dir: [-0.7, 0.3, 0.5], e: 60 },
  dusk: { exp: 0.62, sat: 1.15, con: 1.15, warm: 0.08, vig: 1.0, sun: '#ff9a70', si: 1.8, hemi: 0.5, dir: [-0.7, 0.2, 0.4], e: 60 },
  room: { exp: 0.82, sat: 1.12, con: 1.1, warm: 0.08, vig: 0.9, sun: '#ffe2b8', si: 0.5, hemi: 0.5, dir: [0.2, 0.6, 0.8], e: 16 } };
let LK = 'day'; const setLook = (n, focus) => { LK = n; const l = LOOK[n]; renderer.toneMappingExposure = l.exp; U.uSat.value = l.sat; U.uCon.value = l.con; U.uWarm.value = l.warm; U.uVig.value = l.vig; sun.color.set(l.sun); sun.intensity = l.si; hemi.intensity = l.hemi; const d = V(...l.dir).normalize(); sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(d, 90);
  const sc = sun.shadow.camera; sc.left = sc.bottom = -l.e; sc.right = sc.top = l.e; sc.near = 1; sc.far = 260; sc.updateProjectionMatrix(); };
/* ---------- world + cast ---------- */
const W3 = await buildWorld(scene); const RM = W3.rooms;
const mk = (style) => { const p = makePuppet({ style }); scene.add(p.root, p.shadowG); p.visible(false); return p; };
const CAST = {
  boy: mk({ scale: 0.74, hat: 'cap', hatColor: '#5a4a3a', jacket: '#5a6a7a', shirt: '#e8e0d0', tie: null, collar: 'open', pants: '#3a3530', hair: '#4a3020', hairStyle: 'messy' }),
  boy2: mk({ scale: 0.7, hat: 'cap', hatColor: '#7a3a2a', jacket: '#8a7a4a', shirt: '#e8e0d0', tie: null, collar: 'open', pants: '#4a4036', hair: '#c89a50', hairStyle: 'messy' }),
  woman: mk({ scale: 0.94, hat: 'bonnet', hatColor: '#7a3a5a', jacket: '#8a3a4a', collar: 'coat', skirt: '#8a3a4a', hair: '#5a3a24', hairStyle: 'bun', lips: true, tie: null, shirt: '#efe8d4' }),
  woman2: mk({ scale: 0.92, hat: 'bonnet', hatColor: '#e8e0c8', jacket: '#3a6a5a', collar: 'coat', skirt: '#3a6a5a', hair: '#a87a40', hairStyle: 'long', lips: true, tie: null, shirt: '#efe8d4' }),
  cop: mk({ scale: 1.04, hat: 'helmet', hatColor: '#1a2a4a', jacket: '#1a2a4a', collar: 'coat', badge: true, pants: '#1a2a4a', stache: '#3a2a1a', tie: null, hair: '#3a2a1a' }),
  worker: mk({ scale: 0.98, hat: 'cap', hatColor: '#5a5a4a', jacket: '#6a5a3a', shirt: '#d8d0b8', tie: null, collar: 'open', pants: '#4a4a3a', stache: '#4a3a2a', hair: '#3a2a1a' }),
  worker2: mk({ scale: 1.0, hat: 'cap', hatColor: '#3a4a5a', jacket: '#5a4a3a', shirt: '#d8d0b8', tie: null, collar: 'apron', apron: '#cfc8b0', pants: '#3a3a40', hair: '#6a4a2a' }),
  foreman: mk({ scale: 1.06, hat: 'bowler', hatColor: '#2a2a2a', jacket: '#4a3a2a', tie: '#8a2a2a', stache: '#2a2a2a', hair: '#2a2a2a' }),
  fire1: mk({ scale: 1.04, hat: 'helmet', hatColor: '#c8302a', jacket: '#a82a2a', collar: 'coat', pants: '#2a2a30', stache: '#5a3a24', tie: null, hair: '#5a3a24' }),
  fire2: mk({ scale: 1.0, hat: 'helmet', hatColor: '#c8302a', jacket: '#a82a2a', collar: 'coat', pants: '#2a2a30', tie: null, hair: '#c89a50' }),
  newsboy: mk({ scale: 0.8, hat: 'cap', hatColor: '#3a3a4a', jacket: '#8a7a5a', shirt: '#efe8d4', tie: null, collar: 'open', pants: '#3a3a3a', hair: '#2a1a10', hairStyle: 'messy' }),
  editor: mk({ scale: 1.02, hat: 'bowler', hatColor: '#3a3a40', jacket: '#4a5a6a', tie: '#c8962a', glasses: true, stache: '#4a4a4a', hair: '#4a4a4a' }),
  eng1: mk({ scale: 1.02, jacket: '#3a4a3a', tie: '#2a2a30', glasses: true, hair: '#9a9a9a', hairStyle: 'messy', stache: '#8a8a8a' }),
  eng2: mk({ scale: 1.04, hat: 'bowler', hatColor: '#5a4a3a', jacket: '#4a4a5a', tie: '#8a2a2a', stache: '#5a3a2a', hair: '#5a3a2a' }),
  man1: mk({ scale: 1.0, hat: 'bowler', hatColor: '#2a2a30', jacket: '#4a4a52', tie: '#2a4a8a', stache: '#2a2a2a', hair: '#2a2a2a' }),
  man2: mk({ scale: 0.98, hat: 'cap', hatColor: '#6a5a4a', jacket: '#7a6a50', shirt: '#efe8d4', tie: null, collar: 'open', hair: '#7a5a3a' }),
  boyB: mk({ scale: 0.72, hat: 'cap', hatColor: '#5a4a3a', jacket: '#7a5a4a', shirt: '#e8e0d0', tie: null, collar: 'open', pants: '#3a3530', hair: '#4a3020', hairStyle: 'messy', bandage: true }),
  womanB: mk({ scale: 0.92, hat: null, jacket: '#5a5a8a', collar: 'coat', skirt: '#5a5a8a', hair: '#7a4a2a', hairStyle: 'bun', lips: true, tie: null, shirt: '#efe8d4', bandage: true }),
  man3: mk({ scale: 1.02, jacket: '#5a3a3a', tie: '#c8962a', hair: '#1a1a1a', stache: '#1a1a1a' }),
};
const NAMES = Object.keys(CAST); const ph = { }; NAMES.forEach((n, i) => (ph[n] = i * 1.7));
const props = {}; const addProp = (name, who, side, kind, sc = 1, rot = 0, off = [0, 0]) => { props[name] = giveProp(CAST[who], side, kind, sc, rot, off); };
addProp('basket', 'woman', 'near', 'basket', 1, 0, [0.06, -0.12]); addProp('paper', 'newsboy', 'near', 'newspaper', 1.2, 0.2, [0.05, -0.08]); addProp('can', 'boy', 'near', 'can', 1, 0, [0, -0.06]); addProp('clip', 'eng2', 'near', 'clipboard', 1.05, 0.2, [0.06, 0]);
addProp('clip2', 'cop', 'near', 'clipboard', 0.9, 0.15, [0.05, 0]); addProp('stamp', 'eng1', 'near', 'stamp', 1.2, 0, [0.0, -0.08]); addProp('roll', 'eng2', 'far', 'roll', 1.2, 0.5, [0.08, -0.02]); addProp('pencil', 'editor', 'near', 'pencil', 1.1, 0.2, [0.06, 0]); addProp('lantern', 'man1', 'near', 'lantern', 1.0, 0, [0.02, -0.1]);
addProp('hat1', 'man2', 'near', 'hat', 0.9, 0.3, [0.05, -0.02]); addProp('hat2', 'cop', 'far', 'hat', 0.9, 0.3, [0.05, -0.02]); addProp('mug', 'worker2', 'near', 'mug', 1, 0, [0.04, -0.04]); addProp('fork', 'man3', 'near', 'fork', 1.1, 0.4, [0.04, 0.02]);
Object.values(props).forEach(p => (p.visible = false));
/* ---------- in-world signs ---------- */
const dateSign = makeSign('BOSTON|NORTH END', { value: '1918', cols: ['#2f6a9a', '#c8352f'], tsize: 70 }); scene.add(dateSign.g); const mph = makeSign('SPEED|MPH', { value: '35', cols: ['#c8962a', '#2f7a4a'], tsize: 80 }); scene.add(mph.g);
const feet = makeSign('HEIGHT|FEET', { value: '50', cols: ['#2f7a4a', '#c8352f'], tsize: 70 }); scene.add(feet.g); const hurt = makeSign('PEOPLE|HURT', { value: '150', cols: ['#c8352f', '#2f6a9a'], tsize: 70, nsize: 230 }); scene.add(hurt.g);
const ruler = new THREE.Group(); scene.add(ruler); { const pole = new THREE.Mesh(new THREE.BoxGeometry(0.35, 15.6, 0.2), tm('#e8dcb8')); pole.position.y = 7.8; pole.castShadow = true; ruler.add(pole); for (let i = 0; i <= 5; i++) { const y = i * 3.048; const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.24), tm('#c8302a')); m.position.set(0.28, y + 0.1, 0); ruler.add(m); const lab = ctex(128, 64, g => { g.fillStyle = '#c8302a'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#fff'; g.font = 'bold 44px Anton, Impact, Arial'; g.textAlign = 'center'; g.fillText(String(i * 10), 64, 50); }); const l = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), tm('#fff', { map: lab })); l.position.set(0.28, y + 0.45, 0.13); ruler.add(l); } }
const gallons = (() => { const g = new THREE.Group(); const t = ctex(1024, 256, (c) => { c.fillStyle = '#2a1608'; c.fillRect(0, 0, 1024, 256); c.strokeStyle = '#e8c43a'; c.lineWidth = 14; c.strokeRect(10, 10, 1004, 236); c.fillStyle = '#ffe08a'; c.font = 'bold 120px Anton, Impact, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OVER 2 MILLION GALLONS', 512, 128); }); const b = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 0.15), [tm('#4a3220'), tm('#4a3220'), tm('#4a3220'), tm('#4a3220'), tm('#fff', { map: t }), tm('#4a3220')]); b.position.y = 3.6; b.castShadow = true; g.add(b); for (const x of [-2.4, 2.4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 0.2), tm('#4a3220')); p.position.set(x, 1.8, -0.1); g.add(p); } scene.add(g); return g; })();
const wrong = (() => { const t = ctex(512, 256, g => { g.clearRect(0, 0, 512, 256); g.strokeStyle = '#d4262d'; g.lineWidth = 22; g.strokeRect(16, 16, 480, 224); g.fillStyle = '#d4262d'; g.font = 'bold 150px Anton, Impact, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WRONG', 256, 136); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; })();
const drips = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.5, 4, 8), new THREE.MeshPhysicalMaterial({ color: '#2d1608', roughness: 0.1, clearcoat: 1 })); scene.add(m); return m; });
const hide = [dateSign.g, mph.g, feet.g, hurt.g, ruler, gallons, wrong, ...drips];
/* ---------- camera + captions ---------- */
let dof = 0, apt = 0; const look = (p, tg, fov = 40, roll = 0) => { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.aspect = WW / HH; camera.updateProjectionMatrix(); };
const mv = (t, t0, t1, a, b) => a.clone().lerp(b, seg(t, t0, t1)); const shake = (t, a) => V(Math.sin(t * 61) * a, Math.sin(t * 47 + 1) * a, Math.sin(t * 53 + 2) * a);
const out = document.createElement('canvas'); out.width = WW; out.height = HH; const og = out.getContext('2d'); document.body.appendChild(out); const K = WW / 1080;
const GROUPS = []; { const CW = TL.words; for (let i = 0; i < CW.length; i++) { const w = CW[i], bare = w.w.replace(/[^A-Za-z0-9']/g, ''), nx = CW[i + 1]; if (nx && bare.length <= 3 && !/[.,?!]$/.test(w.w) && nx.s - w.s < 0.7) { GROUPS.push({ s: w.s, text: w.w + ' ' + nx.w }); i++; } else GROUPS.push({ s: w.s, text: w.w }); } }
function captions(t) { let g = null, nx = null; for (let i = 0; i < GROUPS.length; i++) if (GROUPS[i].s <= t + 0.02) { g = GROUPS[i]; nx = GROUPS[i + 1]; } if (!g) return; if (t > (nx ? Math.min(nx.s, g.s + 1.3) : g.s + 1.3)) return;
  const pop = 1 + 0.06 * Math.exp(-(t - g.s) * 18); og.save(); og.translate(WW / 2, HH * 0.705); og.scale(pop, pop); og.font = `${74 * K}px InterB`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = 14 * K; og.strokeStyle = '#141014'; og.fillStyle = '#ffffff'; og.shadowColor = 'rgba(0,0,0,0.35)'; og.shadowOffsetY = 4 * K; og.shadowBlur = 6 * K; og.strokeText(g.text, 0, 0); og.shadowColor = 'transparent'; og.fillText(g.text, 0, 0); og.restore(); }
/* ---------- actor helpers ---------- */
let NOW = 0; const used = new Set(); const blink = (n) => (Math.abs(((NOW * 0.8 + ph[n]) % 2.6) - 0.1) < 0.06 ? 1 : 0);
/** place a puppet. o: x,z,y, h (heading yaw: 0=+z toward camera end, PI=-z toward tank, PI/2=+x, -PI/2=-x), d (distance walked, drives the walk cycle), amp, expr, look, reach, roll, armsUp, lean, sit, hipY */
function put(name, o) { const p = CAST[name]; used.add(name); const h = o.h ?? 0; const s = { pos: V(o.x, o.y ?? 0, o.z), heading: V(Math.sin(h), 0, Math.cos(h)), camera, walk: { phase: (o.d || 0) * 4.03 / p.style.scale, amp: o.amp || 0 }, sit: o.sit || 0, hipY: o.hipY, lean: o.lean || 0, face: { expr: o.expr || 'neutral', look: o.look || 0, blink: blink(name) }, reach: o.reach || null, fx: o.fx || {}, t: NOW, tint: o.tint || new THREE.Color(1, 1, 1), shadowDir: V(0.3, 0, 0.1), roll: o.roll || 0, armsUp: o.armsUp || 0, squash: o.squash || 0, noShadow: o.noShadow, headTilt: o.headTilt || 0, armRest: o.armRest || 0, forceView: o.view };
  if (s.sit > 0 && !o.noFeet) { const fx = Math.sin(h) * 0.32, fz = Math.cos(h) * 0.32; s.footL = V(o.x + fx - Math.cos(h) * 0.06, 0.07, o.z + fz + Math.sin(h) * 0.06); s.footR = V(o.x + fx + Math.cos(h) * 0.06, 0.07, o.z + fz - Math.sin(h) * 0.06); }
  p.update(s); p.visible(true); return s; }
/** walk from a to b between tA and tB (stands at the ends); returns the placed state */
function walk(name, t, a, b, tA, tB, o = {}) { const u = clamp((t - tA) / (tB - tA)); const x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u); const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const h = Math.atan2(b[0] - a[0], b[1] - a[1]); const moving = u > 0 && u < 1; return put(name, { x, z, h: o.h ?? h, d: u * len, amp: moving ? (o.amp ?? 1) : 0, ...o, ...(o.after && u >= 1 ? o.after : {}) }); }
const floodY = (x, z, k = 0.55) => Math.max(0, W3.floodH(x, z, NOW) - k);   // a person stands in the flood: the molasses surface hides everything below it
const SURFACE = (x, z) => W3.floodH(x, z, NOW);
/* ================= shots ================= */
const env = (lk, focus, o = {}) => { setLook(lk === 'room' ? 'room' : lk, focus); W3.update(NOW, { look: lk === 'room' ? 'room' : lk, snow: !!o.snow }); scene.environmentIntensity = lk === 'room' ? 0.3 : 0.5; };
const FLEE = 17.1;
/** the street's everyday life: used by the calm opening shots */
function life(t, o = {}) {
  if (!o.skip?.includes('woman')) { const s = walk('woman', t, [-7.9, 34], [-7.9, 6], 0, 17.0); props.basket.visible = true; }
  if (!o.skip?.includes('boy')) { walk('boy', t, [7.3, 32], [7.3, 2], 0, 17.0, { expr: 'happy' }); props.can.visible = true; }
  put('cop', { x: 4.7, z: 14, h: -Math.PI / 2 + 0.2, expr: 'talk', fx: {}, lean: 0.02 }); put('man1', { x: 3.3, z: 14.2, h: Math.PI / 2 - 0.15, expr: Math.sin(t * 3) > 0 ? 'neutral' : 'happy' });
  put('newsboy', { x: -6.7, z: 22, h: Math.PI / 2, expr: Math.sin(t * 9) > 0 ? 'talk' : 'neutral', armsUp: 0.25 * (Math.sin(t * 3) > 0 ? 1 : 0.2) }); props.paper.visible = true;
  walk('man2', t, [-6.8, -8], [-6.8, 26], 0, 17.0, { expr: 'neutral' }); props.hat1.visible = false;
}
const SHOT = {
  // 1 (0-3.15) "January 15th, 1919." — a dolly down the street past the date board, townsfolk walking toward us
  s01(t) { env('gold', V(0, 0, 10)); dateSign.g.visible = true; dateSign.g.position.set(3.9, 0, 23.0); dateSign.g.rotation.y = -0.4; dateSign.set(t < 1.55 ? '1918' : '1919');
    walk('woman', t, [-1.6, 14], [-1.6, 21], 0, 3.15, { h: 0, expr: 'happy' }); props.basket.visible = true; walk('boy', t, [-3.8, 11], [-3.6, 18], 0, 3.15, { h: 0, expr: 'happy' }); props.can.visible = true;
    put('cop', { x: 5.0, z: 17, h: -Math.PI / 2 + 0.5, expr: 'talk' }); put('man1', { x: 3.7, z: 17.2, h: Math.PI / 2 + 0.2, expr: 'neutral' }); put('newsboy', { x: -6.2, z: 20, h: 0.9, expr: Math.sin(t * 9) > 0 ? 'talk' : 'neutral', armsUp: 0.3 }); props.paper.visible = true;
    look(V(1.4 - 0.8 * t / 3, 1.6, 30.5 - 1.6 * t / 3), V(-0.6, 2.0, 8), 54); },
  // 2 (3.15-6.3) "a wave of molasses swept through Boston" — the huge tank looms, a first dark drip crawls down its side
  s02(t) { env('gold', V(-18, 4, -40)); const k = (t - 3.15) / 3.15; drips.forEach((m2, i) => { const q2 = (t * 0.5 + i * 0.17) % 1; m2.visible = true; m2.position.set(-8.42, 12 - q2 * 10 + (i % 2) * 0.6, TANK.z - 1.2 + i * 0.4); m2.scale.set(1, 0.8 + (i % 3) * 0.4, 1); });
    put('foreman', { x: -1.4, z: -22.5, h: 0.0, expr: 'worried', headTilt: 0.0, lean: -0.05 }); put('worker', { x: -3.4, z: -23.4, h: 0.2, expr: 'scared' });
    look(V(0.6, 1.1, -15 - 1.5 * k), V(-16, 8 + 1.5 * k, -45), 62 - 4 * k); },
  // 3 (6.3-9.15) "It was a mild winter afternoon in the North End."
  s03(t) { env('gold', V(0, 0, 12), { snow: true }); walk('woman', t, [-2.6, 8], [-2.2, 15], 6.3, 9.15, { h: 0, expr: 'happy' }); props.basket.visible = true; walk('boy2', t, [1.4, 9], [2.0, 17], 6.3, 9.15, { h: 0.1, expr: 'happy' }); put('man1', { x: 4.2, z: 12, h: 0.0, expr: 'neutral', lean: 0.0 }); walk('man2', t, [-5.4, 5], [-5.0, 12], 6.3, 9.15, { h: 0.0 });
    put('woman2', { x: -0.4, z: 20.5, h: Math.PI, expr: 'neutral' }); look(mv(t, 6.3, 9.15, V(1.8, 1.5, 26), V(0.4, 1.5, 24)), V(-2.5, 2.0, 8), 56); },
  // 4 (9.15-12.2) "People were out in the streets, going about their day." — two quick tracking shots
  s04(t) { env('gold', V(0, 0, 12), { snow: true }); if (t < 10.7) { put('newsboy', { x: -4.6, z: 16.5, h: Math.PI / 2 - 0.2, expr: Math.sin(t * 10) > 0 ? 'talk' : 'happy', armsUp: 0.4 }); props.paper.visible = true; walk('woman2', t, [-6.8, 13], [-6.8, 19.5], 9.15, 10.7, { h: 0.0, expr: 'happy' }); put('man2', { x: -3.2, z: 19, h: -0.3, expr: 'neutral' }); look(mv(t, 9.15, 10.7, V(0.8, 1.35, 13.5), V(-0.6, 1.35, 13)), V(-6.8, 1.5, 19), 54); }
    else { put('cop', { x: 4.7, z: 14, h: -Math.PI / 2 + 0.2, expr: 'talk' }); put('man1', { x: 3.1, z: 14.2, h: Math.PI / 2 - 0.15, expr: Math.sin(t * 4) > 0 ? 'neutral' : 'happy' }); put('boy', { x: 1.6, z: 17.4, h: 0.4, expr: 'happy' }); props.can.visible = true; look(mv(t, 10.7, 12.2, V(-1.2, 1.4, 20), V(0.0, 1.4, 19.5)), V(4.0, 1.5, 14), 52); } },
  // 5 (12.2-14.5) "Then a giant steel tank on Commercial Street" — tilt up the tank
  s05(t) { env('gold', V(-18, 4, -40)); const k = seg(t, 12.2, 14.5); put('worker', { x: -2.6, z: -27.8, h: 0.0, expr: 'neutral', headTilt: 0.1 }); put('foreman', { x: -1.2, z: -28.3, h: 0.1, expr: 'focus' });
    look(V(0.0, 1.3, -22), V(lerp(-9, -20, k), lerp(2.5, 15, k), -45), 64); },
  // 6 (14.5-17.0) "fifty feet tall" — a measuring pole beside the tank: tilt up to FIFTY FEET
  s06(t) { env('gold', V(-18, 6, -40)); ruler.visible = true; ruler.position.set(-6.9, 0, -24); feet.g.visible = true; feet.g.position.set(-3.4, 0, -23.8); feet.g.rotation.y = 0.5; feet.set(String(Math.min(50, 10 + Math.round(seg(t, 14.5, 16.3) * 4) * 10)));
    put('worker', { x: -4.9, y: 0.16, z: -22.0, h: 0.2, expr: 'worried', headTilt: 0.05 }); const k = seg(t, 14.5, 16.7); look(V(-2.0, lerp(1.3, 5, k), -17.0), V(-6.4, lerp(1.4, 13, k), -24), 60); },
  // 7 (17.0-18.3) "burst open." — the seam tears, rivets fly
  s07(t) { env('gold', V(-18, 6, -40)); const sh = t > 17.0 ? shake(t, 0.07 * (1 - (t - 17.0) / 1.5)) : V(0, 0, 0); put('worker', { x: 3.4, z: -31, h: 0.2, expr: t < 17.0 ? 'worried' : 'shocked', armsUp: seg(t, 17.05, 17.35), squash: t > 17.0 && t < 17.3 ? -0.1 : 0 }); put('foreman', { x: 1.9, z: -31.6, h: -0.1, expr: t < 17.0 ? 'worried' : 'scared', armsUp: seg(t, 17.0, 17.3) });
    look(V(5.0, 1.7, -26).add(sh).add(V(-0.5 * seg(t, 17.0, 18.3), 0, -0.8 * seg(t, 17.0, 18.3))), V(-8.6, 5.5, -45), 56); },
  // 8 (18.3-21.9) "More than two million gallons of molasses poured out." — the flood spreads from the torn tank
  s08(t) { env('gold', V(-18, 4, -40)); gallons.visible = true; gallons.position.set(4.8, 0, -18); gallons.rotation.y = -0.3; const k = seg(t, 18.3, 21.9);
    walk('foreman', t, [-2.0, -32], [1.0, -9], 18.3, 21.0, { expr: 'scared', amp: 1.7, armsUp: 0.6 }); walk('worker', t, [0.0, -34], [3.0, -8], 18.4, 21.1, { expr: 'scared', amp: 1.7, armsUp: 0.5 });
    look(mv(t, 18.3, 21.9, V(7.0, 2.4, -20), V(6.5, 3.4, -6)), V(-5, 1.8, -36 + k * 6), 56); },
  // 9 (21.9-27.2) "A thick, dark wave moving at an estimated 35 miles an hour." — chased by the wave
  s09(t) { env('day', V(0, 0, 0)); const zF = zFront(t); mph.g.visible = true; mph.g.position.set(3.6, 0, 0.5); mph.g.rotation.y = 0.2;
    const crew = [['woman', 5.5, -1.8], ['boy', 8.5, 1.2], ['man1', 11, -1.0], ['man2', 14, 2.2], ['cop', 17, 0.2]]; crew.forEach(([n, gap, x], i) => { const z = Math.min(zF + gap, 44); const inFlood = z < zF + 0.8; put(n, { x, z, h: 0, d: z * 1.0, amp: 1.7, expr: 'scared', armsUp: 0.3 + 0.4 * Math.abs(Math.sin(t * 6 + i)), lean: 0.08, y: inFlood ? SURFACE(x, z) - 0.6 : 0 }); });
    props.basket.visible = false; look(V(0.3, 1.7, Math.min(zF + 21, 46)), V(0.0, 2.4, zF + 2), 58); },
  // 10 (27.2-29.9) "It crushed buildings. It tore up the street." — a tenement tips over, bricks fly
  s10(t) { env('day', V(-8, 4, W3.doomed.z)); const dz = W3.doomed.z; const sh = t > W3.hitT() ? shake(t, 0.06) : V(0, 0, 0); put('worker2', { x: 3.0, z: dz + 8, h: 0, d: t * 5, amp: 1.7, expr: 'scared', armsUp: 0.5 }); put('man3', { x: -2.0, z: dz + 11, h: 0, d: t * 5, amp: 1.7, expr: 'scared', armsUp: 0.4 });
    look(V(4.5, 2.4, dz + 17).add(sh), V(-9.5, 7.5, dz), 56); },
  // 11 (29.9-34.2) "and anyone caught in it was trapped in the sticky flood." — people stuck in the molasses (seen from above)
  s11(t) { env('gold', V(0, 0, 12)); const zs = [['woman', 0.8, 21], ['boy', -2.0, 17.5], ['man1', 2.8, 15], ['cop', -0.6, 12], ['man2', 1.6, 9]]; zs.forEach(([n, x, z], i) => { const y = SURFACE(x, z) - 0.62 + Math.sin(t * 2 + i) * 0.05; put(n, { x: x + Math.sin(t * 0.9 + i) * 0.25, z, y, h: 0, amp: 0, expr: i % 2 ? 'scared' : 'sad', armsUp: 0.55 + 0.35 * Math.sin(t * 4 + i * 2), roll: Math.sin(t * 2.5 + i) * 0.14, view: 'front' }); }); props.basket.visible = true;
    const k = (t - 29.9) / 4.3; look(V(1.4, 5.4, 28 - 1.5 * k), V(0, 1.6, 11), 54); },
  // 12 (34.2-36.0) "21 people died." — a quiet line of lanterns at dusk
  s12(t) { env('dusk', V(600, 0, 0), { snow: true }); const o = RM.memorial.origin; const names = ['man1', 'woman', 'boy', 'cop', 'woman2']; names.forEach((n, i) => put(n, { x: o.x - 2.6 + i * 1.3, z: o.z + 1.6, h: 0.0, expr: 'sad', lean: 0.2, view: 'front' })); props.hat2.visible = true; put('man2', { x: o.x + 3.6, z: o.z + 1.6, h: 0, expr: 'sad', lean: 0.22, view: 'front' }); props.hat1.visible = true;
    look(mv(t, 34.2, 36.0, V(o.x + 0.3, 1.2, 7.6), V(o.x + 0.1, 1.2, 6.2)), V(o.x, 1.6, -4), 50); },
  // 13 (36.0-38.4) "About 150 were hurt." — firemen help the bandaged
  s13(t) { env('gold', V(0, 0, 8)); hurt.g.visible = true; hurt.g.position.set(3.6, 0, 8); hurt.g.rotation.y = 0.3; hurt.set(t < 37.0 ? String(Math.round(seg(t, 36.0, 37.0) * 150)) : '150');
    put('boyB', { x: -1.0, z: 11.4, h: 0.0, sit: 1, hipY: 0.28, expr: 'sad', y: 0.0, noFeet: false }); put('womanB', { x: 1.3, z: 11.2, h: 0.1, sit: 1, hipY: 0.28, expr: 'sad' }); put('fire1', { x: 0.2, z: 9.4, h: 0.0, expr: 'happy', lean: 0.1, reach: { near: V(-0.6, 0.8, 11.0), wN: 0.7 } }); put('cop', { x: -3.2, z: 9.0, h: Math.PI / 2, expr: 'neutral' }); props.clip2.visible = true; put('fire2', { x: 3.4, z: 12.4, h: -Math.PI / 2, expr: 'neutral' });
    look(V(0.4, 1.4, 19.5 - 1.2 * (t - 36) / 2.4), V(0.6, 1.1, 10), 52); },
  // 14 (38.4-41.5) "At first, the newspapers called it an explosion." — the newsroom: the headline, the press, a shouting newsboy
  s14(t) { env('room', V(300, 1, 0)); const o = RM.newsroom.origin; put('editor', { x: o.x - 0.55, z: o.z + 2.4, h: 0.0, expr: t > 39.3 ? 'scared' : 'surprised', armsUp: 0.3 * seg(t, 38.8, 39.2), lean: 0.05 }); put('newsboy', { x: o.x + 0.95, z: o.z + 2.7, h: 0.0, expr: Math.sin(t * 10) > 0 ? 'talk' : 'shocked', armsUp: 0.5 }); props.paper.visible = true;
    RM.newsroom.stack.scale.setScalar(1 + 0.04 * Math.sin(t * 20)); look(V(o.x + 0.2, 1.6, o.z + 6.4 - 0.9 * seg(t, 38.4, 41.5)), V(o.x + 0.2, 1.25, o.z + 0.5), 52); },
  // 15 (41.5-42.6) "But it wasn't." — a red WRONG stamp lands on the headline
  s15(t) { env('room', V(300, 1, 0)); const o = RM.newsroom.origin; wrong.visible = t > 41.78; wrong.position.set(o.x + 0.6, 0.68, o.z + 1.2); wrong.rotation.z = 0.15; wrong.scale.setScalar(0.7 + 0.5 * Math.exp(-(t - 41.78) * 14));
    put('editor', { x: o.x - 0.2, z: o.z + 2.6, h: 0.0, expr: t < 41.78 ? 'surprised' : 'sad', lean: -0.05 }); look(V(o.x + 0.5, 1.9, o.z + 4.4), V(o.x + 0.5, 0.9, o.z + 1.3), 48, 0); },
  // 16 (42.6-44.7) "The tank had simply failed." — inspectors at the split seam
  s16(t) { env('dusk', V(-12, 4, -30)); put('eng2', { x: -3.4, z: -31.0, h: -0.2, expr: 'focus' }); props.clip.visible = true; put('eng1', { x: -5.0, z: -30.2, h: 0.4, expr: 'sad', reach: { near: V(-5.4, 1.6, -30.4), wN: 0.0 }, headTilt: 0.05 });
    look(V(0.4, 1.5, -25.4 + 0.8 * seg(t, 42.6, 44.7)), V(-9.0, 5.0, -40), 56); },
  // 17 (44.7-47.5) "The disaster changed the rules." — the NEW RULES board, a pointing engineer
  s17(t) { env('room', V(400, 1, 0)); const o = RM.office.origin; put('eng1', { x: o.x - 0.1, z: o.z - 1.0, h: 0, expr: 'happy', reach: { near: V(o.x + 0.6, 2.3, o.z - 1.0), wN: seg(t, 45.2, 45.6) } }); put('eng2', { x: o.x + 1.6, z: o.z - 1.2, h: 0.1, expr: 'neutral' });
    look(V(o.x + 0.2, 1.6, o.z + 3.2 - 0.8 * seg(t, 44.7, 47.5)), V(o.x, 1.9, o.z - 4.0), 54); },
  // 18 (47.5-51.7) "Engineers now had to review and sign off on big structures like that one." — blueprint, review, APPROVED stamp
  s18(t) { env('room', V(400, 1, 0)); const o = RM.office.origin; put('eng2', { x: o.x + 2.4, z: o.z - 0.7, h: Math.PI / 2, expr: t < 49.4 ? 'focus' : 'happy', reach: { near: V(o.x + 3.1, 1.1, o.z - 1.9), wN: 0.8 }, lean: 0.2 }); props.roll.visible = true;
    put('eng1', { x: o.x + 4.0, z: o.z - 0.6, h: -Math.PI / 2, expr: 'focus', reach: { near: V(o.x + 3.2, 1.1 + 0.4 * (1 - seg(t, 49.1, 49.4)), o.z - 1.9), wN: 1 }, lean: 0.15 }); props.stamp.visible = true; RM.office.approved.visible = t > 49.4; RM.office.approved.scale.setScalar(1 + 0.5 * Math.exp(-(t - 49.4) * 12));
    look(V(o.x + 3.2, 2.2, o.z + 3.4 - 0.4 * seg(t, 47.5, 51.7)), V(o.x + 3.2, 1.0, o.z - 1.2), 52); },
  // 19 (51.7-53.5) "It sounds like a joke." — at the diner, a man drowns his pancakes in syrup
  s19(t) { env('room', V(500, 1, 0)); const o = RM.diner.origin; put('man3', { x: o.x - 0.1, z: o.z - 1.6, h: 0, sit: 1, hipY: 0.82, expr: t > 52.4 ? 'happy' : 'neutral', reach: { near: V(o.x + 0.7, 1.45, o.z - 3.0), wN: 0.9 } }); RM.diner.pour.visible = t > 51.9; RM.diner.pour.position.set(o.x + 0.25, 1.5, o.z - 3.0); RM.diner.bottle.position.set(o.x + 0.8, 1.7, o.z - 3.0); RM.diner.bottle.rotation.z = t > 51.9 ? 0.9 : 0;
    put('worker2', { x: o.x + 1.9, z: o.z - 1.8, h: -0.3, expr: 'angry' }); look(V(o.x + 0.2, 1.7, o.z + 2.6), V(o.x + 0.2, 1.5, o.z - 3.0), 50); },
  // 20 (53.5-54.4) "It wasn't." — back to the street at dusk: a lone cap in the molasses
  s20(t) { env('dusk', V(0, 0, 14), { snow: true }); const k = (t - 53.5) / 0.9; put('boy', { x: 0.8, z: 15, y: SURFACE(0.8, 15) - 0.7, h: 0, expr: 'sad', armsUp: 0.0, view: 'front', roll: 0.1 }); look(V(0.4, 1.0 + 0.4 * k, 22 - 1.0 * k), V(0.6, 0.7, 14), 46); },
};
const CUTS = [0, 3.15, 6.3, 9.15, 12.2, 14.5, 17.0, 18.3, 21.9, 27.2, 29.9, 34.2, 36.0, 38.4, 41.5, 42.6, 44.7, 47.5, 51.7, 53.5];
const NAMEDSHOTS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11', 's12', 's13', 's14', 's15', 's16', 's17', 's18', 's19', 's20'];
function frame(t) {
  NOW = t; used.clear(); hide.forEach(h => (h.visible = false)); Object.values(props).forEach(p => (p.visible = false)); dof = 0; apt = 0;
  let k = 0; CUTS.forEach((c, i) => { if (t >= c) k = i; }); const name = NAMEDSHOTS[k]; if (SHOT[name]) { SHOT[name](t); used.clear(); SHOT[name](t); }
  NAMES.forEach(n => { if (!used.has(n)) CAST[n].visible(false); });
  post.bokeh.enabled = dof > 0; if (dof > 0) { post.bokeh.uniforms.focus.value = dof; post.bokeh.uniforms.aperture.value = apt; }
  U.uTime.value = t; U.uRays.value = 0; camera.updateMatrixWorld(); if (LK === 'gold' || LK === 'dusk') { const p = W3.sunS.position.clone().project(camera); if (p.z < 1 && Math.abs(p.x) < 1.6 && Math.abs(p.y) < 1.6) { U.uRays.value = 0.6; U.uSun.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); } }
  post.render(); og.drawImage(canvas, 0, 0);
  if (t > 54.1) { og.fillStyle = `rgba(0,0,0,${clamp((t - 54.1) / 0.3)})`; og.fillRect(0, 0, WW, HH); }
  captions(t); return out.toDataURL('image/jpeg', 0.92);
}
window.DBG = new URLSearchParams(location.search).has("dbg"); window.frame = frame; window.DUR = DUR; window.ready = true;
