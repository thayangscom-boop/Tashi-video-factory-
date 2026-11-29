import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { BridgeShort as TashiPreview } from "./videos/tashi_preview/Bridge";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Original free-skill example, unchanged: "The Bridge That Fell for a Song" */}
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    {/* Tashi T. Films style preview: same engine, white heads + black character ink (src/videos/tashi_preview/toon.ts) */}
    <Composition id="TashiPreview" component={TashiPreview} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
