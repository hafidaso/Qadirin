import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Sparkles } from "lucide-react";
import { AR_FONT } from "../fonts";
import type { SpeakerId } from "../types";

interface PresenterStudioProps {
  speaker: SpeakerId;
  leadPadSec: number;
  audioDurationSec: number;
  envelope: number[]; // normalized 0..1 sampled at 10Hz
}

const PROFILES: Record<
  SpeakerId,
  {
    name: string;
    role: string;
    img: string;
    objectPosition: string;
  }
> = {
  salma: {
    name: "سلمى",
    role: "تتحدث الآن",
    img: "assets/salma.jpg",
    objectPosition: "50% 24%",
  },
  yassine: {
    name: "ياسين",
    role: "يتحدث الآن",
    img: "assets/yassine.jpg",
    objectPosition: "50% 20%",
  },
};

function sampleEnvelope(envelope: number[], audioSec: number): number {
  if (!envelope.length || audioSec < 0) return 0;
  const idx = audioSec * 10;
  const lo = Math.floor(idx);
  if (lo >= envelope.length) return 0;
  const hi = Math.min(envelope.length - 1, lo + 1);
  const t = idx - lo;
  return envelope[lo] * (1 - t) + envelope[hi] * t;
}

export const PresenterStudio: React.FC<PresenterStudioProps> = ({
  speaker,
  leadPadSec,
  audioDurationSec,
  envelope,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localSec = frame / fps;
  const audioSec = localSec - leadPadSec;
  const isTalking = audioSec >= 0 && audioSec <= audioDurationSec;
  const rawAmp = isTalking ? sampleEnvelope(envelope, audioSec) : 0;
  const amp = Math.min(1, Math.max(0, rawAmp));

  const active = PROFILES[speaker];
  const otherId: SpeakerId = speaker === "salma" ? "yassine" : "salma";
  const listener = PROFILES[otherId];
  const listenWord = otherId === "salma" ? "تستمع" : "يستمع";

  // Smooth calm entry + ultra-subtle breathing motion (no fake lip flap)
  const enterOpacity = interpolate(frame, [0, Math.round(0.42 * fps)], [0.82, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const slowDriftScale = interpolate(
    frame,
    [0, Math.round((audioDurationSec + 2) * fps)],
    [1.0, 1.032],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Subtle 5-bar waveform directly driven by real audio RMS + gentle phase stagger
  const bars = [0.55, 0.85, 1.0, 0.78, 0.48].map((weight, i) => {
    const wave = 0.7 + 0.3 * Math.sin(frame * 0.42 + i * 1.15);
    return isTalking ? Math.max(0.2, Math.min(1, amp * weight * wave + 0.14)) : 0.18;
  });

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        top: 146,
        right: 88,
        width: 752,
        height: 676,
        display: "flex",
        flexDirection: "column",
        gap: 20,
        fontFamily: AR_FONT,
        opacity: enterOpacity,
      }}
    >
      {/* Active presenter large photorealistic studio frame */}
      <div
        style={{
          position: "relative",
          width: 752,
          height: 446,
          borderRadius: 28,
          overflow: "hidden",
          background: "#e7ece6",
          border: `3px solid ${isTalking ? "#075e54" : "#cbd8d0"}`,
          boxShadow: isTalking
            ? `0 18px 44px rgba(7, 94, 84, ${0.14 + amp * 0.1}), 0 0 0 ${Math.round(3 + amp * 5)}px rgba(13, 148, 136, ${0.1 + amp * 0.18})`
            : "0 14px 34px rgba(21, 39, 36, 0.09)",
        }}
      >
        <Img
          src={staticFile(active.img)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: active.objectPosition,
            scale: String(slowDriftScale),
          }}
        />

        {/* Gentle bottom scrim strictly for badge legibility */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 112,
            background:
              "linear-gradient(180deg, rgba(15, 31, 28, 0) 0%, rgba(15, 31, 28, 0.62) 100%)",
          }}
        />

        {/* Active speaker name + live audio waveform pill */}
        <div
          style={{
            position: "absolute",
            bottom: 20,
            right: 22,
            display: "flex",
            alignItems: "center",
            gap: 14,
            background: "rgba(255, 255, 255, 0.94)",
            padding: "9px 18px 9px 20px",
            borderRadius: 999,
            boxShadow: "0 8px 22px rgba(10, 24, 21, 0.18)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 3.5,
              height: 24,
              paddingInline: 2,
            }}
            aria-hidden="true"
          >
            {bars.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 4.5,
                  height: Math.round(5 + h * 19),
                  borderRadius: 99,
                  background: isTalking ? "#075e54" : "#8aa39a",
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: 25, fontWeight: 700, color: "#152724", lineHeight: 1 }}>
            {active.name}
          </span>
          <span
            style={{
              fontSize: 17,
              fontWeight: 600,
              color: isTalking ? "#075e54" : "#475953",
              lineHeight: 1,
            }}
          >
            {isTalking ? active.role : "تقديم"}
          </span>
        </div>

        {/* AI character subtle disclosure pill in top-left corner */}
        <div
          style={{
            position: "absolute",
            top: 18,
            left: 18,
            display: "flex",
            alignItems: "center",
            gap: 7,
            background: "rgba(21, 39, 36, 0.72)",
            color: "#f3f7f4",
            padding: "6px 14px",
            borderRadius: 999,
            fontSize: 15,
            fontWeight: 500,
          }}
        >
          <Sparkles size={14} strokeWidth={2.2} color="#7ee0c0" />
          <span>شخصية افتراضية</span>
        </div>
      </div>

      {/* Bottom duo strip: Co-host stays visible + clear AI disclaimer */}
      <div
        style={{
          flex: 1,
          background: "rgba(255, 255, 255, 0.92)",
          border: "1.5px solid #d8e3dd",
          borderRadius: 24,
          padding: "18px 22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          boxShadow: "0 10px 26px rgba(21, 39, 36, 0.05)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 214,
              height: 132,
              borderRadius: 16,
              overflow: "hidden",
              border: "2px solid #d8e3dd",
              flexShrink: 0,
              opacity: 0.92,
            }}
          >
            <Img
              src={staticFile(listener.img)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: listener.objectPosition,
              }}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 27, fontWeight: 700, color: "#152724", lineHeight: 1.15 }}>
              {listener.name}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 99,
                  background: "#73867c",
                }}
              />
              <span style={{ fontSize: 19, fontWeight: 500, color: "#475953" }}>
                {listenWord}
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            borderInlineStart: "2px solid #e2ebe5",
            paddingInlineStart: 18,
            maxWidth: 260,
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          <span style={{ fontSize: 17, fontWeight: 700, color: "#075e54", lineHeight: 1.3 }}>
            تذكير بالشفافية
          </span>
          <span style={{ fontSize: 16, fontWeight: 500, color: "#475953", lineHeight: 1.5 }}>
            سلمى وياسين شخصيتان من إنشاء الذكاء الاصطناعي، وليستا محاميين. المرجع هو النص الرسمي.
          </span>
        </div>
      </div>
    </div>
  );
};
