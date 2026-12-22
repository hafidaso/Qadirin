import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Mic, Send, Sparkles, Volume2, X } from 'lucide-react';
import { QUICK_QUESTIONS, getAssistantAnswer } from '../data/qadirinData';
import { askClaudeRag } from '../utils/claudeClient';
import { startDictation, type DictationProblem } from '../utils/dictation';
import { stopAllSpeech } from '../utils/ttsPlayer';
import type { Lang } from '../types';
import { UI, t } from '../i18n';

interface ChatMsg {
  role: 'user' | 'bot';
  text: string;
  source?: string;
  clipId?: string;
}

const PROBLEMS: Record<DictationProblem, { fr: string; ar: string; en: string }> = {
  unsupported: { fr: 'Ce navigateur ne transforme pas la voix en texte. Essayez Chrome, Edge ou Safari, ou écrivez votre question.', ar: 'هذا المتصفح لا يحوّل الصوت إلى نص. جرّب Chrome أو Edge أو Safari، أو اكتب سؤالك.', en: 'This browser cannot turn speech into text. Try Chrome, Edge or Safari, or type your question.' },
  blocked: { fr: 'Le micro est bloqué. Autorisez-le dans les réglages du navigateur, puis réessayez.', ar: 'الميكروفون محظور. اسمح به في إعدادات المتصفح ثم حاول مجددًا.', en: 'The microphone is blocked. Allow it in your browser settings, then try again.' },
  silent: { fr: 'Nous n’avons rien entendu. Appuyez sur le micro et réessayez.', ar: 'لم نسمع شيئًا. اضغط على الميكروفون وحاول مجددًا.', en: 'We did not hear anything. Press the microphone and try again.' },
  failed: { fr: 'La voix n’a pas pu être lue. Vérifiez votre connexion ou écrivez votre question.', ar: 'تعذّرت قراءة الصوت. تحقّق من الاتصال أو اكتب سؤالك.', en: 'Your voice could not be read. Check your connection or type your question.' },
};

interface DarijaAssistantViewProps {
  lang: Lang;
  onSpeakClip: (clipId: string, fallback: string) => void;
}

