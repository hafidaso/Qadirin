import { useState } from 'react';
import { Download, Pencil, Sparkles } from 'lucide-react';
import { skillLabel } from '../data/adaptationCatalog';
import { EDUCATION_LEVELS, WORK_MODES } from '../data/profileOptions';
import { improveCvText } from '../utils/claudeClient';
import { cvLanguages, cvMissing, cvNeeds, profileOf } from '../utils/cv';
import { t } from '../i18n';
import type { CandidateProfile, Lang, SharedPassport } from '../types';

interface CvViewProps {
  lang: Lang;
  passport?: SharedPassport;
  onSave: (p: SharedPassport) => void;
}

export default function CvView({ lang, passport, onSave }: CvViewProps) {
  const [cvLang, setCvLang] = useState<Lang>(lang);
  const [busyKey, setBusyKey] = useState('');
  const [suggestion, setSuggestion] = useState<{ key: string; text: string | null } | null>(null);

  const heading = t(lang, { fr: 'Mon CV', ar: 'سيرتي الذاتية', en: 'My CV' });

  if (!passport) {
    return (
      <section aria-labelledby="cv-heading">
        <div className="view-head"><h1 id="cv-heading">{heading}</h1></div>
        <div className="panel">
          <p style={{ marginTop: 0 }}>{t(lang, { fr: 'Votre CV se crée tout seul à partir de votre formulaire.', ar: 'تُنشأ سيرتك الذاتية تلقائيًا من استمارتك.', en: 'Your CV is created automatically from your form.' })}</p>
          <a href="#/jeune/passeport" className="btn-primary" style={{ textDecoration: 'none' }}>{t(lang, { fr: 'Remplir le formulaire', ar: 'املأ الاستمارة', en: 'Fill in the form' })}</a>
        </div>
      </section>
    );
  }

  const profile = profileOf(passport);
  const saveProfile = (p: Partial<CandidateProfile>) => onSave({ ...passport, profile: { ...profile, ...p } });
  const missing = cvMissing(passport);
  const needs = cvNeeds(passport, cvLang);
  const languages = cvLanguages(passport, cvLang);
  const education = [EDUCATION_LEVELS[profile.educationLevel] && t(cvLang, EDUCATION_LEVELS[profile.educationLevel]), passport.diplomaLabel].filter(Boolean);
  const wanted = [profile.targetCity, profile.workMode !== 'any' && WORK_MODES[profile.workMode] && t(cvLang, WORK_MODES[profile.workMode])].filter(Boolean);

  const editable = [
    { key: 'summary', label: t(lang, { fr: 'Présentation', ar: 'التعريف', en: 'Introduction' }), text: profile.summary },
    ...profile.experiences.map((e, i) => ({ key: String(i), label: e.role || t(lang, { fr: `Expérience ${i + 1}`, ar: `التجربة ${i + 1}`, en: `Experience ${i + 1}` }), text: e.description })),
  ].filter((e) => e.text.trim());

  const improve = async (key: string, text: string) => {
    setBusyKey(key);
    setSuggestion(null);
    setSuggestion({ key, text: await improveCvText(text, cvLang) });
    setBusyKey('');
  };
  const accept = (key: string, text: string) => {
    if (key === 'summary') saveProfile({ summary: text });
    else saveProfile({ experiences: profile.experiences.map((e, i) => (String(i) === key ? { ...e, description: text } : e)) });
    setSuggestion(null);
  };

  const print = () => {
    // Browsers use the document title as the PDF file name.
    const title = document.title;
    document.title = `CV - ${passport.candidateDisplayName}`;
    window.print();
    document.title = title;
  };

  return (
    <section aria-labelledby="cv-heading">
      <div className="view-head no-print">
        <div>
          <h1 id="cv-heading">{heading}</h1>
          <p>{t(lang, { fr: 'Créé à partir de votre formulaire. Pour l’enregistrer en PDF, choisissez « Enregistrer au format PDF » dans la fenêtre d’impression.', ar: 'أُنشئت من استمارتك. للحصول على ملف PDF، اختر «حفظ كملف PDF» في نافذة الطباعة.', en: 'Created from your form. To get a PDF, choose "Save as PDF" in the print window.' })}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <a href="#/jeune/passeport" className="btn-secondary" style={{ textDecoration: 'none' }}>
            <Pencil size={15} aria-hidden="true" />
            {t(lang, { fr: 'Modifier mes réponses', ar: 'تعديل أجوبتي', en: 'Edit my answers' })}
          </a>
          <button type="button" className="btn-primary" onClick={print}>
            <Download size={16} aria-hidden="true" />
            {t(lang, { fr: 'Télécharger en PDF', ar: 'تنزيل PDF', en: 'Download PDF' })}
          </button>
        </div>
      </div>

      <div className="split-grid form-first">
        <article className="cv-sheet" lang={cvLang} dir={cvLang === 'ar' ? 'rtl' : 'ltr'}>
          <header>
            <h2 className="cv-name">{passport.candidateDisplayName}</h2>
            {profile.targetJob && <p className="cv-job">{profile.targetJob}</p>}
            <p className="cv-contact">
              {passport.city && <span>{passport.city}</span>}
              {profile.phone && <span dir="ltr">{profile.phone}</span>}
            </p>
          </header>
          {profile.summary && <p className="cv-text">{profile.summary}</p>}
          {profile.experiences.length > 0 && (
            <section>
              <h3>{t(cvLang, { fr: 'Expérience', ar: 'التجربة', en: 'Experience' })}</h3>
              {profile.experiences.map((e, i) => (
                <div key={i} className="cv-item">
                  <strong>{e.role}</strong>
                  <div className="cv-meta">{[e.place, e.period].filter(Boolean).join(' · ')}</div>
                  {e.description && <p className="cv-text">{e.description}</p>}
                </div>
              ))}
            </section>
          )}
          {education.length > 0 && <section><h3>{t(cvLang, { fr: 'Formation', ar: 'الدراسة والتكوين', en: 'Education' })}</h3><p>{education.join(' · ')}</p></section>}
          {passport.skills.length > 0 && <section><h3>{t(cvLang, { fr: 'Compétences', ar: 'المهارات', en: 'Skills' })}</h3><p>{passport.skills.map((s) => skillLabel(cvLang, s)).join(' · ')}</p></section>}
          {languages.length > 0 && <section><h3>{t(cvLang, { fr: 'Langues', ar: 'اللغات', en: 'Languages' })}</h3><p>{languages.join(' · ')}</p></section>}
          {wanted.length > 0 && <section><h3>{t(cvLang, { fr: 'Disponibilité', ar: 'مكان وطريقة العمل', en: 'Availability' })}</h3><p>{wanted.join(' · ')}</p></section>}
          {needs.length > 0 && <section><h3>{t(cvLang, { fr: 'Aménagements utiles', ar: 'تهيئة تساعدني على العمل', en: 'Useful adjustments' })}</h3><p>{needs.join(' · ')}</p></section>}
        </article>

        <div className="no-print" style={{ display: 'grid', gap: '1.25rem' }}>
          <div className="panel form-stack">
            <div>
              <span className="field-label" id="cv-lang">{t(lang, { fr: 'Langue du CV', ar: 'لغة السيرة الذاتية', en: 'CV language' })}</span>
              <div className="seg-group-light" role="group" aria-labelledby="cv-lang">
                <button type="button" className="seg-btn" aria-pressed={cvLang === 'ar'} onClick={() => setCvLang('ar')}>العربية</button>
                <button type="button" className="seg-btn" aria-pressed={cvLang === 'fr'} onClick={() => setCvLang('fr')}>Français</button>
                <button type="button" className="seg-btn" aria-pressed={cvLang === 'en'} onClick={() => setCvLang('en')}>English</button>
              </div>
              <p className="rights-meta">{t(lang, { fr: 'Les titres et les listes changent de langue. Vos propres phrases restent comme vous les avez écrites.', ar: 'تتغير لغة العناوين والقوائم، وتبقى جُملك كما كتبتها.', en: 'Titles and lists change language. Your own sentences stay as you wrote them.' })}</p>
            </div>
            <label className="check-row">
              <input type="checkbox" checked={profile.showNeedsInCv} onChange={() => saveProfile({ showNeedsInCv: !profile.showNeedsInCv })} />
              <div>
                <strong>{t(lang, { fr: 'Afficher mes aménagements utiles', ar: 'إظهار التهيئة التي أحتاجها', en: 'Show my useful adjustments' })}</strong>
                <span>{t(lang, { fr: 'Masqués par défaut, ainsi que la langue des signes. C’est votre choix.', ar: 'مخفية تلقائيًا، وكذلك لغة الإشارة. القرار لك.', en: 'Hidden by default, as is sign language. It is your choice.' })}</span>
              </div>
            </label>
          </div>

          {missing.length > 0 && (
            <div className="panel">
              <h2 className="section-title">{t(lang, { fr: 'Pour renforcer votre CV', ar: 'لتقوية سيرتك الذاتية', en: 'To strengthen your CV' })}</h2>
              <ul style={{ margin: 0, paddingInlineStart: '1.2rem' }}>{missing.map((m) => <li key={m.fr}>{t(lang, m)}</li>)}</ul>
            </div>
          )}

          {editable.length > 0 && (
            <div className="panel">
              <h2 className="section-title">{t(lang, { fr: 'Améliorer mes phrases', ar: 'تحسين صياغة جُملي', en: 'Improve my wording' })}</h2>
              <p className="rights-meta">{t(lang, { fr: 'Votre texte est envoyé à un service d’IA (Claude). Rien ne change sans votre accord.', ar: 'يُرسل نصك إلى خدمة ذكاء اصطناعي (Claude). لا يتغير شيء دون موافقتك.', en: 'Your text is sent to an AI service (Claude). Nothing changes without your approval.' })}</p>
              {editable.map((e) => (
                <div key={e.key} style={{ marginTop: '0.75rem' }}>
                  <button type="button" className="btn-secondary" disabled={Boolean(busyKey)} onClick={() => void improve(e.key, e.text)}>
                    <Sparkles size={15} aria-hidden="true" />
                    {busyKey === e.key ? t(lang, { fr: 'Un instant…', ar: 'لحظة…', en: 'One moment…' }) : e.label}
                  </button>
                  <div role="status">
                    {suggestion?.key === e.key && (suggestion.text === null ? (
                      <p className="rights-meta">{t(lang, { fr: 'L’aide n’est pas disponible maintenant. Votre texte n’a pas changé.', ar: 'المساعدة غير متاحة الآن. لم يتغير نصك.', en: 'Help is not available right now. Your text has not changed.' })}</p>
                    ) : (
                      <div className="caveat-note" style={{ marginTop: '0.5rem' }}>
                        <p style={{ marginTop: 0 }}>{suggestion.text}</p>
                        <p>{t(lang, { fr: 'Vérifiez que tout est vrai avant d’accepter.', ar: 'تأكد أن كل شيء صحيح قبل القبول.', en: 'Check that everything is true before accepting.' })}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          <button type="button" className="btn-primary" onClick={() => accept(e.key, suggestion.text!)}>{t(lang, { fr: 'Utiliser', ar: 'استعمال', en: 'Use it' })}</button>
                          <button type="button" className="btn-secondary" onClick={() => setSuggestion(null)}>{t(lang, { fr: 'Garder mon texte', ar: 'الاحتفاظ بنصي', en: 'Keep mine' })}</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
