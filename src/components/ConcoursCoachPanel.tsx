import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { generateExamQuiz, type QuizQuestion } from '../utils/claudeClient';
import type { Lang } from '../types';
import { t } from '../i18n';

export default function ConcoursCoachPanel({ lang }: { lang: Lang }) {
  const [grade, setGrade] = useState('Administrateur 3ème grade');
  const [busy, setBusy] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [mode, setMode] = useState<'claude' | 'local' | ''>('');

  const start = async () => {
    setBusy(true);
    setAnswers({});
    const out = await generateExamQuiz(grade, lang);
    setQuestions(out.questions);
    setMode(out.mode);
    setBusy(false);
  };

  return (
    <div className="panel" style={{ marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'end', gap: '0.75rem' }}>
        <div>
          <h2 className="section-title" style={{ margin: 0 }}>
            {t(lang, {
              fr: 'Entraîneur concours unifié (IA)',
              ar: 'مدرّب المباراة الموحدة (ذكاء اصطناعي)',
              en: 'Reserved exam prep coach (AI)',
            })}
          </h2>
          <p className="rights-meta" style={{ margin: '0.2rem 0 0' }}>
            {t(lang, {
              fr: 'Générez 3 questions d’entraînement accessibles sur la loi-cadre 97-13, le quota de 7 % et la fonction publique.',
              ar: 'ولّد 3 أسئلة تدريبية حول القانون 97-13 وحصة 7% والوظيفة العمومية.',
              en: 'Generate 3 practice questions on Law 97-13, the 7% quota, and Moroccan public administration.',
            })}
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <select aria-label="Grade" className="input-select" style={{ width: 'auto' }} value={grade} onChange={(e) => setGrade(e.target.value)}>
            <option>Administrateur 2ème grade</option>
            <option>Administrateur 3ème grade</option>
            <option>Technicien de 3ème grade</option>
            <option>Technicien de 4ème grade</option>
          </select>
          <button type="button" className="btn-primary" disabled={busy} onClick={() => void start()}>
            <Sparkles size={15} aria-hidden="true" />
            {busy
              ? t(lang, { fr: 'Préparation…', ar: 'جاري التحضير…', en: 'Generating…' })
              : t(lang, { fr: 'Lancer 3 questions', ar: 'ابدأ 3 أسئلة', en: 'Start 3 questions' })}
          </button>
        </div>
      </div>

      {questions.length > 0 && (
        <div className="divider-top" style={{ display: 'grid', gap: '1rem' }}>
          <span className={`status-cell ${mode === 'claude' ? 'status-ok' : 'status-warn'}`} style={{ justifySelf: 'start' }}>
            {mode === 'claude' ? 'Claude API live' : t(lang, { fr: 'Questions locales (ajoutez ANTHROPIC_API_KEY)', ar: 'أسئلة محلية (أضف ANTHROPIC_API_KEY)', en: 'Local quiz (add ANTHROPIC_API_KEY)' })}
          </span>
          {questions.map((item, qi) => {
            const picked = answers[qi];
            return (
              <div key={qi} style={{ paddingBottom: '0.85rem', borderBottom: '1px solid var(--border)' }}>
                <strong>{qi + 1}. {item.q}</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.5rem' }}>
                  {item.options.map((opt, oi) => (
                    <button
                      key={oi}
                      type="button"
                      className={picked === oi ? 'btn-primary' : 'btn-secondary'}
                      onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {picked !== undefined && (
                  <p className={`caveat-note ${picked === item.answerIndex ? '' : 'warn'}`} style={{ marginTop: '0.5rem' }}>
                    {picked === item.answerIndex
                      ? t(lang, { fr: 'Exact ! ', ar: 'صحيح! ', en: 'Correct! ' })
                      : t(lang, { fr: 'À revoir : ', ar: 'للمراجعة: ', en: 'Review: ' })}
                    {item.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
