// "The spear and the shield" (a fable) — 46.6 s, cut to the user's voiceover (audio/voiceover.mp3).
// V3 white-headed style on the claude-3d-animated-shorts engine (stickrig + post), same look as chicago-v3.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeStickRig } from '/.claude/skills/claude-3d-animated-shorts/engine/stickrig.js';
import { makePost } from '/.claude/skills/claude-3d-animated-shorts/engine/post.js';
import { makeCast, poses, V, clamp, eio, seg, lerp, yawTo } from './cast.js';
import { buildWorld, tm, ctex, spear, shield, INKRES } from './sets.js';
import { inkAll, makeSign } from '../brooklyn-elephants/sets.js';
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
  forge: { exp: 0.8, sat: 1.2, con: 1.1, warm: 0.12, vig: 0.85, sun: '#ffd9a8', si: 2.0, hemi: 0.7, dir: [0.3, 0.7, 0.8], e: 14 },
  nforge: { exp: 0.74, sat: 1.15, con: 1.12, warm: 0.14, vig: 0.95, sun: '#ffb070', si: 1.7, hemi: 0.5, dir: [0.2, 0.5, 0.9], e: 14 },
  moon: { exp: 0.5, sat: 1.05, con: 1.18, warm: -0.18, vig: 1.05, sun: '#7a98ff', si: 1.1, hemi: 0.25, dir: [-0.4, 0.7, -0.6], e: 30 },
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
const WS = P.calib(C.redS[0]); const WD = SR.CLIPS.walk.duration; const HALFPI = Math.PI / 2;
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SZ = 95, FL = 0.3;                                   // smithy z, smithy floor height
const SM = V(0.6, FL, SZ - 0.45), AN = V(0.6, FL + 1.11, SZ + 0.4);   // smith's spot, anvil face
const CR = -3.8, CB = 2.4;                                 // the two champions on the field
/* ---------- props ---------- */
const props = new THREE.Group(); scene.add(props);
const spR = spear(3.2), shB = shield(0.62, '#2a5aa8'), spIron = spear(3.2), shIron = shield(0.62, '#7a7a80'); props.add(spR, shB, spIron, shIron);
[spIron, shIron].forEach(o => o.traverse(m => { if (m.isMesh && !Array.isArray(m.material) && m.material.metalness > 0.4) { m.material = m.material.clone(); m.material.color.set('#7a7470'); m.material.metalness = 0.2; m.material.roughness = 0.9; } }));
const champSp = spear(3.2), champSh = shield(0.62, '#2a5aa8'); props.add(champSp, champSh);
const hammer = new THREE.Group(); props.add(hammer); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), tm('#8a5a30')); h.position.y = 0.27; hammer.add(h); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.1), tm('#3a3f46', { m: 0.6 })); hd.position.y = 0.55; hammer.add(hd); }
const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.015, 16), tm('#f2c230', { m: 0.8, r: 0.3 })); props.add(coin); const sack = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), tm('#a8864a')); sack.scale.y = 0.85; props.add(sack);
const glintT = ctex(128, 128, g => { g.translate(64, 64); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,250,210,0.9)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; for (const r of [0, Math.PI / 2]) { g.save(); g.rotate(r + Math.PI / 4); g.beginPath(); g.ellipse(0, 0, 64, 7, 0, 0, 7); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); });
const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(glint);
const sweat = [0, 1].map(() => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), tm('#9ad0ff', { r: 0.1 })); s.scale.y = 1.4; scene.add(s); return s; });
const SPK = (() => { const n = 90, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const pt = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffd070', size: 0.07, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); pt.frustumCulled = false; scene.add(pt); return { pt, n }; })();
const sparks = (t, hits, at) => { let best = null; for (const h of hits) if (t >= h && t - h < 0.6) best = h; SPK.pt.visible = best !== null; if (best === null) return; const tt = t - best, p = SPK.pt.geometry.attributes.position;
  for (let i = 0; i < SPK.n; i++) { const a = rnd(i * 3 + best) * 6.283, v = 1.5 + rnd(i * 7) * 3, up = 1 + rnd(i * 11) * 2.5; p.setXYZ(i, at.x + Math.cos(a) * v * tt, at.y + up * tt - 4.9 * tt * tt, at.z + Math.sin(a) * v * tt); } p.needsUpdate = true; SPK.pt.material.opacity = 1 - tt / 0.6; };
const boulders = [0, 1, 2].map(() => { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6, 1), tm('#8a8478')); b.castShadow = true; scene.add(b); return b; }); inkAll(props, 1.3);
const smoke = Array.from({ length: 18 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#8a8480', transparent: true, opacity: 0.5, depthWrite: false })); scene.add(s); return s; });
const warSign = makeSign('YEARS|AT WAR', { value: '98', cols: ['#b02a2e', '#2a5aa8'], tsize: 84 }); scene.add(warSign.g); warSign.g.position.set(-5, 0, 36.7); warSign.g.rotation.y = 0.99; inkAll(warSign.g, 1.3);
const nest = new THREE.Group(); scene.add(nest); { const n = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.06, 8, 14), tm('#8a6a3a')); n.rotation.x = Math.PI / 2; nest.add(n); const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), tm('#3a8ad8')); b.position.y = 0.1; b.scale.z = 1.3; nest.add(b); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), tm('#3a8ad8')); hd.position.set(0, 0.2, 0.1); nest.add(hd); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), tm('#f2a020')); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.2, 0.2); nest.add(bk); const br = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), tm('#f08a50')); br.position.set(0, 0.07, 0.1); nest.add(br); nest.userData.head = hd; } inkAll(nest, 1.2);
// in-world tally board (days of the stand-off)
const tallyCv = document.createElement('canvas'); tallyCv.width = 512; tallyCv.height = 384; const tallyT = new THREE.CanvasTexture(tallyCv); tallyT.colorSpace = THREE.SRGBColorSpace; let tallyN = -1;
const setTally = n => { if (n === tallyN) return; tallyN = n; const g = tallyCv.getContext('2d'); g.fillStyle = '#8a5a34'; g.fillRect(0, 0, 512, 384); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(60,30,12,0.18)'; g.fillRect(0, i * 48, 512, 3); } g.strokeStyle = '#4a2a14'; g.lineWidth = 16; g.strokeRect(8, 8, 496, 368);
  g.fillStyle = '#b02a2e'; g.fillRect(40, 30, 432, 84); g.fillStyle = '#fff6e0'; g.font = 'bold 64px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DAYS', 256, 74); g.strokeStyle = '#f4ead0'; g.lineWidth = 14; g.lineCap = 'round';
  for (let k = 0; k < n; k++) { const x = 90 + (k % 5) * 56 + (k >= 5 ? 300 - 30 : 0) * 0 + Math.floor(k / 5) * 0; if (k === 4) { g.beginPath(); g.moveTo(70, 300); g.lineTo(330, 170); g.stroke(); continue; } const xx = k < 4 ? 100 + k * 60 : 380 + (k - 5) * 50; g.beginPath(); g.moveTo(xx, 160); g.lineTo(xx + 6, 320); g.stroke(); } tallyT.needsUpdate = true; };
