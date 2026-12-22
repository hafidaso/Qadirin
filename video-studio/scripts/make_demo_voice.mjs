// Voice of the demo video, one file per scene (edge-tts, needs `uv` and a connection).
// node scripts/make_demo_voice.mjs [scene…]   Writes public/demo/voice/*.mp3 and src/data/demoVoice.json (length and caption times).
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const scenes = JSON.parse(readFileSync("src/data/demo.json", "utf8"));
mkdirSync("public/demo/voice", { recursive: true });
const seconds = (t) => t.replace(",", ".").split(":").reduce((sum, part) => sum * 60 + Number(part), 0);

const length = async (file) => Number((await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file])).stdout);

const only = process.argv.slice(2);
const voice = only.length && existsSync("src/data/demoVoice.json") ? JSON.parse(readFileSync("src/data/demoVoice.json", "utf8")) : {};
const work = mkdtempSync(join(tmpdir(), "demo-voice-"));
const queue = scenes.filter((s) => !only.length || only.includes(s.id));
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let s = queue.shift(); s; s = queue.shift()) {
    // A scene with several speakers is made of parts, read one after the other.
    const parts = s.parts ?? [{ text: s.text }];
    const cues = [];
    const files = [];
    let start = 0;
    for (const [i, part] of parts.entries()) {
      const file = join(work, `${s.id}-${i}`);
      await run("uvx", ["edge-tts", "--voice", part.voice ?? "fr-FR-VivienneMultilingualNeural", "--rate=-4%", "--text", part.text, "--write-media", `${file}.mp3`, "--write-subtitles", `${file}.srt`]);
      for (const block of readFileSync(`${file}.srt`, "utf8").trim().split(/\r?\n\r?\n/)) {
        const [, time, ...lines] = block.split(/\r?\n/);
        const [from, to] = time.split(" --> ").map(seconds);
        const text = lines.join(" ").replace("data point gov point ma", "data.gov.ma").replace("mille quatre cent quatorze", "1 414").replace("Trente-huit", "38");
        cues.push({ from: start + from, to: start + to, text: part.voice ? `« ${text} »` : text });
      }
      files.push(`file '${file}.mp3'`);
      start += await length(`${file}.mp3`);
    }
    const out = `public/demo/voice/${s.id}.mp3`;
    writeFileSync(join(work, `${s.id}.txt`), files.join("\n"));
    await run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(work, `${s.id}.txt`), "-c", "copy", out]);
    voice[s.id] = { seconds: await length(out), cues };
  }
}));
rmSync(work, { recursive: true });
writeFileSync("src/data/demoVoice.json", JSON.stringify(Object.fromEntries(scenes.map((s) => [s.id, voice[s.id]])), null, 1) + "\n");
console.log("total", Object.values(voice).reduce((n, v) => n + v.seconds, 0).toFixed(1), "s");
