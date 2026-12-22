/**
 * Workplace adaptation rules grounded in the official Moroccan
 * "Guide d'application des règles d'accessibilité" (MATNUHPV, data.gov.ma, 65 slides)
 * referencing Loi 10-03, Décret 2-11-246, Arrêtés 2306-17 & 3146-18, NM ISO 21542.
 *
 * Job templates and candidate profiles are clearly tagged as hackathon demo simulations.
 */

import type { TrText } from '../i18n';

export type NeedKey =
  | 'mobility_ramp'
  | 'sanitary_pmr'
  | 'visual_screen'
  | 'hearing_written'
  | 'flexible_remote'
  | 'simple_onboarding';

export interface NeedOption {
  id: NeedKey;
  label: TrText;
  description: TrText;
}

export interface AdaptationRule {
  id: string;
  /** Two or three words, shown on the 3D office. */
  label: TrText;
  need: NeedKey;
  initialFr: string;
  initialAr: string;
  initialEn: string;
  adaptedFr: string;
  adaptedAr: string;
  adaptedEn: string;
  costTier: keyof typeof EFFORT;
  legalRef: string;
}

export interface JobTemplate {
  id: string;
  title: TrText;
  city: string;
  contract: string;
  salaryMad: string;
  diplomaLevel: 'none' | 'bac2' | 'bac3';
  skills: string[];
  essentialMissionsFr: string;
  essentialMissionsAr: string;
  initialBarriers: NeedKey[];
  isSimulation: true;
}

/** We have no sourced prices, so a measure shows an effort level, never an amount. */
export const EFFORT = {
  low: { style: 'ok', label: { fr: 'Effort faible', ar: 'جهد بسيط', en: 'Low effort' } },
  medium: { style: 'warn', label: { fr: 'Effort moyen', ar: 'جهد متوسط', en: 'Medium effort' } },
  structural: { style: 'miss', label: { fr: 'Travaux', ar: 'أشغال', en: 'Building works' } },
};

export const NEED_OPTIONS: NeedOption[] = [
  {
    id: 'mobility_ramp',
    label: {
      fr: 'Accès sans escaliers / fauteuil',
      ar: 'ولوج بدون درج / كرسي متحرك',
      en: 'Step-free access / wheelchair',
    },
    description: {
      fr: 'Entrée plane ou rampe, portes larges et ascenseur accessible.',
      ar: 'مدخل مستوٍ أو منحدر، أبواب واسعة ومصعد مهيأ.',
      en: 'Level entrance or ramp, wide doors, and accessible elevator.',
    },
  },
  {
    id: 'sanitary_pmr',
    label: {
      fr: 'Sanitaires & poste ergonomiques',
      ar: 'مرافق صحية ومكتب مهيأ',
      en: 'Accessible restrooms & desk',
    },
    description: {
      fr: 'Aire de rotation Ø 1,50 m et hauteur de plan adaptée.',
      ar: 'مساحة دوران 1.50 م وارتفاع مكتب مناسب.',
      en: '1.50 m turning circle and adjustable desk height.',
    },
  },
  {
    id: 'hearing_written',
    label: {
      fr: 'Communication écrite & visuelle',
      ar: 'تواصل كتابي وبصري',
      en: 'Written & visual communication',
    },
    description: {
      fr: 'Chat, e-mail, sous-titrage en direct et alertes lumineuses.',
      ar: 'دردشة وبريد إلكتروني وترجمة فورية وتنبيهات ضوئية.',
      en: 'Chat, email, live captions, and visual light alerts.',
    },
  },
  {
    id: 'visual_screen',
    label: {
      fr: 'Lecteur d’écran & contraste',
      ar: 'قارئ الشاشة وتباين الألوان',
      en: 'Screen reader & high contrast',
    },
    description: {
      fr: 'Logiciels compatibles clavier/WCAG, signalétique contrastée.',
      ar: 'برامج متوافقة مع لوحة المفاتيح وتشوير متباين.',
      en: 'Keyboard/WCAG-compatible tools and high-contrast signage.',
    },
  },
  {
    id: 'flexible_remote',
    label: {
      fr: 'Télétravail / horaires flexibles',
      ar: 'عمل عن بُعد / أوقات مرنة',
      en: 'Remote work / flexible hours',
    },
    description: {
      fr: 'Réduire les déplacements lourds (1 à 3 jours à distance).',
      ar: 'تقليل عناء التنقل عبر أيام عمل عن بُعد.',
      en: 'Reduce heavy commuting with 1 to 3 remote days per week.',
    },
  },
  {
    id: 'simple_onboarding',
    label: {
      fr: 'Consignes visuelles / sans diplôme',
      ar: 'إرشادات مبسطة / بدون دبلوم',
      en: 'Visual onboarding / no degree',
    },
    description: {
      fr: 'Parcours adapté aux 71,3 % de NEET sans diplôme secondaire (HCP).',
      ar: 'مسار مبسّط يستجيب لفئة 71.3% من الشباب دون شهادة ثانوية.',
      en: 'Plain-language onboarding built for non-degree applicants (HCP).',
    },
  },
];

