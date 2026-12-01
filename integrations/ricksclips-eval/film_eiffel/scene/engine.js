// Tashi T. Films x RicksClips film engine (full Short). Plays scene/shots.mjs frame by frame, deterministically.
// Picture: Tashi v7 look. Characters: RicksClips vector2d cards (+ lip-sync visemes from word timings, blinks, head pop).
// Camera: keyed per shot, smootherstep travel, rest creep, impact kicks, arc orbits, truck-relative tracking, handheld, whip pans with motion blur.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, LIGHTS, rng, ZONES, INTERIORS, WATER_PLACES } from './world.js';
import { realify, rockify, foliage, grass, physicalSky } from './realism.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
const REAL = !location.search.includes('toon');   // realistic world by default; ?toon = the old v7 look
import * as PLAN from './shots.mjs';

const { FPS, W, H } = PLAN;
const S = {};
const smoother = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const lensFov = mm => { const hf = 2 * Math.atan(12 / mm); return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hf / 2) * H / W)); };
const nz = (t, k) => Math.sin(t * 1.7 + k) * 0.5 + Math.sin(t * 3.1 + k * 2.3) * 0.3 + Math.sin(t * 7.3 + k * 0.7) * 0.2;   // smooth deterministic noise

// ---------- timing ----------
function cue(c) { const [w, n = 0, line, off = 0] = c; const hits = S.words.filter(x => x.w.toLowerCase() === String(w).toLowerCase() && (!line || x.line === line)); if (!hits[n]) throw new Error('cue not found: ' + c.join(' ')); return hits[n].s + off; }
function resolvePlan() {
  const shots = PLAN.SHOTS.map(s => ({ ...s, t0: cue(s.from) })).sort((a, b) => a.t0 - b.t0);
  shots[0].t0 = Math.min(shots[0].t0, 0);   // the first shot owns frame 0
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : S.END; s.dur = s.t1 - s.t0;
    s.acts = (s.acts || []).map(a => ({ ...a, t: a.at == null ? s.t0 : Array.isArray(a.at) ? cue(a.at) : s.t0 + a.at })).sort((a, b) => a.t - b.t);
    s.kickT = (s.kicks || []).map(cue); if (s.emus && s.emus.t0) s.emus.t0s = cue(s.emus.t0);
    s.whipOut = i + 1 < shots.length && !!shots[i + 1].whip; });
  return shots;
}
const shotAt = t => { let s = S.shots[0]; for (const x of S.shots) if (t >= x.t0 - 1e-6) s = x; return s; };

// ---------- cards ----------
async function loadCard(key, scale = 1.5) {
  if (S.tex[key]) return S.tex[key];
  const svg = await (await fetch('cards/' + encodeURIComponent(key) + '.svg')).text(), img = new Image();
  img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))); await img.decode();
  const c = document.createElement('canvas'); c.width = S.CARD.W * scale; c.height = S.CARD.H * scale; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (S.tex[key] = t);
}
function makeCard(name, heightM, px) {
  const mpp = heightM / px, w = S.CARD.W * mpp, h = S.CARD.H * mpp;
  const g = new THREE.PlaneGeometry(w, h); g.translate(0, S.CARD.GY * mpp - h / 2, 0);
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: !REAL }));   // REAL: the 2D characters keep their exact drawn colours mesh.name = name; mesh.castShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.55, w * 0.22), new THREE.MeshBasicMaterial({ map: S.blobTex, transparent: true, depthWrite: false, color: '#000', opacity: 0.45 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012;
  const grp = new THREE.Group(); grp.add(mesh, shadow); grp.name = name; grp.visible = false; S.scene.add(grp);
  return { grp, mesh, shadow, mpp, heightM, state: null };
}
async function setCard(c, key) { if (c.state === key) return; const t = await loadCard(key), first = !c.mesh.material.map; c.mesh.material.map = t; c.mesh.customDepthMaterial.map = t; if (first) c.mesh.material.needsUpdate = c.mesh.customDepthMaterial.needsUpdate = true; c.state = key; }   // swapping a map needs no shader rebuild (a rebuild dropped the card's shadow for a frame)
const yawTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);

// lip-sync: while a speaker's word is spoken, cycle visemes on ~8 frames per syllable-ish; rest between words
function visemeAt(line, t) {
  let ws = S.words.filter(w => w.line === line); const q = S.quotes && S.quotes[line]; if (q) ws = ws.slice(q[0], q[1]); for (const w of ws) if (t >= w.s && t < w.e) { const k = Math.floor((t - w.s) * 12 + w.s * 3); return ['AI', 'O', 'E', 'MBP', 'AI', 'FV', 'O', 'E'][k % 8]; }
  return ws.length && t >= ws[0].s && t <= ws[ws.length - 1].e ? 'rest' : null;
}
const blinkAt = (who, t) => { const per = 2.7 + (who.length % 3) * 0.4, ph = (t + who.length * 0.37) % per; return ph < 0.12; };

