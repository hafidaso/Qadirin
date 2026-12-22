import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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

// Where the camera looks: [second, zoom, x %, y %].
const CAMERA: Record<string, [number, number, number, number][]> = {
  accueil: [[0, 1, 50, 50], [11, 1, 50, 50], [12, 1.12, 50, 0]],
  espace: [[0, 1, 50, 50], [4, 1, 50, 50], [5.2, 1.28, 12, 45]],
  offre: [[0, 1.12, 50, 25], [4, 1.12, 50, 25], [6, 1.12, 100, 80]],
  cv: [[0, 1, 50, 50], [3.4, 1, 50, 50], [4.6, 1.28, 100, 50], [6.2, 1.28, 100, 50], [7.4, 1.18, 20, 90]],
  carte: [[0, 1.15, 0, 20], [3, 1.15, 0, 20], [4.2, 1.15, 100, 50]],
  droits: [[0, 1, 50, 50], [3.2, 1.2, 10, 60]],
  assistant: [[0, 1, 50, 50], [1.4, 1, 50, 50], [2.8, 1.15, 50, 95]],
  reclamation: [[0, 1.05, 30, 60], [4.6, 1.05, 30, 60], [5.8, 1.22, 10, 70]],
  employeur: [[0, 1.05, 70, 40], [4.6, 1.05, 70, 40], [6, 1.28, 85, 35]],
  bureau: [[0, 1, 50, 50], [15, 1.05, 40, 40]],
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

const Caption: React.FC<{ id: string; dark?: boolean }> = ({ id, dark }) => {
  const time = useCurrentFrame() / DEMO_FPS - LEAD;
  // Neighbouring cues overlap slightly: the newest one wins.
  const cue = VOICE[id].cues.filter((c) => time >= c.from - 0.05 && time < c.to + 0.35).pop();
  if (!cue) return null;
  return <p style={{ margin: 0, fontSize: 38, lineHeight: 1.25, fontWeight: 600, textWrap: "balance", color: dark ? "#fff" : INK }}>{cue.text}</p>;
};

const Clip: React.FC<{ scene: Scene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const newRole = scenes[index - 1]?.role !== scene.role;
  const enter = interpolate(frame, [0, OVERLAP + 6], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateRight: "clamp" });
  const label = interpolate(frame, [4, 20], [newRole ? 0 : 1, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: PAPER, opacity: newRole ? 1 : enter, transform: newRole ? `translateX(${(1 - enter) * 100}%)` : undefined, fontFamily: LATIN_FONT }}>
      <AbsoluteFill style={{ background: COLORS[scene.role], height: 470 }} />
      <div style={{ position: "absolute", left: 144, top: 32, width: 1632, height: 918, borderRadius: 22, overflow: "hidden", background: PAPER, boxShadow: "0 14px 44px rgba(16,48,42,.20)" }}>
        <Camera id={scene.id}>
          <OffthreadVideo src={staticFile(`demo/clips/${scene.id}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Camera>
      </div>
      <div style={{ position: "absolute", left: 144, right: 144, top: 950, height: 130, display: "grid", gridTemplateColumns: "430px 1fr", alignItems: "center", gap: 40 }}>
        <div style={{ opacity: label, transform: `translateY(${(1 - label) * 24}px)`, color: INK }}>
          <span style={{ display: "inline-block", background: COLORS[scene.role], borderRadius: 10, padding: "5px 14px", fontSize: 24, fontWeight: 700 }}>{scene.role}</span>
          <p style={{ margin: "6px 0 0", fontSize: 28, fontWeight: 800 }}>{scene.title}</p>
        </div>
        <Caption id={scene.id} />
      </div>
    </AbsoluteFill>
  );
};

const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const turn = frames(LEAD + VOICE.accroche.cues[1].from);
  const door = interpolate(frame, [turn, turn + 16], [0, 1], ease);
  const picture = (file: string, position: string) => (
    <Img src={staticFile(`demo/art/${file}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: position, transform: `scale(${interpolate(frame, [0, durationInFrames], [1.02, 1.1])})` }} />
  );
  return (
    <AbsoluteFill style={{ background: DEEP, fontFamily: LATIN_FONT }}>
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 1080, overflow: "hidden" }}>
        <AbsoluteFill>{picture("qadirin-hero.webp", "50% 30%")}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: door }}>{picture("steps.png", "50% 50%")}</AbsoluteFill>
      </div>
      <h1 style={{ position: "absolute", left: 110, top: 330, width: 700, margin: 0, color: "#fff", fontSize: 104, lineHeight: 1.04, letterSpacing: "-0.035em", fontWeight: 800, opacity: 1 - door }}>Hiba a trouvé le poste idéal.</h1>
      <h1 style={{ position: "absolute", left: 110, top: 330, width: 700, margin: 0, color: "#ffcf55", fontSize: 150, lineHeight: 1, letterSpacing: "-0.035em", fontWeight: 800, opacity: door }}>Trois marches.</h1>
      <p style={{ position: "absolute", left: 110, bottom: 60, width: 660, margin: 0, color: "#cfe3dc", fontSize: 24 }}>Hiba est un personnage fictif. Les profils, offres et réclamations montrés sont des exemples.</p>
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
            {scene.id === "accroche" ? <Opening /> : scene.id === "fin" ? <Ending /> : <Clip scene={scene} index={index} />}
            <Sequence from={frames(LEAD)} layout="none">
              <Audio src={staticFile(`demo/voice/${scene.id}.mp3`)} />
            </Sequence>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
