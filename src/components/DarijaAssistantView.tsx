import { useState } from 'react';
import { ExternalLink, Mic, Send, Sparkles, Volume2 } from 'lucide-react';
import { QUICK_QUESTIONS, getAssistantAnswer } from '../data/qadirinData';
import { askClaudeRag } from '../utils/claudeClient';
import type { Lang } from '../types';
import { UI, t } from '../i18n';

interface ChatMsg {
  role: 'user' | 'bot';
  text: string;
  source?: string;
  clipId?: string;
}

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

  const ask = async (text: string) => {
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
  };

  const dictate = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => { lang: string; start: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void };
      webkitSpeechRecognition?: new () => { lang: string; start: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void };
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) return;
    const r = new Rec();
    r.lang = lang === 'fr' ? 'fr-FR' : lang === 'en' ? 'en-US' : 'ar-MA';
    r.onresult = (e) => void ask(e.results[0][0].transcript);
    r.start();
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
                  <button type="button" className="btn-secondary" style={{ padding: '0.25rem 0.6rem' }} onClick={() => onSpeakClip(m.clipId || 'faq_default', m.text)}>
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
            void ask(input);
          }}
          style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}
        >
          <input
            type="text"
            className="input-text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t(lang, {
              fr: 'Ex. Je suis à Midelt sans diplôme, où me former ?',
              ar: 'مثال: أنا في ميدلت بدون دبلوم، أين أتكوّن؟',
              en: 'e.g. I live in Midelt with no degree, where can I train?',
            })}
            aria-label={t(lang, { fr: 'Votre question', ar: 'سؤالك', en: 'Your question' })}
          />
          <button type="button" className="btn-secondary" onClick={dictate} title={t(lang, { fr: 'Dictée vocale', ar: 'إملاء صوتي', en: 'Voice input' })}>
            <Mic size={17} aria-hidden="true" />
          </button>
          <button type="submit" className="btn-primary" disabled={busy}>
            <Send size={16} aria-hidden="true" />
            {t(lang, { fr: 'Envoyer', ar: 'إرسال', en: 'Send' })}
          </button>
        </form>
        <p className="rights-meta">{t(lang, UI.aiNotice)}</p>
      </div>
    </section>
  );
}
