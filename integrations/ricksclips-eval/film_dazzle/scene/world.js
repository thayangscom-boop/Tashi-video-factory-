// "Dazzle" (1917): seven places in one scene, far apart.
//   DOCK (0,0,0) dry dock + harbour · SEA (150,0,0) open sea · ADMIRALTY (0,0,-150) · STUDIO (-150,0,0) · SUB (150,0,-150) submarine interior
// Look rules (Tashi v7): two-tone toon, ink outlines that fade with distance, calm surfaces, props everywhere.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Water } from 'three/addons/objects/Water.js';

export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const ramp = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });
export const INK = new THREE.Color('#2a1a1f');
function outlineMat(width = 1.0) {
  return new THREE.ShaderMaterial({
    uniforms: { uW: { value: 0.0042 * width }, uNear: { value: 6 }, uFar: { value: 38 }, uInk: { value: INK } },
    vertexShader: `uniform float uW; varying float vD;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vD = -mv.z;
        vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uW * clamp(vD, 0.5, 60.0) * 0.35; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uNear, uFar; uniform vec3 uInk; varying float vD;
      void main(){ float a = 1.0 - smoothstep(uNear, uFar, vD); if (a < 0.02) discard; gl_FragColor = vec4(uInk, a); }`,
    side: THREE.BackSide, transparent: true, depthWrite: true,
  });
}
export function inked(mesh, width = 1.0) {
  const g0 = mesh.geometry.clone(); if (g0.getAttribute('uv')) g0.deleteAttribute('uv'); g0.deleteAttribute('normal');
  const g = mergeVertices(g0, 1e-3); g.computeVertexNormals();
  const o = new THREE.Mesh(g, outlineMat(width)); o.name = mesh.name + ':ink'; o.castShadow = false; o.receiveShadow = false; mesh.add(o); return mesh;
}
export function box(w, h, d, color, { ink = 1, cast = true, name = 'box', mat } = {}) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat || toon(color)); m.name = name; m.castShadow = cast; m.receiveShadow = true; if (ink) inked(m, ink); return m; }
export function cyl(rt, rb, h, color, { seg = 16, ink = 1, cast = true, name = 'cyl' } = {}) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), toon(color)); m.name = name; m.castShadow = cast; m.receiveShadow = true; if (ink) inked(m, ink); return m; }
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const FONT = (w, px) => `${w} ${px}px "Inter Display", sans-serif`, HAND = px => `italic 400 ${px}px "Instrument Serif", serif`;
function crateTex(l1, l2) { return canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#8a6136'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#93693c' : '#86602f'; g.fillRect(0, i * h / 4, w, h / 4); g.fillStyle = '#5e3f22'; g.fillRect(0, i * h / 4, w, 4); } g.fillStyle = '#2b1c12'; g.textAlign = 'center'; g.font = FONT(700, 74); g.fillText(l1, w / 2, 130); g.font = FONT(700, 50); g.fillText(l2, w / 2, 215); g.strokeStyle = '#3b2717'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }); }
function paperTex(draw, w = 600, h = 800) { return canvasTex(w, h, (g) => { g.fillStyle = '#f3ead4'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,90,40,.08)'; for (let i = 0; i < 14; i++) g.fillRect(0, 90 + i * 48, w, 2); draw(g, w, h); }); }
function paper(w, h, tex, name = 'paper') { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: tex })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.name = name; return m; }
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();

export const ZONES = { DOCK: [0, 0, 0], SEA: [150, 0, 0], ADMIRALTY: [0, 0, -150], STUDIO: [-150, 0, 0], SUB: [150, 0, -150] };

// ---------- dazzle paint schemes (original patterns) ----------
function dazzleTex(scheme, W = 2048, H = 256) {
  return canvasTex(W, H, (g, w, h) => {
    const r = rng(scheme * 97 + 3), pal = [['#f2f0ea', '#16181c', '#5f7a96'], ['#f2f0ea', '#1e2a44', '#9fb6c8'], ['#ece9e2', '#14161a', '#6e7b70'], ['#f2f0ea', '#24303e', '#c2ccd4']][scheme % 4];
    g.fillStyle = pal[0]; g.fillRect(0, 0, w, h);
    const band = (x0, x1, col, tilt) => { g.fillStyle = col; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.lineTo(x1 + tilt, h); g.lineTo(x0 + tilt, h); g.closePath(); g.fill(); };
    let x = -200; while (x < w + 200) { const wd = 50 + r() * 150, tilt = (r() > .5 ? 1 : -1) * (120 + r() * 260); band(x, x + wd, r() > .35 ? pal[1] : pal[2], tilt); x += wd + 30 + r() * 120; }
    for (let k = 0; k < 6; k++) { const cx = r() * w, cy = r() * h; g.fillStyle = r() > .5 ? pal[1] : pal[0]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 260 * (r() - .2), cy - 200); g.lineTo(cx + 300, cy + 40); g.closePath(); g.fill(); }
    g.fillStyle = '#7a2a22'; g.fillRect(0, h * 0.9, w, h * 0.1); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, h * 0.84, w, h * 0.06);   // red boot-topping + waterline grime
    for (let x = w * 0.12; x < w * 0.9; x += 34) { g.fillStyle = '#0c0d10'; g.beginPath(); g.arc(x, h * 0.32, 5.5, 0, 7); g.fill(); }   // portholes give scale
  });
}
const plainTex = (col) => canvasTex(512, 64, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = '#7a2a22'; g.fillRect(0, h * .9, w, h * .1); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h * .84, w, h * .06); for (let x = 30; x < w - 30; x += 12) { g.fillStyle = '#16181c'; g.beginPath(); g.arc(x, h * .32, 1.6, 0, 7); g.fill(); } for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(90,60,40,.12)'; g.fillRect(Math.random() * w, h * .3, 2, h * .6); } });

