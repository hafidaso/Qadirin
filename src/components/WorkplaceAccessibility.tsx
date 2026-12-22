import { CircleCheck, CircleHelp, CircleX } from 'lucide-react';
import { t } from '../i18n';
import type { Lang, PublishedOffer } from '../types';

const statuses = {
  confirmed: { icon: CircleCheck, style: 'ok', label: { fr: 'Confirmé par l’employeur', ar: 'أكده المشغّل', en: 'Employer-confirmed' } },
  to_verify: { icon: CircleHelp, style: 'warn', label: { fr: 'Aménagement à étudier', ar: 'تهيئة للدراسة', en: 'Adjustment to discuss' } },
  unavailable: { icon: CircleX, style: 'alert', label: { fr: 'Indisponible', ar: 'غير متاح', en: 'Unavailable' } },
};

export default function WorkplaceAccessibility({ lang, offer }: { lang: Lang; offer: PublishedOffer }) {
  const groups = [
    { label: { fr: 'Accessibilité physique', ar: 'الولوج المادي', en: 'Physical accessibility' }, items: [
      { label: { fr: 'Accès sans marche', ar: 'دخول بدون درج', en: 'Step-free access' }, value: offer.accessRamp },
      { label: { fr: 'Sanitaires adaptés', ar: 'مرافق صحية مهيأة', en: 'Accessible restrooms' }, value: offer.accessSanitary },
    ] },
    { label: { fr: 'Communication', ar: 'التواصل', en: 'Communication' }, items: [
      { label: { fr: 'Canal écrit', ar: 'التواصل الكتابي', en: 'Written channel' }, value: offer.accessWritten },
    ] },
    { label: { fr: 'Organisation du travail', ar: 'تنظيم العمل', en: 'Work arrangements' }, items: [
      { label: { fr: 'Télétravail ou hybride', ar: 'عمل عن بُعد أو هجين', en: 'Remote or hybrid' }, value: offer.accessRemote },
      { label: { fr: 'Consignes simples et tuteur', ar: 'تعليمات مبسطة ومرافق', en: 'Simple instructions and a tutor' }, value: offer.accessOnboarding },
    ] },
    { label: { fr: 'Environnement numérique', ar: 'البيئة الرقمية', en: 'Digital environment' }, items: [
      { label: { fr: 'Lecteur d’écran et zoom', ar: 'قارئ الشاشة والتكبير', en: 'Screen reader and zoom' }, value: offer.accessScreen },
    ] },
  ];

  return <details className="workplace-access">
    <summary>{t(lang, { fr: 'Accessibilité du poste', ar: 'ولوجية مكان العمل', en: 'Workplace accessibility' })}</summary>
    <p>{t(lang, offer.online ? {
      fr: 'Informations déclarées par l’entreprise. Qadirin ne les a pas vérifiées sur place.',
      ar: 'هذه المعلومات صرّحت بها الشركة، ولم تتحقق منها قادرين في المكان.',
      en: 'Information declared by the company. Qadirin has not checked it on site.',
    } : {
      fr: 'Informations déclarées dans l’offre de démonstration. Les mentions « Confirmé » reflètent la déclaration de l’employeur dans le scénario.',
      ar: 'المعلومات مأخوذة من العرض التجريبي. وتعكس حالة «مؤكد» تصريح المشغّل في السيناريو.',
      en: 'Information comes from the demo listing. “Confirmed” reflects what the employer declared in the scenario.',
    })}</p>
    <dl>{groups.map(({ label, items }) => <div key={label.fr}><dt>{t(lang, label)}</dt>
      {items.map((item) => {
        const status = statuses[item.value]??{icon:CircleHelp,style:'miss',label:{fr:'Information non disponible',ar:'معلومة غير متوفرة',en:'Information unavailable'}};
        const Icon = status.icon;
        return <dd key={item.label.fr}><span>{t(lang, item.label)}</span><span className={`status-cell status-${status.style}`}><Icon size={15} aria-hidden="true" />{t(lang, status.label)}</span></dd>;
      })}
    </div>)}</dl>
  </details>;
}