export const ADAPTATION_RULES: AdaptationRule[] = [
  {
    id: 'ramp-door',
    label: { fr: 'Entrée', ar: 'المدخل', en: 'Entrance' },
    need: 'mobility_ramp',
    initialFr: 'Entrée avec marches et porte battante étroite (0,75 m)',
    initialAr: 'مدخل بدرج وباب ضيق (0.75 م)',
    initialEn: 'Entrance with steps and a narrow swing door (0.75 m)',
    adaptedFr: 'Rampe pente ≤ 5 % (largeur 1,20 m, palier chaque 10 m) et porte ≥ 0,90 m avec manœuvre Ø 1,50 m',
    adaptedAr: 'منحدر بنسبة ≤ 5% (عرض 1.20 م) وباب ≥ 0.90 م بمساحة مناورة 1.50 م',
    adaptedEn: 'Ramp slope ≤ 5% (1.20 m wide, landing every 10 m) and door ≥ 0.90 m with Ø 1.50 m turning space',
    costTier: 'structural',
    legalRef: 'Guide MATNUHPV (data.gov.ma) · diapos 36, 46, 48 · Arrêté 3146-18',
  },
  {
    id: 'elevator-braille',
    label: { fr: 'Accès à l’étage', ar: 'الصعود إلى الطابق', en: 'Way upstairs' },
    need: 'mobility_ramp',
    initialFr: 'Bureaux à l’étage sans cabine accessible vérifiée',
    initialAr: 'مكاتب في الطابق العلوي بدون مصعد مطابق',
    initialEn: 'Offices upstairs with no verified accessible lift',
    adaptedFr: 'Ascenseur cabine ≥ 1,10 × 1,40 m (charge 630 kg, entrée 0,90 m, commandes braille) ou poste au RDC',
    adaptedAr: 'مصعد 1.10×1.40 م (أزرار برايل) أو تخصيص مكتب في الطابق الأرضي',
    adaptedEn: 'Elevator cab ≥ 1.10 × 1.40 m (630 kg, Braille buttons) or ground-floor workstation',
    costTier: 'medium',
    legalRef: 'Guide MATNUHPV (data.gov.ma) · diapo 44 · NM ISO 21542',
  },
  {
    id: 'sanitary-turn',
    label: { fr: 'Sanitaires', ar: 'المرافق الصحية', en: 'Restroom' },
    need: 'sanitary_pmr',
    initialFr: 'Sanitaires standards sans espace de transfert',
    initialAr: 'مرافق صحية عادية دون مساحة للكرسي',
    initialEn: 'Standard restroom with no transfer space',
    adaptedFr: 'Sanitaire PMR : porte 0,90 m, cercle Ø 1,50 m, barre d’appui 0,70-0,80 m, lavabo 0,85 m (libre dessous 0,70 m)',
    adaptedAr: 'مرحاض مهيأ : باب 0.90 م، دوران 1.50 م، قضيب دعم 0.70-0.80 م، مغسل 0.85 م',
    adaptedEn: 'Accessible restroom: 0.90 m door, Ø 1.50 m circle, grab bar 0.70-0.80 m, sink 0.85 m',
    costTier: 'structural',
    legalRef: 'Guide MATNUHPV (data.gov.ma) · diapos 28, 52 · Loi 10-03',
  },
  {
    id: 'desk-height',
    label: { fr: 'Bureau', ar: 'المكتب', en: 'Desk' },
    need: 'sanitary_pmr',
    initialFr: 'Guichet ou bureau fixe à hauteur standard non réglable',
    initialAr: 'مكتب أو شباك ثابت غير قابل للتعديل',
    initialEn: 'Fixed counter or desk, height not adjustable',
    adaptedFr: 'Guichet / bureau accessible avec zone de manœuvre Ø 1,50 m et hauteur de travail 0,80-0,90 m',
    adaptedAr: 'شباك أو مكتب بارتفاع 0.80-0.90 م ومساحة دوران 1.50 م',
    adaptedEn: 'Accessible counter or desk with Ø 1.50 m turning circle and 0.80-0.90 m surface height',
    costTier: 'low',
    legalRef: 'Guide MATNUHPV (data.gov.ma) · diapos 26, 51',
  },
  {
    id: 'chat-email',
    label: { fr: 'Contact client', ar: 'التواصل مع الزبناء', en: 'Customer contact' },
    need: 'hearing_written',
    initialFr: 'Assistance client 100 % téléphonique',
    initialAr: 'خدمة الزبناء عبر الهاتف فقط',
    initialEn: 'Customer support by phone only',
    adaptedFr: 'Canal chat, WhatsApp Business et e-mail pour traiter les mêmes demandes écrites',
    adaptedAr: 'توفير الدعم عبر الدردشة والبريد الإلكتروني لنفس المهام',
    adaptedEn: 'Chat, WhatsApp Business, and email support handling the same customer requests',
    costTier: 'low',
    legalRef: 'Aménagement raisonnable · Loi-cadre 97-13',
  },
  {
    id: 'captions-alerts',
    label: { fr: 'Réunions et alertes', ar: 'الاجتماعات والتنبيهات', en: 'Meetings and alerts' },
    need: 'hearing_written',
    initialFr: 'Réunions orales, vidéos sans sous-titres et alertes sonores',
    initialAr: 'اجتماعات شفهية وفيديوهات بلا ترجمة وتنبيهات صوتية',
    initialEn: 'Spoken meetings, videos without captions, sound-only alerts',
    adaptedFr: 'Sous-titrage en direct, vidéos sous-titrées, entretien écrit et signal lumineux de porte/sécurité',
    adaptedAr: 'ترجمة فورية للاجتماعات، مقابلة مكتوبة، وتنبيه ضوئي للسلامة',
    adaptedEn: 'Live captions, captioned training videos, written interviews, and visual safety alerts',
    costTier: 'low',
    legalRef: 'Guide MATNUHPV (data.gov.ma) · diapo 46 (signal sonore et lumineux)',
  },
  {
    id: 'screen-reader',
    label: { fr: 'Écran et logiciels', ar: 'الشاشة والبرامج', en: 'Screen and software' },
    need: 'visual_screen',
    initialFr: 'Logiciel interne PDF scannés, non navigable au clavier',
    initialAr: 'برامج داخلية تعتمد على PDF غير مقروءة بالكلافي',
    initialEn: 'In-house software and scanned PDFs that a keyboard cannot use',
    adaptedFr: 'Outils accessibles clavier/WCAG, lecteur d’écran (NVDA) et contrastes visuels marqués',
    adaptedAr: 'برامج متوافقة مع قارئ الشاشة (NVDA) وتباين بصري واضح',
    adaptedEn: 'Keyboard/WCAG-compliant software, NVDA screen reader support, and clear visual contrast',
    costTier: 'low',
    legalRef: 'Guide MATNUHPV (data.gov.ma) · diapos 24, 58 (lettres ≥ 15 mm, axe 1,40 m)',
  },
  {
    id: 'tactile-bev',
    label: { fr: 'Repères au sol', ar: 'العلامات الأرضية', en: 'Floor markings' },
    need: 'visual_screen',
    initialFr: 'Circulations vitrées et marches non contrastées',
    initialAr: 'ممرات زجاجية ودرج بدون تمييز لوني أو لمسي',
    initialEn: 'Glass walkways and steps without contrast markings',
    adaptedFr: 'Marquage vitré contrasté (75 mm battant / 50 mm cadre) et bande podotactile BEV (0,60 m)',
    adaptedAr: 'شريط مرئي متباين على الزجاج وشريط تنبيه لمسي قبل الدرج (0.60 م)',
    adaptedEn: 'High-contrast glass door markers (75 mm / 50 mm) and tactile warning strip (0.60 m)',
    costTier: 'medium',
    legalRef: 'Guide MATNUHPV (data.gov.ma) · diapos 16, 41, 46',
  },
  {
    id: 'hybrid-work',
    label: { fr: 'Télétravail', ar: 'العمل عن بُعد', en: 'Remote work' },
    need: 'flexible_remote',
    initialFr: 'Présentiel strict 5 j/5 sans aménagement horaire',
    initialAr: 'حضور إجباري 5 أيام/5 دون مرونة زمنية',
    initialEn: 'Strictly on site 5 days a week, fixed hours',
    adaptedFr: 'Télétravail partiel (2 à 3 j/sem.) et horaires décalés hors heures de pointe',
    adaptedAr: 'عمل عن بُعد جزئي (2 إلى 3 أيام) وتوقيت مرن خارج أوقات الذروة',
    adaptedEn: 'Partial remote work (2 to 3 days/week) and staggered hours outside peak transit',
    costTier: 'low',
    legalRef: 'Organisation inclusive · Loi-cadre 97-13',
  },
  {
    id: 'visual-coaching',
    label: { fr: 'Consignes et tuteur', ar: 'الإرشادات والمواكبة', en: 'Instructions and buddy' },
    need: 'simple_onboarding',
    initialFr: 'Fiche de poste jargonnée exigeant Bac+3 sans nécessité réelle',
    initialAr: 'إعلان عمل بلغة معقدة يشترط شهادة عليا غير ضرورية',
    initialEn: 'Job description full of jargon, asking for a three-year degree without real need',
    adaptedFr: 'Critères basés sur les compétences pratiques, consignes illustrées/vocales (darija) et tuteur pair',
    adaptedAr: 'تقييم حسب الكفاءة العملية مع شرح مصوّر/صوتي بالدارجة ومواكبة مدمجة',
    adaptedEn: 'Skills-first hiring, illustrated/audio onboarding instructions, and a peer buddy',
    costTier: 'low',
    legalRef: 'Constat HCP NEET 2023 : 71,3 % niveau primaire ou moins',
  },
];

