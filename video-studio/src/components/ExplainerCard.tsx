import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Accessibility,
  Baby,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Ear,
  FileText,
  Globe,
  GraduationCap,
  HeartPulse,
  Hospital,
  IdCard,
  PenTool,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Truck,
  Users,
  AlertCircle,
} from "lucide-react";
import { AR_FONT, LATIN_FONT } from "../fonts";
import type { IconItem, SceneVisual } from "../types";

function renderIcon(name: IconItem["icon"], size: number, color: string) {
  const props = { size, strokeWidth: 2, color };
  switch (name) {
    case "file":
      return <FileText {...props} />;
    case "id":
      return <IdCard {...props} />;
    case "medical":
      return <Stethoscope {...props} />;
    case "baby":
      return <Baby {...props} />;
    case "hospital":
      return <Hospital {...props} />;
    case "copy":
      return <Copy {...props} />;
    case "wheelchair":
      return <Accessibility {...props} />;
    case "ear":
      return <Ear {...props} />;
    case "heart":
      return <HeartPulse {...props} />;
    case "building":
      return <Building2 {...props} />;
    case "truck":
      return <Truck {...props} />;
    case "users":
      return <Users {...props} />;
    case "cap":
      return <GraduationCap {...props} />;
    case "pen":
      return <PenTool {...props} />;
    case "calendar":
      return <Calendar {...props} />;
    case "clock":
      return <Clock {...props} />;
    case "check":
      return <CheckCircle2 {...props} />;
    case "globe":
      return <Globe {...props} />;
    case "shield":
      return <ShieldCheck {...props} />;
    case "search":
      return <Search {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
  }
}

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

interface ExplainerCardProps {
  visual: SceneVisual;
  leadPadSec: number;
  audioDurationSec: number;
}

export const ExplainerCard: React.FC<ExplainerCardProps> = ({
  visual,
  leadPadSec,
  audioDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardOpacity = interpolate(frame, [0, Math.round(0.38 * fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  const cardTranslateY = interpolate(frame, [0, Math.round(0.45 * fps)], [22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        top: 146,
        left: 88,
        width: 952,
        height: 676,
        background: "#ffffff",
        border: "1.5px solid #d8e3dd",
        borderRadius: 30,
        padding: "52px 54px",
        boxShadow: "0 18px 46px rgba(21, 39, 36, 0.07)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        fontFamily: AR_FONT,
        opacity: cardOpacity,
        translate: `0px ${cardTranslateY}px`,
      }}
    >
      {/* Subtle decorative corner tint */}
      <div
        style={{
          position: "absolute",
          top: -120,
          left: -120,
          width: 300,
          height: 300,
          borderRadius: "50%",
          background:
            visual.kind === "stat_callout" && visual.tone === "amber"
              ? "rgba(254, 243, 199, 0.72)"
              : "rgba(221, 243, 233, 0.55)",
          pointerEvents: "none",
        }}
      />

      {visual.kind === "intro_hero" && (
        <div
          style={{
            position: "relative",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 30,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: 24,
                background: "#ddf3e9",
                border: "2px solid #9ad7bd",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {renderIcon(visual.icon, 44, "#075e54")}
            </div>
            <span
              style={{
                background: "#f1f5ef",
                color: "#075e54",
                border: "1.5px solid #cfe2d7",
                padding: "9px 22px",
                borderRadius: 999,
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              {visual.eyebrow}
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.28,
              color: "#152724",
              textWrap: "balance",
            }}
          >
            {visual.headline}
          </h1>

          <p
            style={{
              margin: 0,
              fontSize: 32,
              fontWeight: 500,
              lineHeight: 1.55,
              color: "#475953",
              textWrap: "balance",
            }}
          >
            {visual.subtitle}
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 8 }}>
            {visual.badges.map((b, i) => {
              const start = Math.round((0.35 + i * 0.14) * fps);
              const op = interpolate(frame, [start, start + 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASE_OUT,
              });
              return (
                <div
                  key={b}
                  style={{
                    opacity: op,
                    background: i === 0 ? "#075e54" : "#f1f5ef",
                    color: i === 0 ? "#ffffff" : "#152724",
                    border: i === 0 ? "none" : "1.5px solid #d8e3dd",
                    padding: "12px 24px",
                    borderRadius: 16,
                    fontSize: 24,
                    fontWeight: 700,
                  }}
                >
                  {b}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {visual.kind === "stat_callout" && (() => {
        const isAmber = visual.tone === "amber";
        const accentFg = isAmber ? "#92400e" : "#075e54";
        const accentBg = isAmber ? "#fef3c7" : "#ddf3e9";
        const accentBorder = isAmber ? "#fcd34d" : "#86efac";
        const statScale = interpolate(frame, [Math.round(0.18 * fps), Math.round(0.65 * fps)], [0.88, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 18, stiffness: 120 }),
        });

        return (
          <div
            style={{
              position: "relative",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span
                style={{
                  background: accentBg,
                  color: accentFg,
                  border: `1.5px solid ${accentBorder}`,
                  padding: "8px 22px",
                  borderRadius: 999,
                  fontSize: 22,
                  fontWeight: 700,
                }}
              >
                {visual.eyebrow}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 34,
                background: isAmber ? "#fffbeb" : "#f1f8f4",
                border: `2px solid ${accentBorder}`,
                borderRadius: 28,
                padding: "36px 42px",
                scale: String(statScale),
              }}
            >
              <div
                style={{
                  width: 112,
                  height: 112,
                  borderRadius: 28,
                  background: accentBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {renderIcon(visual.icon, 58, accentFg)}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <span
                  style={{
                    fontSize: 74,
                    fontWeight: 800,
                    color: accentFg,
                    lineHeight: 1.32,
                  }}
                >
                  {visual.statValue}
                </span>
                <span style={{ fontSize: 29, fontWeight: 700, color: "#152724", lineHeight: 1.35 }}>
                  {visual.statLabel}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: 42,
                  fontWeight: 800,
                  color: "#152724",
                  lineHeight: 1.34,
                  textWrap: "balance",
                }}
              >
                {visual.headline}
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: 28,
                  fontWeight: 500,
                  color: "#475953",
                  lineHeight: 1.5,
                  textWrap: "balance",
                }}
              >
                {visual.note}
              </p>
            </div>
          </div>
        );
      })()}

      {visual.kind === "step_card" && (
        <div
          style={{
            position: "relative",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Mini 3-step horizontal progress */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {visual.stepLabels.map((lbl, idx) => {
              const num = idx + 1;
              const isDone = num < visual.stepNumber;
              const isActive = num === visual.stepNumber;
              return (
                <div
                  key={lbl}
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: isActive ? "#075e54" : isDone ? "#ddf3e9" : "#f1f5ef",
                    color: isActive ? "#ffffff" : isDone ? "#075e54" : "#5a6b65",
                    border: `1.5px solid ${isActive ? "#075e54" : isDone ? "#9ad7bd" : "#dde7e1"}`,
                    padding: "12px 16px",
                    borderRadius: 16,
                    fontSize: 20,
                    fontWeight: 700,
                  }}
                >
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: LATIN_FONT,
                      width: 32,
                      height: 32,
                      borderRadius: 99,
                      background: isActive ? "rgba(255,255,255,0.22)" : isDone ? "#075e54" : "#d8e3dd",
                      color: isActive || isDone ? "#ffffff" : "#475953",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 19,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {num}
                  </span>
                  <span style={{ whiteSpace: "nowrap" }}>{lbl}</span>
                </div>
              );
            })}
          </div>

          {/* Focal action */}
          <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 10 }}>
            <div
              style={{
                width: 118,
                height: 118,
                borderRadius: 30,
                background: "#ddf3e9",
                border: "2px solid #86efac",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {renderIcon(visual.icon, 60, "#075e54")}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <span style={{ fontSize: 24, fontWeight: 700, color: "#075e54" }}>
                {visual.eyebrow}
              </span>
              <h2
                style={{
                  margin: 0,
                  fontSize: 48,
                  fontWeight: 800,
                  lineHeight: 1.28,
                  color: "#152724",
                }}
              >
                {visual.headline}
              </h2>
            </div>
          </div>

          {/* Place badge */}
          <div
            style={{
              background: "#f1f5ef",
              border: "1.5px solid #cfe2d7",
              borderRadius: 22,
              padding: "24px 30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 20, fontWeight: 600, color: "#475953" }}>
                المكان المعني
              </span>
              <span style={{ fontSize: 31, fontWeight: 800, color: "#075e54" }}>
                {visual.placeLabel}
              </span>
            </div>
            {visual.note && (
              <span
                style={{
                  background: "#ffffff",
                  border: "1.5px solid #d8e3dd",
                  color: "#152724",
                  padding: "12px 22px",
                  borderRadius: 14,
                  fontSize: 21,
                  fontWeight: 600,
                  lineHeight: 1.45,
                  maxWidth: 340,
                  textAlign: "center",
                  textWrap: "balance",
                }}
              >
                {visual.note}
              </span>
            )}
          </div>
        </div>
      )}

      {visual.kind === "docs_checklist" && (
        <div
          style={{
            position: "relative",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 22,
          }}
        >
          <div>
            <span
              style={{
                display: "inline-block",
                background: "#ddf3e9",
                color: "#075e54",
                padding: "7px 20px",
                borderRadius: 999,
                fontSize: 21,
                fontWeight: 700,
                marginBottom: 14,
              }}
            >
              {visual.eyebrow}
            </span>
            <h2
              style={{
                margin: 0,
                fontSize: 48,
                fontWeight: 800,
                lineHeight: 1.25,
                color: "#152724",
              }}
            >
              {visual.headline}
            </h2>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {visual.items.map((item, idx) => {
              const spanSec = Math.max(2.0, audioDurationSec * 0.72);
              const appearFrame = Math.round(
                (leadPadSec + (idx / Math.max(1, visual.items.length)) * spanSec) * fps,
              );
              const itemOpacity = interpolate(frame, [appearFrame - 6, appearFrame + 12], [0.22, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASE_OUT,
              });
              const itemX = interpolate(frame, [appearFrame - 6, appearFrame + 14], [-18, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASE_OUT,
              });
              const activeCheck = frame >= appearFrame + 4;

              return (
                <div
                  key={item.label}
                  style={{
                    opacity: itemOpacity,
                    translate: `${itemX}px 0px`,
                    background: activeCheck ? "#f1f8f4" : "#f8faf8",
                    border: `2px solid ${activeCheck ? "#86efac" : "#e1eae4"}`,
                    borderRadius: 22,
                    padding: "20px 26px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 20,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 18,
                        background: activeCheck ? "#075e54" : "#e2ebe5",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {renderIcon(item.icon, 32, activeCheck ? "#ffffff" : "#475953")}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span style={{ fontSize: 30, fontWeight: 700, color: "#152724" }}>
                        {item.label}
                      </span>
                      {item.sublabel && (
                        <span style={{ fontSize: 22, fontWeight: 500, color: "#475953" }}>
                          {item.sublabel}
                        </span>
                      )}
                    </div>
                  </div>
                  <CheckCircle2
                    size={36}
                    strokeWidth={2.4}
                    color={activeCheck ? "#15803d" : "#cbd5e1"}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {visual.kind === "icon_grid" && (
        <div
          style={{
            position: "relative",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <span
              style={{
                display: "inline-block",
                background: "#ddf3e9",
                color: "#075e54",
                padding: "7px 20px",
                borderRadius: 999,
                fontSize: 21,
                fontWeight: 700,
                marginBottom: 14,
              }}
            >
              {visual.eyebrow}
            </span>
            <h2
              style={{
                margin: 0,
                fontSize: 46,
                fontWeight: 800,
                lineHeight: 1.28,
                color: "#152724",
              }}
            >
              {visual.headline}
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 20,
            }}
          >
            {visual.items.map((item, idx) => {
              const start = Math.round((leadPadSec + idx * 0.85) * fps);
              const s = interpolate(frame, [start, start + 16], [0.9, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.spring({ damping: 16, stiffness: 120 }),
              });
              const op = interpolate(frame, [start, start + 12], [0.35, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={item.label}
                  style={{
                    opacity: op,
                    scale: String(s),
                    background: "#f4f8f5",
                    border: "2px solid #cfe2d7",
                    borderRadius: 24,
                    padding: "32px 18px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    gap: 18,
                  }}
                >
                  <div
                    style={{
                      width: 88,
                      height: 88,
                      borderRadius: 24,
                      background: "#075e54",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {renderIcon(item.icon, 46, "#ffffff")}
                  </div>
                  <span style={{ fontSize: 28, fontWeight: 700, color: "#152724", lineHeight: 1.25 }}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>

          {visual.footerNote ? (
            <div
              style={{
                background: "#f1f5ef",
                borderRadius: 18,
                padding: "16px 24px",
                fontSize: 24,
                fontWeight: 600,
                color: "#075e54",
                textAlign: "center",
              }}
            >
              {visual.footerNote}
            </div>
          ) : (
            <div />
          )}
        </div>
      )}

      {visual.kind === "eligibility" && (
        <div
          style={{
            position: "relative",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <span
              style={{
                display: "inline-block",
                background: "#ddf3e9",
                color: "#075e54",
                padding: "7px 20px",
                borderRadius: 999,
                fontSize: 21,
                fontWeight: 700,
                marginBottom: 14,
              }}
            >
              {visual.eyebrow}
            </span>
            <h2
              style={{
                margin: 0,
                fontSize: 46,
                fontWeight: 800,
                lineHeight: 1.28,
                color: "#152724",
              }}
            >
              {visual.headline}
            </h2>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div
              style={{
                flex: 1,
                background: "#f1f8f4",
                border: "2px solid #86efac",
                borderRadius: 26,
                padding: "36px 24px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: 22,
                  background: "#075e54",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {renderIcon(visual.iconLeft, 44, "#ffffff")}
              </div>
              <span style={{ fontSize: 34, fontWeight: 800, color: "#075e54" }}>
                {visual.leftTitle}
              </span>
              <span style={{ fontSize: 23, fontWeight: 500, color: "#475953", lineHeight: 1.4 }}>
                {visual.leftSub}
              </span>
            </div>

            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: 99,
                background: "#fef3c7",
                border: "2px solid #fcd34d",
                color: "#92400e",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              أو
            </div>

            <div
              style={{
                flex: 1,
                background: "#fffbeb",
                border: "2px solid #fcd34d",
                borderRadius: 26,
                padding: "36px 24px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: 22,
                  background: "#b45309",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {renderIcon(visual.iconRight, 44, "#ffffff")}
              </div>
              <span style={{ fontSize: 34, fontWeight: 800, color: "#92400e" }}>
                {visual.rightTitle}
              </span>
              <span style={{ fontSize: 23, fontWeight: 500, color: "#475953", lineHeight: 1.4 }}>
                {visual.rightSub}
              </span>
            </div>
          </div>

          <div
            style={{
              background: "#f1f5ef",
              borderRadius: 16,
              padding: "14px 24px",
              fontSize: 22,
              fontWeight: 600,
              color: "#475953",
              textAlign: "center",
            }}
          >
            يكفي تحقق أحد الشرطين للاستفادة من هذا الحق مجانًا
          </div>
        </div>
      )}

      {visual.kind === "range_bar" && (() => {
        const barW = interpolate(
          frame,
          [Math.round(0.3 * fps), Math.round(1.6 * fps)],
          [12, 100],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT },
        );
        return (
          <div
            style={{
              position: "relative",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <span
                style={{
                  display: "inline-block",
                  background: "#fef3c7",
                  color: "#92400e",
                  border: "1.5px solid #fcd34d",
                  padding: "7px 20px",
                  borderRadius: 999,
                  fontSize: 21,
                  fontWeight: 700,
                  marginBottom: 14,
                }}
              >
                {visual.eyebrow}
              </span>
              <h2
                style={{
                  margin: 0,
                  fontSize: 48,
                  fontWeight: 800,
                  lineHeight: 1.25,
                  color: "#152724",
                }}
              >
                {visual.headline}
              </h2>
            </div>

            <div
              style={{
                background: "#f5f8f5",
                border: "1.5px solid #d8e3dd",
                borderRadius: 26,
                padding: "40px 38px",
                display: "flex",
                flexDirection: "column",
                gap: 24,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: 54, fontWeight: 800, color: "#075e54" }}>
                  {visual.minLabel}
                </span>
                <span style={{ fontSize: 26, fontWeight: 600, color: "#475953" }}>
                  حسب الجامعة
                </span>
                <span style={{ fontSize: 54, fontWeight: 800, color: "#b45309" }}>
                  {visual.maxLabel}
                </span>
              </div>

              <div
                style={{
                  height: 26,
                  borderRadius: 999,
                  background: "#dfe8e2",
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
                    width: `${barW}%`,
                    borderRadius: 999,
                    background: "linear-gradient(270deg, #075e54 0%, #0d9488 55%, #b45309 100%)",
                  }}
                />
              </div>

              <p style={{ margin: 0, fontSize: 26, fontWeight: 500, color: "#475953", textAlign: "center" }}>
                {visual.note}
              </p>
            </div>

            <div
              style={{
                background: "#fffbeb",
                border: "2px solid #fcd34d",
                borderRadius: 20,
                padding: "20px 26px",
                display: "flex",
                alignItems: "center",
                gap: 16,
              }}
            >
              <AlertCircle size={36} strokeWidth={2.2} color="#b45309" />
              <span style={{ fontSize: 28, fontWeight: 700, color: "#78350f" }}>
                {visual.warningLabel}
              </span>
            </div>
          </div>
        );
      })()}

      {visual.kind === "outro_cta" && (
        <div
          style={{
            position: "relative",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 78,
                height: 78,
                borderRadius: 22,
                background: "#075e54",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShieldCheck size={42} color="#ddf3e9" strokeWidth={2.2} />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 21, fontWeight: 700, color: "#075e54" }}>
                {visual.eyebrow}
              </span>
              <span style={{ fontSize: 38, fontWeight: 800, color: "#152724" }}>
                موقع قادرين · <bdi dir="ltr" style={{ fontFamily: LATIN_FONT, fontWeight: 700 }}>Qadirin</bdi>
              </span>
            </div>
          </div>

          <div>
            <h2
              style={{
                margin: 0,
                fontSize: 52,
                fontWeight: 800,
                lineHeight: 1.28,
                color: "#152724",
                marginBottom: 18,
                textWrap: "balance",
              }}
            >
              {visual.headline}
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: 29,
                fontWeight: 500,
                lineHeight: 1.55,
                color: "#475953",
                textWrap: "balance",
              }}
            >
              {visual.subtitle}
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
            {visual.highlights.map((h) => (
              <div
                key={h}
                style={{
                  background: "#ddf3e9",
                  color: "#075e54",
                  border: "1.5px solid #86efac",
                  padding: "12px 22px",
                  borderRadius: 16,
                  fontSize: 24,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <CheckCircle2 size={24} color="#075e54" />
                <span>{h}</span>
              </div>
            ))}
          </div>

          <div
            style={{
              background: "#f1f5ef",
              borderRadius: 18,
              padding: "16px 24px",
              fontSize: 21,
              fontWeight: 500,
              color: "#475953",
              border: "1.5px solid #d8e3dd",
            }}
          >
            معلومات توعوية عامة وليست استشارة قانونية · المرجع هو النص الإداري الرسمي
          </div>
        </div>
      )}
    </div>
  );
};
