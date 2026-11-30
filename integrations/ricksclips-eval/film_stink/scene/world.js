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
// "The Great Stink" (London, 1858): eight places in one scene, far apart (see ZONES at the end).
// Realistic 3D world (materials come from realism.js by mesh name); the people are flat 2D cards added by the engine.
export function buildWorld(scene) {
  const R = rng(1858), W = { anchors: {}, update: [], ev: {}, ships: {} };
  const A = (k, x, y, z) => (W.anchors[k] = new THREE.Vector3(x, y, z));
  const OFF = { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 };
  // realistic sky: gradient with horizon haze, sun disc and glow, and a layer of sunlit fbm clouds (also seen in the sea's reflection)
  const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uTime: { value: 0 }, uCov: { value: 0.5 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uSunCol; uniform float uTime, uCov; varying vec3 vP;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int k = 0; k < 6; k++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
      void main(){ vec3 d = normalize(vP), sun = normalize(uSun); float h = max(d.y, 0.0);
        vec3 c = mix(uHor, uTop, pow(h, 0.42)); c = mix(c, uHor * 1.08, exp(-h * 10.0) * 0.7);
        float s = max(dot(d, sun), 0.0); c += uSunCol * (pow(s, 6.0) * 0.18 + pow(s, 48.0) * 0.45 + smoothstep(0.9992, 0.9997, s) * 9.0);
        if (d.y > 0.015) { vec2 uv = d.xz / (d.y + 0.14) * 0.62 + vec2(uTime * 0.006, 0.0);
          float n = fbm(uv), cov = smoothstep(uCov, uCov + 0.26, n), lit = fbm(uv + sun.xz * 0.16);
          float shade = clamp(0.62 + (n - lit) * 2.6, 0.0, 1.0);
          vec3 cc = mix(uHor * 0.55 + uTop * 0.25, vec3(1.25) * (0.6 + 0.4 * uSunCol) , shade) + uSunCol * pow(s, 5.0) * 0.35;
          c = mix(c, cc, cov * smoothstep(0.015, 0.2, d.y) * 0.94); }
        gl_FragColor = vec4(c, 1.0); }` }));
  sky.name = 'sky'; scene.add(sky); W.sky = skyU;
  const nrm = (() => { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), h = new Float32Array(N * N), r2 = rng(5);
    const waves = [...Array(24)].map(() => [r2() * 6.28, 1 + Math.floor(r2() * 9), 1 + Math.floor(r2() * 9), r2() * 6.28, 0.3 + r2()]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (const [, kx, ky, ph, a] of waves) v += a * Math.sin(2 * Math.PI * (kx * x + ky * y) / N + ph) / (kx + ky); h[y * N + x] = v; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = h[y * N + (x + 1) % N] - h[y * N + (x - 1 + N) % N], dy = h[((y + 1) % N) * N + x] - h[((y - 1 + N) % N) * N + x], l = Math.hypot(dx * 6, dy * 6, 1), i = (y * N + x) * 4;
      im.data[i] = (-dx * 6 / l * .5 + .5) * 255; im.data[i + 1] = (-dy * 6 / l * .5 + .5) * 255; im.data[i + 2] = (1 / l * .5 + .5) * 255; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const water = new Water(new THREE.PlaneGeometry(900, 900), { textureWidth: 1024, textureHeight: 1024, waterNormals: nrm, sunDirection: new THREE.Vector3(-0.5, 0.4, 0.7).normalize(), sunColor: 0xfff0d8, waterColor: 0x4a3a12, distortionScale: 1.4, fog: true });
  water.rotation.x = -Math.PI / 2; water.position.y = -0.25; water.name = 'water_sea'; water.material.uniforms.size.value = 9.0; scene.add(water); W.water = water;
  W.update.push(t => { water.material.uniforms.time.value = t * 0.6; skyU.uTime.value = t; });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), toon('#8a8478')); ground.name = 'ground'; ground.visible = false; scene.add(ground); W.ground = ground;
  const slab = (x, z, w, d, y, col, name) => { const m = box(w, y + 0.25, d, col, { name, ink: 0 }); at(m, x, (y - 0.25) / 2, z); m.receiveShadow = true; scene.add(m); return m; };
  const sign = (w, h, draw, name) => { const t = canvasTex(Math.round(w * 200), Math.round(h * 200), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: t })); m.name = name; m.castShadow = true; return m; };
  const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r2 = rng(9);
    for (let k = 0; k < 9; k++) { const x = 40 + r2() * 48, y = 40 + r2() * 48, rr = 22 + r2() * 26, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const puff = (col) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, depthWrite: false, fog: true })); m.name = 'smoke'; return m; };
  const smokeAt = (getPos, n = 7, col = '#3a3a3c', speed = 0.3, size = 1.4) => { const ps = []; for (let i = 0; i < n; i++) { const p = puff(col); scene.add(p); ps.push(p); }
    W.update.push(t => { const o = getPos(t); ps.forEach((p, i) => { const u = ((t * speed + i / n) % 1); p.visible = !!o; if (!o) return; p.position.set(o.x - u * 6, o.y + u * 5, o.z - u * 1.5); p.scale.setScalar(size * 2.2 * (0.6 + u * 2.6)); p.material.opacity = 0.8 * (1 - u) * Math.min(1, u * 5); }); }); };
  // ---------- shared builders ----------
  const add = (o, x = 0, y = 0, z = 0, ry = 0) => { at(o, x, y, z, ry); scene.add(o); return o; };
  const grp = (name, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); scene.add(g); return g; };
  const mesh = (geo, col, name, extra = {}) => { const m = new THREE.Mesh(geo, toon(col, extra)); m.name = name; m.castShadow = true; m.receiveShadow = true; return m; };
  const rep = (m, a, b) => { m.userData.rep = [a, b]; return m; };
  const glow = (geo, col, name = 'glow') => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); m.name = name; return m; };
  const lamp = (x, y, z, col = '#ffc87a', dist = 12, k = 1) => { const l = new THREE.PointLight(col, 0, dist, 1.5); l.position.set(x, y, z); l.userData.k = k; scene.add(l); W.lamps.push(l); return l; };
  W.lamps = []; W.subLights = [];
  // brown flowing sewage: a scrolling streaked texture
  const flowTex = (soft) => { const t = canvasTex(256, 256, (g, w, h) => { if (soft) { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(106,74,34,0)'); gr.addColorStop(0.25, 'rgba(106,74,34,.95)'); gr.addColorStop(0.75, 'rgba(106,74,34,.95)'); gr.addColorStop(1, 'rgba(106,74,34,0)'); g.fillStyle = gr; } else g.fillStyle = '#6a4a22'; g.fillRect(0, 0, w, h); if (soft) g.globalCompositeOperation = 'source-atop'; const r = rng(77); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, rx = 6 + r() * 16, ry = 30 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, ry); gr.addColorStop(0, i % 3 ? 'rgba(58,40,16,.5)' : 'rgba(176,150,96,.4)'); gr.addColorStop(1, 'rgba(90,64,28,0)'); g.fillStyle = gr; g.save(); g.translate(x, y); g.scale(rx / ry, 1); g.translate(-x, -y); g.fillRect(x - ry, y - ry, ry * 2, ry * 2); g.restore(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const flows = []; const flow = (w, h, name = 'sewage_flow', pour = false) => { const t = flowTex(pour); const geo = new THREE.PlaneGeometry(w, h, 1, pour ? 10 : 1); if (pour) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = 0.5 - p.getY(i) / h; p.setZ(i, 0.35 * h * Math.sqrt(v)); p.setX(i, p.getX(i) * (1 + v * 0.5)); } geo.computeVertexNormals(); } const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.12, metalness: 0.0, side: THREE.DoubleSide, transparent: pour, depthWrite: !pour })); m.name = name; flows.push(t); return m; };
  W.update.push(t => { for (const f of flows) f.offset.y = (t * 0.9) % 1; });
  // window-covered facade textures
  const facadeTex = (cols, rows, wall, opt = {}) => canvasTex(1024, 512, (g, w, h) => { g.fillStyle = wall; g.fillRect(0, 0, w, h); const r = rng(cols * 31 + rows);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,240,210'},${0.03 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 20 + r() * 50, 6 + r() * 10); }
    const cw = w / cols, rh = h / rows; for (let c = 0; c < cols; c++) for (let k = 0; k < rows; k++) { const x = c * cw + cw * 0.3, y = k * rh + rh * 0.22, ww = cw * 0.4, hh = rh * 0.56;
      if (opt.door && k === rows - 1 && c % opt.door === 0) { g.fillStyle = ['#2a3a2e', '#3a2a22', '#22303e'][c % 3]; g.fillRect(x, y - rh * 0.05, ww, rh * 0.83); g.fillStyle = '#c9a53a'; g.fillRect(x + ww * 0.75, y + hh * 0.5, 5, 5); continue; }
      g.fillStyle = opt.trim || '#e8e0cc'; g.fillRect(x - 5, y - 5, ww + 10, hh + 10); g.fillStyle = r() < (opt.lit ?? 0.15) ? '#e8c070' : '#1e2428'; if (opt.gothic) { g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + hh * 0.3); g.quadraticCurveTo(x + ww / 2, y - hh * 0.25, x + ww, y + hh * 0.3); g.lineTo(x + ww, y + hh); g.fill(); } else g.fillRect(x, y, ww, hh);
      g.fillStyle = opt.trim || '#e8e0cc'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh / 2 - 2, ww, 4); }
    if (opt.bands) { g.fillStyle = 'rgba(60,40,20,.35)'; for (let k = 0; k <= rows; k++) g.fillRect(0, k * rh - 4, w, 8); for (let c = 0; c <= cols; c++) g.fillRect(c * cw - 5, 0, 10, h); } });
  const block = (w, h, d, tex, name, sideCol) => { const mats = [toon(sideCol), toon(sideCol), toon(sideCol), toon(sideCol), toon('#ffffff', { map: tex }), toon('#ffffff', { map: tex })]; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.name = name; m.castShadow = true; m.receiveShadow = true; return m; };
  const roofOn = (g, w, d, y, col = '#3a3a42') => { const s = new THREE.Shape(); s.moveTo(-d / 2 - 0.2, 0); s.lineTo(0, d * 0.32); s.lineTo(d / 2 + 0.2, 0); const r = mesh(new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }), col, 'roof'); r.rotation.y = Math.PI / 2; r.position.set(-w / 2, y, 0); g.add(r); };
  const TEX = { brick: facadeTex(8, 3, '#8a4a36', { door: 2 }), brick2: facadeTex(8, 3, '#7a5a40', { door: 2 }), ware: facadeTex(7, 4, '#6e4636', { lit: 0.05 }), gothic: facadeTex(30, 4, '#cbb888', { gothic: true, bands: true, trim: '#a8946a', lit: 0.25 }), tower: facadeTex(2, 7, '#cbb888', { gothic: true, bands: true, trim: '#a8946a', lit: 0.2 }) };
  // a terrace of brick houses, facing +z
  const terrace = (x, z, n, ry = 0, tex = TEX.brick, h = 8.5) => { const g = grp('terrace', x, 0, z); g.rotation.y = ry; const w = n * 5; const b = block(w, h, 6, tex, 'terrace_facade', '#6e4030'); b.material[4].map = b.material[5].map = tex; b.position.y = h / 2; g.add(b); roofOn(g, w, 6, h);
    for (let i = 0; i < n; i++) { const c = box(0.9, 2.2, 0.9, '#6a3a2c', { name: 'chimney', ink: 0 }); c.position.set(-w / 2 + 2.5 + i * 5, h + 1.6, -0.8); g.add(c); for (const dx of [-0.2, 0.2]) { const p = cyl(0.13, 0.15, 0.5, '#b8683a', { seg: 8, ink: 0, name: 'chimney_pot_tile' }); p.position.set(c.position.x + dx, h + 2.9, -0.8); g.add(p); } }
    return g; };
  const gasLamp = (x, y, z, lit = true) => { const g = grp('gas_lamp', x, y, z); g.add(at(cyl(0.06, 0.1, 3.2, '#1e2420', { seg: 8, ink: 0, name: 'lamp_post' }), 0, 1.6, 0), at(cyl(0.16, 0.12, 0.2, '#1e2420', { seg: 8, ink: 0, name: 'lamp_base' }), 0, 0.1, 0)); const gl = glow(new THREE.CylinderGeometry(0.2, 0.13, 0.42, 6), lit ? '#ffe2a0' : '#d8d2c0'); gl.position.y = 3.4; g.add(gl); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 6), toon('#1e2420')); cap.name = 'lamp_cap'; cap.position.y = 3.72; g.add(cap); return g; };
  const barrel = (x, y, z, s = 1) => add(cyl(0.34 * s, 0.3 * s, 0.9 * s, '#7a5a3a', { seg: 12, ink: 0, name: 'barrel' }), x, y + 0.45 * s, z);
  const crate = (x, y, z, s = 0.8) => add(box(s, s * 0.8, s, '#8a6a42', { name: 'crate', ink: 0 }), x, y + s * 0.4, z, x * 0.3);
  const boat = (L, col, name) => { const g = new THREE.Group(); g.name = name; const s = new THREE.Shape(), b = L * 0.2; s.moveTo(-L / 2, 0); s.quadraticCurveTo(-L / 4, b, L * 0.2, b * 0.9); s.quadraticCurveTo(L * 0.45, b * 0.5, L / 2, 0); s.quadraticCurveTo(L * 0.45, -b * 0.5, L * 0.2, -b * 0.9); s.quadraticCurveTo(-L / 4, -b, -L / 2, 0);
    const hull = mesh(new THREE.ExtrudeGeometry(s, { depth: L * 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }), col, name + '_hull_wood'); hull.rotation.x = Math.PI / 2; hull.position.y = L * 0.13; g.add(hull);
    const inn = new THREE.Mesh(new THREE.ShapeGeometry(s), toon('#3a2a1c')); inn.name = 'boat_inside_wood'; inn.rotation.x = -Math.PI / 2; inn.scale.set(0.9, 0.82, 1); inn.position.y = L * 0.135; g.add(inn);
    for (const x of [-L * 0.18, L * 0.12]) g.add(at(box(0.25, 0.05, b * 1.5, '#8a6a42', { name: 'thwart_wood', ink: 0 }), x, L * 0.12, 0)); return g; };
  const person = () => null;

  // =================== RIVER: the Thames at Westminster, 1858 ===================
  const NQ = 2.4, SQ = 1.7;   // quay heights (north / south bank)
  rep(slab(-120, -75, 620, 70, NQ, '#8a8478', 'quay_north'), 80, 10); rep(slab(-120, 75, 620, 70, SQ, '#7a7468', 'quay_south'), 80, 10);
  for (const [z, hgt, ry] of [[-39.98, NQ, 0], [39.98, SQ, Math.PI]]) { const m = mesh(new THREE.PlaneGeometry(620, hgt + 1.2), '#7e786c', 'river_wall_stone'); rep(m, 260, 1.6); m.position.set(-120, (hgt - 1.2) / 2, z); m.rotation.y = ry; scene.add(m); }
  // mud banks exposed at low water + lumps
  for (const [z, s] of [[-37.5, 1], [37.8, -1]]) { const m = mesh(new THREE.PlaneGeometry(520, 6, 60, 3), '#4a3a22', 'mud_dirt'); const p = m.geometry.attributes.position, r = rng(9 + s); for (let i = 0; i < p.count; i++) p.setZ(i, r() * 0.25); m.geometry.computeVertexNormals(); m.rotation.x = -Math.PI / 2 + s * 0.12; m.position.set(-100, 0.05, z); m.castShadow = false; scene.add(m); }
  { const r = rng(21); for (let i = 0; i < 70; i++) { const s = 0.3 + r() * 0.7, m = mesh(new THREE.IcosahedronGeometry(s, 1), ['#4a3a22', '#3e3220', '#5a4628'][i % 3], 'mud_lump_dirt'); m.scale.y = 0.4; const south = i % 2; add(m, -60 + r() * 130, 0.05, south ? 38.4 - r() * 3 : -38.2 + r() * 3); } }
  // Parliament (generic Gothic palace): long river front, clock tower, big square tower, central spire
  const PZ = -54; const pal = grp('parliament', 0, NQ, PZ);
  { const main = block(96, 15, 16, TEX.gothic, 'palace_stone', '#b8a67a'); main.position.y = 7.5; pal.add(main); roofOn(pal, 96, 16, 15, '#4a4e52');
    const pin = new THREE.InstancedMesh(new THREE.ConeGeometry(0.42, 3.2, 4), toon('#b8a67a'), 62); pin.name = 'pinnacle_stone'; for (let i = 0; i < 62; i++) { m4.makeTranslation(-48 + i * (96 / 61), 16.4, 8.05); pin.setMatrixAt(i, m4); } pin.castShadow = true; pal.add(pin);
    const tower = (x, w, h, clock) => { const t = block(w, h, w, TEX.tower, 'tower_stone', '#b8a67a'); t.material[0] = t.material[1] = t.material[4]; t.position.set(x, h / 2, -2); pal.add(t);
      if (clock) { const belfry = box(w + 0.8, 6, w + 0.8, '#c4b284', { name: 'belfry_stone', ink: 0 }); belfry.position.set(x, h + 3, -2); pal.add(belfry);
        const ct = canvasTex(256, 256, (g, cw) => { g.fillStyle = '#f2ead2'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#2a2418'; g.lineWidth = 10; g.stroke(); g.lineWidth = 6; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 46); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke(); });
        for (const [dx, dz, ry] of [[0, w / 2 + 0.42, 0], [w / 2 + 0.42, 0, Math.PI / 2], [-w / 2 - 0.42, 0, -Math.PI / 2]]) { const f = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshBasicMaterial({ map: ct })); f.name = 'clock_face'; f.position.set(x + dx, h + 3, -2 + dz); f.rotation.y = ry; pal.add(f); }
        const sp = mesh(new THREE.ConeGeometry((w + 0.8) * 0.72, 11, 4), '#4a4e52', 'spire_roof'); sp.rotation.y = Math.PI / 4; sp.position.set(x, h + 11.5, -2); pal.add(sp); const fin = mesh(new THREE.ConeGeometry(0.25, 3, 6), '#c9a53a', 'finial_metal'); fin.position.set(x, h + 18.4, -2); pal.add(fin); }
      else { for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = mesh(new THREE.ConeGeometry(0.9, 7, 4), '#b8a67a', 'pinnacle_stone'); p.position.set(x + sx * (w / 2 - 0.6), h + 3.5, -2 + sz * (w / 2 - 0.6)); pal.add(p); } const fl = cyl(0.08, 0.08, 7, '#3a3a3a', { seg: 6, ink: 0, name: 'flag_pole' }); fl.position.set(x, h + 3.5, -2); pal.add(fl); } };
    tower(52, 7.5, 44, true); tower(-50, 12, 34, false);
    const cs = mesh(new THREE.ConeGeometry(2.6, 22, 8), '#8a8c84', 'spire_roof'); cs.position.set(0, 26, -3); pal.add(cs);
    // river terrace in front
    const terr = box(96, 1.2, 4, '#b8a67a', { name: 'terrace_stone', ink: 0 }); terr.position.set(0, 0.6, 10); pal.add(terr); }
  A('parliament', 10, 14, PZ + 8); A('clock', 52, NQ + 46, PZ);
  // sewer outfalls in the north river wall, pouring
  for (const x of [-34, -6, 22, 70, -90, -150]) { const m = cyl(0.8, 0.8, 0.5, '#2a1e16', { seg: 20, ink: 0, name: 'outfall_brick' }); m.rotation.x = Math.PI / 2; add(m, x, 1.1, -40.05); const ring = mesh(new THREE.TorusGeometry(0.85, 0.16, 8, 24), '#7a4a36', 'outfall_brick'); add(ring, x, 1.1, -39.85); const f = flow(1.0, 1.9, 'sewage_flow', true); f.material.map.repeat.set(1, 1.5); add(f, x, 0.05, -39.75); }
  A('outfall', -6, 0.8, -39.6);
  // one outfall on the near (south) wall for close shots
  { const x = -14; const m = cyl(0.7, 0.7, 0.5, '#2a1e16', { seg: 20, ink: 0, name: 'outfall_brick' }); m.rotation.x = Math.PI / 2; add(m, x, 0.75, 40.05); add(mesh(new THREE.TorusGeometry(0.75, 0.15, 8, 24), '#7a4a36', 'outfall_brick'), x, 0.75, 39.85); const f = flow(0.9, 1.5, 'sewage_flow', true); f.rotation.y = Math.PI; add(f, x, -0.05, 39.75); A('outfall2', x, 0.6, 39.6); }
  // bridge (stone piers, iron arches) east of Parliament
  { const g = grp('bridge', 96, 0, 0); const deck = box(9, 1.0, 84, '#8a8478', { name: 'bridge_deck_stone', ink: 0 }); deck.position.y = 5.2; g.add(deck); for (const s of [-1, 1]) { const par = box(0.35, 1.0, 84, '#9a9486', { name: 'parapet_stone', ink: 0 }); par.position.set(s * 4.3, 6.2, 0); g.add(par); }
    for (let k = 0; k < 6; k++) { const z = -35 + k * 14; const p = box(10, 6.5, 2.6, '#8a8478', { name: 'pier_stone', ink: 0 }); p.position.set(0, 2.2, z); g.add(p); if (k < 5) { const a = mesh(new THREE.TorusGeometry(5.7, 0.5, 6, 20, Math.PI), '#3e4a44', 'arch_metal'); a.rotation.y = Math.PI / 2; a.scale.y = 0.72; for (const s of [-1, 1]) { const b = a.clone(); b.position.set(s * 4.2, 0.6, z + 7); g.add(b); } } }
    for (let k = 0; k < 7; k++) g.add(at(gasLamp(0, 0, 0).clone(), -4.3, 6.6, -36 + k * 12)); }
  // south bank: wharves, warehouses, chimneys, cranes
  { const r = rng(58); for (let i = 0; i < 16; i++) { const w = 12 + r() * 10, h = 8 + r() * 9, x = -170 + i * 19 + r() * 3; if (Math.abs(x + 4) < 16) continue; const b = block(w, h, 12, TEX.ware, 'warehouse', '#5e3c2e'); b.position.set(x, SQ + h / 2, 62 + r() * 6); b.rotation.y = Math.PI; scene.add(b); const g = grp('wroof', x, SQ, b.position.z); roofOn(g, w, 12, h, '#3a3a40');
      if (i % 3 === 0) { const c = cyl(0.9, 1.3, 20 + r() * 10, '#6a3e30', { seg: 12, ink: 0, name: 'chimney' }); add(c, x + 5, SQ + 14, 70); const top = c.position.clone().setY(SQ + 26 + r() * 4); smokeAt(() => top, 6, '#4a4640', 0.12 + r() * 0.05, 2.2); } }
    // far north bank city behind Parliament
    for (let i = 0; i < 22; i++) { const w = 12 + r() * 12, h = 9 + r() * 10, x = -230 + i * 19; if (x > -62 && x < 66) continue; const b = block(w, h, 12, i % 2 ? TEX.brick2 : TEX.ware, 'warehouse', '#6a4a3a'); b.position.set(x, NQ + h / 2, -56 - r() * 8); scene.add(b); roofOn(grp('wroof', x, NQ, b.position.z), w, 12, h); if (i % 4 === 1) { const c = cyl(0.8, 1.2, 22, '#6a3e30', { seg: 12, ink: 0, name: 'chimney' }); add(c, x + 4, NQ + 15, -66); const top = c.position.clone().setY(NQ + 27); smokeAt(() => top, 5, '#4a4640', 0.1, 2.4); } }
    for (let i = 0; i < 30; i++) { const w = 14 + r() * 14, h = 8 + r() * 12; const b = box(w, h, 10, ['#6a5a50', '#7a6a5c', '#5a4e48'][i % 3], { name: 'far_city_brick', ink: 0 }); add(b, -260 + i * 18, NQ + h / 2, -84 - r() * 14); } }
  // the viewing spot on the south quay (characters stand here): railing, bollards, crates, barrels, a lamp
  { for (let k = 0; k < 26; k++) add(cyl(0.16, 0.2, 0.7, '#2a2a2c', { seg: 8, ink: 0, name: 'bollard_metal' }), -30 + k * 2.4, SQ + 0.35, 40.5); const chain = box(62, 0.05, 0.05, '#2a2a2c', { name: 'chain_metal', ink: 0 }); add(chain, 0, SQ + 0.6, 40.5);
    barrel(5.5, SQ, 43.5); barrel(6.3, SQ, 43.9, 0.9); crate(-7.5, SQ, 44.2); crate(-8.6, SQ, 44.0, 1.0); crate(-8.0, SQ + 0.8, 44.1, 0.7); add(gasLamp(0, 0, 0), 9, SQ, 42); add(gasLamp(0, 0, 0), -11, SQ, 42);
    add(rep(box(70, 0.06, 9, '#6e6a62', { name: 'cobble_stone', ink: 0 }), 30, 4), 0, SQ + 0.03, 45.5); }
  A('viewpoint', 0, SQ + 1.2, 42.5); A('river', 0, 0, 0);
  // boats: rowing boat (the scientist), royal barge, sailing barges
  const rowboat = boat(4.6, '#6a4a2e', 'rowboat'); scene.add(rowboat); W.rowboat = rowboat;
  for (const s of [-1, 1]) { const oar = cyl(0.03, 0.03, 3.2, '#a88a5a', { seg: 6, ink: 0, name: 'oar_wood' }); oar.rotation.x = Math.PI / 2 - s * 0.25; oar.position.set(0.3, 0.72, s * 1.6); rowboat.add(oar); }
  const royal = boat(11, '#7a1e22', 'royal_barge'); scene.add(royal); W.royal = royal;
  { const can = box(4.2, 0.12, 2.6, '#b3261e', { name: 'canopy_fabric', ink: 0 }); can.position.set(-1.2, 3.45, 0); royal.add(can); for (const [x, z] of [[-3.2, -1.2], [-3.2, 1.2], [0.8, -1.2], [0.8, 1.2]]) royal.add(at(cyl(0.05, 0.05, 2.0, '#c9a53a', { seg: 6, ink: 0, name: 'canopy_post_metal' }), x, 2.45, z)); const trim = box(11.2, 0.14, 0.1, '#c9a53a', { name: 'gold_trim_metal', ink: 0 }); for (const s of [-1, 1]) { const t = trim.clone(); t.position.set(0, 1.42, s * 2.0); t.scale.x = 0.72; royal.add(t); }
    const fp = cyl(0.04, 0.04, 3.4, '#c9a53a', { seg: 6, ink: 0, name: 'flag_pole_metal' }); fp.position.set(-4.9, 3.1, 0); royal.add(fp); const fl = sign(1.5, 0.9, (g, w, h) => { g.fillStyle = '#b3261e'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a53a'; g.fillRect(0, h * 0.42, w, h * 0.16); g.fillRect(w * 0.42, 0, w * 0.16, h); }, 'flag_fabric'); fl.material.side = THREE.DoubleSide; fl.position.set(-4.1, 4.3, 0); royal.add(fl);
    const fun = cyl(0.3, 0.34, 2.6, '#1e1e20', { seg: 12, ink: 0, name: 'funnel' }); fun.position.set(2.6, 2.7, 0); royal.add(fun); smokeAt(() => (royal.visible ? fun.getWorldPosition(new THREE.Vector3()).setY(5.6) : null), 5, '#6a665e', 0.25, 0.9); }
  const barges = [0, 1, 2].map(k => { const b = boat(13, '#3a2e26', 'barge'); const mast = cyl(0.1, 0.12, 9, '#6a4a2e', { seg: 6, ink: 0, name: 'mast_wood' }); mast.position.set(1, 5.4, 0); b.add(mast); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-6.5, 0.4); sh.lineTo(-5, 6.5); sh.lineTo(0, 7.4); const sail = mesh(new THREE.ShapeGeometry(sh), '#8a3a26', 'sail_fabric', { side: THREE.DoubleSide }); sail.position.set(0.9, 2.0, 0.02); b.add(sail); scene.add(b); return b; });
  W.update.push((t, ev) => { const bobY = (k) => Math.sin(t * 0.9 + k) * 0.05;
    barges.forEach((b, k) => { b.visible = !W.noBarge; b.position.set(-90 + k * 62 + t * (0.5 + k * 0.12), -0.95 + bobY(k), [-14, -5, -24][k]); b.rotation.z = Math.sin(t * 0.6 + k) * 0.015; });
    const ru = ev.row != null ? Math.max(0, t - ev.row) : 0; rowboat.position.set(-13 + ru * 0.55, -0.42 + bobY(5), 21); rowboat.rotation.z = Math.sin(t * 1.3) * 0.02; rowboat.rotation.y = 0.08;
    const qu = ev.cruise != null ? t - ev.cruise : -1, back = ev.cruiseBack != null && t > ev.cruiseBack; const qx = back ? (-4 + (ev.cruiseBack - ev.cruise) * 1.6) - (t - ev.cruiseBack) * 4.2 : -4 + Math.max(0, qu) * 1.6; royal.position.set(qx, -0.9 + bobY(2), 24); royal.rotation.y = 0; royal.scale.x = back ? -1 : 1; });
  W.truckAt = (t, who) => ({ x: (who === 'royal' ? royal : rowboat).position.x });
  // the stink: yellow-green haze puffs drifting up from the river (strength set per light preset)
  const stink = []; { const r = rng(404); for (let i = 0; i < 46; i++) { const p = puff('#a8b23a'); p.name = 'stink'; p.userData = { x: -70 + r() * 150, z: -34 + r() * 72, ph: r(), sp: 0.08 + r() * 0.08, s: 3 + r() * 5 }; scene.add(p); stink.push(p); } }
  W.setStink = k => { W.stinkK = k; }; W.stinkK = 0;
  W.update.push(t => { for (const p of stink) { const d = p.userData, u = (t * d.sp + d.ph) % 1; p.visible = W.stinkK > 0.01 && W.riverNow; p.position.set(d.x + Math.sin(u * 6 + d.ph * 9) * 1.5, 0.4 + u * 7, d.z); p.scale.setScalar(d.s * (0.7 + u)); p.material.opacity = 0.34 * W.stinkK * Math.sin(Math.PI * u); } });

  // =================== EMBANK: the new embankment (x = -260), cut open at its east end ===================
  const EX = -260, EQ = 5.2;
  { rep(slab(EX - 43, -34, 114, 14, EQ, '#a8a498', 'embank_quay_stone'), 30, 4);   // promenade built out into the river: x from -360 to -200... cut end at x = -200
    const g = grp('embank', EX, 0, 0);
    const wall = rep(box(120, EQ + 1.5, 0.8, '#b0aca0', { name: 'granite_wall_stone', ink: 0 }), 30, 2); wall.position.set(-40, (EQ + 1.5) / 2 - 0.6, -26.8); g.add(wall); const par = box(120, 0.25, 1.1, '#c0bcb0', { name: 'parapet_stone', ink: 0 }); par.position.set(-40, EQ + 1.0, -26.8); g.add(par);
    for (let k = 0; k < 9; k++) { const x = 16 - k * 9; const l = gasLamp(0, 0, 0); l.position.set(x, EQ + 1.1, -26.8); l.scale.setScalar(0.8); g.add(l); const tr = new THREE.Group(); tr.name = 'tree'; tr.add(at(cyl(0.12, 0.18, 3.2, '#5a4632', { seg: 8, ink: 0, name: 'trunk' }), 0, 1.6, 0)); const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 1), toon('#5f8a3e')); cr.name = 'tree_crown'; cr.position.y = 4.2; cr.castShadow = true; tr.add(cr); tr.position.set(x - 4.5, EQ, -37.5); g.add(tr);
      const bn = new THREE.Group(); bn.name = 'bench'; bn.add(at(box(2.0, 0.08, 0.5, '#5a3a26', { name: 'bench_wood', ink: 0 }), 0, 0.5, 0), at(box(2.0, 0.5, 0.06, '#5a3a26', { name: 'bench_wood', ink: 0 }), 0, 0.85, -0.25)); for (const s of [-1, 1]) bn.add(at(box(0.08, 0.5, 0.5, '#1e2420', { name: 'bench_leg_metal', ink: 0 }), s * 0.9, 0.25, 0)); bn.position.set(x - 2, EQ, -38.6); g.add(bn); }
    g.add(at(rep(box(120, 0.05, 13.4, '#8e8a80', { name: 'paving_stone', ink: 0 }), 40, 5), -40, EQ + 0.03, -34));
    // the cut end at local x = +20 (world -240): a section face with holes; behind them the big sewer and the service tunnel
    const fw = 16, fh = 5.6; const ft = canvasTex(1024, 358, (c, w, h) => { const r = rng(88); c.fillStyle = '#5a4630'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = ['rgba(40,28,16,.35)', 'rgba(140,110,70,.3)', 'rgba(90,80,70,.4)'][i % 3]; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 5, 0, 7); c.fill(); }
      c.fillStyle = '#a8a498'; c.fillRect(0, 0, w, 26); c.fillRect(0, 0, 52, h);   /* paving on top, granite wall on the river side */
      const hole = (x, y, rr) => { c.fillStyle = '#7a4634'; c.beginPath(); c.arc(x, y, rr + 22, 0, 7); c.fill(); c.strokeStyle = '#4a2a20'; c.lineWidth = 3; for (let k = 0; k < 28; k++) { const a = k * Math.PI / 14; c.beginPath(); c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); c.lineTo(x + Math.cos(a) * (rr + 22), y + Math.sin(a) * (rr + 22)); c.stroke(); } c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; };
      hole(330, 215, 92); hole(720, 150, 62); });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), toon('#ffffff', { map: ft, alphaTest: 0.5, side: THREE.DoubleSide })); face.name = 'section_face'; face.rotation.y = Math.PI / 2; face.position.set(20.01, EQ - fh / 2 + 0.1, -34); g.add(face);
    const tube = (cy, cz, rr, name, col) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 60, 28, 1, true), toon(col, { side: THREE.BackSide })); t.name = name; t.rotation.z = Math.PI / 2; t.position.set(-10, cy, cz); t.receiveShadow = true; rep(t, 14, 30); g.add(t); const cap = new THREE.Mesh(new THREE.CircleGeometry(rr, 24), new THREE.MeshBasicMaterial({ color: '#0c0806' })); cap.rotation.y = Math.PI / 2; cap.position.set(-12, cy, cz); g.add(cap); return t; };
    // face u: 0..1024 maps z from -34+8 (=-26, river side at u=0) ... plane rotated +90deg about y: local +x -> world -z. u=0 is local x=-8 -> world z = -34 + 8 = -26. OK: river side on the left.
    const holeZ = u => -26 - u / 1024 * fw, holeY = v => EQ + 0.1 - v / 358 * fh;
    tube(holeY(215), holeZ(330), 92 / 64 + 0.22, 'sewer_brick', '#8a4e3a'); tube(holeY(150), holeZ(720), 62 / 64 + 0.2, 'service_tunnel_brick', '#9a6a4a');
    const fl2 = flow(60, 2.6); fl2.rotation.x = -Math.PI / 2; fl2.rotation.z = Math.PI / 2; fl2.material.map.repeat.set(1, 12); fl2.scale.y = 0.75; fl2.position.set(-10, holeY(215) - 1.0, holeZ(330)); g.add(fl2);
    lamp(EX + 15, holeY(215) + 0.6, holeZ(330), '#ffc070', 14, 0.5); lamp(EX + 16, holeY(150) + 0.4, holeZ(720), '#ffd9a0', 10, 0.35);
    A('embank', EX + 6, EQ + 1.2, -34); A('section', EX + 20, 2.2, -33.5); }

  // =================== CUT: the dollhouse cross-section (house, cesspit, old sewer) ===================
  const CX = 220, CZ = 0; const cut = grp('cut', CX, 0, CZ);
  { // street surface and the soil block
    cut.add(at(rep(box(30, 0.3, 14, '#6e6a62', { name: 'cobble_stone', ink: 0 }), 12, 6), 0, -0.15, -7.02));
    const st = canvasTex(2048, 512, (c, w, h) => { const r = rng(12); const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5e4a32'); gr.addColorStop(0.5, '#4e3c28'); gr.addColorStop(1, '#3e3022'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5200; i++) { c.fillStyle = ['rgba(30,20,10,.35)', 'rgba(150,120,80,.28)', 'rgba(110,100,90,.5)'][i % 3]; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * (i % 3 === 2 ? 7 : 4), 0, 7); c.fill(); }
      c.fillStyle = '#6e6a62'; c.fillRect(0, 0, w, 14);
      const px = x => (x + 15) / 30 * w, py = y => -y / 7.5 * h; const cutout = (f) => { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; f(); c.globalCompositeOperation = 'source-over'; };
      // brick lining drawn round each hole, then the hole itself
      c.fillStyle = '#7a4634'; c.fillRect(px(-8.4), py(-0.3), px(-5.6) - px(-8.4), py(-3.1) - py(-0.3)); cutout(() => c.fillRect(px(-8.2), py(-0.3), px(-5.8) - px(-8.2), py(-2.9) - py(-0.3)));
      c.fillStyle = '#7a4634'; c.beginPath(); c.ellipse(px(5), py(-3.4), px(1.35) - px(0), (py(-1.75) - py(0)), 0, 0, 7); c.fill(); cutout(() => { c.beginPath(); c.ellipse(px(5), py(-3.4), px(1.15) - px(0), (py(-1.55) - py(0)), 0, 0, 7); c.fill(); });
      // drain from the house down to the pit, and the overflow pipe from the pit across to the sewer (cut open)
      c.fillStyle = '#7a4634'; c.fillRect(px(-7.25), py(0) + 14, px(0.5) - px(0), py(-0.3) - 14); c.fillStyle = '#1e1610'; c.fillRect(px(-7.15), py(0) + 14, px(0.3) - px(0), py(-0.3) - 14);
      c.save(); c.strokeStyle = '#7a4634'; c.lineWidth = px(0.62) - px(0); c.beginPath(); c.moveTo(px(-5.8), py(-2.2)); c.lineTo(px(3.95), py(-3.3)); c.stroke(); c.strokeStyle = '#1e1610'; c.lineWidth = px(0.38) - px(0); c.stroke(); c.restore(); });
    const soil = new THREE.Mesh(new THREE.PlaneGeometry(30, 7.5), toon('#ffffff', { map: st, alphaTest: 0.5 })); soil.name = 'section_face'; soil.position.set(0, -3.75, 0); cut.add(soil);
    // behind the holes: the cesspit box and the brick sewer running back
    const pit = new THREE.Group(); pit.position.set(-7, -1.6, -1.25); for (const [w, h, d, x, y, z] of [[2.6, 2.8, 0.15, 0, 0, -1.2], [0.15, 2.8, 2.5, -1.25, 0, 0], [0.15, 2.8, 2.5, 1.25, 0, 0], [2.6, 0.15, 2.5, 0, -1.35, 0]]) pit.add(at(rep(box(w, h, d, '#7a4634', { name: 'pit_brick', ink: 0 }), 2, 2), x, y, z)); cut.add(pit);
    const sludge = flow(2.4, 2.4); sludge.rotation.x = -Math.PI / 2; sludge.material.map.repeat.set(1, 1); pit.add(sludge); W.sludge = sludge;
    const sew = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 16, 24, 1, true), toon('#8a4e3a', { side: THREE.BackSide })); sew.name = 'sewer_brick'; sew.rotation.x = Math.PI / 2; sew.scale.y = 1; sew.scale.z = 1.3; sew.position.set(5, -3.4, -8.05); rep(sew, 6, 8); cut.add(sew); { const cap = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), new THREE.MeshBasicMaterial({ color: '#0c0806' })); cap.position.set(5, -3.4, -16); cut.add(cap); }
    const sf = flow(1.9, 16); sf.rotation.x = -Math.PI / 2; sf.material.map.repeat.set(1, 6); sf.position.set(5, -4.45, -8.05); cut.add(sf); W.sewFlow = sf;
    const pf = flow(9.9, 0.3); pf.rotation.z = Math.atan2(-1.1, 9.75); pf.position.set(-0.92, -2.75, 0.02); pf.material.map.repeat.set(0.2, 3); pf.material.map.rotation = Math.PI / 2; cut.add(pf); W.pipeFlow = pf;
    lamp(CX + 5, -3.0, -2.5, '#ffb060', 9, 0.5); lamp(CX - 7, -0.9, -1.2, '#ffd0a0', 6, 0.3);
    // the dollhouse: two floors, open front
    const H = new THREE.Group(); H.name = 'house'; H.position.set(-7.5, 0, -3.2); cut.add(H);
    const wallp = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#b8a888'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,70,60,.35)'; for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) { c.beginPath(); c.arc(x + 16, y + 16, 6, 0, 7); c.fill(); } c.fillStyle = '#5a3a2a'; c.fillRect(0, h - 40, w, 40); });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), toon('#ffffff', { map: wallp })); back.name = 'wallpaper'; back.position.set(0, 3.5, -2.9); back.receiveShadow = true; H.add(back);
    for (const sx of [-1, 1]) H.add(at(rep(box(0.3, 7, 6, '#8a4a36', { name: 'house_side_brick', ink: 0 }), 3, 3), sx * 4.0, 3.5, 0)); H.add(at(box(8, 0.25, 6, '#6a4a32', { name: 'floor_upper_wood', ink: 0 }), 0, 3.4, 0), at(box(8.3, 0.2, 6, '#5a4630', { name: 'floor_ground_wood', ink: 0 }), 0, 0.1, 0), at(box(0.2, 3.3, 5.8, '#a89878', { name: 'partition_plaster', ink: 0 }), -0.6, 1.75, 0));
    roofOn(H, 8.6, 6.4, 7, '#3a3a42'); const ch = box(0.9, 2, 0.9, '#6a3a2c', { name: 'chimney', ink: 0 }); ch.position.set(2.6, 8.3, 0); H.add(ch); smokeAt(() => new THREE.Vector3(CX - 4.9, 9.5, CZ - 3.2), 5, '#5a5650', 0.15, 0.7);
    // the water closet (ground floor, right room): bowl, seat, pipe, high cistern with chain
    const wc = new THREE.Group(); wc.name = 'water_closet'; wc.position.set(0.5, 0.2, -0.6); H.add(wc);
    const bowl = mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.5, 20), '#f2f0e8', 'bowl_tile'); bowl.position.y = 0.3; wc.add(bowl); const seat = mesh(new THREE.TorusGeometry(0.27, 0.06, 8, 20), '#6a4428', 'seat_wood'); seat.rotation.x = Math.PI / 2; seat.position.y = 0.58; wc.add(seat);
    wc.add(at(cyl(0.035, 0.035, 2.1, '#b8a070', { seg: 8, ink: 0, name: 'pipe_metal' }), 0, 1.6, -0.3), at(box(0.7, 0.4, 0.34, '#6a4428', { name: 'cistern_wood', ink: 0 }), 0, 2.75, -0.3), at(cyl(0.008, 0.008, 1.0, '#c9a53a', { seg: 4, ink: 0, name: 'chain_metal' }), 0.3, 2.1, -0.2), at(mesh(new THREE.SphereGeometry(0.05, 8, 6), '#f2f0e8', 'pull_tile'), 0.3, 1.58, -0.2));
    A('toilet', CX - 7.0, 1.0, CZ - 3.6); A('cesspit', CX - 7, -1.6, CZ); A('oldsewer', CX + 5, -3.4, CZ); A('house', CX - 7.5, 3, CZ - 3);
    // furniture: bed upstairs, table + chairs, stove
    H.add(at(box(2.2, 0.5, 1.4, '#7a5a3a', { name: 'bed_frame', ink: 0 }), -2.3, 3.8, -1.6), at(box(2.1, 0.2, 1.3, '#d8d0c0', { name: 'mattress', ink: 0 }), -2.3, 4.15, -1.6), at(box(0.12, 1.2, 1.4, '#6a4a30', { name: 'headboard', ink: 0 }), -3.4, 4.1, -1.6), at(box(1.0, 0.9, 0.5, '#6a4a30', { name: 'drawers', ink: 0 }), 2.6, 4.0, -2.4), at(box(1.3, 0.08, 0.8, '#6a4a30', { name: 'table', ink: 0 }), -2.4, 0.95, -1.4), at(box(0.1, 0.75, 0.1, '#5a3a26', { name: 'table_leg_wood', ink: 0 }), -2.4, 0.57, -1.4), at(box(0.8, 1.2, 0.6, '#2a2a2c', { name: 'stove_metal', ink: 0 }), -3.3, 0.8, -2.5), at(box(0.9, 1.3, 0.05, '#e8e0cc', { name: 'window_frame', ink: 0 }), 2.2, 5.2, -2.85));
    const win = glow(new THREE.PlaneGeometry(0.75, 1.15), '#bcd4e6', 'window_glass'); win.position.set(2.2, 5.2, -2.8); H.add(win);
    // street side: lamp, pump, neighbours behind
    cut.add(gasLamp(0, 0, 0)); cut.children[cut.children.length - 1].position.set(1.5, 0, -1.5); scene.add(terrace(CX + 4, CZ - 17, 6, 0, TEX.brick2)); scene.add(terrace(CX - 20, CZ - 9, 2, 0, TEX.brick)); scene.add(terrace(CX + 22, CZ - 9, 2, 0, TEX.brick));
    barrel(CX + 9.5, 0, CZ - 2.2); crate(CX + 11, 0, CZ - 2.6); }

  // =================== STREET: a poor London street with the water pump ===================
  const TX = 220, TZ = -220;
  { add(rep(box(90, 0.3, 11, '#6e6a62', { name: 'cobble_stone', ink: 0 }), 36, 5), TX, -0.15, TZ); for (const s of [-1, 1]) add(rep(box(90, 0.16, 2.4, '#8e8a80', { name: 'pavement_stone', ink: 0 }), 36, 1), TX, 0.08, TZ + s * 6.6);
    scene.add(terrace(TX - 20, TZ - 10.8, 8, 0, TEX.brick), terrace(TX + 22, TZ - 10.8, 8, 0, TEX.brick2, 9.5), terrace(TX, TZ + 10.8, 16, Math.PI, TEX.brick2));
    for (let k = 0; k < 5; k++) add(gasLamp(0, 0, 0), TX - 28 + k * 14, 0.16, TZ - 5.9);
    // the pump: iron body, spout, long handle, stone trough
    const pg = grp('pump', TX, 0, TZ - 3.4); pg.add(at(cyl(0.16, 0.2, 1.6, '#23302a', { seg: 10, ink: 0, name: 'pump_metal' }), 0, 0.8, 0), at(mesh(new THREE.SphereGeometry(0.2, 12, 8), '#23302a', 'pump_cap_metal'), 0, 1.65, 0)); const sp = cyl(0.05, 0.05, 0.5, '#23302a', { seg: 8, ink: 0, name: 'spout_metal' }); sp.rotation.z = Math.PI / 2 - 0.3; pg.add(at(sp, 0.3, 1.1, 0)); const hd = cyl(0.03, 0.03, 1.3, '#23302a', { seg: 6, ink: 0, name: 'handle_metal' }); hd.rotation.z = -0.9; pg.add(at(hd, -0.5, 1.5, 0)); pg.add(at(box(0.9, 0.35, 0.6, '#8a8478', { name: 'trough_stone', ink: 0 }), 0.55, 0.18, 0));
    A('pump', TX, 1.2, TZ - 3.4); A('street', TX, 1.4, TZ - 4);
    barrel(TX - 4, 0.16, TZ - 6.2); barrel(TX - 4.8, 0.16, TZ - 6.4, 0.85); crate(TX + 5, 0.16, TZ - 6.3); crate(TX + 5.9, 0.16, TZ - 6.5, 0.7);
    // a handcart and washing lines
    const cart = grp('cart', TX + 9, 0.16, TZ - 2.5); cart.add(at(box(2.2, 0.5, 1.2, '#6a4a30', { name: 'cart_wood', ink: 0 }), 0, 0.9, 0)); for (const s of [-1, 1]) { const wh = mesh(new THREE.TorusGeometry(0.5, 0.06, 6, 18), '#3a2a1c', 'cart_wheel'); wh.position.set(0, 0.55, s * 0.68); cart.add(wh); } cart.rotation.y = 0.3;
    for (let k = 0; k < 3; k++) { const x = TX - 14 + k * 13; const ln = cyl(0.01, 0.01, 21.6, '#d8d0c0', { seg: 4, ink: 0, name: 'washing_line' }); ln.rotation.x = Math.PI / 2; add(ln, x, 6.4, TZ); for (let j = 0; j < 5; j++) { const c = mesh(new THREE.PlaneGeometry(0.9, 1.1), ['#e8e4da', '#c9b8a0', '#a8b6c2', '#d8c8b0'][(j + k) % 4], 'laundry_fabric', { side: THREE.DoubleSide }); c.rotation.y = Math.PI / 2; add(c, x, 5.8, TZ - 5 + j * 2.4); } } }

  // =================== COMMONS: the debating chamber ===================
  const HX = 0, HZ = -240;
  { const g = grp('commons', HX, 0, HZ); const RW = 15, RL = 24, RH = 10;
    g.add(at(rep(box(RW, 0.2, RL, '#4a3a2a', { name: 'floor_wood', ink: 0 }), 6, 10), 0, -0.1, 0)); g.add(at(box(3.2, 0.03, RL - 3, '#2e5a3a', { name: 'carpet_fabric', ink: 0 }), 0, 0.02, 0));
    const panelTex = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#6a4426'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const x = i * 64; c.fillStyle = '#5a3a20'; c.fillRect(x, 0, 6, h); c.strokeStyle = '#7e5632'; c.lineWidth = 4; c.strokeRect(x + 14, 30, 42, h * 0.38); c.beginPath(); c.moveTo(x + 14, h * 0.62); c.lineTo(x + 14, h * 0.5); c.quadraticCurveTo(x + 35, h * 0.42, x + 56, h * 0.5); c.lineTo(x + 56, h * 0.62); c.stroke(); c.strokeRect(x + 14, h * 0.66, 42, h * 0.3); } c.fillStyle = '#c9a53a'; c.fillRect(0, 12, w, 5); });
    const wall = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: panelTex })); m.name = 'panel_wall'; m.receiveShadow = true; at(m, x, y, z, ry); g.add(m); return m; };
    wall(RW, RH, 0, RH / 2, -RL / 2, 0); wall(RL, RH, -RW / 2, RH / 2, 0, Math.PI / 2); wall(RL, RH, RW / 2, RH / 2, 0, -Math.PI / 2); wall(RW, RH, 0, RH / 2, RL / 2, Math.PI);
    const ceil = box(RW, 0.3, RL, '#5a3a22', { name: 'ceiling_wood', ink: 0 }); ceil.position.y = RH; ceil.castShadow = false; g.add(ceil); for (let k = 0; k < 7; k++) g.add(at(box(RW, 0.5, 0.4, '#4a2e1a', { name: 'ceiling_beam', ink: 0 }), 0, RH - 0.3, -RL / 2 + 2 + k * 3.4));
    // tall gothic windows along the left wall, daylight glass, long curtains
    for (let k = 0; k < 5; k++) { const z = -RL / 2 + 3 + k * 4.5; const gl = glow(new THREE.PlaneGeometry(1.7, 4.6), '#e8e2b0', 'window_glass'); gl.rotation.y = Math.PI / 2; gl.position.set(-RW / 2 + 0.03, 6.2, z); g.add(gl); for (const dz of [-0.6, 0, 0.6]) g.add(at(box(0.08, 4.6, 0.07, '#4a2e1a', { name: 'mullion_wood', ink: 0 }), -RW / 2 + 0.06, 6.2, z + dz));
      for (const s of [-1, 1]) { const cg = new THREE.PlaneGeometry(0.9, 5.4, 10, 1); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.07); cg.computeVertexNormals(); const cu = mesh(cg, '#7a1e22', 'curtain_fabric', { side: THREE.DoubleSide }); cu.rotation.y = Math.PI / 2; cu.position.set(-RW / 2 + 0.22, 6.0, z + s * 1.25); g.add(cu); }
      g.add(at(cyl(0.035, 0.035, 3.8, '#c9a53a', { seg: 6, ink: 0, name: 'curtain_rod_metal' }), -RW / 2 + 0.22, 8.75, z)); g.children[g.children.length - 1].rotation.x = Math.PI / 2; }
    // benches: three tiers each side, green leather
    for (const s of [-1, 1]) for (let tier = 0; tier < 3; tier++) { const x = s * (2.6 + tier * 1.5), y = tier * 0.42; g.add(at(box(1.5, y + 0.02 || 0.02, RL - 6, '#3e2a1a', { name: 'tier_wood', ink: 0 }), x, y / 2, 0)); g.add(at(box(0.7, 0.42, RL - 6.4, '#2e6a3e', { name: 'bench_leather_fabric', ink: 0 }), x + s * 0.2, y + 0.24, 0)); g.add(at(box(0.16, 0.95, RL - 6.4, '#2a5e36', { name: 'bench_back_fabric', ink: 0 }), x + s * 0.62, y + 0.72, 0)); }
    // the table, the big chair at the end
    g.add(at(box(1.9, 0.12, 3.6, '#4a2a16', { name: 'table_top', ink: 0 }), 0, 0.92, -5.5), at(box(1.6, 0.86, 3.2, '#3e2212', { name: 'table_base', ink: 0 }), 0, 0.45, -5.5)); for (const s of [-1, 1]) g.add(at(box(0.6, 0.3, 0.42, '#5a1e1e', { name: 'dispatch_box', ink: 0 }), s * 0.5, 1.13, -4.4)); for (let k = 0; k < 5; k++) g.add(at(box(0.3, 0.07 + (k % 3) * 0.03, 0.4, ['#5a2a22', '#2a3a5a', '#3a4a2a'][k % 3], { name: 'book', ink: 0 }), -0.5 + (k % 2) * 0.9, 1.03, -6.6 + k * 0.5));
    const chair = new THREE.Group(); chair.name = 'big_chair'; chair.add(at(box(1.6, 0.6, 1.2, '#4a2a16', { name: 'chair_base', ink: 0 }), 0, 0.5, 0), at(box(1.3, 0.2, 1.0, '#2e6a3e', { name: 'chair_seat_fabric', ink: 0 }), 0, 0.9, 0.05), at(box(1.7, 3.4, 0.25, '#4a2a16', { name: 'chair_back_wood', ink: 0 }), 0, 2.3, -0.55), at(box(2.1, 0.3, 0.9, '#4a2a16', { name: 'chair_canopy_wood', ink: 0 }), 0, 4.1, -0.25)); const cpin = mesh(new THREE.ConeGeometry(0.2, 0.9, 4), '#c9a53a', 'chair_finial_metal'); cpin.position.set(0, 4.7, -0.25); chair.add(cpin); chair.position.set(0, 0, -RL / 2 + 1.6); g.add(chair);
    for (const [x, z] of [[-3, -4], [3, -4], [-3, 4], [3, 4]]) { const ch = glow(new THREE.SphereGeometry(0.22, 12, 8), '#ffe2a0', 'chandelier'); ch.position.set(x, 7.2, z); g.add(ch); g.add(at(cyl(0.015, 0.015, 2.6, '#c9a53a', { seg: 4, ink: 0, name: 'chain_metal' }), x, 8.6, z)); }
    lamp(HX, 6.4, HZ - 2, '#ffd8a0', 24, 1.0); lamp(HX - 6, 6, HZ + 2, '#e8e8a8', 16, 0.7);
    A('commons', HX, 1.6, HZ - 2); A('curtain', HX - RW / 2 + 0.3, 5.6, HZ - 0.9); A('bigchair', HX, 2, HZ - RL / 2 + 1.6); A('door', HX, 1.5, HZ + RL / 2);
    // doors at the near end (they run out here)
    for (const s of [-1, 1]) g.add(at(box(1.3, 3.2, 0.1, '#3e2212', { name: 'door_wood', ink: 0 }), s * 0.68, 1.6, RL / 2 - 0.08));
    const st2 = []; const r = rng(71); for (let i = 0; i < 12; i++) { const p = puff('#a8b23a'); p.name = 'stink'; p.userData = { z: -9 + r() * 18, ph: r(), sp: 0.1 + r() * 0.06 }; scene.add(p); st2.push(p); }
    W.update.push(t => { for (const p of st2) { const d = p.userData, u = (t * d.sp + d.ph) % 1; p.visible = W.placeNow === 'COMMONS'; p.position.set(HX - 7 + u * 7, 5.5 - u * 3 + Math.sin(u * 9 + d.ph * 6) * 0.5, HZ + d.z); p.scale.setScalar(1.2 + u * 2); p.material.opacity = 0.16 * Math.sin(Math.PI * u); } }); }

  // =================== OFFICE: the engineer's drawing office with the wall map ===================
  const OX = -240, OZ = -220;
  { const g = grp('office', OX, 0, OZ); const RW = 12, RL = 8, RH = 4.4;
    g.add(at(rep(box(RW, 0.2, RL, '#5a422c', { name: 'floor_wood', ink: 0 }), 6, 4), 0, -0.1, 0)); const ow = (w, h, x, y, z, ry, col = '#8a9484') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon(col)); m.name = 'office_walls'; m.receiveShadow = true; at(m, x, y, z, ry); g.add(m); };
    ow(RW, RH, 0, RH / 2, -RL / 2, 0); ow(RL, RH, -RW / 2, RH / 2, 0, Math.PI / 2); ow(RL, RH, RW / 2, RH / 2, 0, -Math.PI / 2); ow(RW, RH, 0, RH / 2, RL / 2, Math.PI); const ce = box(RW, 0.2, RL, '#d8d2c0', { name: 'ceiling_plaster', ink: 0 }); ce.position.y = RH + 0.1; ce.castShadow = false; g.add(ce);
    g.add(at(box(RW, 1.0, 0.06, '#5a3a22', { name: 'wainscot_wood', ink: 0 }), 0, 0.5, -RL / 2 + 0.04));
    // the wall map of London: the river, the street grid; the sewer lines are separate meshes that grow
    const MW = 6.4, MH = 3.0, MY = 2.55, MZ = -RL / 2 + 0.07; const river = x => 0.5 + 0.2 * Math.sin(x * 5.2 + 0.4) + 0.1 * Math.sin(x * 11 + 1);   /* x 0..1 -> y 0..1 (down) */
    const mapT = canvasTex(2048, 960, (c, w, h) => { c.fillStyle = '#e6dcc0'; c.fillRect(0, 0, w, h); const r = rng(5); c.strokeStyle = 'rgba(120,90,50,.28)'; c.lineWidth = 2; for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, a = r() * 3.14, l = 30 + r() * 110; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
      c.fillStyle = 'rgba(150,110,70,.16)'; for (let i = 0; i < 500; i++) c.fillRect(r() * w, r() * h, 8 + r() * 26, 6 + r() * 18);
      c.strokeStyle = '#7e6a3e'; c.lineWidth = 58; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 60; i++) { const x = i / 60; c[i ? 'lineTo' : 'moveTo'](x * w, river(x) * h); } c.stroke(); c.strokeStyle = '#9a8450'; c.lineWidth = 40; c.stroke();
      c.fillStyle = '#3a2a1a'; c.font = 'italic 400 64px "Instrument Serif", serif'; c.fillText('LONDON', 70, 90); c.font = 'italic 400 34px "Instrument Serif", serif'; c.fillText('Plan of the Main Drainage', 70, 136); c.fillText('River Thames', w * 0.4, river(0.42) * h + 12); c.strokeStyle = '#5a4630'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
    const map = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), toon('#ffffff', { map: mapT })); map.material.color.set('#b4ac9c'); map.name = 'wall_map'; map.position.set(0, MY, MZ); g.add(map); g.add(at(box(MW + 0.2, MH + 0.2, 0.04, '#4a2e1a', { name: 'map_frame_wood', ink: 0 }), 0, MY, MZ - 0.03));
    // sewer lines: 3 north of the river, 2 south, running west -> east to the outfalls; drawn as short red segments revealed in order
    const segs = []; const NL = 5; for (let l = 0; l < NL; l++) { const off = [-0.30, -0.19, -0.09, 0.10, 0.2][l]; const N = 44; for (let i = 0; i < N; i++) { const x0 = 0.04 + i / N * 0.92, x1 = 0.04 + (i + 1) / N * 0.92; const conv = x => off * (1 - 0.55 * Math.max(0, (x - 0.55) / 0.45)); const y0 = river(x0) + conv(x0), y1 = river(x1) + conv(x1);
        const ax = (x0 - 0.5) * MW, ay = (0.5 - y0) * MH, bx = (x1 - 0.5) * MW, by = (0.5 - y1) * MH, len = Math.hypot(bx - ax, by - ay); const s = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.012, 0.05), new THREE.MeshBasicMaterial({ color: '#b8241c' })); s.name = 'sewer_line'; s.position.set((ax + bx) / 2, MY + (ay + by) / 2, MZ + 0.012 + l * 0.0015); s.rotation.z = Math.atan2(by - ay, bx - ax); s.userData.u = i / N; s.userData.l = l; g.add(s); segs.push(s); } }
    const feeders = []; { const r = rng(808); for (let i = 0; i < 150; i++) { const x = 0.05 + r() * 0.88, side = r() < 0.6 ? -1 : 1, y = river(x) + side * (0.08 + r() * 0.3); if (y < 0.05 || y > 0.95) continue; const a = (r() - 0.5) * 2.4 + (side < 0 ? 1.57 : -1.57), len = 0.06 + r() * 0.12; const s = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.011), new THREE.MeshBasicMaterial({ color: '#c8584a' })); s.name = 'sewer_line'; s.position.set((x - 0.5) * MW, MY + (0.5 - y) * MH, MZ + 0.011); s.rotation.z = a; s.userData.u = r(); g.add(s); feeders.push(s); } }
    const east = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: '#d8281e', transparent: true, opacity: 0 })); east.name = 'outbreak'; east.position.set(MW * 0.31, MY + MH * 0.17, MZ + 0.02); east.scale.set(1.35, 1, 1); g.add(east);
    W.update.push((t, ev) => { const u = ev.lines != null ? (t - ev.lines) / 4.2 : -1, fu = ev.feeders != null ? (t - ev.feeders) / 2.6 : -1; for (const s of segs) s.visible = u > s.userData.u * 0.9 + s.userData.l * 0.02; for (const s of feeders) s.visible = fu > s.userData.u;
      const o = ev.outbreak != null ? t - ev.outbreak : -1; east.material.opacity = o > 0 ? Math.min(0.55, o * 2) * (0.75 + 0.25 * Math.sin(t * 6)) : 0; east.visible = o > 0; });
    A('map', OX, MY, OZ + MZ); A('eastend', OX + MW * 0.31, MY + MH * 0.17, OZ + MZ);
    // the pipe drawing on an easel-board (right of the map): a ring that doubles
    const bd = new THREE.Group(); bd.position.set(4.7, 0, -RL / 2 + 0.5); bd.rotation.y = -0.5; g.add(bd); const bt = canvasTex(600, 600, (c, w, h) => { c.fillStyle = '#efe6cc'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,110,150,.3)'; c.lineWidth = 2; for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(i * 30, 0); c.lineTo(i * 30, h); c.moveTo(0, i * 30); c.lineTo(w, i * 30); c.stroke(); } c.fillStyle = '#3a2a1a'; c.font = 'italic 400 44px "Instrument Serif", serif'; c.fillText('Section of sewer', 28, 56); });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), toon('#ffffff', { map: bt })); board.material.color.set('#b8b0a0'); board.name = 'drawing'; board.position.set(0, 2.0, 0); bd.add(board); bd.add(at(box(2.0, 2.0, 0.05, '#6a4a30', { name: 'board_wood', ink: 0 }), 0, 2.0, -0.03)); for (const s of [-1, 1]) { const lg = cyl(0.035, 0.035, 2.4, '#6a4a30', { seg: 6, ink: 0, name: 'easel_leg' }); lg.rotation.z = s * 0.1; bd.add(at(lg, s * 0.7, 1.15, -0.1)); }
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.31, 48), new THREE.MeshBasicMaterial({ color: '#1e2a44' })); ring.name = 'pipe_ring'; ring.position.set(0, 1.9, 0.012); bd.add(ring); const ring0 = new THREE.Mesh(new THREE.RingGeometry(0.285, 0.3, 48), new THREE.MeshBasicMaterial({ color: '#8a94a8' })); ring0.position.set(0, 1.9, 0.011); bd.add(ring0);
    W.update.push((t, ev) => { const u = ev.double != null ? Math.min(1, Math.max(0, (t - ev.double) / 0.5)) : 0, e = u * u * (3 - 2 * u); ring.scale.setScalar(1 + e * (1 + 0.12 * Math.sin(Math.min(1, u) * Math.PI))); ring.material.color.set(u > 0 ? '#c8281e' : '#1e2a44'); ring0.visible = u > 0; });
    A('drawing', OX + 4.7, 1.95, OZ - RL / 2 + 0.55);
    // desk with plans, lamp, ink, rolled drawings; stool; shelves; window
    g.add(at(box(3.0, 0.1, 1.3, '#5a3a22', { name: 'desk_top', ink: 0 }), -2.6, 0.95, -0.6)); for (const [x, z] of [[-3.9, -1.1], [-1.3, -1.1], [-3.9, -0.1], [-1.3, -0.1]]) g.add(at(box(0.1, 0.9, 0.1, '#4a2e1a', { name: 'desk_leg', ink: 0 }), x, 0.45, z));
    const plan = paper(1.5, 0.95, paperTex((c, w, h) => { c.strokeStyle = '#2a3a5a'; c.lineWidth = 4; c.beginPath(); c.ellipse(w / 2, h / 2, 160, 220, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(w / 2, h / 2, 190, 250, 0, 0, 7); c.stroke(); c.fillStyle = '#2a3a5a'; c.font = 'italic 400 46px "Instrument Serif", serif'; c.fillText('Main sewer No. 1', 60, 70); }), 'plan'); plan.material.color.set('#b0a898'); plan.position.set(-2.6, 1.006, -0.6); plan.rotation.z = 0.12; g.add(plan);
    for (let k = 0; k < 4; k++) { const rl = cyl(0.05, 0.05, 1.1, '#e8dcc0', { seg: 10, ink: 0, name: 'rolled_plan_paper' }); rl.rotation.z = Math.PI / 2; g.add(at(rl, -3.3 + k * 0.05, 1.06 + k * 0.0, -1.05 + k * 0.11)); }
    g.add(at(cyl(0.09, 0.12, 0.05, '#c9a53a', { seg: 12, ink: 0, name: 'lamp_base_metal' }), -1.5, 1.03, -0.95), at(cyl(0.02, 0.02, 0.4, '#c9a53a', { seg: 6, ink: 0, name: 'lamp_stem_metal' }), -1.5, 1.25, -0.95)); const dl = glow(new THREE.SphereGeometry(0.1, 12, 8), '#ffe2a0', 'desk_lamp_glow'); dl.position.set(-1.5, 1.5, -0.95); g.add(dl);
    for (let s = 0; s < 3; s++) { g.add(at(box(2.6, 0.06, 0.34, '#5a3a22', { name: 'shelf', ink: 0 }), -RW / 2 + 0.22, 1.5 + s * 0.75, 1.4)); g.children[g.children.length - 1].rotation.y = Math.PI / 2; for (let k = 0; k < 9; k++) { const b = box(0.09 + (k % 3) * 0.03, 0.4 + (k % 4) * 0.05, 0.26, ['#5a2a22', '#2a3a5a', '#3a4a2a', '#6a5a2a'][(k + s) % 4], { name: 'book', ink: 0 }); g.add(at(b, -RW / 2 + 0.22, 1.75 + s * 0.75, 0.3 + k * 0.26)); } }
    const wg = glow(new THREE.PlaneGeometry(1.6, 2.2), '#dce8f0', 'window_glass'); wg.rotation.y = -Math.PI / 2; wg.position.set(RW / 2 - 0.03, 2.4, 0.6); g.add(wg); for (const dz of [-0.82, 0, 0.82]) g.add(at(box(0.08, 2.3, 0.08, '#e8e0cc', { name: 'window_frame', ink: 0 }), RW / 2 - 0.06, 2.4, 0.6 + dz)); g.add(at(box(0.08, 0.08, 1.7, '#e8e0cc', { name: 'window_frame', ink: 0 }), RW / 2 - 0.06, 2.4, 0.6));
    lamp(OX - 1.2, 2.4, OZ + 0.2, '#ffd8a0', 14, 0.8); lamp(OX + 3.5, 3.2, OZ - 1.5, '#ffe6c0', 12, 0.55); A('office', OX, 1.5, OZ - 1); A('desk', OX - 2.6, 1.1, OZ - 0.6); }

  // =================== TUNNEL: the new brick sewer (under construction, later in service) ===================
  const UX = 240, UZ = 220, TR = 2.7;
  { const g = grp('tunnel', UX, 0, UZ); const tube = new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, 90, 40, 1, true), toon('#8a4e3a', { side: THREE.BackSide })); tube.name = 'tunnel_brick'; tube.rotation.z = Math.PI / 2; tube.position.y = TR - 0.55; tube.receiveShadow = true; rep(tube, 16, 44); g.add(tube);
    g.add(at(rep(box(90, 0.1, 2.9, '#6a4634', { name: 'invert_brick', ink: 0 }), 44, 2), 0, -0.05, 0));
    for (let k = 0; k < 9; k++) { const ring = mesh(new THREE.TorusGeometry(TR - 0.04, 0.09, 6, 40), '#7a4230', 'rib_brick'); ring.rotation.y = Math.PI / 2; ring.position.set(-40 + k * 10, TR - 0.55, 0); g.add(ring); }
    const end = glow(new THREE.CircleGeometry(TR, 32), '#ffe9c0', 'daylight'); end.rotation.y = -Math.PI / 2; end.position.set(44.9, TR - 0.55, 0); g.add(end); W.tunnelEnd = end;
    // works: scaffold, brick stacks, barrow, timber centering, lanterns
    const works = new THREE.Group(); works.name = 'works'; g.add(works); W.works = works;
    for (const x of [-3, 0.5]) { for (const s of [-1, 1]) works.add(at(cyl(0.05, 0.05, 3.0, '#7a5a3a', { seg: 6, ink: 0, name: 'scaffold_post' }), x, 1.5, s * 1.25)); } works.add(at(box(4.6, 0.07, 0.6, '#8a6a42', { name: 'scaffold_plank', ink: 0 }), -1.25, 2.3, -1.25));
    const stack = (x, z, n) => { for (let i = 0; i < n; i++) for (let j = 0; j < 3 - (i > 2 ? 1 : 0); j++) works.add(at(box(0.44, 0.14, 0.21, i % 2 ? '#8a4a36' : '#9a5a40', { name: 'loose_brick', ink: 0 }), x + (i % 2) * 0.05, 0.07 + i * 0.14, z + j * 0.23)); }; stack(2.6, 0.75, 5); stack(3.3, 0.8, 3); stack(-5.6, -0.9, 4);
    const bar = new THREE.Group(); bar.name = 'barrow'; bar.add(at(box(0.9, 0.35, 0.6, '#6a4a30', { name: 'barrow_wood', ink: 0 }), 0, 0.5, 0)); const bw = mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 14), '#2a2a2c', 'barrow_wheel'); bw.position.set(0.6, 0.24, 0); bar.add(bw); for (const s of [-1, 1]) { const h = cyl(0.025, 0.025, 1.1, '#6a4a30', { seg: 6, ink: 0, name: 'barrow_handle_wood' }); h.rotation.z = Math.PI / 2 - 0.2; bar.add(at(h, -0.8, 0.6, s * 0.25)); } bar.position.set(5.2, 0, -0.5); works.add(bar);
    for (let k = 0; k < 3; k++) { const a = mesh(new THREE.TorusGeometry(TR - 0.25, 0.08, 4, 20, Math.PI), '#8a6a42', 'centering_wood'); a.rotation.y = Math.PI / 2; a.position.set(-8 - k * 0.9, TR - 0.55, 0); works.add(a); }
    for (const x of [-12, -2, 8, 18]) { const ln = glow(new THREE.SphereGeometry(0.11, 10, 8), '#ffd27a', 'lantern'); ln.position.set(x, 3.3, 0.9); g.add(ln); g.add(at(cyl(0.008, 0.008, 1.2, '#2a2a2c', { seg: 4, ink: 0, name: 'lantern_wire' }), x, 3.95, 0.9)); }
    lamp(UX - 2, 3.1, UZ + 0.9, '#ffbe6a', 13, 1.0); lamp(UX + 8, 3.1, UZ + 0.9, '#ffbe6a', 13, 0.9); lamp(UX - 12, 3.1, UZ + 0.9, '#ffbe6a', 13, 0.8);
    const tf = flow(90, 2.7); tf.rotation.x = -Math.PI / 2; tf.rotation.z = Math.PI / 2; tf.material.map.repeat.set(1, 20); tf.position.set(0, 0.12, 0); g.add(tf); W.tunnelFlow = tf;
    A('tunnel', UX, 1.5, UZ); A('bricks', UX + 2.8, 0.5, UZ + 0.8); }

  // =================== PUMP: the pumping station (beam engine) ===================
  const PX = -240, PZ2 = 220;
  { const g = grp('pumphouse', PX, 0, PZ2); const RW = 22, RL = 14, RH = 12;
    const tileT = canvasTex(512, 512, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#b85a3a' : '#e8dcc0'; c.fillRect(x * 64, y * 64, 64, 64); } }); tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(6, 4);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(RW, RL), toon('#ffffff', { map: tileT })); fl.name = 'floor_tiles'; fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const bw = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#c9b48a')); m.name = 'station_brick_wall'; rep(m, w / 2.5, h / 2.5); m.receiveShadow = true; at(m, x, y, z, ry); g.add(m); }; bw(RW, RH, 0, RH / 2, -RL / 2, 0); bw(RL, RH, -RW / 2, RH / 2, 0, Math.PI / 2); bw(RL, RH, RW / 2, RH / 2, 0, -Math.PI / 2); bw(RW, RH, 0, RH / 2, RL / 2, Math.PI); { const c = box(RW, 0.3, RL, '#d8d0bc', { name: 'ceiling_plaster', ink: 0 }); c.position.y = RH + 0.15; c.castShadow = false; g.add(c); for (let k = 0; k < 5; k++) g.add(at(box(RW, 0.5, 0.35, '#1e4a34', { name: 'roof_truss_metal', ink: 0 }), 0, RH - 0.3, -5.6 + k * 2.8)); }
    for (let k = 0; k < 4; k++) { const x = -7.5 + k * 5; const gl = glow(new THREE.PlaneGeometry(1.6, 5), '#e6eef2', 'window_glass'); gl.position.set(x, 7, -RL / 2 + 0.03); g.add(gl); const ar = glow(new THREE.CircleGeometry(0.8, 20, 0, Math.PI), '#e6eef2', 'window_glass'); ar.position.set(x, 9.5, -RL / 2 + 0.03); g.add(ar); }
    // ornate iron columns and gallery
    for (const [x, z] of [[-6, -3], [6, -3], [-6, 3], [6, 3]]) { g.add(at(cyl(0.22, 0.26, 7, '#7a1e1e', { seg: 14, ink: 0, name: 'column_metal' }), x, 3.5, z)); g.add(at(cyl(0.45, 0.25, 0.5, '#c9a53a', { seg: 14, ink: 0, name: 'capital_metal' }), x, 7.2, z)); g.add(at(cyl(0.36, 0.4, 0.35, '#1e4a34', { seg: 14, ink: 0, name: 'column_foot_metal' }), x, 0.18, z)); }
    g.add(at(box(13.4, 0.3, 0.5, '#1e4a34', { name: 'gallery_beam_metal', ink: 0 }), 0, 7.6, -3), at(box(13.4, 0.3, 0.5, '#1e4a34', { name: 'gallery_beam_metal', ink: 0 }), 0, 7.6, 3)); for (let k = 0; k < 28; k++) for (const z of [-3, 3]) g.add(at(cyl(0.025, 0.025, 0.9, '#c9a53a', { seg: 5, ink: 0, name: 'rail_metal' }), -6.5 + k * 0.48, 8.2, z)); for (const z of [-3, 3]) g.add(at(box(13.4, 0.07, 0.09, '#7a1e1e', { name: 'handrail_metal', ink: 0 }), 0, 8.68, z));
    // the beam engine: rocking beam on the gallery, steam cylinder one end, pump rod and flywheel the other
    const beam = new THREE.Group(); beam.name = 'beam'; beam.position.set(0, 9.2, 0); g.add(beam); const bm = box(11, 0.9, 0.45, '#1e4a34', { name: 'engine_beam_metal', ink: 0 }); beam.add(bm); for (const s of [-1, 1]) { const tip = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 16), '#1e4a34', 'beam_end_metal'); tip.rotation.x = Math.PI / 2; tip.position.x = s * 5.5; beam.add(tip); } const hub = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.9, 16), '#c9a53a', 'beam_hub_metal'); hub.rotation.x = Math.PI / 2; beam.add(hub);
    g.add(at(box(0.7, 1.6, 1.2, '#7a1e1e', { name: 'beam_stand_metal', ink: 0 }), 0, 8.4, 0));
    const cylr = cyl(0.9, 0.9, 3.6, '#1e4a34', { seg: 20, ink: 0, name: 'steam_cylinder_metal' }); g.add(at(cylr, -5.5, 1.8, 0)); g.add(at(cyl(1.0, 1.0, 0.2, '#c9a53a', { seg: 20, ink: 0, name: 'cylinder_cap_metal' }), -5.5, 3.7, 0));
    const rodA = cyl(0.07, 0.07, 5.6, '#b8b8b0', { seg: 8, ink: 0, name: 'piston_rod_metal' }), rodB = cyl(0.07, 0.07, 6.5, '#b8b8b0', { seg: 8, ink: 0, name: 'pump_rod_metal' }); g.add(rodA, rodB);
    const fly = new THREE.Group(); fly.name = 'flywheel'; fly.position.set(8.2, 4.0, 0); g.add(fly); fly.add(mesh(new THREE.TorusGeometry(3.2, 0.24, 10, 48), '#7a1e1e', 'flywheel_rim_metal')); for (let k = 0; k < 6; k++) { const sp = cyl(0.07, 0.07, 6.3, '#1e4a34', { seg: 6, ink: 0, name: 'spoke_metal' }); sp.rotation.z = k * Math.PI / 6; fly.add(sp); } const fh = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.6, 16), '#c9a53a', 'fly_hub_metal'); fh.rotation.x = Math.PI / 2; fly.add(fh);
    W.update.push(t => { const a = Math.sin(t * 2.2) * 0.14; beam.rotation.z = a; const yL = 9.2 - Math.sin(a) * 5.5, yR = 9.2 + Math.sin(a) * 5.5; rodA.position.set(-5.5, yL - 2.8, 0); rodB.position.set(5.5, yR - 3.25, 0); fly.rotation.z = -t * 2.2; });
    smokeAt(() => (W.placeNow === 'PUMP' ? new THREE.Vector3(PX - 5.5, 4.2, PZ2 + 0.6) : null), 5, '#e8e8e8', 0.4, 0.5);
    lamp(PX, 6, PZ2 + 4, '#fff0d8', 30, 1.3); lamp(PX - 6, 4, PZ2 + 2, '#ffe2b8', 16, 0.6); A('engine', PX, 6, PZ2); A('flywheel', PX + 8.2, 3.6, PZ2); }


  // news board (street) and the bill on the table (Commons)
  { const nb = sign(0.95, 1.35, (c, w, h) => { c.fillStyle = '#efe6cc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2018'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#2a2018'; c.textAlign = 'center'; c.font = 'italic 400 30px "Instrument Serif", serif'; c.fillText('LONDON, JULY 1858', w / 2, 52); c.fillRect(24, 64, w - 48, 3); c.font = FONT(700, 44); c.fillText('THE', w / 2, 118); c.font = FONT(700, 58); c.fillText('GREAT', w / 2, 176); c.fillText('STINK', w / 2, 236); c.fillRect(24, 252, w - 48, 3); }, 'news_board'); nb.rotation.x = -0.14; add(nb, TX + 2.2, 0.75, TZ - 4.9); const bb = box(1.05, 1.5, 0.05, '#3a2a1c', { name: 'board_wood', ink: 0 }); bb.rotation.x = -0.14; add(bb, TX + 2.2, 0.75, TZ - 4.94); W.news = [nb, bb]; nb.material.color.set('#c8c0b0'); A('newsboard', TX + 2.2, 0.85, TZ - 4.9);
    const bill = paper(0.5, 0.7, paperTex((c, w, h) => { c.fillStyle = '#2a2018'; c.textAlign = 'center'; c.font = 'italic 400 64px "Instrument Serif", serif'; c.fillText('An Act', w / 2, 120); c.font = 'italic 400 44px "Instrument Serif", serif'; c.fillText('for the Main Drainage', w / 2, 200); c.fillText('of London', w / 2, 256); c.fillText('1858', w / 2, 330); for (let i = 0; i < 7; i++) c.fillRect(90, 400 + i * 40, w - 180, 4); c.fillStyle = '#b3261e'; c.beginPath(); c.arc(w / 2, 720, 50, 0, 7); c.fill(); }), 'bill_paper'); bill.material.color.set('#a8a090'); bill.rotation.z = 0.08; add(bill, HX, 0.985, HZ - 4.6); A('bill', HX, 1.0, HZ - 4.6); }
  W.lampLight = new THREE.PointLight('#ffb862', 0, 6, 1.5); scene.add(W.lampLight);
  W.truck = rowboat; A('truck', 0, 0, 0); W.ships = {};
  // per-shot world state: called by the engine before every frame
  W.setPlace = (place, shot, t, ev) => { W.placeNow = place; W.riverNow = place === 'RIVER' || place === 'EMBANK'; royal.visible = !!shot.royal; rowboat.visible = !!shot.rowboat; W.noBarge = !!shot.nobarge; for (const o of W.news) o.visible = !!shot.news;
    W.works.visible = !shot.service; W.tunnelFlow.visible = !!shot.service; W.tunnelEnd.visible = !shot.service;
    const fl = ev.flush != null ? Math.min(1, Math.max(0, (t - ev.flush) / 1.6)) : 0; W.sludge.position.y = -1.15 + (shot.pitFull ?? fl) * 1.9; W.pipeFlow.visible = (shot.pitFull ?? fl) > 0.75; W.sewFlow.position.y = -4.45 + (shot.pitFull ?? fl) * 0.35; };
  return W;
}
export const INTERIORS = ['COMMONS', 'OFFICE', 'TUNNEL', 'PUMP'];
export const WATER_PLACES = ['RIVER', 'EMBANK'];
export const ZONES = { RIVER: [0, 0, 0], EMBANK: [-260, 0, -30], CUT: [220, 0, 0], STREET: [220, 0, -220], COMMONS: [0, 0, -240], OFFICE: [-240, 0, -220], TUNNEL: [240, 0, 220], PUMP: [-240, 0, 220] };

const SKY = { turbidity: 6, rayleigh: 2.0, mie: 0.008 };
export const LIGHTS = {
  day:      { sun: '#fff0dc', sunI: 2.8, sunDir: [-0.45, 0.7, 0.55], hemiSky: '#cfdcec', hemiGround: '#5a5048', hemiI: 1.0, skyTop: '#3a6aa8', skyHor: '#b8c8d8', sunCol: '#fff0d8', dome: true, cloud: 0.42, fog: '#b4bec8', fogN: 60, fogF: 380, card: '#ffffff', grade: { warm: 0.0, sat: 1.1 }, sky: SKY, exposure: 0.55, stink: 0, water: 0x4a4a2e },
  stink:    { sun: '#ffe2a0', sunI: 3.3, sunDir: [-0.35, 0.8, 0.45], hemiSky: '#e6dca0', hemiGround: '#5a5030', hemiI: 1.05, skyTop: '#8a9a5a', skyHor: '#d8d08a', sunCol: '#fff0b0', dome: true, cloud: 0.7, fog: '#c4c07a', fogN: 30, fogF: 240, card: '#fff6dc', grade: { warm: 0.03, sat: 1.1 }, sky: { turbidity: 12, rayleigh: 1.2, mie: 0.03 }, exposure: 0.55, stink: 1, water: 0x4a3a12 },
  golden:   { sun: '#ffcf96', sunI: 2.8, sunDir: [-0.7, 0.3, 0.3], hemiSky: '#ffe2c0', hemiGround: '#4a4a52', hemiI: 0.95, skyTop: '#2f5fa8', skyHor: '#ffb27a', sunCol: '#ffb060', dome: true, cloud: 0.5, fog: '#e8b088', fogN: 70, fogF: 400, card: '#fff1df', grade: { warm: 0.02, sat: 1.15 }, sky: { turbidity: 3, rayleigh: 2.4, mie: 0.005 }, exposure: 0.55, stink: 0, water: 0x3a4a3e },
  gloom:    { sun: '#d8dce0', sunI: 1.5, sunDir: [-0.3, 0.6, 0.6], hemiSky: '#a8b0b8', hemiGround: '#3a3632', hemiI: 1.1, skyTop: '#4a5562', skyHor: '#8a9098', sunCol: '#c8ccd0', dome: true, cloud: 0.25, fog: '#7e848a', fogN: 25, fogF: 160, card: '#eef0f2', grade: { warm: -0.01, sat: 0.9 }, sky: { turbidity: 10, rayleigh: 3, mie: 0.02 }, exposure: 0.6, stink: 0, water: 0x4a4a2e },
  commons:  { sun: '#fff0c8', sunI: 0.5, sunDir: [-0.9, 0.5, 0.1], hemiSky: '#f0e6c0', hemiGround: '#5a3a28', hemiI: 1.0, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#3a3018', fogN: 30, fogF: 120, card: '#fff4dc', grade: { warm: 0.03, sat: 1.1 }, exposure: 0.9, lamps: 20 },
  office:   { sun: '#fff0d8', sunI: 0.4, sunDir: [0.9, 0.5, 0.2], hemiSky: '#f4e6d0', hemiGround: '#5a3a28', hemiI: 1.0, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#2a2018', fogN: 40, fogF: 140, card: '#fff1e2', grade: { warm: 0.03, sat: 1.1 }, exposure: 0.85, lamps: 9 },
  tunnel:   { sun: '#ffb070', sunI: 0.15, sunDir: [0.2, 0.9, 0.1], hemiSky: '#8a5a3a', hemiGround: '#2a1a14', hemiI: 0.5, skyTop: '#101418', skyHor: '#1a2026', sunCol: '#000000', fog: '#1e120c', fogN: 14, fogF: 70, card: '#f0d2b0', grade: { warm: 0.04, sat: 1.1 }, exposure: 0.8, lamps: 11, env: 0.15 },
  pump:     { sun: '#fff0d8', sunI: 0.6, sunDir: [0.3, 0.7, 0.6], hemiSky: '#f4eee0', hemiGround: '#6a5a48', hemiI: 1.2, skyTop: '#5d93d6', skyHor: '#cfe2f2', sunCol: '#fff0d0', fog: '#c8c0b0', fogN: 40, fogF: 160, card: '#fff6ea', grade: { warm: 0.02, sat: 1.15 }, exposure: 0.95, lamps: 40 },
  cut:      { sun: '#fff0dc', sunI: 2.6, sunDir: [0.35, 0.7, 0.62], hemiSky: '#cfdcec', hemiGround: '#6a5a48', hemiI: 1.2, skyTop: '#3a6aa8', skyHor: '#b8c8d8', sunCol: '#fff0d8', dome: true, cloud: 0.42, fog: '#b4bec8', fogN: 60, fogF: 380, card: '#ffffff', grade: { warm: 0.01, sat: 1.1 }, sky: SKY, exposure: 0.6, lamps: 10 },
};
