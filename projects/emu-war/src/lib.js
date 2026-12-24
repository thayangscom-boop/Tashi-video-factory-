// Renderer, post-processing, materials and geometry helpers. Everything is a pure function of time.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const mixA = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const outBack = x => { x = clamp(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
export const rng = s => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
export const wob = (t, s = 0) => Math.sin(t * 1.7 + s) * .5 + Math.sin(t * 2.9 + s * 2.3) * .3 + Math.sin(t * .8 + s * 5) * .2;

/* ---------- renderer ---------- */
const q = new URLSearchParams(location.search);
export const W = +(q.get('w') || 1080), H = Math.round(W * 16 / 9);
export const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
export const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0, .01);
export const camera = new THREE.PerspectiveCamera(35, W / H, .05, 600);

/* ---------- materials ---------- */
export const U = { rim: { value: new THREE.Color(.3, .4, .7) }, time: { value: 0 } };
const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export { NOISE };
const TOON = (() => { const a = new Uint8Array(64); for (let i = 0; i < 64; i++) { const k = clamp((i / 63 - .53) / .035); a[i] = Math.round(mix(62, 255, k)); } const t = new THREE.DataTexture(a, 64, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
export const cardAmb = new THREE.Color(1, 1, 1);
// surface: subtle colour variation, rim light, optional dissolve (dis = shared uniform)
export function M(color, { r = .7, m = 0, e = 0, ei = 1, rim = 1, n = .16, ns = 3, dis = null, map = null, bump = null, bs = 1, rmap = null, side = THREE.FrontSide, skin = 0, vc = false } = {}) {
  const mt = new THREE.MeshToonMaterial({ color, gradientMap: TOON, emissive: m > .3 ? new THREE.Color(color).multiplyScalar(.16) : e, emissiveIntensity: ei, map, side, vertexColors: vc }); n *= .35; rim *= .35;
  const u = { uRimK: { value: rim }, uN: { value: n }, uNS: { value: ns }, uDis: dis || { value: 0 }, uSkin: { value: skin }, uRim: U.rim };
  mt.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vOP;uniform vec3 uRim;uniform float uRimK,uN,uNS,uDis,uSkin;${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float dn=n3(vOP*38.)*.6+n3(vOP*13.)*.4; if(dn<uDis) discard;
        diffuseColor.rgb*=1.+uN*(n3(vOP*uNS)+.5*n3(vOP*uNS*4.3)-.75)*1.6;`)
      .replace('#include <opaque_fragment>', `float fr=1.-saturate(dot(normal,normalize(vViewPosition)));
        outgoingLight+=uRim*uRimK*.75*pow(fr,3.8)*(.55+.45*normal.y);
        outgoingLight+=uSkin*diffuseColor.rgb*vec3(.55,.16,.09)*pow(fr,1.6)*(.25+dot(reflectedLight.directDiffuse,vec3(.5)));
        if(uDis>0.) outgoingLight+=vec3(3.,1.5,.35)*smoothstep(.09,0.,dn-uDis);
        #include <opaque_fragment>`);
  };
  mt.customProgramCacheKey = () => 'T1';
  return mt;
}
export const glowMat = (c, i = 3) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) }); m.base = new THREE.Color(c); return m; };

