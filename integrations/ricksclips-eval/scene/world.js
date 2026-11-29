// The set: a wheat paddock in Western Australia, 1932, golden hour.
// Look rules from the Tashi v7 spec: two-tone toon shading, ink outlines that fade with distance,
// calm low-contrast surfaces (no fine patterns that shimmer), real props and depth layers.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------- seeded random (renders must be repeatable frame to frame) ----------
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- toon material + ink outline ----------
const ramp = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });

export const INK = new THREE.Color('#2a1a1f');
const outlineMats = [];
// Inverted hull with constant screen width; alpha fades with camera distance (v7: "outlines fade out with distance").
function outlineMat(width = 1.0) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uW: { value: 0.0042 * width }, uNear: { value: 6 }, uFar: { value: 38 }, uInk: { value: INK } },
    vertexShader: `uniform float uW; varying float vD;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vD = -mv.z;
        vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uW * clamp(vD, 0.5, 60.0) * 0.35;
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uNear, uFar; uniform vec3 uInk; varying float vD;
      void main(){ float a = 1.0 - smoothstep(uNear, uFar, vD); if (a < 0.02) discard; gl_FragColor = vec4(uInk, a); }`,
    side: THREE.BackSide, transparent: true, depthWrite: true,
  });
  outlineMats.push(m); return m;
}
export function inked(mesh, width = 1.0) {
  const g = mergeVertices(mesh.geometry.clone().deleteAttribute('uv').deleteAttribute('normal'), 1e-3); g.computeVertexNormals();
  const o = new THREE.Mesh(g, outlineMat(width)); o.name = mesh.name + ':ink'; o.userData.ink = true; o.castShadow = false; o.receiveShadow = false;
  mesh.add(o); return mesh;
}
export function box(w, h, d, color, { ink = 1, cast = true, name = 'box' } = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(color)); m.name = name; m.castShadow = cast; m.receiveShadow = true;
  if (ink) inked(m, ink); return m;
}
export function cyl(rt, rb, h, color, { seg = 16, ink = 1, cast = true, name = 'cyl' } = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), toon(color)); m.name = name; m.castShadow = cast; m.receiveShadow = true;
  if (ink) inked(m, ink); return m;
}
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

// ---------- canvas textures (stencils, ground) ----------
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function crateTex(lines) {
  return canvasTex(512, 320, (g, w, h) => {
    g.fillStyle = '#8a6136'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#93693c' : '#86602f'; g.fillRect(0, i * h / 4, w, h / 4); g.fillStyle = '#5e3f22'; g.fillRect(0, i * h / 4, w, 4); }
    g.fillStyle = '#2b1c12'; g.textAlign = 'center'; g.font = 'bold 74px "Inter Display", sans-serif'; g.fillText(lines[0], w / 2, 130);
    g.font = 'bold 50px "Inter Display", sans-serif'; g.fillText(lines[1], w / 2, 215);
    g.strokeStyle = '#3b2717'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  });
}

