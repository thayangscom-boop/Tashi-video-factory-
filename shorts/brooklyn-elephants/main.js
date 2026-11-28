// "Why 21 elephants crossed the Brooklyn Bridge" — New York, 1883-84. 66.2 s, cut to the user's voiceover (audio/voiceover.mp3).
// V3 white-headed style on the claude-3d-animated-shorts engine (stickrig + post), same look as chicago-v3.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeStickRig } from '/.claude/skills/claude-3d-animated-shorts/engine/stickrig.js';
import { makePost } from '/.claude/skills/claude-3d-animated-shorts/engine/post.js';
import { makeCast, poses, V, clamp, eio, seg, lerp, yawTo } from './cast.js';
import { buildWorld, tm, ctex, DECK, PROM, TX, ANCH, HALF, TOP, cableAt, makeSign, inkAll, INKRES } from './sets.js';
import { makeAnimals } from './animals.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const ENG = '/.claude/skills/claude-3d-animated-shorts/engine';
const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const TL = await (await fetch('./timeline.json')).json(); const EV = TL.ev;
for (const [fam, url] of [['InterB', `${ENG}/film/Inter-Black.otf`], ['Anton', `${ENG}/film/Anton.ttf`]]) { const f = new FontFace(fam, `url(${url})`); await f.load(); document.fonts.add(f); }

/* ---------- renderer / light / grade ---------- */
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#dfe6ea', 120, 700);
const camera = new THREE.PerspectiveCamera(40, WW / HH, 0.05, 2200);
const hemi = new THREE.HemisphereLight('#dfeaff', '#8a6a4c', 0.8); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d6', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
const post = makePost({ renderer, scene, camera, W: WW, H: HH }); const U = post.grade.uniforms;
post.bloomPass.threshold = 0.95; post.bloomPass.strength = 0.3;
await post.addAO({ intensity: 2.0, aoRadius: 0.7 });
const LOOK = {
  day: { exp: 0.74, sat: 1.18, con: 1.1, warm: 0.04, vig: 0.8, sun: '#fff0d6', si: 3.0, hemi: 0.85, dir: [-0.5, 0.8, 0.6], e: 60 },
  gold: { exp: 0.72, sat: 1.2, con: 1.12, warm: 0.07, vig: 0.85, sun: '#ffc487', si: 3.4, hemi: 0.85, dir: [0.8, 0.28, 0.5], e: 70 },
  dusk: { exp: 0.62, sat: 1.15, con: 1.16, warm: 0.1, vig: 0.95, sun: '#ff9a70', si: 1.8, hemi: 0.5, dir: [0.8, 0.2, 0.4], e: 70 },
  night: { exp: 0.85, sat: 1.15, con: 1.15, warm: -0.02, vig: 0.9, sun: '#a8bcf0', si: 1.6, hemi: 0.7, dir: [0.3, 0.6, 0.6], e: 60 },
  panic: { exp: 0.68, sat: 1.0, con: 1.18, warm: -0.03, vig: 1.0, sun: '#c8d4e8', si: 1.8, hemi: 0.6, dir: [-0.4, 0.7, 0.5], e: 40 } };
const setLook = (n, focus, mix) => { const l = LOOK[n]; const m = mix ? LOOK[mix[0]] : null, k = mix ? mix[1] : 0; const L = (a) => m ? lerp(l[a], m[a], k) : l[a];
  renderer.toneMappingExposure = L('exp'); U.uSat.value = L('sat'); U.uCon.value = L('con'); U.uWarm.value = L('warm'); U.uVig.value = L('vig');
  sun.color.set(l.sun); if (m) sun.color.lerp(new THREE.Color(m.sun), k); sun.intensity = L('si'); hemi.intensity = L('hemi'); const d = V(...l.dir).normalize(); sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(d, 80);
  const sc = sun.shadow.camera; sc.left = sc.bottom = -l.e; sc.right = sc.top = l.e; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix(); };

/* ---------- world + cast ---------- */
INKRES.set(WW, HH); const W3 = await buildWorld(scene);
const SR = await makeStickRig(scene, `${ENG}/assets/rigs/Xbot.glb`); SR.setInkRes(WW, HH);
const { C, face } = await makeCast(SR);
const P = poses(SR); const { dirW, Lw, arm, headC, place, idle, headTurn, crouch, walkPath, stroll, pointAt } = P;
console.log('walk speed', P.calib(C.peds[0]).toFixed(2));
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const AN = makeAnimals(SR);
const EL = Array.from({ length: 21 }, (_, i) => { const g = AN.elephant({ scale: 0.92 + 0.1 * rnd(i + 3), cloth: ['#b3262e', '#2a5a8a', '#c8962a', '#3a7a5a', '#7a3a8a'][i % 5], skin: ['#a7b2c6', '#aeb4c2', '#9fb0c6'][i % 3] }); scene.add(g); return g; });
const CA = Array.from({ length: 4 }, (_, i) => { const g = AN.camel({ cloth: ['#2a6f8a', '#b3262e', '#c8962a', '#6a3a8a'][i] }); scene.add(g); return g; });
const A = { ...C, hand: C.handlers, ped: C.peds };
const VEL = 1.7;                       // procession speed, m/s
const props = new THREE.Group(); scene.add(props);
const mkp = (geo, col, o = {}) => { const m = new THREE.Mesh(geo, tm(col, o)); m.castShadow = true; props.add(m); return m; };
const table = mkp(new THREE.BoxGeometry(1.2, 0.9, 2.2), '#7a5030'), paper = mkp(new THREE.BoxGeometry(0.7, 0.02, 0.5), '#f4efe4'), stampP = mkp(new THREE.CylinderGeometry(0.07, 0.09, 0.28, 10), '#5a3a22');
const clip = mkp(new THREE.BoxGeometry(0.3, 0.4, 0.03), '#c9a26a'); const wagon = new THREE.Group(); props.add(wagon); { const bx = new THREE.Mesh(new RoundedBoxGeometry(5, 2.2, 2.6, 2, 0.1), tm('#b3262e')); bx.position.y = 1.9; wagon.add(bx); const gold = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.3, 2.7), tm('#f2cf2c')); gold.position.y = 3.05; wagon.add(gold);
  for (const [x, z] of [[-1.6, 1.4], [1.6, 1.4], [-1.6, -1.4], [1.6, -1.4]]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.12, 8, 18), tm('#f2cf2c')); w.position.set(x, 0.95, z); wagon.add(w); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 8), tm('#7a5030')); sp.rotation.x = Math.PI / 2; sp.position.set(x, 0.95, z); wagon.add(sp); } }