export const JOB_TEMPLATES: JobTemplate[] = [
  {
    id: 'client-agent',
    title: {
      fr: 'Agent de service client',
      ar: 'عون خدمة الزبناء',
      en: 'Customer support agent',
    },
    city: 'Rabat (Agdal)',
    contract: 'CDI · 4 800 MAD',
    salaryMad: '4 800 MAD',
    diplomaLevel: 'bac2',
    skills: ['Communication écrite', 'Gestion réclamations', 'CRM / bureautique'],
    essentialMissionsFr: 'Résoudre les demandes clients avec clarté, rapidité et traçabilité CRM.',
    essentialMissionsAr: 'معالجة طلبات وشكايات الزبناء بوضوح وسرعة عبر نظام CRM.',
    initialBarriers: ['hearing_written', 'mobility_ramp', 'flexible_remote'],
    isSimulation: true,
  },
  {
    id: 'admin-assistant',
    title: {
      fr: 'Assistante administrative',
      ar: 'مساعدة إدارية',
      en: 'Administrative assistant',
    },
    city: 'Rabat (Hay Riad)',
    contract: 'CDI · 5 000 MAD',
    salaryMad: '5 000 MAD',
    diplomaLevel: 'bac3',
    skills: ['Excel', 'Comptabilité', 'Gestion administrative', 'Communication écrite'],
    essentialMissionsFr: 'Suivi de facturation, classement numérique, tableaux Excel et coordination interne.',
    essentialMissionsAr: 'متابعة الفواتير، الأرشفة الرقمية، جداول إكسيل والتنسيق الداخلي.',
    initialBarriers: ['mobility_ramp', 'sanitary_pmr', 'flexible_remote'],
    isSimulation: true,
  },
  {
    id: 'data-entry-starter',
    title: {
      fr: 'Agent de saisie / préparation commandes',
      ar: 'عون إدخال معطيات / تجهيز طلبيات',
      en: 'Data entry / order prep (no degree)',
    },
    city: 'Salé (Tabriquet)',
    contract: 'CDD évolutif · 3 500 MAD',
    salaryMad: '3 500 MAD',
    diplomaLevel: 'none',
    skills: ['Organisation', 'Rigueur', 'Base numérique / mobile'],
    essentialMissionsFr: 'Vérifier des fiches simples, étiqueter et saisir les statuts de livraison.',
    essentialMissionsAr: 'مراجعة بطاقات مبسطة ووسم الطلبيات وتتبع حالة التسليم.',
    initialBarriers: ['simple_onboarding', 'mobility_ramp', 'visual_screen'],
    isSimulation: true,
  },
  {
    id: 'web-dev',
    title: {
      fr: 'Développeur web junior',
      ar: 'مطوّر ويب مبتدئ',
      en: 'Junior web developer',
    },
    city: 'Témara / Hybride',
    contract: 'CDI · 7 500 MAD',
    salaryMad: '7 500 MAD',
    diplomaLevel: 'bac3',
    skills: ['HTML / CSS', 'JavaScript', 'Accessibilité web', 'Git'],
    essentialMissionsFr: 'Concevoir et tester des interfaces accessibles conformes WCAG 2.2 AA.',
    essentialMissionsAr: 'تطوير واختبار واجهات ويب ولوجة مطابقة لمعايير WCAG 2.2 AA.',
    initialBarriers: ['visual_screen', 'flexible_remote', 'hearing_written'],
    isSimulation: true,
  },
];

