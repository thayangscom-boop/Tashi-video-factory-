// Fully 3D stylised characters: posable rig, expressive faces, lanterns.
import { THREE, V, clamp, mix, M, glowMat, halo, mesh, sph, box, cyl, lathe, merge, taper, Limb, rng, canvasTex } from './lib.js';
const Y = V(0, 1, 0), DARK = '#1c1420';

function makeHead(c, dis) {
  const R = c.headR, g = new THREE.Group(), jaw = c.jaw || 0, sk = M(c.skin, { r: .55, n: .05, rim: .5, skin: 1, dis });
  const S = d => { const y = d.y, ch = Math.exp(-(((y + .38) / .36) ** 2)); return V(d.x * (1 + .1 * ch + jaw * ch * .22), y * (y < -.6 ? 1 - .1 * (1 - jaw) : 1), d.z * (.94 + .05 * ch)).multiplyScalar(R); };
  const dir = (yaw, pit) => V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)); const on = (yaw, pit, k = 1) => S(dir(yaw, pit)).multiplyScalar(k);
  const hg = sph(1, 44, 34), p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const v = S(V(p.getX(i), p.getY(i), p.getZ(i)).normalize()); p.setXYZ(i, v.x, v.y, v.z); } hg.computeVertexNormals(); mesh(hg, sk, g);
  // ears, nose, blush
  for (const s of [-1, 1]) { const e = mesh(sph(R * .2), sk, g, s * R * 1.03, -R * .08, -R * .02); e.scale.set(.45, 1, .75); e.rotation.z = -s * .2; }
  const ns = c.nose || .11, no = mesh(sph(R * ns), sk, g); no.position.copy(on(0, -.17, 1.03)); no.scale.set(1.05, .9, 1.05);
  const bl = canvasTex(64, 64, q => { const d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(235,90,70,.42)'); d.addColorStop(1, 'rgba(235,90,70,0)'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); });
  const patch = (y0, p0, w, h, k, nx = 8, ny = 6) => { const G = new THREE.PlaneGeometry(1, 1, nx, ny), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const v = on(y0 + a.getX(i) * w, p0 + a.getY(i) * h, k); a.setXYZ(i, v.x, v.y, v.z); } G.computeVertexNormals(); return G; };
  for (const s of [-1, 1]) { const m = new THREE.MeshLambertMaterial({ map: bl, transparent: true, depthWrite: false }); if (dis) g.userData.bl = [...(g.userData.bl || []), m]; mesh(patch(s * .66, -.3, .55, .42, 1.006), m, g, 0, 0, 0, false); }
  // eyes
  const er = R * (c.eye || .27), iris = canvasTex(256, 256, q => {
    q.fillStyle = '#f7f3ee'; q.fillRect(0, 0, 256, 256);
    // sphere uv: +z pole of a sphere rotated so v=0 is the front
    const rad = (v, col) => { q.fillStyle = col; q.fillRect(0, 0, 256, v * 256); }; rad(.205, '#120b0a'); rad(.19, c.iris || '#6b3a18');
    for (let i = 0; i < 90; i++) { q.fillStyle = i % 2 ? 'rgba(255,190,110,.28)' : 'rgba(20,8,4,.25)'; q.fillRect(i / 90 * 256, 24, 1.6, 22); } const d = q.createLinearGradient(0, 22, 0, 50); d.addColorStop(0, 'rgba(0,0,0,.5)'); d.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = d; q.fillRect(0, 0, 256, 48); rad(.098, '#080406');
  });
  const eg = sph(er, 32, 32).rotateX(Math.PI / 2), em = new THREE.MeshStandardMaterial({ map: iris, roughness: .12, envMapIntensity: .6 }), lidM = M(c.lid || c.skin, { r: .6, n: .04, rim: .3, skin: 1, dis }), lash = M(DARK, { dis }), gl = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const eyes = [-1, 1].map(s => {
    const o = new THREE.Group(); g.add(o); const yw = s * (c.eyeX || .39); o.position.copy(on(yw, .06, .86)); o.rotation.y = yw * .55; o.scale.set(1, 1.14, .8);
    const b = mesh(eg, em, o, 0, 0, 0, false); b.receiveShadow = false; const L = new THREE.Group(), D = new THREE.Group(); o.add(L, D);
    mesh(new THREE.SphereGeometry(er * 1.07, 24, 12, 0, 6.2832, 0, 1.5708), lidM, L, 0, 0, 0, false); mesh(new THREE.TorusGeometry(er * 1.08, er * (c.lash || .075), 6, 28, Math.PI).rotateX(Math.PI / 2), lash, L, 0, 0, 0, false);
    mesh(new THREE.SphereGeometry(er * 1.06, 24, 12, 0, 6.2832, 1.5708, 1.5708), lidM, D, 0, 0, 0, false);
    const h = mesh(sph(er * .16, 10, 8), gl, o, er * .28, er * .42, er * .9, false), h2 = mesh(sph(er * .08, 8, 6), gl, o, -er * .3, -er * .3, er * .93, false); return { o, b, L, D, h, h2 };
  });
  // brows
  const bm = M(c.brow || c.hair || DARK, { r: .8, dis, rim: .4 }), bw = c.browW || .045, brows = [-1, 1].map(s => { const pv = new THREE.Group(); g.add(pv); mesh(taper([V(-s * .19 * R, -.015 * R, .0), V(0, .045 * R, .035 * R), V(s * .23 * R, -.04 * R, -.05 * R)], u => R * bw * (1.25 - Math.abs(u - .4) * 1.4)), bm, pv, 0, 0, 0, false); return pv; });
  // mouth: grid projected on the face, rebuilt every frame
  const NX = 20, NY = 6, mk = (mat, k) => { const G = new THREE.PlaneGeometry(1, 1, NX, NY), o = mesh(G, mat, g, 0, 0, 0, false); o.frustumCulled = false; o.k = k; return o; };
  const mD = mk(new THREE.MeshBasicMaterial({ color: '#3a0f12' }), 1.008), mT = mk(new THREE.MeshStandardMaterial({ color: '#fff6ea', roughness: .4 }), 1.014), mG = mk(new THREE.MeshStandardMaterial({ color: '#d9606a', roughness: .5 }), 1.012), mp = -.5;
  const shape = (o, w, f0, f1) => { const a = o.geometry.attributes.position; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const x = i / NX * 2 - 1, u = j / NY, v = on(x * w, mix(f0(x), f1(x), u), o.k); a.setXYZ(j * (NX + 1) + i, v.x, v.y, v.z); } a.needsUpdate = true; o.geometry.computeVertexNormals(); };
  const set = ({ gaze = [0, 0], blink = 0, wide = 0, brow = 0, sad = 0, mouth: { w = .3, o = 0, s = .3 } = {} }) => {
    for (const [i, e] of eyes.entries()) { e.b.rotation.set(-gaze[1] * .55, gaze[0] * .6, 0); const cl = clamp(blink), sq = c.lidRest ?? .0; e.L.rotation.x = mix(-.62 - wide * .35 + sq, .62, cl); { const q = i ? 1 : -1; e.L.rotation.z = q * (-sad * .22 + Math.max(0, -brow) * .28); } e.D.rotation.x = mix(.68 + wide * .1 - Math.max(0, s - .5) * .35, .55, cl); e.h.visible = e.h2.visible = cl < .5; const sd = i ? 1 : -1; const b = brows[i]; b.position.copy(on(sd * (.39 - .04 * Math.max(0, -brow)), (c.browY || .47) + .1 * brow + .06 * wide, 1.05)); b.rotation.set(-.3, sd * .35, sd * (-sad * .42 - Math.min(0, brow) * .5)); }
    const cv = x => mp + s * .17 * (x * x) - s * .05, e = x => Math.sqrt(Math.max(0, 1 - x * x)), up = x => cv(x) + (.014 + o * .13) * e(x), dn = x => cv(x) - (.014 + o * .3) * e(x);
    shape(mD, w, up, dn); mT.visible = mG.visible = o > .12; if (mT.visible) { shape(mT, w * .86, x => up(x) - .012, x => up(x) - .012 - Math.min(.1, o * .2) * e(x)); shape(mG, w * .6, x => dn(x) + .015 + o * .11 * e(x), x => dn(x) + .015); }
  };
  return { g, R, on, set, sk, hide: d => { for (const e of eyes) e.o.visible = d < .5; for (const m of g.userData.bl || []) m.opacity = 1 - d; mD.visible = d < .55; } };
}