export function canvasTex(w, h, draw, { srgb = true, rep = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
}
const haloTex = canvasTex(128, 128, g => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,255,255,.35)'); d.addColorStop(.6, 'rgba(255,255,255,.07)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
export function halo(c = '#ffb04a', s = 1, i = 1) {
  const m = new THREE.SpriteMaterial({ map: haloTex, color: new THREE.Color(c).multiplyScalar(i), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  const o = new THREE.Sprite(m); o.scale.setScalar(s); o.base = new THREE.Color(c); o.set = (k, sz) => { m.color.copy(o.base).multiplyScalar(k); if (sz) o.scale.setScalar(sz); o.visible = k > .002; }; return o;
}

/* ---------- geometry ---------- */
export const mesh = (g, m, p, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; if (p) p.add(o); return o; };
export const sph = (r, a = 28, b = 20) => new THREE.SphereGeometry(r, a, b);
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const cyl = (a, b, h, s = 20) => new THREE.CylinderGeometry(a, b, h, s);
export const lathe = (pts, s = 36) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(pts.length * 5).map(p => (p.x = Math.max(p.x, .0005), p)), s);
export const merge = a => mergeGeometries(a.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; }));
// tapered tube through points; rad(u) -> radius
export function taper(pts, rad, N = 14, S = 8) {
  const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, N, 1, S, false), p = g.attributes.position, nr = g.attributes.normal;
  for (let i = 0; i <= N; i++) { const o = c.getPointAt(i / N), r = rad(i / N); for (let j = 0; j <= S; j++) { const k = i * (S + 1) + j; p.setXYZ(k, o.x + nr.getX(k) * r, o.y + nr.getY(k) * r, o.z + nr.getZ(k) * r); } }
  return g;
}
// collects static geometry by material so a whole set is a few draw calls
export class Batch {
  constructor() { this.m = new Map(); this.x = new THREE.Matrix4(); this.st = [new THREE.Matrix4()]; }
  push(x, y, z, ry = 0, s = 1) { const a = new THREE.Matrix4().makeRotationY(ry); a.scale(V(s, s, s)); a.setPosition(x, y, z); this.st.push(this.st.at(-1).clone().multiply(a)); }
  pop() { this.st.pop(); }
  add(mat, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const a = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
    g = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(this.st.at(-1).clone().multiply(a)); if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g);
  }
  build(p, sh = true) { for (const [m, a] of this.m) { const o = mesh(merge(a), m, p, 0, 0, 0, sh); if (m.isMeshBasicMaterial) o.castShadow = false; } }
}
// flexible limb: smooth tube a -> elbow -> b, solved each frame
export class Limb {
  constructor(mat, parent, rad, l1, l2, N = 14, S = 12) {
    this.N = N; this.S = S; this.rad = rad; this.l1 = l1; this.l2 = l2; const g = this.g = new THREE.BufferGeometry(), n = (N + 1) * (S + 1), ix = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setIndex(ix); this.mesh = mesh(g, mat, parent); this.mesh.frustumCulled = false;
  }
  update(a, b, pole) {
    const { l1, l2, N, S } = this, d = b.clone().sub(a); let L = d.length() || 1e-4; const mx = (l1 + l2) * .995; d.divideScalar(L); if (L > mx) { L = mx; b = a.clone().addScaledVector(d, L); }
    const x = (L * L + l1 * l1 - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    const e = a.clone().addScaledVector(d, x).addScaledVector(pl, h), c = e.clone().multiplyScalar(1.7).addScaledVector(a, -.35).addScaledVector(b, -.35), p = this.g.attributes.position, nr = this.g.attributes.normal;
    const side = d.clone().cross(pl).normalize(), T = V(), P = V(), n1 = V();
    for (let i = 0; i <= N; i++) {
      const u = i / N, k = 1 - u; P.set(0, 0, 0).addScaledVector(a, k * k).addScaledVector(c, 2 * k * u).addScaledVector(b, u * u);
      T.copy(c).sub(a).multiplyScalar(k).addScaledVector(b.clone().sub(c), u).normalize(); n1.copy(T).cross(side).normalize(); const r = this.rad(u);
      for (let j = 0; j <= S; j++) { const an = j / S * 6.28318, cs = Math.cos(an), sn = Math.sin(an), q = i * (S + 1) + j, nx = side.x * cs + n1.x * sn, ny = side.y * cs + n1.y * sn, nz = side.z * cs + n1.z * sn; p.setXYZ(q, P.x + nx * r, P.y + ny * r, P.z + nz * r); nr.setXYZ(q, nx, ny, nz); }
    }
    p.needsUpdate = nr.needsUpdate = true; return { b, dir: b.clone().sub(c).normalize(), side };
  }
}

/* ---------- lights, sky, environment ---------- */
export const hemi = new THREE.HemisphereLight(); scene.add(hemi);
export const key = new THREE.DirectionalLight(); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 5; scene.add(key, key.target);
export const fill = new THREE.DirectionalLight('#ffd9b8', .5); scene.add(fill, fill.target);
export const pts = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffb060', 0, 14, 1.8); scene.add(l); return l; });
const skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sun: { value: V(0, .1, -1) }, sunC: { value: new THREE.Color() }, stars: { value: 0 } };
const skyMat = new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 top,bot,sun,sunC;uniform float stars;${NOISE}
  void main(){vec3 n=normalize(d);float h=clamp(n.y*1.25+.06,0.,1.);vec3 c=mix(bot,top,pow(h,.55));float s=max(dot(n,normalize(sun)),0.);c+=sunC*(pow(s,6.)*.35+pow(s,60.)*.9);
  float cl=n3(n*vec3(3.,9.,3.))*.6+n3(n*vec3(7.,20.,7.))*.4;c=mix(c,bot*1.5+sunC*.25,smoothstep(.52,.85,cl)*.35*(1.-h));
  vec3 g=n*90.;float st=h3(floor(g));c+=stars*step(.988,st)*smoothstep(.45,.0,length(fract(g)-.5))*vec3(1.6,1.7,2.)*h3(floor(g)+3.);gl_FragColor=vec4(c,1.);}` });
export const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 24), skyMat); sky.renderOrder = -1; scene.add(sky);
const pm = new THREE.PMREMGenerator(renderer), envs = {};
function env(name, m) { // small light-box so metal, glass and wet stone have something to reflect
  if (envs[name]) return envs[name]; const s = new THREE.Scene(), g = (c, i, w, h, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); };
  s.background = new THREE.Color(m.bot).multiplyScalar(.5); g(m.top, 1.2, 14, 14, 0, 7, 0); g(m.key, 4, 3, 5, 5, 4, 3); g('#ffb45e', 2.2, 2, 3, -6, 1, 2); g(m.bot, 1.6, 12, 4, 0, 1, -7); g('#0a0a10', 1, 14, 14, 0, -5, 0);
  return envs[name] = pm.fromScene(s, .05).texture;
}
export const MOODS = {
  day: { top: '#3f8fe6', bot: '#ffe6bc', key: '#fff0d0', ki: 2.5, kd: [6, 8, 6], hs: '#e4ecff', hg: '#d09a78', hi: 1.75, fog: '#ffdcb4', fd: .0042, rim: [.5, .42, .3], amb: [1.05, 1.0, .94], sunC: '#a87838', sun: [-.35, .2, -1], stars: 0, ex: 1 },
  gold: { top: '#5f78d0', bot: '#ffbf7c', key: '#ffd49a', ki: 2.5, kd: [6, 6, 5], hs: '#e6cde0', hg: '#c08468', hi: 1.75, fog: '#f8b486', fd: .0055, rim: [.6, .4, .25], amb: [1.03, .94, .84], sunC: '#ffa050', sun: [0, .1, -1], stars: 0, ex: 1 },
  hall: { top: '#5a3c2c', bot: '#8a6a48', key: '#fff0d4', ki: 1.9, kd: [4, 9, 6], hs: '#f4ecec', hg: '#a08a78', hi: 1.6, fog: '#a08468', fd: .004, rim: [.5, .4, .25], amb: [1.0, .95, .88], sunC: '#000000', sun: [0, 1, 0], stars: 0, ex: 1 },
  night: { top: '#4d62b8', bot: '#ffb679', key: '#ffd3a0', ki: 2.5, kd: [6, 7, 6], hs: '#d9c2ea', hg: '#a87f86', hi: 1.9, fog: '#e6a48c', fd: .0075, rim: [.5, .35, .3], amb: [1.0, .93, .86], sunC: '#ffb45c', sun: [0, .1, -1], stars: 0, ex: 1 },
  dark: { top: '#1d2a68', bot: '#6a74c0', key: '#a9baff', ki: 1.5, kd: [-5, 8, 5], hs: '#8b98e0', hg: '#4d4a80', hi: 1.45, fog: '#4d5aa6', fd: .016, rim: [.2, .3, .6], amb: [.6, .66, .92], sunC: '#3a4a90', sun: [0, .2, -1], stars: 1.2, ex: 1 },
  room: { top: '#5a2c1c', bot: '#8a4a28', key: '#ffe6c4', ki: 1.7, kd: [3, 9, 5], hs: '#efdcf0', hg: '#94708c', hi: 1.45, fog: '#7a4a58', fd: .006, rim: [.6, .35, .12], amb: [.98, .88, .76], sunC: '#000000', sun: [0, 1, 0], stars: 0, ex: 1 },
  high: { top: '#4f7fe0', bot: '#ffc6a6', key: '#ffe2b8', ki: 2.3, kd: [6, 8, 6], hs: '#c4ccff', hg: '#a88cc0', hi: 1.5, fog: '#f0c0c0', fd: .0045, rim: [.5, .45, .5], amb: [1.02, .96, .94], sunC: '#ffb070', sun: [.4, .06, -1], stars: 0, ex: 1 },
  dawn: { top: '#3f8fec', bot: '#ffe3b4', key: '#fff0cc', ki: 2.4, kd: [5, 8, 6], hs: '#dcecff', hg: '#c09a90', hi: 1.7, fog: '#ffd8b8', fd: .0022, rim: [.5, .45, .3], amb: [1.05, 1.0, .95], sunC: '#a87838', sun: [-.35, .14, -1], stars: 0, ex: 1 },
};
export let mood = MOODS.night;
export function setMood(name, over = {}) {
  const m = mood = { ...MOODS[name], ...over }; hemi.color.set(m.hs); hemi.groundColor.set(m.hg); hemi.intensity = m.hi; key.color.set(m.key); key.intensity = m.ki; scene.fog.color.set(m.fog); scene.fog.density = m.fd;
  U.rim.value.setRGB(...m.rim); skyU.top.value.set(m.top); skyU.bot.value.set(m.bot); skyU.sunC.value.set(m.sunC); skyU.sun.value.set(...m.sun); skyU.stars.value = m.stars; cardAmb.setRGB(...m.amb);
}
export function aimKey(c, size) { const d = V(...mood.kd).normalize(); { const q = size * 2 / 2048 * 8; c = V(Math.round(c.x / q) * q, Math.round(c.y / q) * q, Math.round(c.z / q) * q); } key.target.position.copy(c); key.position.copy(c).addScaledVector(d, 40); const s = key.shadow.camera; s.left = s.bottom = -size; s.right = s.top = size; s.near = 1; s.far = 90; s.updateProjectionMatrix(); }

/* ---------- post ---------- */
const RT = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
const rtS = RT(W, H, { samples: 4, depthBuffer: true, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }), rtA = RT(W / 2, H / 2), rtB = RT(W / 2, H / 2), rtD = RT(W, H), rtH = RT(W / 2, H / 2);
const chain = [2, 4, 8, 16, 32, 64].map(k => RT(W / k, H / k)), up = [2, 4, 8, 16, 32].map(k => RT(W / k, H / k));
const fs = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), fsS = new THREE.Scene(), fsC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); fsS.add(fs); fs.frustumCulled = false;
const P = (f, u) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
const run = (m, t) => { fs.material = m; renderer.setRenderTarget(t); renderer.render(fsS, fsC); };
const LIN = 'uniform sampler2D tD;uniform float n,f;float lz(vec2 p){float z=texture2D(tD,p).x*2.-1.;return 2.*n*f/(f+n-z*(f-n));}';
const pAO = P(LIN + `uniform vec2 px,pr;vec3 vp(vec2 p){float z=lz(p);return vec3((p*2.-1.)*pr*z,z);}
  void main(){vec3 c=vp(v);if(c.z>120.){gl_FragColor=vec4(1);return;}vec3 N=normalize(cross(dFdx(c),dFdy(c)));if(N.z>0.)N=-N;float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.;float R=clamp(c.z*.09,.08,1.2);
  for(int i=0;i<12;i++){float r=(float(i)+.5)/12.;float an=a+float(i)*2.4;vec2 q=v+vec2(cos(an),sin(an))*r*R/(c.z*pr*2.);vec3 d=vp(q)-c;float l=length(d);o+=max(0.,dot(d/l,N)-.2)*smoothstep(R*1.6,R*.3,l);}
  gl_FragColor=vec4(clamp(1.-o/12.*1.25,0.,1.));}`, { tD: rtS.depthTexture, n: .05, f: 600, px: new THREE.Vector2(), pr: new THREE.Vector2() });
const pBl = P(`uniform sampler2D t;uniform vec2 px;void main(){float s=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++)s+=texture2D(t,v+(vec2(i,j)+.5)*px).r;gl_FragColor=vec4(s/16.);}`, { t: null, px: new THREE.Vector2(2 / W, 2 / H) });
const COC = LIN + 'uniform float foc,ap;float coc(vec2 p){float z=lz(p);return clamp((z-foc)/z*ap,-1.,1.);}';
const pCo = P(COC + `uniform sampler2D t,a;uniform vec2 px;float ink(float z){float e=0.;for(int k=0;k<4;k++){vec2 d=k==0?vec2(1,0):k==1?vec2(0,1):k==2?vec2(.7,.7):vec2(.7,-.7);float a=lz(v+d*px),b=lz(v-d*px);float s=(a+b-2.*z)/z;e=max(e,smoothstep(.012,.035,s));}return e*(1.-smoothstep(9.,30.,z)*.85)*(1.-smoothstep(40.,75.,z));}void main(){vec3 c=texture2D(t,v).rgb;float z=lz(v);float K=ink(z)*(1.-smoothstep(1.3,2.2,max(c.r,c.g)));c=mix(c,vec3(.028,.011,.012),K*.88);c*=mix(texture2D(a,v).r,1.,smoothstep(20.,90.,z));c=min(c,vec3(40.));gl_FragColor=vec4(c,coc(v));}`, { tD: rtS.depthTexture, n: .05, f: 600, foc: 5, ap: 0, t: rtS.texture, a: rtB.texture, px: new THREE.Vector2(W / 1080 * 1.7 / W, W / 1080 * 1.7 / H) });
const pDo = P(`uniform sampler2D t;uniform vec2 as;void main(){vec4 c=texture2D(t,v);vec3 s=c.rgb;float w=1.,m=abs(c.a);for(int i=0;i<40;i++){float r=sqrt((float(i)+.5)/40.);float a=float(i)*2.39996;vec4 q=texture2D(t,v+vec2(cos(a),sin(a))*r*.024*as);float k=q.a>c.a?min(abs(q.a),abs(c.a)*1.0):abs(q.a);float x=smoothstep(r-.12,r+.06,k);s+=q.rgb*x;w+=x;if(q.a<0.)m=max(m,k*x);}gl_FragColor=vec4(s/w,m);}`, { t: rtD.texture, as: new THREE.Vector2(1, W / H) });
const pDn = P(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb)*.25;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);c=min(c,vec3(14.));}gl_FragColor=vec4(c,1);}`, { t: null, px: new THREE.Vector2(), th: 0 });
const pUp = P(`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture2D(t,v+vec2(i,j)*px).rgb*float((2-abs(i))*(2-abs(j)));gl_FragColor=vec4(c/16.*.95+texture2D(b,v).rgb*.55,1);}`, { t: null, b: null, px: new THREE.Vector2() });
const pFi = P(`uniform sampler2D s,d,b;uniform float ex,bl,T,fl,fd;float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23))+T*7.1)*43758.5);}
  vec3 neu(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24,n=1.-d*d/(p+d-.76);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}
  void main(){vec4 a=texture2D(s,v),q=texture2D(d,v);vec3 c=mix(a.rgb,q.rgb,smoothstep(.06,.28,max(abs(a.a),q.a)));c+=texture2D(b,v).rgb*bl;c+=vec3(1.,.86,.6)*fl;c*=ex;
  vec2 u=v-.5;c*=1.-dot(u,u)*.34;float hx=max(0.,c.r-.95);c.g=max(c.g,min(c.g+hx*.55,c.r*.86));c.b=max(c.b,min(c.b+hx*.22,c.r*.5));c=neu(c);float l=dot(c,vec3(.3,.6,.1));c=max(mix(vec3(l),c,1.1),0.);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.18);c+=(h(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(c*fd,1);}`, { s: rtD.texture, d: rtH.texture, b: up[0].texture, ex: 1, bl: .3, T: 0, fl: 0, fd: 1 });
