// "The Emu War" (60 s): five places in one scene, far apart, fog keeps them apart.
//   FARM   (0, 0, 0)       homestead, wheat, fence (broken gap), windpump, gum trees
//   CAMP   (0, 0, 150)     army camp: tent, truck, crates, open tray of rounds, gun on tripod, lantern table, report, spent cases
//   DAM    (150, 0, 0)     waterhole in scrub, hiding bush, gun on tripod
//   ROAD   (-150, 0, 0)    long rough dirt road, truck with the gun bolted on the bed (drives along +x)
//   OFFICE (0, 0, -150)    the Minister's office: desk, telephone, letters, rubber stamp, map, window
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

export const ZONES = { FARM: [0, 0, 0], CAMP: [0, 0, 150], DAM: [150, 0, 0], ROAD: [-150, 0, 0], OFFICE: [0, 0, -150] };

export function buildWorld(scene) {
  const R = rng(1932), W = { anchors: {}, update: [], ev: {} };
  const A = (k, x, y, z) => (W.anchors[k] = new THREE.Vector3(x, y, z));

  // ---------- sky + ground ----------
  const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uSunCol; varying vec3 vP;
      void main(){ float h = clamp(vP.y, 0.0, 1.0); vec3 c = mix(uHor, uTop, pow(h, 0.55)); float s = max(dot(vP, normalize(uSun)), 0.0);
        c += uSunCol * (pow(s, 12.0) * 0.35 + pow(s, 600.0) * 3.0); gl_FragColor = vec4(c, 1.0); }` }));
  sky.name = 'sky'; scene.add(sky); W.sky = skyU; W.skyMesh = sky;
  const groundTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#d6bd8a'; g.fillRect(0, 0, w, h); const r = rng(7);
    for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h, rad = 30 + r() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() > .5 ? '222,198,148' : '196,170,118'; gr.addColorStop(0, `rgba(${c},.35)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); } });
  groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping; groundTex.repeat.set(4, 4);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), toon('#ffffff', { map: groundTex })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'ground'; scene.add(ground);
  const dirt = (x, z, w, d, ry = 0, col = '#b98a62') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(col, { transparent: true, opacity: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.x = -Math.PI / 2; m.rotation.z = ry; m.position.set(x, 0.02, z); /* lifted + offset: no z-fighting with the ground */ m.receiveShadow = true; m.name = 'dirt'; scene.add(m); return m; };

  // ---------- reusable pieces ----------
  const tree = (x, z, h, seed) => { const r2 = rng(seed), g = new THREE.Group(); g.name = 'gum_tree';
    const tr = cyl(0.14 * h / 6, 0.26 * h / 6, h, '#d6d0c4', { seg: 8, name: 'trunk', ink: 0.8 }); tr.rotation.z = (r2() - .5) * 0.15; g.add(at(tr, 0, h / 2, 0));
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + r2() * 0.9, 1), toon(i % 2 ? '#6f7d4e' : '#7c8a58')); b.castShadow = true; inked(b, 0.8); b.scale.y = 0.65; g.add(at(b, (r2() - .5) * 2.6, h - 0.3 + r2() * 1.4, (r2() - .5) * 2.0)); }
    at(g, x, 0, z); scene.add(g); return g; };
  const bush = (x, z, r = 0.8, seed = 1) => { const r2 = rng(seed), g = new THREE.Group(); g.name = 'scrub'; for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (0.6 + r2() * 0.5), 1), toon(i % 2 ? '#7a7f52' : '#8b8a5c')); b.castShadow = true; inked(b, 0.7); b.scale.y = 0.7; g.add(at(b, (r2() - .5) * r * 1.6, r * 0.45, (r2() - .5) * r)); } at(g, x, 0, z); scene.add(g); return g; };
  const wheatField = (cx, cz, w, d, n, keepOut, seed) => {
    const tuft = new THREE.SphereGeometry(0.17, 7, 5); tuft.scale(1, 1.9, 1); tuft.translate(0, 0.2, 0);
    const mesh = new THREE.InstancedMesh(tuft, toon('#e2bd6e'), n); mesh.name = 'wheat'; mesh.receiveShadow = true; const r = rng(seed), base = []; const col = new THREE.Color();
    while (base.length < n) { const x = cx - w / 2 + r() * w, z = cz - d / 2 + r() * d; if (keepOut(x, z)) continue; const c = r(); base.push([x, z, 0.75 + r() * 0.6, r() * 6.28, c]); }
    base.forEach(([x, z, sc, ry, c], i) => { col.setHSL(0.115 + c * 0.015, 0.42, 0.64 + c * 0.07); mesh.setColorAt(i, col); });
    W.update.push(t => { base.forEach(([x, z, sc, ry, c], i) => { const sw = Math.sin(t * 1.3 + x * 0.35 + z * 0.22) * 0.05; e.set(sw, ry, sw * 0.5); q.setFromEuler(e); s3.set(sc, sc * (0.85 + c * 0.35), sc); p3.set(x, 0, z); m4.compose(p3, q, s3); mesh.setMatrixAt(i, m4); }); mesh.instanceMatrix.needsUpdate = true; });
    scene.add(mesh); return mesh; };
  const truck = (name, withGun) => { const g = new THREE.Group(); g.name = name; const TG = '#4f5a45';
    g.add(at(box(2.0, 0.5, 1.7, TG, { name: 'hood' }), 1.4, 0.95, 0), at(box(1.1, 1.2, 1.75, TG, { name: 'cab' }), 0.0, 1.35, 0), at(box(0.9, 0.5, 1.5, '#2e3838', { name: 'window', ink: 0 }), 0.05, 1.6, 0.0));
    g.add(at(box(2.8, 0.18, 1.9, '#6b4a2e', { name: 'bed' }), -1.95, 0.85, 0), at(box(0.12, 0.7, 1.4, '#3a3a36', { name: 'grille' }), 2.42, 0.95, 0));
    for (const z of [0.95, -0.95]) g.add(at(box(2.8, 0.35, 0.08, '#6b4a2e', { name: 'side_board' }), -1.95, 1.1, z));
    const wheels = []; for (const [x, z] of [[1.5, 0.92], [1.5, -0.92], [-1.0, 0.92], [-1.0, -0.92], [-2.4, 0.92], [-2.4, -0.92]]) { const wh = new THREE.Group(); const t = cyl(0.42, 0.42, 0.24, '#222024', { seg: 20, name: 'tyre' }); t.rotation.x = Math.PI / 2; const hub = cyl(0.16, 0.16, 0.26, '#b8a06a', { seg: 6, name: 'hub', ink: 0.6 }); hub.rotation.x = Math.PI / 2; wh.add(t, hub); g.add(at(wh, x, 0.42, z)); wheels.push(wh); }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), toon('#f6e6b0', { emissive: '#ffcf70', emissiveIntensity: 0.6 })); inked(lamp, 0.8); g.add(at(lamp, 2.35, 1.25, 0.6));
    if (withGun) { const gg = lewis(); gg.scale.setScalar(1.0); g.add(at(gg, -1.6, 0.94, 0, Math.PI / 2)); g.userData.gun = gg; }
    g.userData.wheels = wheels; scene.add(g); return g; };
  function lewis() { const gun = new THREE.Group(); gun.name = 'gun';
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; const leg = cyl(0.025, 0.03, 1.05, '#3a3a38', { seg: 6, name: 'tripod' }); leg.position.set(Math.cos(a) * 0.32, 0.45, Math.sin(a) * 0.32); leg.rotation.set(Math.sin(a) * 0.38, 0, -Math.cos(a) * 0.38); gun.add(leg); }
    const body = new THREE.Group(); body.position.set(0, 0.95, 0); body.name = 'gun_body';
    const jacket = cyl(0.075, 0.075, 0.85, '#2f3130', { seg: 16, name: 'jacket' }); jacket.rotation.x = Math.PI / 2; body.add(at(jacket, 0, 0, -0.35));
    const barrel = cyl(0.025, 0.025, 0.35, '#2a2a2a', { seg: 8, name: 'barrel' }); barrel.rotation.x = Math.PI / 2; body.add(at(barrel, 0, 0, -0.95));
    body.add(at(box(0.11, 0.13, 0.5, '#3a3a38', { name: 'receiver' }), 0, 0, 0.28)); body.add(at(cyl(0.2, 0.2, 0.06, '#353733', { seg: 24, name: 'pan_magazine' }), 0, 0.11, 0.18));
    const stock = box(0.07, 0.16, 0.42, '#6b4a2e', { name: 'stock' }); stock.rotation.x = 0.12; body.add(at(stock, 0, -0.04, 0.72));
    const flash = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, toneMapped: false })); flash.scale.set(1, 1, 2.2); body.add(at(flash, 0, 0, -1.25)); gun.userData.flash = flash;
    const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), toon('#d9d4c8', { transparent: true, opacity: 0 })); body.add(at(smoke, 0, 0.12, 0.25)); gun.userData.smoke = smoke;
    gun.add(body); gun.userData.body = body; return gun; }
  const crateRow = (x, z, ry) => { const g = new THREE.Group(); g.name = 'crates'; const tA = crateTex('.303 BALL', '1,000 ROUNDS'), tB = crateTex('AMMUNITION', 'HANDLE WITH CARE');
    [[-0.65, 0.21, 0, 0, tA], [0, 0.21, 0.05, 0.08, tB], [0.65, 0.21, 0, -0.05, tA]].forEach(([x1, y, z1, r1, tex], i) => { const mats = [toon('#7d5730'), toon('#7d5730'), toon('#93693c'), toon('#6b4a28'), toon('#ffffff', { map: tex }), toon('#7d5730')]; const c = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 0.42), mats); c.castShadow = c.receiveShadow = true; c.name = 'crate' + i; inked(c, 0.8); g.add(at(c, x1, y, z1, r1)); });
    at(g, x, 0, z, ry); scene.add(g); return g; };
  const roundGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.075, 8); roundGeo.translate(0, 0.0375, 0); const tipGeo = new THREE.ConeGeometry(0.011, 0.03, 8); tipGeo.translate(0, 0.09, 0);
  const brass = toon('#d9a441', { emissive: '#5a3a08', emissiveIntensity: 0.3 }), lead = toon('#9a6a48');

  // =================== FARM ===================
  const inCamp = (x, z) => (x > 0.8 && x < 5.2 && z > -15 && z < -0.8) || (Math.abs(x + 7) < 6 && z > -6 && z < 2) || Math.abs(z - 4) < 1.6 || (((x - 1.2) / 2.6) ** 2 + ((z - 1) / 2.4) ** 2 < 1);
  wheatField(0, -10, 56, 36, 8000, inCamp, 11);
  dirt(-8, 4, 60, 3.0, 0);                                   // farm track in front of the house
  // homestead: weatherboard walls, corrugated iron roof, veranda, water tank
  const house = new THREE.Group(); house.name = 'homestead';
  const wallTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(110,90,60,.25)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32 + 30, w, 3); }); wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  house.add(at(box(6, 2.8, 4.4, '#ffffff', { name: 'walls', mat: toon('#ffffff', { map: wallTex }) }), 0, 1.4, 0));
  const roofShape = new THREE.Shape([new THREE.Vector2(-3.4, 0), new THREE.Vector2(3.4, 0), new THREE.Vector2(0, 1.6)]);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: 5.4, bevelEnabled: false }), toon('#9fa3a3')); roof.castShadow = true; inked(roof, 0.9); roof.rotation.y = 0; house.add(at(roof, 0, 2.8, -2.7)); roof.name = 'roof_iron';
  house.add(at(box(6.6, 0.08, 1.8, '#9fa3a3', { name: 'veranda_roof' }), 0, 2.45, 3.0)); for (const x of [-3, -1, 1, 3]) house.add(at(cyl(0.06, 0.06, 2.4, '#8a6a4a', { seg: 6, name: 'veranda_post' }), x, 1.2, 3.8));
  house.add(at(box(0.9, 1.9, 0.08, '#6e4a2e', { name: 'door' }), 0.4, 0.95, 2.22), at(box(1.0, 0.9, 0.08, '#4e6878', { name: 'window' }), -1.8, 1.6, 2.22), at(box(1.0, 0.9, 0.08, '#4e6878', { name: 'window' }), 2.2, 1.6, 2.22));
  house.add(at(box(0.4, 1.4, 0.4, '#a26a4a', { name: 'chimney' }), 1.8, 4.0, -0.8));
  const tank = cyl(0.9, 0.9, 2.0, '#b3b7b5', { seg: 18, name: 'water_tank' }); house.add(at(tank, 4.0, 1.0, 1.2));
  at(house, -8, 0, -2, 0); scene.add(house); A('house', -8, 1.6, -2);
  // fence with the broken gap and the wire-down section the emus smashed
  const fence = new THREE.Group(); fence.name = 'fence'; const posts = [];
  for (let x = -24; x <= 30; x += 2.6) { const p = cyl(0.06, 0.07, 1.25, '#7a5a3a', { seg: 6, name: 'post' }); p.rotation.z = (R() - .5) * 0.06; fence.add(at(p, x, 0.62, -6.5)); posts.push(p); }
  for (const y of [0.45, 0.8, 1.1]) for (const [x0, x1] of [[-24, 4.2], [9.4, 30]]) { const wr = cyl(0.008, 0.008, x1 - x0, '#5d5550', { seg: 4, ink: 0, cast: false, name: 'wire' }); wr.rotation.z = Math.PI / 2; fence.add(at(wr, (x0 + x1) / 2, y, -6.5)); }
  scene.add(fence);
  // the post that gets knocked over (event 'post_fall'), near the gap
  const fallPost = cyl(0.06, 0.07, 1.25, '#7a5a3a', { seg: 6, name: 'post_falling' }); fallPost.geometry.translate(0, 0.62, 0); at(fallPost, 6.8, 0, -6.5); scene.add(fallPost); A('fallpost', 6.8, 0.8, -6.5);
  W.update.push((t, ev) => { const f = ev.post_fall; const u = f == null ? 0 : Math.min(1, Math.max(0, (t - f) / 0.35)); fallPost.rotation.z = -(u * u) * 1.45; fallPost.rotation.x = u * 0.2; });
  const mill = new THREE.Group(); mill.name = 'windpump';
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { const l = cyl(0.04, 0.05, 9, '#8d8a84', { seg: 5, name: 'lattice', ink: 0.7 }); l.position.set(x * 0.45, 4.5, z * 0.45); l.rotation.set(-z * 0.12, 0, x * 0.12); mill.add(l); }
  const fan = new THREE.Group(); fan.position.set(0, 9.2, 0.3); for (let i = 0; i < 14; i++) { const b = box(0.12, 1.4, 0.02, '#c9c6bd', { name: 'blade', ink: 0.7, cast: false }); b.geometry.translate(0, 0.85, 0); b.rotation.z = i / 14 * Math.PI * 2; fan.add(b); }
  mill.add(fan, at(box(0.15, 0.6, 1.6, '#c9c6bd', { name: 'vane', ink: 0.7 }), 0, 9.2, -1.0)); at(mill, -15, 0, -22, 0.5); scene.add(mill); W.update.push(t => { fan.rotation.z = t * 1.6; });
  [[-12, -14, 7, 1], [-19, -9, 6, 2], [16, -22, 8, 3], [22, -12, 6.5, 4], [-7, -40, 9, 5], [9, -45, 8, 6], [28, -35, 9, 7], [-26, -24, 7, 8], [-16, 9, 6, 9], [14, 10, 7, 10]].forEach(a => tree(...a));
  for (let i = 0; i < 7; i++) { const hm = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), toon(i % 2 ? '#c49a62' : '#b98d58')); hm.scale.set(26 + R() * 20, 5 + R() * 5, 14); hm.position.set(-90 + i * 30, -1.5, -95 - R() * 25); scene.add(hm); }
  A('farm', 0, 1.2, 0); A('gap', 6.6, 1.0, -6.5);

  // =================== OFFICE (interior) ===================
  const O = new THREE.Group(); O.name = 'office'; const OX = 0, OZ = -150;
  const wallM = toon('#d9cdb2'), floorM = toon('#7a5236');
  O.add(at(box(8, 0.1, 7, '#7a5236', { name: 'floor', mat: floorM, ink: 0 }), 0, -0.035, 0));   // top 15 mm above the ground plane: no z-fighting
  O.add(at(box(8, 3.4, 0.2, '#d9cdb2', { name: 'back_wall', mat: wallM, ink: 0 }), 0, 1.7, -3.5));
  O.add(at(box(0.2, 3.4, 7, '#d9cdb2', { name: 'left_wall', mat: wallM, ink: 0 }), -4, 1.7, 0));
  const rw = new THREE.Group(); rw.add(at(box(0.2, 3.4, 2.4, '#d9cdb2', { mat: wallM, ink: 0, name: 'right_wall' }), 0, 1.7, -2.3), at(box(0.2, 3.4, 2.4, '#d9cdb2', { mat: wallM, ink: 0, name: 'right_wall' }), 0, 1.7, 2.3), at(box(0.2, 0.8, 2.2, '#d9cdb2', { mat: wallM, ink: 0, name: 'right_wall' }), 0, 0.4, 0), at(box(0.2, 0.6, 2.2, '#d9cdb2', { mat: wallM, ink: 0, name: 'right_wall' }), 0, 3.1, 0)); O.add(at(rw, 4, 0, 0));   // window opening
  O.add(at(box(0.08, 0.08, 2.2, '#5b3a22', { name: 'window_bar' }), 4, 1.95, 0), at(box(0.08, 2.0, 0.08, '#5b3a22', { name: 'window_bar' }), 4, 1.8, 0));
  O.add(at(box(8, 0.5, 0.1, '#6d4a2e', { name: 'wainscot', ink: 0 }), 0, 0.25, -3.38));
  // map of Australia (simplified outline) on the back wall
  const mapTex = canvasTex(700, 520, (g, w, h) => { g.fillStyle = '#efe4c6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6d5536'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    const pts = [[.12, .42], [.2, .3], [.3, .27], [.36, .18], [.45, .22], [.5, .14], [.56, .2], [.6, .12], [.66, .26], [.72, .3], [.8, .16], [.86, .34], [.9, .5], [.86, .66], [.78, .78], [.7, .82], [.64, .76], [.56, .7], [.48, .66], [.4, .7], [.3, .72], [.18, .74], [.12, .64], [.1, .52]];
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, x * w, y * h)); g.closePath(); g.fillStyle = '#d6b77a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#5a4630'; g.stroke();
    g.fillStyle = '#b8342b'; g.beginPath(); g.arc(.2 * w, .66 * h, 10, 0, 7); g.fill(); g.fillStyle = '#3a2a1a'; g.font = FONT(700, 26); g.fillText('CAMPION', .2 * w - 50, .66 * h - 18); });
  const map = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.48), toon('#ffffff', { map: mapTex })); map.name = 'wall_map'; O.add(at(map, -0.6, 2.05, -3.38));
  // desk + chair + phone + lamp + letters + stamp + ink pad
  const desk = new THREE.Group(); desk.name = 'desk';
  desk.add(at(box(2.4, 0.08, 1.2, '#5e3b22', { name: 'desk_top' }), 0, 0.8, 0)); for (const [x, z] of [[-1.05, -0.45], [1.05, -0.45], [-1.05, 0.45], [1.05, 0.45]]) desk.add(at(box(0.1, 0.8, 0.1, '#4a2e1a', { name: 'desk_leg' }), x, 0.4, z));
  desk.add(at(box(0.7, 0.72, 1.0, '#553520', { name: 'drawers' }), 0.8, 0.4, 0.05));
  const phone = new THREE.Group(); phone.name = 'telephone'; phone.add(at(cyl(0.08, 0.11, 0.06, '#1f1d1d', { seg: 14, name: 'phone_base' }), 0, 0.03, 0), at(cyl(0.022, 0.022, 0.28, '#1f1d1d', { seg: 8, name: 'phone_stem' }), 0, 0.18, 0), at(cyl(0.05, 0.035, 0.07, '#1f1d1d', { seg: 12, name: 'phone_mouth' }), 0, 0.34, 0.03)); desk.add(at(phone, -0.85, 0.84, -0.2));
  const lampD = new THREE.Group(); lampD.name = 'desk_lamp'; lampD.add(at(cyl(0.1, 0.12, 0.03, '#2f4a3a', { seg: 12 }), 0, 0.015, 0), at(cyl(0.015, 0.015, 0.4, '#b89a54', { seg: 6 }), 0, 0.22, 0)); const shade = cyl(0.07, 0.16, 0.14, '#2f6a4a', { seg: 14, name: 'lamp_shade' }); lampD.add(at(shade, 0, 0.45, 0)); desk.add(at(lampD, 0.85, 0.84, -0.35));
  const letterTex = (yr, body) => paperTex((g, w, h) => { g.fillStyle = '#2a2018'; g.font = FONT(700, 44); g.fillText('CAMPION, W.A.', 50, 80); g.font = HAND(64); g.fillText(yr, w - 200, 80); g.font = HAND(46); body.forEach((l, i) => g.fillText(l, 50, 200 + i * 62)); g.font = HAND(52); g.fillText('The Farmers', 300, 700); });
  const LX = [-0.66, -0.22, 0.22, 0.66], letters = []; [['1932', ['Dear Minister,', 'the emus are eating', 'everything. Please', 'send machine guns.']], ['1934', ['Dear Minister,', 'they are back.', 'Please send', 'the army again.']], ['1943', ['Dear Minister,', 'the emus have', 'returned. We need', 'the guns.']], ['1948', ['Dear Minister,', 'once more we ask', 'for soldiers', 'and machine guns.']]].forEach(([yr, b], i) => {
    const p = paper(0.42, 0.56, letterTex(yr, b), 'letter_' + yr); const g = new THREE.Group(); g.add(p); g.name = 'letter_' + yr; desk.add(at(g, LX[i], 0.845 + i * 0.002, 0.2, (i - 1.5) * -0.05)); letters.push(g); });
  // stamp marks (shown by events), drawn on transparent planes over the letters
  const markTex = (txt, col) => canvasTex(600, 260, (g, w, h) => { g.translate(w / 2, h / 2); g.rotate(-0.12); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 14; g.globalAlpha = 0.9; g.strokeRect(-w / 2 + 30, -h / 2 + 40, w - 60, h - 80); g.font = FONT(800, 110); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 6); });
  const marks = {}; for (const [k, txt, col] of [['approved', 'APPROVED', '#2f6b3a'], ['rej1', 'REJECTED', '#b3261e'], ['rej2', 'REJECTED', '#b3261e'], ['rej3', 'REJECTED', '#b3261e']]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.156), new THREE.MeshBasicMaterial({ map: markTex(txt, col), transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.x = -Math.PI / 2; m.name = 'mark_' + k; marks[k] = m; desk.add(m); }
  const stamp = new THREE.Group(); stamp.name = 'rubber_stamp'; stamp.add(at(box(0.16, 0.05, 0.08, '#2b2b2b', { name: 'stamp_pad' }), 0, 0.025, 0), at(cyl(0.025, 0.035, 0.12, '#7a2a1a', { seg: 10, name: 'stamp_neck' }), 0, 0.11, 0)); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), toon('#8a3020')); inked(knob, 0.8); stamp.add(at(knob, 0, 0.19, 0)); stamp.traverse(o => { if (o.isMesh) o.castShadow = true; }); desk.add(stamp);
  desk.add(at(box(0.16, 0.025, 0.1, '#2a2a3a', { name: 'ink_pad' }), 0.4, 0.855, 0.3));
  at(desk, 0, 0, -0.6); O.add(desk);
  const chair = new THREE.Group(); chair.name = 'chair'; chair.add(at(box(0.6, 0.08, 0.6, '#3e2616'), 0, 0.5, 0), at(box(0.6, 0.8, 0.08, '#3e2616'), 0, 0.9, -0.28)); O.add(at(chair, 0, 0, -1.45));
  const shelf = box(1.8, 2.2, 0.4, '#5e3b22', { name: 'bookcase' }); O.add(at(shelf, -2.9, 1.1, -3.1)); for (let i = 0; i < 12; i++) O.add(at(box(0.12, 0.38, 0.28, ['#7a2a1a', '#2a4a6a', '#5a6a2a', '#6a5a3a'][i % 4], { name: 'book', ink: 0.5 }), -3.6 + (i % 6) * 0.26, 0.9 + Math.floor(i / 6) * 0.7, -2.9));
  at(O, OX, 0, OZ); scene.add(O);
  // stamp choreography: rest beside the letters; each event lifts, slams (kick), lifts away; the mark appears on the slam frame
  const stampHome = new THREE.Vector3(0.95, 0.845, -0.05), hitAt = i => new THREE.Vector3(LX[i], 0.86, 0.22);
  W.update.push((t, ev) => {
    const seq = [['approved', ev.stamp_yes], ['rej1', ev.stamp_no1], ['rej2', ev.stamp_no2], ['rej3', ev.stamp_no3]].filter(s => s[1] != null);
    let pos = stampHome.clone(), lift = 0; for (const [k, tt] of seq) { const u = t - tt, hit = hitAt(['approved', 'rej1', 'rej2', 'rej3'].indexOf(k)); if (u > -0.35 && u < 0.3) { const k0 = Math.min(1, Math.max(0, (u + 0.35) / 0.25)); pos.lerpVectors(stampHome, hit, k0); lift = u < 0 ? 0.22 * Math.sin(Math.min(1, (u + 0.35) / 0.35) * Math.PI / 2) * (u < -0.05 ? 1 : Math.max(0, -u / 0.05)) : Math.min(0.2, u * 1.2); } }
    stamp.position.set(pos.x, pos.y + lift, pos.z); stamp.updateMatrixWorld(true); stamp.getWorldPosition(W.anchors.stamp);   // the anchor follows the stamp
    seq.forEach(([k, tt]) => { const m = marks[k], i = ['approved', 'rej1', 'rej2', 'rej3'].indexOf(k), h = hitAt(i); m.material.opacity = t >= tt ? 0.92 : 0; m.position.set(h.x, 0.858 + i * 0.002, h.z - 0.04); });
    // the newer letters (1934, 1943, 1948) appear on the pile only for the later scene
    letters.forEach((l, i) => { l.visible = i === 0 || (ev.letters_show != null && t >= ev.letters_show); });
  });
  A('office', OX, 1.4, OZ); A('desk', OX, 0.86, OZ - 0.6 + 0.2); A('stamp', OX - 0.66, 0.86, OZ - 0.38); A('map', OX - 0.6, 2.05, OZ - 3.38); A('letters', OX, 0.86, OZ - 0.38);

  // =================== CAMP ===================
  const CZ = 150;
  dirt(0, CZ, 18, 12, 0.2, '#c49a6a');
  const tent = new THREE.Group(); tent.name = 'tent'; const tentShape = new THREE.Shape([new THREE.Vector2(-1.6, 0), new THREE.Vector2(1.6, 0), new THREE.Vector2(0, 2.1)]);
  const canvasM = toon('#cdbb8e'); const tb = new THREE.Mesh(new THREE.ExtrudeGeometry(tentShape, { depth: 3.4, bevelEnabled: false }), canvasM); tb.castShadow = true; inked(tb, 0.9); tent.add(at(tb, 0, 0, -1.7)); tent.add(at(cyl(0.04, 0.04, 2.3, '#6b4a2e', { seg: 6, name: 'tent_pole' }), 0, 1.1, 1.75));
  at(tent, -5, 0, CZ - 3, 0.3); scene.add(tent);
  const tr1 = truck('truck_camp', false); at(tr1, 6.5, 0, CZ - 3.5, -0.4);
  crateRow(-1.8, CZ + 1.2, 0.1);
  // open tray of rounds
  const tray = new THREE.Group(); tray.name = 'tray'; tray.add(at(box(0.62, 0.06, 0.44, '#6b4a28', { name: 'tray_floor', ink: 0.6 }), 0, 0.03, 0)); for (const [w, d, x, z] of [[0.62, 0.04, 0, 0.2], [0.62, 0.04, 0, -0.2], [0.04, 0.44, 0.3, 0], [0.04, 0.44, -0.3, 0]]) tray.add(at(box(w, 0.12, d, '#86602f', { name: 'tray_wall', ink: 0.6 }), x, 0.06, z));
  const NR = 13 * 9, rB = new THREE.InstancedMesh(roundGeo, brass, NR), rT = new THREE.InstancedMesh(tipGeo, lead, NR); rB.castShadow = rT.castShadow = true; let k = 0; for (let i = 0; i < 13; i++) for (let j = 0; j < 9; j++) { m4.makeTranslation(-0.264 + i * 0.044, 0.06, -0.165 + j * 0.041); rB.setMatrixAt(k, m4); rT.setMatrixAt(k, m4); k++; } tray.add(rB, rT);
  at(tray, -1.8, 0.42, CZ + 1.2, 0.1); scene.add(tray); A('tray', -1.8, 0.5, CZ + 1.2);
  // table with lantern + the report (986) + spent cases
  const table = new THREE.Group(); table.name = 'camp_table'; table.add(at(box(1.3, 0.06, 0.8, '#7a5a3a', { name: 'table_top' }), 0, 0.75, 0)); for (const [x, z] of [[-0.58, -0.34], [0.58, -0.34], [-0.58, 0.34], [0.58, 0.34]]) table.add(at(box(0.06, 0.75, 0.06, '#5e4128', { name: 'table_leg' }), x, 0.375, z));
  const lantern = new THREE.Group(); lantern.name = 'lantern'; lantern.add(at(cyl(0.08, 0.09, 0.04, '#3a3a36', { seg: 10 }), 0, 0.02, 0)); const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 12), new THREE.MeshBasicMaterial({ color: '#ffd68a', toneMapped: false })); lantern.add(at(glass, 0, 0.13, 0)); lantern.add(at(cyl(0.03, 0.09, 0.06, '#3a3a36', { seg: 10 }), 0, 0.25, 0)); table.add(at(lantern, 0.45, 0.78, -0.2));
  const lampLight = new THREE.PointLight('#ffb862', 2.2, 5, 1.6); lampLight.position.set(0.45, 0.95, -0.2); table.add(lampLight); W.lampLight = lampLight;
  const reportTex = paperTex((g, w, h) => { g.fillStyle = '#2a2018'; g.font = FONT(800, 40); g.fillText('REPORT  ·  DECEMBER 1932', 40, 70); g.font = HAND(54); g.fillText('Emus destroyed:', 50, 200); g.font = HAND(190); g.fillStyle = '#7a1e14'; g.fillText('986', 150, 420); g.fillStyle = '#2a2018'; g.font = HAND(46); g.fillText('Major, R.A.A.', 300, 700); });   // only verified numbers on props
  const report = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), toon('#ffffff', { map: reportTex })); report.rotation.x = -Math.PI / 2; report.receiveShadow = true; report.name = 'report'; table.add(at(report, -0.15, 0.782, 0.05)); report.rotation.z = 0.1;
  const pen = cyl(0.008, 0.008, 0.16, '#1e1e24', { seg: 6, name: 'pen', ink: 0.5 }); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.6; table.add(at(pen, 0.1, 0.79, 0.15));
  at(table, 1.6, 0, CZ + 0.4, -0.15); scene.add(table); A('table', 1.6, 0.8, CZ + 0.4); A('report', 1.45, 0.79, CZ + 0.45); A('lantern', 2.05, 0.95, CZ + 0.2);
  // spent cartridge pile beside the table (foreground of the rack focus)
  const NP = 140, pB = new THREE.InstancedMesh(roundGeo, brass, NP); pB.castShadow = true; const pr = rng(55); for (let i = 0; i < NP; i++) { const a = pr() * 6.28, r = Math.sqrt(pr()) * 0.32, hgt = (1 - r / 0.32) * 0.08 + pr() * 0.02; e.set(Math.PI / 2 + (pr() - .5) * .6, pr() * 6.28, (pr() - .5) * .5); q.setFromEuler(e); m4.compose(p3.set(Math.cos(a) * r, hgt, Math.sin(a) * r), q, s3.set(1, 1, 1)); pB.setMatrixAt(i, m4); }
  pB.name = 'spent_cases'; at(pB, -0.4, 0, CZ + 2.6); scene.add(pB); A('cases', -0.4, 0.05, CZ + 2.6);
  const gunCamp = lewis(); at(gunCamp, -3.8, 0, CZ + 3.4, 0.5); scene.add(gunCamp); A('gun', -3.8, 0.95, CZ + 3.4); W.gunCamp = gunCamp;
  [[-12, CZ - 8, 7, 21], [10, CZ - 10, 8, 22], [-16, CZ + 6, 6, 23], [15, CZ + 9, 7, 24]].forEach(a => tree(...a)); for (let i = 0; i < 12; i++) bush(-20 + R() * 40, CZ - 14 + R() * 6, 0.7 + R() * 0.5, 30 + i);

  // =================== DAM ===================
  const DX = 150;
  const water = new THREE.Mesh(new THREE.CircleGeometry(7, 48), toon('#6fa7b8', { emissive: '#1d4a5a', emissiveIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); water.rotation.x = -Math.PI / 2; water.scale.set(1.3, 1, 1); water.position.set(DX, 0.06, -10); water.receiveShadow = true; water.name = 'water'; scene.add(water);
  const mud = new THREE.Mesh(new THREE.RingGeometry(6.6, 9.5, 48), toon('#a98058', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); mud.rotation.x = -Math.PI / 2; mud.scale.set(1.3, 1, 1); mud.position.set(DX, 0.035, -10); mud.name = 'mud'; scene.add(mud);
  W.update.push(t => { water.material.emissiveIntensity = 0.22 + 0.04 * Math.sin(t * 2); });
  for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = 12 + R() * 14; bush(DX + Math.cos(a) * r * 1.3, -10 + Math.sin(a) * r, 0.7 + R() * 0.7, 60 + i); }
  bush(DX + 1.8, 4.6, 1.25, 77); bush(DX + 3.0, 5.0, 1.1, 78); A('hide', DX + 2.2, 1.0, 5.0);             // the hiding bush (gunners crouch behind it, z ~ 6)
  [[DX - 14, -18, 8, 41], [DX + 16, -20, 7, 42], [DX + 20, 2, 6, 43], [DX - 18, 4, 7, 44]].forEach(a => tree(...a));
  wheatField(DX, -10, 60, 50, 2500, (x, z) => ((x - DX) / 13) ** 2 + ((z + 10) / 10) ** 2 < 1 || (x > DX - 5 && x < DX + 5 && z > -1 && z < 12), 13);
  const gunDam = lewis(); at(gunDam, DX - 0.6, 0, 5.6, 0); scene.add(gunDam); W.gunDam = gunDam; A('gunDam', DX - 0.6, 0.95, 5.75); A('dam', DX, 0.6, -10);

  // =================== ROAD ===================
  const RX = -150;
  dirt(RX, 0, 220, 4.2, 0, '#b07a52');
  for (let i = 0; i < 40; i++) { const x = RX - 100 + i * 5 + R() * 2; for (const z of [-2.6, 2.6]) if (R() > 0.35) { const rut = new THREE.Mesh(new THREE.SphereGeometry(0.25 + R() * 0.2, 7, 5), toon('#9c6a46')); rut.scale.y = 0.25; rut.position.set(x, 0.01, z * 0.5 + (R() - .5)); rut.name = 'rut'; scene.add(rut); } }
  for (let x = RX - 100; x < RX + 100; x += 3.2) { const p = cyl(0.06, 0.07, 1.2, '#7a5a3a', { seg: 6, name: 'post' }); p.rotation.z = (R() - .5) * 0.1; at(p, x, 0.6, -6); scene.add(p); }
  wheatField(RX, -17, 200, 14, 3600, () => false, 14); wheatField(RX, 17, 200, 14, 3600, () => false, 15);
  for (let i = 0; i < 14; i++) tree(RX - 100 + i * 15 + R() * 6, (i % 2 ? 1 : -1) * (14 + R() * 10), 6 + R() * 3, 90 + i);
  const tr2 = truck('truck_gun', true); W.truck = tr2; W.gunTruck = tr2.userData.gun;
  // the truck drives along +x and bounces on the ruts (event-free: a function of time; the plan picks the window)
  W.truckAt = t => { const x = RX - 60 + (t - 40) * 7.0; const bump = Math.sin(t * 23) * 0.05 + Math.sin(t * 37 + 1) * 0.03, pitch = Math.sin(t * 19) * 0.035, roll = Math.sin(t * 13 + 2) * 0.03; return { x, y: Math.abs(bump), pitch, roll }; };
  W.update.push(t => { const s = W.truckAt(t); tr2.position.set(s.x, s.y, 0); tr2.rotation.set(roll(s), 0, s.pitch); tr2.userData.wheels.forEach(w => (w.rotation.z = -t * 16)); W.anchors.truck.set(s.x, 1.4, 0); W.anchors.truckBed.set(s.x - 1.6, 1.0, 0); });
  const roll = s => s.roll; A('truck', RX, 1.4, 0); A('truckBed', RX, 1.0, 0); A('road', RX, 0.8, 0);

  // gun fx driven by events: muzzle flash flicker while firing, smoke puff on the jam
  W.update.push((t, ev) => { for (const [g, f0, f1, jam] of [[gunDam, ev.fire0, ev.fire1, ev.jam], [tr2.userData.gun, ev.tfire0, ev.tfire1, null]]) { if (!g) continue; const firing = f0 != null && t >= f0 && t < f1; g.userData.flash.material.opacity = firing && Math.floor(t * 30) % 2 === 0 ? 0.95 : 0; g.userData.body.position.z = firing ? (Math.floor(t * 30) % 2 ? 0.03 : 0) : 0; const u = jam == null ? -1 : t - jam; g.userData.smoke.material.opacity = u >= 0 && u < 1.6 ? 0.85 * (1 - u / 1.6) : 0; g.userData.smoke.scale.setScalar(u >= 0 ? 1 + u * 2.2 : 1); g.userData.smoke.position.y = 0.12 + Math.max(0, u) * 0.35; } });

  W.ground = ground; return W;
}

export const LIGHTS = {
  golden: { sun: '#ffd3a0', sunI: 2.5, sunDir: [-0.55, 0.32, 0.78], hemiSky: '#ffe6c8', hemiGround: '#7f6a4c', hemiI: 1.0, skyTop: '#5f90c8', skyHor: '#fbd6a6', sunCol: '#ffbe70', fog: '#ecd2ae', fogN: 26, fogF: 140, card: '#fff1df', grade: { warm: 0.035, sat: 0.96 } },
  day:    { sun: '#fff4e2', sunI: 2.5, sunDir: [-0.45, 0.62, 0.65], hemiSky: '#e6eefc', hemiGround: '#9c835c', hemiI: 1.15, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#d8e4ee', fogN: 30, fogF: 140, card: '#ffffff', grade: { warm: 0.02, sat: 1.02 } },
  office: { sun: '#fff0d8', sunI: 2.2, sunDir: [0.9, 0.45, 0.2], hemiSky: '#f4e6d0', hemiGround: '#6a4a30', hemiI: 1.25, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#e8dcc4', fogN: 40, fogF: 140, card: '#fff6ea', grade: { warm: 0.03, sat: 1.0 } },
  dusk:   { sun: '#ff9f6a', sunI: 1.6, sunDir: [-0.8, 0.14, 0.55], hemiSky: '#c9a6b8', hemiGround: '#5a4434', hemiI: 0.85, skyTop: '#3f5f96', skyHor: '#f3a87a', sunCol: '#ff8a50', fog: '#d6a68e', fogN: 22, fogF: 120, card: '#ffe2cc', grade: { warm: 0.05, sat: 0.98 } },
};
