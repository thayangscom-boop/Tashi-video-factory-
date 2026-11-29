// Tashi T. Films test set: a modern 3D shopping street (both sides, shopfronts with signs and awnings, upper-floor
// facades, road with markings, curbs, paved sidewalks, street lamps, parked cars, trees, bench, bin, hydrant, a
// T-junction building closing the vista) plus the cast as flat 2D cards. Built on the free skill's engine: two-tone
// materials (shade.ts), painted textures (paint.ts), card characters (toon.ts / cast.ts), light presets (lights.ts).
// update(f, cam, scene) poses everything for frame f (pure function of f).
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex, rep, facadeHD, stoneHD, cloudHD } from "./paint";
import { fxStars, fxBurst, Outfit, Expr } from "./toon";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, person, blob, viewOf, lidAt, prepStage } from "./cast";
import { FPS, SIDE_Y, LAMP, HERO_Z, FRIEND, BONK, camAt, shotAt, heroX, heroPose, friendExpr, LAUGH0, V3 } from "./scene";

// ---------------- painted textures (calm, low contrast: no fine patterns that shimmer) ----------------
const asphalt = () => ctex("asphaltT", 1024, 1024, (g, r) => {
  g.fillStyle = "#6f7480"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 40 + r() * 140, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const c = r() > 0.5 ? "255,255,255" : "40,40,60";
    gr.addColorStop(0, `rgba(${c},${0.03 + r() * 0.04})`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
  g.strokeStyle = "rgba(40,40,50,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 5; i++) { let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
});
const awningT = (a: string, b: string) => ctex("awn" + a + b, 512, 256, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 64, 0, 64, 256); }
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 220, 512, 36);
});
/** ground-floor shopfront: frame, two big windows with sky reflections + goods silhouettes, a door with a handle */
const shopT = (key: string, frame: string, w: number) => ctex("shop" + key, Math.round(w * 96), 317, (g, r) => {
  const W = Math.round(w * 96), H = 317;
  g.fillStyle = frame; g.fillRect(0, 0, W, H);
  const dw = 110, dx = Math.round(W * (0.3 + 0.4 * r())) - dw / 2;
  const glass = (x0: number, x1: number, y0: number, y1: number) => {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, "#9ec3df"); gr.addColorStop(0.45, "#4e7592"); gr.addColorStop(1, "#2a3f55");
    g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    // shelves of goods (warm blobs) and two soft diagonal reflections
    for (let i = 0; i < (x1 - x0) / 34; i++) {
      g.fillStyle = ["#f2c36b", "#e57f5c", "#f6e7c8", "#8fc99a", "#d66d8f"][Math.floor(r() * 5)];
      const bx = x0 + 10 + i * 34, bh = 18 + r() * 26; g.fillRect(bx, y1 - 40 - bh, 22, bh);
    }
    g.fillStyle = "rgba(255,255,255,0.18)";
    for (const o of [0.15, 0.55]) { const x = x0 + (x1 - x0) * o; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 50, y0); g.lineTo(x - 30, y1); g.lineTo(x - 80, y1); g.fill(); }
    g.strokeStyle = "#151515"; g.lineWidth = 6; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
  };
  glass(18, dx - 18, 30, H - 46);
  glass(dx + dw + 18, W - 18, 30, H - 46);
  g.fillStyle = "#3c2f2a"; g.fillRect(dx, 40, dw, H - 40);
  glass(dx + 14, dx + dw - 14, 56, H - 120);
  g.fillStyle = "#d9c27a"; g.fillRect(dx + dw - 30, 190, 10, 40);
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, H - 22, W, 22); // kick plate
});
/** shop sign: bold lettering on a coloured board (unlit material so it always reads) */
const signT = (text: string, bg: string, fg: string, w: number) => ctex("sign" + text, Math.round(w * 110), 80, (g) => {
  const W = Math.round(w * 110);
  g.fillStyle = bg; g.fillRect(0, 0, W, 80);
  g.strokeStyle = "#151515"; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, 74);
  g.fillStyle = fg; g.font = "700 50px 'Inter Display', 'DejaVu Sans', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, W / 2, 43);
});

