export type SpeakerId = "salma" | "yassine";

export interface WordTiming {
  word: string;
  startMs: number;
  endMs: number;
}

export interface IconItem {
  icon:
    | "file"
    | "id"
    | "medical"
    | "baby"
    | "hospital"
    | "copy"
    | "wheelchair"
    | "ear"
    | "heart"
    | "building"
    | "truck"
    | "users"
    | "cap"
    | "pen"
    | "calendar"
    | "clock"
    | "check"
    | "globe"
    | "shield"
    | "search"
    | "sparkles";
  label: string;
  sublabel?: string;
}

export type SceneVisual =
  | {
      kind: "intro_hero";
      eyebrow: string;
      headline: string;
      subtitle: string;
      badges: string[];
      icon: IconItem["icon"];
    }
  | {
      kind: "stat_callout";
      eyebrow: string;
      headline: string;
      statValue: string;
      statLabel: string;
      note: string;
      tone: "emerald" | "amber";
      icon: IconItem["icon"];
    }
  | {
      kind: "step_card";
      eyebrow: string;
      stepNumber: number;
      totalSteps: number;
      headline: string;
      placeLabel: string;
      note?: string;
      stepLabels: string[];
      icon: IconItem["icon"];
    }
  | {
      kind: "docs_checklist";
      eyebrow: string;
      headline: string;
      items: IconItem[];
    }
  | {
      kind: "icon_grid";
      eyebrow: string;
      headline: string;
      items: IconItem[];
      footerNote?: string;
    }
  | {
      kind: "eligibility";
      eyebrow: string;
      headline: string;
      leftTitle: string;
      leftSub: string;
      rightTitle: string;
      rightSub: string;
      iconLeft: IconItem["icon"];
      iconRight: IconItem["icon"];
    }
  | {
      kind: "range_bar";
      eyebrow: string;
      headline: string;
      minLabel: string;
      maxLabel: string;
      note: string;
      warningLabel: string;
    }
  | {
      kind: "outro_cta";
      eyebrow: string;
      headline: string;
      subtitle: string;
      highlights: string[];
    };

export interface SegmentData {
  id: string;
  index: number; // 1..7
  speaker: SpeakerId;
  text: string;
  audioFile: string; // relative to public/
  audioDurationSec: number;
  leadPadSec: number;
  tailPadSec: number;
  words: WordTiming[];
  envelope: number[]; // normalized 0..1 at 10Hz
  visual: SceneVisual;
}

export interface VideoData {
  id: "certificat" | "aides" | "accompagnant";
  titleAr: string;
  shortLabelAr: string;
  categoryAr: string;
  isFreeBadge: boolean;
  totalSegments: number;
  segments: SegmentData[];
}