// ---------- emus ----------
function emuLayout(shot, t) {   // -> [{x, z, key, flip?, lie?}]  (world coords); E.kind = card prefix of the herd animal
  const E = shot.emus || { mode: 'none' }, out = [], ts = t - shot.t0, K = E.kind || PLAN.HERD.kind;
  const cyc = (i, rate) => Math.floor(t * rate + i * 1.3) % 4;
  if (E.mode === 'single') { const p = E.pos; out.push({ x: p[0], z: p[2], key: E.state || K + '_run1', still: true }); }
  if (E.mode === 'graze') { const r = rng(E.n * 7 + Math.round(E.c[0] * 3)); for (let i = 0; i < E.n; i++) { let a = r() * 6.283, d = Math.sqrt(r()) * E.r; if (E.ring) d = E.ring + (r() - .5) * 2.2;
      let x = E.c[0] + Math.cos(a) * d * 1.2, z = E.c[2] + Math.sin(a) * d; const ph = r() * 10, sp = 0.25 + r() * 0.25; x += Math.sin(t * sp + ph) * 0.6; z += Math.cos(t * sp * 0.8 + ph) * 0.4;
      if (E.avoid && Math.hypot(x - E.avoid[0], z - E.avoid[2]) < (E.clear || 1.2)) { const k = (E.clear || 1.2) / Math.max(0.01, Math.hypot(x - E.avoid[0], z - E.avoid[2])); x = E.avoid[0] + (x - E.avoid[0]) * k; z = E.avoid[2] + (z - E.avoid[2]) * k; }
      if (E.lane) { const [[x0, z0], [x1, z1]] = E.lane, dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), u = ((x - x0) * dx + (z - z0) * dz) / (L * L), px = x0 + dx * u, pz = z0 + dz * u, dd = Math.hypot(x - px, z - pz); if (u > -0.1 && u < 1.1 && dd < 1.3) { x = px + (x - px) / Math.max(dd, 0.01) * 1.3; z = pz + (z - pz) / Math.max(dd, 0.01) * 1.3; } }
      const pecking = (Math.floor(t * 0.8 + ph) % 3) !== 0 && r() < (E.peck ?? 0.5) + 0.3; out.push({ x, z, key: (pecking ? K + '_peck' : K + '_run') + cyc(i, 3), dirx: Math.cos(t * sp + ph) }); } }
  if (E.mode === 'path') { const t0 = E.t0s ?? shot.t0, r = rng(E.n * 13); for (let i = 0; i < E.n; i++) { const off = [(r() - .5) * E.spread * 2, (r() - .5) * E.spread]; const dx = E.to[0] - E.from[0], dz = E.to[2] - E.from[2], L = Math.hypot(dx, dz);
      const u = Math.max(0, (t - t0 - i * E.stagger) * E.speed); const k = Math.min(1, u / L); const x = E.from[0] + dx * k + off[0], z = E.from[2] + dz * k + off[1]; out.push({ x, z, key: K + '_run' + cyc(i, E.speed > 3 ? 12 : 6), dirx: dx }); } }
  if (E.mode === 'scatter') { const ts0 = S.ev.scatter ?? shot.t0, r = rng(99); for (let i = 0; i < E.n; i++) { const a = r() * 6.283, d0 = E.ring ? E.ring + (r() - .5) * 2.2 : Math.sqrt(r()) * E.r; let x = E.c[0] + Math.cos(a) * d0 * 1.2, z = E.c[2] + Math.sin(a) * d0;
      const fallen = i < (E.fallen || 0); const u = Math.max(0, t - ts0 - r() * 0.3);
      if (fallen) { out.push({ x, z, key: K + '_run1', lie: Math.min(1, u * 4) * (i % 2 ? 1 : -1) }); continue; }
      const ra = a + (r() - .5) * 0.8; x += Math.cos(ra) * u * E.speed * 1.2; z += Math.sin(ra) * u * E.speed; out.push({ x, z, key: K + '_run' + cyc(i, 12), dirx: Math.cos(ra) }); } }
  if (E.mode === 'overtake') { const tr = S.world.truckAt(t), r = rng(E.n * 5); for (let i = 0; i < E.n; i++) { const off = r() * 2.5, zz = E.z[0] + r() * (E.z[1] - E.z[0]); const u = Math.min(1, Math.max(0, (ts - i * 0.12) / Math.max(0.5, shot.dur))); out.push({ x: tr.x + lerp(E.from - off, E.to - off, u), z: zz, key: K + '_run' + cyc(i, 13), dirx: 1 }); } }
  if (E.mode === 'formation') { for (let rr = 0; rr < E.rows; rr++) for (let c = 0; c < E.cols; c++) { const i = rr * E.cols + c; out.push({ x: E.front[0] + (c - (E.cols - 1) / 2) * E.gap + (rr % 2) * 0.3, z: E.front[2] - rr * E.gap * 1.2 + ts * E.speed, key: K + '_run' + ((Math.floor(t * 7) + (c % 2) * 2) % 4), toCam: true }); } }
  return out;
}