export interface DemoOffer {
  id: string;
  title: TrText;
  city: string;
  contract: string;
  salary: string;
  company: string;
  requiredSkills: string[];
  diploma: 'none' | 'bac2' | 'bac3';
  envChecks: Record<NeedKey, 'confirmed' | 'to_verify' | 'unavailable'>;
  isSimulation: true;
}

export const DEMO_OFFERS: DemoOffer[] = [
  {
    id: 'offer-1',
    title: {
      fr: 'Assistante administrative',
      ar: 'مساعدة إدارية',
      en: 'Administrative assistant',
    },
    city: 'Rabat (Hay Riad)',
    contract: 'CDI',
    salary: '5 000 MAD',
    company: 'Cabinet Horizon Gestion (simulation)',
    requiredSkills: ['Excel', 'Gestion administrative', 'Comptabilité', 'Communication écrite'],
    diploma: 'bac3',
    envChecks: {
      mobility_ramp: 'confirmed',
      sanitary_pmr: 'to_verify',
      flexible_remote: 'confirmed',
      hearing_written: 'confirmed',
      visual_screen: 'unavailable',
      simple_onboarding: 'to_verify',
    },
    isSimulation: true,
  },
  {
    id: 'offer-2',
    title: {
      fr: 'Agent de service client (chat & e-mail)',
      ar: 'عون خدمة الزبناء (كتابة)',
      en: 'Customer support (chat & email)',
    },
    city: 'Salé / Hybride',
    contract: 'CDI',
    salary: '4 800 MAD',
    company: 'Atlas Connect Services (simulation)',
    requiredSkills: ['Communication écrite', 'Gestion réclamations', 'Excel'],
    diploma: 'bac2',
    envChecks: {
      mobility_ramp: 'confirmed',
      sanitary_pmr: 'confirmed',
      flexible_remote: 'confirmed',
      hearing_written: 'confirmed',
      visual_screen: 'to_verify',
      simple_onboarding: 'confirmed',
    },
    isSimulation: true,
  },
  {
    id: 'offer-3',
    title: {
      fr: 'Opérateur back-office & archivage numérique',
      ar: 'عون أرشفة رقمية (بدون دبلوم)',
      en: 'Back-office & digital archiving (no degree)',
    },
    city: 'Témara (Zone Technologique)',
    contract: 'ANAPEC / CDD',
    salary: '3 600 MAD',
    company: 'Maghreb Logistique Docs (simulation)',
    requiredSkills: ['Organisation', 'Rigueur', 'Base numérique'],
    diploma: 'none',
    envChecks: {
      mobility_ramp: 'to_verify',
      sanitary_pmr: 'unavailable',
      flexible_remote: 'to_verify',
      hearing_written: 'confirmed',
      visual_screen: 'to_verify',
      simple_onboarding: 'confirmed',
    },
    isSimulation: true,
  },
];

