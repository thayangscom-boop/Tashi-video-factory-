// "The Wave That Drowned Boston in Molasses" (Tashi T. Films, 68.3 s, 1080x1920): the free skill's renderer
// (ink -> lens blur -> bloom -> neutral tone map -> grade, MSAA 4) on our Boston 1919 set (boston.ts), timed to the
// narration (timing.ts, mshots.ts), with Tashi captions, a place/year label and a white flash after the hook.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { Boston } from "./boston";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FPS, dofAt, shotAt, FLASH_T, LABELS } from "./mshots";
import { CAPS } from "./timing";
import { Captions } from "./Captions";

export const MOLASSES_FRAMES = TOTAL;

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new Boston(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  const cam = camera as THREE.PerspectiveCamera;
  const target = world.update(f, cam, scene);
  noInkFallback(world.root);
  const t = f / FPS, d = dofAt(t);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, shotAt(t).light);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      <EffectComposer multisampling={4}>
        <primitive object={fx.ink} dispose={null} />
        <primitive object={fx.lens.pre} dispose={null} />
        <primitive object={fx.lens.main} dispose={null} />
        <primitive object={fx.bloom} dispose={null} />
        <primitive object={fx.tone} dispose={null} />
        <primitive object={fx.grade} dispose={null} />
      </EffectComposer>
    </>
  );
};

const Label: React.FC<{ t: number }> = ({ t }) => {
  const l = LABELS.find((x) => t >= x.a && t < x.b);
  if (!l) return null;
  const o = Math.min(1, (t - l.a) / 0.2, (l.b - t) / 0.2);
  const sh = "0 2px 4px rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.45)";
  return (
    <div style={{ position: "absolute", top: 250, width: 1080, textAlign: "center", color: "#fff", opacity: o, textShadow: sh, whiteSpace: "nowrap" }}>
      <span style={{ fontFamily: "TashiInter", fontWeight: 700, fontSize: 82, letterSpacing: "-0.022em" }}>{l.bold} </span>
      <span style={{ fontFamily: "TashiSerif", fontStyle: "italic", fontSize: 120 }}>{l.accent}</span>
    </div>
  );
};

export const MolassesShort: React.FC<{ captions?: boolean }> = ({ captions = true }) => {
  const f = useCurrentFrame(), t = f / FPS, ff = Math.round(FLASH_T * FPS);
  const flash = f >= ff && f < ff + 4 ? [1, 0.75, 0.45, 0.2][f - ff] : 0;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.1, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      {captions ? <Captions caps={CAPS} fps={FPS} /> : null}
      <Label t={t} />
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
