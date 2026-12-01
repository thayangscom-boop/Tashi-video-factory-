// REALISM LAYER (Tashi request 2026-11-30: "keep the characters as the last video, make the world around them realistic 3D").
// Characters (flat 2D rig cards) are untouched. Everything else is converted after the world is built:
//  - physically based materials (MeshStandardMaterial) with procedural detail albedo, normal and roughness maps per surface kind,
//    tinted by the designed colour so the palette stays; ink outlines hidden
//  - rocks (mesas) subdivided and displaced into cliffs with strata; trees get leaf-card canopies; dry grass instanced on open ground
//  - a physical sky (three.js Sky, Rayleigh/Mie) + image-based lighting from it (PMREM), RoomEnvironment for interiors
// All textures are generated in code (no downloaded assets), deterministic (seeded).
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ---------- seeded value noise / fbm ----------
function makeNoise(seed) {
  const P = new Uint8Array(512); let s = seed >>> 0 || 1; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  const V = new Float32Array(256).map(() => r());
  const fade = t => t * t * (3 - 2 * t);
  const n2 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const a = V[P[P[X] + Y]], b = V[P[P[X + 1] + Y]], c = V[P[P[X] + Y + 1]], d = V[P[P[X + 1] + Y + 1]], u = fade(xf), v = fade(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  // tileable fbm over a period (so textures repeat seamlessly)
  const tile = (x, y, per) => { const fx = x / per, fy = y / per; const w = (u, v) => n2(u, v);
    return w(x, y) * (1 - fx) * (1 - fy) + w(x - per, y) * fx * (1 - fy) + w(x, y - per) * (1 - fx) * fy + w(x - per, y - per) * fx * fy; };
  const fbm = (x, y, oct = 4, per = 8) => { let a = 0, amp = 0.5, f = 1; for (let o = 0; o < oct; o++) { a += amp * tile(x * f, y * f, per * f); amp *= 0.5; f *= 2; } return a; };
  return { n2, fbm };
}
const N = makeNoise(1945);

// ---------- texture generation: height -> albedo (detail, ~0.7..1.0 so the material colour tints it), normal, roughness ----------
const SIZE = 512;
function bake(kind) {
  const W = SIZE, H = SIZE, h = new Float32Array(W * H), alb = new Float32Array(W * H), rough = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W * 8, v = y / H * 8, i = y * W + x; let hh = 0, a = 0.85, r = 0.85;
    const f = N.fbm(u, v, 5, 8), g = N.fbm(u * 2 + 3, v * 2 + 7, 3, 16);
    switch (kind) {
      case 'plating': {   // riveted steel plates: one plate per tile along u, four strakes per tile along v
        const py = v * 0.5, row = Math.floor(py), px = u * 0.125 + (row % 2) * 0.5, fx = px - Math.floor(px), fy = py - row;
        const seam = (fx < 0.012 || fy < 0.05) ? 1 : 0;
        const riv = ((Math.abs(fy - 0.12) < 0.028 && Math.abs(((px * 26) % 1) - 0.5) < 0.16) || (Math.abs(fx - 0.03) < 0.007 && Math.abs(((py * 7) % 1) - 0.5) < 0.2)) ? 1 : 0;
        const rust = Math.max(0, g - 0.6);
        hh = -seam * 0.7 + riv * 0.7 + f * 0.1; a = 0.93 + (f - 0.5) * 0.12 - seam * 0.2 - rust * 0.55; r = 0.48 + f * 0.2 + rust * 1.2; break; }
      case 'brick': { const by = v * 4, row = Math.floor(by), bx = u * 1 + (row % 2) * 0.5, fx = bx - Math.floor(bx), fy = by - row, mortar = (fx < 0.07 || fy < 0.13) ? 1 : 0, tone = N.n2(Math.floor(bx) * 3.7 + 1.3, row * 5.1);
        hh = -mortar * 0.8 + f * 0.2; a = mortar ? 1.02 : 0.74 + tone * 0.3 + (f - 0.5) * 0.1; r = 0.9; break; }
      case 'stone': { const by = v * 0.5, row = Math.floor(by), bx = u * 0.25 + (row % 2) * 0.5, fx = bx - Math.floor(bx), fy = by - row, mortar = (fx < 0.02 || fy < 0.04) ? 1 : 0, tone = N.n2(Math.floor(bx) * 3.7, row * 5.1);
        hh = -mortar * 0.9 + f * 0.6 + g * 0.2; a = 0.72 + tone * 0.22 + (f - 0.5) * 0.25 - mortar * 0.3; r = 0.92; break; }
      case 'dirt': { const grain = N.n2(u * 32, v * 32), peb = Math.max(0, N.n2(u * 18 + 5, v * 18) - 0.78) * 5; hh = f * 0.25 + grain * 0.35 + peb; a = 0.8 + (f - 0.5) * 0.22 + (grain - 0.5) * 0.12 - peb * 0.12; r = 0.95; break; }
      case 'wood': { const plank = Math.floor(v * 0.75) , gr = Math.sin((u * 5 + N.fbm(u * 0.6, v * 3 + plank * 3, 3, 8) * 6) * 3.1) * 0.5 + 0.5; const seam = (v * 0.75) % 1 < 0.04 ? 1 : 0;
        hh = gr * 0.25 - seam * 0.8 + f * 0.15; a = 0.72 + gr * 0.18 + (N.n2(plank * 7.3, 0.5) - 0.5) * 0.16 - seam * 0.35; r = 0.75 + f * 0.15; break; }
      case 'bark': { const gr = Math.sin((u * 2 + N.fbm(u, v * 0.3, 3, 8) * 5) * 6) * 0.5 + 0.5; hh = gr * 0.6 + f * 0.3; a = 0.7 + gr * 0.2 + f * 0.1; r = 0.95; break; }
      case 'plaster': { hh = f * 0.35 + g * 0.1; a = 0.9 + (f - 0.5) * 0.12; r = 0.9; break; }
      case 'siding': { const b = (v * 1.5) % 1; hh = b * 0.6 + f * 0.1 - (b < 0.06 ? 0.6 : 0); a = 0.88 + (f - 0.5) * 0.1 - (b < 0.06 ? 0.25 : 0); r = 0.8; break; }
      case 'tin': { const c = Math.sin(u * Math.PI * 4) * 0.5 + 0.5; hh = c * 0.9; a = 0.85 + c * 0.1 + (f - 0.5) * 0.2 - Math.max(0, g - 0.62) * 0.8; r = 0.45 + f * 0.3; break; }
      case 'fabric': { const w = (Math.sin(u * 60) * Math.sin(v * 60)) * 0.5 + 0.5; hh = w * 0.3 + f * 0.2; a = 0.9 + (f - 0.5) * 0.14; r = 0.95; break; }
      case 'rock': { const strata = Math.sin(v * 3.1 + N.fbm(u * 0.5, v * 0.5, 3, 8) * 3) * 0.5 + 0.5; hh = strata * 0.5 + f * 0.5 + Math.max(0, g - 0.55); a = 0.72 + strata * 0.18 + (f - 0.5) * 0.25; r = 0.92; break; }
      case 'asphalt': { const sp = N.n2(u * 40, v * 40); hh = sp * 0.3 + f * 0.2; a = 0.75 + sp * 0.18 + (g - 0.5) * 0.15; r = 0.88; break; }
      case 'metal': { const scr = Math.max(0, Math.abs(Math.sin(u * 23 + v * 3 + f * 4)) - 0.985) * 40; hh = f * 0.1; a = 0.9 + (f - 0.5) * 0.08 + scr * 0.1; r = 0.35 + f * 0.25 - scr * 0.1; break; }
      case 'tile': { hh = f * 0.15; a = 0.95 + (f - 0.5) * 0.06; r = 0.3 + f * 0.1; break; }
      default: { hh = f * 0.3; a = 0.88 + (f - 0.5) * 0.14; r = 0.8; }
    }
    h[i] = hh; alb[i] = Math.min(1.08, Math.max(0.45, a)); rough[i] = Math.min(1, Math.max(0.05, r));
  }
  const mk = (fn) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H);
    for (let i = 0; i < W * H; i++) { const [R, G, B] = fn(i); im.data[i * 4] = R; im.data[i * 4 + 1] = G; im.data[i * 4 + 2] = B; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const map = mk(i => { const v = Math.round(Math.min(1, alb[i]) * 255); return [v, v, v]; }); map.colorSpace = THREE.SRGBColorSpace;
  const S = kind === 'tin' ? 3.0 : kind === 'wood' || kind === 'siding' ? 2.0 : 1.4;
  const normalMap = mk(i => { const x = i % W, y = (i / W) | 0, hl = h[y * W + ((x - 1 + W) % W)], hr = h[y * W + ((x + 1) % W)], hu = h[((y - 1 + H) % H) * W + x], hd = h[((y + 1) % H) * W + x];
    const nx = (hl - hr) * S, ny = (hu - hd) * S, nz = 1, l = Math.hypot(nx, ny, nz); return [((nx / l) * 0.5 + 0.5) * 255, ((ny / l) * 0.5 + 0.5) * 255, ((nz / l) * 0.5 + 0.5) * 255]; });
  const roughnessMap = mk(i => { const v = Math.round(rough[i] * 255); return [v, v, v]; });
  return { map, normalMap, roughnessMap };
}
const TEX = {}; const tex = k => (TEX[k] ??= bake(k));
const repeated = (k, rx, ry) => { const key = `${k}:${rx.toFixed(2)}:${ry.toFixed(2)}`; if (TEX[key]) return TEX[key]; const b = tex(k), o = {};
  for (const n of ['map', 'normalMap', 'roughnessMap']) { o[n] = b[n].clone(); o[n].repeat.set(rx, ry); o[n].needsUpdate = true; } return (TEX[key] = o); };

