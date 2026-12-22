import type { Lang } from '../types';

type Results = ArrayLike<ArrayLike<{ transcript: string }>>;
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: (e: { results: Results }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
}
export type DictationProblem = 'unsupported' | 'blocked' | 'silent' | 'failed';

/** Everything heard so far. Android repeats the start of a sentence in each new result: the longer one replaces it. */
export function heardText(results: Results): string {
  const parts: string[] = [];
  for (const result of Array.from(results)) {
    const text = result[0].transcript.trim();
    if (parts.length && text.startsWith(parts[parts.length - 1])) parts.pop();
    if (text) parts.push(text);
  }
  return parts.join(' ');
}

/** Listens until stop() is called or the browser ends by itself. `onEnd` comes once, unless cancel() was called. */
export function startDictation(lang: Lang, onText: (text: string) => void, onEnd: (text: string, problem?: DictationProblem) => void) {
  const win = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const Rec = win.SpeechRecognition ?? win.webkitSpeechRecognition;
  if (!Rec) {
    onEnd('', 'unsupported');
    return null;
  }
  const rec = new Rec();
  let text = '';
  let problem: DictationProblem | undefined;
  let done = false;
  const end = () => {
    if (done) return;
    done = true;
    onEnd(text, text ? undefined : problem ?? 'silent');
  };
  rec.lang = lang === 'fr' ? 'fr-FR' : lang === 'en' ? 'en-US' : 'ar-MA';
  rec.continuous = true;
  rec.interimResults = true;
  rec.onresult = (e) => {
    if (done) return;
    text = heardText(e.results);
    onText(text);
  };
  rec.onerror = ({ error }) => {
    problem = error === 'not-allowed' || error === 'audio-capture' ? 'blocked' : error === 'no-speech' ? 'silent' : 'failed';
  };
  rec.onend = end;
  try {
    rec.start();
  } catch {
    problem = 'failed';
    end();
    return null;
  }
  return {
    stop: () => rec.stop(),
    cancel: () => {
      done = true;
      rec.abort();
    },
  };
}
