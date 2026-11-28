// World for "Why 21 elephants crossed the Brooklyn Bridge" (New York, 1883-84). Original stylised bridge (not a survey model):
// two gothic stone towers, main cables, suspenders, the radiating diagonal stays, a raised promenade between two roadways,
// the river with ferries, 1880s skyline, plazas with stairs, a circus tent, gas lamps and instanced crowds.
// Coordinates: bridge along x (Manhattan = -x, Brooklyn = +x), deck top y=20, promenade +1, river y=0, towers at x=+-70.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { tm, ctex } from '../chicago-v3/sets.js';
import { V, lerp, clamp } from './cast.js';
export { tm, ctex };
export const DECK = 20, PROM = 21, TX = 70, ANCH = 150, HALF = 8.5, TOP = 50;
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return `#${c.getHexString()}`; };
export const INKRES = new THREE.Vector2(1080, 1920);
const INKC = new THREE.Color('#2a1612');
export const inkMat = (px) => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { res: { value: INKRES }, px: { value: px }, col: { value: INKC } },
  vertexShader: `uniform vec2 res; uniform float px; void main(){ vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec3 vn = normalize(normalMatrix * normal);
    vec2 d = (projectionMatrix * vec4(vn, 0.0)).xy; float L = length(d); d = L > 1e-5 ? d / L : vec2(0.0); c.xy += d * px * (res.y / 1000.0) * 2.0 / res * c.w; c.z += 0.0004 * c.w; gl_Position = c; }`,
  fragmentShader: `uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.0); }`, fog: false });
export const inkMatInst = (px) => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { res: { value: INKRES }, px: { value: px }, col: { value: INKC } },
  vertexShader: `uniform vec2 res; uniform float px; void main(){ vec4 lp = vec4(position, 1.0); vec3 nr = normal;
    #ifdef USE_INSTANCING
      lp = instanceMatrix * lp; nr = mat3(instanceMatrix) * nr;
    #endif
    vec4 c = projectionMatrix * modelViewMatrix * lp; vec3 vn = normalize(normalMatrix * nr); vec2 d = (projectionMatrix * vec4(vn, 0.0)).xy; float L = length(d); d = L > 1e-5 ? d / L : vec2(0.0); c.xy += d * px * (res.y / 1000.0) * 2.0 / res * c.w; c.z += 0.0004 * c.w; gl_Position = c; }`,
  fragmentShader: `uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.0); }`, fog: false });
/** outline for an InstancedMesh: a hull that shares its instance matrices */
export function outlineInst(im, px = 1.3) { const h = new THREE.InstancedMesh(im.geometry, inkMatInst(px), im.count); h.instanceMatrix = im.instanceMatrix; h.frustumCulled = false; h.userData.noInk = true; im.parent ? im.parent.add(h) : null; return h; }
const HULLS = new Map();
/** screen-space ink outline (same recipe as the engine's character line), on a smooth-normal copy so box corners stay closed */
export function outline(mesh, px = 1.6) { if (mesh.userData.inked) return; mesh.userData.inked = true; let g = HULLS.get(mesh.geometry);
  if (!g) { g = mesh.geometry.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); g = mergeVertices(g, 1e-3); g.computeVertexNormals(); HULLS.set(mesh.geometry, g); }
  const h = new THREE.Mesh(g, inkMat(px)); h.userData.noInk = true; h.raycast = () => {}; mesh.add(h); return h; }
