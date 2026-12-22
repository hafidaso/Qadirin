import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import scenes from "./data/demo.json";
import voices from "./data/demoVoice.json";
import { LATIN_FONT, ensureFontsLoaded } from "./fonts";

type Cue = { from: number; to: number; text: string };
type Scene = (typeof scenes)[number];
const VOICE = voices as Record<string, { seconds: number; cues: Cue[] }>;

export const DEMO_FPS = 30;
const LEAD = 0.5; // before the voice
const TAIL = 0.7; // after the voice
const OVERLAP = 12; // frames shared with the next scene
const frames = (seconds: number) => Math.round(seconds * DEMO_FPS);
const lengthOf = (id: string) => frames(LEAD + VOICE[id].seconds + TAIL + (id === "fin" ? 2.5 : 0));

export const demoFrames = scenes.reduce((sum, s) => sum + lengthOf(s.id), 0);

const INK = "#10302a";
const PAPER = "#faf7ef";
const GREEN = "#0d5c4d";
const DEEP = "#103d35";
const COLORS: Record<string, string> = {
  "Hiba · candidate": "#ffcf55",
  Entreprise: "#ffb199",
  Association: "#8fdcc4",
  "Ministère": "#a9ccf8",
  "Données ouvertes": "#d5e98b",
  Qadirin: "#c9ece0",
};

// These scenes show invented people and requests, and say so.
const EXAMPLES = ["Hiba · candidate", "Entreprise", "Association", "Ministère"];

// Where the camera looks: [second, zoom, x %, y %].
const CAMERA: Record<string, [number, number, number, number][]> = {
  accueil: [[0, 1, 50, 50], [11, 1, 50, 50], [12, 1.12, 50, 0]],
  espace: [[0, 1, 50, 50], [4, 1, 50, 50], [5.2, 1.28, 12, 45]],
  offre: [[0, 1.12, 50, 25], [4, 1.12, 50, 25], [6, 1.12, 100, 80]],
  cv: [[0, 1, 50, 50], [3.4, 1, 50, 50], [4.6, 1.28, 100, 50], [6.2, 1.28, 100, 50], [7.4, 1.18, 20, 90]],
  carte: [[0, 1, 50, 50], [3, 1, 50, 50], [4.2, 1.15, 100, 50]],
  droits: [[0, 1, 50, 50], [3.2, 1.2, 10, 60]],
  videos: [[0, 1, 50, 50], [4, 1.1, 40, 50]],
  horsligne: [[0, 1, 50, 50], [1.6, 1, 50, 50], [2.8, 1.25, 50, 0], [6.4, 1.25, 50, 0], [7.6, 1, 50, 50]],
  assistant: [[0, 1, 50, 50], [1.4, 1, 50, 50], [2.8, 1.15, 50, 95]],
  reclamation: [[0, 1.05, 30, 60], [4.6, 1.05, 30, 60], [5.8, 1.22, 10, 70]],
  employeur: [[0, 1.05, 70, 40], [4.6, 1.05, 70, 40], [6, 1.28, 85, 35]],
  bureau: [[0, 1, 50, 50], [5.6, 1, 50, 50], [7, 1.25, 25, 70], [12.6, 1.25, 25, 70], [13.8, 1, 50, 50]],
  association: [[0, 1, 50, 50], [2, 1.26, 40, 45], [5, 1.26, 40, 45], [6, 1.06, 60, 45]],
  ministere: [[0, 1, 50, 50], [3, 1.12, 90, 30], [12, 1.22, 95, 25]],
  reponse: [[0, 1.2, 10, 25], [5, 1.26, 10, 30]],
  donnees: [[0, 1.05, 50, 60], [9, 1.12, 50, 70]],
};

const ease = { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Camera: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const time = useCurrentFrame() / DEMO_FPS;
  const keys = CAMERA[id];
  const at = (i: 1 | 2 | 3) => (keys.length > 1 ? interpolate(time, keys.map((k) => k[0]), keys.map((k) => k[i]), ease) : keys[0][i]);
  return <AbsoluteFill style={{ transform: `scale(${at(1)})`, transformOrigin: `${at(2)}% ${at(3)}%` }}>{children}</AbsoluteFill>;
};

// The rights videos already on the site, and the sentence that names each one.
const RIGHTS = [
  { file: "certificat", name: "Certificat médical", cue: 2 },
  { file: "aides", name: "Aides techniques", cue: 3 },
  { file: "accompagnant", name: "Accompagnant aux examens", cue: 4 },
];

