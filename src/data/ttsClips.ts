import type { Lang } from '../types';

export interface TtsClipDef {
  id: string;
  texts: Record<Lang, string>;
}

/**
 * 12 core natural TTS scripts for Qadirin · قادرين (FR / AR / EN).
 */
export const TTS_CLIPS: Record<string, TtsClipDef> = {
  welcome_gateway: {
    id: 'welcome_gateway',
    texts: {
      fr: 'Bienvenue sur Qadirin. Les droits existent, nous les rendons atteignables. Touchez le grand bouton pour accéder directement aux aides, aux centres proches et à votre passeport, sans créer de compte.',
      ar: 'مرحبًا بكم في منصة قادرين. الحقوق موجودة، ونحن نجعلها في المتناول. اضغط على الزر الرئيسي للوصول مباشرةً إلى حقوقك، والمراكز القريبة، وجوازك بدون إنشاء حساب.',
      en: 'Welcome to Qadirin. Rights exist, and we make them reachable. Tap the main button to access your rights, nearby support centers, and your QR passport with no account required.',
    },
  },
  jeune_home: {
    id: 'jeune_home',
    texts: {
      fr: 'Choisissez ce que vous voulez faire maintenant : connaître vos droits, trouver un centre près de chez vous, préparer votre passeport QR, voir les offres et concours, ou poser une question.',
      ar: 'اختر ما تريد فعله الآن: معرفة حقوقك، إيجاد أقرب مركز، تجهيز جوازك، تصفح الفرص والمباريات، أو طرح سؤال.',
      en: 'Choose what you would like to do: learn about your rights, find a center near you, create your QR passport, browse jobs and public exams, or ask a question.',
    },
  },
  map_intro: {
    id: 'map_intro',
    texts: {
      fr: 'Voici les centres d’orientation, les maisons de jeunes, les formations et les hôpitaux près de chez vous. Choisissez votre ville dans la liste, ou affichez la carte si vous avez du réseau.',
      ar: 'هذه أقرب مراكز التوجيه ودور الشباب والتكوين والمستشفيات. اختر مدينتك من القائمة أو افتح الخريطة.',
      en: 'Here are the support centers, youth houses, training institutes, and hospitals near you. Pick your city from the fast list, or switch to the map anytime.',
    },
  },
  rights_intro: {
    id: 'rights_intro',
    texts: {
      fr: 'Vous avez droit à la carte gratuite de personne handicapée, au quota de 7 pour cent dans la fonction publique, et à de nombreux services CNOPS et universitaires.',
      ar: 'لك الحق في بطاقة الشخص في وضعية إعاقة مجانًا، وحصة 7 بالمئة في الوظيفة العمومية، وخدمات CNOPS والمرافق الجامعي.',
      en: 'You are entitled to the free disability card, the 7 percent public-sector quota, CNOPS health coverage extensions, and university assistant authorizations.',
    },
  },
  passport_intro: {
    id: 'passport_intro',
    texts: {
      fr: 'Remplissez un seul formulaire en six étapes pour créer votre CV et votre passeport. Vous pouvez vous arrêter et continuer plus tard. Aucun diagnostic médical n’est demandé.',
      ar: 'املأ استمارة واحدة من ست خطوات لإنشاء سيرتك الذاتية وجوازك. يمكنك التوقف والمتابعة لاحقًا، ولا نطلب أي تشخيص طبي.',
      en: 'Fill in one form in six steps to create your CV and your passport. You can stop and continue later. No medical diagnosis is ever required.',
    },
  },
  offers_intro: {
    id: 'offers_intro',
    texts: {
      fr: 'Retrouvez ici les concours réservés officiels publiés par l’État et les offres accessibles proposées par des entreprises partenaires.',
      ar: 'ستجد هنا المباريات الرسمية المخصصة من الدولة، إضافةً إلى عروض الشغل الولوجة من الشركات الشريكة.',
      en: 'Explore official reserved public-sector exams from data.gov.ma alongside accessible job offers posted by partner employers.',
    },
  },
  'faq_ouarzazate-coaph': {
    id: 'faq_ouarzazate-coaph',
    texts: {
      fr: 'À Ouarzazate, le centre COAPH se trouve au quartier Sidi Daoud. Téléphone officiel : 07 00 09 93 73.',
      ar: 'في ورزازات، يوجد مركز COAPH بحي سيدي داوود. الهاتف الرسمي: 0700099373.',
      en: 'In Ouarzazate, the COAPH center is located in Sidi Daoud neighborhood. Official phone number: 07 00 09 93 73.',
    },
  },
  faq_midelt: {
    id: 'faq_midelt',
    texts: {
      fr: 'Non, Midelt n’a pas encore de centre COAPH. En attendant, vous avez 7 maisons de jeunes actives et 2 hôpitaux publics. Le COAPH le plus proche est à Errachidia.',
      ar: 'لا يوجد مركز COAPH في ميدلت حاليًا. تتوفر 7 دور شباب نشطة ومستشفيان، وأقرب مركز COAPH يوجد في الرشيدية.',
      en: 'No, Midelt currently has no COAPH center. You still have 7 active youth centers and 2 public hospitals. The nearest COAPH center is in Errachidia.',
    },
  },
  faq_concours: {
    id: 'faq_concours',
    texts: {
      fr: 'Le décret 2-16-145 garantit un quota de 7 pour cent. Entre 2018 et 2025, 1 450 postes ont été ouverts aux concours unifiés, et 200 postes sont prévus en 2027.',
      ar: 'يضمن المرسوم 2.16.145 حصة 7 بالمئة. بين 2018 و2025 فُتح 1 450 منصبًا في المباريات الموحدة، و200 منصب مبرمج في 2027.',
      en: 'Decree 2-16-145 guarantees a 7 percent public-sector quota. Between 2018 and 2025, 1,450 reserved positions were opened, with 200 more planned for 2027.',
    },
  },
  faq_carte: {
    id: 'faq_carte',
    texts: {
      fr: 'La carte de personne handicapée est gratuite et valable 7 ans. Déposez votre certificat médical sur khadamaty.social.gov.ma ou au COAPH le plus proche.',
      ar: 'بطاقة الشخص في وضعية إعاقة مجانية وصالحة 7 سنوات. أودع طلبك عبر khadamaty.social.gov.ma أو في أقرب مركز COAPH.',
      en: 'The disability card is free and valid for 7 years. Submit your medical certificate online at khadamaty.social.gov.ma or through your nearest COAPH center.',
    },
  },
  faq_tanger: {
    id: 'faq_tanger',
    texts: {
      fr: 'Tanger-Tétouan-Al Hoceïma est la troisième région économique du Maroc, mais ne compte que 2 centres COAPH pour 439 007 salariés CNSS.',
      ar: 'جهة طنجة-تطوان-الحسيمة هي الثالثة اقتصاديًا، لكن فيها مركزان فقط لـ 439 007 أجير CNSS.',
      en: 'Tangier-Tetouan-Al Hoceima is Morocco’s third largest economy, yet it has only 2 COAPH centers for 439,007 CNSS-registered employees.',
    },
  },
  faq_default: {
    id: 'faq_default',
    texts: {
      fr: 'Posez une question sur Ouarzazate, Midelt, les concours réservés, ou la carte de handicap. Je réponds uniquement avec les données officielles data.gov.ma.',
      ar: 'اسألني عن ورزازات، ميدلت، المباريات المخصصة، أو بطاقة الإعاقة. أجيب فقط من بيانات data.gov.ma الرسمية.',
      en: 'Ask about Ouarzazate, Midelt, reserved public exams, or the disability card. Every answer comes strictly from official data.gov.ma datasets.',
    },
  },
};
