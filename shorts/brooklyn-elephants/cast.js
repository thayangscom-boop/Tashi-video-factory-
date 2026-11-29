// Cast for "Why 21 elephants crossed the Brooklyn Bridge" (1883-84). V3 white-headed style.
// Reuses the pose library + expression drawings of the locked chicago-v3 project (read-only import);
// the cast, 1930 wardrobe and hats here are new and original.
import * as THREE from 'three';
import { ALLFACES, poses, V, clamp, eio, seg, lerp, yawTo } from '../chicago-v3/cast.js';
import { withStache } from '../v3-test/v3faces.js';
export { poses, V, clamp, eio, seg, lerp, yawTo };

const K = '#1b1414';
const ln = (g, pts, w = 14) => { g.strokeStyle = K; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const lashes = g => { for (const d of [-1, 1]) ln(g, [[d * 96 + d * 24, -50], [d * 96 + d * 40, -64]], 8); };   // small lash flick: reads as a woman's face at phone size
const lips = g => { g.fillStyle = '#c8384a'; g.beginPath(); g.ellipse(0, 108, 16, 7, 0, 0, 7); g.fill(); };
const EXTRA = {
  talk: g => { for (const d of [-1, 1]) { g.fillStyle = K; g.beginPath(); g.ellipse(d * 96, -20, 28, 36, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(d * 96 + 10, -34, 8, 0, 7); g.fill(); }
    for (const d of [-1, 1]) ln(g, [[d * 54, -110], [d * 96, -122], [d * 138, -112]], 13); g.fillStyle = '#5a1414'; g.strokeStyle = K; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 108, 26, 20, 0, 0, 7); g.fill(); g.stroke(); },
  idea: g => { for (const d of [-1, 1]) { g.fillStyle = '#fff'; g.strokeStyle = K; g.lineWidth = 11; g.beginPath(); g.ellipse(d * 96, -24, 46, 54, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(d * 96, -30, 17, 0, 7); g.fill(); }
    for (const d of [-1, 1]) ln(g, [[d * 54, -122], [d * 96, -140], [d * 138, -126]], 13); ln(g, [[-50, 92], [0, 128], [50, 92]], 14); },
  focused: g => { for (const d of [-1, 1]) { g.fillStyle = K; g.beginPath(); g.ellipse(d * 96, -10, 24, 22, 0, 0, 7); g.fill(); } for (const d of [-1, 1]) ln(g, [[d * 54, -84], [d * 96, -96], [d * 138, -92]], 13); ln(g, [[-22, 106], [22, 104]], 12); },
};

export async function makeCast(SR) {
  const base = { headCol: '#ffffff', headR: 0.3, bodyW: 0.82, headInk: 0.004, headInkClean: true, capBack: false, inkPx: 4.5, headLift: 0.78, headFwd: 0.55, flatHead: true, bodyInk: 0.02, headShape: 'rround',
    roundBottom: true, limbK: 0.6, head: 'ball', face: () => {}, rick: true, shoe: '#111', sole: '#111', armCol: '#3a2418', legCol: '#2b2230', shoeCol: '#3a2b26', flatCloth: true, noodle: true, mitten: true };
  const ink = new THREE.MeshBasicMaterial({ color: '#2a1612', side: THREE.BackSide });
  const T = c => SR.toon(c, { rim: 0.4 });
  const hatAdd = (c, parts) => { const r = 0.3, g = new THREE.Group(); parts(g, r); const ms = []; g.traverse(m => { if (m.isMesh) ms.push(m); }); ms.forEach(m => { m.castShadow = true; if (!m.userData.noInk) { const h = new THREE.Mesh(m.geometry, ink); h.scale.setScalar(1.06); m.add(h); } }); c.head.add(g); return g; };
  const HATS = {
    top: col => (g, r) => { const br = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.12, r * 1.12, 0.018, 28), T(col)); br.position.y = r * 0.74; const cr = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.68, r * 0.64, r * 1.05, 28), T(col)); cr.position.y = r * 1.27; const bd = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.655, r * 0.655, r * 0.2, 28), T('#7a2a22')); bd.position.y = r * 0.86; g.add(br, cr, bd); g.rotation.x = -0.12; },
    bonnet: col => (g, r) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), T(col)); b.rotation.x = -0.55; b.position.set(0, r * 0.12, -r * 0.1); g.add(b);
      const rib = new THREE.Mesh(new THREE.TorusGeometry(r * 0.12, r * 0.05, 6, 12), T('#c84a6a')); rib.position.set(r * 0.8, -r * 0.35, r * 0.3); g.add(rib); },
    fedora: col => (g, r) => { const br = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.18, r * 1.18, 0.016, 32), T(col)); br.position.y = r * 0.72; br.rotation.x = -0.05;
      const cr = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.74, r * 0.62, 28), T(col)); cr.position.y = r * 1.04; const dent = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), T(col)); dent.scale.set(1.2, 0.35, 0.9); dent.position.y = r * 1.33;
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.745, r * 0.745, r * 0.15, 28), T('#1b1b1f')); bd.position.y = r * 0.83; g.add(br, cr, dent, bd); g.rotation.set(-0.12, 0, 0.06); },
    cloche: col => (g, r) => { const d = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), T(col)); d.position.y = r * 0.4; d.scale.y = 0.9;
      const br = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.2, r * 0.18, 28, 1, true), T(col)); br.material.side = THREE.DoubleSide; br.position.y = r * 0.36;
      const bd = new THREE.Mesh(new THREE.TorusGeometry(r * 1.0, r * 0.06, 6, 28), T('#2a2a3a')); bd.rotation.x = Math.PI / 2; bd.position.y = r * 0.52;
      const fl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 10, 8), T('#f0d0dc')); fl.position.set(r * 0.78, r * 0.62, r * 0.45); g.add(d, br, bd, fl); g.rotation.x = -0.12; },
    flat: col => (g, r) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r * 0.98, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.35), T(col)); c.scale.y = 0.7; c.position.y = r * 0.42; const v = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.014, 20, 1, false, -Math.PI / 2, Math.PI), T(col)); v.position.set(0, r * 0.52, r * 0.5); v.rotation.x = 0.15; g.add(c, v); },
    bob: col => (g, r) => { const h = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), T(col)); h.rotation.x = -0.35; h.position.set(0, r * 0.05, -r * 0.06); g.add(h);
      for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(r * 0.36, 14, 10), T(col)); c.scale.set(0.7, 1.1, 0.9); c.position.set(s * r * 0.86, -r * 0.25, -r * 0.1); g.add(c); } },
    headset: col => (g, r) => { const band = new THREE.Mesh(new THREE.TorusGeometry(r * 1.04, r * 0.05, 6, 24, Math.PI), T('#2a2a30')); band.rotation.z = 0; band.position.y = r * 0.05; band.rotation.y = Math.PI / 2; g.add(band);
      for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, r * 0.12, 14), T('#1b1b1f')); ear.rotation.z = Math.PI / 2; ear.position.set(s * r * 1.02, 0, 0); g.add(ear); }
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.03, r * 0.03, r * 0.9, 6), T('#2a2a30')); arm.rotation.x = Math.PI / 2.4; arm.position.set(r * 0.62, -r * 0.42, r * 0.5); g.add(arm);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(r * 0.14, r * 0.28, 12, 1, true), T('#1b1b1f')); horn.rotation.x = -Math.PI / 2; horn.position.set(r * 0.32, -r * 0.62, r * 0.95); g.add(horn);
      const hair = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), T(col)); hair.rotation.x = -0.35; hair.position.set(0, r * 0.03, -r * 0.06); g.add(hair); },
    bowler: col => (g, r) => { const br = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.016, 28), T(col)); br.position.y = r * 0.7; const d = new THREE.Mesh(new THREE.SphereGeometry(r * 0.74, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), T(col)); d.position.y = r * 0.7; g.add(br, d); g.rotation.x = -0.1; },
    newsboy: col => (g, r) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r * 1.02, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.38), T(col)); c.scale.set(1.08, 0.72, 1.08); c.position.y = r * 0.38; const v = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.014, 20, 1, false, -Math.PI / 2, Math.PI), T('#3a3a3a')); v.position.set(0, r * 0.5, r * 0.5); v.rotation.x = 0.18; const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.08, 8, 6), T(col)); b.position.y = r * 1.12; g.add(c, v, b); },
  };
  const mk = (id, o, hat, scale, x = {}) => { const c = SR.build({ ...base, ...o }); c.id = id; c.root.scale.setScalar(scale); c.root.rotation.order = 'YXZ'; c.phase = (id.length * 0.37 + scale) % 2; c.stache = !!x.stache; c.fem = !!x.fem; if (hat) c.hat = hatAdd(c, HATS[hat[0]](hat[1])); return c; };
  const C = {
    barnum: mk('barnum', { jacket: '#8a1f2e', jacket2: '#5e1420', style: 'tunic', details: ['bow', 'vestBtn', 'hanky'], tieCol: '#f2cf2c', hankyCol: '#ffffff', pattern: ['vest', '#e8dcc0'], bodyW: 0.9 }, ['top', '#1d1a22'], 0.86, { stache: false }),
    eng: mk('eng', { jacket: '#2f3e46', jacket2: '#1f2a30', style: 'coat', details: ['tie', 'buttons'], tieCol: '#c9a227', btn: '#c9a227', glasses: true }, ['bowler', '#3a3028'], 0.83, { stache: true }),
    gossip: mk('gossip', { jacket: '#3d5878', jacket2: '#2c4058', style: 'tunic', details: ['tie', 'vestBtn'], tieCol: '#a8443a', pattern: ['vest', '#2a3a52'] }, ['top', '#26222a'], 0.82, { stache: true }),
    widow: mk('widow', { jacket: '#b54a4a', jacket2: '#8a3232', style: 'coat', details: ['collar', 'buttons'], collarCol: '#f1e6d0', btn: '#f1e6d0', legCol: '#5a2a2a' }, ['bonnet', '#efd9a4'], 0.76, { fem: true }),
    mayor: mk('mayor', { jacket: '#40344e', jacket2: '#2c2438', style: 'tunic', details: ['tie', 'vestBtn', 'hanky'], tieCol: '#e8dcc0', hankyCol: '#c8352f', pattern: ['vest', '#8a7a5a'], bodyW: 0.92 }, ['top', '#2a2430'], 0.86, { stache: true }),
    clerk: mk('clerk', { jacket: '#5a4a3a', jacket2: '#40342a', style: 'tunic', details: ['bow', 'buttons'], tieCol: '#2f6b3a' }, ['bowler', '#6a5a48'], 0.8, { stache: true }),
    captain: mk('captain', { jacket: '#1f2c4a', jacket2: '#152038', style: 'tunic', details: ['buttons', 'belt'], btn: '#c9a227', beltCol: '#2a1a10' }, ['flat', '#1f2c4a'], 0.84, { stache: true }),
  };
  const HCOL = [['#b83a3a', '#7e2828'], ['#2a5a8a', '#1c3e64'], ['#c8962a', '#8a6618'], ['#3a7a5a', '#285640']];
  C.handlers = HCOL.map(([a, b], i) => mk('h' + i, { jacket: a, jacket2: b, style: 'tunic', details: ['buttons', 'belt'], btn: '#f2cf2c', beltCol: '#f2cf2c', pattern: i % 2 ? undefined : ['hstripes', '#e8d8a0'], bodyW: 0.84 + i * 0.015 }, ['flat', ['#f2e4b0', '#2a2a32', '#e8dcc0', '#3a3028'][i]], 0.8 + (i % 3) * 0.025, { stache: i === 1 }));
  const PM = [['#5a4a6a', '#40344e', 'top', '#2e2a30', 0], ['#9a5a7a', '#74405a', 'bonnet', '#4a6a8a', 1], ['#4a5a44', '#36422f', 'bowler', '#3a3028', 0], ['#c2a070', '#9a7a50', 'bonnet', '#2f6b5a', 1], ['#3f4c5a', '#2c3640', 'flat', '#5a4a3a', 0], ['#a8443a', '#7e3028', 'bonnet', '#efe6d0', 1], ['#6d5a3a', '#4a3e28', 'top', '#3a3028', 0], ['#3f6a6a', '#2c4e4e', 'bonnet', '#e6c9d0', 1]];
  C.peds = PM.map(([a, b, h, hc, f], i) => mk('p' + i, { jacket: a, jacket2: b, style: f ? 'coat' : 'tunic', details: f ? ['collar', 'buttons'] : ['tie', 'vestBtn'], collarCol: '#f4ead8', tieCol: ['#c8352f', '#1d3c8f', '#2f6b3a', '#7a2a26'][i % 4], bodyW: 0.8 + (i % 4) * 0.03 }, [h, hc], f ? 0.74 + (i % 3) * 0.01 : 0.8 + (i % 3) * 0.02, { fem: !!f, stache: !f && i % 3 === 0 }));
  C.all = [...Object.values(C).filter(c => c && c.root), ...C.handlers, ...C.peds];

  const ALL2 = { ...ALLFACES, ...EXTRA };
  const big = f => g => { g.translate(0, -24); g.scale(1.42, 1.22); f(g); };
  const FT = {}, FTS = {}, FTF = {};
  for (const k in ALL2) { FT[k] = SR.faceTex(big(ALL2[k]), false, true); FTS[k] = SR.faceTex(big(withStache(ALL2[k])), false, true); FTF[k] = SR.faceTex(big(g => { ALL2[k](g); lashes(g); if (!['shocked', 'yawn', 'shout', 'talk', 'chomp'].includes(k)) lips(g); }), false, true); }
  const face = (c, m) => { c.faceMesh.material.map = (c.stache ? FTS : c.fem ? FTF : FT)[m] || FT.neutral; };
  return { C, face };
}