// ---------- captions (Tashi v7 layout; groups appear on their first spoken word, matched in order within the line) ----------
function buildCaptions() {   // reference style: 1-2 words at a time, exactly on the word, punctuation kept
  const caps = [];
  for (const ln of S.lines) { const toks = ln.text.split(/\s+/), ws = S.words.filter(w => w.line === ln.id); let k = 0;
    while (k < ws.length) { const a = toks[k] || ws[k].w, b = toks[k + 1], endsA = /[.,!?;:]$/.test(a);
      const two = b && k + 1 < ws.length && !endsA && (a.replace(/\W/g, '').length <= 4 || b.replace(/\W/g, '').length <= 4) && (a + b).length <= 13;
      caps.push({ text: two ? a + ' ' + b : a, t0: ws[k].s, e: ws[k + (two ? 1 : 0)].e }); k += two ? 2 : 1; } }
  caps.sort((x, y) => x.t0 - y.t0); caps.forEach((c, i) => { const nx = i + 1 < caps.length ? caps[i + 1].t0 : S.END + 1; c.end = Math.min(nx, c.e + 0.5); });
  return caps;
}
function drawCaptions(g, t, shot) {
  const cap = S.caps.find(c => t >= c.t0 - 1e-6 && t < c.end); if (!cap) return;
  let size = 76; g.font = `900 ${size}px "Inter Black", "Inter Display Black", sans-serif`; g.letterSpacing = '-1px';
  while (g.measureText(cap.text).width > 900 && size > 44) { size -= 4; g.font = `900 ${size}px "Inter Black", sans-serif`; }
  const w = g.measureText(cap.text).width, x = (W - w) / 2, y = Math.round(H * 0.70);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2;
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.lineWidth = 10; g.strokeStyle = '#0d0d10'; g.strokeText(cap.text, x, y);
  g.shadowColor = 'transparent'; g.fillStyle = '#ffffff'; g.fillText(cap.text, x, y);
}
function drawOverlay(g, t, shot) {   // periscope view + explainer arrows (drawn on top of the picture, under the captions)
  if (shot.scope) { const cx = W / 2, cy = H * 0.42, r = W * 0.47;
    g.save(); g.fillStyle = '#050607'; g.beginPath(); g.rect(0, 0, W, H); g.arc(cx, cy, r, 0, Math.PI * 2, true); g.fill('evenodd');
    const vg = g.createRadialGradient(cx, cy, r * 0.75, cx, cy, r); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = vg; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(10,12,14,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke();
    for (let k = -8; k <= 8; k++) { if (!k) continue; const d = k * r / 9; g.beginPath(); g.moveTo(cx + d, cy - (k % 2 ? 10 : 20)); g.lineTo(cx + d, cy + (k % 2 ? 10 : 20)); g.stroke(); }
    g.strokeStyle = 'rgba(30,32,36,1)'; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); g.restore(); }
  if (shot.arrows && S.world.ships.target) { const tg = S.world.ships.target, u = Math.min(1, Math.max(0, (t - shot.t0 - 0.2) / 0.5));
    const proj = v => { const p = v.clone().project(S.cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
    const c0 = tg.localToWorld(new THREE.Vector3(0, 2.5, 0)), real = tg.localToWorld(new THREE.Vector3(10, 2.5, 0)), guess = tg.localToWorld(new THREE.Vector3(6, 0.2, 6));   /* reads as "heading toward you", clearly off the real course */
    const arrow = (a, b, col, dash, label) => { const [x0, y0] = proj(a), [x1, y1] = proj(b), xe = x0 + (x1 - x0) * u, ye = y0 + (y1 - y0) * u, an = Math.atan2(ye - y0, xe - x0);
      g.save(); g.globalAlpha = u; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 12; g.lineCap = 'round'; g.setLineDash(dash ? [26, 20] : []); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(xe + Math.cos(an) * 26, ye + Math.sin(an) * 26); g.lineTo(xe + Math.cos(an + 2.5) * 34, ye + Math.sin(an + 2.5) * 34); g.lineTo(xe + Math.cos(an - 2.5) * 34, ye + Math.sin(an - 2.5) * 34); g.fill();
      g.font = '900 46px "Inter Black", sans-serif'; g.lineWidth = 8; g.strokeStyle = '#0d0d10'; g.strokeText(label, xe + 20, ye - 24); g.fillText(label, xe + 20, ye - 24); g.restore(); };
    if (shot.arrows.includes('guess')) arrow(c0, guess, '#ff5a4a', true, 'GUESS'); if (shot.arrows.includes('real')) arrow(c0, real, '#ffffff', false, 'REAL'); }
}
function drawLabel(g, t, shot) {
  if (!shot.label) return; const u = Math.min(1, Math.max(0, (t - shot.t0 - 0.2) / 0.2)) * Math.min(1, Math.max(0, (shot.t1 - 0.1 - t) / 0.2)); if (u <= 0) return;
  g.globalAlpha = u; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18; g.shadowOffsetY = 2;
  const Fb = '700 58px "Inter Display"', Fi = 'italic 400 92px "Instrument Serif"', gap = 16; g.font = Fb; g.letterSpacing = '-2.6px'; const wb = g.measureText(shot.label.bold).width; g.font = Fi; g.letterSpacing = '-1px'; const wi = g.measureText(shot.label.italic).width;
  const x = (W - wb - wi - gap) / 2, y = 300; g.font = Fb; g.letterSpacing = '-2.6px'; g.fillText(shot.label.bold, x, y); g.font = Fi; g.letterSpacing = '-1px'; g.fillText(shot.label.italic, x + wb + gap, y); g.globalAlpha = 1; g.shadowBlur = 0;
}

// ---------- light ----------
function applyLight(name, focus) {
  const L = LIGHTS[name]; S.sun.color.set(L.sun); S.sun.intensity = L.sunI; S.hemi.color.set(L.hemiSky); S.hemi.groundColor.set(L.hemiGround); S.hemi.intensity = L.hemiI;
  S.world.sky.uTop.value.set(L.skyTop); S.world.sky.uHor.value.set(L.skyHor); S.world.sky.uSunCol.value.set(L.sunCol); S.world.sky.uSun.value.set(...L.sunDir); if (S.world.sky.uCov) S.world.sky.uCov.value = L.cloud ?? 0.5;
  S.scene.fog.color.set(L.fog); S.scene.fog.near = L.fogN; S.scene.fog.far = L.fogF; S.cardTint.set(L.card); S.grade.uniforms.uWarm.value = L.grade.warm; S.grade.uniforms.uSat.value = L.grade.sat;
  S.world.lampLight.intensity = 0.0;
  for (const l of S.world.lamps || []) l.intensity = (L.lamps || 0) * (l.userData.k || 1); for (const l of S.world.subLights || []) l.intensity = L.red || 0;
  if (S.world.water) { S.world.water.material.uniforms.sunDirection.value.set(...L.sunDir).normalize(); S.world.water.material.uniforms.sunColor.value.set(L.sunCol); S.world.water.visible = WATER_PLACES.includes(S.curPlace); if (L.water != null) S.world.water.material.uniforms.waterColor.value.set(L.water); }
  S.world.stinkK = L.stink || 0;
  if (S.phys) { const night = name === 'night', interior = INTERIORS.includes(S.curPlace);
    S.phys.sky.visible = !night && !interior && !L.dome; if (S.world.skyMesh) S.world.skyMesh.visible = night || !!L.dome;   /* dome: reference-style saturated sky; lighting still comes from the physical sky */
    const env = S.phys.set(name, L.sunDir, L.sky || { turbidity: 6, rayleigh: 1.6, mie: 0.006 });
    S.scene.environment = interior ? S.phys.room : env; S.scene.environmentIntensity = night ? 0.2 : interior ? (L.env ?? 0.45) : 0.5;
    S.hemi.intensity = L.hemiI * (night ? 0.5 : 0.25); S.sun.intensity = L.sunI * (night ? 1.0 : 1.35); S.renderer.toneMappingExposure = (L.exposure ?? 1.0) * (+(new URLSearchParams(location.search).get('exp')) || 1);
    S.scene.fog.near = L.fogN; S.scene.fog.far = L.fogF; }   // realistic: thinner haze
  const d = new THREE.Vector3(...L.sunDir).normalize(), box = 14, texel = (2 * box) / S.sun.shadow.mapSize.x;
  const f = focus.clone(), lm = new THREE.Matrix4().lookAt(new THREE.Vector3(), d.clone().negate(), new THREE.Vector3(0, 1, 0)), inv = lm.clone().invert();
  const ls = f.clone().applyMatrix4(inv); ls.x = Math.round(ls.x / texel) * texel; ls.y = Math.round(ls.y / texel) * texel; f.copy(ls.applyMatrix4(lm));   // fixed, texel-snapped shadow box per shot
  S.sun.target.position.copy(f); S.sun.position.copy(f).addScaledVector(d, 40); const c = S.sun.shadow.camera; c.left = c.bottom = -box; c.right = c.top = box; c.near = 1; c.far = 90; c.updateProjectionMatrix();
}

// ---------- camera ----------
function truckOffset(t, who) { const s = S.world.truckAt(t, who); return new THREE.Vector3(s.x, 0, 0); }
function camAt(shot, t) {
  if (shot.badgeCam && !shot.cam) { const b = S.world.anchors.badge, n = S.world.badgeNormal || new THREE.Vector3(0, 0, 1), side = new THREE.Vector3(n.z, 0, -n.x);   // close-up on the truck door badge
    const p0 = b.clone().addScaledVector(n, 2.1).addScaledVector(side, -0.6).setY(b.y + 0.1), p1 = b.clone().addScaledVector(n, 1.7).addScaledVector(side, 0.35).setY(b.y + 0.05);
    shot.cam = [{ t: 0, pos: p0.toArray(), aim: b.toArray(), lens: 40 }, { t: 1, pos: p1.toArray(), aim: b.toArray(), lens: 42 }]; }
  const u = Math.min(1, Math.max(0, (t - shot.t0) / shot.dur)), e = smoother(u);
  let pos, aim, lens;
  if (shot.orbit) { const O = shot.orbit, a = lerp(O.a[0], O.a[1], shot.move.includes('360') ? u : e); pos = [O.c[0] + Math.cos(a) * O.r, lerp(O.y[0], O.y[1], e), O.c[2] + Math.sin(a) * O.r]; aim = [O.c[0], O.c[1] + 0.1, O.c[2]]; lens = shot.lens; }
  else { const k = shot.cam; pos = lerp3(k[0].pos, k[1].pos, e); aim = lerp3(k[0].aim, k[1].aim, e); lens = lerp(k[0].lens, k[1].lens, e);
    if (shot.move === 'dolly zoom') { const d0 = Math.hypot(...k[0].pos.map((v, i) => v - k[0].aim[i])), d = Math.hypot(...pos.map((v, i) => v - aim[i])); lens = k[0].lens * d / d0; } }
  if (shot.rel) { const o = truckOffset(t, shot.rel); pos = [pos[0] + o.x, pos[1], pos[2]]; aim = [aim[0] + o.x, aim[1], aim[2]]; }
  const cr = 0.012; pos = [pos[0] + Math.sin(t * 0.9) * cr, pos[1] + Math.sin(t * 1.3 + 1) * cr * 0.6, pos[2] + Math.cos(t * 0.7) * cr];   // rest creep
  let roll = 0, yawOff = 0;
  if (shot.hand) { const a = shot.hand; pos = [pos[0] + nz(t, 1) * 0.03 * a, pos[1] + nz(t, 2) * 0.025 * a, pos[2] + nz(t, 3) * 0.02 * a]; aim = [aim[0] + nz(t, 4) * 0.05 * a, aim[1] + nz(t, 5) * 0.04 * a, aim[2]]; roll += nz(t, 6) * 0.012 * a; }
  for (const kt of shot.kickT) { const kf = Math.round((t - kt) * FPS); if (kf >= 0 && kf < 8) { const amp = 0.04 * (1 - kf / 8) * (kf % 2 ? -1 : 1); pos = [pos[0] + amp, pos[1] + amp * 0.6, pos[2]]; roll += amp * 0.25; } }
  // whip pans (v7: only at scene changes, with motion blur): the last 5 frames of the outgoing shot swing out, the first 6 of the incoming swing in
  let blur = 0; const fIn = (t - shot.t0) * FPS, fOut = (shot.t1 - t) * FPS;
  if (shot.whip && fIn < 6) { const k = 1 - fIn / 6; yawOff = -0.9 * k * k; blur = k; }
  if (shot.whipOut && fOut <= 5) { const k = 1 - (fOut - 0.0) / 5; yawOff = 0.9 * k * k; blur = Math.max(blur, k); }
  return { pos, aim, lens, roll, yawOff, blur };
}
function focusPoint(shot) {
  const f = shot.focus; if (!f) return null; if (S.chars[f] && S.chars[f].grp.visible) return S.chars[f].grp.position.clone().setY(S.chars[f].grp.position.y + 1.35);
  if (f === 'emus') { const v = S.emus.filter(c => c.grp.visible); if (!v.length) return null; return v.reduce((a, c) => (a && a.distanceTo(S.cam.position) < c.grp.position.distanceTo(S.cam.position) ? a : c.grp.position.clone().setY(1.2)), null); }
  return S.world.anchors[f] ? S.world.anchors[f].clone() : null;
}
function focusDist(shot, t) {
  const u = (t - shot.t0) / shot.dur;
  if (shot.rack) { const r = shot.rack; let v = r[0].focus; for (let i = 1; i < r.length; i++) if (u >= r[i - 1].t) v = lerp(r[i - 1].focus, r[i].focus, smoother((u - r[i - 1].t) / (r[i].t - r[i - 1].t))); return v; }
  const p = focusPoint(shot); return p ? S.cam.position.distanceTo(p) : 6;
}

// ---------- setup / render ----------
window.setup = async function () {
  S.words = (await (await fetch('../voice/words.json')).json()).words;
  S.lines = await (await fetch('../voice/lines.json')).json(); S.quotes = Object.fromEntries(S.lines.filter(l => l.quote).map(l => [l.id, l.quote])); S.END = S.words[S.words.length - 1].e + PLAN.TAIL_S;
  const idx = await (await fetch('cards/index.json')).json(); S.CARD = idx.CARD; S.idx = idx; S.tex = {};
  S.shots = resolvePlan(); S.caps = buildCaptions();
  S.ev = {}; for (const [k, [c, off]] of Object.entries(PLAN.EVENTS)) S.ev[k] = cue(c) + off;
  for (const sh of S.shots) sh.capHalo = !!sh.dof;
  await document.fonts.load('700 70px "Inter Display"'); await document.fonts.load('900 76px "Inter Black"'); await document.fonts.load('italic 400 126px "Instrument Serif"');
  const R = S.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = REAL ? THREE.ACESFilmicToneMapping : THREE.NeutralToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
  document.getElementById('gl').appendChild(R.domElement);
  const scene = S.scene = new THREE.Scene(); scene.fog = new THREE.Fog('#f0c995', 22, 140);
  S.cam = new THREE.PerspectiveCamera(50, W / H, 0.1, 900);   // tighter depth range: fewer z-fights
  S.sun = new THREE.DirectionalLight('#fff', 2.5); S.sun.castShadow = true; S.sun.shadow.mapSize.set(REAL ? 4096 : 2048, REAL ? 4096 : 2048); S.sun.shadow.bias = -0.0003; S.sun.shadow.normalBias = 0.02; scene.add(S.sun, S.sun.target);
  S.hemi = new THREE.HemisphereLight('#fff', '#888', 1); scene.add(S.hemi);
  S.world = buildWorld(scene);
  if (REAL) {   // characters stay flat 2D cards (made below); the world becomes realistic 3D
    scene.traverse(o => { if (o.name === 'mesa') rockify(o); });
    foliage(scene);
    
    realify(scene);
    S.phys = physicalSky(R, scene); S.world.skyMesh = scene.getObjectByName('sky');
  }
  S.blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  S.cardTint = new THREE.Color('#fff');
  S.chars = {}; for (const [who, hM] of Object.entries(PLAN.CAST)) S.chars[who] = makeCard(who, hM, idx.metrics[who].px);
  S.emus = [...Array(0)].map((_, i) => makeCard('herd' + i, PLAN.HERD.h * (1 + (i % 3) * 0.05), PLAN.HERD.px));
  for (const k of Object.keys(idx.states)) await loadCard(k);
  // bronze statue made from two character drawings (soldier + bear), lit like real metal; stands on the world's plinth
  for (const st of PLAN.STATUES || []) { const t = await loadCard(st.key), src = t.image, c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0);
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) { const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255, k = 0.35 + l * 0.75; d[i] = 150 * k; d[i + 1] = 110 * k; d[i + 2] = 62 * k; } g.putImageData(im, 0, 0);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const mpp = st.h / (st.px || S.idx.metrics[st.who].px), w = S.CARD.W * mpp, h = S.CARD.H * mpp;
    const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, S.CARD.GY * mpp - h / 2, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.85, roughness: 0.38 })); m.castShadow = true; m.name = 'bronze_statue';
    m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }); m.position.set(...st.pos); m.rotation.y = st.ry || 0; scene.add(m); }
  const C = S.composer = new EffectComposer(R); C.setPixelRatio(1); C.setSize(W, H);
  C.addPass(new RenderPass(scene, S.cam));
  if (REAL && !location.search.includes('noao')) { const ao = new GTAOPass(scene, S.cam, W, H); ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = 0.85; ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.2, thickness: 1.0, scale: 1.0 }); C.addPass(ao); S.ao = ao;
    // the occlusion pass must not see the character cards: it ignores their transparency, so it would darken a box around each one.
    // Cards stay in the picture and keep their own contact shadow; environment AO and sun shadows are unchanged.
    const aoRender = ao.render.bind(ao); ao.render = (...args) => { const cards = [...Object.values(S.chars), ...S.emus].map(c => [c.grp, c.grp.visible]); scene.traverse(o => { if (o.isSprite) cards.push([o, o.visible]); });   /* sprites (smoke) too: AO sees them as solid squares */ cards.forEach(([g]) => (g.visible = false)); try { aoRender(...args); } finally { cards.forEach(([g, v]) => (g.visible = v)); } }; }
  S.bokeh = new BokehPass(scene, S.cam, { focus: 5, aperture: 0.004, maxblur: 0.012 }); C.addPass(S.bokeh);
  C.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.32, 0.55, 0.92));
  C.addPass(new OutputPass());
  S.whipBlur = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uAmt: { value: 0 } }, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uAmt; varying vec2 vUv; void main(){ if (uAmt < 0.001) { gl_FragColor = texture2D(tDiffuse, vUv); return; } vec4 c = vec4(0.0); for (int i = -12; i <= 12; i++) c += texture2D(tDiffuse, vUv + vec2(float(i) / 12.0 * uAmt * 0.09, 0.0)); gl_FragColor = c / 25.0; }` });
  C.addPass(S.whipBlur);
  S.grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uWarm: { value: 0.05 }, uSat: { value: 1.0 }, uSeed: { value: 0 }, uAspect: { value: W / H } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uWarm, uSat, uSeed, uAspect; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uSeed) * 43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, uSat); c += vec3(uWarm, uWarm*.35, -uWarm*.6) * (1.0 - l) * .6;
        c = c * 1.06 - 0.025; vec2 q = vUv - .5; q.x *= uAspect; c *= 1.0 - smoothstep(.5, 1.1, length(q)) * .2; c += (h(vUv * 1000.0) - .5) * .014; gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }` });
  C.addPass(S.grade);
  S.out = document.getElementById('out'); S.out.width = W; S.out.height = H; S.g = S.out.getContext('2d');
  return { shots: S.shots.map(s => ({ id: s.id, move: s.move, place: s.place, t0: +s.t0.toFixed(3), t1: +s.t1.toFixed(3), dur: +s.dur.toFixed(3), whip: !!s.whip })), frames: Math.round(S.END * FPS), end: S.END, caps: S.caps };
};

