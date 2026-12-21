import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AR_FONT } from "../fonts";
import type { WordTiming } from "../types";

interface ArabicCaptionsProps {
  words: WordTiming[];
  leadPadSec: number;
  speakerName: string;
  speakerRoleColor?: string;
}

interface CaptionChunk {
  words: WordTiming[];
  startMs: number;
  endMs: number;
}

function buildChunks(words: WordTiming[]): CaptionChunk[] {
  if (!words.length) return [];
  const chunks: CaptionChunk[] = [];
  let buf: WordTiming[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    buf.push(w);
    const chars = buf.map((x) => x.word).join(" ").length;
    const endsSentence = /[.؟!،:]$/.test(w.word.trim());
    const remaining = words.length - i - 1;

    if (
      (endsSentence && buf.length >= 4) ||
      (chars >= 54 && buf.length >= 5) ||
      buf.length >= 10
    ) {
      // Avoid leaving a tiny orphan word
      if (remaining === 1 && buf.length < 11) {
        continue;
      }
      chunks.push({
        words: buf,
        startMs: buf[0].startMs,
        endMs: buf[buf.length - 1].endMs,
      });
      buf = [];
    }
  }
  if (buf.length) {
    chunks.push({
      words: buf,
      startMs: buf[0].startMs,
      endMs: buf[buf.length - 1].endMs,
    });
  }
  return chunks;
}

export const ArabicCaptions: React.FC<ArabicCaptionsProps> = ({
  words,
  leadPadSec,
  speakerName,
  speakerRoleColor = "#5eead4",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localAudioMs = (frame / fps - leadPadSec) * 1000;

  const chunks = useMemo(() => buildChunks(words), [words]);
  if (!chunks.length) return null;

  let activeChunk = chunks[0];
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const next = chunks[i + 1];
    const chunkEnd = next ? next.startMs - 40 : c.endMs + 1400;
    if (localAudioMs >= c.startMs - 160 && localAudioMs <= chunkEnd) {
      activeChunk = c;
      break;
    }
    if (localAudioMs > c.endMs) {
      activeChunk = c;
    }
  }

  const chunkFadeIn = interpolate(
    localAudioMs,
    [activeChunk.startMs - 160, activeChunk.startMs + 60],
    [0.85, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        bottom: 48,
        left: 88,
        right: 88,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        fontFamily: AR_FONT,
      }}
    >
      <div
        style={{
          maxWidth: 1640,
          background: "rgba(18, 35, 32, 0.93)",
          border: "1.5px solid rgba(221, 243, 233, 0.24)",
          borderRadius: 22,
          padding: "20px 36px",
          boxShadow: "0 14px 36px rgba(10, 24, 21, 0.22)",
          display: "flex",
          alignItems: "center",
          gap: 22,
          opacity: chunkFadeIn,
        }}
      >
        <div
          style={{
            background: "rgba(94, 234, 212, 0.16)",
            border: "1.5px solid rgba(94, 234, 212, 0.45)",
            color: speakerRoleColor,
            fontSize: 22,
            fontWeight: 700,
            padding: "6px 16px",
            borderRadius: 999,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {speakerName}
        </div>

        <div
          dir="rtl"
          lang="ar"
          style={{
            fontSize: 39,
            fontWeight: 600,
            lineHeight: 1.48,
            color: "#ffffff",
            textAlign: "right",
            display: "flex",
            flexWrap: "wrap",
            gap: "0px 10px",
          }}
        >
          {activeChunk.words.map((w, idx) => {
            const nextStart = activeChunk.words[idx + 1]?.startMs ?? w.endMs + 260;
            const isCurrent =
              localAudioMs >= w.startMs - 10 && localAudioMs < nextStart - 10;
            const isSpoken = localAudioMs >= nextStart - 10;

            return (
              <span
                key={`${w.word}-${idx}-${w.startMs}`}
                style={{
                  display: "inline-block",
                  padding: "1px 6px",
                  borderRadius: 8,
                  color: isCurrent
                    ? "#ecfdf5"
                    : isSpoken
                      ? "#f0f9f5"
                      : "rgba(255, 255, 255, 0.72)",
                  background: isCurrent
                    ? "rgba(13, 148, 136, 0.58)"
                    : "transparent",
                  borderBottom: isCurrent
                    ? "3px solid #5eead4"
                    : "3px solid transparent",
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
