import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, ExternalLink, FileText, Volume2 } from 'lucide-react';
import { NEED_OPTIONS } from '../data/adaptationCatalog';
import ProfileForm from './ProfileForm';
import { encodePassport } from '../utils/passportLink';
import type { Lang, SharedPassport } from '../types';
import { UI, t } from '../i18n';

interface QrPassportViewProps {
  lang: Lang;
  existing?: SharedPassport;
  inAccount: boolean;
  onSavePassport: (p: SharedPassport) => Promise<boolean>;
  onSpeakClip: (clipId: string, fallback: string) => void;
}

export default function QrPassportView({
  lang,
  existing,
  inAccount,
  onSavePassport,
  onSpeakClip,
}: QrPassportViewProps) {
  const [qrSvg, setQrSvg] = useState('');
  const [copied, setCopied] = useState(false);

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
    const { candidateDisplayName: name, city, skills } = existing;
    const needLabels = existing.needs
      .map((id) => NEED_OPTIONS.find((n) => n.id === id)?.label[lang])
      .filter(Boolean)
      .join(', ');
    if (lang === 'en') {
      return `Hello, here is my Qadirin Accommodation Passport (${name}, ${city}). Skills: ${skills.join(', ')}. Workplace needs (no medical diagnosis): ${needLabels}. Direct link: ${shareUrl}`;
    }
    return `Bonjour, voici mon Passeport Qadirin (${name}, ${city}). Compétences : ${skills.join(', ')}. Besoins pratiques (sans diagnostic médical) : ${needLabels}. Lien direct : ${shareUrl}`;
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
    fr: 'Un seul formulaire pour votre CV et votre passeport. Répondez à ce que vous voulez, vous pourrez continuer plus tard.',
    ar: 'استمارة واحدة لسيرتك الذاتية وجوازك. أجب عمّا تريد، ويمكنك المتابعة لاحقًا.',
    en: 'One form for your CV and your passport. Answer what you want, you can continue later.',
  });

  return (
    <section aria-labelledby="pass-heading">
      <div className="view-head">
        <div>
          <h1 id="pass-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onSpeakClip('passport_intro', `${heading}. ${subtitle}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="split-grid form-first">
        <ProfileForm lang={lang} existing={existing} inAccount={inAccount} onSave={onSavePassport} />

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
          {!shareUrl && (
            <div className="panel">
              <h2 className="section-title">{t(lang, { fr: 'Votre code QR', ar: 'كود QR الخاص بك', en: 'Your QR code' })}</h2>
              <p style={{ margin: 0 }}>
                {existing
                  ? t(lang, { fr: 'Le partage est arrêté. Pour obtenir un code, autorisez-le à l’étape 6 puis enregistrez.', ar: 'المشاركة متوقفة. للحصول على الكود، اسمح بها في الخطوة 6 ثم احفظ.', en: 'Sharing is off. To get a code, allow it in step 6 and save.' })
                  : t(lang, { fr: 'Il apparaîtra ici si vous autorisez le partage à l’étape 6.', ar: 'سيظهر هنا إذا سمحت بالمشاركة في الخطوة 6.', en: 'It will appear here if you allow sharing in step 6.' })}
              </p>
            </div>
          )}
          {existing && shareUrl && <div className="panel" style={{ display: 'flex', flexWrap: 'wrap', gap: '1.15rem', alignItems: 'center' }}>
            {qrSvg && (
              <div className="qr-box">
                <div style={{ width: 240, maxWidth: '100%' }} dangerouslySetInnerHTML={{ __html: qrSvg }} role="img" aria-label={t(lang, { fr: 'Code QR de mon passeport', ar: 'كود QR لجوازي', en: 'My passport QR code' })} />
                <span className="tabular" style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>{existing.id}</span>
              </div>
            )}
            <div style={{ flex: '1 1 200px', display: 'grid', gap: '0.55rem' }}>
              <h2 className="section-title" style={{ margin: 0 }}>
                {t(lang, { fr: 'Mon code QR prêt à partager', ar: 'كود QR جاهز للمشاركة', en: 'Your QR code ready to share' })}
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button type="button" className="btn-secondary" onClick={copyMessage}>
                  <Copy size={15} aria-hidden="true" />
                  {copied
                    ? t(lang, { fr: 'Copié !', ar: 'تم النسخ!', en: 'Copied!' })
                    : t(lang, { fr: 'Copier', ar: 'نسخ', en: 'Copy message' })}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(buildWhatsappMessage())}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                  style={{ textDecoration: 'none' }}
                >
                  WhatsApp <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>}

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
                  : t(lang, { fr: 'En cours d’examen', ar: 'قيد المراجعة', en: 'Under review' })}
              </span>
              {existing.employerReply && (
                <p className="caveat-note" style={{ marginTop: '0.75rem' }}>{existing.employerReply}</p>
              )}
              <div className="divider-top" style={{ marginTop: '0.85rem' }}>
                <a href="#/jeune/offres" className="btn-secondary" style={{ textDecoration: 'none' }}>
                  {t(lang, { fr: 'Voir les offres et concours →', ar: 'تصفح فرص الشغل والمباريات ←', en: 'Browse jobs & public exams →' })}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