const RightsVideos: React.FC = () => {
  const time = useCurrentFrame() / DEMO_FPS - LEAD;
  const { cues } = VOICE.videos;
  const open = interpolate(time, [cues[1].from - 0.5, cues[1].from + 0.1], [0, 1], ease);
  if (!open) return null;
  return (
    <AbsoluteFill style={{ background: DEEP, clipPath: `circle(${open * 110}% at 40% 50%)`, display: "flex", flexDirection: "row", gap: 28, padding: "0 40px", alignItems: "center" }}>
      {RIGHTS.map(({ file, name, cue }) => {
        const from = cues[cue].from;
        const light = interpolate(time, [from - 0.2, from + 0.2, cues[cue].to, cues[cue].to + 0.3], [0, 1, 1, 0], ease);
        // All three are lit before the first name and after the last.
        const all = interpolate(time, [cues[2].from - 0.3, cues[2].from, cues[5].from - 0.2, cues[5].from + 0.2], [1, 0, 0, 1], ease);
        return (
          <div key={file} style={{ flex: `${1 + light * 2.2} 1 0`, minWidth: 0, opacity: 0.4 + 0.6 * Math.max(light, all), color: "#fff" }}>
            <OffthreadVideo src={staticFile(`demo/rights/${file}.mp4`)} muted style={{ width: "100%", display: "block", borderRadius: 14, boxShadow: `0 0 0 ${light * 6}px #ffcf55` }} />
            <p style={{ margin: "20px 0 0", fontSize: 26 + light * 16, lineHeight: 1.15, fontWeight: 700, textAlign: "center" }}>{name}</p>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** The sheet printed by the page, shown while the voice names it. */
const PrintedPlan: React.FC = () => {
  const time = useCurrentFrame() / DEMO_FPS - LEAD;
  const { cues } = VOICE.bureau;
  const up = interpolate(time, [cues[6].from + 0.9, cues[6].from + 1.5, cues[7].from + 0.4, cues[7].from + 1], [0, 1, 1, 0], ease);
  if (!up) return null;
  return (
    <AbsoluteFill style={{ background: `rgba(16,61,53,${up * 0.6})` }}>
      <div style={{ position: "absolute", left: 210, right: 210, top: 60, padding: "36px 48px", background: "#fff", borderRadius: 6, boxShadow: "0 20px 60px rgba(0,0,0,.3)", transform: `translateY(${(1 - up) * 1000}px)` }}>
        <Img src={staticFile("demo/art/plan.png")} style={{ width: "100%", display: "block" }} />
      </div>
    </AbsoluteFill>
  );
};

const Clip: React.FC<{ scene: Scene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const newRole = index > 0 && scenes[index - 1].role !== scene.role;
  const enter = interpolate(frame, [0, OVERLAP + 6], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateRight: "clamp" });
  const label = interpolate(frame, [4, 20], [newRole ? 0 : 1, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: PAPER, opacity: newRole || !index ? 1 : enter, transform: newRole ? `translateX(${(1 - enter) * 100}%)` : undefined, fontFamily: LATIN_FONT }}>
      <AbsoluteFill style={{ background: COLORS[scene.role], height: 470 }} />
      <div style={{ position: "absolute", left: 104, top: 20, width: 1712, height: 963, borderRadius: 22, overflow: "hidden", background: PAPER, boxShadow: "0 14px 44px rgba(16,48,42,.20)" }}>
        <Camera id={scene.id}>
          <OffthreadVideo src={staticFile(`demo/clips/${scene.id}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Camera>
        {scene.id === "videos" && <RightsVideos />}
        {scene.id === "bureau" && <PrintedPlan />}
      </div>
      <div style={{ position: "absolute", left: 104, right: 104, top: 983, height: 97, display: "flex", alignItems: "center", gap: 24, color: INK, opacity: label, transform: `translateY(${(1 - label) * 24}px)` }}>
        <span style={{ background: COLORS[scene.role], borderRadius: 10, padding: "6px 16px", fontSize: 28, fontWeight: 700 }}>{scene.role}</span>
        <span style={{ fontSize: 34, fontWeight: 800 }}>{scene.title}</span>
        {EXAMPLES.includes(scene.role) && <span style={{ marginLeft: "auto", fontSize: 22 }}>Hiba est un personnage fictif. Profils, offres et réclamations : exemples.</span>}
      </div>
    </AbsoluteFill>
  );
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 18], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: PAPER, opacity: enter, fontFamily: LATIN_FONT, color: INK }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 1060, overflow: "hidden" }}>
        <Img src={staticFile("demo/art/city.webp")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + frame * 0.0003})` }} />
      </div>
      <div style={{ position: "absolute", left: 1140, right: 90, top: 150 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Img src={staticFile("demo/art/favicon.svg")} style={{ width: 92, height: 92 }} />
          <strong style={{ fontSize: 76, letterSpacing: "-0.03em", fontWeight: 800 }}>Qadirin</strong>
        </div>
        <p style={{ margin: "44px 0 0", fontSize: 66, lineHeight: 1.08, letterSpacing: "-0.03em", fontWeight: 800 }}>Le talent est partout. Ouvrons-lui la porte.</p>
        <Img src={staticFile("demo/art/qr.svg")} style={{ width: 230, height: 230, marginTop: 56 }} />
        <p style={{ margin: "20px 0 0", fontSize: 36, fontWeight: 700, color: GREEN }}>qadirin.vercel.app</p>
        <p style={{ margin: "26px 0 0", fontSize: 22, lineHeight: 1.4 }}>10 jeux de données data.gov.ma (ODbL), recensement 2024 du HCP. Fonds de carte © OpenStreetMap. Voix de synthèse.</p>
      </div>
    </AbsoluteFill>
  );
};

export const DemoVideo: React.FC = () => {
  ensureFontsLoaded();
  let from = 0;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {scenes.map((scene, index) => {
        const start = from;
        const length = lengthOf(scene.id);
        from += length;
        return (
          <Sequence key={scene.id} from={start} durationInFrames={index === scenes.length - 1 ? length : length + OVERLAP} name={scene.id}>
            {scene.id === "fin" ? <Ending /> : <Clip scene={scene} index={index} />}
            <Sequence from={frames(LEAD)} layout="none">
              <Audio src={staticFile(`demo/voice/${scene.id}.mp3`)} />
            </Sequence>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
