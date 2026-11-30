// "Mike the Headless Chicken": six places in one scene, far apart, fog keeps them apart.
//   FARM (0,0,0) Fruita 1945 · LAB (0,0,-150) University of Utah · FAIR (150,0,0) sideshow · ROAD (-150,0,0) touring car
//   MOTEL (0,0,150) Phoenix 1947 night · FEST (-150,0,150) Fruita today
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

export const ZONES = { FARM: [0, 0, 0], LAB: [0, 0, -150], FAIR: [150, 0, 0], ROAD: [-150, 0, 0], MOTEL: [0, 0, 150], FEST: [-150, 0, 150] };

export function buildWorld(scene) {
  const R = rng(1945), W = { anchors: {}, update: [], ev: {} };
  const A = (k, x, y, z) => (W.anchors[k] = new THREE.Vector3(x, y, z));
  const OFF = { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 };

  // ---------- sky + ground ----------
  const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uSunCol; varying vec3 vP;
      void main(){ float h = clamp(vP.y, 0.0, 1.0); vec3 c = mix(uHor, uTop, pow(h, 0.55)); float s = max(dot(vP, normalize(uSun)), 0.0);
        c += uSunCol * (pow(s, 12.0) * 0.35 + pow(s, 600.0) * 3.0); gl_FragColor = vec4(c, 1.0); }` }));
  sky.name = 'sky'; scene.add(sky); W.sky = skyU;
  const groundTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#c9b48a'; g.fillRect(0, 0, w, h); const r = rng(7);
    for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h, rad = 30 + r() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() > .5 ? '214,196,150' : '184,164,118'; gr.addColorStop(0, `rgba(${c},.35)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); } });
  groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping; groundTex.repeat.set(4, 4);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), toon('#ffffff', { map: groundTex })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'ground'; scene.add(ground);
  const patch = (x, z, w, d, col, ry = 0, name = 'patch') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(col, { transparent: true, opacity: 0.95, depthWrite: false, ...OFF })); m.rotation.x = -Math.PI / 2; m.rotation.z = ry; m.position.set(x, 0.02, z); m.receiveShadow = true; m.name = name; scene.add(m); return m; };
  const room = (cx, cz, wallCol, floorCol, wallTex) => { const g = new THREE.Group(); const wm = toon(wallTex ? '#ffffff' : wallCol, wallTex ? { map: wallTex } : {}), fm = toon(floorCol);
    g.add(at(box(8, 0.1, 7, floorCol, { name: 'floor', mat: fm, ink: 0 }), 0, -0.035, 0), at(box(8, 3.4, 0.2, wallCol, { name: 'back_wall', mat: wm, ink: 0 }), 0, 1.7, -3.5), at(box(0.2, 3.4, 7, wallCol, { name: 'left_wall', mat: wm, ink: 0 }), -4, 1.7, 0));
    const rw = new THREE.Group(); rw.add(at(box(0.2, 3.4, 2.4, wallCol, { mat: wm, ink: 0, name: 'right_wall' }), 0, 1.7, -2.3), at(box(0.2, 3.4, 2.4, wallCol, { mat: wm, ink: 0, name: 'right_wall' }), 0, 1.7, 2.3), at(box(0.2, 0.8, 2.2, wallCol, { mat: wm, ink: 0, name: 'right_wall' }), 0, 0.4, 0), at(box(0.2, 0.6, 2.2, wallCol, { mat: wm, ink: 0, name: 'right_wall' }), 0, 3.1, 0)); g.add(at(rw, 4, 0, 0));
    g.add(at(box(0.08, 0.08, 2.2, '#5b3a22', { name: 'window_bar' }), 4, 1.95, 0));   // one cross bar only: the motel fly-through passes the window
    at(g, cx, 0, cz); scene.add(g); return g; };
  const mesa = (x, z, w, h, d, seed) => { const r2 = rng(seed), g = new THREE.Group(); g.name = 'mesa'; const cols = ['#b8553a', '#c8683f', '#a8492f', '#d4855a'];
    let y = 0; for (let k = 0; k < 4; k++) { const hh = h * (0.18 + r2() * 0.12), ww = w * (1 - k * 0.12), dd = d * (1 - k * 0.1); const b = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, dd), toon(cols[k % 4])); b.position.set((r2() - .5) * w * 0.08, y + hh / 2, 0); g.add(b); y += hh; }
    at(g, x, 0, z, (r2() - .5) * 0.4); scene.add(g); return g; };
  const tree = (x, z, h, seed, fruit) => { const r2 = rng(seed), g = new THREE.Group(); g.name = fruit ? 'fruit_tree' : 'tree';
    g.add(at(cyl(0.12 * h / 4, 0.2 * h / 4, h * 0.55, '#6e4a30', { seg: 8, name: 'trunk', ink: 0.8 }), 0, h * 0.27, 0));
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8 + r2() * 0.6, 1), toon(i % 2 ? '#5f8a42' : '#6f9a4c')); b.castShadow = true; inked(b, 0.8); b.scale.y = 0.75; g.add(at(b, (r2() - .5) * 1.4, h * 0.65 + r2() * 0.6, (r2() - .5) * 1.2));
      if (fruit) for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), toon('#d8473c')); g.add(at(f, (r2() - .5) * 1.9, h * 0.55 + r2() * 1.1, 0.5 + r2() * 0.4)); } }
    at(g, x, 0, z); scene.add(g); return g; };
  const sign = (w, h, draw, name) => { const t = canvasTex(Math.round(w * 200), Math.round(h * 200), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: t })); m.name = name; m.castShadow = true; return m; };
  const bunting = (x0, y0, z0, x1, y1, z1, n, seed) => { const r2 = rng(seed), g = new THREE.Group(); g.name = 'bunting'; const cols = ['#d8473c', '#f2c230', '#2f7fa0', '#5a9a4a', '#f28c5a'];
    const line = cyl(0.01, 0.01, Math.hypot(x1 - x0, y1 - y0, z1 - z0), '#3a3a36', { seg: 4, ink: 0, cast: false, name: 'string' }); line.position.set((x0 + x1) / 2, (y0 + y1) / 2 - 0.15, (z0 + z1) / 2); line.lookAt(x1, y1 - 0.15, z1); line.rotateX(Math.PI / 2); g.add(line);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, sag = Math.sin(u * Math.PI) * 0.3; const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 3), toon(cols[Math.floor(r2() * cols.length)])); f.rotation.x = Math.PI; f.position.set(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - sag - 0.3, z0 + (z1 - z0) * u); g.add(f); }
    scene.add(g); return g; };

  // =================== FARM (Fruita, 1945): house, coop, pen, chopping block, orchard, red mesas ===================
  patch(0, 0, 26, 18, '#b89a6a');
  const house = new THREE.Group(); house.name = 'farmhouse';
  const wallTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(110,90,60,.22)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32 + 30, w, 3); });
  house.add(at(box(6, 2.8, 4.4, '#ffffff', { name: 'walls', mat: toon('#ffffff', { map: wallTex }) }), 0, 1.4, 0));
  const roofShape = new THREE.Shape([new THREE.Vector2(-3.4, 0), new THREE.Vector2(3.4, 0), new THREE.Vector2(0, 1.7)]);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: 5.4, bevelEnabled: false }), toon('#7a3a2c')); roof.name = 'roof'; roof.castShadow = true; inked(roof, 0.9); house.add(at(roof, 0, 2.8, -2.7));
  house.add(at(box(6.6, 0.08, 1.8, '#7a3a2c', { name: 'porch_roof' }), 0, 2.45, 3.0)); for (const x of [-3, -1, 1, 3]) house.add(at(cyl(0.06, 0.06, 2.4, '#efe6d2', { seg: 6, name: 'porch_post' }), x, 1.2, 3.8));
  house.add(at(box(0.9, 1.9, 0.08, '#5a7a8a', { name: 'door' }), 0.4, 0.95, 2.22), at(box(1.0, 0.9, 0.08, '#4e6878', { name: 'window' }), -1.8, 1.6, 2.22), at(box(1.0, 0.9, 0.08, '#4e6878', { name: 'window' }), 2.2, 1.6, 2.22));
  at(house, -9, 0, -4, 0.15); scene.add(house); A('house', -9, 1.6, -4);
  const coop = new THREE.Group(); coop.name = 'coop'; coop.add(at(box(2.4, 1.5, 1.8, '#a8784a', { name: 'coop_walls' }), 0, 0.75 + 0.3, 0));
  const cr = box(2.7, 0.08, 2.2, '#6e4a30', { name: 'coop_roof' }); cr.rotation.x = 0.25; coop.add(at(cr, 0, 2.0, 0)); coop.add(at(box(0.5, 0.6, 0.06, '#2a1a12', { name: 'coop_hole', ink: 0 }), 0.4, 0.7, 0.92));
  for (const [x, z] of [[-1.1, -0.8], [1.1, -0.8], [-1.1, 0.8], [1.1, 0.8]]) coop.add(at(cyl(0.06, 0.06, 0.6, '#6e4a30', { seg: 6, name: 'coop_leg' }), x, 0.3, z));
  const ramp = box(0.45, 0.05, 1.2, '#8a6440', { name: 'ramp' }); ramp.rotation.x = 0.45; coop.add(at(ramp, 0.4, 0.3, 1.4)); at(coop, 4.5, 0, -4.5, -0.3); scene.add(coop); A('coop', 4.5, 1.0, -4.5);
  // pen: posts and a light chicken-wire mesh (low contrast so it never shimmers)
  const wireTex = canvasTex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(80,80,80,.55)'; g.lineWidth = 1.5; for (let x = -h; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); g.beginPath(); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke(); } });
  wireTex.wrapS = THREE.RepeatWrapping;
  const pen = [[1, -8, 9, -8], [9, -8, 9, -1.5], [1, -8, 1, -3.5]];
  for (const [x0, z0, x1, z1] of pen) { const L = Math.hypot(x1 - x0, z1 - z0); const t = wireTex.clone(); t.repeat.set(L / 1.2, 1); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.1), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.position.set((x0 + x1) / 2, 0.55, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); m.name = 'chicken_wire'; scene.add(m);
    for (let k = 0; k <= Math.ceil(L / 2); k++) { const u = k / Math.ceil(L / 2); scene.add(at(cyl(0.05, 0.05, 1.2, '#7a5a3a', { seg: 6, name: 'pen_post' }), x0 + (x1 - x0) * u, 0.6, z0 + (z1 - z0) * u)); } }
  // chopping block + axe
  const block = new THREE.Group(); block.name = 'chopping_block'; block.add(at(cyl(0.32, 0.36, 0.55, '#8a6440', { seg: 14, name: 'stump' }), 0, 0.275, 0)); const top = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), toon('#c9a070', OFF)); top.rotation.x = -Math.PI / 2; block.add(at(top, 0, 0.552, 0));
  const axe = new THREE.Group(); axe.name = 'axe'; axe.add(at(cyl(0.025, 0.03, 0.75, '#a8784a', { seg: 6, name: 'axe_handle' }), 0, 0.37, 0)); axe.add(at(box(0.04, 0.16, 0.22, '#8d9299', { name: 'axe_head' }), 0, 0.72, 0.08)); axe.rotation.z = 0.9; axe.rotation.y = 0.4; block.add(at(axe, 0.1, 0.5, 0));
  at(block, 1.2, 0, 1.6); scene.add(block); A('block', 1.2, 0.6, 1.6);
  // feathers puff on the chop (event 'chop')
  const feathers = []; for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.03), new THREE.MeshBasicMaterial({ color: i % 2 ? '#c4562c' : '#e07a3a', side: THREE.DoubleSide, transparent: true, opacity: 0 })); scene.add(f); feathers.push([f, R() * 6.28, 0.6 + R() * 1.2, R()]); }
  W.update.push((t, ev) => { const u = ev.chop == null ? -1 : t - ev.chop; feathers.forEach(([f, a, sp, r]) => { if (u < 0 || u > 2.2) { f.material.opacity = 0; return; } f.material.opacity = 1 - u / 2.2; f.position.set(1.2 + Math.cos(a) * sp * u * 0.5, 0.7 + u * 0.9 - u * u * 0.35 + Math.sin(u * 6 + r * 9) * 0.05, 1.6 + Math.sin(a) * sp * u * 0.5); f.rotation.set(u * 5 + r, u * 3, u * 7); }); });
  // feed + water dish in the yard, the dropper on a crate by the porch
  const dish = cyl(0.22, 0.18, 0.06, '#8d9299', { seg: 16, name: 'water_dish' }); at(dish, 2.8, 0.03, -1.0); scene.add(dish);
  const fcrate = box(0.6, 0.45, 0.45, '#9a6e44', { name: 'feed_crate' }); at(fcrate, -4.2, 0.225, 0.4, 0.2); scene.add(fcrate);
  const dropper = new THREE.Group(); dropper.name = 'dropper'; dropper.add(at(cyl(0.012, 0.012, 0.12, '#dfe9ee', { seg: 8, name: 'dropper_glass', ink: 0.5 }), 0, 0.06, 0), at(cyl(0.018, 0.018, 0.04, '#b3261e', { seg: 8, name: 'dropper_bulb', ink: 0.5 }), 0, 0.14, 0)); dropper.rotation.z = Math.PI / 2; at(dropper, -4.15, 0.47, 0.42, 0.3); scene.add(dropper); A('dropper', -4.15, 0.48, 0.42);
  for (let i = 0; i < 8; i++) tree(16 + (i % 4) * 4.5, -6 - Math.floor(i / 4) * 5, 3.6, 50 + i, true);
  [[-18, 8, 4.5, 61], [20, 6, 5, 62], [-22, -14, 5.5, 63]].forEach(a => tree(...a));
  [[-60, -95, 50, 22, 30, 1], [5, -110, 70, 28, 30, 2], [70, -100, 50, 20, 26, 3], [-110, -80, 40, 18, 24, 4]].forEach(a => mesa(...a));
  A('farm', 0, 0.6, 0); A('yard', 2.5, 0.3, -1.5);

  // =================== LAB (University of Utah) ===================
  const LZ = -150; const tile = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d8e6d8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,120,90,.25)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(3, 1.4); room(0, LZ, '#d8e6d8', '#6a5a4a', tile);
  const board = sign(3.0, 1.6, (g, w, h) => { g.fillStyle = '#2f3d35'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6e4a30'; g.lineWidth = 22; g.strokeRect(0, 0, w, h); g.strokeStyle = '#eef2ea'; g.fillStyle = '#eef2ea'; g.lineWidth = 6;
    g.beginPath(); g.ellipse(w * .36, h * .62, 120, 80, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * .36 + 90, h * .5); g.quadraticCurveTo(w * .36 + 130, h * .25, w * .36 + 120, h * .14); g.stroke();
    g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w * .36 + 120, h * .16, 18, 0, 7); g.fill(); g.strokeStyle = '#f2c230'; g.beginPath(); g.moveTo(w * .36 + 140, h * .16); g.lineTo(w * .7, h * .16); g.stroke();
    g.fillStyle = '#eef2ea'; g.font = FONT(700, 46); g.fillText('BRAIN STEM', w * .71, h * .2); g.font = HAND(54); g.fillText('breathing, heart,', w * .62, h * .5); g.fillText('digestion = OK', w * .62, h * .66); g.font = HAND(70); g.fillText('?!', w * .12, h * .3); }, 'chalkboard');
  at(board, -0.4, 1.9, LZ - 3.38); scene.add(board); A('board', -0.4, 1.9, LZ - 3.38); A('boardText', 0.55, 1.85, LZ - 3.38);
  const bench = new THREE.Group(); bench.name = 'lab_bench'; bench.add(at(box(3.0, 0.08, 1.1, '#2a2a2e', { name: 'bench_top' }), 0, 0.92, 0), at(box(2.9, 0.88, 1.0, '#7a8a8a', { name: 'bench_base' }), 0, 0.44, 0));
  const scope = new THREE.Group(); scope.name = 'microscope'; scope.add(at(box(0.22, 0.04, 0.26, '#2a2a2e'), 0, 0.02, 0), at(box(0.05, 0.3, 0.06, '#2a2a2e'), 0, 0.17, -0.08), at(cyl(0.035, 0.035, 0.22, '#d9d4c8', { seg: 10 }), 0, 0.3, -0.02)); scope.children[2].rotation.x = 0.4; bench.add(at(scope, 1.1, 0.96, -0.2));
  [['#5a9a4a', 0.75], ['#2f7fa0', 0.9], ['#d8473c', 0.6]].forEach(([c, x], i) => { const fl = new THREE.Group(); const glass = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 14), new THREE.MeshToonMaterial({ color: '#e8f2f2', gradientMap: null, transparent: true, opacity: 0.55 })); fl.add(at(glass, 0, 0.1, 0)); const liq = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 14), toon(c, { emissive: c, emissiveIntensity: 0.35 })); fl.add(at(liq, 0, 0.05, 0)); bench.add(at(fl, -x, 0.96, 0.2 - i * 0.15)); });
  const tray = box(0.7, 0.03, 0.5, '#e8e4da', { name: 'exam_tray', ink: 0.6 }); bench.add(at(tray, 0, 0.975, 0.1));
  at(bench, 0, 0, LZ - 0.6); scene.add(bench); A('bench', 0, 1.0, LZ - 0.5); A('lab', 0, 1.4, LZ);
  const shelf = box(1.6, 2.2, 0.4, '#6e5a44', { name: 'shelf' }); at(shelf, -3.2, 1.1, LZ - 3.1); scene.add(shelf); for (let i = 0; i < 10; i++) scene.add(at(box(0.12, 0.34, 0.26, ['#7a2a1a', '#2a4a6a', '#5a6a2a', '#d9d4c8'][i % 4], { name: 'book', ink: 0.5 }), -3.85 + (i % 5) * 0.28, 0.9 + Math.floor(i / 5) * 0.7, LZ - 2.95));

  // =================== FAIR (the sideshow) ===================
  const FX = 150;
  patch(FX, 0, 30, 24, '#a89070');
  const stripe = canvasTex(512, 128, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f3ead4' : '#c8302a'; g.fillRect(i * 32, 0, 32, h); } }); stripe.wrapS = THREE.RepeatWrapping; stripe.repeat.set(3, 1);
  const tent = new THREE.Group(); tent.name = 'tent'; const tw = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 3.2, 40, 1, true, 0.35, Math.PI * 2 - 0.7), toon('#ffffff', { map: stripe, side: THREE.DoubleSide })); tw.name = 'tent_wall'; tw.castShadow = true; tent.add(at(tw, 0, 1.6, 0));
  const troof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.2, 40), toon('#ffffff', { map: stripe })); troof.name = 'tent_roof'; troof.castShadow = true; inked(troof, 0.9); tent.add(at(troof, 0, 4.8, 0)); tent.add(at(cyl(0.06, 0.06, 1.4, '#6e4a30', { seg: 6 }), 0, 7.0, 0));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), toon('#f2c230', { side: THREE.DoubleSide })); tent.add(at(flag, 0.35, 7.5, 0)); W.update.push(t => { flag.rotation.y = Math.sin(t * 3) * 0.3; });
  const inside = new THREE.Mesh(new THREE.CircleGeometry(4.9, 32), toon('#3a2a22', OFF)); inside.rotation.x = -Math.PI / 2; tent.add(at(inside, 0, 0.03, 0));
  at(tent, FX, 0, -7, Math.PI / 2 + 0.0); scene.add(tent);
  const banner = sign(4.4, 1.5, (g, w, h) => { g.fillStyle = '#f2e2b0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a1c16'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#8a1c16'; g.textAlign = 'center'; g.font = FONT(800, 70); g.fillText('SEE MIKE', w / 2, 100); g.font = FONT(800, 96); g.fillText('THE HEADLESS CHICKEN', w / 2, 200); g.font = HAND(70); g.fillStyle = '#2a2018'; g.fillText('alive! alive! alive!', w / 2, 270); }, 'banner');
  at(banner, FX, 3.5, -1.6); scene.add(banner); for (const x of [-2.3, 2.3]) scene.add(at(cyl(0.07, 0.07, 4.4, '#6e4a30', { seg: 6, name: 'banner_pole' }), FX + x, 2.2, -1.62)); A('banner', FX, 3.5, -1.6);
  const booth = new THREE.Group(); booth.name = 'ticket_booth'; booth.add(at(box(1.4, 1.1, 0.9, '#c8302a', { name: 'booth_base' }), 0, 0.55, 0), at(box(1.6, 0.1, 1.1, '#f3ead4', { name: 'booth_top' }), 0, 2.1, 0)); for (const x of [-0.65, 0.65]) booth.add(at(cyl(0.04, 0.04, 1.0, '#f3ead4', { seg: 6 }), x, 1.6, 0.4));
  const price = sign(1.0, 0.5, (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2018'; g.textAlign = 'center'; g.font = FONT(800, 80); g.fillText('25¢', w / 2, 82); }, 'price'); booth.add(at(price, 0, 1.25, 0.46));
  at(booth, FX + 4.2, 0, 0.2, -0.3); scene.add(booth); A('price', FX + 4.15, 1.25, 0.6);
  const ped = new THREE.Group(); ped.name = 'pedestal'; ped.add(at(cyl(0.45, 0.5, 0.7, '#2f4a7a', { seg: 20, name: 'pedestal' }), 0, 0.35, 0)); const ptop = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), toon('#efe6d2', OFF)); ptop.rotation.x = -Math.PI / 2; ped.add(at(ptop, 0, 0.702, 0));
  at(ped, FX, 0, -0.4); scene.add(ped); A('pedestal', FX, 0.9, -0.4);
  // the syringe left on the pedestal stool after the show (seen only in the 'syringe' shot)
  const syr = new THREE.Group(); syr.name = 'syringe'; syr.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 12), toon('#cfe6ee', { emissive: '#5a7a88', emissiveIntensity: 0.6 })), 0, 0, 0), at(cyl(0.006, 0.006, 0.05, '#b8bcc2', { seg: 6, name: 'syringe_tip', ink: 0.4 }), 0, 0.105, 0), at(cyl(0.03, 0.03, 0.01, '#2a2a2e', { seg: 10, name: 'syringe_flange' }), 0, -0.08, 0), at(cyl(0.006, 0.006, 0.08, '#2a2a2e', { seg: 6, name: 'syringe_plunger' }), 0, -0.12, 0));
  syr.rotation.z = Math.PI / 2; syr.rotation.y = 0.4; at(syr, FX + 0.1, 0.72, -0.3); scene.add(syr); A('syringe', FX + 0.1, 0.72, -0.3);
  // string lights + lamp posts + Ferris wheel
  const bulbs = []; for (const [x0, z0, x1, z1] of [[FX - 7, 3, FX + 7, 3], [FX - 7, 3, FX - 6, -3], [FX + 7, 3, FX + 6.5, -3]]) for (let i = 0; i <= 12; i++) { const u = i / 12; const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd68a', toneMapped: false })); b.position.set(x0 + (x1 - x0) * u, 3.4 - Math.sin(u * Math.PI) * 0.45, z0 + (z1 - z0) * u); scene.add(b); bulbs.push(b); }
  for (const [x, z] of [[FX - 7, 3], [FX + 7, 3], [FX - 6, -3], [FX + 6.5, -3]]) scene.add(at(cyl(0.07, 0.08, 3.6, '#3a3a36', { seg: 6, name: 'light_pole' }), x, 1.8, z));
  W.bulbs = bulbs;
  const wheel = new THREE.Group(); wheel.name = 'ferris_wheel'; const rim = new THREE.Mesh(new THREE.TorusGeometry(7, 0.12, 8, 48), toon('#e8e4da')); wheel.add(rim); for (let i = 0; i < 12; i++) { const sp = cyl(0.05, 0.05, 7, '#e8e4da', { seg: 4, ink: 0, name: 'spoke' }); sp.rotation.z = i / 12 * Math.PI; wheel.add(sp); }
  const cabins = []; for (let i = 0; i < 12; i++) { const c = box(0.8, 0.7, 0.8, ['#d8473c', '#f2c230', '#2f7fa0'][i % 3], { name: 'cabin', ink: 0.7 }); wheel.add(c); cabins.push(c); }
  const wg = new THREE.Group(); wg.add(wheel); for (const x of [-3, 3]) { const leg = cyl(0.12, 0.15, 9.5, '#c9c6bd', { seg: 6, name: 'wheel_leg' }); leg.rotation.z = x > 0 ? -0.33 : 0.33; wg.add(at(leg, x * 0.55, -4.3, 0)); }
  at(wg, FX + 16, 9, -26, 0.4); scene.add(wg);
  W.update.push(t => { wheel.rotation.z = t * 0.25; cabins.forEach((c, i) => { const a = i / 12 * Math.PI * 2 + t * 0.25; c.position.set(Math.cos(a) * 7, Math.sin(a) * 7 - 0.5, 0); c.rotation.z = -t * 0.25; }); });
  [[FX - 15, -16, 5, 71], [FX + 18, 8, 5, 72], [FX - 18, 10, 4.5, 73]].forEach(a => tree(...a));
  A('fair', FX, 1.2, 0); A('tent', FX, 1.8, -7);

  // =================== ROAD (on tour across America) ===================
  const RX = -150;
  patch(RX, 0, 220, 4.2, '#7a7874', 0, 'road');
  for (let x = RX - 100; x < RX + 100; x += 6) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.14), toon('#f2e2b0', OFF)); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.03, 0); scene.add(d); }
  const cactus = (x, z, h, seed) => { const r2 = rng(seed), g = new THREE.Group(); g.name = 'cactus'; g.add(at(cyl(0.22, 0.25, h, '#5a8a4a', { seg: 10, name: 'cactus' }), 0, h / 2, 0)); for (const s of [-1, 1]) if (r2() > 0.3) { const a = cyl(0.13, 0.15, h * 0.35, '#5a8a4a', { seg: 8, name: 'cactus_arm' }); g.add(at(a, s * 0.45, h * (0.45 + r2() * 0.2), 0)); const e = cyl(0.13, 0.13, 0.45, '#5a8a4a', { seg: 8, name: 'cactus_elbow' }); e.rotation.z = Math.PI / 2; g.add(at(e, s * 0.25, h * 0.3, 0)); } at(g, x, 0, z); scene.add(g); };
  for (let i = 0; i < 26; i++) cactus(RX - 100 + i * 8 + R() * 4, (i % 2 ? 1 : -1) * (5 + R() * 12), 2 + R() * 2.2, 80 + i);
  [[RX - 60, -70, 50, 20, 30, 11], [RX + 20, -80, 60, 26, 30, 12], [RX + 80, -60, 40, 16, 24, 13], [RX - 20, 70, 50, 18, 26, 14]].forEach(a => mesa(...a));
  const roadSign = (x, z, txt) => { const s = sign(1.6, 0.6, (g, w, h) => { g.fillStyle = '#2f6b3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = FONT(700, 50); g.fillText(txt, w / 2, 76); }, 'road_sign'); at(s, x, 2.0, z, 0); scene.add(s); scene.add(at(cyl(0.04, 0.04, 2.0, '#8d9299', { seg: 6, name: 'sign_post' }), x, 1.0, z)); };
  roadSign(RX - 40, -3.2, 'SALT LAKE CITY'); roadSign(RX + 10, -3.2, 'NEXT SHOW  →'); roadSign(RX + 60, -3.2, 'PHOENIX');
  const car = new THREE.Group(); car.name = 'touring_car'; const CC = '#2f4a6a';
  car.add(at(box(2.0, 0.55, 1.6, CC, { name: 'car_hood' }), 1.3, 0.75, 0), at(box(1.6, 0.95, 1.65, CC, { name: 'car_cabin' }), -0.2, 1.05, 0), at(box(1.2, 0.5, 1.6, CC, { name: 'car_trunk' }), -1.5, 0.75, 0), at(box(1.4, 0.45, 1.5, '#9ec0d6', { name: 'car_windows', ink: 0 }), -0.2, 1.3, 0));
  const carWheels = []; for (const [x, z] of [[1.4, 0.85], [1.4, -0.85], [-1.4, 0.85], [-1.4, -0.85]]) { const wh = new THREE.Group(); const tyre = cyl(0.36, 0.36, 0.22, '#1e1e22', { seg: 18, name: 'tyre' }); tyre.rotation.x = Math.PI / 2; const hub = cyl(0.17, 0.17, 0.24, '#e8e4da', { seg: 6, name: 'whitewall', ink: 0.5 }); hub.rotation.x = Math.PI / 2; wh.add(tyre, hub); car.add(at(wh, x, 0.36, z)); carWheels.push(wh); }
  for (const z of [0.86, -0.86]) { const fe = cyl(0.42, 0.42, 0.2, CC, { seg: 16, name: 'fender' }); fe.rotation.x = Math.PI / 2; car.add(at(fe, 1.4, 0.55, z)); }
  car.add(at(cyl(0.11, 0.11, 0.08, '#f6e6b0', { seg: 12, name: 'headlamp' }), 2.32, 0.95, 0.55)); car.children[car.children.length - 1].rotation.z = Math.PI / 2;
  const trailer = new THREE.Group(); trailer.name = 'trailer'; trailer.add(at(box(2.2, 1.3, 1.5, '#f3ead4', { name: 'trailer_box' }), 0, 1.05, 0)); const tlabel = sign(2.0, 0.8, (g, w, h) => { g.fillStyle = '#f3ead4'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a1c16'; g.textAlign = 'center'; g.font = FONT(800, 60); g.fillText('MIKE', w / 2, 70); g.font = FONT(700, 34); g.fillText('THE HEADLESS CHICKEN', w / 2, 120); }, 'trailer_sign'); trailer.add(at(tlabel, 0, 1.1, 0.76));
  for (const z of [0.78, -0.78]) { const tw2 = cyl(0.3, 0.3, 0.2, '#1e1e22', { seg: 16, name: 'trailer_tyre' }); tw2.rotation.x = Math.PI / 2; trailer.add(at(tw2, 0, 0.3, z)); } trailer.add(at(box(0.8, 0.06, 0.06, '#3a3a36', { name: 'hitch' }), 1.45, 0.45, 0));
  car.add(at(trailer, -3.6, 0, 0)); scene.add(car); W.truck = car;
  W.truckAt = t => { const x = RX - 40 + (t - 30) * 6.5; const bump = Math.sin(t * 17) * 0.02; return { x, y: Math.abs(bump), pitch: Math.sin(t * 11) * 0.012, roll: 0 }; };
  W.update.push(t => { const s = W.truckAt(t); car.position.set(s.x, s.y, 0); car.rotation.set(0, 0, s.pitch); carWheels.forEach(w => (w.rotation.z = -t * 14)); W.anchors.truck.set(s.x, 1.1, 0); W.anchors.trailer.set(s.x - 3.6, 1.1, 0.8); });
  A('truck', RX, 1.1, 0); A('trailer', RX, 1.1, 0.8); A('road', RX, 0.8, 0);

  // =================== MOTEL (Phoenix, March 1947, night) ===================
  const MZ = 150; const paper = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9c9a0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(140,90,60,.25)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 8, h); }); paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.repeat.set(4, 1.5);
  room(0, MZ, '#d9c9a0', '#5a4636', paper);
  const bed = new THREE.Group(); bed.name = 'bed'; bed.add(at(box(2.0, 0.45, 2.4, '#7a5236', { name: 'bed_frame' }), 0, 0.225, 0), at(box(1.9, 0.18, 2.3, '#e8e4da', { name: 'mattress' }), 0, 0.54, 0), at(box(1.95, 0.08, 1.6, '#7a3a4a', { name: 'blanket' }), 0, 0.66, 0.35), at(box(1.4, 0.2, 0.45, '#f3ead4', { name: 'pillow' }), 0, 0.72, -0.9), at(box(2.0, 1.1, 0.12, '#6e4a30', { name: 'headboard' }), 0, 0.75, -1.2));
  at(bed, -1.6, 0, MZ - 1.8); scene.add(bed);
  const stand = box(0.5, 0.6, 0.45, '#6e4a30', { name: 'nightstand' }); at(stand, 0.2, 0.3, MZ - 2.7); scene.add(stand);
  const lamp = new THREE.Group(); lamp.name = 'lamp'; lamp.add(at(cyl(0.06, 0.1, 0.3, '#b89a54', { seg: 10 }), 0, 0.15, 0)); const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.24, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe0a0', side: THREE.DoubleSide, toneMapped: false })); lamp.add(at(shade, 0, 0.42, 0)); at(lamp, 0.2, 0.6, MZ - 2.7); scene.add(lamp);
  const lampLight = new THREE.PointLight('#ffb862', 0, 7, 1.4); lampLight.position.set(0.2, 1.2, MZ - 2.6); scene.add(lampLight); W.lampLight = lampLight;
  const crateM = new THREE.Group(); crateM.name = 'mike_crate'; crateM.add(at(box(0.9, 0.12, 0.7, '#9a6e44', { name: 'crate_floor', ink: 0.7 }), 0, 0.06, 0)); for (const [w, d, x, z] of [[0.9, 0.05, 0, 0.33], [0.9, 0.05, 0, -0.33], [0.05, 0.7, 0.43, 0], [0.05, 0.7, -0.43, 0]]) crateM.add(at(box(w, 0.3, d, '#9a6e44', { name: 'crate_wall', ink: 0.7 }), x, 0.15, z));
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.06, 16), toon('#d9b968')); crateM.add(at(straw, 0, 0.14, 0)); at(crateM, 1.6, 0, MZ - 1.0); scene.add(crateM); A('crate', 1.6, 0.5, MZ - 1.0);
  const suitcase = box(0.7, 0.45, 0.22, '#7a3a2c', { name: 'suitcase' }); at(suitcase, -0.6, 0.225, MZ + 0.6, 0.3); scene.add(suitcase);
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(320, 100, (g, w, h) => { g.fillStyle = '#0b1020'; g.fillRect(0, 0, w, h); g.shadowColor = '#ff4a5a'; g.shadowBlur = 18; g.fillStyle = '#ff6a78'; g.textAlign = 'center'; g.font = FONT(800, 70); g.fillText('MOTEL', w / 2, 75); }), toneMapped: false })); at(neon, 6.5, 3.3, MZ + 1.6, Math.PI / 2); scene.add(neon);   // faces the street: seen as the camera flies in
  const clock = sign(0.4, 0.4, (g, w, h) => { g.fillStyle = '#f3ead4'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill(); g.strokeStyle = '#2a2018'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, 14); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 22, h / 2 + 10); g.stroke(); }, 'clock'); at(clock, 1.6, 2.3, MZ - 3.38); scene.add(clock);
  A('motel', 0, 1.2, MZ); A('lamp', 0.2, 1.0, MZ - 2.7);

  // =================== FEST (Fruita today) ===================
  const EX = -150, EZ = 150;
  patch(EX, EZ, 40, 9, '#a6a29a', 0, 'road_street');
  const fronts = ['#c8683f', '#2f7fa0', '#e8cf86', '#5a9a4a', '#a33b32', '#efe6d2'];
  for (let i = 0; i < 6; i++) for (const side of [-1, 1]) { const x = EX - 15 + i * 6, z = EZ + side * 7.5; const b = box(5.4, 4 + (i % 3) * 0.8, 4, fronts[(i + (side > 0 ? 3 : 0)) % 6], { name: 'storefront' }); at(b, x, (4 + (i % 3) * 0.8) / 2, z + side * 2); scene.add(b);
    const win = box(3.2, 1.4, 0.08, '#4e6878', { name: 'shop_window', ink: 0.7 }); at(win, x, 1.3, z - side * 0.02); scene.add(win);
    const awn = box(4.0, 0.08, 1.2, ['#d8473c', '#f2c230', '#2f7fa0'][i % 3], { name: 'awning' }); awn.rotation.x = side * 0.3; at(awn, x, 2.6, z - side * 0.55); scene.add(awn); }
  for (let i = 0; i < 5; i++) bunting(EX - 16 + i * 8, 4.2, EZ - 7, EX - 12 + i * 8, 4.2, EZ + 7, 12, 90 + i);
  const fban = sign(9, 1.5, (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a1c16'; g.textAlign = 'center'; g.font = FONT(800, 150); g.fillText('MIKE THE HEADLESS CHICKEN', w / 2, 175); g.font = FONT(800, 92); g.fillStyle = '#2a2018'; g.fillText('FESTIVAL', w / 2, 275); }, 'festival_banner');
  at(fban, EX + 4, 5.2, EZ - 0.0, Math.PI / 2); scene.add(fban); for (const z of [-4.6, 4.6]) scene.add(at(cyl(0.1, 0.1, 6, '#3a3a36', { seg: 6, name: 'banner_pole' }), EX + 4, 3, EZ + z)); A('festBanner', EX + 4, 5.2, EZ);
  const balloons = []; for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), toon(['#d8473c', '#f2c230', '#2f7fa0', '#5a9a4a'][i % 4])); b.scale.y = 1.2; b.castShadow = true; inked(b, 0.6); scene.add(b); balloons.push([b, EX - 12 + R() * 24, EZ + (R() - .5) * 8, 3 + R() * 2, R() * 6]); }
  W.update.push(t => balloons.forEach(([b, x, z, y, ph]) => b.position.set(x + Math.sin(t * 0.7 + ph) * 0.2, y + Math.sin(t * 1.1 + ph) * 0.15, z)));
  const cert = sign(1.3, 0.95, (g, w, h) => { g.fillStyle = '#f6efd8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b89a54'; g.lineWidth = 16; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#2a2018'; g.textAlign = 'center';
    g.font = FONT(800, 30); g.fillText('WORLD RECORD', w / 2, 46); g.font = HAND(24); g.fillText('longest surviving', w / 2, 74); g.fillText('headless chicken', w / 2, 98); g.font = FONT(800, 38); g.fillStyle = '#8a1c16'; g.fillText('MIKE', w / 2, 138); g.font = HAND(20); g.fillStyle = '#2a2018'; g.fillText('18 months · Fruita, Colorado', w / 2, 166); }, 'record_certificate');
  at(cert, EX - 3, 1.45, EZ - 7.42, 0); scene.add(cert); A('cert', EX - 3, 1.45, EZ - 7.42);
  A('fest', EX, 1.2, EZ);

  W.ground = ground; return W;
}