const hatP = mkp(new THREE.CylinderGeometry(0.2, 0.25, 0.3, 14), '#1d1a22'); const bonnetP = mkp(new THREE.SphereGeometry(0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), '#efd9a4');
// in-world signs (the reference puts its words on boards and paper, not on UI cards)
const signCount = makeSign('ELEPHANTS|ON THE BRIDGE', { value: '0', cols: ['#c8352f', '#2f6a9a'], tsize: 74 }); scene.add(signCount.g);
const signDays = makeSign('DAYS|SINCE OPENING', { value: '1', cols: ['#2f6a9a', '#c8352f'], tsize: 74 }); scene.add(signDays.g);
const signMoved = makeSign('BRIDGE|MOVED', { value: '0', cols: ['#2f7a4a', '#c8962a'], tsize: 84 }); scene.add(signMoved.g); { const u = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), tm('#fff', { map: ctex(256, 128, g => { g.fillStyle = '#f4ead0'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#1b1414'; g.font = 'bold 84px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('INCHES', 128, 68); }) })); u.position.set(0, 1.6 + 0.42, 0.09); signMoved.g.add(u); }
const posterT = ctex(512, 720, (g, w, h) => { g.fillStyle = '#b3262e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2cf2c'; g.lineWidth = 18; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#f2cf2c'; g.textAlign = 'center'; g.font = 'bold 92px Georgia, serif'; g.fillText("BARNUM'S", w / 2, 130);
  g.fillStyle = '#fff6e0'; g.font = 'bold 50px Georgia, serif'; g.fillText('GREATEST', w / 2, 210); g.fillText('SHOW ON EARTH', w / 2, 268); g.fillStyle = '#8f9bb0'; g.beginPath(); g.ellipse(w / 2, 470, 150, 105, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2 + 140, 420, 70, 0, 7); g.fill();
  g.fillRect(w / 2 - 110, 540, 40, 100); g.fillRect(w / 2 + 60, 540, 40, 100); g.fillRect(w / 2 + 170, 440, 28, 150); g.fillStyle = '#f2cf2c'; g.font = 'bold 54px Georgia, serif'; g.fillText('21 ELEPHANTS!', w / 2, 690); });
const poster = new THREE.Group(); scene.add(poster); { const p = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.8, 0.08), [tm('#6a4024'), tm('#6a4024'), tm('#6a4024'), tm('#6a4024'), tm('#fff', { map: posterT }), tm('#6a4024')]); p.position.y = 2.4; p.castShadow = true; poster.add(p); for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.9, 0.12), tm('#5a3820')); l.position.set(sx * 0.85, 1.95, -0.08); poster.add(l); } }
const stampTex = (txt, col) => ctex(512, 256, g => { g.clearRect(0, 0, 512, 256); g.strokeStyle = col; g.lineWidth = 20; g.strokeRect(16, 16, 480, 224); g.fillStyle = col; g.font = 'bold 170px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 138); });
const decalNo = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ map: stampTex('NO', '#c8202a'), transparent: true, depthWrite: false })), decalYes = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ map: stampTex('YES', '#1f8a46'), transparent: true, depthWrite: false }));
[decalNo, decalYes].forEach(d => { d.rotation.x = -Math.PI / 2; d.rotation.z = 0.12; scene.add(d); });
inkAll(props, 1.5); inkAll(signCount.g, 1.5); inkAll(signDays.g, 1.5); inkAll(signMoved.g, 1.5); inkAll(poster, 1.5);
const dustB = Array.from({ length: 16 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#d8c8a8', transparent: true, opacity: 0.4, depthWrite: false })); scene.add(s); return s; });
// fireworks + confetti (points)
const FW = Array.from({ length: 7 }, (_, k) => { const n = 90, pos = new Float32Array(n * 3), dir = []; for (let i = 0; i < n; i++) { const th = rnd(k * 97 + i) * 6.283, ph = Math.acos(2 * rnd(k * 31 + i * 3) - 1); dir.push(V(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th))); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pt = new THREE.Points(geo, new THREE.PointsMaterial({ color: ['#ffd23f', '#ff6a4a', '#7fe0ff', '#ff9ae0', '#9aff9a', '#ffffff', '#ffb040'][k], size: 3.2, transparent: true, depthWrite: false, fog: false })); pt.frustumCulled = false; scene.add(pt); return { pt, dir, n }; });
const CONF = (() => { const n = 160, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color(); for (let i = 0; i < n; i++) { c.set(['#ffd23f', '#ff6a4a', '#7fe0ff', '#ff9ae0', '#9aff9a', '#fff'][i % 6]); col.set([c.r, c.g, c.b], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const pt = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.28, vertexColors: true })); pt.frustumCulled = false; scene.add(pt); return { pt, n }; })();
const confetti = (t, cx, cy, cz, spread = 6, vis = true) => { CONF.pt.visible = vis; const p = CONF.pt.geometry.attributes.position; for (let i = 0; i < CONF.n; i++) { const ph = (t * (0.35 + 0.2 * rnd(i)) + rnd(i * 3)) % 1; p.setXYZ(i, cx + (rnd(i * 5) - 0.5) * spread + Math.sin(t * 2 + i) * 0.4, cy + 6 - ph * 8, cz + (rnd(i * 7) - 0.5) * spread); } p.needsUpdate = true; };
const fireworks = (t, bursts) => { FW.forEach((f, k) => { const b = bursts[k]; if (!b) { f.pt.visible = false; return; } const tt = t - b[0]; f.pt.visible = tt > 0 && tt < 3.2; if (!f.pt.visible) return; const p = f.pt.geometry.attributes.position, r = 24 * (1 - Math.exp(-tt * 2.4));
  for (let i = 0; i < f.n; i++) p.setXYZ(i, b[1] + f.dir[i].x * r, b[2] + f.dir[i].y * r - 3 * tt * tt, b[3] + f.dir[i].z * r); p.needsUpdate = true; f.pt.material.opacity = Math.max(0, 1 - tt / 3.0); }); };

/* ---------- camera ---------- */
let dof = 0, apt = 0;
const look = (p, tg, fov = 40, roll = 0, up) => { camera.position.copy(p); up ? camera.up.copy(up) : camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.aspect = WW / HH; camera.updateProjectionMatrix(); };
const mv = (t, t0, t1, a, b) => { const u = eio(clamp((t - t0) / (t1 - t0))); return a.clone().lerp(b, u); };
const shake = (t, amt) => V(Math.sin(t * 37) * amt, Math.sin(t * 29 + 1) * amt, 0);

/* ---------- overlay: captions + cards ---------- */
const out = document.createElement('canvas'); out.width = WW; out.height = HH; const og = out.getContext('2d'); document.body.appendChild(out);
const K = WW / 1080;
const CW = TL.captions.flatMap(c => c.words); const GROUPS = [];
for (let i = 0; i < CW.length; i++) { const w = CW[i], bare = w.w.replace(/[^A-Za-z0-9']/g, ''); const nx = CW[i + 1];
  if (nx && bare.length <= 3 && !/\d/.test(bare) && !/[.,?!]$/.test(w.w) && nx.s - w.s < 0.7) { GROUPS.push({ s: w.s, text: w.w + ' ' + nx.w }); i++; } else GROUPS.push({ s: w.s, text: w.w }); }
function captions(t) { let g = null, nx = null; for (let i = 0; i < GROUPS.length; i++) if (GROUPS[i].s <= t + 0.02) { g = GROUPS[i]; nx = GROUPS[i + 1]; } if (!g) return; if (t > (nx ? Math.min(nx.s, g.s + 1.3) : g.s + 1.3)) return;
  const pop = 1 + 0.06 * Math.exp(-(t - g.s) * 18); og.save(); og.translate(WW / 2, HH * 0.705); og.scale(pop, pop); og.font = `${74 * K}px InterB`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  og.lineWidth = 14 * K; og.strokeStyle = '#141014'; og.fillStyle = '#ffffff'; og.shadowColor = 'rgba(0,0,0,0.35)'; og.shadowOffsetY = 4 * K; og.shadowBlur = 6 * K; og.strokeText(g.text, 0, 0); og.shadowColor = 'transparent'; og.fillText(g.text, 0, 0); og.restore(); }
function card(text, t, t0, t1, y = 0.17, size = 84, bg = '#b3261e', x = 0.5) { if (t < t0 || t > t1) return; const a = Math.min(1, (t - t0) * 6, (t1 - t) * 6); const s = 0.85 + 0.15 * Math.min(1, (t - t0) * 5);
  og.save(); og.globalAlpha = a; og.translate(WW * x, HH * y); og.scale(s, s); og.font = `${size * K}px Anton`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.letterSpacing = `${4 * K}px`; const w = og.measureText(text).width + 70 * K;
  og.fillStyle = bg; og.beginPath(); og.roundRect(-w / 2, -size * 0.75 * K, w, size * 1.5 * K, 18 * K); og.fill(); og.fillStyle = '#fff'; og.fillText(text, 0, 4 * K); og.restore(); }
function lowerThird(t, t0, t1, name, role, y = 0.6) { if (t < t0 || t > t1) return; const a = Math.min(1, (t - t0) * 5, (t1 - t) * 5), sl = eio(clamp((t - t0) * 3));
  og.save(); og.globalAlpha = a; og.translate(lerp(-WW * 0.4, 0, sl), 0); og.font = `${58 * K}px Anton`; og.letterSpacing = `${2 * K}px`; const w = Math.max(og.measureText(name).width, 300 * K) + 70 * K;
  og.fillStyle = '#ffd23f'; og.fillRect(40 * K, HH * y - 70 * K, 12 * K, 130 * K); og.fillStyle = 'rgba(18,22,32,0.88)'; og.fillRect(52 * K, HH * y - 70 * K, w, 82 * K);
  og.fillStyle = '#fff'; og.textBaseline = 'middle'; og.fillText(name, 80 * K, HH * y - 28 * K); og.fillStyle = '#b3261e'; og.fillRect(52 * K, HH * y + 12 * K, w * 0.7, 48 * K);
  og.font = `${32 * K}px InterB`; og.fillStyle = '#fff'; og.letterSpacing = `${3 * K}px`; og.fillText(role, 80 * K, HH * y + 37 * K); og.restore(); }
function clock(t, t0, t1, speed) { if (t < t0 || t > t1) return; const a = Math.min(1, (t - t0) * 5, (t1 - t) * 5); og.save(); og.globalAlpha = a; og.translate(WW * 0.8, HH * 0.3); const r = 78 * K;
  og.fillStyle = '#f4efe4'; og.strokeStyle = '#1b1414'; og.lineWidth = 9 * K; og.beginPath(); og.arc(0, 0, r, 0, 7); og.fill(); og.stroke();
  for (let i = 0; i < 12; i++) { const a2 = i / 12 * Math.PI * 2; og.lineWidth = 5 * K; og.beginPath(); og.moveTo(Math.sin(a2) * r * 0.78, -Math.cos(a2) * r * 0.78); og.lineTo(Math.sin(a2) * r * 0.9, -Math.cos(a2) * r * 0.9); og.stroke(); }
  const m = (t - t0) * speed, hh = m / 12; for (const [ang, len, lw] of [[m, 0.72, 6], [hh, 0.48, 9]]) { og.lineWidth = lw * K; og.beginPath(); og.moveTo(0, 0); og.lineTo(Math.sin(ang) * r * len, -Math.cos(ang) * r * len); og.stroke(); }
  og.restore(); }
function compass(show) { if (!show) return; og.save(); og.translate(WW * 0.86, HH * 0.11); og.fillStyle = 'rgba(18,22,32,0.7)'; og.beginPath(); og.arc(0, 0, 58 * K, 0, 7); og.fill();
  og.fillStyle = '#ffd23f'; og.beginPath(); og.moveTo(0, -42 * K); og.lineTo(18 * K, 10 * K); og.lineTo(-18 * K, 10 * K); og.fill(); og.fillStyle = '#fff'; og.font = `${36 * K}px Anton`; og.textAlign = 'center'; og.fillText('N', 0, 44 * K); og.restore(); }
const proj = (p) => { const v = p.clone().project(camera); return [(v.x * 0.5 + 0.5) * WW, (-v.y * 0.5 + 0.5) * HH, v.z < 1]; };
function tag(text, p, t, t0, col = '#1b1b1f', size = 44) { if (t < t0) return; const [x, y, ok] = proj(p); if (!ok) return; const a = Math.min(1, (t - t0) * 6), s = 0.7 + 0.3 * eio(clamp((t - t0) * 5));
  og.save(); og.globalAlpha = a; og.translate(x, y); og.scale(s, s); og.font = `${size * K}px Anton`; og.letterSpacing = `${3 * K}px`; og.textAlign = 'center'; og.textBaseline = 'middle'; const w = og.measureText(text).width + 40 * K;
  og.fillStyle = col; og.beginPath(); og.roundRect(-w / 2, -size * 0.7 * K, w, size * 1.4 * K, 12 * K); og.fill(); og.strokeStyle = '#fff'; og.lineWidth = 4 * K; og.stroke(); og.fillStyle = '#fff'; og.fillText(text, 0, 3 * K); og.restore(); }
function flash(t, t0, d = 0.25, col = '255,255,255') { if (t < t0 || t > t0 + d) return; og.fillStyle = `rgba(${col},${0.6 * (1 - (t - t0) / d)})`; og.fillRect(0, 0, WW, HH); }
function letterFade(t, t0, t1) { const a = clamp((t - t0) / (t1 - t0)); if (a <= 0) return; og.fillStyle = `rgba(0,0,0,${a})`; og.fillRect(0, 0, WW, HH); }


/* ---------- helpers ---------- */
const ALL = C.all; const WS = P.calib(C.peds[0]); const WD = SR.CLIPS.walk.duration; const HALFPI = Math.PI / 2;
const hideAll = () => { ALL.forEach(c => { c.root.visible = false; c.root.rotation.set(0, 0, 0); if (c.hat) c.hat.visible = true; }); EL.forEach(e => (e.visible = false)); CA.forEach(c => (c.visible = false)); [table, paper, stampP, clip, wagon, hatP, bonnetP, signCount.g, signDays.g, signMoved.g, poster, decalNo, decalYes].forEach(m => (m.visible = false)); dustB.forEach(d => (d.visible = false)); FW.forEach(f => (f.pt.visible = false)); CONF.pt.visible = false; Object.values(W3.crowds).forEach(c => (c.visible = false)); };
const crowdOn = (...n) => n.forEach(k => (W3.crowds[k].visible = true));
let SKYNOW = 'day'; const env = (t, look, sky, focus, o = {}) => { setLook(look, focus, o.mix); SKYNOW = sky; W3.update(t, { look: sky, lamps: o.lamps ?? 0.3, cheer: o.cheer ?? 0 }); W3.sunS.position.copy(V(...LOOK[look].dir).normalize().multiplyScalar(700)).setY(Math.max(60, LOOK[look].dir[1] * 700 * 0.9)); };
const putEl = (i, x, y, z, ry, t, o = {}) => { const g = EL[i]; g.visible = true; g.position.set(x, y, z); g.rotation.y = ry; AN.poseElephant(g, o.dist ?? x, t, o.raise || 0, o.moving ?? 1, o.nod || 0); g.updateMatrixWorld(true); return g; };
const putCa = (i, x, y, z, ry, t, o = {}) => { const g = CA[i]; g.visible = true; g.position.set(x, y, z); g.rotation.y = ry; AN.poseCamel(g, o.dist ?? x, t, o.moving ?? 1); g.updateMatrixWorld(true); return g; };
const walkAt = (c, x, y, z, ry, dist) => { place(c, x, y, z, ry); SR.clipAt(c, 'walk', ((dist / c.root.scale.x) / WS) % WD); };
const runAt = (c, x, y, z, ry, t, k) => { place(c, x, y, z, ry); SR.clipAt(c, 'run', (t + k * 0.17) * 1.7); };
const stepY = x => { const k = (Math.abs(x) - (ANCH + 63)) / 2; return k < 0 ? DECK : Math.max(0.6, DECK - 0.5 - Math.floor(k)); };
/** a handler walking beside an elephant, one hand on its shoulder strap */
function handler(h, el, side, t, dist) { const p = el.localToWorld(V(side * 1.95, 0, 0.9)); walkAt(h, p.x, p.y, p.z, el.rotation.y, dist); const tg = el.localToWorld(V(side * 1.05, 1.55, 1.2)); arm(h, side > 0 ? 'Left' : 'Right', tg); arm(h, side > 0 ? 'Right' : 'Left', Lw(h, side > 0 ? -0.22 : 0.22, 0.9, 0.2)); face(h, 'happy'); }
const barnumTip = (b, t, k) => { const p = headC(b).add(V(0, 0.55, 0)); b.hat.visible = false; hatP.visible = true; hatP.position.copy(p.clone().lerp(headC(b).add(dirW(b, -0.9, 0.35, 0.3)), k)); arm(b, 'Right', hatP.position.clone().add(V(0, -0.08, 0))); };
const stampOverlay = { text: '', t0: -1, col: '#b3262e' };
function overlayStamp(text, t, t0, t1, col) { if (t < t0 || t > t1) return; const k = Math.min(1, (t - t0) * 9), s = 2.2 - 1.2 * k + (1 - k) * 0.0; og.save(); og.globalAlpha = Math.min(1, (t - t0) * 20) * Math.min(1, (t1 - t) * 6); og.translate(WW / 2, HH * 0.4); og.rotate(-0.14); og.scale(s, s);
  og.font = `${230 * K}px Anton`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.letterSpacing = `${10 * K}px`; const w = og.measureText(text).width + 90 * K; og.lineWidth = 22 * K; og.strokeStyle = col; og.fillStyle = col + 'cc'; og.strokeRect(-w / 2, -190 * K, w, 380 * K); og.fillStyle = col; og.fillText(text, 0, 14 * K); og.restore(); }
function counter(t, t0, t1, n0, n1, y = 0.16) { if (t < t0) return; const k = clamp((t - t0) / (t1 - t0)), v = Math.round(lerp(n0, n1, k)); og.save(); og.translate(WW / 2, HH * y); og.font = `${200 * K}px Anton`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineWidth = 22 * K; og.strokeStyle = '#111'; og.fillStyle = '#ffd23f'; og.letterSpacing = `${4 * K}px`; og.strokeText(String(v), 0, 0); og.fillText(String(v), 0, 0);
  og.font = `${64 * K}px Anton`; og.fillStyle = '#fff'; og.lineWidth = 12 * K; og.strokeText('ELEPHANTS', 0, 140 * K); og.fillText('ELEPHANTS', 0, 140 * K); og.restore(); }
function strike(t, text, t0, t1, y = 0.17, size = 100) { if (t < t0 || t > t1) return; const a = Math.min(1, (t - t0) * 6, (t1 - t) * 6); og.save(); og.globalAlpha = a; og.translate(WW / 2, HH * y); og.font = `${size * K}px Anton`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.letterSpacing = `${6 * K}px`; const w = og.measureText(text).width; og.lineWidth = 16 * K; og.strokeStyle = '#111'; og.fillStyle = '#fff'; og.strokeText(text, 0, 0); og.fillText(text, 0, 0);
  const k = Math.min(1, (t - t0 - 0.3) * 5); if (k > 0) { og.strokeStyle = '#e02820'; og.lineWidth = 14 * K; og.beginPath(); og.moveTo(-w / 2 - 20 * K, 10 * K); og.lineTo(-w / 2 - 20 * K + (w + 40 * K) * k, 10 * K - 20 * K * k); og.stroke(); } og.restore(); }
function loadBar(t, t0, t1, tOk) { if (t < t0 || t > t1) return; const a = Math.min(1, (t - t0) * 5, (t1 - t) * 5); og.save(); og.globalAlpha = a; og.translate(WW / 2, HH * 0.12); const w = 640 * K; og.fillStyle = 'rgba(18,22,32,0.85)'; og.fillRect(-w / 2 - 20 * K, -54 * K, w + 40 * K, 150 * K);
  og.font = `${46 * K}px Anton`; og.fillStyle = '#fff'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.letterSpacing = `${3 * K}px`; og.fillText('LOAD: 21 ELEPHANTS', 0, -22 * K); og.fillStyle = '#2a2a30'; og.fillRect(-w / 2, 10 * K, w, 46 * K); const k = Math.min(1, (t - t0) * 0.8); og.fillStyle = '#3ac26a'; og.fillRect(-w / 2, 10 * K, w * k, 46 * K);
  og.fillStyle = '#fff'; og.font = `${34 * K}px InterB`; og.fillText(t > tOk ? 'DEFLECTION: NONE — HOLDS ✓' : 'DEFLECTION: 0', 0, 78 * K); og.restore(); }
function checkmark(t, t0, t1, text) { if (t < t0 || t > t1) return; const k = Math.min(1, (t - t0) * 6); og.save(); og.globalAlpha = Math.min(1, (t1 - t) * 5); og.translate(WW / 2, HH * 0.2); og.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); og.font = `${120 * K}px Anton`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.letterSpacing = `${6 * K}px`; og.lineWidth = 18 * K; og.strokeStyle = '#111'; og.fillStyle = '#4ee08a'; og.strokeText(text, 0, 0); og.fillText(text, 0, 0); og.restore(); }

/* ================= shots ================= */
const EVN = TL.ev;
const SHOT = {
  // 1 (0-2) — an elephant walks straight at us along the promenade, backlit by the low sun, bunting overhead
  hookFoot(t) { env(t, 'gold', 'gold', V(-40, PROM, 0), { lamps: 1.2 }); const ex = -38 - VEL * t; const g = putEl(0, ex, PROM, 0, -HALFPI, t, { dist: -ex, nod: 0.1 }); handler(A.hand[0], g, -1, t, -ex);
    look(V(ex - 10.5 + t * 1.2, PROM + 1.6 + t * 0.15, 1.0), V(ex + 0.4, PROM + 1.9, 0.2), 50); },
  // 2 (2-6) — a flip-number board counts them onto the bridge while the line walks away into the sun
  elephantLine(t) { env(t, 'gold', 'gold', V(-140, DECK, 0), { lamps: 1.2 }); const k = t - 2.0; for (let i = 0; i < 21; i++) { const x = -127 + 6.8 * (20 - i) + VEL * k; putEl(i, x, PROM, 0, HALFPI, t, { dist: x }); }
    signCount.g.visible = true; signCount.g.position.set(-136, DECK, -6.3); signCount.g.rotation.y = -HALFPI + 0.35; signCount.set(String(Math.round(clamp((t - 2.7) / 1.6) * 20) + 1));
    const c = C.clerk; place(c, -137.2, DECK, -4.0, -HALFPI + 0.3); idle(c, t); face(c, t < 4.3 ? 'focused' : 'happy'); arm(c, 'Right', Lw(c, -0.3, 1.0, 0.2)); arm(c, 'Left', V(-136.9, DECK + 2.6 + 0.1 * Math.sin(t * 6), -5.0)); arm(c, 'Right', Lw(c, -0.25, 0.95, 0.2));
    look(V(-147.5 + k * 0.3, DECK + 1.9, -3.2), V(-133, DECK + 2.6, -4.6), 54); },
  // 3 (6-7.5) — NOT a parade: Barnum waving from the circus wagon, confetti, crowd
  parade(t) { env(t, 'day', 'day', V(-185, DECK, 0), { cheer: 1 }); crowdOn('plazaW', 'bankW'); wagon.visible = true; wagon.position.set(-186, DECK, -2); wagon.rotation.y = -HALFPI + 0.2; const b = C.barnum; place(b, -186, DECK + 3.05, -2, -HALFPI + 0.5); idle(b, t); face(b, 'happy'); barnumTip(b, t, 0.7 + 0.3 * Math.sin(t * 8));
    confetti(t, -186, DECK + 5, -2, 8); look(V(-189.6, DECK + 4.6, 0.2), V(-186, DECK + 4.3, -2), 52); },
  // 4 (7.5-9.4) — it was a safety test: the engineer and his clipboard, an elephant peering over his shoulder
  test(t) { env(t, 'gold', 'gold', V(-60, PROM, 0), { lamps: 1.0 }); const e = C.eng, ex = -60; place(e, ex, PROM, 0.1, -HALFPI); idle(e, t); face(e, t < 8.6 ? 'focused' : 'happy'); clip.visible = true; clip.position.copy(Lw(e, -0.05, 1.05 + Math.sin(t * 6) * 0.02, 0.32)); clip.rotation.set(-0.4, -HALFPI, 0, 'YXZ');
    arm(e, 'Right', clip.position.clone().add(V(0, 0.08, 0.1))); arm(e, 'Left', clip.position.clone().add(V(0, -0.1, -0.12))); headTurn(e, 0, 0.32);
    putEl(5, ex + 3.0, PROM, 0.35, -HALFPI, t, { moving: 0, nod: 0.35 + 0.25 * Math.sin(t * 2.2), raise: 0 }); look(V(ex - 4.6, PROM + 1.6, -0.6), V(ex + 0.8, PROM + 1.6, 0.2), 46); },
  // 5 (9.4-13.6) — the bridge, one year old: fireworks, side view, longest suspension bridge in the world
  opening(t) { env(t, 'night', 'night', V(0, 25, 0), { lamps: 1.8 }); fireworks(t, [[9.7, -40, 85, -110], [10.3, 40, 100, -120], [10.9, 0, 92, -115], [11.5, -70, 95, -125], [12.2, 70, 88, -118], [12.8, 10, 105, -130], [13.2, -30, 90, -115]]);
    look(mv(t, 9.4, 13.6, V(-58, 38, 66), V(36, 42, 58)), V(0, 54, -40), 56); },
  // 6 (13.6-16.3) — but people didn't trust it: three of them at the foot of the stairs look up, unconvinced, and walk away
  distrust(t) { env(t, 'day', 'day', V(-250, 2, 0)); crowdOn('streetW'); A.ped.slice(0, 3).forEach((c, i) => { const z = -1.5 + i * 1.5, x = -254 + (i === 1 ? 0.4 : 0), away = seg(t, 15.4 + i * 0.12, 16.0 + i * 0.12);
      if (away > 0.05) { walkAt(c, x - away * 2.6, 0.6, z, -HALFPI, away * 2.6 + i); } else { place(c, x, 0.6, z, -HALFPI + 0.35 + (i - 1) * 0.15); idle(c, t + i); headTurn(c, i === 1 ? 0.45 * Math.sin(t * 6) : (i ? -0.9 : 0.9) * seg(t, 13.9, 14.3), -0.25); }
      face(c, ['suspL', 'worried', 'suspR'][i]); if (i === 2 && away < 0.05) arm(c, 'Right', headC(c).add(V(0.05, -0.18, 0.18))); });
    look(V(-261.5, 2.1, 2.8), V(-251, 3.3, -0.6), 50); },
  // 7 (16.3-20.9) — one week after opening day: a rumor passes down a line of people; a board counts the days
  rumor(t) { env(t, 'day', 'day', V(-128, PROM, 0)); const row = [C.gossip, C.widow, A.ped[2], A.ped[3], A.ped[0]]; row.forEach((c, i) => { const x = -127.6 + i * 1.6, whisp = seg(t, 16.9 + i * 0.85, 17.4 + i * 0.85), hear = i > 0 ? seg(t, 16.9 + (i - 1) * 0.85, 17.4 + (i - 1) * 0.85) : 0;
      place(c, x, PROM, 0.4, Math.PI); idle(c, t + i); face(c, whisp > 0.5 ? 'worried' : hear > 0.5 ? 'shocked' : 'neutral'); headTurn(c, (i < row.length - 1 ? 0.65 * whisp : 0) - 0.65 * hear, 0.1);
      if (whisp > 0.3 && i < row.length - 1) arm(c, 'Left', headC(c).add(V(0.28, -0.05, -0.1))); });
    signDays.g.visible = true; signDays.g.position.set(-124.4, DECK, 5.0); signDays.g.rotation.y = Math.PI; signDays.set(String(1 + Math.round(clamp((t - 16.6) / 1.2) * 6)));
    look(V(-127.4 + (t - 16.3) * 0.7, PROM + 1.9, -4.4), V(-125.2 + (t - 16.3) * 0.5, PROM + 1.6, 1.0), 52); },
  // 8 (20.9-22.8) — "The bridge is collapsing!"
  shout(t) { env(t, 'panic', 'day', V(-128, PROM, 0)); const g = C.gossip; place(g, -128, PROM, 0, Math.PI); idle(g, t); const s = seg(t, EVN.shout - 0.1, EVN.shout + 0.12); face(g, s > 0.4 ? 'shout' : 'worried'); arm(g, 'Left', Lw(g, 0.35, 1.0 + 0.7 * s, 0.1)); arm(g, 'Right', Lw(g, -0.35, 1.0 + 0.7 * s, 0.1)); headTurn(g, 0, -0.15 * s);
    const sh = t > EVN.shout ? shake(t, 0.02) : V(0, 0, 0); look(V(-128, PROM + 1.5, -3.4).add(sh), V(-128, PROM + 1.45, 0), 46, 0.07 * s); dof = 0; },
  // 9 (22.8-24.7) — a woman screams at the top of the stairs
  scream(t) { env(t, 'panic', 'day', V(-212, DECK, 0)); const w = C.widow; place(w, -213.5, DECK, 0.2, HALFPI); idle(w, t); const s = seg(t, EVN.scream - 0.15, EVN.scream + 0.1); face(w, s > 0.4 ? 'shout' : 'shocked'); arm(w, 'Left', headC(w).add(dirW(w, 0.5, -0.1, 0.3))); arm(w, 'Right', headC(w).add(dirW(w, -0.5, -0.1, 0.3))); headTurn(w, 0, -0.2 * s);
    A.ped.slice(4, 8).forEach((c, i) => { place(c, -219 - i * 2.0, stepY(-219 - i * 2.0), -3.6 + i * 2.4, HALFPI + 0.3); idle(c, t + i); face(c, s > 0.5 ? 'shocked' : 'neutral'); });
    look(V(-208.2, DECK + 1.6, 1.4), V(-213.5, DECK + 1.5, 0.2), 52, -0.06 * s); },
  // 10 (24.7-28.5) — people panic and run down the stairs; then only a dropped bonnet and hat
  panic(t) { env(t, 'panic', 'day', V(-225, 12, 0)); const runners = [C.gossip, C.widow, C.mayor, C.clerk, ...A.ped]; const end = t > 27.55;
    if (!end) runners.forEach((c, i) => { const x = -204 - i * 2.1 - 6.4 * (t - 24.7), z = -4.5 + (i * 1.9) % 9; runAt(c, x, stepY(x), z, -HALFPI + (i % 2 ? 0.2 : -0.2), t, i); face(c, 'shout'); arm(c, 'Left', Lw(c, 0.35, 1.2 + 0.2 * Math.sin(t * 9 + i), 0.1)); });
    dustB.forEach((d, i) => { const ph = ((t * 0.9 + i / 16) % 1); d.visible = !end; d.position.set(-205 - 6.4 * (t - 24.7) * (0.5 + rnd(i) * 0.5) - ph * 4, stepY(-215) - 6 * rnd(i), (rnd(i * 3) - 0.5) * 8); d.scale.setScalar(0.8 + ph * 2.2); d.material.opacity = (1 - ph) * 0.3; });
    hatP.visible = bonnetP.visible = t > 26.4; bonnetP.position.set(-247.6, 0.9, 0.5); hatP.position.set(-250.8, 0.9, -1.3); bonnetP.scale.setScalar(1.4); hatP.scale.setScalar(1.4); hatP.rotation.z = 1.2; bonnetP.rotation.x = 0.4;
    const f = seg(t, 27.4, 28.2); const sh = !end ? shake(t, 0.03) : V(0, 0, 0); look(V(lerp(-236, -256, f), lerp(18, 4.2, f), lerp(-17, -5, f)).add(sh), V(lerp(-226, -250, f), lerp(11, 1.2, f), lerp(0, 0.4, f)), lerp(58, 50, f)); },
  // 11 (28.5-31.7) — the bridge never moved an inch: the engineer by the board, the great tower behind
  still(t) { env(t, 'day', 'day', V(-60, PROM, 0)); const e = C.eng; place(e, -63.6, PROM, -1.2, HALFPI - 0.1); idle(e, t); face(e, t < 30.0 ? 'neutral' : 'smug'); arm(e, 'Left', Lw(e, 0.15, 1.05, 0.28)); arm(e, 'Right', Lw(e, -0.15, 1.05, 0.28));
    signMoved.g.visible = true; signMoved.g.position.set(-65, DECK, -5.2); signMoved.g.rotation.y = HALFPI - 0.25;
    look(V(-57.2 - (t - 28.5) * 0.2, PROM + 1.5, -0.4), V(-64.4, PROM + 2.4, -3.0), 52); },
  // 12 (31.7-35.2) — fear stuck: people walk away from the empty entrance
  fear(t) { env(t, 'panic', 'day', V(ANCH + 40, DECK, 0), { mix: ['dusk', 0.25] }); const xs = [ANCH + 30, ANCH + 36, ANCH + 41, ANCH + 47]; A.ped.slice(0, 4).forEach((c, i) => { const x = xs[i] + (t - 31.7) * (1.0 + i * 0.1), z = -4 + i * 2.6; walkAt(c, x, DECK, z, HALFPI + (i % 2 ? 0.12 : -0.12), x); face(c, 'worried'); headTurn(c, -0.6 * Math.sin(t * 2 + i), 0.15); });
    const gv = C.captain; place(gv, ANCH + 18, DECK, 6.4, -HALFPI); idle(gv, t); face(gv, 'neutral'); look(V(ANCH + 60, DECK + 1.6 + (t - 31.7) * 0.15, 0.4), V(ANCH + 8, DECK + 3, 0), 50); },
  // 13 (35.2-37.9) — P. T. Barnum in front of his poster and wagon at golden hour
  barnum(t) { env(t, 'gold', 'gold', V(ANCH + 100, 1, 22), { lamps: 1.0 }); crowdOn('streetE'); const b = C.barnum, B = V(ANCH + 100, 0.6, 22); place(b, B.x, B.y, B.z, Math.atan2(-2.4, -4.2)); idle(b, t); face(b, 'happy'); barnumTip(b, t, 0.2 + 0.8 * seg(t, 36.0, 36.5)); arm(b, 'Left', Lw(b, 0.4, 0.95, 0.2));
    poster.visible = true; poster.position.set(B.x + 1.3, 0.6, B.z + 2.6); poster.rotation.y = Math.atan2(-2.4, -4.2); wagon.visible = true; wagon.position.set(B.x - 3.2, 0.6, B.z + 5); wagon.rotation.y = 0.5;
    look(V(B.x - 2.2 + (t - 35.2) * 0.25, 1.85, B.z - 3.9), B.clone().add(V(0.3, 1.5, 0.6)), 46); },
  // 14 (37.9-40) — "Let my circus walk across it": Barnum points at the bridge, an elephant trumpets behind him, sunset sky
  offer(t) { env(t, 'gold', 'gold', V(ANCH + 45, DECK, 0), { lamps: 1.0 }); const b = C.barnum; place(b, ANCH + 46, DECK, 0.4, -HALFPI - 0.25); idle(b, t); face(b, 'talk'); pointAt(b, V(ANCH - 60, DECK + 9, 5), 'Right'); arm(b, 'Left', Lw(b, 0.3, 1.0, 0.2));
    putEl(1, ANCH + 51, DECK, -4.6, -HALFPI + 0.55, t, { moving: 0, raise: seg(t, 38.4, 38.8), nod: 0.1 }); look(V(ANCH + 37.5 + (t - 37.9) * 0.4, DECK + 1.3, 4.2), V(ANCH + 47, DECK + 1.9, -1.0), 50); },
  // 15 (40-42.1) — the city says NO (the stamp lands on the paper)
  no(t) { deskScene(t, EVN.noStamp, false); },
  // 16 (42.1-44.1) — ...then YES
  yes(t) { deskScene(t, EVN.yesStamp, true); },
  // 17 (44.1-46.3) — the evening of May 17: golden-hour establishing crane
  evening(t) { env(t, 'gold', 'gold', V(0, 25, 0), { lamps: 1.4 }); look(mv(t, 44.1, 46.3, V(-125, 5, 125), V(-70, 28, 108)), V(5, 30, 0), 50); },
  // 18 (46.3-48.2) — thousands lined the riverbank: seen from the water, people waving their hats
  banks(t) { env(t, 'gold', 'gold', V(ANCH + 30, 1, -30), { lamps: 1.2, cheer: 1 }); crowdOn('bankE'); A.ped.slice(0, 5).forEach((c, i) => { place(c, ANCH + 29.5 + (i % 2) * 1.1, 0.6, -34.5 + i * 1.6, -HALFPI + (i - 2) * 0.12); idle(c, t + i); face(c, 'happy'); arm(c, 'Right', Lw(c, -0.3, 1.5 + 0.25 * Math.sin(t * 8 + i), 0.1)); arm(c, 'Left', Lw(c, 0.3, 1.25 + 0.15 * Math.sin(t * 7 + i), 0.1)); });
    look(V(ANCH + 22 + (t - 46.3) * 0.4, 2.4, -36.8), V(ANCH + 30, 2.6, -30.5), 50); },
  // 19 (48.2-52) — the procession walks toward us, Barnum in front, handlers at the elephants' sides
  procession(t) { env(t, 'gold', 'gold', V(-110, PROM, 0), { lamps: 1.2 }); const v = 2.0, lead = -112 + v * (t - 48.2); for (let i = 0; i < 5; i++) { const x = lead - i * 6.2; const g = putEl(i, x, PROM, 0, HALFPI, t, { dist: x }); if (i < 4) handler(A.hand[i], g, i % 2 ? 1 : -1, t, x); }
    const b = C.barnum, bx = lead + 4.4; walkAt(b, bx, PROM, -0.4, HALFPI, bx); face(b, 'happy'); arm(b, 'Right', Lw(b, -0.3, 1.55, 0.2)); arm(b, 'Left', Lw(b, 0.3, 0.95, 0.2));
    look(V(lead + 11.5 - (t - 48.2) * 0.4, PROM + 1.8, 0.9), V(lead + 1.5, PROM + 1.9, -0.2), 48); },
  // 20 (52-54.4) — camels behind them, led by their handlers
  camels(t) { env(t, 'gold', 'gold', V(-100, PROM, 0), { lamps: 1.2 }); const v = 2.0; for (let i = 0; i < 2; i++) { const x = -102 - i * 5.5 + v * (t - 52); putCa(i, x, PROM, 0, HALFPI, t, { dist: x }); }
    for (let i = 0; i < 2; i++) { const g = CA[i], p = g.localToWorld(V(0, 0, 1.6)); walkAt(A.hand[i + 1], p.x, p.y, p.z - 1.15 + (i ? 2.3 : 0), HALFPI, p.x); face(A.hand[i + 1], 'happy'); arm(A.hand[i + 1], 'Right', g.localToWorld(V(0, 2.7, 1.8))); arm(A.hand[i + 1], 'Left', Lw(A.hand[i + 1], 0.2, 0.9, 0.2)); }
    const cx = -102 + v * (t - 52); look(V(cx + 6.4, PROM + 1.9, -3.4), V(cx - 0.5, PROM + 2.0, 0), 52); },
  // 21 (54.4-57) — the bridge held, every step: the engineer gives a thumbs-up as the elephants pass behind him
  held(t) { env(t, 'gold', 'gold', V(-10, PROM, 0), { lamps: 1.3 }); const v = 1.7; for (let i = 0; i < 6; i++) { const x = -6 + v * (t - 54.4) - i * 6.0; putEl(i, x, PROM, 0, HALFPI, t, { dist: x }); }
    const e = C.eng; place(e, -10.6, DECK, -5.3, Math.PI - 0.25); idle(e, t); const up = seg(t, 55.7, 56.1); face(e, up > 0.5 ? 'happy' : 'focused'); arm(e, 'Right', Lw(e, -0.32, lerp(0.95, 1.75, up), lerp(0.2, 0.25, up))); arm(e, 'Left', Lw(e, 0.2, 1.0, 0.3)); headTurn(e, 0.6 * (1 - up), 0);
    look(V(-10.0 - (t - 54.4) * 0.2, DECK + 1.75, -8.0), V(-10.6, DECK + 2.1, -1.0), 50); },
  // 22 (57-59.8) — New Yorkers start crossing again
  crossing(t) { env(t, 'gold', 'gold', V(-40, DECK, 0), { lamps: 1.2, cheer: 1 }); const list = [...A.ped, C.gossip, C.widow, C.mayor, C.clerk]; list.forEach((c, i) => { const dir = i % 2 ? 1 : -1, z = (i % 2 ? 1 : -1) * (3.4 + (i % 3) * 1.4), x = -50 + dir * (-14) + (t - 57) * 1.55 * dir + i * 3.2 * dir * -1; walkAt(c, x, DECK, z, dir > 0 ? HALFPI : -HALFPI, x * dir); face(c, 'happy'); if (i % 3 === 0) arm(c, 'Right', Lw(c, -0.3, 1.5 + 0.2 * Math.sin(t * 8 + i), 0.1)); });
    confetti(t, -48, DECK + 2, 0, 16); look(V(-66, DECK + 1.9, -4.6), V(-30, DECK + 2.5, 0), 50); },
  // 23 (59.8-61.1) — a circus stunt: Barnum bows, elephant trumpets
  stunt(t) { env(t, 'gold', 'gold', V(25, PROM, 0), { lamps: 1.3 }); const b = C.barnum; place(b, 25, PROM, 0, Math.PI); idle(b, t); face(b, 'proud'); barnumTip(b, t, seg(t, 60.0, 60.4)); arm(b, 'Left', Lw(b, 0.4, 0.8, 0.3)); putEl(6, 25, PROM, -4.2, -HALFPI + 0.9, t, { moving: 0, raise: seg(t, 59.9, 60.3), nod: 0.2 }); confetti(t, 25, PROM + 3, -2, 8);
    look(V(25 + 1.6, PROM + 1.0, 5.8 - (t - 59.8) * 0.8), V(25 - 0.5, PROM + 1.6, -1.5), 54); },
  // 24 (61.1-64) — a very big, very heavy proof: orbit an elephant standing mid-span
  proof(t) { env(t, 'gold', 'gold', V(0, 24, 0), { lamps: 1.3 }); const g = putEl(2, 0, PROM, 0, HALFPI * 1.0, t, { moving: 0, nod: 0.2 }); handler(A.hand[2], g, 1, t, 0); idle(A.hand[2], t); arm(A.hand[2], 'Left', g.localToWorld(V(1.05, 1.55, 1.2))); const a = lerp(-0.5, 1.0, seg(t, 61.1, 64)), r = lerp(9, 16, seg(t, 61.1, 64));
    look(V(Math.sin(a) * r * 1.0, lerp(PROM + 1.1, PROM + 7, seg(t, 61.1, 64)), -Math.cos(a) * r), V(0, PROM + 1.6, 0), 52); },
  // 25 (64-66.2) — and it is still standing: lit at night, crane up and back
  standing(t) { env(t, 'dusk', 'dusk', V(0, 25, 0), { lamps: 2.6 }); look(mv(t, 64, 66.2, V(-40, 34, 84), V(-70, 70, 190)), V(0, 32, 0), 48); },
};
function deskScene(t, ts, yes) { env(t, 'day', 'day', V(ANCH + 45, DECK, 8)); const T0 = V(ANCH + 45, DECK, 8); setupDesk(T0, t); const m = C.mayor; place(m, T0.x - 1.0, DECK, T0.z, HALFPI); idle(m, t);
  const slam = seg(t, ts - 0.25, ts); const lift = (1 - slam) * (t > ts - 0.9 ? 1 : 0) * seg(t, ts - 0.9, ts - 0.4); face(m, yes ? (t < ts ? 'smug' : 'happy') : 'annoyed'); if (!yes) headTurn(m, 0.4 * Math.sin(t * 7) * (1 - slam), 0);
  const sp = V(T0.x - 0.15, DECK + 1.06 + 0.45 * lift + 0.55 * seg(t, ts + 0.1, ts + 0.35), T0.z + 0.05); stampP.position.copy(sp); arm(m, 'Right', sp.clone().add(V(0, 0.12, 0))); arm(m, 'Left', Lw(m, 0.3, 0.9, 0.3));
  const d = yes ? decalYes : decalNo; d.visible = t > ts; d.position.set(T0.x - 0.18, DECK + 0.935, T0.z + 0.08);
  const b = C.barnum; place(b, T0.x + 1.4, DECK, T0.z + 1.3, -HALFPI - 0.3); idle(b, t); face(b, yes ? 'happy' : t < ts ? 'determined' : 'worried');
  if (yes) { const up = seg(t, ts, ts + 0.3); arm(b, 'Left', Lw(b, 0.4, 1.0 + 0.8 * up, 0.1)); arm(b, 'Right', Lw(b, -0.4, 1.0 + 0.8 * up, 0.1)); confetti(t, T0.x, DECK + 1, T0.z, 6, t > ts); }
  if (t > ts - 0.12 && t < ts + 0.55) look(V(T0.x - 0.18, DECK + 2.25, T0.z + 0.12), V(T0.x - 0.18, DECK + 0.93, T0.z + 0.08), 40, 0, V(0, 0, -1));
  else look(V(T0.x + 4.6, DECK + 1.7, T0.z + 0.6), V(T0.x, DECK + 1.25, T0.z - 0.1), 46); }
function setupDesk(T0, t) { table.visible = paper.visible = stampP.visible = true; table.position.set(T0.x, DECK + 0.45, T0.z); paper.position.set(T0.x - 0.2, DECK + 0.92, T0.z + 0.1); }

/* ================= frame ================= */
function frame(t) {
  hideAll(); dof = 0; apt = 0;
  let k = 0; TL.cuts.forEach((c, i) => { if (t >= c) k = i; }); const name = TL.shots[k];
  SHOT[name](t);
  ALL.forEach(c => { if (c.root.visible) SR.updateLimbs(c); });
  post.bokeh.enabled = dof > 0; if (dof > 0) { post.bokeh.uniforms.focus.value = dof; post.bokeh.uniforms.aperture.value = apt; }
  SR.RIM.dir.value.set(-0.6, 0.6, -0.4).normalize(); U.uTime.value = t; U.uRays.value = 0; camera.updateMatrixWorld(); if (SKYNOW === 'gold' || SKYNOW === 'dusk') { const p = W3.sunS.position.clone().project(camera); if (p.z < 1 && Math.abs(p.x) < 1.6 && Math.abs(p.y) < 1.6) { U.uRays.value = SKYNOW === 'gold' ? 0.9 : 0.6; U.uSun.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); } }
  post.render();
  og.drawImage(canvas, 0, 0);
  if (t > 65.2) { og.fillStyle = `rgba(0,0,0,${0.8 * clamp((t - 65.2) / 1.0)})`; og.fillRect(0, 0, WW, HH); }
  captions(t);
  return out.toDataURL('image/jpeg', 0.92);
}
window.frame = frame; window.DUR = TL.dur; window.ready = true;