// ---------- surface kind by mesh name (names come from world.js) ----------
const KIND = [
  [/_brick|brick_/, 'brick', 1.6], [/_metal/, 'metal', 1.0], [/_fabric/, 'fabric', 1.2], [/_stone/, 'stone', 3.0], [/_wood/, 'wood', 1.2], [/_tile/, 'tile', 1.0], [/_dirt/, 'dirt', 3.0], [/_plaster/, 'plaster', 2.5],
  [/hull|superstructure|funnel|turret|gun_|bridge_wing|cowl|davit|bulkhead|hatch_door|torpedo/, 'plating', 2.4], [/warehouse|chimney/, 'brick', 2.0], [/quay|bollard_base/, 'stone', 3.0], [/deck|wood|plank|chair|panel|beam|bench|stool|barrel/, 'wood', 1.2],
  [/road/, 'asphalt', 2.5], [/ground|floor_dirt/, 'dirt', 3.0], [/mesa|rock|boulder|ruin|castle|stone|plinth/, 'rock', 4], [/roof|porch_roof|coop_roof/, 'tin', 1.2], [/walls$|^walls|right_wall|left_wall|back_wall|storefront/, 'plaster', 2.5],
  [/coop|crate|ramp|bench_base|bed_frame|headboard|nightstand|shelf|booth|desk|table|stump|feed|block|drawers|chair|porch_post|pen_post|post|banner_pole|sign_post|light_pole|book/, 'wood', 1.0],
  [/trunk|cactus/, 'bark', 1.5], [/tent|awning|blanket|mattress|pillow|suitcase|canvas|sack/, 'fabric', 1.2], [/bench_top/, 'asphalt', 2.0], [/floor/, 'wood', 1.2],
  [/car_|fender|hood|cab|trailer|lamp|scope|axe_head|tyre|whitewall|hub|wheel|spoke|rim|cabin|dish|tripod|leg|lattice|blade|vane/, 'metal', 1.0], [/tile/, 'tile', 1.0],
];
function kindOf(name) { for (const [re, k, s] of KIND) if (re.test(name)) return [k, s]; return ['plain', 1.5]; }
const ROUGH = { plating: 0.55, brick: 0.92, stone: 0.92, dirt: 1.0, rock: 0.95, tin: 0.55, plaster: 0.9, wood: 0.8, bark: 0.95, fabric: 0.95, asphalt: 0.9, metal: 0.45, tile: 0.35, plain: 0.75 };
const METAL = { tin: 0.55, metal: 0.35, plating: 0.3 };

