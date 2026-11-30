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
  // the sea: one big Water surface (reflections of the physical sky), procedural normal map (no downloaded textures)
  const nrm = (() => { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), h = new Float32Array(N * N), r2 = rng(5);
    const waves = [...Array(24)].map(() => [r2() * 6.28, 1 + Math.floor(r2() * 9), 1 + Math.floor(r2() * 9), r2() * 6.28, 0.3 + r2()]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (const [, kx, ky, ph, a] of waves) v += a * Math.sin(2 * Math.PI * (kx * x + ky * y) / N + ph) / (kx + ky); h[y * N + x] = v; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = h[y * N + (x + 1) % N] - h[y * N + (x - 1 + N) % N], dy = h[((y + 1) % N) * N + x] - h[((y - 1 + N) % N) * N + x], l = Math.hypot(dx * 6, dy * 6, 1), i = (y * N + x) * 4;
      im.data[i] = (-dx * 6 / l * .5 + .5) * 255; im.data[i + 1] = (-dy * 6 / l * .5 + .5) * 255; im.data[i + 2] = (1 / l * .5 + .5) * 255; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const water = new Water(new THREE.PlaneGeometry(900, 900), { textureWidth: 1024, textureHeight: 1024, waterNormals: nrm, sunDirection: new THREE.Vector3(-0.5, 0.4, 0.7).normalize(), sunColor: 0xfff0d8, waterColor: 0x0a3a5a, distortionScale: 3.4, fog: true });
  water.rotation.x = -Math.PI / 2; water.position.y = -0.25; water.name = 'water_sea'; water.material.uniforms.size.value = 4.0; scene.add(water); W.water = water;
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

  // ---------- the ship builder: lofted hull (sheer, flare, raked stem, counter stern), riveted plating, weathered paint, full deck gear ----------
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const lineBetween = (a, b, r, col, name = 'rigging') => { const d = new THREE.Vector3().subVectors(b, a), len = d.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5), toon(col));
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.name = name; return m; };
  const PAL = [['#f2f0ea', '#16181c', '#5f7a96'], ['#f2f0ea', '#1e2a44', '#9fb6c8'], ['#ece9e2', '#14161a', '#6e7b70'], ['#f2f0ea', '#24303e', '#c2ccd4']];
  const texCache = {};
  const hullPaint = (scheme, gray) => (texCache['h' + scheme + gray] ??= canvasTex(4096, 512, (g, w, h) => {
    const r = rng((scheme ?? 9) * 97 + 3);
    if (scheme == null) { g.fillStyle = gray; g.fillRect(0, 0, w, h); }
    else { const pal = PAL[scheme % 4]; g.fillStyle = pal[0]; g.fillRect(0, 0, w, h);
      let x = -500; while (x < w + 500) { const wd = 110 + r() * 320, tilt = (r() > .5 ? 1 : -1) * (220 + r() * 560); g.fillStyle = r() > .35 ? pal[1] : pal[2]; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + wd, 0); g.lineTo(x + wd + tilt, h); g.lineTo(x + tilt, h); g.closePath(); g.fill(); x += wd + 80 + r() * 260; }
      for (let k = 0; k < 9; k++) { const cx = r() * w, cy = r() * h * 0.7; g.fillStyle = r() > .5 ? pal[1] : pal[0]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 420 * (r() - .2), cy - 300); g.lineTo(cx + 520, cy + 80); g.closePath(); g.fill(); }
      g.fillStyle = pal[0]; g.beginPath(); g.moveTo(w * 0.86, h * 0.75); g.quadraticCurveTo(w * 0.93, h * 0.2, w, h * 0.5); g.lineTo(w, h * 0.75); g.fill(); }   // false bow wave painted near the stem
    // weathering: rust streaks under the scuppers, salt and grime
    for (let k = 0; k < 110; k++) { const x = r() * w, y0 = h * (0.12 + r() * 0.35), len = 50 + r() * 190, gr = g.createLinearGradient(0, y0, 0, y0 + len); gr.addColorStop(0, `rgba(${110 + r() * 40 | 0},${52 + r() * 20 | 0},24,${0.25 + r() * 0.3})`); gr.addColorStop(1, 'rgba(110,60,30,0)'); g.fillStyle = gr; g.fillRect(x, y0, 3 + r() * 7, len); }
    for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${r() > .5 ? '255,255,255' : '40,36,30'},${r() * 0.07})`; g.fillRect(r() * w, r() * h, 20 + r() * 120, 4 + r() * 30); }
    const wl = h * 0.795; g.fillStyle = '#6a241e'; g.fillRect(0, wl, w, h - wl); g.fillStyle = 'rgba(24,34,24,.45)'; g.fillRect(0, wl - 7, w, 12); g.fillStyle = 'rgba(230,235,230,.25)'; g.fillRect(0, wl - 12, w, 4);   // anti-fouling red, scum line, salt line
    for (let x = w * 0.08; x < w * 0.9; x += 70) { const y = h * 0.42; g.fillStyle = '#08090b'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.strokeStyle = 'rgba(190,160,90,.9)'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(110,60,30,.3)'; g.fillRect(x - 2, y + 9, 4, 50); }   // brass-rimmed portholes with drip marks
    g.fillStyle = '#0a0a0c'; g.beginPath(); g.ellipse(w * 0.945, h * 0.3, 16, 22, 0, 0, 7); g.fill(); g.strokeStyle = '#2a2a2e'; g.lineWidth = 9; g.beginPath(); g.moveTo(w * 0.945, h * 0.32); g.lineTo(w * 0.942, h * 0.55); g.stroke();   // hawse pipe + anchor chain
    g.beginPath(); g.moveTo(w * 0.93, h * 0.56); g.lineTo(w * 0.954, h * 0.56); g.moveTo(w * 0.942, h * 0.5); g.lineTo(w * 0.942, h * 0.62); g.stroke();
  }));
  const housePaint = (scheme, gray, tier) => (texCache['s' + scheme + gray + tier] ??= canvasTex(1024, 256, (g, w, h) => {
    const r = rng((scheme ?? 5) * 31 + tier * 7); g.fillStyle = scheme == null ? gray : PAL[scheme % 4][0]; g.fillRect(0, 0, w, h);
    if (scheme != null) { const pal = PAL[scheme % 4]; let x = -100; while (x < w + 100) { const wd = 60 + r() * 140, tilt = (r() > .5 ? 1 : -1) * (60 + r() * 160); g.fillStyle = r() > .4 ? pal[1] : pal[2]; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + wd, 0); g.lineTo(x + wd + tilt, h); g.lineTo(x + tilt, h); g.closePath(); g.fill(); x += wd + 50 + r() * 120; } }
    for (let k = 0; k < 40; k++) { const x = r() * w, y0 = r() * h * 0.5, len = 30 + r() * 90, gr = g.createLinearGradient(0, y0, 0, y0 + len); gr.addColorStop(0, 'rgba(120,60,28,.3)'); gr.addColorStop(1, 'rgba(120,60,28,0)'); g.fillStyle = gr; g.fillRect(x, y0, 3 + r() * 5, len); }
    if (tier === 2) { g.fillStyle = '#0c1014'; g.fillRect(0, h * 0.2, w, h * 0.34); g.fillStyle = 'rgba(160,200,230,.35)'; g.fillRect(0, h * 0.2, w, h * 0.1); g.fillStyle = '#3a3a3e'; for (let x = 0; x < w; x += 64) g.fillRect(x, h * 0.2, 8, h * 0.34); }   // wheelhouse window band
    else for (let x = 40; x < w - 40; x += 92) { if ((x / 92 | 0) % 4 === 3) { g.fillStyle = '#3a2a1e'; g.fillRect(x, h * 0.28, 44, h * 0.66); g.strokeStyle = '#1a1410'; g.lineWidth = 4; g.strokeRect(x, h * 0.28, 44, h * 0.66); }   // doors
      else { g.fillStyle = '#0c1014'; g.fillRect(x, h * 0.3, 40, 56); g.fillStyle = 'rgba(160,200,230,.3)'; g.fillRect(x, h * 0.3, 40, 16); g.strokeStyle = 'rgba(190,160,90,.9)'; g.lineWidth = 4; g.strokeRect(x, h * 0.3, 40, 56); } }
  }));
  const foamTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), r = rng(31);
    for (let k = 0; k < 1400; k++) { const u = r(), x = u * 512, spread = 20 + (1 - u) * 100, y = 128 + (r() - 0.5) * 2 * spread; g.fillStyle = `rgba(255,255,255,${0.05 + 0.35 * u * r()})`; g.beginPath(); g.ellipse(x, y, 4 + r() * 16, 1.5 + r() * 4, 0, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  function hullGeo(L, B, D, F) {
    const NS = 56, NV = 12, pos = [], uv = [], idx = [], dpos = [], duv = [], didx = [], BUL = 0.34;
    const bw = s => s > 0.7 ? Math.pow(Math.max(0, (1 - s) / 0.3), 0.6) : s < 0.16 ? 0.6 + 0.4 * Math.pow(s / 0.16, 0.7) : 1;
    const sheer = s => 0.8 * Math.pow(Math.max(0, (s - 0.55) / 0.45), 2) + 0.3 * Math.pow(Math.max(0, (0.3 - s) / 0.3), 2);
    const half = (s, t) => { const full = 0.5 + 0.5 * Math.pow(t, 0.5), vee = 0.92 * Math.pow(t, 0.9) + 0.08 * t, k = s > 0.7 ? (s - 0.7) / 0.3 : s < 0.16 ? (0.16 - s) / 0.16 * 0.55 : 0; return B * bw(s) * (full * (1 - k) + vee * k) * (1 + 0.12 * Math.max(0, (s - 0.7) / 0.3) * t); };
    const rake = (s, t) => (s > 0.9 ? (s - 0.9) / 0.1 : 0) * 1.4 * t - (s < 0.07 ? (0.07 - s) / 0.07 * 1.0 * Math.max(0, t - 0.3) : 0);
    for (let i = 0; i <= NS; i++) { const s = i / NS, top = F + sheer(s) + BUL;
      for (let side = 0; side < 2; side++) for (let j = 0; j <= NV; j++) { const t = j / NV; pos.push(-L / 2 + s * L + rake(s, t), -D + (top + D) * t, (side ? -1 : 1) * half(s, t)); uv.push(s, t); }
      const td = (F + sheer(s) + D) / (top + D), x = -L / 2 + s * L + rake(s, td), hz = half(s, td) * 0.985; dpos.push(x, F + sheer(s), hz, x, F + sheer(s), -hz); duv.push(s, 1, s, 0); }
    const id = (i, side, j) => (i * 2 + side) * (NV + 1) + j;
    for (let i = 0; i < NS; i++) { for (let j = 0; j < NV; j++) { idx.push(id(i, 0, j), id(i + 1, 0, j), id(i + 1, 0, j + 1), id(i, 0, j), id(i + 1, 0, j + 1), id(i, 0, j + 1)); idx.push(id(i, 1, j), id(i + 1, 1, j + 1), id(i + 1, 1, j), id(i, 1, j), id(i, 1, j + 1), id(i + 1, 1, j + 1)); }
      didx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }
    for (let j = 0; j < NV; j++) idx.push(id(0, 0, j), id(0, 0, j + 1), id(0, 1, j + 1), id(0, 0, j), id(0, 1, j + 1), id(0, 1, j));   // transom
    const mk = (p, u, ix) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    return { geo: mk(pos, uv, idx), deck: mk(dpos, duv, didx), top: s => F + sheer(s), halfDeck: s => half(s, 0.9) };
  }
  function ship(name, { L = 26, scheme = null, gray = '#7d8289', funnels = 2, guns = true, wake = false } = {}) {
    const g = new THREE.Group(); g.name = name; const B = L * 0.062, D = 0.6, F = 2.0, dz = scheme != null, pal = dz ? PAL[scheme % 4] : [gray, '#4a4e54', gray];
    const hg = hullGeo(L, B, D, F), X = s => -L / 2 + s * L;
    const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    const mesh = (geo, col, nm, extra) => { const m = new THREE.Mesh(geo, toon(col, extra)); m.name = nm; return m; };
    const hull = mesh(hg.geo, '#ffffff', 'hull_ship', { map: hullPaint(scheme, gray), side: THREE.DoubleSide }); hull.userData.rep = [L / 2.4, 1]; add(hull, 0, 0, 0);
    add(mesh(hg.deck, '#8f7a5e', 'deck_wood', { side: THREE.DoubleSide }), 0, 0, 0);
    // deckhouse, boat deck, bridge with wings and wheelhouse windows
    const hw = B * 0.74, hx0 = X(0.36), hx1 = X(0.62), hl = hx1 - hx0, hc = (hx0 + hx1) / 2;
    add(mesh(new THREE.BoxGeometry(hl, 1.5, hw * 2), '#ffffff', 'superstructure_ship', { map: housePaint(scheme, gray, 1) }), hc, F + 0.75, 0);
    add(mesh(new THREE.BoxGeometry(hl + 0.5, 0.08, hw * 2 + 0.5), '#8f7a5e', 'deck_wood'), hc, F + 1.54, 0);
    const bx = hx1 - hl * 0.2;
    add(mesh(new THREE.BoxGeometry(hl * 0.3, 1.25, hw * 1.5), '#ffffff', 'superstructure_ship', { map: housePaint(scheme, gray, 2) }), bx, F + 2.2, 0);
    add(mesh(new THREE.BoxGeometry(hl * 0.36, 0.07, B * 2.05), pal[0], 'bridge_wing_ship'), bx, F + 2.86, 0);
    add(mesh(new THREE.BoxGeometry(hl * 0.36, 0.5, 0.04), pal[0], 'bridge_wing_ship'), bx + hl * 0.18, F + 3.1, 0).scale.set(0.02, 1, B * 2.05 / 0.04);
    add(mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.9, 10), '#b8964a', 'binnacle_metal'), bx + 0.3, F + 3.35, 0);
    for (const sd of [-1, 1]) for (let k = 0; k < 9; k++) add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.75, 5), '#d8d4cc', 'rail_stanchion'), hx0 + 0.1 + k * (hl * 0.62 / 8), F + 1.95, sd * (hw + 0.2));
    for (const sd of [-1, 1]) for (const yy of [0.4, 0.75]) g.add(lineBetween(V(hx0 + 0.1, F + 1.58 + yy, sd * (hw + 0.2)), V(hx0 + 0.1 + hl * 0.62, F + 1.58 + yy, sd * (hw + 0.2)), 0.012, '#d8d4cc', 'rail'));
    // funnels (raked), caps, steam pipes, stays
    for (let f = 0; f < funnels; f++) { const fx = X(0.455) - f * hl * 0.3; const fu = mesh(new THREE.CylinderGeometry(0.56, 0.64, 3.3, 24), dz ? pal[(f + 1) % 3] : '#5a5e64', 'funnel_ship'); fu.rotation.z = 0.1; add(fu, fx, F + 3.2, 0);
      const cap = mesh(new THREE.CylinderGeometry(0.585, 0.585, 0.55, 24), '#0e0f11', 'funnel_ship'); cap.rotation.z = 0.1; add(cap, fx - 0.15, F + 4.72, 0);
      add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.5, 6), '#2a2a2e', 'steam_pipe_metal'), fx + 0.66, F + 3.3, 0);
      for (const sd of [-1, 1]) for (const dx of [-1.1, 1.1]) g.add(lineBetween(V(fx - 0.12, F + 4.2, sd * 0.45), V(fx + dx, F + 1.6, sd * hw * 0.95), 0.011, '#141416')); }
    // ventilator cowls, lifeboats on davits
    for (const [cx2, cz] of [[hx0 + 0.5, 0.55], [hx0 + 0.5, -0.55], [X(0.5), hw * 0.62], [X(0.5), -hw * 0.62]]) { add(mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.9, 10), pal[0], 'cowl_ship'), cx2, F + 2.02, cz); const hd = mesh(new THREE.SphereGeometry(0.23, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), pal[0], 'cowl_ship', { side: THREE.DoubleSide }); hd.rotation.z = -1.2; add(hd, cx2 + 0.08, F + 2.5, cz); }
    for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { const lx = hx0 + 1.3 + k * 2.5, lb = mesh(new THREE.CapsuleGeometry(0.3, 1.5, 4, 12), '#ece8de', 'lifeboat'); lb.rotation.z = Math.PI / 2; lb.scale.set(1, 1, 0.8); add(lb, lx, F + 2.25, sd * (hw + 0.28));
      add(mesh(new THREE.BoxGeometry(1.9, 0.05, 0.52), '#b8a078', 'lifeboat_cover'), lx, F + 2.44, sd * (hw + 0.28));
      for (const dx of [-0.8, 0.8]) { g.add(lineBetween(V(lx + dx, F + 1.58, sd * (hw + 0.02)), V(lx + dx, F + 2.95, sd * (hw + 0.1)), 0.03, '#d8d4cc', 'davit_ship')); g.add(lineBetween(V(lx + dx, F + 2.95, sd * (hw + 0.1)), V(lx + dx, F + 2.85, sd * (hw + 0.3)), 0.03, '#d8d4cc', 'davit_ship')); g.add(lineBetween(V(lx + dx, F + 2.85, sd * (hw + 0.3)), V(lx + dx, F + 2.5, sd * (hw + 0.28)), 0.008, '#1a1a1c')); } }
    // masts with crow's nest, yards, shrouds and stays; derrick booms; cargo hatches
    const mast = (s, h, nest) => { const x = X(s), base = hg.top(s); add(mesh(new THREE.CylinderGeometry(0.055, 0.11, h, 10), '#5a4632', 'mast_wood'), x, base + h / 2, 0);
      const yd = mesh(new THREE.CylinderGeometry(0.03, 0.03, B * 2.2, 6), '#5a4632', 'yard_wood'); yd.rotation.x = Math.PI / 2; add(yd, x, base + h * 0.74, 0);
      if (nest) { add(mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.6, 14, 1, true), pal[0], 'crows_nest_ship', { side: THREE.DoubleSide }), x + 0.1, base + h * 0.58, 0); }
      for (const sd of [-1, 1]) for (const dx of [-0.9, 0, 0.9]) g.add(lineBetween(V(x, base + h * 0.8, 0), V(x + dx, hg.top(s) + 0.3, sd * hg.halfDeck(s) * 0.96), 0.011, '#141416'));
      return V(x, base + h, 0); };
    const fTop = mast(0.76, 9.2, true), mTop = mast(0.24, 8.4, false);
    g.add(lineBetween(fTop, V(X(1) + 1.2, hg.top(1) + 0.3, 0), 0.011, '#141416'), lineBetween(fTop, mTop, 0.009, '#141416'), lineBetween(mTop, V(X(0) - 0.6, hg.top(0) + 0.3, 0), 0.011, '#141416'));
    g.add(lineBetween(V(X(0.76), hg.top(0.76) + 1.0, 0), V(X(0.76) + 3.6, hg.top(0.8) + 2.6, 0.5), 0.045, '#5a4632', 'boom_wood'), lineBetween(V(X(0.24), hg.top(0.24) + 1.0, 0), V(X(0.24) - 3.2, hg.top(0.2) + 2.4, -0.5), 0.045, '#5a4632', 'boom_wood'));
    for (const s of [0.68, 0.84, 0.16, 0.29]) { add(mesh(new THREE.BoxGeometry(L * 0.055, 0.32, hg.halfDeck(s) * 1.0), '#6e5a44', 'hatch_coaming_wood'), X(s), hg.top(s) + 0.16, 0); add(mesh(new THREE.BoxGeometry(L * 0.058, 0.06, hg.halfDeck(s) * 1.04), '#a8946c', 'hatch_canvas'), X(s), hg.top(s) + 0.35, 0); }
    // anchor windlass, bollards
    const wl = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 12), '#3a3a3e', 'windlass_metal'); wl.rotation.x = Math.PI / 2; add(wl, X(0.92), hg.top(0.92) + 0.28, 0);
    for (const s of [0.9, 0.12]) for (const sd of [-1, 1]) add(mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.3, 8), '#2a2a2e', 'bollard_metal'), X(s), hg.top(s) + 0.15, sd * hg.halfDeck(s) * 0.7);
    // guns with shields
    if (guns) for (const [s, dir] of [[0.88, 1], [0.07, -1]]) { const x = X(s), y = hg.top(s); add(mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.12, 16), '#4a4e54', 'gun_platform'), x, y + 0.06, 0); add(mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.7, 10), '#4a4e54', 'gun_mount'), x, y + 0.45, 0);
      const sh = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.95, 16, 1, true, dir > 0 ? 0.5 : Math.PI + 0.5, 2.14), dz ? pal[2] : gray, 'gun_shield', { side: THREE.DoubleSide }); add(sh, x, y + 0.85, 0);
      g.add(lineBetween(V(x, y + 0.85, 0), V(x + dir * 2.3, y + 1.15, 0), 0.06, '#26282c', 'gun_barrel')); }
    // wake: stern foam trail + bow wave (moving ships only)
    if (wake) { const wm = new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
      const st = new THREE.Mesh(new THREE.PlaneGeometry(L * 1.3, B * 5), wm); st.rotation.x = -Math.PI / 2; st.position.set(X(0) - L * 0.6, -0.1, 0); st.name = 'wake'; g.add(st);
      for (const sd of [-1, 1]) { const bwv = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.5, B * 1.6), wm); bwv.rotation.x = -Math.PI / 2; bwv.rotation.z = sd * 0.32; bwv.position.set(X(0.86), -0.1, sd * B * 1.15); bwv.name = 'wake'; g.add(bwv); } }
    g.userData.funnelTop = V(X(0.455) - 0.2, F + 5.1, 0); g.userData.L = L; scene.add(g); return g;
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
  W.harbour = []; for (let k = 0; k < 3; k++) { const s = ship('ship_harbour' + k, { L: 24 + k * 2, scheme: 1 + k, wake: true }); W.harbour.push(s); }
  W.update.push((t, ev) => { bob(dockShip, t, 0.3); dockShip.position.y -= 0.3; const t0 = ev.leave ?? 1e9;
    W.harbour.forEach((s, k) => { const u = Math.max(0, t - t0); s.position.set(k * 9 + u * (4 + k * 0.6), 0, -27 - k * 13); s.rotation.y = 0.04 * k; const y = s.position.y; bob(s, t, k + 1); }); W.anchors.harbour.set(W.harbour[0].position.x, 1.5, -27); });
  A('hullSide', 12, 1.6, 3.85); A('painterSpot', 11.2, 1.3, 5.0); A('harbour', 10, 1.5, -30);
  [[-30, -40, 40, 14, 20], [30, -60, 50, 18, 20]].forEach(([x, z, w, h, d], i) => { const hl = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), toon(i ? '#7a8a6a' : '#6e7e62')); hl.scale.set(w, h, d); hl.position.set(x, -2, z - 40); hl.name = 'hill'; scene.add(hl); });

  // =================== SEA: open sea (sinking freighter, the attack, the convoy) ===================
  const SX = 150;
  const freighter = ship('ship_gray', { L: 28, scheme: null, gray: '#7d8289', guns: false }); W.ships.gray = freighter;
  const target = ship('ship_target', { L: 30, scheme: 2, wake: true }); W.ships.target = target;
  W.truckAt = t => ({ x: SX - 8 + (t - ((W._ev && W._ev.attack) ?? 0)) * 1.7, y: 0, pitch: 0, roll: 0 });   // shots with rel: 'truck' follow the target ship
  const convoy = [0, 1, 2, 3].map(k => ship('ship_convoy' + k, { L: 24 + (k % 2) * 4, scheme: k, wake: true })); W.convoy = convoy;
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


  // =================== set dressing for realism ===================
  { // DOCK: bollards, mooring lines, crates, barrels, lamp posts, crane rails, brick warehouses with windows
    const winTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 4; c++) { const x = 40 + c * 120, y = 50 + r2 * 150; g.fillStyle = '#1a2026'; g.fillRect(x, y, 70, 100); g.fillStyle = 'rgba(150,190,220,.35)'; g.fillRect(x, y, 70, 30); g.strokeStyle = '#d8d0c0'; g.lineWidth = 6; g.strokeRect(x, y, 70, 100); g.beginPath(); g.moveTo(x + 35, y); g.lineTo(x + 35, y + 100); g.moveTo(x, y + 50); g.lineTo(x + 70, y + 50); g.stroke(); } g.fillStyle = '#3a2a1e'; g.fillRect(200, 380, 110, 132); });
    scene.traverse(o => { if (o.name === 'warehouse_walls') { o.material = toon(o.material.color, { map: winTex }); } });
    for (let z = -18; z <= 18; z += 4.5) { const b = new THREE.Group(); b.add(at(cyl(0.16, 0.2, 0.45, '#26282c', { seg: 12, name: 'bollard_metal', ink: 0 }), 0, 0.22, 0), at(cyl(0.24, 0.2, 0.1, '#26282c', { seg: 12, name: 'bollard_metal', ink: 0 }), 0, 0.48, 0)); at(b, -3.6, 1.2, z); scene.add(b); }
    for (const [bz, sx] of [[-1, 0.9], [6, 0.12]]) scene.add(lineBetween(V(-3.6, 1.6, bz), V(12 - 15 + 30 * sx, 2.3, 2 + 1.5), 0.03, '#a8946c', 'mooring_rope'));
    const R2 = rng(77); for (let i = 0; i < 14; i++) { const c = box(0.7 + R2() * 0.5, 0.6 + R2() * 0.4, 0.7 + R2() * 0.4, '#8a6a44', { name: 'crate_wood', ink: 0 }); at(c, -8 - R2() * 9, 1.2 + 0.4, -12 + R2() * 26, R2() * 3); scene.add(c); }
    for (let i = 0; i < 10; i++) { const b = cyl(0.3, 0.3, 0.85, '#6e4a30', { seg: 14, name: 'barrel_wood', ink: 0 }); b.scale.set(1.08, 1, 1.08); at(b, -6 - R2() * 6, 1.2 + 0.42, -6 + R2() * 20); scene.add(b); for (const hy of [0.2, 0.65]) { const hoop = cyl(0.315, 0.315, 0.05, '#2a2a2e', { seg: 14, name: 'hoop_metal', ink: 0 }); at(hoop, b.position.x, 1.2 + hy, b.position.z); scene.add(hoop); } }
    for (const z of [-14, -2, 10]) { scene.add(at(cyl(0.05, 0.07, 4.2, '#1e2024', { seg: 8, name: 'lamp_post_metal', ink: 0 }), -5, 1.2 + 2.1, z)); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe6b0', toneMapped: false })); at(gl, -5, 1.2 + 4.3, z); scene.add(gl); }
    for (const x of [-7.2, -5.8]) { const rl = box(0.08, 0.08, 40, '#4a4a4e', { name: 'rail_metal', ink: 0 }); at(rl, x, 1.24, 0); scene.add(rl); }
    for (let k = 0; k < 40; k++) { const t2 = new THREE.Mesh(new THREE.ConeGeometry(1.6 + R2() * 1.2, 4 + R2() * 3, 7), toon(k % 2 ? '#3f5a3a' : '#4a6a42')); t2.name = 'far_tree'; t2.position.set(-60 + R2() * 110, 8 + R2() * 6, -78 - R2() * 30); scene.add(t2); } }
  { // ADMIRALTY: panelled walls, chairs, bookcase, tall windows with light shafts, globe, patterned carpet
    const Gp = new THREE.Group(); Gp.position.set(0, 0, AZ); scene.add(Gp);
    for (let k = 0; k < 9; k++) { Gp.add(at(box(0.9, 2.2, 0.05, '#4a2c1e', { name: 'wall_panel_wood', ink: 0 }), -4 + k * 1.0, 1.9, -3.86)); }
    Gp.add(at(box(9, 0.12, 0.1, '#2a1810', { name: 'chair_rail_wood', ink: 0 }), 0, 0.75, -3.84), at(box(9, 0.25, 0.12, '#2a1810', { name: 'cornice_wood', ink: 0 }), 0, 3.42, -3.84));
    for (const [x, z, ry] of [[-1.5, -2.35, 0], [0, -2.35, 0], [1.5, -2.35, 0], [-1.5, -0.05, Math.PI], [0, -0.05, Math.PI], [-2.75, -1.2, Math.PI / 2], [2.75, -1.2, -Math.PI / 2]]) { const ch = new THREE.Group(); ch.add(at(box(0.5, 0.08, 0.5, '#5a1e1e', { name: 'chair_seat_leather', ink: 0 }), 0, 0.48, 0), at(box(0.5, 0.75, 0.07, '#3a2216', { name: 'chair_back_wood', ink: 0 }), 0, 0.9, -0.23)); for (const [lx, lz] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]]) ch.add(at(box(0.05, 0.48, 0.05, '#3a2216', { name: 'chair_leg_wood', ink: 0 }), lx, 0.24, lz)); at(ch, x, 0, z, ry); Gp.add(ch); }
    const bc = box(0.45, 3.0, 4.6, '#3a2216', { name: 'bookcase_wood', ink: 0 }); Gp.add(at(bc, -4.2, 1.5, -0.5)); const R3 = rng(5);
    for (let sh = 0; sh < 5; sh++) { let z = -2.65; while (z < 1.6) { const wd = 0.05 + R3() * 0.07, ht = 0.3 + R3() * 0.14; const bk = box(0.3, ht, wd, ['#6a1e1e', '#1e3a5a', '#3a5a2a', '#6a5a2a', '#2a2a3a', '#7a4a2a'][R3() * 6 | 0], { name: 'book', ink: 0 }); Gp.add(at(bk, -3.98, 0.32 + sh * 0.56 + ht / 2, z + wd / 2)); z += wd + 0.008; } Gp.add(at(box(0.44, 0.04, 4.5, '#2a1810', { name: 'shelf_wood', ink: 0 }), -4.18, 0.3 + sh * 0.56, -0.5)); }
    for (const z of [-2.2, 0.6]) { const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.4), new THREE.MeshBasicMaterial({ color: '#dfeaff', toneMapped: false })); pane.rotation.y = -Math.PI / 2; Gp.add(at(pane, 4.38, 1.9, z)); for (const dz of [-0.33, 0, 0.33]) Gp.add(at(box(0.06, 2.4, 0.04, '#2a1810', { name: 'mullion_wood', ink: 0 }), 4.36, 1.9, z + dz)); Gp.add(at(box(0.06, 0.04, 1.3, '#2a1810', { name: 'mullion_wood', ink: 0 }), 4.36, 1.9, z));
      for (const sd of [-1, 1]) Gp.add(at(box(0.08, 2.7, 0.35, '#5a1e22', { name: 'curtain_fabric', ink: 0 }), 4.3, 1.9, z + sd * 0.85));
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.2), new THREE.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); shaft.name = 'light_shaft';   /* not added: in close shots the shaft plane washed out the whole frame */
      const wl = new THREE.PointLight('#dfe8ff', 0, 8, 1.6); wl.userData.k = 0.22; wl.position.set(3.9, 2.4, AZ + z); scene.add(wl); W.lamps.push(wl); }
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), toon('#ffffff', { map: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#3a6a8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8a070'; const r4 = rng(3); for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(r4() * w, 40 + r4() * 170, 30 + r4() * 60, 20 + r4() * 40, r4() * 3, 0, 7); g.fill(); } }) })); globe.name = 'globe'; globe.castShadow = true; Gp.add(at(globe, -3.0, 1.15, 2.2)); Gp.add(at(cyl(0.05, 0.22, 0.8, '#3a2216', { seg: 10, name: 'globe_stand_wood', ink: 0 }), -3.0, 0.4, 2.2));
    scene.traverse(o => { if (o.name === 'carpet') o.material = toon('#ffffff', { ...OFF, map: canvasTex(768, 512, (g, w, h) => { g.fillStyle = '#6a1e22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a53a'; g.lineWidth = 10; g.strokeRect(24, 24, w - 48, h - 48); g.lineWidth = 3; g.strokeRect(50, 50, w - 100, h - 100); g.fillStyle = '#1e2a44'; g.fillRect(64, 64, w - 128, h - 128); g.fillStyle = '#c9a53a'; for (let x = 110; x < w - 90; x += 60) for (let y = 110; y < h - 90; y += 60) { g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.fill(); } }) }); }); }
  { // STUDIO: right wall with big windows, workbench with paint pots and brushes, pinned sketches, stool, hanging lamp
    const Gs = new THREE.Group(); Gs.position.set(TX, 0, 0); scene.add(Gs);
    Gs.add(at(box(0.2, 3.6, 8, '#c9c2b4', { name: 'right_wall', ink: 0 }), 4.5, 1.8, 0));
    for (const z of [-2.4, 0, 2.4]) { const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.2), new THREE.MeshBasicMaterial({ color: '#e6f0ff', toneMapped: false })); pane.rotation.y = -Math.PI / 2; Gs.add(at(pane, 4.38, 2.0, z)); for (const dz of [-0.45, 0, 0.45]) Gs.add(at(box(0.06, 2.2, 0.05, '#6e5a44', { name: 'mullion_wood', ink: 0 }), 4.36, 2.0, z + dz)); for (const dy of [-0.4, 0.4]) Gs.add(at(box(0.06, 0.05, 1.8, '#6e5a44', { name: 'mullion_wood', ink: 0 }), 4.36, 2.0 + dy, z));
      const wl = new THREE.PointLight('#e6f0ff', 0, 9, 1.5); wl.position.set(TX + 3.4, 2.2, z); scene.add(wl); W.lamps.push(wl); }
    const wb = new THREE.Group(); wb.add(at(box(0.8, 0.07, 3.6, '#7a5a3a', { name: 'workbench_wood', ink: 0 }), 0, 0.9, 0)); for (const z of [-1.6, 1.6]) for (const x of [-0.3, 0.3]) wb.add(at(box(0.08, 0.9, 0.08, '#5a4028', { name: 'bench_leg_wood', ink: 0 }), x, 0.45, z));
    const R5 = rng(9); for (let k = 0; k < 9; k++) { const pc = cyl(0.09, 0.08, 0.2, ['#16181c', '#f2f0ea', '#5f7a96', '#9fb6c8', '#24303e'][k % 5], { seg: 14, name: 'paint_pot', ink: 0 }); wb.add(at(pc, -0.15 + R5() * 0.3, 1.04, -1.5 + k * 0.36)); }
    const jar = cyl(0.07, 0.07, 0.18, '#b8c8d0', { seg: 12, name: 'jar_glass', ink: 0 }); wb.add(at(jar, 0.2, 1.03, 1.2)); for (let k = 0; k < 5; k++) { const br = cyl(0.008, 0.008, 0.34, '#8a6a44', { seg: 5, name: 'brush', ink: 0 }); br.rotation.z = (R5() - 0.5) * 0.4; wb.add(at(br, 0.2 + (R5() - 0.5) * 0.06, 1.2, 1.2 + (R5() - 0.5) * 0.06)); }
    at(wb, -3.9, 0, 0.4); Gs.add(wb);
    for (let k = 0; k < 6; k++) { const pin = sign(0.9, 0.55, (g, w, h) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h); g.drawImage(hullPaint(k % 4, '#888').image, 0, 0, 4096, 512, 10, 30, w - 20, 44); g.fillStyle = '#2a2018'; g.beginPath(); g.moveTo(10, 74); g.lineTo(w - 10, 74); g.lineTo(w - 26, 90); g.lineTo(24, 90); g.fill(); }, 'pinned_sketch'); pin.rotation.z = (R5() - 0.5) * 0.08; Gs.add(at(pin, -3.6 + (k % 3) * 1.0 - (k > 2 ? 0 : 0), 2.5 - Math.floor(k / 3) * 0.7, -3.86)); }
    for (let k = 0; k < 3; k++) { const pin = sign(0.9, 0.55, (g, w, h) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h); g.drawImage(hullPaint((k + 1) % 4, '#888').image, 0, 0, 4096, 512, 10, 30, w - 20, 44); }, 'pinned_sketch'); Gs.add(at(pin, 2.9 + (k % 2) * 0.95, 2.6 - k * 0.5, -3.86)); }
    Gs.add(at(cyl(0.18, 0.2, 0.06, '#6e5a44', { seg: 14, name: 'stool_wood', ink: 0 }), 1.6, 0.6, -0.6)); for (let k = 0; k < 3; k++) Gs.add(at(cyl(0.02, 0.02, 0.6, '#5a4028', { seg: 6, name: 'stool_leg_wood', ink: 0 }), 1.6 + Math.cos(k * 2.1) * 0.13, 0.3, -0.6 + Math.sin(k * 2.1) * 0.13));
    const hs = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.3, 20, 1, true), toon('#2f4a3a', { side: THREE.DoubleSide })); hs.name = 'lamp_shade_metal'; Gs.add(at(hs, 0.2, 2.5, -2.2)); Gs.add(at(cyl(0.01, 0.01, 1.0, '#1a1a1c', { seg: 4, name: 'lamp_cord', ink: 0 }), 0.2, 3.1, -2.2)); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff0c0', toneMapped: false })); Gs.add(at(bl, 0.2, 2.42, -2.2)); }
  { // SUB: frame ribs, bulkheads with hatch, valve wheels, torpedo tube doors, gauge dials, caged lamps
    const Gu = new THREE.Group(); Gu.position.set(UX, 0, UZ); scene.add(Gu);
    for (let x = -5.4; x <= 5.4; x += 1.2) { const rg = new THREE.TorusGeometry(1.95, 0.07, 8, 40, Math.PI); rg.rotateZ(-Math.PI / 2); const rib = new THREE.Mesh(rg, toon('#4a4e4a')); rib.rotation.y = Math.PI / 2;   /* far-wall half only: never between the lens and the crew */ rib.name = 'bulkhead_rib'; Gu.add(at(rib, x, 1.6, 0)); }
    for (const sx of [-1, 1]) { const bh = new THREE.Mesh(new THREE.CircleGeometry(2.0, 40), toon('#555a55', { side: THREE.DoubleSide })); bh.rotation.y = Math.PI / 2; bh.name = 'bulkhead'; Gu.add(at(bh, sx * 5.9, 1.6, 0)); const door = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 28), toon('#3e423e')); door.rotation.z = Math.PI / 2; door.name = 'hatch_door'; Gu.add(at(door, sx * 5.82, 1.2, 0)); const wh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 20), toon('#b83a2a')); wh.rotation.y = Math.PI / 2; wh.name = 'valve_wheel_metal'; Gu.add(at(wh, sx * 5.72, 1.2, 0)); }
    for (const [y, z] of [[2.2, -0.5], [2.2, 0.5]]) { const tt = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 20), toon('#8a6a3a')); tt.rotation.z = Math.PI / 2; tt.name = 'torpedo_tube_door'; Gu.add(at(tt, 5.6, y, z)); }
    for (let i = 0; i < 8; i++) { const wh = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 18), toon(i % 2 ? '#b83a2a' : '#2a2a2e')); wh.name = 'valve_wheel_metal'; Gu.add(at(wh, -4.6 + i * 1.25, 1.35 + (i % 3) * 0.3, -1.52)); const dial = sign(0.3, 0.3, (g, w, h) => { g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fill(); g.strokeStyle = '#1a1a1c'; g.lineWidth = 5; g.stroke(); for (let k = 0; k < 10; k++) { const a = -2.4 + k * 0.53; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 20, h / 2 + Math.sin(a) * 20); g.lineTo(w / 2 + Math.cos(a) * 26, h / 2 + Math.sin(a) * 26); g.stroke(); } g.strokeStyle = '#b3261e'; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 14, h / 2 - 16); g.stroke(); }, 'gauge_dial'); Gu.add(at(dial, -4.2 + i * 1.25, 2.3, -1.2)); }
    for (let i = 0; i < 5; i++) { const p = cyl(0.04, 0.04, 11.6, ['#8a6a3a', '#3e5a4a', '#8a3a2a', '#b8b0a0', '#4a4e4a'][i], { seg: 8, name: 'pipe_metal', ink: 0 }); p.rotation.z = Math.PI / 2; Gu.add(at(p, 0, 3.05 + (i % 2) * 0.14, -0.9 + i * 0.45)); }
    const tbl = box(1.0, 0.06, 0.6, '#5a4a3a', { name: 'chart_table_wood', ink: 0 }); Gu.add(at(tbl, -3.6, 0.85, 1.05)); const ch2 = sign(0.8, 0.5, (g, w, h) => { g.fillStyle = '#d8ccaa'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,60,30,.5)'; g.lineWidth = 2; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(k * 20, 0); g.lineTo(k * 20, h); g.stroke(); } g.strokeStyle = '#b3261e'; g.beginPath(); g.moveTo(20, 80); g.lineTo(140, 20); g.stroke(); }, 'chart'); ch2.rotation.x = -Math.PI / 2; Gu.add(at(ch2, -3.6, 0.89, 1.05)); }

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
