import React from "react";
import { AbsoluteFill } from "remotion";

export const GeometricBackdrop: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 760px at 88% 12%, rgba(221, 243, 233, 0.72) 0%, rgba(250, 249, 245, 0) 64%), radial-gradient(960px 620px at 10% 88%, rgba(232, 240, 234, 0.85) 0%, rgba(250, 249, 245, 0) 68%), linear-gradient(180deg, #faf9f5 0%, #f3f6f1 100%)",
        overflow: "hidden",
      }}
    >
      {/* Ultra-subtle Moroccan architectural 8-point lattice pattern */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.045,
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="qadirin-lattice"
            width="120"
            height="120"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M60 12 L74 46 L108 60 L74 74 L60 108 L46 74 L12 60 L46 46 Z"
              fill="none"
              stroke="#075e54"
              strokeWidth="1.4"
            />
            <rect
              x="34"
              y="34"
              width="52"
              height="52"
              fill="none"
              stroke="#075e54"
              strokeWidth="0.9"
              transform="rotate(45 60 60)"
            />
            <circle cx="60" cy="60" r="6" fill="none" stroke="#075e54" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#qadirin-lattice)" />
      </svg>

      {/* Soft architectural top accent hairline */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          background:
            "linear-gradient(90deg, #0a7669 0%, #075e54 55%, #15803d 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