export function draw({ focus = 5, ap = .5, flash = 0, fade = 1, bloom = .3, t = 0, fillI = .55 }) {
  fill.intensity = fillI; fill.position.copy(camera.position).add(V(-.6, .9, 0).applyQuaternion(camera.quaternion).multiplyScalar(2)); fill.target.position.copy(V(0, 0, -6).applyQuaternion(camera.quaternion).add(camera.position)); fill.target.updateMatrixWorld();
  sky.position.copy(camera.position); camera.updateProjectionMatrix(); renderer.setRenderTarget(rtS); renderer.clear(); renderer.render(scene, camera);
  const th = Math.tan(camera.fov * Math.PI / 360); pAO.uniforms.pr.value.set(th * camera.aspect, th); run(pAO, rtA); pBl.uniforms.t.value = rtA.texture; run(pBl, rtB);
  pCo.uniforms.foc.value = focus; pCo.uniforms.ap.value = ap; run(pCo, rtD); run(pDo, rtH);
  let src = rtD; chain.forEach((c, i) => { pDn.uniforms.t.value = src.texture; pDn.uniforms.px.value.set(.5 / c.width, .5 / c.height); pDn.uniforms.th.value = i ? 0 : 1.0; run(pDn, c); src = c; });
  let lo = chain[5]; for (let i = 4; i >= 0; i--) { pUp.uniforms.t.value = lo.texture; pUp.uniforms.b.value = chain[i].texture; pUp.uniforms.px.value.set(1 / lo.width, 1 / lo.height); run(pUp, up[i]); lo = up[i]; }
  const u = pFi.uniforms; u.ex.value = mood.ex; u.bl.value = bloom; u.T.value = t % 10; u.fl.value = flash; u.fd.value = fade; run(pFi, null);
}
