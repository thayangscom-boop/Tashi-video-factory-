// Cast for "The spear and the shield" (a fable). V3 white-headed style.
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
    crown: col => (g, r) => { const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.78, r * 0.74, r * 0.34, 28, 1, true), T(col)); band.material.side = THREE.DoubleSide; band.position.y = r * 0.82; g.add(band);
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(r * 0.12, r * 0.36, 8), T(col)); sp.position.set(Math.sin(a) * r * 0.76, r * 1.12, Math.cos(a) * r * 0.76); g.add(sp);
        const gem = new THREE.Mesh(new THREE.SphereGeometry(r * 0.06, 8, 6), T(['#d0202a', '#2a6ad0', '#2aa05a'][k % 3])); gem.position.set(Math.sin(a) * r * 0.8, r * 0.82, Math.cos(a) * r * 0.8); gem.userData.noInk = true; g.add(gem); }
      const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.74, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), T(col === '#e8b830' ? '#a8202a' : '#20307a')); cap.position.y = r * 0.72; cap.scale.y = 0.6; g.add(cap); g.rotation.x = -0.08; },
    helm: col => (g, r) => { const d = new THREE.Mesh(new THREE.SphereGeometry(r * 0.98, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), T(col)); d.position.y = r * 0.22; g.add(d); const br = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.12, r * 1.12, 0.03, 24), T(col)); br.position.y = r * 0.22; g.add(br);
      const nose = new THREE.Mesh(new THREE.BoxGeometry(r * 0.1, r * 0.5, r * 0.08), T(col)); nose.position.set(0, r * 0.05, r * 0.96); g.add(nose); const pl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 10, 8), T('#d03030')); pl.position.y = r * 1.22; g.add(pl); },
    hood: col => (g, r) => { const h = new THREE.Mesh(new THREE.SphereGeometry(r * 1.12, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), T(col)); h.rotation.x = -0.55; h.position.set(0, r * 0.08, -r * 0.12); g.add(h);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(r * 0.3, r * 0.6, 12), T(col)); tip.position.set(0, r * 0.75, -r * 0.75); tip.rotation.x = -1.2; g.add(tip); },
    bandana: col => (g, r) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r * 1.03, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), T(col)); b.position.y = r * 0.12; g.add(b); const k = new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 10, 8), T(col)); k.position.set(r * 0.2, r * 0.3, -r * 1.0); g.add(k); },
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
    smith: mk('smith', { jacket: '#7a4a2a', jacket2: '#5a3420', style: 'tunic', details: ['belt'], beltCol: '#2a1a10', pattern: ['vest', '#3a2a20'], bodyW: 0.96, armCol: '#3a2418' }, ['bandana', '#8a2a2a'], 0.86, { stache: true }),
    kingR: mk('kingR', { jacket: '#b02a2e', jacket2: '#7e1c22', style: 'coat', details: ['buttons', 'belt'], btn: '#f2cf2c', beltCol: '#f2cf2c', bodyW: 0.94 }, ['crown', '#e8b830'], 0.88, { stache: true }),
    kingB: mk('kingB', { jacket: '#2a5aa8', jacket2: '#1c3e7a', style: 'coat', details: ['buttons', 'belt'], btn: '#e8e8f0', beltCol: '#c8d0dc', bodyW: 0.9 }, ['crown', '#c8d0dc'], 0.88, { stache: true }),
    msgR: mk('msgR', { jacket: '#6a1c22', jacket2: '#4a1418', style: 'coat', details: ['belt'], beltCol: '#2a1a10' }, ['hood', '#7e1c22'], 0.78),
    msgB: mk('msgB', { jacket: '#1c3e6a', jacket2: '#142c4a', style: 'coat', details: ['belt'], beltCol: '#2a1a10' }, ['hood', '#1c3e7a'], 0.78),
  };
  C.redS = [0, 1, 2, 3, 4].map(i => mk('rs' + i, { jacket: '#b02a2e', jacket2: '#7e1c22', style: 'tunic', details: ['belt'], beltCol: '#4a3020', pattern: i % 2 ? ['hstripes', '#e8d8a0'] : undefined, bodyW: 0.84 + (i % 3) * 0.03 }, ['helm', '#9aa3ab'], 0.8 + (i % 3) * 0.02, { stache: i % 2 === 0 }));
  C.bluS = [0, 1, 2, 3, 4].map(i => mk('bs' + i, { jacket: '#2a5aa8', jacket2: '#1c3e7a', style: 'tunic', details: ['belt'], beltCol: '#4a3020', pattern: i % 2 ? undefined : ['hstripes', '#c8d8f0'], bodyW: 0.84 + (i % 3) * 0.03 }, ['helm', '#9aa3ab'], 0.8 + (i % 3) * 0.02, { stache: i % 2 === 1 }));
  C.all = [...Object.values(C).filter(c => c && c.root), ...C.redS, ...C.bluS];

  const ALL2 = { ...ALLFACES, ...EXTRA };
  const big = f => g => { g.translate(0, -24); g.scale(1.42, 1.22); f(g); };
  const FT = {}, FTS = {}, FTF = {};
  for (const k in ALL2) { FT[k] = SR.faceTex(big(ALL2[k]), false, true); FTS[k] = SR.faceTex(big(withStache(ALL2[k])), false, true); FTF[k] = SR.faceTex(big(g => { ALL2[k](g); lashes(g); if (!['shocked', 'yawn', 'shout', 'talk', 'chomp'].includes(k)) lips(g); }), false, true); }
  const face = (c, m) => { c.faceMesh.material.map = (c.stache ? FTS : c.fem ? FTF : FT)[m] || FT.neutral; };
  return { C, face };
}