async function setupShot(shot, t, f) {
  S.world.setPlace(shot.place, shot, t, S.ev); for (const u of S.world.update) u(t, S.ev);
  // characters: visible only if the shot has an act for them; the latest act at or before t wins
  for (const [who, c] of Object.entries(S.chars)) {
    const acts = shot.acts.filter(a => a.who === who); if (!acts.length) { c.grp.visible = false; continue; }
    const act = [...acts].reverse().find(a => t >= a.t - 1e-6) || acts[0]; let key = act.state;
    if (act.cycle) key = act.cycle[Math.floor(Math.max(0, t - act.t) * (act.rate || 8)) % act.cycle.length];   // walk / choke cycles
    const line = Object.keys(PLAN.SPEAKERS).find(l => PLAN.SPEAKERS[l] === who && S.idx.states[key + '@rest'] && visemeAt(l, t)); if (line) key += '@' + visemeAt(line, t);
    else if (S.idx.states[key + '@blink'] && blinkAt(who, t)) key += '@blink';
    await setCard(c, key); c.grp.visible = true;
    const p = new THREE.Vector3(...act.pos); c.move = null; if (act.to) { const u = smoother((t - act.t) / Math.max(0.1, shot.t1 - act.t)); p.lerp(new THREE.Vector3(...act.to), u); /* eased like the camera keys, so a tracked walker stays framed */ c.move = new THREE.Vector3(...act.to).sub(new THREE.Vector3(...act.pos)); }
    if (act.attach) { const tr = act.attach === 'truck' ? S.world.truck : S.world[act.attach]; tr.updateMatrixWorld(); p.applyMatrix4(tr.matrixWorld); } c.grp.position.copy(p);
    const since = (t - act.t) * FPS, pop = since >= 0 && since < 5 && act.t > shot.t0 + 0.01 ? 1 + 0.07 * Math.sin(Math.PI * since / 5) : 1; c.mesh.scale.set(pop, 1 + (pop - 1) * 0.6, 1); c.act = act;
  }
  // emus
  const lay = emuLayout(shot, t); for (let i = 0; i < S.emus.length; i++) { const c = S.emus[i], e = lay[i]; if (!e) { c.grp.visible = false; continue; } c.grp.visible = true; c.grp.position.set(e.x, 0, e.z); await setCard(c, e.key); c.lay = e; }
  // camera
  const cm = camAt(shot, t); S.cam.position.set(...cm.pos); S.cam.up.set(0, 1, 0); S.cam.lookAt(...cm.aim); if (cm.yawOff) S.cam.rotateY(cm.yawOff); if (cm.roll) S.cam.rotateZ(cm.roll); S.cam.fov = lensFov(cm.lens); S.cam.updateProjectionMatrix(); S.cam.updateMatrixWorld();
  const right = new THREE.Vector3().setFromMatrixColumn(S.cam.matrixWorld, 0);
  for (const c of [...Object.values(S.chars), ...S.emus]) { if (!c.grp.visible) continue; c.mesh.rotation.set(0, yawTo(c.grp.position, S.cam.position), 0); c.mesh.material.color.copy(S.cardTint); if (REAL) c.mesh.material.color.multiplyScalar(0.88); }   // REAL: keep card whites just under the bloom threshold (no glow halo on faces)
  for (const c of Object.values(S.chars)) if (c.grp.visible && c.move && c.move.dot(right) < 0) c.mesh.scale.x *= -1;   // walkers face the way they go (the card art faces screen-right)
  for (const c of S.emus) { if (!c.grp.visible) continue; const e = c.lay; const sx = e.toCam || e.still ? 1 : (new THREE.Vector3(e.dirx ?? 1, 0, 0).dot(right) >= 0 ? 1 : -1); c.mesh.scale.set(sx, 1, 1); c.mesh.rotation.z = e.lie ? e.lie * 1.45 : 0; }
  S.curPlace = shot.place; const fp = focusPoint(shot) || new THREE.Vector3(...ZONES[shot.place]); applyLight(shot.light, fp.clone().setY(0));
  const fd = focusDist(shot, t); S.bokeh.uniforms.focus.value = fd; S.bokeh.uniforms.aperture.value = shot.dof === 'macro' ? 0.008 : shot.rack ? 0.0045 : 0.0018; S.bokeh.uniforms.maxblur.value = shot.dof === 'macro' ? 0.012 : 0.007;   /* 16:9 long form: gentler depth of field */
  S.whipBlur.uniforms.uAmt.value = cm.blur; S.grade.uniforms.uSeed.value = (f * 7.13) % 100;
}
const DISS = 0.26;   // reference: 0.2-0.3 s dissolves between shots
window.renderFrame = async function (f, { png = true, dry = false, caps = true } = {}) {
  const t = f / FPS, shot = shotAt(t), i = S.shots.indexOf(shot);
  let other = null, mix = 1;   // dissolve window centred on each cut: [t0 - DISS/2, t0 + DISS/2]
  if (i > 0 && t < shot.t0 + DISS / 2) { other = S.shots[i - 1]; mix = 0.5 + (t - shot.t0) / DISS; }
  else if (i + 1 < S.shots.length && t > shot.t1 - DISS / 2) { other = S.shots[i + 1]; mix = 0.5 - (shot.t1 - t) / DISS; mix = 1 - mix; }
  if (dry || !other) { await setupShot(shot, t, f); if (dry) return null; S.composer.render(); const g = S.g; g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.drawImage(S.renderer.domElement, 0, 0); drawOverlay(g, t, shot); }
  else { const a = mix, cur = shot, g = S.g; await setupShot(other, t, f); S.composer.render(); g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.drawImage(S.renderer.domElement, 0, 0); drawOverlay(g, t, other);
    await setupShot(cur, t, f); S.composer.render(); g.globalAlpha = Math.min(1, Math.max(0, a * a * (3 - 2 * a))); g.drawImage(S.renderer.domElement, 0, 0); drawOverlay(g, t, cur); g.globalAlpha = 1; await setupShot(shot, t, f); }
  if (caps) drawCaptions(S.g, t, shot);
  return png ? S.out.toDataURL('image/png') : null;
};