export function realify(scene, { skip = () => false } = {}) {
  const box = new THREE.Box3(), size = new THREE.Vector3();
  scene.traverse(o => {
    if (!o.isMesh || skip(o)) return;
    if (o.name.endsWith(':ink')) { o.visible = false; return; }   // no ink outlines on the realistic world
    if (o.name === 'patch') { o.visible = false; return; }        // flat colour patches would show as rectangles on the real ground
    if (o.name === 'ground') { groundify(o); return; }
    const m0 = o.material; if (!m0 || Array.isArray(m0) && !m0.length) return;
    const one = (m) => {
      if (!m || m.isShaderMaterial || m.isMeshBasicMaterial || m.isMeshDepthMaterial) return m;   // sky, emissive bulbs, neon, decals stay
      const [kind, metres] = kindOf(o.name || (o.parent && o.parent.name) || '');
      box.setFromObject(o); box.getSize(size); const ext = Math.max(size.x, size.z, size.y, 0.05);
      const reps = Math.max(1, ext / metres), rpt = o.userData.rep, t = rpt ? repeated(kind, rpt[0], rpt[1]) : repeated(kind, reps, reps);
      const p = { color: m.color ? m.color.clone() : new THREE.Color('#fff'), roughness: ROUGH[kind] ?? 0.8, metalness: METAL[kind] ?? 0.0,
        normalMap: t.normalMap, normalScale: new THREE.Vector2(0.9, 0.9), roughnessMap: t.roughnessMap,
        transparent: m.transparent, opacity: m.opacity, side: m.side, alphaTest: m.alphaTest, depthWrite: m.depthWrite,
        polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits, vertexColors: m.vertexColors };
      if (m.map) { p.map = m.map; } else p.map = t.map;   // signs, banners, prints keep their artwork
      if (m.emissive && m.emissiveIntensity > 0) { p.emissive = m.emissive.clone(); p.emissiveIntensity = m.emissiveIntensity; }
      const n = new THREE.MeshStandardMaterial(p); n.name = 'real:' + kind; if (o.userData.rough != null) { n.roughness = o.userData.rough; n.roughnessMap = null; n.normalScale.set(0.35, 0.35); } if (o.userData.metal != null) n.metalness = o.userData.metal; return n;
    };
    o.material = Array.isArray(m0) ? m0.map(one) : one(m0);
    if (o.isInstancedMesh && o.name !== 'grass') { o.castShadow = true; }
  });
}