export default function DarijaAssistantView({ lang, onSpeakClip }: DarijaAssistantViewProps) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>(() => {
    const first = getAssistantAnswer('');
    return [
      {
        role: 'bot',
        text: lang === 'fr' ? first.answerFr : lang === 'ar' ? first.answerAr : first.answerEn,
        source: first.source,
        clipId: `faq_${first.id}`,
      },
    ];
  });

  const [recording, setRecording] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const dictation = useRef<ReturnType<typeof startDictation>>(null);
  const sendAtEnd = useRef(false);
  const micButton = useRef<HTMLButtonElement>(null);
  useEffect(() => () => dictation.current?.cancel(), []);

  const ask = async (text: string, spoken = false) => {
    const clean = text.trim();
    if (!clean || busy) return;
    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setInput('');
    setBusy(true);
    const out = await askClaudeRag(clean, lang);
    setMessages((prev) => [
      ...prev,
      { role: 'bot', text: out.text, source: out.source, clipId: out.clipId },
    ]);
    setBusy(false);
    // A question asked aloud is answered aloud.
    if (spoken && micButton.current) onSpeakClip(out.clipId ?? '', out.text);
  };

  const record = () => {
    stopAllSpeech();
    sendAtEnd.current = false;
    setInput('');
    setVoiceNote('');
    setRecording(true);
    dictation.current = startDictation(lang, setInput, (text, problem) => {
      setRecording(false);
      if (problem) setVoiceNote(t(lang, PROBLEMS[problem]));
      else if (sendAtEnd.current) void ask(text, true);
      else setVoiceNote(t(lang, { fr: 'Enregistrement terminé. Vérifiez votre question, puis envoyez-la.', ar: 'انتهى التسجيل. راجع سؤالك ثم أرسله.', en: 'Recording finished. Check your question, then send it.' }));
    });
  };

  const sendRecording = () => {
    sendAtEnd.current = true;
    dictation.current?.stop();
  };

  const cancelRecording = () => {
    dictation.current?.cancel();
    setRecording(false);
    setInput('');
    micButton.current?.focus();
  };

  const heading = t(lang, {
    fr: 'Assistant Qadirin',
    ar: 'مساعد قادرين',
    en: 'Qadirin assistant',
  });

  const subtitle = t(lang, {
    fr: 'Posez une question à l’écrit ou à la voix sur les lieux, vos droits et les concours. Des réponses aux questions fréquentes sont disponibles hors ligne.',
    ar: 'اطرح سؤالًا بالكتابة أو بالصوت عن المراكز أو الحقوق أو المباريات. تتوفر إجابات عن الأسئلة الشائعة دون اتصال.',
    en: 'Type or speak a question about local centres, your rights or public competitions. Common questions can be answered offline.',
  });

  return (
    <section aria-labelledby="assist-heading">
      <div className="view-head">
        <div>
          <h1 id="assist-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(
            lang === 'ar' ? 'أين يوجد مركز COAPH في ورزازات؟' : lang === 'en' ? 'Where is the COAPH center in Ouarzazate?' : 'Où se trouve le centre COAPH à Ouarzazate ?'
          )}`}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary"
          style={{ textDecoration: 'none' }}
        >
          WhatsApp <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>

      <div className="panel">
        <div className="quick-chips" role="group" aria-label={t(lang, { fr: 'Questions fréquentes', ar: 'الأسئلة الشائعة', en: 'Common questions' })}>
          {QUICK_QUESTIONS.map((qq) => (
            <button key={qq.query} type="button" className="btn-secondary" onClick={() => void ask(t(lang, qq))}>
              {t(lang, qq)}
            </button>
          ))}
        </div>

        <div className="chat-stream" aria-live="polite">
          {messages.map((m, idx) => (
            <div key={idx} className={m.role === 'user' ? 'faq-bubble-user' : 'faq-bubble-bot'}>
              <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
              {m.role === 'bot' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Sparkles size={13} aria-hidden="true" />
                    {m.source}
                  </span>
                  <button type="button" className="btn-secondary" style={{ padding: '0.25rem 0.6rem' }} onClick={() => onSpeakClip(m.clipId ?? '', m.text)}>
                    <Volume2 size={14} aria-hidden="true" />
                    {t(lang, UI.readAloud)}
                  </button>
                </div>
              )}
            </div>
          ))}
          {busy && (
            <div className="faq-bubble-bot">
              {t(lang, { fr: 'Recherche dans data.gov.ma…', ar: 'جاري البحث في data.gov.ma…', en: 'Searching data.gov.ma…' })}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (recording) return sendRecording();
            setVoiceNote('');
            void ask(input);
          }}
          className="ask-form"
        >
          <input
            type="text"
            className="input-text"
            value={input}
            readOnly={recording}
            onChange={(e) => setInput(e.target.value)}
            placeholder={recording ? t(lang, { fr: 'Parlez, votre question s’écrit ici…', ar: 'تكلّم، سيُكتب سؤالك هنا…', en: 'Speak, your question appears here…' }) : t(lang, {
              fr: 'Ex. Je suis à Midelt sans diplôme, où me former ?',
              ar: 'مثال: أنا في ميدلت بدون دبلوم، أين أتكوّن؟',
              en: 'e.g. I live in Midelt with no degree, where can I train?',
            })}
            aria-label={t(lang, { fr: 'Votre question', ar: 'سؤالك', en: 'Your question' })}
          />
          <button
            ref={micButton}
            type="button"
            className={recording ? 'btn-secondary mic-on' : 'btn-secondary'}
            onClick={recording ? cancelRecording : record}
            disabled={busy}
            aria-label={recording ? t(lang, { fr: 'Annuler l’enregistrement', ar: 'إلغاء التسجيل', en: 'Cancel recording' }) : t(lang, { fr: 'Poser ma question à la voix', ar: 'اطرح سؤالك بالصوت', en: 'Ask by voice' })}
          >
            {recording ? <X size={17} aria-hidden="true" /> : <Mic size={17} aria-hidden="true" />}
          </button>
          <button type="submit" className="btn-primary" disabled={busy}>
            <Send size={16} aria-hidden="true" />
            {t(lang, { fr: 'Envoyer', ar: 'إرسال', en: 'Send' })}
          </button>
        </form>
        <p className="voice-state" role="status">
          {recording ? <><span className="rec-dot" aria-hidden="true" />{t(lang, { fr: 'Enregistrement en cours. Appuyez sur Envoyer quand vous avez fini.', ar: 'جارٍ التسجيل. اضغط على «إرسال» عندما تنتهي.', en: 'Recording. Press Send when you have finished.' })}</> : voiceNote}
        </p>
        <p className="rights-meta">
          {t(lang, UI.aiNotice)}{' '}
          {t(lang, { fr: 'Si vous parlez, le service vocal de votre navigateur (Google, Microsoft ou Apple) transforme votre voix en texte. Qadirin ne garde pas l’enregistrement.', ar: 'إذا تكلّمت، تحوّل خدمة الصوت في متصفحك (Google أو Microsoft أو Apple) صوتك إلى نص. لا تحتفظ قادرين بالتسجيل.', en: 'If you speak, your browser’s voice service (Google, Microsoft or Apple) turns your voice into text. Qadirin does not keep the recording.' })}
        </p>
      </div>
    </section>
  );
}
