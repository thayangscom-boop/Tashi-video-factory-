import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { BridgeShort as TashiPreview } from "./videos/tashi_preview/Bridge";
import { TashiStreet, STREET_FRAMES } from "./videos/tashi_street/Street";
import { MolassesShort, MOLASSES_FRAMES } from "./videos/molasses/Molasses";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Original free-skill example, unchanged: "The Bridge That Fell for a Song" */}
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    {/* Tashi T. Films style preview: same engine, white heads + black character ink (src/videos/tashi_preview/toon.ts) */}
    <Composition id="TashiPreview" component={TashiPreview} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    {/* Tashi T. Films street test: own 3D set + round white-head cast + captions (src/videos/tashi_street/) */}
    <Composition id="TashiStreet" component={TashiStreet} durationInFrames={STREET_FRAMES} fps={30} width={1080} height={1920} />
    {/* Tashi T. Films: "The Wave That Drowned Boston in Molasses" (src/videos/molasses/) */}
    <Composition id="MolassesShort" component={MolassesShort} durationInFrames={MOLASSES_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