// ---------- ground: macro colour variation in vertex colours (breaks tiling) + two-scale detail ----------
function groundify(o) {
  const g = new THREE.PlaneGeometry(800, 800, 320, 320), pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  const A = new THREE.Color('#c2a77c'), B = new THREE.Color('#a88a62'), Cc = new THREE.Color('#b9a888');
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); const a = N.fbm(x * 0.03, y * 0.03, 4, 8), b = N.fbm(x * 0.11 + 9, y * 0.11 + 3, 3, 8);
    c.copy(A).lerp(B, a).lerp(Cc, Math.max(0, b - 0.45) * 1.6); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); o.geometry.dispose(); o.geometry = g;
  const t = repeated('dirt', 800 / 2.2, 800 / 2.2);
  o.material = new THREE.MeshStandardMaterial({ vertexColors: true, map: t.map, normalMap: t.normalMap, normalScale: new THREE.Vector2(0.45, 0.45), roughnessMap: t.roughnessMap, roughness: 1.0 }); o.material.name = 'real:ground';
  o.receiveShadow = true;
}

// ---------- rocks: subdivide + displace boxes into cliffs ----------
export function rockify(group) {
  group.traverse(o => { if (!o.isMesh || !o.geometry.parameters || o.geometry.type !== 'BoxGeometry') return;
    const { width: w, height: h, depth: d } = o.geometry.parameters, g = new THREE.BoxGeometry(w, h, d, Math.max(4, Math.round(w / 2)), Math.max(3, Math.round(h / 1.5)), Math.max(4, Math.round(d / 2)));
    const pos = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const side = Math.abs(v.y) < h / 2 - 0.01; const k = N.fbm(v.x * 0.15 + o.position.y, v.z * 0.15 + v.y * 0.4, 4, 8) - 0.5;
      if (side) { const r = Math.hypot(v.x / (w / 2), v.z / (d / 2)); v.x += Math.sign(v.x) * k * w * 0.08; v.z += Math.sign(v.z) * k * d * 0.08; }
      else if (v.y > 0) v.y += k * 1.2; pos.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); o.geometry.dispose(); o.geometry = g; o.name = 'mesa_rock'; o.castShadow = o.receiveShadow = true; });
}

// ---------- foliage: leaf-card canopies replace the round blobs ----------
let LEAF = null;
function leafTex() { if (LEAF) return LEAF; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 140; i++) { const x = 20 + r() * 216, y = 20 + r() * 216, a = r() * 6.28, L = 14 + r() * 14; g.save(); g.translate(x, y); g.rotate(a); const sh = 0.7 + r() * 0.3;
    g.fillStyle = `rgb(${Math.round(70 * sh)},${Math.round(110 * sh)},${Math.round(50 * sh)})`; g.beginPath(); g.ellipse(0, 0, L, L * 0.42, 0, 0, 7); g.fill(); g.restore(); }
  LEAF = new THREE.CanvasTexture(c); LEAF.colorSpace = THREE.SRGBColorSpace; LEAF.anisotropy = 8; return LEAF; }