/* ---------- hair styles ---------- */
function hair(style, h, c, dis) {
  const R = h.R, m = M(c.hair, { r: .5, n: .3, ns: 9, rim: 1.1, dis }), G = [], r = rng(c.seed || 5), g = h.g;
  const cap = (k, cut) => { const s = new THREE.SphereGeometry(R * k, 32, 22, 0, 6.2832, 0, cut); s.rotateX(-.6); G.push(s); };
  const lock = (yaw, p0, p1, r0, lift = 1.08, end = 1.1, sw = 0) => { const P = []; for (let i = 0; i <= 4; i++) { const u = i / 4; P.push(h.on(yaw + sw * u * u, mix(p0, p1, u), mix(1.03, lift, Math.sin(u * 3.14)) + (end - 1.03) * u * u)); } G.push(taper(P, u => r0 * R * Math.pow(Math.sin(clamp(.16 + u * .84) * 3.14159), .55) * (1 - .45 * u) + .002, 12, 7)); };
  if (style === 'girl') { // bob with swept fringe and top-knot
    cap(1.05, 1.36);
    for (let i = 0; i < 46; i++) { const a = -Math.PI + (i + .5) / 46 * 6.2832; if (Math.abs(a) < .98) continue; lock(a + r() * .06, .95, -.58 - r() * .2 - .12 * Math.cos(a), .2 + r() * .05, 1.13, 1.1 + r() * .1, (r() - .5) * .25); }
    for (let i = 0; i < 13; i++) { const u = i / 12, a = mix(-1.02, .98, u); lock(a - .25, 1.22, .6 + .26 * Math.exp(-(((u - .62) / .18) ** 2)) - r() * .08 - .32 * Math.abs(u - .5) ** 2 * 2, .19, 1.12, 1.1, .32); }
    const top = h.on(Math.PI, 1.25, 1.2); G.push(sph(R * .3).translate(top.x, top.y + R * .16, top.z)); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; G.push(taper([0, 1, 2, 3].map(k => V(top.x + Math.cos(a + k * .55) * R * .3 * Math.sin(.5 + k * .62), top.y + R * (.42 - k * .17), top.z + Math.sin(a + k * .55) * R * .3 * Math.sin(.5 + k * .62))), u => R * .075 * (1.2 - u * .6), 8, 6)); }
    const band = mesh(new THREE.TorusGeometry(R * .2, R * .05, 8, 20).rotateX(1.57), M('#e8563f', { dis }), g, top.x, top.y - R * .05, top.z);
  }
  if (style === 'bun') { cap(1.05, 1.36); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; lock(a, Math.abs(a - 3.14) > 2.1 ? .62 : -.35, 1.3, .15, 1.1, 1.08); } const t = h.on(Math.PI, 1.0, 1.2); G.push(sph(R * .36).translate(0, t.y + .04, t.z)); }
  if (style === 'short') { cap(1.06, 1.3); for (let i = 0; i < 44; i++) { const a = i / 44 * 6.28, f = Math.cos(a) > .55; lock(a, 1.2, f ? .62 + r() * .1 : -.12 + r() * .2, .2, 1.13, 1.14, (r() - .5) * .5); } }
  if (style === 'curly') { for (let i = 0; i < 120; i++) { const a = r() * 6.28, p = r() * 1.5 - .1, f = Math.cos(a) > .5; if (f && p < .62) continue; const v = h.on(a, p, 1.08 + r() * .1); G.push(sph(R * (.15 + r() * .08), 10, 8).translate(v.x, v.y, v.z)); } }
  if (style === 'baron') { for (const s of [-1, 1]) for (let i = 0; i < 11; i++) lock(s * (1.15 + i * .19), .5 - i * .02, -.3 - r() * .1, .24, 1.2, 1.28 + r() * .1, s * .3); }
  if (c.beard) for (let i = 0; i < 34; i++) { const a = mix(-1.5, 1.5, r()); lock(a, -.52 - .25 * Math.cos(a), -1.15 - r() * .2, .2, 1.13, 1.25, 0); }
  if (c.stache) for (const s of [-1, 1]) G.push(taper([h.on(0, -.32, 1.07), h.on(s * .24, -.36, 1.13), h.on(s * .52, -.3, 1.13), h.on(s * .72, -.08, 1.14)], u => R * .1 * Math.pow(1 - u, .7) + .002, 14, 8));
  if (G.length) mesh(merge(G), m, g);
}