const tally = new THREE.Group(); scene.add(tally); { const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 0.08), [tm('#6a4024'), tm('#6a4024'), tm('#6a4024'), tm('#6a4024'), tm('#fff', { map: tallyT }), tm('#6a4024')]); b.position.y = 1.9; tally.add(b); const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), tm('#5a3820')); p.position.set(0, 1.3, -0.08); tally.add(p); } inkAll(tally, 1.3); setTally(1);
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
const ALL = C.all; const EVN = TL.ev;
const hideAll = () => { ALL.forEach(c => { c.root.visible = false; c.root.rotation.set(0, 0, 0); if (c.hat) c.hat.visible = true; }); [spR, shB, spIron, shIron, champSp, champSh, hammer, coin, sack, glint, tally, warSign.g, nest, ...sweat, ...boulders, ...smoke].forEach(m => (m.visible = false)); SPK.pt.visible = false; W3.armyR.visible = W3.armyB.visible = false; armyInk(true); };
function armyInk(v) { for (const a of [W3.armyR, W3.armyB]) a.children.forEach(c => { if (c.material && c.material.isShaderMaterial) c.visible = v; }); }
let SKYNOW = 'day'; const env = (t, look, sky, focus, o = {}) => { setLook(look, focus, o.mix); scene.environmentIntensity = look === 'moon' ? 0.1 : 0.45; SKYNOW = sky; W3.update(t, { look: sky }); const L2 = ['forge', 'moon', 'nforge'].includes(look) ? 'gold' : look; W3.sunS.position.copy(V(...LOOK[L2].dir).normalize().multiplyScalar(900)).setY(Math.max(70, LOOK[L2].dir[1] * 800)); };
const walkAt = (c, x, y, z, ry, dist) => { place(c, x, y, z, ry); SR.clipAt(c, 'walk', ((dist / c.root.scale.x) / WS) % WD); };
const runAt = (c, x, y, z, ry, t, k = 0) => { place(c, x, y, z, ry); SR.clipAt(c, 'run', (t + k * 0.17) * 1.7); };
const hold = (prop, p, ry = 0, rx = 0, rz = 0) => { prop.visible = true; prop.position.copy(p); prop.rotation.set(rx, ry, rz, 'YXZ'); };
const armies = (t, front = 9, march = 0, sit = 0) => { W3.armyR.visible = W3.armyB.visible = true; armyInk(false); W3.armyR.userData.update(front, t, march, sit); W3.armyB.userData.update(front, t, march, sit); };
function smithAt(t, o = {}) { const s = C.smith; place(s, SM.x, SM.y, SM.z, o.ry ?? 0); idle(s, t); return s; }
function hammering(s, t, hits) { let k = 0; for (const h of hits) { if (t > h - 0.35 && t < h + 0.12) k = t < h ? seg(t, h - 0.35, h - 0.18) * (1 - seg(t, h - 0.12, h)) : 0; } const hp = V(AN.x - 0.15, AN.y + 0.12 + 0.55 * k, AN.z - 0.05);
  arm(s, 'Right', hp); hold(hammer, hp.clone().add(V(0, -0.05, 0)), 0, -0.4 - 1.6 * k, HALFPI); arm(s, 'Left', V(AN.x + 0.25, AN.y + 0.08, AN.z - 0.1)); }
