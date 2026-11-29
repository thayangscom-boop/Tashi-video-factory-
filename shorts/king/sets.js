// World for "The spear and the shield" (a fable): a green valley with two castles on facing hills, the battlefield between them,
// instanced armies, royal tents, a village smithy with a glowing forge, mountains, flowers, cartoon clouds. Original designs.
// Coordinates: red kingdom west (-x), blue kingdom east (+x), battlefield centre (0,0,0), smithy at (0,0,95).
import * as THREE from 'three';
import { tm, ctex, box, inkAll, outlineInst, outline, INKRES } from '../brooklyn-elephants/sets.js';
import { V, lerp, clamp } from './cast.js';
export { tm, ctex, box, INKRES };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return `#${c.getHexString()}`; };
const skyTex = stops => ctex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const SKY = { day: skyTex([[0, '#2a64d0'], [0.25, '#4a8ae6'], [0.4, '#8cc4f4'], [0.48, '#d6ecfa'], [0.5, '#eef6fa'], [0.56, '#9ab88a'], [1, '#4a6a3a']]),
  gold: skyTex([[0, '#3466c0'], [0.22, '#6c98dc'], [0.36, '#c8b0c8'], [0.44, '#ffc890'], [0.5, '#ffe6b0'], [0.56, '#b8a060'], [1, '#4a4a2a']]),
  dusk: skyTex([[0, '#1a2a6a'], [0.25, '#4a3a8a'], [0.4, '#b05a8a'], [0.47, '#f09a6a'], [0.5, '#ffc88a'], [0.56, '#5a4a4a'], [1, '#1a1a20']]),
  night: skyTex([[0, '#0a1030'], [0.3, '#16246a'], [0.46, '#2a3c7e'], [0.5, '#4a5a9a'], [0.56, '#1a2a2a'], [1, '#080a10']]) };
export const FOG = { day: '#cfe6f6', gold: '#f2d0a0', dusk: '#9a6a8a', night: '#1c2650' };

/* ---------- props shared with main ---------- */
export function spear(len = 3.2) { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, len, 8), tm('#8a5a30')); sh.position.y = len / 2; g.add(sh);
  const bl = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 4), tm('#dfe6ee', { m: 0.8, r: 0.25 })); bl.scale.z = 0.35; bl.position.y = len + 0.27; g.add(bl); const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 10), tm('#e8b830', { m: 0.6, r: 0.3 })); ring.position.y = len - 0.02; g.add(ring);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
export function shield(r = 0.62, col = '#2a5aa8') { const g = new THREE.Group(); const t = ctex(256, 256, (c, w, h) => { c.fillStyle = col; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill(); c.fillStyle = '#e8d8a0'; for (let k = 0; k < 12; k++) { c.save(); c.translate(128, 128); c.rotate(k / 12 * Math.PI * 2); c.beginPath(); c.moveTo(-10, -30); c.lineTo(0, -70); c.lineTo(10, -30); c.fill(); c.restore(); } c.beginPath(); c.arc(128, 128, 30, 0, 7); c.fill(); });
  const face = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 32), [tm('#c8a030', { m: 0.5, r: 0.4 }), tm('#fff', { map: t }), tm('#5a3a20')]); face.rotation.x = Math.PI / 2; g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 32), tm('#e8b830', { m: 0.6, r: 0.3 })); rim.position.z = 0.02; g.add(rim); const boss = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), tm('#e8b830', { m: 0.6, r: 0.3 })); boss.position.z = 0.05; boss.scale.z = 0.6; g.add(boss);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }

export async function buildWorld(scene) {
  const G = new THREE.Group(); scene.add(G);
  const grassT = ctex(512, 512, (g, w, h) => { g.fillStyle = '#6fae4a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { g.strokeStyle = ['#5f9a3e', '#7fbe56', '#8acb5c', '#56903a'][i % 4]; g.lineWidth = 2; const x = rnd(i) * w, y = rnd(i * 3) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i * 5) - 0.5) * 6, y - 8 - rnd(i * 7) * 8); g.stroke(); } }, [80, 80]);
  const dirtT = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b8955e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = shade(['#a8854e', '#c8a56e', '#98754a'][i % 3], 1); g.beginPath(); g.arc(rnd(i) * w, rnd(i * 3) * h, 1 + rnd(i * 5) * 3, 0, 7); g.fill(); } }, [6, 60]);
  const stoneT = ctex(512, 512, (g, w, h) => { g.fillStyle = '#b8b0a0'; g.fillRect(0, 0, w, h); for (let r = 0; r < 12; r++) for (let c = -1; c < 7; c++) { g.fillStyle = shade(['#c8c0b0', '#b0a898', '#d0c8b8', '#a8a090'][(r * 7 + c * 3 + 40) % 4], 0.92 + rnd(r * 31 + c) * 0.14); g.fillRect(c * 80 + (r % 2) * 40 + 3, r * 43 + 3, 74, 37); } }, [2, 2]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), tm('#fff', { map: grassT, r: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; G.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 240), tm('#fff', { map: dirtT, r: 1 })); road.rotation.x = -Math.PI / 2; road.rotation.z = Math.PI / 2; road.position.y = 0.02; road.receiveShadow = true; G.add(road);
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(4, 100), tm('#fff', { map: dirtT, r: 1 })); lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.02, 50); lane.receiveShadow = true; G.add(lane);
  // rolling hills + mountains
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + rnd(i) * 0.3, d = 260 + rnd(i * 3) * 120; const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), tm(['#6aa84a', '#5f9a44', '#78b454'][i % 3], { r: 1 })); h.scale.set(90 + rnd(i * 5) * 60, 30 + rnd(i * 7) * 30, 70); h.position.set(Math.sin(a) * d, -8, Math.cos(a) * d); h.rotation.y = a; G.add(h); }
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.2, d = 620 + rnd(i * 11) * 120, hh = 120 + rnd(i * 13) * 120; const m = new THREE.Mesh(new THREE.ConeGeometry(110 + rnd(i) * 60, hh, 6), tm('#8a9ac0', { r: 1 })); m.position.set(Math.sin(a) * d, hh / 2 - 10, Math.cos(a) * d); G.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry((110 + rnd(i) * 60) * 0.32, hh * 0.32, 6), tm('#f4f6fa', { r: 1 })); cap.position.set(m.position.x, hh - 10 - hh * 0.16 + 0.5, m.position.z); G.add(cap); }
  // castles on the two hills
  const castle = (x, z, col, flagCol, ry) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; G.add(c); const st = tm('#fff', { map: stoneT, r: 0.9 });
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), tm('#6aa84a', { r: 1 })); hill.scale.set(60, 16, 50); hill.position.y = -4; c.add(hill);
    box(c, 34, 12, 26, st, 0, 15, 0); const mer = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 1.6, 1.4), st, 60); const M = new THREE.Matrix4(); let k = 0; for (let i = 0; i < 15; i++) for (const zz of [-13, 13]) { M.makeTranslation(-16.3 + i * 2.33, 21.8, zz); mer.setMatrixAt(k++, M); } for (let i = 0; i < 11; i++) for (const xx of [-17, 17]) { M.makeTranslation(xx, 21.8, -11 + i * 2.2); mer.setMatrixAt(k++, M); } mer.count = k; c.add(mer); outlineInst(mer, 1.2);
    for (const [tx, tz, r, h] of [[-17, -13, 4, 26], [17, -13, 4, 26], [-17, 13, 4, 24], [17, 13, 4, 24], [0, 0, 5.5, 36]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 18), st); t.position.set(tx, 9 + h / 2, tz); t.castShadow = true; c.add(t); const roof = new THREE.Mesh(new THREE.ConeGeometry(r * 1.3, r * 2.4, 18), tm(col)); roof.position.set(tx, 9 + h + r * 1.2, tz); roof.castShadow = true; c.add(roof);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 6, 6), tm('#e8dcc0')); pole.position.set(tx, 9 + h + r * 2.4 + 2.5, tz); c.add(pole); const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.6, 10, 2), tm(flagCol, { side: THREE.DoubleSide })); fl.position.set(tx + 2.2, 9 + h + r * 2.4 + 4.3, tz); fl.userData.noInk = true; fl.userData.base = fl.geometry.attributes.position.array.slice(); c.add(fl); (G.userData.flags ||= []).push(fl);
      for (let w = 0; w < 3; w++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), tm('#2a2430', { e: '#ffb050', ei: 0 })); win.position.set(tx, 14 + w * 6, tz + r + 0.02); c.add(win); (G.userData.wins ||= []).push(win); } }
    const gate = new THREE.Mesh(new THREE.PlaneGeometry(6, 8), tm('#4a2c1a')); gate.position.set(0, 13, 13.02); c.add(gate); return c; };
  const castR = castle(-170, -70, '#b02a2e', '#c8282a', 0.5), castB = castle(170, -70, '#2a5aa8', '#2a5ad0', -0.5);
  /* ---- the smithy ---- */
  const S = new THREE.Group(); S.position.set(0, 0, 95); G.add(S); const st = tm('#fff', { map: stoneT, r: 0.9 }), wood = tm('#8a5a34', { r: 0.85 });
  box(S, 10, 0.3, 7, tm('#9a8a78'), 0, 0.15, 0); box(S, 10, 4.2, 0.6, st, 0, 2.1, -3.2); box(S, 0.6, 4.2, 7, st, -4.8, 2.1, 0); box(S, 0.6, 4.2, 7, st, 4.8, 2.1, 0);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 6.8, 3.2, 4, 1), tm('#8a4a2a')); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.82); roof.position.set(0, 5.8, 0); roof.castShadow = true; S.add(roof);
  for (const x of [-4.4, 4.4]) box(S, 0.4, 4.4, 0.4, wood, x, 2.2, 3.2);
  box(S, 3.0, 1.6, 2.0, st, -2.6, 0.8, -1.9); const coals = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 1.5), tm('#ff7a20', { e: '#ff6010', ei: 2.2 })); coals.position.set(-2.6, 1.65, -1.9); S.add(coals); coals.userData.noInk = true;
  box(S, 1.6, 7, 1.6, st, -2.6, 4.6, -2.4); const glow = new THREE.PointLight('#ff9a40', 14, 12, 1.6); glow.position.set(-2.6, 2.6, -1.2); S.add(glow);
  // anvil on a stump
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.7, 14), wood); stump.position.set(0.6, 0.65, 0.4); stump.castShadow = true; S.add(stump);
  const anvil = new THREE.Group(); anvil.position.set(0.6, 1.0, 0.4); S.add(anvil); box(anvil, 0.9, 0.22, 0.34, tm('#4a5058', { m: 0.6, r: 0.4 }), 0, 0.3, 0); box(anvil, 0.42, 0.3, 0.26, tm('#4a5058', { m: 0.6, r: 0.4 }), 0, 0.08, 0); const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 10), tm('#4a5058', { m: 0.6, r: 0.4 })); horn.rotation.z = Math.PI / 2; horn.position.set(0.66, 0.32, 0); anvil.add(horn);
  // racks of spears and shields, barrels, water trough, the hanging sign
  for (let i = 0; i < 5; i++) { const sp = spear(2.6); sp.position.set(3.4 + i * 0.25, 0.3, -2.7); sp.rotation.z = -0.08; S.add(sp); } box(S, 1.8, 0.12, 0.2, wood, 3.9, 2.0, -2.75);
  for (let i = 0; i < 0; i++) { const sh = shield(0.5, ['#8a6a3a', '#7a7a80', '#6a4a2a'][i]); sh.position.set(-0.6 + i * 1.15, 3.25, -2.85); sh.scale.setScalar(0.8); S.add(sh); }
  for (const [x, z] of [[4.0, 1.6], [3.4, 2.4]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.9, 14), wood); b.position.set(x, 0.75, z); b.castShadow = true; S.add(b); }
  box(S, 1.6, 0.6, 0.7, wood, -3.6, 0.6, 1.8); const water = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.5), tm('#4a8ac8', { r: 0.2 })); water.position.set(-3.6, 0.88, 1.8); S.add(water);
  const signT = ctex(512, 200, (g, w, h) => { g.fillStyle = '#8a5a34'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a2a14'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = '#f4ead0'; g.font = 'bold 96px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SMITH', w / 2, 102); });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 0.08), [wood, wood, wood, wood, tm('#fff', { map: signT }), wood]); sign.position.set(4.6, 3.8, 4.0); S.add(sign); box(S, 1.6, 0.1, 0.1, wood, 4.2, 4.3, 3.6);
  // forge dressing: horseshoes and tongs on the wall, a shelf with helmets, bellows, a hanging lantern, plank floor
  box(S, 9.4, 0.06, 6.4, tm('#a8805a', { r: 0.9 }), 0, 0.33, 0, { cast: false }); for (let i = 0; i < 9; i++) box(S, 0.04, 0.07, 6.4, tm('#6a4a2c'), -4.2 + i * 1.05, 0.34, 0, { cast: false });
  for (let i = 0; i < 4; i++) { const hs = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 16, Math.PI * 1.4), tm('#5a6068', { m: 0.6, r: 0.4 })); hs.position.set(-0.9 + i * 0.62, 3.2 + (i % 2) * 0.12, -2.86); hs.rotation.z = -Math.PI * 0.2 + Math.PI; S.add(hs); }
  for (let i = 0; i < 2; i++) { const tg = new THREE.Group(); tg.position.set(1.9 + i * 0.45, 3.0, -2.86); tg.rotation.z = 0.12 - i * 0.24; S.add(tg); box(tg, 0.05, 1.0, 0.04, tm('#3a3f46', { m: 0.6 }), -0.05, 0, 0); box(tg, 0.05, 1.0, 0.04, tm('#3a3f46', { m: 0.6 }), 0.05, 0, 0); }
  box(S, 2.4, 0.1, 0.5, wood, -2.9, 3.9, -2.7); for (let i = 0; i < 3; i++) { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), tm('#9aa3ab', { m: 0.5, r: 0.4 })); hl.position.set(-3.6 + i * 0.7, 3.95, -2.7); S.add(hl); }
  { const bl = new THREE.Group(); bl.position.set(-0.9, 1.15, -2.0); bl.rotation.y = 0.5; S.add(bl); box(bl, 0.7, 0.3, 0.5, tm('#6a4024'), 0, 0, 0, { round: 0.08 }); const nz = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.5, 8), tm('#3a3f46')); nz.rotation.z = Math.PI / 2; nz.position.x = -0.55; bl.add(nz); box(S, 0.1, 0.85, 0.1, wood, -0.9, 0.72, -2.0); }
  { const ln = new THREE.Group(); ln.position.set(2.4, 3.5, 0.6); S.add(ln); box(ln, 0.03, 1.2, 0.03, tm('#2a2a2e'), 0, 0.75, 0, { cast: false }); box(ln, 0.3, 0.4, 0.3, tm('#ffd890', { e: '#ffb050', ei: 1.6 }), 0, 0, 0, { cast: false }); box(ln, 0.36, 0.06, 0.36, tm('#2a2a2e'), 0, 0.23, 0, { cast: false }); const pl = new THREE.PointLight('#ffc070', 5, 9, 1.6); ln.add(pl); }
  { const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.5, 12), wood); bk.position.set(2.0, 0.6, 2.3); bk.castShadow = true; S.add(bk); }
  // village cottages around the smithy
  for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3, d = 26 + rnd(i) * 10; const hx = Math.sin(a) * d * 1.6, hz = 95 + Math.cos(a) * d - 8; const hg = new THREE.Group(); hg.position.set(hx, 0, hz); hg.rotation.y = -a + Math.PI; G.add(hg);
    box(hg, 6, 3.4, 5, tm(['#e8dcc0', '#f0e2c8', '#e0d0b0'][i % 3]), 0, 1.7, 0); const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 4.9, 2.8, 4), tm(['#8a4a2a', '#6a5a3a', '#9a5a3a'][i % 3])); rf.rotation.y = Math.PI / 4; rf.scale.set(1.25, 1, 1.05); rf.position.y = 4.8; rf.castShadow = true; hg.add(rf);
    box(hg, 1.0, 1.8, 0.1, tm('#5a3a20'), 0, 0.9, 2.52); for (const sx of [-1.8, 1.8]) box(hg, 0.9, 0.8, 0.1, tm('#4a5a7a', { e: '#ffb050', ei: 0 }), sx, 2.0, 2.52); }
  // royal tents at each camp
  const tentT = (c) => ctex(256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f4ead0' : c; g.fillRect(i * 16, 0, 16, h); } });
  const tent = (x, z, c) => { const t = new THREE.Group(); t.position.set(x, 0, z); G.add(t); const cone = new THREE.Mesh(new THREE.ConeGeometry(5, 3.6, 16, 1, true), tm('#fff', { map: tentT(c), side: THREE.DoubleSide })); cone.position.y = 5.2; cone.castShadow = true; t.add(cone);
    const wl = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 3.4, 16, 1, true), tm('#fff', { map: tentT(c), side: THREE.DoubleSide })); wl.position.y = 1.7; t.add(wl); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3, 6), tm('#e8dcc0')); p.position.y = 8.2; t.add(p);
    const pn = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.2, 3), tm(c)); pn.rotation.z = -Math.PI / 2; pn.position.set(1.1, 9.2, 0); t.add(pn); return t; };
  const tentR = tent(-44, -14, '#b02a2e'), tentB = tent(44, -14, '#2a5aa8');
  // trees + flowers
  const trunkG = new THREE.CylinderGeometry(0.3, 0.45, 3, 8), crownG = new THREE.IcosahedronGeometry(2.4, 1); const NT = 70; const TR = new THREE.InstancedMesh(trunkG, tm('#7a5030'), NT), TC = new THREE.InstancedMesh(crownG, tm('#4f9a3a', { r: 0.9 }), NT); const M = new THREE.Matrix4(), col = new THREE.Color(); let n = 0;
  for (let i = 0; i < 300 && n < NT; i++) { const x = (rnd(i * 3) - 0.5) * 360, z = (rnd(i * 7) - 0.5) * 320; if (Math.abs(z) < 40 && Math.abs(x) < 120) continue; if (Math.hypot(x, z - 95) < 20) continue; const s = 0.8 + rnd(i) * 0.6; M.compose(V(x, 1.5 * s, z), new THREE.Quaternion(), V(s, s, s)); TR.setMatrixAt(n, M); M.compose(V(x, 4.2 * s, z), new THREE.Quaternion(), V(s, s * 1.1, s)); TC.setMatrixAt(n, M); col.set(['#4f9a3a', '#5aa844', '#3f8a34', '#6ab44a'][n % 4]); TC.setColorAt(n, col); n++; }
  TR.count = TC.count = n; TR.castShadow = TC.castShadow = true; G.add(TR, TC); outlineInst(TC, 1.3); outlineInst(TR, 1.2);
  const FL = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshStandardMaterial({ roughness: 0.8 }), 1400); for (let i = 0; i < 1400; i++) { const x = (rnd(i * 13) - 0.5) * 200, z = (rnd(i * 17) - 0.5) * 220; M.makeTranslation(x, 0.12, z); FL.setMatrixAt(i, M); col.set(['#ff5a5a', '#ffd23f', '#ffffff', '#7a9aff', '#ff9ad0'][i % 5]); FL.setColorAt(i, col); } G.add(FL);
  /* ---- the armies (instanced): red ranks with spears facing +x, blue ranks with round shields facing -x ---- */
  const army = (sign, colr, rows, cols) => { const n = rows * cols; const bodyG = new THREE.CapsuleGeometry(0.28, 0.5, 3, 8), headG = new THREE.SphereGeometry(0.25, 12, 8), helmG = new THREE.SphereGeometry(0.27, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    const B = new THREE.InstancedMesh(bodyG, tm(colr), n), H = new THREE.InstancedMesh(headG, tm('#f6f2ec'), n), Hm = new THREE.InstancedMesh(helmG, tm('#9aa3ab', { m: 0.5, r: 0.4 }), n);
    const W = sign < 0 ? new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 5), tm('#8a5a30'), n) : new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14), tm('#2a5aa8'), n);
    const grp = new THREE.Group(); grp.add(B, H, Hm, W); G.add(grp); [B, H, Hm].forEach(m => outlineInst(m, 1.0)); outlineInst(W, 0.9);
    const P = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) P.push({ r, c, j: rnd(r * 131 + c * 7 + (sign > 0 ? 999 : 0)) });
    const Mq = new THREE.Matrix4(), Q = new THREE.Quaternion(), Qw = new THREE.Quaternion();
    grp.userData.update = (front, t, march = 0, sit = 0) => { P.forEach((p, i) => { const x = sign * (front + p.r * 1.6 + (p.j - 0.5) * 0.4), z = (p.c - (cols - 1) / 2) * 1.3 + (p.j - 0.5) * 0.3; const bob = march * Math.abs(Math.sin(t * 7 + p.j * 6)) * 0.12, s = 0.9 + p.j * 0.2; const y0 = -sit * 0.35;
        Mq.compose(V(x, y0 + 0.55 * s + bob, z), Q, V(s, s, s)); B.setMatrixAt(i, Mq); Mq.compose(V(x, y0 + 1.25 * s + bob, z), Q, V(s, s, s)); H.setMatrixAt(i, Mq); Hm.setMatrixAt(i, Mq);
        if (sign < 0) { Mq.compose(V(x + 0.35, y0 + 1.3 * s + bob, z + 0.2), Q, V(1, 1, 1)); } else { Qw.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)); Mq.compose(V(x - 0.38, y0 + 0.75 * s + bob, z), Qw, V(1, 1, 1)); } W.setMatrixAt(i, Mq); });
      [B, H, Hm, W].forEach(m => (m.instanceMatrix.needsUpdate = true)); };
    return grp; };
  const armyR = army(-1, '#b02a2e', 14, 46), armyB = army(1, '#2a5aa8', 14, 46);
  /* ---- sky, clouds, sun, moon, stars ---- */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: SKY.day })); sky.userData.noInk = true; G.add(sky);
  const CC = { day: [[1, 1, 1], [0.95, 0.97, 1], [0.72, 0.8, 0.94]], gold: [[1, 0.95, 0.86], [1, 0.84, 0.7], [0.8, 0.6, 0.66]], dusk: [[1, 0.78, 0.66], [0.86, 0.56, 0.64], [0.42, 0.3, 0.5]], night: [[0.32, 0.38, 0.6], [0.24, 0.28, 0.48], [0.12, 0.14, 0.28]] };
  const cu = { top: { value: new THREE.Vector3(1, 1, 1) }, mid: { value: new THREE.Vector3(0.95, 0.97, 1) }, bot: { value: new THREE.Vector3(0.72, 0.8, 0.94) } };
  const cloudMat = new THREE.ShaderMaterial({ fog: false, uniforms: cu, vertexShader: 'varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top, mid, bot; varying vec3 vN; void main(){ float l = dot(normalize(vN), normalize(vec3(0.5, 0.35, 0.6))); vec3 c = l > 0.3 ? top : (l > -0.15 ? mid : bot); c = mix(c, bot * 0.95, smoothstep(0.2, -0.6, vN.y) * 0.5); gl_FragColor = vec4(c, 1.0); }' });
  const clouds = new THREE.Group(); G.add(clouds); let sd = 5; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; const ico = new THREE.IcosahedronGeometry(1, 3);
  for (let i = 0; i < 34; i++) { const g = new THREE.Group(), a = R() * Math.PI * 2, dist = 420 + R() * 380; g.position.set(Math.sin(a) * dist, 90 + R() * 170, Math.cos(a) * dist); const w = 44 + R() * 54, puffs = 8 + Math.floor(R() * 6);
    for (let k = 0; k < puffs; k++) { const u = R() * 2 - 1, r = w * (0.24 + R() * 0.2) * (1 - Math.abs(u) * 0.45); const m = new THREE.Mesh(ico, cloudMat); m.scale.set(r * 1.15, r, r); m.position.set(u * w, Math.max(0, r * 0.55 - Math.abs(u) * w * 0.12) + R() * r * 0.4, (R() - 0.5) * w * 0.35); m.userData.noInk = true; g.add(m); }
    const base = new THREE.Mesh(ico, cloudMat); base.scale.set(w * 1.15, w * 0.12, w * 0.32); base.userData.noInk = true; g.add(base); g.lookAt(0, g.position.y, 0); clouds.add(g); }
  const sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, g => { const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.2, 'rgba(255,220,150,0.9)'); gr.addColorStop(0.5, 'rgba(255,180,100,0.25)'); gr.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false })); sunS.scale.set(240, 240, 1); G.add(sunS);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, g => { const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.36, 'rgba(255,255,230,1)'); gr.addColorStop(0.4, 'rgba(200,220,255,0.35)'); gr.addColorStop(1, 'rgba(160,190,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(200,200,190,0.6)'; for (const [x, y, r] of [[110, 110, 12], [150, 140, 9], [120, 155, 7]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }), transparent: true, depthWrite: false, fog: false })); moon.scale.set(150, 150, 1); moon.position.set(-300, 330, -600); G.add(moon);
  const stars = new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 400 }).map((_, i) => V((rnd(i) - 0.5) * 2400, 200 + rnd(i * 3) * 700, (rnd(i * 5) - 0.5) * 2400))), new THREE.PointsMaterial({ color: '#fff', size: 3, fog: false })); G.add(stars);
  G.traverse(m => { if (m.isMesh && m.geometry && m.geometry.type === 'PlaneGeometry') m.userData.noInk = true; });
  inkAll(G, 1.4);
  const state = { look: 'day' };
  const update = (t, o = {}) => { Object.assign(state, o); const lk = state.look; sky.material.map = SKY[lk]; scene.fog.color.set(FOG[lk]); const cc = CC[lk]; cu.top.value.set(...cc[0]); cu.mid.value.set(...cc[1]); cu.bot.value.set(...cc[2]); clouds.rotation.y = t * 0.002;
    sunS.visible = lk === 'gold' || lk === 'dusk'; moon.visible = stars.visible = lk === 'night'; const night = lk === 'night' ? 1 : 0; glow.intensity = 14 + 4 * Math.sin(t * 13) + night * 10; coals.material.emissiveIntensity = 2.0 + 0.4 * Math.sin(t * 9);
    (G.userData.wins || []).forEach((w, i) => (w.material.emissiveIntensity = night * (rnd(i) > 0.4 ? 1.2 : 0)));
    (G.userData.flags || []).forEach((f, k) => { const p = f.geometry.attributes.position, b = f.userData.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3] + 2.2; p.setZ(i, Math.sin(x * 1.4 - t * 5 + k) * 0.35 * (x / 4.4)); } p.needsUpdate = true; }); };
  update(0);
  return { G, update, state, armyR, armyB, S, anvil, coals, glow, castR, castB, tentR, tentB, sunS, moon };
}