/* ---------- hands ---------- */
function makeHand(sk, k, s) {
  const o = new THREE.Group(), pm = mesh(sph(.042 * k), sk, o, 0, .03 * k, 0); pm.scale.set(1, 1.08, .62); const F = [];
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set((i - 1.5) * .0185 * k, .062 * k, 0); o.add(f); const L = [.036, .043, .041, .032][i] * k; mesh(new THREE.CapsuleGeometry(.0105 * k, L * .55, 4, 8), sk, f, 0, L * .4, 0); const j = new THREE.Group(); j.position.y = L * .75; f.add(j); mesh(new THREE.CapsuleGeometry(.0098 * k, L * .5, 4, 8), sk, j, 0, L * .3, 0); F.push([f, j]); }
  const th = new THREE.Group(); th.position.set(-s * .034 * k, .02 * k, .006 * k); th.rotation.z = s * .85; o.add(th); mesh(new THREE.CapsuleGeometry(.0125 * k, .032 * k, 4, 8), sk, th, 0, .024 * k, 0); F.push([th, th]);
  o.curl = c => { for (let i = 0; i < 4; i++) { F[i][0].rotation.x = c * 1.35; F[i][1].rotation.x = c * 1.5; F[i][0].rotation.z = -(i - 1.5) * .1 * (1 - c); } th.rotation.x = c * .9; }; o.curl(.25); return o;
}