/** the champion pair on the field: red with the spear levelled, blue behind the round shield */
function champions(t, o = {}) { const r = C.redS[0], b = C.bluS[0]; const rx = o.rx ?? CR; place(r, rx, 0, 0, HALFPI); idle(r, t); if (o.sit) crouch(r, 0.32 * o.sit, 0.05, 0.3 * o.sit);
  const hr = Lw(r, -0.18, 1.0 - 0.1 * (o.sit || 0), 0.35); arm(r, 'Right', hr); arm(r, 'Left', hr.clone().add(V(0.45, 0.02, 0.0))); hold(champSp, hr.clone().add(V(-0.75, 0, 0)), 0, 0, -HALFPI); face(r, o.fr || 'determined');
  place(b, CB, 0, 0, -HALFPI); idle(b, t); if (o.sit) crouch(b, 0.32 * o.sit, 0.05, 0.3 * o.sit); const hb = Lw(b, 0.05, 1.05 - 0.1 * (o.sit || 0), 0.45); arm(b, 'Left', hb); arm(b, 'Right', Lw(b, -0.3, 0.95, 0.2)); hold(champSh, hb.clone().add(V(-0.08, 0, 0)), -HALFPI); face(b, o.fb || 'determined');
  [1, 2, 3, 4].forEach(i => { const rr = C.redS[i], bb = C.bluS[i], z = [-1.6, 1.6, -3.0, 3.0][i - 1]; place(rr, CR - 2.2 - (i > 2 ? 0.8 : 0), 0, z, HALFPI); idle(rr, t + i); if (o.sit) crouch(rr, 0.32 * o.sit, 0.05, 0.3 * o.sit); face(rr, o.sit ? 'sleep' : 'determined');
    place(bb, CB + 2.2 + (i > 2 ? 0.8 : 0), 0, z, -HALFPI); idle(bb, t + i * 1.3); if (o.sit) crouch(bb, 0.32 * o.sit, 0.05, 0.3 * o.sit); face(bb, o.sit ? 'yawn' : 'determined'); }); }