// ---------- probe for the gates ----------
window.probe = function (f) {
  const t = f / FPS, shot = shotAt(t), out = { f, t, shot: shot.id, move: shot.move, heads: [], subjects: {}, states: {} };
  const proj = v => { const p = v.clone().project(S.cam); return { x: (p.x + 1) / 2, y: (1 - p.y) / 2, inFront: p.z < 1 }; };
  const inView = v => { const p = proj(v); return p.inFront && p.x > 0.02 && p.x < 0.98 && p.y > 0.02 && p.y < 0.98; };
  const right = new THREE.Vector3().setFromMatrixColumn(S.cam.matrixWorld, 0), up = new THREE.Vector3(0, 1, 0);
  for (const [who, c] of Object.entries(S.chars)) { out.states[who] = c.grp.visible ? c.state : null; if (!c.grp.visible) { out.subjects[who] = false; continue; }
    const m = S.idx.metrics[who], loc = new THREE.Vector3(0, (S.CARD.GY - m.hy) * c.mpp, 0), w = c.mesh.localToWorld(loc.clone()), r = m.headPx / 2 * c.mpp, p = proj(w);
    if (p.inFront) out.heads.push({ who, x: +p.x.toFixed(4), y: +p.y.toFixed(4), w: +(2 * Math.abs(proj(w.clone().addScaledVector(right, r)).x - p.x)).toFixed(4), top: +proj(w.clone().addScaledVector(up, r)).y.toFixed(4) });
    out.subjects[who] = inView(c.grp.position.clone().setY(c.grp.position.y + 1.0)) || inView(w); }
  out.subjects.emus = S.emus.some(c => c.grp.visible && inView(c.grp.position.clone().setY(1.0)));
  for (const k of Object.keys(S.world.anchors)) out.subjects[k] = inView(S.world.anchors[k]);
  out.cam = { pos: S.cam.position.toArray().map(v => +v.toFixed(4)), q: S.cam.quaternion.toArray(), fov: S.cam.fov, focus: S.bokeh.uniforms.focus.value, blur: S.whipBlur.uniforms.uAmt.value };
  return out;
};
window.camSpeed = function (a, b) {
  const ca = new THREE.PerspectiveCamera(a.fov, W / H, 0.05, 900), cb = new THREE.PerspectiveCamera(b.fov, W / H, 0.05, 900);
  ca.position.fromArray(a.pos); ca.quaternion.fromArray(a.q); ca.updateMatrixWorld(); cb.position.fromArray(b.pos); cb.quaternion.fromArray(b.q); cb.updateMatrixWorld(); ca.updateProjectionMatrix(); cb.updateProjectionMatrix();
  const d = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const ndc = new THREE.Vector3(-0.6 + i * 0.6, -0.6 + j * 0.6, 0.5).unproject(ca); const dir = ndc.sub(ca.position).normalize(); const w = ca.position.clone().addScaledVector(dir, Math.max(1, a.focus));
    const p0 = w.clone().project(ca), p1 = w.clone().project(cb); d.push(Math.hypot((p1.x - p0.x) * 360, (p1.y - p0.y) * 640)); }
  d.sort((x, y) => x - y); return d[4];
};

window.debugState = function () {   // light + card state, for QC debugging
  const v = o => o.toArray().map(x => +x.toFixed(3));
  return { sunPos: v(S.sun.position), sunTgt: v(S.sun.target.position), sunI: S.sun.intensity, cam: v(S.cam.position), fov: +S.cam.fov.toFixed(3), focus: +S.bokeh.uniforms.focus.value.toFixed(3),
    chars: Object.fromEntries(Object.entries(S.chars).filter(([k, c]) => c.grp.visible).map(([k, c]) => [k, { st: c.state, rotY: +c.mesh.rotation.y.toFixed(4), pos: v(c.grp.position) }])) };
};
