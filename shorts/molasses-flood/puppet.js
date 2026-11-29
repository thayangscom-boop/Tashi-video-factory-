// A flat 2D cut-out character that lives inside a 3D world.
// Every body part is a hand-drawn (canvas) outlined sprite on a flat plane; planes are layered a few millimetres apart and the whole puppet
// turns to face the camera (yaw only), choosing a side / front / back drawing from its walking direction. Nothing is lit or shaded:
// the character stays a flat illustration, while the world around it is real 3D (depth, occlusion, shadows, lights).
// Original character design: white oval head, black hair cap, tiny black-suited body, thin cartoon limbs, white mittens, red tie.
import * as THREE from 'three';
const K = 760;                 // texture pixels per metre
const OUT = 0.019;             // outline thickness in metres (thick, clean, black)
const INK = '#08080c', SUIT = '#2b2b36', WHITE = '#fbfaf8', RED = '#d4262d', SHOE = '#14141a';
export const DEFAULT_STYLE = { jacket: '#2b2b36', sleeve: null, pants: null, shirt: '#fbfaf8', tie: '#d4262d', shoe: '#14141a', skin: '#fbfaf8', glove: '#fbfaf8', hair: '#0b0b10', hairStyle: 'cap', hat: null, hatColor: '#3a3a44', collar: 'v', apron: null, skirt: null, stache: null, glasses: false, lips: false, badge: false, scale: 1, bandage: false, brow: null };
const SEG = { thigh: 0.285, shin: 0.325, upper: 0.235, fore: 0.235, leg: 0.052, arm: 0.04 };
export const HIP_Y = 0.64, SHOULDER_Y = 0.31, NECK_Y = 0.43, HEAD_Y = 0.255;

const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const mkt = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
const strokeFill = (g, fill, w = OUT) => { g.fillStyle = fill; g.fill(); g.lineWidth = w * K; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); };

/* ---------- drawings ---------- */
function capsuleTex(len, th, fill) { const pad = OUT * K * 0.8, W = th * K + pad * 2, H = (len + th) * K + pad * 2, c = mkc(W, H), g = c.getContext('2d'); g.beginPath(); g.roundRect(pad, pad, th * K, (len + th) * K, th * K / 2); strokeFill(g, fill, OUT * 0.9);
  return { tex: mkt(c), w: W / K, h: H / K, pivot: [0.5, (pad + th * K / 2) / H] }; }
function circleTex(r, fill) { const pad = OUT * K, S = r * 2 * K + pad * 2, c = mkc(S, S), g = c.getContext('2d'); g.beginPath(); g.arc(S / 2, S / 2, r * K, 0, 7); strokeFill(g, fill); return { tex: mkt(c), w: S / K, h: S / K, pivot: [0.5, 0.5] }; }
function shoeTex(view, st) { const pad = OUT * K, W = (view === 'side' ? 0.3 : 0.2) * K + pad * 2, H = 0.11 * K + pad * 2, c = mkc(W, H), g = c.getContext('2d'); g.beginPath();
  if (view === 'side') { g.moveTo(pad + 0.02 * K, pad + 0.02 * K); g.lineTo(pad + 0.1 * K, pad + 0.02 * K); g.quadraticCurveTo(pad + 0.22 * K, pad + 0.03 * K, pad + 0.29 * K, pad + 0.08 * K); g.quadraticCurveTo(pad + 0.3 * K, pad + 0.11 * K, pad + 0.26 * K, pad + 0.11 * K); g.lineTo(pad + 0.02 * K, pad + 0.11 * K); g.closePath(); }
  else g.ellipse(W / 2, pad + 0.06 * K, 0.095 * K, 0.052 * K, 0, 0, 7); strokeFill(g, st.shoe); g.fillStyle = '#7a7a86'; g.fillRect(pad + (view === 'side' ? 0.02 : 0.03) * K, pad + 0.1 * K, (view === 'side' ? 0.24 : 0.14) * K, 0.012 * K);
  return { tex: mkt(c), w: W / K, h: H / K, pivot: [view === 'side' ? (pad + 0.045 * K) / W : 0.5, (pad + 0.02 * K) / H] }; }