function kingAtTent(k, t, side) { const x = side * 44; place(k, x, 0, -8.2, 0); idle(k, t); return k; }

function counter(t, k, which, ts) { const s = smithAt(t, { ry: 0.45 }); place(k, 2.2, FL, SZ + 0.75, -HALFPI - 0.4); idle(k, t); const take = seg(t, ts, ts + 0.35); const hp = V(1.45, FL + 1.2, SZ + 0.85);
  arm(s, 'Right', take < 0.7 ? hp.clone().add(V(-0.1, 0, 0)) : Lw(s, -0.3, 0.95, 0.3)); arm(s, 'Left', Lw(s, 0.3, 0.95, 0.3));
  if (which === 'spear') { const kh = hp.clone().lerp(Lw(k, -0.3, 1.25, 0.3), seg(t, ts + 0.35, ts + 0.7)); arm(k, 'Right', kh); arm(k, 'Left', Lw(k, 0.3, 0.95, 0.3)); hold(spR, kh.clone().add(V(0, -1.6, 0))); }
  else { const kh = hp.clone().lerp(Lw(k, 0.15, 1.05, 0.42), seg(t, ts + 0.35, ts + 0.7)); arm(k, 'Left', kh); arm(k, 'Right', Lw(k, -0.3, 0.95, 0.3)); hold(shB, kh.clone().add(V(0, 0, 0.05)), k.root.rotation.y); } return s; }