type Shop = { name: string; sign: string; ink: string; frame: string; awn?: [string, string] };
const SHOPS: Shop[] = [
  { name: "BAKERY", sign: "#f6d36b", ink: "#5a3218", frame: "#7a4a2e", awn: ["#f6d36b", "#ffffff"] },
  { name: "BOOKS", sign: "#2f5d8a", ink: "#ffffff", frame: "#2b3a4a" },
  { name: "CAFE", sign: "#2f7a55", ink: "#ffffff", frame: "#24493a", awn: ["#2f7a55", "#f4efe3"] },
  { name: "TASHI CINEMA", sign: "#c8312e", ink: "#ffe9a8", frame: "#5a1f22", awn: ["#c8312e", "#ffe9a8"] },
  { name: "FLOWERS", sign: "#f2a7c3", ink: "#6a2140", frame: "#7b5a6a" },
  { name: "PIZZA", sign: "#f08a24", ink: "#ffffff", frame: "#4a3a32", awn: ["#e0453a", "#ffffff"] },
  { name: "SHOES", sign: "#3b3f52", ink: "#ffd65a", frame: "#2a2d3a" },
  { name: "MUSIC", sign: "#7b5ac9", ink: "#ffffff", frame: "#3a2d5a", awn: ["#7b5ac9", "#e8e2f6"] },
  { name: "DELI", sign: "#f4efe3", ink: "#2f7a55", frame: "#556b4a" },
  { name: "TOYS", sign: "#4fb3d9", ink: "#ffffff", frame: "#2f5a6a", awn: ["#4fb3d9", "#ffffff"] },
];
const WALLS = ["#e8d6b8", "#9fc7c0", "#e9a48a", "#d9c06e", "#a9b7d6", "#f0e6d6", "#c98f6b", "#b9d39a", "#e6b8c8", "#cfd6dc"];
const SHUT = ["#3e5a78", "#6a3b2e", "#2f5d4a", "#4a4a5a", "#7a5a2a"];