function torsoTex(view, st) { const pad = OUT * K, w = view === 'side' ? 0.27 : 0.36, h = 0.44, W = w * K + pad * 2, H = h * K + pad * 2, c = mkc(W, H), g = c.getContext('2d'); const X = (u) => pad + u * w * K, Y = (v) => pad + v * h * K;
  g.beginPath(); if (view === 'side') { g.moveTo(X(0.2), Y(0.02)); g.quadraticCurveTo(X(0.55), Y(-0.02), X(0.85), Y(0.1)); g.quadraticCurveTo(X(1.0), Y(0.5), X(0.95), Y(0.98)); g.lineTo(X(0.05), Y(0.98)); g.quadraticCurveTo(X(0.0), Y(0.5), X(0.2), Y(0.02)); }
  else { g.moveTo(X(0.12), Y(0.05)); g.quadraticCurveTo(X(0.5), Y(-0.04), X(0.88), Y(0.05)); g.quadraticCurveTo(X(1.02), Y(0.5), X(0.96), Y(0.98)); g.lineTo(X(0.04), Y(0.98)); g.quadraticCurveTo(X(-0.02), Y(0.5), X(0.12), Y(0.05)); }
  strokeFill(g, st.jacket);
  if (view === 'front' && st.collar === 'coat') { g.fillStyle = '#000'; for (const yy of [0.2, 0.42, 0.64, 0.84]) { g.beginPath(); g.arc(X(0.5), Y(yy), 0.014 * K, 0, 7); g.fill(); } g.strokeStyle = '#000'; g.lineWidth = OUT * 0.5 * K; g.beginPath(); g.moveTo(X(0.5), Y(0.05)); g.lineTo(X(0.5), Y(0.98)); g.stroke(); if (st.badge) { g.beginPath(); g.arc(X(0.7), Y(0.25), 0.03 * K, 0, 7); strokeFill(g, '#e8c43a', OUT * 0.4); } }
  else if (view === 'front' && st.collar === 'apron') { g.beginPath(); g.moveTo(X(0.18), Y(0.12)); g.lineTo(X(0.82), Y(0.12)); g.lineTo(X(0.9), Y(0.98)); g.lineTo(X(0.1), Y(0.98)); g.closePath(); strokeFill(g, st.apron, OUT * 0.5); g.beginPath(); g.moveTo(X(0.36), Y(0.02)); g.lineTo(X(0.5), Y(0.2)); g.lineTo(X(0.64), Y(0.02)); g.closePath(); strokeFill(g, st.shirt, OUT * 0.5); }
  else if (view === 'front') { g.beginPath(); g.moveTo(X(0.36), Y(0.02)); g.lineTo(X(0.5), Y(0.52)); g.lineTo(X(0.64), Y(0.02)); g.closePath(); strokeFill(g, st.shirt, OUT * 0.55);   // shirt V
    if (st.tie) { g.beginPath(); g.moveTo(X(0.46), Y(0.08)); g.lineTo(X(0.54), Y(0.08)); g.lineTo(X(0.57), Y(0.55)); g.lineTo(X(0.5), Y(0.64)); g.lineTo(X(0.43), Y(0.55)); g.closePath(); strokeFill(g, st.tie, OUT * 0.5); }   // tie
    g.strokeStyle = '#000'; g.lineWidth = OUT * 0.5 * K; g.beginPath(); g.moveTo(X(0.36), Y(0.02)); g.lineTo(X(0.28), Y(0.5)); g.moveTo(X(0.64), Y(0.02)); g.lineTo(X(0.72), Y(0.5)); g.stroke();
    g.fillStyle = '#000'; for (const yy of [0.72, 0.86]) { g.beginPath(); g.arc(X(0.5), Y(yy), 0.012 * K, 0, 7); g.fill(); } }
  else if (view === 'side') { if (st.apron) { g.beginPath(); g.moveTo(X(0.55), Y(0.2)); g.lineTo(X(0.98), Y(0.2)); g.lineTo(X(0.96), Y(0.98)); g.lineTo(X(0.5), Y(0.98)); g.closePath(); strokeFill(g, st.apron, OUT * 0.45); } else if (st.tie) { g.beginPath(); g.moveTo(X(0.78), Y(0.1)); g.lineTo(X(0.97), Y(0.12)); g.lineTo(X(0.93), Y(0.62)); g.lineTo(X(0.82), Y(0.5)); g.closePath(); strokeFill(g, st.tie, OUT * 0.5); g.beginPath(); g.moveTo(X(0.7), Y(0.08)); g.lineTo(X(0.8), Y(0.1)); g.lineTo(X(0.78), Y(0.3)); g.closePath(); strokeFill(g, st.shirt, OUT * 0.4); } }
  else { g.strokeStyle = '#000'; g.lineWidth = OUT * 0.5 * K; g.beginPath(); g.moveTo(X(0.5), Y(0.12)); g.lineTo(X(0.5), Y(0.98)); g.moveTo(X(0.5), Y(0.82)); g.lineTo(X(0.42), Y(0.98)); g.stroke(); g.fillStyle = '#3a3a48'; g.beginPath(); g.ellipse(X(0.5), Y(0.06), w * K * 0.26, 0.02 * K, 0, 0, 7); g.fill(); }
  return { tex: mkt(c), w: W / K, h: H / K, pivot: [0.5, 1 - (pad / H)] }; }
