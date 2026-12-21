import React from "react";
import { ShieldCheck } from "lucide-react";
import { AR_FONT, LATIN_FONT } from "../fonts";

interface TopBarProps {
  titleAr: string;
  categoryAr: string;
  isFreeBadge: boolean;
  currentStep: number; // 1..7
  totalSteps: number;
  segmentProgress: number; // 0..1 within current step
}

export const TopBar: React.FC<TopBarProps> = ({
  titleAr,
  categoryAr,
  isFreeBadge,
  currentStep,
  totalSteps,
  segmentProgress,
}) => {
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        top: 34,
        left: 88,
        right: 88,
        height: 76,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontFamily: AR_FONT,
      }}
    >
      {/* Right side (RTL start): Brand + Title */}
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "#075e54",
            color: "#ffffff",
            padding: "10px 20px",
            borderRadius: 16,
            boxShadow: "0 6px 18px rgba(7, 94, 84, 0.16)",
          }}
        >
          <ShieldCheck size={28} strokeWidth={2.2} color="#ddf3e9" />
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <span style={{ fontSize: 28, fontWeight: 700, lineHeight: 1 }}>
              قادرين
            </span>
            <span
              dir="ltr"
              style={{
                fontFamily: LATIN_FONT,
                fontSize: 16,
                fontWeight: 600,
                color: "#ddf3e9",
                opacity: 0.9,
              }}
            >
              Qadirin
            </span>
          </div>
        </div>

        <div
          style={{
            width: 2,
            height: 36,
            background: "#d8e3dd",
            borderRadius: 2,
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span
            style={{
              fontSize: 17,
              fontWeight: 600,
              color: "#075e54",
              lineHeight: 1.2,
            }}
          >
            {categoryAr}
          </span>
          <span
            style={{
              fontSize: 29,
              fontWeight: 700,
              color: "#152724",
              lineHeight: 1.15,
            }}
          >
            {titleAr}
          </span>
        </div>

        {isFreeBadge && (
          <div
            style={{
              background: "#dcfce7",
              color: "#14532d",
              border: "1.5px solid #86efac",
              padding: "6px 18px",
              borderRadius: 999,
              fontSize: 20,
              fontWeight: 700,
              marginInlineStart: 6,
            }}
          >
            خدمة مجانية
          </div>
        )}
      </div>

      {/* Left side (RTL end): 7-segment chapter bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          background: "rgba(255,255,255,0.88)",
          border: "1.5px solid #d8e3dd",
          padding: "12px 22px",
          borderRadius: 999,
          boxShadow: "0 4px 14px rgba(21, 39, 36, 0.05)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          {Array.from({ length: totalSteps }).map((_, i) => {
            const stepIdx = i + 1;
            const isPast = stepIdx < currentStep;
            const isCurrent = stepIdx === currentStep;
            const fillPct = isPast ? 100 : isCurrent ? Math.min(100, Math.max(8, segmentProgress * 100)) : 0;

            return (
              <div
                key={stepIdx}
                style={{
                  width: isCurrent ? 52 : 24,
                  height: 10,
                  borderRadius: 999,
                  background: "#dde7e1",
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    right: 0,
                    width: `${fillPct}%`,
                    borderRadius: 999,
                    background: isPast ? "#075e54" : "#0d9488",
                  }}
                />
              </div>
            );
          })}
        </div>

        <span
          dir="ltr"
          style={{
            fontFamily: LATIN_FONT,
            fontSize: 20,
            fontWeight: 700,
            color: "#152724",
            minWidth: 46,
            textAlign: "center",
          }}
        >
          {currentStep} / {totalSteps}
        </span>
      </div>
    </div>
  );
};
