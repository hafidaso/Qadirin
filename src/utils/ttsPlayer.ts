import { TTS_CLIPS } from '../data/ttsClips';
import type { Lang } from '../types';

export type TtsEngineStatus = 'idle' | 'studio_mp3' | 'local_neural' | 'browser';

const LOCAL_TTS_URL = (import.meta.env.VITE_LOCAL_TTS_URL as string | undefined) || '';
const STUDIO_CLIPS_ENABLED = (import.meta.env.VITE_STUDIO_AUDIO as string | undefined) === 'true';

let currentAudio: HTMLAudioElement | null = null;
let lastAudioUrl: string | null = null;

export function stopAllSpeech() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (lastAudioUrl) {
    URL.revokeObjectURL(lastAudioUrl);
    lastAudioUrl = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function pickBestBrowserVoice(lang: Lang): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const targetPrefixes =
    lang === 'fr'
      ? ['fr-fr', 'fr-ca', 'fr']
      : lang === 'en'
      ? ['en-gb', 'en-us', 'en']
      : ['ar-ma', 'ar-dz', 'ar-tn', 'ar-sa', 'ar'];
  for (const prefix of targetPrefixes) {
    const matches = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
    if (matches.length) {
      // Prefer neural/natural/enhanced/Google browser voices over basic legacy voices
      const preferred = matches.find((v) =>
        /natural|neural|google|enhanced|premium|siri|salma|laila|thomas|amelie/i.test(v.name)
      );
      return preferred ?? matches[0];
    }
  }
  return null;
}

async function tryPlayAudioUrl(url: string, onEnd: () => void): Promise<boolean> {
  return new Promise((resolve) => {
    const audio = new Audio(url);
    currentAudio = audio;
    audio.onended = () => {
      currentAudio = null;
      onEnd();
    };
    audio.onerror = () => {
      currentAudio = null;
      resolve(false);
    };
    audio
      .play()
      .then(() => resolve(true))
      .catch(() => {
        currentAudio = null;
        resolve(false);
      });
  });
}

async function tryLocalNeuralTts(text: string, lang: Lang, onEnd: () => void): Promise<boolean> {
  if (!LOCAL_TTS_URL) return false;
  try {
    const res = await fetch(LOCAL_TTS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang }),
    });
    if (!res.ok) return false;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    lastAudioUrl = url;
    const ok = await tryPlayAudioUrl(url, () => {
      if (lastAudioUrl === url) {
        URL.revokeObjectURL(url);
        lastAudioUrl = null;
      }
      onEnd();
    });
    return ok;
  } catch {
    return false;
  }
}

/**
 * Hybrid Natural TTS Engine for Qadirin:
 * 1) Pre-rendered Studio MP3 (Oussamamaat/golha-darija-tts) when VITE_STUDIO_AUDIO=true
 * 2) Local Open-Source Neural TTS API (Tilas/neutts-air-darija-v1 Apache-2.0 CPU) when VITE_LOCAL_TTS_URL is configured
 * 3) Smart browser speechSynthesis choosing the highest-quality installed Arabic/French voice
 */
export async function playNaturalTts(opts: {
  text: string;
  lang: Lang;
  clipId?: string;
  onStatus: (status: TtsEngineStatus) => void;
}): Promise<void> {
  const { text, lang, clipId, onStatus } = opts;
  stopAllSpeech();

  const resolvedText = clipId && TTS_CLIPS[clipId] ? TTS_CLIPS[clipId].texts[lang] : text;
  const finish = () => onStatus('idle');

  // 1. Pre-rendered Golha / Studio MP3 clip (instant & offline-ready for pitch!)
  if (STUDIO_CLIPS_ENABLED && clipId) {
    const studioUrl = `/audio/${lang}/${clipId}.mp3`;
    const played = await tryPlayAudioUrl(studioUrl, finish);
    if (played) {
      onStatus('studio_mp3');
      return;
    }
  }

  // 2. Local open-source neural TTS server (NeuTTS-Air Darija / Kokoro FR)
  if (LOCAL_TTS_URL) {
    const played = await tryLocalNeuralTts(resolvedText, lang, finish);
    if (played) {
      onStatus('local_neural');
      return;
    }
  }

  // 3. Browser speechSynthesis fallback (picks best natural/enhanced voice available)
  if (!('speechSynthesis' in window)) {
    finish();
    return;
  }
  const utter = new SpeechSynthesisUtterance(resolvedText);
  const voice = pickBestBrowserVoice(lang);
  if (voice) {
    utter.voice = voice;
    utter.lang = voice.lang;
  } else {
    utter.lang = lang === 'fr' ? 'fr-FR' : lang === 'en' ? 'en-US' : 'ar-MA';
  }
  utter.rate = 0.94;
  utter.onend = finish;
  utter.onerror = finish;
  onStatus('browser');
  window.speechSynthesis.speak(utter);
}
