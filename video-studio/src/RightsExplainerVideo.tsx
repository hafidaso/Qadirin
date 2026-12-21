import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ensureFontsLoaded } from "./fonts";
import type { VideoData } from "./types";
import { GeometricBackdrop } from "./components/GeometricBackdrop";
import { TopBar } from "./components/TopBar";
import { PresenterStudio } from "./components/PresenterStudio";
import { ExplainerCard } from "./components/ExplainerCard";
import { ArabicCaptions } from "./components/ArabicCaptions";

export interface RightsExplainerProps {
  video: VideoData;
  showCaptions?: boolean;
}

export function getSegmentFrames(
  audioDurationSec: number,
  leadPadSec: number,
  tailPadSec: number,
  fps: number,
): number {
  return Math.ceil((leadPadSec + audioDurationSec + tailPadSec) * fps);
}

export function getTotalFrames(video: VideoData, fps: number): number {
  return video.segments.reduce(
    (sum, s) => sum + getSegmentFrames(s.audioDurationSec, s.leadPadSec, s.tailPadSec, fps),
    0,
  );
}

const SegmentScene: React.FC<{
  video: VideoData;
  segmentIndex: number;
  showCaptions: boolean;
}> = ({ video, segmentIndex, showCaptions }) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = video.segments[segmentIndex];
  const segFrames = getSegmentFrames(seg.audioDurationSec, seg.leadPadSec, seg.tailPadSec, fps);
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, segFrames)));
  const speakerName = seg.speaker === "salma" ? "سلمى" : "ياسين";

  return (
    <AbsoluteFill>
      <GeometricBackdrop />

      <TopBar
        titleAr={video.titleAr}
        categoryAr={video.categoryAr}
        isFreeBadge={video.isFreeBadge}
        currentStep={seg.index}
        totalSteps={video.totalSegments}
        segmentProgress={progress}
      />

      <ExplainerCard
        visual={seg.visual}
        leadPadSec={seg.leadPadSec}
        audioDurationSec={seg.audioDurationSec}
      />

      <PresenterStudio
        speaker={seg.speaker}
        leadPadSec={seg.leadPadSec}
        audioDurationSec={seg.audioDurationSec}
        envelope={seg.envelope}
      />

      {showCaptions && (
        <ArabicCaptions
          words={seg.words}
          leadPadSec={seg.leadPadSec}
          speakerName={speakerName}
        />
      )}

      {/* Voice-only audio track placed after leadPadSec (no background music per brief) */}
      <Sequence from={Math.round(seg.leadPadSec * fps)}>
        <Audio src={staticFile(seg.audioFile)} volume={1} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const RightsExplainerVideo: React.FC<RightsExplainerProps> = ({
  video,
  showCaptions = true,
}) => {
  ensureFontsLoaded();
  const { fps } = useVideoConfig();

  let cursor = 0;
  return (
    <AbsoluteFill style={{ background: "#faf9f5" }}>
      {video.segments.map((seg, i) => {
        const dur = getSegmentFrames(seg.audioDurationSec, seg.leadPadSec, seg.tailPadSec, fps);
        const start = cursor;
        cursor += dur;
        return (
          <Sequence
            key={seg.id}
            name={`${seg.index}. ${seg.speaker === "salma" ? "سلمى" : "ياسين"}`}
            from={start}
            durationInFrames={dur}
          >
            <SegmentScene
              video={video}
              segmentIndex={i}
              showCaptions={showCaptions}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
