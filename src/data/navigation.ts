import type { TrText } from '../i18n';

// Only pages that already have content are listed here.
export const NAV_MENUS: { id: 'decouvrir' | 'opportunites' | 'ressources'; label: TrText; links: { href: string; label: TrText }[] }[] = [
  {
    id: 'decouvrir',
    label: { fr: 'Découvrir', ar: 'اكتشف', en: 'Discover' },
    links: [
      { href: '#/a-propos', label: { fr: 'À propos de Qadirin', ar: 'عن قادرين', en: 'About Qadirin' } },
      { href: '#/projet', label: { fr: 'Comment ça marche ?', ar: 'كيف تعمل المنصة؟', en: 'How does it work?' } },
      { href: '#/comptes', label: { fr: 'Pour qui ?', ar: 'لمن؟', en: 'Who is it for?' } },
      { href: '#/engagements', label: { fr: 'Nos engagements', ar: 'التزاماتنا', en: 'Our commitments' } },
    ],
  },
  {
    id: 'opportunites',
    label: { fr: 'Opportunités', ar: 'الفرص', en: 'Opportunities' },
    links: [
      { href: '#/emploi', label: { fr: 'Offres d’emploi', ar: 'عروض الشغل', en: 'Job offers' } },
      { href: '#/emploi?contrat=internship', label: { fr: 'Stages', ar: 'التدريب', en: 'Internships' } },
      { href: '#/lieux?type=ofppt,bts', label: { fr: 'Centres de formation', ar: 'مراكز التكوين', en: 'Training centres' } },
    ],
  },
  {
    id: 'ressources',
    label: { fr: 'Ressources', ar: 'الموارد', en: 'Resources' },
    links: [
      { href: '#/droits', label: { fr: 'Droits, aides et démarches', ar: 'الحقوق والمساعدات والإجراءات', en: 'Rights, support and procedures' } },
      { href: '#/reclamations', label: { fr: 'Faire une réclamation', ar: 'تقديم شكاية', en: 'Make a complaint' } },
      { href: '#/amenagement', label: { fr: 'Aménagement des postes', ar: 'تهيئة مناصب العمل', en: 'Workplace adjustments' } },
      { href: '#/sources', label: { fr: 'Données ouvertes', ar: 'البيانات المفتوحة', en: 'Open data' } },
    ],
  },
];

export const MAP_LINK = { href: '#/lieux?vue=carte', label: { fr: 'Carte interactive', ar: 'الخريطة التفاعلية', en: 'Interactive map' } };

export type LandingSection = 'projet' | 'engagements' | 'comptes' | 'sources' | 'a-propos';

export const LANDING_LINKS: { id: LandingSection; label: { fr: string; ar: string; en: string } }[] = [
  { id: 'projet', label: { fr: 'Comment ça marche ?', ar: 'كيف تعمل المنصة؟', en: 'How does it work?' } },
  { id: 'engagements', label: { fr: 'Nos engagements', ar: 'التزاماتنا', en: 'Our commitments' } },
  { id: 'comptes', label: { fr: 'Pour qui ?', ar: 'لمن؟', en: 'Who is it for?' } },
  { id: 'sources', label: { fr: 'Données ouvertes', ar: 'البيانات المفتوحة', en: 'Open data' } },
  { id: 'a-propos', label: { fr: 'À propos de Qadirin', ar: 'عن قادرين', en: 'About Qadirin' } },
];