export function foliage(scene) {
  const blobs = []; scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'IcosahedronGeometry' && o.parent && /tree/.test(o.parent.name)) blobs.push(o); });
  const mat = new THREE.MeshStandardMaterial({ map: leafTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 });
  for (const b of blobs) { const R = b.geometry.parameters.radius, grp = new THREE.Group(); grp.position.copy(b.position); grp.scale.copy(b.scale);
    const tint = b.material.color ? b.material.color.clone().lerp(new THREE.Color('#ffffff'), 0.35) : new THREE.Color('#fff');
    for (let k = 0; k < 14; k++) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(R * 1.3, R * 1.3), mat.clone()); pl.material.color = tint.clone().multiplyScalar(0.85 + (k % 4) * 0.06);
      const a = k * 2.399, rr = R * 0.55 * Math.sqrt((k + 0.5) / 14); pl.position.set(Math.cos(a) * rr, (k / 14 - 0.5) * R * 0.9, Math.sin(a) * rr); pl.rotation.set((k % 3) * 0.6, a, (k % 5) * 0.3); pl.castShadow = true; pl.receiveShadow = true; pl.name = 'leaves'; grp.add(pl); }
    b.parent.add(grp); b.visible = false; }
}

// ---------- dry grass on open ground ----------
let GRASS = null;
function grassTex() { if (GRASS) return GRASS; const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); let s = 11; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 40; i++) { const x = 10 + r() * 108, hgt = 50 + r() * 70, lean = (r() - 0.5) * 30, sh = 0.75 + r() * 0.3; g.strokeStyle = `rgb(${Math.round(190 * sh)},${Math.round(170 * sh)},${Math.round(105 * sh)})`; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + lean * 0.3, 128 - hgt * 0.6, x + lean, 128 - hgt); g.stroke(); }
  GRASS = new THREE.CanvasTexture(c); GRASS.colorSpace = THREE.SRGBColorSpace; return GRASS; }
export function grass(scene, areas, keepOut, seed = 3, update) {
  const geo = new THREE.PlaneGeometry(0.55, 0.42); geo.translate(0, 0.21, 0); const g2 = geo.clone(); g2.rotateY(Math.PI / 2); const merged = mergeTwo(geo, g2);
  const mat = new THREE.MeshStandardMaterial({ map: grassTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95 });
  let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const items = []; for (const [cx, cz, w, d, n] of areas) for (let i = 0; i < n; i++) { const x = cx + (r() - 0.5) * w, z = cz + (r() - 0.5) * d; if (keepOut(x, z)) continue; items.push([x, z, 0.7 + r() * 0.8, r() * 6.28]); }
  const im = new THREE.InstancedMesh(merged, mat, items.length); im.name = 'grass'; im.receiveShadow = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  const set = t => { items.forEach(([x, z, k, ry], i) => { e.set(Math.sin(t * 1.4 + x * 0.4 + z * 0.3) * 0.08, ry, 0); q.setFromEuler(e); m4.compose(p.set(x, 0, z), q, sc.set(k, k, k)); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; };
  set(0); if (update) update.push(set); scene.add(im); return im;
}
function mergeTwo(a, b) { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const A = a.attributes[k], B = b.attributes[k]; const arr = new Float32Array(A.array.length + B.array.length); arr.set(A.array); arr.set(B.array, A.array.length); g.setAttribute(k, new THREE.BufferAttribute(arr, A.itemSize)); }
  const ia = a.index.array, ib = b.index.array, off = a.attributes.position.count, idx = new Uint16Array(ia.length + ib.length); idx.set(ia); idx.set(Array.from(ib, v => v + off), ia.length); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g; }

// ---------- physical sky + environment lighting ----------
export function physicalSky(renderer, scene) {
  const sky = new Sky(); sky.scale.setScalar(1000);   /* inside the camera far plane (900); a 4500 box was clipped away */ sky.name = 'physical_sky'; scene.add(sky);
  const pm = new THREE.PMREMGenerator(renderer), cache = {}, envScene = new THREE.Scene(), envSky = new Sky(); envSky.scale.setScalar(90);   /* inside the PMREM cube camera far plane (100) */ envScene.add(envSky);
  const room = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const set = (name, dir, P) => {
    const sun = new THREE.Vector3(...dir).normalize(); for (const s of [sky, envSky]) { const u = s.material.uniforms; u.sunPosition.value.copy(sun); u.turbidity.value = P.turbidity; u.rayleigh.value = P.rayleigh; u.mieCoefficient.value = P.mie; u.mieDirectionalG.value = 0.8; }
    if (!cache[name]) cache[name] = pm.fromScene(envScene, 0).texture;
    return cache[name]; };
  return { sky, set, room };
}