export const LIGHTS = {
  day:    { sun: '#fff4e2', sunI: 2.5, sunDir: [-0.45, 0.62, 0.65], hemiSky: '#e6eefc', hemiGround: '#9c835c', hemiI: 1.15, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#d8e4ee', fogN: 30, fogF: 140, card: '#ffffff', grade: { warm: 0.0, sat: 1.1 }, sky: { turbidity: 2.5, rayleigh: 1.0, mie: 0.003 }, exposure: 0.62 },
  golden: { sun: '#ffd3a0', sunI: 2.5, sunDir: [-0.55, 0.32, 0.78], hemiSky: '#ffe6c8', hemiGround: '#7f6a4c', hemiI: 1.0, skyTop: '#5f90c8', skyHor: '#fbd6a6', sunCol: '#ffbe70', fog: '#ecd2ae', fogN: 26, fogF: 140, card: '#fff1df', grade: { warm: 0.01, sat: 1.1 }, sky: { turbidity: 3.5, rayleigh: 1.6, mie: 0.005 }, exposure: 0.66 },
  lab:    { sun: '#fff0d8', sunI: 2.2, sunDir: [0.9, 0.45, 0.2], hemiSky: '#eef4ee', hemiGround: '#6a5a4a', hemiI: 1.3, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#e8ece4', fogN: 40, fogF: 140, card: '#ffffff', grade: { warm: 0.0, sat: 1.0 }, sky: { turbidity: 2.5, rayleigh: 1.0, mie: 0.003 }, exposure: 0.72 },
  dusk:   { sun: '#ff9f6a', sunI: 1.7, sunDir: [-0.8, 0.16, 0.55], hemiSky: '#c9a6b8', hemiGround: '#5a4434', hemiI: 0.95, skyTop: '#3f5f96', skyHor: '#f3a87a', sunCol: '#ff8a50', fog: '#d6a68e', fogN: 24, fogF: 130, card: '#ffe6d2', grade: { warm: 0.04, sat: 1.0 } },
  night:  { sun: '#8aa4e0', sunI: 0.55, sunDir: [0.7, 0.5, 0.3], hemiSky: '#3a4a7a', hemiGround: '#2a2230', hemiI: 0.75, skyTop: '#0e1630', skyHor: '#2a3a66', sunCol: '#6a80c0', fog: '#1e2640', fogN: 30, fogF: 130, card: '#e6e2f0', grade: { warm: 0.0, sat: 0.95 }, exposure: 0.95 },
};