export const ALL_SKILLS = [
  'Excel',
  'Comptabilité',
  'Gestion administrative',
  'Communication écrite',
  'Gestion réclamations',
  'Organisation',
  'Rigueur',
  'Base numérique',
  'Design graphique',
  'Développement web',
  'Accueil',
  'Vente',
  'Couture',
  'Artisanat',
  'Cuisine',
  'Agriculture',
];

const SKILL_LABELS: Record<string, { ar: string; en: string }> = {
  Excel: { ar: 'إكسيل', en: 'Excel' },
  Comptabilité: { ar: 'المحاسبة', en: 'Accounting' },
  'Gestion administrative': { ar: 'التدبير الإداري', en: 'Administration' },
  'Communication écrite': { ar: 'التواصل الكتابي', en: 'Written communication' },
  'Gestion réclamations': { ar: 'معالجة الشكايات', en: 'Complaint handling' },
  Organisation: { ar: 'التنظيم', en: 'Organisation' },
  Rigueur: { ar: 'الدقة', en: 'Attention to detail' },
  'Base numérique': { ar: 'أساسيات الحاسوب', en: 'Basic computer skills' },
  'Design graphique': { ar: 'التصميم الغرافيكي', en: 'Graphic design' },
  'Développement web': { ar: 'برمجة المواقع', en: 'Web development' },
  Accueil: { ar: 'الاستقبال', en: 'Reception' },
  Vente: { ar: 'البيع', en: 'Sales' },
  Couture: { ar: 'الخياطة', en: 'Sewing' },
  Artisanat: { ar: 'الصناعة التقليدية', en: 'Handicrafts' },
  Cuisine: { ar: 'الطبخ', en: 'Cooking' },
  Agriculture: { ar: 'الفلاحة', en: 'Farming' },
};

export function skillLabel(lang: 'fr' | 'ar' | 'en', skill: string): string {
  return lang === 'fr' ? skill : SKILL_LABELS[skill]?.[lang] ?? skill;
}
