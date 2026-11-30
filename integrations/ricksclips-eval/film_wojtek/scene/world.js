// "Wojtek, the soldier bear": six places in one scene, far apart, fog keeps them apart.
//   IRAN (0,0,0) Hamadan station 1942 · CAMP (150,0,0) desert army camp · ORDERLY (0,0,-150) enlistment room
//   CASSINO (-150,0,0) Monte Cassino 1944 · ZOO (0,0,150) Edinburgh Zoo · GARDENS (-150,0,150) Princes Street Gardens today
// Look rules (Tashi v7): two-tone toon, ink outlines that fade with distance, calm surfaces, props everywhere.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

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

export const ZONES = { IRAN: [0, 0, 0], CAMP: [150, 0, 0], ORDERLY: [0, 0, -150], CASSINO: [-150, 0, 0], ZOO: [0, 0, 150], GARDENS: [-150, 0, 150] };

export function buildWorld(scene) {
  const R = rng(1942), W = { anchors: {}, update: [], ev: {} };
  const A = (k, x, y, z) => (W.anchors[k] = new THREE.Vector3(x, y, z));
  const OFF = { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 };

  // ---------- sky (night/backup dome) + ground ----------
  const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uSunCol; varying vec3 vP; void main(){ float h = clamp(vP.y, 0.0, 1.0); vec3 c = mix(uHor, uTop, pow(h, 0.55)); gl_FragColor = vec4(c, 1.0); }` }));
  sky.name = 'sky'; scene.add(sky); W.sky = skyU;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), toon('#c9b48a')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'ground'; scene.add(ground);
  const surface = (x, z, w, d, col, name) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(col, { ...OFF })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); m.receiveShadow = true; m.name = name; scene.add(m); return m; };
  const sign = (w, h, draw, name) => { const t = canvasTex(Math.round(w * 200), Math.round(h * 200), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: t })); m.name = name; m.castShadow = true; return m; };
  const tree = (x, z, h, seed, col = '#6f8a4c') => { const r2 = rng(seed), g = new THREE.Group(); g.name = 'tree';
    g.add(at(cyl(0.12 * h / 4, 0.2 * h / 4, h * 0.6, '#6e4a30', { seg: 8, name: 'trunk', ink: 0.8 }), 0, h * 0.3, 0));
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + r2() * 0.7, 1), toon(col)); b.castShadow = true; inked(b, 0.8); b.scale.y = 0.8; g.add(at(b, (r2() - .5) * 1.6, h * 0.65 + r2() * 0.9, (r2() - .5) * 1.4)); }
    at(g, x, 0, z); scene.add(g); return g; };
  const poplar = (x, z, h, seed) => { const r2 = rng(seed), g = new THREE.Group(); g.name = 'tree'; g.add(at(cyl(0.1, 0.16, h * 0.4, '#7a6a50', { seg: 6, name: 'trunk' }), 0, h * 0.2, 0));
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), toon('#7a8a4a')); b.scale.set(1, 2.6, 1); b.castShadow = true; g.add(at(b, (r2() - .5) * 0.5, h * 0.45 + i * h * 0.13, (r2() - .5) * 0.4)); } at(g, x, 0, z); scene.add(g); };
  const mesa = (x, z, w, h, d, seed, cols = ['#9a8a74', '#8a7a64', '#a89880', '#7a6a58']) => { const r2 = rng(seed), g = new THREE.Group(); g.name = 'mesa';
    let y = 0; for (let k = 0; k < 4; k++) { const hh = h * (0.2 + r2() * 0.1), ww = w * (1 - k * 0.18), dd = d * (1 - k * 0.15); const b = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, dd), toon(cols[k % 4])); b.position.set((r2() - .5) * w * 0.1, y + hh / 2, 0); g.add(b); y += hh; }
    at(g, x, 0, z, (r2() - .5) * 0.5); scene.add(g); return g; };
  const crateRow = (x, z, ry, n = 3, stack = 1, name = 'crate') => { const g = new THREE.Group(); g.name = name; const t = crateTex('SHELLS', '25 PDR · 4 ROUNDS');
    for (let i = 0; i < n; i++) for (let j = 0; j < stack; j++) { const mats = [toon('#7d5730'), toon('#7d5730'), toon('#93693c'), toon('#6b4a28'), toon('#ffffff', { map: t }), toon('#7d5730')]; const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.45), mats); c.castShadow = c.receiveShadow = true; c.name = 'crate'; inked(c, 0.8); g.add(at(c, (i - (n - 1) / 2) * 0.74, 0.21 + j * 0.43, (R() - .5) * 0.06, (R() - .5) * 0.08)); }
    at(g, x, 0, z, ry); scene.add(g); return g; };
  const truck = (x, z, ry, name = 'army_truck', badge = false) => { const g = new THREE.Group(); g.name = name; const TG = '#5a5f44';
    g.add(at(box(1.8, 0.6, 1.8, TG, { name: 'hood' }), 1.6, 1.0, 0), at(box(1.3, 1.3, 1.9, TG, { name: 'cab' }), 0.2, 1.35, 0), at(box(1.0, 0.5, 1.6, '#2e3434', { name: 'window', ink: 0 }), 0.25, 1.65, 0));
    g.add(at(box(3.4, 0.2, 2.0, '#4f5440', { name: 'bed' }), -2.2, 0.95, 0)); const tilt = box(3.4, 1.6, 2.0, '#7a7656', { name: 'canvas_tilt' }); g.add(at(tilt, -2.2, 1.85, 0));
    for (const [wx, wz] of [[1.7, 0.95], [1.7, -0.95], [-1.4, 0.95], [-1.4, -0.95], [-2.9, 0.95], [-2.9, -0.95]]) { const t2 = cyl(0.45, 0.45, 0.3, '#1e1e22', { seg: 18, name: 'tyre' }); t2.rotation.x = Math.PI / 2; g.add(at(t2, wx, 0.45, wz)); }
    if (badge) { const b = sign(0.75, 0.75, badgeDraw, 'company_badge'); b.material = new THREE.MeshBasicMaterial({ map: b.material.map, toneMapped: false, color: '#d8d0bc', alphaTest: 0.5, transparent: false }); g.add(at(b, 0.2, 1.4, 0.96)); }   // painted emblem: flat, never blown out
    at(g, x, 0, z, ry); scene.add(g); return g; };
  // the company badge: a bear carrying an artillery shell (simple emblem drawing)
  function badgeDraw(g, w, h) { g.fillStyle = '#f3ead4'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 4, h / 2 - 4, 0, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a2a2a'; g.stroke();
    g.fillStyle = '#5a3a22'; g.beginPath(); g.ellipse(w * 0.5, h * 0.6, w * 0.17, h * 0.22, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w * 0.5, h * 0.32, w * 0.11, 0, 7); g.fill();
    g.beginPath(); g.arc(w * 0.42, h * 0.23, w * 0.04, 0, 7); g.arc(w * 0.58, h * 0.23, w * 0.04, 0, 7); g.fill(); for (const s of [-1, 1]) { g.fillRect(w * 0.5 + s * w * 0.12 - w * 0.04, h * 0.74, w * 0.08, h * 0.14); }
    g.save(); g.translate(w * 0.62, h * 0.42); g.rotate(-0.5); g.fillStyle = '#c9a53a'; g.fillRect(-w * 0.045, -h * 0.2, w * 0.09, h * 0.3); g.beginPath(); g.moveTo(-w * 0.045, -h * 0.2); g.lineTo(0, -h * 0.28); g.lineTo(w * 0.045, -h * 0.2); g.fill(); g.restore();
    g.strokeStyle = '#5a3a22'; g.lineWidth = 14; g.beginPath(); g.moveTo(w * 0.42, h * 0.5); g.lineTo(w * 0.58, h * 0.38); g.stroke(); }
  W.badgeDraw = badgeDraw;

  // =================== IRAN: Hamadan railway station, 1942 ===================
  surface(0, 0, 60, 30, '#c2a77c', 'patch');
  const plat = box(40, 0.5, 4, '#b8a888', { name: 'platform_stone' }); at(plat, 0, 0.25, -3); scene.add(plat);
  const st = new THREE.Group(); st.name = 'station';
  st.add(at(box(12, 4.2, 5, '#d8c8a8', { name: 'station_walls' }), 0, 2.1, 0));
  const stRoof = box(12.8, 0.3, 5.8, '#7a4a3a', { name: 'roof' }); st.add(at(stRoof, 0, 4.35, 0));
  for (let i = 0; i < 5; i++) { st.add(at(box(1.1, 1.9, 0.08, '#4e6878', { name: 'window', ink: 0.6 }), -4.8 + i * 2.4, 2.2, 2.53)); const arch = cyl(0.55, 0.55, 0.1, '#4e6878', { seg: 16, name: 'window_arch', ink: 0.6 }); arch.rotation.x = Math.PI / 2; st.add(at(arch, -4.8 + i * 2.4, 3.15, 2.53)); }
  const stSign = sign(3.6, 0.7, (g, w, h) => { g.fillStyle = '#1f3a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3ead4'; g.textAlign = 'center'; g.font = FONT(800, 80); g.fillText('HAMADAN', w / 2, 100); }, 'station_sign');
  st.add(at(stSign, 0, 3.75, 2.56)); at(st, 0, 0.5, -8); scene.add(st); A('station', 0, 2.2, -5.5);
  // rails + sleepers + a steam train
  for (const z of [2.0, 3.4]) { const r1 = box(80, 0.12, 0.08, '#6e6a66', { name: 'rail', ink: 0 }); at(r1, 0, 0.08, z); scene.add(r1); }
  for (let x = -40; x < 40; x += 0.9) { const sl = box(0.25, 0.08, 2.2, '#5a4636', { name: 'sleeper', ink: 0 }); at(sl, x, 0.04, 2.7); scene.add(sl); }
  const train = new THREE.Group(); train.name = 'train';
  const boiler = cyl(0.9, 0.9, 5.0, '#2a2a2c', { seg: 20, name: 'boiler' }); boiler.rotation.z = Math.PI / 2; train.add(at(boiler, 0, 1.7, 0));
  train.add(at(box(2.2, 2.6, 2.4, '#2a2a2c', { name: 'cab' }), -3.2, 2.1, 0), at(cyl(0.3, 0.38, 1.2, '#1e1e20', { seg: 12, name: 'chimney' }), 2.0, 3.0, 0), at(box(5.8, 0.4, 2.2, '#3a1e1a', { name: 'frame' }), -0.4, 0.75, 0));
  for (let k = 0; k < 4; k++) { const wh = cyl(0.55, 0.55, 0.2, '#3a1e1a', { seg: 20, name: 'wheel' }); wh.rotation.x = Math.PI / 2; train.add(at(wh, 1.6 - k * 1.3, 0.6, 1.05)); }
  for (let c = 0; c < 3; c++) { const car = box(7.0, 2.6, 2.6, ['#6e3a2a', '#5a4a3a', '#6e3a2a'][c], { name: 'freight_car' }); train.add(at(car, -8 - c * 7.4, 2.0, 0)); }
  at(train, 4, 0, 2.7); scene.add(train); A('train', 4, 2, 2.7);
  const steam = []; for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), toon('#e8e6e0', { transparent: true, opacity: 0.5 })); scene.add(p); steam.push(p); }
  W.update.push(t => steam.forEach((p, i) => { const u = ((t * 0.35 + i / 6) % 1); p.position.set(6 + u * 2.5, 3.6 + u * 4, 2.7 - u * 1.2); p.scale.setScalar(0.6 + u * 2.2); p.material.opacity = 0.55 * (1 - u); }));
  // sacks + crates on the platform, poplars, the Zagros mountains
  for (let i = 0; i < 6; i++) { const sk = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), toon('#c9b48a')); sk.scale.set(1, 0.75, 0.8); sk.castShadow = true; inked(sk, 0.7); sk.name = 'sack'; at(sk, -7 + i * 0.45 + R() * 0.1, 0.64, -4.4 + R() * 0.3); scene.add(sk); }
  crateRow(5.5, -2.6, 0.1, 2, 2);
  for (let i = 0; i < 8; i++) poplar(-18 + i * 5 + R() * 2, -15 - R() * 3, 9 + R() * 3, 30 + i);
  [[-60, -90, 70, 35, 40, 1], [20, -110, 90, 45, 40, 2], [90, -95, 60, 30, 35, 3]].forEach(a => mesa(...a));
  A('iran', 0, 1.2, 0);

  // =================== CAMP: desert army camp ===================
  const CX = 150; surface(CX, 0, 40, 30, '#d4bc90', 'patch');
  const tentShape = new THREE.Shape([new THREE.Vector2(-1.8, 0), new THREE.Vector2(1.8, 0), new THREE.Vector2(0, 2.3)]);
  for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.ExtrudeGeometry(tentShape, { depth: 3.6, bevelEnabled: false }), toon('#b8a67a')); t.castShadow = true; t.name = 'tent'; inked(t, 0.8); at(t, CX - 12 + (i % 3) * 5, 0, -9 - Math.floor(i / 3) * 6, 0); scene.add(t); }
  truck(CX + 9, -4, -0.3); truck(CX - 14, 3, 0.4);
  const table = new THREE.Group(); table.name = 'camp_table'; table.add(at(box(1.6, 0.06, 0.8, '#7a5a3a', { name: 'table_top' }), 0, 0.78, 0)); for (const [x, z] of [[-0.7, -0.32], [0.7, -0.32], [-0.7, 0.32], [0.7, 0.32]]) table.add(at(box(0.06, 0.78, 0.06, '#5e4128', { name: 'table_leg' }), x, 0.39, z));
  for (let i = 0; i < 5; i++) { const b = new THREE.Group(); b.name = 'beer_bottle'; b.add(at(cyl(0.035, 0.035, 0.2, '#3a6a3a', { seg: 10, ink: 0.4 }), 0, 0.1, 0), at(cyl(0.014, 0.03, 0.08, '#3a6a3a', { seg: 8, ink: 0.4 }), 0, 0.24, 0)); table.add(at(b, -0.5 + i * 0.22, 0.81, (R() - .5) * 0.3)); }
  const tin = cyl(0.06, 0.06, 0.03, '#c9a53a', { seg: 12, name: 'cigarette_tin', ink: 0.4 }); table.add(at(tin, 0.6, 0.83, 0.15));
  at(table, CX + 3, 0, 1.5, 0.2); scene.add(table); A('table', CX + 3, 0.85, 1.5);
  const palm = (x, z, h, seed) => { const r2 = rng(seed), g = new THREE.Group(); g.name = 'palm'; const tr = cyl(0.16, 0.24, h, '#8a6a48', { seg: 8, name: 'trunk' }); tr.rotation.z = (r2() - .5) * 0.15; g.add(at(tr, 0, h / 2, 0));
    for (let k = 0; k < 8; k++) { const fr = box(0.5, 0.05, 2.6, '#5a7a3a', { name: 'frond', ink: 0.6 }); fr.geometry.translate(0, 0, 1.3); fr.rotation.set(0.5, k / 8 * Math.PI * 2, 0); g.add(at(fr, 0, h, 0)); } at(g, x, 0, z); scene.add(g); };
  [[CX - 18, -16, 7, 1], [CX + 16, -14, 8, 2], [CX + 20, 8, 6.5, 3], [CX - 20, 10, 7.5, 4]].forEach(a => palm(...a));
  [[CX - 40, -90, 80, 20, 40, 5], [CX + 50, -100, 70, 26, 40, 6]].forEach(a => mesa(a[0], a[1], a[2], a[3], a[4], a[5], ['#c8a878', '#b89868', '#d4b488', '#a88858']));
  A('camp', CX, 1.2, 0);

  // =================== ORDERLY: the enlistment room ===================
  const OZ = -150; const g0 = new THREE.Group(); const wm = toon('#d9cdb2'), fm = toon('#6a5440');
  g0.add(at(box(8, 0.1, 7, '#6a5440', { name: 'floor', mat: fm, ink: 0 }), 0, -0.035, 0), at(box(8, 3.4, 0.2, '#d9cdb2', { name: 'back_wall', mat: wm, ink: 0 }), 0, 1.7, -3.5), at(box(0.2, 3.4, 7, '#d9cdb2', { name: 'left_wall', mat: wm, ink: 0 }), -4, 1.7, 0));
  const rw = new THREE.Group(); rw.add(at(box(0.2, 3.4, 2.4, '#d9cdb2', { mat: wm, ink: 0, name: 'right_wall' }), 0, 1.7, -2.3), at(box(0.2, 3.4, 2.4, '#d9cdb2', { mat: wm, ink: 0, name: 'right_wall' }), 0, 1.7, 2.3), at(box(0.2, 0.8, 2.2, '#d9cdb2', { mat: wm, ink: 0, name: 'right_wall' }), 0, 0.4, 0), at(box(0.2, 0.6, 2.2, '#d9cdb2', { mat: wm, ink: 0, name: 'right_wall' }), 0, 3.1, 0)); g0.add(at(rw, 4, 0, 0));
  at(g0, 0, 0, OZ); scene.add(g0);
  const desk = new THREE.Group(); desk.name = 'desk'; desk.add(at(box(2.2, 0.08, 1.1, '#5e3b22', { name: 'desk_top' }), 0, 0.8, 0)); for (const [x, z] of [[-1.0, -0.45], [1.0, -0.45], [-1.0, 0.45], [1.0, 0.45]]) desk.add(at(box(0.1, 0.8, 0.1, '#4a2e1a', { name: 'desk_leg' }), x, 0.4, z));
  const tw = new THREE.Group(); tw.name = 'typewriter'; tw.add(at(box(0.45, 0.14, 0.38, '#2a2a2c', { name: 'typewriter_body' }), 0, 0.07, 0), at(cyl(0.035, 0.035, 0.5, '#1e1e20', { seg: 10, name: 'platen' }), 0, 0.17, -0.12)); tw.children[1].rotation.z = Math.PI / 2; desk.add(at(tw, 0.3, 0.84, 0.0));
  const form = sign(0.42, 0.56, (g, w, h) => { g.fillStyle = '#f3ead4'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2018'; g.font = FONT(800, 22); g.fillText('ENLISTMENT RECORD', 14, 34); g.font = HAND(26); g.fillText('Name:  Wojtek', 16, 84); g.fillText('Rank:  Private', 16, 122); g.fillText('Unit:  22nd Artillery', 16, 160); g.fillText('          Supply Company', 16, 192); g.font = HAND(22); g.fillText('Species: bear', 16, 236); }, 'enlistment_form');
  form.rotation.x = -Math.PI / 2; desk.add(at(form, -0.45, 0.845, 0.15)); form.rotation.z = 0.08;
  at(desk, 0, 0, OZ - 0.6); scene.add(desk); A('desk', 0, 0.86, OZ - 0.45); A('form', -0.45, 0.85, OZ - 0.45);
  const cab = box(0.7, 1.4, 0.6, '#6e7268', { name: 'filing_cabinet' }); at(cab, 2.6, 0.7, OZ - 3.0); scene.add(cab);
  const wmap = sign(1.8, 1.2, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6d5536'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); g.strokeStyle = '#8a1c16'; g.lineWidth = 6; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(w * 0.85, h * 0.75); g.quadraticCurveTo(w * 0.6, h * 0.5, w * 0.3, h * 0.25); g.stroke(); g.fillStyle = '#2a2018'; g.font = FONT(700, 26); g.fillText('IRAN', w * 0.75, h * 0.88); g.fillText('ITALY', w * 0.2, h * 0.2); }, 'wall_map');
  at(wmap, -0.6, 2.0, OZ - 3.38); scene.add(wmap); A('orderly', 0, 1.4, OZ);

  // =================== CASSINO: Monte Cassino, 1944 ===================
  const KX = -150; surface(KX, 0, 50, 30, '#8a7a5a', 'patch');
  [[KX - 10, -80, 90, 60, 60, 11, ['#8a8478', '#7a7468', '#9a948a', '#6e685e']], [KX + 60, -70, 60, 40, 50, 12, ['#8a8478', '#7a7468', '#9a948a', '#6e685e']]].forEach(a => mesa(...a));
  const mon = new THREE.Group(); mon.name = 'monastery_ruins'; for (let i = 0; i < 9; i++) { const b = box(6 + R() * 6, 4 + R() * 6, 6 + R() * 6, '#d8d2c4', { name: 'ruin_walls' }); at(b, (i % 3 - 1) * 9 + R() * 3, 3, Math.floor(i / 3) * 8 - 8); mon.add(b); }
  at(mon, KX - 6, 48, -80); scene.add(mon); A('monastery', KX - 6, 55, -80);
  const gun = (x, z, ry) => { const g = new THREE.Group(); g.name = 'field_gun'; const bar = cyl(0.08, 0.11, 2.6, '#4f5440', { seg: 12, name: 'gun_barrel' }); bar.rotation.x = Math.PI / 2 - 0.35; g.add(at(bar, 0, 1.3, -1.0));
    g.add(at(box(1.6, 1.0, 0.08, '#4f5440', { name: 'gun_shield' }), 0, 1.0, -0.1)); for (const s of [-1, 1]) { const wh = cyl(0.55, 0.55, 0.18, '#1e1e22', { seg: 18, name: 'tyre' }); wh.rotation.z = Math.PI / 2; g.add(at(wh, s * 0.85, 0.55, 0.2)); }
    const trail = box(0.2, 0.15, 2.4, '#4f5440', { name: 'gun_trail' }); trail.rotation.x = 0.18; g.add(at(trail, 0, 0.35, 1.3)); at(g, x, 0, z, ry); scene.add(g); return g; };
  gun(KX - 4, -6, 0.2); gun(KX + 5, -7, -0.15); A('gun', KX - 4, 1.1, -6);
  crateRow(KX - 1.5, -1.0, 0.1, 4, 2, 'crates'); crateRow(KX + 3.5, -3.0, -0.2, 3, 1, 'crates'); A('crates', KX - 1.5, 0.6, -1.0);
  const bt = truck(KX + 6, 3.0, -0.6, 'army_truck', true); A('badge', KX + 6 + Math.cos(0.6) * 0.2 + Math.sin(-0.6) * 0.96 * 0, 1.4, 3.0 + 0.96);
  bt.updateMatrixWorld(true); const bb = bt.getObjectByName('company_badge'); if (bb) { const v = new THREE.Vector3(); bb.getWorldPosition(v); W.anchors.badge.copy(v); W.badgeNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(bt.quaternion); }
  for (let i = 0; i < 10; i++) { const st2 = box(1.4 + R(), 0.5 + R() * 0.4, 0.6, '#9a948a', { name: 'stone_wall' }); at(st2, KX - 14 + i * 1.5, 0.3, -12 + R(), R() * 0.2); scene.add(st2); }
  for (let i = 0; i < 6; i++) tree(KX - 20 + i * 8 + R() * 3, -16 - R() * 4, 4 + R(), 40 + i, '#6e7a4e');
  const smokes = []; for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), toon('#8a8680', { transparent: true, opacity: 0.4 })); scene.add(p); smokes.push([p, i]); }
  W.update.push(t => smokes.forEach(([p, i]) => { const u = ((t * 0.08 + i / 8) % 1); p.position.set(KX - 20 + i * 4, 4 + u * 25, -40 - i * 3); p.scale.setScalar(2 + u * 6); p.material.opacity = 0.35 * (1 - u); }));
  A('cassino', KX, 1.2, 0);

  // =================== ZOO: Edinburgh Zoo, the bear enclosure ===================
  const ZZ = 150; surface(0, ZZ + 6, 30, 8, '#8a8a84', 'path');
  const pit = new THREE.Group(); pit.name = 'enclosure';
  for (let i = 0; i < 9; i++) { const rk = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + R() * 1.6, 1), toon('#8a8478')); rk.scale.y = 0.7; rk.castShadow = rk.receiveShadow = true; rk.name = 'rock_boulder'; at(rk, -8 + i * 2.2 + R(), 0.6, -4 - R() * 3); pit.add(rk); }
  const pool = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), toon('#5a8a9a', { emissive: '#1d3a4a', emissiveIntensity: 0.2, ...OFF })); pool.rotation.x = -Math.PI / 2; pool.scale.set(1.6, 1, 1); at(pool, 4, 0.04, 0); pit.add(pool);
  const grassP = new THREE.Mesh(new THREE.PlaneGeometry(20, 10), toon('#6a8a4a', OFF)); grassP.rotation.x = -Math.PI / 2; grassP.name = 'lawn'; grassP.receiveShadow = true; at(grassP, 0, 0.025, -1.5); pit.add(grassP);
  at(pit, 0, 0, ZZ); scene.add(pit);
  for (let x = -10; x <= 10; x += 1.2) { const p = cyl(0.04, 0.04, 1.1, '#2a2a2c', { seg: 6, name: 'railing_post' }); at(p, x, 0.55, ZZ + 3.6); scene.add(p); }
  for (const y of [0.5, 1.05]) { const r1 = cyl(0.03, 0.03, 20.4, '#2a2a2c', { seg: 6, name: 'railing', ink: 0 }); r1.rotation.z = Math.PI / 2; at(r1, 0, y, ZZ + 3.6); scene.add(r1); }
  const zsign = sign(1.6, 0.9, (g, w, h) => { g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8e4da'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#e8e4da'; g.textAlign = 'center'; g.font = FONT(800, 46); g.fillText('BROWN BEAR', w / 2, 70); g.font = HAND(56); g.fillText('Wojtek', w / 2, 132); }, 'zoo_sign');
  at(zsign, -6.5, 1.5, ZZ + 3.9); scene.add(zsign); scene.add(at(cyl(0.05, 0.05, 1.2, '#2a2a2c', { seg: 6, name: 'sign_post' }), -6.5, 0.6, ZZ + 3.95)); A('zooSign', -6.5, 1.5, ZZ + 3.9);
  [[-14, ZZ - 8, 7, 51], [12, ZZ - 9, 8, 52], [-12, ZZ + 12, 6, 53], [14, ZZ + 10, 7, 54]].forEach(a => tree(a[0], a[1], a[2], a[3], '#4f6e3e'));
  A('zoo', 0, 1.2, ZZ); A('pit', 0, 0.6, ZZ - 1);

  // =================== GARDENS: Princes Street Gardens, today (statue) ===================
  const GX = -150, GZ = 150; const lawn = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), toon('#5f8a42', OFF)); lawn.rotation.x = -Math.PI / 2; lawn.name = 'lawn'; lawn.receiveShadow = true; at(lawn, GX, 0.02, GZ); scene.add(lawn);
  surface(GX, GZ + 4, 40, 3.2, '#b8ab94', 'path');
  const plinth = box(3.4, 0.7, 1.6, '#8a8680', { name: 'granite_plinth' }); at(plinth, GX, 0.35, GZ); scene.add(plinth); A('plinth', GX, 1.6, GZ); W.statueBase = new THREE.Vector3(GX, 0.7, GZ);
  const plaque = sign(1.2, 0.4, (g, w, h) => { g.fillStyle = '#6a5a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d8a8'; g.textAlign = 'center'; g.font = FONT(800, 34); g.fillText('WOJTEK', w / 2, 46); g.font = HAND(26); g.fillText('the soldier bear', w / 2, 70); }, 'plaque'); at(plaque, GX, 0.38, GZ + 0.81); scene.add(plaque);
  const crag = new THREE.Group(); crag.name = 'castle_rock'; const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(30, 2), toon('#6e6a62')); rock.scale.set(1.8, 0.8, 1); rock.name = 'mesa_rock'; crag.add(at(rock, 0, 0, 0));
  for (let i = 0; i < 7; i++) crag.add(at(box(6 + R() * 8, 6 + R() * 8, 6 + R() * 5, '#8a8478', { name: 'castle_walls' }), -22 + i * 7, 26 + R() * 3, (R() - .5) * 6));
  at(crag, GX + 10, 0, GZ - 110); scene.add(crag);
  [[GX - 14, GZ - 8, 7, 61], [GX + 13, GZ - 10, 8, 62], [GX - 16, GZ + 10, 6.5, 63], [GX + 15, GZ + 9, 7, 64]].forEach(a => tree(a[0], a[1], a[2], a[3], '#4f6e3e'));
  A('gardens', GX, 1.2, GZ);

  // engine hooks this world does not move
  W.lampLight = new THREE.PointLight('#ffb862', 0, 6, 1.5); scene.add(W.lampLight);
  W.truck = new THREE.Group(); scene.add(W.truck); W.truckAt = () => ({ x: 0, y: 0, pitch: 0, roll: 0 }); A('truck', 0, 0, 0);
  W.ground = ground; return W;
}

export const LIGHTS = {
  day:      { sun: '#fff1dc', sunI: 2.6, sunDir: [-0.45, 0.62, 0.65], hemiSky: '#e6eefc', hemiGround: '#9c835c', hemiI: 1.15, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#d8e4ee', fogN: 30, fogF: 140, card: '#ffffff', grade: { warm: 0.0, sat: 1.1 }, sky: { turbidity: 3, rayleigh: 1.1, mie: 0.004 }, exposure: 0.62 },
  golden:   { sun: '#ffd3a0', sunI: 2.5, sunDir: [-0.55, 0.32, 0.78], hemiSky: '#ffe6c8', hemiGround: '#7f6a4c', hemiI: 1.0, skyTop: '#5f90c8', skyHor: '#fbd6a6', sunCol: '#ffbe70', fog: '#ecd2ae', fogN: 26, fogF: 140, card: '#fff1df', grade: { warm: 0.01, sat: 1.1 }, sky: { turbidity: 3.5, rayleigh: 1.6, mie: 0.005 }, exposure: 0.66 },
  interior: { sun: '#fff0d8', sunI: 2.2, sunDir: [0.9, 0.45, 0.2], hemiSky: '#f4e6d0', hemiGround: '#6a4a30', hemiI: 1.25, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#e8dcc4', fogN: 40, fogF: 140, card: '#fff6ea', grade: { warm: 0.0, sat: 1.0 }, sky: { turbidity: 2.5, rayleigh: 1.0, mie: 0.003 }, exposure: 0.62 },
  smoky:    { sun: '#ffd8b0', sunI: 2.2, sunDir: [-0.6, 0.45, 0.6], hemiSky: '#d8d0c4', hemiGround: '#6a5a44', hemiI: 1.0, skyTop: '#8a9ab0', skyHor: '#d8ccb8', sunCol: '#ffcf9a', fog: '#c8bca8', fogN: 22, fogF: 120, card: '#fff4e8', grade: { warm: 0.01, sat: 0.95 }, sky: { turbidity: 9, rayleigh: 2.4, mie: 0.012 }, exposure: 0.7 },
  overcast: { sun: '#e8ecf0', sunI: 1.6, sunDir: [-0.3, 0.8, 0.5], hemiSky: '#c8d0da', hemiGround: '#5a6a4a', hemiI: 1.4, skyTop: '#8a9aac', skyHor: '#c8d0d8', sunCol: '#e0e6ec', fog: '#c0c8d0', fogN: 28, fogF: 130, card: '#ffffff', grade: { warm: -0.01, sat: 1.05 }, sky: { turbidity: 10, rayleigh: 3.0, mie: 0.02 }, exposure: 0.72 },
};