/* ================= shots ================= */
const SHOT = {
  // 1 (0-2.1) — the blacksmith at his anvil, sparks flying, then he holds up a gleaming spear
  forge(t) { env(t, 'forge', 'gold', V(0, 1, SZ)); const s = smithAt(t); face(s, t < EVN.show ? 'focused' : 'proud'); sparks(t, EVN.hits, AN);
    if (t < EVN.show) hammering(s, t, EVN.hits); else { const up = seg(t, EVN.show, EVN.show + 0.3); const hp = Lw(s, -0.3, lerp(1.0, 1.7, up), 0.3); arm(s, 'Right', hp); arm(s, 'Left', Lw(s, 0.3, 0.95, 0.3)); hold(spR, hp.clone().add(V(0, -1.6, 0))); glint.visible = up > 0.6; glint.position.copy(hp).add(V(0, 1.85, 0.05)); glint.scale.setScalar(0.9 * (0.8 + 0.2 * Math.sin(t * 30))); }
    look(V(0.85, 2.1, SZ + 3.9 - t * 0.3), V(0.6, 1.65, SZ - 0.2), 48); dof = camera.position.distanceTo(headC(s)); apt = 0.008; },
  // 2 (2.1-3.15) — "to one king": the red king takes the spear, delighted
  kingR(t) { env(t, 'forge', 'gold', V(0, 1, SZ)); const k = C.kingR; const s = counter(t, k, 'spear', 2.15); face(s, 'smug'); face(k, 'happy'); look(V(0.9, 1.6, SZ + 4.4), V(1.3, 1.65, SZ + 0.3), 50); },
  // 3 (3.15-6.2) — "...and a shield nothing could pierce, to his worst enemy": the blue king, then the smith's sly grin
  kingB(t) { env(t, 'forge', 'gold', V(0, 1, SZ)); const k = C.kingB; const s = counter(t, k, 'shield', 3.3); face(k, t < EVN.glare ? 'smug' : 'suspL'); face(s, t < 5.3 ? 'neutral' : 'smug');
    if (t < 5.25) look(V(1.6 + (t - 3.15) * 0.15, 1.75, SZ + 4.4), V(1.35, 1.5, SZ + 0.3), 50); else { look(V(0.9, 1.85, SZ + 2.4), headC(s).add(V(0, -0.05, 0)), 40); dof = 2.2; apt = 0.012; } },
  // 4 (6.2-8.75) — a hundred years of war: boulders fly between the two castles; a whip pan from red to blue
  war(t) { env(t, 'day', 'day', V(0, 10, -40)); const yaw = lerp(-0.62, 0.62, seg(t, 7.9, 8.2)); const tg = V(Math.sin(yaw) * 220, 22, 40 - Math.cos(yaw) * 140);
    boulders.forEach((b, i) => { const u = ((t - 6.2) * 0.45 + i * 0.36) % 1, dir = i % 2 ? 1 : -1; b.visible = true; b.position.set(dir * lerp(-150, 150, u), 14 + 70 * Math.sin(Math.PI * u), -70 + 25 * Math.sin(u * 3 + i)); b.rotation.set(t * 3, t * 2, 0); });
    smoke.forEach((s, i) => { const ph = (t * 0.25 + i / 18) % 1, sx = i % 2 ? 1 : -1; s.visible = true; s.position.set(sx * (150 + rnd(i) * 30), 10 + ph * 40, -60 + rnd(i * 3) * 20); s.scale.setScalar(4 + ph * 10); s.material.opacity = (1 - ph) * 0.5; });
    if (t < 7.3) { warSign.g.visible = true; warSign.set(String(98 + Math.min(2, Math.floor((t - 6.3) / 0.45)))); look(V(0.4 - (t - 6.2) * 0.3, 2.5, 40.6), V(-5, 2.9, 36.7), 46); return; }
    look(V(0, 14, 40), tg, 50); },
  // 5 (8.75-11.85) — each king raises his weapon in front of his tent
  weapons(t) { const red = t < 10.3; const k = red ? C.kingR : C.kingB; env(t, 'gold', 'gold', V(red ? -44 : 44, 1, -8)); kingAtTent(k, t, red ? -1 : 1); face(k, 'proud'); const up = seg(t, red ? EVN.raiseR : EVN.raiseB, (red ? EVN.raiseR : EVN.raiseB) + 0.35);
    const hp = Lw(k, red ? -0.3 : 0, lerp(1.0, 1.95, up), lerp(0.3, 0.2, up)); arm(k, red ? 'Right' : 'Left', hp); arm(k, red ? 'Left' : 'Right', Lw(k, red ? 0.4 : -0.4, 1.0 + 0.3 * up, 0.2));
    if (red) hold(spR, hp.clone().add(V(0, -1.6, 0))); else hold(shB, hp.clone().add(V(0, 0, 0.1)), 0);
    glint.visible = up > 0.7; glint.position.copy(red ? hp.clone().add(V(0, 1.85, 0.05)) : hp.clone().add(V(0.2, 0.25, 0.2))); glint.scale.setScalar(1.3 * (0.8 + 0.2 * Math.sin(t * 30)));
    const x = red ? -44 : 44; look(V(x + (red ? 1.0 : -1.0), 1.3, -4.3), V(x, 1.95, -8.2), 50); },
  // 6 (11.85-14.25) — both armies march onto the same field (overhead, red from below, blue from above)
  march(t) { env(t, 'day', 'day', V(0, 0, 0)); const front = lerp(30, 9, seg(t, 11.7, 14.2)); armies(t, front, 1); armyInk(false); look(V(0, 24 - (t - 11.85) * 1.5, 60 - (t - 11.85) * 2), V(0, 0, -6), 58); },
  // 7 (14.25-17.4) — the spear at the front of one army... the shield at the front of the other
  front(t) { env(t, 'day', 'day', V(0, 1, 0)); armies(t, 9); champions(t); const k = seg(t, 15.6, 16.1);
    look(V(lerp(CR + 1.2, CB - 1.0, k), 1.25, 3.4), V(lerp(CR + 0.3, CB + 0.1, k), 1.35, 0), 46); },
  // 8 (17.4-19.2) — then nobody moved: wide, symmetric stand-off
  nobody(t) { env(t, 'day', 'day', V(0, 1, 0)); armies(t, 9); champions(t, { fr: 'suspR', fb: 'suspL' }); look(V((CR + CB) / 2, 1.7, 13.5), V((CR + CB) / 2, 1.45, 0), 58); },
  // 9 (19.2-23.95) — a whole week: days flicker past, the tally board fills; then two pieces of metal
  week(t) { const cyc = ['day', 'gold', 'dusk', 'night']; const ph = Math.floor((t - 19.2) / 0.32) % 4; const lk = t < 21.5 ? cyc[ph] : 'day'; env(t, lk === 'night' ? 'night' : lk === 'dusk' ? 'dusk' : lk === 'gold' ? 'gold' : 'day', lk, V(0, 1, 0));
    armies(t, 9, 0, t < 21.5 ? 1 : 0.4); champions(t, { sit: t < 21.5 ? 1 : 0, fr: t < 21.5 ? 'sleep' : 'suspR', fb: t < 21.5 ? 'yawn' : 'suspL' });
    if (t > 20.3) { nest.visible = true; nest.position.copy(headC(C.redS[0])).add(V(0, 0.36, 0)); nest.rotation.y = HALFPI; nest.userData.head.position.y = 0.2 + 0.03 * Math.sin(t * 14); }
    tally.visible = true; tally.position.set(CR - 1.4, 0, 2.4); tally.rotation.y = 0.5; setTally(Math.min(7, 1 + Math.floor((t - 19.2) / 0.32)));
    if (t < 21.5) look(V(CR - 3.8, 1.6, 7.2), V(CR + 0.8, 1.4, 0.6), 50); else { look(V((CR + CB) / 2 + 0.9, 1.25, 5.6), V((CR + CB) / 2 + 0.9, 1.05, 0), 60); } },
  // 10 (23.95-27.2) — one night, each king sends a hooded messenger; they run to the village
  night(t) { env(t, 'moon', 'night', V(0, 1, 60)); if (t < 25.3) { const k = C.kingR, m = C.msgR; kingAtTent(k, t, -1); face(k, 'suspR'); arm(k, 'Left', headC(k).add(V(0.25, -0.05, 0.15))); place(m, -42.9, 0, -7.6, -1.2); idle(m, t); face(m, 'focused'); headTurn(m, 0.3, 0);
      look(V(-43.2, 1.6, -4.4), V(-43.5, 1.5, -8.0), 46); return; }
    const u = seg(t, 25.2, 27.4); runAt(C.msgR, lerp(-1.6, -0.6, u), 0, lerp(56, 76, u), yawTo(-1.6, 56, -0.6, 76), t, 0); runAt(C.msgB, lerp(1.6, 0.6, u), 0, lerp(56, 76, u), yawTo(1.6, 56, 0.6, 76), t, 3); face(C.msgR, 'determined'); face(C.msgB, 'determined');
    { const mz = lerp(56, 76, u); look(V(0, 2.0, mz - 5.5), V(0, 1.0, mz + 4), 54); } },
  // 11 (27.2-30.1) — at the forge, both messengers ask the same question at once
  question(t) { env(t, 'nforge', 'night', V(0, 1, SZ)); const s = smithAt(t); face(s, 'curious'); headTurn(s, 0.4 * Math.sin((t - 27.2) * 3), 0); arm(s, 'Right', Lw(s, -0.3, 0.95, 0.3)); arm(s, 'Left', Lw(s, 0.3, 0.95, 0.3));
    place(C.msgR, -0.45, FL, SZ + 1.7, Math.PI + 0.5); idle(C.msgR, t); face(C.msgR, 'talk'); place(C.msgB, 1.65, FL, SZ + 1.7, Math.PI - 0.5); idle(C.msgB, t + 1); face(C.msgB, 'talk'); headTurn(C.msgR, -0.4 * seg(t, 28.4, 28.8), 0); headTurn(C.msgB, 0.4 * seg(t, 28.4, 28.8), 0);
    look(V(0.6, 2.4, SZ + 6.2 - (t - 27.2) * 0.3), V(0.6, 1.35, SZ + 0.9), 48); },
  // 12 (30.1-34.25) — the same answer to both: "attack and find out"
  answer(t) { env(t, 'nforge', 'night', V(0, 1, SZ)); const s = smithAt(t); const sh = seg(t, EVN.answer - 0.2, EVN.answer + 0.2); face(s, t < EVN.answer ? 'talk' : 'smug'); arm(s, 'Right', Lw(s, -0.42, 1.0 + 0.45 * sh, 0.3)); arm(s, 'Left', Lw(s, 0.42, 1.0 + 0.45 * sh, 0.3)); headTurn(s, 0, -0.1 * sh);
    place(C.msgR, -0.45, FL, SZ + 1.7, Math.PI + 0.5); idle(C.msgR, t); place(C.msgB, 1.65, FL, SZ + 1.7, Math.PI - 0.5); idle(C.msgB, t + 1); const lk = seg(t, 33.6, 33.9); face(C.msgR, lk > 0.5 ? 'shocked' : 'curious'); face(C.msgB, lk > 0.5 ? 'shocked' : 'curious'); headTurn(C.msgR, -0.9 * lk, 0); headTurn(C.msgB, 0.9 * lk, 0);
    if (t < 32.5) look(V(0.6, 2.4, SZ + 6.0), V(0.6, 1.35, SZ + 0.9), 48); else { look(V(0.6, 1.72, SZ + 2.7), headC(s).add(V(0, -0.08, 0)), 40); dof = 2.6; apt = 0.01; } },
  // 13 (34.25-39.35) — a spear that pierces anything vs a shield nothing can pierce: slow motion... they meet... and the idea breaks
  paradox(t) { env(t, 'gold', 'gold', V(0, 1, 0)); armies(t, 9); const k = seg(t, 34.25, EVN.impact); champions(t, { rx: lerp(CR, CB - 0.45 - 2.75 - 0.35 - 0.02, k), fr: 'shout', fb: t > EVN.impact ? 'shocked' : 'determined' }); sparks(t, [EVN.impact], V(CB - 0.5, 1.05, 0));
    const sh = t > EVN.impact && t < EVN.impact + 0.4 ? shake(t, 0.03) : V(0, 0, 0); const z = t < EVN.impact ? 7.0 : lerp(7.0, 3.0, seg(t, EVN.impact, EVN.impact + 0.8)); const cx = t < EVN.impact ? lerp(CR + 1.5, CB - 1.4, k) : CB - 0.8; look(V(cx, 1.4, z).add(sh), V(cx, 1.2, 0), 50); },
  // 14 (39.35-44.8) — the truth: both were plain old iron; neither king dares find out
  iron(t) { if (t < 42.1) { env(t, 'forge', 'gold', V(0, 1, SZ)); const s = smithAt(t); hammering(s, t, [39.7, 40.15, 40.6]); sparks(t, [39.7, 40.15, 40.6], AN); face(s, t < EVN.plain ? 'focused' : 'smug'); hold(spIron, V(AN.x + 1.0, FL, SZ + 1.0), 0, 0, 0.22); hold(shIron, V(AN.x + 1.55, FL + 0.62, SZ + 0.95), -0.2, 0.15);
      if (t < 41.0) look(V(1.2, 1.8, SZ + 4.0), V(0.7, 1.5, SZ + 0.3), 46); else look(V(2.2, 1.5, SZ + 4.8), V(1.7, 1.0, SZ + 0.9), 42); return; }
    const red = t < 43.45; const k = red ? C.kingR : C.kingB; env(t, 'dusk', 'dusk', V(red ? -44 : 44, 1, -8)); kingAtTent(k, t, red ? -1 : 1); face(k, 'worried'); const hp = Lw(k, red ? -0.3 : 0.1, 1.0, 0.35); arm(k, red ? 'Right' : 'Left', hp); arm(k, red ? 'Left' : 'Right', Lw(k, red ? 0.35 : -0.35, 0.95, 0.25));
    if (red) hold(spR, hp.clone().add(V(0, -1.2, 0))); else hold(shB, hp.clone().add(V(0, 0, 0.1)), 0); headTurn(k, 0.15 * Math.sin(t * 9), -0.15);
    sweat.forEach((s, i) => { const ph = ((t * 0.9 + i * 0.5) % 1); s.visible = true; s.position.copy(headC(k)).add(V(i ? 0.24 : -0.24, 0.15 - ph * 0.3, 0.2)); });
    const x = red ? -44 : 44; look(V(x + (red ? 0.6 : -0.6), 1.75, -5.6), V(x, 1.55, -8.2), 42); dof = 2.6; apt = 0.01; },
  // 15 (44.8-46.6) — and that is how he ended the war: sunset, the smith tosses a gold coin
  end(t) { env(t, 'gold', 'gold', V(0, 1, SZ + 3)); const s = C.smith; place(s, 0.4, 0, SZ + 4.2, 0); idle(s, t); face(s, 'happy'); const u = ((t - 44.8) % 0.9) / 0.9; const hp = Lw(s, -0.3, 1.1, 0.3); arm(s, 'Right', hp); arm(s, 'Left', Lw(s, 0.3, 1.0, 0.35));
    coin.visible = true; coin.position.copy(hp).add(V(0, 0.15 + Math.sin(Math.PI * u) * 0.7, 0.05)); coin.rotation.x = t * 14; sack.visible = true; sack.position.set(1.3, 0.3, SZ + 4.4);
    look(V(-0.2 - (t - 44.8) * 0.4, 1.7 + (t - 44.8) * 0.7, SZ + 7.0 + (t - 44.8) * 1.4), V(0.5, 1.6, SZ + 3.9), 46); },
};

