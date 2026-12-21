import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, ExternalLink, FileText, Share2, Volume2 } from 'lucide-react';
import { NEED_OPTIONS, skillLabel } from '../data/adaptationCatalog';
import ProfileForm from './ProfileForm';
import { encodePassport } from '../utils/passportLink';
import type { Lang, SharedPassport } from '../types';
import { UI, t } from '../i18n';

interface QrPassportViewProps {
  lang: Lang;
  existing?: SharedPassport;
  inAccount: boolean;
  startSharing: boolean; // opened from a link that asks to allow sharing first
  onSavePassport: (p: SharedPassport) => Promise<boolean>;
  onSpeakClip: (clipId: string, fallback: string) => void;
}

export default function QrPassportView({
  lang,
  existing,
  inAccount,
  startSharing,
  onSavePassport,
  onSpeakClip,
}: QrPassportViewProps) {
  const [qrSvg, setQrSvg] = useState('');
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(startSharing);
  const [shareState, setShareState] = useState<'' | 'busy' | 'failed'>('');
  // The form and the share button save the same profile: each keeps the other's last change.
  const latest = useRef(existing);

  const saveForm = (p: SharedPassport) => {
    latest.current = { ...p, shareEnabled: latest.current?.shareEnabled ?? false };
    return onSavePassport(latest.current);
  };

  const setShareEnabled = async (shareEnabled: boolean) => {
    if (!latest.current) return;
    setShareState('busy');
    const ok = await onSavePassport({ ...latest.current, shareEnabled });
    if (ok) latest.current = { ...latest.current, shareEnabled };
    setShareState(ok ? '' : 'failed');
  };

  // Built from the saved passport, never from unsaved form edits.
  const shareUrl = existing?.shareEnabled ? `${window.location.origin}/#/passport/${encodePassport(existing)}` : '';

  useEffect(() => {
    if (!shareUrl) {
      setQrSvg('');
      return;
    }
    QRCode.toString(shareUrl, { type: 'svg', margin: 2, width: 240, errorCorrectionLevel: 'L', color: { dark: '#0f2933', light: '#ffffff' } })
      .then((svg) => setQrSvg(svg))
      .catch(() => setQrSvg(''));
  }, [shareUrl]);

  const buildWhatsappMessage = () => {
    if (!existing) return '';
    const { candidateDisplayName: name, city } = existing;
    const skills = existing.skills.map((s) => skillLabel(lang, s)).join(', ');
    const needs = existing.needs
      .map((id) => NEED_OPTIONS.find((n) => n.id === id)?.label[lang])
      .filter(Boolean)
      .join(', ');
    const who = [name, city].filter(Boolean).join(', ');
    return [
      t(lang, { fr: `Bonjour, voici mon profil professionnel Qadirin (${who}).`, ar: `مرحبًا، هذا ملفي المهني على قادرين (${who}).`, en: `Hello, here is my Qadirin professional profile (${who}).` }),
      skills && t(lang, { fr: `Compétences : ${skills}.`, ar: `المهارات: ${skills}.`, en: `Skills: ${skills}.` }),
      needs && t(lang, { fr: `Aménagements utiles : ${needs}.`, ar: `التهيئة اللازمة: ${needs}.`, en: `Useful adjustments: ${needs}.` }),
      shareUrl,
    ].filter(Boolean).join('\n');
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsappMessage());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const heading = t(lang, {
    fr: 'Mon profil professionnel',
    ar: 'ملفي المهني',
    en: 'My professional profile',
  });

  const subtitle = t(lang, {
    fr: 'Un seul formulaire pour votre CV et votre profil. Répondez à ce que vous voulez, vous pourrez continuer plus tard.',
    ar: 'استمارة واحدة لسيرتك الذاتية وملفك المهني. أجب عمّا تريد، ويمكنك المتابعة لاحقًا.',
    en: 'One form for your CV and your profile. Answer what you want, you can continue later.',
  });

  return (
    <section aria-labelledby="pass-heading">
      <div className="view-head">
        <div>
          <h1 id="pass-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {existing && (
          <button type="button" className="btn-primary" aria-expanded={sharing} aria-controls="share-panel" onClick={() => setSharing(!sharing)}>
            <Share2 size={16} aria-hidden="true" />
            {t(lang, { fr: 'Partager mon profil', ar: 'مشاركة ملفي', en: 'Share my profile' })}
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={() => onSpeakClip('passport_intro', `${heading}. ${subtitle}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
        </div>
      </div>

      <div id="share-panel" hidden={!sharing || !existing}>
        {existing && (
          <section className="panel share-panel" aria-labelledby="share-h">
            {qrSvg && (
              <div className="qr-box">
                <div style={{ width: 240, maxWidth: '100%' }} dangerouslySetInnerHTML={{ __html: qrSvg }} role="img" aria-label={t(lang, { fr: 'Code QR de mon profil', ar: 'كود QR لملفي', en: 'My profile QR code' })} />
              </div>
            )}
            <div>
              <h2 id="share-h" className="section-title">{t(lang, { fr: 'Partager mon profil', ar: 'مشاركة ملفي', en: 'Share my profile' })}</h2>
              <p>{t(lang, { fr: 'Le lien montre votre nom, ville, formation, compétences, aménagements utiles et remarque. Il ne montre jamais votre téléphone ni votre âge.', ar: 'يعرض الرابط اسمك ومدينتك وتكوينك ومهاراتك والتهيئة اللازمة وملاحظتك، ولا يعرض هاتفك أو عمرك أبدًا.', en: 'The link shows your name, town, education, skills, useful adjustments, and note. It never shows your phone or age.' })}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {shareUrl ? (
                  <>
                    <a href={`https://wa.me/?text=${encodeURIComponent(buildWhatsappMessage())}`} target="_blank" rel="noreferrer" className="btn-primary" style={{ textDecoration: 'none' }}>
                      WhatsApp <ExternalLink size={14} aria-hidden="true" />
                    </a>
                    <button type="button" className="btn-secondary" onClick={copyMessage}>
                      <Copy size={15} aria-hidden="true" />
                      {copied
                        ? t(lang, { fr: 'Copié !', ar: 'تم النسخ!', en: 'Copied!' })
                        : t(lang, { fr: 'Copier le message', ar: 'نسخ الرسالة', en: 'Copy message' })}
                    </button>
                    <button type="button" className="btn-secondary" disabled={shareState === 'busy'} onClick={() => void setShareEnabled(false)}>
                      {t(lang, { fr: 'Arrêter le partage', ar: 'إيقاف المشاركة', en: 'Stop sharing' })}
                    </button>
                  </>
                ) : (
                  <button type="button" className="btn-primary" disabled={shareState === 'busy'} onClick={() => void setShareEnabled(true)}>
                    {t(lang, { fr: 'J’accepte, créer mon lien', ar: 'أوافق، أنشئ الرابط', en: 'I agree, create my link' })}
                  </button>
                )}
              </div>
              <p className="rights-meta">{t(lang, { fr: 'Une personne qui a déjà reçu le lien pourra toujours le lire, même si vous arrêtez le partage.', ar: 'من استلم الرابط سابقًا يبقى قادرًا على قراءته، حتى إذا أوقفت المشاركة.', en: 'Anyone who already has the link can still read it, even if you stop sharing.' })}</p>
              {shareState === 'failed' && <p role="alert" style={{ color: 'var(--alert-fg)' }}>{t(lang, { fr: 'Votre choix n’est pas enregistré. Vérifiez votre connexion et réessayez.', ar: 'لم يُحفظ اختيارك. تحقق من الاتصال وأعد المحاولة.', en: 'Your choice is not saved. Check your connection and try again.' })}</p>}
            </div>
          </section>
        )}
      </div>

      <div className={existing ? 'split-grid form-first' : undefined}>
        <ProfileForm lang={lang} existing={existing} inAccount={inAccount} onSave={saveForm} />

        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {existing && (
            <div className="panel">
              <h2 className="section-title">{t(lang, { fr: 'Votre CV est prêt', ar: 'سيرتك الذاتية جاهزة', en: 'Your CV is ready' })}</h2>
              <p style={{ marginTop: 0 }}>{t(lang, { fr: 'Il se met à jour avec vos réponses.', ar: 'تتحدّث تلقائيًا مع أجوبتك.', en: 'It updates with your answers.' })}</p>
              <a href="#/jeune/cv" className="btn-primary" style={{ textDecoration: 'none' }}>
                <FileText size={16} aria-hidden="true" />
                {t(lang, { fr: 'Voir mon CV', ar: 'عرض سيرتي الذاتية', en: 'View my CV' })}
              </a>
            </div>
          )}
          {existing && Boolean(existing.employerReply || existing.appliedOfferIds?.length) && (
            <div className="panel">
              <h2 className="section-title">{t(lang, { fr: 'Réponse de l’employeur', ar: 'رد الشركة', en: 'Employer response' })}</h2>
              <span
                className={`status-cell ${
                  existing.employerStatus === 'ready_interview'
                    ? 'status-ok'
                    : existing.employerStatus === 'adapting'
                    ? 'status-warn'
                    : 'status-miss'
                }`}
              >
                {existing.employerStatus === 'ready_interview'
                  ? t(lang, { fr: 'Prêt pour entretien adapté', ar: 'جاهز لمقابلة مهيأة', en: 'Ready for adapted interview' })
                  : existing.employerStatus === 'adapting'
                  ? t(lang, { fr: 'Aménagement en cours', ar: 'جاري تكييف المنصب', en: 'Adapting workspace' })
                  : existing.employerStatus === 'not_selected'
                  ? t(lang, { fr: 'Non retenu pour ce poste', ar: 'لم يتم اختيارك لهذا المنصب', en: 'Not selected for this job' })
                  : existing.employerStatus === 'new'
                  ? t(lang, { fr: 'Candidature envoyée, pas encore de réponse', ar: 'أُرسل الطلب، لا يوجد رد بعد', en: 'Application sent, no answer yet' })
                  : t(lang, { fr: 'En cours d’examen', ar: 'قيد المراجعة', en: 'Under review' })}
              </span>
              {existing.employerReply && (
                <p className="caveat-note" style={{ marginTop: '0.75rem' }}>{existing.employerReply}</p>
              )}
              {existing.employerStatus === 'not_selected' && <p>{t(lang, { fr: 'Ce refus concerne un poste, pas votre valeur. Une autre offre ou une formation peut mieux vous convenir.', ar: 'هذا الرد يخص منصبًا واحدًا، ولا يقلل من قيمتك. قد يناسبك عرض آخر أو تكوين.', en: 'This answer is about one job, not your worth. Another job or some training may suit you better.' })}</p>}
              <div className="divider-top" style={{ marginTop: '0.85rem' }}>
                <a href="#/jeune/offres" className="btn-secondary" style={{ textDecoration: 'none' }}>
                  {t(lang, { fr: 'Voir les offres →', ar: 'تصفح فرص الشغل ←', en: 'Browse jobs →' })}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