export function inkAll(root, px = 1.6) { const list = []; root.traverse(m => { if (m.isMesh && !m.isInstancedMesh && !m.userData.noInk && !(m.material && (m.material.transparent || m.material.isShaderMaterial || m.material.isMeshBasicMaterial)) && m.geometry.attributes.position.count < 20000) list.push(m); }); list.forEach(m => outline(m, px)); }
/** wooden sign board with a coloured title band and flip-number tiles (in-world text, like the reference) */
export function makeSign(title, o = {}) { const g = new THREE.Group(); const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const W = o.w || 4.2, H = o.h || 2.6, cols = o.cols || ['#c8352f', '#2f7a6a'];
  const draw = (val) => { const c = cv.getContext('2d'); c.fillStyle = '#8a5a34'; c.fillRect(0, 0, 1024, 640); for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(60,30,12,${0.12 + (i % 3) * 0.05})`; c.fillRect(0, i * 54, 1024, 3); }
    c.strokeStyle = '#4a2a14'; c.lineWidth = 22; c.strokeRect(11, 11, 1002, 618); const words = title.split('|'); c.font = `${o.tsize || 92}px Georgia, serif`; c.textBaseline = 'middle'; c.textAlign = 'center';
    const tw = words.map(w => c.measureText(w).width + 50); const tot = tw.reduce((a, b) => a + b, 0); let x = 512 - tot / 2; words.forEach((w, i) => { c.fillStyle = cols[i % cols.length]; c.fillRect(x, 48, tw[i], 128); c.fillStyle = '#fff6e0'; c.font = `bold ${o.tsize || 92}px Georgia, serif`; c.fillText(w, x + tw[i] / 2, 116); x += tw[i]; });
    const sv = String(val); const tile = 150, gap = 18, tot2 = sv.length * tile + (sv.length - 1) * gap; x = 512 - tot2 / 2;
    for (const ch of sv) { c.fillStyle = '#1b1414'; c.fillRect(x - 6, 236, tile + 12, 330); c.fillStyle = '#f4ead0'; c.fillRect(x, 242, tile, 318); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x, 399, tile, 5);
      c.fillStyle = '#1b1414'; c.font = `bold ${o.nsize || 270}px Georgia, serif`; c.fillText(ch, x + tile / 2, 410); x += tile + gap; } tex.needsUpdate = true; };
  let cur = null; const set = v => { if (v !== cur) { cur = v; draw(v); } }; set(o.value ?? '0');
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.16), [tm('#6a4024'), tm('#6a4024'), tm('#6a4024'), tm('#6a4024'), tm('#fff', { map: tex, r: 0.8 }), tm('#6a4024')]); board.position.y = (o.leg || 1.6) + H / 2; board.castShadow = true; g.add(board);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, (o.leg || 1.6) + H + 0.3, 0.22), tm('#5a3820')); p.position.set(sx * (W / 2 - 0.3), ((o.leg || 1.6) + H + 0.3) / 2, -0.12); p.castShadow = true; g.add(p); }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, 0.18, 0.5), tm('#4a2a14')); roof.position.set(0, (o.leg || 1.6) + H + 0.12, 0); g.add(roof);
  return { g, set }; }
export function box(G, w, h, d, mat, x, y, z, o = {}) { const m = new THREE.Mesh(o.round ? new RoundedBoxGeometry(w, h, d, 2, o.round) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; m.castShadow = o.cast ?? true; m.receiveShadow = true; G.add(m); return m; }
const cableY = x => { const a = Math.abs(x); return a <= TX ? 22.5 + (TOP - 2 - 22.5) * (a / TX) ** 2 : 24 + (TOP - 2 - 24) * (1 - (a - TX) / (ANCH - TX)) ** 1.5; };
export const cableAt = cableY;
export const stairY = x => { const k = (Math.abs(x) - (ANCH + 63)) / 2; return k < 0 ? DECK : Math.max(0.6, DECK - 0.5 - k); };

function skyTex(stops, sun) { return ctex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
const SKY = {
  day: skyTex([[0, '#2a64d0'], [0.25, '#4a8ae6'], [0.4, '#8cc4f4'], [0.48, '#d6ecfa'], [0.5, '#eef6fa'], [0.56, '#a8c0d0'], [1, '#5a6a7a']]),
  gold: skyTex([[0, '#3466c0'], [0.22, '#6c98dc'], [0.36, '#b8b8d8'], [0.44, '#ffc890'], [0.5, '#ffe6b0'], [0.56, '#d89a70'], [1, '#5a4a52']]),
  dusk: skyTex([[0, '#141a46'], [0.25, '#3a3a86'], [0.4, '#a85a8a'], [0.47, '#f09a6a'], [0.5, '#ffc88a'], [0.56, '#5a4a6a'], [1, '#1a1a30']]),
  night: skyTex([[0, '#060a1e'], [0.3, '#101a46'], [0.46, '#27386e'], [0.5, '#4a5a90'], [0.56, '#1a2038'], [1, '#080a18']]),
};
export const FOG = { day: '#d8ecf8', gold: '#f6c89a', dusk: '#8a6a98', night: '#1a2448' };

export async function buildWorld(scene) {
  const G = new THREE.Group(); scene.add(G);
  const stoneT = ctex(512, 512, (g, w, h) => { g.fillStyle = '#c4b190'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { g.fillStyle = shade(['#c8b594', '#b8a584', '#d0bf9e', '#bba888'][(r * 7 + c * 3 + 40) % 4], 0.9 + rnd(r * 31 + c) * 0.18); g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } }, [1, 1]);
  stoneT.repeat.set(1 / 12, 1 / 12);
  const plankT = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = shade('#b99a72', 0.82 + rnd(i * 3) * 0.28); g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(40,24,10,0.45)'; g.fillRect(0, i * 32, w, 2); for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(40,24,10,0.12)'; g.fillRect(rnd(i + k) * w, i * 32 + 6, 80, 2); } for (let k = 0; k < 8; k++) { g.fillStyle = 'rgba(40,24,10,0.45)'; g.fillRect(k * 64 + 6, i * 32 + 8, 3, 3); g.fillRect(k * 64 + 6, i * 32 + 22, 3, 3); } } }, [60, 2]);
  const stone = tm('#fff', { map: stoneT, r: 0.9 }), granite = tm('#8e8a84', { r: 0.8 }), wood = tm('#fff', { map: plankT, r: 0.85 }), iron = tm('#2e3036', { m: 0.5, r: 0.5 }), steel = tm('#4c5058', { m: 0.6, r: 0.4 });

  /* ---- water ---- */
  const waterT = ctex(512, 512, (g, w, h) => { g.fillStyle = '#2a5f80'; g.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++) { g.strokeStyle = `rgba(255,255,255,${0.04 + rnd(i) * 0.1})`; g.lineWidth = 1 + rnd(i * 3) * 2; const x = rnd(i * 5) * w, y = rnd(i * 7) * h, l = 20 + rnd(i * 9) * 60; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); } }, [60, 60]);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), tm('#fff', { map: waterT, r: 0.25, m: 0.1 })); water.rotation.x = -Math.PI / 2; water.receiveShadow = true; G.add(water);
  /* ---- the two towers (extruded pointed-arch silhouette) ---- */
  const towerShape = () => { const s = new THREE.Shape(); const W = 13.5; s.moveTo(-W, 0); s.lineTo(W, 0); s.lineTo(W, 44); s.lineTo(W - 2, 44); s.lineTo(W - 2, 50); s.lineTo(W - 4, 50); s.lineTo(W - 4, 53); s.lineTo(-W + 4, 53); s.lineTo(-W + 4, 50); s.lineTo(-W + 2, 50); s.lineTo(-W + 2, 44); s.lineTo(-W, 44); s.lineTo(-W, 0);
    const arch = (cz, hw, y0, ys, ya) => { const h = new THREE.Path(); h.moveTo(cz - hw, y0); h.lineTo(cz + hw, y0); h.lineTo(cz + hw, ys); h.quadraticCurveTo(cz + hw, ys + (ya - ys) * 0.75, cz, ya); h.quadraticCurveTo(cz - hw, ys + (ya - ys) * 0.75, cz - hw, ys); h.lineTo(cz - hw, y0); return h; };
    s.holes.push(arch(-6.2, 3.5, 0, 30, 39), arch(6.2, 3.5, 0, 30, 39));
    const win = (cz) => arch(cz, 1.4, 41, 45, 48.5); s.holes.push(win(-6), win(6));
    const notch = new THREE.Path(); notch.moveTo(-2.1, DECK - 0.4); notch.lineTo(2.1, DECK - 0.4); notch.lineTo(2.1, DECK + 7); notch.quadraticCurveTo(2.1, DECK + 9.5, 0, DECK + 11); notch.quadraticCurveTo(-2.1, DECK + 9.5, -2.1, DECK + 7); notch.lineTo(-2.1, DECK - 0.4); s.holes.push(notch); return s; };
  const towerGeo = new THREE.ExtrudeGeometry(towerShape(), { depth: 12, bevelEnabled: false, curveSegments: 10 });
  const towers = [-1, 1].map(sx => { const m = new THREE.Mesh(towerGeo, stone); m.rotation.y = -Math.PI / 2; m.position.set(sx * TX + 6, -4, 0); m.castShadow = m.receiveShadow = true; G.add(m);
    const cap = box(G, 14, 1.2, 28, granite, sx * TX, TOP + 3.6, 0); const foot = box(G, 15, 4, 29, granite, sx * TX, -1, 0); for (const z of [-6, 6]) { const g1 = box(G, 11.4, 0.4, 0.4, tm('#ffd890', { e: '#ffb050', ei: 0.6 }), sx * TX, DECK + 27, z * 1.0, { cast: false }); }
    return m; });
  // deck passes the towers: planks + promenade
  box(G, 2 * (ANCH + 12), 0.8, HALF * 2, wood, 0, DECK - 0.4, 0); box(G, 2 * (ANCH + 12), 1.0, 2 * 2.5, wood, 0, DECK + 0.5 - 0.0, 0);
  const rail = tm('#8a6446', { r: 0.6 }); for (const s of [-1, 1]) { box(G, 2 * (ANCH + 12), 0.12, 0.12, rail, 0, PROM + 1.0, s * 2.5); box(G, 2 * (ANCH + 12), 0.08, 0.08, rail, 0, PROM + 0.5, s * 2.5); }
  const railM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 1.05, 0.08), rail, 2 * 160); { const M = new THREE.Matrix4(); let i = 0; for (const s of [-1, 1]) for (let k = 0; k < 160; k++) { M.makeTranslation(-ANCH - 6 + k * ((2 * ANCH + 12) / 159), PROM + 0.55, s * 2.5); railM.setMatrixAt(i++, M); } G.add(railM); }
  box(G, 2 * (ANCH + 12), 2.6, 0.5, steel, 0, DECK - 1.5, HALF); box(G, 2 * (ANCH + 12), 2.6, 0.5, steel, 0, DECK - 1.5, -HALF);
  const trussT = ctex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#34373e'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 6); g.lineTo(w, 6); g.moveTo(0, h - 6); g.lineTo(w, h - 6); g.stroke(); g.lineWidth = 4; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x + 64, h - 6); g.moveTo(x + 64, 6); g.lineTo(x, h - 6); g.stroke(); } }, [60, 1]);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * (ANCH + 12), 2.6), new THREE.MeshBasicMaterial({ map: trussT, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.position.set(0, DECK - 1.5, s * (HALF + 0.3)); G.add(m); }
  // anchorages (stone gate the deck passes through), end plazas with big stairs, land slabs
  for (const sx of [-1, 1]) { for (const z of [-12.5, 12.5]) box(G, 22, 36, 6, stone, sx * (ANCH + 14), 14, z); box(G, 22, 4, 31, granite, sx * (ANCH + 14), 32, 0); box(G, 24, 1.2, 33, granite, sx * (ANCH + 14), 34.6, 0);
    for (const s of [-1, 1]) box(G, 2.4, 7, 2.4, granite, sx * (ANCH + 2.5), DECK + 3.5, s * 4.7);
    box(G, 50, 1.0, 34, wood, sx * (ANCH + 37), DECK - 0.5, 0);
    for (const z of [-7.2, 7.2]) { const a = V(sx * (ANCH + 62), DECK + 1.0, z), b = V(sx * (ANCH + 102), 1.5, z); const d = b.clone().sub(a); const r = new THREE.Mesh(new THREE.BoxGeometry(d.length(), 0.14, 0.14), tm('#6a4a32')); r.position.copy(a.clone().add(b).multiplyScalar(0.5)); r.rotation.z = Math.atan2(d.y, d.x); r.castShadow = true; G.add(r);
      for (let k = 0; k <= 10; k++) { const p = a.clone().lerp(b, k / 10); box(G, 0.12, 1.0, 0.12, tm('#6a4a32'), p.x, p.y - 0.5, z, { cast: false }); } }
    for (let k = 0; k < 20; k++) { const hh = DECK - 0.5 - k + 0.4; box(G, 2.0, hh, 14, k % 2 ? tm('#cdb58e', { r: 0.85 }) : tm('#bea47c', { r: 0.85 }), sx * (ANCH + 63 + k * 2.0), hh / 2 - 0.4, 0, { cast: false });
      if (k % 4 === 0) for (const z of [-7.3, 7.3]) box(G, 2.0, 1.4, 0.5, iron, sx * (ANCH + 63 + k * 2.0), DECK - 0.3 - k, z, { cast: false }); }
    box(G, 360, 2, 700, tm('#8a8478', { r: 0.95 }), sx * (ANCH + 25 + 180), -0.4, 0); }
  /* ---- main cables, suspenders and the radiating stays ---- */
  const cablePts = (z) => { const pts = []; for (let x = -ANCH; x <= ANCH; x += 5) pts.push(V(x, cableY(x), z)); return new THREE.CatmullRomCurve3(pts); };
  for (const z of [-HALF + 0.3, HALF - 0.3]) { const m = new THREE.Mesh(new THREE.TubeGeometry(cablePts(z), 200, 0.42, 8, false), iron); m.castShadow = true; G.add(m); }
  const thin = []; const addThin = (a, b, r) => thin.push([a, b, r]);
  for (const z of [-HALF + 0.3, HALF - 0.3]) for (let x = -ANCH + 4; x < ANCH; x += 3) { if (Math.abs(Math.abs(x) - TX) < 3) continue; addThin(V(x, cableY(x), z), V(x, DECK + 1.0, z), 0.05); }
  for (const z of [-HALF + 0.3, HALF - 0.3]) for (const sx of [-1, 1]) for (let k = 1; k <= 22; k++) { const x = sx * TX + sx * k * 3.4 * (rnd(k) > 2 ? 1 : 1), x2 = sx * TX - sx * k * 3.2; addThin(V(sx * TX, TOP - 1.2, z * 0.98), V(x, DECK + 1.0, z), 0.04); addThin(V(sx * TX, TOP - 1.2, z * 0.98), V(x2, DECK + 1.0, z), 0.04); }
  const stays = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5), iron, thin.length); const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3();
  thin.forEach(([a, b, r], i) => { const d = b.clone().sub(a), L = d.length(); Q.setFromUnitVectors(V(0, 1, 0), d.normalize()); Sc.set(r, L, r); Mx.compose(a.clone().add(b).multiplyScalar(0.5), Q, Sc); stays.setMatrixAt(i, Mx); }); stays.castShadow = false; G.add(stays);
  const susp = stays;
  /* ---- gas lamps along the promenade ---- */
  const lampMat = tm('#fff6d8', { e: '#ffd890', ei: 0.4 }); const lampBulbs = [];
  for (let x = -ANCH + 6; x <= ANCH - 6; x += 12) for (const s of [-1, 1]) { box(G, 0.12, 3.2, 0.12, tm('#3a4a3a', { r: 0.5 }), x, PROM + 1.6, s * 2.5, { cast: false }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), lampMat.clone()); b.position.set(x, PROM + 3.4, s * 2.5); G.add(b); lampBulbs.push(b); }
  /* ---- promenade benches (instanced) ---- */
  { const xs = []; for (let x = -ANCH + 12; x <= ANCH - 12; x += 12) if (Math.abs(Math.abs(x) - TX) > 8) xs.push(x); const n = xs.length * 2; const seat = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 0.1, 0.5), tm('#9a6a3e'), n), back = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 0.45, 0.08), tm('#9a6a3e'), n), legs = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.45, 0.35), tm('#3a3a40'), n);
    const M = new THREE.Matrix4(); let i = 0; for (const x of xs) for (const s2 of [-1, 1]) { M.makeTranslation(x + 6, PROM + 0.48, s2 * 1.95); seat.setMatrixAt(i, M); M.makeTranslation(x + 6, PROM + 0.78, s2 * 2.2); back.setMatrixAt(i, M); M.makeTranslation(x + 6, PROM + 0.22, s2 * 1.95); legs.setMatrixAt(i++, M); }
    for (const im of [seat, back, legs]) { im.castShadow = true; G.add(im); outlineInst(im, 1.2); } }
  /* ---- flags on the tower tops ---- */
  const flagT = ctex(256, 160, (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f4ead0' : '#c8282a'; g.fillRect(0, i * h / 13, w, h / 13 + 1); } g.fillStyle = '#23336e'; g.fillRect(0, 0, w * 0.42, h * 7 / 13); g.fillStyle = '#f4ead0'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(9 + c * 17, 9 + r * 17, 3, 0, 7); g.fill(); } });
  const flags = []; for (const sx of [-1, 1]) for (const z of [-10, 10]) { box(G, 0.2, 9, 0.2, tm('#e8dcc0'), sx * TX, TOP + 9, z); const f = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.1, 16, 4), tm('#fff', { map: flagT, side: THREE.DoubleSide })); f.position.set(sx * TX + 2.6, TOP + 11.6, z); f.userData.noInk = true; f.userData.base = f.geometry.attributes.position.array.slice(); G.add(f); flags.push(f); }
  /* ---- bunting between the lamps (red / white / blue / gold pennants) ---- */
  { const tri = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.22, 0), new THREE.Vector2(0.22, 0), new THREE.Vector2(0, -0.5)])); const lamps = []; for (let x = -ANCH + 6; x <= ANCH - 6; x += 12) lamps.push(x);
    const n = (lamps.length - 1) * 2 * 9; const BM = new THREE.InstancedMesh(tri, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), n); const M = new THREE.Matrix4(), col = new THREE.Color(); let i = 0;
    for (const s2 of [-1, 1]) for (let k = 0; k < lamps.length - 1; k++) for (let j = 0; j < 9; j++) { const u = (j + 0.5) / 9, x = lerp(lamps[k], lamps[k + 1], u); M.makeTranslation(x, PROM + 3.15 - 0.7 * Math.sin(Math.PI * u), s2 * 2.5); BM.setMatrixAt(i, M); col.set(['#d8322a', '#f4ead0', '#2a5aa8', '#f2c22c'][(i + k) % 4]); BM.setColorAt(i++, col); }
    G.add(BM); }
  /* ---- names over the gates ---- */
  for (const sx of [-1, 1]) { const nt = ctex(1024, 128, (g, w, h) => { g.fillStyle = '#d9c6a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a3020'; g.font = 'bold 62px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NEW YORK AND BROOKLYN BRIDGE', w / 2, h / 2 + 4); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(17, 2.1), tm('#fff', { map: nt })); p.position.set(sx * (ANCH + 2.95), 32, 0); p.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; p.userData.noInk = true; G.add(p); }
  /* ---- ferries & sailboats ---- */
  const ferries = []; const ferry = (col) => { const f = new THREE.Group(); box(f, 5, 1.6, 20, tm('#2a2a30'), 0, 0.8, 0); box(f, 5.4, 0.4, 20.4, tm('#c8352f'), 0, 1.7, 0); box(f, 4.2, 2.6, 12, tm(col), 0, 3.2, 0, { round: 0.2 }); box(f, 3.4, 1.4, 5, tm(col), 0, 5.4, -2, { round: 0.15 });
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 4, 14), tm('#1b1b1f')); st.position.set(0, 7.2, 3); f.add(st); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.5, 14), tm('#c8352f')); band.position.set(0, 8.6, 3); f.add(band);
      for (let k = 0; k < 8; k++) { const w = box(f, 4.3, 0.7, 0.9, tm('#ffe8a8', { e: '#ffb860', ei: 0.7 }), 0, 3.4, -5 + k * 1.45, { cast: false }); } const smoke = Array.from({ length: 8 }).map(() => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#d8d4cc', transparent: true, opacity: 0.5, depthWrite: false })); f.add(s); return s; }); f.userData.smoke = smoke; G.add(f); ferries.push(f); return f; };
  ferry('#f0e6d0'); ferry('#d9b46a'); ferry('#e8d8c0');
  /* ---- skyline ---- */
  const facade = (seed, wall) => ctex(256, 512, (g, w, h) => { g.fillStyle = wall; g.fillRect(0, 0, w, h); for (let y = 12; y < h - 10; y += 34) for (let x = 12; x < w - 20; x += 40) { const l = rnd(seed * 7 + y + x) > 0.55; g.fillStyle = '#e8dcc0'; g.fillRect(x - 3, y - 3, 30, 28); g.fillStyle = l ? '#f2b860' : '#33445a'; g.fillRect(x, y, 24, 22); } });
  const city = (x0, x1, z0, z1, n, seed, hmax) => { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, rnd(seed + i * 3)); let z = lerp(z0, z1, rnd(seed + i * 5)); if (Math.abs(z) < 28 && Math.abs(x) < 300) z += Math.sign(z || 1) * 40; const w = 10 + rnd(seed + i) * 10, d = 10 + rnd(seed + i * 2) * 10, h = 10 + rnd(seed + i * 4) * hmax;
      const t = facade(seed + i, ['#9a7a5a', '#8a6a6a', '#b08a6a', '#7a8090', '#a86a5a', '#c0a880'][i % 6]); t.repeat.set(w / 12, h / 16); t.wrapS = t.wrapT = THREE.RepeatWrapping; box(G, w, h, d, tm('#fff', { map: t }), x, h / 2, z); box(G, w + 0.6, 0.8, d + 0.6, tm('#5a4a40'), x, h + 0.4, z);
      if (rnd(seed + i * 13) > 0.45) for (let c = 0; c < 2; c++) box(G, 0.9, 2.2, 0.9, tm('#8a4a3a'), x + (c ? 0.3 : -0.3) * w, h + 1.9, z + (rnd(i + c) - 0.5) * d * 0.6);
      if (rnd(seed + i * 17) > 0.6) { const tk = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.4, 14), tm('#8a6a4a')); tk.position.set(x, h + 3.6, z); tk.castShadow = true; G.add(tk); const cn = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.2, 14), tm('#5a4a40')); cn.position.set(x, h + 5.4, z); G.add(cn); for (const q of [[-0.9, -0.9], [0.9, 0.9], [-0.9, 0.9], [0.9, -0.9]]) box(G, 0.15, 2.4, 0.15, tm('#4a3a2a'), x + q[0], h + 1.6, z + q[1], { cast: false }); } } };
  city(-330, -215, -160, 160, 46, 3, 26); city(215, 330, -150, 150, 40, 90, 18); city(-260, -200, 45, 150, 8, 400, 14); city(-260, -200, -150, -45, 8, 460, 14);
  const spire = (x, z, h) => { box(G, 9, h, 9, tm('#9a8e80'), x, h / 2, z); const c = new THREE.Mesh(new THREE.ConeGeometry(5.2, 22, 4), tm('#4a5a5a')); c.position.set(x, h + 11, z); c.rotation.y = Math.PI / 4; c.castShadow = true; G.add(c); };
  spire(-240, -40, 40); spire(240, 60, 30); spire(-262, 70, 52);
  /* ---- circus tent + wagon near the Brooklyn plaza ---- */
  const tentT = ctex(256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f4ead0' : '#b3262e'; g.fillRect(i * 16, 0, 16, h); } }, [1, 1]);
  const tent = new THREE.Group(); tent.position.set(ANCH + 118, 0.6, 38); G.add(tent); const cone = new THREE.Mesh(new THREE.ConeGeometry(14, 10, 16, 1, true), tm('#fff', { map: tentT, side: THREE.DoubleSide })); cone.position.y = 15; cone.castShadow = true; tent.add(cone);
  const wallM = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 10, 16, 1, true), tm('#fff', { map: tentT, side: THREE.DoubleSide })); wallM.position.y = 5; tent.add(wallM); box(tent, 0.3, 9, 0.3, tm('#e8dcc0'), 0, 24, 0); const flag = box(tent, 3.2, 1.8, 0.1, tm('#f2cf2c'), 1.6, 27.5, 0);
  /* ---- crowds (instanced stick-figure spectators) ---- */
  const crowd = (n, region, seed, tall = 1) => { const bodyG = new THREE.CapsuleGeometry(0.26, 0.5, 4, 10), headG = new THREE.SphereGeometry(0.24, 14, 10), hatG = new THREE.CylinderGeometry(0.16, 0.18, 0.3, 10);
    const B = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n), Hd = new THREE.InstancedMesh(headG, tm('#f4f0ea'), n), Ht = new THREE.InstancedMesh(hatG, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n);
    const P = []; const col = new THREE.Color(); const pal = ['#8a3a3a', '#3a5a8a', '#4a6a4a', '#7a5a3a', '#5a4a6a', '#2e2e36', '#b08a5a', '#8a8a92'];
    for (let i = 0; i < n; i++) { let zz = lerp(region[2], region[3], rnd(seed + i * 5)); if (region[5] && Math.abs(zz) < region[5]) zz = Math.sign(zz || 1) * (region[5] + Math.abs(zz) * 0.5); P.push({ x: lerp(region[0], region[1], rnd(seed + i * 3)), y: region[4] ?? 0, z: zz, s: (0.85 + rnd(seed + i * 7) * 0.3) * tall, ph: rnd(seed + i * 11) * 6.28 });
      col.set(pal[i % pal.length]); B.setColorAt(i, col); col.set(pal[(i * 3 + 2) % pal.length]).multiplyScalar(0.7); Ht.setColorAt(i, col); }
    const grp = new THREE.Group(); grp.add(B, Hd, Ht); G.add(grp); outlineInst(B, 1.2); outlineInst(Hd, 1.2); outlineInst(Ht, 1.2); const Mq = new THREE.Matrix4(), Qn = new THREE.Quaternion();
    grp.userData.update = (t, cheer = 0) => { P.forEach((p, i) => { const j = Math.abs(Math.sin(t * 5 + p.ph)) * 0.25 * cheer, s = p.s; Mq.compose(V(p.x, p.y + 0.5 * s + j, p.z), Qn, V(s, s, s)); B.setMatrixAt(i, Mq); Mq.compose(V(p.x, p.y + 1.22 * s + j, p.z), Qn, V(s, s, s)); Hd.setMatrixAt(i, Mq); Mq.compose(V(p.x, p.y + 1.5 * s + j, p.z), Qn, V(s, s, s)); Ht.setMatrixAt(i, Mq); });
      B.instanceMatrix.needsUpdate = Hd.instanceMatrix.needsUpdate = Ht.instanceMatrix.needsUpdate = true; if (B.instanceColor) B.instanceColor.needsUpdate = Ht.instanceColor.needsUpdate = true; }; return grp; };
  const crowds = { bankW: crowd(170, [-ANCH - 50, -ANCH - 28, -90, 90, 0.6, 20], 1), bankE: crowd(170, [ANCH + 28, ANCH + 50, -90, 90, 0.6, 20], 400), plazaW: crowd(50, [-ANCH - 58, -ANCH - 24, -6, 6, DECK + 0.0, 0], 900), plazaE: crowd(50, [ANCH + 24, ANCH + 58, -6, 6, DECK, 0], 1300),
    streetW: crowd(150, [-ANCH - 135, -ANCH - 105, -40, 40, 0.6, 9], 2000), streetE: crowd(150, [ANCH + 105, ANCH + 135, -40, 40, 0.6, 9], 2600) };
  /* ---- sky, sun, fog ---- */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: SKY.day })); G.add(sky);
  const sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, g => { const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.18, 'rgba(255,214,140,0.9)'); gr.addColorStop(0.5, 'rgba(255,170,90,0.25)'); gr.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false })); sunS.scale.set(260, 260, 1); sunS.position.set(560, 110, -560); G.add(sunS);
  const stars = new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 260 }).map((_, i) => V((rnd(i) - 0.5) * 1600, 160 + rnd(i * 3) * 500, (rnd(i * 5) - 0.5) * 1600))), new THREE.PointsMaterial({ color: '#fff', size: 3, fog: false })); G.add(stars);
  /* ---- flat cartoon clouds (engine world.js recipe), recoloured per look ---- */
  const CC = { day: [[1, 1, 1], [0.95, 0.97, 1], [0.72, 0.8, 0.94]], gold: [[1, 0.95, 0.86], [1, 0.84, 0.7], [0.8, 0.6, 0.66]], dusk: [[1, 0.78, 0.66], [0.86, 0.56, 0.64], [0.42, 0.3, 0.5]], night: [[0.3, 0.36, 0.56], [0.22, 0.26, 0.44], [0.12, 0.14, 0.26]] };
  const cu = { top: { value: new THREE.Vector3(1, 1, 1) }, mid: { value: new THREE.Vector3(0.95, 0.97, 1) }, bot: { value: new THREE.Vector3(0.72, 0.8, 0.94) } };
  const cloudMat = new THREE.ShaderMaterial({ fog: false, uniforms: cu, vertexShader: 'varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top, mid, bot; varying vec3 vN; void main(){ float l = dot(normalize(vN), normalize(vec3(0.5, 0.35, 0.6))); vec3 c = l > 0.3 ? top : (l > -0.15 ? mid : bot); c = mix(c, bot * 0.95, smoothstep(0.2, -0.6, vN.y) * 0.5); gl_FragColor = vec4(c, 1.0); }' });
  const clouds = new THREE.Group(); G.add(clouds); let sd = 7; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; const ico = new THREE.IcosahedronGeometry(1, 3);
  for (let i = 0; i < 30; i++) { const g = new THREE.Group(), a = R() * Math.PI * 2, dist = 380 + R() * 360; g.position.set(Math.sin(a) * dist, 70 + R() * 150, Math.cos(a) * dist); const w = 40 + R() * 50, puffs = 8 + Math.floor(R() * 6);
    for (let k = 0; k < puffs; k++) { const u = R() * 2 - 1, r = w * (0.24 + R() * 0.2) * (1 - Math.abs(u) * 0.45); const m = new THREE.Mesh(ico, cloudMat); m.scale.set(r * 1.15, r, r); m.position.set(u * w, Math.max(0, r * 0.55 - Math.abs(u) * w * 0.12) + R() * r * 0.4, (R() - 0.5) * w * 0.35); m.userData.noInk = true; g.add(m); }
    const base = new THREE.Mesh(ico, cloudMat); base.scale.set(w * 1.15, w * 0.12, w * 0.32); base.userData.noInk = true; g.add(base); g.lookAt(0, g.position.y, 0); clouds.add(g); }
  inkAll(G, 1.5);
  const state = { look: 'day', lamps: 0.3 };
  const update = (t, o = {}) => { Object.assign(state, o); const lk = state.look; const cc = CC[lk]; cu.top.value.set(...cc[0]); cu.mid.value.set(...cc[1]); cu.bot.value.set(...cc[2]); clouds.rotation.y = t * 0.002; flags.forEach((f, k) => { const p = f.geometry.attributes.position, b = f.userData.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3] + 2.5; p.setZ(i, Math.sin(x * 1.6 - t * 6 + k) * 0.25 * (x / 5)); } p.needsUpdate = true; }); sky.material.map = SKY[lk]; scene.fog.color.set(FOG[lk]); sunS.visible = lk === 'gold' || lk === 'dusk'; sunS.material.opacity = 1; stars.visible = lk === 'night' || lk === 'dusk';
    waterT.offset.set(t * 0.002, t * 0.003); lampBulbs.forEach(b => (b.material.emissiveIntensity = state.lamps)); stays.visible = true;
    ferries.forEach((f, i) => { const sp = 5 + i, z = ((((t * sp + i * 90) % 520) + 520) % 520) - 260, x = [-35, 40, 100][i] * (i === 1 ? 1 : 1) + (i === 0 ? -60 : 0); f.position.set(x, 0, i % 2 ? z : -z); f.rotation.y = i % 2 ? 0 : Math.PI;
      f.userData.smoke.forEach((s, k) => { const ph = ((t * 0.5 + k / 8) % 1); s.position.set(0, 9.5 + ph * 10, 3 - ph * 6); s.scale.setScalar(0.6 + ph * 2.6); s.material.opacity = (1 - ph) * 0.5; }); });
    Object.values(crowds).forEach(c => c.userData.update(t, state.cheer ?? 0)); };
  update(0);
  return { G, update, crowds, state, ferries, lampBulbs, susp, towers, water, plank: wood, sunS, clouds };
}