/* ================= frame ================= */
function frame(t) {
  hideAll(); dof = 0; apt = 0;
  let k = 0; TL.cuts.forEach((c, i) => { if (t >= c) k = i; }); const name = TL.shots[k];
  SHOT[name](t);
  ALL.forEach(c => SR.updateLimbs(c));   // also hides the scene-level noodle limbs of characters not in the shot
  post.bokeh.enabled = dof > 0; if (dof > 0) { post.bokeh.uniforms.focus.value = dof; post.bokeh.uniforms.aperture.value = apt; }
  SR.RIM.dir.value.set(-0.6, 0.6, -0.4).normalize(); U.uTime.value = t; U.uRays.value = 0; camera.updateMatrixWorld(); if (SKYNOW === 'gold' || SKYNOW === 'dusk') { const p = W3.sunS.position.clone().project(camera); if (p.z < 1 && Math.abs(p.x) < 1.6 && Math.abs(p.y) < 1.6) { U.uRays.value = SKYNOW === 'gold' ? 0.9 : 0.6; U.uSun.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); } }
  post.render();
  og.drawImage(canvas, 0, 0);
  flash(t, EVN.impact, 0.3);
  if (t > 45.6) { og.fillStyle = `rgba(0,0,0,${0.8 * clamp((t - 45.6) / 1.0)})`; og.fillRect(0, 0, WW, HH); }
  captions(t);
  return out.toDataURL('image/jpeg', 0.92);
}
window.frame = frame; window.DUR = TL.dur; window.ready = true;