// ---------------- the set ----------------
export class StreetWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh; private clouds: THREE.Mesh[] = [];
  private fog = new THREE.Fog("#b8d0ec", 25, 300);
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  /** one fixed world sun: from behind the street cameras (-z) and from -x, so shopfronts are lit and faces read */
  private sunDir = new THREE.Vector3(-0.42, 0.74, -0.52).normalize();

  constructor() {
    const R = this.root;
    // ---- sky (the skill's 5-stop elevation gradient) + clouds ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.2, d = 560 + (i % 3) * 70, w = 120 + (i % 4) * 35;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudHD(i % 4, LOOK.day.cloud), color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 40, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.55);
    this.sun = new THREE.DirectionalLight("#fff3e0", 2.8);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);

    // ---- ground ----
    const b = new Batch();
    const road = lam("asphalt", () => ({ map: asphalt() }));
    const pave = lam("paveT", () => ({ map: stoneHD("paveT", ["#dcd6cc", "#d2ccc1", "#e3ddd3", "#cbc4b8"], "#aaa398") }));
    const curb = lam("curb", () => ({ color: "#c9c6c0" }));
    const paint = lam("roadPaint", () => ({ color: "#f4f1e8" }));
    const yellow = lam("roadYellow", () => ({ color: "#f2c84b" }));
    b.add(boxGeo(V(-120, -0.2, -4), V(120, 0, 4), 6), road);
    for (const s of [-1, 1]) {
      const z0 = s > 0 ? 4 : -8, z1 = s > 0 ? 8 : -4;
      b.add(boxGeo(V(-120, -0.2, z0), V(120, SIDE_Y, z1), 3), pave);
      const cz = s > 0 ? 4 : -4.18;
      b.add(boxGeo(V(-120, -0.2, cz), V(120, SIDE_Y + 0.01, cz + 0.18)), curb);
      b.add(boxGeo(V(-120, 0, s * 3.55 - 0.06), V(120, 0.006, s * 3.55 + 0.06)), yellow); // edge line
    }
    for (let x = -118; x < 118; x += 5) b.add(boxGeo(V(x, 0, -0.07), V(x + 2.4, 0.006, 0.07)), paint); // centre dashes
    for (let k = 0; k < 9; k++) b.add(boxGeo(V(24, 0, -3.5 + k * 0.85), V(27.5, 0.006, -3.5 + k * 0.85 + 0.45)), paint); // crosswalk
    // far T-junction: the cross street + a closing building
    b.add(boxGeo(V(40, -0.2, -60), V(52, 0, 60), 6), road);

    // ---- buildings (front faces at z = +-8) ----
    const north: [number, number, number][] = [[-48, -40, 11], [-40, -31, 13.5], [-31, -23, 9.5], [-23, -15, 12], [-15, -7.5, 10.5], [-7.5, -0.5, 14], [-0.5, 7.5, 11.5],
      [7.5, 14, 9], [14, 22, 13], [22, 30, 10], [30, 40, 15]];
    const south: [number, number, number][] = [[-48, -39, 12], [-39, -30, 10], [-30, -21, 14], [-21, -13, 9.5], [-13, -5, 12.5], [-5, 4, 10], [4, 12, 13.5],
      [12, 21, 9], [21, 30, 12], [30, 40, 10.5]];
    north.forEach(([x0, x1, h], i) => this.building(b, x0, x1, 8, 1, h, i, i === 6 ? 3 : i % SHOPS.length));
    south.forEach(([x0, x1, h], i) => this.building(b, x0, x1, -8, -1, h, i + 3, (i + 5) % SHOPS.length));
    this.building(b, 52, 64, 0, 0, 16, 2, 2); // vista closer facing -x

    // ---- street furniture ----
    const iron = twoTone(new THREE.MeshPhongMaterial({ color: "#2f4a3c", specular: "#777777", shininess: 40 }), 0.15);
    const glassM = new THREE.MeshBasicMaterial({ color: "#fff4cf" });
    const lamp = (x: number, z: number, s: number) => {
      const m = new THREE.Matrix4();
      b.add(new THREE.CylinderGeometry(0.075, 0.1, 4.6, 14), iron, m.makeTranslation(x, SIDE_Y + 2.3, z));
      b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 14), iron, m.makeTranslation(x, SIDE_Y + 0.25, z));
      b.add(boxGeo(V(x - 0.05, SIDE_Y + 4.45, z), V(x + 0.05, SIDE_Y + 4.55, z - s * 0.9)), iron);
      b.add(boxGeo(V(x - 0.22, SIDE_Y + 4.25, z - s * 0.75), V(x + 0.22, SIDE_Y + 4.45, z - s * 1.15)), iron);
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.32), glassM);
      bulb.position.set(x, SIDE_Y + 4.22, z - s * 0.95); bulb.layers.set(NOINK); R.add(bulb);
    };
    lamp(LAMP[0], LAMP[2], 1);
    for (const x of [-30, -14, 18, 34]) lamp(x, 4.55, 1);
    for (const x of [-22, -6, 10, 26]) lamp(x, -4.55, -1);
    const trunk = lam("trunk", () => ({ color: "#7a5236" }));
    const leaves = [lam("leafA", () => ({ color: "#5fae4e" })), lam("leafB", () => ({ color: "#4f9c45" })), lam("leafC", () => ({ color: "#72bd58" }))];
    const planter = lam("planter", () => ({ color: "#8a8f96" }));
    const tree = (x: number, z: number, k: number) => {
      const m = new THREE.Matrix4();
      b.add(boxGeo(V(x - 0.6, SIDE_Y, z - 0.6), V(x + 0.6, SIDE_Y + 0.45, z + 0.6)), planter);
      b.add(new THREE.CylinderGeometry(0.12, 0.16, 3.2, 10), trunk, m.makeTranslation(x, SIDE_Y + 1.6, z));
      [[0, 3.6, 0, 1.35], [0.7, 3.2, 0.3, 1.0], [-0.65, 3.3, -0.2, 1.05], [0.1, 4.3, -0.1, 0.95]].forEach(([dx, y, dz, r2], j) =>
        b.add(new THREE.SphereGeometry(r2 * (0.9 + 0.1 * k), 18, 12), leaves[(j + k) % 3], m.makeTranslation(x + dx, SIDE_Y + y, z + dz)));
    };
    for (const [x, k] of [[8.8, 0], [24, 1], [-24, 2], [38, 0]] as const) tree(x, 5.0, k);
    for (const [x, k] of [[-16, 1], [2, 2], [16, 0], [30, 1]] as const) tree(x, -5.0, k);
    // parked cars
    const tyre = lam("tyre", () => ({ color: "#2a2b30" }));
    const win = lam("carGlass", () => ({ color: "#9fc0d8" }));
    const car = (x: number, z: number, col: string, flip: number) => {
      const body = lam("car" + col, () => ({ color: col })), m = new THREE.Matrix4();
      b.add(boxGeo(V(x - 2.1, 0.32, z - 0.85), V(x + 2.1, 1.0, z + 0.85)), body);
      b.add(boxGeo(V(x - 1.1 + flip * 0.2, 1.0, z - 0.78), V(x + 1.0 + flip * 0.2, 1.55, z + 0.78)), win);
      b.add(boxGeo(V(x - 1.05 + flip * 0.2, 1.55, z - 0.74), V(x + 0.95 + flip * 0.2, 1.62, z + 0.74)), body);
      for (const dx of [-1.35, 1.35]) for (const dz of [-0.82, 0.82])
        b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18).rotateX(Math.PI / 2), tyre, m.makeTranslation(x + dx, 0.34, z + dz));
    };
    car(13.5, 2.9, "#d9463e", 1); car(20.5, 2.9, "#4a7fc1", -1); car(-3.5, -2.9, "#f2c14e", 1); car(7, -2.9, "#e9e6df", -1); car(-20, 2.9, "#5aa86b", 1);
    // bench, bin, hydrant, bollards, a sandwich board outside the cinema
    const wood = lam("benchWood", () => ({ color: "#b07a4a" })), dark = lam("darkMetal", () => ({ color: "#3a3d45" })), red = lam("hydrant", () => ({ color: "#d63a32" }));
    b.add(boxGeo(V(5.6, SIDE_Y + 0.45, 7.1), V(7.6, SIDE_Y + 0.52, 7.55)), wood);
    b.add(boxGeo(V(5.6, SIDE_Y + 0.6, 7.55), V(7.6, SIDE_Y + 1.0, 7.62)), wood);
    for (const x of [5.75, 7.45]) b.add(boxGeo(V(x - 0.05, SIDE_Y, 7.1), V(x + 0.05, SIDE_Y + 0.5, 7.6)), dark);
    const mm = new THREE.Matrix4();
    b.add(new THREE.CylinderGeometry(0.3, 0.27, 0.95, 16), dark, mm.makeTranslation(-1.2, SIDE_Y + 0.48, 4.45));
    b.add(new THREE.CylinderGeometry(0.14, 0.16, 0.6, 12), red, mm.makeTranslation(-7, SIDE_Y + 0.3, 4.5));
    b.add(new THREE.SphereGeometry(0.15, 12, 8), red, mm.makeTranslation(-7, SIDE_Y + 0.62, 4.5));
    const board = lam("aboard", () => ({ map: ctex("aboardT", 256, 360, (g) => {
      g.fillStyle = "#2b2b30"; g.fillRect(0, 0, 256, 360); g.strokeStyle = "#b08a5a"; g.lineWidth = 16; g.strokeRect(8, 8, 240, 344);
      g.fillStyle = "#ffffff"; g.font = "700 46px 'Inter Display', sans-serif"; g.textAlign = "center"; g.fillText("NOW", 128, 120); g.fillText("SHOWING", 128, 175);
      g.fillStyle = "#ffd65a"; g.font = "700 40px 'Inter Display', sans-serif"; g.fillText("★ ★ ★", 128, 250);
    }) }));
    b.add(boxGeo(V(1.4, SIDE_Y, 7.0), V(2.05, SIDE_Y + 0.95, 7.12)), board);
    // rooftop clutter for the wide shots
    const roofBox = lam("roofBox", () => ({ color: "#b9bcc2" }));
    north.concat(south).forEach(([x0, x1, h], i) => {
      if (i % 3 === 0) b.add(boxGeo(V(x0 + 1.5, h, (i < north.length ? 10 : -12)), V(x0 + 3.2, h + 1.1, (i < north.length ? 11.4 : -10.6))), roofBox);
      if (i % 4 === 1) b.add(new THREE.CylinderGeometry(0.9, 0.9, 1.8, 16), lam("tank", () => ({ color: "#9a6b4a" })), mm.makeTranslation((x0 + x1) / 2, h + 1.6, i < north.length ? 12 : -12));
    });
    b.build(R);
  }

  /** one building: body, cornice, painted upper facade, shop (window texture, sign board, optional striped awning) */
  private building(b: Batch, x0: number, x1: number, zf: number, dir: number, h: number, ci: number, si: number) {
    const R = this.root, w = x1 - x0, cx = (x0 + x1) / 2, wall = WALLS[ci % WALLS.length], shop = SHOPS[si % SHOPS.length];
    const wallM = lam("bw" + wall, () => ({ color: wall })), trim = lam("trim", () => ({ color: "#f3efe6" }));
    const m = new THREE.Matrix4();
    if (dir === 0) { // vista closer: faces -x
      b.add(boxGeo(V(x0, 0, -30), V(x1, h, 30)), wallM);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(60, h - 4), lam("facVista", () => ({ map: facadeHD("vista", 60, h - 4, { wall, shutter: SHUT[1] }) })));
      f.position.set(x0 - 0.02, 4 + (h - 4) / 2, 0); f.rotation.y = -Math.PI / 2; f.receiveShadow = true; R.add(f);
      return;
    }
    const zb = zf + dir * 11;
    b.add(boxGeo(V(x0 + 0.05, 0, Math.min(zf, zb)), V(x1 - 0.05, h, Math.max(zf, zb))), wallM);
    b.add(boxGeo(V(x0, h - 0.05, Math.min(zf - dir * 0.25, zb)), V(x1, h + 0.35, Math.max(zf - dir * 0.25, zb))), trim); // cornice
    b.add(boxGeo(V(x0, 3.95, Math.min(zf - dir * 0.18, zf)), V(x1, 4.2, Math.max(zf - dir * 0.18, zf))), trim); // floor band
    const yaw = dir > 0 ? Math.PI : 0, zo = zf - dir * 0.02;
    const up = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 4.2), lam(`fac${ci}_${w}_${h}`, () => ({ map: facadeHD(`f${ci}_${w}_${h}`, w - 0.1, h - 4.2, { wall, shutter: SHUT[ci % SHUT.length] }) })));
    up.position.set(cx, 4.2 + (h - 4.2) / 2, zo); up.rotation.y = yaw; up.receiveShadow = true; R.add(up);
    const sw = w - 0.6;
    const front = new THREE.Mesh(new THREE.PlaneGeometry(sw, 3.3), lam(`shop${si}_${sw}`, () => ({ map: shopT(`${si}_${sw}`, shop.frame, sw) })));
    front.position.set(cx, SIDE_Y + 1.65, zo); front.rotation.y = yaw; front.receiveShadow = true; R.add(front);
    // sign board: box + unlit lettering face
    b.add(boxGeo(V(cx - sw / 2, 3.45, Math.min(zf, zf - dir * 0.14)), V(cx + sw / 2, 3.95, Math.max(zf, zf - dir * 0.14))), lam("signBox", () => ({ color: "#2a2a2e" })));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(sw - 0.1, 0.44), new THREE.MeshBasicMaterial({ map: signT(shop.name, shop.sign, shop.ink, sw - 0.1), color: 0xeeeeee }));
    sg.position.set(cx, 3.7, zf - dir * 0.145); sg.rotation.y = yaw; sg.layers.set(NOINK); R.add(sg);
    if (shop.awn) { // sloped striped awning over the windows, with a valance
      const aw = lam("awnM" + shop.awn[0], () => ({ map: rep(awningT(shop.awn![0], shop.awn![1]), Math.max(1, Math.round(sw / 2.6)), 1), side: THREE.DoubleSide }));
      const depth = 1.3, drop = 0.55, len = Math.hypot(depth, drop), ang = Math.atan2(drop, depth);
      const g = new THREE.PlaneGeometry(sw - 0.2, len).rotateX(-Math.PI / 2 + ang * (dir > 0 ? -1 : 1));
      m.makeRotationY(0).setPosition(cx, 3.38 - drop / 2, zf - dir * depth / 2);
      b.add(g, aw, m);
      b.add(new THREE.PlaneGeometry(sw - 0.2, 0.22).rotateY(yaw), aw, new THREE.Matrix4().makeTranslation(cx, 3.38 - drop - 0.11, zf - dir * depth));
    }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, L = LIGHTS.day, K = LOOK.day, s = shotAt(f);
    const c = camAt(f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // ---- light rig (same uniforms as the skill's world.ts) ----
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 9, 14, 70);
    this.sun.position.copy(focus).addScaledVector(this.sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    // snap the shadow box to texels so moving cameras do not make shadow edges crawl (Tashi kit rule: no shaking backgrounds)
    const texel = (2 * Rr) / 4096;
    this.sun.target.position.set(Math.round(focus.x / texel) * texel, Math.round(focus.y / texel) * texel, Math.round(focus.z / texel) * texel);
    this.sun.position.copy(this.sun.target.position).addScaledVector(this.sunDir, 220);
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = 40; this.fog.far = 320;
    scene.fog = this.fog; scene.background = null;
    for (const m of this.clouds) m.lookAt(cam.position.x, m.position.y, cam.position.z);

    // ---- cast ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const ci = { pos: cam.position, right, sun: this.sunDir };
    prepStage("day", ci);
    const st: Stage = { places: [], fx: [] };
    const HERO: Outfit = { jacket: "#f08a24", pants: "#2e3d5c", boots: "#f4f4f4", hat: null };
    const PAL: Outfit = { jacket: "#3fa36b", pants: "#3b3f52", boots: "#2a2a2e", hat: "cap", cap: "#2f6fd6" };
    const hx = heroX(t), hp = heroPose(t, s.id === 4), hb = lidAt(t, 3);
    if (hp.front) {
      const wob = hp.expr === "dazed" ? 5 * Math.sin(t * 5.5) : 0;
      st.places.push(person(ci, { i: 3, o: HERO, okey: "hero" }, hx, SIDE_Y, HERO_Z, { side: false, mirror: false },
        { mode: "stand", expr: hp.expr as Expr, prop: "phone", blink: hb, headTilt: wob, tilt: wob * 0.4, facing: 0 }, {}));
    } else {
      const vw = viewOf(ci, hx, HERO_Z, 1, 0);
      st.places.push(person(ci, { i: 3, o: HERO, okey: "hero" }, hx, SIDE_Y, HERO_Z, vw,
        { mode: hp.walking ? "stroll" : "stand", phase: hp.phase, expr: hp.expr as Expr, prop: "phone", blink: hb },
        { mode: hp.walking ? "march" : "stand", phase: hp.phase, expr: hp.expr as Expr, blink: hb, stride: 0.78 * vw.fs, phone: true }));
    }
    blob(st, hx, SIDE_Y, HERO_Z);
    const fe = friendExpr(t), laughing = fe === "laugh";
    const shake = laughing ? Math.sin((t - LAUGH0) * Math.PI * 2 * 3.4) : 0;
    st.places.push(person(ci, { i: 6, o: PAL, okey: "pal" }, FRIEND[0], SIDE_Y, FRIEND[2], { side: false, mirror: false },
      { mode: "stand", expr: fe as Expr, blink: laughing ? 0 : lidAt(t, 6), look: 0.7, tilt: laughing ? 4 + 3 * shake : 0, headTilt: laughing ? 4 * shake : 0,
        wave: laughing ? 0.5 + 0.5 * shake : undefined, facing: 0 }, {}));
    blob(st, FRIEND[0], SIDE_Y, FRIEND[2]);
    // ---- effects: impact burst on the bonk, circling stars after it ----
    const q = (v: number, n = 30) => Math.round(v * n) / n;
    if (t >= BONK && t < BONK + 0.3) {
      const u = q((t - BONK) / 0.3);
      st.fx.push({ key: `burst${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u), x: LAMP[0] - 0.12, y: SIDE_Y + 1.75, z: HERO_Z - 0.15, w: 1.1, h: 1.1 });
    }
    if (t >= BONK + 0.15) {
      const u = q(((t - BONK) * 0.9) % 1);
      st.fx.push({ key: `stars${u}`, cw: 420, ch: 210, draw: (p) => fxStars(p, u), x: hx, y: SIDE_Y + 2.02, z: HERO_Z - 0.08, w: 0.9, h: 0.45 });
    }
    // ---- place cards (same pooling / billboarding as the skill's world.ts) ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++), [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft); e2.mesh.visible = true; e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}
export type { V3 };