export function buildWorld(scene) {
  const R = rng(1917), W = { anchors: {}, update: [], ev: {}, ships: {} };
  const A = (k, x, y, z) => (W.anchors[k] = new THREE.Vector3(x, y, z));
  const OFF = { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 };
  const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTop, uHor; varying vec3 vP; void main(){ float h = clamp(vP.y, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.55)), 1.0); }` }));
  sky.name = 'sky'; scene.add(sky); W.sky = skyU;
  // the sea: one big Water surface (reflections of the physical sky), procedural normal map (no downloaded textures)
  const nrm = (() => { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), h = new Float32Array(N * N), r2 = rng(5);
    const waves = [...Array(24)].map(() => [r2() * 6.28, 1 + Math.floor(r2() * 9), 1 + Math.floor(r2() * 9), r2() * 6.28, 0.3 + r2()]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (const [, kx, ky, ph, a] of waves) v += a * Math.sin(2 * Math.PI * (kx * x + ky * y) / N + ph) / (kx + ky); h[y * N + x] = v; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = h[y * N + (x + 1) % N] - h[y * N + (x - 1 + N) % N], dy = h[((y + 1) % N) * N + x] - h[((y - 1 + N) % N) * N + x], l = Math.hypot(dx * 6, dy * 6, 1), i = (y * N + x) * 4;
      im.data[i] = (-dx * 6 / l * .5 + .5) * 255; im.data[i + 1] = (-dy * 6 / l * .5 + .5) * 255; im.data[i + 2] = (1 / l * .5 + .5) * 255; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const water = new Water(new THREE.PlaneGeometry(900, 900), { textureWidth: 1024, textureHeight: 1024, waterNormals: nrm, sunDirection: new THREE.Vector3(-0.5, 0.4, 0.7).normalize(), sunColor: 0xfff0d8, waterColor: 0x0a4a72, distortionScale: 1.4, fog: true });
  water.rotation.x = -Math.PI / 2; water.position.y = -0.25; water.name = 'water_sea'; water.material.uniforms.size.value = 1.6; scene.add(water); W.water = water;
  W.update.push(t => { water.material.uniforms.time.value = t * 0.6; });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), toon('#8a8478')); ground.name = 'ground'; ground.visible = false; scene.add(ground); W.ground = ground;
  const slab = (x, z, w, d, y, col, name) => { const m = box(w, y + 0.25, d, col, { name, ink: 0 }); at(m, x, (y - 0.25) / 2, z); m.receiveShadow = true; scene.add(m); return m; };
  const sign = (w, h, draw, name) => { const t = canvasTex(Math.round(w * 200), Math.round(h * 200), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: t })); m.name = name; m.castShadow = true; return m; };
  const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r2 = rng(9);
    for (let k = 0; k < 9; k++) { const x = 40 + r2() * 48, y = 40 + r2() * 48, rr = 22 + r2() * 26, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const puff = (col) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, depthWrite: false, fog: true })); m.name = 'smoke'; return m; };
  const smokeAt = (getPos, n = 7, col = '#3a3a3c', speed = 0.3, size = 1.4) => { const ps = []; for (let i = 0; i < n; i++) { const p = puff(col); scene.add(p); ps.push(p); }
    W.update.push(t => { const o = getPos(t); ps.forEach((p, i) => { const u = ((t * speed + i / n) % 1); p.visible = !!o; if (!o) return; p.position.set(o.x - u * 6, o.y + u * 5, o.z - u * 1.5); p.scale.setScalar(size * 2.2 * (0.6 + u * 2.6)); p.material.opacity = 0.8 * (1 - u) * Math.min(1, u * 5); }); }); };

  // ---------- the ship builder ----------
  function ship(name, { L = 26, scheme = null, gray = '#7d8289', funnels = 2, guns = true } = {}) {
    const g = new THREE.Group(); g.name = name; const H = 2.6, Wd = 3.6;
    const hg = new THREE.BoxGeometry(L, H, Wd, 40, 6, 6), pos = hg.attributes.position, uv = hg.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const bowStart = L / 2 - L * 0.22, u = Math.max(0, (v.x - bowStart) / (L / 2 - bowStart)); let k = 1 - u * u;
      if (v.x < -L / 2 + 2.5) k = 1 - Math.pow((-L / 2 + 2.5 - v.x) / 2.5, 2) * 0.35; v.z *= Math.max(0.02, k) * (v.y < 0 ? 0.82 + 0.18 * (v.y + H / 2) / (H / 2) : 1); v.y += u * u * 0.5 * (v.y > 0 ? 1 : 0.2);
      pos.setXYZ(i, v.x, v.y, v.z); uv.setXY(i, (v.x + L / 2) / L, (v.y + H / 2) / (H + 0.5)); }
    hg.computeVertexNormals(); const tex = scheme == null ? plainTex(gray) : dazzleTex(scheme);
    const hull = new THREE.Mesh(hg, toon('#ffffff', { map: tex })); hull.name = 'hull_ship'; hull.castShadow = hull.receiveShadow = true; g.add(at(hull, 0, H / 2 - 0.6, 0));
    const deck = box(L * 0.9, 0.12, Wd * 0.86, '#8a7258', { name: 'deck_wood', ink: 0 }); g.add(at(deck, -L * 0.02, H - 0.55, 0));
    const sup = (sx, w, h, d, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon('#ffffff', { map: scheme == null ? plainTex(gray) : dazzleTex(scheme + 1, 512, 256) })); m.name = 'superstructure_ship'; m.castShadow = m.receiveShadow = true; g.add(at(m, sx, y, 0)); return m; };
    sup(L * 0.06, L * 0.22, 1.6, Wd * 0.7, H + 0.2); sup(L * 0.1, L * 0.1, 1.1, Wd * 0.55, H + 1.55); const bridgeWin = box(L * 0.1 + 0.02, 0.3, Wd * 0.56, '#1e2228', { name: 'bridge_window', ink: 0 }); g.add(at(bridgeWin, L * 0.1, H + 1.75, 0));
    for (let f = 0; f < funnels; f++) { const fu = cyl(0.55, 0.62, 3.0, scheme == null ? '#4a4e54' : (f % 2 ? '#16181c' : '#f2f0ea'), { seg: 18, name: 'funnel' }); fu.rotation.z = 0.08; g.add(at(fu, -L * 0.04 - f * 2.6, H + 1.9, 0)); g.add(at(cyl(0.6, 0.6, 0.35, '#16181c', { seg: 18, name: 'funnel_cap' }), -L * 0.04 - f * 2.6 + 0.12, H + 3.4, 0)); }
    for (const mx of [L * 0.3, -L * 0.32]) { g.add(at(cyl(0.07, 0.1, 7.5, '#3a3a3c', { seg: 8, name: 'mast' }), mx, H + 3.2, 0)); g.add(at(cyl(0.04, 0.04, 2.4, '#3a3a3c', { seg: 6, name: 'yard' }), mx, H + 5.4, 0)); g.children[g.children.length - 1].rotation.x = Math.PI / 2; }
    if (guns) for (const gx of [L * 0.27, -L * 0.28]) { const tur = new THREE.Group(); tur.add(at(cyl(0.7, 0.8, 0.55, scheme == null ? gray : '#5f7a96', { seg: 16, name: 'turret' }), 0, 0, 0)); const bar = cyl(0.09, 0.11, 2.4, '#2a2a2e', { seg: 8, name: 'gun_barrel' }); bar.rotation.z = Math.PI / 2 - 0.08; tur.add(at(bar, gx > 0 ? 1.2 : -1.2, 0.15, 0)); g.add(at(tur, gx, H - 0.2, 0)); }
    const rail = box(L * 0.85, 0.5, 0.03, '#d8d4cc', { name: 'rail_ship', ink: 0 }); g.add(at(rail, -L * 0.02, H - 0.25, Wd * 0.42)); g.add(at(rail.clone(), -L * 0.02, H - 0.25, -Wd * 0.42));
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const lb = cyl(0.32, 0.32, 2.2, '#e8e4da', { seg: 10, name: 'lifeboat', ink: 0.6 }); lb.rotation.z = Math.PI / 2; lb.scale.set(1, 1, 0.75); g.add(at(lb, -L * 0.14 - k * 2.6, H + 0.55, s * Wd * 0.36)); }
    g.userData.funnelTop = new THREE.Vector3(-L * 0.04, H + 3.6, 0); g.userData.L = L; scene.add(g); return g;
  }
  const bob = (s, t, k = 1) => { s.position.y = Math.sin(t * 0.9 + k) * 0.12; s.rotation.x = Math.sin(t * 0.7 + k * 2) * 0.02; s.rotation.z = Math.sin(t * 0.55 + k) * 0.012; };

  // =================== DOCK: dry dock + harbour, 1917 ===================
  slab(-14, 0, 22, 40, 1.2, '#9a948a', 'quay_stone'); slab(14, -14, 28, 12, 1.2, '#9a948a', 'quay_stone'); A('dock', 0, 1.5, 0);
  for (let i = 0; i < 5; i++) { const wh = box(8, 6 + R() * 3, 9, ['#8a4a3a', '#7a5a46', '#6e4a3a'][i % 3], { name: 'warehouse_walls' }); at(wh, -20 - (i % 2) * 2, 3.6, -16 + i * 8.5); scene.add(wh);
    const rf = box(8.6, 0.4, 9.6, '#3a3a3e', { name: 'roof' }); at(rf, -20 - (i % 2) * 2, 7.2 + (i % 3) * 0.9, -16 + i * 8.5); scene.add(rf); }
  const crane = new THREE.Group(); crane.name = 'dock_crane'; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) crane.add(at(cyl(0.12, 0.14, 12, '#6e3a2a', { seg: 6, name: 'lattice' }), x, 6, z)); const jib = box(16, 0.5, 0.5, '#6e3a2a', { name: 'crane_jib' }); crane.add(at(jib, 6, 12, 0)); crane.add(at(cyl(0.02, 0.02, 7, '#2a2a2e', { seg: 4, name: 'cable', ink: 0 }), 13, 8.5, 0)); at(crane, -6, 1.2, -18, 0.3); scene.add(crane);
  const dockShip = ship('ship_dock', { L: 30, scheme: 0 }); dockShip.position.set(12, -0.3, 2); dockShip.rotation.y = 0;
  // scaffold beside the hull: the painter stands on it (top at y = 1.3)
  const scaf = new THREE.Group(); scaf.name = 'scaffold'; for (let i = 0; i < 4; i++) { scaf.add(at(cyl(0.05, 0.05, 3.6, '#7a5a3a', { seg: 6, name: 'post' }), -3 + i * 2, 0.6, 0)); scaf.add(at(cyl(0.05, 0.05, 3.6, '#7a5a3a', { seg: 6, name: 'post' }), -3 + i * 2, 0.6, 1.0)); }
  scaf.add(at(box(7, 0.1, 1.2, '#9a7a50', { name: 'plank' }), 0, 1.25, 0.5)); at(scaf, 12, 0, 4.7); scene.add(scaf);
  for (let i = 0; i < 4; i++) { const b = cyl(0.17, 0.15, 0.32, ['#16181c', '#f2f0ea', '#5f7a96', '#16181c'][i], { seg: 14, name: 'paint_bucket' }); at(b, 9.6 + i * 0.5, 1.46, 5.25); scene.add(b); }
  const palette = sign(1.2, 0.7, (g, w, h) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#16181c'; g.lineWidth = 16; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(20 + k * 40, h - 10); g.lineTo(80 + k * 40, 10); g.stroke(); } g.fillStyle = '#2a2018'; g.font = FONT(800, 26); g.fillText('SCHEME 7', 140, 120); }, 'sketch_board');
  W.harbour = []; for (let k = 0; k < 3; k++) { const s = ship('ship_harbour' + k, { L: 24 + k * 2, scheme: 1 + k }); W.harbour.push(s); }
  W.update.push((t, ev) => { bob(dockShip, t, 0.3); dockShip.position.y -= 0.3; const t0 = ev.leave ?? 1e9;
    W.harbour.forEach((s, k) => { const u = Math.max(0, t - t0); s.position.set(k * 9 + u * (4 + k * 0.6), 0, -27 - k * 13); s.rotation.y = 0.04 * k; const y = s.position.y; bob(s, t, k + 1); }); W.anchors.harbour.set(W.harbour[0].position.x, 1.5, -27); });
  A('hullSide', 12, 1.6, 3.85); A('painterSpot', 11.2, 1.3, 5.0); A('harbour', 10, 1.5, -30);
  [[-30, -40, 40, 14, 20], [30, -60, 50, 18, 20]].forEach(([x, z, w, h, d], i) => { const hl = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), toon(i ? '#7a8a6a' : '#6e7e62')); hl.scale.set(w, h, d); hl.position.set(x, -2, z - 40); hl.name = 'hill'; scene.add(hl); });

  // =================== SEA: open sea (sinking freighter, the attack, the convoy) ===================
  const SX = 150;
  const freighter = ship('ship_gray', { L: 28, scheme: null, gray: '#7d8289', guns: false }); W.ships.gray = freighter;
  const target = ship('ship_target', { L: 30, scheme: 2 }); W.ships.target = target;
  W.truckAt = t => ({ x: SX - 8 + (t - ((W._ev && W._ev.attack) ?? 0)) * 1.7, y: 0, pitch: 0, roll: 0 });   // shots with rel: 'truck' follow the target ship
  const convoy = [0, 1, 2, 3].map(k => ship('ship_convoy' + k, { L: 24 + (k % 2) * 4, scheme: k })); W.convoy = convoy;
  const plume = []; for (let i = 0; i < 10; i++) { const p = puff('#e8ecee'); scene.add(p); plume.push(p); }
  const torp = new THREE.Group(); torp.name = 'torpedo'; const tb = cyl(0.18, 0.18, 2.6, '#3a3e42', { seg: 12, name: 'torpedo_body' }); tb.rotation.z = Math.PI / 2; torp.add(tb); scene.add(torp);
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.7), new THREE.MeshBasicMaterial({ color: '#eef6f8', transparent: true, opacity: 0.85, depthWrite: false, ...OFF })); wake.rotation.x = -Math.PI / 2; wake.name = 'torpedo_wake'; scene.add(wake);
  W.update.push((t, ev) => {
    // freighter (l02): listing and settling, smoke + spray
    freighter.position.set(SX - 10, -0.6 - Math.max(0, t - (ev.sink ?? 0)) * 0.05, -30); freighter.rotation.set(0.18, 0.5, -0.12);
    plume.forEach((p, i) => { const u = ((t * 0.5 + i / 10) % 1); p.position.set(SX - 6 + Math.sin(i) * 2, u * 6, -28 + Math.cos(i) * 1.2); p.scale.setScalar(2.4 + u * 5); p.material.opacity = 0.85 * (1 - u); });
    // target (attack): steaming along +x, then the convoy far behind it
    W._ev = ev; target.position.set(W.truckAt(t).x, 0, 0); target.rotation.y = 0.0; bob(target, t, 2); W.anchors.target.set(target.position.x, 2, 0); (W.anchors.bow ||= new THREE.Vector3()).set(target.position.x + 13, 1.5, 1.5); (W.anchors.stern ||= new THREE.Vector3()).set(target.position.x - 14, 1.5, 1.5);
    convoy.forEach((s, k) => { s.position.set(SX - 40 + k * 22 + t * 0.9, 0, -70 - (k % 2) * 16); s.rotation.y = 0.0; bob(s, t, k + 4); }); W.anchors.convoy.set(SX - 40 + 33 + t * 0.9, 2, -78);
    // torpedo: launched at ev.fire from the periscope side, crosses the target's track BEHIND its stern
    const f0 = ev.fire ?? 1e9, u = t - f0 - 0.35; const tp = target.position, sternX = tp.x - target.userData.L / 2 - 3;
    torp.visible = wake.visible = u > 0 && u < 4; if (torp.visible) { const zx = 18 - u * 14; torp.position.set(sternX - 4 + u * 0.4, -0.35, zx); torp.rotation.y = Math.PI / 2; const len = Math.min(u * 14, 28); wake.scale.set(len, 1, 1); wake.rotation.z = Math.PI / 2; wake.position.set(torp.position.x, -0.2, zx + len / 2); wake.material.opacity = 0.8 * Math.max(0, 1 - Math.max(0, u - 2.4) / 1.6); }
  });
  smokeAt(t => target.localToWorld(target.userData.funnelTop.clone()), 8, '#4a4a4e', 0.25, 1.2);
  smokeAt(t => freighter.localToWorld(freighter.userData.funnelTop.clone()), 8, '#2a2a2e', 0.2, 1.8);
  const tip = new THREE.Group(); tip.name = 'periscope_tip'; tip.add(at(cyl(0.09, 0.09, 1.3, '#2a2e32', { seg: 12, name: 'periscope_tube' }), 0, 0.3, 0), at(box(0.2, 0.22, 0.3, '#2a2e32', { name: 'periscope_head' }), 0, 0.95, 0.06)); at(tip, SX - 6, -0.2, -16); scene.add(tip);
  const foam = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.28, 24), new THREE.MeshBasicMaterial({ color: '#eef4f6', transparent: true, opacity: 0.35, depthWrite: false, ...OFF })); foam.rotation.x = -Math.PI / 2; at(foam, SX - 6, -0.2, -16); scene.add(foam);
  A('sea', SX, 1.2, 0); A('target', SX, 2, 0); A('gray', SX - 10, 2, -30); A('tip', SX - 6, 0.7, -16); A('convoy', SX + 40, 2, 46);

  // =================== ADMIRALTY: the boardroom ===================
  const AZ = -150; const g0 = new THREE.Group(); const wm = toon('#5a3a2c'), fm = toon('#4a2e22');
  g0.add(at(box(9, 0.1, 8, '#4a2e22', { name: 'floor', mat: fm, ink: 0 }), 0, -0.035, 0), at(box(9, 3.6, 0.2, '#5a3a2c', { name: 'back_wall', mat: wm, ink: 0 }), 0, 1.8, -4), at(box(0.2, 3.6, 8, '#5a3a2c', { name: 'left_wall', mat: wm, ink: 0 }), -4.5, 1.8, 0), at(box(0.2, 3.6, 8, '#5a3a2c', { name: 'right_wall', mat: wm, ink: 0 }), 4.5, 1.8, 0));
  g0.add(at(box(9, 0.2, 8, '#3a2418', { name: 'ceiling_wood', ink: 0 }), 0, 3.65, 0)); g0.add(at(box(9, 0.6, 0.12, '#2a1810', { name: 'wainscot_wood', ink: 0 }), 0, 0.3, -3.88)); const carpet = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), toon('#6a1e22', OFF)); carpet.rotation.x = -Math.PI / 2; carpet.name = 'carpet'; g0.add(at(carpet, 0, 0.02, -1.0));
  at(g0, 0, 0, AZ); scene.add(g0);
  const table = new THREE.Group(); table.name = 'board_table'; table.add(at(box(4.6, 0.12, 1.8, '#3a2216', { name: 'table_top' }), 0, 0.82, 0)); for (const [x, z] of [[-2.1, -0.7], [2.1, -0.7], [-2.1, 0.7], [2.1, 0.7]]) table.add(at(box(0.14, 0.82, 0.14, '#2a1810', { name: 'table_leg' }), x, 0.41, z));
  const chart = sign(2.4, 1.3, (g, w, h) => { g.fillStyle = '#d8ccaa'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,60,30,.35)'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * w / 12, 0); g.lineTo(i * w / 12, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); }
    g.fillStyle = '#7a9a6a'; g.beginPath(); g.ellipse(w * .25, h * .4, 90, 120, .4, 0, 7); g.fill(); g.fillStyle = '#b8342b'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(w * (.45 + Math.random() * .45), h * (.2 + Math.random() * .6), 9, 0, 7); g.fill(); } }, 'sea_chart');
  chart.rotation.x = -Math.PI / 2; table.add(at(chart, 0, 0.885, 0)); at(table, 0, 0, AZ - 1.2); scene.add(table);
  const easel = new THREE.Group(); easel.name = 'easel_wood'; for (const s of [-1, 1]) { const l = cyl(0.03, 0.03, 2.2, '#6e4a30', { seg: 6, name: 'easel_leg' }); l.rotation.z = s * 0.12; easel.add(at(l, s * 0.4, 1.1, 0)); }
  const sk = sign(1.3, 0.95, (g, w, h) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h); const t = dazzleTex(3, 512, 128).image; g.drawImage(t, 20, 70, w - 40, 70); g.fillStyle = '#2a2018'; g.beginPath(); g.moveTo(20, 140); g.lineTo(w - 20, 140); g.lineTo(w - 60, 165); g.lineTo(50, 165); g.fill(); g.font = HAND(30); g.fillText('dazzle — scheme 1', 30, 40); }, 'sketch');
  easel.add(at(sk, 0, 1.55, 0.06)); at(easel, 2.9, 0, AZ - 0.4, -0.35); scene.add(easel); A('sketch', 2.88, 1.55, AZ - 0.34);
  const portrait = sign(1.0, 1.3, (g, w, h) => { g.fillStyle = '#2a1e16'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a53a'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#5a6a7a'; g.fillRect(30, 30, w - 60, h - 60); g.fillStyle = '#e8e4da'; g.beginPath(); g.moveTo(40, h - 70); g.lineTo(w - 40, h - 90); g.lineTo(w - 60, h - 50); g.lineTo(50, h - 50); g.fill(); }, 'painting');
  at(portrait, -2.4, 2.3, AZ - 3.88); scene.add(portrait); at(portrait.clone(), 1.2, 2.3, AZ - 3.88); scene.add(portrait.clone().translateX(3.6).translateZ(0));
  const wlamp = new THREE.PointLight('#ffc87a', 0, 9, 1.4); wlamp.position.set(0, 2.6, AZ - 1.2); scene.add(wlamp); W.lamps = [wlamp];
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd89a', side: THREE.DoubleSide, toneMapped: false })); at(shade, 0, 2.7, AZ - 1.2); scene.add(shade);
  A('admiralty', 0, 1.4, AZ); A('table', 0, 0.9, AZ - 1.2);

  // =================== STUDIO: models, turntable, periscope ===================
  const TX = -150; const g1 = new THREE.Group(); const sw = toon('#c9c2b4'), sf = toon('#6a5a48');
  g1.add(at(box(9, 0.1, 8, '#6a5a48', { name: 'floor', mat: sf, ink: 0 }), 0, -0.035, 0), at(box(9, 3.6, 0.2, '#c9c2b4', { name: 'back_wall', mat: sw, ink: 0 }), 0, 1.8, -4), at(box(0.2, 3.6, 8, '#c9c2b4', { name: 'left_wall', mat: sw, ink: 0 }), -4.5, 1.8, 0));
  g1.add(at(box(9, 0.2, 8, '#8a8074', { name: 'ceiling', ink: 0 }), 0, 3.65, 0)); for (let k = 0; k < 3; k++) g1.add(at(box(0.25, 0.25, 8, '#5a4a3a', { name: 'beam_wood', ink: 0 }), -3 + k * 3, 3.45, 0));
  at(g1, TX, 0, 0); scene.add(g1);
  const backdrop = sign(4.2, 1.8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ab6cc'); gr.addColorStop(0.62, '#d8e2e8'); gr.addColorStop(0.63, '#4e6e82'); gr.addColorStop(1, '#2e4a5e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 'painted_backdrop');
  at(backdrop, TX + 0.2, 1.4, -3.85); scene.add(backdrop);
  const ttable = new THREE.Group(); ttable.name = 'turntable'; ttable.add(at(cyl(0.9, 0.9, 0.8, '#5a4636', { seg: 28, name: 'table_base' }), 0, 0.4, 0)); const disc = cyl(0.85, 0.85, 0.06, '#7a8a96', { seg: 40, name: 'turntable_disc' }); ttable.add(at(disc, 0, 0.83, 0));
  const model = ship('ship_model', { L: 26, scheme: 3 }); model.scale.setScalar(0.05); disc.add(model); model.position.set(0, 0.03 / 1, 0); model.updateMatrix();
  at(ttable, TX + 0.2, 0, -2.2); scene.add(ttable); W.model = disc;
  W.update.push(t => { disc.rotation.y = t * 0.6; });
  const scope = new THREE.Group(); scope.name = 'periscope'; scope.add(at(cyl(0.1, 0.1, 2.4, '#3a3e42', { seg: 16, name: 'periscope_tube' }), 0, 2.4, 0), at(box(0.3, 0.22, 0.42, '#2a2e32', { name: 'eyepiece' }), 0, 1.3, 0.1)); for (const s of [-1, 1]) { const hd = cyl(0.03, 0.03, 0.35, '#2a2e32', { seg: 8, name: 'handle' }); hd.rotation.z = Math.PI / 2; scope.add(at(hd, s * 0.3, 1.3, 0.1)); }
  at(scope, TX + 0.2, 0, 0.6); scene.add(scope); A('turntable', TX + 0.2, 0.95, -2.2); A('studioScope', TX + 0.2, 1.4, 0.7);
  const shelf = box(3.2, 0.06, 0.4, '#6e4a30', { name: 'shelf' }); at(shelf, TX - 2.4, 1.6, -3.7); scene.add(shelf); for (let k = 0; k < 4; k++) { const m = ship('ship_shelf' + k, { L: 22, scheme: k }); m.scale.setScalar(0.04); m.position.set(TX - 3.6 + k * 0.8, 1.66, -3.7); }
  const slamp = new THREE.PointLight('#ffe0b0', 0, 8, 1.3); slamp.position.set(TX + 1.6, 2.6, -1.0); scene.add(slamp); W.lamps.push(slamp);
  A('studio', TX, 1.4, 0);

  // =================== SUB: submarine interior ===================
  const UX = 150, UZ = -150; const hullIn = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 12, 32, 1, true), toon('#5a5e5a', { side: THREE.BackSide })); hullIn.rotation.z = Math.PI / 2; hullIn.name = 'sub_hull_metal'; hullIn.receiveShadow = true; at(hullIn, UX, 1.6, UZ); scene.add(hullIn);
  slab(UX, UZ, 12, 3, 0.0, '#3a3c3a', 'floor_grate');
  for (let i = 0; i < 6; i++) { const p = cyl(0.06, 0.06, 12, ['#8a6a3a', '#5a6a5a', '#9a3a2a'][i % 3], { seg: 8, name: 'pipe' }); p.rotation.z = Math.PI / 2; at(p, UX, 2.6 + (i % 3) * 0.22, UZ - 1.2 + (i > 2 ? 2.3 : 0)); scene.add(p); }
  for (let i = 0; i < 5; i++) { const v = cyl(0.14, 0.14, 0.05, '#b83a2a', { seg: 14, name: 'valve_metal' }); v.rotation.x = Math.PI / 2; at(v, UX - 4 + i * 2, 1.8, UZ - 1.55); scene.add(v); const gauge = cyl(0.16, 0.16, 0.04, '#e8e4da', { seg: 16, name: 'gauge' }); gauge.rotation.x = Math.PI / 2; at(gauge, UX - 3 + i * 2, 2.1, UZ - 1.62); scene.add(gauge); }
  const pscope = new THREE.Group(); pscope.name = 'periscope'; pscope.add(at(cyl(0.12, 0.12, 3.2, '#3a3e42', { seg: 16, name: 'periscope_tube' }), 0, 1.6, 0), at(box(0.34, 0.26, 0.46, '#2a2e32', { name: 'eyepiece' }), 0, 1.55, 0.16));
  for (const s of [-1, 1]) { const hd = cyl(0.035, 0.035, 0.4, '#2a2e32', { seg: 8, name: 'handle' }); hd.rotation.z = Math.PI / 2; pscope.add(at(hd, s * 0.34, 1.5, 0.16)); } at(pscope, UX, 0, UZ); scene.add(pscope); A('scope', UX, 1.55, UZ + 0.2);
  const red1 = new THREE.PointLight('#ff4a3a', 0, 7, 1.4), red2 = new THREE.PointLight('#ff6a40', 0, 7, 1.4); red1.position.set(UX - 2.5, 2.6, UZ); red2.position.set(UX + 2.5, 2.6, UZ); scene.add(red1, red2); W.subLights = [red1, red2];
  for (const x of [-2.5, 2.5]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff5a48', toneMapped: false })); at(b, UX + x, 2.75, UZ); scene.add(b); }
  A('sub', UX, 1.4, UZ);

  W.lampLight = new THREE.PointLight('#ffb862', 0, 6, 1.5); scene.add(W.lampLight);
  W.truck = target; A('truck', 0, 0, 0);
  W.statueBase = null; return W;
}

export const LIGHTS = {
  day:      { sun: '#fff4e2', sunI: 3.0, sunDir: [-0.4, 0.75, 0.55], hemiSky: '#cfe0f4', hemiGround: '#3a5a6a', hemiI: 1.0, skyTop: '#1f5fb8', skyHor: '#8ec0ee', sunCol: '#fff4e0', dome: true, fog: '#8ec0ee', fogN: 90, fogF: 420, card: '#ffffff', grade: { warm: 0.0, sat: 1.15 }, sky: { turbidity: 2, rayleigh: 2.4, mie: 0.003 }, exposure: 0.5 },
  golden:   { sun: '#ffcf96', sunI: 2.8, sunDir: [-0.6, 0.3, 0.74], hemiSky: '#ffe2c0', hemiGround: '#4a4a52', hemiI: 0.95, skyTop: '#2f5fa8', skyHor: '#ffb27a', sunCol: '#ffb060', dome: true, fog: '#e8b088', fogN: 90, fogF: 420, card: '#fff1df', grade: { warm: 0.02, sat: 1.15 }, sky: { turbidity: 3, rayleigh: 2.4, mie: 0.005 }, exposure: 0.55 },
  storm:    { sun: '#dfe6ee', sunI: 1.8, sunDir: [-0.3, 0.6, 0.6], hemiSky: '#a8b4c2', hemiGround: '#2a3640', hemiI: 1.1, skyTop: '#2e3e58', skyHor: '#7a8aa0', sunCol: '#c8d0d8', dome: true, fog: '#6a7a90', fogN: 60, fogF: 300, card: '#f2f4f8', grade: { warm: -0.02, sat: 1.0 }, sky: { turbidity: 9, rayleigh: 3.5, mie: 0.02 }, exposure: 0.55 },
  interior: { sun: '#fff0d8', sunI: 1.4, sunDir: [0.9, 0.45, 0.2], hemiSky: '#f4e6d0', hemiGround: '#5a3a28', hemiI: 0.9, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#2a2018', fogN: 40, fogF: 140, card: '#fff1e2', grade: { warm: 0.03, sat: 1.1 }, sky: { turbidity: 2.5, rayleigh: 1.0, mie: 0.003 }, exposure: 0.8, lamps: 7 },
  sub:      { sun: '#ff8a70', sunI: 0.3, sunDir: [0.2, 0.9, 0.1], hemiSky: '#6a3a3a', hemiGround: '#1a1414', hemiI: 0.6, skyTop: '#101418', skyHor: '#1a2026', sunCol: '#000000', fog: '#140c0c', fogN: 30, fogF: 140, card: '#ffd8cc', grade: { warm: 0.03, sat: 1.05 }, exposure: 0.95, red: 6 },
};
