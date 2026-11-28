// World for "Why 21 elephants crossed the Brooklyn Bridge" (New York, 1883-84). Original stylised bridge (not a survey model):
// two gothic stone towers, main cables, suspenders, the radiating diagonal stays, a raised promenade between two roadways,
// the river with ferries, 1880s skyline, plazas with stairs, a circus tent, gas lamps and instanced crowds.
// Coordinates: bridge along x (Manhattan = -x, Brooklyn = +x), deck top y=20, promenade +1, river y=0, towers at x=+-70.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tm, ctex } from '../chicago-v3/sets.js';
import { V, lerp, clamp } from './cast.js';
export { tm, ctex };
export const DECK = 20, PROM = 21, TX = 70, ANCH = 150, HALF = 8.5, TOP = 50;
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return `#${c.getHexString()}`; };
export function box(G, w, h, d, mat, x, y, z, o = {}) { const m = new THREE.Mesh(o.round ? new RoundedBoxGeometry(w, h, d, 2, o.round) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; m.castShadow = o.cast ?? true; m.receiveShadow = true; G.add(m); return m; }
const cableY = x => { const a = Math.abs(x); return a <= TX ? 22.5 + (TOP - 2 - 22.5) * (a / TX) ** 2 : 24 + (TOP - 2 - 24) * (1 - (a - TX) / (ANCH - TX)) ** 1.5; };
export const cableAt = cableY;
export const stairY = x => { const k = (Math.abs(x) - (ANCH + 63)) / 2; return k < 0 ? DECK : Math.max(0.6, DECK - 0.5 - k); };

function skyTex(stops, sun) { return ctex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
const SKY = {
  day: skyTex([[0, '#3a74c0'], [0.3, '#7fb0e0'], [0.46, '#d8e8f0'], [0.5, '#f2ecd8'], [0.56, '#a8b4c0'], [1, '#5a6a7a']]),
  gold: skyTex([[0, '#2c4f93'], [0.2, '#6a7ab8'], [0.36, '#e89a78'], [0.46, '#ffc070'], [0.5, '#ffe0a0'], [0.56, '#c88a60'], [1, '#5a4a52']]),
  dusk: skyTex([[0, '#141a46'], [0.25, '#3a3a86'], [0.4, '#a85a8a'], [0.47, '#f09a6a'], [0.5, '#ffc88a'], [0.56, '#5a4a6a'], [1, '#1a1a30']]),
  night: skyTex([[0, '#060a1e'], [0.3, '#101a46'], [0.46, '#27386e'], [0.5, '#4a5a90'], [0.56, '#1a2038'], [1, '#080a18']]),
};
export const FOG = { day: '#dfe6ea', gold: '#f0b48a', dusk: '#8a6a98', night: '#1a2448' };

export async function buildWorld(scene) {
  const G = new THREE.Group(); scene.add(G);
  const stoneT = ctex(512, 512, (g, w, h) => { g.fillStyle = '#c4b190'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { g.fillStyle = shade(['#c8b594', '#b8a584', '#d0bf9e', '#bba888'][(r * 7 + c * 3 + 40) % 4], 0.9 + rnd(r * 31 + c) * 0.18); g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } }, [1, 1]);
  stoneT.repeat.set(1 / 12, 1 / 12);
  const plankT = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = shade('#b99a72', 0.82 + rnd(i * 3) * 0.28); g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(40,24,10,0.45)'; g.fillRect(0, i * 32, w, 2); for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(40,24,10,0.12)'; g.fillRect(rnd(i + k) * w, i * 32 + 6, 80, 2); } } }, [60, 2]);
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
  for (const s of [-1, 1]) { box(G, 2 * (ANCH + 12), 0.22, 0.22, iron, 0, PROM + 1.0, s * 2.5); box(G, 2 * (ANCH + 12), 0.2, 0.2, iron, 0, PROM + 0.45, s * 2.5); }
  const railM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), iron, 2 * 160); { const M = new THREE.Matrix4(); let i = 0; for (const s of [-1, 1]) for (let k = 0; k < 160; k++) { M.makeTranslation(-ANCH - 6 + k * ((2 * ANCH + 12) / 159), PROM + 0.55, s * 2.5); railM.setMatrixAt(i++, M); } G.add(railM); }
  box(G, 2 * (ANCH + 12), 2.6, 0.5, steel, 0, DECK - 1.5, HALF); box(G, 2 * (ANCH + 12), 2.6, 0.5, steel, 0, DECK - 1.5, -HALF);
  const trussT = ctex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#34373e'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 6); g.lineTo(w, 6); g.moveTo(0, h - 6); g.lineTo(w, h - 6); g.stroke(); g.lineWidth = 4; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x + 64, h - 6); g.moveTo(x + 64, 6); g.lineTo(x, h - 6); g.stroke(); } }, [60, 1]);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * (ANCH + 12), 2.6), new THREE.MeshBasicMaterial({ map: trussT, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.position.set(0, DECK - 1.5, s * (HALF + 0.3)); G.add(m); }
  // anchorages (stone gate the deck passes through), end plazas with big stairs, land slabs
  for (const sx of [-1, 1]) { for (const z of [-12.5, 12.5]) box(G, 22, 36, 6, stone, sx * (ANCH + 14), 14, z); box(G, 22, 4, 31, granite, sx * (ANCH + 14), 32, 0); box(G, 24, 1.2, 33, granite, sx * (ANCH + 14), 34.6, 0);
    for (const s of [-1, 1]) box(G, 2.4, 7, 2.4, granite, sx * (ANCH + 2.5), DECK + 3.5, s * 4.7);
    box(G, 50, 1.0, 34, wood, sx * (ANCH + 37), DECK - 0.5, 0);
    for (let k = 0; k < 20; k++) { const hh = DECK - 0.5 - k + 0.4; box(G, 2.0, hh, 14, k % 2 ? granite : tm('#b6a890', { r: 0.85 }), sx * (ANCH + 63 + k * 2.0), hh / 2 - 0.4, 0, { cast: false });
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
  for (let x = -ANCH + 6; x <= ANCH - 6; x += 12) for (const s of [-1, 1]) { box(G, 0.12, 3.2, 0.12, iron, x, PROM + 1.6, s * 2.5, { cast: false }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), lampMat.clone()); b.position.set(x, PROM + 3.4, s * 2.5); G.add(b); lampBulbs.push(b); }
  /* ---- ferries & sailboats ---- */
  const ferries = []; const ferry = (col) => { const f = new THREE.Group(); box(f, 5, 1.6, 20, tm('#2a2a30'), 0, 0.8, 0); box(f, 5.4, 0.4, 20.4, tm('#c8352f'), 0, 1.7, 0); box(f, 4.2, 2.6, 12, tm(col), 0, 3.2, 0, { round: 0.2 }); box(f, 3.4, 1.4, 5, tm(col), 0, 5.4, -2, { round: 0.15 });
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 4, 14), tm('#1b1b1f')); st.position.set(0, 7.2, 3); f.add(st); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.5, 14), tm('#c8352f')); band.position.set(0, 8.6, 3); f.add(band);
      for (let k = 0; k < 8; k++) { const w = box(f, 4.3, 0.7, 0.9, tm('#ffe8a8', { e: '#ffb860', ei: 0.7 }), 0, 3.4, -5 + k * 1.45, { cast: false }); } const smoke = Array.from({ length: 8 }).map(() => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#d8d4cc', transparent: true, opacity: 0.5, depthWrite: false })); f.add(s); return s; }); f.userData.smoke = smoke; G.add(f); ferries.push(f); return f; };
  ferry('#f0e6d0'); ferry('#d9b46a'); ferry('#e8d8c0');
  /* ---- skyline ---- */
  const facade = (seed, wall) => ctex(256, 512, (g, w, h) => { g.fillStyle = wall; g.fillRect(0, 0, w, h); for (let y = 12; y < h - 10; y += 34) for (let x = 12; x < w - 20; x += 40) { const l = rnd(seed * 7 + y + x) > 0.55; g.fillStyle = '#e8dcc0'; g.fillRect(x - 3, y - 3, 30, 28); g.fillStyle = l ? '#f2b860' : '#33445a'; g.fillRect(x, y, 24, 22); } });
  const city = (x0, x1, z0, z1, n, seed, hmax) => { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, rnd(seed + i * 3)); let z = lerp(z0, z1, rnd(seed + i * 5)); if (Math.abs(z) < 28) z += Math.sign(z || 1) * 40; const w = 10 + rnd(seed + i) * 10, d = 10 + rnd(seed + i * 2) * 10, h = 10 + rnd(seed + i * 4) * hmax;
      const t = facade(seed + i, ['#9a7a5a', '#8a6a6a', '#b08a6a', '#7a8090', '#a86a5a', '#c0a880'][i % 6]); t.repeat.set(w / 12, h / 16); t.wrapS = t.wrapT = THREE.RepeatWrapping; box(G, w, h, d, tm('#fff', { map: t }), x, h / 2, z); box(G, w + 0.6, 0.8, d + 0.6, tm('#5a4a40'), x, h + 0.4, z); } };
  city(-330, -215, -160, 160, 46, 3, 26); city(215, 330, -150, 150, 40, 90, 18); city(-260, -200, 45, 150, 8, 400, 14); city(-260, -200, -150, -45, 8, 460, 14);
  const spire = (x, z, h) => { box(G, 9, h, 9, tm('#9a8e80'), x, h / 2, z); const c = new THREE.Mesh(new THREE.ConeGeometry(5.2, 22, 4), tm('#4a5a5a')); c.position.set(x, h + 11, z); c.rotation.y = Math.PI / 4; c.castShadow = true; G.add(c); };
  spire(-240, -40, 40); spire(240, 60, 30); spire(-262, 70, 52);
  /* ---- circus tent + wagon near the Brooklyn plaza ---- */
  const tentT = ctex(256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f4ead0' : '#b3262e'; g.fillRect(i * 16, 0, 16, h); } }, [1, 1]);
  const tent = new THREE.Group(); tent.position.set(ANCH + 118, 0.6, 38); G.add(tent); const cone = new THREE.Mesh(new THREE.ConeGeometry(14, 10, 16, 1, true), tm('#fff', { map: tentT, side: THREE.DoubleSide })); cone.position.y = 15; cone.castShadow = true; tent.add(cone);
  const wallM = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 10, 16, 1, true), tm('#fff', { map: tentT, side: THREE.DoubleSide })); wallM.position.y = 5; tent.add(wallM); box(tent, 0.3, 9, 0.3, tm('#e8dcc0'), 0, 24, 0); const flag = box(tent, 3.2, 1.8, 0.1, tm('#f2cf2c'), 1.6, 27.5, 0);
  /* ---- crowds (instanced stick-figure spectators) ---- */
  const crowd = (n, region, seed, tall = 1) => { const bodyG = new THREE.CylinderGeometry(0.2, 0.3, 1.0, 8), headG = new THREE.SphereGeometry(0.21, 10, 8), hatG = new THREE.CylinderGeometry(0.17, 0.26, 0.3, 8);
    const B = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n), Hd = new THREE.InstancedMesh(headG, tm('#f4f0ea'), n), Ht = new THREE.InstancedMesh(hatG, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n);
    const P = []; const col = new THREE.Color(); const pal = ['#8a3a3a', '#3a5a8a', '#4a6a4a', '#7a5a3a', '#5a4a6a', '#2e2e36', '#b08a5a', '#8a8a92'];
    for (let i = 0; i < n; i++) { let zz = lerp(region[2], region[3], rnd(seed + i * 5)); if (region[5] && Math.abs(zz) < region[5]) zz = Math.sign(zz || 1) * (region[5] + Math.abs(zz) * 0.5); P.push({ x: lerp(region[0], region[1], rnd(seed + i * 3)), y: region[4] ?? 0, z: zz, s: (0.85 + rnd(seed + i * 7) * 0.3) * tall, ph: rnd(seed + i * 11) * 6.28 });
      col.set(pal[i % pal.length]); B.setColorAt(i, col); col.set(pal[(i * 3 + 2) % pal.length]).multiplyScalar(0.7); Ht.setColorAt(i, col); }
    const grp = new THREE.Group(); grp.add(B, Hd, Ht); G.add(grp); const Mq = new THREE.Matrix4(), Qn = new THREE.Quaternion();
    grp.userData.update = (t, cheer = 0) => { P.forEach((p, i) => { const j = Math.abs(Math.sin(t * 5 + p.ph)) * 0.25 * cheer, s = p.s; Mq.compose(V(p.x, p.y + 0.5 * s + j, p.z), Qn, V(s, s, s)); B.setMatrixAt(i, Mq); Mq.compose(V(p.x, p.y + 1.18 * s + j, p.z), Qn, V(s, s, s)); Hd.setMatrixAt(i, Mq); Mq.compose(V(p.x, p.y + 1.45 * s + j, p.z), Qn, V(s, s, s)); Ht.setMatrixAt(i, Mq); });
      B.instanceMatrix.needsUpdate = Hd.instanceMatrix.needsUpdate = Ht.instanceMatrix.needsUpdate = true; if (B.instanceColor) B.instanceColor.needsUpdate = Ht.instanceColor.needsUpdate = true; }; return grp; };
  const crowds = { bankW: crowd(170, [-ANCH - 50, -ANCH - 28, -90, 90, 0.6, 20], 1), bankE: crowd(170, [ANCH + 28, ANCH + 50, -90, 90, 0.6, 20], 400), plazaW: crowd(50, [-ANCH - 58, -ANCH - 24, -6, 6, DECK + 0.0, 0], 900), plazaE: crowd(50, [ANCH + 24, ANCH + 58, -6, 6, DECK, 0], 1300),
    streetW: crowd(150, [-ANCH - 135, -ANCH - 105, -40, 40, 0.6, 9], 2000), streetE: crowd(150, [ANCH + 105, ANCH + 135, -40, 40, 0.6, 9], 2600) };
  /* ---- sky, sun, fog ---- */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: SKY.day })); G.add(sky);
  const sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, g => { const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.18, 'rgba(255,214,140,0.9)'); gr.addColorStop(0.5, 'rgba(255,170,90,0.25)'); gr.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false })); sunS.scale.set(260, 260, 1); sunS.position.set(560, 110, -560); G.add(sunS);
  const stars = new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 260 }).map((_, i) => V((rnd(i) - 0.5) * 1600, 160 + rnd(i * 3) * 500, (rnd(i * 5) - 0.5) * 1600))), new THREE.PointsMaterial({ color: '#fff', size: 3, fog: false })); G.add(stars);
  const state = { look: 'day', lamps: 0.3 };
  const update = (t, o = {}) => { Object.assign(state, o); const lk = state.look; sky.material.map = SKY[lk]; scene.fog.color.set(FOG[lk]); sunS.visible = lk === 'gold' || lk === 'dusk'; sunS.material.opacity = 1; stars.visible = lk === 'night' || lk === 'dusk';
    waterT.offset.set(t * 0.002, t * 0.003); lampBulbs.forEach(b => (b.material.emissiveIntensity = state.lamps)); stays.visible = true;
    ferries.forEach((f, i) => { const sp = 5 + i, z = ((((t * sp + i * 90) % 520) + 520) % 520) - 260, x = [-35, 40, 100][i] * (i === 1 ? 1 : 1) + (i === 0 ? -60 : 0); f.position.set(x, 0, i % 2 ? z : -z); f.rotation.y = i % 2 ? 0 : Math.PI;
      f.userData.smoke.forEach((s, k) => { const ph = ((t * 0.5 + k / 8) % 1); s.position.set(0, 9.5 + ph * 10, 3 - ph * 6); s.scale.setScalar(0.6 + ph * 2.6); s.material.opacity = (1 - ph) * 0.5; }); });
    Object.values(crowds).forEach(c => c.userData.update(t, state.cheer ?? 0)); };
  update(0);
  return { G, update, crowds, state, ferries, lampBulbs, susp, towers, water, plank: wood };
}