/* ---------- lantern ---------- */
const brass = M('#c98a35', { r: .32, m: .85, n: .25, ns: 14, rim: .5 });
export function lantern(k = 1, col = '#ffae42') {
  const o = new THREE.Group(), b = [];
  b.push(cyl(.055, .065, .02).translate(0, -.115, 0), cyl(.045, .055, .02).translate(0, -.097, 0), cyl(.02, .06, .035).translate(0, .075, 0), cyl(.062, .062, .012).translate(0, .055, 0), sph(.014, 10, 8).translate(0, .1, 0), new THREE.TorusGeometry(.036, .0045, 8, 24).translate(0, .14, 0));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.push(cyl(.0042, .0042, .15, 6).translate(Math.cos(a) * .053, -.018, Math.sin(a) * .053)); } for (const y of [-.04, .02]) b.push(new THREE.TorusGeometry(.053, .003, 6, 24).rotateX(1.57).translate(0, y, 0));
  mesh(merge(b), brass, o); const gl = mesh(cyl(.047, .047, .145, 20), new THREE.MeshStandardMaterial({ color: '#ffe2b0', transparent: true, opacity: .13, roughness: .05, depthWrite: false }), o, 0, -.018, 0, false);
  const fm = glowMat(col, 1), fl = mesh(lathe([[0, -.03], [.016, -.02], [.02, -.005], [.012, .018], [0, .042]], 14), fm, o, 0, -.045, 0, false), h = halo(col, .6, 1); h.position.y = -.03; o.add(h); o.scale.setScalar(k);
  o.set = (l, t = 0) => { const f = l * (1 + .1 * Math.sin(t * 23) + .07 * Math.sin(t * 37.3)); fm.color.copy(fm.base).multiplyScalar(f * 7); fl.scale.set(.35 + .9 * Math.min(1.3, l), (.3 + Math.min(1.3, l)) * (1 + .08 * Math.sin(t * 17)), .35 + .9 * Math.min(1.3, l)); fl.visible = l > .01; h.set(f * .55, .35 + .9 * Math.min(2, l)); gl.material.emissive.set(col).multiplyScalar(f * .5); }; o.set(1); return o;
}