function headTex(view, st) { const rw = 0.295, rh = 0.268, pad = OUT * K * 1.1, W = rw * 2 * K + pad * 2, H = rh * 2 * K + pad * 2, c = mkc(W, H), g = c.getContext('2d'); const cx = W / 2, cy = H / 2;
  g.beginPath(); g.ellipse(cx, cy, rw * K, rh * K, 0, 0, 7); strokeFill(g, st.skin, OUT * 1.1);
  const hair = (fillAll) => { g.save(); g.beginPath(); g.ellipse(cx, cy, rw * K - OUT * K * 0.4, rh * K - OUT * K * 0.4, 0, 0, 7); g.clip(); g.beginPath();
    if (fillAll) { g.rect(0, 0, W, H); } else { g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, cy - rh * K * 0.34); g.quadraticCurveTo(cx + rw * K * 0.6, cy - rh * K * 0.58, cx + rw * K * 0.2, cy - rh * K * 0.5); g.quadraticCurveTo(cx - rw * K * 0.1, cy - rh * K * 0.3, cx - rw * K * 0.36, cy - rh * K * 0.5); g.quadraticCurveTo(cx - rw * K * 0.7, cy - rh * K * 0.4, cx - rw * K, cy - rh * K * 0.1); g.lineTo(0, 0); }
    g.fillStyle = st.hair; g.fill(); g.restore(); g.beginPath(); g.ellipse(cx, cy, rw * K, rh * K, 0, 0, 7); g.lineWidth = OUT * 1.1 * K; g.strokeStyle = INK; g.stroke(); };
  const hats = () => { const h = st.hat; if (!h) return; const hc = st.hatColor, X = (u) => cx + u * rw * K, Y = (v) => cy + v * rh * K; g.lineJoin = 'round';
    if (h === 'cap') { g.beginPath(); g.moveTo(X(-1.02), Y(-0.28)); g.quadraticCurveTo(X(-0.9), Y(-1.12), X(0.1), Y(-1.1)); g.quadraticCurveTo(X(1.0), Y(-1.05), X(1.04), Y(-0.28)); g.closePath(); strokeFill(g, hc, OUT * 0.9); g.beginPath(); g.moveTo(X(0.3), Y(-0.3)); g.lineTo(X(1.28), Y(-0.24)); g.quadraticCurveTo(X(1.3), Y(-0.1), X(1.1), Y(-0.08)); g.lineTo(X(0.3), Y(-0.16)); g.closePath(); strokeFill(g, hc, OUT * 0.8); g.fillStyle = '#000'; g.beginPath(); g.arc(X(0.05), Y(-1.08), 0.018 * K, 0, 7); g.fill(); }
    else if (h === 'bowler') { g.beginPath(); g.ellipse(cx, Y(-0.38), rw * K * 1.18, 0.05 * K, 0, 0, 7); strokeFill(g, hc, OUT * 0.8); g.beginPath(); g.moveTo(X(-0.78), Y(-0.38)); g.quadraticCurveTo(X(-0.8), Y(-1.5), cx - cx + X(0), Y(-1.5)); g.quadraticCurveTo(X(0.8), Y(-1.5), X(0.78), Y(-0.38)); g.closePath(); strokeFill(g, hc, OUT * 0.9); g.fillStyle = '#000'; g.fillRect(X(-0.78), Y(-0.55), rw * K * 1.56, 0.03 * K); }
    else if (h === 'helmet') { g.beginPath(); g.moveTo(X(-1.1), Y(-0.3)); g.quadraticCurveTo(X(-1.1), Y(-1.5), X(0), Y(-1.5)); g.quadraticCurveTo(X(1.1), Y(-1.5), X(1.1), Y(-0.3)); g.closePath(); strokeFill(g, hc, OUT * 0.95); g.beginPath(); g.moveTo(X(-1.15), Y(-0.3)); g.lineTo(X(1.15), Y(-0.3)); g.lineTo(X(1.3), Y(-0.16)); g.lineTo(X(-1.3), Y(-0.16)); g.closePath(); strokeFill(g, hc, OUT * 0.85); g.beginPath(); g.arc(cx, Y(-0.82), 0.04 * K, 0, 7); strokeFill(g, '#e8c43a', OUT * 0.5); }
    else if (h === 'bonnet') { g.beginPath(); g.ellipse(cx, Y(-0.35), rw * K * 1.3, 0.07 * K, 0, 0, 7); strokeFill(g, hc, OUT * 0.8); g.beginPath(); g.moveTo(X(-0.8), Y(-0.36)); g.quadraticCurveTo(X(-0.85), Y(-1.25), X(0), Y(-1.25)); g.quadraticCurveTo(X(0.85), Y(-1.25), X(0.8), Y(-0.36)); g.closePath(); strokeFill(g, hc, OUT * 0.9); g.beginPath(); g.arc(X(0.55), Y(-0.75), 0.05 * K, 0, 7); strokeFill(g, '#e8546a', OUT * 0.5); }
    else if (h === 'beanie') { g.beginPath(); g.moveTo(X(-1.0), Y(-0.34)); g.quadraticCurveTo(X(-1.0), Y(-1.3), X(0), Y(-1.3)); g.quadraticCurveTo(X(1.0), Y(-1.3), X(1.0), Y(-0.34)); g.closePath(); strokeFill(g, hc, OUT * 0.9); g.fillStyle = '#e8e0c8'; g.fillRect(X(-1.0), Y(-0.5), rw * K * 2, 0.07 * K); g.beginPath(); g.arc(cx, Y(-1.3), 0.05 * K, 0, 7); strokeFill(g, '#e8e0c8', OUT * 0.5); } };
  const extraHair = () => { if (st.hairStyle === 'bun') { g.beginPath(); g.arc(X0(-0.78), Y0(-0.55), 0.11 * K, 0, 7); strokeFill(g, st.hair, OUT * 0.7); } else if (st.hairStyle === 'long') { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X0(s * 0.92), Y0(0.35), 0.07 * K, 0.17 * K, s * 0.1, 0, 7); strokeFill(g, st.hair, OUT * 0.7); } } };
  const X0 = (u) => cx + u * rw * K, Y0 = (v) => cy + v * rh * K;
  if (view === 'back') { if (st.hairStyle === 'bald') { g.beginPath(); g.ellipse(cx, cy, rw * K, rh * K, 0, 0, 7); strokeFill(g, st.skin, OUT * 1.1); } else hair(true); g.fillStyle = '#e8e8ee'; g.beginPath(); g.ellipse(cx - rw * K * 0.97, cy + rh * K * 0.1, 0.028 * K, 0.05 * K, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + rw * K * 0.97, cy + rh * K * 0.1, 0.028 * K, 0.05 * K, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = OUT * 0.5 * K; g.stroke(); extraHair(); hats(); }
  else { if (st.hairStyle === 'bald') { /* just the head */ } else hair(false); if (st.hairStyle === 'messy') { g.fillStyle = st.hair; for (const [u, v] of [[-0.5, -1.0], [0.1, -1.08], [0.6, -0.98]]) { g.beginPath(); g.moveTo(X0(u - 0.18), Y0(v + 0.12)); g.lineTo(X0(u), Y0(v - 0.22)); g.lineTo(X0(u + 0.18), Y0(v + 0.12)); g.closePath(); strokeFill(g, st.hair, OUT * 0.6); } } extraHair(); hats();
    if (st.bandage) { g.save(); g.translate(cx, cy - rh * K * 0.72); g.rotate(-0.12); g.fillStyle = '#f4efe0'; g.fillRect(-rw * K * 0.98, -0.045 * K, rw * K * 1.96, 0.09 * K); g.strokeStyle = INK; g.lineWidth = OUT * 0.6 * K; g.strokeRect(-rw * K * 0.98, -0.045 * K, rw * K * 1.96, 0.09 * K); g.restore(); } }
  return { tex: mkt(c), w: W / K, h: H / K, pivot: [0.5, 0.5], cx, cy }; }

