import React from "react";
import { Composition } from "remotion";
import { z } from "zod";
import generatedVideos from "./data/generatedVideos.json";
import {
  RightsExplainerVideo,
  getTotalFrames,
} from "./RightsExplainerVideo";
import { DEMO_FPS, DemoVideo, demoFrames } from "./DemoVideo";
import type { VideoData } from "./types";

const FPS = 30;
const VIDEOS = generatedVideos as VideoData[];

const byId = (id: VideoData["id"]) => {
  const found = VIDEOS.find((v) => v.id === id);
  if (!found) {
    throw new Error(`Missing generated video data for ${id}`);
  }
  return found;
};

const ControlsSchema = z.object({
  showCaptions: z.boolean(),
});

const CertificatComp: React.FC<z.infer<typeof ControlsSchema>> = ({
  showCaptions,
}) => <RightsExplainerVideo video={byId("certificat")} showCaptions={showCaptions} />;

const AidesComp: React.FC<z.infer<typeof ControlsSchema>> = ({
  showCaptions,
}) => <RightsExplainerVideo video={byId("aides")} showCaptions={showCaptions} />;

const AccompagnantComp: React.FC<z.infer<typeof ControlsSchema>> = ({
  showCaptions,
}) => <RightsExplainerVideo video={byId("accompagnant")} showCaptions={showCaptions} />;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="demo"
        component={DemoVideo}
        durationInFrames={demoFrames}
        fps={DEMO_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="certificat"
        component={CertificatComp}
        schema={ControlsSchema}
        durationInFrames={getTotalFrames(byId("certificat"), FPS)}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ showCaptions: true }}
      />
      <Composition
        id="aides"
        component={AidesComp}
        schema={ControlsSchema}
        durationInFrames={getTotalFrames(byId("aides"), FPS)}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ showCaptions: true }}
      />
      <Composition
        id="accompagnant"
        component={AccompagnantComp}
        schema={ControlsSchema}
        durationInFrames={getTotalFrames(byId("accompagnant"), FPS)}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ showCaptions: true }}
      />
    </>
  );
};
