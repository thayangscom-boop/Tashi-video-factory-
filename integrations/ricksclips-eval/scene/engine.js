// Tashi T. Films x RicksClips test engine: plays scene/shots.mjs frame by frame, deterministically.
//  - picture: Tashi v7 look (toon sets, fading ink, DOF, bloom, neutral tone map, film grade, fixed snapped shadow box)
//  - characters: RicksClips vector2d cards (baked SVG), billboarded about the vertical axis, feet on the ground, contact shadow
//  - camera: keyed per shot with smootherstep travel + rest creep + impact kick (RicksClips film_plan.py bake), lens in mm
//  - captions: Tashi v7 two-line layout, no background
//  - probe: per-frame head/subject projection for the quality gates (RicksClips gate ideas, Tashi v7 caption zone)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, LIGHTS, rng } from './world.js';
import * as PLAN from './shots.mjs';

const { FPS, W, H } = PLAN;
const S = {};   // engine state

// ---------- timing ----------
function cue(c) {   // [word, nth, line] -> seconds
  const [w, n = 0, line] = c; const hits = S.words.filter(x => x.w.toLowerCase() === w.toLowerCase() && (!line || x.line === line));
  if (!hits[n]) throw new Error('cue not found: ' + c.join(' ')); return hits[n].s;
}
const smoother = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };   // smootherstep (RicksClips bake)
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const lensFov = mm => { const hf = 2 * Math.atan(12 / mm); return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hf / 2) * H / W)); };   // 24 mm sensor width, vertical frame

function resolvePlan() {
  const shots = PLAN.SHOTS.map(s => ({ ...s, t0: cue(s.from) }));
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : PLAN.END_S; s.dur = s.t1 - s.t0;
    s.acts = (s.acts || []).map(a => ({ ...a, t: Array.isArray(a.at) ? cue(a.at) : s.t0 + a.at })).sort((a, b) => a.t - b.t);
    if (s.kick) s.kickT = cue(s.kick); });
  return shots;
}
const shotAt = t => { let s = S.shots[0]; for (const x of S.shots) if (t >= x.t0 - 1e-6) s = x; return s; };

// ---------- cards ----------
async function loadCard(key, scale = 1.5) {
  if (S.tex[key]) return S.tex[key];
  const svg = await (await fetch('cards/' + key + '.svg')).text(), img = new Image();
  img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))); await img.decode();
  const c = document.createElement('canvas'); c.width = S.CARD.W * scale; c.height = S.CARD.H * scale; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return (S.tex[key] = t);
}
function makeCard(name, heightM, px, headPx) {
  const mpp = heightM / px, w = S.CARD.W * mpp, h = S.CARD.H * mpp;
  const g = new THREE.PlaneGeometry(w, h); g.translate(0, S.CARD.GY * mpp - h / 2, 0);          // feet (card ground line) at y = 0
  const mat = new THREE.MeshBasicMaterial({ transparent: false, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: true });
  const mesh = new THREE.Mesh(g, mat); mesh.name = name; mesh.castShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.55, w * 0.22), new THREE.MeshBasicMaterial({ map: S.blobTex, transparent: true, depthWrite: false, color: '#000', opacity: 0.45 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; shadow.renderOrder = 1;
  const grp = new THREE.Group(); grp.add(mesh, shadow); grp.name = name; S.scene.add(grp);
  return { grp, mesh, shadow, mpp, headPx, heightM, state: null };
}
async function setCard(c, key) { if (c.state === key) return; const t = await loadCard(key); c.mesh.material.map = t; c.mesh.customDepthMaterial.map = t; c.mesh.material.needsUpdate = c.mesh.customDepthMaterial.needsUpdate = true; c.state = key; }
function faceCam(c) { const p = c.grp.position, q = S.cam.position; c.mesh.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); }