// ---------- the build ----------
export function buildWorld(scene) {
  const R = rng(1932), W = { anchors: {}, update: [] };
  // sky dome: vertical gradient + soft sun glow (bloom picks up the sun core)
  const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uSunCol; varying vec3 vP;
      void main(){ float h = clamp(vP.y, 0.0, 1.0); vec3 c = mix(uHor, uTop, pow(h, 0.55));
        float s = max(dot(vP, normalize(uSun)), 0.0); c += uSunCol * (pow(s, 12.0) * 0.35 + pow(s, 600.0) * 3.0);
        gl_FragColor = vec4(c, 1.0); }` }));
  sky.name = 'sky'; scene.add(sky); W.sky = skyU;

  // ground: one calm plane, colour varies very slowly (no fine pattern), red dirt track baked in
  const groundTex = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#d6bd8a'; g.fillRect(0, 0, w, h);
    const r = rng(7); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, rad = 40 + r() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() > .5 ? '222,198,148' : '196,170,118'; gr.addColorStop(0, `rgba(${c},.35)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    // dirt track along x at z ~ +1 (texture v maps -z); 200 m plane -> 5.12 px/m
    const ty = h / 2 - 1 * 5.12; const tg = g.createLinearGradient(0, ty - 22, 0, ty + 22); tg.addColorStop(0, 'rgba(170,122,88,0)'); tg.addColorStop(.25, 'rgba(170,122,88,.9)'); tg.addColorStop(.75, 'rgba(170,122,88,.9)'); tg.addColorStop(1, 'rgba(170,122,88,0)'); g.fillStyle = tg; g.fillRect(0, ty - 22, w, 44);
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), toon('#ffffff', { map: groundTex })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'ground'; scene.add(ground);

  // wheat: instanced tufts, dense near the action, none on the track; a gentle seeded sway
  const tuft = new THREE.SphereGeometry(0.17, 7, 5); tuft.scale(1, 1.9, 1); tuft.translate(0, 0.2, 0);   // soft rounded clumps: no spikes, no shimmer
  const N = 7000, wheat = new THREE.InstancedMesh(tuft, toon('#e2bd6e'), N); wheat.name = 'wheat'; wheat.castShadow = false; wheat.receiveShadow = true;
  const base = []; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let n = 0; while (n < N) {
    const x = -26 + R() * 52, z = -28 + R() * 34; if (Math.abs(z - 1) < 2.2) continue;            // keep the track clear
    if (((x - 1.6) / 3.6) ** 2 + ((z - 0.2) / 2.6) ** 2 < 1) continue;                               // the camp: trampled flat round the Major and the gun
    if (x > -5.2 && x < -1.6 && z > 0 && z < 2.6) continue;                                           // crates + truck
    const sc = 0.75 + R() * 0.6; base.push([x, z, sc, R() * 6.28, R()]); n++;
  }
  const col = new THREE.Color(); base.forEach(([x, z, sc, ry, c], i) => { col.setHSL(0.115 + c * 0.015, 0.42, 0.64 + c * 0.07); wheat.setColorAt(i, col); });
  W.update.push(t => { base.forEach(([x, z, sc, ry, c], i) => { const sway = Math.sin(t * 1.3 + x * 0.35 + z * 0.22) * 0.05; e.set(sway, ry, sway * 0.5); q.setFromEuler(e); s.set(sc, sc * (0.85 + c * 0.35), sc); p.set(x, 0, z); m4.compose(p, q, s); wheat.setMatrixAt(i, m4); }); wheat.instanceMatrix.needsUpdate = true; });
  scene.add(wheat);

  // fence between the soldiers and the paddock, with the gap the emus came through
  const fence = new THREE.Group(); fence.name = 'fence';
  for (let x = -24; x <= 30; x += 2.6) { if (x > 5.0 && x < 7.8) continue; const post = cyl(0.06, 0.07, 1.25, '#7a5a3a', { seg: 6, name: 'post' }); post.rotation.z = (R() - .5) * 0.06; fence.add(at(post, x, 0.62, -6.5)); }
  for (const y of [0.45, 0.8, 1.1]) for (const [x0, x1] of [[-24, 5.0], [7.8, 30]]) { const wr = cyl(0.008, 0.008, x1 - x0, '#5d5550', { seg: 4, ink: 0, cast: false, name: 'wire' }); wr.rotation.z = Math.PI / 2; fence.add(at(wr, (x0 + x1) / 2, y, -6.5)); }
  const broken = cyl(0.06, 0.07, 1.25, '#7a5a3a', { seg: 6, name: 'post_down' }); broken.rotation.z = 1.35; fence.add(at(broken, 6.4, 0.08, -6.3));
  scene.add(fence);

  // 1930s flatbed truck (side-on to the track)
  const truck = new THREE.Group(); truck.name = 'truck'; const TG = '#4f5a45';
  truck.add(at(box(2.0, 0.5, 1.7, TG, { name: 'hood' }), 1.4, 0.95, 0));
  truck.add(at(box(1.1, 1.2, 1.75, TG, { name: 'cab' }), 0.0, 1.35, 0));
  truck.add(at(box(0.9, 0.5, 1.5, '#2e3838', { name: 'window', ink: 0 }), 0.05, 1.6, 0.0));
  truck.add(at(box(2.8, 0.18, 1.9, '#6b4a2e', { name: 'bed' }), -1.95, 0.85, 0));
  truck.add(at(box(0.12, 0.7, 1.4, '#3a3a36', { name: 'grille' }), 2.42, 0.95, 0));
  for (const [x, z] of [[1.5, 0.92], [1.5, -0.92], [-1.0, 0.92], [-1.0, -0.92], [-2.4, 0.92], [-2.4, -0.92]]) { const wh = cyl(0.42, 0.42, 0.24, '#222024', { seg: 20, name: 'wheel' }); wh.rotation.x = Math.PI / 2; truck.add(at(wh, x, 0.42, z)); const hub = cyl(0.16, 0.16, 0.26, '#b8a06a', { seg: 12, name: 'hub', ink: 0.6 }); hub.rotation.x = Math.PI / 2; truck.add(at(hub, x, 0.42, z)); }
  for (const z of [0.95, -0.95]) { const fe = cyl(0.5, 0.5, 0.3, TG, { seg: 16, name: 'fender' }); fe.scale.set(1, 1, 1); fe.rotation.x = Math.PI / 2; fe.geometry.scale(1, 1, 1); truck.add(at(fe, 1.5, 0.6, z)); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), toon('#f6e6b0', { emissive: '#ffcf70', emissiveIntensity: 0.6 })); inked(lamp, 0.8); truck.add(at(lamp, 2.35, 1.25, 0.6));
  at(truck, -6.8, 0, 0.9, 0); scene.add(truck);

  // ammunition crates beside the truck: the macro shot slides along them
  const crates = new THREE.Group(); crates.name = 'crates';
  const tA = crateTex(['.303 BALL', '1,000 ROUNDS']), tB = crateTex(['AMMUNITION', 'HANDLE WITH CARE']);
  [[-3.9, 0.21, 1.5, 0, tA], [-3.25, 0.21, 1.55, 0.08, tB], [-2.6, 0.21, 1.5, -0.05, tA], [-4.5, 0.21, 0.9, 0.4, tB], [-2.0, 0.21, 1.55, 0.03, tA]].forEach(([x, y, z, ry, tex], i) => {
    const mats = [toon('#7d5730'), toon('#7d5730'), toon('#93693c'), toon('#6b4a28'), toon('#ffffff', { map: tex }), toon('#7d5730')];
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 0.42), mats); c.castShadow = c.receiveShadow = true; c.name = 'crate' + i; inked(c, 0.8); crates.add(at(c, x, y, z, ry));
  });
  // the open crate: rows of brass rounds standing up
  const open = new THREE.Group(); open.name = 'open_crate';
  open.add(at(box(0.62, 0.06, 0.44, '#6b4a28', { name: 'crate_floor', ink: 0.6 }), 0, 0.03, 0));
  for (const [w, d, x, z] of [[0.62, 0.04, 0, 0.2], [0.62, 0.04, 0, -0.2], [0.04, 0.44, 0.3, 0], [0.04, 0.44, -0.3, 0]]) open.add(at(box(w, 0.12, d, '#86602f', { name: 'tray_wall', ink: 0.6 }), x, 0.06, z));   // low tray: the rounds stand above its rim
  const round = new THREE.CylinderGeometry(0.011, 0.011, 0.075, 8); round.translate(0, 0.0375, 0); const tip = new THREE.ConeGeometry(0.011, 0.03, 8); tip.translate(0, 0.09, 0);
  const brass = toon('#d9a441', { emissive: '#5a3a08', emissiveIntensity: 0.3 }), lead = toon('#b87a4a');
  const NR = 13 * 9, rB = new THREE.InstancedMesh(round, brass, NR), rT = new THREE.InstancedMesh(tip, lead, NR); rB.castShadow = rT.castShadow = true;
  let k = 0; for (let i = 0; i < 13; i++) for (let j = 0; j < 9; j++) { m4.makeTranslation(-0.264 + i * 0.044, 0.06, -0.165 + j * 0.041); rB.setMatrixAt(k, m4); rT.setMatrixAt(k, m4); k++; }
  open.add(rB, rT); at(open, -3.0, 0.42, 1.45, 0.05); crates.add(open);
  // loose rounds on the lid
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(round, brass); b.rotation.z = Math.PI / 2; b.rotation.y = R() * 3; b.castShadow = true; crates.add(at(b, -2.35 + R() * 0.3, 0.43, 1.42 + R() * 0.2, b.rotation.y)); }
  scene.add(crates); W.anchors.crates = new THREE.Vector3(-3.0, 0.5, 1.5);

  // Lewis-type machine gun on a tripod (generic shapes, no markings)
  const gun = new THREE.Group(); gun.name = 'gun';
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; const leg = cyl(0.025, 0.03, 1.05, '#3a3a38', { seg: 6, name: 'tripod' }); leg.position.set(Math.cos(a) * 0.32, 0.45, Math.sin(a) * 0.32); leg.rotation.set(Math.sin(a) * 0.38, 0, -Math.cos(a) * 0.38); gun.add(leg); }
  const body = new THREE.Group(); body.position.set(0, 0.95, 0);
  const jacket = cyl(0.075, 0.075, 0.85, '#2f3130', { seg: 16, name: 'jacket' }); jacket.rotation.x = Math.PI / 2; body.add(at(jacket, 0, 0, -0.35));
  const barrel = cyl(0.025, 0.025, 0.35, '#2a2a2a', { seg: 8, name: 'barrel' }); barrel.rotation.x = Math.PI / 2; body.add(at(barrel, 0, 0, -0.95));
  body.add(at(box(0.11, 0.13, 0.5, '#3a3a38', { name: 'receiver' }), 0, 0, 0.28));
  const pan = cyl(0.2, 0.2, 0.06, '#353733', { seg: 24, name: 'pan_magazine' }); body.add(at(pan, 0, 0.11, 0.18));
  const stock = box(0.07, 0.16, 0.42, '#6b4a2e', { name: 'stock' }); stock.rotation.x = 0.12; body.add(at(stock, 0, -0.04, 0.72));
  body.rotation.x = -0.06; gun.add(body);
  at(gun, 2.2, 0, 1.0, 0.25); scene.add(gun); W.anchors.gun = new THREE.Vector3(2.2, 0.95, 1.0); W.gun = gun;

  // windpump far behind (depth layer), blades turn
  const mill = new THREE.Group(); mill.name = 'windpump';
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { const l = cyl(0.04, 0.05, 9, '#8d8a84', { seg: 5, name: 'lattice', ink: 0.7 }); l.position.set(x * 0.45, 4.5, z * 0.45); l.rotation.set(-z * 0.12, 0, x * 0.12); mill.add(l); }
  const fan = new THREE.Group(); fan.position.set(0, 9.2, 0.3); for (let i = 0; i < 14; i++) { const b = box(0.12, 1.4, 0.02, '#c9c6bd', { name: 'blade', ink: 0.7, cast: false }); b.geometry.translate(0, 0.85, 0); b.rotation.z = i / 14 * Math.PI * 2; fan.add(b); }
  mill.add(fan); mill.add(at(box(0.15, 0.6, 1.6, '#c9c6bd', { name: 'vane', ink: 0.7 }), 0, 9.2, -1.0));
  at(mill, -15, 0, -32, 0.5); scene.add(mill); W.update.push(t => { fan.rotation.z = t * 1.6; });

  // gum trees: pale trunks + olive canopy blobs, scattered on the far edges
  const tree = (x, z, h, seed) => { const r2 = rng(seed), g = new THREE.Group(); g.name = 'gum_tree';
    const tr = cyl(0.14 * h / 6, 0.26 * h / 6, h, '#d6d0c4', { seg: 8, name: 'trunk', ink: 0.8 }); tr.rotation.z = (r2() - .5) * 0.15; g.add(at(tr, 0, h / 2, 0));
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + r2() * 0.9, 1), toon(i % 2 ? '#6f7d4e' : '#7c8a58')); b.castShadow = true; inked(b, 0.8); b.scale.y = 0.65; g.add(at(b, (r2() - .5) * 2.6, h - 0.3 + r2() * 1.4, (r2() - .5) * 2.0)); }
    at(g, x, 0, z); scene.add(g); };
  [[-12, -14, 7, 1], [-19, -9, 6, 2], [16, -22, 8, 3], [22, -12, 6.5, 4], [-7, -40, 9, 5], [9, -45, 8, 6], [28, -35, 9, 7], [-26, -24, 7, 8], [-10, 9, 6, 9]].forEach(a => tree(...a));

  // distant hills (fog does the aerial perspective)
  for (let i = 0; i < 7; i++) { const hm = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), toon(i % 2 ? '#c49a62' : '#b98d58')); hm.scale.set(26 + R() * 20, 5 + R() * 5, 14); hm.position.set(-90 + i * 30, -1.5, -95 - R() * 25); scene.add(hm); }

  W.ground = ground;
  W.outlineMats = outlineMats;
  return W;
}

// light states (v7: day or golden hour). One sun, a hemisphere fill, matching sky + fog.
export const LIGHTS = {
  golden: { sun: '#ffd3a0', sunI: 2.5, sunDir: [-0.55, 0.32, 0.78], hemiSky: '#ffe6c8', hemiGround: '#7f6a4c', hemiI: 1.0, skyTop: '#5f90c8', skyHor: '#fbd6a6', sunCol: '#ffbe70', fog: '#ecd2ae', fogN: 26, fogF: 170, card: '#fff1df', grade: { warm: 0.035, sat: 0.96 } },
  day:    { sun: '#fff4e2', sunI: 2.5, sunDir: [-0.45, 0.62, 0.65], hemiSky: '#e6eefc', hemiGround: '#9c835c', hemiI: 1.15, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#d8e4ee', fogN: 30, fogF: 170, card: '#ffffff', grade: { warm: 0.02, sat: 1.04 } },
};