/* ---------- full character ---------- */
export function makeChar(c) {
  const root = new THREE.Group(), dis = { value: 0 }, body = new THREE.Group(), tor = new THREE.Group(); root.add(body); const head = makeHead(c, dis); body.add(tor);
  const coat = M(c.coat, { r: .85, n: .22, ns: 6, rim: 1, dis, side: THREE.DoubleSide }), sl = M(c.sleeve || c.coat, { r: .85, n: .2, ns: 6, dis }), pant = M(c.pant, { r: .85, dis }), shoe = M(c.shoe, { r: .45, n: .2, dis }), trim = M(c.trim || '#e0b050', { r: .4, m: c.metal ?? .3, dis }), dark = M('#241a22', { dis });
  mesh(lathe(c.prof), coat, tor); const [sx, sy] = c.sh, hy = c.headY, k = c.hand || 1;
  mesh(cyl(c.neck || .06, (c.neck || .06) * 1.15, .16), head.sk, tor, 0, hy - head.R * 1.02, 0);
  const hd = new THREE.Group(); hd.position.set(0, hy - head.R * .8, 0); tor.add(hd); head.g.position.y = head.R * .8; hd.add(head.g); hair(c.style, head, c, dis);
  const front = (y, a = 0, off = .004) => { let r = 0; const p = new THREE.SplineCurve(c.prof.map(p => new THREE.Vector2(...p))).getPoints(60); for (const q of p) if (Math.abs(q.y - y) < .03) r = Math.max(r, q.x); return V(Math.sin(a) * (r + off), y, Math.cos(a) * (r + off)); };
  c.extra?.({ tor, hd, head, trim, coat, dark, front, dis, sl });
  const [aR, l1, l2] = c.arm, hips = c.hip, lr = c.leg[0], L1 = (hips - .04 - .11 * c.leg[1]) * .512, La = [-1, 1].map(s => new Limb(sl, tor, u => aR * (1.12 - .22 * u) * (u > .94 ? 1.14 : 1), l1, l2)), Ha = [-1, 1].map(s => { const h = makeHand(head.sk, k, s); tor.add(h); const cu = mesh(new THREE.TorusGeometry(aR * .84, aR * .24, 10, 22), c.cuff ? trim : sl, tor); h.cu = cu; mesh(sph(aR * 1.13, 18, 14), sl, tor, s * sx, sy, 0); return h; });
  const Lg = [-1, 1].map(s => new Limb(pant, root, u => lr * (1.15 - .3 * u), L1, L1, 10, 10)), Bt = [-1, 1].map(s => { const b = new THREE.Group(); root.add(b); const f = c.leg[1]; const m = mesh(sph(.075 * f, 20, 14), shoe, b, 0, .045 * f, .035 * f); m.scale.set(.82, .68, 1.35); mesh(cyl(.055 * f, .06 * f, .09 * f), shoe, b, 0, .085 * f, -.02 * f); const so = mesh(cyl(.075 * f, .078 * f, .022 * f), dark, b, 0, .012 * f, .035 * f); so.scale.set(.84, 1, 1.36); return b; });
  const blob = mesh(new THREE.PlaneGeometry(1, 1).rotateX(-1.5708), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, q => { const d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(8,5,18,.62)'); d.addColorStop(1, 'rgba(8,5,18,0)'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }), root, 0, .012, 0, false);
  const lan = lantern(c.lan || 1); root.add(lan); const o = { root, body, tor, hd, head, lan, dis, c, hands: Ha };
  // pose: hand targets are in torso space; lh = which hand holds the lantern (-1 right-of-screen … 0 none)
  o.pose = (p = {}) => {
    const { x = 0, y = 0, z = 0, ry = 0, lean = 0, side = 0, twist = 0, bob = 0, t = 0, hr = [0, 0, 0], L, R, curl = [.3, .3], tw = [0, 0], walk = null, amp = .16, sit = 0, lh = 0, ll = 1, d = 0, lanAt = null, feet = null } = p;
    root.visible = true; root.position.set(x, y, z); root.rotation.y = ry; const br = Math.sin(t * 2.1 + (c.seed || 0)) * .004; const wb = walk == null ? 0 : Math.abs(Math.sin(walk)) * amp * .22; const drop = sit * (hips - .3 * hips);
    body.position.set(0, hips + bob + wb - drop + br * .5, 0); body.rotation.set(lean, twist, side + (walk == null ? 0 : Math.sin(walk) * .035)); tor.position.y = -hips; tor.scale.set(1 + br, 1, 1 + br * 2);
    hd.rotation.set(hr[0] + br, hr[1], hr[2] - side * .5); head.set(p);
    const sw = walk == null ? 0 : Math.sin(walk) * amp, def = s => V(s * (sx + .1), sy - (l1 + l2) * .9, .05 - s * sw * 1.1); body.updateMatrix();
    [L, R].forEach((h, i) => { const s = i ? 1 : -1, a = V(s * sx, sy, 0), b = h ? V(...h) : def(s), q = La[i].update(a, b, V(s * (p.el ?? .55), -.5, -.75)), H = Ha[i]; H.position.copy(q.b); H.quaternion.setFromUnitVectors(Y, q.dir); H.rotateY((s < 0 ? 1.2 : -1.2) + tw[i]); H.curl(curl[i]); H.cu.position.copy(q.b).addScaledVector(q.dir, -.004); H.cu.quaternion.setFromUnitVectors(V(0, 0, 1), q.dir); });
    [-1, 1].forEach((s, i) => { const hp = V(s * c.leg[2], hips - .04 + bob + wb - drop, 0), ph = walk == null ? 0 : walk + (i ? Math.PI : 0); let f = V(s * c.leg[2] * 1.15, 0, 0), rx = 0; if (walk != null) { f.z = Math.sin(ph) * amp * 1.5; f.y = Math.max(0, Math.cos(ph)) * amp * .75; rx = Math.cos(ph) > 0 ? .5 * Math.cos(ph) * (Math.sin(ph) < 0 ? 1.2 : -.6) : 0; } if (sit) f.z = sit * hips * .62; if (feet) f = V(...feet[i]); const an = f.clone().add(V(0, .11 * c.leg[1], -.02)); { const v = an.clone().sub(hp), mx = L1 * 2 * .985; if (v.length() > mx) { const q = hp.clone().addScaledVector(v.normalize(), mx); f.add(q).sub(an); an.copy(q); } } Lg[i].update(hp, an, V(s * .15, .1, 1)); Bt[i].position.copy(f); Bt[i].rotation.set(rx, s * .18, 0); });
    blob.position.y = .012; blob.scale.setScalar(c.shad || .75); blob.visible = !p.noBlob; blob.material.opacity = 1 - d;
    dis.value = d; head.hide(d); lan.visible = lh !== 0 || !!lanAt; if (lh) { root.updateMatrixWorld(true); const H = Ha[lh < 0 ? 0 : 1], w = root.worldToLocal(H.localToWorld(V(0, .06 * k, .012 * k))); lan.position.copy(w).add(V(0, -.172 * (c.lan || 1), 0)); lan.rotation.set(Math.sin(t * 2.6) * .07 + (walk == null ? 0 : Math.sin(walk) * .22), 0, Math.sin(t * 2) * .05); } if (lanAt) { lan.position.set(...lanAt); lan.rotation.set(0, 0, 0); } if (lan.visible) lan.set(ll, t);
    root.updateMatrixWorld(true);
  };
  o.hand = (i, off = [0, .06, .03]) => Ha[i].localToWorld(V(...off).multiplyScalar(k)); o.face = () => head.g.localToWorld(V(0, 0, head.R * .5)); o.lanPos = () => lan.localToWorld(V(0, -.03, 0)); root.visible = false; return o;
}

/* ---------- cast ---------- */
const buttons = (ys, r = .012, a = 0) => ({ tor, trim, front }) => { for (const y of ys) { const p = front(y, a), b = mesh(sph(r, 12, 8), trim, tor); b.position.copy(p); b.scale.z = .5; } };
export const CAST = {
  mina: { seed: 1, skin: '#d99a6c', hair: '#2a1a1c', iris: '#8a4a1a', coat: '#e9a52e', pant: '#3d4a6b', shoe: '#7a3420', trim: '#5a3018', style: 'girl', headR: .235, headY: 1.0, hip: .4, sh: [.112, .725], arm: [.043, .16, .16], leg: [.048, 1, .062], hand: 1.05, lan: 1, neck: .045, metal: 0,
    prof: [[.0, .36], [.2, .355], [.212, .37], [.19, .46], [.158, .57], [.142, .66], [.118, .73], [.06, .775], [.0, .78]],
    extra: e => { const { tor, front, dis, trim } = e; buttons([.68, .6, .52, .44], .014)(e); const sc = M('#1f8f8a', { r: .95, n: .3, ns: 20, dis }); for (const [y, r, a] of [[.765, .088, .1], [.795, .08, -.12]]) mesh(new THREE.TorusGeometry(r, .036, 10, 30).rotateX(1.5708 + a), sc, tor, 0, y, .006); mesh(taper([V(.06, .77, .1), V(.085, .7, .155), V(.08, .6, .168), V(.095, .53, .185)], u => .03 + .012 * u, 10, 8), sc, tor);
      for (const s of [-1, 1]) { const p = front(.49, s * .62, -.002), b = mesh(box(.09, .075, .014), M('#d08c22', { r: .9, dis }), tor); b.position.copy(p); b.rotation.set(-.2, s * .62, 0); const f = mesh(box(.096, .022, .02), trim, tor); f.position.copy(front(.528, s * .62)); f.rotation.copy(b.rotation); } const q = mesh(box(.06, .06, .008), M('#b5432e', { r: .95, dis }), tor); q.position.copy(front(.61, -.75)); q.rotation.set(-.12, -.75, .15); mesh(new THREE.TorusGeometry(.211, .009, 8, 48).rotateX(1.5708), trim, tor, 0, .364, 0); } },
  baron: { seed: 3, skin: '#e2ac8c', hair: '#cfd2dc', brow: '#aeb2c0', browW: .085, iris: '#3c6a4a', coat: '#4a1f63', sleeve: '#4a1f63', pant: '#221830', shoe: '#15101a', trim: '#f0b642', metal: .8, cuff: 1, style: 'baron', stache: 1, jaw: 1, nose: .19, eye: .2, eyeX: .36, lidRest: .28, headR: .25, headY: 1.92, hip: .78, sh: [.33, 1.52], arm: [.075, .34, .34], leg: [.075, 1.55, .15], hand: 1.75, lan: 1.3, neck: .13, shad: 1.5,
    prof: [[.0, .66], [.3, .66], [.4, .72], [.5, .92], [.52, 1.12], [.45, 1.34], [.36, 1.52], [.2, 1.64], [.0, 1.67]],
    extra: e => { const { tor, hd, front, dis, trim, coat, head } = e, sh = M('#f4e9d6', { r: .8, dis });
      const P = new THREE.PlaneGeometry(1, 1, 14, 24), a = P.attributes.position; for (let i = 0; i < a.count; i++) { const y = mix(.75, 1.58, a.getY(i) + .5), w = .62 * (1 - .4 * (a.getY(i) + .5)), p = front(y, a.getX(i) * w, .008); a.setXYZ(i, p.x, p.y, p.z); } P.computeVertexNormals(); mesh(P, sh, tor); buttons([.86, .99, 1.12, 1.25, 1.38], .026)(e);
      for (const s of [-1, 1]) mesh(taper([.78, .95, 1.12, 1.3, 1.46, 1.58].map((y, i) => front(y, s * (.33 - i * .025), .012)), u => .022 + .014 * Math.sin(u * 3.1), 22, 8), trim, tor); mesh(new THREE.TorusGeometry(.21, .075, 12, 32).rotateX(1.5708), M('#2c1140', { r: .95, dis }), tor, 0, 1.63, 0); const bt = M('#c2273a', { r: .5, dis }); for (const s of [-1, 1]) { const b = mesh(sph(.075), bt, tor, s * .085, 1.55, .27); b.scale.set(1.2, .8, .5); } mesh(sph(.035), trim, tor, 0, 1.55, .3);
      // crown of light bulbs
      const cr = new THREE.Group(); hd.add(cr); cr.position.set(0, head.R * 1.52, -.02); cr.rotation.x = -.12; mesh(new THREE.CylinderGeometry(.185, .2, .07, 36, 1, true), M('#f0b642', { r: .25, m: .9, side: 2, dis }), cr); for (const y of [-.035, .035]) mesh(new THREE.TorusGeometry(y > 0 ? .185 : .2, .011, 8, 40).rotateX(1.5708), trim, cr, 0, y, 0);
      e.dis.bulb = glowMat('#ffd27a', 6); e.dis.halos = []; for (let i = 0; i < 9; i++) { const an = i / 9 * 6.283 + .35; mesh(cyl(.014, .018, .04, 10), trim, cr, Math.sin(an) * .187, .05, Math.cos(an) * .187); const b = mesh(sph(.03, 14, 10), e.dis.bulb, cr, Math.sin(an) * .187, .095, Math.cos(an) * .187, false); b.scale.y = 1.25; const h = halo('#ffb84a', .3, .5); h.position.copy(b.position); cr.add(h); e.dis.halos.push(h); }
      const mo = mesh(new THREE.TorusGeometry(.066, .008, 8, 28), trim, hd); mo.position.copy(head.on(.36, .06, 1.13)).add(V(0, head.R * .8, .015)); mo.rotation.y = .28; } },
  rosa: { seed: 7, skin: '#a86b48', hair: '#d8d4d8', brow: '#c8c4c8', iris: '#4a2a18', coat: '#a83c4a', pant: '#4a3a4a', shoe: '#3a2218', trim: '#f0d9b0', metal: 0, style: 'bun', headR: .215, headY: 1.42, hip: .55, sh: [.165, 1.08], arm: [.055, .24, .24], leg: [.055, 1.15, .08], hand: 1.3, neck: .06, prof: [[0, .16], [.31, .155], [.32, .17], [.27, .5], [.225, .72], [.215, .85], [.2, 1.0], [.14, 1.11], [0, 1.16]],
    extra: e => { const { tor, front, dis } = e, ap = M('#efe3cc', { r: .95, dis }), P = new THREE.PlaneGeometry(1, 1, 12, 20), a = P.attributes.position; for (let i = 0; i < a.count; i++) { const v = a.getY(i) + .5, p = front(mix(.24, 1.0, v), a.getX(i) * (v > .68 ? .9 : 1.5), .01); a.setXYZ(i, p.x, p.y, p.z); } P.computeVertexNormals(); mesh(P, ap, tor); mesh(new THREE.TorusGeometry(.222, .018, 8, 40).rotateX(1.5708), ap, tor, 0, .8, 0); mesh(new THREE.TorusGeometry(.1, .04, 10, 28).rotateX(1.5708), M('#e8c23a', { dis, r: .95 }), tor, 0, 1.13, .01); } },
  tomas: { seed: 9, skin: '#e0a884', hair: '#6a4028', iris: '#3a6a8a', coat: '#4d6b52', pant: '#5a4a3a', shoe: '#2c2018', trim: '#d8b070', style: 'short', beard: 1, headR: .21, headY: 1.56, hip: .72, sh: [.19, 1.2], arm: [.056, .27, .27], leg: [.06, 1.25, .085], hand: 1.4, neck: .065, prof: [[0, .62], [.22, .615], [.235, .63], [.225, .8], [.215, .95], [.225, 1.08], [.17, 1.21], [0, 1.27]], extra: e => { buttons([1.1, .98, .86, .74], .015)(e); mesh(new THREE.TorusGeometry(.1, .042, 10, 28).rotateX(1.5708), M('#8a3a2a', { r: .95, dis: e.dis }), e.tor, 0, 1.24, .01); } },
  lady: { seed: 11, skin: '#f0c4a4', hair: '#8a3a22', iris: '#3a7a5a', coat: '#1f6a8a', pant: '#222', shoe: '#e0b050', trim: '#ffd070', metal: .7, cuff: 1, style: 'bun', headR: .205, headY: 1.55, hip: .7, sh: [.16, 1.24], arm: [.045, .27, .27], leg: [.05, 1.1, .07], hand: 1.25, neck: .05, prof: [[0, .06], [.42, .05], [.43, .07], [.36, .35], [.25, .66], [.155, .88], [.17, 1.08], [.15, 1.24], [0, 1.31]], extra: e => { mesh(new THREE.TorusGeometry(.425, .02, 8, 50).rotateX(1.5708), e.trim, e.tor, 0, .07, 0); mesh(new THREE.TorusGeometry(.16, .014, 8, 40).rotateX(1.5708), e.trim, e.tor, 0, .89, 0); for (let i = 0; i < 9; i++) { const a = mix(-1, 1, i / 8); mesh(sph(.018, 10, 8), M('#fff2dc', { r: .2 }), e.tor, Math.sin(a) * .115, 1.27 - .045 * Math.cos(a), Math.cos(a) * .13); } } },
  boy: { seed: 13, skin: '#7a4a30', hair: '#1a1214', iris: '#3a2010', coat: '#d0573a', pant: '#4a5a7a', shoe: '#e8dcc8', trim: '#fff0d0', style: 'curly', metal: 0, headR: .215, headY: 1.02, hip: .45, sh: [.115, .75], arm: [.042, .17, .17], leg: [.048, 1, .062], hand: 1.05, neck: .045, prof: [[0, .4], [.155, .395], [.165, .41], [.155, .52], [.148, .64], [.12, .75], [0, .81]], extra: e => { for (const y of [.48, .58, .68]) mesh(new THREE.TorusGeometry(e.front(y).z, .012, 8, 40).rotateX(1.5708), e.trim, e.tor, 0, y, 0); } },
};
CAST.lena = { ...CAST.rosa, seed: 17, skin: '#e8b898', hair: '#3a2420', brow: '#3a2420', coat: '#5a7ab0', style: 'short' };
CAST.ben = { ...CAST.tomas, seed: 19, skin: '#8a5a3c', hair: '#e0dcd8', coat: '#7a4a2a', beard: 1 };