/* ---------- the face (redrawn live) ---------- */
export const EXPR = {
  bored: { lid: 0.52, eye: 1.0, pupil: 0.55, mouth: 'flat', brow: 0 },
  neutral: { lid: 0.62, eye: 1.0, pupil: 0.6, mouth: 'flat', brow: 0 },
  focus: { lid: 0.7, eye: 0.95, pupil: 0.65, mouth: 'flat', brow: -0.2 },
  smirk: { lid: 0.5, eye: 1.0, pupil: 0.6, mouth: 'smirk', brow: 0 },
  worried: { lid: 0.85, eye: 1.05, pupil: 0.55, mouth: 'wave', brow: 0.5 },
  talk: { lid: 0.85, eye: 1.0, pupil: 0.6, mouth: 'gasp', brow: 0 },
  happy: { lid: 0.72, eye: 1.0, pupil: 0.6, mouth: 'smile', brow: 0 },
  sad: { lid: 0.8, eye: 1.0, pupil: 0.55, mouth: 'frown', brow: 0.55 },
  scared: { lid: 1.1, eye: 1.25, pupil: 0.3, mouth: 'wave', brow: 0.9 },
  angry: { lid: 0.62, eye: 0.95, pupil: 0.6, mouth: 'frown', brow: -0.6 },
  surprised: { lid: 1.2, eye: 1.3, pupil: 0.28, mouth: 'gasp', brow: 1 },
  shocked: { lid: 1.2, eye: 1.36, pupil: 0.2, mouth: 'scream', brow: 1 },
};
function drawFace(g, S, e, look, blink, t, st = DEFAULT_STYLE) { g.clearRect(0, 0, S.W, S.H); const cx = S.cx, cy = S.cy; const L = (look || 0), sq = 1 - 0.28 * Math.abs(L); const ex = (side) => cx + (side * 0.125 * sq + L * 0.13) * K, ey = cy - 0.025 * K;
  g.lineJoin = 'round'; g.lineCap = 'round';
  for (const side of [-1, 1]) { const x = ex(side), rx = 0.083 * K * e.eye * (1 - 0.1 * Math.abs(L)), ry = 0.092 * K * e.eye * Math.min(1, e.lid > 1 ? 1 : 1) * (1 - 0.88 * blink);
    g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fillStyle = WHITE; g.fill(); g.lineWidth = OUT * 0.8 * K; g.strokeStyle = INK; g.stroke();
    const pr = Math.max(0.012, 0.034 * e.pupil * (e.eye > 1.2 ? 0.9 : 1)) * K; g.beginPath(); g.arc(x + L * rx * 0.55, ey + ry * (e.lid > 1 ? 0 : 0.18), pr, 0, 7); g.fillStyle = INK; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + L * rx * 0.55 + pr * 0.35, ey + ry * (e.lid > 1 ? 0 : 0.18) - pr * 0.35, pr * 0.28, 0, 7); g.fill();
    if (e.lid < 1) { g.save(); g.beginPath(); g.ellipse(x, ey, rx + 1, ry + 1, 0, 0, 7); g.clip(); g.fillStyle = INK; g.fillRect(x - rx - 4, ey - ry - 6, rx * 2 + 8, ry * 2 * (1 - e.lid) + 3); g.restore(); g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.lineWidth = OUT * 0.8 * K; g.stroke(); }
    if (e.brow !== 0) { g.strokeStyle = INK; g.lineWidth = OUT * 0.85 * K; g.beginPath(); const by = ey - ry - 0.035 * K - e.brow * 0.05 * K; const tilt = e.brow < 0 ? -side * 0.03 * K : e.brow > 0.4 && e.mouth === 'wave' ? side * 0.035 * K : 0; g.moveTo(x - rx * 0.9, by + tilt * (side < 0 ? 1 : -1) * 0.0 + (side < 0 ? tilt : -tilt)); g.quadraticCurveTo(x, by - 0.02 * K * Math.abs(e.brow), x + rx * 0.9, by + (side < 0 ? -tilt : tilt)); g.stroke(); } }
  if (st.glasses) { g.strokeStyle = INK; g.lineWidth = OUT * 0.6 * K; for (const side of [-1, 1]) { g.beginPath(); g.ellipse(ex(side), ey, 0.108 * K * e.eye * 0.95, 0.112 * K * e.eye * 0.95, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(ex(-1) + 0.1 * K, ey); g.lineTo(ex(1) - 0.1 * K, ey); g.stroke(); }
  const mx = cx + L * 0.15 * K, my = cy + 0.135 * K; if (st.stache) { g.fillStyle = st.stache; g.strokeStyle = INK; g.lineWidth = OUT * 0.5 * K; g.beginPath(); g.moveTo(mx - 0.1 * K, my - 0.02 * K); g.quadraticCurveTo(mx - 0.05 * K, my - 0.09 * K, mx, my - 0.035 * K); g.quadraticCurveTo(mx + 0.05 * K, my - 0.09 * K, mx + 0.1 * K, my - 0.02 * K); g.quadraticCurveTo(mx + 0.05 * K, my - 0.0 * K, mx, my - 0.015 * K); g.quadraticCurveTo(mx - 0.05 * K, my - 0.0 * K, mx - 0.1 * K, my - 0.02 * K); g.fill(); g.stroke(); } g.strokeStyle = st.lips ? '#c8283a' : INK; g.lineWidth = OUT * 0.8 * K; g.fillStyle = INK;
  if (e.mouth === 'flat') { g.beginPath(); g.moveTo(mx - 0.045 * K, my); g.lineTo(mx + 0.045 * K, my + 0.004 * K); g.stroke(); }
  else if (e.mouth === 'smirk') { g.beginPath(); g.moveTo(mx - 0.045 * K, my + 0.01 * K); g.quadraticCurveTo(mx + 0.02 * K, my + 0.02 * K, mx + 0.06 * K, my - 0.015 * K); g.stroke(); }
  else if (e.mouth === 'smile') { g.beginPath(); g.moveTo(mx - 0.07 * K, my - 0.005 * K); g.quadraticCurveTo(mx, my + 0.07 * K, mx + 0.07 * K, my - 0.005 * K); g.stroke(); }
  else if (e.mouth === 'frown') { g.beginPath(); g.moveTo(mx - 0.06 * K, my + 0.025 * K); g.quadraticCurveTo(mx, my - 0.03 * K, mx + 0.06 * K, my + 0.025 * K); g.stroke(); }
  else if (e.mouth === 'wave') { g.beginPath(); g.moveTo(mx - 0.06 * K, my + 0.01 * K); for (let i = 1; i <= 4; i++) g.lineTo(mx - 0.06 * K + i * 0.03 * K, my + (i % 2 ? -0.012 : 0.012) * K); g.stroke(); }
  else { const w = e.mouth === 'scream' ? 0.085 : 0.06, h = e.mouth === 'scream' ? 0.125 : 0.09; g.beginPath(); g.ellipse(mx, my + h * K * 0.35, w * K, h * K * (0.65 + 0.04 * Math.sin(t * 40)), 0, 0, 7); g.fillStyle = '#5a1018'; g.fill(); g.lineWidth = OUT * 0.8 * K; g.stroke();
    g.save(); g.clip(); g.fillStyle = '#e8546a'; g.beginPath(); g.ellipse(mx, my + h * K * 0.9, w * K * 0.7, h * K * 0.4, 0, 0, 7); g.fill(); g.restore(); } }

/* ---------- the puppet ---------- */
export function makePuppet(opts = {}) {
  const st = { ...DEFAULT_STYLE, ...(opts.style || {}) }; st.sleeve = st.sleeve || st.jacket; st.pants = st.pants || (st.skirt ? st.jacket : '#2b2b36'); const SUIT = st.sleeve;
  const root = new THREE.Group(); const flipG = new THREE.Group(); root.add(flipG); const body = new THREE.Group(); flipG.add(body);
  const mat = (t) => new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false });
  const T = { side: { torso: torsoTex('side', st), head: headTex('side', st), shoe: shoeTex('side', st) }, front: { torso: torsoTex('front', st), head: headTex('front', st), shoe: shoeTex('front', st) }, back: { torso: torsoTex('back', st), head: headTex('back', st), shoe: shoeTex('front', st) } };
  const limbs = { thigh: capsuleTex(SEG.thigh, SEG.leg, st.pants), shin: capsuleTex(SEG.shin, SEG.leg * 0.92, st.pants), upper: capsuleTex(SEG.upper, SEG.arm, SUIT), fore: capsuleTex(SEG.fore, SEG.arm * 0.92, SUIT), mitten: circleTex(0.052, st.glove) };
  const sprite = (d, layer) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), mat(d.tex)); m.position.set((0.5 - d.pivot[0]) * d.w, (d.pivot[1] - 0.5) * d.h, 0); const g = new THREE.Group(); g.add(m); g.userData.layer = layer; g.userData.mesh = m; g.userData.d = d; return g; };
  const setZ = (g, z) => { g.position.z = z; };
  const parts = {};
  parts.torso = sprite(T.side.torso, 0); body.add(parts.torso);
  parts.head = sprite(T.side.head, 0); parts.torso.add(parts.head); parts.head.position.set(0, NECK_Y, 0);
  const faceS = { W: T.side.head.tex.image.width, H: T.side.head.tex.image.height, cx: T.side.head.cx, cy: T.side.head.cy }; const faceC = mkc(faceS.W, faceS.H), faceG = faceC.getContext('2d'); const faceT = mkt(faceC); faceT.generateMipmaps = false; faceT.minFilter = THREE.LinearFilter;
  const faceM = new THREE.Mesh(new THREE.PlaneGeometry(T.side.head.w, T.side.head.h), new THREE.MeshBasicMaterial({ map: faceT, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false })); faceM.position.z = 0.012; parts.head.add(faceM); parts.head.position.y = NECK_Y + HEAD_Y; // head sprite pivot is its centre
  for (const s of ['L', 'R']) {
    parts['leg' + s] = sprite(limbs.thigh, 0); body.add(parts['leg' + s]); parts['shin' + s] = sprite(limbs.shin, 0); parts['leg' + s].add(parts['shin' + s]); parts['shin' + s].position.y = -SEG.thigh; parts['shoe' + s] = sprite(T.side.shoe, 0); parts['shin' + s].add(parts['shoe' + s]); parts['shoe' + s].position.y = -SEG.shin - 0.005;
    parts['arm' + s] = sprite(limbs.upper, 0); parts.torso.add(parts['arm' + s]); parts['fore' + s] = sprite(limbs.fore, 0); parts['arm' + s].add(parts['fore' + s]); parts['fore' + s].position.y = -SEG.upper; parts['hand' + s] = sprite(limbs.mitten, 0); parts['fore' + s].add(parts['hand' + s]); parts['hand' + s].position.y = -SEG.fore - 0.005; }
  if (st.skirt) { const pad = OUT * K, w = 0.52, h = 0.43, Wp = w * K + pad * 2, Hp = h * K + pad * 2, c = mkc(Wp, Hp), g = c.getContext('2d'); g.beginPath(); g.moveTo(pad + w * K * 0.3, pad); g.lineTo(pad + w * K * 0.7, pad); g.quadraticCurveTo(pad + w * K * 0.9, pad + h * K * 0.6, pad + w * K, pad + h * K); g.lineTo(pad, pad + h * K); g.quadraticCurveTo(pad + w * K * 0.1, pad + h * K * 0.6, pad + w * K * 0.3, pad); g.closePath(); strokeFill(g, st.skirt); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(pad + 0.01 * K, pad + h * K - 0.05 * K, w * K - 0.02 * K, 0.04 * K);
    parts.skirt = sprite({ tex: mkt(c), w: Wp / K, h: Hp / K, pivot: [0.5, pad / Hp] }, 0); body.add(parts.skirt); }
  // contact shadow (soft, dark, flat on the floor) and expression effects
  const shT = (() => { const c = mkc(256, 128), g = c.getContext('2d'); const gr = g.createRadialGradient(128, 64, 4, 128, 64, 124); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.scale(1, 0.5); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.restore(); return mkt(c); })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.47), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, toneMapped: false })); shadow.rotation.x = -Math.PI / 2; shadow.renderOrder = 1; shadow.position.y = 0.006; const shadowG = new THREE.Group(); shadowG.add(shadow);
  const bang = (() => { const c = mkc(160, 320), g = c.getContext('2d'); g.translate(80, 0); g.beginPath(); g.moveTo(-34, 22); g.quadraticCurveTo(0, -4, 34, 22); g.lineTo(18, 210); g.quadraticCurveTo(0, 222, -18, 210); g.closePath(); strokeFill(g, RED, 0.016); g.beginPath(); g.arc(0, 276, 26, 0, 7); strokeFill(g, RED, 0.016); return mkt(c); })();
  const bangM = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.4), mat(bang)); bangM.visible = false; const sweatT = (() => { const c = mkc(96, 128), g = c.getContext('2d'); g.beginPath(); g.moveTo(48, 6); g.quadraticCurveTo(86, 70, 74, 92); g.quadraticCurveTo(48, 124, 22, 92); g.quadraticCurveTo(10, 70, 48, 6); strokeFill(g, '#7fc4ff', 0.011); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(38, 86, 6, 10, 0.5, 0, 7); g.fill(); return mkt(c); })();
  const sweats = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.1), mat(sweatT)); m.visible = false; return m; });
  const linesT = (() => { const c = mkc(512, 512), g = c.getContext('2d'); g.translate(256, 256); g.strokeStyle = INK; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.1; g.lineWidth = 12; g.beginPath(); g.moveTo(Math.cos(a) * 200, Math.sin(a) * 200); g.lineTo(Math.cos(a) * 246, Math.sin(a) * 246); g.stroke(); } return mkt(c); })();
  const linesM = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), mat(linesT)); linesM.visible = false;
  parts.head.add(bangM, ...sweats, linesM); bangM.position.set(0.3, 0.4, 0.016); linesM.position.z = -0.004;
  let curView = 'side', turnT = -9, lastTime = 0;
  const applyView = (v) => { curView = v; const Td = T[v]; parts.torso.userData.mesh.material.map = Td.torso.tex; parts.head.userData.mesh.material.map = Td.head.tex; for (const s of ['L', 'R']) parts['shoe' + s].userData.mesh.material.map = Td.shoe.tex; for (const k of ['shoeL', 'shoeR']) { const d = Td.shoe; const m = parts[k].userData.mesh; m.geometry.dispose(); m.geometry = new THREE.PlaneGeometry(d.w, d.h); m.position.set((0.5 - d.pivot[0]) * d.w, (d.pivot[1] - 0.5) * d.h, 0); } };
  const zOrder = (v, nearSide) => { // back-to-front layering; everything within ~3 cm
    const o = v === 'side' ? { armFar: 0.001, legFar: 0.004, torso: 0.010, legNear: 0.016, armNear: 0.022, head: 0.030 } : { armFar: 0.016, legFar: 0.004, torso: 0.010, legNear: 0.004, armNear: 0.016, head: 0.030 };
    parts.torso.position.z = o.torso; for (const [s, far] of [['L', nearSide === 'L' ? 0 : 1], ['R', nearSide === 'R' ? 0 : 1]]) { parts['arm' + s].position.z = far ? o.armFar - o.torso : o.armNear - o.torso; parts['leg' + s].position.z = far ? o.legFar : o.legNear; } parts.head.position.z = o.head - o.torso; if (parts.skirt) parts.skirt.position.z = o.legNear + 0.006; };
  const IK = (l1, l2, dx, dy, bend) => { let d = Math.hypot(dx, dy); const mx = l1 + l2 - 1e-3, mn = Math.abs(l1 - l2) + 1e-3; const dc = Math.min(mx, Math.max(mn, d)); const base = Math.atan2(dx, -dy); const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc)))); const th1 = base + bend * a;
    const ex = Math.sin(th1) * l1, ey = -Math.cos(th1) * l1; const th2 = Math.atan2(dx * (dc / (d || 1)) - ex, -(dy * (dc / (d || 1)) - ey)); return [th1, th2 - th1]; };
  const API = {
    root, parts, shadowG, style: st,
    /** s: { pos:Vector3 (feet), heading:Vector3 (world walking/facing direction), camera:THREE.Camera, walk:{phase,amp}, sit:0..1, hipY, lean, face:{expr,look,blink}, reach:{L:Vector3|null, R:..., wL, wR}, footL/footR:Vector3 targets (sit), tint:Color, fx:{bang,sweat,lines}, t:time } */
    update(s) {
      const cam = s.camera.position; const dx = cam.x - s.pos.x, dz = cam.z - s.pos.z; const yaw = Math.atan2(dx, dz); root.position.copy(s.pos); root.rotation.set(0, yaw, 0);
      const lx = Math.cos(yaw), lz = -Math.sin(yaw), vz = Math.sin(yaw), vzz = Math.cos(yaw); const h = s.heading; const hx = h.x * lx + h.z * lz, hz = h.x * vz + h.z * vzz;
      let view = curView; if (Math.abs(hx) > 0.62) view = 'side'; else if (Math.abs(hx) < 0.45) view = hz > 0 ? 'front' : 'back'; if (s.forceView) view = s.forceView;
      const flip = view === 'side' ? (hx >= 0 ? 1 : -1) : 1; if (view !== curView) { applyView(view); turnT = s.t; }
      const turn = Math.min(1, (s.t - turnT) / 0.12); const sqz = 0.55 + 0.45 * turn; flipG.scale.set(flip * (turn < 1 ? sqz : 1), 1, 1);
      const nearSide = flip > 0 ? 'R' : 'L'; zOrder(view, nearSide);
      const sit = s.sit || 0, W = s.walk || { phase: 0, amp: 0 }; const ph = W.phase, A = W.amp;
      const hipY = (s.hipY ?? HIP_Y); const bob = view === 'side' ? Math.abs(Math.cos(ph)) * 0.035 * A : Math.abs(Math.sin(ph)) * 0.04 * A; body.position.set(0, hipY + bob * (1 - sit), 0); const lean = (s.lean || 0) + (view === 'side' ? 0.1 * A : 0); parts.torso.rotation.z = -lean; flipG.position.x = 0;
      // legs
      const hipHalf = view === 'side' ? 0.0 : 0.085; parts.legL.position.set(-hipHalf, 0, parts.legL.position.z); parts.legR.position.set(hipHalf, 0, parts.legR.position.z);
      for (const [s2, k] of [['L', 0], ['R', Math.PI]]) { const leg = parts['leg' + s2], shin = parts['shin' + s2], shoe = parts['shoe' + s2]; const p = ph + k;
        if (sit > 0.001 && s['foot' + s2]) { const f = s['foot' + s2]; const fx = (f.x - s.pos.x) * lx + (f.z - s.pos.z) * lz; const fxr = view === 'side' ? fx * flip : fx - (s2 === 'L' ? -hipHalf : hipHalf); const [a1, a2] = IK(SEG.thigh, SEG.shin, fxr / st.scale, (f.y - (s.pos.y + hipY * st.scale)) / st.scale, 1);
          const wa = sit; leg.rotation.z = THREE.MathUtils.lerp(0, a1, wa); shin.rotation.z = THREE.MathUtils.lerp(0, a2, wa); shoe.rotation.z = -(leg.rotation.z + shin.rotation.z) * wa; }
        else if (view === 'side') { leg.rotation.z = 0.55 * Math.sin(p) * A; shin.rotation.z = -Math.max(0, Math.sin(p - 1.0)) * 1.0 * A - 0.05; shoe.rotation.z = -(leg.rotation.z + shin.rotation.z) + 0.1 * Math.sin(p - 0.5) * A; }
        else { const lift = Math.max(0, Math.sin(p)) * A; leg.rotation.z = (s2 === 'L' ? 0.06 : -0.06) + 0.1 * Math.sin(p) * A * (s2 === 'L' ? -1 : 1); shin.rotation.z = -lift * 0.5 * (s2 === 'L' ? -1 : 1) * 0; shoe.rotation.z = 0; leg.position.y = lift * 0.045; } if (view === 'side') leg.position.y = 0; }
      const hideLegs = sit > 0.5 && view !== 'side'; parts.legL.visible = parts.legR.visible = !hideLegs;
      // arms
      const shX = view === 'side' ? 0 : 0.17; for (const [s2, k] of [['L', 0], ['R', Math.PI]]) { const arm = parts['arm' + s2], fore = parts['fore' + s2]; arm.position.set((s2 === 'L' ? -1 : 1) * shX, SHOULDER_Y, arm.position.z);
        const key = (s2 === nearSide) ? 'near' : 'far'; const R = s.reach && s.reach[key]; const w = R ? (s.reach['w' + (key === 'near' ? 'N' : 'F')] ?? 1) : 0; let a1 = 0, a2 = 0;
        if (view === 'side') { a1 = -0.5 * Math.sin(ph + k + Math.PI) * A + (s.armRest || 0); a2 = 0.25 + 0.35 * Math.max(0, Math.sin(ph + k + Math.PI * 0.5)) * A; } else { a1 = (s2 === 'L' ? 1 : -1) * (0.1 + 0.08 * Math.sin(ph + k) * A); a2 = (s2 === 'L' ? -1 : 1) * 0.12; }
        if (R && w > 0) { const hp = new THREE.Vector3(body.position.x, s.pos.y + hipY, 0); const tx = ((R.x - s.pos.x) * lx + (R.z - s.pos.z) * lz); const txr = view === 'side' ? tx * flip : tx - (s2 === 'L' ? -shX : shX); const sy = (hipY + SHOULDER_Y * Math.cos(lean)) * st.scale, sx0 = Math.sin(lean) * SHOULDER_Y * (view === 'side' ? 1 : 0) * st.scale; const ty = R.y - (s.pos.y + sy);
          const [b1, b2] = IK(SEG.upper, SEG.fore, (txr - sx0) / st.scale, ty / st.scale, s.bend ?? (view === 'side' ? -1 : (s2 === 'L' ? 1 : -1))); a1 = THREE.MathUtils.lerp(a1, b1 + lean, w); a2 = THREE.MathUtils.lerp(a2, b2, w); }
        if (s.armsUp) { const u = s.armsUp; if (view === 'side') { a1 = THREE.MathUtils.lerp(a1, 2.7, u); a2 = THREE.MathUtils.lerp(a2, 0.25, u); } else { a1 = THREE.MathUtils.lerp(a1, s2 === 'L' ? -2.9 : 2.9, u); a2 = THREE.MathUtils.lerp(a2, s2 === 'L' ? -0.2 : 0.2, u); } }
        arm.rotation.z = a1; fore.rotation.z = a2; if (s.dbg) console.log('ARM', s2, key, !!R, w, a1.toFixed(2), a2.toFixed(2), view, flip); }
      // face + head
      const F = s.face || { expr: 'bored', look: 0, blink: 0 }; const e = typeof F.expr === 'string' ? EXPR[F.expr] : F.expr; const lookV = view === 'side' ? 0.55 * flip : view === 'back' ? 0 : (F.look || 0); faceM.visible = view !== 'back';
      const key = JSON.stringify([F.expr, lookV.toFixed(2), (F.blink || 0).toFixed(2), view, s.fx && s.fx.lines ? Math.floor(s.t * 12) : 0]); if (key !== API._fk) { API._fk = key; drawFace(faceG, faceS, e, lookV, F.blink || 0, s.t, st); faceT.needsUpdate = true; }
      parts.head.rotation.z = (s.headTilt || 0); if (view !== 'back') faceM.scale.x = 1;
      const fx = s.fx || {}; bangM.visible = !!fx.bang; if (fx.bang) { const k = Math.min(1, fx.bang); bangM.scale.set(0.6 + 0.4 * k, 0.6 + 0.4 * k, 1); bangM.position.set(0.28 * flip * 0 + 0.3, 0.42 + 0.03 * Math.sin(s.t * 30), 0.016); }
      sweats.forEach((m, i) => { m.visible = !!fx.sweat; if (fx.sweat) { const p = ((s.t * 1.4 + i / 3) % 1); m.position.set((i - 1) * 0.28 + (i === 1 ? 0.0 : 0), 0.16 - p * 0.35 + (i === 1 ? 0.42 : 0.2), 0.016); m.scale.setScalar(0.8 + 0.2 * p); m.material.opacity = 1; } });
      linesM.visible = !!fx.lines; if (fx.lines) linesM.rotation.z = Math.floor(s.t * 12) * 0.45;
      // tint (the only concession to the 3D lighting: a gentle colour wash, never shading)
      const tint = s.tint || new THREE.Color(1, 1, 1); body.traverse(m => { if (m.isMesh && m.material && m.material.color) m.material.color.copy(tint); });
      shadowG.position.set(s.pos.x, s.pos.y, s.pos.z); shadowG.rotation.set(0, 0, 0); const sh = s.shadowDir || new THREE.Vector3(0.3, 0, 0.05); shadow.position.set(sh.x * 0.8, 0.006, sh.z * 0.8); shadow.rotation.z = Math.atan2(sh.z, sh.x) * 0; shadow.scale.set((1 + sh.length() * 0.6) * st.scale, st.scale, 1);
      shadow.rotation.y = 0; shadow.visible = s.pos.y > -5 && !(s.noShadow);
      body.rotation.z = s.roll || 0; root.scale.setScalar(st.scale); body.scale.set(1, 1, 1); if (s.squash) { body.scale.set(1 + s.squash * 0.5, 1 - s.squash, 1); body.position.y -= 0; }
      return { view, flip, hipWorld: new THREE.Vector3(s.pos.x, s.pos.y + body.position.y * st.scale, s.pos.z) };
    },
    visible(v) { root.visible = v; shadowG.visible = v; },
    headWorld() { return parts.head.getWorldPosition(new THREE.Vector3()); },
  };
  applyView('side'); return API;
}
