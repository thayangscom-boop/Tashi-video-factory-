// Tashi caption style (from the locked True Story Toons spec): two centred lines, no background box.
// Line 1: Inter Display Bold 70 px (tracking -0.048 em); line 2: Inter Display Bold 82 px (-0.05 em) + accent in
// Instrument Serif Italic 126 px (-0.012 em). Line-2 baseline at y = 1470, line 1 113 px above, max width 880 px.
// White with a soft dark shadow. Each group rises in over 0.13 s when its first word is spoken.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";

export type Cap = { l1: string; bold: string; accent: string; t1: number; t2: number; t3: number; end: number };

const useFonts = () => {
  const [h] = useState(() => delayRender("caption fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const fonts = [
      new FontFace("TashiInter", `url(${staticFile("fonts/InterDisplay-Bold.otf")})`, { weight: "700" }),
      new FontFace("TashiSerif", `url(${staticFile("fonts/instrument-serif-latin-400-italic.woff2")})`, { style: "italic" }),
    ];
    Promise.all(fonts.map((f) => f.load().then((ff) => (document.fonts as unknown as { add: (x: FontFace) => void }).add(ff)))).then(() => { setReady(true); continueRender(h); });
  }, [h]);
  return ready;
};
/** text width in px with the loaded caption fonts (lines are shrunk to fit the 880 px max width) */
const cv = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;
const widthOf = (text: string, font: string, track: number, size: number) => {
  if (!cv) return 0;
  cv.font = font;
  return cv.measureText(text).width + track * size * text.length;
};

const rise = (t: number, t0: number): React.CSSProperties => {
  const u = Math.max(0, Math.min(1, (t - t0) / 0.13)), e = 1 - (1 - u) ** 3;
  return { opacity: u > 0 ? e : 0, transform: `translateY(${(1 - e) * 18}px)`, display: "inline-block" };
};
const SHADOW = "0 2px 4px rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.45)";

export const Captions: React.FC<{ caps: Cap[]; fps: number }> = ({ caps, fps }) => {
  const ready = useFonts();
  const t = useCurrentFrame() / fps;
  const c = caps.find((x) => t >= x.t1 && t < x.end);
  if (!c || !ready) return null;
  const w1 = widthOf(c.l1, "700 70px TashiInter", -0.02, 70);
  const w2 = widthOf(c.bold + " ", "700 82px TashiInter", -0.022, 82) + widthOf(c.accent, "italic 126px TashiSerif", -0.012, 126);
  const k1 = Math.min(1, 880 / Math.max(1, w1)), k2 = Math.min(1, 880 / Math.max(1, w2));
  const base: React.CSSProperties = { position: "absolute", left: -460, width: 2000, textAlign: "center", color: "#ffffff", textShadow: SHADOW, lineHeight: 1, whiteSpace: "nowrap" };
  return (
    <AbsoluteFill>
      <div style={{ ...base, top: 1470 - 113 - 70 * 0.78, transform: `scale(${k1})`, transformOrigin: "50% 100%", fontFamily: "TashiInter", fontWeight: 700, fontSize: 70, letterSpacing: "-0.02em" }}>
        <span style={rise(t, c.t1)}>{c.l1}</span>
      </div>
      <div style={{ ...base, top: 1470 - 126 * 0.78, fontSize: 82, transform: `scale(${k2})`, transformOrigin: "50% 80%" }}>
        <span style={{ ...rise(t, c.t2), fontFamily: "TashiInter", fontWeight: 700, letterSpacing: "-0.022em", verticalAlign: "baseline" }}>{c.bold}&nbsp;</span>
        <span style={{ ...rise(t, c.t3), fontFamily: "TashiSerif", fontStyle: "italic", fontSize: 126, letterSpacing: "-0.012em", verticalAlign: "baseline" }}>{c.accent}</span>
      </div>
    </AbsoluteFill>
  );
};
