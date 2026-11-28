// Original cartoon elephant + camel for the circus procession. Built from primitives with the engine's toon material and ink hulls,
// animated procedurally (diagonal gait locked to distance walked, so feet don't slide). Both face +z, origin on the ground.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ink = new THREE.MeshBasicMaterial({ color: '#2a1612', side: THREE.BackSide });
export function makeAnimals(SR) {
  const T = (c, o = {}) => SR.toon(c, { rim: 0.4, ...o });
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, outline = 0.05) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m);
    if (outline) { const h = new THREE.Mesh(geo, ink); h.scale.setScalar(1 + outline); m.add(h); } return m; };
  const sph = new THREE.SphereGeometry(1, 20, 14), cyl = new THREE.CylinderGeometry(1, 1, 1, 14);
  const pivot = (parent, x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); return p; };

  function elephant(o = {}) {
    const skin = o.skin || '#8f9bb0', dark = '#6c788d', cloth = o.cloth || '#b3262e', trim = '#f2cf2c';
    const g = new THREE.Group(); const body = pivot(g, 0, 0, 0); const S = T(skin), D = T(dark);
    add(body, sph, S, 0, 1.55, 0, 1.0, 0.95, 1.45);
    add(body, sph, S, 0, 1.45, -1.3, 0.75, 0.7, 0.55);                                           // rump
    const head = pivot(body, 0, 1.85, 1.5); add(head, sph, S, 0, 0, 0.1, 0.78, 0.82, 0.85);
    add(head, sph, T(skin), 0, 0.55, 0.0, 0.62, 0.45, 0.6, 0.04);                                   // forehead dome
    for (const s of [-1, 1]) { const e = pivot(head, s * 0.62, 0.2, -0.1); e.userData.side = s; add(e, sph, T('#a3aec2'), s * 0.12, -0.05, 0, 0.1, 0.72, 0.62); add(e, sph, T('#d9a0a0'), s * 0.2, -0.05, 0.02, 0.04, 0.5, 0.42, 0); (g.userData.ears ||= []).push(e);
      add(head, new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' }), s * 0.36, 0.32, 0.72, 0.16, 0.18, 0.1, 0.12); add(head, new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#1b1414' }), s * 0.36, 0.32, 0.8, 0.07, 0.09, 0.05, 0);
      if (o.tusks) { const t = add(head, new THREE.ConeGeometry(0.09, 0.8, 8), T('#f4ead0'), s * 0.3, -0.4, 0.8, 1, 1, 1, 0.08); t.rotation.x = Math.PI / 2 + 0.5; } }
    const tr = pivot(head, 0, -0.1, 0.8); let par = tr; const segs = []; for (let i = 0; i < 6; i++) { const r = 0.3 - i * 0.035, L = 0.34; const s = pivot(par, 0, i ? -L : 0, 0); add(s, cyl, S, 0, -L / 2, 0, r, L, r, 0.08); segs.push(s); par = s; }
    g.userData.trunk = segs;
    // blanket + headpiece
    const bl = new THREE.Mesh(new RoundedBoxGeometry(2.05, 0.1, 1.55, 2, 0.04), T(cloth)); bl.position.set(0, 2.42, 0.05); bl.castShadow = true; body.add(bl);
    for (const [dx, dz] of [[0, 0.8], [0, -0.8]]) add(body, new THREE.BoxGeometry(2.1, 0.12, 0.1), T(trim), dx, 2.42, dz + 0.05, 1, 1, 1, 0.04);
    for (const s of [-1, 1]) { const dr = new THREE.Mesh(new RoundedBoxGeometry(0.1, 1.0, 1.5, 2, 0.03), T(cloth)); dr.position.set(s * 1.02, 1.95, 0.05); dr.castShadow = true; body.add(dr); }
    const cap = add(head, sph, T(cloth), 0, 0.72, 0.15, 0.55, 0.12, 0.5, 0.05); add(head, new THREE.ConeGeometry(0.12, 0.35, 10), T(trim), 0, 1.0, 0.15, 1, 1, 1, 0.06);
    g.userData.cap = cap;
    // legs: hip pivots; front pair then rear pair. diagonal gait.
    const legs = []; for (const [sx, z, ph] of [[-1, 1.0, 0], [1, 1.0, Math.PI], [-1, -0.95, Math.PI], [1, -0.95, 0]]) { const lg = pivot(body, sx * 0.55, 1.2, z); add(lg, cyl, S, 0, -0.56, 0, 0.3, 1.1, 0.3, 0.06); add(lg, cyl, D, 0, -1.12, 0.03, 0.33, 0.14, 0.34, 0.06);
      for (let k = -1; k <= 1; k++) add(lg, sph, T('#f0e6d0'), k * 0.12, -1.13, 0.31, 0.06, 0.05, 0.05, 0); legs.push({ lg, ph }); }
    g.userData.legs = legs; const tail = pivot(body, 0, 1.7, -1.85); add(tail, cyl, S, 0, -0.35, 0, 0.05, 0.7, 0.05, 0.1); add(tail, sph, D, 0, -0.75, 0, 0.1, 0.12, 0.1, 0.06); g.userData.tail = tail; g.userData.body = body; g.userData.head = head;
    g.userData.scale = o.scale || 1; g.scale.setScalar(g.userData.scale);
    return g;
  }
  /** dist: metres walked (drives the gait); t: time (ear/trunk/tail idle); raise: 0..1 trumpet; mood: head bob */
  function poseElephant(g, dist, t, raise = 0, moving = 1, nod = 0) { const u = g.userData, ph = dist / (2.0 * u.scale) * Math.PI * 2; const A = 0.48 * moving;
    u.legs.forEach(({ lg, ph: p }) => { lg.rotation.x = Math.sin(ph + p) * A; lg.position.y = 1.2; });
    u.body.position.y = Math.abs(Math.sin(ph)) * 0.05 * moving; u.body.rotation.z = Math.sin(ph) * 0.03 * moving; u.body.rotation.x = Math.sin(ph * 2) * 0.012 * moving;
    u.head.rotation.x = nod * 0.4 - raise * 0.35 + Math.sin(ph * 2) * 0.03 * moving; u.head.rotation.y = 0;
    u.ears.forEach((e, i) => { e.rotation.y = e.userData.side * (0.15 + 0.2 * Math.sin(t * 2.2 + i * 1.7) + raise * 0.5); });
    const rest = [-0.1, -0.12, -0.2, -0.25, -0.3, -0.3], sway = Math.sin(ph) * 0.1 * moving + Math.sin(t * 1.3) * 0.04;
    u.trunk.forEach((s, i) => { s.rotation.x = rest[i] + (-0.55 - rest[i]) * raise; s.rotation.z = sway * (1 + i * 0.2) * (1 - raise); });
    u.tail.rotation.z = Math.sin(t * 2 + ph) * 0.3; u.tail.rotation.x = 0.15; }

  function camel(o = {}) { const sand = o.skin || '#c9a06a', S = T(sand), D = T('#8a6a40'), cloth = o.cloth || '#2a6f8a', trim = '#f2cf2c';
    const g = new THREE.Group(); const body = pivot(g, 0, 0, 0);
    add(body, sph, S, 0, 1.75, 0, 0.62, 0.62, 1.25); add(body, sph, S, 0, 1.78, 0.75, 0.55, 0.58, 0.6); add(body, sph, S, 0, 1.75, -0.8, 0.58, 0.6, 0.6);
    add(body, sph, S, 0, 2.35, 0.5, 0.36, 0.5, 0.4); add(body, sph, S, 0, 2.35, -0.5, 0.36, 0.5, 0.4);                                  // humps
    const bl = new THREE.Mesh(new RoundedBoxGeometry(1.25, 0.08, 1.9, 2, 0.04), T(cloth)); bl.position.set(0, 2.16, 0); bl.castShadow = true; body.add(bl); add(body, new THREE.BoxGeometry(1.3, 0.1, 0.1), T(trim), 0, 2.16, 0.95, 1, 1, 1, 0.04); add(body, new THREE.BoxGeometry(1.3, 0.1, 0.1), T(trim), 0, 2.16, -0.95, 1, 1, 1, 0.04);
    const neck = pivot(body, 0, 2.05, 1.15); neck.rotation.x = 0.5; add(neck, cyl, S, 0, 0.55, 0, 0.2, 1.3, 0.2, 0.06); const head = pivot(neck, 0, 1.2, 0.05); head.rotation.x = -0.35; add(head, sph, S, 0, 0.12, 0.12, 0.26, 0.28, 0.4); add(head, sph, T('#d6b07e'), 0, -0.04, 0.45, 0.2, 0.16, 0.26, 0.05);
    for (const s of [-1, 1]) { add(head, sph, T(sand), s * 0.2, 0.34, -0.05, 0.07, 0.14, 0.07, 0.08); add(head, new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff' }), s * 0.2, 0.22, 0.28, 0.09, 0.11, 0.06, 0.1); add(head, new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#1b1414' }), s * 0.2, 0.22, 0.33, 0.045, 0.06, 0.03, 0); }
    const legs = []; for (const [sx, z, ph] of [[-1, 0.85, 0], [1, 0.85, Math.PI], [-1, -0.85, Math.PI], [1, -0.85, 0]]) { const lg = pivot(body, sx * 0.38, 1.4, z); add(lg, cyl, S, 0, -0.65, 0, 0.14, 1.3, 0.14, 0.08); add(lg, cyl, D, 0, -1.34, 0.03, 0.2, 0.1, 0.22, 0.07); legs.push({ lg, ph }); }
    const tail = pivot(body, 0, 1.9, -1.3); add(tail, cyl, S, 0, -0.35, 0, 0.04, 0.7, 0.04, 0.1);
    g.userData = { body, neck, head, legs, tail, scale: o.scale || 1 }; g.scale.setScalar(g.userData.scale); return g; }
  function poseCamel(g, dist, t, moving = 1) { const u = g.userData, ph = dist / (2.1 * u.scale) * Math.PI * 2; const A = 0.4 * moving;
    u.legs.forEach(({ lg, ph: p }) => { lg.rotation.x = Math.sin(ph + p) * A; }); u.body.position.y = Math.abs(Math.sin(ph)) * 0.05 * moving; u.body.rotation.z = Math.sin(ph) * 0.04 * moving;
    u.neck.rotation.x = 0.5 + Math.sin(ph * 2) * 0.06 * moving; u.head.rotation.x = -0.35 + Math.sin(ph * 2 + 1) * 0.05 * moving; u.tail.rotation.z = Math.sin(t * 2.4) * 0.3; }
  return { elephant, poseElephant, camel, poseCamel };
}
