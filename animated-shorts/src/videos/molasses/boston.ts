// Commercial Street, Boston's North End, January 1919, as one three.js world on the free skill's engine:
// brick tenements with shops (north side), the Purity yard with the giant riveted molasses tank, the Atlantic
// Avenue elevated railway, the harbor with a steamer, a wooden firehouse, and the present-day park where the tank
// stood. update(t, cam, scene) poses everything for screen time t (pure function of t).
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex, rep, facadeHD, stoneHD, cobbleHD, grassHD, cloudHD } from "./paint";
import { Pen, fxSmell, fxGoo, fxRivet, Outfit, Expr, Prop, KID } from "./toon";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, person, blob, viewOf, lidAt, prepStage, CamInfo } from "./cast";
import {
  FPS, SIDE_Y, TANK, TANK_R, TANK_H, TANK_FRONT, EL_Y, FIREHOUSE, THERMO, TEST_EASEL, PLAN_EASEL, SHOTS, Shot, shotAt, camAt,
  waveFront, waveH, floodLevel, runnerZ, smooth, clamp01, V3,
} from "./mshots";

// ---------------- painted textures ----------------
/** riveted steel plates around the tank (u wraps the circumference), grey with brown leak streaks, or painted brown */
const tankT = (painted: boolean) => ctex(painted ? "tankBrown" : "tankGrey", 2048, 512, (g, r) => {
  const W = 2048, H = 512, base = painted ? "#7a4424" : "#9aa1a8", seam = painted ? "#5e3218" : "#6d747c";
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { // soft plate-to-plate tone variation
    const x = r() * W, y = r() * H, rad = 60 + r() * 160, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${painted ? "255,220,180" : "255,255,255"},0.06)`); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
  const rows = 7, cols = 40;
  g.strokeStyle = seam; g.lineWidth = 3;
  for (let k = 1; k < rows; k++) { const y = (k / rows) * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let k = 0; k < rows; k++) for (let c = 0; c < cols; c++) {
    const x = ((c + (k % 2) * 0.5) / cols) * W, y0 = (k / rows) * H, y1 = ((k + 1) / rows) * H;
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke();
    g.fillStyle = painted ? "#4e2912" : "#5b6168";
    for (let y = y0 + 6; y < y1; y += 9) { g.beginPath(); g.arc(x - 5, y, 1.6, 0, 7); g.arc(x + 5, y, 1.6, 0, 7); g.fill(); }
  }
  g.fillStyle = painted ? "#4e2912" : "#5b6168";
  for (let k = 1; k < rows; k++) for (let x = 3; x < W; x += 9) { const y = (k / rows) * H; g.beginPath(); g.arc(x, y - 4, 1.6, 0, 7); g.arc(x, y + 4, 1.6, 0, 7); g.fill(); }
  if (!painted) { // leaks: brown streaks running down from seams (the front of the tank is u ~ 0.75 here)
    for (let i = 0; i < 70; i++) {
      const x = r() * W, y = (Math.floor(r() * (rows - 1)) + 1) / rows * H, len = 25 + r() * 120, w = 2 + r() * 4;
      const gr = g.createLinearGradient(0, y, 0, y + len);
      gr.addColorStop(0, "rgba(90,40,12,0.95)"); gr.addColorStop(1, "rgba(90,40,12,0)");
      g.fillStyle = gr; g.fillRect(x, y, w, len); g.beginPath(); g.arc(x + w / 2, y + len * 0.7, w * 0.8, 0, 7); g.fill();
    }
  }
});
/** molasses surface: deep brown with long glossy flow streaks (scrolls with time) */
const gooT = () => ctex("gooFlow", 512, 512, (g, r) => {
  g.fillStyle = "#5a2608"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 38; i++) {
    const y = r() * 512, a = 6 + r() * 14, ph = r() * 6, w = 3 + r() * 7;
    g.strokeStyle = r() > 0.4 ? `rgba(150,80,30,${0.35 + r() * 0.3})` : `rgba(30,10,2,${0.35 + r() * 0.3})`; g.lineWidth = w;
    g.beginPath(); for (let x = -10; x <= 522; x += 8) { const yy = y + a * Math.sin(x / 512 * Math.PI * 2 * 2 + ph); if (x < 0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke();
  }
  for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(255,210,160,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 18 + r() * 30, 4 + r() * 5, 0, 0, 7); g.fill(); }
});
const dirtT = () => ctex("dirtYard", 1024, 1024, (g, r) => {
  g.fillStyle = "#a89478"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 20 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(255,240,220,0.10)" : "rgba(70,50,30,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
});
const latticeT = () => ctex("elLattice", 512, 128, (g) => {
  g.fillStyle = "#3f4a44"; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "#56635c"; g.lineWidth = 10;
  for (let x = -128; x < 640; x += 64) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x + 64, 116); g.moveTo(x + 64, 12); g.lineTo(x, 116); g.stroke(); }
  g.fillStyle = "#2c3430"; g.fillRect(0, 0, 512, 14); g.fillRect(0, 114, 512, 14);
});
const signT = (text: string, bg: string, fg: string, w: number) => ctex("sign" + text, Math.round(w * 110), 80, (g) => {
  const W = Math.round(w * 110);
  g.fillStyle = bg; g.fillRect(0, 0, W, 80); g.strokeStyle = "#151515"; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, 74);
  g.fillStyle = fg; g.font = "700 46px 'Inter Display', 'DejaVu Serif', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, W / 2, 43);
});
const shopT = (key: string, frame: string, w: number) => ctex("shop" + key, Math.round(w * 96), 317, (g, r) => {
  const W = Math.round(w * 96), H = 317;
  g.fillStyle = frame; g.fillRect(0, 0, W, H);
  const dw = 100, dx = Math.round(W * (0.3 + 0.4 * r())) - dw / 2;
  const glass = (x0: number, x1: number, y0: number, y1: number) => {
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, "#a9c1cf"); gr.addColorStop(0.5, "#56707f"); gr.addColorStop(1, "#2e3b45");
    g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let i = 0; i < (x1 - x0) / 34; i++) { g.fillStyle = ["#d9b56b", "#c76f4c", "#efe2c4", "#8f7a5a"][Math.floor(r() * 4)]; const bh = 16 + r() * 24; g.fillRect(x0 + 10 + i * 34, y1 - 36 - bh, 22, bh); }
    g.strokeStyle = "#151515"; g.lineWidth = 6; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    g.lineWidth = 4; for (let x = x0 + 60; x < x1 - 20; x += 60) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); } // mullions (1919 small panes)
  };
  glass(18, dx - 18, 30, H - 46); glass(dx + dw + 18, W - 18, 30, H - 46);
  g.fillStyle = "#3a2a22"; g.fillRect(dx, 40, dw, H - 40); glass(dx + 14, dx + dw - 14, 56, H - 140);
});
const thermoT = () => ctex("thermoBoard", 256, 768, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 768); g.strokeStyle = "#151515"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 758);
  g.fillStyle = "#151515"; g.font = "700 40px 'Inter Display', sans-serif"; g.textAlign = "right"; g.textBaseline = "middle";
  for (let v = 0; v <= 50; v += 2) {
    const y = 680 - v * 11.6, big = v % 10 === 0;
    g.fillRect(140, y - 2, big ? 44 : 24, 4);
    if (big) g.fillText(`${v}°`, 128, y);
  }
  g.font = "700 46px 'Inter Display', sans-serif"; g.textAlign = "center"; g.fillText("°F", 128, 730);
});
export const THERMO_Y0 = (v: number) => (680 - v * 11.6) / 768; // board v-coordinate (0 top) of a temperature
const chartT = () => ctex("testChart", 600, 800, (g) => {
  g.fillStyle = "#f6f1e4"; g.fillRect(0, 0, 600, 800); g.strokeStyle = "#151515"; g.lineWidth = 12; g.strokeRect(6, 6, 588, 788);
  g.fillStyle = "#151515"; g.font = "700 64px 'Inter Display', sans-serif"; g.textAlign = "center"; g.fillText("WATER TEST", 300, 92);
  g.lineWidth = 10; g.strokeStyle = "#151515"; g.beginPath(); g.moveTo(120, 690); g.lineTo(120, 210); g.quadraticCurveTo(300, 140, 480, 210); g.lineTo(480, 690); g.closePath(); g.stroke();
  g.fillStyle = "#4aa3e0"; g.fillRect(126, 676, 348, 10);
  g.fillStyle = "#c8312e"; g.font = "700 56px 'Inter Display', sans-serif"; g.fillText("6 in.", 300, 640);
  g.strokeStyle = "#c8312e"; g.lineWidth = 6; g.beginPath(); g.moveTo(300, 655); g.lineTo(300, 672); g.stroke();
  g.fillStyle = "#2f8a4a"; g.font = "700 54px 'Inter Display', sans-serif"; g.fillText("PASSED ✓", 300, 760);
});
const planT = (stamped: boolean) => ctex(stamped ? "planStamp" : "plan", 800, 600, (g) => {
  g.fillStyle = "#1f4f8f"; g.fillRect(0, 0, 800, 600);
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2;
  for (let x = 0; x < 800; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 600); g.stroke(); }
  for (let y = 0; y < 600; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(800, y); g.stroke(); }
  g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.strokeRect(110, 170, 300, 330); g.strokeRect(470, 250, 220, 250);
  g.beginPath(); g.moveTo(110, 170); g.lineTo(260, 90); g.lineTo(410, 170); g.stroke();
  for (let y = 210; y < 480; y += 60) for (let x = 140; x < 400; x += 70) g.strokeRect(x, y, 36, 40);
  g.fillStyle = "#ffffff"; g.font = "700 44px 'Inter Display', sans-serif"; g.fillText("BUILDING PLANS", 40, 60);
  g.font = "28px 'Inter Display', sans-serif"; g.fillText("Calculations attached", 470, 550);
  if (stamped) {
    g.save(); g.translate(560, 150); g.rotate(-0.22);
    g.strokeStyle = "#e0302a"; g.lineWidth = 10; g.strokeRect(-170, -55, 340, 110);
    g.fillStyle = "#e0302a"; g.font = "800 62px 'Inter Display', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("APPROVED", 0, 4);
    g.restore();
    g.strokeStyle = "#ffffff"; g.lineWidth = 4; g.beginPath(); g.moveTo(470, 590 - 40);
    for (let i = 0; i < 10; i++) g.lineTo(480 + i * 22, 540 + (i % 2 ? -14 : 10)); g.stroke(); // engineer's signature
  }
});
const plaqueT = () => ctex("plaque", 512, 340, (g) => {
  g.fillStyle = "#6a5a3a"; g.fillRect(0, 0, 512, 340); g.strokeStyle = "#c9b27a"; g.lineWidth = 12; g.strokeRect(10, 10, 492, 320);
  g.fillStyle = "#efe2b4"; g.font = "700 40px 'Inter Display', sans-serif"; g.textAlign = "center"; g.fillText("GREAT", 256, 110); g.fillText("MOLASSES FLOOD", 256, 165);
  g.font = "700 46px 'Inter Display', sans-serif"; g.fillText("1919", 256, 250);
});

// ---------------- cast ----------------
const COAT: Outfit = { jacket: "#4a4f5e", pants: "#3a3a40", boots: "#2a2420", hat: "cap", cap: "#5a5048" };
const COAT2: Outfit = { jacket: "#6b4a32", pants: "#33343a", boots: "#2a2420", hat: "cap", cap: "#3e4450" };
const LADY: Outfit = { jacket: "#7a3b4a", pants: "#3a3a40", boots: "#2a2420", hat: "hair", hair: "#3a2a20", dress: "#7a3b4a" };
const LADY2: Outfit = { jacket: "#3d6a6a", pants: "#3a3a40", boots: "#2a2420", hat: "hair", hair: "#6a4a2a", dress: "#3d6a6a" };
const BOY: Outfit = { ...KID, jacket: "#c0703a", pants: "#3b4a6a", boots: "#3a2a20", cap: "#6b5a3a" };
const GIRL: Outfit = { jacket: "#d9a441", pants: "#3b4a6a", boots: "#3a2a20", hat: "hair", hair: "#7a4a22", dress: "#d9a441", build: "kid" };
const BOY2: Outfit = { ...KID, jacket: "#5f8a5a", pants: "#4a3a2a", boots: "#3a2a20", cap: "#3a4a5a" };
const WORKER: Outfit = { jacket: "#5f7a8a", pants: "#3f5566", boots: "#2a2420", hat: "cap", cap: "#3a4a5a" };
const PAINTER: Outfit = { jacket: "#ece6d8", pants: "#d8d0c0", boots: "#5a2a10", hat: "cap", cap: "#ece6d8" };
const ENGINEER: Outfit = { jacket: "#2f3545", pants: "#2a2e3a", boots: "#1a1a1a", hat: "tophat", moustache: "#3a2a20", buttons: "#c9b27a" };
const FIRE: Outfit = { jacket: "#2a2f45", pants: "#2a2f45", boots: "#1a1a1a", hat: "cap", cap: "#1d1f2a", buttons: "#e8c45a" };
const MODERN: Outfit[] = [
  { jacket: "#4fb3d9", pants: "#3b4a6a", boots: "#f4f4f4", hat: null },
  { jacket: "#f08a24", pants: "#2e3d5c", boots: "#f4f4f4", hat: "hair", hair: "#2a1a10", dress: "#f08a24" },
  { jacket: "#e85a7a", pants: "#3b3f52", boots: "#f4f4f4", hat: "cap", cap: "#2f6fd6" },
  { ...KID, jacket: "#7bd15a", pants: "#3b4a6a", boots: "#f4f4f4", cap: "#e2453c" },
];

type Who = { i: number; o: Outfit; okey: string };
const W = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });

// ---------------- the world ----------------
export class Boston {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh; private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private fog = new THREE.Fog("#b8d0ec", 40, 320);
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private sunCache = new Map<number, THREE.Vector3>();
  // animated / switchable parts
  private tank = new THREE.Group(); private tankBody: THREE.Mesh; private panel: THREE.Mesh; private overlay: THREE.Mesh;
  private matGrey: THREE.Material; private matBrown: THREE.Material;
  private wave: THREE.Mesh; private flood: THREE.Mesh; private debris = new THREE.Group();
  private el = new THREE.Group(); private elSpan = new THREE.Group();
  private firehouse = new THREE.Group();
  private yard: THREE.Mesh; private park = new THREE.Group(); private scaffold = new THREE.Group();
  private thermoCol: THREE.Mesh; private testEasel = new THREE.Group(); private planEasel = new THREE.Group();
  private planFace: THREE.Mesh; private planMats: THREE.Material[];
  private gooTex!: THREE.Texture; private floodTex!: THREE.Texture;

  constructor() {
    const R = this.root;
    // ---- sky, clouds, lights ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0)); vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.2, d = 560 + (i % 3) * 70, w = 120 + (i % 4) * 35;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 40, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.55);
    this.sun = new THREE.DirectionalLight("#fff3e0", 2.8);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);

    const b = new Batch(), mm = new THREE.Matrix4();
    // ---- ground: cobbled street, paved sidewalks, harbor ----
    const cob = lam("cobbleHD", () => ({ map: cobbleHD() }));
    const pave = lam("paveT", () => ({ map: stoneHD("paveT", ["#cfc7b8", "#c5bdae", "#d6cfc1", "#bdb4a4"], "#9c9384") }));
    const curb = lam("curbGranite", () => ({ color: "#b9b4ab" }));
    b.add(boxGeo(V(-140, -0.3, -4), V(140, 0, 4), 3.2), cob);
    b.add(boxGeo(V(-140, -0.3, 4), V(140, SIDE_Y, 8), 3), pave);
    b.add(boxGeo(V(-140, -0.3, -8), V(-30, SIDE_Y, -4), 3), pave); b.add(boxGeo(V(30, -0.3, -8), V(140, SIDE_Y, -4), 3), pave);
    b.add(boxGeo(V(-30, -0.3, -8), V(30, 0.02, -4), 3), pave);
    for (const z of [4, -4.18]) b.add(boxGeo(V(-140, -0.3, z), V(140, SIDE_Y + 0.01, z + 0.18)), curb);
    b.add(boxGeo(V(-140, -0.3, -44), V(-30, 0, -8), 3.2), cob); b.add(boxGeo(V(30, -0.3, -44), V(140, 0, -8), 3.2), cob);
    const quay = lam("quayStone", () => ({ map: stoneHD("quayT", ["#a9a294", "#9f988a", "#b2ab9d", "#958e80"], "#7d776b") }));
    b.add(boxGeo(V(-140, -2.5, -46), V(140, 0, -44), 2), quay);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(600, 400).rotateX(-Math.PI / 2), lam("harbor", () => ({ color: "#2f6f96" })));
    water.position.set(0, -1.1, -246); water.receiveShadow = true; R.add(water);
    // the yard around the tank (dirt), swapped for a grass park today
    this.yard = new THREE.Mesh(new THREE.PlaneGeometry(60, 36).rotateX(-Math.PI / 2), lam("dirtYard", () => ({ map: rep(dirtT(), 6, 4) })));
    this.yard.position.set(0, 0.01, -26); this.yard.receiveShadow = true; R.add(this.yard);

    // ---- north side: brick tenements with shops, and the wooden firehouse ----
    const north: [number, number, number, string][] = [[-60, -50, 15, "TAILOR"], [-50, -40, 17, "GROCERY"], [-40, -31, 14, "BAKERY"], [-31, -22, 16.5, "BARBER"],
      [-22, -13, 15, "CAFFÈ"], [-13, -4, 17.5, "PHARMACY"], [-4, 4, 15.5, "HARDWARE"], [4, 12, 16, "TAVERN"], [20, 29, 15, "FISH MARKET"], [29, 38, 17, "BUTCHER"], [38, 48, 14.5, "SHOES"], [48, 60, 16, "GROCERY"]];
    const BRICK = [true, false, true, true, false, true, true, false, true, true, false, true];
    const WALL = ["#c98f6b", "#d9c4a0", "#b86a4a", "#c47a58", "#e0d2b4", "#b4604a", "#c98f6b", "#d6bf98", "#ba6c4c", "#c4805c", "#d8c8a8", "#b86a4a"];
    const SIGN: [string, string][] = [["#2f3a4a", "#f2d48a"], ["#6a2a22", "#f6e7c8"], ["#2f5a3a", "#f6e7c8"], ["#f4efe3", "#2a2a2e"], ["#3a2a4a", "#f2d48a"], ["#22303a", "#ffffff"]];
    north.forEach(([x0, x1, h, name], i) => this.building(b, x0, x1, 8, 1, h, WALL[i], BRICK[i], name, SIGN[i % SIGN.length], i));
    // south side beyond the yard (warehouses), and the Purity distilling building next to the tank
    const south: [number, number, number][] = [[-60, -46, 13], [-46, -32, 11]];
    south.forEach(([x0, x1, h], i) => this.building(b, x0, x1, -8, -1, h, ["#b4604a", "#c98f6b"][i], true, ["SHIP CHANDLER", "WAREHOUSE"][i], SIGN[(i + 2) % SIGN.length], 20 + i));
    this.building(b, 32, 46, -8, -1, 12, "#a85a42", true, "WAREHOUSE", SIGN[0], 30);
    const ware = lam("purityBrick", () => ({ map: facadeHD("purity", 16, 9, { wall: "#b4604a", shutter: "#3e4a40", brick: true }) }));
    b.add(boxGeo(V(18, 0, -26), V(30, 9, -12)), lam("purityBody", () => ({ color: "#b4604a" })));
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), ware); pf.position.set(24, 4.5, -11.98); pf.receiveShadow = true; R.add(pf);
    const ps = new THREE.Mesh(new THREE.PlaneGeometry(10, 0.9), new THREE.MeshBasicMaterial({ map: signT("PURITY DISTILLING CO.", "#f4efe3", "#5a2a10", 10) }));
    ps.position.set(24, 7.9, -11.94); ps.layers.set(NOINK); R.add(ps);
    // wooden firehouse (gets shoved off its foundation)
    {
      const [x0, x1] = FIREHOUSE, w = x1 - x0, wood = lam("fireWood", () => ({ map: facadeHD("firehouse", w, 9, { wall: "#b8433a", shutter: "#f2e6c8" }) }));
      const body = new THREE.Mesh(boxGeo(V(-w / 2, 0, 0), V(w / 2, 9, 9)), lam("fireBody", () => ({ color: "#b8433a" })));
      const face = new THREE.Mesh(new THREE.PlaneGeometry(w, 9), wood); face.position.set(0, 4.5, -0.02); face.rotation.y = Math.PI;
      const door = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.6), lam("fireDoor", () => ({ color: "#5a2a22" }))); door.position.set(0, 1.8, -0.04); door.rotation.y = Math.PI;
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.7), new THREE.MeshBasicMaterial({ map: signT("ENGINE 31", "#f4efe3", "#8a1f1a", 5) }));
      sign.position.set(0, 4.2, -0.06); sign.rotation.y = Math.PI; sign.layers.set(NOINK);
      const roof = new THREE.Mesh(boxGeo(V(-w / 2 - 0.2, 9, -0.3), V(w / 2 + 0.2, 9.5, 9.2)), lam("trimDark", () => ({ color: "#4a3a32" })));
      for (const o of [body, face, door, roof]) { o.castShadow = true; o.receiveShadow = true; }
      this.firehouse.add(body, face, door, sign, roof);
      this.firehouse.position.set((x0 + x1) / 2, 0.15, 8); R.add(this.firehouse);
    }
    // street furniture (period): gas lamps, hitching posts, barrels and crates, a hand cart
    const iron = twoTone(new THREE.MeshPhongMaterial({ color: "#2f3a34", specular: "#777777", shininess: 40 }), 0.15);
    for (const x of [-34, -18, -2, 26, 42]) {
      b.add(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 12), iron, mm.makeTranslation(x, SIDE_Y + 1.7, 4.5));
      b.add(new THREE.CylinderGeometry(0.28, 0.14, 0.55, 8), iron, mm.makeTranslation(x, SIDE_Y + 3.6, 4.5));
    }
    const wood = lam("crateWood", () => ({ color: "#b08250" })), barrelM = lam("barrel", () => ({ color: "#8a5a34" }));
    for (const [x, z] of [[-24, 6.9], [-23.2, 7.2], [33, 6.8], [-14, -6.2]] as const) b.add(boxGeo(V(x - 0.4, SIDE_Y, z - 0.4), V(x + 0.4, SIDE_Y + 0.8, z + 0.4)), wood);
    for (const [x, z] of [[-25.2, 7.0], [31.6, 7.1], [-16, -6.4], [-15, -5.8], [14, -9.6], [15.2, -10.1]] as const)
      b.add(new THREE.CylinderGeometry(0.38, 0.34, 1.0, 14), barrelM, mm.makeTranslation(x, SIDE_Y + 0.5, z));
    // the steamer at the quay that brought the last cargo
    const hull = lam("hull", () => ({ color: "#2b2f3a" })), deck = lam("shipDeck", () => ({ color: "#e8e2d4" })), funnel = lam("funnel", () => ({ color: "#b8433a" }));
    b.add(boxGeo(V(-40, -1.2, -58), V(-6, 2.2, -50)), hull); b.add(boxGeo(V(-30, 2.2, -57), V(-16, 5, -51)), deck);
    b.add(new THREE.CylinderGeometry(1.0, 1.0, 5, 16), funnel, mm.makeTranslation(-22, 7.4, -54));

    // ---- the elevated railway (Atlantic Avenue El): columns, lattice girders, deck; the middle span can bend ----
    const elM = twoTone(new THREE.MeshPhongMaterial({ color: "#3f4a44", specular: "#555555", shininess: 30 }), 0.15);
    const latM = lam("lattice", () => ({ map: rep(latticeT(), 1, 1) }));
    const elB = new Batch();
    for (let x = -120; x <= 120; x += 12) for (const z of [-6.6, -0.9]) elB.add(boxGeo(V(x - 0.22, 0, z - 0.22), V(x + 0.22, EL_Y, z + 0.22)), elM);
    const span = (x0: number, x1: number, B: Batch, ox = 0) => {
      for (const z of [-7.0, -0.5]) B.add(boxGeo(V(x0 - ox, EL_Y, z - 0.12), V(x1 - ox, EL_Y + 1.3, z + 0.12), 1.3), latM);
      B.add(boxGeo(V(x0 - ox, EL_Y + 0.15, -7.0), V(x1 - ox, EL_Y + 0.35, -0.5)), elM);
      for (const z of [-5.8, -4.4, -3.1, -1.7]) B.add(boxGeo(V(x0 - ox, EL_Y + 0.35, z - 0.05), V(x1 - ox, EL_Y + 0.47, z + 0.05)), lam("rail", () => ({ color: "#6a6e74" })));
    };
    for (let x = -120; x < 120; x += 12) if (x !== -6) span(x, x + 12, elB);
    elB.build(this.el);
    const spB = new Batch(); span(-6, 6, spB, 0); spB.build(this.elSpan);
    this.el.add(this.elSpan); R.add(this.el);

    // ---- the tank: riveted shell, conical roof, a front panel that bursts, and a paint overlay ----
    this.matGrey = lam("tankGrey", () => ({ map: tankT(false), side: THREE.DoubleSide }));
    this.matBrown = lam("tankBrown", () => ({ map: tankT(true), side: THREE.DoubleSide }));
    const PANEL = 0.42; // radians each side of the front
    this.tankBody = new THREE.Mesh(new THREE.CylinderGeometry(TANK_R, TANK_R, TANK_H, 96, 1, true, PANEL, Math.PI * 2 - 2 * PANEL), this.matBrown);
    this.tankBody.position.set(0, TANK_H / 2, 0);
    this.panel = new THREE.Mesh(new THREE.CylinderGeometry(TANK_R, TANK_R, TANK_H, 24, 1, true, -PANEL, 2 * PANEL).translate(0, TANK_H / 2, -TANK_R), this.matBrown);
    this.panel.position.set(0, 0, TANK_R); // pivot on the front bottom edge
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.6, TANK_R + 0.15, 2.4, 96, 1, false), lam("tankRoof", () => ({ color: "#6a6e74" })));
    roof.position.set(0, TANK_H + 1.2, 0);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(TANK_R + 0.4, TANK_R + 0.4, 0.5, 96), lam("tankBase", () => ({ color: "#8f887c" }))); ring.position.y = 0.25;
    this.overlay = new THREE.Mesh(new THREE.CylinderGeometry(TANK_R + 0.04, TANK_R + 0.04, TANK_H, 48, 1, true, -1, 1), this.matBrown);
    this.overlay.position.set(0, TANK_H / 2, 0);
    for (const o of [this.tankBody, this.panel, roof, ring, this.overlay]) { o.castShadow = true; o.receiveShadow = true; this.tank.add(o); }
    // ladder up the side
    const lb = new Batch();
    for (const dx of [-0.3, 0.3]) lb.add(boxGeo(V(-TANK_R - 0.12, 0, dx - 0.04), V(-TANK_R - 0.04, TANK_H + 0.8, dx + 0.04)), elM);
    for (let y = 0.4; y < TANK_H; y += 0.45) lb.add(boxGeo(V(-TANK_R - 0.12, y, -0.3), V(-TANK_R - 0.06, y + 0.05, 0.3)), elM);
    lb.build(this.tank);
    this.tank.position.set(...TANK); R.add(this.tank);

    // ---- the molasses: wave (extruded curling profile, scaled by height), flood sheet, debris ----
    const gt = gooT(); gt.repeat.set(0.12, 0.25);
    const goo = new THREE.MeshPhongMaterial({ color: "#d8d0c8", map: gt, emissive: "#1a0800", specular: "#ffcf9a", shininess: 90 });
    this.gooTex = gt;
    const ft = gooT().clone(); ft.repeat.set(30, 10); ft.needsUpdate = true; this.floodTex = ft;
    const gooFlat = new THREE.MeshPhongMaterial({ color: "#8a7e74", map: ft, emissive: "#120500", specular: "#ffcf9a", shininess: 120 });
    const prof: [number, number][] = [[0.0, 0.0], [0.22, 0.12], [0.34, 0.32], [0.33, 0.55], [0.24, 0.74], [0.06, 0.9], [-0.22, 0.99], [-0.6, 1.0], [-1.2, 0.9], [-2.2, 0.68],
      [-3.6, 0.44], [-5.5, 0.27], [-8, 0.17], [-12, 0.13], [-12, 0.0]];
    const shape = new THREE.Shape(prof.map(([s, y]) => new THREE.Vector2(s, y)));
    const wg = new THREE.ExtrudeGeometry(shape, { depth: 70, bevelEnabled: false, curveSegments: 24, steps: 1 });
    wg.rotateY(-Math.PI / 2); wg.translate(35, 0, 0);
    { const pa = wg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setZ(i, pa.getZ(i) - 0.0022 * x * x); } }
    wg.computeVertexNormals();
    this.wave = new THREE.Mesh(wg, goo); this.wave.castShadow = true; this.wave.receiveShadow = true; R.add(this.wave);
    this.flood = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), gooFlat); this.flood.receiveShadow = true; R.add(this.flood);
    const db = new Batch();
    for (const [x, z, k] of [[-6, -1.5, 0], [3, 2.2, 1], [9, -2.6, 0], [-12, 3.1, 1], [14, 1.0, 0], [-2, 5.8, 1], [6, 6.1, 0]] as const) {
      if (k) db.add(new THREE.CylinderGeometry(0.38, 0.34, 1.0, 14).rotateZ(Math.PI / 2).rotateY(x), barrelM, mm.makeTranslation(x, 0, z));
      else db.add(boxGeo(V(x - 0.45, -0.4, z - 0.35), V(x + 0.45, 0.35, z + 0.35)), wood);
    }
    db.add(boxGeo(V(-1.6, -0.1, 0.6), V(1.6, 0.05, 1.8)), wood); // a cart bed
    db.build(this.debris); R.add(this.debris);

    // ---- props for single shots ----
    // scaffold plank + trestles in front of the tank (painter)
    { const sb = new Batch(); sb.add(boxGeo(V(-4.6, 3.95, -13.75), V(2.6, 4.07, -13.05)), wood);
      for (const x of [-4.2, 2.2]) for (const z of [-13.65, -13.15]) sb.add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, 3.95, z + 0.05)), wood);
      sb.add(boxGeo(V(-4.25, 2.0, -13.7), V(2.25, 2.08, -13.6)), wood); sb.build(this.scaffold); R.add(this.scaffold); }
    // thermometer on the tenement wall
    { const board = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.5), new THREE.MeshBasicMaterial({ map: thermoT() }));
      board.position.set(THERMO[0], THERMO[1], THERMO[2]); board.rotation.y = Math.PI; board.layers.set(NOINK); R.add(board);
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.22, 0.03), new THREE.MeshBasicMaterial({ color: "#f8fbff" }));
      tube.position.set(THERMO[0] - 0.02, THERMO[1] + 0.02, THERMO[2] - 0.02); tube.layers.set(NOINK); R.add(tube);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: "#d42f2f" }));
      bulb.position.set(THERMO[0] - 0.02, THERMO[1] - 0.6, THERMO[2] - 0.04); bulb.layers.set(NOINK); R.add(bulb);
      this.thermoCol = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1, 0.03).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: "#d42f2f" }));
      this.thermoCol.position.set(THERMO[0] - 0.02, THERMO[1] - 0.6, THERMO[2] - 0.045); this.thermoCol.layers.set(NOINK); R.add(this.thermoCol); }
    // easels: the water-test chart in the yard, the building plans on the sidewalk
    const easel = (g: THREE.Group, w: number, h: number, face: THREE.Mesh) => {
      const eb = new Batch(), legM = lam("easelWood", () => ({ color: "#8a5a34" }));
      for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) eb.add(boxGeo(V(x - 0.04, 0, 0.12), V(x + 0.04, h + 0.9, 0.2)), legM);
      eb.add(boxGeo(V(-0.04, 0, 0.2), V(0.04, h + 0.6, 0.6)), legM);
      eb.add(boxGeo(V(-w / 2, 0.85, 0.04), V(w / 2, h + 0.85, 0.11)), legM);
      eb.build(g);
      face.position.set(0, 0.85 + h / 2, 0.02); face.rotation.y = Math.PI; face.layers.set(NOINK); g.add(face);
    };
    easel(this.testEasel, 0.9, 1.2, new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.15), new THREE.MeshBasicMaterial({ map: chartT(), color: 0xeeeeee })));
    this.testEasel.position.set(...TEST_EASEL); this.testEasel.rotation.y = Math.PI - 0.5; R.add(this.testEasel);
    this.planMats = [new THREE.MeshBasicMaterial({ map: planT(false), color: 0xeeeeee }), new THREE.MeshBasicMaterial({ map: planT(true), color: 0xeeeeee })];
    this.planFace = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), this.planMats[0]);
    easel(this.planEasel, 1.24, 0.94, this.planFace);
    this.planEasel.position.set(...PLAN_EASEL); this.planEasel.rotation.y = 0.25; R.add(this.planEasel);
    // today: the park where the tank stood (grass, trees, benches, the plaque)
    { const grass = new THREE.Mesh(new THREE.PlaneGeometry(60, 36).rotateX(-Math.PI / 2), lam("grassPark", () => ({ map: rep(grassHD(), 6, 4) })));
      grass.position.set(0, 0.02, -26); grass.receiveShadow = true; this.park.add(grass);
      const pb = new Batch(), trunk = lam("trunk", () => ({ color: "#7a5236" })), leaves = [lam("leafA", () => ({ color: "#5fae4e" })), lam("leafB", () => ({ color: "#4f9c45" }))];
      for (const [x, z, k] of [[-14, -18, 0], [12, -20, 1], [-6, -32, 1], [16, -34, 0], [-20, -30, 1], [6, -16, 0]] as const) {
        pb.add(new THREE.CylinderGeometry(0.16, 0.22, 3.4, 10), trunk, mm.makeTranslation(x, 1.7, z));
        for (const [dx, y, dz, r2] of [[0, 4.0, 0, 1.8], [0.9, 3.5, 0.4, 1.3], [-0.8, 3.6, -0.3, 1.35]]) pb.add(new THREE.SphereGeometry(r2, 18, 12), leaves[k], mm.makeTranslation(x + dx, y, z + dz));
      }
      for (const x of [-4, 4]) { pb.add(boxGeo(V(x - 1, 0.45, -11.2), V(x + 1, 0.52, -10.8)), wood); pb.add(boxGeo(V(x - 1, 0.6, -11.25), V(x + 1, 1.0, -11.18)), wood); }
      pb.add(boxGeo(V(2.4, 0, -12.0), V(2.5, 1.2, -11.9)), elM);
      pb.build(this.park);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.5), new THREE.MeshBasicMaterial({ map: plaqueT() }));
      pl.position.set(2.45, 1.35, -11.88); pl.rotation.y = Math.PI * 0.0; pl.layers.set(NOINK); this.park.add(pl);
      R.add(this.park); }
    b.build(R);
  }

  /** one building: body, cornice, painted facade (brick or clapboard), shopfront + sign */
  private building(b: Batch, x0: number, x1: number, zf: number, dir: number, h: number, wall: string, brick: boolean, name: string, sc: [string, string], ci: number) {
    const R = this.root, w = x1 - x0, cx = (x0 + x1) / 2, zb = zf + dir * 12, yaw = dir > 0 ? Math.PI : 0, zo = zf - dir * 0.02;
    b.add(boxGeo(V(x0 + 0.05, 0, Math.min(zf, zb)), V(x1 - 0.05, h, Math.max(zf, zb))), lam("bw" + wall, () => ({ color: wall })));
    b.add(boxGeo(V(x0, h - 0.1, Math.min(zf - dir * 0.35, zb)), V(x1, h + 0.45, Math.max(zf - dir * 0.35, zb))), lam("corniceDark", () => ({ color: "#5a4a40" })));
    b.add(boxGeo(V(x0, 3.95, Math.min(zf - dir * 0.18, zf)), V(x1, 4.2, Math.max(zf - dir * 0.18, zf))), lam("trimStone", () => ({ color: "#e6dcc8" })));
    const up = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 4.2), lam(`fac${ci}`, () => ({ map: facadeHD(`b${ci}_${w}_${h}`, w - 0.1, h - 4.2, { wall, shutter: ["#3e4a40", "#4a3a32", "#2f3a4a"][ci % 3], brick }) })));
    up.position.set(cx, 4.2 + (h - 4.2) / 2, zo); up.rotation.y = yaw; up.receiveShadow = true; R.add(up);
    const sw = w - 0.6;
    const front = new THREE.Mesh(new THREE.PlaneGeometry(sw, 3.3), lam(`shop${ci}`, () => ({ map: shopT(`${ci}_${sw}`, ["#4a3a32", "#2f3a34", "#5a2a22", "#3a3a4a"][ci % 4], sw) })));
    front.position.set(cx, SIDE_Y + 1.65, zo); front.rotation.y = yaw; front.receiveShadow = true; R.add(front);
    b.add(boxGeo(V(cx - sw / 2, 3.45, Math.min(zf, zf - dir * 0.14)), V(cx + sw / 2, 3.95, Math.max(zf, zf - dir * 0.14))), lam("signBox", () => ({ color: "#2a2a2e" })));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(sw - 0.1, 0.44), new THREE.MeshBasicMaterial({ map: signT(name, sc[0], sc[1], sw - 0.1), color: 0xeeeeee }));
    sg.position.set(cx, 3.7, zf - dir * 0.145); sg.rotation.y = yaw; sg.layers.set(NOINK); R.add(sg);
  }

  private shotSun(s: Shot) {
    let v = this.sunCache.get(s.id);
    if (v) return v;
    const c = s.cam((s.a + s.b) / 2), fx0 = c.look[0] - c.pos[0], fz0 = c.look[2] - c.pos[2], n = Math.hypot(fx0, fz0) || 1, fx = fx0 / n, fz = fz0 / n;
    const L = LIGHTS[s.light], az = THREE.MathUtils.degToRad(s.light === "day" ? 150 : 150), el = THREE.MathUtils.degToRad(s.light === "day" ? 64 : 24);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(s.id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(t), E = s.E(t), L = LIGHTS[s.light], K = LOOK[s.light];
    const c = camAt(t);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // ---- light rig ----
    const sunDir = this.shotSun(s);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 12, 18, 80), texel = (2 * Rr) / 4096;
    this.sun.target.position.set(Math.round(focus.x / texel) * texel, Math.round(focus.y / texel) * texel, Math.round(focus.z / texel) * texel);
    this.sun.position.copy(this.sun.target.position).addScaledVector(sunDir, 240);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 520; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = s.light === "golden" ? 60 : 45; this.fog.far = 360; scene.fog = this.fog; scene.background = null;
    this.clouds.forEach((m, i) => { m.lookAt(cam.position.x, m.position.y, cam.position.z); (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4]; });

    // ---- set state by mode ----
    const today = s.mode === "today", flooded = s.mode === "flood" || s.mode === "after";
    // shot 17 (aerial) hides the El so the wave reads
    this.tank.visible = !today; this.el.visible = !today && s.id !== 17; this.yard.visible = !today; this.park.visible = today;
    const p = s.paint ? s.paint(t) : 1;
    const full = p >= 0.999, none = p <= 0.001;
    this.tankBody.material = full ? this.matBrown : this.matGrey;
    this.panel.material = full ? this.matBrown : this.matGrey;
    this.overlay.visible = !full && !none;
    if (this.overlay.visible) { // the painter's sweep across the front, left to right
      this.overlay.geometry.dispose();
      this.overlay.geometry = new THREE.CylinderGeometry(TANK_R + 0.04, TANK_R + 0.04, TANK_H, 48, 1, true, -0.9, 0.65 + 0.5 * p);
    }
    // burst: the front panel tips forward and slides out on the flood
    // the front panel snaps open in the first 0.25 s, then is swallowed by the wave (a 15 m slab dominated every frame)
    const kb = flooded ? smooth(E / 0.25) : 0;
    this.panel.visible = !(s.mode === "after" || (flooded && E > 0.3));
    this.panel.rotation.x = 0.4 * kb; this.panel.position.z = TANK_R + 1.2 * kb;
    this.scaffold.visible = s.id === 8;
    this.testEasel.visible = s.id === 10 || s.id === 11;
    this.planEasel.visible = s.id === 26 || s.id === 27;
    this.planFace.material = this.planMats[t >= 61.1 ? 1 : 0];
    const temp = s.id === 13 ? 2 + 39 * smooth((t - 28.45) / 1.15) : s.id === 12 ? 2 : 41;
    this.thermoCol.scale.y = Math.max(0.01, 0.6 + (temp - 0) * (1.2 / 50) - 0.04);
    // wave + flood sheet
    const zf = waveFront(E), H = waveH(E);
    this.wave.visible = s.mode === "flood" && H > 0.05;
    this.wave.position.set(0, 0, zf); this.wave.scale.set(1, H, H);
    const lvl = s.mode === "after" ? 0.6 : floodLevel(E);
    this.flood.visible = flooded && lvl > 0;
    if (s.mode === "after") { this.flood.position.set(0, lvl, -16); this.flood.scale.set(160, 1, 48.6); }
    else { const z0 = TANK_FRONT - 1, z1 = Math.min(zf - 0.0022 * 24 * 24 * H - 0.3, 7.95); this.flood.position.set(0, lvl, (z0 + z1) / 2); this.flood.scale.set(70, 1, Math.max(0.01, z1 - z0)); }
    this.gooTex.offset.set(-0.35 * t, 0.05 * Math.sin(t)); this.floodTex.offset.set(-0.02 * t, 0);
    this.debris.visible = s.mode === "after";
    this.debris.position.y = lvl + 0.02 * Math.sin(t * 1.3);
    // firehouse and the El
    const kf = s.mode === "after" ? 1 : s.mode === "flood" ? smooth((E - 2.35) / 0.55) : 0;
    this.firehouse.position.set((FIREHOUSE[0] + FIREHOUSE[1]) / 2 + 0.4 * kf, 0.15 - 0.35 * kf, 8 + 1.8 * kf); this.firehouse.rotation.set(-0.1 * kf, 0.05 * kf, 0.04 * kf);
    const ke = s.mode === "after" ? 1 : s.mode === "flood" ? smooth((E - 1.25) / 0.45) : 0;
    this.elSpan.position.set(0, -1.1 * ke, 0.6 * ke); this.elSpan.rotation.set(0.06 * ke, 0, 0.07 * ke);

    // ---- cast ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const ci: CamInfo = { pos: cam.position, right, sun: sunDir };
    prepStage(s.light, ci);
    const st: Stage = { places: [], fx: [] };
    this.cast(s, t, E, ci, st, lvl);
    if (this.wave.visible && H > 1.2) for (let x = -10; x <= 10; x += 4) { // spray along the crest
      const u = Math.round((((t * 1.3 + x * 0.137) % 1) + 1) % 1 * 30) / 30, zc = zf - 0.0022 * x * x * H - 0.1 * H;
      st.fx.push({ key: `goo${u}`, cw: 800, ch: 800, draw: (pp: Pen) => fxGoo(pp, u), x: x + 1.3 * Math.sin(x), y: 0.62 * H, z: zc, w: 0.75 * H, h: 0.75 * H });
    }
    // ---- place cards and effects (the skill's pooling and billboarding) ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0; const used: Actor[] = [];
    for (const pl of st.places) {
      const sc2 = pl.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(pl.x, pl.y + 1.1 * sc2, pl.z), 3.5))) continue;
      const a = this.actor(ai++), [w, h, k] = pl.size ?? [300, 500, 0.5];
      a.r = this.pool.req(pl.key, w, h, k, pl.draw); a.mesh.visible = true; a.mesh.position.set(pl.x, pl.y, pl.z);
      a.mesh.rotation.set(0, pl.yaw ?? Math.atan2(cam.position.x - pl.x, cam.position.z - pl.z), pl.roll ?? 0);
      a.mesh.scale.set(pl.mirror ? -sc2 : sc2, sc2, sc2); a.mesh.castShadow = L.actorShadow; used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0; const fused: Fx[] = [];
    for (const q of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.x, q.y, q.z), Math.max(q.w, q.h)))) continue;
      const e2 = this.fx(fi++); e2.r = this.pool.req(q.key, q.cw, q.ch, 1, q.draw); e2.use(!!q.soft); e2.mesh.visible = true; e2.mesh.position.set(q.x, q.y, q.z);
      if (q.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, q.rot ?? 0); else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(q.rot ?? 0); }
      e2.mesh.scale.set(q.w, q.h, 1); fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }

  /** who stands where in each shot */
  private cast(s: Shot, t: number, E: number, ci: CamInfo, st: Stage, lvl: number) {
    const q = (v: number, n = 30) => Math.round(v * n) / n;
    const front = (who: Who, x: number, y: number, z: number, o: { expr?: Expr; prop?: Prop; mode?: "stand" | "march" | "stroll" | "sit"; phase?: number; tilt?: number; headTilt?: number; wave?: number; look?: number }, shadow = true) => {
      st.places.push(person(ci, who, x, y, z, { side: false, mirror: false },
        { mode: o.mode ?? "stand", expr: o.expr ?? "neutral", prop: o.prop ?? null, phase: o.phase ?? 0, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, wave: o.wave, look: o.look ?? 0, blink: lidAt(t, who.i), facing: 0 }, {}));
      if (shadow) blob(st, x, y, z);
    };
    const walker = (who: Who, x: number, z: number, dx: number, dz: number, phase: number, expr: Expr, run = false, prop: Prop = null) => {
      const vw = viewOf(ci, x, z, dx, dz);
      st.places.push(person(ci, who, x, SIDE_Y * (Math.abs(z) > 4 ? 1 : 0), z, vw,
        { mode: run ? "march" : "stroll", phase, expr, prop, blink: lidAt(t, who.i) },
        { mode: "march", phase, expr, blink: lidAt(t, who.i), stride: (run ? 1.5 : 0.8) * vw.fs }));
      blob(st, x, SIDE_Y * (Math.abs(z) > 4 ? 1 : 0), z);
    };
    const drip = (x: number, y0: number, z: number, len: number, ph: number) => {
      const u = q(((t * 0.7 + ph) % 1));
      st.fx.push({ key: `drip${u}`, cw: 120, ch: 480, x, y: y0 - len / 2, z, w: len * 0.25, h: len,
        draw: (p: Pen) => { p.line([[60, 0], [60, 120 + 60 * u]], "#5b2a0c", 14, true); p.ell(60, 150 + 300 * u, 16, 22, "#5b2a0c", 5); } });
    };
    switch (s.id) {
      case 1: case 2: {
        const ph = (i: number) => ((t * 1.7 + i * 0.37) % 1);
        [W(1, COAT, "c1"), W(2, LADY, "l1"), W(3, BOY, "b1")].forEach((w, i) =>
          walker(w, -0.9 + i * 1.6, runnerZ(E, i), 0.05, 1, ph(i), i === 1 ? "shock" : "nervous", true));
        if (s.id === 1) walker(W(4, COAT2, "c2"), 5.5, runnerZ(E, 3) + 1.5, 0.2, 1, ph(4), "shock", true);
        break;
      }
      case 3: case 12: case 14: {
        const people: [Who, number, number, number, Prop][] = [[W(1, COAT, "c1"), -10, 6.2, 1, null], [W(2, LADY, "l1"), 4, 5.8, -1, null], [W(5, LADY2, "l2"), 12, 6.6, 1, null],
          [W(3, BOY, "b1"), -2, -6.0, 1, "bucket"], [W(6, COAT2, "c2"), 8, -5.4, -1, null], [W(7, GIRL, "g1"), -4, -6.4, 1, null]];
        people.forEach(([w, x0, z, d, pr], i) => walker(w, x0 + d * 0.9 * (t - s.a), z, d, 0, ((t * 1.0 + i * 0.31) % 1), i % 2 ? "smile" : "neutral", false, pr));
        if (s.id === 12) front(W(8, COAT, "c3"), -5.0, SIDE_Y, 6.9, { expr: "smile", look: 0.4 });
        break;
      }
      case 4: front(W(9, WORKER, "w1"), 3.2, 0, -13.2, { expr: "neutral" }); break;
      case 5: front(W(9, WORKER, "w1"), 1.2, 0, -13.3, { expr: "grin", wave: 0.2 + 0.25 * Math.sin(t * 7) }); break;
      case 6: [[-2.9, 3.3, 0], [-2.3, 2.8, 0.4], [-2.7, 2.2, 0.75]].forEach(([x, y, ph]) => drip(x, y, -14.15, 0.7, ph)); break;
      case 7: {
        const vw = viewOf(ci, 5.4, -9.6, -0.5, -1);
        st.places.push(person(ci, W(2, LADY, "l1"), 5.2, 0, -9.6, vw, { mode: "stand", expr: "shock" }, { mode: "stand", expr: "shock", blink: lidAt(t, 2) })); blob(st, 5.2, 0, -9.6);
        st.places.push(person(ci, W(1, COAT, "c1"), 6.5, 0, -10.0, vw, { mode: "stand", expr: "nervous" }, { mode: "stand", expr: "nervous", blink: lidAt(t, 1) })); blob(st, 6.5, 0, -10);
        [[3.2, 3.0, 0], [3.9, 2.4, 0.5]].forEach(([x, y, ph]) => drip(x, y, -14.2, 0.8, ph));
        break;
      }
      case 8: front(W(10, PAINTER, "p1"), TANK_R * Math.sin(-0.25 + 0.5 * smooth((t - 16.5) / 2.3)) - 0.45, 4.07, -13.25, { expr: "whistle", prop: ["brush", 0.5 + 0.5 * Math.sin(t * 7)] }, false); break;
      case 9: {
        const kids: [Who, number, Expr][] = [[W(3, BOY, "b1"), -2.6, "grin"], [W(7, GIRL, "g1"), -1.3, "lick"], [W(11, BOY2, "b2"), 0.0, "smile_closed"]];
        kids.forEach(([w, x, ex]) => { front(w, x, 0, -13.1, { expr: ex, prop: "bucket" }); drip(x + 0.18, 2.2, -13.9, 0.9, x); });
        break;
      }
      case 10: front(W(12, ENGINEER, "e1"), -8.5, 0, -10.6, { expr: "smile", wave: 0.3 }); break;
      case 11: front(W(12, ENGINEER, "e1"), -8.9, 0, -10.6, { expr: "smile" }); break;
      case 13: front(W(8, COAT, "c3"), -5.05, SIDE_Y, 7.0, { expr: t > 29.2 ? "shock" : "neutral", look: -0.5 }); break;
      case 15: {
        for (const [t0, x, y, rot] of [[31.93, -1.2, 4.6, 0.2], [32.09, 0.6, 3.2, -0.3], [32.31, -2.2, 2.4, 0.5], [32.53, 1.4, 5.6, -0.1], [32.8, -0.3, 1.8, 0.3], [33.0, 2.2, 2.6, -0.4]] as const) {
          const u = (t - t0) / 0.35;
          if (u >= 0 && u < 1) st.fx.push({ key: `rivet${q(u)}`, cw: 300, ch: 300, draw: (p: Pen) => fxRivet(p, q(u)), x: x + 2.2 * u, y, z: -14.1 + 3 * u, w: 1.1, h: 1.1, rot });
        }
        break;
      }
      case 16: {
        const run = E > 0.15;
        [[W(1, COAT, "c1"), 2.6, -5.6], [W(2, LADY, "l1"), 4.4, -5.0]].forEach(([w, x, z], i) => {
          const zz = (z as number) + (run ? 7 * (E - 0.15) : 0);
          if (run) walker(w as Who, x as number, zz, 0.15, 1, ((t * 1.7 + i * 0.4) % 1), "shock", true);
          else front(w as Who, x as number, 0, z as number, { expr: "smile" });
        });
        if (E > 0.1 && E < 1.0) { const u = q((E - 0.1) / 0.9); st.fx.push({ key: `goo${u}`, cw: 800, ch: 800, draw: (p: Pen) => fxGoo(p, u), x: 0, y: 2.5, z: TANK_FRONT + 1, w: 9, h: 9 }); }
        break;
      }
      case 17: for (let i = 0; i < 6; i++) walker(W(20 + i, [COAT, LADY, COAT2, BOY, LADY2, GIRL][i], "r" + i), -12 + i * 4.5, waveFront(E) + 4 + (i % 3), 0.1, 1, ((t * 1.7 + i * 0.3) % 1), "shock", true); break;
      case 18: walker(W(1, COAT, "c1"), 1.6, waveFront(E) + 4.2, 0.1, 1, ((t * 1.7) % 1), "shock", true); break;
      case 19: {
        if (E > 2.35 && E < 3.1) { const u = q((E - 2.35) / 0.75); st.fx.push({ key: `goo${u}`, cw: 800, ch: 800, draw: (p: Pen) => fxGoo(p, u), x: 16, y: 2.8, z: 6.5, w: 8, h: 8 }); }
        break;
      }
      case 20: {
        if (E > 1.25 && E < 1.95) { const u = q((E - 1.25) / 0.7); st.fx.push({ key: `goo${u}`, cw: 800, ch: 800, draw: (p: Pen) => fxGoo(p, u), x: 0, y: 4.5, z: -3.6, w: 7, h: 7 }); }
        break;
      }
      case 21: {
        const u = Math.sin(t * 1.1);
        st.fx.push({ key: "hat", cw: 200, ch: 120, draw: (p: Pen) => { p.ell(100, 70, 90, 34, "#5a5048", 8); p.ell(100, 52, 62, 30, "#6a6058", 8); }, x: -2 + 0.1 * u, y: lvl + 0.06, z: 1.5, w: 0.55, h: 0.33, flat: true, rot: 0.4 + 0.05 * u });
        break;
      }
      case 22: case 23: case 25: {
        const fire: [Who, number, number][] = [[W(13, FIRE, "f1"), 4.4, -1.6], [W(14, FIRE, "f2"), 5.9, -1.0], [W(15, COAT, "c1"), 7.3, -2.0]];
        const strain = s.id === 25;
        fire.forEach(([w, x, z], i) => {
          const wob = strain ? 4 * Math.sin(t * 5 + i) : 0;
          front(w, x, lvl - 0.62, z, { expr: strain ? (i === 1 ? "nervous" : "pained") : "stern", tilt: wob, headTilt: wob * 0.6, mode: "stand" }, false);
        });
        break;
      }
      case 24: front(W(3, BOY, "b1"), 2.2, SIDE_Y, 6.2, { expr: "stern", prop: "jar" }); break;
      case 26: front(W(12, ENGINEER, "e1"), 5.0, SIDE_Y, 6.1, { expr: t < 59.3 ? "smile" : "grin", wave: 0.3 }); break;
      case 28: case 29: {
        const ppl: [Who, number, number][] = [[W(30, MODERN[0], "m0"), 0.6, -10.6], [W(31, MODERN[1], "m1"), -2.2, -12.4], [W(32, MODERN[2], "m2"), 3.6, -13.6], [W(33, MODERN[3], "m3"), -4.6, -15.2]];
        ppl.forEach(([w, x, z], i) => {
          const sniff = i === 0 || t > 64.3;
          front(w, x, 0, z, { expr: sniff ? "smile_closed" : "smile", headTilt: sniff ? -6 + 3 * Math.sin(t * 2 + i) : 0 });
          if (sniff) { const u = q(((t * 0.6 + i * 0.3) % 1)); st.fx.push({ key: `smell${u}`, cw: 300, ch: 400, draw: (p: Pen) => fxSmell(p, u), x: x - 0.35, y: 1.6, z: z + 0.05, w: 0.55, h: 0.75, soft: true }); }
        });
        break;
      }
    }
  }
}
export type { V3 };
