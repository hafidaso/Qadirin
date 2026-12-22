import clipList from '../data/audio_clips.json';
import { TTS_CLIPS } from '../data/ttsClips';
import type { Lang } from '../types';
import { audioKey } from './audioKey';

export type TtsEngineStatus = 'idle' | 'playing' | 'unavailable';

/** Voice for texts without a recording: the site's own route, or a local neural server (tts/README_TTS.md). */
const VOICE_URL = (import.meta.env.VITE_LOCAL_TTS_URL as string | undefined) || '/api/tts';
const RECORDED = new Set<string>(clipList);
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

let player: HTMLAudioElement | null = null;
let reading = 0;

export function stopAllSpeech() {
  reading++;
  player?.pause();
}

/** True when read to the end, false when this file cannot be played. A reading that is stopped never answers. */
function playUrl(audio: HTMLAudioElement, url: string): Promise<boolean> {
  return new Promise((resolve) => {
    audio.onended = () => resolve(true);
    audio.onerror = () => resolve(false);
    audio.src = url;
    audio.play().catch((err) => err?.name !== 'AbortError' && resolve(false));
  });
}

async function fetchVoice(text: string, lang: Lang): Promise<string | null> {
  try {
    const res = await fetch(VOICE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang }),
      signal: AbortSignal.timeout(25_000),
    });
    return res.ok ? URL.createObjectURL(await res.blob()) : null;
  } catch {
    return null;
  }
}

/**
 * Reads a text aloud, only ever with a natural voice. Each line of the text is either
 * 1) recorded (scripts/make_audio.ts), or
 * 2) spoken by the same voice through /api/tts.
 * The robotic voice of the browser is never used: the status becomes 'unavailable' instead.
 */
export async function playNaturalTts(opts: {
  text: string;
  lang: Lang;
  clipId?: string;
  onStatus: (status: TtsEngineStatus) => void;
}): Promise<void> {
  const { text, lang, clipId, onStatus } = opts;
  stopAllSpeech();
  const id = reading;
  const audio = (player ??= new Audio());
  onStatus('playing');

  // Neighbouring lines without a recording are requested together.
  const parts: { text: string; recorded: boolean }[] = [];
  for (const line of ((clipId && TTS_CLIPS[clipId]?.texts[lang]) || text).split('\n').filter((l) => l.trim())) {
    const recorded = RECORDED.has(audioKey(line, lang));
    const last = parts[parts.length - 1];
    if (last && !last.recorded && !recorded) last.text += `\n${line}`;
    else parts.push({ text: line, recorded });
  }

  let complete = true;
  for (const part of parts) {
    let url: string | null = `/audio/${audioKey(part.text, lang)}.mp3`;
    if (!part.recorded) {
      // Safari only lets a sound start after the wait if this element already played during the click.
      if (part === parts[0]) void playUrl(audio, SILENCE);
      url = await fetchVoice(part.text, lang);
    }
    if (id !== reading) return;
    const played = url !== null && (await playUrl(audio, url));
    if (url?.startsWith('blob:')) URL.revokeObjectURL(url);
    if (id !== reading) return;
    complete &&= played;
  }
  onStatus(complete ? 'idle' : 'unavailable');
}
