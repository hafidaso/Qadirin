// node scripts/make_storyboard.mjs   Writes ../docs/storyboard-demo.md from the same scenes and voice as the video.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const scenes = JSON.parse(readFileSync("src/data/demo.json", "utf8"));
const voice = JSON.parse(readFileSync("src/data/demoVoice.json", "utf8"));
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
let at = 0;
const rows = scenes.map((s, i) => {
  const start = at;
  at += 1.2 + voice[s.id].seconds + (s.id === "fin" ? 2.5 : 0); // same margins as DemoVideo.tsx
  return `| ${i + 1} | ${clock(start)} | **${s.role}**<br>${s.title} | ${s.shot} | ${s.text} |`;
});
mkdirSync("../docs", { recursive: true });
writeFileSync("../docs/storyboard-demo.md", `# Storyboard de la vidéo de démonstration

Durée : ${clock(at)}. Format : 1920 × 1080, 30 images par seconde. Voix en français, sans sous-titres.

Fil de l’histoire : présentation de Qadirin, puis le parcours de Hiba. L’entreprise, l’association et le ministère lèvent ensuite chacun une partie des obstacles.

| N° | Début | Profil | À l’image | Voix |
|---|---|---|---|---|
${rows.join("\n")}

Hiba, les offres, le signalement et la réclamation sont des exemples. Les lieux, les démarches et les chiffres viennent des données du site.

Pour changer un texte : modifier \`video-studio/src/data/demo.json\`, puis relancer, dans \`video-studio\`, \`make_demo_voice.mjs\`, \`record_demo.mjs\`, \`make_storyboard.mjs\` et le rendu \`npx remotion render demo out/demo.mp4\`.
`);
console.log(clock(at));