// ---------- emus: strut in the paddock, then charge through the fence gap behind the Major ----------
const CHARGE_T = () => S.chargeT;
function emuAt(e, i, t) {
  const r = rng(i + 11); r();
  const tc = t - CHARGE_T() - i * 0.09;
  if (tc < 0) {   // strut: slow loops, phase per bird; run phase advances with the stride
    const a = t * (0.35 + 0.1 * (i % 3)) + e.seed;
    return { x: e.x0 + Math.cos(a) * 0.9, z: e.z0 + Math.sin(a * 0.7) * 0.6, run: Math.floor(t * 6 + i) % 4, face: (Math.floor(t * 3 + i * 1.3) % 9 === 0) ? 'blink' : 'smug', moving: true };
  }
  return { x: 10.5 - tc * 8.2 + (i % 3) * 0.7, z: -4.3 - (i % 3) * 0.75 - Math.floor(i / 3) * 0.25, run: Math.floor(t * 12 + i) % 4, face: 'smug', moving: true };
}

// ---------- captions (Tashi v7 layout) ----------
function parseMarkup(m) { const [l1, l2] = m.split('|').map(x => x.trim()); const acc = (l2.match(/\*(.+?)\*/) || [])[1] || ''; return { l1, bold: l2.replace(/\*.+?\*/, '').trim(), acc }; }
function firstWordTime(text, line, after = 0) { const w0 = text.split(/\s+/)[0].replace(/[^\w']/g, '').toLowerCase(); const hit = S.words.find(x => x.w.toLowerCase() === w0 && (x.line === line) && x.s >= after - 1e-3); return hit ? hit.s : null; }
function buildCaptions() {
  return PLAN.CAPTIONS.map((c, i) => { const p = parseMarkup(c.markup); const lines = [c.line, c.also || c.line];
    const g1 = firstWordTime(p.l1, lines[0]); const g2 = firstWordTime(p.bold, lines[1]) ?? firstWordTime(p.bold, lines[0]); const g3 = firstWordTime(p.acc, lines[1], g2 || 0) ?? firstWordTime(p.acc, lines[0], g2 || 0);
    return { ...p, t: [g1, g2, g3] }; }).map((c, i, a) => ({ ...c, end: i + 1 < a.length ? a[i + 1].t[0] : PLAN.END_S + 1 }));
}
function drawCaptions(g, t, shot) {
  const cap = S.caps.find(c => t >= c.t[0] - 1e-6 && t < c.end); if (!cap) return;
  const rise = t0 => { const u = Math.min(1, Math.max(0, (t - t0) / 0.13)); return { a: u, dy: (1 - (1 - (1 - u) ** 3)) * 22 }; };
  const dark = shot.capDark;
  const style = (k) => { g.fillStyle = dark ? '#111' : '#fff'; g.shadowColor = dark ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.62)'; g.shadowBlur = dark ? 22 : shot.capHalo ? 30 : 20; if (shot.capHalo && !dark) g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowOffsetY = dark ? 0 : 3; };
  const seg = (txt, font, ls, x, y, t0) => { if (t0 == null || t < t0) return; const r = rise(t0); g.globalAlpha = r.a; g.font = font; g.letterSpacing = ls; style(); g.fillText(txt, x, y + r.dy); style(); g.globalAlpha = 1; };
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const F1 = '700 70px "Inter Display"', F2 = '700 82px "Inter Display"', F3 = 'italic 400 126px "Instrument Serif"';
  const meas = (txt, font, ls) => { g.font = font; g.letterSpacing = ls; return g.measureText(txt).width; };
  const w1 = meas(cap.l1, F1, (-0.048 * 70) + 'px'); seg(cap.l1, F1, (-0.048 * 70) + 'px', (W - w1) / 2, 1470 - 113, cap.t[0]);
  const wb = cap.bold ? meas(cap.bold + ' ', F2, (-0.05 * 82) + 'px') : 0, wa = meas(cap.acc, F3, (-0.012 * 126) + 'px'), x0 = (W - wb - wa) / 2;
  if (cap.bold) seg(cap.bold + ' ', F2, (-0.05 * 82) + 'px', x0, 1470, cap.t[1]);
  seg(cap.acc, F3, (-0.012 * 126) + 'px', x0 + wb, 1470, cap.t[2]);
}
function drawLabel(g, t, shot) {
  if (!shot.label) return; const u = Math.min(1, Math.max(0, (t - shot.t0 - 0.25) / 0.2)) * Math.min(1, Math.max(0, (shot.t1 - 0.15 - t) / 0.2)); if (u <= 0) return;
  g.globalAlpha = u; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18; g.shadowOffsetY = 2;
  const Fb = '700 58px "Inter Display"', Fi = 'italic 400 92px "Instrument Serif"'; g.font = Fb; g.letterSpacing = '-2.6px'; const wb = g.measureText(shot.label.bold + ' ').width; g.font = Fi; g.letterSpacing = '-1px'; const wi = g.measureText(shot.label.italic).width;
  const gap = 16, x = (W - wb - wi - gap) / 2, y = 300; g.font = Fb; g.letterSpacing = '-2.6px'; g.fillText(shot.label.bold + ' ', x, y); g.font = Fi; g.letterSpacing = '-1px'; g.fillText(shot.label.italic, x + wb + gap, y); g.globalAlpha = 1; g.shadowBlur = 0;
}

// ---------- light ----------
function applyLight(name, focus) {
  const L = LIGHTS[name]; S.sun.color.set(L.sun); S.sun.intensity = L.sunI; S.hemi.color.set(L.hemiSky); S.hemi.groundColor.set(L.hemiGround); S.hemi.intensity = L.hemiI;
  S.world.sky.uTop.value.set(L.skyTop); S.world.sky.uHor.value.set(L.skyHor); S.world.sky.uSunCol.value.set(L.sunCol); S.world.sky.uSun.value.set(...L.sunDir);
  S.scene.fog.color.set(L.fog); S.scene.fog.near = L.fogN; S.scene.fog.far = L.fogF; S.cardTint.set(L.card); S.grade.uniforms.uWarm.value = L.grade.warm; S.grade.uniforms.uSat.value = L.grade.sat;
  // fixed shadow box per shot, snapped to shadow-map texels (v7: no shimmering shadows)
  const d = new THREE.Vector3(...L.sunDir).normalize(), box = 14, texel = (2 * box) / S.sun.shadow.mapSize.x;
  const f = focus.clone(); const lm = new THREE.Matrix4().lookAt(new THREE.Vector3(), d.clone().negate(), new THREE.Vector3(0, 1, 0)), inv = lm.clone().invert();
  const ls = f.clone().applyMatrix4(inv); ls.x = Math.round(ls.x / texel) * texel; ls.y = Math.round(ls.y / texel) * texel; f.copy(ls.applyMatrix4(lm));
  S.sun.target.position.copy(f); S.sun.position.copy(f).addScaledVector(d, 40); const c = S.sun.shadow.camera; c.left = c.bottom = -box; c.right = c.top = box; c.near = 1; c.far = 90; c.updateProjectionMatrix();
}

// ---------- camera ----------
function camAt(shot, t) {
  const u = (t - shot.t0) / shot.dur, k = shot.cam, e = smoother(u);
  let pos = lerp3(k[0].pos, k[1].pos, e), aim = lerp3(k[0].aim, k[1].aim, e), lens = lerp(k[0].lens, k[1].lens, e);
  if (shot.move === 'dolly zoom') { const d0 = Math.hypot(...k[0].pos.map((v, i) => v - k[0].aim[i])), d = Math.hypot(...pos.map((v, i) => v - aim[i])); lens = k[0].lens * d / d0; }   // subject size locked, background stretches
  if (shot.move === 'low-angle orbit') { const c = k[0].aim, r0 = Math.hypot(k[0].pos[0] - c[0], k[0].pos[2] - c[2]), a0 = Math.atan2(k[0].pos[2] - c[2], k[0].pos[0] - c[0]), a1 = Math.atan2(k[1].pos[2] - c[2], k[1].pos[0] - c[0]), a = lerp(a0, a1, e); pos = [c[0] + Math.cos(a) * r0, pos[1], c[2] + Math.sin(a) * r0]; }
  // rest creep (RicksClips "drift"): the camera never fully stops, 1-2 cm, deterministic
  const cr = 0.012; pos = [pos[0] + Math.sin(t * 0.9) * cr, pos[1] + Math.sin(t * 1.3 + 1) * cr * 0.6, pos[2] + Math.cos(t * 0.7) * cr];
  // impact kick (RicksClips bake): flips sign every frame, gone in 8 frames
  let roll = 0; if (shot.kickT != null) { const kf = Math.round((t - shot.kickT) * FPS); if (kf >= 0 && kf < 8) { const amp = 0.045 * (1 - kf / 8) * (kf % 2 ? -1 : 1); pos = [pos[0] + amp, pos[1] + amp * 0.6, pos[2]]; roll = amp * 0.25; } }
  return { pos, aim, lens, roll };
}
function focusDist(shot, t) {
  const u = (t - shot.t0) / shot.dur;
  if (shot.rack) { const r = shot.rack; let v = r[0].focus; for (let i = 1; i < r.length; i++) if (u >= r[i - 1].t) v = lerp(r[i - 1].focus, r[i].focus, smoother((u - r[i - 1].t) / (r[i].t - r[i - 1].t))); return v; }
  const tgt = shot.focus === 'gun' ? S.world.anchors.gun : shot.focus === 'crates' ? S.world.anchors.crates : S.major.grp.position.clone().setY(1.3);
  return S.cam.position.distanceTo(tgt);
}

// ---------- setup / render ----------
window.setup = async function () {
  S.words = (await (await fetch('../voice/words.json')).json()).words;
  const idx = await (await fetch('cards/index.json')).json(); S.CARD = idx.CARD; S.idx = idx; S.tex = {};
  S.shots = resolvePlan(); S.caps = buildCaptions(); S.chargeT = cue(['The', 0, 'p4']) - 1.0;   // gate fix: the herd must be in frame when "The emus" is spoken
  for (const sh of S.shots) { sh.capDark = false; sh.capHalo = sh.id === 's4'; }   // all shots: white captions over the lower picture (wheat/ground is mid-dark under the zone); kept per shot like v7
  await document.fonts.load('700 70px "Inter Display"'); await document.fonts.load('italic 400 126px "Instrument Serif"');

  const R = S.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = THREE.SRGBColorSpace;
  document.getElementById('gl').appendChild(R.domElement);
  const scene = S.scene = new THREE.Scene(); scene.fog = new THREE.Fog('#f0c995', 22, 140);
  S.cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 900);
  S.sun = new THREE.DirectionalLight('#fff', 2.5); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048); S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.02; scene.add(S.sun, S.sun.target);
  S.hemi = new THREE.HemisphereLight('#fff', '#888', 1); scene.add(S.hemi);
  S.world = buildWorld(scene);
  S.blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  S.cardTint = new THREE.Color('#fff');
  S.major = makeCard('major', 1.72, idx.major.px, idx.major.headPx);
  S.emus = PLAN.EMUS.map((e, i) => makeCard(e.id, e.h, 936, 100));
  for (const k of Object.keys(idx.states)) await loadCard(k);

  const C = S.composer = new EffectComposer(R); C.setPixelRatio(1); C.setSize(W, H);
  C.addPass(new RenderPass(scene, S.cam));
  S.bokeh = new BokehPass(scene, S.cam, { focus: 5, aperture: 0.004, maxblur: 0.012 }); C.addPass(S.bokeh);
  S.bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.32, 0.55, 0.92); C.addPass(S.bloom);
  C.addPass(new OutputPass());
  S.grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uWarm: { value: 0.05 }, uSat: { value: 1.05 }, uSeed: { value: 0 }, uAspect: { value: W / H } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uWarm, uSat, uSeed, uAspect; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uSeed) * 43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(.299,.587,.114));
        c = mix(vec3(l), c, uSat); c += vec3(uWarm, uWarm*.35, -uWarm*.6) * (1.0 - l) * .6;           // warm the shadows a touch
        c = c * 1.03 - 0.012;                                                                        // gentle contrast, lifted blacks kept soft
        vec2 q = vUv - .5; q.x *= uAspect; c *= 1.0 - smoothstep(.45, 1.05, length(q)) * .28;         // vignette
        c += (h(vUv * 1000.0) - .5) * .014;                                                          // fine film grain
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }` });
  C.addPass(S.grade);
  S.out = document.getElementById('out'); S.out.width = W; S.out.height = H; S.g = S.out.getContext('2d');
  return { shots: S.shots.map(s => ({ id: s.id, move: s.move, t0: +s.t0.toFixed(3), t1: +s.t1.toFixed(3), dur: +s.dur.toFixed(3) })), frames: Math.round(PLAN.END_S * FPS), caps: S.caps };
};

window.renderFrame = async function (f, { png = true } = {}) {
  const t = f / FPS, shot = shotAt(t);
  // acts: the last act at or before t in this shot (RicksClips performance bake, simplified)
  const act = [...shot.acts].reverse().find(a => t >= a.t - 1e-6) || shot.acts[0];
  if (act) { await setCard(S.major, act.state); S.major.grp.position.set(...(act.pos || [0, 0, 0])); S.major.grp.visible = true; } else S.major.grp.visible = shot.id !== 's4';
  // head pop on a state change (RicksClips CB rule: 5-frame +7 % pop on a face change)
  const since = act ? (t - act.t) * FPS : 99; const pop = since >= 0 && since < 5 ? 1 + 0.07 * Math.sin(Math.PI * since / 5) : 1; S.major.mesh.scale.set(pop, 1 + (pop - 1) * 0.6, 1);
  // emus
  for (let i = 0; i < S.emus.length; i++) { const e = emuAt(PLAN.EMUS[i], i, t); const c = S.emus[i]; c.grp.position.set(e.x, 0, e.z); await setCard(c, e.face === 'blink' && !(t > S.chargeT) ? 'emu_blink' : 'emu_run' + e.run); }
  // camera
  const cm = camAt(shot, t); S.cam.position.set(...cm.pos); S.cam.up.set(Math.sin(cm.roll), Math.cos(cm.roll), 0); S.cam.lookAt(...cm.aim); S.cam.fov = lensFov(cm.lens); S.cam.updateProjectionMatrix();
  for (const c of [S.major, ...S.emus]) { faceCam(c); c.mesh.material.color.copy(S.cardTint); }
  // emus face the way they run: the card art faces screen-right; mirror when running screen-left
  const right = new THREE.Vector3().setFromMatrixColumn(S.cam.matrixWorld, 0);
  for (let i = 0; i < S.emus.length; i++) { const c = S.emus[i], charging = t > S.chargeT + i * 0.09, a = t * (0.35 + 0.1 * (i % 3)) + PLAN.EMUS[i].seed;
    const runDir = charging ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(-Math.sin(a), 0, Math.cos(a * 0.7) * 0.7 * 0.6 / 0.9); c.mesh.scale.x = runDir.dot(right) >= 0 ? 1 : -1; }
  applyLight(shot.light, shot.focus === 'gun' ? S.world.anchors.gun : shot.focus === 'crates' ? S.world.anchors.crates : new THREE.Vector3(1, 0, -2));
  for (const u of S.world.update) u(t);
  // depth of field: macro = shallow; rack focus keyed; others focus on the subject
  const fd = focusDist(shot, t); S.bokeh.uniforms.focus.value = fd; S.bokeh.uniforms.aperture.value = shot.dof === 'macro' ? 0.012 : shot.rack ? 0.006 : 0.0028; S.bokeh.uniforms.maxblur.value = shot.dof === 'macro' ? 0.016 : 0.011;
  S.grade.uniforms.uSeed.value = (f * 7.13) % 100;
  S.composer.render();
  const g = S.g; g.clearRect(0, 0, W, H); g.drawImage(S.renderer.domElement, 0, 0); drawLabel(g, t, shot); drawCaptions(g, t, shot);
  return png ? S.out.toDataURL('image/png') : null;
};

// ---------- probe for the gates: where are heads and subjects on screen this frame ----------
window.probe = function (f) {
  const t = f / FPS, shot = shotAt(t), out = { f, t, shot: shot.id, move: shot.move, heads: [], subjects: {}, majorState: S.major.state };
  const proj = v => { const p = v.clone().project(S.cam); return { x: (p.x + 1) / 2, y: (1 - p.y) / 2, z: p.z, inFront: p.z < 1 }; };
  const head = (c, name, hxPx, hyPx, rPx) => { if (!c.grp.visible) return; const loc = new THREE.Vector3((hxPx - S.CARD.CX) * c.mpp * c.mesh.scale.x, (S.CARD.GY - hyPx) * c.mpp, 0.0);
    const w = c.mesh.localToWorld(loc.clone()), right = new THREE.Vector3().setFromMatrixColumn(S.cam.matrixWorld, 0), up = new THREE.Vector3(0, 1, 0);
    const p = proj(w), pr = proj(w.clone().addScaledVector(right, rPx * c.mpp)), pu = proj(w.clone().addScaledVector(up, rPx * c.mpp)), pd = proj(w.clone().addScaledVector(up, -rPx * c.mpp));
    const rx = Math.abs(pr.x - p.x); if (!p.inFront) return; out.heads.push({ who: name, x: +p.x.toFixed(4), y: +p.y.toFixed(4), w: +(2 * rx).toFixed(4), top: +pu.y.toFixed(4), bot: +pd.y.toFixed(4) }); };
  head(S.major, 'major', S.CARD.CX, S.idx.major.hy, S.idx.major.headPx / 2);
  S.emus.forEach((c, i) => head(c, 'emu' + i, 560, 550, 50));
  const inView = v => { const p = proj(v); return p.inFront && p.x > 0.02 && p.x < 0.98 && p.y > 0.02 && p.y < 0.98; };
  out.subjects.major = S.major.grp.visible && inView(S.major.grp.position.clone().setY(1.2));
  out.subjects.gun = inView(S.world.anchors.gun); out.subjects.crates = inView(S.world.anchors.crates);
  out.subjects.emus = S.emus.some(c => inView(c.grp.position.clone().setY(1.2)));
  // image speed: static points on the focus plane of the previous camera, re-projected (px/f at 720 x 1280, RicksClips measuring size)
  const cur = S.cam.clone(); out.cam = { pos: cur.position.toArray().map(v => +v.toFixed(4)), q: cur.quaternion.toArray(), fov: cur.fov, focus: S.bokeh.uniforms.focus.value };
  return out;
};
window.camSpeed = function (a, b) {   // a, b = probe().cam of consecutive frames -> median px/f
  const ca = new THREE.PerspectiveCamera(a.fov, W / H, 0.05, 900), cb = new THREE.PerspectiveCamera(b.fov, W / H, 0.05, 900);
  ca.position.fromArray(a.pos); ca.quaternion.fromArray(a.q); ca.updateMatrixWorld(); cb.position.fromArray(b.pos); cb.quaternion.fromArray(b.q); cb.updateMatrixWorld(); ca.updateProjectionMatrix(); cb.updateProjectionMatrix();
  const d = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const ndc = new THREE.Vector3(-0.6 + i * 0.6, -0.6 + j * 0.6, 0.5).unproject(ca); const dir = ndc.sub(ca.position).normalize(); const w = ca.position.clone().addScaledVector(dir, Math.max(1, a.focus));
    const p0 = w.clone().project(ca), p1 = w.clone().project(cb); d.push(Math.hypot((p1.x - p0.x) * 360, (p1.y - p0.y) * 640)); }
  d.sort((x, y) => x - y); return d[4];
};
